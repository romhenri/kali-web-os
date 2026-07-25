"use client";

import { useEffect, useRef, useState } from "react";
import {
  calculatorKeyFromKeyboard,
  INITIAL_CALCULATOR_STATE,
  pressCalculatorKey,
  type CalculatorKey,
} from "@/lib/apps/calculator";
import { accentRgba } from "@/lib/settings/accents";

interface KeypadButton {
  key: CalculatorKey;
  /** What the button shows — operators wear their real glyphs (× ÷ −). */
  label: string;
  kind?: "operator" | "function";
  wide?: boolean;
}

const KEYPAD: KeypadButton[][] = [
  [
    { key: "C", label: "C", kind: "function" },
    { key: "±", label: "±", kind: "function" },
    { key: "%", label: "%", kind: "function" },
    { key: "/", label: "÷", kind: "operator" },
  ],
  [
    { key: "7", label: "7" },
    { key: "8", label: "8" },
    { key: "9", label: "9" },
    { key: "*", label: "×", kind: "operator" },
  ],
  [
    { key: "4", label: "4" },
    { key: "5", label: "5" },
    { key: "6", label: "6" },
    { key: "-", label: "−", kind: "operator" },
  ],
  [
    { key: "1", label: "1" },
    { key: "2", label: "2" },
    { key: "3", label: "3" },
    { key: "+", label: "+", kind: "operator" },
  ],
  [
    { key: "0", label: "0", wide: true },
    { key: ".", label: "." },
    { key: "=", label: "=", kind: "operator" },
  ],
];

export function CalculatorApp() {
  const [state, setState] = useState(INITIAL_CALCULATOR_STATE);
  const surfaceRef = useRef<HTMLDivElement>(null);

  // The keypad answers to the physical keyboard, so the surface takes focus as
  // soon as the window opens — typing 12+7 works without clicking a button
  // first. Clicking anywhere in the app brings focus back.
  useEffect(() => {
    surfaceRef.current?.focus();
  }, []);

  const press = (key: CalculatorKey) => setState((current) => pressCalculatorKey(current, key));

  return (
    <div
      ref={surfaceRef}
      tabIndex={0}
      onKeyDown={(event) => {
        const key = calculatorKeyFromKeyboard(event.key);
        if (!key) return;
        event.preventDefault();
        press(key);
      }}
      className="flex h-full flex-col gap-2 bg-[#0d1117] p-3 font-mono text-cyan-50 outline-none"
    >
      <output
        aria-label="Display"
        className="truncate rounded border border-white/10 bg-black/30 px-3 py-3 text-right text-2xl tabular-nums"
        style={state.error ? { color: "#fca5a5" } : undefined}
      >
        {state.display}
      </output>

      <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-5 gap-1.5">
        {KEYPAD.flat().map((button) => (
          <button
            key={button.key}
            type="button"
            onClick={() => press(button.key)}
            className={`rounded text-base hover:brightness-125 ${
              button.wide ? "col-span-2" : ""
            } ${button.kind === "function" ? "bg-white/15" : "bg-white/5"}`}
            style={button.kind === "operator" ? { backgroundColor: accentRgba(0.35) } : undefined}
          >
            {button.label}
          </button>
        ))}
      </div>
    </div>
  );
}
