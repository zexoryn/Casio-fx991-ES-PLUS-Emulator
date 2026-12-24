import {
  astToDisplayText,
  astToString,
  createEmptyDoc,
  deleteBeforeCursor,
  ExpressionDocument,
  insertNodesAtCursor,
  makeAbs,
  makeComplexUnit,
  makeConst,
  makeConversion,
  makeDerivative,
  makeDms,
  makeFraction,
  makeFunc,
  makeIntegral,
  makeLogBase,
  makeMatRef,
  makeMixedFraction,
  makeNthRoot,
  makeNum,
  makeOp,
  makePower,
  makeRadical,
  makeSummation,
  makeVar,
  makeVctRef,
  moveCursorLeft,
  moveCursorRight,
  moveCursorVertical,
} from '../engine/ast';
import {
  CalculatorMode,
  EquationType,
  MODE_NUMBER_MAP,
  NumberBase,
  SetupConfig,
  StatType,
} from '../engine/modes';
import { clampContrast, DEFAULT_SETUP } from '../engine/setup';
import {
  clearAllMemory,
  clearVariablesOnly,
  cloneMatrix,
  cloneVector,
  ComplexValue,
  createInitialMemory,
  MatrixData,
  MatrixName,
  MemoryState,
  VariableName,
  VectorData,
  VectorName,
} from '../engine/memory';
import { CalculatorError, CalculatorErrorCode, isCalculatorError, mathError } from '../engine/errors';
import { EvalPayload, evaluateExpression, solveExpressionForX } from '../engine/evaluator';
import { formatCalculationResult, formatComplexNumber, FormattedResult, formatRealNumber } from '../engine/displayFormatter';
import { evaluateBaseNExpression, formatBaseN } from '../engine/baseN';
import { createMatrix } from '../engine/matrices';
import { createVector } from '../engine/vectors';
import { EqnSolutionItem, solveCubic, solveLinear2, solveLinear3, solveQuadratic } from '../engine/equations';
import { computeStatSummary, StatRow } from '../engine/statistics';
import { computeRegression } from '../engine/regression';
import { lookupConstant } from '../data/constants';
import { lookupConversion } from '../data/conversions';
import { MENUS } from '../data/menus';
import { cAdd, cMake, cSub } from '../engine/complex';
import { isValidBaseDigit } from '../utils/validation';
import { HistoryEntry, loadPersistedState, PersistedCalculatorData } from './persistence';

export type ModifierState = 'NONE' | 'SHIFT' | 'ALPHA' | 'STO' | 'RCL';

export type ActiveScreen =
  | { kind: 'CALC' }
  | { kind: 'MENU'; menuId: string; page: number; selected: number; returnTo?: ActiveScreen }
  | { kind: 'CODE_INPUT'; target: 'CONST' | 'CONV'; digits: string }
  | { kind: 'FORMAT_DIGITS'; format: 'Fix' | 'Sci' }
  | { kind: 'CONTRAST' }
  | { kind: 'ERROR'; code: CalculatorErrorCode; detail: string; returnDoc: ExpressionDocument }
  | { kind: 'STAT_EDITOR'; rowIndex: number; col: 'x' | 'y' | 'freq'; inputBuffer: string }
  | { kind: 'MAT_DIM'; matName: 'MatA' | 'MatB' | 'MatC'; rows: number; cols: number; step: 'rows' | 'cols' }
  | { kind: 'MAT_EDITOR'; matName: 'MatA' | 'MatB' | 'MatC'; row: number; col: number; inputBuffer: string }
  | { kind: 'VCT_DIM'; vctName: 'VctA' | 'VctB' | 'VctC' }
  | { kind: 'VCT_EDITOR'; vctName: 'VctA' | 'VctB' | 'VctC'; idx: number; inputBuffer: string }
  | { kind: 'EQN_EDITOR'; eqnType: EquationType; coeffs: number[]; activeIdx: number; inputBuffer: string }
  | { kind: 'EQN_RESULT'; eqnType: EquationType; solutions: EqnSolutionItem[]; activeIdx: number }
  | { kind: 'TABLE_SETUP'; step: 'f' | 'g' | 'start' | 'end' | 'step'; fExpr: string; gExpr: string; start: string; end: string; stepVal: string; buffer: string }
  | { kind: 'TABLE_VIEW'; fExpr: string; gExpr: string; rows: Array<{ x: number; fx: number | string; gx?: number | string }>; scrollIdx: number }
  | { kind: 'CALC_PROMPT'; vars: VariableName[]; idx: number; values: Record<string, number>; buffer: string; isSolve: boolean; exprStr: string };

export interface CalculatorState {
  poweredOn: boolean;
  solarCovered: boolean;
  mode: CalculatorMode;
  setup: SetupConfig;
  modifier: ModifierState;
  insertMode: boolean;
  memory: MemoryState;
  doc: ExpressionDocument;
  lastResult: FormattedResult | null;
  lastPayload: EvalPayload | null;
  lastBaseResult: number | null;
  lastComplexOverride: 'a+bi' | 'r∠θ' | null;
  dmsDisplay: boolean;
  engShift: number;
  statType: StatType;
  statRows: StatRow[];
  numberBase: NumberBase;
  screen: ActiveScreen;
  history: HistoryEntry[];
  replayIndex: number; // -1 means current input, 0..history.length-1
  statusBanner: string | null;
}

export type CalculatorAction =
  | { type: 'PRESS_KEY'; keyId: string; forceShift?: boolean; forceAlpha?: boolean }
  | { type: 'TOGGLE_SOLAR' }
  | { type: 'REPLAY_HISTORY'; entry: HistoryEntry }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SELECT_MENU_OPTION'; index: number }
  | { type: 'INSERT_CONSTANT'; code: string }
  | { type: 'INSERT_CONVERSION'; code: string }
  | { type: 'SET_CONTRAST'; value: number }
  | { type: 'SELECT_MODE'; mode: CalculatorMode }
  | { type: 'LOAD_PERSISTED'; data: PersistedCalculatorData }
  | { type: 'DISMISS_BANNER' };

export function createInitialState(): CalculatorState {
  const persisted = loadPersistedState();
  return {
    poweredOn: true,
    solarCovered: persisted.solarCovered,
    mode: persisted.mode,
    setup: persisted.setup,
    modifier: 'NONE',
    insertMode: false,
    memory: persisted.memory,
    doc: createEmptyDoc(),
    lastResult: null,
    lastPayload: null,
    lastBaseResult: null,
    lastComplexOverride: null,
    dmsDisplay: false,
    engShift: 0,
    statType: persisted.statType,
    statRows: persisted.statRows,
    numberBase: persisted.numberBase,
    screen: { kind: 'CALC' },
    history: persisted.history,
    replayIndex: -1,
    statusBanner: null,
  };
}

export function extractPersistedData(state: CalculatorState): PersistedCalculatorData {
  return {
    version: 1,
    mode: state.mode,
    setup: state.setup,
    memory: state.memory,
    statType: state.statType,
    statRows: state.statRows,
    numberBase: state.numberBase,
    history: state.history,
    solarCovered: state.solarCovered,
  };
}

const KEY_TO_VARIABLE: Record<string, VariableName> = {
  NEG: 'A',
  DMS: 'B',
  HYP: 'C',
  SIN: 'D',
  COS: 'E',
  TAN: 'F',
  RP: 'X',
  SD: 'Y',
  MPLUS: 'M',
};

function makeHistoryEntry(
  mode: CalculatorMode,
  exprText: string,
  exprRaw: string,
  resultText: string,
  decimalText: string,
  isExact: boolean,
): HistoryEntry {
  return {
    id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    mode,
    exprText,
    exprRaw,
    resultText,
    decimalText,
    isExact,
    timestamp: Date.now(),
  };
}

function handleError(state: CalculatorState, err: unknown): CalculatorState {
  if (isCalculatorError(err)) {
    return {
      ...state,
      modifier: 'NONE',
      screen: {
        kind: 'ERROR',
        code: err.code,
        detail: err.detail,
        returnDoc: state.doc,
      },
    };
  }
  const msg = err instanceof Error ? err.message : 'Unexpected error';
  return {
    ...state,
    modifier: 'NONE',
    screen: {
      kind: 'ERROR',
      code: 'Math ERROR',
      detail: msg,
      returnDoc: state.doc,
    },
  };
}

