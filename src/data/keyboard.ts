export interface KeyboardBinding {
  key: string;
  keyId: string;
  shift?: boolean;
  alt?: boolean;
  description: string;
}

export const KEYBOARD_SHORTCUTS: readonly KeyboardBinding[] = [
  { key: '0-9', keyId: 'digit', description: 'Digits 0–9 (or menu selection)' },
  { key: '.', keyId: 'DOT', description: 'Decimal point' },
  { key: ',', keyId: 'RP', shift: true, description: 'Argument comma' },
  { key: '+ - * /', keyId: 'op', description: 'Arithmetic operators' },
  { key: '^', keyId: 'POW', description: 'Exponent power' },
  { key: '(', keyId: 'LP', description: 'Open parenthesis' },
  { key: ')', keyId: 'RP', description: 'Close parenthesis' },
  { key: '!', keyId: 'INV', shift: true, description: 'Factorial' },
  { key: '%', keyId: 'LP', shift: true, description: 'Percentage' },
  { key: 'Enter / =', keyId: 'EQ', description: 'Evaluate / confirm' },
  { key: 'Backspace', keyId: 'DEL', description: 'Delete previous element' },
  { key: 'Delete', keyId: 'DEL', description: 'Delete current/previous element' },
  { key: 'Escape', keyId: 'AC', description: 'Clear / close menu / cancel' },
  { key: 'Arrow keys', keyId: 'NAV', description: 'AST cursor & menu navigation' },
  { key: 'Shift', keyId: 'SHIFT', description: 'Arm SHIFT modifier' },
  { key: 'Alt', keyId: 'ALPHA', description: 'Arm ALPHA modifier' },
  { key: 's / c / t', keyId: 'TRIG', description: 'sin / cos / tan' },
  { key: 'l / n', keyId: 'LOG', description: 'log₁₀ / ln' },
  { key: 'r', keyId: 'SQRT', description: 'Square root √' },
  { key: 'p', keyId: 'EXP', shift: true, description: 'Constant π' },
  { key: 'e', keyId: 'EXP', alt: true, description: 'Euler number e' },
  { key: 'i', keyId: 'ENG', alt: true, description: 'Imaginary unit i' },
  { key: 'x', keyId: 'RP', alt: true, description: 'Variable X' },
  { key: 'd', keyId: 'SD', description: 'Toggle S⇔D exact/decimal' },
];

export function mapKeyboardEventToKeyId(e: KeyboardEvent): {
  keyId: string;
  forceShift?: boolean;
  forceAlpha?: boolean;
} | null {
  if (e.metaKey || e.ctrlKey) return null;

  const k = e.key;

  if (k === 'ArrowUp') return { keyId: 'NAV_UP' };
  if (k === 'ArrowDown') return { keyId: 'NAV_DOWN' };
  if (k === 'ArrowLeft') return { keyId: 'NAV_LEFT' };
  if (k === 'ArrowRight') return { keyId: 'NAV_RIGHT' };

  if (k === 'Enter' || k === '=') return { keyId: 'EQ' };
  if (k === 'Escape') return { keyId: 'AC' };
  if (k === 'Backspace' || k === 'Delete') return { keyId: 'DEL' };

  if (/^[0-9]$/.test(k)) return { keyId: k };
  if (k === '.') return { keyId: 'DOT' };
  if (k === ',') return { keyId: 'RP', forceShift: true };
  if (k === '+') return { keyId: 'ADD' };
  if (k === '-') return { keyId: 'SUB' };
  if (k === '*') return { keyId: 'MUL' };
  if (k === '/') return { keyId: 'DIV' };
  if (k === '^') return { keyId: 'POW' };
  if (k === '(') return { keyId: 'LP' };
  if (k === ')') return { keyId: 'RP' };
  if (k === '!') return { keyId: 'INV', forceShift: true };
  if (k === '%') return { keyId: 'LP', forceShift: true };

  const lower = k.toLowerCase();
  if (lower === 's') return { keyId: 'SIN' };
  if (lower === 'c') return { keyId: 'COS' };
  if (lower === 't') return { keyId: 'TAN' };
  if (lower === 'l') return { keyId: 'LOG' };
  if (lower === 'n') return { keyId: 'LN' };
  if (lower === 'r') return { keyId: 'SQRT' };
  if (lower === 'h') return { keyId: 'HYP' };
  if (lower === 'p') return { keyId: 'EXP', forceShift: true };
  if (lower === 'e') return { keyId: 'EXP', forceAlpha: true };
  if (lower === 'i') return { keyId: 'ENG', forceAlpha: true };
  if (lower === 'x') return { keyId: 'RP', forceAlpha: true };
  if (lower === 'y') return { keyId: 'SD', forceAlpha: true };
  if (lower === 'd') return { keyId: 'SD' };

  return null;
}
