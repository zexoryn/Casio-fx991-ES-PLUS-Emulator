export type CalculatorErrorCode =
  | 'Math ERROR'
  | 'Syntax ERROR'
  | 'Stack ERROR'
  | 'Dimension ERROR'
  | 'Argument ERROR'
  | 'Variable ERROR'
  | 'Range ERROR';

export class CalculatorError extends Error {
  public readonly code: CalculatorErrorCode;
  public readonly detail: string;
  public readonly recoverable: boolean;

  constructor(code: CalculatorErrorCode, detail = '', recoverable = true) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'CalculatorError';
    this.code = code;
    this.detail = detail;
    this.recoverable = recoverable;
  }
}

export function isCalculatorError(err: unknown): err is CalculatorError {
  return err instanceof CalculatorError;
}

export function mathError(detail = 'Invalid mathematical operation'): CalculatorError {
  return new CalculatorError('Math ERROR', detail);
}

export function syntaxError(detail = 'Invalid syntax'): CalculatorError {
  return new CalculatorError('Syntax ERROR', detail);
}

export function stackError(detail = 'Stack depth exceeded'): CalculatorError {
  return new CalculatorError('Stack ERROR', detail);
}

export function dimensionError(detail = 'Incompatible dimensions'): CalculatorError {
  return new CalculatorError('Dimension ERROR', detail);
}

export function argumentError(detail = 'Invalid argument'): CalculatorError {
  return new CalculatorError('Argument ERROR', detail);
}

export function variableError(detail = 'Undefined variable'): CalculatorError {
  return new CalculatorError('Variable ERROR', detail);
}

export function rangeError(detail = 'Value out of range'): CalculatorError {
  return new CalculatorError('Range ERROR', detail);
}

export const ERROR_RECOVERY_HINT: Record<CalculatorErrorCode, string> = {
  'Math ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Syntax ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Stack ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Dimension ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Argument ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Variable ERROR': '[AC] : Cancel\n[◄][►] : Goto',
  'Range ERROR': '[AC] : Cancel\n[◄][►] : Goto',
};
