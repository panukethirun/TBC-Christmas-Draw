import { afterEach, describe, expect, it, vi } from "vitest";
import {
  beginDraw,
  groupDrawMs,
  initialState,
  setSpecial,
} from "../domain";
import type { DrawState } from "../domain";
import { ANIMATIONS, DRAWN, ownDrawMs, SPECIAL } from "./engine";
import { GROUP_ANIMATIONS } from "./groupEngine";
import {
  opensOnLastRound,
  singleAnimationFor,
  withOwnLength,
} from "./useDrawShow";

const FIREWORKS = ANIMATIONS.findIndex((a) => a.id === "fireworks");
const drawn = (animation: number, change: Partial<DrawState> = {}) => {
  const s = beginDraw(
    { ...initialState(), counts: { red: 5, blue: 5 }, mode: "all", ...change },
    1000,
  );
  return withOwnLength({ ...s, pending: { ...s.pending!, animation } });
};

describe("scenes with a length of their own", () => {
  it("gives the fireworks their time", () => {
    expect(ownDrawMs(FIREWORKS)).toBeGreaterThan(1500);
    expect(drawn(FIREWORKS, { drawDurationMs: 1500 }).pending!.revealAt).toBe(
      1000 + ownDrawMs(FIREWORKS),
    );
  });

  it("keeps a longer draw setting, other scenes and group draws as they are", () => {
    expect(drawn(FIREWORKS, { drawDurationMs: 6000 }).pending!.revealAt).toBe(
      7000,
    );
    const other = ANIMATIONS.findIndex((_, i) => !ownDrawMs(i));
    expect(drawn(other, { drawDurationMs: 1500 }).pending!.revealAt).toBe(2500);
    expect(drawn(FIREWORKS, { groupSize: 3 }).pending!.revealAt).toBe(
      1000 + groupDrawMs(3),
    );
  });
});

describe("the last round as a draw begins", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("stays on the stage for the ring of sparks and the grand scene alone", () => {
    vi.stubGlobal(
      "Element",
      class {
        animate() {}
      },
    );
    vi.stubGlobal("HTMLCanvasElement", class {});
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("window", {});
    const ring = ANIMATIONS.findIndex((a) => a.id === "spellring");
    const rings = GROUP_ANIMATIONS.findIndex((a) => a.id === "spellring");
    expect(opensOnLastRound(drawn(ring))).toBe(true);
    expect(opensOnLastRound(drawn(rings, { groupSize: 3 }))).toBe(true);
    const grand = ANIMATIONS.findIndex((a) => a.id === "lumiGrand");
    expect(opensOnLastRound(drawn(grand))).toBe(true);
    expect(opensOnLastRound(drawn(FIREWORKS))).toBe(false);
    expect(opensOnLastRound(initialState())).toBe(false);
  });
});

describe("the scene of the special prize", () => {
  const special = (change: Partial<DrawState> = {}) => {
    const s = beginDraw(
      {
        ...setSpecial(initialState()),
        counts: { red: 5, blue: 5 },
        ...change,
      },
      1000,
    );
    const animation = singleAnimationFor(s.pending!.award);
    return withOwnLength({ ...s, pending: { ...s.pending!, animation } });
  };

  it("plays for the special prize and runs its 9 seconds, whatever is set", () => {
    expect(ANIMATIONS[SPECIAL].id).toBe("lumiGrand");
    for (const drawDurationMs of [1500, 20_000]) {
      const { animation, revealAt } = special({ drawDurationMs }).pending!;
      expect(animation).toBe(SPECIAL);
      expect(revealAt).toBe(10_000);
    }
  });

  it("never comes up in another draw, where every other scene does", () => {
    const award = drawn(0).pending!.award;
    const seen = new Set(
      DRAWN.map((_, i) => singleAnimationFor({ ...award, id: `other-${i}` })),
    );
    expect(seen.has(SPECIAL)).toBe(false);
    expect(seen.size).toBe(ANIMATIONS.length - 1);
  });
});
