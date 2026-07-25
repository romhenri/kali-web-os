export type CalculatorOperator = "+" | "-" | "*" | "/";

export type CalculatorDigit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

/**
 * Everything the keypad (and the keyboard bound to it) can send. Operators use
 * their ASCII spelling rather than the ×/÷ glyphs the buttons show, so a
 * keypress maps straight to a key with no translation table.
 */
export type CalculatorKey =
  | CalculatorDigit
  | CalculatorOperator
  | "."
  | "="
  | "C"
  | "±"
  | "%"
  | "backspace";

/**
 * The physical keyboard bound to the keypad — `event.key` in, calculator key
 * out, null for anything the calculator doesn't answer to. Both spellings of
 * the decimal separator are accepted, since numeric keypads on many layouts
 * send a comma. Escape is deliberately absent: it closes the focused window
 * desktop-wide (see WindowManagerKeyboard), and one app quietly redefining it
 * as Clear would break that everywhere else.
 */
export function calculatorKeyFromKeyboard(eventKey: string): CalculatorKey | null {
  if (eventKey >= "0" && eventKey <= "9" && eventKey.length === 1) {
    return eventKey as CalculatorDigit;
  }
  switch (eventKey) {
    case ".":
    case ",":
      return ".";
    case "+":
    case "-":
    case "*":
    case "/":
    case "%":
      return eventKey;
    case "=":
    case "Enter":
      return "=";
    case "Delete":
      return "C";
    case "Backspace":
      return "backspace";
    default:
      return null;
  }
}

export interface CalculatorState {
  /** The number on screen, always display-ready — the UI renders it verbatim. */
  display: string;
  /** Left-hand operand of the pending operation, if one is waiting. */
  accumulator: number | null;
  operator: CalculatorOperator | null;
  /**
   * True when `display` is a result or a freshly-armed operand rather than
   * something being typed, so the next digit starts a new entry instead of
   * appending to it.
   */
  replacing: boolean;
  /** Division by zero. Only Clear gets out of it — every other key is ignored. */
  error: boolean;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  display: "0",
  accumulator: null,
  operator: null,
  replacing: true,
  error: false,
};

const ERROR_STATE: CalculatorState = { ...INITIAL_CALCULATOR_STATE, display: "Error", error: true };

/** As many digits as fit the display comfortably; further typing is ignored. */
const MAX_DIGITS = 12;

/**
 * Binary float arithmetic leaves noise a real calculator never shows (0.1 +
 * 0.2 = 0.30000000000000004), so results are rounded back to the precision
 * the display can hold before being stringified.
 */
function formatNumber(value: number): string {
  const rounded = Number(value.toPrecision(MAX_DIGITS));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** The pending operation's result, or null when it has none (dividing by zero). */
function applyOperator(operator: CalculatorOperator, left: number, right: number): number | null {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? null : left / right;
  }
}

function isDigit(key: CalculatorKey): key is CalculatorDigit {
  return key >= "0" && key <= "9";
}

function isOperator(key: CalculatorKey): key is CalculatorOperator {
  return key === "+" || key === "-" || key === "*" || key === "/";
}

function countDigits(display: string): number {
  return display.replace(/[^0-9]/g, "").length;
}

function pressDigit(state: CalculatorState, key: CalculatorDigit): CalculatorState {
  const typed =
    state.replacing || state.display === "0"
      ? key
      : state.display === "-0"
        ? `-${key}`
        : state.display + key;
  if (countDigits(typed) > MAX_DIGITS) return state;
  return { ...state, display: typed, replacing: false };
}

function pressOperator(state: CalculatorState, key: CalculatorOperator): CalculatorState {
  const current = Number(state.display);

  // Chaining (2 + 3 ×) resolves the pending operation first, so the display
  // shows the running total the way a real calculator does. An operator
  // pressed straight after another just swaps it — nothing was typed to
  // resolve, and `current` is the accumulator's own value.
  if (state.operator !== null && state.accumulator !== null && !state.replacing) {
    const result = applyOperator(state.operator, state.accumulator, current);
    if (result === null) return ERROR_STATE;
    return {
      display: formatNumber(result),
      accumulator: result,
      operator: key,
      replacing: true,
      error: false,
    };
  }

  return { ...state, accumulator: current, operator: key, replacing: true };
}

function pressEquals(state: CalculatorState): CalculatorState {
  if (state.operator === null || state.accumulator === null) {
    return { ...state, replacing: true };
  }
  const result = applyOperator(state.operator, state.accumulator, Number(state.display));
  if (result === null) return ERROR_STATE;
  return {
    display: formatNumber(result),
    accumulator: null,
    operator: null,
    replacing: true,
    error: false,
  };
}

function pressBackspace(state: CalculatorState): CalculatorState {
  // Backspace edits what's being typed; it has nothing to rub out of a result.
  if (state.replacing) return state;
  const shortened = state.display.slice(0, -1);
  return shortened === "" || shortened === "-"
    ? { ...state, display: "0", replacing: true }
    : { ...state, display: shortened };
}

/**
 * The calculator as a pure reducer: every button (and every bound keypress) is
 * one key applied to one state, so the arithmetic is testable without
 * rendering anything.
 */
export function pressCalculatorKey(state: CalculatorState, key: CalculatorKey): CalculatorState {
  if (key === "C") return INITIAL_CALCULATOR_STATE;
  if (state.error) return state;

  if (isDigit(key)) return pressDigit(state, key);
  if (isOperator(key)) return pressOperator(state, key);

  switch (key) {
    case ".":
      if (state.replacing) return { ...state, display: "0.", replacing: false };
      return state.display.includes(".")
        ? state
        : { ...state, display: `${state.display}.`, replacing: false };
    case "=":
      return pressEquals(state);
    case "±":
      if (state.display === "0") return state;
      return {
        ...state,
        display: state.display.startsWith("-")
          ? state.display.slice(1)
          : `-${state.display}`,
      };
    case "%":
      return { ...state, display: formatNumber(Number(state.display) / 100), replacing: true };
    case "backspace":
      return pressBackspace(state);
  }
}
