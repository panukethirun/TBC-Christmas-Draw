// The ice castle in the middle of the palace Lumi builds (lumiPalace.js), drawn as separate pieces that grow out
// of the ground one after another. After the sketch in mockups/lumi/castle-concept.png.
//
// Units of its own: x from the middle, y up from the ground; it is about 1440 wide and 870 high.
import { easeOut, rnd } from "../paintKit.js";
import { iceFlake } from "./lumiIce.js";
import { easeBack, lerp, lin, pic, poly, putAt, span } from "./kit.js";

/** The front wall, where the number goes: half its width, and how high at the side and middle. */
export const WALL = { half: 304, side: 214, top: 322 };
export const SPAN = 1440,
  TALL = 870;

const box = (pts) => {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
/**
 * A block of ice inside pts: light welling up from its foot, long planes through it, flames of
 * light standing in it, and a bright edge. m is -1 on the side away from the light.
 */
export function block(g, pts, { m = 1, flames = 2, planes = 7, edge = 3, tone = 0 } = {}) {
  const [x0, y0, x1, y1] = box(pts),
    w = x1 - x0,
    h = y1 - y0;
  g.save();
  poly(g, pts);
  g.fillStyle = lin(g, 0, y1, 0, y0, [
    [0, ["#8fb4f7", "#7f9df2", "#a5a4f6"][tone]],
    [0.5, ["#57a2f2", "#4a86e6", "#7a93f0"][tone]],
    [1, ["#a9efff", "#7fd0fa", "#b5e4ff"][tone]],
  ]);
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < planes; i++) {
    const x = x0 + ((i + rnd(0, 0.5)) / planes) * w,
      d = (w / planes) * rnd(0.6, 1.3),
      s = rnd(-0.06, 0.06) * w;
    g.fillStyle = [
      "rgba(233,250,255,.3)",
      "rgba(60,90,215,.24)",
      "rgba(158,146,250,.32)",
      "rgba(86,190,250,.3)",
    ][(i + (m < 0 ? 1 : 0)) % 4];
    poly(g, [
      [x, y0],
      [x + d, y0],
      [x + d * 0.7 + s, y1],
      [x + s, y1],
    ]);
    g.fill();
  }
  // Light from inside, all the way up.
  g.fillStyle = lin(g, x0, 0, x1, 0, [
    [0.1, "rgba(150,235,255,0)"],
    [0.5, "rgba(170,242,255,.5)"],
    [0.9, "rgba(150,235,255,0)"],
  ]);
  g.fillRect(x0, y0, w, h);
  for (let i = 0; i < flames * 2; i++) {
    const big = i < flames,
      x = x0 + (((i % flames) + 0.5) / flames) * w + rnd(-0.1, 0.1) * w,
      f = (w / flames) * (big ? rnd(0.34, 0.46) : rnd(0.16, 0.24)),
      top = y0 + h * (big ? rnd(0.72, 0.95) : rnd(0.45, 0.66));
    g.fillStyle = lin(g, 0, y0, 0, top, [
      [0, "rgba(226,255,255,.95)"],
      [0.55, "rgba(132,234,255,.7)"],
      [1, "rgba(100,180,250,.25)"],
    ]);
    poly(g, [[x - f, y0], [x, top], [x + f, y0]]);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.22)";
    poly(g, [[x - f, y0], [x, top], [x, y0]]);
    g.fill();
  }
  // The side away from the light.
  g.fillStyle = "rgba(48,70,190,.2)";
  poly(
    g,
    m > 0
      ? [[x1, y0], [x1, y1], [x0 + w * 0.68, y1], [x0 + w * 0.74, y0]]
      : [[x0, y0], [x0, y1], [x0 + w * 0.26, y1], [x0 + w * 0.2, y0]],
  );
  g.fill();
  g.restore();
  if (edge) {
    g.strokeStyle = "#dff8ff";
    g.lineWidth = edge;
    g.lineJoin = "round";
    // Not along the foot.
    g.beginPath();
    let on = false;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      if (p[1] === y0 && n[1] === y0) return void (on = false);
      if (!on) g.moveTo(...p);
      g.lineTo(...n);
      on = true;
    });
    g.stroke();
  }
  g.restore();
}
/** A pointed crystal of two sides, its foot at x, y, leaning a. */
export function spike(g, x, y, l, w, a = 0, [lit, low] = ["#d6f7ff", "#62a8f5"]) {
  g.save();
  g.translate(x, y);
  g.rotate(-a);
  g.fillStyle = lin(g, 0, 0, 0, l, [[0, "#f0ffff"], [0.4, lit], [1, "#9ad4fb"]]);
  poly(g, [[-w / 2, 0], [0, l], [w * 0.08, 0]]);
  g.fill();
  g.fillStyle = lin(g, 0, 0, 0, l, [[0, "#9fe6ff"], [0.5, low], [1, "#7fb2f8"]]);
  poly(g, [[w * 0.08, 0], [0, l], [w / 2, 0]]);
  g.fill();
  g.strokeStyle = "rgba(236,252,255,.9)";
  g.lineWidth = Math.max(1, w * 0.035);
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.lineTo(0, l);
  g.lineTo(w / 2, 0);
  g.moveTo(0, l);
  g.lineTo(w * 0.08, 0);
  g.stroke();
  g.restore();
}
function jewel(g, x, y, l) {
  const w = l * 0.34;
  g.fillStyle = "#e6fbff";
  poly(g, [[x, y], [x - w / 2, y + l * 0.42], [x, y + l]]);
  g.fill();
  g.fillStyle = "#7db4fa";
  poly(g, [[x, y], [x + w / 2, y + l * 0.42], [x, y + l]]);
  g.fill();
}
/** What stands on a tower: a collar, a crown of crystals, the spire and a jewel on its tip. */
export function crown(g, w, l) {
  spike(g, 0, 8, l, w * 0.62);
  for (const [x, h, wide, a] of [
    [0.3, 0.52, 0.34, 0.12],
    [0.44, 0.38, 0.32, 0.34],
  ])
    for (const m of [-1, 1]) spike(g, m * x * w, 8, h * l, wide * w, m * a);
  spike(g, 0, 8, l * 0.44, w * 0.42);
  g.fillStyle = lin(g, 0, -12, 0, 14, [[0, "#86a5f3"], [0.5, "#b9c9fb"], [1, "#e9fbff"]]);
  poly(g, [[-w * 0.47, -12], [w * 0.47, -12], [w * 0.61, 14], [-w * 0.61, 14]]);
  g.fill();
  g.strokeStyle = "#e9fbff";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-w * 0.61, 14);
  g.lineTo(w * 0.61, 14);
  g.stroke();
  jewel(g, 0, l + 4, w * 0.5);
}
const sides = (f) => [-1, 1].forEach(f);
const flip = (pts, m) => (m > 0 ? pts : pts.map(([x, y]) => [-x, y]));

