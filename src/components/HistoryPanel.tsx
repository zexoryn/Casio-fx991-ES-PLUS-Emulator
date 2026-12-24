import { Trash2, RotateCcw } from 'lucide-react';
import { HistoryEntry } from '../app/persistence';

interface HistoryPanelProps {
  history: readonly HistoryEntry[];
  onReplay: (entry: HistoryEntry) => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onReplay, onClear }: HistoryPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="text-sm font-semibold text-slate-900">
          Calculation History
          <span className="ml-2 text-xs font-mono font-normal text-slate-500 tabular-nums">
            {history.length}
          </span>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto calc-scroll divide-y divide-slate-100 mt-1 max-h-[420px]">
        {history.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">
            Evaluated expressions appear here for quick replay.
          </p>
        ) : (
          history.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onReplay(entry)}
              className="w-full text-left py-2.5 px-1.5 hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{entry.mode}</span>
                <span className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-slate-600">
                  <RotateCcw className="w-3 h-3" />
                  Replay
                </span>
              </div>
              <div className="text-xs font-mono text-slate-600 truncate mt-0.5">
                {entry.exprText}
              </div>
              <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5 flex items-baseline justify-between gap-2">
                <span>= {entry.resultText}</span>
                {entry.isExact && entry.decimalText !== entry.resultText && (
                  <span className="text-[11px] font-normal text-slate-400">
                    ≈ {entry.decimalText}
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
