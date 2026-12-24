import { VectorData } from '../engine/memory';
import { SetupConfig } from '../engine/modes';
import { formatRealNumber } from '../engine/displayFormatter';

interface VectorRendererProps {
  vector: VectorData;
  setup: SetupConfig;
  activeIdx?: number;
  inputBuffer?: string;
}

export function VectorRenderer({
  vector,
  setup,
  activeIdx,
  inputBuffer,
}: VectorRendererProps) {
  return (
    <div className="inline-flex items-stretch font-mono text-[11px] leading-tight">
      <div className="w-[4px] border-l-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#161c17] mr-[3px]" />
      <div className="flex items-center gap-2 py-[2px]">
        {vector.values.map((val, idx) => {
          const isActive = idx === activeIdx;
          const display =
            isActive && inputBuffer !== undefined && inputBuffer !== ''
              ? inputBuffer
              : formatRealNumber(val, setup).text;
          return (
            <span
              key={idx}
              className={`px-[4px] text-right tabular-nums min-w-[28px] ${
                isActive ? 'bg-[#161c17] text-[#c2ccb7]' : ''
              }`}
            >
              {display}
            </span>
          );
        })}
      </div>
      <div className="w-[4px] border-r-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#161c17] ml-[3px]" />
    </div>
  );
}
