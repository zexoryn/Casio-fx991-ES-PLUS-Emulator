/**
 * Definitive physical key-coordinate manifest for the CASIO fx-991ES PLUS (2nd Edition).
 *
 * Rows 1..10 follow the physical hardware layout top-to-bottom:
 * - Row 1: SHIFT, ALPHA, [Replay Pad center], MODE/SETUP, ON
 * - Row 2: CALC, ∫dx, [Replay Pad lower], x⁻¹, log_a(b)
 * - Row 3: a b/c, √■, x², x■, log, ln
 * - Row 4: (-), °′″, hyp, sin, cos, tan
 * - Row 5: RCL, ENG, (, ), S⇔D, M+
 * - Row 6: 7, 8, 9, DEL, AC
 * - Row 7: 4, 5, 6, ×, ÷
 * - Row 8: 1, 2, 3, +, −
 * - Row 9: 0, ., ×10ˣ, Ans, =
 */

export type KeyVariant = 'modifier' | 'func' | 'num' | 'op' | 'danger' | 'equals' | 'power' | 'mode';

export interface KeyDefinition {
  id: string;
  row: number;
  column: number;
  section: 'top' | 'scientific' | 'keypad';
  primary: string;
  shift: string | null;
  alpha: string | null;
  shortcut: string | null;
  variant: KeyVariant;
  ariaLabel: string;
}

