const STORAGE_KEY = "calc_custom_settings_v1";

const PRESETS = {
  classic: {
    numBg: "#2c2f36",
    opBg: "#e97e1a",
    actionBg: "#404e3b",
    keyFg: "#ffffff"
  },
  ocean: {
    numBg: "#1b365d",
    opBg: "#008080",
    actionBg: "#2b547e",
    keyFg: "#f2f9ff"
  },
  neon: {
    numBg: "#2a1b3d",
    opBg: "#ff2a85",
    actionBg: "#44318d",
    keyFg: "#ffffff"
  },
  pastel: {
    numBg: "#6b705c",
    opBg: "#cb997e",
    actionBg: "#a5a58d",
    keyFg: "#1b261d"
  }
};

const DEFAULT_SETTINGS = {
  shape: "rounded",
  numBg: PRESETS.classic.numBg,
  opBg: PRESETS.classic.opBg,
  actionBg: PRESETS.classic.actionBg,
  keyFg: PRESETS.classic.keyFg,
  paintedKeys: {}
};

let settings = loadSettings();
let paintMode = false;

// Calculator state
let currentInput = "0";
let previousValue = null;
let operator = null;
let resetNextInput = false;

// DOM references
const settingsToggleBtn = document.getElementById("settingsToggleBtn");
const settingsDrawer = document.getElementById("settingsDrawer");
const shapeButtons = document.querySelectorAll(".shape-btn");
const presetButtons = document.querySelectorAll(".preset-btn");
const numColorPicker = document.getElementById("numColorPicker");
const opColorPicker = document.getElementById("opColorPicker");
const actionColorPicker = document.getElementById("actionColorPicker");
const textColorPicker = document.getElementById("textColorPicker");
const paintModeBtn = document.getElementById("paintModeBtn");
const resetSettingsBtn = document.getElementById("resetSettingsBtn");
const keypad = document.getElementById("keypad");
const keys = document.querySelectorAll(".key");
const displayText = document.getElementById("displayText");
const expressionText = document.getElementById("expressionText");

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, paintedKeys: {} };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      paintedKeys: parsed.paintedKeys && typeof parsed.paintedKeys === "object"
        ? parsed.paintedKeys
        : {}
    };
  } catch {
    return { ...DEFAULT_SETTINGS, paintedKeys: {} };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

function applySettings() {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--num-bg", settings.numBg);
  rootStyle.setProperty("--op-bg", settings.opBg);
  rootStyle.setProperty("--action-bg", settings.actionBg);
  rootStyle.setProperty("--key-fg", settings.keyFg);

  if (numColorPicker) numColorPicker.value = settings.numBg;
  if (opColorPicker) opColorPicker.value = settings.opBg;
  if (actionColorPicker) actionColorPicker.value = settings.actionBg;
  if (textColorPicker) textColorPicker.value = settings.keyFg;

  if (keypad) {
    keypad.classList.remove("shape-rounded", "shape-circle", "shape-square");
    keypad.classList.add(`shape-${settings.shape}`);
  }

  shapeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.shape === settings.shape);
  });

  keys.forEach((key, index) => {
    const keyId = key.dataset.value || key.dataset.action || `key-${index}`;
    const paintedColor = settings.paintedKeys[keyId];
    if (paintedColor) {
      key.classList.add("custom-painted");
      key.style.setProperty("--single-key-bg", paintedColor);
    } else {
      key.classList.remove("custom-painted");
      key.style.removeProperty("--single-key-bg");
    }
  });

  saveSettings();
}

// Toggle Settings panel
if (settingsToggleBtn && settingsDrawer) {
  settingsToggleBtn.addEventListener("click", () => {
    const isOpen = !settingsDrawer.hidden;
    settingsDrawer.hidden = isOpen;
    settingsToggleBtn.setAttribute("aria-expanded", String(!isOpen));
  });
}

// Shape selector
shapeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.shape = btn.dataset.shape;
    applySettings();
  });
});

// Colour presets
presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;
    settings.numBg = preset.numBg;
    settings.opBg = preset.opBg;
    settings.actionBg = preset.actionBg;
    settings.keyFg = preset.keyFg;
    settings.paintedKeys = {};
    applySettings();
  });
});

