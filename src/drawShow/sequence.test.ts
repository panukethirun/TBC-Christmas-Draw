import { beforeEach, describe, expect, it } from "vitest";
import { ANIMATION_BAG_KEY, animationForAward } from "./sequence";

beforeEach(() => localStorage.clear());

describe("draw animation sequence", () => {
  it("plays every animation once before any repeats", () => {
    const seen = Array.from({ length: 30 }, (_, i) =>
      animationForAward(`a${i}`, 30),
    );
    expect(new Set(seen).size).toBe(30);
    expect([...seen].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 30 }, (_, i) => i),
    );
  });

  it("starts a new cycle after all have played, never repeating back to back", () => {
    for (let round = 0; round < 20; round++) {
      localStorage.clear();
      const first = Array.from({ length: 5 }, (_, i) =>
        animationForAward(`r${round}-a${i}`, 5),
      );
      const second = Array.from({ length: 5 }, (_, i) =>
        animationForAward(`r${round}-b${i}`, 5),
      );
      expect(new Set(second).size).toBe(5);
      expect(second[0]).not.toBe(first[4]);
    }
  });

  it("keeps the same animation for the same award", () => {
    const a = animationForAward("award-1", 30);
    expect(animationForAward("award-1", 30)).toBe(a);
    expect(animationForAward("award-2", 30)).not.toBe(a);
  });

  it("recovers from unreadable or outdated saved data", () => {
    localStorage.setItem(ANIMATION_BAG_KEY, "{not json");
    expect(animationForAward("x", 30)).toBeLessThan(30);
    localStorage.setItem(
      ANIMATION_BAG_KEY,
      JSON.stringify({ total: 22, bag: [25, 3], last: 1 }),
    );
    const seen = Array.from({ length: 30 }, (_, i) =>
      animationForAward(`y${i}`, 30),
    );
    expect(new Set(seen).size).toBe(30);
  });
});
