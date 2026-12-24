/** Mathematical AST with stable IDs and AST-path cursor navigation */

let _nextId = 1;
export function genNodeId(prefix = 'n'): string {
  return `${prefix}_${_nextId++}`;
}

export function resetNodeIdCounter(): void {
  _nextId = 1;
}

export type AstNode =
  | NumberNode
  | ConstantNode
  | VariableNode
  | OperatorNode
  | FunctionNode
  | FractionNode
  | MixedFractionNode
  | RadicalNode
  | NthRootNode
  | PowerNode
  | LogBaseNode
  | IntegralNode
  | DerivativeNode
  | SummationNode
  | AbsNode
  | ParenNode
  | MatrixRefNode
  | VectorRefNode
  | ConversionNode
  | ComplexUnitNode
  | DmsNode;

export interface Slot {
  readonly id: string;
  readonly children: readonly AstNode[];
}

export interface NumberNode {
  readonly id: string;
  readonly type: 'number';
  readonly value: string; // raw digit text e.g. "12.5"
}

export interface ConstantNode {
  readonly id: string;
  readonly type: 'constant';
  readonly symbol: 'π' | 'e' | string;
  readonly constCode?: string; // "01".."40" for scientific constants
}

export interface VariableNode {
  readonly id: string;
  readonly type: 'variable';
  readonly name: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'X' | 'Y' | 'M' | 'Ans' | 'PreAns';
}

export interface OperatorNode {
  readonly id: string;
  readonly type: 'operator';
  readonly op:
    | '+'
    | '-'
    | '×'
    | '÷'
    | '·'
    | '×10^'
    | '∠'
    | 'nPr'
    | 'nCr'
    | 'AND'
    | 'OR'
    | 'XOR'
    | 'XNOR'
    | ','
    | '='
    | '!'
    | '%'
    | '⁻¹'
    | '²'
    | '³'
    | '(-)'
    | '°';
}

export interface FunctionNode {
  readonly id: string;
  readonly type: 'function';
  readonly name: string; // sin, cos, tan, sin⁻¹, log, ln, Pol, Rec, det, Trn, Arg, Conjg, ReP, ImP, Not, Neg, P(, Q(, R(, t(, etc.
  readonly args: readonly Slot[]; // if empty, treated as prefix function token followed by tokens
}

export interface FractionNode {
  readonly id: string;
  readonly type: 'fraction';
  readonly num: Slot;
  readonly den: Slot;
}

export interface MixedFractionNode {
  readonly id: string;
  readonly type: 'mixedFraction';
  readonly whole: Slot;
  readonly num: Slot;
  readonly den: Slot;
}

export interface RadicalNode {
  readonly id: string;
  readonly type: 'radical';
  readonly radicand: Slot;
}

export interface NthRootNode {
  readonly id: string;
  readonly type: 'nthRoot';
  readonly index: Slot;
  readonly radicand: Slot;
}

export interface PowerNode {
  readonly id: string;
  readonly type: 'power';
  readonly base?: Slot; // optional in sequence-based editing (base precedes node)
  readonly exponent: Slot;
}

export interface LogBaseNode {
  readonly id: string;
  readonly type: 'logBase';
  readonly base: Slot;
  readonly argument: Slot;
}

export interface IntegralNode {
  readonly id: string;
  readonly type: 'integral';
  readonly integrand: Slot;
  readonly lower: Slot;
  readonly upper: Slot;
}

export interface DerivativeNode {
  readonly id: string;
  readonly type: 'derivative';
  readonly expr: Slot;
  readonly point: Slot;
}

export interface SummationNode {
  readonly id: string;
  readonly type: 'summation';
  readonly expr: Slot;
  readonly lower: Slot;
  readonly upper: Slot;
}

export interface AbsNode {
  readonly id: string;
  readonly type: 'abs';
  readonly body: Slot;
}

export interface ParenNode {
  readonly id: string;
  readonly type: 'paren';
  readonly body: Slot;
  readonly open: '(' | '[';
  readonly close: ')' | ']';
  readonly isToken?: 'open' | 'close'; // allows unbalanced interactive typing like Casio
}

