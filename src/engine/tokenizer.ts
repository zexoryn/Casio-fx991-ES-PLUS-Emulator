import { syntaxError } from './errors';

export type TokenType =
  | 'NUMBER'
  | 'IDENT'
  | 'OP'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'POSTFIX'
  | 'TEMPLATE'
  | 'CONST_CODE'
  | 'CONV_CODE'
  | 'EOF';

export interface Token {
  type: TokenType;
  value: string;
  parts?: string[]; // for structured templates like #FRAC(num|den)#
  pos: number;
}

const MULTI_CHAR_OPS = ['×10^', 'XNOR', 'XOR', 'AND', 'OR', 'nPr', 'nCr', '⁻¹'];
const KNOWN_FUNCTIONS = [
  'sinh⁻¹',
  'cosh⁻¹',
  'tanh⁻¹',
  'sin⁻¹',
  'cos⁻¹',
  'tan⁻¹',
  'sinh',
  'cosh',
  'tanh',
  'asin',
  'acos',
  'atan',
  'sin',
  'cos',
  'tan',
  'log',
  'ln',
  'Abs',
  'abs',
  'Pol',
  'Rec',
  'RanInt#',
  'Ran#',
  'Rnd',
  'det',
  'Trn',
  'Arg',
  'Conjg',
  'ReP',
  'ImP',
  'Dot',
  'Not',
  'Neg',
  '∛',
  '√',
  '10^',
  'e^',
  'P(',
  'Q(',
  'R(',
  't(',
];

