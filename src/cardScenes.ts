import type { Award, Color, DrawState } from "./domain";
import { cardArt, cardFrame, ORDINARY_IDS, SPECIAL_IDS } from "./cardArt";
import { ANIMATIONS, specialScene } from "./drawShow/engine";
import { GROUP_ANIMATIONS } from "./drawShow/groupEngine";

/* The pictures on the result cards. A card shows what its round was drawn with: every draw
   scene has a pair, one for Members and one for Guests, so the two groups never look alike
   within a round. They are white alone on a clear ground, so they go with any wristband
   colour. The special prizes have cards of another kind (cardArt/special.ts). */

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

type Drawn = Pick<Award, "id" | "groupId" | "scene" | "special">;

/** The scene whose picture a winner's card has. An award saved without one, or by an older
    version, which counted its pictures, gets one from its round's id, so every screen
    still agrees. */
export function cardSceneOf(award: Drawn): string {
  if (award.special) {
    const { id } = ANIMATIONS[specialScene(award.special)];
    if (SPECIAL_IDS.includes(id)) return id;
  }
  const { scene } = award;
  if (typeof scene === "string" && ORDINARY_IDS.includes(scene)) return scene;
  let hash = 0;
  for (const c of award.groupId ?? award.id)
    hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return ORDINARY_IDS[hash % ORDINARY_IDS.length];
}

const sources = new Map<string, string>();
function sourceOf(award: Drawn & { color: Color }): string {
  const id = cardSceneOf(award);
  const key = `${id} ${award.color}`;
  let src = sources.get(key);
  if (!src) {
    src = `data:image/svg+xml,${encodeURIComponent(cardArt(id, award.color === "blue"))}`;
    sources.set(key, src);
  }
  return src;
}

/** The CSS picture for a winner's card. */
export const cardSceneImage = (award: Drawn & Pick<Award, "color">) =>
  `url("${sourceOf(award)}")`;

/** The frame round a special prize's card, for one `h` high and with corners `r`, both in
    the drawing's units. */
export const specialFrame = (
  award: Pick<Award, "special" | "color">,
  id: string,
  h: number,
  r: number,
) => cardFrame(cardSceneOf({ ...award, id }))(id, h, r, award.color === "blue");

const ready = new Map<string, HTMLImageElement>();
/** Decodes a round's pictures ahead of its colour step, so they are there from its first
    frame. */
export function preloadCardScenes(awards: (Drawn & Pick<Award, "color">)[]) {
  for (const award of awards) {
    const src = sourceOf(award);
    if (ready.has(src)) continue;
    const image = new Image();
    image.src = src;
    ready.set(src, image);
  }
}
