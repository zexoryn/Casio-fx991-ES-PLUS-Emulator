import { CalculatorMode, NumberBase, SetupConfig, StatType } from '../engine/modes';
import { DEFAULT_SETUP, validateSetup } from '../engine/setup';
import { createInitialMemory, MemoryState } from '../engine/memory';
import { StatRow } from '../engine/statistics';

export const STORAGE_KEY = 'fx991es_plus_emulator_state';
export const STORAGE_VERSION = 1;

export interface HistoryEntry {
  id: string;
  mode: CalculatorMode;
  exprText: string;
  exprRaw: string;
  resultText: string;
  decimalText: string;
  isExact: boolean;
  timestamp: number;
}

export interface PersistedCalculatorData {
  version: number;
  mode: CalculatorMode;
  setup: SetupConfig;
  memory: MemoryState;
  statType: StatType;
  statRows: StatRow[];
  numberBase: NumberBase;
  history: HistoryEntry[];
  solarCovered: boolean;
}

export function getDefaultPersistedData(): PersistedCalculatorData {
  return {
    version: STORAGE_VERSION,
    mode: 'COMP',
    setup: DEFAULT_SETUP,
    memory: createInitialMemory(),
    statType: '1-VAR',
    statRows: [],
    numberBase: 'DEC',
    history: [],
    solarCovered: false,
  };
}

export function loadPersistedState(): PersistedCalculatorData {
  const fallback = getDefaultPersistedData();
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedCalculatorData>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== STORAGE_VERSION) {
      return fallback;
    }
    const validModes: CalculatorMode[] = [
      'COMP',
      'CMPLX',
      'STAT',
      'BASE-N',
      'EQN',
      'MATRIX',
      'TABLE',
      'VECTOR',
    ];
    const validBases: NumberBase[] = ['DEC', 'HEX', 'BIN', 'OCT'];
    const validStatTypes: StatType[] = [
      '1-VAR',
      'A+BX',
      '_+CX2',
      'ln X',
      'e^X',
      'A·B^X',
      'A·X^B',
      '1/X',
    ];

    return {
      version: STORAGE_VERSION,
      mode: validModes.includes(parsed.mode as CalculatorMode) ? (parsed.mode as CalculatorMode) : 'COMP',
      setup: validateSetup(parsed.setup ?? {}),
      memory: validateMemory(parsed.memory),
      statType: validStatTypes.includes(parsed.statType as StatType)
        ? (parsed.statType as StatType)
        : '1-VAR',
      statRows: Array.isArray(parsed.statRows)
        ? parsed.statRows
            .filter(
              (r) =>
                r &&
                typeof r.x === 'number' &&
                Number.isFinite(r.x) &&
                typeof r.y === 'number' &&
                Number.isFinite(r.y) &&
                typeof r.freq === 'number' &&
                Number.isFinite(r.freq) &&
                r.freq >= 0,
            )
            .slice(0, 100)
        : [],
      numberBase: validBases.includes(parsed.numberBase as NumberBase)
        ? (parsed.numberBase as NumberBase)
        : 'DEC',
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 50) : [],
      solarCovered: Boolean(parsed.solarCovered),
    };
  } catch {
    return fallback;
  }
}

function validateMemory(mem: unknown): MemoryState {
  const init = createInitialMemory();
  if (!mem || typeof mem !== 'object') return init;
  const m = mem as Partial<MemoryState>;
  const vars = { ...init.variables };
  if (m.variables && typeof m.variables === 'object') {
    for (const k of Object.keys(vars) as Array<keyof typeof vars>) {
      const v = (m.variables as Record<string, { re?: number; im?: number }>)[k];
      if (v && typeof v.re === 'number' && Number.isFinite(v.re) && typeof v.im === 'number' && Number.isFinite(v.im)) {
        vars[k] = { re: v.re, im: v.im };
      }
    }
  }
  const ans =
    m.ans && typeof m.ans.re === 'number' && Number.isFinite(m.ans.re) && typeof m.ans.im === 'number' && Number.isFinite(m.ans.im)
      ? { re: m.ans.re, im: m.ans.im }
      : init.ans;
  return {
    variables: vars,
    ans,
    ansBase: typeof m.ansBase === 'number' && Number.isFinite(m.ansBase) ? m.ansBase | 0 : 0,
    matrices: m.matrices && typeof m.matrices === 'object' ? { ...init.matrices, ...m.matrices } : init.matrices,
    vectors: m.vectors && typeof m.vectors === 'object' ? { ...init.vectors, ...m.vectors } : init.vectors,
  };
}

export function savePersistedState(data: PersistedCalculatorData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
