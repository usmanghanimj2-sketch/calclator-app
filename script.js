const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const buttonGrid = document.getElementById('button-grid');

const keycapToggle = document.getElementById('keycap-toggle');
const themeToggle = document.getElementById('theme-toggle');
const layoutToggle = document.getElementById('layout-toggle');
const historyToggle = document.getElementById('history-toggle');
const colorToggle = document.getElementById('color-toggle');

const colorPanel = document.getElementById('color-panel');
const resetColorsBtn = document.getElementById('reset-colors');
const numColorPicker = document.getElementById('num-color-picker');
const opColorPicker = document.getElementById('op-color-picker');
const actionColorPicker = document.getElementById('action-color-picker');
const presetButtons = document.querySelectorAll('.preset-btn');

const paintModeBtn = document.getElementById('paint-mode-btn');
const singleKeyPicker = document.getElementById('single-key-picker');
const paintHint = document.getElementById('paint-hint');

const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

const STORAGE_KEY = 'calc_custom_settings_v1';

const PRESETS = {
  classic: { num: null, operator: null, action: null },
  ocean: { num: '#1e3a5f', operator: '#00b4d8', action: '#48cae4' },
  neon: { num: '#1a1a2e', operator: '#ff007f', action: '#00f5d4' },
  pastel: { num: '#fdf2f8', operator: '#f472b6', action: '#c4b5fd' }
};

let isPaintMode = false;
let state = {
  lightTheme: false,
  keypadView: false,
  numKeycapStyle: 'circle',
  groupColors: { num: null, operator: null, action: null },
  individualKeys: {},
  history: []
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      state = {
        ...state,
        ...saved,
        numKeycapStyle: saved.numKeycapStyle === 'square' ? 'square' : 'circle',
        groupColors: { ...state.groupColors, ...(saved.groupColors || {}) },
        individualKeys: saved.individualKeys || {},
        history: Array.isArray(saved.history) ? saved.history : []
      };
    }
  } catch {
    // Ignore storage restrictions in sandboxed embeds
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage restrictions in sandboxed embeds
  }
}

function getContrastText(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#121212' : '#ffffff';
}

function applyNumKeycapStyle() {
  if (!buttonGrid) return;
  const isSquare = state.numKeycapStyle === 'square';
  buttonGrid.classList.remove('keycap-circle', 'keycap-square');
  buttonGrid.classList.add(isSquare ? 'keycap-square' : 'keycap-circle');
  if (keycapToggle) {
    keycapToggle.textContent = isSquare ? 'Keycap: Square' : 'Keycap: Circle';
    keycapToggle.classList.toggle('active', isSquare);
  }
}

function applyAllSettings() {
  document.body.classList.toggle('light-theme', state.lightTheme);
  themeToggle.textContent = state.lightTheme ? 'Dark' : 'White';

  buttonGrid.classList.toggle('keypad-view', state.keypadView);
  layoutToggle.textContent = state.keypadView ? 'Calc' : 'Keypad';

  applyNumKeycapStyle();

  const root = document.documentElement;
  const defaultNum = state.lightTheme ? '#f8f9fa' : '#333333';
  const defaultOp = '#ff9f0a';
  const defaultAction = state.lightTheme ? '#dee2e6' : '#a5a5a5';

  const numBg = state.groupColors.num || defaultNum;
  const opBg = state.groupColors.operator || defaultOp;
  const actionBg = state.groupColors.action || defaultAction;

  root.style.setProperty('--bg-num', numBg);
  root.style.setProperty('--text-num', getContrastText(numBg));

  root.style.setProperty('--bg-operator', opBg);
  root.style.setProperty('--text-operator', getContrastText(opBg));

  root.style.setProperty('--bg-action', actionBg);
  root.style.setProperty('--text-action', getContrastText(actionBg));

  numColorPicker.value = numBg;
  opColorPicker.value = opBg;
  actionColorPicker.value = actionBg;

  buttons.forEach((btn) => {
    const keyId = btn.dataset.keyId;
    const customHex = state.individualKeys[keyId];
    if (customHex) {
      btn.style.backgroundColor = customHex;
      btn.style.color = getContrastText(customHex);
    } else {
      btn.style.backgroundColor = '';
      btn.style.color = '';
    }
  });

  renderHistory();
}

if (keycapToggle) {
  keycapToggle.addEventListener('click', () => {
    state.numKeycapStyle = state.numKeycapStyle === 'circle' ? 'square' : 'circle';
    saveState();
    applyAllSettings();
  });
}

themeToggle.addEventListener('click', () => {
  state.lightTheme = !state.lightTheme;
  saveState();
  applyAllSettings();
});

