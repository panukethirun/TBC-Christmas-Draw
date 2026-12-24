// Tonkla writing, jumping and dancing: whole drawings (../tonklaMovesArt.js) played one after the
// other. Only the arm with the crayon is loose: it is cut off at the shoulder and turns behind
// him, so that his fist can follow the writing at every moment. Of the four drawings of that arm
// the one that fits the angle best is used.
import { clamp } from "../paintKit.js";
import { MOVES } from "../tonklaMovesArt.js";
import { putAt } from "./kit.js";
import { LINE, paintArt, polygon, sticker } from "./tonklaPuppet.js";

// In px of the drawings. at: the ground under him; arm: his far shoulder; off: what goes with
// that arm; edge: the line of the shirt where it was.
const BODIES = {
  // standing, his eyes on the number: ahead, up, right up
  level: {
    art: ["grip", 1],
    at: [82, 354],
    arm: [92, 150],
    off: "94 130.5 100 129.5 118 124 195 118 195 178 110 171 104.6 168 102 150 98 140",
    edge: "M95 131.5Q101.5 145 104 169",
  },
  up: {
    art: ["grip", 2],
    at: [86, 355],
    arm: [97, 153],
    off: "97 130.5 104 128 113 120.5 119 111.5 124 98 135 50 195 50 195 110 128 150 109.5 165 106 150 102 138",
    edge: "M98 131.5Q105 146 108.4 164",
  },
  high: {
    art: ["grip", 3],
    at: [103, 362],
    arm: [123, 155],
    off: "106 131 116 124 126 116.5 132.5 106.5 137 94 135.5 82 131.5 72 130 40 130 -5 190 -5 190 60 142 130 129.5 163 127 155 122 142 112 131",
    edge: "M112 131.5Q123 142 128.4 162",
  },
  // on his way to the next figure
  stride: {
    art: ["turn", 1],
    at: [84, 355],
    arm: [94, 150],
    off: "101 142 104.5 155 107 172 109.4 187 107.8 197 108.6 207 155 210 155 168 112 165 106 148",
    edge: "M100.5 140Q104.6 152 106.4 168",
  },
  close: {
    art: ["turn", 2],
    at: [80, 355],
    arm: [91, 150],
    off: "103 146 106.5 160 109 176 110.4 190 109.4 198 110 208 155 210 155 168 118 165 108 148",
    edge: "M102.5 143Q106.6 156 108.4 172",
  },
  // the jump
  crouch: {
    art: ["jump", 0],
    at: [129, 289],
    arm: [151, 153],
    off: "152 130 163 124.5 176 117 185 104 189 92 187.5 80 181 66 174 40 174 -5 235 -5 235 60 183 140 164.5 165 161 155 158.5 143 155 133",
    edge: "M155 131Q163 145 163.4 164",
  },
  push: {
    art: ["jump", 1],
    at: [66, 366],
    arm: [112, 141],
    off: "103 124.5 114 118 124 110.5 132 98 136 85 134.5 74 130 64 128 40 128 -5 185 -5 185 50 133 130 118.5 150 117 140 112 130",
    edge: "M107 123.5Q116.5 132 117.4 149",
  },
  air: {
    art: ["jump", 2],
    at: [100, 340],
    arm: [145, 142],
    off: "136 122.5 147 116.5 157.5 109 165 97 169 85 168 74 164 62 160 40 160 -5 215 -5 215 50 166 130 151.5 149 150.5 140 145 129",
    edge: "M140 121.5Q149.5 131 150.4 149",
  },
  top: {
    art: ["jump", 3],
    at: [100, 340],
    arm: [143, 142],
    off: "135 122.5 146 116.5 156.5 109 164 97 168 85 167 74 163 62 159 40 159 -5 215 -5 215 50 165 130 149.5 151 148.5 140 143 129",
    edge: "M138 121.5Q147.5 131 148.4 150",
  },
  land: {
    art: ["jump", 4],
    at: [122, 315],
    arm: [146, 146],
    off: "140 128.5 152 122 163.5 114 171.5 102 175.5 91 174 79 170 67 168 45 168 -5 228 -5 228 60 173 137 156.5 157 154.5 147 149 134",
    edge: "M145 127.5Q154.5 138 155.4 156",
  },
};
// The arm in the four drawings: from: the shoulder, fist: its hand, cut: the arm alone, stub:
// the piece of sleeve that the shirt hides, side: a line of the arm that his face hides.
const ARMS = [
  {
    from: [92, 150],
    fist: [151, 215],
    cut: "98 131 104 155 107.5 180 109 189 140 236 175 236 175 200 125 155 103 130",
    stub: "M101 137.5L86 121L90 166L106.5 184",
  },
  {
    from: [92, 150],
    fist: [172, 144],
    cut: "100 131 104 150 105.5 170 195 176 195 120 118 124",
    stub: "M102 134.8L78 134L80 164L106 166.6",
  },
  {
    from: [97, 153],
    fist: [168, 82],
    cut: "108 126 113 121 150 84 150 55 195 55 195 105 126 147 109.6 161.5 107 146",
    stub: "M112 122L97 136L99 170L110 160",
  },
  {
    from: [123, 155],
    fist: [158, 25],
    cut: "133.5 74 138.5 92 136 104 130 112 128 114.5 134 121 131 161 146 126 160 60 185 -5 138 -5 138 40",
    stub: "M133 70L111 119L107 138L125 169L131 158",
    side: "M127 114.5Q135 119 138.6 128.5",
  },
].map((a) => {
  const x = a.fist[0] - a.from[0],
    y = a.fist[1] - a.from[1];
  return { ...a, angle: Math.atan2(y, x), long: Math.hypot(x, y) };
});
/** From his shoulder to his fist when the arm points that way (radians, 0 ahead, minus up). */
const reach = (angle) => {
  const n = ARMS.length;
  if (angle >= ARMS[0].angle) return ARMS[0].long;
  for (let i = 1; i < n; i++)
    if (angle >= ARMS[i].angle) {
      const a = ARMS[i - 1],
        b = ARMS[i];
      return (
        a.long + ((angle - a.angle) / (b.angle - a.angle)) * (b.long - a.long)
      );
    }
  return ARMS[n - 1].long;
};

