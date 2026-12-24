// Tonkla as a paper puppet: the drawings in ../tonklaArt.js cut at the shoulders, the shorts and
// the chin, so that arms and legs swing and the face changes. Everything drawn here is a
// sticker: black lines on white with a cream edge, which keeps his black hair off the dark
// stage. Also his crayon and the doodles he draws.
import { sheet, TAU } from "../paintKit.js";
import { ART } from "../tonklaArt.js";
import { pic, putAt } from "./kit.js";

export const LINE = "#141414",
  PAPER = "#fff6e2";
const TALL = 355; // his height in the units of the drawings

// The cuts, in px of the drawings. rest: which way an arm hangs; reach: shoulder to palm.
const CUTS = {
  front: {
    mid: 81.5,
    foot: 353,
    armL: {
      at: [51, 151],
      cut: "52 137 53 152 57 170 54 187 50 197 46.5 201 43 212 38 222 38 240 32 254 0 260 -6 200 20 165 38 138",
      off: "52 137 48.5 153 51.5 170 47 190 46.5 201 43 212 38 222 38 240 32 254 0 260 -6 200 20 165 38 138",
      edge: "M52.5 138.5Q48.5 146 49.5 156",
    },
    armR: {
      at: [112, 151],
      cut: "111 137 110 152 106 170 109 187 113 197 116.5 201 120 212 125 222 125 240 131 254 163 260 169 200 143 165 125 138",
      off: "111 137 114.5 153 111.5 170 116 190 116.5 201 119.5 212 122 222 121.5 240 127 254 163 260 169 200 143 165 125 138",
      edge: "M110.5 138.5Q114.5 146 113.5 156",
    },
    legL: { at: [62, 268], cut: "42 271 81 271 81 366 20 366 20 320" },
    legR: { at: [100, 268], cut: "81 271 121 271 143 320 143 366 81 366" },
    hem: "30 274.5 135 274.5 160 370 0 370",
    belt: "-5 208 170 208 170 370 -5 370",
    stand: [0, 0.9],
    neck: "-5 -5 170 -5 170 100 118 119 97 126 91 131 81 132.5 72 131 66 126 45 119 -5 100",
    chin: [81.5, 131],
  },
  frontRight: {
    mid: 72,
    foot: 353,
    armL: {
      at: [48, 152],
      cut: "50 136 54 147 61 160 61 176 56 193 46.5 196 46 206 39 219 39.5 243 32 248 20 256 -5 256 -5 200 15 170 36 138",
      off: "50 136 50 148 55.5 162 55.5 178 52 189 45.5 195 46 206 39 219 39.5 243 32 248 20 256 -5 256 -5 200 15 170 36 138",
      edge: "M50.5 137.5Q47.5 144 51.5 150",
    },
    armR: {
      at: [107, 153],
      cut: "104 139 101 157 104 172 107 187 109 198 109 205 110.5 216 112.5 223 116 238 119 248 135 254 150 240 142 210 126 178 112 141",
      off: "104 139 106 157 109 172 111.5 187 112 198 110.5 205 111 216 112.5 223 116 238 119 248 135 254 150 240 142 210 126 178 112 141",
      edge: "M104.5 140Q108 148 107.5 160",
    },
    legL: {
      at: [55, 267],
      cut: "34 270 72 270 70.5 285 66.5 310 66 331 70 334 74.5 344 74.5 366 20 366 20 320",
    },
    legR: {
      at: [86, 267],
      cut: "71.5 270 104 270 104 310 124 335 124 366 74 366 74 344 69.5 334 66 331 68 310",
    },
    hem: "24 273 120 273 146 370 0 370",
    // Under the shirt, for other legs than his own; stand: where those go and how wide.
    belt: "-5 207 160 207 160 370 -5 370",
    stand: [6, 1.1],
  },
  back: {
    mid: 76,
    foot: 349,
    armL: {
      at: [45, 151],
      cut: "50 137 48.5 155 48 175 44 189 40 196 35 215 36 243 30 254 0 262 -6 200 14 165 32 140",
      off: "50 137 45.5 153 45.5 176 42 189 40 196 35 215 36 243 30 254 0 262 -6 200 14 165 32 140",
      edge: "M48 139Q44.5 147 45.5 157",
    },
    armR: {
      at: [107, 151],
      cut: "102 137 103.5 155 104 175 108 189 112 196 117 215 116 243 122 254 152 262 158 200 138 165 120 140",
      off: "102 137 106.5 153 106.5 176 110 189 112 196 117 215 116 243 122 254 152 262 158 200 138 165 120 140",
      edge: "M104 139Q107.5 147 106.5 157",
    },
    legL: { at: [58, 265], cut: "36 268 76 268 76 362 10 362 10 320" },
    legR: { at: [95, 265], cut: "76 268 118 268 142 320 142 362 76 362" },
    hem: "25 271.5 128 271.5 155 370 -5 370",
    belt: "-5 208 160 208 160 370 -5 370",
    stand: [0, 0.93],
  },
};
export const REACH = 88; // from a shoulder to the palm, in the units of the drawings
// The big faces, cut under the chin; at: where the chin sits on the neck.
const HEADS = {
  happy: {
    at: [112, 184],
    cut: "-5 -5 197 -5 197 150 170 162 157 167 140 180 125 185.5 110 187 95 185.5 84 181 70 175 50 173 25 160 -5 130",
  },
  laugh: {
    at: [113, 176],
    cut: "-5 -5 222 -5 195 140 182 160 162 177 146 181 128 179 98 176.5 82 177 66 175.5 45 166 -5 140",
  },
};
const HEAD = 0.655;

