export interface MetricConversion {
  code: string;
  from: string;
  to: string;
  factor: string;
  offset: string;
  formula: string;
  source: string;
  note?: string;
}

/**
 * All 40 Metric Conversion pairs matching the exact numbering and directions
 * in the CASIO fx-570ES PLUS / fx-991ES PLUS User's Guide (NIST SP 811 basis).
 *
 * Special notes:
 * - Codes 37/38 (°F ↔ °C) require affine offset formulas.
 * - Codes 39/40 (J ↔ cal) use thermochemical calorie (1 cal = 4.184 J) in the
 *   fx-991ES PLUS; international table calorie (4.1868 J) and 15°C calorie (4.1858 J)
 *   differ slightly. Documented clearly here and in the README.
 */
export const METRIC_CONVERSIONS: readonly MetricConversion[] = [
  { code: '01', from: 'in', to: 'cm', factor: '2.54', offset: '0', formula: 'x * 2.54', source: 'NIST SP 811 / exact' },
  { code: '02', from: 'cm', to: 'in', factor: '0.3937007874015748', offset: '0', formula: 'x / 2.54', source: 'NIST SP 811 / exact reciprocal' },
  { code: '03', from: 'ft', to: 'm', factor: '0.3048', offset: '0', formula: 'x * 0.3048', source: 'NIST SP 811 / exact' },
  { code: '04', from: 'm', to: 'ft', factor: '3.280839895013123', offset: '0', formula: 'x / 0.3048', source: 'NIST SP 811 / exact reciprocal' },
  { code: '05', from: 'yd', to: 'm', factor: '0.9144', offset: '0', formula: 'x * 0.9144', source: 'NIST SP 811 / exact' },
  { code: '06', from: 'm', to: 'yd', factor: '1.0936132983377078', offset: '0', formula: 'x / 0.9144', source: 'NIST SP 811 / exact reciprocal' },
  { code: '07', from: 'mile', to: 'km', factor: '1.609344', offset: '0', formula: 'x * 1.609344', source: 'NIST SP 811 / exact' },
  { code: '08', from: 'km', to: 'mile', factor: '0.621371192237334', offset: '0', formula: 'x / 1.609344', source: 'NIST SP 811 / exact reciprocal' },
  { code: '09', from: 'n mile', to: 'm', factor: '1852', offset: '0', formula: 'x * 1852', source: 'NIST SP 811 / exact' },
  { code: '10', from: 'm', to: 'n mile', factor: '0.0005399568034557236', offset: '0', formula: 'x / 1852', source: 'NIST SP 811 / exact reciprocal' },
  { code: '11', from: 'acre', to: 'm²', factor: '4046.8564224', offset: '0', formula: 'x * 4046.8564224', source: 'NIST SP 811 / international acre' },
  { code: '12', from: 'm²', to: 'acre', factor: '0.0002471053814671653', offset: '0', formula: 'x / 4046.8564224', source: 'NIST SP 811 / reciprocal' },
  { code: '13', from: 'gal(US)', to: 'L', factor: '3.785411784', offset: '0', formula: 'x * 3.785411784', source: 'NIST SP 811 / exact' },
  { code: '14', from: 'L', to: 'gal(US)', factor: '0.26417205235814845', offset: '0', formula: 'x / 3.785411784', source: 'NIST SP 811 / reciprocal' },
  { code: '15', from: 'gal(UK)', to: 'L', factor: '4.54609', offset: '0', formula: 'x * 4.54609', source: 'NIST SP 811 / exact' },
  { code: '16', from: 'L', to: 'gal(UK)', factor: '0.21996924829908776', offset: '0', formula: 'x / 4.54609', source: 'NIST SP 811 / reciprocal' },
  { code: '17', from: 'pc', to: 'km', factor: '3.0856775814913673e13', offset: '0', formula: 'x * 3.0856775814913673e13', source: 'IAU / NIST SP 811' },
  { code: '18', from: 'km', to: 'pc', factor: '3.240779289444365e-14', offset: '0', formula: 'x / 3.0856775814913673e13', source: 'IAU / NIST SP 811 reciprocal' },
  { code: '19', from: 'km/h', to: 'm/s', factor: '0.2777777777777778', offset: '0', formula: 'x / 3.6', source: 'Exact' },
  { code: '20', from: 'm/s', to: 'km/h', factor: '3.6', offset: '0', formula: 'x * 3.6', source: 'Exact' },
  { code: '21', from: 'oz', to: 'g', factor: '28.349523125', offset: '0', formula: 'x * 28.349523125', source: 'NIST SP 811 / avoirdupois exact' },
  { code: '22', from: 'g', to: 'oz', factor: '0.035273961949580414', offset: '0', formula: 'x / 28.349523125', source: 'NIST SP 811 / reciprocal' },
  { code: '23', from: 'lb', to: 'kg', factor: '0.45359237', offset: '0', formula: 'x * 0.45359237', source: 'NIST SP 811 / exact' },
  { code: '24', from: 'kg', to: 'lb', factor: '2.2046226218487757', offset: '0', formula: 'x / 0.45359237', source: 'NIST SP 811 / reciprocal' },
  { code: '25', from: 'atm', to: 'Pa', factor: '101325', offset: '0', formula: 'x * 101325', source: 'Exact' },
  { code: '26', from: 'Pa', to: 'atm', factor: '0.000009869232667160128', offset: '0', formula: 'x / 101325', source: 'Exact reciprocal' },
  { code: '27', from: 'mmHg', to: 'Pa', factor: '133.322387415', offset: '0', formula: 'x * 133.322387415', source: 'NIST SP 811 (conventional mmHg)' },
  { code: '28', from: 'Pa', to: 'mmHg', factor: '0.007500615758456563', offset: '0', formula: 'x / 133.322387415', source: 'NIST SP 811 reciprocal' },
  { code: '29', from: 'hp', to: 'kW', factor: '0.7456998715822702', offset: '0', formula: 'x * 0.7456998715822702', source: 'NIST SP 811 (mechanical hp 550 ft·lbf/s)' },
  { code: '30', from: 'kW', to: 'hp', factor: '1.3410220895950278', offset: '0', formula: 'x / 0.7456998715822702', source: 'NIST SP 811 reciprocal' },
  { code: '31', from: 'kgf/cm²', to: 'Pa', factor: '98066.5', offset: '0', formula: 'x * 98066.5', source: 'Exact (g = 9.80665 m/s²)' },
  { code: '32', from: 'Pa', to: 'kgf/cm²', factor: '0.000010197162129779282', offset: '0', formula: 'x / 98066.5', source: 'Exact reciprocal' },
  { code: '33', from: 'kgf·m', to: 'J', factor: '9.80665', offset: '0', formula: 'x * 9.80665', source: 'Exact' },
  { code: '34', from: 'J', to: 'kgf·m', factor: '0.10197162129779283', offset: '0', formula: 'x / 9.80665', source: 'Exact reciprocal' },
  { code: '35', from: 'lbf/in²', to: 'kPa', factor: '6.894757293168361', offset: '0', formula: 'x * 6.894757293168361', source: 'NIST SP 811 (psi)' },
  { code: '36', from: 'kPa', to: 'lbf/in²', factor: '0.14503773773020923', offset: '0', formula: 'x / 6.894757293168361', source: 'NIST SP 811 reciprocal' },
  { code: '37', from: '°F', to: '°C', factor: '0.5555555555555556', offset: '-32', formula: '(x - 32) * 5 / 9', source: 'Exact' },
  { code: '38', from: '°C', to: '°F', factor: '1.8', offset: '32', formula: 'x * 9 / 5 + 32', source: 'Exact' },
  { code: '39', from: 'J', to: 'cal', factor: '0.2390057361376673', offset: '0', formula: 'x / 4.184', source: 'Thermochemical calorie (NIST SP 811)', note: 'Uses thermochemical calorie (4.184 J).' },
  { code: '40', from: 'cal', to: 'J', factor: '4.184', offset: '0', formula: 'x * 4.184', source: 'Thermochemical calorie (NIST SP 811)', note: 'Uses thermochemical calorie (4.184 J).' },
];

