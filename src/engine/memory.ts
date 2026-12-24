export interface ComplexValue {
  re: number;
  im: number;
}

export type VariableName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'X' | 'Y' | 'M';

export const VARIABLE_NAMES: readonly VariableName[] = ['A', 'B', 'C', 'D', 'E', 'F', 'X', 'Y', 'M'];

export type MatrixName = 'MatA' | 'MatB' | 'MatC' | 'MatAns';
export type VectorName = 'VctA' | 'VctB' | 'VctC' | 'VctAns';

export interface MatrixData {
  rows: number;
  cols: number;
  values: number[][];
}

export interface VectorData {
  dims: 2 | 3;
  values: number[];
}

export interface MemoryState {
  variables: Record<VariableName, ComplexValue>;
  ans: ComplexValue;
  ansBase: number;
  matrices: Record<MatrixName, MatrixData | null>;
  vectors: Record<VectorName, VectorData | null>;
}

export function zeroComplex(): ComplexValue {
  return { re: 0, im: 0 };
}

export function realComplex(val: number): ComplexValue {
  return { re: val, im: 0 };
}

export function createInitialMemory(): MemoryState {
  return {
    variables: {
      A: zeroComplex(),
      B: zeroComplex(),
      C: zeroComplex(),
      D: zeroComplex(),
      E: zeroComplex(),
      F: zeroComplex(),
      X: zeroComplex(),
      Y: zeroComplex(),
      M: zeroComplex(),
    },
    ans: zeroComplex(),
    ansBase: 0,
    matrices: {
      MatA: null,
      MatB: null,
      MatC: null,
      MatAns: null,
    },
    vectors: {
      VctA: null,
      VctB: null,
      VctC: null,
      VctAns: null,
    },
  };
}

export function hasNonZeroM(mem: MemoryState): boolean {
  return Math.abs(mem.variables.M.re) > 1e-14 || Math.abs(mem.variables.M.im) > 1e-14;
}

export function clearVariablesOnly(mem: MemoryState): MemoryState {
  return {
    ...mem,
    variables: {
      A: zeroComplex(),
      B: zeroComplex(),
      C: zeroComplex(),
      D: zeroComplex(),
      E: zeroComplex(),
      F: zeroComplex(),
      X: zeroComplex(),
      Y: zeroComplex(),
      M: zeroComplex(),
    },
  };
}

export function clearAllMemory(): MemoryState {
  return createInitialMemory();
}

export function cloneMatrix(mat: MatrixData | null): MatrixData | null {
  if (!mat) return null;
  return {
    rows: mat.rows,
    cols: mat.cols,
    values: mat.values.map((row) => [...row]),
  };
}

export function cloneVector(vec: VectorData | null): VectorData | null {
  if (!vec) return null;
  return {
    dims: vec.dims,
    values: [...vec.values],
  };
}