// Group color pickers
if (numColorPicker) {
  numColorPicker.addEventListener("input", (e) => {
    settings.numBg = e.target.value;
    applySettings();
  });
}

if (opColorPicker) {
  opColorPicker.addEventListener("input", (e) => {
    settings.opBg = e.target.value;
    applySettings();
  });
}

if (actionColorPicker) {
  actionColorPicker.addEventListener("input", (e) => {
    settings.actionBg = e.target.value;
    applySettings();
  });
}

if (textColorPicker) {
  textColorPicker.addEventListener("input", (e) => {
    settings.keyFg = e.target.value;
    applySettings();
  });
}

// Single-key paint toggle
if (paintModeBtn) {
  paintModeBtn.addEventListener("click", () => {
    paintMode = !paintMode;
    paintModeBtn.classList.toggle("is-active", paintMode);
    paintModeBtn.setAttribute("aria-pressed", String(paintMode));
    paintModeBtn.textContent = paintMode
      ? "Single-Key Paint: On (Tap a key)"
      : "Single-Key Paint: Off";
  });
}

// Reset all customization
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener("click", () => {
    settings = { ...DEFAULT_SETTINGS, paintedKeys: {} };
    paintMode = false;
    if (paintModeBtn) {
      paintModeBtn.classList.remove("is-active");
      paintModeBtn.setAttribute("aria-pressed", "false");
      paintModeBtn.textContent = "Single-Key Paint: Off";
    }
    applySettings();
  });
}

// Calculator + Paint behavior
function updateDisplay() {
  if (displayText) displayText.textContent = currentInput;
  if (expressionText) {
    expressionText.textContent =
      previousValue !== null && operator ? `${previousValue} ${operator}` : "";
  }
}

function calculate(a, b, op) {
  const numA = parseFloat(a);
  const numB = parseFloat(b);
  if (Number.isNaN(numA) || Number.isNaN(numB)) return "0";
  switch (op) {
    case "+":
      return String(numA + numB);
    case "-":
      return String(numA - numB);
    case "*":
      return String(numA * numB);
    case "/":
      return numB === 0 ? "Error" : String(numA / numB);
    default:
      return String(numB);
  }
}

keys.forEach((key, index) => {
  key.addEventListener("click", () => {
    if (paintMode) {
      const keyId = key.dataset.value || key.dataset.action || `key-${index}`;
      const activeColor = key.classList.contains("key-op")
        ? settings.opBg
        : key.classList.contains("key-action")
        ? settings.actionBg
        : settings.numBg;
      settings.paintedKeys[keyId] = activeColor;
      applySettings();
      return;
    }

    const action = key.dataset.action;
    const value = key.dataset.value;

    if (action === "clear") {
      currentInput = "0";
      previousValue = null;
      operator = null;
      resetNextInput = false;
      updateDisplay();
      return;
    }

    if (action === "backspace") {
      if (resetNextInput || currentInput === "Error") {
        currentInput = "0";
        resetNextInput = false;
      } else {
        currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
      }
      updateDisplay();
      return;
    }

    if (action === "percent") {
      const num = parseFloat(currentInput);
      if (!Number.isNaN(num)) {
        currentInput = String(num / 100);
      }
      updateDisplay();
      return;
    }

    if (action === "equals") {
      if (previousValue !== null && operator) {
        currentInput = calculate(previousValue, currentInput, operator);
        previousValue = null;
        operator = null;
        resetNextInput = true;
        updateDisplay();
      }
      return;
    }

    if (["+", "-", "*", "/"].includes(value)) {
      if (previousValue !== null && operator && !resetNextInput) {
        currentInput = calculate(previousValue, currentInput, operator);
      }
      previousValue = currentInput;
      operator = value;
      resetNextInput = true;
      updateDisplay();
      return;
    }

    if (value !== undefined) {
      if (resetNextInput || currentInput === "Error") {
        currentInput = value === "." ? "0." : value;
        resetNextInput = false;
      } else if (value === "." && currentInput.includes(".")) {
        return;
      } else {
        currentInput = currentInput === "0" && value !== "." ? value : currentInput + value;
      }
      updateDisplay();
    }
  });
});

applySettings();
updateDisplay();