import { FACE_SHAPES, HAIR_COLORS, HAIRSTYLES, recommendHairstyles } from '../data/hairstyles.js';
import { analyzeFaceImage, classifyFaceFromPoints, createDefaultPoints } from './faceAnalyzer.js';
import { renderStudioCanvas, exportDiagnosisReport, getImageDrawRect } from './hairRenderer.js';

const STORAGE_KEY_API = 'atelier_hair_gemini_api_key';

const state = {
  mode: 'photo',
  gender: 'female',
  faceShape: 'oval',
  profile: {
    hairType: 'normal',
    volume: 'medium',
    maintenance: 'easy',
    forehead: 'auto'
  },
  filter: 'all',
  image: null,
  imageDataUrl: null,
  points: null,
  analysis: null,
  detected: false,
  showBlueprint: true,
  calibrating: false,
  activeHandle: null,
  compareOriginal: false,
  selectedHairstyle: null,
  hairColor: HAIR_COLORS[1], // Default soft dark tea brown
  overlayAdjust: { scale: 1, offsetX: 0, offsetY: 0, tilt: 0, opacity: 0.86 },
  recommendations: [],
  cameraStream: null,
  aiResultDataUrl: null
};

// DOM References
const $ = (id) => document.getElementById(id);

const els = {
  studioCanvas: $('studioCanvas'),
  uploadZone: $('uploadZone'),
  cameraView: $('cameraView'),
  cameraVideo: $('cameraVideo'),
  canvasStageWrap: $('canvasStageWrap'),
  analyzingOverlay: $('analyzingOverlay'),
  calibrateBanner: $('calibrateBanner'),
  detectNotice: $('detectNotice'),
  photoInput: $('photoInput'),
  openCameraBtn: $('openCameraBtn'),
  cancelCameraBtn: $('cancelCameraBtn'),
  capturePhotoBtn: $('capturePhotoBtn'),
  toggleBlueprintBtn: $('toggleBlueprintBtn'),
  toggleCalibrateBtn: $('toggleCalibrateBtn'),
  compareHoldBtn: $('compareHoldBtn'),
  changePhotoBtn: $('changePhotoBtn'),
  activeTryonName: $('activeTryonName'),
  clearTryonBtn: $('clearTryonBtn'),
  tryonControlsBody: $('tryonControlsBody'),
  colorSwatches: $('colorSwatches'),
  activeColorNote: $('activeColorNote'),
  adjScale: $('adjScale'),
  adjY: $('adjY'),
  adjX: $('adjX'),
  adjOpacity: $('adjOpacity'),
  resetAdjustBtn: $('resetAdjustBtn'),
  jumpToAiFromTryonBtn: $('jumpToAiFromTryonBtn'),
  diagShapeName: $('diagShapeName'),
  diagConfidence: $('diagConfidence'),
  diagShapeBadge: $('diagShapeBadge'),
  exportReportBtn: $('exportReportBtn'),
  shapeSwitcher: $('shapeSwitcher'),
  metricsSection: $('metricsSection'),
  thirdsSummary: $('thirdsSummary'),
  barUpper: $('barUpper'),
  barMiddle: $('barMiddle'),
  barLower: $('barLower'),
  mRatio: $('mRatio'),
  mRatioNote: $('mRatioNote'),
  mForehead: $('mForehead'),
  mForeheadNote: $('mForeheadNote'),
  mJaw: $('mJaw'),
  mJawNote: $('mJawNote'),
  diagStrategy: $('diagStrategy'),
  diagDoList: $('diagDoList'),
  recommendationsList: $('recommendationsList'),
  avoidList: $('avoidList'),
  quizForm: $('quizForm'),
  toggleProfileBtn: $('toggleProfileBtn'),
  profileFields: $('profileFields'),
  // AI tab
  geminiApiKeyInput: $('geminiApiKeyInput'),
  toggleKeyVisibilityBtn: $('toggleKeyVisibilityBtn'),
  clearKeyBtn: $('clearKeyBtn'),
  aiSourceThumb: $('aiSourceThumb'),
  aiPhotoStatusText: $('aiPhotoStatusText'),
  aiPhotoInput: $('aiPhotoInput'),
  aiStyleSelect: $('aiStyleSelect'),
  aiColorSelect: $('aiColorSelect'),
  aiCustomNotes: $('aiCustomNotes'),
  generateAiBtn: $('generateAiBtn'),
  aiErrorBox: $('aiErrorBox'),
  aiEmptyResult: $('aiEmptyResult'),
  aiLoadingResult: $('aiLoadingResult'),
  aiCompareWrap: $('aiCompareWrap'),
  aiBeforeImg: $('aiBeforeImg'),
  aiAfterImg: $('aiAfterImg'),
  compareAfterMask: $('compareAfterMask'),
  compareDivider: $('compareDivider'),
  compareSlider: $('compareSlider'),
  aiCommentaryBox: $('aiCommentaryBox'),
  downloadAiBtn: $('downloadAiBtn'),
  toast: $('toast')
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2400);
}

