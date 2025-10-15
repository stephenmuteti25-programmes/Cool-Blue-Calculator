// Modern Cool Blue Calculator with history and safe evaluation
(() => {
  const exprEl = document.getElementById('expr');
  const resultEl = document.getElementById('result');
  const keys = document.querySelectorAll('.keys .key');
  const historyList = document.getElementById('historyList');
  const clearHistoryBtn = document.getElementById('clearHistory');
  const themeToggle = document.getElementById('themeToggle');

  let expression = '';
  let lastChar = '';
  const maxHistory = 20;

  const isOperator = ch => ['+','-','×','÷','*','/'].includes(ch);
  const toEval = expr => expr.replace(/×/g, '*').replace(/÷/g, '/');

  const refreshScreen = () => {
    exprEl.textContent = expression || '0';
    resultEl.textContent = '';
  };

  const appendValue = val => {
    if (val === '.') {
      const parts = expression.split(/[\+\-\×\÷]/);
      const lastNum = parts[parts.length - 1] || '';
      if (lastNum.includes('.')) return;
      if (lastNum === '') {
        expression += '0.';
        lastChar = '.';
        refreshScreen();
        return;
      }
    }

    if (isOperator(val)) {
      if (expression === '' && val !== '-') return;
      if (isOperator(lastChar)) {
        expression = expression.slice(0, -1) + val;
        lastChar = val;
        refreshScreen();
        return;
      }
    }

    expression += val;
    lastChar = val;
    refreshScreen();
  };

  const clearAll = () => {
    expression = '';
    lastChar = '';
    exprEl.textContent = '0';
    resultEl.textContent = '';
  };

  const backspace = () => {
    if (!expression) return;
    expression = expression.slice(0, -1);
    lastChar = expression.slice(-1) || '';
    refreshScreen();
  };

  const addHistory = (expr, res) => {
    try {
      const item = document.createElement('li');
      item.className = 'history-item';
      const left = document.createElement('div');
      left.className = 'left';
      left.textContent = expr + ' = ' + res;
      const right = document.createElement('div');
      right.className = 'right';
      right.textContent = new Date().toLocaleTimeString();
      item.appendChild(left);
      item.appendChild(right);
      historyList.prepend(item);
      // keep history length bounded
      while (historyList.childElementCount > maxHistory) {
        historyList.removeChild(historyList.lastElementChild);
      }
      // persist to localStorage
      persistHistory();
    } catch (e) { /* ignore history errors */ }
  };

  const persistHistory = () => {
    const arr = [];
    historyList.querySelectorAll('.history-item .left').forEach(n => arr.push(n.textContent));
    localStorage.setItem('calc_history', JSON.stringify(arr));
  };

  const loadHistory = () => {
    const raw = localStorage.getItem('calc_history');
    if (!raw) return;
    try {
      const arr = JSON.parse(raw);
      arr.reverse().forEach(text => {
        const item = document.createElement('li');
        item.className = 'history-item';
        const left = document.createElement('div');
        left.className = 'left';
        left.textContent = text;
        const right = document.createElement('div');
        right.className = 'right';
        right.textContent = '';
        item.appendChild(left);
        item.appendChild(right);
        historyList.appendChild(item);
      });
    } catch (e) { /* ignore parse errors */ }
  };

  const clearHistory = () => {
    localStorage.removeItem('calc_history');
    while (historyList.firstChild) historyList.removeChild(historyList.firstChild);
  };

  const evaluate = () => {
    if (!expression) return;
    let toEvaluate = expression;
    if (isOperator(lastChar)) toEvaluate = toEvaluate.slice(0, -1);
    const jsExpr = toEval(toEvaluate);

    try {
      const value = Function('"use strict"; return (' + jsExpr + ')')();
      if (value === Infinity || value === -Infinity || Number.isNaN(value)) {
        resultEl.textContent = 'Error: Invalid operation (e.g. division by zero)';
        return;
      }
      const display = (typeof value === 'number' && !Number.isInteger(value))
        ? parseFloat(value.toFixed(10)).toString()
        : value.toString();
      resultEl.textContent = display;
      addHistory(toEvaluate.replace(/\*/g,'×').replace(/\//g,'÷'), display);
      expression = display;
      lastChar = expression.slice(-1) || '';
    } catch (err) {
      resultEl.textContent = 'Error: Invalid expression';
    }
  };

  // Button clicks
  keys.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-value');
      const action = btn.getAttribute('data-action');
      if (action === 'clear') return clearAll();
      if (action === 'back') return backspace();
      if (action === 'eval') return evaluate();
      if (val) return appendValue(val);
    });
  });

  // keyboard support
  window.addEventListener('keydown', e => {
    const k = e.key;
    if ((k >= '0' && k <= '9') || k === '.') appendValue(k);
    else if (k === '+' || k === '-' || k === '*' || k === '/') appendValue(k === '*' ? '×' : (k === '/' ? '÷' : k));
    else if (k === 'Enter' || k === '=') { e.preventDefault(); evaluate(); }
    else if (k === 'Backspace') backspace();
    else if (k.toLowerCase() === 'c') clearAll();
  });

  // theme toggle using body.dark class and localStorage
  const applyTheme = dark => {
    if (dark) document.body.classList.add('dark');
    else document.body.classList.remove('dark');
    localStorage.setItem('calc_theme_dark', dark ? '1' : '0');
  };
  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark');
    applyTheme(isDark);
  });
  // load theme
  (function(){
    const pref = localStorage.getItem('calc_theme_dark');
    const dark = pref === '1';
    applyTheme(dark);
  })();

  // history controls
  clearHistoryBtn.addEventListener('click', clearHistory);
  loadHistory();

  // init
  refreshScreen();
})();