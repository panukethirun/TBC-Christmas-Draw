import { expect, it } from "vitest";
import { CARD_SNOW_KINDS, cardSnowKind } from "./CardSnow";
import { initialState, type Award } from "./domain";

const award = (id: string): Award => ({
  id,
  color: "red",
  number: 1,
  prize: "",
  mode: "all",
  drawnAt: "2026-12-25T00:00:00.000Z",
});
const awards = Array.from({ length: 20 }, (_, i) => award(`award-${i}`));

it("gives every winner in a row of six a different snow", () => {
  const state = { ...initialState(), awards };
  const kinds = awards.map((a) => cardSnowKind(state, a.id));
  for (let i = 0; i + CARD_SNOW_KINDS <= kinds.length; i++)
    expect(new Set(kinds.slice(i, i + CARD_SNOW_KINDS)).size).toBe(
      CARD_SNOW_KINDS,
    );
});

it("keeps a card's snow when its round is saved and later winners join", () => {
  for (const before of [0, 7]) {
    const group = awards.slice(before, before + 5);
    const pending = {
      ...initialState(),
      awards: awards.slice(0, before),
      pending: { award: group[0], group, revealAt: 0, animation: 0 },
    };
    const later = { ...initialState(), awards };
    for (const a of group)
      expect(cardSnowKind(pending, a.id)).toBe(cardSnowKind(later, a.id));
  }
});

it("starts trials, which begin anew, from different kinds", () => {
  const first = new Set(
    awards.map((a) => cardSnowKind({ ...initialState(), awards: [a] }, a.id)),
  );
  expect(first.size).toBeGreaterThan(3);
});
