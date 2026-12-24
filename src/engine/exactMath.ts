import { AngleUnit } from './modes';
import { mathError } from './errors';

/** Exact rational number reduced to lowest terms with denominator > 0 */
export interface Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

/** Exact symbolic scalar:
 *  Represents a rational multiple of √radicand · π^piPow (where piPow is 0 or 1),
 *  or a sum of two rational-sqrt terms (e.g. (a√b + c√d)/e) for common trig values like sin(15°).
 */
export interface RadicalTerm {
  readonly coeff: Rational;
  readonly radicand: bigint; // positive square-free bigint; 1n means pure rational
}

export interface ExactValue {
  readonly kind: 'rational' | 'radical' | 'pi' | 'radical_sum';
  readonly rational: Rational; // used directly when kind === 'rational' or as π coeff when kind === 'pi'
  readonly terms?: readonly RadicalTerm[]; // used when kind === 'radical' | 'radical_sum'
  readonly piPow?: 0 | 1;
}

export const ZERO_RAT: Rational = { numerator: 0n, denominator: 1n };
export const ONE_RAT: Rational = { numerator: 1n, denominator: 1n };

export function bigAbs(n: bigint): bigint {
  return n < 0n ? -n : n;
}

export function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function bigLcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return (bigAbs(a) / bigGcd(a, b)) * bigAbs(b);
}

export function makeRational(num: bigint, den: bigint = 1n): Rational {
  if (den === 0n) {
    throw mathError('Division by zero');
  }
  if (num === 0n) {
    return ZERO_RAT;
  }
  const sign = den < 0n ? -1n : 1n;
  const n = num * sign;
  const d = den * sign;
  const g = bigGcd(n, d);
  return { numerator: n / g, denominator: d / g };
}

export function ratFromNumber(x: number): Rational | null {
  if (!Number.isFinite(x)) return null;
  if (Math.abs(x) < 1e-14) return ZERO_RAT;
  if (Number.isInteger(x) && Math.abs(x) <= 1e15) {
    return makeRational(BigInt(Math.round(x)), 1n);
  }
  // Try exact decimal parsing first if short
  const s = x.toString();
  if (!s.includes('e') && !s.includes('E')) {
    const parts = s.split('.');
    if (parts.length === 2 && parts[1].length <= 10) {
      const decLen = parts[1].length;
      const den = 10n ** BigInt(decLen);
      const num = BigInt(parts[0] + parts[1]);
      return makeRational(num, den);
    }
  }
  // Continued fraction approximation with strict tolerance for exact recovery
  const sign = x < 0 ? -1n : 1n;
  const target = Math.abs(x);
  if (target > 1e12 || target < 1e-10) return null;

  let h1 = 1n;
  let h0 = 0n;
  let k1 = 0n;
  let k0 = 1n;
  let b = target;
  for (let i = 0; i < 24; i++) {
    const a = BigInt(Math.floor(b));
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > 10000n || h2 > 10000000000n) break;
    const approx = Number(h2) / Number(k2);
    if (Math.abs(approx - target) <= 1e-12 * Math.max(1, target)) {
      return makeRational(sign * h2, k2);
    }
    const frac = b - Number(a);
    if (Math.abs(frac) < 1e-12) break;
    b = 1 / frac;
    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;
  }
  return null;
}

