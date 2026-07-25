import { describe, expect, it } from "vitest";
import {
  calculatorKeyFromKeyboard,
  INITIAL_CALCULATOR_STATE,
  pressCalculatorKey,
  type CalculatorKey,
  type CalculatorState,
} from "./calculator";

/** Runs a whole button sequence, the way a visitor would press them. */
function press(...keys: CalculatorKey[]): CalculatorState {
  return keys.reduce(pressCalculatorKey, INITIAL_CALCULATOR_STATE);
}

function display(...keys: CalculatorKey[]): string {
  return press(...keys).display;
}

describe("entering numbers", () => {
  it("starts at zero", () => {
    expect(INITIAL_CALCULATOR_STATE.display).toBe("0");
  });

  it("replaces the leading zero rather than appending to it", () => {
    expect(display("0", "7")).toBe("7");
    expect(display("1", "2", "3")).toBe("123");
  });

  it("types a decimal point once, and only once", () => {
    expect(display("1", ".", "5")).toBe("1.5");
    expect(display("1", ".", "5", ".", "2")).toBe("1.52");
  });

  it("opens a bare decimal point with a zero", () => {
    expect(display(".", "5")).toBe("0.5");
  });

  it("stops accepting digits past the display's capacity", () => {
    expect(display(..."1234567890123".split("") as CalculatorKey[])).toBe("123456789012");
  });

  it("rubs out the last typed digit, bottoming out at zero", () => {
    expect(display("1", "2", "3", "backspace")).toBe("12");
    expect(display("7", "backspace")).toBe("0");
  });

  it("leaves a result alone on backspace — there is nothing typed to rub out", () => {
    expect(display("2", "+", "3", "=", "backspace")).toBe("5");
  });
});

describe("arithmetic", () => {
  it("adds, subtracts, multiplies and divides", () => {
    expect(display("2", "+", "3", "=")).toBe("5");
    expect(display("9", "-", "4", "=")).toBe("5");
    expect(display("6", "*", "7", "=")).toBe("42");
    expect(display("8", "/", "2", "=")).toBe("4");
  });

  it("shows the running total when operations are chained", () => {
    expect(display("2", "+", "3", "+")).toBe("5");
    expect(display("2", "+", "3", "+", "4", "=")).toBe("9");
  });

  it("swaps the pending operator when two are pressed in a row", () => {
    expect(display("8", "+", "*", "2", "=")).toBe("16");
  });

  it("keeps the result on screen when equals has nothing to apply", () => {
    expect(display("7", "=")).toBe("7");
  });

  it("starts a fresh entry after a result instead of appending to it", () => {
    expect(display("2", "+", "3", "=", "4")).toBe("4");
  });

  it("rounds away binary float noise", () => {
    expect(display("0", ".", "1", "+", "0", ".", "2", "=")).toBe("0.3");
    expect(display("1", "/", "3", "=")).toBe("0.333333333333");
  });
});

describe("sign, percent and clear", () => {
  it("flips the sign of the entry, both ways", () => {
    expect(display("5", "±")).toBe("-5");
    expect(display("5", "±", "±")).toBe("5");
  });

  it("leaves zero unsigned", () => {
    expect(display("±")).toBe("0");
  });

  it("keeps typing into a negated entry", () => {
    expect(display("5", "±", "2")).toBe("-52");
  });

  it("computes with a negated operand", () => {
    expect(display("5", "±", "+", "2", "=")).toBe("-3");
  });

  it("takes a percent of the entry", () => {
    expect(display("5", "0", "%")).toBe("0.5");
  });

  it("clears everything, including a pending operation", () => {
    expect(press("2", "+", "3", "C")).toEqual(INITIAL_CALCULATOR_STATE);
  });
});

describe("calculatorKeyFromKeyboard", () => {
  it("maps the keys printed on the keypad to themselves", () => {
    for (const key of ["0", "5", "9", ".", "+", "-", "*", "/", "%", "="] as const) {
      expect(calculatorKeyFromKeyboard(key)).toBe(key);
    }
  });

  it("accepts the comma some layouts send as the decimal separator", () => {
    expect(calculatorKeyFromKeyboard(",")).toBe(".");
  });

  it("maps Enter to equals, Delete to Clear and Backspace to itself", () => {
    expect(calculatorKeyFromKeyboard("Enter")).toBe("=");
    expect(calculatorKeyFromKeyboard("Delete")).toBe("C");
    expect(calculatorKeyFromKeyboard("Backspace")).toBe("backspace");
  });

  it("leaves Escape alone — it closes the focused window desktop-wide", () => {
    expect(calculatorKeyFromKeyboard("Escape")).toBeNull();
  });

  it("ignores keys the calculator has no button for", () => {
    for (const key of ["a", "Tab", "ArrowLeft", "F5", " "]) {
      expect(calculatorKeyFromKeyboard(key)).toBeNull();
    }
  });
});

describe("division by zero", () => {
  it("shows an error instead of Infinity", () => {
    expect(display("5", "/", "0", "=")).toBe("Error");
  });

  it("errors on a chained divide by zero too", () => {
    expect(display("5", "/", "0", "+")).toBe("Error");
  });

  it("ignores every key but Clear once errored", () => {
    const errored = press("5", "/", "0", "=");
    expect(pressCalculatorKey(errored, "7")).toEqual(errored);
    expect(pressCalculatorKey(errored, "+")).toEqual(errored);
    expect(pressCalculatorKey(errored, "C")).toEqual(INITIAL_CALCULATOR_STATE);
  });
});
