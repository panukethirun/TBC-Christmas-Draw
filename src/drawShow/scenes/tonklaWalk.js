// Tonkla walking, after the drawings in mockups/tonkla/walk and mockups/tonkla/moves. The pose
// follows the way he has gone and not the clock, so his feet keep to the ground at any speed.
// "side" walks to the right with swinging arms (flip: to the left), "carry" the same with a fist
// held out for the crayon; "front" comes towards us and "rear" goes away.
import { TAU } from "../paintKit.js";
import { MOVES } from "../tonklaMovesArt.js";
import { WALK } from "../tonklaWalkArt.js";
import { putAt } from "./kit.js";
import { paintArt, polygon, sticker } from "./tonklaPuppet.js";

// In px of the drawings. mids, foot: the ground under him; tall: how high he stands; neck: the
// edge of the head; shift: where the head of each pose sits against the first; steps: how far
// into a step each pose belongs; step: from one footfall to the next.
const VIEWS = {
  side: {
    mids: [86, 86, 86, 86, 86],
    foot: 286,
    tall: 276,
    neck: "-5 -5 160 -5 160 105 106 105 103.5 102.2 100 99.6 95 102 88 101.5 85 99.6 77 100.3 -5 100.3",
    steps: [0, 0.27, 0.54, 0.69, 0.86],
    step: 114,
  },
  carry: {
    mids: [92, 79, 77.6, 78.3, 91.4],
    foot: 355,
    tall: 350,
    neck: "-5 -5 200 -5 200 115 150.6 115 143 125.2 128.5 129.6 106.4 129.4 102.4 134.6 100.5 133.3 95 130.1 87.7 126.9 82.3 125.5 79.8 124.7 -5 124.7",
    shift: [0, -13, -14.4, -13.7, -0.6],
    steps: [0, 0.28, 0.44, 0.62, 0.9],
    step: 127,
    fist: [
      [157, 186],
      [138, 186],
      [138, 187],
      [136, 187],
      [143, 190],
    ],
  },
  front: {
    mids: [69, 69.4, 71, 72],
    foot: 355,
    tall: 350,
    neck: "-5 -5 160 -5 160 120.6 98.7 120.6 92.6 124.3 85.7 128 78.7 130.8 68.5 132.7 58.3 130.8 51.3 128 44.3 124.3 38.3 120.6 -5 120.6",
    shift: [0, 0.4, 2, 3],
    steps: [0, 0.24, 0.5, 0.74],
    step: 127,
  },
  rear: {
    mids: [76, 78.2, 77.6, 77.9],
    foot: 355,
    tall: 350,
    neck: "-5 -5 170 -5 170 124.3 89 124.3 89 121.9 61.4 121.9 61.4 124.3 -5 124.3",
    shift: [0, 2.2, 1.6, 1.9],
    steps: [0, 0.25, 0.5, 0.75],
    step: 127,
  },
};
// Shorts and legs without the hands, for under the puppet. side: what a hand hid of the shorts.
const LOWER = {
  front: [
    {
      cut: "43 196 102 196 106 220 108 262 118 268 118 372 26 372 26 262 29 214 43 212",
    },
    {
      cut: "43 200 108 200 110 262 118 272 118 372 26 372 26 262 30 239 43 236",
      side: "M46 200L41 202Q35 230 33 258L46 258",
    },
    {
      cut: "36 198 106 198 109 240 114 268 124 372 20 372 24 268 31 240 32.5 206",
    },
    {
      cut: "38 208 108 208 111 240 114 268 124 372 20 372 24 268 32 240",
    },
  ],
  rear: [0, 1, 2, 3].map(() => ({
    cut: "38 196 112 196 115.5 240 118 268 125 372 20 372 30 268 33 240",
  })),
};