export function ratFromDecimalString(str: string): Rational | null {
  const cleaned = str.trim().replace(',', '.');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) return null;
  let sign = 1n;
  let body = cleaned;
  if (body.startsWith('+')) body = body.slice(1);
  else if (body.startsWith('-')) {
    sign = -1n;
    body = body.slice(1);
  }
  const [mantissa, expStr] = body.split(/[eE]/);
  const exp = expStr ? parseInt(expStr, 10) : 0;
  if (!Number.isFinite(exp) || Math.abs(exp) > 100) return null;
  const dotIdx = mantissa.indexOf('.');
  let digits = mantissa;
  let fracLen = 0;
  if (dotIdx >= 0) {
    digits = mantissa.slice(0, dotIdx) + mantissa.slice(dotIdx + 1);
    fracLen = mantissa.length - dotIdx - 1;
  }
  digits = digits.replace(/^0+/, '') || '0';
  const numVal = BigInt(digits);
  if (numVal === 0n) return ZERO_RAT;
  const shift = exp - fracLen;
  if (shift >= 0) {
    if (shift > 100) return null;
    return makeRational(sign * numVal * 10n ** BigInt(shift), 1n);
  }
  if (-shift > 100) return null;
  return makeRational(sign * numVal, 10n ** BigInt(-shift));
}

export function ratToNumber(r: Rational): number {
  const n = Number(r.numerator);
  const d = Number(r.denominator);
  if (Number.isFinite(n) && Number.isFinite(d) && d !== 0) {
    return n / d;
  }
  // Fallback for huge BigInts
  const neg = (r.numerator < 0n) !== (r.denominator < 0n);
  const an = bigAbs(r.numerator).toString();
  const ad = bigAbs(r.denominator).toString();
  const scale = an.length - ad.length;
  const nLead = Number(an.slice(0, 15));
  const dLead = Number(ad.slice(0, 15));
  const pow = scale - (Math.min(an.length, 15) - Math.min(ad.length, 15));
  return (neg ? -1 : 1) * (nLead / dLead) * Math.pow(10, pow);
}

