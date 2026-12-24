export interface ScientificConstant {
  code: string;
  symbol: string;
  name: string;
  value: string;
  unit: string;
  source: string;
  precision: string;
}

/**
 * All 40 Scientific Constants matching the exact numbering and symbols of the
 * CASIO fx-570ES PLUS / fx-991ES PLUS User's Guide (CODATA 2006 / manual table).
 * Stored as exact decimal strings to avoid load-time floating-point drift.
 */
export const SCIENTIFIC_CONSTANTS: readonly ScientificConstant[] = [
  { code: '01', symbol: 'mp', name: 'Proton mass', value: '1.672621637e-27', unit: 'kg', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '02', symbol: 'mn', name: 'Neutron mass', value: '1.674927211e-27', unit: 'kg', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '03', symbol: 'me', name: 'Electron mass', value: '9.10938215e-31', unit: 'kg', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '04', symbol: 'mμ', name: 'Muon mass', value: '1.88353130e-28', unit: 'kg', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '05', symbol: 'a₀', name: 'Bohr radius', value: '5.2917720859e-11', unit: 'm', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '06', symbol: 'h', name: 'Planck constant', value: '6.62606896e-34', unit: 'J·s', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '07', symbol: 'μN', name: 'Nuclear magneton', value: '5.05078324e-27', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '08', symbol: 'μB', name: 'Bohr magneton', value: '9.27400915e-24', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '09', symbol: 'ℏ', name: 'Reduced Planck constant', value: '1.054571628e-34', unit: 'J·s', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '10', symbol: 'α', name: 'Fine-structure constant', value: '7.2973525376e-3', unit: '', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '11', symbol: 're', name: 'Classical electron radius', value: '2.8179402894e-15', unit: 'm', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '12', symbol: 'λC', name: 'Compton wavelength', value: '2.4263102175e-12', unit: 'm', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '13', symbol: 'γp', name: 'Proton gyromagnetic ratio', value: '2.675222099e8', unit: 's⁻¹·T⁻¹', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '14', symbol: 'λCp', name: 'Proton Compton wavelength', value: '1.3214098446e-15', unit: 'm', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '15', symbol: 'λCn', name: 'Neutron Compton wavelength', value: '1.3195908951e-15', unit: 'm', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '16', symbol: 'R∞', name: 'Rydberg constant', value: '10973731.568527', unit: 'm⁻¹', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '14 sig' },
  { code: '17', symbol: 'u', name: 'Atomic mass unit', value: '1.660538782e-27', unit: 'kg', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '18', symbol: 'μp', name: 'Proton magnetic moment', value: '1.410606662e-26', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '19', symbol: 'μe', name: 'Electron magnetic moment', value: '-9.28476377e-24', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '20', symbol: 'μn', name: 'Neutron magnetic moment', value: '-9.6623641e-27', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '8 sig' },
  { code: '21', symbol: 'μμ', name: 'Muon magnetic moment', value: '-4.49044786e-26', unit: 'J/T', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '22', symbol: 'F', name: 'Faraday constant', value: '96485.3399', unit: 'C/mol', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '23', symbol: 'e', name: 'Elementary charge', value: '1.602176487e-19', unit: 'C', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '24', symbol: 'NA', name: 'Avogadro constant', value: '6.02214179e23', unit: 'mol⁻¹', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '25', symbol: 'k', name: 'Boltzmann constant', value: '1.3806504e-23', unit: 'J/K', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '8 sig' },
  { code: '26', symbol: 'Vm', name: 'Molar volume of ideal gas (273.15K, 100kPa)', value: '0.022710981', unit: 'm³/mol', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '27', symbol: 'R', name: 'Molar gas constant', value: '8.314472', unit: 'J/(mol·K)', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '7 sig' },
  { code: '28', symbol: 'C₀', name: 'Speed of light in vacuum', value: '299792458', unit: 'm/s', source: 'Exact / fx-991ES PLUS Manual', precision: 'exact' },
  { code: '29', symbol: 'C₁', name: 'First radiation constant', value: '3.74177118e-16', unit: 'W·m²', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '30', symbol: 'C₂', name: 'Second radiation constant', value: '0.014387752', unit: 'm·K', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '9 sig' },
  { code: '31', symbol: 'σ', name: 'Stefan-Boltzmann constant', value: '5.670400e-8', unit: 'W/(m²·K⁴)', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '7 sig' },
  { code: '32', symbol: 'ε₀', name: 'Electric constant', value: '8.854187817e-12', unit: 'F/m', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '33', symbol: 'μ₀', name: 'Magnetic constant', value: '1.2566370614359173e-6', unit: 'N/A²', source: 'Exact 4π×10⁻⁷ / fx-991ES PLUS Manual', precision: 'exact' },
  { code: '34', symbol: 'φ₀', name: 'Magnetic flux quantum', value: '2.067833667e-15', unit: 'Wb', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '10 sig' },
  { code: '35', symbol: 'g', name: 'Standard acceleration of gravity', value: '9.80665', unit: 'm/s²', source: 'Exact / fx-991ES PLUS Manual', precision: 'exact' },
  { code: '36', symbol: 'G₀', name: 'Conductance quantum', value: '7.7480917004e-5', unit: 'S', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '11 sig' },
  { code: '37', symbol: 'Z₀', name: 'Characteristic impedance of vacuum', value: '376.73031346177066', unit: 'Ω', source: 'Exact μ₀c / fx-991ES PLUS Manual', precision: 'exact' },
  { code: '38', symbol: 't', name: 'Celsius temperature', value: '273.15', unit: 'K', source: 'Exact / fx-991ES PLUS Manual', precision: 'exact' },
  { code: '39', symbol: 'G', name: 'Newtonian constant of gravitation', value: '6.67428e-11', unit: 'm³/(kg·s²)', source: 'CODATA 2006 / fx-991ES PLUS Manual', precision: '6 sig' },
  { code: '40', symbol: 'atm', name: 'Standard atmosphere', value: '101325', unit: 'Pa', source: 'Exact / fx-991ES PLUS Manual', precision: 'exact' },
];

export function lookupConstant(code: string): ScientificConstant | undefined {
  const padded = code.trim().padStart(2, '0');
  return SCIENTIFIC_CONSTANTS.find((c) => c.code === padded);
}
