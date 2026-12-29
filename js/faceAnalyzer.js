// Self-hosted MediaPipe FaceLandmarker wrapper + geometric face-shape classifier

let landmarkerInstance = null;
let loadPromise = null;

async function getLandmarker() {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const bundleUrl = new URL('../vendor/mediapipe/vision_bundle.mjs', import.meta.url).href;
    const wasmUrl = new URL('../vendor/mediapipe/wasm', import.meta.url).href;
    const modelUrl = new URL('../models/face_landmarker.task', import.meta.url).href;

    const visionModule = await import(bundleUrl);
    const { FilesetResolver, FaceLandmarker } = visionModule;
    const filesetResolver = await FilesetResolver.forVisionTasks(wasmUrl);

    const baseOptions = {
      modelAssetPath: modelUrl
    };

    try {
      landmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { ...baseOptions, delegate: 'GPU' },
        runningMode: 'IMAGE',
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false
      });
    } catch {
      landmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { ...baseOptions, delegate: 'CPU' },
        runningMode: 'IMAGE',
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false
      });
    }
    return landmarkerInstance;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Extracts key semantic facial points in normalized image space (0..1) from 478 MediaPipe landmarks.
 */
function extractControlPoints(lm) {
  const foreheadSkinTop = lm[10];
  const chin = lm[152];
  const browCenter = midpoint(lm[55], lm[285]);
  const noseBase = lm[2];

  // MediaPipe landmark 10 sits slightly below the true hairline; project ~15% of forehead-to-chin upward along face axis
  const axisX = foreheadSkinTop.x - chin.x;
  const axisY = foreheadSkinTop.y - chin.y;
  const hairline = {
    x: Math.max(0.02, Math.min(0.98, foreheadSkinTop.x + axisX * 0.14)),
    y: Math.max(0.02, Math.min(0.98, foreheadSkinTop.y + axisY * 0.14))
  };

  // Horizontal widths
  const foreheadL = lm[103];
  const foreheadR = lm[332];
  const cheekL = lm[234];
  const cheekR = lm[454];
  const jawL = lm[172];
  const jawR = lm[397];
  const chinSideL = lm[149];
  const chinSideR = lm[378];

  const eyeL = lm[33];
  const eyeR = lm[263];

  // Face oval contour indices for visualization
  const ovalIdx = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  const contour = ovalIdx.map((i) => ({ x: lm[i].x, y: lm[i].y }));

  return {
    hairline,
    brow: browCenter,
    noseBase: { x: noseBase.x, y: noseBase.y },
    chin: { x: chin.x, y: chin.y },
    foreheadL: { x: foreheadL.x, y: foreheadL.y },
    foreheadR: { x: foreheadR.x, y: foreheadR.y },
    cheekL: { x: cheekL.x, y: cheekL.y },
    cheekR: { x: cheekR.x, y: cheekR.y },
    jawL: { x: jawL.x, y: jawL.y },
    jawR: { x: jawR.x, y: jawR.y },
    chinSideL: { x: chinSideL.x, y: chinSideL.y },
    chinSideR: { x: chinSideR.x, y: chinSideR.y },
    eyeL: { x: eyeL.x, y: eyeL.y },
    eyeR: { x: eyeR.x, y: eyeR.y },
    contour
  };
}

/**
 * Generates default centered control points for manual calibration fallback when detection fails.
 */
export function createDefaultPoints() {
  return {
    hairline: { x: 0.50, y: 0.18 },
    brow: { x: 0.50, y: 0.36 },
    noseBase: { x: 0.50, y: 0.55 },
    chin: { x: 0.50, y: 0.74 },
    foreheadL: { x: 0.34, y: 0.27 },
    foreheadR: { x: 0.66, y: 0.27 },
    cheekL: { x: 0.30, y: 0.47 },
    cheekR: { x: 0.70, y: 0.47 },
    jawL: { x: 0.35, y: 0.63 },
    jawR: { x: 0.65, y: 0.63 },
    chinSideL: { x: 0.43, y: 0.71 },
    chinSideR: { x: 0.57, y: 0.71 },
    eyeL: { x: 0.40, y: 0.41 },
    eyeR: { x: 0.60, y: 0.41 },
    contour: []
  };
}

/**
 * Classifies face shape from semantic control points in normalized image coordinates,
 * accounting for image aspect ratio so pixel geometry is exact.
 */