// ==================== INITIALIZATION ====================
function init() {
  initShapeSwitcher();
  initColorSwatches();
  initAiSelectors();
  restoreSavedApiKey();
  bindEvents();
  refreshRecommendationsAndUI();
}

function initShapeSwitcher() {
  els.shapeSwitcher.innerHTML = Object.values(FACE_SHAPES)
    .map((s) => `<button type="button" class="shape-pill" data-shape="${s.id}">${s.name}</button>`)
    .join('');

  els.shapeSwitcher.addEventListener('click', (e) => {
    const btn = e.target.closest('.shape-pill');
    if (!btn) return;
    state.faceShape = btn.dataset.shape;
    refreshRecommendationsAndUI();
  });
}

function initColorSwatches() {
  els.colorSwatches.innerHTML = HAIR_COLORS.map((c) => `
    <button
      type="button"
      class="swatch-btn ${c.id === state.hairColor.id ? 'active' : ''}"
      data-color="${c.id}"
      title="${c.name}：${c.note}"
      style="background: linear-gradient(135deg, ${c.highlight}, ${c.hex});"
    ></button>
  `).join('');
  els.activeColorNote.textContent = `${state.hairColor.name} · ${state.hairColor.note}`;

  els.colorSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    const found = HAIR_COLORS.find((c) => c.id === btn.dataset.color);
    if (!found) return;
    state.hairColor = found;
    els.colorSwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.toggle('active', b === btn));
    els.activeColorNote.textContent = `${found.name} · ${found.note}`;
    redrawCanvas();
  });
}

function initAiSelectors() {
  populateAiStyleSelect();
  els.aiColorSelect.innerHTML = [
    `<option value="保持原发色">保持原发色（最自然）</option>`,
    ...HAIR_COLORS.map((c) => `<option value="${c.en}">${c.name}（${c.note}）</option>`)
  ].join('');
}

function populateAiStyleSelect(preferredId) {
  const list = HAIRSTYLES.filter((h) => h.gender === state.gender);
  els.aiStyleSelect.innerHTML = list
    .map((h) => `<option value="${h.id}">${h.name} — ${h.subtitle}</option>`)
    .join('');
  if (preferredId && list.some((h) => h.id === preferredId)) {
    els.aiStyleSelect.value = preferredId;
  }
}

function restoreSavedApiKey() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_API);
    if (saved) els.geminiApiKeyInput.value = saved;
  } catch {
    // Ignore storage restriction
  }
}