export const polygon = (s) => {
  const v = s.split(" ").map(Number),
    p = new Path2D();
  for (let i = 0; i < v.length; i += 2) p.lineTo(v[i], v[i + 1]);
  p.closePath();
  return p;
};
const paths = {};
const pathOf = (d) => (paths[d] ??= new Path2D(d));

/** A picture and its cream edge, `r` px wide; both share their origin. */
export function sticker(w, h, ox, oy, k, r, paint) {
  const m = r + 2,
    art = pic(w + m * 2, h * 1 + m * 2, ox + m, oy + m, k, paint),
    halo = sheet(art.w, art.h, k);
  halo.ox = art.ox;
  halo.oy = art.oy;
  for (let i = 0; i < 20; i++)
    halo.g.drawImage(
      art.cv,
      Math.cos((i / 20) * TAU) * r,
      Math.sin((i / 20) * TAU) * r,
      art.w,
      art.h,
    );
  halo.g.globalCompositeOperation = "source-in";
  halo.g.fillStyle = PAPER;
  halo.g.fillRect(0, 0, art.w, art.h);
  return { art, halo };
}
export const paintArt = (g, a) => {
  g.save();
  g.scale(0.1, 0.1);
  g.fillStyle = "#fff";
  g.fill(pathOf(a.body));
  g.fillStyle = LINE;
  g.fill(pathOf(a.ink), "evenodd");
  if (a.cloth) {
    g.fillStyle = "#3f3f3f";
    g.fill(pathOf(a.cloth), "evenodd");
    g.fillStyle = "#585858";
    g.fill(pathOf(a.hatch), "evenodd");
  }
  g.restore();
};

/**
 * The puppet, `tall` px high. draw(g, x, y, pose): x, y is the ground between his feet.
 * pose: view ("front", "frontRight", "back"), face ("happy", "laugh"; front only), armL, armR, legL,
 * legR in radians (positive turns clockwise), lean, sx, sy; legs: a sticker to stand on instead
 * of his own, from tonklaWalk.js.
 */
