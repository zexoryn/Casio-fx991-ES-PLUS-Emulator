import { useEffect } from 'react';
import { CalculatorState, extractPersistedData } from '../app/calculatorReducer';
import { savePersistedState } from '../app/persistence';

export function usePersistence(state: CalculatorState) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      savePersistedState(extractPersistedData(state));
    }, 120);
    return () => window.clearTimeout(timer);
  }, [
    state.mode,
    state.setup,
    state.memory,
    state.statType,
    state.statRows,
    state.numberBase,
    state.history,
    state.solarCovered,
  ]);
}