export const KEY_MANIFEST: readonly KeyDefinition[] = [
  // TOP SECTION (around navigation pad)
  { id: 'SHIFT', row: 1, column: 1, section: 'top', primary: 'SHIFT', shift: null, alpha: null, shortcut: 'Shift', variant: 'modifier', ariaLabel: 'SHIFT' },
  { id: 'ALPHA', row: 1, column: 2, section: 'top', primary: 'ALPHA', shift: null, alpha: null, shortcut: 'Alt', variant: 'modifier', ariaLabel: 'ALPHA' },
  { id: 'MODE', row: 1, column: 4, section: 'top', primary: 'MODE', shift: 'SETUP', alpha: null, shortcut: null, variant: 'mode', ariaLabel: 'MODE and SETUP' },
  { id: 'ON', row: 1, column: 5, section: 'top', primary: 'ON', shift: null, alpha: null, shortcut: null, variant: 'power', ariaLabel: 'ON' },

  // TOP-FLANKING SCIENTIFIC ROW (Row 2)
  { id: 'CALC', row: 2, column: 1, section: 'top', primary: 'CALC', shift: 'SOLVE', alpha: '=', shortcut: null, variant: 'func', ariaLabel: 'CALC / SOLVE' },
  { id: 'INT', row: 2, column: 2, section: 'top', primary: '∫dx', shift: 'd/dx', alpha: ':', shortcut: null, variant: 'func', ariaLabel: 'Integral / Derivative' },
  { id: 'INV', row: 2, column: 4, section: 'top', primary: 'x⁻¹', shift: 'x!', alpha: null, shortcut: '!', variant: 'func', ariaLabel: 'Reciprocal / Factorial' },
  { id: 'LOGB', row: 2, column: 5, section: 'top', primary: 'logₐ□', shift: 'Σ', alpha: null, shortcut: null, variant: 'func', ariaLabel: 'Log base / Summation' },

  // SCIENTIFIC GRID (6 columns × 3 rows: Rows 3-5)
  { id: 'FRAC', row: 3, column: 1, section: 'scientific', primary: '□/□', shift: '□ □/□', alpha: null, shortcut: null, variant: 'func', ariaLabel: 'Fraction / Mixed Fraction' },
  { id: 'SQRT', row: 3, column: 2, section: 'scientific', primary: '√□', shift: '∛□', alpha: null, shortcut: 'r', variant: 'func', ariaLabel: 'Square root / Cube root' },
  { id: 'SQ', row: 3, column: 3, section: 'scientific', primary: 'x²', shift: 'x³', alpha: 'DEC', shortcut: null, variant: 'func', ariaLabel: 'Square / Cube / DEC' },
  { id: 'POW', row: 3, column: 4, section: 'scientific', primary: 'x■', shift: '■√□', alpha: 'HEX', shortcut: '^', variant: 'func', ariaLabel: 'Power / nth Root / HEX' },
  { id: 'LOG', row: 3, column: 5, section: 'scientific', primary: 'log', shift: '10■', alpha: 'BIN', shortcut: 'l', variant: 'func', ariaLabel: 'Logarithm / 10^x / BIN' },
  { id: 'LN', row: 3, column: 6, section: 'scientific', primary: 'ln', shift: 'e■', alpha: 'OCT', shortcut: 'n', variant: 'func', ariaLabel: 'Natural log / e^x / OCT' },

  { id: 'NEG', row: 4, column: 1, section: 'scientific', primary: '(-)', shift: '∠', alpha: 'A', shortcut: null, variant: 'func', ariaLabel: 'Negative sign / Angle / A' },
  { id: 'DMS', row: 4, column: 2, section: 'scientific', primary: '°′″', shift: '←', alpha: 'B', shortcut: null, variant: 'func', ariaLabel: 'Degrees minutes seconds / B' },
  { id: 'HYP', row: 4, column: 3, section: 'scientific', primary: 'hyp', shift: 'Abs', alpha: 'C', shortcut: 'h', variant: 'func', ariaLabel: 'Hyperbolic / Abs / C' },
  { id: 'SIN', row: 4, column: 4, section: 'scientific', primary: 'sin', shift: 'sin⁻¹', alpha: 'D', shortcut: 's', variant: 'func', ariaLabel: 'sin / sin inverse / D' },
  { id: 'COS', row: 4, column: 5, section: 'scientific', primary: 'cos', shift: 'cos⁻¹', alpha: 'E', shortcut: 'c', variant: 'func', ariaLabel: 'cos / cos inverse / E' },
  { id: 'TAN', row: 4, column: 6, section: 'scientific', primary: 'tan', shift: 'tan⁻¹', alpha: 'F', shortcut: 't', variant: 'func', ariaLabel: 'tan / tan inverse / F' },

  { id: 'RCL', row: 5, column: 1, section: 'scientific', primary: 'RCL', shift: 'STO', alpha: null, shortcut: null, variant: 'func', ariaLabel: 'Recall / Store' },
  { id: 'ENG', row: 5, column: 2, section: 'scientific', primary: 'ENG', shift: '←', alpha: 'i', shortcut: 'i', variant: 'func', ariaLabel: 'Engineering notation / i' },
  { id: 'LP', row: 5, column: 3, section: 'scientific', primary: '(', shift: '%', alpha: null, shortcut: '(', variant: 'func', ariaLabel: 'Open parenthesis / Percent' },
  { id: 'RP', row: 5, column: 4, section: 'scientific', primary: ')', shift: ',', alpha: 'X', shortcut: ')', variant: 'func', ariaLabel: 'Close parenthesis / Comma / X' },
  { id: 'SD', row: 5, column: 5, section: 'scientific', primary: 'S⇔D', shift: 'a b/c', alpha: 'Y', shortcut: 'd', variant: 'func', ariaLabel: 'Standard to Decimal / Y' },
  { id: 'MPLUS', row: 5, column: 6, section: 'scientific', primary: 'M+', shift: 'M−', alpha: 'M', shortcut: 'm', variant: 'func', ariaLabel: 'M plus / M minus / M' },

  // LOWER KEYPAD (5 columns × 4 rows: Rows 6-9)
  { id: '7', row: 6, column: 1, section: 'keypad', primary: '7', shift: 'CONST', alpha: null, shortcut: '7', variant: 'num', ariaLabel: '7 / CONST' },
  { id: '8', row: 6, column: 2, section: 'keypad', primary: '8', shift: 'CONV', alpha: null, shortcut: '8', variant: 'num', ariaLabel: '8 / CONV' },
  { id: '9', row: 6, column: 3, section: 'keypad', primary: '9', shift: 'CLR', alpha: null, shortcut: '9', variant: 'num', ariaLabel: '9 / CLR' },
  { id: 'DEL', row: 6, column: 4, section: 'keypad', primary: 'DEL', shift: 'INS', alpha: null, shortcut: 'Backspace', variant: 'danger', ariaLabel: 'Delete / Insert' },
  { id: 'AC', row: 6, column: 5, section: 'keypad', primary: 'AC', shift: 'OFF', alpha: null, shortcut: 'Escape', variant: 'danger', ariaLabel: 'All Clear / Off' },

  { id: '4', row: 7, column: 1, section: 'keypad', primary: '4', shift: 'MATRIX', alpha: null, shortcut: '4', variant: 'num', ariaLabel: '4 / MATRIX' },
  { id: '5', row: 7, column: 2, section: 'keypad', primary: '5', shift: 'VECTOR', alpha: null, shortcut: '5', variant: 'num', ariaLabel: '5 / VECTOR' },
  { id: '6', row: 7, column: 3, section: 'keypad', primary: '6', shift: 'nPr', alpha: null, shortcut: '6', variant: 'num', ariaLabel: '6 / nPr' },
  { id: 'MUL', row: 7, column: 4, section: 'keypad', primary: '×', shift: 'nCr', alpha: null, shortcut: '*', variant: 'op', ariaLabel: 'Multiply / nCr' },
  { id: 'DIV', row: 7, column: 5, section: 'keypad', primary: '÷', shift: 'Pol', alpha: null, shortcut: '/', variant: 'op', ariaLabel: 'Divide / Pol' },

  { id: '1', row: 8, column: 1, section: 'keypad', primary: '1', shift: 'STAT', alpha: null, shortcut: '1', variant: 'num', ariaLabel: '1 / STAT' },
  { id: '2', row: 8, column: 2, section: 'keypad', primary: '2', shift: 'CMPLX', alpha: null, shortcut: '2', variant: 'num', ariaLabel: '2 / CMPLX' },
  { id: '3', row: 8, column: 3, section: 'keypad', primary: '3', shift: 'BASE', alpha: null, shortcut: '3', variant: 'num', ariaLabel: '3 / BASE' },
  { id: 'ADD', row: 8, column: 4, section: 'keypad', primary: '+', shift: 'Rec', alpha: null, shortcut: '+', variant: 'op', ariaLabel: 'Add / Rec' },
  { id: 'SUB', row: 8, column: 5, section: 'keypad', primary: '−', shift: null, alpha: null, shortcut: '-', variant: 'op', ariaLabel: 'Subtract' },

  { id: '0', row: 9, column: 1, section: 'keypad', primary: '0', shift: 'Rnd', alpha: null, shortcut: '0', variant: 'num', ariaLabel: '0 / Rnd' },
  { id: 'DOT', row: 9, column: 2, section: 'keypad', primary: '.', shift: 'Ran#', alpha: 'RanInt', shortcut: '.', variant: 'num', ariaLabel: 'Decimal / Ran#' },
  { id: 'EXP', row: 9, column: 3, section: 'keypad', primary: '×10ˣ', shift: 'π', alpha: 'e', shortcut: 'p', variant: 'num', ariaLabel: 'times 10 to x / pi / e' },
  { id: 'ANS', row: 9, column: 4, section: 'keypad', primary: 'Ans', shift: 'DRG▸', alpha: null, shortcut: null, variant: 'num', ariaLabel: 'Answer / DRG' },
  { id: 'EQ', row: 9, column: 5, section: 'keypad', primary: '=', shift: '≈', alpha: null, shortcut: 'Enter', variant: 'equals', ariaLabel: 'Equals / Approximate' },
];

export const KEYS_BY_ID: Record<string, KeyDefinition> = Object.fromEntries(
  KEY_MANIFEST.map((k) => [k.id, k]),
);
