import type { Award, Color, DrawState } from "./domain";
import { animationForAward } from "./drawShow/sequence";

/* The pictures on the result cards: pairs of one Members' and one Guests' scene. Each
   round shows one pair, so the two groups never look alike within a round. A scene is
   white alone on a clear ground, so it goes with any wristband colour. The files pair up
   by their number: members/03-*.svg with guests/03-*.svg. */
const sorted = (files: Record<string, string>) =>
  Object.keys(files)
    .sort()
    .map((path) => files[path]);
const SCENES: Record<Color, string[]> = {
  red: sorted(
    import.meta.glob<string>("./assets/cards/members/*.svg", {
      eager: true,
      query: "?inline",
      import: "default",
    }),
  ),
  blue: sorted(
    import.meta.glob<string>("./assets/cards/guests/*.svg", {
      eager: true,
      query: "?inline",
      import: "default",
    }),
  ),
};
export const CARD_SCENE_COUNT = Math.min(SCENES.red.length, SCENES.blue.length);

export const CARD_SCENE_BAG_KEY = "noel-church-card-scene-bag-v1";

/** Gives a pending round its pair, saved with every winner in it. No pair repeats until
    all have been shown. */
export function withCardScene(s: DrawState): DrawState {
  if (!s.pending) return s;
  const { award, group } = s.pending;
  const scene = animationForAward(
    award.id,
    CARD_SCENE_COUNT,
    undefined,
    undefined,
    CARD_SCENE_BAG_KEY,
  );
  return {
    ...s,
    pending: {
      ...s.pending,
      award: { ...award, scene },
      ...(group ? { group: group.map((a) => ({ ...a, scene })) } : {}),
    },
  };
}

type Drawn = Pick<Award, "id" | "groupId" | "scene">;

/** The pair of a winner's round. An award saved without one (from an older version, or a
    trial) gets it from its round's id, so every screen still agrees. */
export function cardSceneOf(award: Drawn): number {
  const { scene } = award;
  if (Number.isInteger(scene) && scene! >= 0 && scene! < CARD_SCENE_COUNT)
    return scene!;
  let hash = 0;
  for (const c of award.groupId ?? award.id)
    hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return hash % CARD_SCENE_COUNT;
}

/** The CSS picture for a winner's card. */
export const cardSceneImage = (award: Drawn & Pick<Award, "color">) =>
  `url("${SCENES[award.color][cardSceneOf(award)]}")`;

const ready = new Map<string, HTMLImageElement>();
/** Decodes a round's pictures ahead of its colour step, so they are there from its first
    frame. */
export function preloadCardScenes(awards: (Drawn & Pick<Award, "color">)[]) {
  for (const award of awards) {
    const src = SCENES[award.color][cardSceneOf(award)];
    if (ready.has(src)) continue;
    const image = new Image();
    image.src = src;
    ready.set(src, image);
  }
}
