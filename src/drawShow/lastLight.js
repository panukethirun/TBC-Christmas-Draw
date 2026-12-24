// The dark before the ring of sparks (spellring, single and group): the colour drains out
// of the stage, night closes in from its edges, and the last pale light in the middle
// shrinks until nothing is left. The first spark is lit in that black. The last round's
// result is still on the stage (.last-round, LastRound in App.tsx) and goes out with it.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);

const NIGHT = "2,4,5"; // black with a trace of the stage's green
const DEEP = 0.97; // how black it ends

/** Covers root (W x H) with the falling dark. (x, y): where the last light goes out. */
export function lastLight({ root, W, H, x, y }) {
  const ash = document.createElement("i"),
    night = document.createElement("i");
  ash.className = "ll-ash";
  night.className = "ll-night";
  root.append(ash, night);
  const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
  let done = false;
  const fade = (selector, opacity) => {
    const e = root.closest(".draw-display")?.querySelector(selector);
    if (e) e.style.opacity = opacity;
  };
  return {
    /** p (0–1): how far the light has gone. At 1 it is as good as black, and stays so. */
    step(p) {
      if (done) return;
      const k = clamp(p, 0, 1),
        // The edges go first; the middle holds out almost to the end. The stage is dark to
        // begin with, so this runs slowly at first or it would look black halfway.
        edge = DEEP * smooth(clamp(k / 0.88, 0, 1)),
        middle = DEEP * clamp((k - 0.15) / 0.85, 0, 1) ** 1.8,
        r = far * (1.15 - 0.95 * smooth(k));
      ash.style.opacity = smooth(clamp(k / 0.75, 0, 1));
      night.style.background = `radial-gradient(circle ${r.toFixed(1)}px at ${x}px ${y}px, rgba(${NIGHT},${middle.toFixed(3)}), rgba(${NIGHT},${((middle + edge) / 2).toFixed(3)}) 55%, rgba(${NIGHT},${edge.toFixed(3)}))`;
      // The last round's cards are bright, so they fade too, or they would show in the
      // black.
      fade(".last-round > *", 1 - smooth(clamp((k - 0.45) / 0.55, 0, 1)));
      if (k === 1) {
        // Nothing shows through any more, so the stage need not be greyed each frame.
        done = true;
        ash.remove();
      }
    },
  };
}
