import { picture } from "./kit";
import { DESK } from "./desk";
import { NIGHT } from "./night";
import { SPECIAL_CARDS, specialFace } from "./special";
import { TOYS } from "./toys";
import type { Pair } from "./toys";

const ORDINARY: Record<string, Pair> = { ...TOYS, ...DESK, ...NIGHT };

/** The scenes with a card picture of their own, by the id of the draw animation. */
export const ORDINARY_IDS = Object.keys(ORDINARY);
export const SPECIAL_IDS = Object.keys(SPECIAL_CARDS);

/** A scene's picture as an SVG, for one group. */
export function cardArt(id: string, guests: boolean): string {
  const side = guests ? 1 : 0;
  return SPECIAL_CARDS[id]
    ? specialFace(SPECIAL_CARDS[id].faces[side])
    : picture(ORDINARY[id][side]);
}
export const cardFrame = (id: string) => SPECIAL_CARDS[id].frame;