layoutToggle.addEventListener('click', () => {
  state.keypadView = !state.keypadView;
  saveState();
  applyAllSettings();
});

colorToggle.addEventListener('click', () => {
  colorPanel.classList.toggle('hidden');
  if (!colorPanel.classList.contains('hidden')) {
    historyPanel.classList.add('hidden');
  } else {
    setPaintMode(false);
  }
});

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = PRESETS[btn.dataset.preset];
    if (preset) {
      state.groupColors = { ...preset };
      state.individualKeys = {};
      saveState();
      applyAllSettings();
    }
  });
});

numColorPicker.addEventListener('input', (e) => {
  state.groupColors.num = e.target.value;
  saveState();
  applyAllSettings();
});

opColorPicker.addEventListener('input', (e) => {
  state.groupColors.operator = e.target.value;
  saveState();
  applyAllSettings();
});

actionColorPicker.addEventListener('input', (e) => {
  state.groupColors.action = e.target.value;
  saveState();
  applyAllSettings();
});

function setPaintMode(active) {
  isPaintMode = active;
  paintModeBtn.classList.toggle('active', active);
  paintModeBtn.textContent = active ? 'Paint Single Key: ON' : 'Paint Single Key: OFF';
  paintHint.classList.toggle('hidden', !active);
  buttonGrid.classList.toggle('paint-active', active);
}

paintModeBtn.addEventListener('click', () => {
  setPaintMode(!isPaintMode);
});

resetColorsBtn.addEventListener('click', () => {
  state.groupColors = { num: null, operator: null, action: null };
  state.individualKeys = {};
  state.numKeycapStyle = 'circle';
  setPaintMode(false);
  saveState();
  applyAllSettings();
});

historyToggle.addEventListener('click', () => {
  historyPanel.classList.toggle('hidden');
  if (!historyPanel.classList.contains('hidden')) {
    colorPanel.classList.add('hidden');
    setPaintMode(false);
  }
});

clearHistoryBtn.addEventListener('click', () => {
  state.history = [];
  saveState();
  renderHistory();
});

function addToHistory(expression, result) {
  state.history.unshift({ expression, result });
  if (state.history.length > 20) {
    state.history.pop();
  }
  saveState();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';

  if (state.history.length === 0) {
    historyList.innerHTML = '<li class="empty-msg">No history yet</li>';
    return;
  }

  state.history.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = `${item.expression} = ${item.result}`;
    li.title = 'Click to reuse result';
    li.addEventListener('click', () => {
      display.value = item.result;
    });
    historyList.appendChild(li);
  });
}

function calculateExpression(expr) {
  const sanitized = expr.replace(/%/g, '/100');
  if (!/^[0-9+\-*/.() ]+$/.test(sanitized)) {
    throw new Error('Invalid characters');
  }
  const result = Function(`"use strict"; return (${sanitized})`)();
  if (!Number.isFinite(result)) {
    throw new Error('Math error');
  }
  return Math.round(result * 1e10) / 1e10;
}

function handleInput(value, action) {
  if (display.value === 'Error') {
    display.value = '';
  }

  if (action === 'clear') {
    display.value = '';
    return;
  }

  if (action === 'delete') {
    display.value = display.value.slice(0, -1);
    return;
  }

  if (action === 'calculate') {
    if (!display.value) return;
    const expression = display.value;
    try {
      const result = calculateExpression(expression);
      display.value = result;
      addToHistory(expression, result);
    } catch {
      display.value = 'Error';
    }
    return;
  }

  if (value) {
    const lastChar = display.value.slice(-1);
    const operators = ['+', '-', '*', '/', '%'];

    if (operators.includes(value) && operators.includes(lastChar)) {
      display.value = display.value.slice(0, -1) + value;
      return;
    }

    if (value === '.') {
      const parts = display.value.split(/[+\-*/%]/);
      if (parts[parts.length - 1].includes('.')) return;
    }

    display.value += value;
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    if (isPaintMode) {
      const keyId = button.dataset.keyId;
      state.individualKeys[keyId] = singleKeyPicker.value;
      saveState();
      applyAllSettings();
      return;
    }

    handleInput(button.dataset.value, button.dataset.action);
  });
});

document.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '%', '.'].includes(e.key)) {
    handleInput(e.key, null);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    handleInput(null, 'calculate');
  } else if (e.key === 'Backspace') {
    handleInput(null, 'delete');
  } else if (e.key === 'Escape') {
    handleInput(null, 'clear');
  }
});

loadState();
applyAllSettings();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service worker registration failed:", err);
    });
  });
}