function readBalancedArgs(src: string, startPos: number): { parts: string[]; endPos: number } {
  // src[startPos] === '('
  const parts: string[] = [];
  let depth = 0;
  let segStart = startPos + 1;
  let i = startPos;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) {
        parts.push(src.slice(segStart, i));
        return { parts, endPos: i + 1 };
      }
    } else if (ch === '|' && depth === 1) {
      parts.push(src.slice(segStart, i));
      segStart = i + 1;
    }
    i++;
  }
  throw syntaxError('Unclosed template');
}

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];

    // Skip whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Structured templates encoded by astToString: #NAME(...)# or #CONST_01#
    if (ch === '#') {
      if (input.startsWith('#CONST_', i)) {
        const end = input.indexOf('#', i + 7);
        if (end < 0) throw syntaxError('Malformed constant');
        tokens.push({ type: 'CONST_CODE', value: input.slice(i + 7, end), pos: i });
        i = end + 1;
        continue;
      }
      if (input.startsWith('#CONV_', i)) {
        const end = input.indexOf('#', i + 6);
        if (end < 0) throw syntaxError('Malformed conversion');
        tokens.push({ type: 'CONV_CODE', value: input.slice(i + 6, end), pos: i });
        i = end + 1;
        continue;
      }
      const pIdx = input.indexOf('(', i + 1);
      if (pIdx < 0) throw syntaxError('Malformed template');
      const name = input.slice(i + 1, pIdx);
      const { parts, endPos } = readBalancedArgs(input, pIdx);
      if (input[endPos] !== '#') throw syntaxError('Missing template terminator');
      tokens.push({ type: 'TEMPLATE', value: name, parts, pos: i });
      i = endPos + 1;
      continue;
    }

    // Multi-character operators (×10^, nPr, nCr, ⁻¹, AND, OR, XOR, XNOR)
    let matchedMulti = false;
    for (const op of MULTI_CHAR_OPS) {
      if (input.startsWith(op, i)) {
        // Ensure word boundary for alpha logical ops (AND/OR/XOR/XNOR), not nPr/nCr
        if (/^[A-Za-z]+$/.test(op) && op !== 'nPr' && op !== 'nCr') {
          const next = input[i + op.length];
          if (next && /[A-Za-z0-9]/.test(next)) continue;
        }
        if (op === '⁻¹') {
          tokens.push({ type: 'POSTFIX', value: op, pos: i });
        } else {
          tokens.push({ type: 'OP', value: op, pos: i });
        }
        i += op.length;
        matchedMulti = true;
        break;
      }
    }
    if (matchedMulti) continue;

    // Special prefixes like 10^ and e^
    if (input.startsWith('10^(', i) || input.startsWith('e^(', i)) {
      const fn = input.startsWith('10^', i) ? '10^' : 'e^';
      tokens.push({ type: 'IDENT', value: fn, pos: i });
      tokens.push({ type: 'LPAREN', value: '(', pos: i + fn.length });
      i += fn.length + 1;
      continue;
    }

    // Negative sign operator token (-)
    if (input.startsWith('(-)', i)) {
      tokens.push({ type: 'OP', value: 'neg', pos: i });
      i += 3;
      continue;
    }

    // Special symbol names: PreAns, MatAns, MatA-C, VctAns, VctA-C, Ans, Σx, etc.
    const namedVars = [
      'PreAns',
      'MatAns',
      'MatA',
      'MatB',
      'MatC',
      'VctAns',
      'VctA',
      'VctB',
      'VctC',
      'Ans',
      'Σx²',
      'Σy²',
      'Σxy',
      'Σx³',
      'Σx²y',
      'Σx⁴',
      'Σx',
      'Σy',
      'x̄',
      'ȳ',
      'σx',
      'sx',
      'σy',
      'sy',
      'minX',
      'maxX',
      'minY',
      'maxY',
      'x̂1',
      'x̂2',
      'x̂',
      'ŷ',
    ];
    let matchedVar = false;
    for (const nv of namedVars) {
      if (input.startsWith(nv, i)) {
        const next = input[i + nv.length];
        if (!next || !/[A-Za-z0-9]/.test(next)) {
          tokens.push({ type: 'IDENT', value: nv, pos: i });
          i += nv.length;
          matchedVar = true;
          break;
        }
      }
    }
    if (matchedVar) continue;

    // Known functions
    let matchedFn = false;
    for (const fn of KNOWN_FUNCTIONS) {
      if (input.startsWith(fn, i)) {
        if (fn.endsWith('(')) {
          tokens.push({ type: 'IDENT', value: fn.slice(0, -1), pos: i });
          tokens.push({ type: 'LPAREN', value: '(', pos: i + fn.length - 1 });
          i += fn.length;
          matchedFn = true;
          break;
        }
        tokens.push({ type: 'IDENT', value: fn, pos: i });
        i += fn.length;
        matchedFn = true;
        break;
      }
    }
    if (matchedFn) continue;

    // Numbers (also accepts decimal comma if not a function arg, handled in parser)
    if (/[0-9.]/.test(ch)) {
      const start = i;
      let seenDot = false;
      while (i < len && (/[0-9]/.test(input[i]) || (!seenDot && input[i] === '.'))) {
        if (input[i] === '.') seenDot = true;
        i++;
      }
      // Check scientific notation E only if followed by digit or +/- digit
      if (i < len && input[i] === 'E' && (/[0-9]/.test(input[i + 1] ?? '') || (/[+-]/.test(input[i + 1] ?? '') && /[0-9]/.test(input[i + 2] ?? '')))) {
        i++;
        if (/[+-]/.test(input[i] ?? '')) i++;
        while (i < len && /[0-9]/.test(input[i])) i++;
      }
      const val = input.slice(start, i);
      if (val === '.') throw syntaxError('Lone decimal point');
      tokens.push({ type: 'NUMBER', value: val, pos: start });
      continue;
    }

    // Constants & single-letter identifiers (π, e, i, A-F, X, Y, M, n, r, a, b, c)
    if (ch === 'π' || ch === 'e' || ch === 'i') {
      tokens.push({ type: 'IDENT', value: ch, pos: i });
      i++;
      continue;
    }
    if (/[A-FXYMnr]/.test(ch)) {
      tokens.push({ type: 'IDENT', value: ch, pos: i });
      i++;
      continue;
    }

    // Parentheses & commas
    if (ch === '(' || ch === '[') {
      tokens.push({ type: 'LPAREN', value: '(', pos: i });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      tokens.push({ type: 'RPAREN', value: ')', pos: i });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',', pos: i });
      i++;
      continue;
    }

    // Postfix operators
    if (ch === '!' || ch === '%' || ch === '²' || ch === '³' || ch === '°') {
      tokens.push({ type: 'POSTFIX', value: ch, pos: i });
      i++;
      continue;
    }

    // Binary / unary operators
    if (ch === '+' || ch === '-' || ch === '−') {
      tokens.push({ type: 'OP', value: ch === '−' ? '-' : ch, pos: i });
      i++;
      continue;
    }
    if (ch === '×' || ch === '*') {
      tokens.push({ type: 'OP', value: '×', pos: i });
      i++;
      continue;
    }
    if (ch === '÷' || ch === '/') {
      tokens.push({ type: 'OP', value: '÷', pos: i });
      i++;
      continue;
    }
    if (ch === '^') {
      tokens.push({ type: 'OP', value: '^', pos: i });
      i++;
      continue;
    }
    if (ch === '∠') {
      tokens.push({ type: 'OP', value: '∠', pos: i });
      i++;
      continue;
    }
    if (ch === '=') {
      tokens.push({ type: 'OP', value: '=', pos: i });
      i++;
      continue;
    }
    if (ch === '·') {
      tokens.push({ type: 'OP', value: 'Dot', pos: i });
      i++;
      continue;
    }

    throw syntaxError(`Unexpected symbol '${ch}'`);
  }

  tokens.push({ type: 'EOF', value: '', pos: len });
  return tokens;
}
