// High-DPI HTML5 Canvas renderer with offscreen hair compositing, soft eraser mask brush, SVG gallery thumbnails, measurement blueprints, and PNG report export

import { FACE_SHAPES } from '../data/hairstyles.js';

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Offscreen layer for hair rendering + soft eraser strokes (keeps the portrait underneath untouched)
let hairLayerCanvas = null;

function ensureHairLayer(w, h) {
  if (!hairLayerCanvas) {
    hairLayerCanvas = document.createElement('canvas');
  }
  if (hairLayerCanvas.width !== w || hairLayerCanvas.height !== h) {
    hairLayerCanvas.width = w;
    hairLayerCanvas.height = h;
  }
  return hairLayerCanvas;
}

/**
 * Computes image draw rectangle (contain inside canvas)
 */
export function getImageDrawRect(img, canvasW, canvasH) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasW / canvasH;
  let drawW, drawH, offsetX, offsetY;

  if (imgRatio > canvasRatio) {
    drawW = canvasW;
    drawH = canvasW / imgRatio;
    offsetX = 0;
    offsetY = (canvasH - drawH) / 2;
  } else {
    drawH = canvasH;
    drawW = canvasH * imgRatio;
    offsetX = (canvasW - drawW) / 2;
    offsetY = 0;
  }
  return { x: offsetX, y: offsetY, w: drawW, h: drawH };
}

/**
 * Draws the user's photo, optional layered hairstyle try-on overlay (with soft eraser strokes), and optional measurement blueprint.
 */
export function renderStudioCanvas(canvas, state) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 360;
  const cssH = canvas.clientHeight || 480;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  // Background
  ctx.fillStyle = '#181513';
  ctx.fillRect(0, 0, cssW, cssH);

  if (!state.image) {
    ctx.restore();
    return null;
  }

  const rect = getImageDrawRect(state.image, cssW, cssH);
  ctx.drawImage(state.image, rect.x, rect.y, rect.w, rect.h);

  const toCanvas = (pt) => ({
    x: rect.x + pt.x * rect.w,
    y: rect.y + pt.y * rect.h
  });

  // 1. Hairstyle overlay composited on an offscreen layer so eraser brush only erases hair
  const activeRenderSpec = state.activeRenderSpec;
  if (!state.compareOriginal && activeRenderSpec && state.points) {
    const layer = ensureHairLayer(targetW, targetH);
    const lctx = layer.getContext('2d');
    lctx.save();
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, targetW, targetH);
    lctx.scale(dpr, dpr);

    drawHairstyleOverlay(lctx, state.points, toCanvas, activeRenderSpec, state.hairColor, state.overlayAdjust);

    // Apply user soft eraser mask strokes (stored in normalized image coords)
    if (state.eraseStrokes && state.eraseStrokes.length > 0) {
      lctx.globalCompositeOperation = 'destination-out';
      for (const stroke of state.eraseStrokes) {
        const radiusPx = (stroke.radius || 0.055) * rect.w;
        for (const pt of stroke.points) {
          const cp = toCanvas(pt);
          const g = lctx.createRadialGradient(cp.x, cp.y, radiusPx * 0.15, cp.x, cp.y, radiusPx);
          g.addColorStop(0, 'rgba(0,0,0,0.92)');
          g.addColorStop(0.65, 'rgba(0,0,0,0.55)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          lctx.fillStyle = g;
          lctx.beginPath();
          lctx.arc(cp.x, cp.y, radiusPx, 0, Math.PI * 2);
          lctx.fill();
        }
      }
      lctx.globalCompositeOperation = 'source-over';
    }
    lctx.restore();

    ctx.drawImage(layer, 0, 0, cssW, cssH);
  }

  // 2. Measurement blueprint lines
  if (!state.compareOriginal && state.showBlueprint && state.points) {
    drawMeasurementBlueprint(ctx, state.points, toCanvas, state.analysis, state.calibrating, state.activeHandle);
  }

  ctx.restore();
  return rect;
}

