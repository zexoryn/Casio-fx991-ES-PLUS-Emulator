export interface MenuOption {
  num: string; // '1'..'8'
  label: string;
  actionId: string;
}

export interface MenuPage {
  title: string;
  columns: 1 | 2;
  options: readonly MenuOption[];
}

export interface MenuDefinition {
  id: string;
  pages: readonly MenuPage[];
}

export const MENUS: Record<string, MenuDefinition> = {
  MODE: {
    id: 'MODE',
    pages: [
      {
        title: 'MODE',
        columns: 2,
        options: [
          { num: '1', label: 'COMP', actionId: 'mode:COMP' },
          { num: '2', label: 'CMPLX', actionId: 'mode:CMPLX' },
          { num: '3', label: 'STAT', actionId: 'mode:STAT' },
          { num: '4', label: 'BASE-N', actionId: 'mode:BASE-N' },
          { num: '5', label: 'EQN', actionId: 'mode:EQN' },
          { num: '6', label: 'MATRIX', actionId: 'mode:MATRIX' },
          { num: '7', label: 'TABLE', actionId: 'mode:TABLE' },
          { num: '8', label: 'VECTOR', actionId: 'mode:VECTOR' },
        ],
      },
    ],
  },

  SETUP: {
    id: 'SETUP',
    pages: [
      {
        title: 'SETUP',
        columns: 2,
        options: [
          { num: '1', label: 'MthIO', actionId: 'setup:io:MthIO' },
          { num: '2', label: 'LineIO', actionId: 'setup:io:LineIO' },
          { num: '3', label: 'Deg', actionId: 'setup:angle:Deg' },
          { num: '4', label: 'Rad', actionId: 'setup:angle:Rad' },
          { num: '5', label: 'Gra', actionId: 'setup:angle:Gra' },
          { num: '6', label: 'Fix', actionId: 'setup:fmt:Fix' },
          { num: '7', label: 'Sci', actionId: 'setup:fmt:Sci' },
          { num: '8', label: 'Norm', actionId: 'setup:fmt:Norm' },
        ],
      },
      {
        title: 'SETUP (2/2)',
        columns: 2,
        options: [
          { num: '1', label: 'ab/c', actionId: 'setup:frac:ab/c' },
          { num: '2', label: 'd/c', actionId: 'setup:frac:d/c' },
          { num: '3', label: 'a+bi', actionId: 'setup:cmplx:a+bi' },
          { num: '4', label: 'r∠θ', actionId: 'setup:cmplx:r∠θ' },
          { num: '5', label: 'STAT OFF', actionId: 'setup:statFreq:false' },
          { num: '6', label: 'STAT ON', actionId: 'setup:statFreq:true' },
          { num: '7', label: 'Dot', actionId: 'setup:sep:Dot' },
          { num: '8', label: 'Comma', actionId: 'setup:sep:Comma' },
        ],
      },
    ],
  },

  SETUP_NORM: {
    id: 'SETUP_NORM',
    pages: [
      {
        title: 'Norm 1~2?',
        columns: 2,
        options: [
          { num: '1', label: 'Norm 1', actionId: 'setup:norm:1' },
          { num: '2', label: 'Norm 2', actionId: 'setup:norm:2' },
        ],
      },
    ],
  },

  CLR: {
    id: 'CLR',
    pages: [
      {
        title: 'Clear ?',
        columns: 1,
        options: [
          { num: '1', label: 'Setup', actionId: 'clr:setup' },
          { num: '2', label: 'Memory', actionId: 'clr:memory' },
          { num: '3', label: 'All', actionId: 'clr:all' },
        ],
      },
    ],
  },

  HYP: {
    id: 'HYP',
    pages: [
      {
        title: 'HYPERBOLIC',
        columns: 2,
        options: [
          { num: '1', label: 'sinh', actionId: 'insertFn:sinh' },
          { num: '2', label: 'cosh', actionId: 'insertFn:cosh' },
          { num: '3', label: 'tanh', actionId: 'insertFn:tanh' },
          { num: '4', label: 'sinh⁻¹', actionId: 'insertFn:sinh⁻¹' },
          { num: '5', label: 'cosh⁻¹', actionId: 'insertFn:cosh⁻¹' },
          { num: '6', label: 'tanh⁻¹', actionId: 'insertFn:tanh⁻¹' },
        ],
      },
    ],
  },

  DRG: {
    id: 'DRG',
    pages: [
      {
        title: 'DRG▸',
        columns: 3 as 2,
        options: [
          { num: '1', label: 'D', actionId: 'drg:Deg' },
          { num: '2', label: 'R', actionId: 'drg:Rad' },
          { num: '3', label: 'G', actionId: 'drg:Gra' },
        ],
      },
    ],
  },

  CMPLX_MENU: {
    id: 'CMPLX_MENU',
    pages: [
      {
        title: 'CMPLX',
        columns: 2,
        options: [
          { num: '1', label: 'arg', actionId: 'insertFn:Arg' },
          { num: '2', label: 'Conjg', actionId: 'insertFn:Conjg' },
          { num: '3', label: '▸r∠θ', actionId: 'cmplx:polar' },
          { num: '4', label: '▸a+bi', actionId: 'cmplx:rect' },
        ],
      },
    ],
  },

  BASE_MENU: {
    id: 'BASE_MENU',
    pages: [
      {
        title: 'BASE',
        columns: 2,
        options: [
          { num: '1', label: 'and', actionId: 'baseOp:AND' },
          { num: '2', label: 'or', actionId: 'baseOp:OR' },
          { num: '3', label: 'xor', actionId: 'baseOp:XOR' },
          { num: '4', label: 'xnor', actionId: 'baseOp:XNOR' },
          { num: '5', label: 'Not', actionId: 'baseOp:Not' },
          { num: '6', label: 'Neg', actionId: 'baseOp:Neg' },
        ],
      },
    ],
  },

  EQN_MENU: {
    id: 'EQN_MENU',
    pages: [
      {
        title: 'EQN',
        columns: 1,
        options: [
          { num: '1', label: 'anX+bnY=cn', actionId: 'eqn:SIMUL2' },
          { num: '2', label: 'anX+bnY+cnZ=dn', actionId: 'eqn:SIMUL3' },
          { num: '3', label: 'aX²+bX+c=0', actionId: 'eqn:QUAD' },
          { num: '4', label: 'aX³+bX²+cX+d=0', actionId: 'eqn:CUBIC' },
        ],
      },
    ],
  },

  STAT_TYPE: {
    id: 'STAT_TYPE',
    pages: [
      {
        title: 'STAT TYPE',
        columns: 2,
        options: [
          { num: '1', label: '1-VAR', actionId: 'statType:1-VAR' },
          { num: '2', label: 'A+BX', actionId: 'statType:A+BX' },
          { num: '3', label: '_+CX²', actionId: 'statType:_+CX2' },
          { num: '4', label: 'ln X', actionId: 'statType:ln X' },
          { num: '5', label: 'e^X', actionId: 'statType:e^X' },
          { num: '6', label: 'A·B^X', actionId: 'statType:A·B^X' },
          { num: '7', label: 'A·X^B', actionId: 'statType:A·X^B' },
          { num: '8', label: '1/X', actionId: 'statType:1/X' },
        ],
      },
    ],
  },

  STAT_MENU: {
    id: 'STAT_MENU',
    pages: [
      {
        title: 'STAT',
        columns: 2,
        options: [
          { num: '1', label: 'Type', actionId: 'menu:STAT_TYPE' },
          { num: '2', label: 'Data', actionId: 'stat:data' },
          { num: '3', label: 'Sum', actionId: 'menu:STAT_SUM' },
          { num: '4', label: 'Var', actionId: 'menu:STAT_VAR' },
          { num: '5', label: 'Reg', actionId: 'menu:STAT_REG' },
          { num: '6', label: 'Distr', actionId: 'menu:STAT_DISTR' },
          { num: '7', label: 'MinMax', actionId: 'menu:STAT_MINMAX' },
        ],
      },
    ],
  },

  STAT_SUM: {
    id: 'STAT_SUM',
    pages: [
      {
        title: 'Sum',
        columns: 2,
        options: [
          { num: '1', label: 'Σx²', actionId: 'statVal:sumX2' },
          { num: '2', label: 'Σx', actionId: 'statVal:sumX' },
          { num: '3', label: 'Σy²', actionId: 'statVal:sumY2' },
          { num: '4', label: 'Σy', actionId: 'statVal:sumY' },
          { num: '5', label: 'Σxy', actionId: 'statVal:sumXY' },
          { num: '6', label: 'Σx³', actionId: 'statVal:sumX3' },
          { num: '7', label: 'Σx²y', actionId: 'statVal:sumX2Y' },
          { num: '8', label: 'Σx⁴', actionId: 'statVal:sumX4' },
        ],
      },
    ],
  },

  STAT_VAR: {
    id: 'STAT_VAR',
    pages: [
      {
        title: 'Var',
        columns: 2,
        options: [
          { num: '1', label: 'n', actionId: 'statVal:n' },
          { num: '2', label: 'x̄', actionId: 'statVal:meanX' },
          { num: '3', label: 'σx', actionId: 'statVal:popStdX' },
          { num: '4', label: 'sx', actionId: 'statVal:sampStdX' },
          { num: '5', label: 'ȳ', actionId: 'statVal:meanY' },
          { num: '6', label: 'σy', actionId: 'statVal:popStdY' },
          { num: '7', label: 'sy', actionId: 'statVal:sampStdY' },
        ],
      },
    ],
  },

  STAT_REG: {
    id: 'STAT_REG',
    pages: [
      {
        title: 'Reg',
        columns: 2,
        options: [
          { num: '1', label: 'A', actionId: 'statReg:A' },
          { num: '2', label: 'B', actionId: 'statReg:B' },
          { num: '3', label: 'C', actionId: 'statReg:C' },
          { num: '4', label: 'r', actionId: 'statReg:r' },
        ],
      },
    ],
  },

  STAT_DISTR: {
    id: 'STAT_DISTR',
    pages: [
      {
        title: 'Distr',
        columns: 2,
        options: [
          { num: '1', label: 'P(', actionId: 'insertFn:P' },
          { num: '2', label: 'Q(', actionId: 'insertFn:Q' },
          { num: '3', label: 'R(', actionId: 'insertFn:R' },
          { num: '4', label: 't(', actionId: 'insertFn:t' },
        ],
      },
    ],
  },

  STAT_MINMAX: {
    id: 'STAT_MINMAX',
    pages: [
      {
        title: 'MinMax',
        columns: 2,
        options: [
          { num: '1', label: 'minX', actionId: 'statVal:minX' },
          { num: '2', label: 'maxX', actionId: 'statVal:maxX' },
          { num: '3', label: 'minY', actionId: 'statVal:minY' },
          { num: '4', label: 'maxY', actionId: 'statVal:maxY' },
        ],
      },
    ],
  },

  MATRIX_MENU: {
    id: 'MATRIX_MENU',
    pages: [
      {
        title: 'MATRIX',
        columns: 2,
        options: [
          { num: '1', label: 'Dim', actionId: 'menu:MATRIX_DIM_SEL' },
          { num: '2', label: 'Data', actionId: 'menu:MATRIX_DATA_SEL' },
          { num: '3', label: 'MatA', actionId: 'insertMat:MatA' },
          { num: '4', label: 'MatB', actionId: 'insertMat:MatB' },
          { num: '5', label: 'MatC', actionId: 'insertMat:MatC' },
          { num: '6', label: 'MatAns', actionId: 'insertMat:MatAns' },
          { num: '7', label: 'det(', actionId: 'insertFn:det' },
          { num: '8', label: 'Trn(', actionId: 'insertFn:Trn' },
        ],
      },
    ],
  },

  MATRIX_DIM_SEL: {
    id: 'MATRIX_DIM_SEL',
    pages: [
      {
        title: 'Matrix ?',
        columns: 1,
        options: [
          { num: '1', label: 'MatA', actionId: 'matDim:MatA' },
          { num: '2', label: 'MatB', actionId: 'matDim:MatB' },
          { num: '3', label: 'MatC', actionId: 'matDim:MatC' },
        ],
      },
    ],
  },

  MATRIX_DATA_SEL: {
    id: 'MATRIX_DATA_SEL',
    pages: [
      {
        title: 'Edit Matrix',
        columns: 1,
        options: [
          { num: '1', label: 'MatA', actionId: 'matEdit:MatA' },
          { num: '2', label: 'MatB', actionId: 'matEdit:MatB' },
          { num: '3', label: 'MatC', actionId: 'matEdit:MatC' },
        ],
      },
    ],
  },

  VECTOR_MENU: {
    id: 'VECTOR_MENU',
    pages: [
      {
        title: 'VECTOR',
        columns: 2,
        options: [
          { num: '1', label: 'Dim', actionId: 'menu:VECTOR_DIM_SEL' },
          { num: '2', label: 'Data', actionId: 'menu:VECTOR_DATA_SEL' },
          { num: '3', label: 'VctA', actionId: 'insertVct:VctA' },
          { num: '4', label: 'VctB', actionId: 'insertVct:VctB' },
          { num: '5', label: 'VctC', actionId: 'insertVct:VctC' },
          { num: '6', label: 'VctAns', actionId: 'insertVct:VctAns' },
          { num: '7', label: 'Dot', actionId: 'insertOp:Dot' },
          { num: '8', label: 'Abs(', actionId: 'insertFn:Abs' },
        ],
      },
    ],
  },

  VECTOR_DIM_SEL: {
    id: 'VECTOR_DIM_SEL',
    pages: [
      {
        title: 'Vector ?',
        columns: 1,
        options: [
          { num: '1', label: 'VctA', actionId: 'vctDim:VctA' },
          { num: '2', label: 'VctB', actionId: 'vctDim:VctB' },
          { num: '3', label: 'VctC', actionId: 'vctDim:VctC' },
        ],
      },
    ],
  },

  VECTOR_DATA_SEL: {
    id: 'VECTOR_DATA_SEL',
    pages: [
      {
        title: 'Edit Vector',
        columns: 1,
        options: [
          { num: '1', label: 'VctA', actionId: 'vctEdit:VctA' },
          { num: '2', label: 'VctB', actionId: 'vctEdit:VctB' },
          { num: '3', label: 'VctC', actionId: 'vctEdit:VctC' },
        ],
      },
    ],
  },
};
