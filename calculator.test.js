const {
  appendToDisplay,
  clearDisplay,
  calculate,
  evaluateExpression,
  handleKeyDown,
  getLastResult,
  setLastResult,
} = require('./calculator');

beforeEach(() => {
  document.body.innerHTML = '<input type="text" id="display" value="" />';
  setLastResult(false);
});

function getDisplay() {
  return document.getElementById('display').value;
}

function setDisplay(value) {
  document.getElementById('display').value = value;
}

// ---------------------------------------------------------------------------
// appendToDisplay
// ---------------------------------------------------------------------------
describe('appendToDisplay', () => {
  test('appends a digit to an empty display', () => {
    appendToDisplay('5');
    expect(getDisplay()).toBe('5');
  });

  test('appends multiple characters sequentially', () => {
    appendToDisplay('1');
    appendToDisplay('+');
    appendToDisplay('2');
    expect(getDisplay()).toBe('1+2');
  });

  test('clears display and appends when lastResult is true', () => {
    setDisplay('42');
    setLastResult(true);
    appendToDisplay('7');
    expect(getDisplay()).toBe('7');
    expect(getLastResult()).toBe(false);
  });

  test('appends Math functions (sin, cos, etc.)', () => {
    appendToDisplay('Math.sin(');
    expect(getDisplay()).toBe('Math.sin(');
  });

  test('appends Math constants (PI, E)', () => {
    appendToDisplay('Math.PI');
    expect(getDisplay()).toBe('Math.PI');
  });

  test('appends parentheses for grouping', () => {
    appendToDisplay('(');
    appendToDisplay('2');
    appendToDisplay('+');
    appendToDisplay('3');
    appendToDisplay(')');
    expect(getDisplay()).toBe('(2+3)');
  });

  test('appends decimal point', () => {
    appendToDisplay('3');
    appendToDisplay('.');
    appendToDisplay('1');
    appendToDisplay('4');
    expect(getDisplay()).toBe('3.14');
  });
});

// ---------------------------------------------------------------------------
// clearDisplay
// ---------------------------------------------------------------------------
describe('clearDisplay', () => {
  test('clears the display value', () => {
    setDisplay('12345');
    clearDisplay();
    expect(getDisplay()).toBe('');
  });

  test('resets lastResult to false', () => {
    setLastResult(true);
    clearDisplay();
    expect(getLastResult()).toBe(false);
  });

  test('clearing an already empty display is a no-op', () => {
    clearDisplay();
    expect(getDisplay()).toBe('');
  });
});

// ---------------------------------------------------------------------------
// evaluateExpression (pure function, no DOM dependency)
// ---------------------------------------------------------------------------
describe('evaluateExpression', () => {
  test('evaluates simple addition', () => {
    expect(evaluateExpression('2+3')).toBe(5);
  });

  test('evaluates subtraction', () => {
    expect(evaluateExpression('10-4')).toBe(6);
  });

  test('evaluates multiplication', () => {
    expect(evaluateExpression('6*7')).toBe(42);
  });

  test('evaluates division returning integer', () => {
    expect(evaluateExpression('10/2')).toBe(5);
  });

  test('evaluates division returning float (fixed to 8 decimals)', () => {
    expect(evaluateExpression('1/3')).toBe('0.33333333');
  });

  test('evaluates Math.sqrt', () => {
    expect(evaluateExpression('Math.sqrt(9)')).toBe(3);
  });

  test('evaluates Math.sin', () => {
    expect(evaluateExpression('Math.sin(0)')).toBe(0);
  });

  test('evaluates Math.cos', () => {
    expect(evaluateExpression('Math.cos(0)')).toBe(1);
  });

  test('evaluates Math.tan(0)', () => {
    expect(evaluateExpression('Math.tan(0)')).toBe(0);
  });

  test('evaluates Math.PI', () => {
    expect(evaluateExpression('Math.PI')).toBe('3.14159265');
  });

  test('evaluates Math.E', () => {
    expect(evaluateExpression('Math.E')).toBe('2.71828183');
  });

  test('evaluates Math.pow', () => {
    expect(evaluateExpression('Math.pow(2,10)')).toBe(1024);
  });

  test('evaluates Math.log (natural logarithm)', () => {
    expect(evaluateExpression('Math.log(1)')).toBe(0);
  });

  test('evaluates Math.log10', () => {
    expect(evaluateExpression('Math.log10(100)')).toBe(2);
  });

  test('evaluates nested expressions', () => {
    expect(evaluateExpression('(2+3)*4')).toBe(20);
  });

  test('evaluates negative results', () => {
    expect(evaluateExpression('3-10')).toBe(-7);
  });

  test('throws on invalid expression', () => {
    expect(() => evaluateExpression('abc')).toThrow();
  });
});