export interface MatrixRefNode {
  readonly id: string;
  readonly type: 'matrixRef';
  readonly name: 'MatA' | 'MatB' | 'MatC' | 'MatAns';
}

export interface VectorRefNode {
  readonly id: string;
  readonly type: 'vectorRef';
  readonly name: 'VctA' | 'VctB' | 'VctC' | 'VctAns';
}

export interface ConversionNode {
  readonly id: string;
  readonly type: 'conversion';
  readonly code: string; // "01".."40"
  readonly label: string; // e.g. "in▸cm"
}

export interface ComplexUnitNode {
  readonly id: string;
  readonly type: 'complexUnit';
}

export interface DmsNode {
  readonly id: string;
  readonly type: 'dms';
}

/** Cursor inside the AST editor */
export interface CursorStep {
  readonly nodeId: string;
  readonly slotKey: string;
}

export interface AstCursor {
  /** Stack of nested template slots from root down to active slot */
  readonly path: readonly CursorStep[];
  /** Index within the active slot's children array (0..children.length) */
  readonly index: number;
}

export interface ExpressionDocument {
  readonly root: readonly AstNode[];
  readonly cursor: AstCursor;
}

export function createSlot(children: readonly AstNode[] = []): Slot {
  return { id: genNodeId('s'), children };
}

export function createEmptyDoc(): ExpressionDocument {
  return {
    root: [],
    cursor: { path: [], index: 0 },
  };
}

export function makeNum(value: string): NumberNode {
  return { id: genNodeId('num'), type: 'number', value };
}

export function makeConst(symbol: string, constCode?: string): ConstantNode {
  return { id: genNodeId('c'), type: 'constant', symbol, constCode };
}

export function makeVar(name: VariableNode['name']): VariableNode {
  return { id: genNodeId('v'), type: 'variable', name };
}

export function makeOp(op: OperatorNode['op']): OperatorNode {
  return { id: genNodeId('op'), type: 'operator', op };
}

export function makeFunc(name: string, args: Slot[] = []): FunctionNode {
  return { id: genNodeId('fn'), type: 'function', name, args };
}

export function makeFraction(num: AstNode[] = [], den: AstNode[] = []): FractionNode {
  return {
    id: genNodeId('frac'),
    type: 'fraction',
    num: createSlot(num),
    den: createSlot(den),
  };
}

export function makeMixedFraction(
  whole: AstNode[] = [],
  num: AstNode[] = [],
  den: AstNode[] = [],
): MixedFractionNode {
  return {
    id: genNodeId('mfrac'),
    type: 'mixedFraction',
    whole: createSlot(whole),
    num: createSlot(num),
    den: createSlot(den),
  };
}

export function makeRadical(radicand: AstNode[] = []): RadicalNode {
  return { id: genNodeId('sqrt'), type: 'radical', radicand: createSlot(radicand) };
}

export function makeNthRoot(index: AstNode[] = [], radicand: AstNode[] = []): NthRootNode {
  return {
    id: genNodeId('nroot'),
    type: 'nthRoot',
    index: createSlot(index),
    radicand: createSlot(radicand),
  };
}

export function makePower(exponent: AstNode[] = []): PowerNode {
  return { id: genNodeId('pow'), type: 'power', exponent: createSlot(exponent) };
}

export function makeLogBase(base: AstNode[] = [], argument: AstNode[] = []): LogBaseNode {
  return {
    id: genNodeId('logb'),
    type: 'logBase',
    base: createSlot(base),
    argument: createSlot(argument),
  };
}

export function makeIntegral(
  integrand: AstNode[] = [],
  lower: AstNode[] = [],
  upper: AstNode[] = [],
): IntegralNode {
  return {
    id: genNodeId('int'),
    type: 'integral',
    integrand: createSlot(integrand),
    lower: createSlot(lower),
    upper: createSlot(upper),
  };
}

