import { useState } from 'react';
import { BookOpen, FlaskConical, History, Keyboard, SlidersHorizontal, X } from 'lucide-react';
import { CalculatorProvider } from './CalculatorProvider';
import { useCalculator } from '../hooks/useCalculator';
import { useKeyboard } from '../hooks/useKeyboard';
import { CalculatorBody } from '../components/CalculatorBody';
import { HistoryPanel } from '../components/HistoryPanel';
import { SelfTestPanel } from '../components/SelfTestPanel';
import { SCIENTIFIC_CONSTANTS } from '../data/constants';
import { METRIC_CONVERSIONS } from '../data/conversions';
import { KEYBOARD_SHORTCUTS } from '../data/keyboard';
import { getImplementedSummary } from '../data/functionRegistry';
import { CalculatorMode } from '../engine/modes';

type SideTab = 'history' | 'constants' | 'conversions' | 'shortcuts' | 'tests';

const MODE_LIST: readonly CalculatorMode[] = [
  'COMP',
  'CMPLX',
  'STAT',
  'BASE-N',
  'EQN',
  'MATRIX',
  'TABLE',
  'VECTOR',
];

function CalculatorWorkspace() {
  const { state, dispatch } = useCalculator();
  const [panelOpen, setPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<SideTab>('history');
  const [constQuery, setConstQuery] = useState('');
  const [convQuery, setConvQuery] = useState('');

  useKeyboard(dispatch, true);

  const summary = getImplementedSummary();

  const filteredConstants = SCIENTIFIC_CONSTANTS.filter(
    (c) =>
      c.code.includes(constQuery) ||
      c.symbol.toLowerCase().includes(constQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(constQuery.toLowerCase()),
  );

  const filteredConversions = METRIC_CONVERSIONS.filter(
    (c) =>
      c.code.includes(convQuery) ||
      c.from.toLowerCase().includes(convQuery.toLowerCase()) ||
      c.to.toLowerCase().includes(convQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#eef1f4] text-slate-900 flex flex-col">
      {/* Compact single-row header */}
      <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <span className="text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            fx-991ES PLUS Workbench
          </span>

          <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => { setPanelOpen(true); setActiveTab('history'); }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => { setPanelOpen(true); setActiveTab('constants'); }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Constants
            </button>
            <button
              type="button"
              onClick={() => { setPanelOpen(true); setActiveTab('conversions'); }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Conversions
            </button>
            <button
              type="button"
              onClick={() => { setPanelOpen(true); setActiveTab('shortcuts'); }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shortcuts
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => { setPanelOpen(true); setActiveTab('tests'); }}
              className="px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              RUN SELF TESTS
            </button>
          </div>
        </div>
      </header>

      {/* Main layout: Handheld calculator focal anchor + optional reference/history drawer */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 lg:gap-12">
        {/* Left/Center: Handheld physical calculator */}
        <div className="flex flex-col items-center gap-4 shrink-0">
          <CalculatorBody
            state={state}
            onPressKey={(keyId) => dispatch({ type: 'PRESS_KEY', keyId })}
            onToggleSolar={() => dispatch({ type: 'TOGGLE_SOLAR' })}
            onSelectMenu={(idx) => dispatch({ type: 'SELECT_MENU_OPTION', index: idx })}
          />

          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <button
              type="button"
              onClick={() => setPanelOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {panelOpen ? 'Hide Workbench' : 'Show Workbench'}
            </button>
            <span aria-hidden="true">·</span>
            <span>{state.solarCovered ? 'Solar covered' : 'Solar active'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Contrast {state.setup.contrast}/10</span>
          </div>
        </div>

        {/* Right: Clean flat reference, history & self-test drawer (outside bezel) */}
        {panelOpen && (
          <aside className="w-full max-w-[500px] lg:w-[476px] flex flex-col gap-5 bg-white border border-slate-200 rounded-xl p-5">
            {/* Segmented tab selector */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-1 min-w-0">
                {(
                  [
                    { id: 'history', label: 'History', icon: History },
                    { id: 'constants', label: 'CONST', icon: FlaskConical },
                    { id: 'conversions', label: 'CONV', icon: BookOpen },
                    { id: 'shortcuts', label: 'Keys', icon: Keyboard },
                    { id: 'tests', label: 'Tests', icon: SlidersHorizontal },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1.5 text-[11.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close panel"
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick mode switcher */}
            <div className="flex flex-col gap-1.5">
              <div className="text-[11px] font-medium text-slate-500">Quick Mode Switch</div>
              <div className="grid grid-cols-4 gap-1.5">
                {MODE_LIST.map((m, idx) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => dispatch({ type: 'SELECT_MODE', mode: m })}
                    className={`px-2 py-1.5 text-[11px] font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      state.mode === m
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {idx + 1}:{m}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            <div className="min-h-[260px]">
              {activeTab === 'history' && (
                <HistoryPanel
                  history={state.history}
                  onReplay={(entry) => dispatch({ type: 'REPLAY_HISTORY', entry })}
                  onClear={() => dispatch({ type: 'CLEAR_HISTORY' })}
                />
              )}

              {activeTab === 'constants' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Scientific Constants (01–40)
                    </span>
                    <span className="text-[11px] text-slate-500">Click to insert</span>
                  </div>
                  <input
                    type="text"
                    value={constQuery}
                    onChange={(e) => setConstQuery(e.target.value)}
                    placeholder="Search code, symbol, or name..."
                    aria-label="Search scientific constants"
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
                  />
                  <div className="max-h-[340px] overflow-y-auto calc-scroll divide-y divide-slate-100">
                    {filteredConstants.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => dispatch({ type: 'INSERT_CONSTANT', code: c.code })}
                        className="w-full text-left py-2 px-1 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-800 truncate">
                            <span className="font-mono text-slate-400 mr-1.5">{c.code}</span>
                            <span className="font-mono font-semibold mr-1.5">{c.symbol}</span>
                            {c.name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {c.value} {c.unit}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'conversions' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Metric Conversions (01–40)
                    </span>
                    <span className="text-[11px] text-slate-500">Click to insert</span>
                  </div>
                  <input
                    type="text"
                    value={convQuery}
                    onChange={(e) => setConvQuery(e.target.value)}
                    placeholder="Search code or unit..."
                    aria-label="Search metric conversions"
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
                  />
                  <div className="max-h-[340px] overflow-y-auto calc-scroll divide-y divide-slate-100">
                    {filteredConversions.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => dispatch({ type: 'INSERT_CONVERSION', code: c.code })}
                        className="w-full text-left py-2 px-1 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="text-xs font-medium text-slate-800">
                          <span className="font-mono text-slate-400 mr-1.5">{c.code}</span>
                          <span className="font-mono font-semibold">
                            {c.from} ▸ {c.to}
                          </span>
                        </div>
                        <span className="text-[10.5px] font-mono text-slate-500 truncate max-w-[140px]">
                          {c.formula}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'shortcuts' && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">Keyboard Shortcuts</h3>
                  <div className="max-h-[360px] overflow-y-auto calc-scroll divide-y divide-slate-100">
                    {KEYBOARD_SHORTCUTS.map((s) => (
                      <div key={s.key} className="py-1.5 flex items-center justify-between gap-3 text-xs">
                        <span className="font-mono font-semibold text-slate-800">{s.key}</span>
                        <span className="text-slate-500 text-right">{s.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'tests' && <SelfTestPanel />}
            </div>

            {/* Quiet footer summary */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>{summary.total} verified registry functions</span>
              <span>Local storage persisted</span>
            </div>
          </aside>
        )}
      </main>

      <footer className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pb-6 text-center text-[11px] text-slate-500">
        Independent browser-based emulator inspired by the fx-991ES PLUS (2nd edition). Not affiliated with or endorsed by Casio Computer Co., Ltd.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <CalculatorProvider>
      <CalculatorWorkspace />
    </CalculatorProvider>
  );
}