function evaluateCurrentDoc(state: CalculatorState, forceDecimal = false): CalculatorState {
  const exprStr = astToString(state.doc.root);
  const exprDisp = astToDisplayText(state.doc.root);
  if (!exprStr.trim()) {
    // Pressing = on empty input repeats Ans if available or stays clean
    return state;
  }

  // BASE-N mode evaluation
  if (state.mode === 'BASE-N') {
    try {
      const val = evaluateBaseNExpression(exprStr, state.numberBase, state.memory.ansBase);
      const formatted = formatBaseN(val, state.numberBase);
      const result: FormattedResult = {
        text: formatted,
        isExact: true,
        decimalText: String(val),
      };
      const entry = makeHistoryEntry(state.mode, exprDisp, exprStr, formatted, String(val), true);
      return {
        ...state,
        modifier: 'NONE',
        lastResult: result,
        lastPayload: { kind: 'scalar', value: cMake(val, 0), exact: null },
        lastBaseResult: val,
        memory: { ...state.memory, ansBase: val },
        history: [entry, ...state.history].slice(0, 50),
        replayIndex: -1,
      };
    } catch (err) {
      return handleError(state, err);
    }
  }

  // TABLE mode evaluation -> jump straight into TABLE_SETUP start prompt
  if (state.mode === 'TABLE') {
    return {
      ...state,
      modifier: 'NONE',
      screen: {
        kind: 'TABLE_SETUP',
        step: 'start',
        fExpr: exprStr,
        gExpr: '',
        start: '1',
        end: '5',
        stepVal: '1',
        buffer: '1',
      },
    };
  }

  try {
    const payload = evaluateExpression(exprStr, {
      mode: state.mode,
      setup: state.setup,
      memory: state.memory,
      statRows: state.statRows,
      statType: state.statType,
    });

    if (payload.kind === 'matrix') {
      const mat = cloneMatrix(payload.value) as MatrixData;
      const matText = `${mat.rows}×${mat.cols} Matrix`;
      const result: FormattedResult = {
        text: matText,
        isExact: false,
        decimalText: matText,
      };
      const entry = makeHistoryEntry(state.mode, exprDisp, exprStr, matText, matText, false);
      return {
        ...state,
        modifier: 'NONE',
        lastPayload: payload,
        lastResult: result,
        memory: {
          ...state.memory,
          matrices: { ...state.memory.matrices, MatAns: mat },
        },
        history: [entry, ...state.history].slice(0, 50),
        replayIndex: -1,
      };
    }

    if (payload.kind === 'vector') {
      const vec = cloneVector(payload.value) as VectorData;
      const vText = `[${vec.values.map((v) => formatRealNumber(v, state.setup).text).join(', ')}]`;
      const result: FormattedResult = {
        text: vText,
        isExact: false,
        decimalText: vText,
      };
      const entry = makeHistoryEntry(state.mode, exprDisp, exprStr, vText, vText, false);
      return {
        ...state,
        modifier: 'NONE',
        lastPayload: payload,
        lastResult: result,
        memory: {
          ...state.memory,
          vectors: { ...state.memory.vectors, VctAns: vec },
        },
        history: [entry, ...state.history].slice(0, 50),
        replayIndex: -1,
      };
    }

    const setupEff = state.lastComplexOverride
      ? { ...state.setup, complexDisplay: state.lastComplexOverride }
      : state.setup;
    const formatted = formatCalculationResult(payload.value, payload.exact, setupEff, {
      forceDecimal,
      engShift: 0,
      dmsMode: false,
    });
    const entry = makeHistoryEntry(
      state.mode,
      exprDisp,
      exprStr,
      formatted.text,
      formatted.decimalText,
      formatted.isExact,
    );
    return {
      ...state,
      modifier: 'NONE',
      lastPayload: payload,
      lastResult: formatted,
      dmsDisplay: false,
      engShift: 0,
      memory: {
        ...state.memory,
        ans: payload.value,
      },
      history: [entry, ...state.history].slice(0, 50),
      replayIndex: -1,
    };
  } catch (err) {
    return handleError(state, err);
  }
}

function executeMenuAction(state: CalculatorState, actionId: string): CalculatorState {
  const [group, arg1, arg2] = actionId.split(':');

  if (group === 'mode') {
    const newMode = arg1 as CalculatorMode;
    return enterMode(state, newMode);
  }
  if (group === 'menu') {
    return {
      ...state,
      modifier: 'NONE',
      screen: { kind: 'MENU', menuId: arg1, page: 0, selected: 0 },
    };
  }
  if (group === 'setup') {
    if (arg1 === 'io') {
      return {
        ...state,
        setup: { ...state.setup, ioMode: arg2 as SetupConfig['ioMode'] },
        screen: { kind: 'CALC' },
        statusBanner: arg2,
      };
    }
    if (arg1 === 'angle') {
      return {
        ...state,
        setup: { ...state.setup, angleUnit: arg2 as SetupConfig['angleUnit'] },
        screen: { kind: 'CALC' },
        statusBanner: arg2,
      };
    }
    if (arg1 === 'fmt') {
      if (arg2 === 'Norm') {
        return {
          ...state,
          screen: { kind: 'MENU', menuId: 'SETUP_NORM', page: 0, selected: 0 },
        };
      }
      return {
        ...state,
        screen: { kind: 'FORMAT_DIGITS', format: arg2 as 'Fix' | 'Sci' },
      };
    }
    if (arg1 === 'norm') {
      return {
        ...state,
        setup: {
          ...state.setup,
          displayFormat: 'Norm',
          normType: arg2 === '2' ? 2 : 1,
        },
        screen: { kind: 'CALC' },
        statusBanner: `Norm ${arg2}`,
      };
    }
    if (arg1 === 'frac') {
      const nextSetup = { ...state.setup, fractionDisplay: arg2 as SetupConfig['fractionDisplay'] };
      return refreshLastResult({ ...state, setup: nextSetup, screen: { kind: 'CALC' } });
    }
    if (arg1 === 'cmplx') {
      const nextSetup = { ...state.setup, complexDisplay: arg2 as SetupConfig['complexDisplay'] };
      return refreshLastResult({
        ...state,
        setup: nextSetup,
        lastComplexOverride: null,
        screen: { kind: 'CALC' },
      });
    }
    if (arg1 === 'statFreq') {
      return {
        ...state,
        setup: { ...state.setup, statFreq: arg2 === 'true' },
        screen: { kind: 'CALC' },
        statusBanner: arg2 === 'true' ? 'STAT FREQ ON' : 'STAT FREQ OFF',
      };
    }
    if (arg1 === 'sep') {
      const nextSetup = { ...state.setup, decimalSeparator: arg2 as SetupConfig['decimalSeparator'] };
      return refreshLastResult({ ...state, setup: nextSetup, screen: { kind: 'CALC' } });
    }
  }
  if (group === 'clr') {
    if (arg1 === 'setup') {
      return { ...state, setup: DEFAULT_SETUP, screen: { kind: 'CALC' }, statusBanner: 'Setup cleared' };
    }
    if (arg1 === 'memory') {
      return {
        ...state,
        memory: clearVariablesOnly(state.memory),
        screen: { kind: 'CALC' },
        statusBanner: 'Memory cleared',
      };
    }
    if (arg1 === 'all') {
      return {
        ...state,
        mode: 'COMP',
        setup: DEFAULT_SETUP,
        memory: clearAllMemory(),
        statType: '1-VAR',
        statRows: [],
        numberBase: 'DEC',
        doc: createEmptyDoc(),
        lastResult: null,
        lastPayload: null,
        screen: { kind: 'CALC' },
        statusBanner: 'Reset All',
      };
    }
  }
  if (group === 'insertFn') {
    const fnName = actionId.slice('insertFn:'.length);
    return {
      ...state,
      doc: insertNodesAtCursor(
        state.doc,
        [makeFunc(fnName), { id: `op_${Date.now()}`, type: 'paren', body: { id: `sb_${Date.now()}`, children: [] }, open: '(', close: ')', isToken: 'open' }],
        undefined,
        state.insertMode,
      ),
      screen: { kind: 'CALC' },
    };
  }
  if (group === 'insertOp') {
    const op = arg1 as 'Dot';
    return {
      ...state,
      doc: insertNodesAtCursor(state.doc, [makeOp(op === 'Dot' ? '·' : op)], undefined, state.insertMode),
      screen: { kind: 'CALC' },
    };
  }
  if (group === 'insertMat') {
    const matName = arg1 as MatrixName;
    return {
      ...state,
      doc: insertNodesAtCursor(state.doc, [makeMatRef(matName)], undefined, state.insertMode),
      screen: { kind: 'CALC' },
    };
  }
  if (group === 'insertVct') {
    const vctName = arg1 as VectorName;
    return {
      ...state,
      doc: insertNodesAtCursor(state.doc, [makeVctRef(vctName)], undefined, state.insertMode),
      screen: { kind: 'CALC' },
    };
  }
  if (group === 'drg') {
    const targetUnit = arg1 as SetupConfig['angleUnit'];
    const suffix = targetUnit === 'Deg' ? '°' : targetUnit === 'Rad' ? 'ʳ' : 'ᵍ';
    if (state.lastPayload?.kind === 'scalar') {
      const from = state.setup.angleUnit;
      const v = state.lastPayload.value.re;
      const converted =
        from === targetUnit
          ? v
          : from === 'Deg'
            ? targetUnit === 'Rad'
              ? (v * Math.PI) / 180
              : v / 0.9
            : from === 'Rad'
              ? targetUnit === 'Deg'
                ? (v * 180) / Math.PI
                : (v * 200) / Math.PI
              : targetUnit === 'Deg'
                ? v * 0.9
                : (v * Math.PI) / 200;
      const formatted = formatRealNumber(converted, state.setup).text;
      return {
        ...state,
        screen: { kind: 'CALC' },
        lastResult: {
          text: `${formatted}`,
          isExact: false,
          decimalText: formatted,
        },
        statusBanner: `${from}▸${suffix}`,
      };
    }
    return { ...state, screen: { kind: 'CALC' } };
  }
  if (group === 'cmplx') {
    if (state.lastPayload?.kind === 'scalar') {
      const disp = arg1 === 'polar' ? 'r∠θ' : 'a+bi';
      const setupEff = { ...state.setup, complexDisplay: disp as 'a+bi' | 'r∠θ' };
      const text = formatComplexNumber(state.lastPayload.value, setupEff);
      return {
        ...state,
        screen: { kind: 'CALC' },
        lastComplexOverride: disp as 'a+bi' | 'r∠θ',
        lastResult: { text, isExact: false, decimalText: text },
      };
    }
    return { ...state, screen: { kind: 'CALC' } };
  }
  if (group === 'baseOp') {
    return {
      ...state,
      doc: insertNodesAtCursor(
        state.doc,
        [arg1 === 'Not' || arg1 === 'Neg' ? makeFunc(arg1) : makeOp(arg1 as 'AND' | 'OR' | 'XOR' | 'XNOR')],
        undefined,
        state.insertMode,
      ),
      screen: { kind: 'CALC' },
    };
  }
  if (group === 'statType') {
    const t = actionId.slice('statType:'.length) as StatType;
    return {
      ...state,
      statType: t,
      screen: { kind: 'STAT_EDITOR', rowIndex: 0, col: 'x', inputBuffer: '' },
    };
  }
  if (group === 'stat' && arg1 === 'data') {
    return {
      ...state,
      screen: { kind: 'STAT_EDITOR', rowIndex: 0, col: 'x', inputBuffer: '' },
    };
  }
  if (group === 'statVal') {
    try {
      const summary = computeStatSummary(state.statRows, state.setup.statFreq);
      const val = summary[arg1 as keyof typeof summary];
      const text = formatRealNumber(val, state.setup).text;
      return {
        ...state,
        lastPayload: { kind: 'scalar', value: cMake(val, 0), exact: null },
        lastResult: { text, isExact: false, decimalText: text },
        screen: { kind: 'CALC' },
      };
    } catch (err) {
      return handleError(state, err);
    }
  }
  if (group === 'statReg') {
    try {
      const reg = computeRegression(state.statRows, state.statType, state.setup.statFreq);
      const val =
        arg1 === 'A' ? reg.A : arg1 === 'B' ? reg.B : arg1 === 'C' ? (reg.C ?? 0) : reg.r;
      const text = formatRealNumber(val, state.setup).text;
      return {
        ...state,
        lastPayload: { kind: 'scalar', value: cMake(val, 0), exact: null },
        lastResult: { text, isExact: false, decimalText: text },
        screen: { kind: 'CALC' },
      };
    } catch (err) {
      return handleError(state, err);
    }
  }
  if (group === 'eqn') {
    const eqnType = arg1 as EquationType;
    const count = eqnType === 'SIMUL2' ? 6 : eqnType === 'SIMUL3' ? 12 : eqnType === 'QUAD' ? 3 : 4;
    return {
      ...state,
      screen: {
        kind: 'EQN_EDITOR',
        eqnType,
        coeffs: Array.from({ length: count }, () => 0),
        activeIdx: 0,
        inputBuffer: '',
      },
    };
  }
  if (group === 'matDim') {
    const matName = arg1 as 'MatA' | 'MatB' | 'MatC';
    return {
      ...state,
      screen: { kind: 'MAT_DIM', matName, rows: 2, cols: 2, step: 'rows' },
    };
  }
  if (group === 'matEdit') {
    const matName = arg1 as 'MatA' | 'MatB' | 'MatC';
    const existing = state.memory.matrices[matName];
    if (!existing) {
      return {
        ...state,
        screen: { kind: 'MAT_DIM', matName, rows: 2, cols: 2, step: 'rows' },
      };
    }
    return {
      ...state,
      screen: { kind: 'MAT_EDITOR', matName, row: 0, col: 0, inputBuffer: '' },
    };
  }
  if (group === 'vctDim') {
    const vctName = arg1 as 'VctA' | 'VctB' | 'VctC';
    return { ...state, screen: { kind: 'VCT_DIM', vctName } };
  }
  if (group === 'vctEdit') {
    const vctName = arg1 as 'VctA' | 'VctB' | 'VctC';
    const existing = state.memory.vectors[vctName];
    if (!existing) {
      return { ...state, screen: { kind: 'VCT_DIM', vctName } };
    }
    return { ...state, screen: { kind: 'VCT_EDITOR', vctName, idx: 0, inputBuffer: '' } };
  }

  return state;
}

