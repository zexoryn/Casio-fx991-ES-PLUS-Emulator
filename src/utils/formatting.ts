import { DecimalSeparator } from '../engine/modes';

export function applyDecimalSeparator(text: string, sep: DecimalSeparator): string {
  if (sep === 'Comma') {
    return text.replace(/\./g, ',');
  }
  return text;
}

export function padCode(num: number): string {
  return String(num).padStart(2, '0');
}

export function trimTrailingZeros(str: string): string {
  if (!str.includes('.')) return str;
  return str.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
}

export function formatShortNumber(val: number, maxDigits = 10): string {
  if (!Number.isFinite(val)) return 'ERROR';
  const cleaned = val === 0 ? 0 : val;
  if (cleaned === 0) return '0';
  const abs = Math.abs(cleaned);
  if (abs >= 1e10 || abs < 1e-9) {
    return cleaned.toExponential(Math.max(1, maxDigits - 4)).replace(/\.?0+e/, 'e');
  }
  return trimTrailingZeros(cleaned.toPrecision(maxDigits));
}