export function lookupConversion(code: string): MetricConversion | undefined {
  const padded = code.trim().padStart(2, '0');
  return METRIC_CONVERSIONS.find((c) => c.code === padded);
}

export function applyMetricConversion(code: string, value: number): number {
  const conv = lookupConversion(code);
  if (!conv) throw new Error(`Unknown conversion code ${code}`);
  if (conv.code === '37') return ((value - 32) * 5) / 9;
  if (conv.code === '38') return (value * 9) / 5 + 32;
  // Exact reciprocals for key defined constants
  switch (conv.code) {
    case '02':
      return value / 2.54;
    case '04':
      return value / 0.3048;
    case '06':
      return value / 0.9144;
    case '08':
      return value / 1.609344;
    case '10':
      return value / 1852;
    case '12':
      return value / 4046.8564224;
    case '14':
      return value / 3.785411784;
    case '16':
      return value / 4.54609;
    case '19':
      return value / 3.6;
    case '22':
      return value / 28.349523125;
    case '24':
      return value / 0.45359237;
    case '26':
      return value / 101325;
    case '28':
      return value / 133.322387415;
    case '30':
      return value / 0.7456998715822702;
    case '32':
      return value / 98066.5;
    case '34':
      return value / 9.80665;
    case '36':
      return value / 6.894757293168361;
    case '39':
      return value / 4.184;
    case '40':
      return value * 4.184;
    default:
      return value * Number(conv.factor);
  }
}