export function tonkla(tall, k, views = ["front", "frontRight"]) {
  const u = tall / TALL,
    r = Math.max(1.5, u * 4);
  const cutOut = (a, at, paint) =>
    sticker(a.w * u, a.h * u, at[0] * u, at[1] * u, k, r, (g) => {
      g.scale(u, u);
      g.translate(-at[0], -at[1]);
      paint(g);
    });
  const rigs = {};
  for (const v of views) {
    const a = ART[v],
      c = CUTS[v],
      limb = (l) => ({
        at: l.at,
        ...cutOut(a, l.at, (g) => {
          g.clip(polygon(l.cut));
          paintArt(g, a);
        }),
      });
    const trunk = (whole, hem = c.hem) =>
      cutOut(a, [c.mid, c.foot], (g) => {
        paintArt(g, a);
        g.globalCompositeOperation = "destination-out";
        for (const s of [c.armL.off, c.armR.off, hem, whole ? null : c.neck])
          if (s) g.fill(polygon(s));
        g.globalCompositeOperation = "source-over";
        g.strokeStyle = LINE;
        g.lineWidth = 2.5;
        g.lineCap = "round";
        for (const s of [c.armL.edge, c.armR.edge]) g.stroke(new Path2D(s));
      });
    rigs[v] = {
      ...c,
      parts: {
        armL: limb(c.armL),
        armR: limb(c.armR),
        legL: limb(c.legL),
        legR: limb(c.legR),
      },
      own: trunk(true),
      bare: c.neck && trunk(false),
      top: trunk(true, c.belt),
      bareTop: c.neck && trunk(false, c.belt),
    };
  }
  const heads = {};
  if (rigs.front)
    for (const [n, h] of Object.entries(HEADS)) {
      const a = ART[n],
        s = u * HEAD;
      heads[n] = sticker(
        a.w * s,
        a.h * s,
        h.at[0] * s,
        h.at[1] * s,
        k,
        r,
        (g) => {
          g.scale(s, s);
          g.translate(-h.at[0], -h.at[1]);
          g.clip(polygon(h.cut));
          paintArt(g, a);
        },
      );
    }
  const LIMBS = ["armL", "armR", "legL", "legR"];
  return {
    u,
    tall,
    /** Where a shoulder is, from his feet, standing straight. */
    shoulder(view, arm) {
      const c = CUTS[view];
      return [(c[arm].at[0] - c.mid) * u, (c[arm].at[1] - c.foot) * u];
    },
    draw(g, x, y, pose = {}) {
      const R = rigs[pose.view ?? "front"],
        head = R.bare && pose.face ? heads[pose.face] : null,
        legs = pose.legs,
        body = legs ? (head ? R.bareTop : R.top) : head ? R.bare : R.own;
      g.save();
      g.translate(x, y);
      g.rotate(pose.lean ?? 0);
      g.scale(pose.sx ?? 1, pose.sy ?? 1);
      // All the cream edges first, so none shows between two parts.
      for (const what of ["halo", "art"]) {
        if (legs)
          putAt(g, legs[what], R.stand[0] * u, 0, { sx: R.stand[1], sy: 1 });
        for (const n of LIMBS) {
          if (legs && n.startsWith("leg")) continue;
          const p = R.parts[n],
            up = n.startsWith("leg") ? 4 * u : 0;
          putAt(
            g,
            p[what],
            (p.at[0] - R.mid) * u,
            (p.at[1] - R.foot) * u - up,
            { a: pose[n] ?? 0 },
          );
        }
        putAt(g, body[what], 0, 0);
        if (head)
          putAt(
            g,
            head[what],
            (R.chin[0] - R.mid) * u,
            (R.chin[1] - R.foot) * u,
            { a: pose.nod ?? 0 },
          );
      }
      g.restore();
    },
  };
}
const ROUND = [
  "front",
  "frontRight",
  "right",
  "backRight",
  "back",
  "backLeft",
  "left",
  "frontLeft",
];
/** Tonkla seen from all round: draw(g, x, y, turn), turn in whole rounds, 0 from the front. */
export function turntable(tall, k) {
  const u = tall / TALL,
    r = Math.max(1.5, u * 4),
    all = ROUND.map((v) => {
      const a = ART[v];
      return sticker(
        a.w * u,
        a.h * u,
        (a.w / 2) * u,
        (a.h - 8) * u,
        k,
        r,
        (g) => {
          g.scale(u, u);
          g.translate(-a.w / 2, 8 - a.h);
          paintArt(g, a);
        },
      );
    });
  return {
    draw(g, x, y, turn, how) {
      const p = all[((Math.round(turn * 8) % 8) + 8) % 8];
      putAt(g, p.halo, x, y, how);
      putAt(g, p.art, x, y, how);
    },
  };
}