function enterMode(state: CalculatorState, newMode: CalculatorMode): CalculatorState {
  const base: CalculatorState = {
    ...state,
    mode: newMode,
    modifier: 'NONE',
    doc: createEmptyDoc(),
    lastResult: null,
    lastPayload: null,
    dmsDisplay: false,
    engShift: 0,
    lastComplexOverride: null,
    screen: { kind: 'CALC' },
    statusBanner: null,
  };
  if (newMode === 'STAT') {
    return { ...base, screen: { kind: 'MENU', menuId: 'STAT_TYPE', page: 0, selected: 0 } };
  }
  if (newMode === 'EQN') {
    return { ...base, screen: { kind: 'MENU', menuId: 'EQN_MENU', page: 0, selected: 0 } };
  }
  if (newMode === 'MATRIX') {
    return { ...base, screen: { kind: 'MENU', menuId: 'MATRIX_DIM_SEL', page: 0, selected: 0 } };
  }
  if (newMode === 'VECTOR') {
    return { ...base, screen: { kind: 'MENU', menuId: 'VECTOR_DIM_SEL', page: 0, selected: 0 } };
  }
  if (newMode === 'TABLE') {
    return {
      ...base,
      screen: {
        kind: 'TABLE_SETUP',
        step: 'f',
        fExpr: '',
        gExpr: '',
        start: '1',
        end: '5',
        stepVal: '1',
        buffer: '',
      },
    };
  }
  if (newMode === 'BASE-N') {
    return {
      ...base,
      lastBaseResult: 0,
      lastResult: { text: '0', isExact: true, decimalText: '0' },
    };
  }
  return base;
}

function refreshLastResult(state: CalculatorState): CalculatorState {
  if (!state.lastPayload || state.lastPayload.kind !== 'scalar') return state;
  const formatted = formatCalculationResult(
    state.lastPayload.value,
    state.lastPayload.exact,
    state.setup,
    { engShift: state.engShift, dmsMode: state.dmsDisplay },
  );
  return { ...state, lastResult: formatted };
}

