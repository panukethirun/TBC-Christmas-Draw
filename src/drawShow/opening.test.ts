import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  beginDraw,
  finishDraw,
  initialState,
  latestRound,
  openGate,
  parseState,
  ribbonAwards,
  setPerformance,
  STANDBY_ID,
} from "../domain";
import { OPENING_MS, withOpening } from "./useDrawShow";

const event = { ...initialState(), counts: { red: 5, blue: 5 } };

beforeEach(() => void vi.stubGlobal("matchMedia", () => ({ matches: false })));
afterEach(() => void vi.unstubAllGlobals());

it.each([1, 3])(
  "the first draw of %i leaves the waiting scene its time",
  (groupSize) => {
    const drawn = beginDraw({ ...event, groupSize }, 1000);
    const first = withOpening(drawn);
    expect(first.pending).toMatchObject({
      startAt: 1000 + OPENING_MS,
      revealAt: drawn.pending!.revealAt + OPENING_MS,
    });
    // Another screen, or a reload, reads the same times.
    expect(parseState(JSON.stringify(first)).pending).toEqual(first.pending);
    // The next one starts at once.
    const next = beginDraw(finishDraw(first, first.pending!.revealAt), 20000);
    expect(withOpening(next)).toBe(next);
  },
);

it("does not hold the draw back under reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const drawn = beginDraw(event, 1000);
  expect(withOpening(drawn)).toBe(drawn);
});

it("opens through the gate again once the stage was sent back to it", () => {
  const first = beginDraw(event, 1000);
  const one = finishDraw(first, first.pending!.revealAt);
  const gate = openGate(setPerformance(one, 5));
  expect(gate).toMatchObject({ performance: null, atGate: true });
  expect(parseState(JSON.stringify(gate)).atGate).toBe(true);
  // The last round is off the stage, so the ribbon has it.
  expect(ribbonAwards(one).awards).toEqual([]);
  expect(ribbonAwards(gate).awards).toEqual(latestRound(one));
  const next = withOpening(beginDraw(gate, 20000));
  expect(next.pending!.startAt).toBe(20000 + OPENING_MS);
  const done = finishDraw(next, next.pending!.revealAt);
  expect(done.atGate).toBe(false);
  expect(done.awards).toHaveLength(2);
  // The standby screen takes the stage from the gate.
  expect(setPerformance(gate, STANDBY_ID).atGate).toBe(false);
});
