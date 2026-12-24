import { CalculatorState } from '../app/calculatorReducer';
import { SolarPanel } from './SolarPanel';
import { CalculatorDisplay } from './CalculatorDisplay';
import { Keypad } from './Keypad';

interface CalculatorBodyProps {
  state: CalculatorState;
  onPressKey: (keyId: string) => void;
  onToggleSolar: () => void;
  onSelectMenu: (idx: number) => void;
}

export function CalculatorBody({
  state,
  onPressKey,
  onToggleSolar,
  onSelectMenu,
}: CalculatorBodyProps) {
  return (
    <div
      className="calc-chassis w-[348px] max-w-full rounded-[20px] px-[18px] pt-[16px] pb-[20px] flex flex-col gap-[12px] shrink-0"
      role="application"
      aria-label="fx-991ES PLUS 2nd edition scientific calculator"
    >
      {/* Top branding + virtual solar panel */}
      <div className="calc-top-trim pb-[8px] flex items-center justify-between gap-2 relative z-10">
        <div className="flex flex-col leading-none">
          <span className="text-[16px] font-extrabold tracking-[0.14em] text-[#e8eaed]">
            CASIO
          </span>
          <span className="text-[10px] font-semibold tracking-[0.04em] text-[#b4bbc4] mt-[3px] italic">
            fx-991ES PLUS
          </span>
          <span className="text-[7.5px] font-medium tracking-[0.1em] text-[#8d96a1] mt-[2px]">
            NATURAL-V.P.A.M. <span className="text-[#c8cfd8]">2nd edition</span>
          </span>
        </div>

        <SolarPanel covered={state.solarCovered} onToggle={onToggleSolar} />
      </div>

      {/* Monochrome dot-matrix LCD */}
      <div className="relative z-10">
        <CalculatorDisplay state={state} onSelectMenu={onSelectMenu} />
        <div className="text-center text-[7px] font-bold tracking-[0.2em] text-[#7c8591] uppercase mt-[4px] select-none">
          TWO WAY POWER
        </div>
      </div>

      {/* Authentic physical keypad */}
      <Keypad modifier={state.modifier} onPress={onPressKey} />
    </div>
  );
}
