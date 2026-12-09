const SETTINGS_KEY = "calc_custom_settings_v1";
const HISTORY_KEY = "calc_history_v1";

const DEFAULT_SETTINGS = {
  shape: "rounded",
  numBg: "#2c2f36",
  opBg: "#e97e1a",
  actionBg: "#404e3b",
  keyFg: "#ffffff",
  singleKeyColor: "#2a1b3d",
  paintedKeys: {}
};

const PRESETS = {
  classic: {
    numBg: "#2c2f36",
    opBg: "#e97e1a",
    actionBg: "#404e3b",
    keyFg: "#ffffff"
  },
  ocean: {
    numBg: "#1b3644",
    opBg: "#0096c7",
    actionBg: "#264653",
    keyFg: "#ffffff"
  },
  neon: {
    numBg: "#1c192b",
    opBg: "#ff2a85",
    actionBg: "#3a1c71",
    keyFg: "#ffffff"
  },
  pastel: {
    numBg: "#3d3a4b",
    opBg: "#c97b63",
    actionBg: "#4f6d5a",
    keyFg: "#fffaf5"
  }
};

const rootEl = document.documentElement;
const keypadEl = document.getElementById("keypad");
const keys = Array.from(document.querySelectorAll(".key"));

const historyToggleBtn = document.getElementById("historyToggleBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const settingsToggleBtn = document.getElementById("settingsToggleBtn");
const settingsDrawer = document.getElementById("settingsDrawer");

const shapeButtons = Array.from(document.querySelectorAll(".shape-btn"));
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const numColorInput = document.getElementById("numColorInput");
const opColorInput = document.getElementById("opColorInput");
const actionColorInput = document.getElementById("actionColorInput");
const keyTextColorInput = document.getElementById("keyTextColorInput");
const paintModeBtn = document.getElementById("paintModeBtn");
const singleKeyColorInput = document.getElementById("singleKeyColorInput");
const resetCustomBtn = document.getElementById("resetCustomBtn");

const expressionText = document.getElementById("expressionText");
const displayText = document.getElementById("displayText");

let settings = loadSettings();
let historyItems = loadHistory();
let paintModeActive = false;

let currentInput = "0";
let previousInput = "";
let operator = null;
let justEvaluated = false;

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return {
      ...DEFAULT_SETTINGS,
      ...(saved || {}),
      paintedKeys: {
        ...DEFAULT_SETTINGS.paintedKeys,
        ...((saved && saved.paintedKeys) || {})
      }
    };
  } catch {
    return { ...DEFAULT_SETTINGS, paintedKeys: {} };
  }
}

function saveSettings() {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function getKeyId(keyEl, index) {
  return keyEl.dataset.value || keyEl.dataset.action || `key-${index}`;
}

function applySettings() {
  rootEl.style.setProperty("--num-bg", settings.numBg);
  rootEl.style.setProperty("--op-bg", settings.opBg);
  rootEl.style.setProperty("--action-bg", settings.actionBg);
  rootEl.style.setProperty("--key-fg", settings.keyFg);

  keypadEl.classList.remove("shape-rounded", "shape-square", "shape-circle");
  keypadEl.classList.add(`shape-${settings.shape}`);

  shapeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.shape === settings.shape);
  });

  if (numColorInput) numColorInput.value = settings.numBg;
  if (opColorInput) opColorInput.value = settings.opBg;
  if (actionColorInput) actionColorInput.value = settings.actionBg;
  if (keyTextColorInput) keyTextColorInput.value = settings.keyFg;
  if (singleKeyColorInput) singleKeyColorInput.value = settings.singleKeyColor;

  keys.forEach((keyEl, index) => {
    const id = getKeyId(keyEl, index);
    const customColor = settings.paintedKeys[id];
    if (customColor) {
      keyEl.classList.add("custom-painted");
      keyEl.style.setProperty("--single-key-bg", customColor);
    } else {
      keyEl.classList.remove("custom-painted");
      keyEl.style.removeProperty("--single-key-bg");
    }
  });
}

