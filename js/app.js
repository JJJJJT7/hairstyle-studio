import {
  FACE_SHAPES,
  HAIR_COLORS,
  HAIRSTYLES,
  GALLERY_CATEGORIES,
  MIX_BANGS_OPTIONS,
  MIX_SILHOUETTE_OPTIONS,
  recommendHairstyles
} from '../data/hairstyles.js';
import { analyzeFaceImage, classifyFaceFromPoints, createDefaultPoints } from './faceAnalyzer.js';
import {
  renderStudioCanvas,
  renderHairThumbSvg,
  exportDiagnosisReport,
  getImageDrawRect
} from './hairRenderer.js';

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
  galleryCategory: 'all',
  workshopTab: 'gallery',
  image: null,
  imageDataUrl: null,
  points: null,
  analysis: null,
  detected: false,
  showBlueprint: true,
  calibrating: false,
  erasing: false,
  isDrawingErase: false,
  eraseStrokes: [],
  activeHandle: null,
  compareOriginal: false,
  // Selected preset OR custom mix render spec
  selectedHairstyle: null,
  isMixActive: false,
  activeRenderSpec: null,
  mixConfig: {
    bangs: 'curtain',
    silhouetteId: 'medium',
    wave: 0.3,
    crown: 0.24
  },
  hairColor: HAIR_COLORS[1],
  overlayAdjust: { scale: 1, offsetX: 0, offsetY: 0, tilt: 0, opacity: 0.88 },
  recommendations: [],
  cameraStream: null,
  // AI tab state
  aiSubMode: 'single', // 'single' | 'reference' | 'batch4'
  aiRefDataUrl: null,
  aiResultDataUrl: null,
  aiResultLabel: 'AI 新发型',
  batchSelectedIds: [],
  batchResults: []
};

const $ = (id) => document.getElementById(id);

const els = {
  studioCanvas: $('studioCanvas'),
  canvasFrame: document.querySelector('.canvas-frame'),
  uploadZone: $('uploadZone'),
  cameraView: $('cameraView'),
  cameraVideo: $('cameraVideo'),
  canvasStageWrap: $('canvasStageWrap'),
  analyzingOverlay: $('analyzingOverlay'),
  calibrateBanner: $('calibrateBanner'),
  eraserBanner: $('eraserBanner'),
  undoEraseBtn: $('undoEraseBtn'),
  resetEraseBtn: $('resetEraseBtn'),
  detectNotice: $('detectNotice'),
  photoInput: $('photoInput'),
  openCameraBtn: $('openCameraBtn'),
  cancelCameraBtn: $('cancelCameraBtn'),
  capturePhotoBtn: $('capturePhotoBtn'),
  toggleBlueprintBtn: $('toggleBlueprintBtn'),
  toggleCalibrateBtn: $('toggleCalibrateBtn'),
  toggleEraserBtn: $('toggleEraserBtn'),
  compareHoldBtn: $('compareHoldBtn'),
  changePhotoBtn: $('changePhotoBtn'),
  activeTryonName: $('activeTryonName'),
  shuffleStyleBtn: $('shuffleStyleBtn'),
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
  // Workshop gallery & mix
  galleryCatRow: $('galleryCatRow'),
  hairGalleryGrid: $('hairGalleryGrid'),
  mixBangsRow: $('mixBangsRow'),
  mixSilhouetteRow: $('mixSilhouetteRow'),
  mixWaveSlider: $('mixWaveSlider'),
  mixCrownSlider: $('mixCrownSlider'),
  applyMixBtn: $('applyMixBtn'),
  sendMixToAiBtn: $('sendMixToAiBtn'),
  // Diagnosis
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
  aiRefThumb: $('aiRefThumb'),
  aiRefStatusText: $('aiRefStatusText'),
  aiRefInput: $('aiRefInput'),
  aiRefNotes: $('aiRefNotes'),
  aiStyleSelect: $('aiStyleSelect'),
  aiColorSelect: $('aiColorSelect'),
  aiCustomNotes: $('aiCustomNotes'),
  autoPickBatchBtn: $('autoPickBatchBtn'),
  batchCheckGrid: $('batchCheckGrid'),
  generateAiBtn: $('generateAiBtn'),
  aiErrorBox: $('aiErrorBox'),
  aiResultTitle: $('aiResultTitle'),
  aiEmptyResult: $('aiEmptyResult'),
  aiLoadingResult: $('aiLoadingResult'),
  aiLoadingText: $('aiLoadingText'),
  aiBatchGrid: $('aiBatchGrid'),
  aiCompareWrap: $('aiCompareWrap'),
  aiBeforeImg: $('aiBeforeImg'),
  aiAfterImg: $('aiAfterImg'),
  compareRightTag: $('compareRightTag'),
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
  initGalleryCategories();
  initMixControls();
  initAiSelectors();
  restoreSavedApiKey();
  bindEvents();
  refreshRecommendationsAndUI();
  renderHairGallery();
  autoPickBatchStyles();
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
    renderHairGallery();
    redrawCanvas();
  });
}

