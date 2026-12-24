import { AngleUnit } from './modes';
import { ComplexValue } from './memory';
import { mathError } from './errors';
import { sanitizeZero } from '../utils/validation';

export function cMake(re: number, im = 0): ComplexValue {
  return { re: re === 0 ? 0 : re, im: im === 0 ? 0 : im };
}

export function cIsReal(z: ComplexValue, tol = 1e-12): boolean {
  return Math.abs(z.im) <= tol * Math.max(1, Math.abs(z.re));
}

export function cIsZero(z: ComplexValue, tol = 0): boolean {
  return Math.abs(z.re) <= tol && Math.abs(z.im) <= tol;
}

export function cAdd(a: ComplexValue, b: ComplexValue): ComplexValue {
  return cMake(a.re + b.re, a.im + b.im);
}

export function cSub(a: ComplexValue, b: ComplexValue): ComplexValue {
  return cMake(a.re - b.re, a.im - b.im);
}

export function cMul(a: ComplexValue, b: ComplexValue): ComplexValue {
  return cMake(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}

export function cDiv(a: ComplexValue, b: ComplexValue): ComplexValue {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0 || !Number.isFinite(denom)) {
    // Smith's formula to prevent overflow
    if (Math.abs(b.re) === 0 && Math.abs(b.im) === 0) {
      throw mathError('Division by zero');
    }
    if (Math.abs(b.re) >= Math.abs(b.im)) {
      const r = b.im / b.re;
      const d = b.re + b.im * r;
      return cMake((a.re + a.im * r) / d, (a.im - a.re * r) / d);
    } else {
      const r = b.re / b.im;
      const d = b.im + b.re * r;
      return cMake((a.re * r + a.im) / d, (a.im * r - a.re) / d);
    }
  }
  return cMake((a.re * b.re + a.im * b.im) / denom, (a.im * b.re - a.re * b.im) / denom);
}

export function cNeg(z: ComplexValue): ComplexValue {
  return cMake(-z.re, -z.im);
}

export function cConj(z: ComplexValue): ComplexValue {
  return cMake(z.re, -z.im);
}

export function cAbs(z: ComplexValue): number {
  const m = Math.hypot(z.re, z.im);
  return m === 0 ? 0 : m;
}

export function cArgRad(z: ComplexValue): number {
  if (cIsZero(z)) throw mathError('Argument of zero is undefined');
  return sanitizeZero(Math.atan2(z.im, z.re));
}

export function cArg(z: ComplexValue, unit: AngleUnit): number {
  const rad = cArgRad(z);
  if (unit === 'Rad') return rad;
  if (unit === 'Deg') return sanitizeZero((rad * 180) / Math.PI);
  return sanitizeZero((rad * 200) / Math.PI);
}

export function cFromPolar(r: number, angle: number, unit: AngleUnit): ComplexValue {
  const rad =
    unit === 'Rad' ? angle : unit === 'Deg' ? (angle * Math.PI) / 180 : (angle * Math.PI) / 200;
  return cMake(r * Math.cos(rad), r * Math.sin(rad));
}

export function cExp(z: ComplexValue): ComplexValue {
  const er = Math.exp(z.re);
  if (!Number.isFinite(er)) throw mathError('Overflow');
  return cMake(er * Math.cos(z.im), er * Math.sin(z.im));
}

export function cLn(z: ComplexValue): ComplexValue {
  if (cIsZero(z)) throw mathError('Logarithm of zero');
  return cMake(Math.log(Math.hypot(z.re, z.im)), Math.atan2(z.im, z.re));
}

export function cSqrt(z: ComplexValue): ComplexValue {
  const r = Math.hypot(z.re, z.im);
  if (r === 0) return cMake(0, 0);
  if (z.im === 0 && z.re > 0) return cMake(Math.sqrt(z.re), 0);
  if (z.im === 0 && z.re < 0) return cMake(0, Math.sqrt(-z.re));
  const re = Math.sqrt((r + z.re) / 2);
  const imSign = z.im < 0 ? -1 : 1;
  const im = imSign * Math.sqrt((r - z.re) / 2);
  return cMake(re, im);
}

export function cPow(base: ComplexValue, exp: ComplexValue): ComplexValue {
  if (cIsZero(base)) {
    if (cIsZero(exp)) return cMake(1, 0); // 0^0 handled elsewhere as Math ERROR when needed
    if (exp.re > 0 && exp.im === 0) return cMake(0, 0);
    throw mathError('Zero to non-positive power');
  }
  // Exact integer power for accuracy
  if (cIsReal(exp) && Number.isInteger(exp.re) && Math.abs(exp.re) <= 256) {
    let n = Math.round(exp.re);
    let b = base;
    if (n < 0) {
      b = cDiv(cMake(1, 0), b);
      n = -n;
    }
    let result = cMake(1, 0);
    while (n > 0) {
      if (n & 1) result = cMul(result, b);
      b = cMul(b, b);
      n >>= 1;
    }
    return result;
  }
  return cExp(cMul(exp, cLn(base)));
}

export function cSin(z: ComplexValue): ComplexValue {
  return cMake(Math.sin(z.re) * Math.cosh(z.im), Math.cos(z.re) * Math.sinh(z.im));
}

export function cCos(z: ComplexValue): ComplexValue {
  return cMake(Math.cos(z.re) * Math.cosh(z.im), -Math.sin(z.re) * Math.sinh(z.im));
}

export function cTan(z: ComplexValue): ComplexValue {
  return cDiv(cSin(z), cCos(z));
}

export function cSinh(z: ComplexValue): ComplexValue {
  return cMake(Math.sinh(z.re) * Math.cos(z.im), Math.cosh(z.re) * Math.sin(z.im));
}

export function cCosh(z: ComplexValue): ComplexValue {
  return cMake(Math.cosh(z.re) * Math.cos(z.im), Math.sinh(z.re) * Math.sin(z.im));
}

export function cTanh(z: ComplexValue): ComplexValue {
  return cDiv(cSinh(z), cCosh(z));
}

export function cLog10(z: ComplexValue): ComplexValue {
  const ln = cLn(z);
  const inv = 1 / Math.LN10;
  return cMake(ln.re * inv, ln.im * inv);
}

export function cToString(z: ComplexValue): string {
  const r = sanitizeZero(z.re);
  const i = sanitizeZero(z.im);
  if (i === 0) return String(r);
  if (r === 0) {
    if (i === 1) return 'i';
    if (i === -1) return '-i';
    return `${i}i`;
  }
  const absI = Math.abs(i);
  const sign = i < 0 ? '-' : '+';
  const imStr = absI === 1 ? 'i' : `${absI}i`;
  return `${r}${sign}${imStr}`;
}