export function makeDerivative(expr: AstNode[] = [], point: AstNode[] = []): DerivativeNode {
  return {
    id: genNodeId('drv'),
    type: 'derivative',
    expr: createSlot(expr),
    point: createSlot(point),
  };
}

export function makeSummation(
  expr: AstNode[] = [],
  lower: AstNode[] = [],
  upper: AstNode[] = [],
): SummationNode {
  return {
    id: genNodeId('sum'),
    type: 'summation',
    expr: createSlot(expr),
    lower: createSlot(lower),
    upper: createSlot(upper),
  };
}

export function makeAbs(body: AstNode[] = []): AbsNode {
  return { id: genNodeId('abs'), type: 'abs', body: createSlot(body) };
}

export function makeMatRef(name: MatrixRefNode['name']): MatrixRefNode {
  return { id: genNodeId('mat'), type: 'matrixRef', name };
}

export function makeVctRef(name: VectorRefNode['name']): VectorRefNode {
  return { id: genNodeId('vct'), type: 'vectorRef', name };
}

export function makeConversion(code: string, label: string): ConversionNode {
  return { id: genNodeId('conv'), type: 'conversion', code, label };
}

export function makeComplexUnit(): ComplexUnitNode {
  return { id: genNodeId('ci'), type: 'complexUnit' };
}

export function makeDms(): DmsNode {
  return { id: genNodeId('dms'), type: 'dms' };
}

export function getNodeSlots(node: AstNode): Array<{ key: string; slot: Slot }> {
  switch (node.type) {
    case 'fraction':
      return [
        { key: 'num', slot: node.num },
        { key: 'den', slot: node.den },
      ];
    case 'mixedFraction':
      return [
        { key: 'whole', slot: node.whole },
        { key: 'num', slot: node.num },
        { key: 'den', slot: node.den },
      ];
    case 'radical':
      return [{ key: 'radicand', slot: node.radicand }];
    case 'nthRoot':
      return [
        { key: 'index', slot: node.index },
        { key: 'radicand', slot: node.radicand },
      ];
    case 'power':
      return [{ key: 'exponent', slot: node.exponent }];
    case 'logBase':
      return [
        { key: 'base', slot: node.base },
        { key: 'argument', slot: node.argument },
      ];
    case 'integral':
      return [
        { key: 'integrand', slot: node.integrand },
        { key: 'lower', slot: node.lower },
        { key: 'upper', slot: node.upper },
      ];
    case 'derivative':
      return [
        { key: 'expr', slot: node.expr },
        { key: 'point', slot: node.point },
      ];
    case 'summation':
      return [
        { key: 'expr', slot: node.expr },
        { key: 'lower', slot: node.lower },
        { key: 'upper', slot: node.upper },
      ];
    case 'abs':
      return [{ key: 'body', slot: node.body }];
    case 'paren':
      return node.isToken ? [] : [{ key: 'body', slot: node.body }];
    case 'function':
      return node.args.map((s, idx) => ({ key: `arg_${idx}`, slot: s }));
    default:
      return [];
  }
}

function getSlotFromNode(node: AstNode, slotKey: string): Slot | null {
  const found = getNodeSlots(node).find((s) => s.key === slotKey);
  return found ? found.slot : null;
}

