import { ReactNode } from 'react';

/**
 * Reusable precision-printed hardware legend components for the
 * CASIO fx-991ES PLUS (2nd edition) keypad.
 *
 * All positioning is controlled via CSS variables on `.calc-chassis`
 * so legends stay anchored cleanly to their own key wrapper without
 * shifting physical buttons or altering keypad row spacing.
 */

interface LegendProps {
  keyId: string;
  label: string;
}

function Sup({ children }: { children: ReactNode }) {
  return <span className="calc-legend-sup">{children}</span>;
}

function SubBox({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      width="4.5"
      height="5.5"
      viewBox="0 0 6 7"
      fill="none"
      aria-hidden="true"
      className="calc-legend-svg calc-legend-sup-box"
    >
      <rect
        x="0.5"
        y="0.5"
        width="5"
        height="6"
        rx="0.6"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

function InlineBox({ filled = false, size = 'sm' }: { filled?: boolean; size?: 'xs' | 'sm' | 'md' }) {
  const w = size === 'xs' ? 4 : size === 'md' ? 5.5 : 4.8;
  const h = size === 'xs' ? 4.8 : size === 'md' ? 6.8 : 5.8;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 6 7"
      fill="none"
      aria-hidden="true"
      className="calc-legend-svg"
    >
      <rect
        x="0.5"
        y="0.5"
        width="5"
        height="6"
        rx="0.55"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="0.95"
      />
    </svg>
  );
}

function RootGlyph({ index }: { index?: '3' | 'box' | 'none' }) {
  if (index === 'none') {
    return (
      <svg width="13.5" height="10" viewBox="0 0 18 13" fill="none" aria-hidden="true" className="calc-legend-svg">
        <path
          d="M1.2 7.3L3.1 6.7L5.2 11.4L8.2 1.8H16.8"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="9.6" y="3.8" width="5.6" height="6.8" rx="0.6" stroke="currentColor" strokeWidth="1.05" />
      </svg>
    );
  }
  return (
    <svg width="16" height="10.5" viewBox="0 0 24 15" fill="none" aria-hidden="true" className="calc-legend-svg">
      {index === '3' && (
        <text
          x="0.4"
          y="6.4"
          fill="currentColor"
          fontSize="6.9"
          fontWeight="700"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          3
        </text>
      )}
      {index === 'box' && (
        <rect x="0.6" y="1" width="4.8" height="5.4" rx="0.6" fill="currentColor" />
      )}
      <path
        d="M4.6 8.8L6.5 8.1L8.9 13.4L12.1 2.2H22.6"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="13.8" y="4.5" width="6.4" height="7.4" rx="0.65" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function FractionTemplateGlyph({ mixed = false }: { mixed?: boolean }) {
  if (mixed) {
    return (
      <svg width="15" height="11" viewBox="0 0 20 15" fill="none" aria-hidden="true" className="calc-legend-svg">
        <rect x="0.8" y="4.2" width="5.4" height="6.6" rx="0.65" stroke="currentColor" strokeWidth="1.1" />
        <rect x="10.4" y="0.9" width="5.6" height="4.8" rx="0.55" fill="currentColor" />
        <line x1="8.8" y1="7.5" x2="17.8" y2="7.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <rect x="10.4" y="9.3" width="5.6" height="4.8" rx="0.55" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg width="11.5" height="14" viewBox="0 0 14 17" fill="none" aria-hidden="true" className="calc-legend-svg">
      <rect x="3.5" y="1" width="7" height="5.4" rx="0.65" fill="currentColor" />
      <line x1="1.3" y1="8.5" x2="12.7" y2="8.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <rect x="3.5" y="10.6" width="7" height="5.4" rx="0.65" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function AngleGlyph() {
  return (
    <svg width="8.5" height="8" viewBox="0 0 12 11" fill="none" aria-hidden="true" className="calc-legend-svg">
      <path
        d="M10.5 1.8L1.6 9.5H10.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LeftArrowGlyph() {
  return (
    <svg width="10" height="7" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="calc-legend-svg">
      <path
        d="M12.5 5H2M5.4 1.6L1.8 5L5.4 8.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RightTriGlyph() {
  return (
    <svg width="4.5" height="6" viewBox="0 0 6 8" fill="none" aria-hidden="true" className="calc-legend-svg">
      <path d="M1 1.2L5.2 4L1 6.8V1.2Z" fill="currentColor" />
    </svg>
  );
}

function DoubleArrowGlyph() {
  return (
    <svg width="9.5" height="7" viewBox="0 0 14 10" fill="none" aria-hidden="true" className="calc-legend-svg">
      <path
        d="M1.6 3.5H12.2M9.6 1.3L12.4 3.5L9.6 5.7"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.4 6.5H1.8M4.4 4.3L1.6 6.5L4.4 8.7"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AbcGlyph() {
  return (
    <span className="calc-legend-compound">
      <span className="calc-legend-math-italic">a</span>
      <span className="calc-legend-stack-frac" aria-hidden="true">
        <span className="calc-legend-math-italic">b</span>
        <span className="calc-legend-frac-bar" />
        <span className="calc-legend-math-italic">c</span>
      </span>
    </span>
  );
}

function DerivativeGlyph() {
  return (
    <span className="calc-legend-compound" aria-hidden="true">
      <span className="calc-legend-stack-frac">
        <span className="calc-legend-math-italic">d</span>
        <span className="calc-legend-frac-bar" />
        <span>
          <span className="calc-legend-math-italic">d</span>
          <span className="calc-legend-math-italic">x</span>
        </span>
      </span>
    </span>
  );
}

function SigmaGlyph() {
  return (
    <svg width="8.5" height="9.5" viewBox="0 0 11 13" fill="none" aria-hidden="true" className="calc-legend-svg">
      <path
        d="M9.6 3V1.4H1.6L6.4 6.5L1.6 11.6H9.6V10"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderShiftContent(keyId: string, label: string): ReactNode {
  switch (keyId) {
    case 'INT':
      return <DerivativeGlyph />;
    case 'INV':
      return (
        <span className="calc-legend-compound">
          <span className="calc-legend-math-italic">x</span>
          <span>!</span>
        </span>
      );
    case 'LOGB':
      return <SigmaGlyph />;
    case 'FRAC':
      return <FractionTemplateGlyph mixed />;
    case 'SQRT':
      return <RootGlyph index="3" />;
    case 'SQ':
      return (
        <span className="calc-legend-compound">
          <span className="calc-legend-math-italic">x</span>
          <Sup>3</Sup>
        </span>
      );
    case 'POW':
      return <RootGlyph index="box" />;
    case 'LOG':
      return (
        <span className="calc-legend-compound">
          <span>10</span>
          <SubBox filled />
        </span>
      );
    case 'LN':
      return (
        <span className="calc-legend-compound">
          <span className="calc-legend-math-italic">e</span>
          <SubBox filled />
        </span>
      );
    case 'NEG':
      return <AngleGlyph />;
    case 'DMS':
    case 'ENG':
      return <LeftArrowGlyph />;
    case 'SIN':
      return (
        <span className="calc-legend-compound">
          <span>sin</span>
          <Sup>−1</Sup>
        </span>
      );
    case 'COS':
      return (
        <span className="calc-legend-compound">
          <span>cos</span>
          <Sup>−1</Sup>
        </span>
      );
    case 'TAN':
      return (
        <span className="calc-legend-compound">
          <span>tan</span>
          <Sup>−1</Sup>
        </span>
      );
    case 'SD':
      return <AbcGlyph />;
    case 'MPLUS':
      return (
        <span className="calc-legend-compound">
          <span>M</span>
          <span className="calc-legend-minus">−</span>
        </span>
      );
    case 'EXP':
      return <span className="calc-legend-pi">π</span>;
    case 'ANS':
      return (
        <span className="calc-legend-compound">
          <span>DRG</span>
          <RightTriGlyph />
        </span>
      );
    default:
      return label;
  }
}

function renderAlphaContent(keyId: string, label: string): ReactNode {
  switch (keyId) {
    case 'ENG':
      return <span className="calc-legend-math-italic calc-legend-alpha-var">i</span>;
    case 'RP':
      return <span className="calc-legend-math-italic calc-legend-alpha-var">X</span>;
    case 'SD':
      return <span className="calc-legend-math-italic calc-legend-alpha-var">Y</span>;
    case 'MPLUS':
      return <span className="calc-legend-math-italic calc-legend-alpha-var">M</span>;
    case 'EXP':
      return <span className="calc-legend-math-italic calc-legend-alpha-var">e</span>;
    case 'NEG':
    case 'DMS':
    case 'HYP':
    case 'SIN':
    case 'COS':
    case 'TAN':
      return <span className="calc-legend-alpha-letter">{label}</span>;
    case 'CALC':
      return <span className="calc-legend-alpha-sym">=</span>;
    case 'INT':
      return <span className="calc-legend-alpha-sym">:</span>;
    default:
      return label;
  }
}

export function ShiftLegend({ keyId, label }: LegendProps) {
  return <span className="calc-legend-shift">{renderShiftContent(keyId, label)}</span>;
}

export function AlphaLegend({ keyId, label }: LegendProps) {
  return <span className="calc-legend-alpha">{renderAlphaContent(keyId, label)}</span>;
}

export function PrimaryLegend({ keyId, label }: LegendProps) {
  switch (keyId) {
    case 'INT':
      return (
        <span className="inline-flex items-center gap-[0.5px]">
          <svg width="7.5" height="14" viewBox="0 0 9 18" fill="none" aria-hidden="true" className="calc-legend-svg">
            <path
              d="M7.2 2.2C5.8 1.5 4.8 2.4 4.7 4.4L4.2 13.6C4.1 15.6 3.1 16.5 1.8 15.8"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
          </svg>
          <span className="calc-legend-math-italic text-[9.5px]">dx</span>
        </span>
      );
    case 'INV':
      return (
        <span className="inline-flex items-baseline">
          <span className="calc-legend-math-italic">x</span>
          <span className="calc-key-sup">−1</span>
        </span>
      );
    case 'LOGB':
      return (
        <span className="inline-flex items-center gap-[0.5px] text-[9.5px]">
          <span>log</span>
          <span className="inline-flex items-end translate-y-[2.5px]">
            <InlineBox filled size="xs" />
          </span>
          <InlineBox size="xs" />
        </span>
      );
    case 'FRAC':
      return <FractionTemplateGlyph />;
    case 'SQRT':
      return <RootGlyph index="none" />;
    case 'SQ':
      return (
        <span className="inline-flex items-baseline">
          <span className="calc-legend-math-italic">x</span>
          <span className="calc-key-sup">2</span>
        </span>
      );
    case 'POW':
      return (
        <span className="inline-flex items-baseline">
          <span className="calc-legend-math-italic">x</span>
          <span className="inline-flex items-start -translate-y-[3.5px] ml-[0.5px]">
            <InlineBox filled size="xs" />
          </span>
        </span>
      );
    case 'DMS':
      return <span className="tracking-[0.06em]">°′″</span>;
    case 'SD':
      return (
        <span className="inline-flex items-center gap-[1.5px] text-[9.5px]">
          <span>S</span>
          <DoubleArrowGlyph />
          <span>D</span>
        </span>
      );
    case 'EXP':
      return (
        <span className="inline-flex items-baseline text-[13px]">
          <span className="text-[11px] mr-[0.5px]">×</span>
          <span>10</span>
          <span className="calc-key-sup calc-legend-math-italic">x</span>
        </span>
      );
    default:
      return label;
  }
}