function appendInputDigit(buf: string, keyId: string): string | null {
  if (/^[0-9]$/.test(keyId)) return buf + keyId;
  if (keyId === 'DOT') return buf.includes('.') ? buf : (buf || '0') + '.';
  if (keyId === 'SUB' || keyId === 'NEG') {
    return buf.startsWith('-') ? buf.slice(1) : '-' + buf;
  }
  if (keyId === 'DEL') return buf.slice(0, -1);
  return null;
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'LOAD_PERSISTED':
      return {
        ...state,
        mode: action.data.mode,
        setup: action.data.setup,
        memory: action.data.memory,
        statType: action.data.statType,
        statRows: action.data.statRows,
        numberBase: action.data.numberBase,
        history: action.data.history,
        solarCovered: action.data.solarCovered,
      };

    case 'TOGGLE_SOLAR':
      return { ...state, solarCovered: !state.solarCovered };

    case 'CLEAR_HISTORY':
      return { ...state, history: [], replayIndex: -1 };

    case 'DISMISS_BANNER':
      return { ...state, statusBanner: null };

    case 'SET_CONTRAST':
      return {
        ...state,
        setup: { ...state.setup, contrast: clampContrast(action.value) },
      };

    case 'SELECT_MODE':
      if (!state.poweredOn) return state;
      return enterMode(state, action.mode);

    case 'REPLAY_HISTORY': {
      if (!state.poweredOn) return state;
      return {
        ...state,
        mode: action.entry.mode,
        doc: insertNodesAtCursor(createEmptyDoc(), [makeNum(action.entry.exprRaw)]),
        lastResult: {
          text: action.entry.resultText,
          decimalText: action.entry.decimalText,
          isExact: action.entry.isExact,
        },
        screen: { kind: 'CALC' },
        statusBanner: 'Replayed',
      };
    }

    case 'INSERT_CONSTANT': {
      const c = lookupConstant(action.code);
      if (!c) return handleError(state, mathError(`Invalid constant ${action.code}`));
      return {
        ...state,
        doc: insertNodesAtCursor(state.doc, [makeConst(c.symbol, c.code)], undefined, state.insertMode),
        screen: { kind: 'CALC' },
        statusBanner: `${c.code}: ${c.symbol} (${c.unit || 'dimless'})`,
      };
    }

    case 'INSERT_CONVERSION': {
      const conv = lookupConversion(action.code);
      if (!conv) return handleError(state, mathError(`Invalid conversion ${action.code}`));
      return {
        ...state,
        doc: insertNodesAtCursor(
          state.doc,
          [makeConversion(conv.code, `${conv.from}▸${conv.to}`)],
          undefined,
          state.insertMode,
        ),
        screen: { kind: 'CALC' },
        statusBanner: `${conv.code}: ${conv.from}▸${conv.to}`,
      };
    }

    case 'SELECT_MENU_OPTION': {
      if (state.screen.kind !== 'MENU') return state;
      const def = MENUS[state.screen.menuId];
      const page = def?.pages[state.screen.page];
      const opt = page?.options[action.index];
      if (!opt) return state;
      return executeMenuAction(state, opt.actionId);
    }

    case 'PRESS_KEY': {
      const { keyId, forceShift, forceAlpha } = action;

      // Always allow ON key to power on and reset temporary screen state
      if (keyId === 'ON') {
        return {
          ...state,
          poweredOn: true,
          modifier: 'NONE',
          screen: { kind: 'CALC' },
          doc: createEmptyDoc(),
          lastResult: null,
          lastPayload: null,
          dmsDisplay: false,
          engShift: 0,
          statusBanner: null,
        };
      }

      if (!state.poweredOn) return state;

      // Handle ERROR screen recovery
      if (state.screen.kind === 'ERROR') {
        if (keyId === 'AC') {
          return { ...state, doc: createEmptyDoc(), lastResult: null, screen: { kind: 'CALC' } };
        }
        if (keyId === 'NAV_LEFT' || keyId === 'NAV_RIGHT') {
          return { ...state, doc: state.screen.returnDoc, screen: { kind: 'CALC' } };
        }
        return state;
      }

      // Modifier keys
      if (keyId === 'SHIFT') {
        if (state.screen.kind === 'MENU' && state.screen.menuId === 'SETUP') {
          return { ...state, modifier: 'SHIFT' };
        }
        return { ...state, modifier: state.modifier === 'SHIFT' ? 'NONE' : 'SHIFT' };
      }
      if (keyId === 'ALPHA') {
        return { ...state, modifier: state.modifier === 'ALPHA' ? 'NONE' : 'ALPHA' };
      }

      const mod: ModifierState = forceShift
        ? 'SHIFT'
        : forceAlpha
          ? 'ALPHA'
          : state.modifier;

      // SHIFT + AC = OFF
      if (mod === 'SHIFT' && keyId === 'AC') {
        return { ...state, poweredOn: false, modifier: 'NONE', screen: { kind: 'CALC' } };
      }

      // Active sub-screens
      if (state.screen.kind === 'MENU') {
        return handleMenuKey(state, keyId, mod);
      }
      if (state.screen.kind === 'CODE_INPUT') {
        return handleCodeInputKey(state, keyId);
      }
      if (state.screen.kind === 'FORMAT_DIGITS') {
        if (/^[0-9]$/.test(keyId)) {
          const d = parseInt(keyId, 10);
          const nextSetup: SetupConfig =
            state.screen.format === 'Fix'
              ? { ...state.setup, displayFormat: 'Fix', fixDigits: d }
              : { ...state.setup, displayFormat: 'Sci', sciDigits: d };
          return refreshLastResult({
            ...state,
            setup: nextSetup,
            modifier: 'NONE',
            screen: { kind: 'CALC' },
            statusBanner: `${state.screen.format} ${d}`,
          });
        }
        if (keyId === 'AC') return { ...state, modifier: 'NONE', screen: { kind: 'CALC' } };
        return state;
      }
      if (state.screen.kind === 'CONTRAST') {
        if (keyId === 'NAV_LEFT' || keyId === 'SUB') {
          return { ...state, setup: { ...state.setup, contrast: clampContrast(state.setup.contrast - 1) } };
        }
        if (keyId === 'NAV_RIGHT' || keyId === 'ADD') {
          return { ...state, setup: { ...state.setup, contrast: clampContrast(state.setup.contrast + 1) } };
        }
        if (keyId === 'AC' || keyId === 'EQ') {
          return { ...state, screen: { kind: 'CALC' } };
        }
        return state;
      }
      if (state.screen.kind === 'STAT_EDITOR') {
        return handleStatEditorKey(state, keyId);
      }
      if (state.screen.kind === 'MAT_DIM') {
        return handleMatDimKey(state, keyId);
      }
      if (state.screen.kind === 'MAT_EDITOR') {
        return handleMatEditorKey(state, keyId);
      }
      if (state.screen.kind === 'VCT_DIM') {
        return handleVctDimKey(state, keyId);
      }
      if (state.screen.kind === 'VCT_EDITOR') {
        return handleVctEditorKey(state, keyId);
      }
      if (state.screen.kind === 'EQN_EDITOR') {
        return handleEqnEditorKey(state, keyId);
      }
      if (state.screen.kind === 'EQN_RESULT') {
        return handleEqnResultKey(state, keyId);
      }
      if (state.screen.kind === 'TABLE_SETUP') {
        return handleTableSetupKey(state, keyId);
      }
      if (state.screen.kind === 'TABLE_VIEW') {
        return handleTableViewKey(state, keyId);
      }
      if (state.screen.kind === 'CALC_PROMPT') {
        return handleCalcPromptKey(state, keyId);
      }

      // Main CALC screen key handling
      return handleCalcScreenKey({ ...state, statusBanner: null }, keyId, mod);
    }

    default:
      return state;
  }
}

function handleMenuKey(state: CalculatorState, keyId: string, mod: ModifierState): CalculatorState {
  if (state.screen.kind !== 'MENU') return state;
  const def = MENUS[state.screen.menuId];
  if (!def) return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  const page = def.pages[state.screen.page];

  if (keyId === 'AC' || keyId === 'MODE') {
    if (mod === 'SHIFT' && keyId === 'MODE') {
      return { ...state, screen: { kind: 'MENU', menuId: 'SETUP', page: 0, selected: 0 }, modifier: 'NONE' };
    }
    return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  }

  // Contrast shortcut from SETUP page 2 down arrow or arrow navigation
  if (keyId === 'NAV_DOWN') {
    if (state.screen.menuId === 'SETUP' && state.screen.page === 0) {
      return { ...state, screen: { ...state.screen, page: 1, selected: 0 }, modifier: 'NONE' };
    }
    if (state.screen.menuId === 'SETUP' && state.screen.page === 1) {
      return { ...state, screen: { kind: 'CONTRAST' }, modifier: 'NONE' };
    }
    const next = Math.min(page.options.length - 1, state.screen.selected + 1);
    return { ...state, screen: { ...state.screen, selected: next } };
  }
  if (keyId === 'NAV_UP') {
    if (state.screen.menuId === 'SETUP' && state.screen.page === 1 && state.screen.selected === 0) {
      return { ...state, screen: { ...state.screen, page: 0, selected: 0 }, modifier: 'NONE' };
    }
    const prev = Math.max(0, state.screen.selected - 1);
    return { ...state, screen: { ...state.screen, selected: prev } };
  }
  if (keyId === 'NAV_RIGHT') {
    const next = Math.min(page.options.length - 1, state.screen.selected + 1);
    return { ...state, screen: { ...state.screen, selected: next } };
  }
  if (keyId === 'NAV_LEFT') {
    const prev = Math.max(0, state.screen.selected - 1);
    return { ...state, screen: { ...state.screen, selected: prev } };
  }
  if (keyId === 'EQ') {
    const opt = page.options[state.screen.selected];
    if (opt) return executeMenuAction({ ...state, modifier: 'NONE' }, opt.actionId);
    return state;
  }
  if (/^[1-9]$/.test(keyId)) {
    const opt = page.options.find((o) => o.num === keyId);
    if (opt) return executeMenuAction({ ...state, modifier: 'NONE' }, opt.actionId);
  }
  return state;
}

function handleCodeInputKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'CODE_INPUT') return state;
  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  if (keyId === 'DEL') {
    return { ...state, screen: { ...state.screen, digits: state.screen.digits.slice(0, -1) } };
  }
  if (/^[0-9]$/.test(keyId)) {
    const digits = state.screen.digits + keyId;
    if (digits.length === 2) {
      if (state.screen.target === 'CONST') {
        const c = lookupConstant(digits);
        if (!c) return handleError(state, mathError(`Invalid constant ${digits}`));
        return {
          ...state,
          modifier: 'NONE',
          doc: insertNodesAtCursor(state.doc, [makeConst(c.symbol, c.code)], undefined, state.insertMode),
          screen: { kind: 'CALC' },
          statusBanner: `${c.code}: ${c.symbol} (${c.unit || 'dimless'})`,
        };
      } else {
        const conv = lookupConversion(digits);
        if (!conv) return handleError(state, mathError(`Invalid conversion ${digits}`));
        return {
          ...state,
          modifier: 'NONE',
          doc: insertNodesAtCursor(
            state.doc,
            [makeConversion(conv.code, `${conv.from}▸${conv.to}`)],
            undefined,
            state.insertMode,
          ),
          screen: { kind: 'CALC' },
          statusBanner: `${conv.code}: ${conv.from}▸${conv.to}`,
        };
      }
    }
    return { ...state, screen: { ...state.screen, digits } };
  }
  return state;
}

function handleStatEditorKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'STAT_EDITOR') return state;
  const { rowIndex, col, inputBuffer } = state.screen;
  const is1Var = state.statType === '1-VAR';
  const cols: Array<'x' | 'y' | 'freq'> = is1Var
    ? state.setup.statFreq
      ? ['x', 'freq']
      : ['x']
    : state.setup.statFreq
      ? ['x', 'y', 'freq']
      : ['x', 'y'];

  if (keyId === 'AC') {
    return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  }
  if (keyId === 'SHIFT' || keyId === 'ALPHA') return state;
  if (state.modifier === 'SHIFT' && keyId === '1') {
    return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'STAT_MENU', page: 0, selected: 0 } };
  }
  if (keyId === 'EQ') {
    const val = inputBuffer.trim() === '' ? (col === 'freq' ? 1 : 0) : Number(inputBuffer);
    if (!Number.isFinite(val) || (col === 'freq' && val < 0)) {
      return handleError(state, mathError('Invalid stat value'));
    }
    const rows = [...state.statRows];
    while (rows.length <= rowIndex) {
      rows.push({ x: 0, y: 0, freq: 1 });
    }
    rows[rowIndex] = { ...rows[rowIndex], [col]: val };
    const nextRow = rowIndex + 1;
    return {
      ...state,
      statRows: rows,
      screen: { kind: 'STAT_EDITOR', rowIndex: nextRow, col, inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_UP') {
    return {
      ...state,
      screen: { ...state.screen, rowIndex: Math.max(0, rowIndex - 1), inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_DOWN') {
    return {
      ...state,
      screen: { ...state.screen, rowIndex: Math.min(state.statRows.length, rowIndex + 1), inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_RIGHT') {
    const cIdx = cols.indexOf(col);
    return {
      ...state,
      screen: { ...state.screen, col: cols[(cIdx + 1) % cols.length], inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_LEFT') {
    const cIdx = cols.indexOf(col);
    return {
      ...state,
      screen: { ...state.screen, col: cols[(cIdx - 1 + cols.length) % cols.length], inputBuffer: '' },
    };
  }
  if (keyId === 'DEL' && inputBuffer === '' && rowIndex < state.statRows.length) {
    const rows = [...state.statRows];
    rows.splice(rowIndex, 1);
    return { ...state, statRows: rows };
  }
  const updated = appendInputDigit(inputBuffer, keyId);
  if (updated !== null) {
    return { ...state, screen: { ...state.screen, inputBuffer: updated } };
  }
  return state;
}

function handleMatDimKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'MAT_DIM') return state;
  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' } };
  if (keyId === '1' || keyId === '2' || keyId === '3') {
    const n = parseInt(keyId, 10);
    if (state.screen.step === 'rows') {
      return { ...state, screen: { ...state.screen, rows: n, step: 'cols' } };
    }
    const mat = createMatrix(state.screen.rows, n, 0);
    return {
      ...state,
      memory: {
        ...state.memory,
        matrices: { ...state.memory.matrices, [state.screen.matName]: mat },
      },
      screen: { kind: 'MAT_EDITOR', matName: state.screen.matName, row: 0, col: 0, inputBuffer: '' },
    };
  }
  return state;
}

function handleMatEditorKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'MAT_EDITOR') return state;
  const { matName, row, col, inputBuffer } = state.screen;
  const mat = state.memory.matrices[matName];
  if (!mat) return { ...state, screen: { kind: 'CALC' } };

  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  if (keyId === 'EQ') {
    const val = inputBuffer.trim() === '' ? mat.values[row][col] : Number(inputBuffer);
    if (!Number.isFinite(val)) return handleError(state, mathError('Invalid matrix value'));
    const nextMat = cloneMatrix(mat) as MatrixData;
    nextMat.values[row][col] = val;
    let nextCol = col + 1;
    let nextRow = row;
    if (nextCol >= mat.cols) {
      nextCol = 0;
      nextRow = (row + 1) % mat.rows;
    }
    return {
      ...state,
      memory: { ...state.memory, matrices: { ...state.memory.matrices, [matName]: nextMat } },
      screen: { kind: 'MAT_EDITOR', matName, row: nextRow, col: nextCol, inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_LEFT') {
    return { ...state, screen: { ...state.screen, col: (col - 1 + mat.cols) % mat.cols, inputBuffer: '' } };
  }
  if (keyId === 'NAV_RIGHT') {
    return { ...state, screen: { ...state.screen, col: (col + 1) % mat.cols, inputBuffer: '' } };
  }
  if (keyId === 'NAV_UP') {
    return { ...state, screen: { ...state.screen, row: (row - 1 + mat.rows) % mat.rows, inputBuffer: '' } };
  }
  if (keyId === 'NAV_DOWN') {
    return { ...state, screen: { ...state.screen, row: (row + 1) % mat.rows, inputBuffer: '' } };
  }
  const updated = appendInputDigit(inputBuffer, keyId);
  if (updated !== null) return { ...state, screen: { ...state.screen, inputBuffer: updated } };
  return state;
}

function handleVctDimKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'VCT_DIM') return state;
  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' } };
  if (keyId === '1' || keyId === '2') {
    const dims: 2 | 3 = keyId === '1' ? 3 : 2;
    const v = createVector(dims);
    return {
      ...state,
      memory: { ...state.memory, vectors: { ...state.memory.vectors, [state.screen.vctName]: v } },
      screen: { kind: 'VCT_EDITOR', vctName: state.screen.vctName, idx: 0, inputBuffer: '' },
    };
  }
  return state;
}

function handleVctEditorKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'VCT_EDITOR') return state;
  const { vctName, idx, inputBuffer } = state.screen;
  const vec = state.memory.vectors[vctName];
  if (!vec) return { ...state, screen: { kind: 'CALC' } };

  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' }, modifier: 'NONE' };
  if (keyId === 'EQ') {
    const val = inputBuffer.trim() === '' ? vec.values[idx] : Number(inputBuffer);
    if (!Number.isFinite(val)) return handleError(state, mathError('Invalid vector value'));
    const nextVec = cloneVector(vec) as VectorData;
    nextVec.values[idx] = val;
    return {
      ...state,
      memory: { ...state.memory, vectors: { ...state.memory.vectors, [vctName]: nextVec } },
      screen: { kind: 'VCT_EDITOR', vctName, idx: (idx + 1) % vec.dims, inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_LEFT' || keyId === 'NAV_UP') {
    return { ...state, screen: { ...state.screen, idx: (idx - 1 + vec.dims) % vec.dims, inputBuffer: '' } };
  }
  if (keyId === 'NAV_RIGHT' || keyId === 'NAV_DOWN') {
    return { ...state, screen: { ...state.screen, idx: (idx + 1) % vec.dims, inputBuffer: '' } };
  }
  const updated = appendInputDigit(inputBuffer, keyId);
  if (updated !== null) return { ...state, screen: { ...state.screen, inputBuffer: updated } };
  return state;
}

function handleEqnEditorKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'EQN_EDITOR') return state;
  const { eqnType, coeffs, activeIdx, inputBuffer } = state.screen;

  if (keyId === 'AC') return { ...state, screen: { kind: 'MENU', menuId: 'EQN_MENU', page: 0, selected: 0 } };
  if (keyId === 'EQ') {
    const val = inputBuffer.trim() === '' ? coeffs[activeIdx] : Number(inputBuffer);
    if (!Number.isFinite(val)) return handleError(state, mathError('Invalid coefficient'));
    const next = [...coeffs];
    next[activeIdx] = val;
    if (activeIdx < coeffs.length - 1) {
      return {
        ...state,
        screen: { kind: 'EQN_EDITOR', eqnType, coeffs: next, activeIdx: activeIdx + 1, inputBuffer: '' },
      };
    }
    // Solve equation!
    try {
      let solutions: EqnSolutionItem[];
      if (eqnType === 'SIMUL2') {
        const [x, y] = solveLinear2(next[0], next[1], next[2], next[3], next[4], next[5]);
        solutions = [
          { label: 'X', value: cMake(x, 0) },
          { label: 'Y', value: cMake(y, 0) },
        ];
      } else if (eqnType === 'SIMUL3') {
        const [x, y, z] = solveLinear3(
          [
            [next[0], next[1], next[2]],
            [next[4], next[5], next[6]],
            [next[8], next[9], next[10]],
          ],
          [next[3], next[7], next[11]],
        );
        solutions = [
          { label: 'X', value: cMake(x, 0) },
          { label: 'Y', value: cMake(y, 0) },
          { label: 'Z', value: cMake(z, 0) },
        ];
      } else if (eqnType === 'QUAD') {
        solutions = solveQuadratic(next[0], next[1], next[2]);
      } else {
        solutions = solveCubic(next[0], next[1], next[2], next[3]);
      }
      return {
        ...state,
        screen: { kind: 'EQN_RESULT', eqnType, solutions, activeIdx: 0 },
      };
    } catch (err) {
      return handleError(state, err);
    }
  }
  if (keyId === 'NAV_LEFT' || keyId === 'NAV_UP') {
    return {
      ...state,
      screen: { ...state.screen, activeIdx: Math.max(0, activeIdx - 1), inputBuffer: '' },
    };
  }
  if (keyId === 'NAV_RIGHT' || keyId === 'NAV_DOWN') {
    return {
      ...state,
      screen: { ...state.screen, activeIdx: Math.min(coeffs.length - 1, activeIdx + 1), inputBuffer: '' },
    };
  }
  const updated = appendInputDigit(inputBuffer, keyId);
  if (updated !== null) return { ...state, screen: { ...state.screen, inputBuffer: updated } };
  return state;
}

function handleEqnResultKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'EQN_RESULT') return state;
  const { solutions, activeIdx, eqnType } = state.screen;
  if (keyId === 'NAV_DOWN' || keyId === 'NAV_RIGHT' || keyId === 'EQ') {
    return {
      ...state,
      screen: { ...state.screen, activeIdx: (activeIdx + 1) % solutions.length },
    };
  }
  if (keyId === 'NAV_UP' || keyId === 'NAV_LEFT') {
    return {
      ...state,
      screen: { ...state.screen, activeIdx: (activeIdx - 1 + solutions.length) % solutions.length },
    };
  }
  if (keyId === 'AC') {
    const count = eqnType === 'SIMUL2' ? 6 : eqnType === 'SIMUL3' ? 12 : eqnType === 'QUAD' ? 3 : 4;
    return {
      ...state,
      screen: { kind: 'EQN_EDITOR', eqnType, coeffs: Array.from({ length: count }, () => 0), activeIdx: 0, inputBuffer: '' },
    };
  }
  return state;
}

function handleTableSetupKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'TABLE_SETUP') return state;
  const sc = state.screen;
  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' } };

  if (keyId === 'EQ') {
    if (sc.step === 'f') {
      if (!sc.buffer.trim()) return handleError(state, mathError('Enter f(X)'));
      return { ...state, screen: { ...sc, step: 'g', fExpr: sc.buffer, buffer: '' } };
    }
    if (sc.step === 'g') {
      return { ...state, screen: { ...sc, step: 'start', gExpr: sc.buffer.trim(), buffer: sc.start } };
    }
    if (sc.step === 'start') {
      return { ...state, screen: { ...sc, step: 'end', start: sc.buffer || '1', buffer: sc.end } };
    }
    if (sc.step === 'end') {
      return { ...state, screen: { ...sc, step: 'step', end: sc.buffer || '5', buffer: sc.stepVal } };
    }
    if (sc.step === 'step') {
      const startNum = Number(sc.start);
      const endNum = Number(sc.end);
      const stepNum = Number(sc.buffer || sc.stepVal);
      if (!Number.isFinite(startNum) || !Number.isFinite(endNum) || !Number.isFinite(stepNum) || stepNum <= 0) {
        return handleError(state, mathError('Invalid Step/Range'));
      }
      if (endNum < startNum) return handleError(state, mathError('End < Start'));
      const count = Math.floor((endNum - startNum) / stepNum) + 1;
      if (count > 30) return handleError(state, mathError('Range ERROR (max 30 rows)'));
      const rows: Array<{ x: number; fx: number | string; gx?: number | string }> = [];
      for (let i = 0; i < count; i++) {
        const x = Number((startNum + i * stepNum).toPrecision(12));
        let fx: number | string;
        try {
          const p = evaluateExpression(sc.fExpr, {
            mode: 'COMP',
            setup: state.setup,
            memory: state.memory,
            overrides: { X: x },
          });
          fx = p.kind === 'scalar' ? p.value.re : 'ERR';
        } catch {
          fx = 'ERROR';
        }
        let gx: number | string | undefined;
        if (sc.gExpr) {
          try {
            const p = evaluateExpression(sc.gExpr, {
              mode: 'COMP',
              setup: state.setup,
              memory: state.memory,
              overrides: { X: x },
            });
            gx = p.kind === 'scalar' ? p.value.re : 'ERR';
          } catch {
            gx = 'ERROR';
          }
        }
        rows.push({ x, fx, gx });
      }
      return {
        ...state,
        screen: { kind: 'TABLE_VIEW', fExpr: sc.fExpr, gExpr: sc.gExpr, rows, scrollIdx: 0 },
      };
    }
  }

  if (keyId === 'DEL') {
    return { ...state, screen: { ...sc, buffer: sc.buffer.slice(0, -1) } };
  }

  // Allow typing expressions for f/g
  if (sc.step === 'f' || sc.step === 'g') {
    const tokenMap: Record<string, string> = {
      ADD: '+',
      SUB: '-',
      MUL: '×',
      DIV: '÷',
      POW: '^',
      SQ: '^2',
      LP: '(',
      RP: state.modifier === 'ALPHA' ? 'X' : ')',
      SIN: 'sin(',
      COS: 'cos(',
      TAN: 'tan(',
      SQRT: '√(',
      LOG: 'log(',
      LN: 'ln(',
      DOT: '.',
    };
    if (/^[0-9]$/.test(keyId)) {
      return { ...state, modifier: 'NONE', screen: { ...sc, buffer: sc.buffer + keyId } };
    }
    if (keyId in tokenMap) {
      return { ...state, modifier: 'NONE', screen: { ...sc, buffer: sc.buffer + tokenMap[keyId] } };
    }
    return state;
  }

  const updated = appendInputDigit(sc.buffer, keyId);
  if (updated !== null) return { ...state, screen: { ...sc, buffer: updated } };
  return state;
}

function handleTableViewKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'TABLE_VIEW') return state;
  const { rows, scrollIdx, fExpr, gExpr } = state.screen;
  if (keyId === 'AC') {
    return {
      ...state,
      screen: { kind: 'TABLE_SETUP', step: 'f', fExpr, gExpr, start: '1', end: '5', stepVal: '1', buffer: fExpr },
    };
  }
  if (keyId === 'NAV_DOWN') {
    return { ...state, screen: { ...state.screen, scrollIdx: Math.min(Math.max(0, rows.length - 1), scrollIdx + 1) } };
  }
  if (keyId === 'NAV_UP') {
    return { ...state, screen: { ...state.screen, scrollIdx: Math.max(0, scrollIdx - 1) } };
  }
  return state;
}

function handleCalcPromptKey(state: CalculatorState, keyId: string): CalculatorState {
  if (state.screen.kind !== 'CALC_PROMPT') return state;
  const sc = state.screen;
  if (keyId === 'AC') return { ...state, screen: { kind: 'CALC' } };
  if (keyId === 'EQ') {
    const varName = sc.vars[sc.idx];
    const v = sc.buffer.trim() === '' ? (state.memory.variables[varName]?.re ?? 0) : Number(sc.buffer);
    if (!Number.isFinite(v)) return handleError(state, mathError('Invalid variable value'));
    const nextVals = { ...sc.values, [varName]: v };
    if (sc.idx < sc.vars.length - 1) {
      const nextVar = sc.vars[sc.idx + 1];
      return {
        ...state,
        screen: {
          ...sc,
          idx: sc.idx + 1,
          values: nextVals,
          buffer: String(state.memory.variables[nextVar]?.re ?? 0),
        },
      };
    }
    try {
      const updatedVars = { ...state.memory.variables };
      for (const k of sc.vars) updatedVars[k] = cMake(nextVals[k], 0);
      const nextMem = { ...state.memory, variables: updatedVars };

      if (sc.isSolve) {
        const res = solveExpressionForX(sc.exprStr, nextVals.X ?? 0, {
          mode: 'COMP',
          setup: state.setup,
          memory: nextMem,
        });
        const rText = formatRealNumber(res.root, state.setup).text;
        return {
          ...state,
          memory: {
            ...nextMem,
            variables: { ...nextMem.variables, X: cMake(res.root, 0) },
          },
          lastPayload: { kind: 'scalar', value: cMake(res.root, 0), exact: null },
          lastResult: { text: `X = ${rText}`, isExact: false, decimalText: rText },
          screen: { kind: 'CALC' },
          statusBanner: `L−R = ${res.residual.toExponential(2)}`,
        };
      }

      const payload = evaluateExpression(sc.exprStr, {
        mode: state.mode,
        setup: state.setup,
        memory: nextMem,
        overrides: nextVals,
      });
      if (payload.kind !== 'scalar') throw mathError('Expected scalar');
      const fmt = formatCalculationResult(payload.value, payload.exact, state.setup);
      return {
        ...state,
        memory: { ...nextMem, ans: payload.value },
        lastPayload: payload,
        lastResult: fmt,
        screen: { kind: 'CALC' },
      };
    } catch (err) {
      return handleError(state, err);
    }
  }
  const updated = appendInputDigit(sc.buffer, keyId);
  if (updated !== null) return { ...state, screen: { ...sc, buffer: updated } };
  return state;
}

