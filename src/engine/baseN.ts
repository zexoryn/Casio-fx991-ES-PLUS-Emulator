import { NumberBase } from './modes';
import { mathError, syntaxError } from './errors';
import { isValidBaseDigit } from '../utils/validation';

export function baseRadix(base: NumberBase): number {
  switch (base) {
    case 'BIN':
      return 2;
    case 'OCT':
      return 8;
    case 'DEC':
      return 10;
    case 'HEX':
      return 16;
  }
}

export function toInt32(n: number): number {
  if (!Number.isFinite(n)) throw mathError('Invalid BASE-N value');
  return n | 0;
}

export function formatBaseN(value: number, base: NumberBase): string {
  const v = toInt32(value);
  if (base === 'DEC') return String(v);
  // Two's complement unsigned 32-bit representation for BIN/OCT/HEX
  const u = v >>> 0;
  if (base === 'HEX') return u.toString(16).toUpperCase();
  if (base === 'OCT') return u.toString(8);
  return u.toString(2);
}

export function parseBaseNLiteral(raw: string, base: NumberBase): number {
  const cleaned = raw.trim().toUpperCase();
  if (cleaned === '') throw syntaxError('Empty BASE-N number');
  for (const ch of cleaned) {
    if (ch === '-' && base === 'DEC') continue;
    if (!isValidBaseDigit(ch, base)) {
      throw syntaxError(`Invalid ${base} digit '${ch}'`);
    }
  }
  const radix = baseRadix(base);
  const parsed = parseInt(cleaned, radix);
  if (!Number.isFinite(parsed)) throw mathError('BASE-N overflow');
  if (base === 'DEC' && (parsed > 2147483647 || parsed < -2147483648)) {
    throw mathError('BASE-N 32-bit overflow');
  }
  if (base !== 'DEC' && parsed > 0xffffffff) {
    throw mathError('BASE-N 32-bit overflow');
  }
  return parsed | 0;
}

/** Evaluate a BASE-N expression string with signed 32-bit two's-complement semantics */
export function evaluateBaseNExpression(expr: string, base: NumberBase, ans = 0): number {
  // Tokenize specifically for BASE-N
  const tokens: Array<{ t: 'NUM' | 'OP' | 'LP' | 'RP' | 'UNARY'; v: string }> = [];
  let i = 0;
  const s = expr.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\(-\)/g, 'NEGOP');
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (s.startsWith('XNOR', i)) {
      tokens.push({ t: 'OP', v: 'XNOR' });
      i += 4;
      continue;
    }
    if (s.startsWith('XOR', i)) {
      tokens.push({ t: 'OP', v: 'XOR' });
      i += 3;
      continue;
    }
    if (s.startsWith('AND', i)) {
      tokens.push({ t: 'OP', v: 'AND' });
      i += 3;
      continue;
    }
    if (s.startsWith('OR', i)) {
      tokens.push({ t: 'OP', v: 'OR' });
      i += 2;
      continue;
    }
    if (s.startsWith('Not', i)) {
      tokens.push({ t: 'UNARY', v: 'NOT' });
      i += 3;
      continue;
    }
    if (s.startsWith('Neg', i)) {
      tokens.push({ t: 'UNARY', v: 'NEG' });
      i += 3;
      continue;
    }
    if (s.startsWith('NEGOP', i)) {
      tokens.push({ t: 'UNARY', v: 'NEG' });
      i += 5;
      continue;
    }
    if (s.startsWith('Ans', i)) {
      tokens.push({ t: 'NUM', v: formatBaseN(ans, base) });
      i += 3;
      continue;
    }
    if (ch === '(') {
      tokens.push({ t: 'LP', v: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ t: 'RP', v: ')' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ t: 'OP', v: ch });
      i++;
      continue;
    }
    if (/[0-9A-Fa-f]/.test(ch)) {
      const start = i;
      while (i < s.length && /[0-9A-Fa-f]/.test(s[i])) i++;
      const lit = s.slice(start, i);
      // Validate against active base
      parseBaseNLiteral(lit, base);
      tokens.push({ t: 'NUM', v: lit });
      continue;
    }
    throw syntaxError(`Invalid BASE-N symbol '${ch}'`);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  const bp = (op: string): [number, number] | null => {
    switch (op) {
      case 'OR':
      case 'XOR':
      case 'XNOR':
        return [10, 11];
      case 'AND':
        return [20, 21];
      case '+':
      case '-':
        return [30, 31];
      case '*':
      case '/':
        return [40, 41];
      default:
        return null;
    }
  };

  const parseE = (minBp: number): number => {
    const tok = next();
    if (!tok) throw syntaxError('Unexpected end');
    let left: number;
    if (tok.t === 'NUM') {
      left = parseBaseNLiteral(tok.v, base);
    } else if (tok.t === 'LP') {
      left = parseE(0);
      if (peek()?.t === 'RP') next();
    } else if (tok.t === 'UNARY' && tok.v === 'NOT') {
      left = ~parseE(50) | 0;
    } else if (tok.t === 'UNARY' && tok.v === 'NEG') {
      left = -parseE(50) | 0;
    } else if (tok.t === 'OP' && tok.v === '-') {
      left = -parseE(50) | 0;
    } else if (tok.t === 'OP' && tok.v === '+') {
      left = parseE(50) | 0;
    } else {
      throw syntaxError(`Unexpected '${tok.v}'`);
    }

    while (pos < tokens.length) {
      const opTok = peek();
      if (!opTok || opTok.t !== 'OP') break;
      const p = bp(opTok.v);
      if (!p || p[0] < minBp) break;
      next();
      const right = parseE(p[1]);
      switch (opTok.v) {
        case '+':
          left = (left + right) | 0;
          break;
        case '-':
          left = (left - right) | 0;
          break;
        case '*':
          left = Math.imul(left, right) | 0;
          break;
        case '/':
          if (right === 0) throw mathError('Division by zero');
          left = Math.trunc(left / right) | 0;
          break;
        case 'AND':
          left = (left & right) | 0;
          break;
        case 'OR':
          left = (left | right) | 0;
          break;
        case 'XOR':
          left = (left ^ right) | 0;
          break;
        case 'XNOR':
          left = ~(left ^ right) | 0;
          break;
      }
    }
    return left | 0;
  };

  if (tokens.length === 0) throw syntaxError('Empty BASE-N expression');
  const result = parseE(0);
  if (pos < tokens.length) throw syntaxError('Trailing tokens in BASE-N');
  return result | 0;
}

export function baseBitwiseNot(v: number): number {
  return ~toInt32(v) | 0;
}

export function baseBitwiseNeg(v: number): number {
  return (-toInt32(v)) | 0;
}
