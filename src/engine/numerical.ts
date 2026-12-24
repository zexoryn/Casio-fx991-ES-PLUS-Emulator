import { AngleUnit, SetupConfig } from './modes';
import { mathError } from './errors';
import { isInteger, isNonNegativeInteger, sanitizeZero } from '../utils/validation';

export const CALC_MAX_ABS = 9.99999999999999e99;

export function checkOverflow(x: number): number {
  if (!Number.isFinite(x) || Math.abs(x) > CALC_MAX_ABS) {
    throw mathError('Value out of calculation range');
  }
  return x === 0 ? 0 : x;
}

export function toRadians(angle: number, unit: AngleUnit): number {
  if (unit === 'Rad') return angle;
  if (unit === 'Deg') return (angle * Math.PI) / 180;
  return (angle * Math.PI) / 200;
}

export function fromRadians(rad: number, unit: AngleUnit): number {
  if (unit === 'Rad') return sanitizeZero(rad);
  if (unit === 'Deg') return sanitizeZero((rad * 180) / Math.PI);
  return sanitizeZero((rad * 200) / Math.PI);
}

export function trigSin(x: number, unit: AngleUnit): number {
  if (unit === 'Deg') {
    const m = ((x % 360) + 360) % 360;
    if (m === 0 || m === 180) return 0;
    if (m === 90) return 1;
    if (m === 270) return -1;
  } else if (unit === 'Gra') {
    const m = ((x % 400) + 400) % 400;
    if (m === 0 || m === 200) return 0;
    if (m === 100) return 1;
    if (m === 300) return -1;
  }
  return sanitizeZero(Math.sin(toRadians(x, unit)));
}

export function trigCos(x: number, unit: AngleUnit): number {
  if (unit === 'Deg') {
    const m = ((x % 360) + 360) % 360;
    if (m === 90 || m === 270) return 0;
    if (m === 0) return 1;
    if (m === 180) return -1;
  } else if (unit === 'Gra') {
    const m = ((x % 400) + 400) % 400;
    if (m === 100 || m === 300) return 0;
    if (m === 0) return 1;
    if (m === 200) return -1;
  }
  return sanitizeZero(Math.cos(toRadians(x, unit)));
}

export function trigTan(x: number, unit: AngleUnit): number {
  if (unit === 'Deg') {
    const m = ((x % 360) + 360) % 360;
    if (Math.abs(m - 90) < 1e-13 || Math.abs(m - 270) < 1e-13) {
      throw mathError('tan undefined');
    }
    if (m === 0 || m === 180) return 0;
    if (m === 45 || m === 225) return 1;
    if (m === 135 || m === 315) return -1;
  } else if (unit === 'Gra') {
    const m = ((x % 400) + 400) % 400;
    if (Math.abs(m - 100) < 1e-13 || Math.abs(m - 300) < 1e-13) {
      throw mathError('tan undefined');
    }
    if (m === 0 || m === 200) return 0;
  } else {
    const cosVal = Math.cos(x);
    if (Math.abs(cosVal) < 1e-15) throw mathError('tan undefined');
  }
  return checkOverflow(Math.tan(toRadians(x, unit)));
}

export function trigAsin(x: number, unit: AngleUnit): number {
  if (x < -1 || x > 1) throw mathError('asin domain error');
  return fromRadians(Math.asin(x), unit);
}

export function trigAcos(x: number, unit: AngleUnit): number {
  if (x < -1 || x > 1) throw mathError('acos domain error');
  return fromRadians(Math.acos(x), unit);
}

export function trigAtan(x: number, unit: AngleUnit): number {
  return fromRadians(Math.atan(x), unit);
}

export function realLog10(x: number): number {
  if (x <= 0) throw mathError('log domain error');
  return checkOverflow(Math.log10(x));
}

export function realLn(x: number): number {
  if (x <= 0) throw mathError('ln domain error');
  return checkOverflow(Math.log(x));
}

export function realLogBase(base: number, x: number): number {
  if (base <= 0 || base === 1 || x <= 0) throw mathError('log base domain error');
  return checkOverflow(Math.log(x) / Math.log(base));
}

/** Factorial valid for non-negative integers 0..69 (ES PLUS max is 69!) */
export function factorial(n: number): number {
  if (!isNonNegativeInteger(n)) throw mathError('Factorial requires non-negative integer');
  const k = Math.round(n);
  if (k > 69) throw mathError('Factorial overflow (>69!)');
  let res = 1;
  for (let i = 2; i <= k; i++) {
    res *= i;
  }
  return checkOverflow(res);
}

