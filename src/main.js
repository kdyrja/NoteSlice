const i18n = {
  cs: {
    loadFile: "Načíst audio / video",
    saveProject: "💾 Uložit projekt",
    loadProject: "📂 Načíst projekt",
    showVideo: "Zobrazit video",
    hideVideo: "Skrýt video",
    settings: "⚙ Nastavení",
    settingsTitle: "Nastavení",
    close: "Zavřít",
    showKeyboard: "Zobrazit spektrální klaviaturu",
    themeLabel: "Vzhled:",
    themeDark: "Tmavý",
    themeLight: "Světlý",
    guiScaleLabel: "Velikost rozhraní:",
    noFile: "Žádný soubor není načten",
    waveformTitle: "Zvuková vlna (tažením označíš smyčku, okraje lze posouvat)",
    play: "▶ Přehrát",
    pause: "❚❚ Pauza",
    stop: "■ Stop",
    loopOff: "↻ Smyčka: VYP",
    loopOn: "↻ Smyčka: ZAP",
    clearLoop: "Zrušit smyčku",
    exportClip: "🎵 Exportovat výsek (.wav)",
    volume: "Hlasitost",
    speedTitle: "Rychlost přehrávání",
    preservePitch: "Zachovat výšku tónu",
    eqTitle: "Ekvalizér a filtr",
    reset: "Reset",
    karaoke: "Potlačit zpěv",
    keyboardTitle: "Spektrální klaviatura (živé zvýraznění tónů)",
    shortcutsHint: "Zkratky: Mezerník = Přehrát/Pauza | L = Smyčka | Kolečko myši nad vlnou = Zoom",
    switchLangBtn: "ENG",
    projectLoaded: "Projekt načten:",
    projectWaitingFile: "Projekt načten. Teď prosím klikni na „Načíst audio / video“ a vyber písničku:",
    projectSaved: "Projekt byl uložen jako .nslice soubor.",
  },
  en: {
    loadFile: "Load audio / video",
    saveProject: "💾 Save project",
    loadProject: "📂 Load project",
    showVideo: "Show video",
    hideVideo: "Hide video",
    settings: "⚙ Settings",
    settingsTitle: "Settings",
    close: "Close",
    showKeyboard: "Show spectral keyboard",
    themeLabel: "Theme:",
    themeDark: "Dark",
    themeLight: "Light",
    guiScaleLabel: "GUI scale:",
    noFile: "No file loaded",
    waveformTitle: "Waveform (drag to select loop, edges can be dragged)",
    play: "▶ Play",
    pause: "❚❚ Pause",
    stop: "■ Stop",
    loopOff: "↻ Loop: OFF",
    loopOn: "↻ Loop: ON",
    clearLoop: "Clear loop",
    exportClip: "🎵 Export clip (.wav)",
    volume: "Volume",
    speedTitle: "Playback speed",
    preservePitch: "Preserve pitch",
    eqTitle: "Equalizer & filter",
    reset: "Reset",
    karaoke: "Suppress vocals",
    keyboardTitle: "Spectral keyboard (live note highlight)",
    shortcutsHint: "Shortcuts: Space = Play/Pause | L = Loop | Mouse wheel on waveform = Zoom",
    switchLangBtn: "CZ",
    projectLoaded: "Project loaded:",
    projectWaitingFile: "Project loaded. Now click 'Load audio / video' and select the song:",
    projectSaved: "Project saved as a .nslice file.",
  },
};

let currentLang = localStorage.getItem("noteslice_lang") || "cs";

