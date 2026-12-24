import { CalculatorMode, NumberBase, SetupConfig } from '../engine/modes';
import { ModifierState } from '../app/calculatorReducer';
import { hasNonZeroM, MemoryState } from '../engine/memory';

interface LCDIndicatorsProps {
  modifier: ModifierState;
  mode: CalculatorMode;
  setup: SetupConfig;
  memory: MemoryState;
  numberBase: NumberBase;
  canScrollUp?: boolean;
  canScrollDown?: boolean;
}

export function LCDIndicators({
  modifier,
  mode,
  setup,
  memory,
  numberBase,
  canScrollUp = false,
  canScrollDown = false,
}: LCDIndicatorsProps) {
  const mActive = hasNonZeroM(memory);

  return (
    <div className="flex items-center justify-between text-[8.5px] font-semibold tracking-tight leading-none px-[2px] pt-[1px] pb-[3px] border-b border-[#161c17]/15 select-none">
      <div className="flex items-center gap-[4px]">
        <span className={`px-[2px] rounded-[1px] ${modifier === 'SHIFT' ? 'bg-[#161c17] text-[#c2ccb7]' : 'opacity-15'}`}>
          S
        </span>
        <span className={`px-[2px] rounded-[1px] ${modifier === 'ALPHA' ? 'bg-[#161c17] text-[#c2ccb7]' : 'opacity-15'}`}>
          A
        </span>
        <span className={`${mActive ? 'opacity-95' : 'opacity-15'}`}>M</span>
        <span className={`${modifier === 'STO' ? 'bg-[#161c17] text-[#c2ccb7] px-[2px]' : 'opacity-15'}`}>STO</span>
        <span className={`${modifier === 'RCL' ? 'bg-[#161c17] text-[#c2ccb7] px-[2px]' : 'opacity-15'}`}>RCL</span>
        {mode === 'STAT' && <span>STAT</span>}
        {mode === 'CMPLX' && <span>CMPLX</span>}
        {mode === 'MATRIX' && <span>MAT</span>}
        {mode === 'VECTOR' && <span>VCT</span>}
        {mode === 'BASE-N' && <span className="font-bold">{numberBase}</span>}
        {mode === 'EQN' && <span>EQN</span>}
        {mode === 'TABLE' && <span>TABLE</span>}
      </div>

      <div className="flex items-center gap-[4px]">
        <span className={`${setup.angleUnit === 'Deg' ? 'bg-[#161c17] text-[#c2ccb7] px-[2px]' : 'opacity-20'}`}>D</span>
        <span className={`${setup.angleUnit === 'Rad' ? 'bg-[#161c17] text-[#c2ccb7] px-[2px]' : 'opacity-20'}`}>R</span>
        <span className={`${setup.angleUnit === 'Gra' ? 'bg-[#161c17] text-[#c2ccb7] px-[2px]' : 'opacity-20'}`}>G</span>
        <span className={`${setup.displayFormat === 'Fix' ? 'opacity-95' : 'opacity-15'}`}>FIX</span>
        <span className={`${setup.displayFormat === 'Sci' ? 'opacity-95' : 'opacity-15'}`}>SCI</span>
        <span className={`${setup.ioMode === 'MthIO' ? 'opacity-95' : 'opacity-20'}`}>Math</span>
        <span className={`${canScrollUp ? 'opacity-95' : 'opacity-15'}`}>▲</span>
        <span className={`${canScrollDown ? 'opacity-95' : 'opacity-15'}`}>▼</span>
      </div>
    </div>
  );
}
