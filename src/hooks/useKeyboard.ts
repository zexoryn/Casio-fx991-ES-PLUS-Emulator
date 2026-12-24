import { useEffect } from 'react';
import { CalculatorAction } from '../app/calculatorReducer';
import { mapKeyboardEventToKeyId } from '../data/keyboard';

export function useKeyboard(
  dispatch: React.Dispatch<CalculatorAction>,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not intercept typing inside external form fields
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Shift' && !e.repeat) {
        dispatch({ type: 'PRESS_KEY', keyId: 'SHIFT' });
        return;
      }
      if (e.key === 'Alt' && !e.repeat) {
        e.preventDefault();
        dispatch({ type: 'PRESS_KEY', keyId: 'ALPHA' });
        return;
      }

      const mapped = mapKeyboardEventToKeyId(e);
      if (!mapped) return;

      // Prevent browser navigation/scrolling on calculator keys
      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === '/' ||
        e.key === 'Backspace' ||
        e.key === 'Enter' ||
        e.key === ' '
      ) {
        e.preventDefault();
      }

      dispatch({
        type: 'PRESS_KEY',
        keyId: mapped.keyId,
        forceShift: mapped.forceShift,
        forceAlpha: mapped.forceAlpha,
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, enabled]);
}