function setSlotOnNode(node: AstNode, slotKey: string, newChildren: readonly AstNode[]): AstNode {
  const makeNew = (s: Slot): Slot => ({ ...s, children: newChildren });
  switch (node.type) {
    case 'fraction':
      return slotKey === 'num'
        ? { ...node, num: makeNew(node.num) }
        : { ...node, den: makeNew(node.den) };
    case 'mixedFraction':
      if (slotKey === 'whole') return { ...node, whole: makeNew(node.whole) };
      if (slotKey === 'num') return { ...node, num: makeNew(node.num) };
      return { ...node, den: makeNew(node.den) };
    case 'radical':
      return { ...node, radicand: makeNew(node.radicand) };
    case 'nthRoot':
      return slotKey === 'index'
        ? { ...node, index: makeNew(node.index) }
        : { ...node, radicand: makeNew(node.radicand) };
    case 'power':
      return { ...node, exponent: makeNew(node.exponent) };
    case 'logBase':
      return slotKey === 'base'
        ? { ...node, base: makeNew(node.base) }
        : { ...node, argument: makeNew(node.argument) };
    case 'integral':
      if (slotKey === 'integrand') return { ...node, integrand: makeNew(node.integrand) };
      if (slotKey === 'lower') return { ...node, lower: makeNew(node.lower) };
      return { ...node, upper: makeNew(node.upper) };
    case 'derivative':
      return slotKey === 'expr'
        ? { ...node, expr: makeNew(node.expr) }
        : { ...node, point: makeNew(node.point) };
    case 'summation':
      if (slotKey === 'expr') return { ...node, expr: makeNew(node.expr) };
      if (slotKey === 'lower') return { ...node, lower: makeNew(node.lower) };
      return { ...node, upper: makeNew(node.upper) };
    case 'abs':
      return { ...node, body: makeNew(node.body) };
    case 'paren':
      return { ...node, body: makeNew(node.body) };
    case 'function': {
      const idx = Number(slotKey.replace('arg_', ''));
      const args = node.args.map((s, i) => (i === idx ? makeNew(s) : s));
      return { ...node, args };
    }
    default:
      return node;
  }
}

export function getChildrenAtPath(
  root: readonly AstNode[],
  path: readonly CursorStep[],
): readonly AstNode[] {
  let current = root;
  for (const step of path) {
    const node = current.find((n) => n.id === step.nodeId);
    if (!node) return root;
    const slot = getSlotFromNode(node, step.slotKey);
    if (!slot) return root;
    current = slot.children;
  }
  return current;
}

function updateChildrenAtPath(
  nodes: readonly AstNode[],
  path: readonly CursorStep[],
  updater: (children: readonly AstNode[]) => readonly AstNode[],
): readonly AstNode[] {
  if (path.length === 0) return updater(nodes);
  const [head, ...rest] = path;
  return nodes.map((n) => {
    if (n.id !== head.nodeId) return n;
    const slot = getSlotFromNode(n, head.slotKey);
    if (!slot) return n;
    const updated = updateChildrenAtPath(slot.children, rest, updater);
    return setSlotOnNode(n, head.slotKey, updated);
  });
}

export function insertNodesAtCursor(
  doc: ExpressionDocument,
  nodesToInsert: AstNode[],
  enterSlotKey?: string,
  overwrite = false,
): ExpressionDocument {
  const newRoot = updateChildrenAtPath(doc.root, doc.cursor.path, (children) => {
    const idx = Math.max(0, Math.min(doc.cursor.index, children.length));
    const endIdx = overwrite && idx < children.length && nodesToInsert.length === 1 ? idx + 1 : idx;
    return [...children.slice(0, idx), ...nodesToInsert, ...children.slice(endIdx)];
  });

  if (enterSlotKey && nodesToInsert.length > 0) {
    const target = nodesToInsert[nodesToInsert.length - 1];
    return {
      root: newRoot,
      cursor: {
        path: [...doc.cursor.path, { nodeId: target.id, slotKey: enterSlotKey }],
        index: 0,
      },
    };
  }

  return {
    root: newRoot,
    cursor: {
      path: doc.cursor.path,
      index: doc.cursor.index + nodesToInsert.length,
    },
  };
}