/** draw(g, x, y, { view, gone, flip, lean, nod, o, sx, sy }); gone: the way walked, in px. */
export function walker(tall, k, views = ["side"]) {
  const rigs = {};
  for (const v of views) {
    const V = VIEWS[v],
      arts = MOVES[v] ?? WALK[v].poses,
      u = (tall * 0.985) / V.tall,
      r = Math.max(1.5, (tall / 355) * 4),
      size = MOVES[v] ? null : WALK[v];
    const make = (a, mid, mirror, paint) => {
      const { w, h } = size ?? a;
      return sticker(
        w * u,
        h * u,
        (mirror ? w - mid : mid) * u,
        V.foot * u,
        k,
        r,
        (g) => {
          g.scale(mirror ? -u : u, u);
          g.translate(-mid, -V.foot);
          paint(g, a);
        },
      );
    };
    // The same head on all of them, so that his hair keeps still.
    const body = (i) => (g, a) => {
      paintArt(g, a);
      if (!V.shift) return;
      g.globalCompositeOperation = "destination-out";
      g.translate(V.shift[i], 0);
      g.fill(polygon(V.neck));
    };
    const poses = (mirror) =>
      arts.map((a, i) => make(a, V.mids[i], mirror, body(i)));
    const headOn = (mirror) =>
      make(size ? { ...size.head } : arts[0], V.mids[0], mirror, (g, a) => {
        g.clip(polygon(V.neck));
        paintArt(g, a);
      });
    // Seen from the side the other foot looks the same.
    const two = v === "front" || v === "rear";
    rigs[v] = {
      V,
      u,
      two,
      arts,
      make,
      n: arts.length,
      poses: two ? [...poses(false), ...poses(true)] : poses(false),
      heads: two ? [headOn(false), headOn(true)] : [headOn(false)],
    };
  }
  const first = rigs[views[0]],
    step = first.V.step * first.u;
  /** Which pose, and how far into the step. */
  const at = (R, gone) => {
    const s = Math.max(0, gone / (R.V.step * R.u)),
      q = s % 1,
      { steps } = R.V;
    let i = 0;
    while (i < R.n - 1 && q > (steps[i] + steps[i + 1]) / 2) i++;
    if (i === R.n - 1 && q > (steps[i] + 1) / 2) i = R.n;
    // Past the last pose the next step begins, with the other foot.
    const foot = (Math.floor(s) + (i === R.n ? 1 : 0)) % 2;
    return { q, i: i % R.n, foot: R.two ? foot : 0 };
  };
  return {
    tall,
    /** Px from one footfall to the next, in the first of the views. */
    step,
    draw(g, x, y, how = {}) {
      const R = rigs[how.view ?? views[0]],
        { q, i, foot } = at(R, how.gone ?? 0),
        f = how.flip ? -1 : 1,
        // Low as the weight comes on the foot, high as the other one passes.
        bob = Math.cos((q - 0.22) * TAU) * 0.012;
      g.save();
      g.translate(x, y);
      g.rotate(how.lean ?? 0);
      g.scale(f * (how.sx ?? 1) * (1 + bob * 0.6), (how.sy ?? 1) * (1 - bob));
      for (const what of ["halo", "art"]) {
        putAt(g, R.poses[i + foot * R.n][what], 0, 0, { o: how.o ?? 1 });
        putAt(g, R.heads[foot][what], 0, 0, {
          a: how.nod ?? 0,
          o: how.o ?? 1,
        });
      }
      g.restore();
    },
    /** The fist held out ("carry" only), from his feet. */
    fist(gone) {
      const { V, u } = rigs.carry,
        { i } = at(rigs.carry, gone);
      return [(V.fist[i][0] - V.mids[i]) * u, (V.fist[i][1] - V.foot) * u];
    },
    /**
     * Walking legs for under the puppet of tonklaPuppet.js, a sticker with its ground at 0, 0:
     * the rear view goes with "back", the front with "front".
     */
    legs(gone, view) {
      const R = rigs[view];
      R.legs ??= [false, true].map((m) =>
        LOWER[view].map(({ cut, side }, i) =>
          R.make(R.arts[i], R.V.mids[i], m, (g, a) => {
            if (side) {
              const p = new Path2D(side);
              g.fillStyle = "#3f3f3f";
              g.fill(p);
              g.strokeStyle = "#141414";
              g.lineWidth = 3.4;
              g.stroke(p);
            }
            g.clip(polygon(cut));
            paintArt(g, a);
          }),
        ),
      );
      const { i, foot } = at(R, gone);
      return R.legs[foot][i];
    },
  };
}