export function classifyFaceFromPoints(points, imgWidth, imgHeight) {
  const toPx = (p) => ({ x: p.x * imgWidth, y: p.y * imgHeight });

  const hairline = toPx(points.hairline);
  const brow = toPx(points.brow);
  const noseBase = toPx(points.noseBase);
  const chin = toPx(points.chin);
  const fL = toPx(points.foreheadL);
  const fR = toPx(points.foreheadR);
  const cL = toPx(points.cheekL);
  const cR = toPx(points.cheekR);
  const jL = toPx(points.jawL);
  const jR = toPx(points.jawR);
  const csL = toPx(points.chinSideL || midpoint(points.jawL, points.chin));
  const csR = toPx(points.chinSideR || midpoint(points.jawR, points.chin));
  const eL = toPx(points.eyeL || { x: points.cheekL.x + 0.08, y: points.brow.y + 0.04 });
  const eR = toPx(points.eyeR || { x: points.cheekR.x - 0.08, y: points.brow.y + 0.04 });

  const faceLength = Math.max(1, dist(hairline, chin));
  const foreheadWidth = Math.max(1, dist(fL, fR));
  const cheekWidth = Math.max(1, dist(cL, cR));
  const jawWidth = Math.max(1, dist(jL, jR));
  const chinWidth = Math.max(1, dist(csL, csR));

  // Geometric ratios
  const lengthToWidth = faceLength / cheekWidth;
  const foreheadToCheek = foreheadWidth / cheekWidth;
  const jawToCheek = jawWidth / cheekWidth;
  const foreheadToJaw = foreheadWidth / jawWidth;
  const chinToJaw = chinWidth / jawWidth;

  // Facial thirds
  const upperH = Math.max(1, dist(hairline, brow));
  const middleH = Math.max(1, dist(brow, noseBase));
  const lowerH = Math.max(1, dist(noseBase, chin));
  const totalH = upperH + middleH + lowerH;
  const thirds = {
    upper: Math.round((upperH / totalH) * 100),
    middle: Math.round((middleH / totalH) * 100),
    lower: 100 - Math.round((upperH / totalH) * 100) - Math.round((middleH / totalH) * 100)
  };

  const tiltAngle = Math.atan2(eR.y - eL.y, eR.x - eL.x);

  // Weighted affinity scoring for the 6 classic face shapes
  const scores = {
    oval: 50,
    round: 50,
    square: 50,
    oblong: 50,
    heart: 50,
    diamond: 50
  };

  // 1. Length-to-Width ratio (typical oval ~1.35 - 1.50)
  if (lengthToWidth >= 1.53) {
    scores.oblong += 36 + Math.min(20, (lengthToWidth - 1.53) * 80);
    scores.oval += 6;
    scores.round -= 25;
  } else if (lengthToWidth <= 1.28) {
    scores.round += 32 + Math.min(20, (1.28 - lengthToWidth) * 90);
    scores.square += 14;
    scores.oblong -= 30;
  } else if (lengthToWidth >= 1.34 && lengthToWidth <= 1.49) {
    scores.oval += 22;
    scores.heart += 8;
    scores.diamond += 8;
  }

  // 2. Jawline fullness relative to cheekbone (square & round have wider jaw; heart & diamond taper sharply)
  if (jawToCheek >= 0.81) {
    scores.square += 28 + Math.min(18, (jawToCheek - 0.81) * 140);
    scores.round += 10;
    scores.heart -= 18;
    scores.diamond -= 16;
  } else if (jawToCheek <= 0.72) {
    scores.heart += 20;
    scores.diamond += 20;
    scores.square -= 20;
  } else {
    scores.oval += 14;
  }

  // 3. Forehead width relative to cheekbone & jaw
  if (foreheadToCheek >= 0.85 && foreheadToJaw >= 1.12) {
    scores.heart += 28 + Math.min(16, (foreheadToJaw - 1.12) * 70);
    scores.diamond -= 12;
  } else if (foreheadToCheek <= 0.81 && jawToCheek <= 0.78) {
    scores.diamond += 32 + Math.min(16, (0.81 - foreheadToCheek) * 140);
  } else if (foreheadToCheek >= 0.83 && jawToCheek >= 0.80) {
    scores.square += 16;
  }

  // 4. Chin bluntness vs sharpness (square has wider chin/jaw transition, round has medium soft chin, heart/diamond pointed)
  if (chinToJaw >= 0.56 && jawToCheek >= 0.79) {
    scores.square += 14;
  } else if (chinToJaw <= 0.46) {
    scores.heart += 12;
    scores.diamond += 10;
    scores.round -= 8;
  } else if (lengthToWidth <= 1.33 && chinToJaw > 0.46 && chinToJaw < 0.56) {
    scores.round += 12;
  }

  // 5. Balanced proportions bonus for Oval
  const balancedWidth = Math.abs(foreheadToCheek - 0.84) < 0.06 && Math.abs(jawToCheek - 0.76) < 0.05;
  if (balancedWidth && lengthToWidth >= 1.33 && lengthToWidth <= 1.50) {
    scores.oval += 18;
  }

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const primaryShape = ranked[0][0];
  const secondaryShape = ranked[1][0];
  const margin = Math.max(0, ranked[0][1] - ranked[1][1]);
  const confidence = Math.min(96, Math.max(74, Math.round(76 + margin * 0.65)));

  // Interpretive Chinese tags for metrics
  const ratioNote =
    lengthToWidth >= 1.53 ? '偏修长' :
    lengthToWidth <= 1.28 ? '偏圆润紧凑' : '匀称适中';

  const jawNote =
    jawToCheek >= 0.81 ? '线条偏宽有骨感' :
    jawToCheek <= 0.72 ? '明显收窄精致' : '柔和流畅';

  const foreheadNote =
    thirds.upper >= 36 ? '偏高宽（推荐有刘海修饰）' :
    thirds.upper <= 28 ? '偏短窄（建议露额拉高）' : '比例标准';

  const suggestedForehead =
    thirds.upper >= 36 ? 'high' :
    thirds.upper <= 28 ? 'low' : 'normal';

  return {
    primaryShape,
    secondaryShape,
    confidence,
    tiltAngle,
    thirds,
    suggestedForehead,
    metrics: {
      lengthToWidth: Number(lengthToWidth.toFixed(2)),
      foreheadToCheek: Number(foreheadToCheek.toFixed(2)),
      jawToCheek: Number(jawToCheek.toFixed(2)),
      ratioNote,
      jawNote,
      foreheadNote
    }
  };
}

/**
 * Runs local MediaPipe face landmark detection on an HTMLImageElement.
 */
export async function analyzeFaceImage(imgElement) {
  const landmarker = await getLandmarker();
  const result = landmarker.detect(imgElement);

  if (!result?.faceLandmarks || result.faceLandmarks.length === 0) {
    return { detected: false, points: createDefaultPoints(), analysis: null };
  }

  const lm = result.faceLandmarks[0];
  const points = extractControlPoints(lm);
  const analysis = classifyFaceFromPoints(points, imgElement.naturalWidth, imgElement.naturalHeight);
  return { detected: true, points, analysis };
}
