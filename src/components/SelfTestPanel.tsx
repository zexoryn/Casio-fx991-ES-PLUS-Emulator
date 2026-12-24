import { useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { runSelfTests, SelfTestResult } from '../data/tests';

export function SelfTestPanel() {
  const [results, setResults] = useState<SelfTestResult[] | null>(null);

  const handleRun = () => {
    setResults(runSelfTests());
  };

  const passedCount = results ? results.filter((r) => r.passed).length : 0;
  const failedCount = results ? results.filter((r) => !r.passed).length : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Engine Self-Tests</h3>
          <p className="text-xs text-slate-500">
            Runs live checks against the math engine.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3 h-3" />
          RUN SELF TESTS
        </button>
      </div>

      {results && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums border-b border-slate-200 pb-2">
            <span className="text-emerald-700 font-semibold">{passedCount} passed</span>
            <span className="text-slate-300">·</span>
            <span className={failedCount > 0 ? 'text-rose-700 font-semibold' : 'text-slate-500'}>
              {failedCount} failed
            </span>
          </div>

          <div className="flex flex-col divide-y divide-slate-100">
            {results.map((r) => (
              <div key={r.id} className="py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-800 flex items-center gap-1.5">
                    {r.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                    {r.name}
                  </span>
                  <span
                    className={`font-mono font-semibold shrink-0 ${
                      r.passed ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {r.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <div className="mt-1 pl-5 text-[11px] font-mono text-slate-500 flex flex-col gap-0.5 tabular-nums">
                  <span>Expected: {r.expected}</span>
                  <span>Actual: {r.actual}</span>
                  {r.error && <span className="text-rose-600">Error: {r.error}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
