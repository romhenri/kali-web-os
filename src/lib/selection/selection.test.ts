import { describe, expect, it } from "vitest";
import {
  arrowTarget,
  idsIntersectingBand,
  normalizedRect,
  rangeBetween,
  rectsIntersect,
  toggleId,
} from "./selection";

describe("toggleId", () => {
  it("adds an id that is not selected and removes one that is", () => {
    expect(toggleId([], "a")).toEqual(["a"]);
    expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("rangeBetween", () => {
  const ids = ["a", "b", "c", "d", "e"];

  it("selects the contiguous range between anchor and target, in list order", () => {
    expect(rangeBetween(ids, "b", "d")).toEqual(["b", "c", "d"]);
    expect(rangeBetween(ids, "d", "b")).toEqual(["b", "c", "d"]);
  });

  it("falls back to just the target when there is no usable anchor", () => {
    expect(rangeBetween(ids, null, "c")).toEqual(["c"]);
    expect(rangeBetween(ids, "missing", "c")).toEqual(["c"]);
  });
});

describe("normalizedRect / rectsIntersect", () => {
  it("normalizes a drag in any direction into a left/top/right/bottom rect", () => {
    expect(normalizedRect({ x: 10, y: 20 }, { x: 4, y: 5 })).toEqual({
      left: 4,
      top: 5,
      right: 10,
      bottom: 20,
    });
  });

  it("detects overlap and rejects rects that only touch nothing", () => {
    const band = { left: 0, top: 0, right: 10, bottom: 10 };
    expect(rectsIntersect(band, { left: 5, top: 5, right: 15, bottom: 15 })).toBe(true);
    expect(rectsIntersect(band, { left: 11, top: 0, right: 20, bottom: 10 })).toBe(false);
  });
});

describe("idsIntersectingBand", () => {
  it("returns the ids whose rects overlap the band, in item order", () => {
    const items = [
      { id: "a", rect: { left: 0, top: 0, right: 10, bottom: 10 } },
      { id: "b", rect: { left: 0, top: 20, right: 10, bottom: 30 } },
      { id: "c", rect: { left: 0, top: 40, right: 10, bottom: 50 } },
    ];
    expect(idsIntersectingBand(items, { left: 5, top: 5, right: 8, bottom: 25 })).toEqual(["a", "b"]);
  });
});

describe("arrowTarget", () => {
  // A 2-column grid: a b / c d / e
  const ids = ["a", "b", "c", "d", "e"];

  it("selects the first item when nothing is selected yet", () => {
    expect(arrowTarget(ids, null, "ArrowDown", 2)).toBe("a");
  });

  it("moves horizontally by one and vertically by a full row", () => {
    expect(arrowTarget(ids, "a", "ArrowRight", 2)).toBe("b");
    expect(arrowTarget(ids, "b", "ArrowLeft", 2)).toBe("a");
    expect(arrowTarget(ids, "a", "ArrowDown", 2)).toBe("c");
    expect(arrowTarget(ids, "c", "ArrowUp", 2)).toBe("a");
  });

  it("stays put at the edges of the grid", () => {
    expect(arrowTarget(ids, "a", "ArrowUp", 2)).toBe("a");
    expect(arrowTarget(ids, "e", "ArrowDown", 2)).toBe("e");
    expect(arrowTarget(ids, "a", "ArrowLeft", 2)).toBe("a");
    expect(arrowTarget(ids, "e", "ArrowRight", 2)).toBe("e");
  });

  it("returns null for an empty surface", () => {
    expect(arrowTarget([], null, "ArrowDown", 2)).toBeNull();
  });
});
