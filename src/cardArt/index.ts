import { picture } from "./kit";
import { DESK } from "./desk";
import { NIGHT } from "./night";
import { SPECIAL_CARDS } from "./special";
import { TOYS } from "./toys";
import type { Pair } from "./toys";

const ORDINARY: Record<string, Pair> = { ...TOYS, ...DESK, ...NIGHT };

/** The scenes with a card picture of their own, by the id of the draw animation. */
export const ORDINARY_IDS = Object.keys(ORDINARY);
export const SPECIAL_IDS = Object.keys(SPECIAL_CARDS);

/** A scene's picture as an SVG, for one group. */
export const cardArt = (id: string, guests: boolean) =>
  picture(ORDINARY[id][guests ? 1 : 0]);