export function ratAdd(a: Rational, b: Rational): Rational {
  return makeRational(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
}

export function ratSub(a: Rational, b: Rational): Rational {
  return makeRational(a.numerator * b.denominator - b.numerator * a.denominator, a.denominator * b.denominator);
}

export function ratMul(a: Rational, b: Rational): Rational {
  return makeRational(a.numerator * b.numerator, a.denominator * b.denominator);
}

export function ratDiv(a: Rational, b: Rational): Rational {
  if (b.numerator === 0n) throw mathError('Division by zero');
  return makeRational(a.numerator * b.denominator, a.denominator * b.numerator);
}

export function ratNeg(a: Rational): Rational {
  return { numerator: -a.numerator, denominator: a.denominator };
}

export function ratPowInt(a: Rational, exp: number): Rational | null {
  if (!Number.isInteger(exp) || Math.abs(exp) > 64) return null;
  if (exp === 0) {
    if (a.numerator === 0n) return ONE_RAT;
    return ONE_RAT;
  }
  if (exp < 0) {
    if (a.numerator === 0n) throw mathError('Division by zero');
    return ratPowInt(makeRational(a.denominator, a.numerator), -exp);
  }
  const e = BigInt(exp);
  const num = a.numerator ** e;
  const den = a.denominator ** e;
  if (num.toString().length > 40 || den.toString().length > 40) return null;
  return makeRational(num, den);
}

export function ratIsZero(a: Rational): boolean {
  return a.numerator === 0n;
}

export function ratIsInteger(a: Rational): boolean {
  return a.denominator === 1n;
}

export function ratIsOne(a: Rational): boolean {
  return a.numerator === 1n && a.denominator === 1n;
}

export function ratIsNegOne(a: Rational): boolean {
  return a.numerator === -1n && a.denominator === 1n;
}

export function ratEquals(a: Rational, b: Rational): boolean {
  return a.numerator === b.numerator && a.denominator === b.denominator;
}

/** Integer square root for non-negative bigint */
export function bigIntSqrt(n: bigint): bigint {
  if (n < 0n) throw mathError('Square root of negative integer');
  if (n < 2n) return n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}

/** Factor n > 0 into outside^2 * inside where inside is square-free (bounded for performance) */
export function simplifySquareRoot(n: bigint): { outside: bigint; inside: bigint } {
  if (n < 0n) throw mathError('Negative radicand');
  if (n === 0n) return { outside: 0n, inside: 1n };
  if (n === 1n) return { outside: 1n, inside: 1n };
  const exact = bigIntSqrt(n);
  if (exact * exact === n) {
    return { outside: exact, inside: 1n };
  }
  // Only factor numbers up to 10^12 to keep execution instant
  if (n > 1000000000000n) {
    return { outside: 1n, inside: n };
  }
  let outside = 1n;
  let inside = n;
  while (inside % 4n === 0n) {
    outside *= 2n;
    inside /= 4n;
  }
  let d = 3n;
  while (d * d <= inside && d <= 100000n) {
    const d2 = d * d;
    while (inside % d2 === 0n) {
      outside *= d;
      inside /= d2;
    }
    d += 2n;
  }
  return { outside, inside };
}

export function exactFromRational(r: Rational): ExactValue {
  return { kind: 'rational', rational: r, piPow: 0 };
}

export function exactFromPi(coeff: Rational): ExactValue {
  if (ratIsZero(coeff)) return exactFromRational(ZERO_RAT);
  return { kind: 'pi', rational: coeff, piPow: 1 };
}

export function exactFromTerms(terms: RadicalTerm[]): ExactValue | null {
  // Combine like radicands
  const map = new Map<string, { rad: bigint; coeff: Rational }>();
  for (const t of terms) {
    if (ratIsZero(t.coeff)) continue;
    const { outside, inside } = simplifySquareRoot(t.radicand);
    const scaled = ratMul(t.coeff, makeRational(outside, 1n));
    const key = inside.toString();
    const prev = map.get(key);
    if (prev) {
      const sum = ratAdd(prev.coeff, scaled);
      if (ratIsZero(sum)) map.delete(key);
      else map.set(key, { rad: inside, coeff: sum });
    } else {
      map.set(key, { rad: inside, coeff: scaled });
    }
  }
  const merged = Array.from(map.values())
    .sort((a, b) => (a.rad < b.rad ? -1 : a.rad > b.rad ? 1 : 0))
    .map((e) => ({ coeff: e.coeff, radicand: e.rad }));

  if (merged.length === 0) return exactFromRational(ZERO_RAT);
  if (merged.length === 1 && merged[0].radicand === 1n) {
    return exactFromRational(merged[0].coeff);
  }
  if (merged.length === 1) {
    return { kind: 'radical', rational: ZERO_RAT, terms: merged, piPow: 0 };
  }
  if (merged.length <= 2) {
    return { kind: 'radical_sum', rational: ZERO_RAT, terms: merged, piPow: 0 };
  }
  return null;
}

export function exactSqrtRational(r: Rational): ExactValue | null {
  if (r.numerator < 0n) return null;
  if (r.numerator === 0n) return exactFromRational(ZERO_RAT);
  // √(n/d) = √(n*d) / d
  const prod = r.numerator * r.denominator;
  if (prod > 1000000000000n) return null;
  const { outside, inside } = simplifySquareRoot(prod);
  const coeff = makeRational(outside, r.denominator);
  if (inside === 1n) return exactFromRational(coeff);
  return {
    kind: 'radical',
    rational: ZERO_RAT,
    terms: [{ coeff, radicand: inside }],
    piPow: 0,
  };
}

export function exactToNumber(ev: ExactValue): number {
  if (ev.kind === 'rational') return ratToNumber(ev.rational);
  if (ev.kind === 'pi') return ratToNumber(ev.rational) * Math.PI;
  if (ev.terms) {
    let acc = 0;
    for (const t of ev.terms) {
      acc += ratToNumber(t.coeff) * Math.sqrt(Number(t.radicand));
    }
    return acc;
  }
  return NaN;
}

export function exactAdd(a: ExactValue, b: ExactValue): ExactValue | null {
  if (a.kind === 'rational' && b.kind === 'rational') {
    return exactFromRational(ratAdd(a.rational, b.rational));
  }
  if (a.kind === 'pi' && b.kind === 'pi') {
    return exactFromPi(ratAdd(a.rational, b.rational));
  }
  if ((a.kind === 'pi' && b.kind === 'rational' && ratIsZero(b.rational))) return a;
  if ((b.kind === 'pi' && a.kind === 'rational' && ratIsZero(a.rational))) return b;
  const aTerms = toRadicalTerms(a);
  const bTerms = toRadicalTerms(b);
  if (aTerms && bTerms) {
    return exactFromTerms([...aTerms, ...bTerms]);
  }
  return null;
}

export function exactSub(a: ExactValue, b: ExactValue): ExactValue | null {
  const negB = exactNeg(b);
  return exactAdd(a, negB);
}

export function exactNeg(a: ExactValue): ExactValue {
  if (a.kind === 'rational') return exactFromRational(ratNeg(a.rational));
  if (a.kind === 'pi') return exactFromPi(ratNeg(a.rational));
  if (a.terms) {
    return {
      ...a,
      terms: a.terms.map((t) => ({ coeff: ratNeg(t.coeff), radicand: t.radicand })),
    };
  }
  return a;
}

export function exactMul(a: ExactValue, b: ExactValue): ExactValue | null {
  if (a.kind === 'rational' && b.kind === 'rational') {
    return exactFromRational(ratMul(a.rational, b.rational));
  }
  if (a.kind === 'pi' && b.kind === 'rational') {
    return exactFromPi(ratMul(a.rational, b.rational));
  }
  if (a.kind === 'rational' && b.kind === 'pi') {
    return exactFromPi(ratMul(a.rational, b.rational));
  }
  if (a.kind === 'pi' && b.kind === 'pi') return null; // π² fallback to decimal
  const aTerms = toRadicalTerms(a);
  const bTerms = toRadicalTerms(b);
  if (aTerms && bTerms) {
    const prodTerms: RadicalTerm[] = [];
    for (const ta of aTerms) {
      for (const tb of bTerms) {
        prodTerms.push({
          coeff: ratMul(ta.coeff, tb.coeff),
          radicand: ta.radicand * tb.radicand,
        });
      }
    }
    return exactFromTerms(prodTerms);
  }
  return null;
}

export function exactDiv(a: ExactValue, b: ExactValue): ExactValue | null {
  if (b.kind === 'rational') {
    if (ratIsZero(b.rational)) throw mathError('Division by zero');
    if (a.kind === 'rational') return exactFromRational(ratDiv(a.rational, b.rational));
    if (a.kind === 'pi') return exactFromPi(ratDiv(a.rational, b.rational));
    if (a.terms) {
      return exactFromTerms(a.terms.map((t) => ({ coeff: ratDiv(t.coeff, b.rational), radicand: t.radicand })));
    }
  }
  if (b.kind === 'pi' && a.kind === 'pi') {
    if (ratIsZero(b.rational)) throw mathError('Division by zero');
    return exactFromRational(ratDiv(a.rational, b.rational));
  }
  // Rationalize single radical denominator: a / (c√d) = (a√d) / (c*d)
  if (b.kind === 'radical' && b.terms && b.terms.length === 1) {
    const tb = b.terms[0];
    if (ratIsZero(tb.coeff)) throw mathError('Division by zero');
    const aTerms = toRadicalTerms(a);
    if (aTerms) {
      const denom = ratMul(tb.coeff, makeRational(tb.radicand, 1n));
      return exactFromTerms(
        aTerms.map((ta) => ({
          coeff: ratDiv(ta.coeff, denom),
          radicand: ta.radicand * tb.radicand,
        })),
      );
    }
  }
  return null;
}

function toRadicalTerms(ev: ExactValue): RadicalTerm[] | null {
  if (ev.kind === 'rational') {
    return ratIsZero(ev.rational) ? [] : [{ coeff: ev.rational, radicand: 1n }];
  }
  if (ev.kind === 'pi') return null;
  if (ev.terms) return [...ev.terms];
  return null;
}

/** Exact format check: keep Casio fx-991ES PLUS readable bounds */
export function isReasonableExact(ev: ExactValue): boolean {
  const MAX_DEN = 10000000n;
  const MAX_NUM = 10000000000n;
  if (ev.kind === 'rational' || ev.kind === 'pi') {
    return bigAbs(ev.rational.numerator) <= MAX_NUM && ev.rational.denominator <= MAX_DEN;
  }
  if (ev.terms) {
    if (ev.terms.length > 2) return false;
    return ev.terms.every(
      (t) =>
        bigAbs(t.coeff.numerator) <= MAX_NUM &&
        t.coeff.denominator <= 10000n &&
        t.radicand <= 1000000n,
    );
  }
  return false;
}

/** Format an ExactValue to linear text (e.g. "5/6", "2√(2)", "π/2") */
export function formatExactLinear(ev: ExactValue, mixed = false): string {
  if (ev.kind === 'rational') {
    const r = ev.rational;
    if (r.denominator === 1n) return r.numerator.toString();
    if (mixed && bigAbs(r.numerator) > r.denominator) {
      const neg = r.numerator < 0n;
      const absN = bigAbs(r.numerator);
      const whole = absN / r.denominator;
      const rem = absN % r.denominator;
      return `${neg ? '-' : ''}${whole}⌋${rem}⌋${r.denominator}`;
    }
    return `${r.numerator}/${r.denominator}`;
  }
  if (ev.kind === 'pi') {
    const r = ev.rational;
    if (ratIsZero(r)) return '0';
    const sign = r.numerator < 0n ? '-' : '';
    const absN = bigAbs(r.numerator);
    const numPart = absN === 1n ? 'π' : `${absN}π`;
    return r.denominator === 1n ? `${sign}${numPart}` : `${sign}${numPart}/${r.denominator}`;
  }
  if (ev.terms && ev.terms.length > 0) {
    // Check common denominator for cleaner Casio style like (√6-√2)/4
    if (ev.terms.length === 2) {
      const lcm = bigLcm(ev.terms[0].coeff.denominator, ev.terms[1].coeff.denominator);
      const parts = ev.terms.map((t, idx) => {
        const num = (t.coeff.numerator * lcm) / t.coeff.denominator;
        const absN = bigAbs(num);
        const radStr = t.radicand === 1n ? '' : `√(${t.radicand})`;
        const mag = t.radicand === 1n ? absN.toString() : absN === 1n ? radStr : `${absN}${radStr}`;
        if (idx === 0) return num < 0n ? `-${mag}` : mag;
        return num < 0n ? `-${mag}` : `+${mag}`;
      });
      if (lcm === 1n) return parts.join('');
      return `(${parts.join('')})/${lcm}`;
    }
    const t = ev.terms[0];
    const sign = t.coeff.numerator < 0n ? '-' : '';
    const absN = bigAbs(t.coeff.numerator);
    const radStr = t.radicand === 1n ? '' : `√(${t.radicand})`;
    const numPart = t.radicand === 1n ? absN.toString() : absN === 1n ? radStr : `${absN}${radStr}`;
    return t.coeff.denominator === 1n ? `${sign}${numPart}` : `${sign}${numPart}/${t.coeff.denominator}`;
  }
  return '';
}

/** Exact trigonometric values for special angles (multiples of 15° / π/12) */
function normalizeDegMod360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  if (Math.abs(d - 360) < 1e-12) d = 0;
  return d;
}

