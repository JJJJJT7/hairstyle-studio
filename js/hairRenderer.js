// High-DPI HTML5 Canvas renderer for measurement blueprints, layered hairstyle try-on overlays, and downloadable report cards

import { FACE_SHAPES } from '../data/hairstyles.js';

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Computes image draw rectangle (cover/contain inside canvas)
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
 * Draws the user's photo, optional layered hairstyle try-on overlay, and optional golden-ratio measurement lines.
 */
export function renderStudioCanvas(canvas, state) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 360;
  const cssH = canvas.clientHeight || 480;

  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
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

  // 1. Hairstyle overlay (unless comparing original)
  if (!state.compareOriginal && state.selectedHairstyle && state.points) {
    drawHairstyleOverlay(ctx, state.points, toCanvas, state.selectedHairstyle, state.hairColor, state.overlayAdjust);
  }

  // 2. Measurement blueprint lines
  if (!state.compareOriginal && state.showBlueprint && state.points) {
    drawMeasurementBlueprint(ctx, state.points, toCanvas, state.analysis, state.calibrating, state.activeHandle);
  }

  ctx.restore();
  return rect;
}

/**
 * Draws a multi-layered, softly shaded artistic hairstyle preview aligned to face landmarks.
 */
function drawHairstyleOverlay(ctx, points, toCanvas, style, color, adjust) {
  const r = style.render;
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

  const cx = (cL.x + cR.x) / 2 + (adjust.offsetX || 0) * faceW * 0.4;
  const topY = hairline.y + (adjust.offsetY || 0) * faceH * 0.4;
  const scale = adjust.scale || 1.0;
  const angle = baseAngle + ((adjust.tilt || 0) * Math.PI) / 180;
  const alpha = adjust.opacity ?? 0.86;

  const baseHex = color?.hex || '#2c221d';
  const hiHex = color?.highlight || '#5d493e';

  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const hw = faceW * 0.5;
  const crownLift = faceH * r.crown;
  const sideExtra = faceW * r.sideWidth;
  const dropY = faceH * (1 + r.lengthFactor);

  // Soft outer drop shadow for realism
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = Math.max(8, faceW * 0.08);
  ctx.shadowOffsetY = 4;

  // --- LAYER A: Back / side volume silhouette (for medium, long, bob, medium-m) ---
  if (r.category === 'long' || r.category === 'medium' || r.category === 'bob' || r.category === 'medium-m') {
    const grad = ctx.createLinearGradient(0, -crownLift, 0, dropY);
    grad.addColorStop(0, hexToRgba(baseHex, alpha * 0.96));
    grad.addColorStop(0.35, hexToRgba(hiHex, alpha * 0.88));
    grad.addColorStop(0.75, hexToRgba(baseHex, alpha * 0.90));
    grad.addColorStop(1, hexToRgba(baseHex, alpha * 0.55));

    ctx.fillStyle = grad;

    // Left outer hair curtain
    drawSideCurtain(ctx, -1, hw, faceH, crownLift, sideExtra, dropY, r.wave, r.category);
    // Right outer hair curtain
    drawSideCurtain(ctx, 1, hw, faceH, crownLift, sideExtra, dropY, r.wave, r.category);
  }

  // --- LAYER B: Crown dome / top mass ---
  const crownGrad = ctx.createRadialGradient(0, -crownLift * 0.45, faceW * 0.06, 0, 0, hw + sideExtra * 1.1);
  crownGrad.addColorStop(0, hexToRgba(hiHex, alpha * 0.95));
  crownGrad.addColorStop(0.55, hexToRgba(baseHex, alpha * 0.96));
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
    const templeY = r.category === 'short-m' ? faceH * 0.24 : faceH * 0.34;
    const sideSpan = hw + sideExtra * (r.category === 'short-m' ? 0.55 : 0.85);
    ctx.moveTo(-sideSpan, templeY);
    ctx.bezierCurveTo(
      -sideSpan * 1.05, -crownLift * 0.85,
      -hw * 0.55, -crownLift * 1.25,
      0, -crownLift * 1.22
    );
    ctx.bezierCurveTo(
      hw * 0.55, -crownLift * 1.25,
      sideSpan * 1.05, -crownLift * 0.85,
      sideSpan, templeY
    );
    ctx.quadraticCurveTo(hw * 0.65, faceH * 0.05, 0, faceH * 0.04);
    ctx.quadraticCurveTo(-hw * 0.65, faceH * 0.05, -sideSpan, templeY);
  }
  ctx.closePath();
  ctx.fill();

  // --- LAYER C: Bangs / Fringe styling ---
  ctx.shadowBlur = 4;
  drawBangs(ctx, r.bangs, hw, faceH, crownLift, sideExtra, baseHex, hiHex, alpha);

  // --- LAYER D: Hair sheen highlight & fine strands for realism ---
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  // Gloss halo on crown
  ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.16);
  ctx.lineWidth = Math.max(2, faceW * 0.032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, faceH * 0.08, hw * 0.78, Math.PI * 1.22, Math.PI * 1.78);
  ctx.stroke();

  // Subtle flowing hair strand strokes
  ctx.strokeStyle = hexToRgba(hiHex, alpha * 0.42);
  ctx.lineWidth = Math.max(1, faceW * 0.009);
  const strandCount = r.category === 'buzz' ? 0 : 12;
  for (let i = 0; i < strandCount; i++) {
    const t = (i / (strandCount - 1)) * 2 - 1; // -1 .. 1
    const sx = t * hw * 0.72;
    const sy = -crownLift * (0.95 - Math.abs(t) * 0.35);
    const ex = t * (hw + sideExtra * 0.65);
    const ey = (r.category === 'short-m' || r.category === 'short-f')
      ? faceH * (0.18 + Math.abs(t) * 0.14)
      : Math.min(dropY * 0.82, faceH * (0.45 + Math.abs(t) * 0.55));
    const ctrlX = (sx + ex) / 2 + Math.sin(i * 1.7) * faceW * 0.06 * (r.wave + 0.2);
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
  const innerMidX = dir * (hw * (category === 'bob' ? 0.82 : 0.92));
  const innerBotX = dir * (hw * (category === 'bob' ? 0.58 : 0.78));
  const waveAmp = faceH * 0.055 * wave;

  ctx.beginPath();
  ctx.moveTo(dir * hw * 0.25, -crownLift * 1.05);
  ctx.bezierCurveTo(
    outerX * 1.05, -crownLift * 0.6,
    outerX + dir * waveAmp, faceH * 0.32,
    outerX - dir * waveAmp * 0.6, faceH * 0.68
  );
  ctx.bezierCurveTo(
    outerX + dir * waveAmp * 1.1, (faceH * 0.68 + dropY) / 2,
    outerX * (category === 'bob' ? 0.88 : 1.02), dropY - faceH * 0.08,
    innerBotX + dir * sideExtra * 0.42, dropY
  );
  // Soft inner edge framing cheek & jaw without covering eyes/nose
  ctx.quadraticCurveTo(
    innerBotX, dropY - faceH * 0.06,
    innerMidX, faceH * 0.68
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
  grad.addColorStop(0, hexToRgba(baseHex, alpha * 0.94));
  grad.addColorStop(0.65, hexToRgba(hiHex, alpha * 0.82));
  grad.addColorStop(1, hexToRgba(baseHex, alpha * 0.48));
  ctx.fillStyle = grad;

  if (bangsType === 'curtain') {
    // Graceful French curtain bangs parting in center and sweeping over cheekbones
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
  } else if (bangsType === 'air') {
    // Soft wispy Korean air bangs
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
    // Textured split crop bangs with subtle forehead peak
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
    // Iconic 3:7 comma curve on right + lifted sweep on left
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
    // Upward forward textured spikes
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
    // Swept back lifted quiff
    ctx.beginPath();
    ctx.moveTo(-hw * 0.86, faceH * 0.06);
    ctx.bezierCurveTo(-hw * 0.45, -crownLift * 1.15, hw * 0.45, -crownLift * 1.35, hw * 0.88, faceH * 0.04);
    ctx.quadraticCurveTo(0, -crownLift * 0.25, -hw * 0.86, faceH * 0.06);
    ctx.closePath();
    ctx.fill();
  } else if (bangsType === 'm-curly') {
    // Soft bouncy curls along forehead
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

  // Subtle contour polygon if detected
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

  // Center vertical symmetry axis
  ctx.strokeStyle = 'rgba(245, 224, 192, 0.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(hairline.x, hairline.y);
  ctx.lineTo(chin.x, chin.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Three horizontal width lines (Forehead, Cheekbone, Jawline)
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

    // End ticks
    [a, b].forEach((pt) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Small tag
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

  // Facial thirds guide bracket on the left side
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

  // Draggable handles when calibrating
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

/**
 * Generates a high-craft downloadable PNG report card for the user to save and show their hairstylist.
 */
export function exportDiagnosisReport({ sourceCanvas, faceShapeId, analysis, recommendations, gender }) {
  const shape = FACE_SHAPES[faceShapeId] || FACE_SHAPES.oval;
  const top3 = (recommendations || []).slice(0, 3);

  const W = 900;
  const H = 1320;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  // Warm luxury paper background
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, W, H);

  // Top dark editorial header band
  ctx.fillStyle = '#1C1917';
  ctx.fillRect(0, 0, W, 150);

  ctx.fillStyle = '#D4A373';
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('ATELIER HAIR STUDIO · 专属脸型与发型诊断书', 56, 58);

  ctx.fillStyle = '#FAF7F2';
  ctx.font = '700 40px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(`${shape.name} · ${gender === 'male' ? '男士' : '女士'}发型方案`, 56, 114);

  // Left: Portrait snapshot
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

  // Right: Face Diagnosis Summary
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

  // Top 3 Recommended Hairstyles section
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

  // Avoid Box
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