const unit = (tall) => tall / 355;
const drawn = (a, u, k, at, paint) =>
  sticker(
    a.w * u,
    a.h * u,
    at[0] * u,
    at[1] * u,
    k,
    Math.max(1.5, u * 4),
    (g) => {
      g.scale(u, u);
      g.translate(-at[0], -at[1]);
      paint(g, a);
    },
  );

/** Tonkla with the crayon. All places are from the ground between his feet. */
export function writer(tall, k) {
  const u = unit(tall),
    bodies = Object.fromEntries(
      Object.entries(BODIES).map(([n, b]) => [
        n,
        drawn(MOVES[b.art[0]][b.art[1]], u, k, b.at, (g, a) => {
          paintArt(g, a);
          g.globalCompositeOperation = "destination-out";
          g.fill(polygon(b.off));
          g.globalCompositeOperation = "source-over";
          g.strokeStyle = LINE;
          g.lineWidth = 3.3;
          g.lineCap = "round";
          g.stroke(new Path2D(b.edge));
        }),
      ]),
    ),
    arms = ARMS.map((m, i) => {
      const paint = (g, a) => {
        g.save();
        const p = new Path2D(m.stub);
        g.fillStyle = "#fff";
        g.fill(p);
        g.strokeStyle = LINE;
        g.lineWidth = 3.3;
        g.lineJoin = "round";
        g.stroke(p);
        g.clip(polygon(m.cut));
        paintArt(g, a);
        g.restore();
        if (m.side) g.stroke(new Path2D(m.side));
      };
      return {
        arm: drawn(MOVES.grip[i], u, k, m.from, paint),
        fist: drawn(MOVES.grip[i], u, k, m.fist, (g, a) => {
          const ring = new Path2D();
          ring.arc(...m.fist, 17.5, 0, Math.PI * 2);
          g.clip(ring);
          paint(g, a);
        }),
      };
    }),
    turns = MOVES.turn.map((a, i) =>
      // Standing on his front foot.
      drawn(a, u, k, [[142, 106, 100, 100][i] - 20, 355], paintArt),
    );
  return {
    u,
    /** His shoulder in a pose. */
    shoulder(pose) {
      const b = BODIES[pose];
      return [(b.arm[0] - b.at[0]) * u, (b.arm[1] - b.at[1]) * u];
    },
    reach: (angle) => reach(angle) * u,
    /** Which way the arm goes so that a crayon of that length in its fist ends at ex, ey. */
    aim(ex, ey, long) {
      const d0 = Math.hypot(ex, ey),
        way = Math.atan2(ey, ex);
      let arm = way;
      for (let i = 0; i < 6; i++) {
        const r = reach(arm) * u,
          d = clamp(d0, Math.abs(long - r) * 1.03, long + r);
        arm =
          (arm +
            way +
            Math.acos(
              clamp((r * r + d * d - long * long) / (2 * r * d), -1, 1),
            )) /
          2;
      }
      return arm;
    },
    /** x, y: the ground; middle(g) paints what he holds, between his arm and his fist. */
    draw(g, x, y, { pose, arm, sx = 1, sy = 1 }, middle) {
      const [mx, my] = this.shoulder(pose),
        X = x + mx * sx,
        Y = y + my * sy,
        long = reach(arm);
      let i = 0;
      ARMS.forEach((m, j) => {
        if (Math.abs(arm - m.angle) < Math.abs(arm - ARMS[i].angle)) i = j;
      });
      const m = ARMS[i],
        turn = arm - m.angle,
        hand = [X + Math.cos(arm) * long * u, Y + Math.sin(arm) * long * u];
      const limb = (what) => {
        g.save();
        g.translate(X, Y);
        g.rotate(arm);
        g.scale(long / m.long, 1);
        g.rotate(-m.angle);
        putAt(g, arms[i].arm[what], 0, 0);
        g.restore();
      };
      limb("halo");
      putAt(g, bodies[pose].halo, x, y, { sx, sy });
      limb("art");
      middle?.(g, hand);
      putAt(g, arms[i].fist.art, ...hand, { a: turn });
      putAt(g, bodies[pose].art, x, y, { sx, sy });
    },
    /** From the side (0) to the three-quarter view (3), his front foot staying where it is. */
    turning(g, x, y, i, middle) {
      const [fx, fy] = [
        [151, 187],
        [141, 189],
        [142, 191],
        [139, 191],
      ][i];
      putAt(g, turns[i].halo, x, y);
      middle(g, [
        x + (fx - [142, 106, 100, 100][i] + 20) * u,
        y + (fy - 355) * u,
      ]);
      putAt(g, turns[i].art, x, y);
    },
  };
}

