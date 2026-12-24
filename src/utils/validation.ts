export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isNonNegativeInteger(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && Math.abs(value - Math.round(value)) < 1e-12;
}

export function isInteger(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value - Math.round(value)) < 1e-12;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function sanitizeZero(val: number, threshold = 1e-14): number {
  if (!Number.isFinite(val)) return val;
  if (Object.is(val, -0) || Math.abs(val) < threshold) return 0;
  return val;
}

export function isValidBaseDigit(char: string, base: 'DEC' | 'HEX' | 'BIN' | 'OCT'): boolean {
  const c = char.toUpperCase();
  switch (base) {
    case 'BIN':
      return c === '0' || c === '1';
    case 'OCT':
      return /^[0-7]$/.test(c);
    case 'DEC':
      return /^[0-9]$/.test(c);
    case 'HEX':
      return /^[0-9A-F]$/.test(c);
  }
}
