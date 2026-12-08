const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const buttonGrid = document.getElementById('button-grid');

const themeToggle = document.getElementById('theme-toggle');
const layoutToggle = document.getElementById('layout-toggle');
const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

let calculationHistory = [];

// 1. Theme Toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  const isLight = document.body.classList.contains('light-theme');
  themeToggle.textContent = isLight ? 'Dark' : 'White';
});

// 2. Number Keys Layout Toggle (7-8-9 top vs 1-2-3 top)
layoutToggle.addEventListener('click', () => {
  buttonGrid.classList.toggle('keypad-view');
  const isKeypad = buttonGrid.classList.contains('keypad-view');
  layoutToggle.textContent = isKeypad ? 'Calc' : 'Keypad';
});

// 3. History Panel Toggle & Rendering
historyToggle.addEventListener('click', () => {
  historyPanel.classList.toggle('hidden');
});

clearHistoryBtn.addEventListener('click', () => {
  calculationHistory = [];
  renderHistory();
});

function addToHistory(expression, result) {
  calculationHistory.unshift({ expression, result });
  if (calculationHistory.length > 20) {
    calculationHistory.pop(); // Keep last 20 items
  }
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';

  if (calculationHistory.length === 0) {
    historyList.innerHTML = '<li class="empty-msg">No history yet</li>';
    return;
  }

  calculationHistory.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = `${item.expression} = ${item.result}`;
    li.title = 'Click to reuse result';
    li.addEventListener('click', () => {
      display.value = item.result;
    });
    historyList.appendChild(li);
  });
}

// 4. Safe Math Evaluation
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

// Button & Keyboard Listeners
buttons.forEach((button) => {
  button.addEventListener('click', () => {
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