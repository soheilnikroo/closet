import { describe, expect, it } from "vitest";

import { swipeExit, swipeThreshold } from "./wardrobe.js";

describe("outfit gestures", () => {
  it("uses a short, bounded drag threshold", () => {
    expect([300, 375, 1280].map(swipeThreshold)).toEqual([42, 49, 60]);
  });
  it("carries a flick through and shortens the remaining travel time", () => {
    const slow = swipeExit(375, 55, 0);
    expect(swipeExit(375, 55, 1.8).duration).toBeLessThan(slow.duration);
    expect(swipeExit(375, 280, 0).duration).toBeLessThan(slow.duration);
    expect(swipeExit(375, 55, -1).duration).toBe(slow.duration);
  });
  it("clears the viewport without backing up on a long drag", () => {
    expect(swipeExit(1440, 60, 1).travel).toBeGreaterThan(1440);
    expect(swipeExit(375, 440, 2).travel).toBeGreaterThanOrEqual(440);
  });
});