// DOM prvky
const fileInput = document.getElementById("file-input");
const saveProjectBtn = document.getElementById("save-project-btn");
const loadProjectInput = document.getElementById("load-project-input");
const statusBanner = document.getElementById("status-banner");
const fileNameEl = document.getElementById("file-name");
const media = document.getElementById("media-player");
const videoPanel = document.getElementById("video-panel");
const toggleVideoBtn = document.getElementById("toggle-video-btn");
const settingsBtn = document.getElementById("settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const settingsPanel = document.getElementById("settings-panel");
const showKeyboardCb = document.getElementById("show-keyboard-cb");
const themeSelect = document.getElementById("theme-select");
const guiScaleSelect = document.getElementById("gui-scale-select");
const keyboardSection = document.getElementById("keyboard-section");
const langToggleBtn = document.getElementById("lang-toggle");

const playBtn = document.getElementById("play-btn");
const stopBtn = document.getElementById("stop-btn");
const loopBtn = document.getElementById("loop-btn");
const clearLoopBtn = document.getElementById("clear-loop-btn");
const exportBtn = document.getElementById("export-btn");

const volumeSlider = document.getElementById("volume-slider");
const volDownBtn = document.getElementById("vol-down-btn");
const volUpBtn = document.getElementById("vol-up-btn");
const volumeValue = document.getElementById("volume-value");

const speedSlider = document.getElementById("speed-slider");
const speedValue = document.getElementById("speed-value");
const preservePitchCb = document.getElementById("preserve-pitch");

const EQ_FREQS = [80, 250, 1000, 3500, 10000];
const eqInputs = [0, 1, 2, 3, 4].map((i) => document.getElementById(`eq-b${i}`));
const eqVals = [0, 1, 2, 3, 4].map((i) => document.getElementById(`eq-b${i}-val`));
const eqResetBtn = document.getElementById("eq-reset-btn");
const karaokeToggle = document.getElementById("karaoke-toggle");

const timeDisplay = document.getElementById("time-display");
const waveCanvas = document.getElementById("waveform");
const waveCtx = waveCanvas.getContext("2d");
const waveScroll = document.getElementById("wave-scroll");
const zoomInBtn = document.getElementById("zoom-in-btn");
const zoomOutBtn = document.getElementById("zoom-out-btn");
const zoomResetBtn = document.getElementById("zoom-reset-btn");
const zoomValue = document.getElementById("zoom-value");
const specCanvas = document.getElementById("spectrum-canvas");
const specCtx = specCanvas.getContext("2d");
const pianoEl = document.getElementById("piano");

// Stav přehrávání a audio grafu
let audioCtx = null;
let sourceNode = null;
let eqFilters = [];
let vocalCutFilter = null;
let normalGain = null;
let karaokeGain = null;
let masterGain = null;
let analyser = null;

let decodedAudioBuffer = null;
let rawSamples = null;
let loopEnabled = false;
let loopStart = null;
let loopEnd = null;
let fileLoaded = false;
let currentFileMeta = null;
let currentFileKey = null;
let pendingProjectState = null;

// Zoom vlny
let waveZoom = 1;
let viewStartRatio = 0;

// Stav tažení na vlně: "none" | "new" | "start" | "end"
let dragMode = "none";
let dragStartX = 0;
const HANDLE_PX = 12;

// Načtení uloženého nastavení
const savedShowKb = localStorage.getItem("noteslice_show_keyboard");
const showKeyboardInitial = savedShowKb === null ? true : savedShowKb === "true";
showKeyboardCb.checked = showKeyboardInitial;
keyboardSection.classList.toggle("hidden", !showKeyboardInitial);

const savedTheme = localStorage.getItem("noteslice_theme") || "dark";
themeSelect.value = savedTheme;
document.body.classList.toggle("light-theme", savedTheme === "light");

const savedScale = localStorage.getItem("noteslice_gui_scale") || "1";
guiScaleSelect.value = savedScale;
document.body.style.zoom = savedScale;

settingsBtn.addEventListener("click", () => settingsPanel.classList.toggle("hidden"));
closeSettingsBtn.addEventListener("click", () => settingsPanel.classList.add("hidden"));

showKeyboardCb.addEventListener("change", () => {
  const show = showKeyboardCb.checked;
  keyboardSection.classList.toggle("hidden", !show);
  localStorage.setItem("noteslice_show_keyboard", String(show));
});

themeSelect.addEventListener("change", () => {
  const theme = themeSelect.value;
  document.body.classList.toggle("light-theme", theme === "light");
  localStorage.setItem("noteslice_theme", theme);
  drawWaveform();
});

guiScaleSelect.addEventListener("change", () => {
  const scale = guiScaleSelect.value;
  document.body.style.zoom = scale;
  localStorage.setItem("noteslice_gui_scale", scale);
});

function showStatus(text) {
  statusBanner.textContent = text;
  statusBanner.classList.remove("hidden");
  clearTimeout(showStatus._t);
  showStatus._t = setTimeout(() => statusBanner.classList.add("hidden"), 7000);
}

// Klaviatura C3 – C5
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const pianoKeys = [];

function buildPiano() {
  pianoEl.innerHTML = "";
  pianoKeys.length = 0;
  const startMidi = 48;
  const endMidi = 72;
  let whiteIndex = 0;
  const totalWhites = 15;

  for (let midi = startMidi; midi <= endMidi; midi++) {
    const name = NOTE_NAMES[midi % 12];
    const isBlack = name.includes("#");
    const octave = Math.floor(midi / 12) - 1;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);

    const key = document.createElement("div");
    if (isBlack) {
      key.className = "key-black";
      key.style.left = `calc(${(whiteIndex / totalWhites) * 100}% - 1.05%)`;
    } else {
      key.className = "key-white";
      if (name === "C") key.textContent = `C${octave}`;
      whiteIndex++;
    }
    pianoEl.appendChild(key);
    pianoKeys.push({ midi, freq, el: key });
  }
}