function initGalleryCategories() {
  els.galleryCatRow.innerHTML = GALLERY_CATEGORIES.map((cat) => `
    <button type="button" class="filter-pill ${cat.id === state.galleryCategory ? 'active' : ''}" data-cat="${cat.id}">${cat.label}</button>
  `).join('');

  els.galleryCatRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    state.galleryCategory = btn.dataset.cat;
    els.galleryCatRow.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderHairGallery();
  });
}

function initMixControls() {
  els.mixBangsRow.innerHTML = MIX_BANGS_OPTIONS.map((opt) => `
    <button type="button" class="chip ${opt.id === state.mixConfig.bangs ? 'active' : ''}" data-bangs="${opt.id}">${opt.label}</button>
  `).join('');

  els.mixSilhouetteRow.innerHTML = MIX_SILHOUETTE_OPTIONS.map((opt) => `
    <button type="button" class="chip ${opt.id === state.mixConfig.silhouetteId ? 'active' : ''}" data-sil="${opt.id}">${opt.label}</button>
  `).join('');

  els.mixBangsRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.mixConfig.bangs = btn.dataset.bangs;
    els.mixBangsRow.querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', b === btn));
    if (state.image) applyMixToCanvas(false);
  });

  els.mixSilhouetteRow.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    state.mixConfig.silhouetteId = btn.dataset.sil;
    const sil = MIX_SILHOUETTE_OPTIONS.find((s) => s.id === state.mixConfig.silhouetteId);
    if (sil) {
      state.mixConfig.crown = sil.crown;
      els.mixCrownSlider.value = String(sil.crown);
    }
    els.mixSilhouetteRow.querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', b === btn));
    if (state.image) applyMixToCanvas(false);
  });

  els.mixWaveSlider.addEventListener('input', () => {
    state.mixConfig.wave = parseFloat(els.mixWaveSlider.value);
    if (state.image && state.isMixActive) applyMixToCanvas(false);
  });

  els.mixCrownSlider.addEventListener('input', () => {
    state.mixConfig.crown = parseFloat(els.mixCrownSlider.value);
    if (state.image && state.isMixActive) applyMixToCanvas(false);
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
  els.aiStyleSelect.innerHTML = [
    ...list.map((h) => `<option value="${h.id}">${h.name} — ${h.subtitle}</option>`),
    `<option value="__custom__">✨ 完全自定义（按下方描述任意生成任何发型）</option>`
  ].join('');

  if (preferredId && (preferredId === '__custom__' || list.some((h) => h.id === preferredId))) {
    els.aiStyleSelect.value = preferredId;
  }

  renderBatchChecklist();
}

function renderBatchChecklist() {
  const list = HAIRSTYLES.filter((h) => h.gender === state.gender);
  els.batchCheckGrid.innerHTML = list.map((h) => {
    const checked = state.batchSelectedIds.includes(h.id) ? 'checked' : '';
    return `
      <label class="batch-check-item">
        <input type="checkbox" value="${h.id}" ${checked} />
        <span>${h.name}</span>
      </label>
    `;
  }).join('');

  els.batchCheckGrid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) {
        if (state.batchSelectedIds.length >= 4) {
          cb.checked = false;
          showToast('一次最多同时对比 4 款发型，请先取消一款');
          return;
        }
        state.batchSelectedIds.push(cb.value);
      } else {
        state.batchSelectedIds = state.batchSelectedIds.filter((id) => id !== cb.value);
      }
    });
  });
}

function autoPickBatchStyles() {
  const list = HAIRSTYLES.filter((h) => h.gender === state.gender);
  // Pick 4 contrasting categories so the user gets maximum visual variety
  const preferredCats = ['short', 'medium', 'curly', 'long', 'updo'];
  const picked = [];
  for (const cat of preferredCats) {
    const candidates = list.filter((h) => h.galleryCat === cat && !picked.includes(h.id));
    if (candidates.length > 0 && picked.length < 4) {
      const rand = candidates[Math.floor(Math.random() * candidates.length)];
      picked.push(rand.id);
    }
  }
  while (picked.length < 4 && picked.length < list.length) {
    const next = list.find((h) => !picked.includes(h.id));
    if (next) picked.push(next.id);
  }
  state.batchSelectedIds = picked;
  renderBatchChecklist();
}