// ---------------------------------------------------------------------------
// calculate (DOM-integrated)
// ---------------------------------------------------------------------------
describe('calculate', () => {
  test('evaluates expression and updates display', () => {
    setDisplay('2+3');
    calculate();
    expect(getDisplay()).toBe('5');
    expect(getLastResult()).toBe(true);
  });

  test('displays float result with 8 decimal places', () => {
    setDisplay('1/3');
    calculate();
    expect(getDisplay()).toBe('0.33333333');
  });

  test('shows Error for invalid expression', () => {
    setDisplay('2++');
    calculate();
    expect(getDisplay()).toBe('Error');
    expect(getLastResult()).toBe(true);
  });

  test('shows Error for empty expression', () => {
    setDisplay('');
    calculate();
    expect(getDisplay()).toBe('Error');
    expect(getLastResult()).toBe(true);
  });

  test('handles Math.sqrt correctly', () => {
    setDisplay('Math.sqrt(16)');
    calculate();
    expect(getDisplay()).toBe('4');
  });

  test('handles Math.pow correctly', () => {
    setDisplay('Math.pow(2,8)');
    calculate();
    expect(getDisplay()).toBe('256');
  });

  test('handles Math.sin(Math.PI/2)', () => {
    setDisplay('Math.sin(Math.PI/2)');
    calculate();
    expect(getDisplay()).toBe('1');
  });

  test('handles division by zero (Infinity)', () => {
    setDisplay('1/0');
    calculate();
    expect(getDisplay()).toBe('Infinity');
    expect(getLastResult()).toBe(true);
  });

  test('sets lastResult so next append clears display', () => {
    setDisplay('5+5');
    calculate();
    expect(getDisplay()).toBe('10');
    appendToDisplay('3');
    expect(getDisplay()).toBe('3');
  });
});

// ---------------------------------------------------------------------------
// handleKeyDown
// ---------------------------------------------------------------------------
describe('handleKeyDown', () => {
  function fireKey(key) {
    handleKeyDown({ key });
  }

  test('digit keys 0-9 append to display', () => {
    for (let i = 0; i <= 9; i++) {
      fireKey(String(i));
    }
    expect(getDisplay()).toBe('0123456789');
  });

  test('operator keys append to display', () => {
    fireKey('+');
    fireKey('-');
    fireKey('*');
    fireKey('/');
    expect(getDisplay()).toBe('+-*/');
  });

  test('dot key appends decimal point', () => {
    fireKey('1');
    fireKey('.');
    fireKey('5');
    expect(getDisplay()).toBe('1.5');
  });

  test('parentheses keys append', () => {
    fireKey('(');
    fireKey('2');
    fireKey(')');
    expect(getDisplay()).toBe('(2)');
  });

  test('Enter key triggers calculate', () => {
    setDisplay('3+4');
    fireKey('Enter');
    expect(getDisplay()).toBe('7');
    expect(getLastResult()).toBe(true);
  });

  test('Escape key clears display', () => {
    setDisplay('12345');
    fireKey('Escape');
    expect(getDisplay()).toBe('');
    expect(getLastResult()).toBe(false);
  });

  test('Backspace removes last character', () => {
    setDisplay('123');
    fireKey('Backspace');
    expect(getDisplay()).toBe('12');
  });

  test('Backspace on empty display stays empty', () => {
    setDisplay('');
    fireKey('Backspace');
    expect(getDisplay()).toBe('');
  });

  test('Backspace resets lastResult', () => {
    setLastResult(true);
    setDisplay('5');
    fireKey('Backspace');
    expect(getLastResult()).toBe(false);
  });

  test('unrecognized keys are ignored', () => {
    setDisplay('42');
    fireKey('a');
    fireKey('Shift');
    fireKey('Alt');
    expect(getDisplay()).toBe('42');
  });
});
