export type CalculatorMode =
  | 'COMP'
  | 'CMPLX'
  | 'STAT'
  | 'BASE-N'
  | 'EQN'
  | 'MATRIX'
  | 'TABLE'
  | 'VECTOR';

export type InputOutputMode = 'MthIO' | 'LineIO';
export type AngleUnit = 'Deg' | 'Rad' | 'Gra';
export type DisplayFormat = 'Fix' | 'Sci' | 'Norm';
export type NormType = 1 | 2;
export type FractionDisplay = 'ab/c' | 'd/c';
export type ComplexDisplay = 'a+bi' | 'r∠θ';
export type DecimalSeparator = 'Dot' | 'Comma';
export type NumberBase = 'DEC' | 'HEX' | 'BIN' | 'OCT';

export type StatType =
  | '1-VAR'
  | 'A+BX'
  | '_+CX2'
  | 'ln X'
  | 'e^X'
  | 'A·B^X'
  | 'A·X^B'
  | '1/X';

export type EquationType =
  | 'SIMUL2'
  | 'SIMUL3'
  | 'QUAD'
  | 'CUBIC';

export interface SetupConfig {
  ioMode: InputOutputMode;
  angleUnit: AngleUnit;
  displayFormat: DisplayFormat;
  fixDigits: number; // 0-9
  sciDigits: number; // 0-9 (0 represents 10 significant digits on ES PLUS)
  normType: NormType; // 1 or 2
  fractionDisplay: FractionDisplay;
  complexDisplay: ComplexDisplay;
  statFreq: boolean;
  decimalSeparator: DecimalSeparator;
  contrast: number; // 1-10, default 5
}

export const MODE_NUMBER_MAP: Record<number, CalculatorMode> = {
  1: 'COMP',
  2: 'CMPLX',
  3: 'STAT',
  4: 'BASE-N',
  5: 'EQN',
  6: 'MATRIX',
  7: 'TABLE',
  8: 'VECTOR',
};

export const MODE_LABELS: Record<CalculatorMode, string> = {
  COMP: 'COMP',
  CMPLX: 'CMPLX',
  STAT: 'STAT',
  'BASE-N': 'BASE-N',
  EQN: 'EQN',
  MATRIX: 'MATRIX',
  TABLE: 'TABLE',
  VECTOR: 'VECTOR',
};

export const STAT_TYPE_LABELS: Record<StatType, string> = {
  '1-VAR': '1-VAR',
  'A+BX': 'A+BX',
  '_+CX2': '_+CX²',
  'ln X': 'ln X',
  'e^X': 'e^X',
  'A·B^X': 'A·B^X',
  'A·X^B': 'A·X^B',
  '1/X': '1/X',
};
