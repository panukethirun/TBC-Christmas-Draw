import { describe, expect, it } from "vitest";
import { beginDraw, GROUP_DRAW_MS, initialState } from "../domain";
import type { DrawState } from "../domain";
import { ANIMATIONS, ownDrawMs } from "./engine";
import { withOwnLength } from "./useDrawShow";

const LANTERN = ANIMATIONS.findIndex((a) => a.id === "lantern");
const drawn = (animation: number, change: Partial<DrawState> = {}) => {
  const s = beginDraw(
    { ...initialState(), counts: { red: 5, blue: 5 }, mode: "all", ...change },
    1000,
  );
  return withOwnLength({ ...s, pending: { ...s.pending!, animation } });
};

describe("scenes with a length of their own", () => {
  it("gives the lantern its time in the air", () => {
    expect(ownDrawMs(LANTERN)).toBeGreaterThan(2000);
    expect(drawn(LANTERN, { drawDurationMs: 1500 }).pending!.revealAt).toBe(
      1000 + ownDrawMs(LANTERN),
    );
  });

  it("keeps a longer draw setting, other scenes and group draws as they are", () => {
    expect(drawn(LANTERN, { drawDurationMs: 6000 }).pending!.revealAt).toBe(
      7000,
    );
    const other = ANIMATIONS.findIndex((_, i) => !ownDrawMs(i));
    expect(drawn(other, { drawDurationMs: 1500 }).pending!.revealAt).toBe(2500);
    expect(drawn(LANTERN, { groupSize: 3 }).pending!.revealAt).toBe(
      1000 + GROUP_DRAW_MS,
    );
  });
});
