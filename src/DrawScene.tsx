import type { SceneTheme } from "./domain";
import "./draw-scene.css";

/* The draw screen in the show's theme, the same one the standby takes: by day
   it is the green it has always been; after dark ("ยามค่ำ") the sky round the
   stage and the stage itself turn night blue with stars; under snow
   ("หิมะ") the snow falls thicker and settles on the firs and the card. Like
   the standby, it passes from one to the next rather than cutting. */
export function sceneClass({ theme }: { theme: SceneTheme }) {
  if (theme === "snow") return "scene-night scene-snow";
  return theme === "night" ? "scene-night" : "";
}

/* A small random source, seeded: a card keeps its snow while it is shown, and
   the backdrop's firs are the same every time. */
export function randomFrom(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