// [grows from (0 to 1 of the building time), how long, x and y of its foot, l, r, high, paint]
// l and r: how far it reaches to both sides of its foot. From the back to the front.
function plan() {
  const list = [];
  const add = (at, dur, x, y, l, r, h, paint) =>
    list.push({ at, dur, x, y, l, r, h, paint });
  // Walls between the towers, with spikes on them.
  sides((m) =>
    add(0.2, 0.3, m * 280, 0, 190, 190, 470, (g) => {
      const X = (x) => m * (x - 280);
      for (const [x, y, l] of [[166, 372, 118], [218, 345, 62], [396, 236, 74], [430, 218, 36]])
        spike(g, X(x), y - 10, l, l * 0.24);
      block(g, flip([[120, 0], [120, 404], [262, 334], [262, 0]].map(([x, y]) => [x - 280, y]), m), { m, tone: 1, flames: 2 });
      block(g, flip([[340, 0], [340, 270], [452, 212], [452, 0]].map(([x, y]) => [x - 280, y]), m), { m, tone: 1, flames: 2 });
    }),
  );
  // The keep, in two goes: its wings and then the high middle.
  sides((m) =>
    add(0.3, 0.3, m * 106, 0, 40, 40, 620, (g) => {
      spike(g, 0, 512, 96, 26);
      block(g, [[-28, 0], [-24, 520], [-10, 530], [14, 512], [24, 524], [30, 0]], { m, flames: 1, planes: 4 });
    }),
  );
  add(0.4, 0.34, 0, 0, 90, 90, 780, (g) => {
    sides((m) => {
      spike(g, m * 59, 570, 88, 28, m * 0.02);
      spike(g, m * 37, 570, 104, 30);
    });
    spike(g, 0, 560, 206, 66);
    block(g, [[-77, 0], [-74, 582], [-38, 566], [0, 600], [38, 566], [74, 582], [77, 0]], { flames: 2, planes: 8 });
    spike(g, 0, 330, 304, 84);
  });
  // Outer and inner towers: the shaft, then what is on it.
  for (const [x, w, h, l, at] of [
    [481, 60, 318, 122, 0.5],
    [305, 92, 462, 168, 0.36],
  ])
    sides((m) => {
      const late = m > 0 ? 0.04 : 0;
      add(at + late, 0.24, m * x, 0, w, w, h + 10, (g) =>
        block(g, [[-w * 0.6, 0], [-w * 0.5, h], [w * 0.5, h], [w * 0.6, 0]], { m, flames: 1, planes: 6 }),
      );
      add(at + late + 0.19, 0.2, m * x, h, w, w, l + w * 0.6 + 12, (g) => crown(g, w, l));
    });
  // The crystals before the keep.
  add(0.24, 0.3, 0, 0, 200, 200, 460, (g) => {
    sides((m) =>
      block(g, flip([[96, 0], [104, 352], [186, 300], [190, 0]], m), { m, flames: 1, planes: 5, tone: 2 }),
    );
    block(g, [[-122, 0], [-106, 330], [-84, 408], [-62, 336], [0, 450], [62, 336], [84, 408], [106, 330], [122, 0]], { flames: 3, planes: 9 });
  });
  // Shards at the foot, spreading outwards from the wall.
  for (const [at, pts] of [
    [0.17, [[655, 0], [664, 56], [722, 0]]],
    [0.13, [[470, 0], [532, 158], [568, 112], [668, 0]]],
    [0.09, [[372, 0], [484, 130], [560, 58], [622, 0]]],
    [0.05, [[306, 0], [306, 206], [350, 140], [430, 72], [508, 0]]],
  ])
    sides((m) => {
      const x = pts[0][0] + 20;
      add(at, 0.2, m * x, 0, 230, 230, 215, (g) =>
        block(g, flip(pts.map(([a, b]) => [a - x, b]), m), { m, flames: 2, planes: 6, edge: 2.5 }),
      );
    });
  // The front wall: deep ice, so that the pale figures stand out on it.
  add(0, 0.24, 0, 0, 330, 330, 424, (g) => {
    const { half: a, side: b, top: c } = WALL,
      gable = [[-a, 0], [-a, b], [0, c], [a, b], [a, 0]];
    // A comb of crystals along the top, higher towards the middle.
    for (let i = 8; i >= 0; i--)
      sides((m) => {
        const u = i / 8,
          l = (i % 2 ? 44 : 74) + (1 - u) * 34;
        if (i || m > 0)
          spike(g, m * u * (a - 14), lerp(c, b, u) - 14, l, 30, m * u * 0.16);
      });
    poly(g, gable);
    g.fillStyle = lin(g, 0, c, 0, 0, [
      [0, "#5e83e2"],
      [0.5, "#3f68cf"],
      [1, "#5fa6ee"],
    ]);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 13; i++) {
      const x = -a + (i / 13) * a * 2;
      g.fillStyle = i % 2 ? "rgba(160,205,255,.1)" : "rgba(36,40,150,.12)";
      poly(g, [[x, 0], [x + 60, 0], [x + rnd(20, 90), c], [x + rnd(-20, 10), c]]);
      g.fill();
    }
    g.restore();
    g.strokeStyle = "#a9d6ff";
    g.lineWidth = 16;
    g.lineJoin = "miter";
    g.beginPath();
    g.moveTo(-a + 4, 0);
    g.lineTo(-a + 4, b - 4);
    g.lineTo(0, c - 8);
    g.lineTo(a - 4, b - 4);
    g.lineTo(a - 4, 0);
    g.stroke();
    g.strokeStyle = "#f2fdff";
    g.lineWidth = 5;
    g.stroke();
    // A pier at either end.
    sides((m) => {
      spike(g, m * (a + 2), b + 22, 92, 34);
      block(g, [[-20, 0], [-17, b + 26], [17, b + 26], [20, 0]].map(([x, y]) => [x + m * (a + 2), y]), { m, flames: 1, planes: 3, edge: 2.5 });
    });
  });
  return list;
}