// ==================== EVENT BINDINGS ====================
function bindEvents() {
  // Gender switch
  document.querySelectorAll('.gender-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextGender = btn.dataset.gender;
      if (state.gender === nextGender) return;
      state.gender = nextGender;
      state.selectedHairstyle = null;
      document.querySelectorAll('.gender-btn').forEach((b) => b.classList.toggle('active', b === btn));
      populateAiStyleSelect();
      updateTryonPanelUI();
      refreshRecommendationsAndUI();
      redrawCanvas();
    });
  });

  // Mode tabs
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  // Profile collapse
  els.toggleProfileBtn.addEventListener('click', () => {
    const collapsed = els.profileFields.classList.toggle('hidden');
    els.toggleProfileBtn.textContent = collapsed ? '展开设置' : '收起';
  });

  // Profile chips
  document.querySelectorAll('.chip-row').forEach((row) => {
    row.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const key = row.dataset.profile;
      state.profile[key] = chip.dataset.value;
      row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      refreshRecommendationsAndUI();
    });
  });

  // Filter tabs
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.filter = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
      renderRecommendationsList();
    });
  });

  // Photo uploads
  els.photoInput.addEventListener('change', (e) => handleFileSelection(e.target.files?.[0]));
  els.aiPhotoInput.addEventListener('change', (e) => handleFileSelection(e.target.files?.[0], true));
  els.changePhotoBtn.addEventListener('click', () => els.photoInput.click());

  // Camera
  els.openCameraBtn.addEventListener('click', startCamera);
  els.cancelCameraBtn.addEventListener('click', stopCamera);
  els.capturePhotoBtn.addEventListener('click', captureFromCamera);

  // Canvas toolbar
  els.toggleBlueprintBtn.addEventListener('click', () => {
    state.showBlueprint = !state.showBlueprint;
    els.toggleBlueprintBtn.classList.toggle('active', state.showBlueprint);
    redrawCanvas();
  });

  els.toggleCalibrateBtn.addEventListener('click', () => {
    state.calibrating = !state.calibrating;
    if (state.calibrating) {
      state.showBlueprint = true;
      els.toggleBlueprintBtn.classList.add('active');
    }
    els.toggleCalibrateBtn.classList.toggle('active', state.calibrating);
    els.calibrateBanner.classList.toggle('hidden', !state.calibrating);
    redrawCanvas();
  });

  // Press & hold compare original
  const startHold = () => { state.compareOriginal = true; redrawCanvas(); };
  const endHold = () => { state.compareOriginal = false; redrawCanvas(); };
  els.compareHoldBtn.addEventListener('mousedown', startHold);
  els.compareHoldBtn.addEventListener('touchstart', startHold, { passive: true });
  window.addEventListener('mouseup', endHold);
  window.addEventListener('touchend', endHold);

  // Try-on sliders
  const syncSliders = () => {
    state.overlayAdjust.scale = parseFloat(els.adjScale.value);
    state.overlayAdjust.offsetY = parseFloat(els.adjY.value);
    state.overlayAdjust.offsetX = parseFloat(els.adjX.value);
    state.overlayAdjust.opacity = parseFloat(els.adjOpacity.value);
    redrawCanvas();
  };
  [els.adjScale, els.adjY, els.adjX, els.adjOpacity].forEach((input) => {
    input.addEventListener('input', syncSliders);
  });

  els.resetAdjustBtn.addEventListener('click', () => {
    state.overlayAdjust = { scale: 1, offsetX: 0, offsetY: 0, tilt: 0, opacity: 0.86 };
    els.adjScale.value = '1';
    els.adjY.value = '0';
    els.adjX.value = '0';
    els.adjOpacity.value = '0.86';
    redrawCanvas();
  });

  els.clearTryonBtn.addEventListener('click', () => {
    state.selectedHairstyle = null;
    updateTryonPanelUI();
    renderRecommendationsList();
    redrawCanvas();
  });

  els.jumpToAiFromTryonBtn.addEventListener('click', () => {
    if (state.selectedHairstyle) {
      populateAiStyleSelect(state.selectedHairstyle.id);
    }
    switchMode('ai');
  });

  // Canvas pointer dragging for calibration handles
  bindCanvasCalibrationDrag();

  // Export diagnosis report card
  els.exportReportBtn.addEventListener('click', () => {
    const dataUrl = exportDiagnosisReport({
      sourceCanvas: state.image ? els.studioCanvas : null,
      faceShapeId: state.faceShape,
      analysis: state.analysis,
      recommendations: state.recommendations,
      gender: state.gender
    });
    downloadDataUrl(dataUrl, `发艺私教-${FACE_SHAPES[state.faceShape].name}发型方案.png`);
    showToast('已保存专属诊断报告长图！');
  });

  // Quiz submission
  els.quizForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(els.quizForm);
    const widest = fd.get('qWidest');
    const length = fd.get('qLength');
    const jaw = fd.get('qJaw');
    const temple = fd.get('qTemple');

    let shape = 'oval';
    if (length === 'long') {
      shape = 'oblong';
    } else if (widest === 'equal' && jaw === 'angular') {
      shape = 'square';
    } else if (length === 'short' && jaw === 'soft') {
      shape = 'round';
    } else if (widest === 'forehead' || (jaw === 'pointed' && temple === 'wide')) {
      shape = 'heart';
    } else if (temple === 'narrow' && widest === 'cheek') {
      shape = 'diamond';
    } else if (jaw === 'angular') {
      shape = 'square';
    } else if (length === 'short') {
      shape = 'round';
    }

    state.faceShape = shape;
    if (temple === 'wide') {
      state.profile.forehead = 'high';
      syncProfileChips();
    }
    switchMode('photo');
    refreshRecommendationsAndUI();
    showToast(`自测结果：你最接近【${FACE_SHAPES[shape].name}】，已为你排好推荐发型！`);
    els.diagnosisCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // AI API key storage
  els.geminiApiKeyInput.addEventListener('change', () => {
    try {
      const val = els.geminiApiKeyInput.value.trim();
      if (val) localStorage.setItem(STORAGE_KEY_API, val);
      else localStorage.removeItem(STORAGE_KEY_API);
    } catch {
      // ignore
    }
  });

  els.toggleKeyVisibilityBtn.addEventListener('click', () => {
    const isPwd = els.geminiApiKeyInput.type === 'password';
    els.geminiApiKeyInput.type = isPwd ? 'text' : 'password';
    els.toggleKeyVisibilityBtn.textContent = isPwd ? '隐藏' : '显示';
  });

  els.clearKeyBtn.addEventListener('click', () => {
    els.geminiApiKeyInput.value = '';
    try { localStorage.removeItem(STORAGE_KEY_API); } catch {}
    showToast('已从本地浏览器清除 API Key');
  });

  // AI Generate
  els.generateAiBtn.addEventListener('click', runAiHairstyleGeneration);

  // Before/After Slider
  els.compareSlider.addEventListener('input', () => {
    const val = Number(els.compareSlider.value);
    els.compareAfterMask.style.clipPath = `inset(0 0 0 ${100 - val}%)`;
    els.compareDivider.style.left = `${100 - val}%`;
  });

  els.downloadAiBtn.addEventListener('click', () => {
    if (!state.aiResultDataUrl) return;
    downloadDataUrl(state.aiResultDataUrl, 'AI真人换发型效果图.png');
    showToast('高清效果图已开始下载');
  });

  window.addEventListener('resize', redrawCanvas);
}

function switchMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === mode));
  document.querySelectorAll('.mode-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${mode}`));
  if (mode === 'photo') {
    setTimeout(redrawCanvas, 40);
  }
}

function syncProfileChips() {
  document.querySelectorAll('.chip-row').forEach((row) => {
    const key = row.dataset.profile;
    row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.value === state.profile[key]));
  });
}

// ==================== PHOTO UPLOAD & CAMERA ====================
async function handleFileSelection(file, stayOnAi = false) {
  if (!file) return;
  const dataUrl = await resizeImageFile(file, 1280);
  await loadPortraitDataUrl(dataUrl, stayOnAi);
}

function resizeImageFile(file, maxDim) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    showToast('当前浏览器不支持摄像头，请从相册选择照片');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } },
      audio: false
    });
    state.cameraStream = stream;
    els.cameraVideo.srcObject = stream;
    els.uploadZone.classList.add('hidden');
    els.canvasStageWrap.classList.add('hidden');
    els.cameraView.classList.remove('hidden');
  } catch {
    showToast('无法打开摄像头，请检查权限或改为相册上传');
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  els.cameraView.classList.add('hidden');
  if (state.image) els.canvasStageWrap.classList.remove('hidden');
  else els.uploadZone.classList.remove('hidden');
}

async function captureFromCamera() {
  const video = els.cameraVideo;
  if (!video.videoWidth) return;
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext('2d');
  // Mirror horizontally to match front selfie preview
  ctx.translate(c.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, c.width, c.height);
  stopCamera();
  await loadPortraitDataUrl(c.toDataURL('image/jpeg', 0.92), false);
}

