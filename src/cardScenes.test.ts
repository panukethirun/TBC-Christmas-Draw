import { beforeEach, describe, expect, it } from "vitest";
import { cardArt, ORDINARY_IDS, SPECIAL_IDS } from "./cardArt";
import { INKS } from "./cardArt/special";
import {
  animationOf,
  artOfScene,
  cardSceneImage,
  cardSceneOf,
  specialFrame,
  withCardScene,
} from "./cardScenes";
import {
  bandPalette,
  beginDraw,
  finishDraw,
  initialState,
  parseState,
  pendingAwards,
} from "./domain";
import type { BandColor, DrawState } from "./domain";
import { ANIMATIONS, DRAWN, SPECIALS } from "./drawShow/engine";
import { GROUP_ANIMATIONS } from "./drawShow/groupEngine";
import { clearShowStyles } from "./drawShow/useGroupShow";

beforeEach(() => localStorage.clear());

const draw = (s: DrawState, animation: number) => {
  const drawn = beginDraw(s);
  return withCardScene({
    ...drawn,
    pending: { ...drawn.pending!, animation },
  });
};
const ready = (groupSize = 1): DrawState => ({
  ...initialState(),
  counts: { red: 100, blue: 100 },
  groupSize,
});
const parsed = (svg: string) =>
  new DOMParser().parseFromString(svg, "image/svg+xml");

describe("card scenes", () => {
  it("has a picture for every scene that is drawn, and none left over", () => {
    const used = new Set([
      ...DRAWN.map((i) => ANIMATIONS[i].id),
      ...GROUP_ANIMATIONS.map((a) => artOfScene(a.id)),
    ]);
    expect([...ORDINARY_IDS].sort()).toEqual([...used].sort());
    // The whale is no longer drawn: its card is kept for the results it is on.
    expect(SPECIAL_IDS).toEqual([
      ...SPECIALS.map((i) => ANIMATIONS[i].id),
      "starWhale",
    ]);
  });

  it("shows the picture of the scene the round is drawn with", () => {
    for (const i of DRAWN)
      expect(cardSceneOf(draw(ready(), i).pending!.award)).toBe(
        ANIMATIONS[i].id,
      );
    GROUP_ANIMATIONS.forEach((a, i) => {
      const winners = pendingAwards(draw(ready(3), i));
      expect(winners.map(cardSceneOf)).toEqual(Array(3).fill(artOfScene(a.id)));
    });
    SPECIALS.forEach((i, n) => {
      const s = draw({ ...ready(), special: n + 1 }, i);
      expect(cardSceneOf(s.pending!.award)).toBe(ANIMATIONS[i].id);
    });
  });

  it("keeps a special prize the scene it was drawn with, whatever its number is now", () => {
    const a = { id: "a", special: 2 };
    expect(cardSceneOf({ ...a, scene: "grandFireworks" })).toBe(
      "grandFireworks",
    );
    expect(cardSceneOf({ ...a, scene: "starWhale" })).toBe("starWhale");
    expect(cardSceneOf(a)).toBe("stageLights");
  });

  it("plays the scene a round names, though its index is from another order", () => {
    const [lights, fireworks] = ["stageLights", "grandFireworks"].map((id) =>
      ANIMATIONS.findIndex((a) => a.id === id),
    );
    const single = draw({ ...ready(), special: 2 }, lights).pending!;
    expect(animationOf(single)).toBe(lights);
    expect(animationOf({ ...single, animation: fireworks })).toBe(lights);
    expect(animationOf({ ...single, animation: 999 })).toBe(lights);
    GROUP_ANIMATIONS.forEach((_, i) => {
      const group = draw(ready(3), i).pending!;
      expect(animationOf(group)).toBe(i);
      const other = (i + 1) % GROUP_ANIMATIONS.length;
      expect(animationOf({ ...group, animation: other })).toBe(i);
    });
    // Without a name, or with one this window does not know, the index is all there is.
    const award = { ...single.award, scene: undefined };
    expect(animationOf({ ...single, award })).toBe(lights);
    expect(
      animationOf({ ...single, award: { ...award, scene: "unknown" } }),
    ).toBe(lights);
    expect(
      animationOf({ ...single, award, animation: undefined }),
    ).toBeUndefined();
  });

  it("keeps the picture through a save", () => {
    const s = draw(ready(5), 4);
    const { scene } = s.pending!.award;
    expect(scene).toBeTypeOf("string");
    const done = finishDraw(parseState(JSON.stringify(s)), s.pending!.revealAt);
    const saved = parseState(JSON.stringify(done)).awards;
    expect(saved.map(cardSceneOf)).toEqual(Array(5).fill(scene));
  });

  it("gives awards without a scene, or from an older version, the same one every time", () => {
    const a = { id: "one", groupId: "g" };
    expect(ORDINARY_IDS).toContain(cardSceneOf(a));
    expect(cardSceneOf(a)).toBe(cardSceneOf({ id: "two", groupId: "g" }));
    for (const scene of [7, "gone", "starWhale", null])
      expect(cardSceneOf({ ...a, scene: scene as string })).toBe(
        cardSceneOf(a),
      );
  });

  it("draws each group its own picture, in white alone", () => {
    for (const id of ORDINARY_IDS) {
      const [members, guests] = [cardArt(id, false), cardArt(id, true)];
      expect(members, id).not.toBe(guests);
      for (const svg of [members, guests]) {
        expect(parsed(svg).querySelector("parsererror"), id).toBeNull();
        expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
        for (const [, r, g, b] of svg.matchAll(/rgb\((\d+),(\d+),(\d+)\)/g))
          expect([g, b], id).toEqual([r, r]);
        for (const [hex] of svg.matchAll(/#[0-9a-f]{3,6}\b(?=")/gi))
          expect(["#fff", "#000"], id).toContain(hex);
      }
    }
    expect(cardSceneImage({ id: "a", color: "red", scene: "gift" })).not.toBe(
      cardSceneImage({ id: "a", color: "blue", scene: "gift" }),
    );
  });

  it("gives each special prize a plate in the band colour and a frame of its own", () => {
    const seen = new Set<string>();
    for (const special of [1, 2, 3])
      for (const color of ["red", "blue"] as const) {
        const award = { id: "a", special, color };
        const plate = (bandColor: BandColor) =>
          decodeURIComponent(cardSceneImage({ ...award, bandColor }));
        for (const band of Object.keys(bandPalette) as BandColor[])
          for (const [other, ink] of Object.entries(INKS))
            expect(plate(band).includes(ink.main), `${band} ${other}`).toBe(
              band === other,
            );
        const { back, front, glints } = specialFrame(award, "x");
        const frame = `<svg xmlns="http://www.w3.org/2000/svg">${back}${front}</svg>`;
        const orange = plate("orange");
        const face = orange.slice(orange.indexOf("<svg"), -2);
        for (const svg of [face, frame]) {
          const drawn = parsed(svg);
          expect(drawn.querySelector("parsererror")).toBeNull();
          expect(svg).not.toMatch(/NaN|undefined|Infinity/);
          // Every paint it uses is there.
          for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g))
            expect(drawn.getElementById(id), id).not.toBeNull();
          seen.add(svg);
        }
        // Guests see it from the other side.
        expect(Math.sign(glints[1][0])).toBe(color === "blue" ? -1 : 1);
      }
    expect(seen.size).toBe(12);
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