export function deleteBeforeCursor(doc: ExpressionDocument): ExpressionDocument {
  const { path, index } = doc.cursor;
  if (index > 0) {
    const newRoot = updateChildrenAtPath(doc.root, path, (children) => [
      ...children.slice(0, index - 1),
      ...children.slice(index),
    ]);
    return { root: newRoot, cursor: { path, index: index - 1 } };
  }
  // At start of a template slot: step out before parent template
  if (path.length > 0) {
    const parentPath = path.slice(0, -1);
    const step = path[path.length - 1];
    const parentChildren = getChildrenAtPath(doc.root, parentPath);
    const nodeIdx = parentChildren.findIndex((n) => n.id === step.nodeId);
    if (nodeIdx >= 0) {
      const node = parentChildren[nodeIdx];
      const slots = getNodeSlots(node);
      const isAllEmpty = slots.every((s) => s.slot.children.length === 0);
      if (isAllEmpty) {
        const newRoot = updateChildrenAtPath(doc.root, parentPath, (children) => [
          ...children.slice(0, nodeIdx),
          ...children.slice(nodeIdx + 1),
        ]);
        return { root: newRoot, cursor: { path: parentPath, index: nodeIdx } };
      }
      return { root: doc.root, cursor: { path: parentPath, index: nodeIdx } };
    }
  }
  return doc;
}

export function moveCursorLeft(doc: ExpressionDocument): ExpressionDocument {
  const { path, index } = doc.cursor;
  const children = getChildrenAtPath(doc.root, path);

  if (index > 0) {
    const prevNode = children[index - 1];
    const slots = getNodeSlots(prevNode);
    if (slots.length > 0) {
      const last = slots[slots.length - 1];
      return {
        root: doc.root,
        cursor: {
          path: [...path, { nodeId: prevNode.id, slotKey: last.key }],
          index: last.slot.children.length,
        },
      };
    }
    return { root: doc.root, cursor: { path, index: index - 1 } };
  }

  // index === 0
  if (path.length === 0) {
    // Wrap to end of expression like Casio replay
    return { root: doc.root, cursor: { path: [], index: children.length } };
  }

  const parentPath = path.slice(0, -1);
  const step = path[path.length - 1];
  const parentChildren = getChildrenAtPath(doc.root, parentPath);
  const nodeIdx = parentChildren.findIndex((n) => n.id === step.nodeId);
  if (nodeIdx >= 0) {
    const node = parentChildren[nodeIdx];
    const slots = getNodeSlots(node);
    const sIdx = slots.findIndex((s) => s.key === step.slotKey);
    if (sIdx > 0) {
      const prevSlot = slots[sIdx - 1];
      return {
        root: doc.root,
        cursor: {
          path: [...parentPath, { nodeId: node.id, slotKey: prevSlot.key }],
          index: prevSlot.slot.children.length,
        },
      };
    }
    return { root: doc.root, cursor: { path: parentPath, index: nodeIdx } };
  }
  return doc;
}

export function moveCursorRight(doc: ExpressionDocument): ExpressionDocument {
  const { path, index } = doc.cursor;
  const children = getChildrenAtPath(doc.root, path);

  if (index < children.length) {
    const nextNode = children[index];
    const slots = getNodeSlots(nextNode);
    if (slots.length > 0) {
      const first = slots[0];
      return {
        root: doc.root,
        cursor: {
          path: [...path, { nodeId: nextNode.id, slotKey: first.key }],
          index: 0,
        },
      };
    }
    return { root: doc.root, cursor: { path, index: index + 1 } };
  }

  // index === children.length
  if (path.length === 0) {
    // Wrap to start
    return { root: doc.root, cursor: { path: [], index: 0 } };
  }

  const parentPath = path.slice(0, -1);
  const step = path[path.length - 1];
  const parentChildren = getChildrenAtPath(doc.root, parentPath);
  const nodeIdx = parentChildren.findIndex((n) => n.id === step.nodeId);
  if (nodeIdx >= 0) {
    const node = parentChildren[nodeIdx];
    const slots = getNodeSlots(node);
    const sIdx = slots.findIndex((s) => s.key === step.slotKey);
    if (sIdx >= 0 && sIdx < slots.length - 1) {
      const nextSlot = slots[sIdx + 1];
      return {
        root: doc.root,
        cursor: {
          path: [...parentPath, { nodeId: node.id, slotKey: nextSlot.key }],
          index: 0,
        },
      };
    }
    return { root: doc.root, cursor: { path: parentPath, index: nodeIdx + 1 } };
  }
  return doc;
}

