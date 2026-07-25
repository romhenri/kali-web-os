import { describe, expect, it } from "vitest";
import { HISTORY_LIMIT, historyDown, historyUp, pushHistory } from "./terminal-history";

describe("pushHistory", () => {
  it("appends a command as the newest entry", () => {
    expect(pushHistory(["a"], "b")).toEqual(["a", "b"]);
  });

  it("ignores blank and whitespace-only commands", () => {
    expect(pushHistory(["a"], "")).toEqual(["a"]);
    expect(pushHistory(["a"], "   ")).toEqual(["a"]);
  });

  it("trims the stored command", () => {
    expect(pushHistory([], "  ls  ")).toEqual(["ls"]);
  });

  it("drops an immediate repeat of the last command", () => {
    expect(pushHistory(["ls", "whoami"], "whoami")).toEqual(["ls", "whoami"]);
    // ...but a non-consecutive repeat is kept.
    expect(pushHistory(["whoami", "ls"], "whoami")).toEqual(["whoami", "ls", "whoami"]);
  });

  it("caps the history at HISTORY_LIMIT, dropping the oldest", () => {
    const full = Array.from({ length: HISTORY_LIMIT }, (_, i) => `cmd${i}`);
    const next = pushHistory(full, "newest");
    expect(next).toHaveLength(HISTORY_LIMIT);
    expect(next.at(-1)).toBe("newest");
    expect(next[0]).toBe("cmd1");
  });
});

describe("historyUp", () => {
  const history = ["one", "two", "three"];

  it("recalls the newest command from the live line", () => {
    expect(historyUp(history, null)).toBe(2);
  });

  it("walks toward older commands", () => {
    expect(historyUp(history, 2)).toBe(1);
    expect(historyUp(history, 1)).toBe(0);
  });

  it("stops at the oldest command", () => {
    expect(historyUp(history, 0)).toBe(0);
  });

  it("does nothing when the history is empty", () => {
    expect(historyUp([], null)).toBeNull();
  });
});

describe("historyDown", () => {
  const history = ["one", "two", "three"];

  it("walks toward newer commands", () => {
    expect(historyDown(history, 0)).toBe(1);
    expect(historyDown(history, 1)).toBe(2);
  });

  it("returns to the live line past the newest command", () => {
    expect(historyDown(history, 2)).toBeNull();
  });

  it("stays on the live line", () => {
    expect(historyDown(history, null)).toBeNull();
  });
});