function applyLanguage() {
  const dict = i18n[currentLang];
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  langToggleBtn.textContent = dict.switchLangBtn;
  playBtn.textContent = media.paused ? dict.play : dict.pause;
  loopBtn.textContent = loopEnabled ? dict.loopOn : dict.loopOff;
  toggleVideoBtn.textContent = videoPanel.classList.contains("hidden")
    ? dict.showVideo
    : dict.hideVideo;
  if (fileLoaded && currentFileMeta?.name) {
    fileNameEl.textContent = currentFileMeta.name;
  } else {
    fileNameEl.textContent = dict.noFile;
  }
}

langToggleBtn.addEventListener("click", () => {
  currentLang = currentLang === "cs" ? "en" : "cs";
  localStorage.setItem("noteslice_lang", currentLang);
  applyLanguage();
});

function setupAudioGraph() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  sourceNode = audioCtx.createMediaElementSource(media);

  eqFilters = EQ_FREQS.map((freq, i) => {
    const f = audioCtx.createBiquadFilter();
    if (i === 0) f.type = "lowshelf";
    else if (i === EQ_FREQS.length - 1) f.type = "highshelf";
    else {
      f.type = "peaking";
      f.Q.value = 1.2;
    }
    f.frequency.value = freq;
    f.gain.value = Number(eqInputs[i].value);
    return f;
  });

  vocalCutFilter = audioCtx.createBiquadFilter();
  vocalCutFilter.type = "peaking";
  vocalCutFilter.frequency.value = 1600;
  vocalCutFilter.Q.value = 0.8;
  vocalCutFilter.gain.value = 0;

  normalGain = audioCtx.createGain();
  normalGain.gain.value = 1;

  const splitter = audioCtx.createChannelSplitter(2);
  const invertR = audioCtx.createGain();
  invertR.gain.value = -1;
  const sideSum = audioCtx.createGain();
  sideSum.gain.value = 1;
  const merger = audioCtx.createChannelMerger(2);

  karaokeGain = audioCtx.createGain();
  karaokeGain.gain.value = 0;

  masterGain = audioCtx.createGain();
  masterGain.gain.value = Number(volumeSlider.value) / 100;

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 4096;
  analyser.smoothingTimeConstant = 0.7;

  let prev = sourceNode;
  for (const f of eqFilters) {
    prev.connect(f);
    prev = f;
  }
  const eqOut = prev;

  eqOut.connect(normalGain);
  normalGain.connect(masterGain);

  eqOut.connect(splitter);
  splitter.connect(sideSum, 0);
  splitter.connect(invertR, 1);
  invertR.connect(sideSum);
  sideSum.connect(vocalCutFilter);
  vocalCutFilter.connect(merger, 0, 0);
  vocalCutFilter.connect(merger, 0, 1);
  merger.connect(karaokeGain);
  karaokeGain.connect(masterGain);

  masterGain.connect(analyser);
  analyser.connect(audioCtx.destination);
}

function setVolume(val) {
  const pct = Number(val);
  volumeSlider.value = pct;
  volumeValue.textContent = `${pct} %`; // <- tady dej svůj přesný název proměnné z úvodu souboru
  if (!masterGain) return;

  // 0–100 % lineárně; nad 100 % prudší boost (na 200 % = 3.5x, tedy ~+11 dB)
  const gain = pct <= 100
    ? pct / 100
    : 1 + ((pct - 100) / 100) * 2.5;

  masterGain.gain.value = gain;
  media.volume = 1;
}

volumeSlider.addEventListener("input", () => setVolume(volumeSlider.value));
volDownBtn.addEventListener("click", () => setVolume(Number(volumeSlider.value) - 5));
volUpBtn.addEventListener("click", () => setVolume(Number(volumeSlider.value) + 5));

function updateEQ() {
  eqInputs.forEach((input, i) => {
    const v = Number(input.value);
    eqVals[i].textContent = `${v > 0 ? "+" : ""}${v} dB`;
    if (eqFilters[i]) eqFilters[i].gain.value = v;
  });
}

function updateKaraoke() {
  if (!normalGain) return;
  const active = karaokeToggle.checked;
  normalGain.gain.value = active ? 0 : 1;
  karaokeGain.gain.value = active ? 1 : 0;
  vocalCutFilter.gain.value = active ? -8 : 0;
}

eqInputs.forEach((input) => input.addEventListener("input", updateEQ));

document.querySelectorAll(".eq-step").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const next = Math.min(15, Math.max(-15, Number(input.value) + Number(btn.dataset.step)));
    input.value = next;
    updateEQ();
  });
});

karaokeToggle.addEventListener("change", updateKaraoke);

eqResetBtn.addEventListener("click", () => {
  eqInputs.forEach((input) => (input.value = 0));
  karaokeToggle.checked = false;
  updateEQ();
  updateKaraoke();
});