function restoreSavedApiKey() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_API);
    if (saved) els.geminiApiKeyInput.value = saved;
  } catch {}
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
      state.isMixActive = false;
      state.activeRenderSpec = null;
      state.eraseStrokes = [];
      state.galleryCategory = 'all';
      document.querySelectorAll('.gender-btn').forEach((b) => b.classList.toggle('active', b === btn));
      els.galleryCatRow.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b.dataset.cat === 'all'));
      populateAiStyleSelect();
      autoPickBatchStyles();
      updateTryonPanelUI();
      refreshRecommendationsAndUI();
      renderHairGallery();
      redrawCanvas();
    });
  });

  // Main Mode tabs
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  // Workshop sub-tabs (Gallery vs Mix & Match)
  document.querySelectorAll('.workshop-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.workshopTab = tab.dataset.wtab;
      document.querySelectorAll('.workshop-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.workshop-pane').forEach((p) => p.classList.toggle('active', p.id === `workshop-${state.workshopTab}`));
    });
  });

  // Mix buttons
  els.applyMixBtn.addEventListener('click', () => applyMixToCanvas(true));
  els.sendMixToAiBtn.addEventListener('click', () => {
    const bangsObj = MIX_BANGS_OPTIONS.find((b) => b.id === state.mixConfig.bangs);
    const silObj = MIX_SILHOUETTE_OPTIONS.find((s) => s.id === state.mixConfig.silhouetteId);
    const waveText = state.mixConfig.wave > 0.65 ? '大波浪蓬松卷发' : state.mixConfig.wave > 0.25 ? '自然微卷纹理' : '顺滑直发';
    const desc = `${silObj?.label || '中长发'}，搭配${bangsObj?.label || '自然刘海'}，发丝呈${waveText}质感，发顶保持自然蓬松高颅顶。`;
    switchAiSubMode('single');
    populateAiStyleSelect('__custom__');
    els.aiCustomNotes.value = desc;
    switchMode('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('已将你的自由混搭方案填入 AI 生成框！');
  });

  // Profile collapse
  els.toggleProfileBtn.addEventListener('click', () => {
    const collapsed = els.profileFields.classList.toggle('hidden');
    els.toggleProfileBtn.textContent = collapsed ? '展开设置' : '收起';
  });

  // Profile chips
  document.querySelectorAll('.chip-row[data-profile]').forEach((row) => {
    row.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const key = row.dataset.profile;
      state.profile[key] = chip.dataset.value;
      row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      refreshRecommendationsAndUI();
    });
  });

  // Rec filter tabs
  document.querySelectorAll('.rec-filters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.filter = pill.dataset.filter;
      document.querySelectorAll('.rec-filters .filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
      renderRecommendationsList();
    });
  });

  // Photo uploads
  els.photoInput.addEventListener('change', (e) => handleFileSelection(e.target.files?.[0]));
  els.aiPhotoInput.addEventListener('change', (e) => handleFileSelection(e.target.files?.[0], true));
  els.aiRefInput.addEventListener('change', (e) => handleRefPhotoSelection(e.target.files?.[0]));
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
      state.erasing = false;
      els.toggleEraserBtn.classList.remove('active');
      els.eraserBanner.classList.add('hidden');
      els.canvasFrame.classList.remove('erasing');
      state.showBlueprint = true;
      els.toggleBlueprintBtn.classList.add('active');
    }
    els.toggleCalibrateBtn.classList.toggle('active', state.calibrating);
    els.calibrateBanner.classList.toggle('hidden', !state.calibrating);
    redrawCanvas();
  });

  els.toggleEraserBtn.addEventListener('click', () => {
    if (!state.activeRenderSpec) {
      showToast('请先点选一款发型试戴，再使用修边擦除画笔哦！');
      return;
    }
    state.erasing = !state.erasing;
    if (state.erasing) {
      state.calibrating = false;
      els.toggleCalibrateBtn.classList.remove('active');
      els.calibrateBanner.classList.add('hidden');
    }
    els.toggleEraserBtn.classList.toggle('active', state.erasing);
    els.eraserBanner.classList.toggle('hidden', !state.erasing);
    els.canvasFrame.classList.toggle('erasing', state.erasing);
    redrawCanvas();
  });

  els.undoEraseBtn.addEventListener('click', () => {
    state.eraseStrokes.pop();
    redrawCanvas();
  });

  els.resetEraseBtn.addEventListener('click', () => {
    state.eraseStrokes = [];
    redrawCanvas();
    showToast('已还原全部擦除区域');
  });

  // Press & hold compare original
  const startHold = () => { state.compareOriginal = true; redrawCanvas(); };
  const endHold = () => { state.compareOriginal = false; redrawCanvas(); };
  els.compareHoldBtn.addEventListener('mousedown', startHold);
  els.compareHoldBtn.addEventListener('touchstart', startHold, { passive: true });
  window.addEventListener('mouseup', endHold);
  window.addEventListener('touchend', endHold);

  // Shuffle random hairstyle
  els.shuffleStyleBtn.addEventListener('click', () => {
    const pool = HAIRSTYLES.filter((h) => h.gender === state.gender && h.id !== state.selectedHairstyle?.id);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    selectPresetHairstyle(pick, false);
  });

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
    state.overlayAdjust = { scale: 1, offsetX: 0, offsetY: 0, tilt: 0, opacity: 0.88 };
    state.eraseStrokes = [];
    els.adjScale.value = '1';
    els.adjY.value = '0';
    els.adjX.value = '0';
    els.adjOpacity.value = '0.88';
    redrawCanvas();
  });

  els.clearTryonBtn.addEventListener('click', () => {
    state.selectedHairstyle = null;
    state.isMixActive = false;
    state.activeRenderSpec = null;
    state.eraseStrokes = [];
    state.erasing = false;
    els.toggleEraserBtn.classList.remove('active');
    els.eraserBanner.classList.add('hidden');
    els.canvasFrame.classList.remove('erasing');
    updateTryonPanelUI();
    renderHairGallery();
    renderRecommendationsList();
    redrawCanvas();
  });

  els.jumpToAiFromTryonBtn.addEventListener('click', () => {
    if (state.isMixActive) {
      els.sendMixToAiBtn.click();
      return;
    }
    if (state.selectedHairstyle) {
      switchAiSubMode('single');
      populateAiStyleSelect(state.selectedHairstyle.id);
    }
    switchMode('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Canvas interactions (calibration drag + eraser brush)
  bindCanvasInteractions();

  // Export diagnosis report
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
    if (length === 'long') shape = 'oblong';
    else if (widest === 'equal' && jaw === 'angular') shape = 'square';
    else if (length === 'short' && jaw === 'soft') shape = 'round';
    else if (widest === 'forehead' || (jaw === 'pointed' && temple === 'wide')) shape = 'heart';
    else if (temple === 'narrow' && widest === 'cheek') shape = 'diamond';
    else if (jaw === 'angular') shape = 'square';
    else if (length === 'short') shape = 'round';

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

  // AI submodes
  document.querySelectorAll('.ai-submode-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchAiSubMode(btn.dataset.aimode));
  });

  els.autoPickBatchBtn.addEventListener('click', () => {
    autoPickBatchStyles();
    showToast('已为你随机挑选 4 种不同风格的发型！');
  });

  // AI API key storage
  els.geminiApiKeyInput.addEventListener('change', () => {
    try {
      const val = els.geminiApiKeyInput.value.trim();
      if (val) localStorage.setItem(STORAGE_KEY_API, val);
      else localStorage.removeItem(STORAGE_KEY_API);
    } catch {}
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

  els.generateAiBtn.addEventListener('click', handleAiGenerateClick);

  els.compareSlider.addEventListener('input', () => {
    const val = Number(els.compareSlider.value);
    els.compareAfterMask.style.clipPath = `inset(0 0 0 ${100 - val}%)`;
    els.compareDivider.style.left = `${100 - val}%`;
  });

  els.downloadAiBtn.addEventListener('click', () => {
    if (!state.aiResultDataUrl) return;
    downloadDataUrl(state.aiResultDataUrl, `AI换发型-${state.aiResultLabel}.png`);
    showToast('高清效果图已开始下载');
  });

  window.addEventListener('resize', redrawCanvas);
}

function switchMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === mode));
  document.querySelectorAll('.mode-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${mode}`));
  if (mode === 'photo') setTimeout(redrawCanvas, 40);
}

function switchAiSubMode(sub) {
  state.aiSubMode = sub;
  document.querySelectorAll('.ai-submode-btn').forEach((b) => b.classList.toggle('active', b.dataset.aimode === sub));
  document.querySelectorAll('.ai-sub-pane').forEach((p) => p.classList.toggle('active', p.id === `aiSub-${sub}`));
  els.generateAiBtn.textContent =
    sub === 'batch4' ? '🎛 一键生成 4 款对比效果图' :
    sub === 'reference' ? '📸 按参考图生成同款发型' :
    '✨ 生成 AI 真人换发型效果图';
}

function syncProfileChips() {
  document.querySelectorAll('.chip-row[data-profile]').forEach((row) => {
    const key = row.dataset.profile;
    row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.dataset.value === state.profile[key]));
  });
}