async function loadPortraitDataUrl(dataUrl, stayOnAi = false) {
  const img = new Image();
  img.src = dataUrl;
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = rej;
  });

  state.image = img;
  state.imageDataUrl = dataUrl;

  // Sync AI tab photo thumbnail
  els.aiSourceThumb.src = dataUrl;
  els.aiSourceThumb.classList.remove('hidden');
  els.aiPhotoStatusText.textContent = '已就绪（点击右侧可更换照片）';

  els.uploadZone.classList.add('hidden');
  els.cameraView.classList.add('hidden');
  els.canvasStageWrap.classList.remove('hidden');
  els.analyzingOverlay.classList.remove('hidden');
  els.detectNotice.classList.add('hidden');

  redrawCanvas();

  try {
    const result = await analyzeFaceImage(img);
    state.points = result.points;
    state.detected = result.detected;

    if (result.detected && result.analysis) {
      state.analysis = result.analysis;
      state.faceShape = result.analysis.primaryShape;
      els.detectNotice.classList.add('hidden');
      showToast(`识别完成：你的脸型最接近【${FACE_SHAPES[state.faceShape].name}】`);
    } else {
      state.points = createDefaultPoints();
      state.analysis = classifyFaceFromPoints(state.points, img.naturalWidth, img.naturalHeight);
      state.faceShape = state.analysis.primaryShape;
      state.calibrating = true;
      els.toggleCalibrateBtn.classList.add('active');
      els.calibrateBanner.classList.remove('hidden');
      els.detectNotice.textContent = '未能清晰锁定正脸，已开启「手动微调点位」：拖动圆点对齐额头、颧骨与下颌即可精准计算，或换一张正脸照片。';
      els.detectNotice.classList.remove('hidden');
    }
  } catch (err) {
    console.error(err);
    state.points = createDefaultPoints();
    state.analysis = classifyFaceFromPoints(state.points, img.naturalWidth, img.naturalHeight);
    state.faceShape = state.analysis.primaryShape;
    state.calibrating = true;
    els.toggleCalibrateBtn.classList.add('active');
    els.calibrateBanner.classList.remove('hidden');
    els.detectNotice.textContent = '本地人脸模型初始化受限，已自动切换为手动点位测量模式，拖动圆点对齐轮廓即可算出脸型。';
    els.detectNotice.classList.remove('hidden');
  } finally {
    els.analyzingOverlay.classList.add('hidden');
    refreshRecommendationsAndUI();
    redrawCanvas();
    if (!stayOnAi && state.mode !== 'photo') switchMode('photo');
  }
}

// ==================== CANVAS RENDER & CALIBRATION DRAG ====================
function redrawCanvas() {
  if (!state.image) return;
  renderStudioCanvas(els.studioCanvas, state);
}

