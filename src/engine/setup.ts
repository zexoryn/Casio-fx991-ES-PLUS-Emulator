import { SetupConfig } from './modes';

export const DEFAULT_SETUP: SetupConfig = {
  ioMode: 'MthIO',
  angleUnit: 'Deg',
  displayFormat: 'Norm',
  fixDigits: 3,
  sciDigits: 3,
  normType: 1,
  fractionDisplay: 'd/c',
  complexDisplay: 'a+bi',
  statFreq: false,
  decimalSeparator: 'Dot',
  contrast: 5,
};

export function clampContrast(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SETUP.contrast;
  return Math.max(1, Math.min(10, Math.round(value)));
}

export function validateSetup(partial: Partial<SetupConfig>): SetupConfig {
  const s: SetupConfig = { ...DEFAULT_SETUP, ...partial };
  if (s.ioMode !== 'MthIO' && s.ioMode !== 'LineIO') s.ioMode = 'MthIO';
  if (s.angleUnit !== 'Deg' && s.angleUnit !== 'Rad' && s.angleUnit !== 'Gra') s.angleUnit = 'Deg';
  if (s.displayFormat !== 'Fix' && s.displayFormat !== 'Sci' && s.displayFormat !== 'Norm') {
    s.displayFormat = 'Norm';
  }
  s.fixDigits = Math.max(0, Math.min(9, Math.floor(Number(s.fixDigits) || 0)));
  s.sciDigits = Math.max(0, Math.min(9, Math.floor(Number(s.sciDigits) || 0)));
  s.normType = s.normType === 2 ? 2 : 1;
  s.fractionDisplay = s.fractionDisplay === 'ab/c' ? 'ab/c' : 'd/c';
  s.complexDisplay = s.complexDisplay === 'r∠θ' ? 'r∠θ' : 'a+bi';
  s.statFreq = Boolean(s.statFreq);
  s.decimalSeparator = s.decimalSeparator === 'Comma' ? 'Comma' : 'Dot';
  s.contrast = clampContrast(s.contrast);
  return s;
}
