const defaultWallpaper = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop";

const defaultPalette = {
  accentHex: "#e0533c",
  bgHex: "#141013",
  textHex: "#f4f4f6",
  mutedHex: "#a6a6b2",
  opacityPct: 86
};

const defaultAppearance = {
  brightnessPct: 65,
  liquidGlass: false,
  home: { ...defaultPalette },
  bookmarks: { ...defaultPalette }
};

const clockStyles = {
  bold: { font: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', weight: 700, spacing: "-0.02em", analog: false, cls: "" },
  thin: { font: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', weight: 200, spacing: "0.02em", analog: false, cls: "" },
  mono: { font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', weight: 600, spacing: "0.04em", analog: false, cls: "" },
  serif: { font: 'Georgia, Cambria, "Times New Roman", Times, serif', weight: 600, spacing: "0.01em", analog: false, cls: "" },
  "square-digital": { font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', weight: 700, spacing: "0.03em", analog: false, cls: "style-square-digital" },
  "card-digital": { font: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', weight: 700, spacing: "-0.02em", analog: false, cls: "style-card-digital" },
  apple: { font: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif', weight: 600, spacing: "-0.04em", analog: false, cls: "style-apple" },
  neon: { font: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', weight: 700, spacing: "0.05em", analog: false, cls: "style-neon" },
  outline: { font: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', weight: 800, spacing: "0.02em", analog: false, cls: "style-outline" },
  analog: { font: "system-ui, sans-serif", weight: 600, spacing: "0em", analog: true, cls: "" },
  "analog-square": { font: "system-ui, sans-serif", weight: 600, spacing: "0em", analog: true, cls: "style-analog-square" },
  "analog-ring": { font: "system-ui, sans-serif", weight: 600, spacing: "0em", analog: true, cls: "style-analog-ring" },
  "analog-minimal": { font: "system-ui, sans-serif", weight: 600, spacing: "0em", analog: true, cls: "style-analog-minimal" },
  "analog-double": { font: "system-ui, sans-serif", weight: 600, spacing: "0em", analog: true, cls: "style-analog-double" }
};

const defaultClockConfig = {
  showClock: true,
  use24Hour: false,
  showSeconds: false,
  showAmPm: true,
  showDate: true,
  showAnalogMarkers: true,
  dateFormat: "full",
  align: "center",
  pillFrame: false,
  sizePx: 56,
  dialSizePx: 164,
  dateSizePx: 13.5,
  shadowPct: 35,
  colorHex: "#f4f4f6",
  ampmColorHex: "#e0533c",
  dateColorHex: "#a6a6b2",
  dialColorHex: "#141013",
  hourColorHex: "#f4f4f6",
  minColorHex: "#f4f4f6",
  secColorHex: "#e0533c",
  style: "bold",
  offsetX: 0,
  offsetY: 0
};

const searchEngines = {
  google: { label: "Google", action: "https://www.google.com/search", param: "q", defaultPlaceholder: "Search Google..." },
  duckduckgo: { label: "DuckDuckGo", action: "https://duckduckgo.com/", param: "q", defaultPlaceholder: "Search DuckDuckGo..." },
  brave: { label: "Brave", action: "https://search.brave.com/search", param: "q", defaultPlaceholder: "Search Brave..." },
  bing: { label: "Bing", action: "https://www.bing.com/search", param: "q", defaultPlaceholder: "Search Bing..." },
  youtube: { label: "YouTube", action: "https://www.youtube.com/results", param: "search_query", defaultPlaceholder: "Search YouTube..." }
};

const defaultSearchConfig = {
  showSearch: true,
  engine: "google",
  placeholder: "Search Google...",
  textColorHex: "#f4f4f6",
  placeholderColorHex: "#a6a6b2",
  widthPx: 520,
  radiusPx: 100,
  opacityPct: 86,
  showIcon: true,
  showClear: true,
  showGo: false,
  glow: false
};

const defaultSections = [];

function safeParseJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
function safeSetStorage(key, val) { try { localStorage.setItem(key, val); return true; } catch { return false; } }
function cloneObj(obj) { return JSON.parse(JSON.stringify(obj)); }

function openWallpaperDb() {
  return new Promise((resolve) => {
    if (!("indexedDB" in window)) return resolve(null);
    try {
      const req = indexedDB.open("NewTabWallpaperDB", 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("media")) req.result.createObjectStore("media"); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}
async function saveWallpaperToDb(blobOrDataUrl, mediaType) {
  const db = await openWallpaperDb(); if (!db) return;
  try { const tx = db.transaction("media", "readwrite"); tx.objectStore("media").put({ data: blobOrDataUrl, type: mediaType }, "current"); } catch {}
}
async function loadWallpaperFromDb() {
  const db = await openWallpaperDb(); if (!db) return null;
  return new Promise((resolve) => {
    try { const req = db.transaction("media", "readonly").objectStore("media").get("current"); req.onsuccess = () => resolve(req.result || null); req.onerror = () => resolve(null); } catch { resolve(null); }
  });
}
async function clearWallpaperFromDb() {
  const db = await openWallpaperDb(); if (!db) return;
  try { db.transaction("media", "readwrite").objectStore("media").delete("current"); } catch {}
}

function normalizeAppearance(raw) {
  const base = raw && typeof raw === "object" ? raw : {};
  const fallbackPalette = {
    accentHex: base.accentHex || defaultPalette.accentHex,
    bgHex: base.secColorHex || defaultPalette.bgHex,
    textHex: defaultPalette.textHex,
    mutedHex: defaultPalette.mutedHex,
    opacityPct: base.secOpacityPct ?? defaultPalette.opacityPct
  };
  return {
    brightnessPct: base.brightnessPct ?? defaultAppearance.brightnessPct,
    liquidGlass: Boolean(base.liquidGlass),
    home: { ...fallbackPalette, ...(base.home || {}) },
    bookmarks: { ...fallbackPalette, ...(base.bookmarks || {}) }
  };
}

const hasInitializedSections = localStorage.getItem("customStartpageInitialized") === "true";
let sections = safeParseJson("customStartpageSections", null);
if (!Array.isArray(sections)) sections = hasInitializedSections ? [] : defaultSections;

let appearance = normalizeAppearance(safeParseJson("customStartpageAppearance", {}));
let savedAppearanceSnapshot = cloneObj(appearance);
let activePaletteTab = "home";

let clockConfig = { ...defaultClockConfig, ...safeParseJson("customStartpageClock", {}) };
let savedClockSnapshot = { ...clockConfig };

let searchConfig = { ...defaultSearchConfig, ...safeParseJson("customStartpageSearch", {}) };
let savedSearchSnapshot = { ...searchConfig };

let recentColorsMap = safeParseJson("customStartpageRecentColors", {});
if (!recentColorsMap || typeof recentColorsMap !== "object") recentColorsMap = {};

let showBookmarkIcons = localStorage.getItem("customStartpageShowIcons") !== "false";
let showFooter = localStorage.getItem("customStartpageShowFooter") !== "false";
let compactMode = localStorage.getItem("customStartpageCompactMode") === "true";
let groupRightTools = localStorage.getItem("customStartpageGroupRightTools") === "true";
let parsedBookmarks = [];
let isEditMode = false;
let isBookmarksView = false;
let bookmarkQuery = "";
let draggedSectionIndex = null;
let editingLinkTarget = null;
let pendingDeleteLinkTarget = null;
let activeObjectUrl = null;

/* Max 5 recent colors per picker (FIFO) */
function recordRecentColor(pickerKey, hex) {
  const normalized = (hex || "").toLowerCase().trim();
  if (!/^#[0-9a-f]{6}$/.test(normalized)) return;
  const list = (Array.isArray(recentColorsMap[pickerKey]) ? recentColorsMap[pickerKey] : []).filter(c => c !== normalized);
  list.push(normalized);
  while (list.length > 5) list.shift();
  recentColorsMap[pickerKey] = list;
  safeSetStorage("customStartpageRecentColors", JSON.stringify(recentColorsMap));
  renderRecentColorStrip(pickerKey);
}

function getPickerInputByKey(pickerKey) {
  const map = {
    clockColor: "clockColorInput",
    clockAmPmColor: "clockAmPmColorInput",
    clockDateColor: "clockDateColorInput",
    clockDialColor: "clockDialColorInput",
    clockHourColor: "clockHourColorInput",
    clockMinColor: "clockMinColorInput",
    clockSecColor: "clockSecColorInput",
    searchTextColor: "searchTextColorInput",
    searchPlaceholderColor: "searchPlaceholderColorInput",
    paletteAccent: "paletteAccentInput",
    paletteBg: "paletteBgInput",
    paletteText: "paletteTextInput",
    paletteMuted: "paletteMutedInput"
  };
  return document.getElementById(map[pickerKey]);
}

function renderRecentColorStrip(pickerKey) {
  const strip = document.getElementById(`recent_${pickerKey}`);
  if (!strip) return;
  const list = Array.isArray(recentColorsMap[pickerKey]) ? recentColorsMap[pickerKey] : [];
  strip.innerHTML = "";
  list.forEach(hex => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "swatch-btn";
    btn.style.background = hex;
    btn.title = hex;
    btn.addEventListener("click", () => {
      const input = getPickerInputByKey(pickerKey);
      if (input) { input.value = hex; input.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    strip.appendChild(btn);
  });
}

function bindRecentColorPicker(pickerKey, onChangeCb) {
  const input = getPickerInputByKey(pickerKey);
  if (!input) return;
  renderRecentColorStrip(pickerKey);
  input.addEventListener("input", onChangeCb);
  input.addEventListener("change", () => { recordRecentColor(pickerKey, input.value); onChangeCb(); });
}

function hexToRgbTuple(hex) {
  const clean = (hex || "").replace("#", "").trim();
  if (clean.length !== 6) return "20, 16, 19";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return "20, 16, 19";
  return `${r}, ${g}, ${b}`;
}

function applyAppearance(cfg) {
  const brightness = Math.max(10, Math.min(150, Number(cfg.brightnessPct) || 65));
  const home = cfg.home || defaultPalette;
  const bm = cfg.bookmarks || defaultPalette;
  const active = isBookmarksView ? bm : home;

  document.body.classList.toggle("liquid-glass", Boolean(cfg.liquidGlass));
  applySwitchState("liquidGlassSwitch", Boolean(cfg.liquidGlass));

  const root = document.documentElement.style;
  root.setProperty("--bg-brightness", String(brightness / 100));
  root.setProperty("--sec-color-rgb", hexToRgbTuple(active.bgHex));
  root.setProperty("--sec-opacity", String(Math.max(0.05, Math.min(1, (Number(active.opacityPct) || 86) / 100))));
  root.setProperty("--accent", active.accentHex);
  root.setProperty("--accent-soft", `rgba(${hexToRgbTuple(active.accentHex)}, 0.22)`);
  root.setProperty("--text-main", active.textHex);
  root.setProperty("--text-muted", active.mutedHex);
}

function buildAnalogMarkers() {
  const container = document.getElementById("analogMarkers");
  if (!container || container.dataset.built === "true") return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 12; i++) {
    const tick = document.createElement("span");
    tick.className = "analog-tick";
    tick.style.transform = `translateX(-50%) rotate(${i * 30}deg)`;
    fragment.appendChild(tick);
  }
  for (let n = 1; n <= 12; n++) {
    const angleRad = ((n * 30) - 90) * (Math.PI / 180);
    const radiusPct = 35;
    const x = 50 + radiusPct * Math.cos(angleRad);
    const y = 50 + radiusPct * Math.sin(angleRad);
    const num = document.createElement("span");
    num.className = "analog-num";
    num.textContent = String(n);
    num.style.left = `${x}%`;
    num.style.top = `${y}%`;
    fragment.appendChild(num);
  }
  container.appendChild(fragment);
  container.dataset.built = "true";
}

function formatDateByMode(now, mode) {
  if (mode === "short") return now.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (mode === "numeric") return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return now.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function applyClockStyleVars(cfg) {
  const styleMeta = clockStyles[cfg.style] || clockStyles.bold;
  const shadowAlpha = Math.max(0, Math.min(1, (Number(cfg.shadowPct) ?? 35) / 100));
  const dialOpacity = appearance.liquidGlass ? 0.56 : 0.82;
  const root = document.documentElement.style;

  root.setProperty("--clock-size", `${cfg.sizePx || 56}px`);
  root.setProperty("--clock-dial-size", `${cfg.dialSizePx || 164}px`);
  root.setProperty("--clock-date-size", `${cfg.dateSizePx || 13.5}px`);
  root.setProperty("--clock-color", cfg.colorHex || defaultClockConfig.colorHex);
  root.setProperty("--clock-ampm-color", cfg.ampmColorHex || defaultClockConfig.ampmColorHex);
  root.setProperty("--clock-date-color", cfg.dateColorHex || defaultClockConfig.dateColorHex);
  root.setProperty("--clock-dial-bg", `rgba(${hexToRgbTuple(cfg.dialColorHex || "#141013")}, ${dialOpacity})`);
  root.setProperty("--clock-hour-color", cfg.hourColorHex || defaultClockConfig.hourColorHex);
  root.setProperty("--clock-min-color", cfg.minColorHex || defaultClockConfig.minColorHex);
  root.setProperty("--clock-sec-color", cfg.secColorHex || defaultClockConfig.secColorHex);
  root.setProperty("--clock-font", styleMeta.font);
  root.setProperty("--clock-weight", String(styleMeta.weight));
  root.setProperty("--clock-spacing", styleMeta.spacing);
  root.setProperty("--clock-shadow", `0 2px 18px rgba(0, 0, 0, ${shadowAlpha})`);
  root.setProperty("--clock-dx", `${Number(cfg.offsetX) || 0}px`);
  root.setProperty("--clock-dy", `${Number(cfg.offsetY) || 0}px`);
}

function updateClockDisplay() {
  const box = document.getElementById("clockBox");
  const timeEl = document.getElementById("clockTime");
  const dateEl = document.getElementById("clockDate");
  const hintEl = document.getElementById("clockModeHint");
  const styleMeta = clockStyles[clockConfig.style] || clockStyles.bold;

  if (hintEl) hintEl.textContent = clockConfig.showClock ? (styleMeta.analog ? "Analog" : (clockConfig.use24Hour ? "24h" : "12h")) : "Off";

  applyClockStyleVars(clockConfig);
  box.className = "clock-box";
  if (!clockConfig.showClock) box.classList.add("hidden");
  if (styleMeta.analog) box.classList.add("is-analog");
  if (styleMeta.cls) box.classList.add(styleMeta.cls);
  if (clockConfig.showAnalogMarkers === false) box.classList.add("hide-markers");
  if (clockConfig.pillFrame && !styleMeta.analog) box.classList.add("pill-style");
  if (clockConfig.align === "left") box.classList.add("align-left");
  if (clockConfig.align === "right") box.classList.add("align-right");

  dateEl.classList.toggle("hidden", !clockConfig.showDate);
  if (!clockConfig.showClock) return;

  const now = new Date();
  const secsNum = now.getSeconds();
  const minsNum = now.getMinutes();
  const hours24 = now.getHours();

  if (styleMeta.analog) {
    buildAnalogMarkers();
    document.getElementById("analogSec").style.display = clockConfig.showSeconds ? "block" : "none";
    document.getElementById("analogSec").style.transform = `translateX(-50%) rotate(${secsNum * 6}deg)`;
    document.getElementById("analogMin").style.transform = `translateX(-50%) rotate(${minsNum * 6 + secsNum * 0.1}deg)`;
    document.getElementById("analogHour").style.transform = `translateX(-50%) rotate(${((hours24 % 12) + minsNum / 60) * 30}deg)`;
  } else {
    let hours = hours24;
    const mins = String(minsNum).padStart(2, "0");
    const secs = String(secsNum).padStart(2, "0");
    let periodHtml = "";
    if (!clockConfig.use24Hour) {
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      if (hours === 0) hours = 12;
      if (clockConfig.showAmPm !== false) periodHtml = `<span class="clock-period">${ampm}</span>`;
    }
    const hourStr = clockConfig.use24Hour ? String(hours).padStart(2, "0") : String(hours);
    timeEl.innerHTML = `${hourStr}:${mins}${clockConfig.showSeconds ? `:${secs}` : ""}${periodHtml}`;
  }

  if (clockConfig.showDate) dateEl.textContent = formatDateByMode(now, clockConfig.dateFormat || "full");
}

let clockTimerId = null;
function restartClockTimer() {
  if (clockTimerId) clearInterval(clockTimerId);
  const styleMeta = clockStyles[clockConfig.style] || clockStyles.bold;
  clockTimerId = setInterval(updateClockDisplay, (clockConfig.showSeconds || styleMeta.analog) ? 1000 : 15000);
}

function setupClockCanvasDrag() {
  const clockBox = document.getElementById("clockBox");
  let dragState = null;
  clockBox.addEventListener("mousedown", (e) => {
    if (!document.body.classList.contains("clock-dragging-active")) return;
    e.preventDefault();
    dragState = { startX: e.clientX, startY: e.clientY, baseX: Number(clockConfig.offsetX) || 0, baseY: Number(clockConfig.offsetY) || 0 };
  });
  document.addEventListener("mousemove", (e) => {
    if (!dragState) return;
    clockConfig.offsetX = Math.max(-420, Math.min(420, Math.round(dragState.baseX + (e.clientX - dragState.startX))));
    clockConfig.offsetY = Math.max(-260, Math.min(260, Math.round(dragState.baseY + (e.clientY - dragState.startY))));
    applyClockStyleVars(clockConfig);
    updateClockPosReadout();
  });
  document.addEventListener("mouseup", () => { dragState = null; });
}

function updateClockPosReadout() {
  const el = document.getElementById("clockPosReadout");
  if (el) el.textContent = `Offset: ${Math.round(clockConfig.offsetX || 0)}px, ${Math.round(clockConfig.offsetY || 0)}px`;
}

function applySearchConfig(cfg) {
  const engineKey = searchEngines[cfg.engine] ? cfg.engine : "google";
  const engineMeta = searchEngines[engineKey];
  const formEl = document.getElementById("searchForm");
  const iconEl = document.getElementById("searchEngineIcon");
  const inputEl = document.getElementById("googleQuery");
  const goBtn = document.getElementById("searchGoBtn");
  const clearBtn = document.getElementById("searchClearBtn");
  const hintEl = document.getElementById("searchEngineHint");

  formEl.action = engineMeta.action;
  inputEl.name = engineMeta.param;
  inputEl.placeholder = (cfg.placeholder !== undefined && cfg.placeholder !== "") ? cfg.placeholder : engineMeta.defaultPlaceholder;

  iconEl.classList.toggle("hidden", cfg.showIcon === false);
  formEl.classList.toggle("hidden", !cfg.showSearch);
  goBtn.classList.toggle("hidden", !cfg.showGo);

  const radius = [0, 18, 100].includes(Number(cfg.radiusPx)) ? Number(cfg.radiusPx) : 100;
  const accentRgb = hexToRgbTuple(appearance.home?.accentHex || defaultPalette.accentHex);

  const root = document.documentElement.style;
  root.setProperty("--search-max-width", `${Math.max(240, Math.min(960, Number(cfg.widthPx) || 520))}px`);
  root.setProperty("--search-radius", `${radius}px`);
  root.setProperty("--search-opacity", String(Math.max(0.05, Math.min(1, (Number(cfg.opacityPct) || 86) / 100))));
  root.setProperty("--search-text-color", cfg.textColorHex || defaultSearchConfig.textColorHex);
  root.setProperty("--search-placeholder-color", cfg.placeholderColorHex || defaultSearchConfig.placeholderColorHex);
  root.setProperty("--search-glow", cfg.glow ? `0 0 22px rgba(${accentRgb}, 0.28)` : "none");

  clearBtn.classList.toggle("visible", Boolean(cfg.showClear !== false && inputEl.value.trim()));
  if (hintEl) hintEl.textContent = cfg.showSearch ? engineMeta.label : "Off";
}

function applySwitchState(id, isOn) { const el = document.getElementById(id); if (el) el.classList.toggle("on", Boolean(isOn)); }

function applyTogglePreferences() {
  document.body.classList.toggle("hide-icons", !showBookmarkIcons);
  document.body.classList.toggle("hide-footer", !showFooter);
  document.body.classList.toggle("compact-mode", compactMode);
  document.body.classList.toggle("liquid-glass", Boolean(appearance.liquidGlass));
  applySwitchState("liquidGlassSwitch", Boolean(appearance.liquidGlass));
  applySwitchState("iconVisSwitch", showBookmarkIcons);
  applySwitchState("footerVisSwitch", showFooter);
  applySwitchState("compactSwitch", compactMode);
  applySwitchState("groupToolsSwitch", groupRightTools);
}

function setBookmarksView(open) {
  isBookmarksView = Boolean(open);
  document.body.classList.toggle("view-bookmarks", isBookmarksView);
  if (!isBookmarksView && isEditMode) toggleEditMode(false);
  applyAppearance(appearance);
  window.scrollTo({ top: 0, behavior: "auto" });
  if (isBookmarksView) { render(); setTimeout(() => document.getElementById("bookmarkSearchInput").focus(), 20); }
  else { updateHomeBookmarkCount(); setTimeout(() => document.getElementById("googleQuery").focus(), 20); }
}

function toggleLiquidGlass() {
  appearance.liquidGlass = !appearance.liquidGlass;
  safeSetStorage("customStartpageAppearance", JSON.stringify(appearance));
  savedAppearanceSnapshot = cloneObj(appearance);
  applyAppearance(appearance);
  updateClockDisplay();
}

function toggleCompactMode() { compactMode = !compactMode; safeSetStorage("customStartpageCompactMode", String(compactMode)); applyTogglePreferences(); render(); }
function toggleGroupRightTools() { groupRightTools = !groupRightTools; safeSetStorage("customStartpageGroupRightTools", String(groupRightTools)); applyTogglePreferences(); render(); }
function toggleIconVisibility() { showBookmarkIcons = !showBookmarkIcons; safeSetStorage("customStartpageShowIcons", String(showBookmarkIcons)); applyTogglePreferences(); }
function toggleFooterVisibility() { showFooter = !showFooter; safeSetStorage("customStartpageShowFooter", String(showFooter)); applyTogglePreferences(); }

function isVideoWallpaper(source, explicitType) {
  if (explicitType === "video") return true;
  if (explicitType === "image") return false;
  const clean = (source || "").trim().toLowerCase();
  if (clean.startsWith("data:video/") || clean.startsWith("blob:")) return true;
  return /\.(mp4|webm|ogg|ogv|mov|m4v)(\s|$)/i.test(clean.split("?")[0].split("#")[0]);
}

function normalizeMediaSrc(val) {
  const clean = (val || "").trim();
  if (!clean) return "";
  if (clean.startsWith("data:") || clean.startsWith("blob:") || clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("file://")) return clean;
  return `file://${clean.replace(/^\/+/, "/")}`;
}

function applyBackground(val, explicitType, isBlobObj) {
  const layer = document.getElementById("wallpaperLayer");
  const videoEl = document.getElementById("wallpaperVideo");
  if (activeObjectUrl) { URL.revokeObjectURL(activeObjectUrl); activeObjectUrl = null; }
  let src = "";
  if (isBlobObj && val instanceof Blob) { src = URL.createObjectURL(val); activeObjectUrl = src; }
  else src = normalizeMediaSrc(val);
  if (!src) return;
  if (isVideoWallpaper(src, explicitType)) {
    layer.classList.add("video-active");
    if (videoEl.getAttribute("src") !== src) { videoEl.src = src; videoEl.load(); }
    videoEl.play().catch(() => {});
  } else {
    layer.classList.remove("video-active");
    if (videoEl.getAttribute("src")) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
    document.documentElement.style.setProperty("--bg-image", `url("${src}")`);
  }
}

async function initSavedWallpaper() {
  const savedBg = localStorage.getItem("customStartpageBg");
  const savedBgType = localStorage.getItem("customStartpageBgType");
  if (savedBg && !savedBg.startsWith("blob:")) { applyBackground(savedBg, savedBgType); return; }
  const dbRecord = await loadWallpaperFromDb();
  if (dbRecord && dbRecord.data) { applyBackground(dbRecord.data, dbRecord.type, dbRecord.data instanceof Blob); return; }
  applyBackground(defaultWallpaper, "image");
}

function updateHomeBookmarkCount() {
  const total = sections.reduce((sum, sec) => sum + (Array.isArray(sec.links) ? sec.links.length : 0), 0);
  const el = document.getElementById("homeBookmarkCount");
  if (el) el.textContent = String(total);
}

function save() {
  safeSetStorage("customStartpageInitialized", "true");
  safeSetStorage("customStartpageSections", JSON.stringify(sections));
  updateHomeBookmarkCount();
  if (isBookmarksView) render();
}

function getDomain(url) { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } }
function getFavicon(url) { try { return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`; } catch { return ""; } }
function getColumnCount() { const w = window.innerWidth; return w <= 640 ? 1 : (w <= 1020 ? 2 : 3); }
function closeAllSectionToolsMenus() { document.querySelectorAll(".sec-menu-dropdown.open").forEach(m => m.classList.remove("open")); }

function createSectionCard(sec, sIndex, filteredLinks) {
  const card = document.createElement("div");
  card.className = "section-card";
  card.dataset.index = sIndex;
  if (isEditMode && !bookmarkQuery) {
    card.draggable = true;
    card.addEventListener("dragstart", handleDragStart);
    card.addEventListener("dragover", handleDragOver);
    card.addEventListener("dragleave", handleDragLeave);
    card.addEventListener("drop", handleDropOnCard);
    card.addEventListener("dragend", handleDragEnd);
  }
  const headerEl = document.createElement("div");
  headerEl.className = "section-header";
  const titleWrap = document.createElement("div");
  titleWrap.className = "section-title-wrap";
  const titleEl = document.createElement("span");
  titleEl.className = "section-title";
  titleEl.textContent = sec.title;
  const badgeEl = document.createElement("span");
  badgeEl.className = "section-badge";
  badgeEl.textContent = String(filteredLinks.length);
  titleWrap.append(titleEl, badgeEl);
  const handleEl = document.createElement("span");
  handleEl.className = "drag-handle-pill";
  handleEl.textContent = "☰ Move";
  const actionsEl = document.createElement("div");
  actionsEl.className = "section-actions";

  if (groupRightTools) {
    const menuBtn = document.createElement("button");
    menuBtn.className = "icon-action-btn"; menuBtn.title = "Section tools"; menuBtn.textContent = "⋮";
    const dropdown = document.createElement("div");
    dropdown.className = "sec-menu-dropdown"; dropdown.id = `secMenu-${sIndex}`;
    const addItem = document.createElement("button"); addItem.className = "sec-menu-item"; addItem.textContent = "+ Add link";
    addItem.addEventListener("click", (e) => { e.stopPropagation(); closeAllSectionToolsMenus(); addLink(sIndex); });
    const renItem = document.createElement("button"); renItem.className = "sec-menu-item"; renItem.textContent = "✎ Rename";
    renItem.addEventListener("click", (e) => { e.stopPropagation(); closeAllSectionToolsMenus(); renameSection(sIndex); });
    const delItem = document.createElement("button"); delItem.className = "sec-menu-item danger"; delItem.textContent = "🗑 Delete";
    delItem.addEventListener("click", (e) => { e.stopPropagation(); closeAllSectionToolsMenus(); deleteSection(sIndex); });
    menuBtn.addEventListener("click", (e) => { e.stopPropagation(); document.querySelectorAll(".sec-menu-dropdown").forEach(m => { if (m.id !== dropdown.id) m.classList.remove("open"); }); dropdown.classList.toggle("open"); });
    dropdown.append(addItem, renItem, delItem);
    actionsEl.append(menuBtn, dropdown);
  } else {
    const addBtn = document.createElement("button"); addBtn.className = "icon-action-btn"; addBtn.title = "Add link"; addBtn.textContent = "+"; addBtn.addEventListener("click", () => addLink(sIndex));
    const renBtn = document.createElement("button"); renBtn.className = "icon-action-btn"; renBtn.title = "Rename section"; renBtn.textContent = "✎"; renBtn.addEventListener("click", () => renameSection(sIndex));
    const delBtn = document.createElement("button"); delBtn.className = "icon-action-btn del-sec"; delBtn.title = "Delete section"; delBtn.textContent = "🗑"; delBtn.addEventListener("click", () => deleteSection(sIndex));
    actionsEl.append(addBtn, renBtn, delBtn);
  }
  headerEl.append(titleWrap, handleEl, actionsEl);

  const listEl = document.createElement("ul");
  listEl.className = "links-list";
  if (!filteredLinks.length) {
    const hint = document.createElement("div"); hint.className = "empty-section-hint"; hint.textContent = "Click + to add links"; listEl.appendChild(hint);
  } else {
    filteredLinks.forEach(({ link, lIndex }) => {
      const li = document.createElement("li"); li.className = "link-row"; li.title = "Right-click to edit";
      li.addEventListener("contextmenu", (e) => openEditBookmarkModal(e, sIndex, lIndex));
      const a = document.createElement("a"); a.href = link.url; a.target = "_self";
      const img = document.createElement("img"); img.className = "bm-icon"; img.src = getFavicon(link.url); img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      const meta = document.createElement("div"); meta.className = "link-meta";
      const titleSpan = document.createElement("span"); titleSpan.className = "link-title"; titleSpan.textContent = link.name;
      const domainSpan = document.createElement("span"); domainSpan.className = "link-domain"; domainSpan.textContent = getDomain(link.url);
      meta.append(titleSpan, domainSpan); a.append(img, meta);
      const delLinkBtn = document.createElement("button"); delLinkBtn.className = "del-link-btn"; delLinkBtn.title = "Remove link"; delLinkBtn.textContent = "✕";
      delLinkBtn.addEventListener("click", (e) => { e.stopPropagation(); requestDeleteLink(sIndex, lIndex); });
      li.append(a, delLinkBtn); listEl.appendChild(li);
    });
  }
  card.append(headerEl, listEl);
  return card;
}

function render() {
  const wrapper = document.getElementById("masonryWrapper");
  if (!wrapper) return;
  const q = bookmarkQuery.trim().toLowerCase();
  const colCount = getColumnCount();
  const cols = Array.from({ length: colCount }, () => { const col = document.createElement("div"); col.className = "masonry-col"; return col; });
  const colHeights = Array.from({ length: colCount }, () => 0);
  let visibleCards = 0;

  sections.forEach((sec, sIndex) => {
    const linksWithIdx = (sec.links || []).map((link, lIndex) => ({ link, lIndex }));
    const sectionMatches = !q || (sec.title || "").toLowerCase().includes(q);
    const filtered = q ? (sectionMatches ? linksWithIdx : linksWithIdx.filter(({ link }) => (link.name || "").toLowerCase().includes(q) || (link.url || "").toLowerCase().includes(q))) : linksWithIdx;
    if (q && !sectionMatches && filtered.length === 0) return;
    visibleCards += 1;
    const card = createSectionCard(sec, sIndex, filtered);
    let minIdx = 0;
    for (let i = 1; i < colCount; i++) if (colHeights[i] < colHeights[minIdx]) minIdx = i;
    cols[minIdx].appendChild(card);
    colHeights[minIdx] += 240 + Math.min(filtered.length, 6) * 28;
  });

  wrapper.innerHTML = "";
  if (visibleCards === 0) {
    const empty = document.createElement("div"); empty.className = "empty-search-state";
    const msg = document.createElement("div"); msg.textContent = q ? `No bookmarks found matching "${bookmarkQuery}".` : "No bookmarks yet. Import an HTML bookmarks file or create a new section.";
    empty.appendChild(msg);
    if (!q) {
      const btnRow = document.createElement("div"); btnRow.style.display = "flex"; btnRow.style.gap = "8px";
      const importBtn = document.createElement("button"); importBtn.className = "btn btn-primary"; importBtn.textContent = "Import Bookmarks (HTML)"; importBtn.addEventListener("click", triggerBookmarkHtmlImport);
      const newSecBtn = document.createElement("button"); newSecBtn.className = "btn"; newSecBtn.textContent = "+ New Section"; newSecBtn.addEventListener("click", addSection);
      btnRow.append(importBtn, newSecBtn); empty.appendChild(btnRow);
    }
    wrapper.appendChild(empty);
    return;
  }
  cols.forEach(col => wrapper.appendChild(col));
}

function syncClockModalInputs(cfg) {
  applySwitchState("draftShowClockSwitch", cfg.showClock);
  applySwitchState("draft24hSwitch", cfg.use24Hour);
  applySwitchState("draftSecondsSwitch", cfg.showSeconds);
  applySwitchState("draftAmPmSwitch", cfg.showAmPm !== false);
  applySwitchState("draftDateSwitch", cfg.showDate);
  applySwitchState("draftAnalogMarkersSwitch", cfg.showAnalogMarkers !== false);
  applySwitchState("draftClockPillSwitch", cfg.pillFrame);

  document.getElementById("clockAlignSelect").value = cfg.align || "center";
  document.getElementById("clockDateFormatSelect").value = cfg.dateFormat || "full";
  document.getElementById("clockSizeSlider").value = cfg.sizePx;
  document.getElementById("clockSizeVal").textContent = `${cfg.sizePx}px`;
  document.getElementById("clockDialSizeSlider").value = cfg.dialSizePx || 164;
  document.getElementById("clockDialSizeVal").textContent = `${cfg.dialSizePx || 164}px`;
  document.getElementById("clockDateSizeSlider").value = cfg.dateSizePx || 13.5;
  document.getElementById("clockDateSizeVal").textContent = `${cfg.dateSizePx || 13.5}px`;
  document.getElementById("clockShadowSlider").value = cfg.shadowPct ?? 35;
  document.getElementById("clockShadowVal").textContent = `${cfg.shadowPct ?? 35}%`;

  document.getElementById("clockColorInput").value = cfg.colorHex || defaultClockConfig.colorHex;
  document.getElementById("clockAmPmColorInput").value = cfg.ampmColorHex || defaultClockConfig.ampmColorHex;
  document.getElementById("clockDateColorInput").value = cfg.dateColorHex || defaultClockConfig.dateColorHex;
  document.getElementById("clockDialColorInput").value = cfg.dialColorHex || defaultClockConfig.dialColorHex;
  document.getElementById("clockHourColorInput").value = cfg.hourColorHex || defaultClockConfig.hourColorHex;
  document.getElementById("clockMinColorInput").value = cfg.minColorHex || defaultClockConfig.minColorHex;
  document.getElementById("clockSecColorInput").value = cfg.secColorHex || defaultClockConfig.secColorHex;

  ["clockColor", "clockAmPmColor", "clockDateColor", "clockDialColor", "clockHourColor", "clockMinColor", "clockSecColor"].forEach(renderRecentColorStrip);
  updateClockPosReadout();
  document.querySelectorAll("[data-clock-style]").forEach(btn => btn.classList.toggle("active", btn.dataset.clockStyle === (cfg.style || "bold")));
}

function openClockSettingsModal() {
  closeSettingsMenu();
  if (isBookmarksView) setBookmarksView(false);
  savedClockSnapshot = { ...clockConfig };
  document.body.classList.add("clock-dragging-active");
  syncClockModalInputs(clockConfig);
  openModal("clockSettingsModal");
}

function toggleClockDraftProp(prop) { clockConfig[prop] = !clockConfig[prop]; syncClockModalInputs(clockConfig); updateClockDisplay(); restartClockTimer(); }

function previewClockSettings() {
  clockConfig.align = document.getElementById("clockAlignSelect").value;
  clockConfig.dateFormat = document.getElementById("clockDateFormatSelect").value;
  clockConfig.sizePx = Number(document.getElementById("clockSizeSlider").value);
  clockConfig.dialSizePx = Number(document.getElementById("clockDialSizeSlider").value);
  clockConfig.dateSizePx = Number(document.getElementById("clockDateSizeSlider").value);
  clockConfig.shadowPct = Number(document.getElementById("clockShadowSlider").value);
  clockConfig.colorHex = document.getElementById("clockColorInput").value;
  clockConfig.ampmColorHex = document.getElementById("clockAmPmColorInput").value;
  clockConfig.dateColorHex = document.getElementById("clockDateColorInput").value;
  clockConfig.dialColorHex = document.getElementById("clockDialColorInput").value;
  clockConfig.hourColorHex = document.getElementById("clockHourColorInput").value;
  clockConfig.minColorHex = document.getElementById("clockMinColorInput").value;
  clockConfig.secColorHex = document.getElementById("clockSecColorInput").value;

  document.getElementById("clockSizeVal").textContent = `${clockConfig.sizePx}px`;
  document.getElementById("clockDialSizeVal").textContent = `${clockConfig.dialSizePx}px`;
  document.getElementById("clockDateSizeVal").textContent = `${clockConfig.dateSizePx}px`;
  document.getElementById("clockShadowVal").textContent = `${clockConfig.shadowPct}%`;
  updateClockDisplay();
}

function setClockStyleDraft(styleKey) {
  if (!clockStyles[styleKey]) return;
  clockConfig.style = styleKey;
  syncClockModalInputs(clockConfig);
  updateClockDisplay();
  restartClockTimer();
}

function resetClockPositionDraft() { clockConfig.offsetX = 0; clockConfig.offsetY = 0; applyClockStyleVars(clockConfig); updateClockPosReadout(); }
function resetClockDefaults() { clockConfig = { ...defaultClockConfig }; syncClockModalInputs(clockConfig); updateClockDisplay(); restartClockTimer(); }

function saveClockSettingsModal() {
  ["clockColor", "clockAmPmColor", "clockDateColor", "clockDialColor", "clockHourColor", "clockMinColor", "clockSecColor"].forEach(k => {
    const inp = getPickerInputByKey(k);
    if (inp) recordRecentColor(k, inp.value);
  });
  safeSetStorage("customStartpageClock", JSON.stringify(clockConfig));
  savedClockSnapshot = { ...clockConfig };
  document.body.classList.remove("clock-dragging-active");
  updateClockDisplay(); restartClockTimer();
  closeModal("clockSettingsModal");
}

function cancelClockSettingsModal() {
  clockConfig = { ...savedClockSnapshot };
  document.body.classList.remove("clock-dragging-active");
  updateClockDisplay(); restartClockTimer();
  closeModal("clockSettingsModal");
}

function syncSearchModalInputs(cfg) {
  applySwitchState("draftShowSearchSwitch", cfg.showSearch);
  applySwitchState("draftSearchIconSwitch", cfg.showIcon !== false);
  applySwitchState("draftSearchClearSwitch", cfg.showClear !== false);
  applySwitchState("draftSearchGoSwitch", cfg.showGo);
  applySwitchState("draftSearchGlowSwitch", cfg.glow);

  document.getElementById("searchEngineSelect").value = cfg.engine;
  document.getElementById("searchTextColorInput").value = cfg.textColorHex || defaultSearchConfig.textColorHex;
  document.getElementById("searchPlaceholderColorInput").value = cfg.placeholderColorHex || defaultSearchConfig.placeholderColorHex;
  renderRecentColorStrip("searchTextColor");
  renderRecentColorStrip("searchPlaceholderColor");

  document.getElementById("searchPlaceholderInput").value = cfg.placeholder;
  document.getElementById("searchWidthSlider").value = cfg.widthPx;
  document.getElementById("searchWidthVal").textContent = `${cfg.widthPx}px`;

  const rad = [0, 18, 100].includes(Number(cfg.radiusPx)) ? Number(cfg.radiusPx) : 100;
  document.getElementById("searchRadiusVal").textContent = `${rad}px`;
  document.querySelectorAll("[data-radius]").forEach(btn => btn.classList.toggle("active", Number(btn.dataset.radius) === rad));

  document.getElementById("searchOpacitySlider").value = cfg.opacityPct;
  document.getElementById("searchOpacityVal").textContent = `${cfg.opacityPct}%`;
}

function openSearchSettingsModal() { closeSettingsMenu(); savedSearchSnapshot = { ...searchConfig }; syncSearchModalInputs(searchConfig); openModal("searchSettingsModal"); }
function toggleSearchDraftProp(prop) { searchConfig[prop] = !searchConfig[prop]; syncSearchModalInputs(searchConfig); applySearchConfig(searchConfig); }

function previewSearchSettings() {
  const prevEngine = searchConfig.engine;
  const nextEngine = document.getElementById("searchEngineSelect").value;
  const phInput = document.getElementById("searchPlaceholderInput");
  if (prevEngine !== nextEngine && (!phInput.value.trim() || phInput.value === searchEngines[prevEngine]?.defaultPlaceholder)) {
    phInput.value = searchEngines[nextEngine].defaultPlaceholder;
  }
  searchConfig.engine = nextEngine;
  searchConfig.textColorHex = document.getElementById("searchTextColorInput").value;
  searchConfig.placeholderColorHex = document.getElementById("searchPlaceholderColorInput").value;
  searchConfig.placeholder = phInput.value;
  searchConfig.widthPx = Number(document.getElementById("searchWidthSlider").value);
  searchConfig.opacityPct = Number(document.getElementById("searchOpacitySlider").value);
  document.getElementById("searchWidthVal").textContent = `${searchConfig.widthPx}px`;
  document.getElementById("searchOpacityVal").textContent = `${searchConfig.opacityPct}%`;
  applySearchConfig(searchConfig);
}

function setRadiusPreset(val) { searchConfig.radiusPx = val; syncSearchModalInputs(searchConfig); applySearchConfig(searchConfig); }
function resetSearchDefaults() { searchConfig = { ...defaultSearchConfig }; syncSearchModalInputs(searchConfig); applySearchConfig(searchConfig); }

function saveSearchSettingsModal() {
  recordRecentColor("searchTextColor", searchConfig.textColorHex);
  recordRecentColor("searchPlaceholderColor", searchConfig.placeholderColorHex);
  safeSetStorage("customStartpageSearch", JSON.stringify(searchConfig));
  savedSearchSnapshot = { ...searchConfig };
  applySearchConfig(searchConfig);
  closeModal("searchSettingsModal");
}

function cancelSearchSettingsModal() { searchConfig = { ...savedSearchSnapshot }; applySearchConfig(searchConfig); closeModal("searchSettingsModal"); }

function syncAppearanceInputs(cfg) {
  document.getElementById("brightnessSlider").value = cfg.brightnessPct;
  document.getElementById("brightnessVal").textContent = `${cfg.brightnessPct}%`;
  applySwitchState("draftLiquidGlassSwitch", Boolean(cfg.liquidGlass));
  document.getElementById("tabHomePaletteBtn").classList.toggle("active", activePaletteTab === "home");
  document.getElementById("tabBmPaletteBtn").classList.toggle("active", activePaletteTab === "bookmarks");
  const pal = cfg[activePaletteTab] || defaultPalette;
  document.getElementById("paletteAccentInput").value = pal.accentHex;
  document.getElementById("paletteBgInput").value = pal.bgHex;
  document.getElementById("paletteTextInput").value = pal.textHex;
  document.getElementById("paletteMutedInput").value = pal.mutedHex;
  document.getElementById("paletteOpacitySlider").value = pal.opacityPct;
  document.getElementById("paletteOpacityVal").textContent = `${pal.opacityPct}%`;
  ["paletteAccent", "paletteBg", "paletteText", "paletteMuted"].forEach(renderRecentColorStrip);
}

function openEditAppearanceModal() { closeSettingsMenu(); savedAppearanceSnapshot = cloneObj(appearance); activePaletteTab = isBookmarksView ? "bookmarks" : "home"; syncAppearanceInputs(appearance); openModal("appearanceModal"); }
function switchPaletteTab(tab) { activePaletteTab = tab; syncAppearanceInputs(appearance); }

function previewAppearance() {
  appearance.brightnessPct = Number(document.getElementById("brightnessSlider").value);
  document.getElementById("brightnessVal").textContent = `${appearance.brightnessPct}%`;
  const pal = appearance[activePaletteTab] || defaultPalette;
  pal.accentHex = document.getElementById("paletteAccentInput").value;
  pal.bgHex = document.getElementById("paletteBgInput").value;
  pal.textHex = document.getElementById("paletteTextInput").value;
  pal.mutedHex = document.getElementById("paletteMutedInput").value;
  pal.opacityPct = Number(document.getElementById("paletteOpacitySlider").value);
  document.getElementById("paletteOpacityVal").textContent = `${pal.opacityPct}%`;
  applyAppearance(appearance); applySearchConfig(searchConfig); updateClockDisplay();
}

function resetAppearanceDefaults() {
  appearance = { brightnessPct: defaultAppearance.brightnessPct, liquidGlass: false, home: { ...defaultPalette }, bookmarks: { ...defaultPalette } };
  syncAppearanceInputs(appearance); applyAppearance(appearance); applySearchConfig(searchConfig); updateClockDisplay();
}

function saveAppearanceModal() {
  const pal = appearance[activePaletteTab] || defaultPalette;
  recordRecentColor("paletteAccent", pal.accentHex); recordRecentColor("paletteBg", pal.bgHex);
  recordRecentColor("paletteText", pal.textHex); recordRecentColor("paletteMuted", pal.mutedHex);
  safeSetStorage("customStartpageAppearance", JSON.stringify(appearance));
  savedAppearanceSnapshot = cloneObj(appearance);
  applyAppearance(appearance); closeModal("appearanceModal");
}

function cancelAppearanceModal() { appearance = cloneObj(savedAppearanceSnapshot); applyAppearance(appearance); applySearchConfig(searchConfig); updateClockDisplay(); closeModal("appearanceModal"); }

function openEditBookmarkModal(event, sIndex, lIndex) {
  if (isEditMode) return; event.preventDefault(); event.stopPropagation();
  const link = sections[sIndex]?.links?.[lIndex]; if (!link) return;
  editingLinkTarget = { sIndex, lIndex };
  document.getElementById("editBmName").value = link.name; document.getElementById("editBmUrl").value = link.url;
  openModal("editBookmarkModal"); setTimeout(() => document.getElementById("editBmName").focus(), 20);
}
function saveEditedBookmark() {
  if (!editingLinkTarget) return;
  const { sIndex, lIndex } = editingLinkTarget;
  const newName = document.getElementById("editBmName").value.trim();
  let newUrl = document.getElementById("editBmUrl").value.trim();
  if (!newName || !newUrl) { alert("Both name and URL are required."); return; }
  if (!newUrl.startsWith("http://") && !newUrl.startsWith("https://")) newUrl = "https://" + newUrl;
  sections[sIndex].links[lIndex] = { name: newName, url: newUrl };
  editingLinkTarget = null; closeModal("editBookmarkModal"); save();
}
function requestDeleteLink(sIndex, lIndex) {
  const link = sections[sIndex]?.links?.[lIndex]; if (!link) return;
  pendingDeleteLinkTarget = { sIndex, lIndex };
  document.getElementById("deleteBookmarkMessage").textContent = `Delete "${link.name}" from "${sections[sIndex].title}"?`;
  openModal("deleteBookmarkModal");
}
function confirmDeleteLink() {
  if (!pendingDeleteLinkTarget) return;
  const { sIndex, lIndex } = pendingDeleteLinkTarget;
  pendingDeleteLinkTarget = null; closeModal("deleteBookmarkModal");
  if (sections[sIndex]?.links?.[lIndex]) { sections[sIndex].links.splice(lIndex, 1); save(); }
}

function handleDragStart(e) { draggedSectionIndex = Number(this.dataset.index); this.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; }
function handleDragOver(e) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (Number(this.dataset.index) !== draggedSectionIndex) this.classList.add("drag-over"); }
function handleDragLeave() { this.classList.remove("drag-over"); }
function handleDropOnCard(e) {
  e.preventDefault(); e.stopPropagation(); this.classList.remove("drag-over");
  const targetIndex = Number(this.dataset.index);
  if (draggedSectionIndex === null || draggedSectionIndex === targetIndex) return;
  const [moved] = sections.splice(draggedSectionIndex, 1); sections.splice(targetIndex, 0, moved);
  draggedSectionIndex = null; save();
}
function handleDragEnd() { this.classList.remove("dragging"); document.querySelectorAll(".section-card").forEach(el => el.classList.remove("drag-over")); draggedSectionIndex = null; }

function toggleEditMode(forceState) {
  closeSettingsMenu(); closeAllSectionToolsMenus();
  isEditMode = typeof forceState === "boolean" ? forceState : !isEditMode;
  if (isEditMode && !isBookmarksView) setBookmarksView(true);
  document.body.classList.toggle("edit-mode", isEditMode);
  document.getElementById("editModeMenuBtn").firstElementChild.textContent = isEditMode ? "Done editing" : "Edit sections";
  render();
}
function addSection() { const title = prompt("Section Name:", `Section ${sections.length + 1}`); if (title && title.trim()) { sections.push({ title: title.trim(), links: [] }); if (!isBookmarksView) setBookmarksView(true); save(); } }
function renameSection(sIndex) { const title = prompt("New Section Name:", sections[sIndex].title); if (title && title.trim()) { sections[sIndex].title = title.trim(); save(); } }
function deleteSection(sIndex) { if (confirm(`Delete "${sections[sIndex].title}"?`)) { sections.splice(sIndex, 1); save(); } }
function deleteAllSections() { closeSettingsMenu(); if (confirm("Delete ALL sections and bookmarks?")) { sections = []; save(); } }
function addLink(sIndex) {
  const name = prompt("Site Name:"); if (!name || !name.trim()) return;
  let url = prompt("URL (e.g. https://example.com):"); if (!url || !url.trim()) return;
  url = url.trim(); if (!url.startsWith("http://") && !url.startsWith("https://")) url = "https://" + url;
  sections[sIndex].links.push({ name: name.trim(), url }); save();
}

function closeSettingsMenu() { document.getElementById("settingsPopover").classList.remove("open"); }
function resetModalPosition(el) { if (!el) return; el.style.transform = ""; el.dataset.dx = "0"; el.dataset.dy = "0"; }
function openModal(id) { const b = document.getElementById(id); resetModalPosition(b.querySelector(".modal")); b.classList.add("active"); }
function closeModal(id) {
  const b = document.getElementById(id); resetModalPosition(b.querySelector(".modal")); b.classList.remove("active");
  if (id === "wallpaperModal") document.getElementById("wallpaperFile").value = "";
  if (id === "bookmarkModal") document.getElementById("bookmarkHtmlFile").value = "";
  editingLinkTarget = null; pendingDeleteLinkTarget = null;
}

function setupModalDragging() {
  let activeDrag = null;
  document.addEventListener("mousedown", (e) => {
    const h = e.target.closest(".modal-drag-header"); if (!h) return;
    const dialog = document.getElementById(h.dataset.dragTarget); if (!dialog) return;
    activeDrag = { dialog, startX: e.clientX, startY: e.clientY, baseDx: Number(dialog.dataset.dx || 0), baseDy: Number(dialog.dataset.dy || 0) };
  });
  document.addEventListener("mousemove", (e) => {
    if (!activeDrag) return;
    const dx = activeDrag.baseDx + (e.clientX - activeDrag.startX), dy = activeDrag.baseDy + (e.clientY - activeDrag.startY);
    activeDrag.dialog.dataset.dx = String(dx); activeDrag.dialog.dataset.dy = String(dy);
    activeDrag.dialog.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  });
  document.addEventListener("mouseup", () => { activeDrag = null; });
}

function openWallpaperModal() { closeSettingsMenu(); const bg = localStorage.getItem("customStartpageBg") || ""; document.getElementById("wallpaperUrl").value = (bg.startsWith("data:") || bg.startsWith("blob:")) ? "" : bg; openModal("wallpaperModal"); }
async function handleWallpaperFile(e) {
  const file = e.target.files[0]; if (!file) return;
  const mediaType = (file.type.startsWith("video/") || isVideoWallpaper(file.name)) ? "video" : "image";
  applyBackground(file, mediaType, true); safeSetStorage("customStartpageBgType", mediaType); await saveWallpaperToDb(file, mediaType);
  if (mediaType === "image" && file.size <= 3 * 1024 * 1024) { const r = new FileReader(); r.onload = ev => safeSetStorage("customStartpageBg", ev.target.result); r.readAsDataURL(file); }
  else { try { localStorage.removeItem("customStartpageBg"); } catch {} }
  closeModal("wallpaperModal");
}
async function applyWallpaperUrl() {
  const raw = document.getElementById("wallpaperUrl").value.trim(); if (!raw) return;
  const norm = normalizeMediaSrc(raw), mediaType = isVideoWallpaper(norm) ? "video" : "image";
  safeSetStorage("customStartpageBg", norm); safeSetStorage("customStartpageBgType", mediaType); await saveWallpaperToDb(norm, mediaType); applyBackground(norm, mediaType); closeModal("wallpaperModal");
}
async function resetWallpaper() { try { localStorage.removeItem("customStartpageBg"); localStorage.removeItem("customStartpageBgType"); } catch {} await clearWallpaperFromDb(); applyBackground(defaultWallpaper, "image"); closeModal("wallpaperModal"); }

function exportBackupJson() {
  closeSettingsMenu();
  const savedBg = localStorage.getItem("customStartpageBg");
  const payload = { sections, appearance, clockConfig, searchConfig, recentColorsMap, showBookmarkIcons, showFooter, compactMode, groupRightTools, wallpaper: (savedBg && !savedBg.startsWith("blob:")) ? savedBg : null, wallpaperType: localStorage.getItem("customStartpageBgType") || "image" };
  const a = document.createElement("a"); a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2)); a.download = "startpage-backup.json"; a.click();
}
function importBackupJson() { closeSettingsMenu(); document.getElementById("backupJsonFile").click(); }
function handleBackupJsonFile(event) {
  const file = event.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (Array.isArray(parsed)) sections = parsed;
      else if (parsed && Array.isArray(parsed.sections)) {
        sections = parsed.sections;
        if (parsed.appearance) { appearance = normalizeAppearance(parsed.appearance); safeSetStorage("customStartpageAppearance", JSON.stringify(appearance)); applyAppearance(appearance); }
        if (parsed.clockConfig) { clockConfig = { ...defaultClockConfig, ...parsed.clockConfig }; safeSetStorage("customStartpageClock", JSON.stringify(clockConfig)); updateClockDisplay(); restartClockTimer(); }
        if (parsed.searchConfig) { searchConfig = { ...defaultSearchConfig, ...parsed.searchConfig }; safeSetStorage("customStartpageSearch", JSON.stringify(searchConfig)); applySearchConfig(searchConfig); }
        if (parsed.recentColorsMap) { recentColorsMap = parsed.recentColorsMap; safeSetStorage("customStartpageRecentColors", JSON.stringify(recentColorsMap)); }
        if (typeof parsed.showBookmarkIcons === "boolean") showBookmarkIcons = parsed.showBookmarkIcons;
        if (typeof parsed.showFooter === "boolean") showFooter = parsed.showFooter;
        if (typeof parsed.compactMode === "boolean") compactMode = parsed.compactMode;
        if (typeof parsed.groupRightTools === "boolean") groupRightTools = parsed.groupRightTools;
        applyTogglePreferences();
        if (parsed.wallpaper) { const mt = parsed.wallpaperType || (isVideoWallpaper(parsed.wallpaper) ? "video" : "image"); safeSetStorage("customStartpageBg", parsed.wallpaper); safeSetStorage("customStartpageBgType", mt); await saveWallpaperToDb(parsed.wallpaper, mt); applyBackground(parsed.wallpaper, mt); }
      } else { alert("Invalid backup file."); return; }
      save();
    } catch { alert("Could not read JSON file."); }
    event.target.value = "";
  };
  reader.readAsText(file);
}

function triggerBookmarkHtmlImport() { closeSettingsMenu(); document.getElementById("bookmarkHtmlFile").click(); }
function extractBookmarksWithFolders(doc) {
  const results = [];
  function walk(node, stack) {
    if (!node || !node.children) return;
    for (const child of Array.from(node.children)) {
      if (child.tagName === "DT") {
        const h3 = Array.from(child.children).find(el => el.tagName === "H3");
        const a = Array.from(child.children).find(el => el.tagName === "A");
        const dl = Array.from(child.children).find(el => el.tagName === "DL");
        if (h3 && dl) walk(dl, [...stack, (h3.textContent || "").trim() || "Bookmarks"]);
        else if (a) { const href = a.getAttribute("href") || ""; if (href.startsWith("http://") || href.startsWith("https://")) results.push({ name: (a.textContent || "").trim() || href, url: href, folder: stack[stack.length - 1] || "Imported", path: stack.join(" / ") || "Imported" }); }
      } else walk(child, stack);
    }
  }
  walk(doc.body, []); return results;
}
function handleBookmarkFile(event) {
  const file = event.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const doc = new DOMParser().parseFromString(e.target.result, "text/html");
    parsedBookmarks = extractBookmarksWithFolders(doc);
    if (!parsedBookmarks.length) { alert("No bookmarks found in this HTML file."); event.target.value = ""; return; }
    renderBookmarkImportModal(); openModal("bookmarkModal");
  };
  reader.readAsText(file);
}
function toggleTargetSectionVisibility() { document.getElementById("targetSectionField").style.display = document.getElementById("importModeSelect").value === "SINGLE_SECTION" ? "block" : "none"; }
function renderBookmarkImportModal() {
  document.getElementById("importModeSelect").value = "FOLDERS_AS_SECTIONS"; toggleTargetSectionVisibility();
  const select = document.getElementById("targetSectionSelect");
  select.innerHTML = `<option value="__NEW_SECTION__">+ Create New Section ("Imported")</option>`;
  sections.forEach((sec, idx) => { const opt = document.createElement("option"); opt.value = idx; opt.textContent = `Section: ${sec.title}`; select.appendChild(opt); });
  const uniqueFolders = [...new Set(parsedBookmarks.map(b => b.folder))];
  document.getElementById("bookmarkSummary").textContent = `Found ${parsedBookmarks.length} bookmarks across ${uniqueFolders.length} folder(s).`;
  document.getElementById("importBookmarkList").innerHTML = parsedBookmarks.map((bm, i) => `
    <label class="import-row"><input type="checkbox" class="bm-checkbox" data-index="${i}" checked><img src="${getFavicon(bm.url)}" alt="" loading="lazy" decoding="async" style="width:15px;height:15px;border-radius:4px;flex-shrink:0;"><span class="import-title" title="${bm.url}">${bm.name}</span><span class="import-folder" title="${bm.path}">${bm.folder}</span></label>
  `).join("");
  document.querySelectorAll(".bm-checkbox").forEach(cb => cb.addEventListener("change", updateSelectedCount));
  updateSelectedCount();
}
function toggleAllBookmarks(checked) { document.querySelectorAll(".bm-checkbox").forEach(cb => { cb.checked = checked; }); updateSelectedCount(); }
function updateSelectedCount() { document.getElementById("selectedCount").textContent = `${document.querySelectorAll(".bm-checkbox:checked").length} selected`; }
function confirmBookmarkImport() {
  const selected = Array.from(document.querySelectorAll(".bm-checkbox:checked")).map(cb => Number(cb.dataset.index));
  if (!selected.length) { alert("Select at least one bookmark."); return; }
  const mode = document.getElementById("importModeSelect").value;
  if (mode === "FOLDERS_AS_SECTIONS") {
    const map = new Map();
    selected.forEach(idx => { const bm = parsedBookmarks[idx]; const t = (bm.folder || "Imported").trim(); if (!map.has(t)) map.set(t, []); map.get(t).push({ name: bm.name, url: bm.url }); });
    map.forEach((links, t) => { const ex = sections.find(s => s.title.toLowerCase() === t.toLowerCase()); if (ex) ex.links.push(...links); else sections.push({ title: t, links }); });
  } else {
    const val = document.getElementById("targetSectionSelect").value;
    const sec = val === "__NEW_SECTION__" ? (() => { const s = { title: "Imported", links: [] }; sections.push(s); return s; })() : sections[Number(val)];
    selected.forEach(idx => { const bm = parsedBookmarks[idx]; sec.links.push({ name: bm.name, url: bm.url }); });
  }
  if (!isBookmarksView) setBookmarksView(true);
  save(); closeModal("bookmarkModal");
}

function bindEvents() {
  setupModalDragging(); setupClockCanvasDrag();

  ["clockColor", "clockAmPmColor", "clockDateColor", "clockDialColor", "clockHourColor", "clockMinColor", "clockSecColor"].forEach(k => bindRecentColorPicker(k, previewClockSettings));
  bindRecentColorPicker("searchTextColor", previewSearchSettings);
  bindRecentColorPicker("searchPlaceholderColor", previewSearchSettings);
  ["paletteAccent", "paletteBg", "paletteText", "paletteMuted"].forEach(k => bindRecentColorPicker(k, previewAppearance));

  document.getElementById("openBookmarksViewBtn").addEventListener("click", () => setBookmarksView(true));
  document.getElementById("backHomeBtn").addEventListener("click", () => setBookmarksView(false));
  document.getElementById("topbarAddSectionBtn").addEventListener("click", addSection);

  const searchInput = document.getElementById("googleQuery");
  const searchClearBtn = document.getElementById("searchClearBtn");
  searchInput.addEventListener("input", () => searchClearBtn.classList.toggle("visible", Boolean(searchConfig.showClear !== false && searchInput.value.trim())));
  searchClearBtn.addEventListener("click", () => { searchInput.value = ""; searchClearBtn.classList.remove("visible"); searchInput.focus(); });

  const bmSearchInput = document.getElementById("bookmarkSearchInput");
  const bmSearchClear = document.getElementById("bookmarkSearchClear");
  bmSearchInput.addEventListener("input", (e) => { bookmarkQuery = e.target.value; bmSearchClear.classList.toggle("visible", Boolean(bookmarkQuery.trim())); render(); });
  bmSearchClear.addEventListener("click", () => { bookmarkQuery = ""; bmSearchInput.value = ""; bmSearchClear.classList.remove("visible"); render(); bmSearchInput.focus(); });

  document.getElementById("settingsBtn").addEventListener("click", (e) => { e.stopPropagation(); closeAllSectionToolsMenus(); document.getElementById("settingsPopover").classList.toggle("open"); });
  document.addEventListener("click", (e) => { const anchor = document.getElementById("settingsAnchor"); if (anchor && !anchor.contains(e.target)) closeSettingsMenu(); closeAllSectionToolsMenus(); });

  document.getElementById("addSectionFab").addEventListener("click", addSection);
  document.getElementById("bannerCustomizeBtn").addEventListener("click", openEditAppearanceModal);
  document.getElementById("bannerDoneBtn").addEventListener("click", () => toggleEditMode(false));

  document.getElementById("liquidGlassBtn").addEventListener("click", toggleLiquidGlass);
  document.getElementById("compactModeBtn").addEventListener("click", toggleCompactMode);
  document.getElementById("groupToolsBtn").addEventListener("click", toggleGroupRightTools);
  document.getElementById("iconVisBtn").addEventListener("click", toggleIconVisibility);
  document.getElementById("footerVisBtn").addEventListener("click", toggleFooterVisibility);
  document.getElementById("openAppearanceBtn").addEventListener("click", openEditAppearanceModal);
  document.getElementById("openClockBtn").addEventListener("click", openClockSettingsModal);
  document.getElementById("openSearchBtn").addEventListener("click", openSearchSettingsModal);
  document.getElementById("openAboutBtn").addEventListener("click", () => { closeSettingsMenu(); openModal("aboutModal"); });
  document.getElementById("editModeMenuBtn").addEventListener("click", () => toggleEditMode());
  document.getElementById("importBookmarksBtn").addEventListener("click", triggerBookmarkHtmlImport);
  document.getElementById("openWallpaperBtn").addEventListener("click", openWallpaperModal);
  document.getElementById("exportBackupBtn").addEventListener("click", exportBackupJson);
  document.getElementById("importBackupBtn").addEventListener("click", importBackupJson);
  document.getElementById("deleteAllBtn").addEventListener("click", deleteAllSections);

  document.getElementById("bookmarkHtmlFile").addEventListener("change", handleBookmarkFile);
  document.getElementById("backupJsonFile").addEventListener("change", handleBackupJsonFile);

  // Clock modal
  document.getElementById("clockSettingsModal").addEventListener("click", cancelClockSettingsModal);
  document.getElementById("clockSettingsDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("toggleShowClockRow").addEventListener("click", () => toggleClockDraftProp("showClock"));
  document.getElementById("toggle24hRow").addEventListener("click", () => toggleClockDraftProp("use24Hour"));
  document.getElementById("toggleSecondsRow").addEventListener("click", () => toggleClockDraftProp("showSeconds"));
  document.getElementById("toggleAmPmRow").addEventListener("click", () => toggleClockDraftProp("showAmPm"));
  document.getElementById("toggleDateRow").addEventListener("click", () => toggleClockDraftProp("showDate"));
  document.getElementById("toggleAnalogMarkersRow").addEventListener("click", () => toggleClockDraftProp("showAnalogMarkers"));
  document.getElementById("toggleClockPillRow").addEventListener("click", () => toggleClockDraftProp("pillFrame"));
  document.getElementById("resetClockPosBtn").addEventListener("click", resetClockPositionDraft);
  document.getElementById("clockAlignSelect").addEventListener("change", previewClockSettings);
  document.getElementById("clockDateFormatSelect").addEventListener("change", previewClockSettings);
  document.querySelectorAll("[data-clock-style]").forEach(btn => btn.addEventListener("click", () => setClockStyleDraft(btn.dataset.clockStyle)));
  ["clockSizeSlider", "clockDialSizeSlider", "clockDateSizeSlider", "clockShadowSlider"].forEach(id => document.getElementById(id).addEventListener("input", previewClockSettings));
  document.getElementById("resetClockBtn").addEventListener("click", resetClockDefaults);
  document.getElementById("cancelClockBtn").addEventListener("click", cancelClockSettingsModal);
  document.getElementById("saveClockBtn").addEventListener("click", saveClockSettingsModal);

  // Search modal
  document.getElementById("searchSettingsModal").addEventListener("click", cancelSearchSettingsModal);
  document.getElementById("searchSettingsDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("toggleShowSearchRow").addEventListener("click", toggleSearchDraftProp.bind(null, "showSearch"));
  document.getElementById("toggleSearchIconRow").addEventListener("click", toggleSearchDraftProp.bind(null, "showIcon"));
  document.getElementById("toggleSearchClearRow").addEventListener("click", toggleSearchDraftProp.bind(null, "showClear"));
  document.getElementById("toggleSearchGoRow").addEventListener("click", toggleSearchDraftProp.bind(null, "showGo"));
  document.getElementById("toggleSearchGlowRow").addEventListener("click", toggleSearchDraftProp.bind(null, "glow"));
  document.getElementById("searchEngineSelect").addEventListener("change", previewSearchSettings);
  document.getElementById("searchPlaceholderInput").addEventListener("input", previewSearchSettings);
  document.getElementById("searchWidthSlider").addEventListener("input", previewSearchSettings);
  document.querySelectorAll("[data-radius]").forEach(btn => btn.addEventListener("click", () => setRadiusPreset(Number(btn.dataset.radius))));
  document.getElementById("searchOpacitySlider").addEventListener("input", previewSearchSettings);
  document.getElementById("resetSearchBtn").addEventListener("click", resetSearchDefaults);
  document.getElementById("cancelSearchBtn").addEventListener("click", cancelSearchSettingsModal);
  document.getElementById("saveSearchBtn").addEventListener("click", saveSearchSettingsModal);

  // Appearance modal
  document.getElementById("appearanceModal").addEventListener("click", cancelAppearanceModal);
  document.getElementById("appearanceDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("toggleLiquidGlassRow").addEventListener("click", () => { appearance.liquidGlass = !appearance.liquidGlass; syncAppearanceInputs(appearance); applyAppearance(appearance); updateClockDisplay(); });
  document.getElementById("tabHomePaletteBtn").addEventListener("click", () => switchPaletteTab("home"));
  document.getElementById("tabBmPaletteBtn").addEventListener("click", () => switchPaletteTab("bookmarks"));
  document.getElementById("brightnessSlider").addEventListener("input", previewAppearance);
  document.getElementById("paletteOpacitySlider").addEventListener("input", previewAppearance);
  document.getElementById("resetAppearanceBtn").addEventListener("click", resetAppearanceDefaults);
  document.getElementById("cancelAppearanceBtn").addEventListener("click", cancelAppearanceModal);
  document.getElementById("saveAppearanceBtn").addEventListener("click", saveAppearanceModal);

  // About & other modals
  document.getElementById("aboutModal").addEventListener("click", () => closeModal("aboutModal"));
  document.getElementById("aboutDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("closeAboutBtn").addEventListener("click", () => closeModal("aboutModal"));

  document.getElementById("editBookmarkModal").addEventListener("click", () => closeModal("editBookmarkModal"));
  document.getElementById("editBookmarkDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("cancelEditBmBtn").addEventListener("click", () => closeModal("editBookmarkModal"));
  document.getElementById("saveEditBmBtn").addEventListener("click", saveEditedBookmark);

  document.getElementById("deleteBookmarkModal").addEventListener("click", () => closeModal("deleteBookmarkModal"));
  document.getElementById("deleteBookmarkDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("cancelDeleteBmBtn").addEventListener("click", () => closeModal("deleteBookmarkModal"));
  document.getElementById("confirmDeleteBmBtn").addEventListener("click", confirmDeleteLink);

  document.getElementById("wallpaperModal").addEventListener("click", () => closeModal("wallpaperModal"));
  document.getElementById("wallpaperDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("wallpaperFile").addEventListener("change", handleWallpaperFile);
  document.getElementById("chooseWallpaperFileBtn").addEventListener("click", () => document.getElementById("wallpaperFile").click());
  document.getElementById("resetWallpaperBtn").addEventListener("click", resetWallpaper);
  document.getElementById("cancelWallpaperBtn").addEventListener("click", () => closeModal("wallpaperModal"));
  document.getElementById("applyWallpaperBtn").addEventListener("click", applyWallpaperUrl);

  document.getElementById("bookmarkModal").addEventListener("click", () => closeModal("bookmarkModal"));
  document.getElementById("bookmarkDialog").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("importModeSelect").addEventListener("change", toggleTargetSectionVisibility);
  document.getElementById("selectAllBmBtn").addEventListener("click", () => toggleAllBookmarks(true));
  document.getElementById("unselectAllBmBtn").addEventListener("click", () => toggleAllBookmarks(false));
  document.getElementById("cancelImportBmBtn").addEventListener("click", () => closeModal("bookmarkModal"));
  document.getElementById("confirmImportBmBtn").addEventListener("click", confirmBookmarkImport);

  let resizeTimer, lastColCount = getColumnCount();
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { const next = getColumnCount(); if (next !== lastColCount && isBookmarksView) { lastColCount = next; render(); } }, 150);
  });
}

bindEvents();
initSavedWallpaper();
applyAppearance(appearance);
applySearchConfig(searchConfig);
applyTogglePreferences();
buildAnalogMarkers();
updateClockDisplay();
restartClockTimer();
updateHomeBookmarkCount();