/**
 * The castle at z of its own units. draw(g, x, y, q, o) stands it at x, y as far as it is built;
 * q goes from 0 to 1, the flake on its top comes last. tips(q) are the tops now growing.
 */
export function iceCastle(z, k) {
  const list = plan();
  /** Paints the next n pieces, so that a scene can spread the work over its first frames. */
  const make = (n = list.length) => {
    for (const p of list) {
      if (p.s) continue;
      if (n-- <= 0) return;
      p.s = pic((p.l + p.r + 8) * z, (p.h + 8) * z, (p.l + 4) * z, (p.h + 4) * z, k, (g) => {
        g.scale(z, -z);
        p.paint(g);
      });
    }
  };
  const star = iceFlake(104 * z, k, 0.5),
    STAR = 752;
  return {
    make,
    /** How high above the ground the middle of the flake on top is. */
    top: STAR * z,
    draw(g, x, y, q, { t = 0, o = 1 } = {}) {
      if (q <= 0) return;
      make();
      for (const p of list) {
        const u = span(q, p.at, p.at + p.dur);
        if (!u) continue;
        const up = u < 1 ? easeBack(u) : 1,
          X = x + p.x * z,
          Y = y - p.y * z,
          size = { sx: lerp(0.62, 1, easeOut(u)), sy: Math.max(0.01, up), o };
        putAt(g, p.s, X, Y, size);
        if (u < 1) {
          // New ice is still white with frost.
          g.save();
          g.globalCompositeOperation = "lighter";
          putAt(g, p.s, X, Y, { ...size, o: (1 - u) * 0.75 * o });
          g.restore();
        }
      }
      const u = span(q, 0.84, 1);
      if (u)
        putAt(g, star, x, y - STAR * z, {
          a: (1 - easeOut(u)) * 2.4,
          sx: easeBack(u) * (1 + 0.025 * Math.sin(t / 240)),
          o,
        });
    },
    tips(q) {
      return list
        .filter((p) => q > p.at && q < p.at + p.dur)
        .map((p) => {
          const u = easeOut(span(q, p.at, p.at + p.dur));
          return [p.x * z, -(p.y + p.h * 0.92 * u) * z];
        });
    },
  };
}
