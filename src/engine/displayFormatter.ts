import { SetupConfig } from './modes';
import { ComplexValue } from './memory';
import { ExactValue, formatExactLinear } from './exactMath';
import { cAbs, cArg, cIsReal } from './complex';
import { decimalToDms } from './numerical';
import { applyDecimalSeparator, trimTrailingZeros } from '../utils/formatting';

export interface FormattedResult {
  /** Linear string representation */
  text: string;
  /** True if result is displayed as an exact symbolic expression */
  isExact: boolean;
  /** Optional exponent for scientific notation split rendering (e.g. mantissa ×10^exp) */
  mantissa?: string;
  exponent?: number;
  /** Exact symbolic AST-friendly value if available */
  exactValue?: ExactValue;
  /** Numeric decimal text (always computed for S⇔D toggle) */
  decimalText: string;
}

/**
 * Format a single real number according to the CASIO fx-991ES PLUS 10+2 digit model:
 * - Norm 1: scientific notation when |x| < 10^-2 or |x| >= 10^10
 * - Norm 2: scientific notation when |x| < 10^-9 or |x| >= 10^10
 * - Fix 0..9: fixed decimal places
 * - Sci 0..9: significant digits (0 means 10 significant digits)
 */
export function formatRealNumber(
  rawVal: number,
  setup: SetupConfig,
  engShift = 0,
): { text: string; mantissa?: string; exponent?: number } {
  if (!Number.isFinite(rawVal)) return { text: 'Math ERROR' };
  const val = rawVal === 0 ? 0 : rawVal;
  if (val === 0) {
    if (setup.displayFormat === 'Fix' && setup.fixDigits > 0) {
      return { text: applyDecimalSeparator(`0.${'0'.repeat(setup.fixDigits)}`, setup.decimalSeparator) };
    }
    if (setup.displayFormat === 'Sci') {
      const sig = setup.sciDigits === 0 ? 10 : setup.sciDigits;
      const mant = sig > 1 ? `0.${'0'.repeat(sig - 1)}` : '0';
      return {
        text: applyDecimalSeparator(`${mant}×10^0`, setup.decimalSeparator),
        mantissa: applyDecimalSeparator(mant, setup.decimalSeparator),
        exponent: 0,
      };
    }
    return { text: '0' };
  }

  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  // Engineering notation override when ENG button has been pressed
  if (engShift !== 0) {
    const rawExp = Math.floor(Math.log10(abs));
    const baseEngExp = Math.floor(rawExp / 3) * 3;
    const targetExp = baseEngExp - engShift * 3;
    const scaled = val / Math.pow(10, targetExp);
    const mant = trimTrailingZeros(scaled.toPrecision(10));
    const dispMant = applyDecimalSeparator(mant, setup.decimalSeparator);
    return {
      text: `${dispMant}×10^${targetExp}`,
      mantissa: dispMant,
      exponent: targetExp,
    };
  }

  if (setup.displayFormat === 'Fix') {
    if (abs >= 1e10) {
      return formatScientific(val, 10, setup.decimalSeparator);
    }
    const fixed = val.toFixed(setup.fixDigits);
    const cleaned = fixed === '-0' || /^-0\.0+$/.test(fixed) ? fixed.slice(1) : fixed;
    return { text: applyDecimalSeparator(cleaned, setup.decimalSeparator) };
  }

  if (setup.displayFormat === 'Sci') {
    const sig = setup.sciDigits === 0 ? 10 : setup.sciDigits;
    return formatScientific(val, sig, setup.decimalSeparator);
  }

  // Norm 1 or Norm 2
  const lowerBound = setup.normType === 1 ? 1e-2 : 1e-9;
  if (abs < lowerBound || abs >= 1e10) {
    return formatScientific(val, 10, setup.decimalSeparator);
  }

  // Round to 10 significant digits matching ES PLUS display precision
  const rounded = Number(abs.toPrecision(10));
  let str: string;
  if (rounded >= 1e10) {
    return formatScientific(val, 10, setup.decimalSeparator);
  }
  if (Number.isInteger(rounded)) {
    str = rounded.toFixed(0);
  } else {
    str = rounded.toPrecision(10);
    if (str.includes('e') || str.includes('E')) {
      const exp = Math.floor(Math.log10(rounded));
      const decPlaces = Math.max(0, 9 - exp);
      str = rounded.toFixed(Math.min(10, decPlaces));
    }
    str = trimTrailingZeros(str);
  }
  return { text: applyDecimalSeparator(`${sign}${str}`, setup.decimalSeparator) };
}

