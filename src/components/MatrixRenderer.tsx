import { MatrixData } from '../engine/memory';
import { SetupConfig } from '../engine/modes';
import { formatRealNumber } from '../engine/displayFormatter';

interface MatrixRendererProps {
  matrix: MatrixData;
  setup: SetupConfig;
  activeRow?: number;
  activeCol?: number;
  inputBuffer?: string;
}

export function MatrixRenderer({
  matrix,
  setup,
  activeRow,
  activeCol,
  inputBuffer,
}: MatrixRendererProps) {
  return (
    <div className="inline-flex items-stretch font-mono text-[11px] leading-tight">
      <div className="w-[4px] border-l-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#161c17] mr-[2px]" />
      <div
        className="grid gap-x-2 gap-y-[2px] py-[1px]"
        style={{ gridTemplateColumns: `repeat(${matrix.cols}, minmax(26px, auto))` }}
      >
        {matrix.values.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const isActive = rIdx === activeRow && cIdx === activeCol;
            const display =
              isActive && inputBuffer !== undefined && inputBuffer !== ''
                ? inputBuffer
                : formatRealNumber(val, setup).text;
            return (
              <span
                key={`${rIdx}-${cIdx}`}
                className={`px-[3px] text-right tabular-nums ${
                  isActive ? 'bg-[#161c17] text-[#c2ccb7]' : ''
                }`}
              >
                {display}
              </span>
            );
          }),
        )}
      </div>
      <div className="w-[4px] border-r-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#161c17] ml-[2px]" />
    </div>
  );
}
