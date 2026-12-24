import { beforeEach, describe, expect, it } from "vitest";
import {
  CARD_SCENE_COUNT,
  cardSceneImage,
  cardSceneOf,
  withCardScene,
} from "./cardScenes";
import {
  beginDraw,
  finishDraw,
  initialState,
  parseState,
  pendingAwards,
} from "./domain";
import type { DrawState } from "./domain";
import { clearShowStyles } from "./drawShow/useGroupShow";

beforeEach(() => localStorage.clear());

const draw = (s: DrawState) => withCardScene(beginDraw(s));
const ready = (groupSize = 1): DrawState => ({
  ...initialState(),
  counts: { red: 100, blue: 100 },
  groupSize,
});
const files = (who: string) =>
  Object.keys(
    who === "members"
      ? import.meta.glob("./assets/cards/members/*.svg")
      : import.meta.glob("./assets/cards/guests/*.svg"),
  )
    .sort()
    .map((path) => path.split("/").pop()!.slice(0, 2));

describe("card scenes", () => {
  it("has 20 pairs, matched by number", () => {
    expect(CARD_SCENE_COUNT).toBe(20);
    expect(files("members")).toHaveLength(20);
    expect(files("members")).toEqual(files("guests"));
  });

  it("shows every pair once before any repeats, across single and group rounds", () => {
    let s = ready();
    const seen: number[] = [];
    for (let i = 0; i < CARD_SCENE_COUNT; i++) {
      s = draw({ ...s, groupSize: i % 2 ? 3 : 1 });
      seen.push(cardSceneOf(s.pending!.award));
      s = finishDraw(s, s.pending!.revealAt);
    }
    expect(new Set(seen).size).toBe(CARD_SCENE_COUNT);
  });

  it("gives a whole group one pair, and keeps it through a save", () => {
    const s = draw(ready(5));
    const scene = s.pending!.award.scene;
    expect(scene).toBeTypeOf("number");
    expect(pendingAwards(s).map((a) => a.scene)).toEqual(Array(5).fill(scene));
    const done = finishDraw(parseState(JSON.stringify(s)), s.pending!.revealAt);
    const saved = parseState(JSON.stringify(done)).awards;
    expect(saved.map(cardSceneOf)).toEqual(Array(5).fill(scene));
  });

  it("gives awards saved without a pair, or with a bad one, the same one every time", () => {
    const a = { id: "one", groupId: "g" };
    expect(cardSceneOf(a)).toBe(cardSceneOf({ id: "two", groupId: "g" }));
    for (const scene of [-1, 1.5, CARD_SCENE_COUNT, NaN])
      expect(cardSceneOf({ ...a, scene })).toBe(cardSceneOf(a));
  });

  it("gives the two groups different pictures in every pair", () => {
    for (let scene = 0; scene < CARD_SCENE_COUNT; scene++)
      expect(cardSceneImage({ id: "a", color: "red", scene })).not.toBe(
        cardSceneImage({ id: "a", color: "blue", scene }),
      );
  });

  it("keeps the picture when a group show clears its own styles for the celebration", () => {
    const card = document.createElement("div");
    card.style.setProperty("--card-scene", "url(a.svg)");
    card.style.transform = "scale(2)";
    card.style.opacity = "0";
    clearShowStyles(card);
    expect(card.getAttribute("style")).toBe("--card-scene: url(a.svg);");
  });
});
