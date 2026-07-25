import { describe, expect, it } from "vitest";
import { computeSnapRect } from "./snap-zones";

const VIEWPORT_WIDTH = 1000;
const VIEWPORT_HEIGHT = 840;
const USABLE_HEIGHT = VIEWPORT_HEIGHT - 40;

describe("computeSnapRect", () => {
  it("top: full width, top half of the usable height", () => {
    expect(computeSnapRect("top", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 0, y: 0 },
      size: { width: 1000, height: USABLE_HEIGHT / 2 },
    });
  });

  it("bottom: full width, sits below the top half", () => {
    expect(computeSnapRect("bottom", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 0, y: USABLE_HEIGHT / 2 },
      size: { width: 1000, height: USABLE_HEIGHT / 2 },
    });
  });

  it("left: half width, full usable height", () => {
    expect(computeSnapRect("left", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 0, y: 0 },
      size: { width: 500, height: USABLE_HEIGHT },
    });
  });

  it("right: half width, sits beside the left half", () => {
    expect(computeSnapRect("right", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 500, y: 0 },
      size: { width: 500, height: USABLE_HEIGHT },
    });
  });

  it("top-left: quarter in the top-left corner", () => {
    expect(computeSnapRect("top-left", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 0, y: 0 },
      size: { width: 500, height: USABLE_HEIGHT / 2 },
    });
  });

  it("top-right: quarter in the top-right corner", () => {
    expect(computeSnapRect("top-right", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 500, y: 0 },
      size: { width: 500, height: USABLE_HEIGHT / 2 },
    });
  });

  it("bottom-left: quarter in the bottom-left corner", () => {
    expect(computeSnapRect("bottom-left", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 0, y: USABLE_HEIGHT / 2 },
      size: { width: 500, height: USABLE_HEIGHT / 2 },
    });
  });

  it("bottom-right: quarter in the bottom-right corner", () => {
    expect(computeSnapRect("bottom-right", VIEWPORT_WIDTH, VIEWPORT_HEIGHT)).toEqual({
      position: { x: 500, y: USABLE_HEIGHT / 2 },
      size: { width: 500, height: USABLE_HEIGHT / 2 },
    });
  });
});