const SQRT2_OVER_2: ExactValue = {
  kind: 'radical',
  rational: ZERO_RAT,
  terms: [{ coeff: makeRational(1n, 2n), radicand: 2n }],
  piPow: 0,
};
const SQRT3_OVER_2: ExactValue = {
  kind: 'radical',
  rational: ZERO_RAT,
  terms: [{ coeff: makeRational(1n, 2n), radicand: 3n }],
  piPow: 0,
};
const SQRT3_OVER_3: ExactValue = {
  kind: 'radical',
  rational: ZERO_RAT,
  terms: [{ coeff: makeRational(1n, 3n), radicand: 3n }],
  piPow: 0,
};
const SQRT3: ExactValue = {
  kind: 'radical',
  rational: ZERO_RAT,
  terms: [{ coeff: ONE_RAT, radicand: 3n }],
  piPow: 0,
};
const SIN_15: ExactValue = {
  kind: 'radical_sum',
  rational: ZERO_RAT,
  terms: [
    { coeff: makeRational(1n, 4n), radicand: 6n },
    { coeff: makeRational(-1n, 4n), radicand: 2n },
  ],
  piPow: 0,
};
const COS_15: ExactValue = {
  kind: 'radical_sum',
  rational: ZERO_RAT,
  terms: [
    { coeff: makeRational(1n, 4n), radicand: 6n },
    { coeff: makeRational(1n, 4n), radicand: 2n },
  ],
  piPow: 0,
};