function bindCanvasCalibrationDrag() {
  const handleKeys = ['hairline', 'brow', 'noseBase', 'chin', 'foreheadL', 'foreheadR', 'cheekL', 'cheekR', 'jawL', 'jawR'];

  const getPointerNormalized = (clientX, clientY) => {
    const bounds = els.studioCanvas.getBoundingClientRect();
    const x = clientX - bounds.left;
    const y = clientY - bounds.top;
    const drawRect = getImageDrawRect(state.image, bounds.width, bounds.height);
    return {
      cx: x,
      cy: y,
      nx: Math.max(0.02, Math.min(0.98, (x - drawRect.x) / drawRect.w)),
      ny: Math.max(0.02, Math.min(0.98, (y - drawRect.y) / drawRect.h)),
      drawRect
    };
  };

  const onDown = (clientX, clientY) => {
    if (!state.calibrating || !state.image || !state.points) return;
    const pos = getPointerNormalized(clientX, clientY);
    let bestKey = null;
    let bestDist = 26;

    for (const key of handleKeys) {
      const pt = state.points[key];
      const px = pos.drawRect.x + pt.x * pos.drawRect.w;
      const py = pos.drawRect.y + pt.y * pos.drawRect.h;
      const d = Math.hypot(pos.cx - px, pos.cy - py);
      if (d < bestDist) {
        bestDist = d;
        bestKey = key;
      }
    }

    if (bestKey) {
      state.activeHandle = bestKey;
      redrawCanvas();
    }
  };

  const onMove = (clientX, clientY) => {
    if (!state.activeHandle || !state.image || !state.points) return;
    const pos = getPointerNormalized(clientX, clientY);
    state.points[state.activeHandle] = { x: pos.nx, y: pos.ny };
    state.analysis = classifyFaceFromPoints(state.points, state.image.naturalWidth, state.image.naturalHeight);
    state.faceShape = state.analysis.primaryShape;
    redrawCanvas();
  };

  const onUp = () => {
    if (!state.activeHandle) return;
    state.activeHandle = null;
    refreshRecommendationsAndUI();
    redrawCanvas();
  };

  els.studioCanvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onUp);

  els.studioCanvas.addEventListener('touchstart', (e) => {
    if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (state.activeHandle && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', onUp);
}

// ==================== DIAGNOSIS & RECOMMENDATIONS RENDER ====================
function refreshRecommendationsAndUI() {
  const shape = FACE_SHAPES[state.faceShape] || FACE_SHAPES.oval;
  const effectiveForehead = state.profile.forehead === 'auto'
    ? (state.analysis?.suggestedForehead || 'normal')
    : state.profile.forehead;

  state.recommendations = recommendHairstyles({
    gender: state.gender,
    faceShape: state.faceShape,
    hairType: state.profile.hairType,
    volume: state.profile.volume,
    maintenance: state.profile.maintenance,
    forehead: effectiveForehead
  });

  // Update shape header
  els.diagShapeName.textContent = `${shape.name}`;
  els.diagShapeBadge.textContent = `${shape.en} · ${shape.badge} — ${shape.summary}`;
  els.exportReportBtn.classList.remove('hidden');

  if (state.analysis) {
    els.diagConfidence.textContent = `匹配度 ${state.analysis.confidence}%`;
    els.diagConfidence.classList.remove('hidden');
    els.metricsSection.classList.remove('hidden');

    const { upper, middle, lower } = state.analysis.thirds;
    els.barUpper.style.width = `${upper}%`;
    els.barUpper.textContent = `上 ${upper}%`;
    els.barMiddle.style.width = `${middle}%`;
    els.barMiddle.textContent = `中 ${middle}%`;
    els.barLower.style.width = `${lower}%`;
    els.barLower.textContent = `下 ${lower}%`;

    const maxDiff = Math.max(Math.abs(upper - 33), Math.abs(middle - 33), Math.abs(lower - 33));
    els.thirdsSummary.textContent = maxDiff <= 4 ? '三庭匀称' : (upper > 36 ? '上庭略长，适合刘海修饰' : lower > 36 ? '下庭偏长，适合蓬松侧分' : '中庭偏立体');

    els.mRatio.textContent = state.analysis.metrics.lengthToWidth;
    els.mRatioNote.textContent = state.analysis.metrics.ratioNote;
    els.mForehead.textContent = state.analysis.metrics.foreheadToCheek;
    els.mForeheadNote.textContent = state.analysis.metrics.foreheadNote;
    els.mJaw.textContent = state.analysis.metrics.jawToCheek;
    els.mJawNote.textContent = state.analysis.metrics.jawNote;
  } else {
    els.diagConfidence.classList.add('hidden');
    els.metricsSection.classList.add('hidden');
  }

  els.shapeSwitcher.querySelectorAll('.shape-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.shape === state.faceShape);
  });

  els.diagStrategy.textContent = shape.strategy;
  els.diagDoList.innerHTML = shape.doList.map((d) => `<li>${d}</li>`).join('');

  els.avoidList.innerHTML = shape.avoidList.map((a) => `
    <div class="avoid-item">
      <strong>✗ ${a.name}</strong>
      <p>${a.reason}</p>
    </div>
  `).join('');

  renderRecommendationsList();
}

function renderRecommendationsList() {
  let list = state.recommendations;
  if (state.filter === 'top') {
    list = list.filter((h) => h.matchScore >= 88);
  } else if (state.filter === 'easy') {
    list = list.filter((h) => h.maintenance.includes('easy'));
  }

  if (list.length === 0) {
    els.recommendationsList.innerHTML = `<div class="card" style="padding:20px;text-align:center;color:var(--ink-muted)">当前筛选条件下暂无发型，点击「全部」查看完整推荐列表。</div>`;
    return;
  }

  els.recommendationsList.innerHTML = list.map((item, idx) => {
    const isPreviewing = state.selectedHairstyle?.id === item.id;
    return `
      <article class="hair-card ${isPreviewing ? 'is-previewing' : ''}" data-id="${item.id}">
        <div class="hair-card-top">
          <div>
            ${idx < 3 ? `<span class="hair-rank">TOP ${idx + 1} 推荐</span>` : ''}
            <h3>${item.name}</h3>
            <p class="hair-subtitle">${item.subtitle}</p>
          </div>
          <div class="score-pill ${item.matchScore >= 90 ? 'high' : ''}">
            ${item.matchScore}% 契合
          </div>
        </div>

        <div class="tag-row">
          ${item.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          ${item.matchReasons.slice(0, 2).map((r) => `<span class="tag" style="background:#f5ebe0;color:#93643d">✓ ${r}</span>`).join('')}
        </div>

        <p class="hair-why">${item.whyItWorks}</p>

        <div class="salon-box">
          <div class="salon-box-head">
            <span>✂️ 理发店 Tony 老师沟通话术</span>
            <button type="button" class="text-btn copy-script-btn" data-id="${item.id}">复制话术</button>
          </div>
          <p>${item.salonScript}</p>
        </div>

        <p class="daily-care">💡 日常打理：${item.dailyCare}</p>

        <div class="hair-card-actions">
          <button type="button" class="btn btn-sm ${isPreviewing ? 'btn-accent' : 'btn-primary'} tryon-btn" data-id="${item.id}">
            ${isPreviewing ? '✓ 正在试戴预览' : '🪞 试戴预览'}
          </button>
          <button type="button" class="btn btn-sm btn-secondary ai-jump-btn" data-id="${item.id}">
            ✨ AI 真人效果图
          </button>
        </div>
      </article>
    `;
  }).join('');

  els.recommendationsList.querySelectorAll('.copy-script-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = HAIRSTYLES.find((h) => h.id === btn.dataset.id);
      if (!item) return;
      navigator.clipboard?.writeText(`【${item.name}】${item.salonScript}`).then(
        () => showToast('理发店话术已复制，去剪头发直接给发型师看！'),
        () => showToast('复制失败，请长按文字手动复制')
      );
    });
  });

  els.recommendationsList.querySelectorAll('.tryon-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = HAIRSTYLES.find((h) => h.id === btn.dataset.id);
      if (!item) return;
      if (!state.image) {
        showToast('请先在上方上传或拍摄一张照片，再试戴预览哦！');
        els.uploadZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      state.selectedHairstyle = item;
      updateTryonPanelUI();
      renderRecommendationsList();
      redrawCanvas();
      if (window.innerWidth <= 960) {
        els.canvasStageWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      showToast(`已为你戴上【${item.name}】，可下方微调大小和发色`);
    });
  });

  els.recommendationsList.querySelectorAll('.ai-jump-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      populateAiStyleSelect(btn.dataset.id);
      switchMode('ai');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function updateTryonPanelUI() {
  if (state.selectedHairstyle) {
    els.activeTryonName.textContent = state.selectedHairstyle.name;
    els.clearTryonBtn.classList.remove('hidden');
    els.tryonControlsBody.classList.remove('hidden');
  } else {
    els.activeTryonName.textContent = '点击右侧任意发型「试戴预览」';
    els.clearTryonBtn.classList.add('hidden');
    els.tryonControlsBody.classList.add('hidden');
  }
}

// ==================== OPTIONAL AI GENERATION ====================
async function runAiHairstyleGeneration() {
  els.aiErrorBox.classList.add('hidden');

  const apiKey = els.geminiApiKeyInput.value.trim();
  if (!apiKey) {
    els.aiErrorBox.textContent = '请先粘贴你的 Gemini API Key（点击上方「获取 API Key」可免费/按量申请）。如果不想配置 Key，可以直接使用完全免费的「拍照测脸型 + 实时试戴」功能！';
    els.aiErrorBox.classList.remove('hidden');
    return;
  }

  if (!state.imageDataUrl) {
    els.aiErrorBox.textContent = '请先选择一张清晰的正面照片。';
    els.aiErrorBox.classList.remove('hidden');
    return;
  }

  const selectedStyle = HAIRSTYLES.find((h) => h.id === els.aiStyleSelect.value);
  const hairColor = els.aiColorSelect.value;
  const customNotes = els.aiCustomNotes.value.trim();

  els.generateAiBtn.disabled = true;
  els.aiEmptyResult.classList.add('hidden');
  els.aiCompareWrap.classList.add('hidden');
  els.downloadAiBtn.classList.add('hidden');
  els.aiLoadingResult.classList.remove('hidden');

  try {
    const cleanBase64 = state.imageDataUrl.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
    const genderLabel = state.gender === 'male' ? 'male' : 'female';
    const colorClause = hairColor && hairColor !== '保持原发色'
      ? `Hair color: ${hairColor}.`
      : 'Keep a natural hair color matching the person.';
    const faceShapeEn = FACE_SHAPES[state.faceShape]?.en || '';

    const promptText = [
      'You are an elite salon hairstylist and portrait retoucher.',
      `Edit this portrait photo to give this ${genderLabel} person the following hairstyle: ${selectedStyle?.name || 'Custom hairstyle'}.`,
      selectedStyle?.aiPrompt ? `Hairstyle details: ${selectedStyle.aiPrompt}.` : '',
      customNotes ? `Additional user request: ${customNotes}.` : '',
      colorClause,
      faceShapeEn ? `This person has a ${faceShapeEn} face shape; tailor the bangs, crown volume, and side framing naturally to flatter their proportions.` : '',
      'CRITICAL RULES:',
      '1. Preserve the person\'s exact identity, face shape, eyes, nose, mouth, skin tone, facial expression, pose, clothing, and background.',
      '2. Only change the hair (cut, volume, texture, fringe, and requested color) with photorealistic lighting, natural hairline, and realistic hair strands.',
      '3. Output both the edited portrait image and a brief 2-sentence Chinese styling tip explaining why this cut works for them.'
    ].filter(Boolean).join('\n');

    const candidateModels = [
      'gemini-2.5-flash-image',
      'gemini-2.0-flash-exp-image-generation'
    ];

    let outImageDataUrl = null;
    let commentary = '';
    let lastErrorMessage = 'AI 图像生成服务暂时不可用，请检查 API Key 权限、网络或稍后重试。';

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                {
                  inlineData: {
                    mimeType: 'image/jpeg',
                    data: cleanBase64
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseModalities: ['TEXT', 'IMAGE']
          }
        })
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const apiMsg = data?.error?.message || `HTTP ${resp.status}`;
        if ((resp.status === 400 || resp.status === 401 || resp.status === 403) &&
            (apiMsg.toLowerCase().includes('api key') || apiMsg.toLowerCase().includes('invalid'))) {
          throw new Error('API Key 无效或未启用 Gemini API，请检查后重试。');
        }
        lastErrorMessage = apiMsg;
        continue;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const textParts = [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          const outMime = part.inlineData.mimeType || 'image/png';
          outImageDataUrl = `data:${outMime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          textParts.push(part.text.trim());
        }
      }

      if (outImageDataUrl) {
        commentary = textParts.join('\n').trim();
        break;
      }
      if (textParts.length > 0) {
        lastErrorMessage = `模型返回了文字建议但未返回图片（可能受安全过滤或配额限制）：${textParts.join(' ')}`;
      }
    }

    if (!outImageDataUrl) {
      throw new Error(lastErrorMessage);
    }

    state.aiResultDataUrl = outImageDataUrl;
    els.aiBeforeImg.src = state.imageDataUrl;
    els.aiAfterImg.src = outImageDataUrl;
    els.compareSlider.value = '55';
    els.compareAfterMask.style.clipPath = 'inset(0 0 0 45%)';
    els.compareDivider.style.left = '45%';

    if (commentary) {
      els.aiCommentaryBox.textContent = `💡 造型师点评：${commentary}`;
      els.aiCommentaryBox.classList.remove('hidden');
    } else {
      els.aiCommentaryBox.classList.add('hidden');
    }

    els.aiCompareWrap.classList.remove('hidden');
    els.downloadAiBtn.classList.remove('hidden');
    showToast('AI 真人换发型效果图已生成！');
  } catch (err) {
    els.aiEmptyResult.classList.remove('hidden');
    els.aiErrorBox.textContent = err.message || '请求出错，请检查 API Key 或网络。';
    els.aiErrorBox.classList.remove('hidden');
  } finally {
    els.aiLoadingResult.classList.add('hidden');
    els.generateAiBtn.disabled = false;
  }
}

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

init();