/** A fat crayon, its point at 0, 0 and standing up from it. cols: wax, its shade, the wrapper. */
export const crayon = (len, w, k, [wax, shade, wrap]) =>
  sticker(w, len, w / 2, len, k, Math.max(1.5, w * 0.09), (g) => {
    const l = w * 0.07;
    g.lineWidth = l;
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = LINE;
    const W = w / 2 - l / 2;
    g.beginPath();
    g.moveTo(-W * 0.3, -l);
    g.quadraticCurveTo(0, 0, W * 0.3, -l);
    g.lineTo(W * 0.72, -w * 0.72);
    g.lineTo(W, -w * 0.86);
    g.lineTo(W, -len + w * 0.14);
    g.quadraticCurveTo(0, -len + l - w * 0.06, -W, -len + w * 0.14);
    g.lineTo(-W, -w * 0.86);
    g.lineTo(-W * 0.72, -w * 0.72);
    g.closePath();
    g.fillStyle = wax;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = shade;
    g.fillRect(W * 0.35, -len, w, len);
    g.fillStyle = wrap;
    g.fillRect(-w, -len + w * 0.5, w * 2, len - w * 1.7);
    g.fillStyle = "rgba(20,20,20,.2)";
    g.fillRect(W * 0.45, -len + w * 0.5, w, len - w * 1.7);
    g.fillStyle = LINE;
    for (const y of [-len + w * 0.5, -w * 1.2]) g.fillRect(-w, y, w * 2, l);
    g.lineWidth = l * 0.8;
    // A wavy band round the wrapper.
    g.beginPath();
    for (let i = 0; i <= 12; i++)
      g.lineTo(
        -W + (i / 12) * W * 2,
        -len + w * 0.95 + (i % 2 ? w * 0.08 : -w * 0.08),
      );
    g.stroke();
    g.restore();
    g.stroke();
  });
export const drawSticker = (g, s, x, y, how) => {
  putAt(g, s.halo, x, y, how);
  putAt(g, s.art, x, y, how);
};

/** One of his big faces by itself, `tall` px high, its chin at 0, 0. */
export function headOf(name, tall, k) {
  const a = ART[name],
    h = HEADS[name],
    u = tall / h.at[1];
  return sticker(
    a.w * u,
    a.h * u,
    h.at[0] * u,
    h.at[1] * u,
    k,
    tall * 0.022,
    (g) => {
      g.scale(u, u);
      g.translate(-h.at[0], -h.at[1]);
      g.clip(polygon(h.cut));
      paintArt(g, a);
    },
  );
}
/** A signal flag, held at 0, 0 with its stick going up; the cloth flies to the right. */
export const flag = (len, k, col) =>
  sticker(len * 0.86, len * 1.2, len * 0.1, len * 1.05, k, len * 0.035, (g) => {
    g.lineJoin = g.lineCap = "round";
    g.lineWidth = len * 0.03;
    g.strokeStyle = LINE;
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(-len * 0.03, -len, len * 0.06, len * 1.1, len * 0.03);
    g.fill();
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(len * 0.03, -len * 0.97);
    g.quadraticCurveTo(len * 0.25, -len * 1.03, len * 0.42, -len * 0.94);
    g.quadraticCurveTo(len * 0.58, -len * 0.87, len * 0.7, -len * 0.92);
    g.lineTo(len * 0.7, -len * 0.45);
    g.quadraticCurveTo(len * 0.58, -len * 0.4, len * 0.42, -len * 0.47);
    g.quadraticCurveTo(len * 0.25, -len * 0.56, len * 0.03, -len * 0.5);
    g.closePath();
    g.fill();
    g.stroke();
  });

