import React from 'react';
import { AstNode, CursorStep, ExpressionDocument, Slot } from '../engine/ast';
import { ExactValue, bigAbs, bigLcm } from '../engine/exactMath';
import { FractionRenderer } from './FractionRenderer';
import { Cursor } from './Cursor';

function pathEquals(a: readonly CursorStep[], b: readonly CursorStep[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].nodeId !== b[i].nodeId || a[i].slotKey !== b[i].slotKey) return false;
  }
  return true;
}

interface ExpressionRendererProps {
  doc: ExpressionDocument;
  insertMode?: boolean;
  lineMode?: boolean;
}

export function ExpressionRenderer({
  doc,
  insertMode = false,
  lineMode = false,
}: ExpressionRendererProps) {
  if (lineMode) {
    return (
      <div className="flex items-center flex-wrap text-[14px] leading-snug tracking-tight min-h-[22px]">
        {renderSlot(doc.root, [], doc.cursor, insertMode, true)}
      </div>
    );
  }
  return (
    <div className="flex items-center flex-wrap text-[15px] leading-tight min-h-[28px]">
      {renderSlot(doc.root, [], doc.cursor, insertMode, false)}
    </div>
  );
}

function EmptyBox({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-block w-[8px] h-[10px] border border-[#161c17] align-middle mx-[1px] ${
        active ? 'bg-[#161c17]/20' : ''
      }`}
    />
  );
}

function renderSlot(
  nodes: readonly AstNode[],
  currentPath: readonly CursorStep[],
  cursor: ExpressionDocument['cursor'],
  insertMode: boolean,
  lineMode: boolean,
): React.ReactNode {
  const isCursorHere = pathEquals(currentPath, cursor.path);
  const out: React.ReactNode[] = [];

  if (nodes.length === 0) {
    if (isCursorHere) return <Cursor insertMode={insertMode} />;
    return <EmptyBox active={false} />;
  }

  for (let i = 0; i < nodes.length; i++) {
    if (isCursorHere && cursor.index === i) {
      out.push(<Cursor key={`cur-${i}`} insertMode={insertMode} />);
    }
    const n = nodes[i];
    out.push(
      <React.Fragment key={n.id}>
        {renderNode(n, currentPath, cursor, insertMode, lineMode)}
      </React.Fragment>,
    );
  }
  if (isCursorHere && cursor.index === nodes.length) {
    out.push(<Cursor key="cur-end" insertMode={insertMode} />);
  }
  return out;
}

function renderSub(
  parentNode: AstNode,
  slotKey: string,
  slot: Slot,
  currentPath: readonly CursorStep[],
  cursor: ExpressionDocument['cursor'],
  insertMode: boolean,
  lineMode: boolean,
): React.ReactNode {
  const nextPath = [...currentPath, { nodeId: parentNode.id, slotKey }];
  return renderSlot(slot.children, nextPath, cursor, insertMode, lineMode);
}

function renderNode(
  node: AstNode,
  currentPath: readonly CursorStep[],
  cursor: ExpressionDocument['cursor'],
  insertMode: boolean,
  lineMode: boolean,
): React.ReactNode {
  switch (node.type) {
    case 'number':
      return <span>{node.value}</span>;
    case 'constant':
      return <span className="italic font-medium">{node.symbol}</span>;
    case 'variable':
      return <span className="italic font-medium mx-[0.5px]">{node.name}</span>;
    case 'complexUnit':
      return <span className="italic font-semibold">i</span>;
    case 'dms':
      return <span>°</span>;
    case 'matrixRef':
    case 'vectorRef':
      return <span className="font-semibold text-[13px] mx-[1px]">{node.name}</span>;
    case 'conversion':
      return <span className="text-[11px] mx-[2px] font-medium">{node.label}</span>;
    case 'operator': {
      if (node.op === '(-)') return <span className="text-[12px] align-baseline">⁻</span>;
      if (node.op === '×10^') {
        return (
          <span className="text-[12px] mx-[1px]">
            ×10<sup className="text-[9px]">▸</sup>
          </span>
        );
      }
      if (node.op === '²' || node.op === '³' || node.op === '⁻¹') {
        return <sup className="text-[10.5px] leading-none">{node.op === '⁻¹' ? '−1' : node.op}</sup>;
      }
      if (node.op === 'nPr') return <span className="text-[12px] mx-[1px] font-semibold">P</span>;
      if (node.op === 'nCr') return <span className="text-[12px] mx-[1px] font-semibold">C</span>;
      if (node.op === 'AND' || node.op === 'OR' || node.op === 'XOR' || node.op === 'XNOR') {
        return <span className="text-[11px] mx-[2px] font-semibold">{node.op.toLowerCase()}</span>;
      }
      return <span className="mx-[0.5px]">{node.op === '-' ? '−' : node.op}</span>;
    }
    case 'paren':
      if (node.isToken === 'open') return <span>{node.open}</span>;
      if (node.isToken === 'close') return <span>{node.close}</span>;
      return (
        <span className="inline-flex items-center">
          <span>{node.open}</span>
          {renderSub(node, 'body', node.body, currentPath, cursor, insertMode, lineMode)}
          <span>{node.close}</span>
        </span>
      );
    case 'function':
      return <span className="text-[13.5px] tracking-tight">{node.name}</span>;
    case 'fraction':
      if (lineMode) {
        return (
          <span>
            {renderSub(node, 'num', node.num, currentPath, cursor, insertMode, lineMode)}┘
            {renderSub(node, 'den', node.den, currentPath, cursor, insertMode, lineMode)}
          </span>
        );
      }
      return (
        <FractionRenderer
          numerator={renderSub(node, 'num', node.num, currentPath, cursor, insertMode, lineMode)}
          denominator={renderSub(node, 'den', node.den, currentPath, cursor, insertMode, lineMode)}
        />
      );
    case 'mixedFraction':
      return (
        <FractionRenderer
          whole={renderSub(node, 'whole', node.whole, currentPath, cursor, insertMode, lineMode)}
          numerator={renderSub(node, 'num', node.num, currentPath, cursor, insertMode, lineMode)}
          denominator={renderSub(node, 'den', node.den, currentPath, cursor, insertMode, lineMode)}
        />
      );
    case 'radical':
      return (
        <span className="inline-flex items-stretch align-middle mx-[1px]">
          <span className="leading-none text-[16px] -mr-[1px] select-none">√</span>
          <span className="border-t-[1.2px] border-[#161c17] px-[2px] pt-[1px] min-w-[10px]">
            {renderSub(node, 'radicand', node.radicand, currentPath, cursor, insertMode, lineMode)}
          </span>
        </span>
      );
    case 'nthRoot':
      return (
        <span className="inline-flex items-stretch align-middle mx-[1px]">
          <sup className="text-[9.5px] leading-none -mr-[3px] mt-[1px]">
            {renderSub(node, 'index', node.index, currentPath, cursor, insertMode, lineMode)}
          </sup>
          <span className="leading-none text-[16px] -mr-[1px] select-none">√</span>
          <span className="border-t-[1.2px] border-[#161c17] px-[2px] pt-[1px] min-w-[10px]">
            {renderSub(node, 'radicand', node.radicand, currentPath, cursor, insertMode, lineMode)}
          </span>
        </span>
      );
    case 'power':
      return (
        <sup className="text-[10.5px] leading-none align-super ml-[0.5px]">
          {renderSub(node, 'exponent', node.exponent, currentPath, cursor, insertMode, lineMode)}
        </sup>
      );
    case 'logBase':
      return (
        <span className="inline-flex items-baseline mx-[1px]">
          <span className="text-[13px]">log</span>
          <sub className="text-[9.5px] mr-[1px]">
            {renderSub(node, 'base', node.base, currentPath, cursor, insertMode, lineMode)}
          </sub>
          <span>(</span>
          {renderSub(node, 'argument', node.argument, currentPath, cursor, insertMode, lineMode)}
          <span>)</span>
        </span>
      );
    case 'abs':
      return (
        <span className="inline-flex items-center mx-[1px]">
          <span className="border-l-[1.2px] border-[#161c17] pl-[2px] pr-[2px] border-r-[1.2px]">
            {renderSub(node, 'body', node.body, currentPath, cursor, insertMode, lineMode)}
          </span>
        </span>
      );
    case 'integral':
      return (
        <span className="inline-flex items-center align-middle mx-[1px] gap-[1px]">
          <span className="inline-flex flex-col items-center leading-none">
            <span className="text-[8.5px]">
              {renderSub(node, 'upper', node.upper, currentPath, cursor, insertMode, lineMode)}
            </span>
            <span className="text-[19px] leading-[0.85] -my-[1px]">∫</span>
            <span className="text-[8.5px]">
              {renderSub(node, 'lower', node.lower, currentPath, cursor, insertMode, lineMode)}
            </span>
          </span>
          <span className="text-[13px]">(</span>
          {renderSub(node, 'integrand', node.integrand, currentPath, cursor, insertMode, lineMode)}
          <span className="text-[12px]">)dx</span>
        </span>
      );
    case 'derivative':
      return (
        <span className="inline-flex items-center align-middle mx-[1px] gap-[2px]">
          <FractionRenderer compact numerator={<span>d</span>} denominator={<span>dx</span>} />
          <span>(</span>
          {renderSub(node, 'expr', node.expr, currentPath, cursor, insertMode, lineMode)}
          <span>)|</span>
          <sub className="text-[8.5px]">
            x={renderSub(node, 'point', node.point, currentPath, cursor, insertMode, lineMode)}
          </sub>
        </span>
      );
    case 'summation':
      return (
        <span className="inline-flex items-center align-middle mx-[1px] gap-[2px]">
          <span className="inline-flex flex-col items-center leading-none">
            <span className="text-[8.5px]">
              {renderSub(node, 'upper', node.upper, currentPath, cursor, insertMode, lineMode)}
            </span>
            <span className="text-[17px] leading-[0.9]">Σ</span>
            <span className="text-[8px]">
              x={renderSub(node, 'lower', node.lower, currentPath, cursor, insertMode, lineMode)}
            </span>
          </span>
          <span>(</span>
          {renderSub(node, 'expr', node.expr, currentPath, cursor, insertMode, lineMode)}
          <span>)</span>
        </span>
      );
  }
}

/** Render an ExactValue as Natural-V.P.A.M. 2D math (stacked fraction, radical bar, π) */
export function ExactResultRenderer({
  exact,
  mixed = false,
}: {
  exact: ExactValue;
  mixed?: boolean;
}) {
  if (exact.kind === 'rational') {
    const r = exact.rational;
    if (r.denominator === 1n) {
      return <span className="text-[22px] font-medium tracking-tight">{r.numerator.toString()}</span>;
    }
    const neg = r.numerator < 0n;
    const absN = bigAbs(r.numerator);
    if (mixed && absN > r.denominator) {
      const whole = absN / r.denominator;
      const rem = absN % r.denominator;
      return (
        <span className="inline-flex items-center text-[18px] font-medium">
          {neg && <span className="mr-1">−</span>}
          <FractionRenderer
            whole={<span>{whole.toString()}</span>}
            numerator={<span>{rem.toString()}</span>}
            denominator={<span>{r.denominator.toString()}</span>}
          />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-[18px] font-medium">
        {neg && <span className="mr-1">−</span>}
        <FractionRenderer
          numerator={<span>{absN.toString()}</span>}
          denominator={<span>{r.denominator.toString()}</span>}
        />
      </span>
    );
  }

  if (exact.kind === 'pi') {
    const r = exact.rational;
    const neg = r.numerator < 0n;
    const absN = bigAbs(r.numerator);
    const numEl = <span>{absN === 1n ? 'π' : `${absN}π`}</span>;
    if (r.denominator === 1n) {
      return (
        <span className="text-[22px] font-medium">
          {neg && '−'}
          {numEl}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-[18px] font-medium">
        {neg && <span className="mr-1">−</span>}
        <FractionRenderer numerator={numEl} denominator={<span>{r.denominator.toString()}</span>} />
      </span>
    );
  }

  if (exact.terms && exact.terms.length > 0) {
    if (exact.terms.length === 1) {
      const t = exact.terms[0];
      const neg = t.coeff.numerator < 0n;
      const absN = bigAbs(t.coeff.numerator);
      const rad = (
        <span className="inline-flex items-stretch align-middle">
          <span className="leading-none text-[18px] -mr-[1px]">√</span>
          <span className="border-t-[1.4px] border-[#161c17] px-[2px] text-[17px] leading-tight">
            {t.radicand.toString()}
          </span>
        </span>
      );
      const numEl = (
        <span className="inline-flex items-center">
          {absN !== 1n && <span>{absN.toString()}</span>}
          {rad}
        </span>
      );
      if (t.coeff.denominator === 1n) {
        return (
          <span className="inline-flex items-center text-[20px] font-medium">
            {neg && <span className="mr-0.5">−</span>}
            {numEl}
          </span>
        );
      }
      return (
        <span className="inline-flex items-center text-[18px] font-medium">
          {neg && <span className="mr-1">−</span>}
          <FractionRenderer numerator={numEl} denominator={<span>{t.coeff.denominator.toString()}</span>} />
        </span>
      );
    }

    // Two-term radical sum (e.g. (√6 - √2)/4)
    const lcm = bigLcm(exact.terms[0].coeff.denominator, exact.terms[1].coeff.denominator);
    const numContent = (
      <span className="inline-flex items-center">
        {exact.terms.map((t, idx) => {
          const n = (t.coeff.numerator * lcm) / t.coeff.denominator;
          const absN = bigAbs(n);
          const sign = idx === 0 ? (n < 0n ? '−' : '') : n < 0n ? ' − ' : ' + ';
          return (
            <React.Fragment key={idx}>
              <span>{sign}</span>
              {t.radicand === 1n ? (
                <span>{absN.toString()}</span>
              ) : (
                <span className="inline-flex items-center">
                  {absN !== 1n && <span>{absN.toString()}</span>}
                  <span className="inline-flex items-stretch align-middle">
                    <span className="leading-none -mr-[1px]">√</span>
                    <span className="border-t-[1.2px] border-[#161c17] px-[1.5px]">
                      {t.radicand.toString()}
                    </span>
                  </span>
                </span>
              )}
            </React.Fragment>
          );
        })}
      </span>
    );
    if (lcm === 1n) {
      return <span className="text-[19px] font-medium">{numContent}</span>;
    }
    return (
      <span className="inline-flex items-center text-[17px] font-medium">
        <FractionRenderer numerator={numContent} denominator={<span>{lcm.toString()}</span>} />
      </span>
    );
  }

  return null;
}