let buildCurrentState = function () {
  return {
    app: "NoteSlice",
    version: 1,
    fileName: currentFileMeta?.name || "",
    fileSize: currentFileMeta?.size || 0,
    time: media.currentTime || 0,
    volume: Number(volumeSlider.value),
    speed: Number(speedSlider.value),
    preservePitch: preservePitchCb.checked,
    loopEnabled,
    loopStart,
    loopEnd,
    eqBands: eqInputs.map((input) => Number(input.value)),
    karaoke: karaokeToggle.checked,
    videoVisible: !videoPanel.classList.contains("hidden"),
    savedAt: new Date().toISOString(),
  };
};

function applyState(state) {
  setSpeed(state.speed ?? 100);
  setVolume(state.volume ?? 100);
  preservePitchCb.checked = state.preservePitch ?? true;
  media.preservesPitch = preservePitchCb.checked;

  if (Array.isArray(state.eqBands) && state.eqBands.length === 5) {
    state.eqBands.forEach((val, i) => (eqInputs[i].value = val ?? 0));
  } else {
    // Zpětná kompatibilita se staršími .nslice soubory
    eqInputs[0].value = state.eqLow ?? 0;
    eqInputs[1].value = state.eqLow ?? 0;
    eqInputs[2].value = state.eqMid ?? 0;
    eqInputs[3].value = state.eqHigh ?? 0;
    eqInputs[4].value = state.eqHigh ?? 0;
  }

  karaokeToggle.checked = Boolean(state.karaoke);
  updateEQ();
  updateKaraoke();

  loopStart = typeof state.loopStart === "number" ? state.loopStart : null;
  loopEnd = typeof state.loopEnd === "number" ? state.loopEnd : null;
  loopEnabled = Boolean(state.loopEnabled && loopStart !== null && loopEnd !== null && loopEnd > loopStart);
  loopBtn.classList.toggle("btn-active", loopEnabled);
  exportBtn.disabled = !(loopStart !== null && loopEnd !== null && loopEnd > loopStart);

  if (currentFileMeta?.type?.startsWith("video/")) {
    videoPanel.classList.toggle("hidden", !state.videoVisible);
  }

  const applyTime = () => {
    if (Number.isFinite(state.time) && state.time < (media.duration || Infinity)) {
      media.currentTime = state.time;
    } else if (loopStart !== null) {
      media.currentTime = loopStart;
    }
    drawWaveform();
  };
  if (media.readyState >= 1) applyTime();
  else media.addEventListener("loadedmetadata", applyTime, { once: true });

  applyLanguage();
}