function exactSinFirstQuad(deg: number): ExactValue | null {
  const rounded = Math.round(deg);
  if (Math.abs(deg - rounded) > 1e-11) return null;
  switch (rounded) {
    case 0:
      return exactFromRational(ZERO_RAT);
    case 15:
      return SIN_15;
    case 30:
      return exactFromRational(makeRational(1n, 2n));
    case 45:
      return SQRT2_OVER_2;
    case 60:
      return SQRT3_OVER_2;
    case 75:
      return COS_15;
    case 90:
      return exactFromRational(ONE_RAT);
    default:
      return null;
  }
}

export function angleToDeg(angle: number, unit: AngleUnit): number {
  if (unit === 'Deg') return angle;
  if (unit === 'Rad') return (angle * 180) / Math.PI;
  return angle * 0.9; // Gra -> Deg
}

export function exactSin(angle: number, unit: AngleUnit): ExactValue | null {
  const deg = normalizeDegMod360(angleToDeg(angle, unit));
  if (deg <= 90 + 1e-11) return exactSinFirstQuad(deg);
  if (deg <= 180 + 1e-11) return exactSinFirstQuad(180 - deg);
  if (deg <= 270 + 1e-11) {
    const v = exactSinFirstQuad(deg - 180);
    return v ? exactNeg(v) : null;
  }
  const v = exactSinFirstQuad(360 - deg);
  return v ? exactNeg(v) : null;
}

