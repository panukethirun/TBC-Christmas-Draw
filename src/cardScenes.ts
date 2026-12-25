import type { CSSProperties } from "react";
import { awardBand } from "./domain";
import type { Award, DrawState } from "./domain";
import { cardArt, ORDINARY_IDS, SPECIAL_IDS } from "./cardArt";
import { INKS, specialFrameOf, specialPlate } from "./cardArt/special";
import { ANIMATIONS, specialScene } from "./drawShow/engine";
import { GROUP_ANIMATIONS } from "./drawShow/groupEngine";

/* The pictures on the result cards. A card shows what its round was drawn with: every draw
   scene has a pair, one for Members and one for Guests, so the two groups never look alike
   within a round. They are white alone on a clear ground, so they go with any wristband
   colour. The special prizes have cards of another kind: a dark plate with a ring and a
   number in the wristband colour (cardArt/special.ts). */

/** Group scenes that go by another name than the single one they belong to. */
const SAME_AS: Record<string, string> = { gifts: "gift" };
export const artOfScene = (id: string) => SAME_AS[id] ?? id;

/** Gives a pending round the picture of its scene, saved with every winner in it. */
export function withCardScene(s: DrawState): DrawState {
  if (s.pending?.animation === undefined) return s;
  const { award, group, animation } = s.pending;
  const id = (group ? GROUP_ANIMATIONS : ANIMATIONS)[animation]?.id;
  if (!id) return s;
  const scene = artOfScene(id);
  return {
    ...s,
    pending: {
      ...s.pending,
      award: { ...award, scene },
      ...(group ? { group: group.map((a) => ({ ...a, scene })) } : {}),
    },
  };
}

/** The animation of a pending round, as an index into this window's own list. The name of
    the scene goes before the saved index: a window still open from before the scenes were
    put in another order counts them differently, and would play another one. */
export function animationOf({
  award,
  group,
  animation,
}: NonNullable<DrawState["pending"]>): number | undefined {
  const list = group ? GROUP_ANIMATIONS : ANIMATIONS;
  const saved = animation === undefined ? undefined : list[animation];
  if (saved && (!award.scene || artOfScene(saved.id) === award.scene))
    return animation;
  const named = list.findIndex(({ id }) => artOfScene(id) === award.scene);
  return named >= 0 ? named : saved && animation;
}

type Drawn = Pick<Award, "id" | "groupId" | "scene" | "special">;

/** The scene whose picture a winner's card has. An award saved without one, or by an older
    version, which counted its pictures, gets one from its round's id, so every screen
    still agrees. */
export function cardSceneOf(award: Drawn): string {
  const { scene } = award;
  if (award.special) {
    // The scene it was drawn with, whichever prize that scene belongs to by now.
    if (typeof scene === "string" && SPECIAL_IDS.includes(scene)) return scene;
    const { id } = ANIMATIONS[specialScene(award.special)];
    if (SPECIAL_IDS.includes(id)) return id;
  }
  if (typeof scene === "string" && ORDINARY_IDS.includes(scene)) return scene;
  let hash = 0;
  for (const c of award.groupId ?? award.id)
    hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return ORDINARY_IDS[hash % ORDINARY_IDS.length];
}

type Coloured = Drawn & Pick<Award, "color" | "bandColor">;

const sources = new Map<string, string>();
function sourceOf(award: Coloured): string {
  const id = cardSceneOf(award);
  const guests = award.color === "blue";
  const band = SPECIAL_IDS.includes(id) ? awardBand(award) : "";
  const key = `${id} ${guests} ${band}`;
  let src = sources.get(key);
  if (!src) {
    const svg = band
      ? specialPlate(id, guests, INKS[band])
      : cardArt(id, guests);
    src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    sources.set(key, src);
  }
  return src;
}

/** The CSS picture for a winner's card. */
export const cardSceneImage = (award: Coloured) => `url("${sourceOf(award)}")`;

/** The card's picture as styles; a special prize's number and ring have a
    brighter colour of their own, too. */
export function cardSceneStyle(award: Coloured): CSSProperties {
  const { hi, main, deep } = INKS[awardBand(award)];
  return {
    "--card-scene": cardSceneImage(award),
    ...(award.special && {
      "--card-main": main,
      "--card-ink": `linear-gradient(${hi} 14%, ${main} 46%, ${deep} 88%)`,
    }),
  } as CSSProperties;
}

/** What stands round a special prize's card. name: for the paints in it. */
export const specialFrame = (
  award: Pick<Award, "special" | "color">,
  name: string,
) =>
  specialFrameOf(
    cardSceneOf({ ...award, id: name }),
    award.color === "blue",
    name,
  );

const ready = new Map<string, HTMLImageElement>();
/** Decodes a round's pictures ahead of its colour step, so they are there from its first
    frame. */
export function preloadCardScenes(awards: Coloured[]) {
  for (const award of awards) {
    const src = sourceOf(award);
    if (ready.has(src)) continue;
    const image = new Image();
    image.src = src;
    ready.set(src, image);
  }
}