function setDrawerState(panelEl, btnEl, isOpen) {
  if (!panelEl || !btnEl) return;
  panelEl.hidden = !isOpen;
  btnEl.classList.toggle("is-active", isOpen);
  btnEl.setAttribute("aria-expanded", String(isOpen));
}

if (historyToggleBtn && historyPanel) {
  historyToggleBtn.addEventListener("click", () => {
    const opening = historyPanel.hidden;
    setDrawerState(historyPanel, historyToggleBtn, opening);
    if (opening) {
      setDrawerState(settingsDrawer, settingsToggleBtn, false);
    }
  });
}

if (settingsToggleBtn && settingsDrawer) {
  settingsToggleBtn.addEventListener("click", () => {
    const opening = settingsDrawer.hidden;
    setDrawerState(settingsDrawer, settingsToggleBtn, opening);
    if (opening) {
      setDrawerState(historyPanel, historyToggleBtn, false);
    }
  });
}

shapeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    settings.shape = btn.dataset.shape;
    saveSettings();
    applySettings();
  });
});

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;
    settings.numBg = preset.numBg;
    settings.opBg = preset.opBg;
    settings.actionBg = preset.actionBg;
    settings.keyFg = preset.keyFg;
    saveSettings();
    applySettings();
  });
});

if (numColorInput) {
  numColorInput.addEventListener("input", (e) => {
    settings.numBg = e.target.value;
    saveSettings();
    applySettings();
  });
}

if (opColorInput) {
  opColorInput.addEventListener("input", (e) => {
    settings.opBg = e.target.value;
    saveSettings();
    applySettings();
  });
}

if (actionColorInput) {
  actionColorInput.addEventListener("input", (e) => {
    settings.actionBg = e.target.value;
    saveSettings();
    applySettings();
  });
}

if (keyTextColorInput) {
  keyTextColorInput.addEventListener("input", (e) => {
    settings.keyFg = e.target.value;
    saveSettings();
    applySettings();
  });
}

if (singleKeyColorInput) {
  singleKeyColorInput.addEventListener("input", (e) => {
    settings.singleKeyColor = e.target.value;
    saveSettings();
  });
}

if (paintModeBtn) {
  paintModeBtn.addEventListener("click", () => {
    paintModeActive = !paintModeActive;
    paintModeBtn.classList.toggle("is-active", paintModeActive);
    paintModeBtn.setAttribute("aria-pressed", String(paintModeActive));
    paintModeBtn.textContent = paintModeActive ? "Paint Single Key: On" : "Paint Single Key: Off";
  });
}

if (resetCustomBtn) {
  resetCustomBtn.addEventListener("click", () => {
    paintModeActive = false;
    if (paintModeBtn) {
      paintModeBtn.classList.remove("is-active");
      paintModeBtn.setAttribute("aria-pressed", "false");
      paintModeBtn.textContent = "Paint Single Key: Off";
    }
    settings = {
      ...DEFAULT_SETTINGS,
      paintedKeys: {}
    };
    saveSettings();
    applySettings();
  });
}

/* History Logic */
function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(historyItems.slice(0, 30)));
}

function recordHistory(expr, result) {
  historyItems.unshift({ expr, result });
  historyItems = historyItems.slice(0, 30);
  saveHistory();
  renderHistory();
}