function handleCalcScreenKey(
  state: CalculatorState,
  keyId: string,
  mod: ModifierState,
): CalculatorState {
  // Handle STO / RCL target key
  if (mod === 'STO' || mod === 'RCL') {
    const varName = KEY_TO_VARIABLE[keyId];
    if (varName) {
      if (mod === 'RCL') {
        const v = state.memory.variables[varName];
        const text = formatComplexNumber(v, state.setup);
        return {
          ...state,
          modifier: 'NONE',
          doc: insertNodesAtCursor(state.doc, [makeVar(varName)]),
          lastResult: { text, isExact: false, decimalText: text },
          statusBanner: `${varName} = ${text}`,
        };
      }
      // STO: store current result or evaluated doc
      let valToStore: ComplexValue;
      if (state.lastPayload?.kind === 'scalar' && state.doc.root.length === 0) {
        valToStore = state.lastPayload.value;
      } else {
        try {
          const p = evaluateExpression(astToString(state.doc.root), {
            mode: state.mode,
            setup: state.setup,
            memory: state.memory,
          });
          if (p.kind !== 'scalar') throw mathError('Cannot store non-scalar');
          valToStore = p.value;
        } catch (err) {
          return handleError(state, err);
        }
      }
      const nextVars = { ...state.memory.variables, [varName]: valToStore };
      const text = formatComplexNumber(valToStore, state.setup);
      return {
        ...state,
        modifier: 'NONE',
        memory: { ...state.memory, variables: nextVars },
        lastResult: { text, isExact: false, decimalText: text },
        statusBanner: `→ ${varName}`,
      };
    }
    return { ...state, modifier: 'NONE' };
  }

  // MODE / SETUP
  if (keyId === 'MODE') {
    if (mod === 'SHIFT') {
      return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'SETUP', page: 0, selected: 0 } };
    }
    return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'MODE', page: 0, selected: 0 } };
  }

  // AC / DEL
  if (keyId === 'AC') {
    return {
      ...state,
      modifier: 'NONE',
      doc: createEmptyDoc(),
      lastResult: null,
      dmsDisplay: false,
      engShift: 0,
      replayIndex: -1,
    };
  }
  if (keyId === 'DEL') {
    if (mod === 'SHIFT') {
      return { ...state, modifier: 'NONE', insertMode: !state.insertMode, statusBanner: state.insertMode ? 'OVR' : 'INS' };
    }
    return { ...state, modifier: 'NONE', doc: deleteBeforeCursor(state.doc) };
  }

  // Navigation arrows (AST cursor or history replay)
  if (keyId === 'NAV_LEFT') {
    return { ...state, modifier: 'NONE', doc: moveCursorLeft(state.doc) };
  }
  if (keyId === 'NAV_RIGHT') {
    return { ...state, modifier: 'NONE', doc: moveCursorRight(state.doc) };
  }
  if (keyId === 'NAV_UP') {
    if (state.doc.cursor.path.length > 0) {
      return { ...state, modifier: 'NONE', doc: moveCursorVertical(state.doc, 'up') };
    }
    if (state.history.length > 0) {
      const nextIdx = Math.min(state.history.length - 1, state.replayIndex + 1);
      const entry = state.history[nextIdx];
      return {
        ...state,
        modifier: 'NONE',
        replayIndex: nextIdx,
        doc: insertNodesAtCursor(createEmptyDoc(), [makeNum(entry.exprRaw)]),
        lastResult: { text: entry.resultText, decimalText: entry.decimalText, isExact: entry.isExact },
      };
    }
    return state;
  }
  if (keyId === 'NAV_DOWN') {
    if (state.doc.cursor.path.length > 0) {
      return { ...state, modifier: 'NONE', doc: moveCursorVertical(state.doc, 'down') };
    }
    if (state.replayIndex > 0) {
      const nextIdx = state.replayIndex - 1;
      const entry = state.history[nextIdx];
      return {
        ...state,
        modifier: 'NONE',
        replayIndex: nextIdx,
        doc: insertNodesAtCursor(createEmptyDoc(), [makeNum(entry.exprRaw)]),
        lastResult: { text: entry.resultText, decimalText: entry.decimalText, isExact: entry.isExact },
      };
    }
    return { ...state, modifier: 'NONE', replayIndex: -1, doc: createEmptyDoc(), lastResult: null };
  }

  // EQ (= / ≈)
  if (keyId === 'EQ') {
    return evaluateCurrentDoc(state, mod === 'SHIFT');
  }

  // S⇔D toggle exact/decimal
  if (keyId === 'SD' && mod === 'NONE') {
    if (!state.lastPayload || state.lastPayload.kind !== 'scalar') return state;
    if (state.lastResult?.isExact) {
      const dec = formatCalculationResult(state.lastPayload.value, state.lastPayload.exact, state.setup, {
        forceDecimal: true,
      });
      return { ...state, lastResult: dec, dmsDisplay: false };
    }
    if (state.lastPayload.exact) {
      const ex = formatCalculationResult(state.lastPayload.value, state.lastPayload.exact, state.setup, {
        forceDecimal: false,
      });
      return { ...state, lastResult: ex, dmsDisplay: false };
    }
    return state;
  }

  // ENG notation shift
  if (keyId === 'ENG' && mod === 'NONE') {
    if (state.lastPayload?.kind === 'scalar') {
      const nextShift = state.engShift + 1;
      return {
        ...state,
        engShift: nextShift,
        lastResult: formatCalculationResult(state.lastPayload.value, null, state.setup, {
          forceDecimal: true,
          engShift: nextShift,
        }),
      };
    }
    return state;
  }
  if (keyId === 'ENG' && mod === 'SHIFT') {
    if (state.lastPayload?.kind === 'scalar') {
      const nextShift = state.engShift - 1;
      return {
        ...state,
        modifier: 'NONE',
        engShift: nextShift,
        lastResult: formatCalculationResult(state.lastPayload.value, null, state.setup, {
          forceDecimal: true,
          engShift: nextShift,
        }),
      };
    }
    return { ...state, modifier: 'NONE' };
  }

  // RCL / STO
  if (keyId === 'RCL') {
    return { ...state, modifier: mod === 'SHIFT' ? 'STO' : 'RCL' };
  }

  // M+ / M−
  if (keyId === 'MPLUS' && (mod === 'NONE' || mod === 'SHIFT')) {
    let val: ComplexValue;
    try {
      if (state.doc.root.length > 0) {
        const p = evaluateExpression(astToString(state.doc.root), {
          mode: state.mode,
          setup: state.setup,
          memory: state.memory,
        });
        if (p.kind !== 'scalar') throw mathError('M+ requires scalar');
        val = p.value;
      } else if (state.lastPayload?.kind === 'scalar') {
        val = state.lastPayload.value;
      } else {
        return { ...state, modifier: 'NONE' };
      }
      const nextM = mod === 'SHIFT' ? cSub(state.memory.variables.M, val) : cAdd(state.memory.variables.M, val);
      const text = formatComplexNumber(val, state.setup);
      return {
        ...state,
        modifier: 'NONE',
        memory: { ...state.memory, variables: { ...state.memory.variables, M: nextM } },
        lastResult: { text, isExact: false, decimalText: text },
        statusBanner: mod === 'SHIFT' ? 'M−' : 'M+',
      };
    } catch (err) {
      return handleError(state, err);
    }
  }

  // ALPHA variable letters (A-F, X, Y, M) + special alpha keys
  if (mod === 'ALPHA') {
    if (keyId === 'CALC') {
      return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('=')], undefined, state.insertMode) };
    }
    if (keyId === 'EXP') {
      return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeConst('e')], undefined, state.insertMode) };
    }
    if (keyId === 'ENG') {
      return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeComplexUnit()], undefined, state.insertMode) };
    }
    if (keyId === 'DOT') {
      return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('RanInt#'), makeOpenParen()], undefined, state.insertMode) };
    }
    // BASE-N base switching keys on row 3
    if (state.mode === 'BASE-N') {
      const baseMap: Record<string, NumberBase> = { SQ: 'DEC', POW: 'HEX', LOG: 'BIN', LN: 'OCT' };
      if (keyId in baseMap) {
        const nextBase = baseMap[keyId];
        const v = state.lastBaseResult ?? state.memory.ansBase;
        const formatted = formatBaseN(v, nextBase);
        return {
          ...state,
          modifier: 'NONE',
          numberBase: nextBase,
          lastResult: { text: formatted, isExact: true, decimalText: String(v) },
          statusBanner: nextBase,
        };
      }
    }
    const vName = KEY_TO_VARIABLE[keyId];
    if (vName) {
      return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeVar(vName)], undefined, state.insertMode) };
    }
    return { ...state, modifier: 'NONE' };
  }

  // SHIFT secondary keys
  if (mod === 'SHIFT') {
    switch (keyId) {
      case '7':
        return { ...state, modifier: 'NONE', screen: { kind: 'CODE_INPUT', target: 'CONST', digits: '' } };
      case '8':
        return { ...state, modifier: 'NONE', screen: { kind: 'CODE_INPUT', target: 'CONV', digits: '' } };
      case '9':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'CLR', page: 0, selected: 0 } };
      case '1':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'STAT_MENU', page: 0, selected: 0 } };
      case '2':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'CMPLX_MENU', page: 0, selected: 0 } };
      case '3':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'BASE_MENU', page: 0, selected: 0 } };
      case '4':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'MATRIX_MENU', page: 0, selected: 0 } };
      case '5':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'VECTOR_MENU', page: 0, selected: 0 } };
      case '6':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('nPr')], undefined, state.insertMode) };
      case 'MUL':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('nCr')], undefined, state.insertMode) };
      case 'DIV':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('Pol'), makeOpenParen()], undefined, state.insertMode) };
      case 'ADD':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('Rec'), makeOpenParen()], undefined, state.insertMode) };
      case '0':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('Rnd'), makeOpenParen()], undefined, state.insertMode) };
      case 'DOT':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('Ran#')], undefined, state.insertMode) };
      case 'EXP':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeConst('π')], undefined, state.insertMode) };
      case 'ANS':
        return { ...state, modifier: 'NONE', screen: { kind: 'MENU', menuId: 'DRG', page: 0, selected: 0 } };
      case 'INV':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('!')], undefined, state.insertMode) };
      case 'FRAC':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeMixedFraction()], 'whole', state.insertMode) };
      case 'SQRT':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('∛'), makeOpenParen()], undefined, state.insertMode) };
      case 'SQ':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('³')], undefined, state.insertMode) };
      case 'POW':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeNthRoot()], 'index', state.insertMode) };
      case 'LOG':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('10^'), makeOpenParen()], undefined, state.insertMode) };
      case 'LN':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('e^'), makeOpenParen()], undefined, state.insertMode) };
      case 'LOGB':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeSummation()], 'expr', state.insertMode) };
      case 'INT':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeDerivative()], 'expr', state.insertMode) };
      case 'CALC': {
        const exprStr = astToString(state.doc.root);
        if (!exprStr.trim()) return { ...state, modifier: 'NONE' };
        return {
          ...state,
          modifier: 'NONE',
          screen: {
            kind: 'CALC_PROMPT',
            vars: ['X'],
            idx: 0,
            values: { X: state.memory.variables.X.re },
            buffer: String(state.memory.variables.X.re),
            isSolve: true,
            exprStr,
          },
        };
      }
      case 'NEG':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('∠')], undefined, state.insertMode) };
      case 'HYP':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeAbs()], 'body', state.insertMode) };
      case 'SIN':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('sin⁻¹'), makeOpenParen()], undefined, state.insertMode) };
      case 'COS':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('cos⁻¹'), makeOpenParen()], undefined, state.insertMode) };
      case 'TAN':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeFunc('tan⁻¹'), makeOpenParen()], undefined, state.insertMode) };
      case 'LP':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp('%')], undefined, state.insertMode) };
      case 'RP':
        return { ...state, modifier: 'NONE', doc: insertNodesAtCursor(state.doc, [makeOp(',')], undefined, state.insertMode) };
      default:
        return { ...state, modifier: 'NONE' };
    }
  }

  // BASE-N base switching shortcuts (row 3 primary functions work directly in BASE-N!)
  if (state.mode === 'BASE-N') {
    const baseMap: Record<string, NumberBase> = { SQ: 'DEC', POW: 'HEX', LOG: 'BIN', LN: 'OCT' };
    if (keyId in baseMap) {
      const nextBase = baseMap[keyId];
      const v = state.lastBaseResult ?? state.memory.ansBase;
      const formatted = formatBaseN(v, nextBase);
      return {
        ...state,
        numberBase: nextBase,
        lastResult: { text: formatted, isExact: true, decimalText: String(v) },
        statusBanner: nextBase,
      };
    }
  }

  // DMS display toggle when pressing °′″ after a result
  if (keyId === 'DMS' && state.doc.root.length === 0 && state.lastPayload?.kind === 'scalar') {
    const nextDms = !state.dmsDisplay;
    return {
      ...state,
      dmsDisplay: nextDms,
      lastResult: formatCalculationResult(state.lastPayload.value, state.lastPayload.exact, state.setup, {
        dmsMode: nextDms,
      }),
    };
  }

  // CALC button
  if (keyId === 'CALC') {
    const exprStr = astToString(state.doc.root);
    if (!exprStr.trim()) return state;
    const vars = Array.from(new Set((exprStr.match(/\b[A-FXYM]\b/g) ?? []) as VariableName[]));
    if (vars.length === 0) return evaluateCurrentDoc(state);
    const first = vars[0];
    return {
      ...state,
      screen: {
        kind: 'CALC_PROMPT',
        vars,
        idx: 0,
        values: {},
        buffer: String(state.memory.variables[first]?.re ?? 0),
        isSolve: false,
        exprStr,
      },
    };
  }

  // HYP menu
  if (keyId === 'HYP') {
    return { ...state, screen: { kind: 'MENU', menuId: 'HYP', page: 0, selected: 0 } };
  }

  // Digits (with BASE-N validation)
  if (/^[0-9]$/.test(keyId)) {
    if (state.mode === 'BASE-N' && !isValidBaseDigit(keyId, state.numberBase)) {
      return { ...state, statusBanner: `Invalid in ${state.numberBase}` };
    }
    return { ...state, doc: insertNodesAtCursor(state.doc, [makeNum(keyId)], undefined, state.insertMode) };
  }

  // Primary keys
  switch (keyId) {
    case 'DOT':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeNum('.')], undefined, state.insertMode) };
    case 'ADD':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('+')], undefined, state.insertMode) };
    case 'SUB':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('-')], undefined, state.insertMode) };
    case 'MUL':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('×')], undefined, state.insertMode) };
    case 'DIV':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('÷')], undefined, state.insertMode) };
    case 'NEG':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('(-)')], undefined, state.insertMode) };
    case 'DMS':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeDms()], undefined, state.insertMode) };
    case 'EXP':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('×10^')], undefined, state.insertMode) };
    case 'ANS':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeVar('Ans')], undefined, state.insertMode) };
    case 'LP':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOpenParen()], undefined, state.insertMode) };
    case 'RP':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeCloseParen()], undefined, state.insertMode) };
    case 'FRAC':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFraction()], 'num', state.insertMode) };
    case 'SQRT':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeRadical()], 'radicand', state.insertMode) };
    case 'SQ':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('²')], undefined, state.insertMode) };
    case 'POW':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makePower()], 'exponent', state.insertMode) };
    case 'INV':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeOp('⁻¹')], undefined, state.insertMode) };
    case 'LOG':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFunc('log'), makeOpenParen()], undefined, state.insertMode) };
    case 'LN':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFunc('ln'), makeOpenParen()], undefined, state.insertMode) };
    case 'LOGB':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeLogBase()], 'base', state.insertMode) };
    case 'INT':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeIntegral()], 'integrand', state.insertMode) };
    case 'SIN':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFunc('sin'), makeOpenParen()], undefined, state.insertMode) };
    case 'COS':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFunc('cos'), makeOpenParen()], undefined, state.insertMode) };
    case 'TAN':
      return { ...state, doc: insertNodesAtCursor(state.doc, [makeFunc('tan'), makeOpenParen()], undefined, state.insertMode) };
    default:
      return state;
  }
}

function makeOpenParen() {
  return {
    id: `lp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    type: 'paren' as const,
    body: { id: `b_${Date.now()}`, children: [] },
    open: '(' as const,
    close: ')' as const,
    isToken: 'open' as const,
  };
}

function makeCloseParen() {
  return {
    id: `rp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    type: 'paren' as const,
    body: { id: `b_${Date.now()}`, children: [] },
    open: '(' as const,
    close: ')' as const,
    isToken: 'close' as const,
  };
}

export function isErrorInstance(e: unknown): e is CalculatorError {
  return e instanceof CalculatorError;
}