export function exactCos(angle: number, unit: AngleUnit): ExactValue | null {
  return exactSin(angle + (unit === 'Deg' ? 90 : unit === 'Rad' ? Math.PI / 2 : 100), unit);
}

export function exactTan(angle: number, unit: AngleUnit): ExactValue | null {
  const deg = normalizeDegMod360(angleToDeg(angle, unit));
  const rounded = Math.round(deg);
  if (Math.abs(deg - rounded) > 1e-11) return null;
  if (rounded === 90 || rounded === 270) {
    throw mathError('Tangent undefined at odd multiples of 90°');
  }
  let q = rounded % 180;
  let neg = false;
  if (q > 90) {
    q = 180 - q;
    neg = true;
  }
  let res: ExactValue | null = null;
  switch (q) {
    case 0:
      res = exactFromRational(ZERO_RAT);
      break;
    case 15:
      res = exactFromTerms([
        { coeff: makeRational(2n, 1n), radicand: 1n },
        { coeff: makeRational(-1n, 1n), radicand: 3n },
      ]);
      break;
    case 30:
      res = SQRT3_OVER_3;
      break;
    case 45:
      res = exactFromRational(ONE_RAT);
      break;
    case 60:
      res = SQRT3;
      break;
    case 75:
      res = exactFromTerms([
        { coeff: makeRational(2n, 1n), radicand: 1n },
        { coeff: makeRational(1n, 1n), radicand: 3n },
      ]);
      break;
    default:
      return null;
  }
  if (!res) return null;
  return neg ? exactNeg(res) : res;
}
