import React, { createContext, useReducer } from 'react';
import {
  CalculatorAction,
  calculatorReducer,
  CalculatorState,
  createInitialState,
} from './calculatorReducer';
import { usePersistence } from '../hooks/usePersistence';

interface CalculatorContextValue {
  state: CalculatorState;
  dispatch: React.Dispatch<CalculatorAction>;
}

export const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export function CalculatorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(calculatorReducer, undefined, createInitialState);
  usePersistence(state);

  return (
    <CalculatorContext.Provider value={{ state, dispatch }}>
      {children}
    </CalculatorContext.Provider>
  );
}
