/**
 * Scientific Calculator - Core Logic Module
 *
 * Exports pure functions for the calculator so they can be unit-tested
 * independently of the DOM.
 */

let lastResult = false;

function getLastResult() {
  return lastResult;
}

function setLastResult(value) {
  lastResult = value;
}

function appendToDisplay(value) {
  const display = document.getElementById('display');
  if (lastResult) {
    display.value = '';
    lastResult = false;
  }
  display.value += value;
}

function clearDisplay() {
  document.getElementById('display').value = '';
  lastResult = false;
}

function evaluateExpression(expression) {
  const result = eval(expression);
  return Number.isInteger(result) ? result : result.toFixed(8);
}

function calculate() {
  try {
    const display = document.getElementById('display');
    display.value = evaluateExpression(display.value);
    lastResult = true;
  } catch (error) {
    document.getElementById('display').value = 'Error';
    lastResult = true;
  }
}

function handleKeyDown(event) {
  const key = event.key;
  if (
    (key >= '0' && key <= '9') ||
    key === '.' ||
    key === '+' ||
    key === '-' ||
    key === '*' ||
    key === '/' ||
    key === '(' ||
    key === ')'
  ) {
    appendToDisplay(key);
  } else if (key === 'Enter') {
    calculate();
  } else if (key === 'Escape') {
    clearDisplay();
  } else if (key === 'Backspace') {
    const display = document.getElementById('display');
    display.value = display.value.slice(0, -1);
    lastResult = false;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    appendToDisplay,
    clearDisplay,
    calculate,
    evaluateExpression,
    handleKeyDown,
    getLastResult,
    setLastResult,
  };
}
