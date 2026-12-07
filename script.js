const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const themeToggle = document.getElementById('theme-toggle');
const STORAGE_KEY = 'calculatorTheme';

function applyTheme(theme) {
  const isWhite = theme === 'white';
  document.body.classList.toggle('white-theme', isWhite);
  themeToggle.textContent = isWhite ? 'Black' : 'White';
  themeToggle.setAttribute('aria-label', isWhite ? 'Switch to Black theme' : 'Switch to White theme');
  localStorage.setItem(STORAGE_KEY, isWhite ? 'white' : 'black');
}

applyTheme(localStorage.getItem(STORAGE_KEY) || 'black');

themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.classList.contains('white-theme') ? 'black' : 'white';
  applyTheme(nextTheme);
});

buttons.forEach(button => {
  button.addEventListener('click', () => {
    const { value, action } = button.dataset;
    if (value) appendValue(value);
    if (action === 'clear') clearDisplay();
    if (action === 'delete') deleteLast();
    if (action === 'calculate') calculateResult();
  });
});

document.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '%'].includes(e.key)) {
    appendValue(e.key);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculateResult();
  } else if (e.key === 'Backspace') {
    deleteLast();
  } else if (e.key === 'Escape') {
    clearDisplay();
  }
});

function appendValue(val) {
  if (display.value === 'Error') display.value = '';
  display.value += val;
}

function clearDisplay() {
  display.value = '';
}

function deleteLast() {
  if (display.value === 'Error') {
    display.value = '';
  } else {
    display.value = display.value.slice(0, -1);
  }
}

function calculateResult() {
  try {
    if (!display.value) return;
    const sanitized = display.value.replace(/[^0-9+\-*/.%]/g, '');
    const result = Function(`"use strict"; return (${sanitized})`)();
    display.value = Number.isFinite(result) ? Number(result.toFixed(8)) : 'Error';
  } catch {
    display.value = 'Error';
  }
}