export function moveCursorVertical(
  doc: ExpressionDocument,
  dir: 'up' | 'down',
): ExpressionDocument {
  const { path } = doc.cursor;
  if (path.length === 0) return doc;
  const parentPath = path.slice(0, -1);
  const step = path[path.length - 1];
  const parentChildren = getChildrenAtPath(doc.root, parentPath);
  const node = parentChildren.find((n) => n.id === step.nodeId);
  if (!node) return doc;

  const enterSlot = (slotKey: string): ExpressionDocument => {
    const slot = getSlotFromNode(node, slotKey);
    if (!slot) return doc;
    return {
      root: doc.root,
      cursor: {
        path: [...parentPath, { nodeId: node.id, slotKey }],
        index: slot.children.length,
      },
    };
  };

  if (node.type === 'fraction') {
    if (dir === 'down' && step.slotKey === 'num') return enterSlot('den');
    if (dir === 'up' && step.slotKey === 'den') return enterSlot('num');
  } else if (node.type === 'mixedFraction') {
    if (dir === 'down' && step.slotKey === 'num') return enterSlot('den');
    if (dir === 'up' && step.slotKey === 'den') return enterSlot('num');
    if (dir === 'up' && step.slotKey === 'whole') return enterSlot('num');
    if (dir === 'down' && step.slotKey === 'whole') return enterSlot('den');
  } else if (node.type === 'power') {
    if (dir === 'down' && step.slotKey === 'exponent') {
      const idx = parentChildren.findIndex((n) => n.id === node.id);
      return { root: doc.root, cursor: { path: parentPath, index: idx + 1 } };
    }
  } else if (node.type === 'nthRoot') {
    if (dir === 'down' && step.slotKey === 'index') return enterSlot('radicand');
    if (dir === 'up' && step.slotKey === 'radicand') return enterSlot('index');
  } else if (node.type === 'logBase') {
    if (dir === 'up' && step.slotKey === 'base') return enterSlot('argument');
    if (dir === 'down' && step.slotKey === 'argument') return enterSlot('base');
  } else if (node.type === 'integral' || node.type === 'summation') {
    if (dir === 'up') {
      if (step.slotKey === 'lower') return enterSlot('upper');
      if (step.slotKey === 'integrand' || step.slotKey === 'expr') return enterSlot('upper');
    } else {
      if (step.slotKey === 'upper') return enterSlot('lower');
      if (step.slotKey === 'integrand' || step.slotKey === 'expr') return enterSlot('lower');
    }
  } else if (node.type === 'derivative') {
    if (dir === 'down' && step.slotKey === 'expr') return enterSlot('point');
    if (dir === 'up' && step.slotKey === 'point') return enterSlot('expr');
  }
  return doc;
}

/** Serialize an AST back to a canonical linear expression string for parser/history/LineIO */
export function astToString(nodes: readonly AstNode[]): string {
  const out: string[] = [];
  for (const n of nodes) {
    switch (n.type) {
      case 'number':
        out.push(n.value);
        break;
      case 'constant':
        if (n.constCode) out.push(`#CONST_${n.constCode}#`);
        else out.push(n.symbol);
        break;
      case 'variable':
        out.push(n.name);
        break;
      case 'operator':
        out.push(n.op);
        break;
      case 'complexUnit':
        out.push('i');
        break;
      case 'dms':
        out.push('°');
        break;
      case 'conversion':
        out.push(`#CONV_${n.code}#`);
        break;
      case 'matrixRef':
        out.push(n.name);
        break;
      case 'vectorRef':
        out.push(n.name);
        break;
      case 'paren':
        if (n.isToken === 'open') out.push(n.open);
        else if (n.isToken === 'close') out.push(n.close);
        else out.push(`${n.open}${astToString(n.body.children)}${n.close}`);
        break;
      case 'function':
        if (n.args.length === 0) out.push(n.name);
        else out.push(`${n.name}(${n.args.map((a) => astToString(a.children)).join(',')})`);
        break;
      case 'fraction':
        out.push(`#FRAC(${astToString(n.num.children)}|${astToString(n.den.children)})#`);
        break;
      case 'mixedFraction':
        out.push(
          `#MFRAC(${astToString(n.whole.children)}|${astToString(n.num.children)}|${astToString(n.den.children)})#`,
        );
        break;
      case 'radical':
        out.push(`√(${astToString(n.radicand.children)})`);
        break;
      case 'nthRoot':
        out.push(`#NROOT(${astToString(n.index.children)}|${astToString(n.radicand.children)})#`);
        break;
      case 'power':
        out.push(`^(${astToString(n.exponent.children)})`);
        break;
      case 'logBase':
        out.push(`#LOGB(${astToString(n.base.children)}|${astToString(n.argument.children)})#`);
        break;
      case 'integral':
        out.push(
          `#INT(${astToString(n.integrand.children)}|${astToString(n.lower.children)}|${astToString(n.upper.children)})#`,
        );
        break;
      case 'derivative':
        out.push(`#DRV(${astToString(n.expr.children)}|${astToString(n.point.children)})#`);
        break;
      case 'summation':
        out.push(
          `#SUM(${astToString(n.expr.children)}|${astToString(n.lower.children)}|${astToString(n.upper.children)})#`,
        );
        break;
      case 'abs':
        out.push(`Abs(${astToString(n.body.children)})`);
        break;
    }
  }
  return out.join('');
}