export function permutation(n: number, r: number): number {
  if (!isNonNegativeInteger(n) || !isNonNegativeInteger(r)) {
    throw mathError('nPr requires non-negative integers');
  }
  const ni = Math.round(n);
  const ri = Math.round(r);
  if (ri > ni) throw mathError('r must be <= n');
  if (ni > 170) throw mathError('Overflow');
  let res = 1;
  for (let i = 0; i < ri; i++) {
    res *= ni - i;
    if (!Number.isFinite(res) || Math.abs(res) > CALC_MAX_ABS) {
      throw mathError('Overflow');
    }
  }
  return res;
}

export function combination(n: number, r: number): number {
  if (!isNonNegativeInteger(n) || !isNonNegativeInteger(r)) {
    throw mathError('nCr requires non-negative integers');
  }
  const ni = Math.round(n);
  let ri = Math.round(r);
  if (ri > ni) throw mathError('r must be <= n');
  ri = Math.min(ri, ni - ri);
  let res = 1;
  for (let i = 1; i <= ri; i++) {
    res = (res * (ni - ri + i)) / i;
    if (!Number.isFinite(res) || Math.abs(res) > CALC_MAX_ABS) {
      throw mathError('Overflow');
    }
  }
  return Math.round(res);
}

export function nthRoot(n: number, x: number): number {
  if (n === 0) throw mathError('0th root undefined');
  if (x === 0) {
    if (n < 0) throw mathError('Division by zero');
    return 0;
  }
  if (x < 0) {
    if (isInteger(n) && Math.abs(Math.round(n)) % 2 === 1) {
      return -Math.pow(-x, 1 / Math.round(n));
    }
    throw mathError('Even root of negative number');
  }
  return checkOverflow(Math.pow(x, 1 / n));
}

export function realPow(base: number, exp: number): number {
  if (base === 0 && exp <= 0) throw mathError('Invalid power of zero');
  if (base < 0 && !isInteger(exp)) throw mathError('Negative base with fractional exponent');
  return checkOverflow(Math.pow(base, exp));
}

export function convertPol(x: number, y: number, unit: AngleUnit): { r: number; theta: number } {
  const r = checkOverflow(Math.hypot(x, y));
  const theta = r === 0 ? 0 : fromRadians(Math.atan2(y, x), unit);
  return { r, theta };
}

export function convertRec(r: number, theta: number, unit: AngleUnit): { x: number; y: number } {
  if (r < 0) throw mathError('Radius must be non-negative');
  const rad = toRadians(theta, unit);
  return {
    x: checkOverflow(r * Math.cos(rad)),
    y: checkOverflow(r * Math.sin(rad)),
  };
}

export function dmsToDecimal(deg: number, min: number, sec: number): number {
  const sign = deg < 0 || Object.is(deg, -0) ? -1 : 1;
  return checkOverflow(sign * (Math.abs(deg) + Math.abs(min) / 60 + Math.abs(sec) / 3600));
}

export function decimalToDms(val: number): { deg: number; min: number; sec: number; neg: boolean } {
  const neg = val < 0;
  const abs = Math.abs(val);
  const deg = Math.floor(abs + 1e-12);
  const remMin = (abs - deg) * 60;
  const min = Math.floor(remMin + 1e-10);
  let sec = (remMin - min) * 60;
  sec = Math.round(sec * 100) / 100;
  if (sec >= 60) {
    return { deg: deg + (min + 1 >= 60 ? 1 : 0), min: (min + 1) % 60, sec: 0, neg };
  }
  return { deg, min, sec: Math.max(0, sec), neg };
}

export function randomFloat(): number {
  // Casio Ran# generates 0.000 to 0.999 in steps of 0.001
  return Math.floor(Math.random() * 1000) / 1000;
}

export function randomInt(a: number, b: number): number {
  if (!isInteger(a) || !isInteger(b)) throw mathError('RanInt requires integers');
  const min = Math.min(Math.round(a), Math.round(b));
  const max = Math.max(Math.round(a), Math.round(b));
  if (max - min > 1e10) throw mathError('Range too large');
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function applyRnd(val: number, setup: SetupConfig): number {
  if (setup.displayFormat === 'Fix') {
    const f = Math.pow(10, setup.fixDigits);
    return sanitizeZero(Math.round(val * f) / f);
  }
  if (setup.displayFormat === 'Sci') {
    const sig = setup.sciDigits === 0 ? 10 : setup.sciDigits;
    if (val === 0) return 0;
    return Number(val.toPrecision(sig));
  }
  if (val === 0) return 0;
  return Number(val.toPrecision(10));
}

export function drgConvert(val: number, fromUnit: AngleUnit, toUnit: AngleUnit): number {
  return fromRadians(toRadians(val, fromUnit), toUnit);
}