// ==================== VISUAL GALLERY & MIX TRY-ON ====================
function renderHairGallery() {
  const list = HAIRSTYLES.filter((h) => {
    if (h.gender !== state.gender) return false;
    if (state.galleryCategory !== 'all' && h.galleryCat !== state.galleryCategory) return false;
    return true;
  });

  const cHex = state.hairColor?.hex || '#2c221d';
  const hHex = state.hairColor?.highlight || '#6c5649';

  els.hairGalleryGrid.innerHTML = list.map((item) => {
    const active = !state.isMixActive && state.selectedHairstyle?.id === item.id;
    return `
      <button type="button" class="gallery-tile ${active ? 'active' : ''}" data-id="${item.id}">
        ${renderHairThumbSvg(item, cHex, hHex)}
        <span class="gallery-tile-name">${item.name}</span>
        <span class="gallery-tile-tag">${item.tags[0] || ''}</span>
      </button>
    `;
  }).join('');

  els.hairGalleryGrid.querySelectorAll('.gallery-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const item = HAIRSTYLES.find((h) => h.id === tile.dataset.id);
      if (item) selectPresetHairstyle(item, true);
    });
  });
}

function selectPresetHairstyle(item, scrollOnMobile = true) {
  if (!state.image) {
    showToast('先上传或拍一张正面照，就能立刻把这款发型戴在头上啦！');
    els.uploadZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  state.selectedHairstyle = item;
  state.isMixActive = false;
  state.activeRenderSpec = { ...item.render };
  state.eraseStrokes = [];
  updateTryonPanelUI();
  renderHairGallery();
  renderRecommendationsList();
  redrawCanvas();
  if (scrollOnMobile && window.innerWidth <= 980) {
    els.canvasStageWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  showToast(`已换上【${item.name}】，可切换发色或点击「修边擦除」微调`);
}

function applyMixToCanvas(showFeedback = true) {
  if (!state.image) {
    showToast('请先在上方上传或拍摄照片，再试戴混搭发型！');
    els.uploadZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const sil = MIX_SILHOUETTE_OPTIONS.find((s) => s.id === state.mixConfig.silhouetteId) || MIX_SILHOUETTE_OPTIONS[4];
  const bangsObj = MIX_BANGS_OPTIONS.find((b) => b.id === state.mixConfig.bangs);

  state.selectedHairstyle = null;
  state.isMixActive = true;
  state.activeRenderSpec = {
    category: sil.id,
    crown: state.mixConfig.crown,
    sideWidth: sil.sideWidth + state.mixConfig.wave * 0.08,
    lengthFactor: sil.lengthFactor,
    bangs: state.mixConfig.bangs,
    wave: state.mixConfig.wave,
    volume: 0.78
  };
  state.eraseStrokes = [];
  updateTryonPanelUI(`${sil.label} + ${bangsObj?.label || ''}`);
  renderHairGallery();
  renderRecommendationsList();
  redrawCanvas();
  if (showFeedback) {
    if (window.innerWidth <= 980) els.canvasStageWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(`已应用自定义混搭：${sil.label} + ${bangsObj?.label || ''}`);
  }
}

function updateTryonPanelUI(customLabel) {
  if (state.isMixActive) {
    els.activeTryonName.textContent = `自由混搭 · ${customLabel || '自定义发型'}`;
    els.clearTryonBtn.classList.remove('hidden');
    els.tryonControlsBody.classList.remove('hidden');
  } else if (state.selectedHairstyle) {
    els.activeTryonName.textContent = state.selectedHairstyle.name;
    els.clearTryonBtn.classList.remove('hidden');
    els.tryonControlsBody.classList.remove('hidden');
  } else {
    els.activeTryonName.textContent = '从下方图库任意点选一款发型';
    els.clearTryonBtn.classList.add('hidden');
    els.tryonControlsBody.classList.add('hidden');
  }
}

// ==================== PHOTO UPLOAD & CAMERA ====================
async function handleFileSelection(file, stayOnAi = false) {
  if (!file) return;
  const dataUrl = await resizeImageFile(file, 1280);
  await loadPortraitDataUrl(dataUrl, stayOnAi);
}

async function handleRefPhotoSelection(file) {
  if (!file) return;
  const dataUrl = await resizeImageFile(file, 1024);
  state.aiRefDataUrl = dataUrl;
  els.aiRefThumb.src = dataUrl;
  els.aiRefThumb.classList.remove('hidden');
  els.aiRefStatusText.textContent = '参考发型图已就绪（点击右侧可更换）';
  showToast('参考发型图已上传，点下方按钮即可同款换发！');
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
  state.eraseStrokes = [];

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
      showToast(`识别完成：${FACE_SHAPES[state.faceShape].name}！点右侧图库可随意试戴 16 款发型`);
    } else {
      state.points = createDefaultPoints();
      state.analysis = classifyFaceFromPoints(state.points, img.naturalWidth, img.naturalHeight);
      state.faceShape = state.analysis.primaryShape;
      state.calibrating = true;
      els.toggleCalibrateBtn.classList.add('active');
      els.calibrateBanner.classList.remove('hidden');
      els.detectNotice.textContent = '未能清晰锁定正脸，已开启「微调点位」：拖动圆点对齐轮廓即可精准贴合发型。';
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
    els.detectNotice.textContent = '已切换为手动点位定位模式，拖动圆点对齐额头、颧骨与下颌即可精准试戴。';
    els.detectNotice.classList.remove('hidden');
  } finally {
    els.analyzingOverlay.classList.add('hidden');
    refreshRecommendationsAndUI();
    renderHairGallery();
    redrawCanvas();
    if (!stayOnAi && state.mode !== 'photo') switchMode('photo');
  }
}

// ==================== CANVAS RENDER & INTERACTIONS ====================
function redrawCanvas() {
  if (!state.image) return;
  renderStudioCanvas(els.studioCanvas, state);
}

function bindCanvasInteractions() {
  const handleKeys = ['hairline', 'brow', 'noseBase', 'chin', 'foreheadL', 'foreheadR', 'cheekL', 'cheekR', 'jawL', 'jawR'];

  const getPointerNormalized = (clientX, clientY) => {
    const bounds = els.studioCanvas.getBoundingClientRect();
    const x = clientX - bounds.left;
    const y = clientY - bounds.top;
    const drawRect = getImageDrawRect(state.image, bounds.width, bounds.height);
    return {
      cx: x,
      cy: y,
      nx: Math.max(0.01, Math.min(0.99, (x - drawRect.x) / drawRect.w)),
      ny: Math.max(0.01, Math.min(0.99, (y - drawRect.y) / drawRect.h)),
      drawRect
    };
  };

  const onDown = (clientX, clientY) => {
    if (!state.image || !state.points) return;
    const pos = getPointerNormalized(clientX, clientY);

    if (state.erasing && state.activeRenderSpec) {
      state.isDrawingErase = true;
      state.eraseStrokes.push({ radius: 0.055, points: [{ x: pos.nx, y: pos.ny }] });
      redrawCanvas();
      return;
    }

    if (!state.calibrating) return;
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
    if (!state.image || !state.points) return;

    if (state.isDrawingErase && state.erasing) {
      const pos = getPointerNormalized(clientX, clientY);
      const current = state.eraseStrokes[state.eraseStrokes.length - 1];
      if (current) {
        current.points.push({ x: pos.nx, y: pos.ny });
        redrawCanvas();
      }
      return;
    }

    if (!state.activeHandle) return;
    const pos = getPointerNormalized(clientX, clientY);
    state.points[state.activeHandle] = { x: pos.nx, y: pos.ny };
    state.analysis = classifyFaceFromPoints(state.points, state.image.naturalWidth, state.image.naturalHeight);
    state.faceShape = state.analysis.primaryShape;
    redrawCanvas();
  };

  const onUp = () => {
    if (state.isDrawingErase) {
      state.isDrawingErase = false;
      return;
    }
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
    if ((state.activeHandle || state.isDrawingErase) && e.touches[0]) {
      onMove(e.touches[0].clientX, e.touches[0].clientY);
    }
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
  if (state.filter === 'top') list = list.filter((h) => h.matchScore >= 88);
  else if (state.filter === 'easy') list = list.filter((h) => h.maintenance.includes('easy'));

  if (list.length === 0) {
    els.recommendationsList.innerHTML = `<div class="card" style="padding:20px;text-align:center;color:var(--ink-muted)">当前筛选条件下暂无发型，点击「全部」查看完整列表。</div>`;
    return;
  }

  els.recommendationsList.innerHTML = list.map((item, idx) => {
    const isPreviewing = !state.isMixActive && state.selectedHairstyle?.id === item.id;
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
            ${isPreviewing ? '✓ 正在试戴' : '🪞 试戴预览'}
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
      if (item) selectPresetHairstyle(item, true);
    });
  });

  els.recommendationsList.querySelectorAll('.ai-jump-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchAiSubMode('single');
      populateAiStyleSelect(btn.dataset.id);
      switchMode('ai');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// ==================== SUPERCHARGED AI GENERATION ====================
async function callGeminiImageEdit({ apiKey, promptText, portraitDataUrl, referenceDataUrl = null }) {
  const cleanPortrait = portraitDataUrl.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
  const parts = [
    { text: promptText },
    { inlineData: { mimeType: 'image/jpeg', data: cleanPortrait } }
  ];

  if (referenceDataUrl) {
    const cleanRef = referenceDataUrl.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: cleanRef } });
  }

  const candidateModels = [
    'gemini-2.5-flash-image',
    'gemini-2.0-flash-exp-image-generation'
  ];

  let lastErrorMessage = 'AI 图像生成服务暂时不可用，请检查 API Key 权限或稍后重试。';

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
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

    const resParts = data?.candidates?.[0]?.content?.parts || [];
    let outImageDataUrl = null;
    const textParts = [];
    for (const part of resParts) {
      if (part.inlineData?.data) {
        const outMime = part.inlineData.mimeType || 'image/png';
        outImageDataUrl = `data:${outMime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textParts.push(part.text.trim());
      }
    }

    if (outImageDataUrl) {
      return { imageDataUrl: outImageDataUrl, commentary: textParts.join('\n').trim() };
    }
    if (textParts.length > 0) {
      lastErrorMessage = `模型返回了文字建议但未返回图片（可能受安全过滤或配额限制）：${textParts.join(' ')}`;
    }
  }

  throw new Error(lastErrorMessage);
}

function buildSinglePrompt({ styleName, stylePrompt, customNotes, hairColor }) {
  const genderLabel = state.gender === 'male' ? 'male' : 'female';
  const colorClause = hairColor && hairColor !== '保持原发色'
    ? `Hair color: ${hairColor}.`
    : 'Keep a natural hair color matching the person.';
  const faceShapeEn = FACE_SHAPES[state.faceShape]?.en || '';

  return [
    'You are an elite salon hairstylist and photorealistic portrait retoucher.',
    `Edit this portrait photo to give this ${genderLabel} person the following hairstyle: ${styleName}.`,
    stylePrompt ? `Hairstyle details: ${stylePrompt}.` : '',
    customNotes ? `Specific user request: ${customNotes}.` : '',
    colorClause,
    faceShapeEn ? `Tailor the bangs, crown volume, and side framing naturally for a ${faceShapeEn} face shape.` : '',
    'CRITICAL RULES:',
    '1. Preserve the person\'s exact identity, face shape, eyes, nose, mouth, skin tone, facial expression, pose, clothing, and background.',
    '2. Completely replace the old hair with the new hairstyle cleanly (including removing any stray old hair that does not belong to the new cut) with photorealistic lighting, natural hairline, and realistic individual hair strands.',
    '3. Output both the edited portrait image and a brief 2-sentence Chinese styling tip.'
  ].filter(Boolean).join('\n');
}

function buildReferencePrompt({ refNotes, hairColor }) {
  const colorClause = hairColor && hairColor !== '保持原发色'
    ? `Use hair color: ${hairColor}.`
    : 'Match the hair color of the reference hairstyle naturally, or keep it harmonious with the person in Image 1.';
  return [
    'You are an elite salon hairstylist and photorealistic portrait retoucher.',
    'Image 1 is the user portrait. Image 2 is the reference hairstyle photo.',
    'Transfer ONLY the hairstyle (cut, length, bangs, layers, volume, wave texture) from Image 2 onto the person in Image 1.',
    refNotes ? `Additional user customization: ${refNotes}.` : '',
    colorClause,
    'CRITICAL RULES:',
    '1. Keep Image 1 person\'s exact face, identity, eyes, nose, mouth, skin tone, expression, clothing, and background 100% intact. Never copy the face from Image 2.',
    '2. Cleanly replace Image 1\'s original hair with Image 2\'s hairstyle adapted naturally to Image 1\'s head angle and lighting.',
    '3. Output both the edited portrait image and a brief 2-sentence Chinese comment on how this reference hairstyle suits them.'
  ].filter(Boolean).join('\n');
}

async function handleAiGenerateClick() {
  els.aiErrorBox.classList.add('hidden');

  const apiKey = els.geminiApiKeyInput.value.trim();
  if (!apiKey) {
    els.aiErrorBox.textContent = '请先粘贴你的 Gemini API Key。如果暂不配置 Key，可以直接在「🪞 自由试戴 & 测脸型」页免费体验 32 款发型图库与自由混搭！';
    els.aiErrorBox.classList.remove('hidden');
    return;
  }
  if (!state.imageDataUrl) {
    els.aiErrorBox.textContent = '请先上传一张清晰的正面照片。';
    els.aiErrorBox.classList.remove('hidden');
    return;
  }

  const hairColor = els.aiColorSelect.value;

  if (state.aiSubMode === 'reference') {
    if (!state.aiRefDataUrl) {
      els.aiErrorBox.textContent = '请先上传一张你想试的「参考发型照片」。';
      els.aiErrorBox.classList.remove('hidden');
      return;
    }
    await runSingleOrRefAi({
      apiKey,
      label: '参考图同款发型',
      promptText: buildReferencePrompt({ refNotes: els.aiRefNotes.value.trim(), hairColor }),
      referenceDataUrl: state.aiRefDataUrl
    });
  } else if (state.aiSubMode === 'batch4') {
    if (state.batchSelectedIds.length === 0) {
      els.aiErrorBox.textContent = '请至少勾选 1–4 款想要对比的发型。';
      els.aiErrorBox.classList.remove('hidden');
      return;
    }
    await runBatch4Ai(apiKey, hairColor);
  } else {
    const val = els.aiStyleSelect.value;
    const customNotes = els.aiCustomNotes.value.trim();
    if (val === '__custom__' && !customNotes) {
      els.aiErrorBox.textContent = '你选择了「完全自定义」，请在下方输入框里描述你想试的发型！';
      els.aiErrorBox.classList.remove('hidden');
      return;
    }
    const selectedStyle = HAIRSTYLES.find((h) => h.id === val);
    const label = val === '__custom__' ? '自定义发型' : (selectedStyle?.name || '新发型');
    await runSingleOrRefAi({
      apiKey,
      label,
      promptText: buildSinglePrompt({
        styleName: label,
        stylePrompt: selectedStyle?.aiPrompt || '',
        customNotes,
        hairColor
      })
    });
  }
}

async function runSingleOrRefAi({ apiKey, label, promptText, referenceDataUrl = null }) {
  els.generateAiBtn.disabled = true;
  els.aiEmptyResult.classList.add('hidden');
  els.aiBatchGrid.classList.add('hidden');
  els.aiCompareWrap.classList.add('hidden');
  els.downloadAiBtn.classList.add('hidden');
  els.aiLoadingText.textContent = `正在为你精修「${label}」，通常需要 8–18 秒…`;
  els.aiLoadingResult.classList.remove('hidden');

  try {
    const res = await callGeminiImageEdit({
      apiKey,
      promptText,
      portraitDataUrl: state.imageDataUrl,
      referenceDataUrl
    });
    showComparisonResult(res.imageDataUrl, label, res.commentary);
    showToast(`【${label}】AI 真人效果图已生成！`);
  } catch (err) {
    els.aiEmptyResult.classList.remove('hidden');
    els.aiErrorBox.textContent = err.message || '请求出错，请检查 API Key 或网络。';
    els.aiErrorBox.classList.remove('hidden');
  } finally {
    els.aiLoadingResult.classList.add('hidden');
    els.generateAiBtn.disabled = false;
  }
}

async function runBatch4Ai(apiKey, hairColor) {
  const styles = state.batchSelectedIds
    .map((id) => HAIRSTYLES.find((h) => h.id === id))
    .filter(Boolean)
    .slice(0, 4);

  els.generateAiBtn.disabled = true;
  els.aiEmptyResult.classList.add('hidden');
  els.aiLoadingResult.classList.add('hidden');
  els.aiCompareWrap.classList.add('hidden');
  els.downloadAiBtn.classList.add('hidden');
  els.aiResultTitle.textContent = `四宫格对比（点击任意一张可大图滑动对比）`;

  state.batchResults = styles.map((s) => ({
    id: s.id,
    name: s.name,
    status: 'loading',
    imageDataUrl: null,
    commentary: '',
    error: ''
  }));
  els.aiBatchGrid.classList.remove('hidden');
  renderBatchGrid();

  let firstSuccessShown = false;

  for (let i = 0; i < styles.length; i++) {
    const s = styles[i];
    try {
      const res = await callGeminiImageEdit({
        apiKey,
        promptText: buildSinglePrompt({
          styleName: s.name,
          stylePrompt: s.aiPrompt,
          customNotes: '',
          hairColor
        }),
        portraitDataUrl: state.imageDataUrl
      });
      state.batchResults[i] = {
        ...state.batchResults[i],
        status: 'done',
        imageDataUrl: res.imageDataUrl,
        commentary: res.commentary
      };
      if (!firstSuccessShown) {
        firstSuccessShown = true;
        showComparisonResult(res.imageDataUrl, s.name, res.commentary);
      }
    } catch (err) {
      state.batchResults[i] = {
        ...state.batchResults[i],
        status: 'error',
        error: err.message || '生成失败'
      };
      if (err.message?.includes('API Key 无效')) {
        els.aiErrorBox.textContent = err.message;
        els.aiErrorBox.classList.remove('hidden');
        renderBatchGrid();
        break;
      }
    }
    renderBatchGrid();
  }

  els.generateAiBtn.disabled = false;
  if (firstSuccessShown) {
    showToast('对比图已生成完成！点任意缩略图即可大图对比或下载');
  }
}

function renderBatchGrid() {
  els.aiBatchGrid.innerHTML = state.batchResults.map((item, idx) => {
    const isSelected = item.imageDataUrl && item.imageDataUrl === state.aiResultDataUrl;
    const body =
      item.status === 'done'
        ? `<img src="${item.imageDataUrl}" alt="${item.name}" />`
        : item.status === 'error'
        ? `<span style="color:#fca5a5">生成失败：${item.error}</span>`
        : `<div><div class="spinner" style="margin:0 auto 8px"></div><span>生成中 (${idx + 1}/${state.batchResults.length})…</span></div>`;

    return `
      <div class="batch-card ${isSelected ? 'active' : ''}" data-idx="${idx}">
        <div class="batch-card-img-wrap">${body}</div>
        <div class="batch-card-caption">
          <span>${item.name}</span>
          ${item.status === 'done' ? '<span style="color:var(--accent-dark)">点此对比</span>' : ''}
        </div>
      </div>
    `;
  }).join('');

  els.aiBatchGrid.querySelectorAll('.batch-card').forEach((card) => {
    card.addEventListener('click', () => {
      const item = state.batchResults[Number(card.dataset.idx)];
      if (!item?.imageDataUrl) return;
      showComparisonResult(item.imageDataUrl, item.name, item.commentary);
      renderBatchGrid();
    });
  });
}

function showComparisonResult(imageDataUrl, label, commentary) {
  state.aiResultDataUrl = imageDataUrl;
  state.aiResultLabel = label;
  els.aiBeforeImg.src = state.imageDataUrl;
  els.aiAfterImg.src = imageDataUrl;
  els.compareRightTag.textContent = label;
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
