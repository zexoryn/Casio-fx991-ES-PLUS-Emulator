import { CalculatorState } from '../app/calculatorReducer';
import { formatRealNumber } from '../engine/displayFormatter';
import { formatComplexNumber } from '../engine/displayFormatter';
import { ERROR_RECOVERY_HINT } from '../engine/errors';
import { LCDIndicators } from './LCDIndicators';
import { ExpressionRenderer, ExactResultRenderer } from './ExpressionRenderer';
import { MenuScreen } from './MenuScreen';
import { MatrixRenderer } from './MatrixRenderer';
import { VectorRenderer } from './VectorRenderer';
import { lookupConstant } from '../data/constants';
import { lookupConversion } from '../data/conversions';

interface CalculatorDisplayProps {
  state: CalculatorState;
  onSelectMenu: (idx: number) => void;
}

export function CalculatorDisplay({ state, onSelectMenu }: CalculatorDisplayProps) {
  const { poweredOn, solarCovered, setup, screen } = state;

  // Compute simulated LCD contrast from setup.contrast (1..10) + solar panel state
  const baseContrast = 0.78 + (setup.contrast - 1) * 0.045;
  const solarFactor = solarCovered ? 0.88 : 1;
  const brightness = solarCovered ? 0.91 : 1;

  if (!poweredOn) {
    return (
      <div className="calc-lcd-bezel rounded-[8px] p-[9px]">
        <div
          className="calc-lcd-off rounded-[4px] h-[118px] w-full"
          aria-label="Calculator display off"
          data-testid="lcd-screen"
        />
      </div>
    );
  }

  const canScrollUp =
    (screen.kind === 'MENU' && screen.menuId === 'SETUP' && screen.page > 0) ||
    (screen.kind === 'TABLE_VIEW' && screen.scrollIdx > 0) ||
    (screen.kind === 'CALC' && state.history.length > 0 && state.replayIndex < state.history.length - 1);

  const canScrollDown =
    (screen.kind === 'MENU' && screen.menuId === 'SETUP' && screen.page === 0) ||
    (screen.kind === 'TABLE_VIEW' && screen.scrollIdx < Math.max(0, screen.rows.length - 3)) ||
    (screen.kind === 'CALC' && state.replayIndex >= 0);

  return (
    <div className="calc-lcd-bezel rounded-[8px] p-[9px]">
      <div
        className="calc-lcd-screen rounded-[4px] h-[118px] w-full px-[9px] py-[6px] flex flex-col justify-between overflow-hidden relative"
        style={{ filter: `contrast(${(baseContrast * solarFactor).toFixed(2)}) brightness(${brightness})` }}
        data-testid="lcd-screen"
        role="region"
        aria-label="Calculator LCD display"
      >
        <LCDIndicators
          modifier={state.modifier}
          mode={state.mode}
          setup={setup}
          memory={state.memory}
          numberBase={state.numberBase}
          canScrollUp={canScrollUp}
          canScrollDown={canScrollDown}
        />

        {/* MAIN SCREEN BODY */}
        <div className="flex-1 flex flex-col justify-between overflow-hidden pt-[2px]">
          {screen.kind === 'MENU' && (
            <MenuScreen
              menuId={screen.menuId}
              page={screen.page}
              selected={screen.selected}
              onSelect={onSelectMenu}
            />
          )}

          {screen.kind === 'ERROR' && (
            <div className="flex flex-col items-center justify-center flex-1 text-center gap-1">
              <div className="text-[16px] font-bold tracking-tight" data-testid="lcd-error">
                {screen.code}
              </div>
              {screen.detail && (
                <div className="text-[9.5px] opacity-80 max-w-full truncate px-1">
                  {screen.detail}
                </div>
              )}
              <div className="text-[9.5px] leading-snug whitespace-pre-line opacity-85 mt-[2px]">
                {ERROR_RECOVERY_HINT[screen.code]}
              </div>
            </div>
          )}

          {screen.kind === 'CODE_INPUT' && (
            <div className="flex flex-col justify-center flex-1 gap-1">
              <div className="text-[11px] font-bold">
                {screen.target === 'CONST' ? 'CONST Number? (01~40)' : 'CONV Number? (01~40)'}
              </div>
              <div className="text-[18px] font-bold tracking-widest border-b border-[#161c17]/40 pb-0.5 min-h-[26px]">
                {screen.digits || '_ _'}
              </div>
              {screen.digits.length === 1 && (
                <div className="text-[9px] opacity-75">
                  {screen.target === 'CONST'
                    ? (() => {
                        const ex = lookupConstant(screen.digits + '0');
                        return ex ? `e.g. ${ex.code}:${ex.symbol}` : 'Enter 2nd digit';
                      })()
                    : (() => {
                        const ex = lookupConversion(screen.digits + '0');
                        return ex ? `e.g. ${ex.code}:${ex.from}▸${ex.to}` : 'Enter 2nd digit';
                      })()}
                </div>
              )}
            </div>
          )}

          {screen.kind === 'FORMAT_DIGITS' && (
            <div className="flex flex-col justify-center flex-1 gap-1.5">
              <div className="text-[12px] font-bold">{screen.format} 0~9?</div>
              <div className="text-[10px] opacity-80">
                Press digit key 0–9 to set {screen.format === 'Fix' ? 'decimal places' : 'significant digits'}.
              </div>
            </div>
          )}

          {screen.kind === 'CONTRAST' && (
            <div className="flex flex-col justify-center flex-1 gap-2 px-2">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span>CONTRAST</span>
                <span>{setup.contrast}/10</span>
              </div>
              <div className="flex items-center gap-[3px] h-[14px] border border-[#161c17] p-[2px]">
                {Array.from({ length: 10 }, (_, idx) => (
                  <span
                    key={idx}
                    className={`flex-1 h-full ${idx < setup.contrast ? 'bg-[#161c17]' : 'bg-transparent'}`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[9px] opacity-80">
                <span>◄ LIGHT</span>
                <span>DARK ►</span>
              </div>
            </div>
          )}

          {screen.kind === 'STAT_EDITOR' && (
            <div className="flex flex-col flex-1 overflow-hidden text-[10.5px]">
              <div className="grid grid-cols-[24px_1fr_1fr_34px] font-bold border-b border-[#161c17]/40 pb-[1px]">
                <span>#</span>
                <span>X</span>
                <span>{state.statType === '1-VAR' ? '' : 'Y'}</span>
                <span>{setup.statFreq ? 'FREQ' : ''}</span>
              </div>
              <div className="flex-1 overflow-y-auto calc-scroll">
                {Array.from(
                  { length: Math.max(state.statRows.length + 1, screen.rowIndex + 1, 3) },
                  (_, idx) => {
                    const row = state.statRows[idx];
                    const isRowActive = idx === screen.rowIndex;
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-[24px_1fr_1fr_34px] leading-tight py-[1px]"
                      >
                        <span className="opacity-70">{idx + 1}</span>
                        <span
                          className={`px-[2px] tabular-nums truncate ${
                            isRowActive && screen.col === 'x' ? 'bg-[#161c17] text-[#c2ccb7]' : ''
                          }`}
                        >
                          {isRowActive && screen.col === 'x' && screen.inputBuffer
                            ? screen.inputBuffer
                            : row
                              ? row.x
                              : ''}
                        </span>
                        <span
                          className={`px-[2px] tabular-nums truncate ${
                            state.statType !== '1-VAR' && isRowActive && screen.col === 'y'
                              ? 'bg-[#161c17] text-[#c2ccb7]'
                              : ''
                          }`}
                        >
                          {state.statType === '1-VAR'
                            ? ''
                            : isRowActive && screen.col === 'y' && screen.inputBuffer
                              ? screen.inputBuffer
                              : row
                                ? row.y
                                : ''}
                        </span>
                        <span
                          className={`px-[2px] tabular-nums ${
                            setup.statFreq && isRowActive && screen.col === 'freq'
                              ? 'bg-[#161c17] text-[#c2ccb7]'
                              : ''
                          }`}
                        >
                          {setup.statFreq
                            ? isRowActive && screen.col === 'freq' && screen.inputBuffer
                              ? screen.inputBuffer
                              : row
                                ? row.freq
                                : ''
                            : ''}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>
              <div className="text-[8.5px] opacity-75 text-right">
                [=]:Enter · [SHIFT][1]:STAT · [AC]:Calc
              </div>
            </div>
          )}

          {screen.kind === 'MAT_DIM' && (
            <div className="flex flex-col justify-center flex-1 gap-1.5">
              <div className="text-[11px] font-bold">
                {screen.matName} ({screen.step === 'rows' ? 'm rows?' : `${screen.rows}×n cols?`})
              </div>
              <div className="flex gap-4 text-[12px] font-bold">
                <span>1: 1</span>
                <span>2: 2</span>
                <span>3: 3</span>
              </div>
            </div>
          )}

          {screen.kind === 'MAT_EDITOR' && state.memory.matrices[screen.matName] && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-[9.5px] font-bold opacity-80 flex justify-between">
                <span>{screen.matName}</span>
                <span>
                  [{screen.row + 1},{screen.col + 1}]
                </span>
              </div>
              <div className="flex items-center justify-center flex-1">
                <MatrixRenderer
                  matrix={state.memory.matrices[screen.matName]!}
                  setup={setup}
                  activeRow={screen.row}
                  activeCol={screen.col}
                  inputBuffer={screen.inputBuffer}
                />
              </div>
              <div className="text-[8.5px] opacity-75 text-right">[=]:Set · [AC]:Done</div>
            </div>
          )}

          {screen.kind === 'VCT_DIM' && (
            <div className="flex flex-col justify-center flex-1 gap-1.5">
              <div className="text-[11px] font-bold">{screen.vctName} Dimension?</div>
              <div className="flex gap-6 text-[12px] font-bold">
                <span>1: 3D</span>
                <span>2: 2D</span>
              </div>
            </div>
          )}

          {screen.kind === 'VCT_EDITOR' && state.memory.vectors[screen.vctName] && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-[9.5px] font-bold opacity-80 flex justify-between">
                <span>{screen.vctName}</span>
                <span>[{screen.idx + 1}]</span>
              </div>
              <div className="flex items-center justify-center flex-1">
                <VectorRenderer
                  vector={state.memory.vectors[screen.vctName]!}
                  setup={setup}
                  activeIdx={screen.idx}
                  inputBuffer={screen.inputBuffer}
                />
              </div>
              <div className="text-[8.5px] opacity-75 text-right">[=]:Set · [AC]:Done</div>
            </div>
          )}

          {screen.kind === 'EQN_EDITOR' && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-[9.5px] font-bold opacity-80">
                {screen.eqnType === 'QUAD' && 'aX² + bX + c = 0'}
                {screen.eqnType === 'CUBIC' && 'aX³ + bX² + cX + d = 0'}
                {screen.eqnType === 'SIMUL2' && 'anX + bnY = cn'}
                {screen.eqnType === 'SIMUL3' && 'anX + bnY + cnZ = dn'}
              </div>
              <div className="flex items-center justify-between border-b border-[#161c17]/30 py-1">
                <span className="text-[12px] font-bold">
                  {(() => {
                    if (screen.eqnType === 'QUAD') return ['a', 'b', 'c'][screen.activeIdx];
                    if (screen.eqnType === 'CUBIC') return ['a', 'b', 'c', 'd'][screen.activeIdx];
                    const row = Math.floor(screen.activeIdx / (screen.eqnType === 'SIMUL2' ? 3 : 4)) + 1;
                    const col = (screen.eqnType === 'SIMUL2' ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd'])[
                      screen.activeIdx % (screen.eqnType === 'SIMUL2' ? 3 : 4)
                    ];
                    return `${col}${row}`;
                  })()}
                  :
                </span>
                <span className="text-[16px] font-bold tabular-nums">
                  {screen.inputBuffer !== '' ? screen.inputBuffer : screen.coeffs[screen.activeIdx]}
                </span>
              </div>
              <div className="text-[8.5px] opacity-75 flex justify-between">
                <span>
                  Coeff {screen.activeIdx + 1}/{screen.coeffs.length}
                </span>
                <span>[=]:Next/Solve</span>
              </div>
            </div>
          )}

          {screen.kind === 'EQN_RESULT' && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-[10px] font-bold opacity-80">
                Solution {screen.activeIdx + 1}/{screen.solutions.length}
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-bold">
                  {screen.solutions[screen.activeIdx].label} =
                </span>
                <span className="text-[18px] font-semibold tabular-nums text-right truncate">
                  {formatComplexNumber(screen.solutions[screen.activeIdx].value, setup)}
                </span>
              </div>
              <div className="text-[8.5px] opacity-75 text-right">
                [▲][▼]:Other roots · [AC]:Edit
              </div>
            </div>
          )}

          {screen.kind === 'TABLE_SETUP' && (
            <div className="flex flex-col flex-1 justify-center gap-1">
              <div className="text-[11px] font-bold">
                {screen.step === 'f' && 'f(X) ='}
                {screen.step === 'g' && 'g(X) = (optional)'}
                {screen.step === 'start' && 'Start?'}
                {screen.step === 'end' && 'End?'}
                {screen.step === 'step' && 'Step?'}
              </div>
              <div className="text-[15px] font-bold border-b border-[#161c17]/35 pb-0.5 min-h-[22px]">
                {screen.buffer || (screen.step === 'g' ? '' : '_')}
              </div>
              <div className="text-[8.5px] opacity-75">[=]:Confirm · [ALPHA][)]:X</div>
            </div>
          )}

          {screen.kind === 'TABLE_VIEW' && (
            <div className="flex flex-col flex-1 overflow-hidden text-[10px]">
              <div
                className={`grid font-bold border-b border-[#161c17]/40 pb-[1px] ${
                  screen.gExpr ? 'grid-cols-[20px_1fr_1fr_1fr]' : 'grid-cols-[20px_1fr_1fr]'
                }`}
              >
                <span>#</span>
                <span>X</span>
                <span>f(X)</span>
                {screen.gExpr && <span>g(X)</span>}
              </div>
              <div className="flex-1 overflow-hidden">
                {screen.rows.slice(screen.scrollIdx, screen.scrollIdx + 4).map((row, idx) => (
                  <div
                    key={screen.scrollIdx + idx}
                    className={`grid py-[1px] tabular-nums ${
                      screen.gExpr ? 'grid-cols-[20px_1fr_1fr_1fr]' : 'grid-cols-[20px_1fr_1fr]'
                    }`}
                  >
                    <span className="opacity-65">{screen.scrollIdx + idx + 1}</span>
                    <span>{formatRealNumber(row.x, setup).text}</span>
                    <span>
                      {typeof row.fx === 'number' ? formatRealNumber(row.fx, setup).text : row.fx}
                    </span>
                    {screen.gExpr && (
                      <span>
                        {typeof row.gx === 'number' ? formatRealNumber(row.gx, setup).text : row.gx}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-[8px] opacity-75 text-right">
                [▲][▼]:Scroll · [AC]:Edit f(X)
              </div>
            </div>
          )}

          {screen.kind === 'CALC_PROMPT' && (
            <div className="flex flex-col flex-1 justify-center gap-1">
              <div className="text-[11px] font-bold">
                {screen.isSolve ? `SOLVE for X (guess):` : `${screen.vars[screen.idx]}?`}
              </div>
              <div className="text-[16px] font-bold border-b border-[#161c17]/40 pb-0.5 tabular-nums">
                {screen.buffer || '0'}
              </div>
              <div className="text-[8.5px] opacity-75">[=]:Confirm · [AC]:Cancel</div>
            </div>
          )}

          {screen.kind === 'CALC' && (
            <>
              {/* Upper expression line */}
              <div className="overflow-x-auto overflow-y-hidden calc-scroll pr-1 pt-[3px] max-h-[54px]">
                <ExpressionRenderer
                  doc={state.doc}
                  insertMode={state.insertMode}
                  lineMode={setup.ioMode === 'LineIO'}
                />
              </div>

              {/* Quiet status feedback line */}
              {state.statusBanner && (
                <div className="text-[8.5px] opacity-70 truncate -mt-1">{state.statusBanner}</div>
              )}

              {/* Lower result line */}
              <div
                className="flex items-end justify-end min-h-[30px] overflow-x-auto calc-scroll"
                data-testid="lcd-result"
              >
                {state.lastPayload?.kind === 'matrix' ? (
                  <MatrixRenderer matrix={state.lastPayload.value} setup={setup} />
                ) : state.lastPayload?.kind === 'vector' ? (
                  <VectorRenderer vector={state.lastPayload.value} setup={setup} />
                ) : state.lastResult?.isExact &&
                  state.lastResult.exactValue &&
                  setup.ioMode === 'MthIO' ? (
                  <ExactResultRenderer
                    exact={state.lastResult.exactValue}
                    mixed={setup.fractionDisplay === 'ab/c'}
                  />
                ) : state.lastResult?.mantissa !== undefined &&
                  state.lastResult.exponent !== undefined ? (
                  <div className="flex items-baseline gap-[2px] tabular-nums">
                    <span className="text-[20px] font-medium tracking-tight">
                      {state.lastResult.mantissa}
                    </span>
                    <span className="text-[11px] font-semibold">
                      ×10<sup className="text-[10px]">{state.lastResult.exponent}</sup>
                    </span>
                  </div>
                ) : (
                  <span className="text-[21px] font-medium tracking-tight tabular-nums whitespace-nowrap">
                    {state.lastResult?.text ?? ''}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