/* ---------- the doodles ---------- */

// In a box 100 wide round 0, 0. fill: the shapes that are coloured in; line: all the lines.
export const DOODLES = {
  star: {
    fill: "M0 -44L12 -15L43 -13L19 7L28 38L0 21L-27 39L-19 7L-43 -12L-12 -15Z",
    line: "M0 -44L12 -15L43 -13L19 7L28 38L0 21L-27 39L-19 7L-43 -12L-12 -15Z",
  },
  heart: {
    fill: "M0 38C-22 20 -43 4 -41 -16C-39 -36 -12 -40 0 -18C11 -41 40 -36 41 -15C42 5 20 22 0 38Z",
    line: "M0 38C-22 20 -43 4 -41 -16C-39 -36 -12 -40 0 -18C11 -41 40 -36 41 -15C42 5 20 22 0 38Z",
  },
  tree: {
    fill: "M0 -34L20 -10L11 -11L28 12L16 11L35 34L-35 34L-16 11L-29 12L-11 -11L-20 -10Z",
    line: "M0 -34L20 -10L11 -11L28 12L16 11L35 34L-35 34L-16 11L-29 12L-11 -11L-20 -10ZM-7 34L-7 47L7 47L7 34M0 -48L0 -36M-6 -42L6 -42M-8 2L-5 5M9 -3L12 0M-14 24L-10 27M10 21L14 24",
  },
  gift: {
    fill: "M-34 -8L34 -9L33 40L-33 41ZM-40 -24L40 -25L40 -9L-40 -8Z",
    line: "M-34 -8L34 -9L33 40L-33 41ZM-40 -24L40 -25L40 -9L-40 -8ZM-7 -24L-7 40M8 -25L8 40M0 -26C-8 -48 -31 -47 -26 -34C-23 -27 -9 -26 0 -26C8 -48 31 -48 26 -35C23 -27 9 -26 0 -26",
  },
  bell: {
    fill: "M-36 24C-24 14 -28 -10 -20 -24C-12 -38 12 -38 20 -24C28 -10 24 14 36 24Z",
    line: "M-36 24C-24 14 -28 -10 -20 -24C-12 -38 12 -38 20 -24C28 -10 24 14 36 24ZM-8 25C-8 38 9 38 9 25M-5 -35C-7 -46 7 -46 5 -35M-15 -12C-17 -4 -17 2 -19 9",
  },
  cane: {
    fill: "M-3 46L-3 -14C-3 -27 16 -27 16 -13L16 -8L31 -8L31 -14C31 -48 -19 -48 -19 -14L-19 46Z",
    line: "M-3 46L-3 -14C-3 -27 16 -27 16 -13L16 -8L31 -8L31 -14C31 -48 -19 -48 -19 -14L-19 46ZM-19 36L-3 24M-19 16L-3 4M-19 -5L-3 -16M-12 -30L1 -22M12 -39L9 -24M31 -20L15 -18",
  },
  flake: {
    fill: "",
    line: "M0 -44L0 44M-38 -22L38 22M-38 22L38 -22M-9 -36L0 -27L9 -36M-9 36L0 27L9 36M-36 -9L-24 -14L-27 -27M36 9L24 14L27 27M-36 10L-24 14L-27 27M36 -10L24 -14L27 -27",
  },
  // A snowman with his own round glasses and tuft of hair.
  snowman: {
    fill: "M0 47C-33 47 -42 20 -20 4C-34 -12 -20 -34 0 -34C20 -34 34 -12 20 4C42 20 33 47 0 47Z",
    line: "M0 47C-33 47 -42 20 -20 4C-34 -12 -20 -34 0 -34C20 -34 34 -12 20 4C42 20 33 47 0 47ZM-20 4C-8 10 8 10 20 4M0 -34C-2 -42 -8 -46 -14 -45M0 -34C1 -43 7 -47 14 -45M0 -34C-5 -40 -12 -40 -17 -37M0 -34C5 -40 12 -40 17 -37M-2 -14A8 8 0 1 0 -18 -14A8 8 0 1 0 -2 -14M18 -14A8 8 0 1 0 2 -14A8 8 0 1 0 18 -14M-2 -14L2 -14M-9 -16L-9 -12M9 -16L9 -12M-7 -2C-3 2 3 2 7 -2M0 17L0 18M0 28L0 29M0 39L0 40M-30 16L-46 4M-41 8L-46 11M30 16L46 2M41 7L47 8",
  },
};
export const NAMES = Object.keys(DOODLES);