/**
 * Draws a multi-layered, softly shaded hairstyle preview aligned to face landmarks.
 */
function drawHairstyleOverlay(ctx, points, toCanvas, r, color, adjust) {
  if (!r) return;

  const hairline = toCanvas(points.hairline);
  const chin = toCanvas(points.chin);
  const cL = toCanvas(points.cheekL);
  const cR = toCanvas(points.cheekR);
  const eL = toCanvas(points.eyeL || points.foreheadL);
  const eR = toCanvas(points.eyeR || points.foreheadR);

  const faceW = Math.max(40, Math.hypot(cR.x - cL.x, cR.y - cL.y));
  const faceH = Math.max(50, Math.hypot(chin.x - hairline.x, chin.y - hairline.y));
  const baseAngle = Math.atan2(eR.y - eL.y, eR.x - eL.x);

  const cx = (cL.x + cR.x) / 2 + (adjust.offsetX || 0) * faceW * 0.45;
  const topY = hairline.y + (adjust.offsetY || 0) * faceH * 0.45;
  const scale = adjust.scale || 1.0;
  const angle = baseAngle + ((adjust.tilt || 0) * Math.PI) / 180;
  const alpha = adjust.opacity ?? 0.88;

  const baseHex = color?.hex || '#2c221d';
  const hiHex = color?.highlight || '#5e4a3e';

  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const hw = faceW * 0.5;
  const crownLift = faceH * (r.crown ?? 0.22);
  const sideExtra = faceW * (r.sideWidth ?? 0.18);
  const dropY = faceH * (1 + (r.lengthFactor ?? 0.3));
  const wave = r.wave ?? 0.25;

  // Soft outer shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
  ctx.shadowBlur = Math.max(8, faceW * 0.08);
  ctx.shadowOffsetY = 4;

  // --- LAYER 0: Updo / High Ponytail / Man Bun top knot ---
  if (r.category === 'updo' || r.updoTop) {
    const knotY = -crownLift * 1.48;
    const knotR = faceW * (r.category === 'updo' ? 0.28 : 0.22);
    const knotGrad = ctx.createRadialGradient(-knotR * 0.25, knotY - knotR * 0.25, knotR * 0.1, 0, knotY, knotR * 1.2);
    knotGrad.addColorStop(0, hexToRgba(hiHex, alpha * 0.96));
    knotGrad.addColorStop(0.6, hexToRgba(baseHex, alpha * 0.96));
    knotGrad.addColorStop(1, hexToRgba(baseHex, alpha * 0.72));
    ctx.fillStyle = knotGrad;
    ctx.beginPath();
    ctx.ellipse(0, knotY, knotR * 1.08, knotR * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing ponytail tail behind head for female high ponytail
    if (r.category === 'updo' && r.lengthFactor >= 0.15) {
      ctx.beginPath();
      ctx.moveTo(knotR * 0.5, knotY);
      ctx.bezierCurveTo(hw + sideExtra * 1.8, knotY + faceH * 0.15, hw + sideExtra * 2.1, faceH * 0.55, hw + sideExtra * 1.1, faceH * 0.92);
      ctx.quadraticCurveTo(hw + sideExtra * 0.55, faceH * 0.45, knotR * 0.2, knotY + knotR * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // --- LAYER A: Back / side volume silhouette ---
  if (r.category === 'long' || r.category === 'medium' || r.category === 'bob' || r.category === 'medium-m' || r.category === 'short-f') {
    const grad = ctx.createLinearGradient(0, -crownLift, 0, dropY);
    grad.addColorStop(0, hexToRgba(baseHex, alpha * 0.96));
    grad.addColorStop(0.32, hexToRgba(hiHex, alpha * 0.90));
    grad.addColorStop(0.75, hexToRgba(baseHex, alpha * 0.90));
    grad.addColorStop(1, hexToRgba(baseHex, alpha * 0.48));
    ctx.fillStyle = grad;

    drawSideCurtain(ctx, -1, hw, faceH, crownLift, sideExtra, dropY, wave, r.category);
    drawSideCurtain(ctx, 1, hw, faceH, crownLift, sideExtra, dropY, wave, r.category);
  }

  // --- LAYER B: Crown dome / top mass ---
  const crownGrad = ctx.createRadialGradient(0, -crownLift * 0.48, faceW * 0.05, 0, 0, hw + sideExtra * 1.15);
  crownGrad.addColorStop(0, hexToRgba(hiHex, alpha * 0.96));
  crownGrad.addColorStop(0.55, hexToRgba(baseHex, alpha * 0.97));
  crownGrad.addColorStop(1, hexToRgba(baseHex, alpha * 0.78));

  ctx.fillStyle = crownGrad;
  ctx.beginPath();
  if (r.category === 'buzz') {
    ctx.moveTo(-hw * 0.92, faceH * 0.15);
    ctx.quadraticCurveTo(-hw * 0.95, -crownLift * 1.1, 0, -crownLift * 1.25);
    ctx.quadraticCurveTo(hw * 0.95, -crownLift * 1.1, hw * 0.92, faceH * 0.15);
    ctx.quadraticCurveTo(hw * 0.5, -faceH * 0.02, 0, -faceH * 0.03);
    ctx.quadraticCurveTo(-hw * 0.5, -faceH * 0.02, -hw * 0.92, faceH * 0.15);
  } else {
    const templeY = (r.category === 'short-m' || r.category === 'updo') ? faceH * 0.24 : faceH * 0.34;
    const sideSpan = hw + sideExtra * (r.category === 'short-m' ? 0.55 : 0.85);
    ctx.moveTo(-sideSpan, templeY);
    ctx.bezierCurveTo(
      -sideSpan * 1.06, -crownLift * 0.88,
      -hw * 0.55, -crownLift * 1.26,
      0, -crownLift * 1.22
    );
    ctx.bezierCurveTo(
      hw * 0.55, -crownLift * 1.26,
      sideSpan * 1.06, -crownLift * 0.88,
      sideSpan, templeY
    );
    ctx.quadraticCurveTo(hw * 0.65, faceH * 0.05, 0, faceH * 0.04);
    ctx.quadraticCurveTo(-hw * 0.65, faceH * 0.05, -sideSpan, templeY);
  }
  ctx.closePath();
  ctx.fill();

  // --- LAYER C: Bangs / Fringe ---
  ctx.shadowBlur = 4;
  drawBangs(ctx, r.bangs, hw, faceH, crownLift, sideExtra, baseHex, hiHex, alpha);

  // --- LAYER D: Hair sheen highlight & organic fine strands ---
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  // Gloss halo on crown
  ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.17);
  ctx.lineWidth = Math.max(2, faceW * 0.03);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, faceH * 0.08, hw * 0.78, Math.PI * 1.22, Math.PI * 1.78);
  ctx.stroke();

  // Multi-pass fine hair strands (lighter sheen + deeper depth grooves)
  const strandCount = r.category === 'buzz' ? 0 : 18;
  for (let i = 0; i < strandCount; i++) {
    const t = (i / (strandCount - 1)) * 2 - 1;
    const isDark = i % 3 === 0;
    ctx.strokeStyle = isDark ? hexToRgba('#000000', alpha * 0.18) : hexToRgba(hiHex, alpha * 0.44);
    ctx.lineWidth = Math.max(0.9, faceW * (isDark ? 0.008 : 0.010));

    const sx = t * hw * 0.74;
    const sy = -crownLift * (0.98 - Math.abs(t) * 0.34);
    const ex = t * (hw + sideExtra * 0.72);
    const ey = (r.category === 'short-m' || r.category === 'short-f' || r.category === 'updo')
      ? faceH * (0.18 + Math.abs(t) * 0.16)
      : Math.min(dropY * 0.86, faceH * (0.45 + Math.abs(t) * 0.58));
    const ctrlX = (sx + ex) / 2 + Math.sin(i * 1.9) * faceW * 0.075 * (wave + 0.18);
    const ctrlY = (sy + ey) / 2;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(ctrlX, ctrlY, ex, ey);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSideCurtain(ctx, dir, hw, faceH, crownLift, sideExtra, dropY, wave, category) {
  const outerX = dir * (hw + sideExtra);
  const innerTopX = dir * (hw * 0.88);
  const innerMidX = dir * (hw * (category === 'bob' ? 0.80 : 0.92));
  const innerBotX = dir * (hw * (category === 'bob' ? 0.56 : 0.78));
  const waveAmp = faceH * 0.065 * wave;

  ctx.beginPath();
  ctx.moveTo(dir * hw * 0.25, -crownLift * 1.05);
  ctx.bezierCurveTo(
    outerX * 1.06, -crownLift * 0.6,
    outerX + dir * waveAmp, faceH * 0.30,
    outerX - dir * waveAmp * 0.65, faceH * 0.66
  );
  ctx.bezierCurveTo(
    outerX + dir * waveAmp * 1.15, (faceH * 0.66 + dropY) / 2,
    outerX * (category === 'bob' ? 0.88 : 1.03), dropY - faceH * 0.08,
    innerBotX + dir * sideExtra * 0.42, dropY
  );
  ctx.quadraticCurveTo(
    innerBotX, dropY - faceH * 0.06,
    innerMidX, faceH * 0.66
  );
  ctx.quadraticCurveTo(
    innerTopX, faceH * 0.28,
    dir * hw * 0.25, -crownLift * 0.25
  );
  ctx.closePath();
  ctx.fill();
}

function drawBangs(ctx, bangsType, hw, faceH, crownLift, sideExtra, baseHex, hiHex, alpha) {
  if (!bangsType || bangsType === 'none') return;

  const grad = ctx.createLinearGradient(0, -crownLift * 0.7, 0, faceH * 0.42);
  grad.addColorStop(0, hexToRgba(baseHex, alpha * 0.95));
  grad.addColorStop(0.65, hexToRgba(hiHex, alpha * 0.84));
  grad.addColorStop(1, hexToRgba(baseHex, alpha * 0.52));
  ctx.fillStyle = grad;

  if (bangsType === 'curtain') {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -crownLift * 0.45);
      ctx.bezierCurveTo(
        dir * hw * 0.22, faceH * 0.12,
        dir * hw * 0.72, faceH * 0.24,
        dir * (hw + sideExtra * 0.22), faceH * 0.56
      );
      ctx.quadraticCurveTo(
        dir * (hw * 0.96), faceH * 0.20,
        dir * hw * 0.62, -crownLift * 0.25
      );
      ctx.closePath();
      ctx.fill();
    }
  } else if (bangsType === 'blunt') {
    // Crisp manga / French crop full bangs
    ctx.beginPath();
    ctx.moveTo(-hw * 0.88, -crownLift * 0.25);
    ctx.quadraticCurveTo(0, -crownLift * 0.45, hw * 0.88, -crownLift * 0.25);
    ctx.lineTo(hw * 0.84, faceH * 0.25);
    ctx.quadraticCurveTo(0, faceH * 0.28, -hw * 0.84, faceH * 0.25);
    ctx.closePath();
    ctx.fill();
  } else if (bangsType === 'air') {
    const wisps = [-0.62, -0.38, -0.15, 0.08, 0.30, 0.55];
    wisps.forEach((pos, idx) => {
      const w = hw * (idx === 2 || idx === 3 ? 0.19 : 0.24);
      const h = faceH * (0.24 + (idx % 2) * 0.035);
      ctx.beginPath();
      ctx.moveTo(pos * hw - w * 0.5, -crownLift * 0.3);
      ctx.quadraticCurveTo(pos * hw + w * 0.2, h * 0.7, pos * hw, h);
      ctx.quadraticCurveTo(pos * hw + w * 0.65, h * 0.55, pos * hw + w * 0.55, -crownLift * 0.25);
      ctx.closePath();
      ctx.fill();
    });
  } else if (bangsType === 'side-sweep' || bangsType === 'wispy-side') {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.38, -crownLift * 0.55);
    ctx.bezierCurveTo(
      hw * 0.15, faceH * 0.08,
      hw * 0.75, faceH * 0.16,
      hw + sideExtra * 0.25, faceH * 0.48
    );
    ctx.quadraticCurveTo(hw * 0.85, faceH * 0.04, hw * 0.45, -crownLift * 0.4);
    ctx.closePath();
    ctx.fill();
  } else if (bangsType === 'm-split') {
    const locks = [-0.72, -0.46, -0.22, 0.14, 0.40, 0.68];
    locks.forEach((pos, idx) => {
      const w = hw * 0.25;
      const len = faceH * (idx === 2 || idx === 3 ? 0.20 : 0.24);
      ctx.beginPath();
      ctx.moveTo(pos * hw - w * 0.55, -crownLift * 0.35);
      ctx.quadraticCurveTo(pos * hw, len * 0.85, pos * hw + (pos < 0 ? -4 : 4), len);
      ctx.quadraticCurveTo(pos * hw + w * 0.55, len * 0.5, pos * hw + w * 0.5, -crownLift * 0.35);
      ctx.closePath();
      ctx.fill();
    });
  } else if (bangsType === 'm-comma') {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.32, -crownLift * 0.55);
    ctx.bezierCurveTo(hw * 0.32, -crownLift * 0.1, hw * 0.62, faceH * 0.26, hw * 0.12, faceH * 0.27);
    ctx.bezierCurveTo(hw * 0.38, faceH * 0.14, hw * 0.18, faceH * 0.02, -hw * 0.25, -crownLift * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-hw * 0.32, -crownLift * 0.5);
    ctx.quadraticCurveTo(-hw * 0.82, faceH * 0.04, -hw * 0.96, faceH * 0.28);
    ctx.quadraticCurveTo(-hw * 0.65, faceH * 0.08, -hw * 0.30, -crownLift * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (bangsType === 'm-spiky') {
    for (let i = -3; i <= 3; i++) {
      const bx = i * hw * 0.25;
      const tipY = -crownLift * (1.28 - Math.abs(i) * 0.09);
      ctx.beginPath();
      ctx.moveTo(bx - hw * 0.16, faceH * 0.05);
      ctx.quadraticCurveTo(bx + i * 3, tipY, bx + hw * 0.16, faceH * 0.05);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bangsType === 'm-slick' || bangsType === 'm-ivy') {
    ctx.beginPath();
    ctx.moveTo(-hw * 0.86, faceH * 0.06);
    ctx.bezierCurveTo(-hw * 0.45, -crownLift * 1.15, hw * 0.45, -crownLift * 1.35, hw * 0.88, faceH * 0.04);
    ctx.quadraticCurveTo(0, -crownLift * 0.25, -hw * 0.86, faceH * 0.06);
    ctx.closePath();
    ctx.fill();
  } else if (bangsType === 'm-curly') {
    for (let i = -3; i <= 3; i++) {
      const cx = i * hw * 0.27;
      const cy = faceH * (0.08 + (Math.abs(i) % 2) * 0.06);
      ctx.beginPath();
      ctx.arc(cx, cy, hw * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Renders a crisp visual silhouette thumbnail SVG for each hairstyle card in the try-on gallery.
 */
export function renderHairThumbSvg(style, colorHex = '#2c221d', hiHex = '#6c5649') {
  const r = style.render || {};
  const isLong = r.category === 'long';
  const isMed = r.category === 'medium' || r.category === 'medium-m';
  const isBob = r.category === 'bob';
  const isBuzz = r.category === 'buzz';
  const isUpdo = r.category === 'updo' || r.updoTop;
  const wavy = (r.wave || 0) > 0.55;

  const backHair = isLong
    ? `<path d="M18 32 C12 52 ${wavy ? '10 72 16 90' : '15 68 18 90'} L62 90 C${wavy ? '70 72 68 52' : '65 68 65 52'} 62 32 Z" fill="${colorHex}" opacity="0.92"/>`
    : isMed
    ? `<path d="M19 32 C14 48 ${wavy ? '12 62 18 75' : '16 60 20 74'} L60 74 C${wavy ? '68 62 66 48' : '64 60 64 48'} 61 32 Z" fill="${colorHex}" opacity="0.9"/>`
    : isBob
    ? `<path d="M20 30 C16 44 17 58 23 64 L57 64 C63 58 64 44 60 30 Z" fill="${colorHex}" opacity="0.9"/>`
    : '';

  const knot = isUpdo
    ? `<ellipse cx="40" cy="11" rx="11" ry="8" fill="${colorHex}"/>`
    : '';

  const crownH = isBuzz ? 21 : r.crown > 0.26 ? 12 : 16;
  const crown = `<path d="M21 38 C19 22 28 ${crownH} 40 ${crownH} C52 ${crownH} 61 22 59 38 C53 28 27 28 21 38 Z" fill="${colorHex}"/>`;

  let bangs = '';
  if (r.bangs === 'curtain') {
    bangs = `<path d="M40 20 C35 30 28 38 22 47 C24 34 29 24 40 20 Z M40 20 C45 30 52 38 58 47 C56 34 51 24 40 20 Z" fill="${hiHex}"/>`;
  } else if (r.bangs === 'blunt') {
    bangs = `<path d="M23 24 Q40 20 57 24 L56 36 Q40 37 24 36 Z" fill="${hiHex}"/>`;
  } else if (r.bangs === 'air' || r.bangs === 'm-split') {
    bangs = `<path d="M25 23 L27 36 M32 22 L33 35 M39 22 L38 33 M45 22 L46 35 M52 23 L54 36" stroke="${hiHex}" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (r.bangs === 'm-comma') {
    bangs = `<path d="M32 20 C42 24 49 34 41 37 C46 31 40 26 32 24 Z" fill="${hiHex}"/>`;
  } else if (r.bangs === 'm-spiky') {
    bangs = `<path d="M26 26 L30 12 L35 24 L40 10 L45 24 L50 12 L54 26 Z" fill="${hiHex}"/>`;
  } else if (r.bangs === 'm-curly') {
    bangs = `<circle cx="28" cy="30" r="5" fill="${hiHex}"/><circle cx="36" cy="29" r="5.5" fill="${hiHex}"/><circle cx="44" cy="29" r="5.5" fill="${hiHex}"/><circle cx="52" cy="30" r="5" fill="${hiHex}"/>`;
  } else if (r.bangs === 'side-sweep' || r.bangs === 'wispy-side') {
    bangs = `<path d="M31 19 C41 26 51 30 59 42 C56 28 48 20 31 19 Z" fill="${hiHex}"/>`;
  } else if (r.bangs === 'm-slick' || r.bangs === 'm-ivy') {
    bangs = `<path d="M24 28 C30 15 48 13 56 26 Q40 22 24 28 Z" fill="${hiHex}"/>`;
  }

  return `
    <svg viewBox="0 0 80 92" class="hair-thumb-svg" aria-hidden="true">
      <rect width="80" height="92" rx="12" fill="#f5efe7"/>
      ${knot}
      ${backHair}
      <ellipse cx="40" cy="46" rx="16.5" ry="20.5" fill="#f1d5be"/>
      <path d="M33 45 Q35 43.5 37 45 M43 45 Q45 43.5 47 45" stroke="#7c5c49" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <path d="M37 56 Q40 58 43 56" stroke="#b97b68" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      ${crown}
      ${bangs}
    </svg>
  `;
}

/**
 * Draws sleek architectural golden-ratio measurement lines & optional interactive calibration handles.
 */
function drawMeasurementBlueprint(ctx, points, toCanvas, analysis, calibrating, activeHandle) {
  const hairline = toCanvas(points.hairline);
  const brow = toCanvas(points.brow);
  const nose = toCanvas(points.noseBase);
  const chin = toCanvas(points.chin);
  const fL = toCanvas(points.foreheadL);
  const fR = toCanvas(points.foreheadR);
  const cL = toCanvas(points.cheekL);
  const cR = toCanvas(points.cheekR);
  const jL = toCanvas(points.jawL);
  const jR = toCanvas(points.jawR);

  ctx.save();

  if (points.contour && points.contour.length > 5) {
    ctx.strokeStyle = 'rgba(232, 198, 152, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    points.contour.forEach((pt, idx) => {
      const p = toCanvas(pt);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = 'rgba(245, 224, 192, 0.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(hairline.x, hairline.y);
  ctx.lineTo(chin.x, chin.y);
  ctx.stroke();
  ctx.setLineDash([]);

  const widthLines = [
    { a: fL, b: fR, label: '额宽', color: '#E8C698' },
    { a: cL, b: cR, label: '颧宽', color: '#7DD3C0' },
    { a: jL, b: jR, label: '下颌', color: '#F0A98A' }
  ];

  widthLines.forEach(({ a, b, label, color }) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    [a, b].forEach((pt) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const tw = ctx.measureText(label).width + 10;
    const lx = b.x + 6;
    const ly = b.y - 8;
    ctx.fillStyle = 'rgba(24, 21, 19, 0.76)';
    roundRect(ctx, lx, ly, tw, 16, 4);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(label, lx + 5, ly + 11.5);
  });

  if (analysis?.thirds) {
    const bracketX = Math.max(12, Math.min(fL.x, cL.x, jL.x) - 24);
    const levels = [hairline.y, brow.y, nose.y, chin.y];
    const pcts = [
      `上 ${analysis.thirds.upper}%`,
      `中 ${analysis.thirds.middle}%`,
      `下 ${analysis.thirds.lower}%`
    ];

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bracketX, levels[0]);
    ctx.lineTo(bracketX, levels[3]);
    levels.forEach((y) => {
      ctx.moveTo(bracketX - 4, y);
      ctx.lineTo(bracketX + 6, y);
    });
    ctx.stroke();

    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    for (let i = 0; i < 3; i++) {
      const midY = (levels[i] + levels[i + 1]) / 2;
      const text = pcts[i];
      const tw = ctx.measureText(text).width + 10;
      const px = Math.max(6, bracketX - tw - 4);
      ctx.fillStyle = 'rgba(24, 21, 19, 0.78)';
      roundRect(ctx, px, midY - 8, tw, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#F7EFE6';
      ctx.fillText(text, px + 5, midY + 3.5);
    }
  }

  if (calibrating) {
    const handleKeys = ['hairline', 'brow', 'noseBase', 'chin', 'foreheadL', 'foreheadR', 'cheekL', 'cheekR', 'jawL', 'jawR'];
    handleKeys.forEach((key) => {
      const p = toCanvas(points[key]);
      const isActive = activeHandle === key;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isActive ? 9 : 7, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#D97706' : 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#B8865B';
      ctx.stroke();
    });
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function exportDiagnosisReport({ sourceCanvas, faceShapeId, analysis, recommendations, gender }) {
  const shape = FACE_SHAPES[faceShapeId] || FACE_SHAPES.oval;
  const top3 = (recommendations || []).slice(0, 3);

  const W = 900;
  const H = 1320;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#1C1917';
  ctx.fillRect(0, 0, W, 150);

  ctx.fillStyle = '#D4A373';
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('ATELIER HAIR STUDIO · 专属脸型与发型诊断书', 56, 58);

  ctx.fillStyle = '#FAF7F2';
  ctx.font = '700 40px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(`${shape.name} · ${gender === 'male' ? '男士' : '女士'}发型方案`, 56, 114);

  const photoX = 56;
  const photoY = 186;
  const photoW = 310;
  const photoH = 410;
  ctx.save();
  roundRect(ctx, photoX, photoY, photoW, photoH, 20);
  ctx.clip();
  if (sourceCanvas) {
    ctx.drawImage(sourceCanvas, photoX, photoY, photoW, photoH);
  } else {
    ctx.fillStyle = '#EFE9E1';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.fillStyle = '#8C7B6B';
    ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText('问卷自测模式', photoX + 82, photoY + 215);
  }
  ctx.restore();

  const infoX = 402;
  ctx.fillStyle = '#B8865B';
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(shape.badge + (analysis?.confidence ? ` · 识别置信度 ${analysis.confidence}%` : ''), infoX, 214);

  ctx.fillStyle = '#1C1917';
  ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('扬长避短策略', infoX, 256);

  ctx.fillStyle = '#44403C';
  ctx.font = '400 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  let cy = drawWrappedText(ctx, shape.strategy, infoX, 294, 442, 32);

  if (analysis?.thirds) {
    cy += 18;
    ctx.fillStyle = '#1C1917';
    ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(`三庭比例：上庭 ${analysis.thirds.upper}% · 中庭 ${analysis.thirds.middle}% · 下庭 ${analysis.thirds.lower}%`, infoX, cy);
    cy += 34;
    ctx.fillStyle = '#57534E';
    ctx.font = '400 19px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(`脸长宽比 ${analysis.metrics.lengthToWidth}（${analysis.metrics.ratioNote}）`, infoX, cy);
    cy += 30;
    ctx.fillText(`下颌比例 ${analysis.metrics.jawToCheek}（${analysis.metrics.jawNote}）`, infoX, cy);
  }

  let y = 638;
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('最适合你的 TOP 3 发型', 56, y);
  y += 28;

  top3.forEach((item, idx) => {
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 56, y, W - 112, idx === 0 ? 195 : 112, 16);
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#D4A373' : '#E7E0D8';
    ctx.lineWidth = idx === 0 ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = '#B8865B';
    ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(`NO.${idx + 1}  契合度 ${item.matchScore}%`, 80, y + 36);

    ctx.fillStyle = '#1C1917';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(item.name, 265, y + 36);

    ctx.fillStyle = '#57534E';
    ctx.font = '400 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    if (idx === 0) {
      drawWrappedText(ctx, `理发店话术：${item.salonScript}`, 80, y + 74, W - 160, 28);
      y += 215;
    } else {
      drawWrappedText(ctx, `${item.subtitle} · ${item.tags.join(' / ')}`, 80, y + 74, W - 160, 26);
      y += 132;
    }
  });

  ctx.fillStyle = '#FDF2F2';
  roundRect(ctx, 56, y + 8, W - 112, 118, 16);
  ctx.fill();
  ctx.fillStyle = '#B91C1C';
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('避雷提醒（尽量避开）', 80, y + 42);
  ctx.fillStyle = '#7F1D1D';
  ctx.font = '400 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  const avoidStr = shape.avoidList.map((a) => `✗ ${a.name}`).join('    ');
  drawWrappedText(ctx, avoidStr, 80, y + 78, W - 160, 28);

  return out.toDataURL('image/png');
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = '';
  let currY = y;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, currY);
      line = ch;
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}