// The beat of the dance: which drawing until when, in parts of a beat. at: the foot he keeps on
// the ground, which stands 40 beside the middle.
const BEAT = [
  [0, 0.13],
  [1, 0.28],
  [2, 0.55],
  [3, 0.82],
  [4, 1],
];
const FEET = [
  [114, 327],
  [146, 331],
  [138, 360],
  [150, 349],
  [157, 327],
];
/** draw(g, x, y, beats): one beat to the right, the next to the left, and so on. */
export function dancer(tall, k) {
  const u = unit(tall),
    all = MOVES.dance.map((a, i) =>
      drawn(a, u, k, [FEET[i][0] - 40, FEET[i][1]], (g) => {
        if (a.shirt) {
          g.save();
          g.scale(0.1, 0.1);
          g.fillStyle = "#fff";
          g.fill(new Path2D(a.shirt));
          g.restore();
        }
        paintArt(g, a);
      }),
    );
  return {
    draw(g, x, y, beats) {
      const n = Math.floor(beats),
        q = beats - n,
        [i, end] = BEAT.find((b) => q < b[1]) ?? BEAT[4],
        from = i ? BEAT[i - 1][1] : 0,
        // Each drawing settles a little, so none of them stands quite still.
        s = Math.sin(((q - from) / (end - from) - 0.5) * Math.PI) * 0.012,
        up = i === 0 || i === 4 ? -s : s;
      for (const what of ["halo", "art"])
        putAt(g, all[i][what], x, y, {
          sx: (n % 2 ? -1 : 1) * (1 - up * 0.6),
          sy: 1 + up,
        });
    },
  };
}