/** A doodle as a sticker s px across, coloured in with crayon hatching. */
export const doodle = (name, s, k, col, line = 3.6) =>
  sticker(s, s, s / 2, s / 2, k, Math.max(1.5, s * 0.035), (g) => {
    const d = DOODLES[name],
      f = new Path2D(d.fill);
    g.scale(s / 100, s / 100);
    g.lineJoin = g.lineCap = "round";
    if (d.fill) {
      g.fillStyle = "#fff";
      g.fill(f);
    } else {
      g.strokeStyle = "#fff";
      g.lineWidth = 11;
      g.stroke(pathOf(d.line));
    }
    if (d.fill && col) {
      g.save();
      g.clip(f);
      hatch(g, -50, -50, 100, 100, col, 6.2);
      g.restore();
    }
    g.strokeStyle = LINE;
    g.lineWidth = line;
    g.stroke(pathOf(d.line));
  });
/** Crayon hatching over a box: slanted strokes that nearly touch. */
export function hatch(g, x, y, w, h, col, step) {
  g.save();
  g.strokeStyle = col;
  g.lineCap = "round";
  for (let i = -h; i < w + h; i += step) {
    const j = ((i * 7.3) % 5) / 5;
    g.globalAlpha = 0.78 + 0.22 * Math.abs(j);
    g.lineWidth = step * (0.98 + 0.25 * j);
    g.beginPath();
    g.moveTo(x + i, y + h);
    g.quadraticCurveTo(
      x + i + h * 0.45 + step * j,
      y + h * 0.5,
      x + i + h * 0.8,
      y,
    );
    g.stroke();
  }
  g.restore();
}

const OFF = { 1: -0.022, 4: 0.008 }; // figures the type sets off centre, in em
/**
 * Draws a DOM number's figures onto a canvas exactly where the page shows them: ox, oy is the
 * canvas's origin on the stage, box the stage's rectangle on the page.
 */
export function typed(g, num, text, F, box, ox, oy) {
  const q = document.createRange(),
    node = num.firstChild;
  g.font = `800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
  const m = g.measureText("0"),
    base =
      num.getBoundingClientRect().top -
      box.top +
      (1.1 * F - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
      m.fontBoundingBoxAscent;
  [...text].forEach((ch, i) => {
    q.setStart(node, i);
    q.setEnd(node, i + 1);
    // Every figure stands in the middle of a place of equal width, bar a hair.
    const r = q.getBoundingClientRect(),
      ink = g.measureText(ch);
    g.fillText(
      ch,
      r.left +
        r.width / 2 -
        box.left -
        ox -
        (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2 +
        (OFF[ch] ?? 0) * F,
      base - oy,
    );
  });
}