function formatScientific(
  val: number,
  sigDigits: number,
  sep: SetupConfig['decimalSeparator'],
): { text: string; mantissa: string; exponent: number } {
  const expStr = val.toExponential(Math.max(0, sigDigits - 1));
  const [mRaw, eRaw] = expStr.split(/[eE]/);
  let mant = mRaw;
  // In Norm mode, trim trailing zeros in mantissa; in Sci mode preserve requested precision
  if (sigDigits === 10) {
    mant = trimTrailingZeros(mRaw);
  }
  const exp = parseInt(eRaw, 10);
  const dispMant = applyDecimalSeparator(mant, sep);
  return {
    text: `${dispMant}×10^${exp}`,
    mantissa: dispMant,
    exponent: exp,
  };
}

export function formatComplexNumber(z: ComplexValue, setup: SetupConfig, engShift = 0): string {
  if (cIsReal(z)) {
    return formatRealNumber(z.re, setup, engShift).text;
  }
  if (setup.complexDisplay === 'r∠θ') {
    const r = cAbs(z);
    const theta = cArg(z, setup.angleUnit);
    const rStr = formatRealNumber(r, setup, 0).text;
    const tStr = formatRealNumber(theta, setup, 0).text;
    return `${rStr}∠${tStr}`;
  }
  const reZero = Math.abs(z.re) < 1e-12;
  const imAbs = Math.abs(z.im);
  const imFmt = Math.abs(imAbs - 1) < 1e-12 ? '' : formatRealNumber(imAbs, setup, 0).text;
  if (reZero) {
    return `${z.im < 0 ? '-' : ''}${imFmt}i`;
  }
  const reStr = formatRealNumber(z.re, setup, 0).text;
  const sign = z.im < 0 ? '-' : '+';
  return `${reStr}${sign}${imFmt}i`;
}

export function formatDms(val: number): string {
  const { deg, min, sec, neg } = decimalToDms(val);
  const secStr = trimTrailingZeros(sec.toFixed(2));
  return `${neg ? '-' : ''}${deg}°${min}′${secStr}″`;
}

export function formatCalculationResult(
  value: ComplexValue,
  exact: ExactValue | null,
  setup: SetupConfig,
  options: {
    forceDecimal?: boolean;
    engShift?: number;
    dmsMode?: boolean;
  } = {},
): FormattedResult {
  const isReal = cIsReal(value);
  const decimalText = isReal
    ? formatRealNumber(value.re, setup, options.engShift ?? 0).text
    : formatComplexNumber(value, setup, options.engShift ?? 0);

  if (options.dmsMode && isReal) {
    return {
      text: formatDms(value.re),
      isExact: false,
      decimalText,
    };
  }

  const useExact =
    !options.forceDecimal &&
    (options.engShift ?? 0) === 0 &&
    setup.displayFormat === 'Norm' &&
    exact !== null &&
    isReal;

  if (useExact && exact) {
    const exactStr = applyDecimalSeparator(
      formatExactLinear(exact, setup.fractionDisplay === 'ab/c'),
      setup.decimalSeparator,
    );
    return {
      text: exactStr,
      isExact: true,
      exactValue: exact,
      decimalText,
    };
  }

  const numFmt = isReal ? formatRealNumber(value.re, setup, options.engShift ?? 0) : { text: decimalText };
  return {
    text: numFmt.text,
    isExact: false,
    mantissa: numFmt.mantissa,
    exponent: numFmt.exponent,
    decimalText,
  };
}