// Uložení projektu (web fallback)
saveProjectBtn.addEventListener("click", async () => {
  if (!fileLoaded || !currentFileMeta) return;
  const state = buildCurrentState();
  const baseName = currentFileMeta.name.replace(/\.[^.]+$/, "");
  const jsonText = JSON.stringify(state, null, 2);

  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: `${baseName}.nslice`,
        types: [
          {
            description: "NoteSlice projekt (*.nslice)",
            accept: { "application/json": [".nslice"] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      showStatus(i18n[currentLang].projectSaved);
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
      console.warn("showSaveFilePicker fallback:", err);
    }
  }

  const blob = new Blob([jsonText], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${baseName}.nslice`;
  a.click();
  URL.revokeObjectURL(url);
  showStatus(i18n[currentLang].projectSaved);
});

// Načtení projektu (web fallback)
loadProjectInput.addEventListener("change", async (e) => {
  const projFile = e.target.files?.[0];
  e.target.value = "";
  if (!projFile) return;

  try {
    const text = await projFile.text();
    const state = JSON.parse(text);
    const sameFile =
      fileLoaded &&
      currentFileMeta &&
      currentFileMeta.name === state.fileName &&
      (!state.fileSize || currentFileMeta.size === state.fileSize);

    if (sameFile) {
      applyState(state);
      showStatus(`${i18n[currentLang].projectLoaded} ${state.fileName}`);
    } else {
      pendingProjectState = state;
      showStatus(`${i18n[currentLang].projectWaitingFile} ${state.fileName || "?"}`);
    }
  } catch (err) {
    showStatus("Chyba při čtení souboru projektu.");
  }
});

function getStateKey(file) {
  return `noteslice_state_${file.name}_${file.size}`;
}

function saveSessionState() {
  if (!currentFileKey || !fileLoaded) return;
  localStorage.setItem(currentFileKey, JSON.stringify(buildCurrentState()));
}

function restoreSessionState(file) {
  currentFileKey = getStateKey(file);
  if (pendingProjectState) {
    applyState(pendingProjectState);
    pendingProjectState = null;
    return;
  }
  const raw = localStorage.getItem(currentFileKey);
  if (!raw) return;
  try {
    applyState(JSON.parse(raw));
  } catch (e) {
    console.warn("Nepodařilo se obnovit stav:", e);
  }
}

setInterval(saveSessionState, 2000);
window.addEventListener("beforeunload", saveSessionState);

// Zoom zvukové vlny
function getVisibleWindow() {
  const visibleSpan = 1 / waveZoom;
  const maxStart = Math.max(0, 1 - visibleSpan);
  viewStartRatio = Math.min(maxStart, Math.max(0, viewStartRatio));
  return { startRatio: viewStartRatio, endRatio: viewStartRatio + visibleSpan, span: visibleSpan };
}

function setWaveZoom(nextZoom, anchorRatio = null) {
  const oldSpan = 1 / waveZoom;
  const clamped = Math.min(16, Math.max(1, Number(nextZoom.toFixed(2))));
  const newSpan = 1 / clamped;

  if (anchorRatio !== null && clamped !== waveZoom) {
    const posInView = (anchorRatio - viewStartRatio) / oldSpan;
    viewStartRatio = anchorRatio - posInView * newSpan;
  }
  waveZoom = clamped;
  zoomValue.textContent = `${waveZoom}×`;

  const { startRatio } = getVisibleWindow();
  const maxStart = Math.max(0, 1 - newSpan);
  waveScroll.classList.toggle("hidden", waveZoom <= 1);
  waveScroll.value = maxStart > 0 ? Math.round((startRatio / maxStart) * 1000) : 0;
  drawWaveform();
}

zoomInBtn.addEventListener("click", () => setWaveZoom(waveZoom * 1.5, viewStartRatio + 0.5 / waveZoom));
zoomOutBtn.addEventListener("click", () => setWaveZoom(waveZoom / 1.5, viewStartRatio + 0.5 / waveZoom));
zoomResetBtn.addEventListener("click", () => {
  viewStartRatio = 0;
  setWaveZoom(1);
});

waveScroll.addEventListener("input", () => {
  const maxStart = Math.max(0, 1 - 1 / waveZoom);
  viewStartRatio = (Number(waveScroll.value) / 1000) * maxStart;
  drawWaveform();
});

waveCanvas.addEventListener(
  "wheel",
  (e) => {
    if (!fileLoaded || !media.duration) return;
    e.preventDefault();
    const rect = waveCanvas.getBoundingClientRect();
    const mouseRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const { startRatio, span } = getVisibleWindow();
    const anchor = startRatio + mouseRatio * span;
    const factor = e.deltaY < 0 ? 1.25 : 0.8;
    setWaveZoom(waveZoom * factor, anchor);
  },
  { passive: false }
);

async function decodeWaveform(file) {
  const arrBuf = await file.arrayBuffer();
  const tempCtx = new (window.AudioContext || window.webkitAudioContext)();
  const audioBuffer = await tempCtx.decodeAudioData(arrBuf);
  decodedAudioBuffer = audioBuffer;
  rawSamples = audioBuffer.getChannelData(0);
  tempCtx.close();
  drawWaveform();
}

function drawWaveform() {
  const w = waveCanvas.width;
  const h = waveCanvas.height;
  waveCtx.clearRect(0, 0, w, h);

  const duration = media.duration || 0;
  const { startRatio, endRatio, span } = getVisibleWindow();
  const startTime = startRatio * duration;
  const endTime = endRatio * duration;
  const viewDuration = endTime - startTime;

  const isLight = document.body.classList.contains("light-theme");

  if (loopStart !== null && loopEnd !== null && viewDuration > 0) {
    const x1 = ((loopStart - startTime) / viewDuration) * w;
    const x2 = ((loopEnd - startTime) / viewDuration) * w;
    waveCtx.fillStyle = "rgba(59, 130, 246, 0.25)";
    waveCtx.fillRect(x1, 0, x2 - x1, h);

    waveCtx.strokeStyle = "#3b82f6";
    waveCtx.lineWidth = 3;
    waveCtx.beginPath();
    waveCtx.moveTo(x1, 0);
    waveCtx.lineTo(x1, h);
    waveCtx.moveTo(x2, 0);
    waveCtx.lineTo(x2, h);
    waveCtx.stroke();

    waveCtx.fillStyle = "#60a5fa";
    waveCtx.fillRect(x1 - 5, 0, 10, 14);
    waveCtx.fillRect(x2 - 5, 0, 10, 14);
  }

  if (rawSamples && rawSamples.length > 0) {
    const total = rawSamples.length;
    const firstSample = Math.floor(startRatio * total);
    const visibleSamples = Math.max(1, Math.floor(span * total));
    const step = visibleSamples / w;
    const stride = Math.max(1, Math.floor(step / 12));
    const mid = h / 2;

    waveCtx.strokeStyle = isLight ? "#2563eb" : "#60a5fa";
    waveCtx.lineWidth = 1;
    waveCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const sStart = firstSample + Math.floor(x * step);
      const sEnd = Math.min(total, sStart + Math.max(1, Math.floor(step)));
      let min = 1;
      let max = -1;
      for (let j = sStart; j < sEnd; j += stride) {
        const val = rawSamples[j];
        if (val < min) min = val;
        if (val > max) max = val;
      }
      if (min > max) {
        min = 0;
        max = 0;
      }
      waveCtx.moveTo(x, mid + min * mid * 0.9);
      waveCtx.lineTo(x, mid + max * mid * 0.9);
    }
    waveCtx.stroke();
  }

  if (duration && viewDuration > 0) {
    const px = ((media.currentTime - startTime) / viewDuration) * w;
    if (px >= -2 && px <= w + 2) {
      waveCtx.strokeStyle = "#f97316";
      waveCtx.lineWidth = 2;
      waveCtx.beginPath();
      waveCtx.moveTo(px, 0);
      waveCtx.lineTo(px, h);
      waveCtx.stroke();
    }
  }
}

function formatTime(sec) {
  if (!Number.isFinite(sec)) return "0:00.00";
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2).padStart(5, "0");
  return `${m}:${s}`;
}

fileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setupAudioGraph();
  if (audioCtx.state === "suspended") await audioCtx.resume();

  const url = URL.createObjectURL(file);
  media.src = url;
  media.preservesPitch = preservePitchCb.checked;
  media.playbackRate = Number(speedSlider.value) / 100;

  decodedAudioBuffer = null;
  rawSamples = null;
  fileLoaded = true;
  currentFileMeta = { name: file.name, size: file.size, type: file.type };
  fileNameEl.textContent = file.name;
  loopStart = null;
  loopEnd = null;
  loopEnabled = false;
  loopBtn.classList.remove("btn-active");
  exportBtn.disabled = true;
  viewStartRatio = 0;
  setWaveZoom(1);

  const isVideo = file.type.startsWith("video/");
  toggleVideoBtn.disabled = !isVideo;
  if (!isVideo) videoPanel.classList.add("hidden");

  playBtn.disabled = false;
  stopBtn.disabled = false;
  loopBtn.disabled = false;
  clearLoopBtn.disabled = false;
  saveProjectBtn.disabled = false;

  restoreSessionState(file);
  setVolume(volumeSlider.value);
  applyLanguage();

  try {
    await decodeWaveform(file);
  } catch (err) {
    console.warn("Waveform decode error:", err);
  }
});

toggleVideoBtn.addEventListener("click", () => {
  videoPanel.classList.toggle("hidden");
  applyLanguage();
});

playBtn.addEventListener("click", async () => {
  if (!fileLoaded) return;
  if (audioCtx && audioCtx.state === "suspended") await audioCtx.resume();
  if (media.paused) {
    media.play();
  } else {
    media.pause();
  }
  applyLanguage();
});

stopBtn.addEventListener("click", () => {
  media.pause();
  media.currentTime = loopEnabled && loopStart !== null ? loopStart : 0;
  applyLanguage();
  drawWaveform();
});

loopBtn.addEventListener("click", () => {
  loopEnabled = !loopEnabled;
  loopBtn.classList.toggle("btn-active", loopEnabled);
  applyLanguage();
});

clearLoopBtn.addEventListener("click", () => {
  loopStart = null;
  loopEnd = null;
  loopEnabled = false;
  loopBtn.classList.remove("btn-active");
  exportBtn.disabled = true;
  applyLanguage();
  drawWaveform();
});

function setSpeed(val) {
  const clamped = Math.min(200, Math.max(25, Number(val)));
  speedSlider.value = clamped;
  speedValue.textContent = `${clamped} %`;
  media.playbackRate = clamped / 100;
  media.preservesPitch = preservePitchCb.checked;
}

speedSlider.addEventListener("input", () => setSpeed(speedSlider.value));
preservePitchCb.addEventListener("change", () => {
  media.preservesPitch = preservePitchCb.checked;
});
document.querySelectorAll(".speed-preset").forEach((btn) => {
  btn.addEventListener("click", () => setSpeed(btn.dataset.speed));
});
document.querySelectorAll(".speed-step").forEach((btn) => {
  btn.addEventListener("click", () => {
    setSpeed(Number(speedSlider.value) + Number(btn.dataset.step));
  });
});

// Export vyříznutého úseku do WAV
function audioBufferToWav(buffer, startSec, endSec) {
  const sampleRate = buffer.sampleRate;
  const startSample = Math.max(0, Math.floor(startSec * sampleRate));
  const endSample = Math.min(buffer.length, Math.floor(endSec * sampleRate));
  const length = endSample - startSample;
  const numChannels = buffer.numberOfChannels;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;

  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[startSample + i] || 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: "audio/wav" });
}

exportBtn.addEventListener("click", () => {
  if (!decodedAudioBuffer || loopStart === null || loopEnd === null || loopEnd <= loopStart) return;
  const blob = audioBufferToWav(decodedAudioBuffer, loopStart, loopEnd);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `vysek_${Math.round(loopStart)}s-${Math.round(loopEnd)}s.wav`;
  a.click();
  URL.revokeObjectURL(url);
});

// Interakce s vlnou s podporou zoomu
function canvasXToTime(clientX) {
  const rect = waveCanvas.getBoundingClientRect();
  const ratioInView = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  const { startRatio, span } = getVisibleWindow();
  return (startRatio + ratioInView * span) * (media.duration || 0);
}

function hitTestLoopHandle(clientX) {
  if (!media.duration || loopStart === null || loopEnd === null) return null;
  const rect = waveCanvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const { startRatio, span } = getVisibleWindow();
  const startTime = startRatio * media.duration;
  const viewDuration = span * media.duration;

  const xStart = ((loopStart - startTime) / viewDuration) * rect.width;
  const xEnd = ((loopEnd - startTime) / viewDuration) * rect.width;
  if (Math.abs(x - xStart) <= HANDLE_PX) return "start";
  if (Math.abs(x - xEnd) <= HANDLE_PX) return "end";
  return null;
}

waveCanvas.addEventListener("mousedown", (e) => {
  if (!fileLoaded || !media.duration) return;
  const handle = hitTestLoopHandle(e.clientX);
  dragStartX = e.clientX;
  if (handle === "start") dragMode = "start";
  else if (handle === "end") dragMode = "end";
  else dragMode = "new";
});

waveCanvas.addEventListener("mousemove", (e) => {
  if (!fileLoaded || !media.duration) return;

  if (dragMode === "none") {
    const handle = hitTestLoopHandle(e.clientX);
    waveCanvas.style.cursor = handle ? "ew-resize" : "crosshair";
    return;
  }

  const t = canvasXToTime(e.clientX);
  if (dragMode === "start") {
    loopStart = Math.min(t, loopEnd - 0.1);
    drawWaveform();
  } else if (dragMode === "end") {
    loopEnd = Math.max(t, loopStart + 0.1);
    drawWaveform();
  } else if (dragMode === "new" && Math.abs(e.clientX - dragStartX) > 6) {
    const t1 = canvasXToTime(dragStartX);
    loopStart = Math.min(t1, t);
    loopEnd = Math.max(t1, t);
    drawWaveform();
  }
});

window.addEventListener("mouseup", (e) => {
  if (dragMode === "none") return;

  if (dragMode === "new" && Math.abs(e.clientX - dragStartX) <= 6 && media.duration) {
    media.currentTime = canvasXToTime(e.clientX);
    drawWaveform();
  } else if (loopStart !== null && loopEnd !== null && loopEnd > loopStart) {
    loopEnabled = true;
    loopBtn.classList.add("btn-active");
    exportBtn.disabled = false;
    applyLanguage();
  }

  dragMode = "none";
});

// Klávesové zkratky
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  if (e.code === "Space" && fileLoaded) {
    e.preventDefault();
    playBtn.click();
  } else if (e.key.toLowerCase() === "l" && fileLoaded) {
    loopBtn.click();
  }
});

// Hlavní vykreslovací smyčka
const freqData = new Uint8Array(2048);

function renderLoop() {
  if (fileLoaded && media.duration) {
    if (loopEnabled && loopStart !== null && loopEnd !== null) {
      if (media.currentTime >= loopEnd) {
        media.currentTime = loopStart;
      }
    }
    timeDisplay.textContent = `${formatTime(media.currentTime)} / ${formatTime(media.duration)}`;
    drawWaveform();
  }

  if (!keyboardSection.classList.contains("hidden") && analyser && !media.paused) {
    analyser.getByteFrequencyData(freqData);
    const w = specCanvas.width;
    const h = specCanvas.height;
    specCtx.clearRect(0, 0, w, h);

    const nyquist = audioCtx.sampleRate / 2;
    const barCount = 120;
    const maxFreq = 1200;
    for (let i = 0; i < barCount; i++) {
      const f = (i / barCount) * maxFreq;
      const bin = Math.round((f / nyquist) * freqData.length);
      const val = freqData[bin] || 0;
      const barH = (val / 255) * h;
      specCtx.fillStyle = val > 140 ? "#3b82f6" : "#1e3a8a";
      specCtx.fillRect((i / barCount) * w, h - barH, w / barCount - 1, barH);
    }

    for (const k of pianoKeys) {
      const bin = Math.round((k.freq / nyquist) * freqData.length);
      const energy = Math.max(
        freqData[bin] || 0,
        freqData[bin - 1] || 0,
        freqData[bin + 1] || 0
      );
      k.el.classList.toggle("active", energy > 155);
    }
  } else {
    for (const k of pianoKeys) k.el.classList.remove("active");
  }

  requestAnimationFrame(renderLoop);
}

buildPiano();
updateEQ();
applyLanguage();
requestAnimationFrame(renderLoop);

// --- Nativní Tauri integrace (celé cesty k souborům + dvojklik na .nslice) ---
const tauriInvoke = window.__TAURI__?.core?.invoke;

function guessMimeType(filePath) {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".ogg")) return "audio/ogg";
  if (lower.endsWith(".flac")) return "audio/flac";
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".mp4")) return "video/mp4";
  return "audio/mpeg";
}

function getBaseName(filePath) {
  return filePath.split(/[/\\]/).pop() || filePath;
}

async function loadAudioFromPath(filePath, stateToApply = null) {
  if (!tauriInvoke) return;
  try {
    const bytes = await tauriInvoke("read_file_bytes", { path: filePath });
    const mime = guessMimeType(filePath);
    const name = getBaseName(filePath);
    const blob = new Blob([new Uint8Array(bytes)], { type: mime });
    const file = new File([blob], name, { type: mime });

    setupAudioGraph();
    if (audioCtx.state === "suspended") await audioCtx.resume();

    media.src = URL.createObjectURL(blob);
    media.preservesPitch = preservePitchCb.checked;
    media.playbackRate = Number(speedSlider.value) / 100;

    decodedAudioBuffer = null;
    rawSamples = null;
    fileLoaded = true;
    currentFileMeta = { name, size: blob.size, type: mime, path: filePath };
    fileNameEl.textContent = name;
    loopStart = null;
    loopEnd = null;
    loopEnabled = false;
    loopBtn.classList.remove("btn-active");
    exportBtn.disabled = true;
    viewStartRatio = 0;
    setWaveZoom(1);

    const isVideo = mime.startsWith("video/");
    toggleVideoBtn.disabled = !isVideo;
    if (!isVideo) videoPanel.classList.add("hidden");

    playBtn.disabled = false;
    stopBtn.disabled = false;
    loopBtn.disabled = false;
    clearLoopBtn.disabled = false;
    saveProjectBtn.disabled = false;

    currentFileKey = getStateKey(file);
    if (stateToApply) {
      applyState(stateToApply);
    } else {
      restoreSessionState(file);
    }

    setVolume(volumeSlider.value);
    applyLanguage();
    await decodeWaveform(file);
  } catch (err) {
    showStatus(`Nepodařilo se načíst soubor: ${filePath}`);
  }
}

async function loadProjectFromPath(projectPath) {
  if (!tauriInvoke) return;
  try {
    const text = await tauriInvoke("read_text_file", { path: projectPath });
    const state = JSON.parse(text);

    if (state.filePath) {
      await loadAudioFromPath(state.filePath, state);
      showStatus(`${i18n[currentLang].projectLoaded} ${state.fileName || getBaseName(state.filePath)}`);
    } else {
      pendingProjectState = state;
      showStatus(`${i18n[currentLang].projectWaitingFile} ${state.fileName || "?"}`);
    }
  } catch (err) {
    showStatus("Chyba při otevírání souboru projektu.");
  }
}

if (tauriInvoke) {
  const _origBuildState = buildCurrentState;
  buildCurrentState = function () {
    const s = _origBuildState();
    if (currentFileMeta?.path) s.filePath = currentFileMeta.path;
    return s;
  };

  document.querySelector('label[for="file-input"]')?.addEventListener("click", async (e) => {
    e.preventDefault();
    const path = await tauriInvoke("pick_audio_file");
    if (path) await loadAudioFromPath(path);
  });

  document.querySelector('label[for="load-project-input"]')?.addEventListener("click", async (e) => {
    e.preventDefault();
    const path = await tauriInvoke("pick_project_file");
    if (path) await loadProjectFromPath(path);
  });

  saveProjectBtn.addEventListener(
    "click",
    async (e) => {
      if (!fileLoaded || !currentFileMeta) return;
      e.stopImmediatePropagation();
      const baseName = currentFileMeta.name.replace(/\.[^.]+$/, "");
      const jsonText = JSON.stringify(buildCurrentState(), null, 2);
      try {
        const savedPath = await tauriInvoke("save_project_dialog", {
          suggestedName: `${baseName}.nslice`,
          content: jsonText,
        });
        if (savedPath) showStatus(i18n[currentLang].projectSaved);
      } catch (err) {
        showStatus("Nepodařilo se uložit projekt.");
      }
    },
    true
  );

  (async () => {
    const startupProject = await tauriInvoke("get_startup_project");
    if (startupProject) {
      await loadProjectFromPath(startupProject);
    }
  })();
}