function renderHistory() {
  if (!historyList) return;
  historyList.innerHTML = "";

  if (!historyItems.length) {
    const p = document.createElement("p");
    p.className = "history-empty";
    p.textContent = "No calculations yet";
    historyList.appendChild(p);
    return;
  }

  historyItems.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <span class="history-expr">${entry.expr}</span>
      <span class="history-result">${entry.result}</span>
    `;
    li.addEventListener("click", () => {
      currentInput = String(entry.result);
      justEvaluated = true;
      updateDisplay();
      setDrawerState(historyPanel, historyToggleBtn, false);
    });
    historyList.appendChild(li);
  });
}

if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener("click", () => {
    historyItems = [];
    saveHistory();
    renderHistory();
  });
}

/* Calculator Math Logic */
function formatOpSymbol(op) {
  if (op === "/") return "÷";
  if (op === "*") return "×";
  if (op === "-") return "−";
  return op;
}

function updateDisplay() {
  displayText.textContent = currentInput;
  if (operator && previousInput !== "") {
    expressionText.textContent = `${previousInput} ${formatOpSymbol(operator)}`;
  } else {
    expressionText.textContent = "";
  }
}

function clearAll() {
  currentInput = "0";
  previousInput = "";
  operator = null;
  justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

function appendDigit(digit) {
  if (justEvaluated) {
    currentInput = digit === "." ? "0." : digit;
    justEvaluated = false;
    updateDisplay();
    return;
  }

  if (digit === ".") {
    if (!currentInput.includes(".")) {
      currentInput += ".";
    }
    updateDisplay();
    return;
  }

  if (currentInput === "0") {
    currentInput = digit;
  } else {
    currentInput += digit;
  }
  updateDisplay();
}

function compute(aStr, bStr, op) {
  const a = parseFloat(aStr);
  const b = parseFloat(bStr);
  if (Number.isNaN(a) || Number.isNaN(b)) return "Error";

  let res = 0;
  if (op === "+") res = a + b;
  else if (op === "-") res = a - b;
  else if (op === "*") res = a * b;
  else if (op === "/") {
    if (b === 0) return "Error";
    res = a / b;
  } else if (op === "%") {
    res = (a * b) / 100;
  }

  if (!Number.isFinite(res)) return "Error";
  return String(Number(res.toPrecision(12)));
}

function handleOperator(nextOp) {
  if (nextOp === "%" && !operator) {
    const val = parseFloat(currentInput);
    if (!Number.isNaN(val)) {
      currentInput = String(Number((val / 100).toPrecision(12)));
      justEvaluated = true;
      updateDisplay();
    }
    return;
  }

  if (operator && previousInput !== "" && !justEvaluated) {
    const result = compute(previousInput, currentInput, operator);
    currentInput = result;
    previousInput = result === "Error" ? "" : result;
  } else {
    previousInput = currentInput;
  }

  operator = nextOp;
  justEvaluated = false;
  currentInput = "0";
  updateDisplay();
}

function handleEquals() {
  if (!operator || previousInput === "") return;
  const fullExpr = `${previousInput} ${formatOpSymbol(operator)} ${currentInput}`;
  const result = compute(previousInput, currentInput, operator);

  if (result !== "Error") {
    recordHistory(fullExpr, result);
  }

  expressionText.textContent = `${fullExpr} =`;
  displayText.textContent = result;
  currentInput = result;
  previousInput = "";
  operator = null;
  justEvaluated = true;
}

keys.forEach((keyEl, index) => {
  keyEl.addEventListener("click", () => {
    if (paintModeActive) {
      const id = getKeyId(keyEl, index);
      settings.paintedKeys[id] = settings.singleKeyColor;
      saveSettings();
      applySettings();
      return;
    }

    const { value, action } = keyEl.dataset;
    if (action === "clear") return clearAll();
    if (action === "delete") return deleteLast();
    if (action === "equals") return handleEquals();
    if (value && ["+", "-", "*", "/", "%"].includes(value)) return handleOperator(value);
    if (value) return appendDigit(value);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") appendDigit(e.key);
  else if (e.key === ".") appendDigit(".");
  else if (["+", "-", "*", "/", "%"].includes(e.key)) handleOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    handleEquals();
  } else if (e.key === "Backspace") deleteLast();
  else if (e.key === "Escape") clearAll();
});

applySettings();
renderHistory();
updateDisplay();