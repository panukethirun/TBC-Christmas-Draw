/* The cards of the special prizes, by the id of their scene. Each is a dark capsule with a
   ring in the band colour, a friend beside it and things of its scene round it. Members see
   it as it is drawn, Guests from the other side. */
import { bearCub } from "./specialBear";
import { hostBunny } from "./specialBunny";
import { penguinChick } from "./specialPenguin";
import { whale } from "./specialWhale";
import type { BandColor } from "../domain";
import type { Frame, Ink, SpecialArt } from "./specialKit";

export const SPECIAL_CARDS: Record<string, SpecialArt> = {
  lumiGrand: penguinChick,
  stageLights: hostBunny,
  grandFireworks: bearCub,
  // No longer drawn: for the prizes that were drawn with it.
  starWhale: whale,
};

/** Every wristband colour (bandPalette in domain.ts) as light on the dark plate. */
export const INKS: Record<BandColor, Ink> = {
  red: { hi: "#ff9aa6", main: "#ff5a70", deep: "#d8324e" },
  blue: { hi: "#a9d2ff", main: "#5ea6ff", deep: "#2f7be6" },
  green: { hi: "#a6f0b8", main: "#4fce7c", deep: "#25a35a" },
  purple: { hi: "#dcbcff", main: "#b27cf5", deep: "#8a4fd8" },
  orange: { hi: "#ffb65a", main: "#ff8a1c", deep: "#ee6400" },
  pink: { hi: "#ffb3d6", main: "#ff6fb0", deep: "#e03f8c" },
  yellow: { hi: "#fff08c", main: "#ffd928", deep: "#fbb900" },
  teal: { hi: "#a5f0f2", main: "#45cdd4", deep: "#1c9fab" },
};

/** What of the plate's picture there is room for: 680 x 380, its shadow included. */
const VIEW = { w: 680, h: 380 };
const turned = (g: string, guests: boolean) =>
  guests ? `<g transform="scale(-1 1)">${g}</g>` : g;

/** The plate with its ring, as an SVG. The number goes on it. */
export const specialPlate = (id: string, guests: boolean, ink: Ink) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.w * 2}" height="${VIEW.h * 2}" viewBox="${-VIEW.w / 2} ${-VIEW.h / 2} ${VIEW.w} ${VIEW.h}">${turned(SPECIAL_CARDS[id].plate("p", ink), guests)}</svg>`;

/** What stands round the plate. name: for the paints in it. */
export function specialFrameOf(
  id: string,
  guests: boolean,
  name: string,
): Frame {
  const { back, front, glints } = SPECIAL_CARDS[id].frame(name);
  return {
    back: turned(back, guests),
    front: turned(front, guests),
    glints: glints.map(([x, y, s]) => [guests ? -x : x, y, s]),
  };
}