/** Human-readable preview for History panel */
export function astToDisplayText(nodes: readonly AstNode[]): string {
  const out: string[] = [];
  for (const n of nodes) {
    switch (n.type) {
      case 'number':
        out.push(n.value);
        break;
      case 'constant':
        out.push(n.symbol);
        break;
      case 'variable':
        out.push(n.name);
        break;
      case 'operator':
        out.push(n.op === '(-)' ? '-' : n.op);
        break;
      case 'complexUnit':
        out.push('i');
        break;
      case 'dms':
        out.push('°');
        break;
      case 'conversion':
        out.push(n.label);
        break;
      case 'matrixRef':
      case 'vectorRef':
        out.push(n.name);
        break;
      case 'paren':
        if (n.isToken === 'open') out.push(n.open);
        else if (n.isToken === 'close') out.push(n.close);
        else out.push(`${n.open}${astToDisplayText(n.body.children)}${n.close}`);
        break;
      case 'function':
        out.push(n.name);
        break;
      case 'fraction':
        out.push(`(${astToDisplayText(n.num.children)}/${astToDisplayText(n.den.children)})`);
        break;
      case 'mixedFraction':
        out.push(
          `${astToDisplayText(n.whole.children)} ${astToDisplayText(n.num.children)}/${astToDisplayText(n.den.children)}`,
        );
        break;
      case 'radical':
        out.push(`√(${astToDisplayText(n.radicand.children)})`);
        break;
      case 'nthRoot':
        out.push(`${astToDisplayText(n.index.children)}√(${astToDisplayText(n.radicand.children)})`);
        break;
      case 'power':
        out.push(`^(${astToDisplayText(n.exponent.children)})`);
        break;
      case 'logBase':
        out.push(`log_${astToDisplayText(n.base.children)}(${astToDisplayText(n.argument.children)})`);
        break;
      case 'integral':
        out.push(
          `∫(${astToDisplayText(n.integrand.children)}, ${astToDisplayText(n.lower.children)}, ${astToDisplayText(n.upper.children)})`,
        );
        break;
      case 'derivative':
        out.push(
          `d/dx(${astToDisplayText(n.expr.children)}, ${astToDisplayText(n.point.children)})`,
        );
        break;
      case 'summation':
        out.push(
          `Σ(${astToDisplayText(n.expr.children)}, ${astToDisplayText(n.lower.children)}, ${astToDisplayText(n.upper.children)})`,
        );
        break;
      case 'abs':
        out.push(`|${astToDisplayText(n.body.children)}|`);
        break;
    }
  }
  return out.join('');
}

export function cloneAstNodes(nodes: readonly AstNode[]): AstNode[] {
  return JSON.parse(JSON.stringify(nodes)) as AstNode[];
}
