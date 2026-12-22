// The pork grill, a group scene (groupEngine.js): a round clay charcoal stove seen from
// above, whole, with the stage's own background behind it. Slices of meat, each a different
// cut, drop onto the grate and sizzle; a pair of tongs turns them over by itself, one by one,
// and the cooked side has the number on it. What follows the scene is in grillSear.js.
// The stove and the meat are painted once; a frame only moves them.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  pick,
  put,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

const lerp = (a, b, q) => a + (b - a) * q;
const lin = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const rad = (g, x, y, r0, r1, stops, fx = x, fy = y) => {
  const q = g.createRadialGradient(fx, fy, r0, x, y, r1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const disc = (g, x, y, r, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};
// Paints with a blur of r canvas pixels. Every fill and stroke inside is blurred on its own,
// which is dear: gather shapes into one path.
const soft = (g, r, draw) => {
  g.save();
  g.filter = `blur(${r}px)`;
  draw();
  g.restore();
};

/* ---------- the meat ---------- */

// Every cut is drawn in a box of 100 x 62. light, body, edge, fat of each side of it.
const FLAT = 0.62;
const CUTS = {
  neck: {
    raw: ["#eda7a0", "#d57c7b", "#a84f55", "#f3e2d6"],
    done: ["#d98a44", "#b05c24", "#5e260c", "#f0bd70"],
    outline: [46, 27, { k: 11, jit: 0.16, lo: 0.85 }],
  },
  belly: {
    raw: ["#eba09a", "#d67f80", "#ad575c", "#f4e3d8"],
    done: ["#dd9148", "#b8652a", "#66290d", "#f6cd80"],
    outline: [48, 22, { k: 14, jit: 0.07, lo: 0.94, sq: 4.5 }],
  },
  chop: {
    raw: ["#efaea4", "#da8984", "#b05c5e", "#f6e7dc"],
    done: ["#d58642", "#ad5c26", "#5c270d", "#f3c67a"],
    outline: [45, 27, { k: 12, jit: 0.12, lo: 0.9, pinch: 0.26 }],
  },
  steak: {
    raw: ["#c9525a", "#a93641", "#741f2b", "#f1e0d2"],
    done: ["#b05c34", "#863a1c", "#461a0a", "#e2ae68"],
    outline: [46, 27, { k: 12, jit: 0.18, lo: 0.84 }],
  },
  thigh: {
    raw: ["#f1c3b2", "#dfa393", "#b5776a", "#f5e2c9"],
    done: ["#eda252", "#cd772c", "#7a3810", "#fad08a"],
    outline: [44, 27, { k: 10, jit: 0.18, lo: 0.86 }],
  },
};

// A smooth closed line through k points round the box's middle; sq > 2 squares it off.
function outline(rx, ry, { k, jit, lo, sq = 2, pinch = 0 }) {
  const pts = Array.from({ length: k }, (_, j) => {
    const a = (j / k) * TAU + rnd(-jit, jit),
      c = Math.cos(a),
      s = Math.sin(a),
      m = sq === 2 ? 1 : (Math.abs(c) ** sq + Math.abs(s) ** sq) ** (-1 / sq);
    return [
      50 + c * rx * m * rnd(lo, 1),
      31 + s * ry * m * (1 - (pinch * (1 + c)) / 2) * rnd(lo, 1),
    ];
  });
  const p = new Path2D(),
    at = (j) => pts[(j + k) % k];
  p.moveTo(...pts[0]);
  for (let j = 0; j < k; j++) {
    const [a, b, c, d] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
    p.bezierCurveTo(
      b[0] + (c[0] - a[0]) / 6,
      b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6,
      c[1] - (d[1] - b[1]) / 6,
      c[0],
      c[1],
    );
  }
  p.closePath();
  return p;
}

// A band of fat across the box, from y to y + h, with a wandering edge.
function band(y, h) {
  const p = new Path2D(),
    edge = (v, back) => {
      const n = 8;
      for (let i = 0; i < n; i++) {
        const x = (q) => (back ? 104 - q * 108 : -4 + q * 108),
          a = (i + 0.5) / n,
          b = (i + 1) / n;
        p.quadraticCurveTo(x(a), v + rnd(-2, 2), x(b), v + rnd(-0.8, 0.8));
      }
    };
  p.moveTo(-4, y);
  edge(y, false);
  p.lineTo(104, y + h);
  edge(y + h, true);
  p.closePath();
  return p;
}

/** One slice of a cut: its shape, and the places of its fat and grain on both sides. */
export function slice(kind) {
  const m = { kind, path: outline(...CUTS[kind].outline), fat: [], rim: 0 };
  const top = Math.random() < 0.5;
  if (kind === "neck") m.fat.push(top ? band(-4, 15) : band(51, 16));
  if (kind === "belly")
    m.fat.push(top ? band(-2, 16) : band(48, 16), band(23, 4.6), band(35, 5.4));
  if (kind === "chop") {
    m.rim = 13;
    m.bone = top ? 14 : 48;
  }
  if (kind === "steak") m.rim = 5;
  if (kind === "thigh") m.fat.push(top ? band(-4, 24) : band(42, 24));
  const spot = () => [rnd(12, 88), rnd(8, 54)];
  m.veins = Array.from({ length: kind === "steak" ? 15 : 7 }, () => [
    ...spot(),
    rnd(7, 17),
    rnd(-0.5, 0.5),
    rnd(-4, 4),
  ]);
  m.blots = Array.from({ length: 13 }, () => [
    ...spot(),
    rnd(4, 11),
    rnd(0, TAU),
  ]);
  m.grain = Array.from({ length: 46 }, () => [
    ...spot(),
    rnd(4, 13),
    rnd(-1.4, 1.4),
  ]);
  m.gloss = Array.from({ length: 5 }, () => [
    ...spot(),
    rnd(4, 11),
    rnd(-0.5, 0.1),
  ]);
  return m;
}

// side: "raw", "half" (the raw side once the heat has come through) or "done", the other
// side, turned over, w wide. bars: the angle of the grate's bars under it.
export function paintSlice(m, w, k, side, bars = 0) {
  const s = sheet(w, w * FLAT, k),
    { g } = s,
    u = (w / 100) * k,
    done = side === "done",
    half = side === "half",
    C = CUTS[m.kind],
    [light, body, edge, fat] = half
      ? ["#d9b196", "#bf8c70", "#7c452a", "#ecd2ac"]
      : done
        ? C.done
        : C.raw;
  g.scale(w / 100, w / 100);
  g.lineCap = "round";
  g.lineJoin = "round";
  const turned = new Path2D();
  turned.addPath(
    m.path,
    done ? new DOMMatrix([1, 0, 0, -1, 0, 62]) : undefined,
  );

  g.save();
  g.clip(turned);
  g.save();
  if (done) g.transform(1, 0, 0, -1, 0, 62);
  g.fillStyle = rad(g, 50, 31, 0, 54, [
    [0, light],
    [0.62, body],
    [1, edge],
  ]);
  g.fillRect(0, 0, 100, 62);
  // Uneven colour: deeper and paler patches.
  soft(g, 2.6 * u, () =>
    [light, edge].forEach((col, j) => {
      g.globalAlpha = done ? 0.42 : 0.26;
      g.fillStyle = col;
      g.beginPath();
      m.blots.forEach(([x, y, r, a], i) => {
        if (Math.min(1, i % 3) !== j) return;
        g.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
        g.ellipse(x, y, r, r * 0.55, a, 0, TAU);
      });
      g.fill();
    }),
  );
  // The grain of the meat.
  g.globalAlpha = done ? 0.24 : 0.2;
  m.grain.forEach(([x, y, l, b], i) => {
    g.strokeStyle = i % 2 ? edge : light;
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + l / 2, y + b, x + l, y + b * 0.4);
    g.stroke();
  });
  g.globalAlpha = 1;
  // Fat: bands, a rim, fine veins; golden and glassy once cooked.
  const fatFill = lin(g, 0, 0, 100, 62, [
    [0, fat],
    [0.5, done ? "#dd9c4a" : fat],
    [1, fat],
  ]);
  for (const f of m.fat) {
    g.fillStyle = fatFill;
    g.fill(f);
    g.strokeStyle = edge;
    g.globalAlpha = 0.3;
    g.lineWidth = 0.9;
    g.stroke(f);
    g.globalAlpha = 1;
  }
  if (m.rim) {
    g.strokeStyle = fatFill;
    g.lineWidth = m.rim;
    g.stroke(m.path);
  }
  g.strokeStyle = fat;
  g.globalAlpha = done ? 0.26 : 0.62;
  m.veins.forEach(([x, y, l, a, b], i) => {
    g.lineWidth = i % 3 ? 0.7 : 1.3;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + l / 2,
      y + b,
      x + l * Math.cos(a),
      y + l * Math.sin(a),
    );
    g.stroke();
  });
  g.globalAlpha = 1;
  if (m.bone) {
    const y = m.bone,
      c = y < 31 ? -5 : 5;
    const rib = (dy, width, col) => {
      g.strokeStyle = col;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(17, y + dy);
      g.quadraticCurveTo(48, y + c + dy, 82, y + dy);
      g.stroke();
    };
    rib(0.9, 8.4, done ? "#4a230fcc" : "#8f4a4699");
    rib(0, 6.4, done ? "#d8b683" : "#eaddc6");
    rib(-1.2, 1.8, done ? "#f2dcb0" : "#fbf5e8");
  }
  if (done) {
    // Seared by the bars it lay on.
    g.save();
    g.translate(50, 31);
    g.rotate(bars);
    const marks = new Path2D();
    for (let y = -64 + rnd(0, 12); y < 64; y += 12.4) {
      marks.moveTo(-66, y);
      marks.bezierCurveTo(-22, y + 0.7, 22, y - 0.7, 66, y);
    }
    for (const [width, col, blur] of [
      [6, "#4a1a0866", 1.4],
      [2.7, "#210b04cc", 0.45],
      [0.9, "#0f0503a6", 0.25],
    ])
      soft(g, blur * u, () => {
        g.strokeStyle = col;
        g.lineWidth = width;
        g.stroke(marks);
      });
    g.restore();
  }
  g.restore();

  // The edge is darker where it turns down, and burnt once it is cooked.
  const lip = (width, col, blur, dx = 0, dy = 0) =>
    soft(g, blur * u, () => {
      g.translate(dx, dy);
      g.strokeStyle = col;
      g.lineWidth = width;
      g.stroke(turned);
    });
  if (done) {
    lip(9, "#3a140694", 2.6);
    lip(2.6, "#1a0803cc", 0.7);
    // A darker middle, for the number.
    soft(g, 6 * u, () => {
      g.fillStyle = "#2c100659";
      g.beginPath();
      g.ellipse(50, 31, 33, 12, 0, 0, TAU);
      g.fill();
    });
  } else {
    lip(half ? 13 : 6, half ? "#7a3f20b0" : "#7d2f3566", half ? 3.4 : 2);
    if (half) lip(4, "#4b210fb3", 1.1);
  }
  lip(3, "#1a060266", 1.4, -1.3, -1.6);
  lip(2, done ? "#ffd9a066" : "#fff4ea80", 0.8, 1.3, 1.5);
  if (done) {
    // Glazed: light pools on the upper left of it and catches in small wet glints.
    g.save();
    g.globalCompositeOperation = "overlay";
    g.fillStyle = rad(g, 34, 14, 0, 62, [
      [0, "#ffe9bdd9"],
      [0.5, "#ffd89a4d"],
      [1, "#3a120000"],
    ]);
    g.fillRect(0, 0, 100, 62);
    g.restore();
    soft(g, 0.28 * u, () => {
      for (const col of ["#fff0d04d", "#fff0d0b3"]) {
        g.fillStyle = col;
        g.beginPath();
        for (let i = 0; i < 13; i++) {
          const a = rnd(0, TAU),
            x = 50 + Math.cos(a) * rnd(30, 44),
            y = 31 + Math.sin(a) * rnd(15, 25),
            r = rnd(0.5, 2.6);
          g.moveTo(x + r, y);
          g.ellipse(x, y, r, rnd(0.25, 0.6), 0, 0, TAU);
        }
        g.fill();
      }
    });
  }
  // Wet with juice and fat.
  soft(g, 1.1 * u, () => {
    g.fillStyle = done ? "#ffe7bd70" : "#ffffff5c";
    g.beginPath();
    m.gloss.forEach(([x, y, r, a]) => {
      if (done && Math.abs(y - 31) < 13) return;
      g.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
      g.ellipse(x, y, r, r * 0.24, a, 0, TAU);
    });
    g.fill();
  });
  if (done)
    // Pepper and chopped spring onion, kept off the number.
    for (let i = 0; i < 40; i++) {
      const x = rnd(8, 92),
        y = rnd(6, 56);
      if (Math.abs(y - 31) < 14 && Math.abs(x - 50) < 37) continue;
      if (i % 4) disc(g, x, y, rnd(0.35, 0.75), "#1c0c06cc");
      else {
        g.strokeStyle = pick(["#7da86b", "#5b8a56", "#a9c48e"]);
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(x, y, 1.7, 1.2, rnd(0, 3), 0, TAU);
        g.stroke();
      }
    }
  g.restore();
  return s;
}

// The slice's shape in one colour: its thickness while it turns, or its shadow.
function paintShape(m, w, k, col, blur = 0) {
  const p = blur * 2.5,
    s = sheet(w + p * 2, w * FLAT + p * 2, k),
    { g } = s;
  s.ox = w / 2 + p;
  s.oy = (w * FLAT) / 2 + p;
  g.translate(p, p);
  if (blur) g.filter = `blur(${blur * k}px)`;
  g.scale(w / 100, w / 100);
  g.fillStyle = col;
  g.fill(m.path);
  return s;
}

/* ---------- the greens, tossed in the celebration (grillSear.js) ---------- */

/** A leaf of lettuce with a frilled edge, r long, its stalk at x, y. */
export function lettuce(g, x, y, r, a, tone) {
  const [pale, body, deep] = tone;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  const n = 30,
    rim = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n - 0.5) * TAU * 0.93,
        f = r * (i % 2 ? 0.55 : 0.475) * rnd(0.96, 1.05);
      return [r * 0.5 + Math.cos(t) * f, Math.sin(t) * f * 0.86];
    });
  g.moveTo(...rim[0]);
  for (let i = 1; i < n; i++)
    g.quadraticCurveTo(
      ...rim[i],
      (rim[i][0] + rim[i + 1][0]) / 2,
      (rim[i][1] + rim[i + 1][1]) / 2,
    );
  g.closePath();
  g.fillStyle = rad(g, r * 0.4, 0, 0, r * 0.66, [
    [0, pale],
    [0.55, body],
    [1, deep],
  ]);
  g.fill();
  g.strokeStyle = pale;
  g.lineWidth = r * 0.018;
  g.globalAlpha = 0.7;
  g.stroke();
  g.lineCap = "round";
  for (let i = -3; i <= 3; i++) {
    g.lineWidth = r * (i ? 0.018 : 0.055);
    g.beginPath();
    g.moveTo(r * 0.02, 0);
    g.quadraticCurveTo(
      r * 0.4,
      i * r * 0.05,
      r * (0.92 - Math.abs(i) * 0.09),
      i * r * 0.13,
    );
    g.stroke();
  }
  g.restore();
}
export const LEAVES = [
  ["#c9dba0", "#7fa765", "#3f6d45"],
  ["#b4cf95", "#628f5a", "#2c5a3e"],
  ["#d6e2b2", "#93b374", "#4d7a4d"],
];

/** A slice of lime, r across its half. */
export function lime(g, x, y, r) {
  disc(g, x, y, r, "#4c7a3f");
  disc(g, x, y, r * 0.88, "#e4ebc6");
  g.fillStyle = "#a9c26d";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12);
    g.arc(x, y, r * 0.76, a - 0.33, a + 0.33);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "#ffffff59";
  g.beginPath();
  g.ellipse(x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.12, -0.7, 0, TAU);
  g.fill();
}

/** A red chilli, l long, from its stalk at x, y. */
export function chilli(g, x, y, l, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, -l * 0.09);
  g.bezierCurveTo(l * 0.4, -l * 0.17, l * 0.8, -l * 0.02, l, l * 0.16);
  g.bezierCurveTo(l * 0.7, l * 0.16, l * 0.3, l * 0.14, 0, l * 0.09);
  g.closePath();
  g.fillStyle = lin(g, 0, -l * 0.12, 0, l * 0.14, [
    [0, "#c9595a"],
    [0.45, "#98323a"],
    [1, "#571620"],
  ]);
  g.fill();
  g.strokeStyle = "#f3c9bd99";
  g.lineCap = "round";
  g.lineWidth = l * 0.025;
  g.beginPath();
  g.moveTo(l * 0.14, -l * 0.055);
  g.quadraticCurveTo(l * 0.45, -l * 0.09, l * 0.7, l * 0.02);
  g.stroke();
  g.strokeStyle = "#5c8250";
  g.lineWidth = l * 0.06;
  g.beginPath();
  g.moveTo(l * 0.03, 0);
  g.quadraticCurveTo(-l * 0.1, 0, -l * 0.18, -l * 0.08);
  g.stroke();
  g.restore();
}

/* ---------- the stove ---------- */

const RIM = 0.484, // outside of the stove, in H: all of it is in the picture
  CLAY = 0.469,
  MOUTH = 0.428; // the fire bed and the grate

function paintStove(g, H, k, cx, cy) {
  const ring = (r1, r0, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(cx, cy, r1 * H, 0, TAU);
    g.arc(cx, cy, r0 * H, 0, TAU, true);
    g.fill();
  };
  // Its shadow and its firelight fall on whatever the stage shows behind it.
  soft(g, H * 0.03 * k, () =>
    disc(g, cx + H * 0.012, cy + H * 0.022, RIM * H, "#020a07b3"),
  );
  disc(
    g,
    cx,
    cy,
    H * 0.7,
    rad(g, cx, cy, RIM * H * 0.95, H * 0.7, [
      [0, "#f0904c3d"],
      [0.4, "#d0682e17"],
      [1, "#c4602c00"],
    ]),
  );
  // A zinc bucket round a clay lining.
  ring(
    RIM,
    CLAY - 0.004,
    lin(g, cx - H * 0.45, cy - H * 0.45, cx + H * 0.45, cy + H * 0.45, [
      [0, "#c6cdca"],
      [0.3, "#7e8986"],
      [0.55, "#aab3b0"],
      [1, "#39423f"],
    ]),
  );
  ring(
    CLAY,
    MOUTH - 0.004,
    lin(g, cx - H * 0.45, cy - H * 0.45, cx + H * 0.45, cy + H * 0.45, [
      [0, "#c08560"],
      [0.45, "#94573a"],
      [1, "#56291a"],
    ]),
  );
  const mid = (CLAY + MOUTH) / 2;
  g.save();
  g.beginPath();
  g.arc(cx, cy, CLAY * H, 0, TAU);
  g.arc(cx, cy, (MOUTH - 0.004) * H, 0, TAU, true);
  g.clip();
  // Rounded clay: lit along its crown, sooty by the fire.
  const hoop = (r, width, col, blur) =>
    soft(g, blur * H * k, () => {
      g.strokeStyle = col;
      g.lineWidth = width * H;
      g.beginPath();
      g.arc(cx, cy, r * H, 0, TAU);
      g.stroke();
    });
  hoop(mid + 0.006, 0.012, "#f2c8a066", 0.004);
  hoop(CLAY, 0.014, "#2c120a99", 0.004);
  hoop(MOUTH, 0.026, "#1a0a06d9", 0.007);
  for (let i = 0; i < 160; i++)
    disc(
      g,
      cx + Math.cos(i * 2.399) * H * rnd(MOUTH, CLAY),
      cy + Math.sin(i * 2.399) * H * rnd(MOUTH, CLAY),
      H * rnd(0.0008, 0.0028),
      i % 2 ? "#3b1a0f66" : "#e9bd9759",
    );
  // Hairline cracks.
  g.strokeStyle = "#33150ba6";
  g.lineWidth = H * 0.0016;
  for (let i = 0; i < 9; i++) {
    let a = rnd(0, TAU),
      r = MOUTH;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r * H, cy + Math.sin(a) * r * H);
    while (r < CLAY) {
      r += 0.013;
      a += rnd(-0.02, 0.02);
      g.lineTo(cx + Math.cos(a) * r * H, cy + Math.sin(a) * r * H);
    }
    g.stroke();
  }
  g.restore();
  // A stamped border of little stars in cream slip.
  g.fillStyle = "#ecd9b8b8";
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU,
      x = cx + Math.cos(a) * (mid + 0.006) * H,
      y = cy + Math.sin(a) * (mid + 0.006) * H,
      s = H * (i % 2 ? 0.003 : 0.0085);
    if (i % 2) {
      disc(g, x, y, s, "#ecd9b8b8");
      continue;
    }
    g.beginPath();
    for (let j = 0; j < 8; j++) {
      const b = a + (j / 8) * TAU,
        r = j % 2 ? s * 0.34 : s;
      g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r);
    }
    g.fill();
  }
}

/** The fire bed, R across its half: base, the coals; hot, three sets of them glowing. */
function paintCoals(R, k) {
  const make = () => sheet(R * 2, R * 2, k),
    base = make(),
    hot = [make(), make(), make()],
    b = base.g,
    step = R * 0.155;
  for (const { g } of [base, ...hot]) {
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.clip();
    g.lineJoin = "round";
  }
  b.fillStyle = rad(b, R, R, 0, R, [
    [0, "#7a2a10"],
    [0.6, "#561b0b"],
    [0.9, "#2a0e08"],
    [1, "#140806"],
  ]);
  b.fillRect(0, 0, R * 2, R * 2);
  const coals = [],
    // The fire is not the same all over: some of the bed has burnt down to grey.
    [p1, p2, p3] = [rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)],
    fire = (x, y) =>
      clamp(
        0.52 +
          0.3 * Math.sin((x / R) * 3.4 + p1) * Math.cos((y / R) * 3 + p2) +
          0.26 * Math.sin(((x + y) / R) * 2.6 + p3) +
          rnd(-0.12, 0.12),
        0.08,
        1,
      );
  for (let j = -8; j <= 8; j++)
    for (let i = -8; i <= 8; i++) {
      const x = R + (i + (j % 2 ? 0.5 : 0)) * step + rnd(-0.2, 0.2) * step,
        y = R + j * step * 0.87 + rnd(-0.2, 0.2) * step;
      if (Math.hypot(x - R, y - R) < R * 1.02) coals.push([x, y]);
    }
  mixUp(coals).forEach(([x, y], i) => {
    const n = Math.floor(rnd(6, 9)),
      a0 = rnd(0, TAU),
      r = step * rnd(0.5, 0.68),
      pts = Array.from({ length: n }, (_, j) => {
        const a = a0 + (j / n) * TAU + rnd(-0.18, 0.18),
          q = r * rnd(0.8, 1.05);
        return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.88];
      }),
      line = (g, s = 1) => {
        g.beginPath();
        pts.forEach(([u, v]) => g.lineTo(x + (u - x) * s, y + (v - y) * s));
        g.closePath();
      },
      // Hotter in the middle of the bed than by the clay.
      heat = fire(x, y) * (1 - (Math.hypot(x - R, y - R) / R) ** 2 * 0.55);
    line(b, 1.1);
    b.strokeStyle = `rgba(238,92,28,${0.62 * heat})`;
    b.lineWidth = step * 0.09;
    b.stroke();
    line(b);
    b.fillStyle = lin(b, x - r, y - r, x + r, y + r, [
      [0, "#5d514b"],
      [0.4, "#2f2523"],
      [1, "#120b0a"],
    ]);
    b.fill();
    // Facets and a dusting of ash.
    b.strokeStyle = "#a99c9240";
    b.lineWidth = step * 0.035;
    b.beginPath();
    b.moveTo(...pts[0]);
    b.lineTo(x, y);
    b.lineTo(...pts[Math.floor(n / 2)]);
    b.moveTo(x, y);
    b.lineTo(...pts[Math.floor(n * 0.75)]);
    b.stroke();
    for (let j = 0; j < 4; j++)
      disc(
        b,
        x + rnd(-0.5, 0.3) * r,
        y + rnd(-0.5, 0.2) * r,
        step * rnd(0.02, 0.06),
        "#d8cec24d",
      );

    const { g } = hot[i % 3];
    const glow = rad(g, x, y, 0, r * 1.7, [
      [0, `rgba(255,150,64,${0.46 * heat})`],
      [0.5, `rgba(238,88,26,${0.3 * heat})`],
      [1, "rgba(200,50,14,0)"],
    ]);
    g.fillStyle = glow;
    g.fillRect(x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4);
    if (heat > 0.34) {
      line(g, 0.98);
      g.fillStyle = rad(g, x, y, 0, r, [
        [0, `rgba(255,212,132,${Math.min(1, 1.25 * heat)})`],
        [0.45, `rgba(250,122,40,${Math.min(1, 1.15 * heat)})`],
        [1, `rgba(196,48,14,${0.62 * heat})`],
      ]);
      g.fill();
      // Cold cracks across the glow.
      g.strokeStyle = "#4a140899";
      g.lineWidth = step * 0.04;
      g.beginPath();
      g.moveTo(...pts[1]);
      g.lineTo(x + rnd(-0.2, 0.2) * r, y + rnd(-0.2, 0.2) * r);
      g.lineTo(...pts[n - 2]);
      g.stroke();
    }
  });
  // The clay's shadow on the coals.
  b.strokeStyle = "#080302";
  b.filter = `blur(${R * 0.04 * k}px)`;
  b.lineWidth = R * 0.1;
  b.beginPath();
  b.arc(R, R, R, 0, TAU);
  b.stroke();
  return { base, hot };
}

const BARS = -0.5; // the angle the grate's bars run at
function paintGrate(R, k) {
  const s = sheet(R * 2.04, R * 2.04, k),
    { g } = s;
  s.ox = s.oy = R * 1.02;
  g.translate(s.ox, s.oy);
  g.save();
  g.rotate(BARS);
  g.lineCap = "round";
  const wire = (x0, y0, x1, y1, w) => {
    for (const [dy, width, col] of [
      [w * 0.42, w * 1.1, "#e0692a80"],
      [0, w, "#23211f"],
      [-w * 0.1, w * 0.7, "#6b6c69"],
      [-w * 0.22, w * 0.26, "#c9c8bd"],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(x0, y0 + dy);
      g.lineTo(x1, y1 + dy);
      g.stroke();
    }
  };
  const inside = (d) => Math.sqrt(Math.max(0, R * R * 0.985 - d * d));
  for (const d of [-0.42, 0.42]) {
    const y = inside(d * R);
    g.save();
    g.rotate(TAU / 4);
    wire(-y, d * R, y, d * R, R * 0.02);
    g.restore();
  }
  const n = 21;
  for (let i = 1; i < n; i++) {
    const d = (i / n) * 2 * R - R,
      x = inside(d);
    wire(-x, d, x, d, R * 0.0165);
  }
  g.restore();
  for (const [r, width, col] of [
    [1, 0.036, "#1d1b1a"],
    [1, 0.025, "#6f716e"],
    [1.004, 0.008, "#d3d3c8"],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = R * width;
    g.beginPath();
    g.arc(0, 0, R * 0.985 * r, 0, TAU);
    g.stroke();
  }
  return s;
}

/* ---------- the tongs ---------- */

// One arm of the tongs, l long, its tip at the left; the other is this one mirrored.
function paintArm(l, k) {
  const s = sheet(l * 1.06, l * 0.16, k),
    { g } = s;
  s.ox = l * 0.03;
  s.oy = l * 0.13;
  g.translate(s.ox, s.oy);
  g.beginPath();
  g.moveTo(0, -l * 0.012);
  g.bezierCurveTo(
    l * 0.02,
    -l * 0.055,
    l * 0.1,
    -l * 0.055,
    l * 0.15,
    -l * 0.045,
  );
  g.bezierCurveTo(l * 0.4, -l * 0.09, l * 0.75, -l * 0.07, l, -l * 0.012);
  g.lineTo(l, l * 0.012);
  g.bezierCurveTo(
    l * 0.75,
    -l * 0.034,
    l * 0.4,
    -l * 0.052,
    l * 0.15,
    -l * 0.008,
  );
  g.bezierCurveTo(l * 0.1, l * 0.008, l * 0.03, l * 0.012, 0, -l * 0.012);
  g.closePath();
  g.fillStyle = lin(g, 0, -l * 0.09, 0, l * 0.01, [
    [0, "#f1f2ec"],
    [0.35, "#b4bab6"],
    [0.7, "#7b8480"],
    [1, "#4a524f"],
  ]);
  g.fill();
  g.strokeStyle = "#2b3330b3";
  g.lineWidth = l * 0.0035;
  g.stroke();
  // Teeth.
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(l * (0.018 + i * 0.026), -l * 0.003, l * 0.01, 0, TAU);
    g.fillStyle = "#59625e";
    g.fill();
  }
  // A walnut grip set into the arm, with brass rivets.
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = lin(g, 0, -l * 0.08, 0, -l * 0.02, [
    [0, "#b98457"],
    [0.45, "#7d4e2f"],
    [1, "#472716"],
  ]);
  g.fillRect(l * 0.5, -l * 0.1, l * 0.36, l * 0.12);
  g.fillStyle = "#24140bb3";
  g.fillRect(l * 0.497, -l * 0.1, l * 0.005, l * 0.12);
  g.fillRect(l * 0.858, -l * 0.1, l * 0.005, l * 0.12);
  g.restore();
  for (const [x, y] of [
    [0.54, -0.058],
    [0.82, -0.044],
  ]) {
    disc(g, l * x, l * y, l * 0.0075, "#4a3015");
    disc(g, l * x, l * (y - 0.001), l * 0.0055, "#d9b974");
  }
  // Firelight on the tip.
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = lin(g, 0, 0, l * 0.3, 0, [
    [0, "#f08a4638"],
    [1, "#f08a4600"],
  ]);
  g.fillRect(0, -l * 0.1, l * 0.3, l * 0.14);
  return s;
}

// Where the two arms meet: a sprung steel bend, and a ring to hang the tongs by. Its origin
// is the arms' far end.
function paintHinge(l, k) {
  const s = sheet(l * 0.24, l * 0.12, k),
    { g } = s;
  s.ox = l * 0.12;
  s.oy = l * 0.06;
  g.translate(s.ox, s.oy);
  for (const [width, col] of [
    [0.013, "#2b3330"],
    [0.009, "#8d9692"],
    [0.003, "#eef0ea"],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = l * width;
    g.beginPath();
    g.arc(l * 0.052, 0, l * 0.026, 0, TAU);
    g.stroke();
  }
  g.beginPath();
  g.roundRect(-l * 0.075, -l * 0.03, l * 0.11, l * 0.06, [
    l * 0.01,
    l * 0.03,
    l * 0.03,
    l * 0.01,
  ]);
  g.fillStyle = lin(g, 0, -l * 0.03, 0, l * 0.03, [
    [0, "#f1f2ec"],
    [0.3, "#b4bab6"],
    [0.7, "#737c78"],
    [1, "#414947"],
  ]);
  g.fill();
  g.strokeStyle = "#2b3330b3";
  g.lineWidth = l * 0.0035;
  g.stroke();
  disc(g, -l * 0.022, 0, l * 0.0105, "#3a423f");
  disc(g, -l * 0.0235, -l * 0.002, l * 0.0075, "#cfd3cd");
  return s;
}

// The dark shape of a picture, blurred, for its shadow.
function shadeOf(s, blur, k) {
  const p = blur * 2.5,
    o = sheet(s.w + p * 2, s.h + p * 2, k / 2),
    { g } = o;
  o.ox = s.ox + p;
  o.oy = s.oy + p;
  g.filter = `blur(${(blur * k) / 2}px)`;
  g.drawImage(s.cv, p, p, s.w, s.h);
  g.filter = "none";
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#0a0503";
  g.fillRect(0, 0, o.w, o.h);
  return o;
}

/** Puffs of smoke, r across their half: soft, uneven, no two the same. */
export function paintSmoke(r) {
  return [0, 1, 2].map(() => {
    const s = sheet(r * 2, r * 2, 1),
      { g } = s;
    s.ox = s.oy = r;
    for (let i = 0; i < 15; i++) {
      const a = rnd(0, TAU),
        d = r * 0.46 * Math.sqrt(Math.random()),
        x = r + Math.cos(a) * d,
        y = r + Math.sin(a) * d,
        q = r * rnd(0.26, 0.5),
        v = Math.round(rnd(206, 244));
      g.fillStyle = rad(g, x, y, 0, q, [
        [0, `rgba(${v},${v - 3},${v - 11},.3)`],
        [1, `rgba(${v},${v - 3},${v - 11},0)`],
      ]);
      g.fillRect(x - q, y - q, q * 2, q * 2);
    }
    return s;
  });
}

/* ---------- the scene ---------- */

// Where the slices lie, from the stove's middle, and how wide they are, all in H.
const PLACES = {
  1: [0.54, [[0, 0]]],
  2: [
    0.415,
    [
      [-0.212, 0],
      [0.212, 0],
    ],
  ],
  3: [
    0.385,
    [
      [-0.196, -0.138],
      [0.196, -0.138],
      [0, 0.142],
    ],
  ],
  4: [
    0.38,
    [
      [-0.196, -0.132],
      [0.196, -0.132],
      [-0.196, 0.132],
      [0.196, 0.132],
    ],
  ],
  5: [
    0.34,
    [
      [-0.19, -0.212],
      [0.19, -0.212],
      [0, 0],
      [-0.19, 0.212],
      [0.19, 0.212],
    ],
  ],
};

/** The width of a slice when n numbers are drawn on a stage H high. */
export const sliceWidth = (n, H) => PLACES[n][0] * H;

/**
 * Builds the scene inside root. locks: when the tongs take hold of each slice, one after
 * another; card(el, i): puts number i on its slice and returns the element.
 * step(t, dt) moves it on; root.smokeOff(ms) covers it in smoke once the numbers leave.
 */
export function porkGrill({ root, W, H, D, locks, card }) {
  const n = locks.length,
    { k, still } = stage(root, W, H),
    cx = W / 2,
    cy = H * 0.5,
    R = MOUTH * H,
    w = sliceWidth(n, H),
    h = w * FLAT,
    THICK = w * 0.085;
  const add = (cls, parent = root) => {
    const e = document.createElement("div");
    e.className = cls;
    parent.append(e);
    return e;
  };
  const lay = (s, x, y, parent = root) => {
    s.cv.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${s.w}px;height:${s.h}px`;
    parent.append(s.cv);
    return s.cv;
  };

  const base = still();
  paintStove(base.g, H, k, cx, cy);
  const coals = paintCoals(R, k);
  lay(coals.base, cx - R, cy - R);
  const glow = coals.hot.map((s) => {
    const e = lay(s, cx - R, cy - R);
    e.style.willChange = "opacity";
    return e;
  });
  const grate = paintGrate(R, k);
  lay(grate, cx - grate.ox, cy - grate.oy);
  // Shadows and flames play on the grate, under the meat.
  const pit = add("pg-pit");
  // Wider than the grate, so that no flame is cut off at its edge.
  const PIT = R * 1.3;
  pit.style.cssText = `left:${cx - PIT}px;top:${cy - PIT}px`;
  const under = stage(pit, PIT * 2, PIT * 2).live();
  const meat = add("pg-meat");
  const over = stage(root, W, H).live();

  const kinds = mixUp(Object.keys(CUTS)),
    upside = n === 3 && Math.random() < 0.5,
    spots = PLACES[n][1]
      .map(([x, y]) => [x, upside ? -y : y])
      .sort((a, b) => a[1] - b[1] || a[0] - b[0]),
    gap = n > 1 ? locks[1] - locks[0] : D,
    FLIP = Math.min(480, gap * 0.68),
    FALL = Math.min(300, D * 0.08);

  const P = spots.map(([px, py], i) => {
    const x = cx + (px + rnd(-0.006, 0.006)) * H,
      y = cy + (py + rnd(-0.006, 0.006)) * H,
      tilt = rnd(-0.11, 0.11),
      m = slice(kinds[i % kinds.length]),
      hold = add("pg-cut", meat);
    hold.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;perspective:${w * 3.4}px`;
    const slab = add("pg-slab", hold);
    // The thickness of the slice: its outline, stacked. Only seen while it turns.
    const sides = Array.from({ length: 6 }, (_, j) => {
      const s = paintShape(
          m,
          w,
          k / 2,
          ["#b87a4e", "#a96a3e", "#b27246"][j % 3],
        ),
        e = lay(s, 0, 0, slab);
      e.style.transform = `translateZ(${THICK * (j / 5 - 0.5) * 0.9}px)`;
      e.style.visibility = "hidden";
      return e;
    });
    const face = (s) => {
      const e = lay(s, 0, 0, slab);
      e.classList.add("pg-face");
      e.style.transform = `translateZ(${THICK / 2}px)`;
      return e;
    };
    face(paintSlice(m, w, k, "raw"));
    const half = face(paintSlice(m, w, k, "half"));
    half.style.opacity = 0;
    const done = add("pg-face pg-done", slab);
    done.style.transform = `rotateX(180deg) translateZ(${THICK / 2}px)`;
    lay(paintSlice(m, w, k, "done", BARS - tilt), 0, 0, done);
    const num = card(done, i);
    // The number stays level, however the slice lies.
    num.style.rotate = `${-tilt}rad`;
    return {
      x,
      y,
      tilt,
      hold,
      slab,
      sides,
      half,
      num,
      shadow: paintShape(m, w, 1, "#000000", w * 0.035),
      born: i * Math.min(90, (D * 0.1) / n),
      lock: locks[i],
      landed: false,
      down: 0,
      ph: rnd(0, TAU),
    };
  });

  /* ---- tongs: where they are at any moment ---- */

  const L = H * 0.5,
    arm = paintArm(L, k),
    hinge = paintHinge(L, k),
    armShade = shadeOf(arm, H * 0.012, k),
    hingeShade = shadeOf(hinge, H * 0.012, k),
    // They reach in from below the right-hand corner.
    SX = W + H * 0.5,
    SY = H * 1.24,
    out = { x: W + H * 0.07, y: H * 1.04 },
    GRIP = { x: w * 0.17, y: h * 0.4 };
  const grip = (o, turn, up) => {
    const gy = GRIP.y * Math.cos(turn),
      c = Math.cos(o.tilt),
      s = Math.sin(o.tilt),
      z = 1 + (up / H) * 0.9;
    return {
      x: o.x + (GRIP.x * c - gy * s) * z,
      y: o.y - up * 0.62 + (GRIP.x * s + gy * c) * z,
    };
  };
  // How far slice o has turned, and how high it is, t into the show.
  const flip = (o, t) => {
    const q = clamp((t - o.lock) / FLIP, 0, 1);
    return {
      q,
      turn: Math.PI * easeInOut(clamp((q - 0.06) / 0.88, 0, 1)),
      up: Math.sin(Math.PI * clamp(q / 0.98, 0, 1)) ** 0.85 * w * 0.3,
    };
  };
  const COME = Math.min(720, locks[0] * 0.62);
  const tongs = (t) => {
    if (t < locks[0] - COME) return null;
    const i = P.findIndex((o) => t < o.lock + FLIP);
    const last = i < 0 ? P[n - 1] : P[i - 1],
      let0 = last ? last.lock + FLIP : locks[0] - COME,
      from = last ? grip(last, Math.PI, 0) : out;
    if (i < 0) {
      const q = clamp((t - let0) / Math.min(320, D * 0.08), 0, 1),
        e = q * q * (3 - 2 * q);
      return q < 1
        ? {
            x: lerp(from.x, out.x, e),
            y: lerp(from.y, out.y, e),
            up: H * 0.09 * easeOut(q),
            open: lerp(0.03, 0.12, Math.min(1, q * 5)),
          }
        : null;
    }
    const o = P[i];
    if (t >= o.lock) {
      const { turn, up } = flip(o, t);
      return { ...grip(o, turn, up), up: up + H * 0.012, open: 0.028 };
    }
    const q = clamp((t - let0) / (o.lock - let0), 0, 1),
      e = easeInOut(q),
      to = grip(o, 0, 0),
      // Two quick clacks on the way in, as everyone does with tongs.
      clack = i
        ? 0
        : Math.max(0, Math.sin(q * 5.2 * Math.PI)) * (q < 0.76 ? 1 : 0),
      shut = clamp((q - 0.86) / 0.14, 0, 1);
    return {
      x: lerp(from.x, to.x, e),
      y: lerp(from.y, to.y, e),
      up: Math.sin(Math.PI * q) * H * (i ? 0.05 : 0.09) + H * 0.012,
      open:
        lerp(lerp(0.13, 0.035, clack), 0.028, shut) *
        Math.min(1, (last ? q * 6 : 1) + 0.25),
    };
  };
  const drawTongs = (g, { x, y, up, open }) => {
    const a = Math.atan2(SY - y, SX - x),
      z = 1 + (up / H) * 0.9;
    const pose = (sheets, dx, dy, alpha) => {
      g.save();
      g.globalAlpha = alpha;
      g.translate(x + dx, y + dy);
      g.rotate(a);
      g.scale(z, z);
      for (const m of [1, -1]) {
        g.save();
        g.scale(1, m);
        g.translate(L, 0);
        g.rotate(open);
        put(g, sheets[0], -L, 0);
        g.restore();
      }
      // The arms' shadows lie over this end already.
      g.globalAlpha = alpha < 1 ? alpha * 0.4 : 1;
      put(g, sheets[1], L, 0);
      g.restore();
    };
    pose(
      [armShade, hingeShade],
      H * 0.014 + up * 0.35,
      H * 0.024 + up * 0.7,
      0.42,
    );
    pose([arm, hinge], 0, 0, 1);
  };

  /* ---- fire, smoke and sparks ---- */

  const FIRE = ["255,190,104", "255,122,38", "214,58,16"].map((c) =>
      paintGlow(H * 0.05, c, 1),
    ),
    smoke = paintSmoke(H * 0.13),
    glint = paintGlow(H * 0.01, "255,236,200", 2),
    ember = paintGlow(H * 0.011, "255,150,62", 2);
  let flames = [],
    puffs = [],
    bits = [];
  const lick = (o, big) => {
    const a = rnd(0, TAU),
      c = Math.cos(a),
      s = Math.sin(a);
    flames.push({
      x: o.x - cx + PIT + c * w * 0.43,
      y: o.y - cy + PIT + s * h * 0.42,
      vx: c * H * rnd(0.05, big ? 0.26 : 0.1),
      vy: s * H * rnd(0.04, big ? 0.2 : 0.08) - H * (big ? 0.16 : 0.06),
      r: H * rnd(0.035, big ? 0.095 : 0.05),
      life: rnd(170, big ? 430 : 300),
      age: 0,
    });
  };
  const puff = (x, y, size, alpha, life) =>
    puffs.push({
      s: pick(smoke),
      x,
      y,
      vx: H * rnd(-0.05, 0.05),
      vy: -H * rnd(0.12, 0.26),
      size,
      alpha,
      a: rnd(0, TAU),
      va: rnd(-0.7, 0.7),
      life,
      age: 0,
    });
  const spit = (x, y, m, fast) => {
    for (let j = 0; j < m; j++) {
      const a = rnd(0, TAU),
        v = H * rnd(0.15, 0.75) * fast;
      bits.push({
        x: x + Math.cos(a) * w * 0.32,
        y: y + Math.sin(a) * h * 0.34,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - H * 0.16,
        fall: H * 0.7,
        life: rnd(260, 620),
        age: 0,
        s: rnd(0.5, 1.2),
        pic: ember,
        tail: true,
      });
    }
  };
  const land = (o, t, big) => {
    o.down = t;
    spit(o.x, o.y, big ? 22 : 7, big ? 1 : 0.6);
    for (let j = 0; j < (big ? 6 : 2); j++)
      puff(
        o.x + rnd(-0.42, 0.42) * w,
        o.y + rnd(-0.4, 0.3) * h,
        rnd(0.7, 1.2),
        big ? 0.62 : 0.4,
        rnd(700, 1150),
      );
  };

  let due = 0,
    due2 = 0,
    clock = 0,
    leaving = 0; // how far the smoke has covered the scene
  function step(t, dt) {
    clock = t;
    const s = dt / 1000;
    // The stove comes up to its place.
    const near = 1 - 0.07 * (1 - easeOut(clamp(t / 760, 0, 1)));
    root.style.transform = near < 0.9998 ? `scale(${near})` : "none";
    // Fat on the coals: they flare as a slice is turned.
    const flare = Math.max(
      0,
      ...P.map((o) => {
        const q = (t - o.lock) / (FLIP + 320);
        return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0;
      }),
    );
    glow.forEach((e, i) => {
      e.style.opacity = clamp(
        0.5 +
          0.26 * Math.sin(t / (310 + i * 90) + i * 2.1) +
          0.07 * Math.sin(t / 47 + i) +
          flare * 0.34,
        0,
        1,
      );
    });

    /* the slices */
    under.begin(t, dt);
    const ug = under.g;
    P.forEach((o, i) => {
      const a = t - o.born;
      if (a < 0) {
        o.hold.style.opacity = 0;
        return;
      }
      const f = clamp(a / FALL, 0, 1),
        high = (1 - f * f) * H * 0.34,
        { q, turn, up } = flip(o, t),
        z = high + up,
        cook = clamp((a - FALL) / Math.max(1, o.lock - o.born - FALL), 0, 1);
      if (f === 1 && !o.landed) {
        o.landed = true;
        land(o, t, false);
      }
      if (q === 1 && !o.cooked) {
        o.cooked = true;
        land(o, t, true);
        o.sides.forEach((e) => (e.style.visibility = "hidden"));
      }
      if (q > 0 && q < 1 && !o.turning) {
        o.turning = true;
        o.sides.forEach((e) => (e.style.visibility = "visible"));
      }
      o.hold.style.opacity = Math.min(1, f * 4);
      // Above the slices still lying down while it is in the air.
      o.hold.style.zIndex = q > 0 && q < 1 ? 2 : 1;
      o.half.style.opacity = easeInOut(cook) * 0.94;
      // It gives a little as it lands, and shivers in the heat.
      const since = o.down ? (t - o.down) / 190 : 9,
        give = since < 1 ? Math.sin(Math.PI * since) * 0.055 : 0,
        shake = o.landed && q === 0 ? cook * H * 0.0011 : 0;
      o.slab.style.transform = `translate3d(${Math.sin(t / 21 + o.ph) * shake}px,${-z * 0.62 + Math.cos(t / 27 + o.ph) * shake}px,${z * 0.9}px) rotateZ(${o.tilt + (1 - f) * 0.5 * (i % 2 ? 1 : -1)}rad) rotateX(${turn}rad) scale(${1 + give},${1 - give})`;

      // Its shadow slides away from it as it goes up.
      const flat = Math.max(0.16, Math.abs(Math.cos(turn)));
      ug.save();
      ug.globalAlpha =
        0.85 * Math.min(1, f * 3) * (1 - clamp(z / (H * 0.5), 0, 0.6));
      ug.translate(
        o.x - cx + PIT + H * 0.011 + z * 0.3,
        o.y - cy + PIT + H * 0.02 + z * 0.4,
      );
      ug.rotate(o.tilt);
      ug.scale(1, flat * (turn > Math.PI / 2 ? -1 : 1));
      put(ug, o.shadow, 0, 0);
      ug.restore();

      // The number comes up glowing like the bars that branded it, then cools.
      if (o.cooked && !o.cool) {
        const c = clamp((t - o.down) / Math.min(420, D * 0.1), 0, 1);
        if (c === 1) {
          o.cool = true;
          o.num.style.filter = "";
        } else
          o.num.style.filter = `brightness(${1 + (1 - c) * 0.25}) drop-shadow(0 0 ${(H * 0.016 * (1 - c)).toFixed(1)}px rgba(255,122,44,${(1 - c).toFixed(2)}))`;
      }

      if (!o.landed) return;
      const turned = t - o.lock;
      if (turned > 0 && turned < FLIP + 260)
        for (due2 += dt * 0.42; due2 > 1; due2--) lick(o, true);
      else if (Math.random() < (0.1 + cook * 0.24) * (dt / 16.7))
        lick(o, false);
      // Fat spitting on the raw side.
      if (q === 0 && Math.random() < cook * 0.5 * (dt / 16.7)) {
        const b = rnd(0, TAU),
          d = Math.sqrt(Math.random()) * 0.4;
        bits.push({
          x: o.x + Math.cos(b) * d * w,
          y: o.y + Math.sin(b) * d * h,
          vx: 0,
          vy: 0,
          fall: 0,
          life: rnd(90, 240),
          age: 0,
          s: rnd(0.35, 0.8),
          pic: glint,
        });
      }
    });
    for (due += dt; due > 95; due -= 95) {
      const o = pick(P);
      if (o.landed)
        puff(
          o.x + rnd(-0.4, 0.4) * w,
          o.y - h * rnd(0, 0.45),
          rnd(0.45, 0.9),
          rnd(0.2, 0.36),
          rnd(900, 1500),
        );
      // Embers wander up from the bed.
      if (Math.random() < 0.8) {
        const a = rnd(0, TAU);
        bits.push({
          x: cx + Math.cos(a) * R * rnd(0.3, 0.95),
          y: cy + Math.sin(a) * R * rnd(0.3, 0.95),
          vx: H * rnd(-0.06, 0.06),
          vy: -H * rnd(0.05, 0.2),
          fall: -H * 0.12,
          sway: rnd(0, TAU),
          life: rnd(700, 1500),
          age: 0,
          s: rnd(0.3, 0.75),
          pic: ember,
        });
      }
    }

    /* flames, licking out from under the meat */
    ug.globalCompositeOperation = "lighter";
    flames = flames.filter((q) => (q.age += dt) < q.life);
    for (const q of flames) {
      const f = q.age / q.life,
        r = q.r * (0.6 + 0.7 * f) * (1 - f * f * 0.5),
        pic = FIRE[f < 0.28 ? 0 : f < 0.62 ? 1 : 2];
      q.x += q.vx * s;
      q.y += q.vy * s;
      ug.save();
      ug.globalAlpha = (1 - f) * 0.62;
      ug.translate(q.x, q.y);
      ug.rotate(Math.atan2(q.vy, q.vx));
      ug.drawImage(pic.cv, -r * 1.1, -r * 0.55, r * 2.6, r * 1.1);
      ug.restore();
    }
    ug.globalCompositeOperation = "source-over";
    ug.globalAlpha = 1;

    /* smoke, sparks and the tongs, over everything */
    over.begin(t, dt);
    const g = over.g;
    drawPuffs(g, dt);
    const pose = leaving ? null : tongs(t);
    if (pose) drawTongs(g, pose);
    g.globalCompositeOperation = "lighter";
    bits = bits.filter((q) => (q.age += dt) < q.life);
    for (const q of bits) {
      const f = q.age / q.life;
      q.vy += q.fall * s;
      q.x +=
        (q.vx + (q.sway ? Math.sin(q.age / 190 + q.sway) * H * 0.06 : 0)) * s;
      q.y += q.vy * s;
      const r = H * 0.011 * q.s * (1.1 - 0.5 * f);
      g.globalAlpha = (1 - f) * (q.sway ? Math.min(1, f * 6) : 1);
      if (q.tail) {
        g.strokeStyle = "#ffb067";
        g.lineWidth = r * 0.34;
        g.beginPath();
        g.moveTo(q.x, q.y);
        g.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03);
        g.stroke();
      }
      g.drawImage(q.pic.cv, q.x - r, q.y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }
  function drawPuffs(g, dt) {
    const s = dt / 1000;
    puffs = puffs.filter((q) => (q.age += dt) < q.life);
    for (const q of puffs) {
      const f = q.age / q.life,
        r = H * 0.13 * q.size * (0.45 + 1.25 * easeOut(f));
      q.x += (q.vx + Math.sin(q.age / 300 + q.a) * H * 0.03) * s;
      q.y += q.vy * s * (1 - f * 0.4);
      g.save();
      g.globalAlpha = q.alpha * Math.min(1, f * 6) * (1 - f) ** 1.2;
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.drawImage(q.s.cv, -r, -r, r * 2, r * 2);
      g.restore();
    }
  }

  // The numbers leave: a last billow of smoke rolls up over the stove and hides it.
  root.smokeOff = (ms) => {
    leaving = 1;
    for (let i = 0; i < 26; i++) {
      const o = pick(P);
      puff(
        o.x + rnd(-0.7, 0.7) * w,
        o.y + rnd(-0.2, 1) * h,
        rnd(1.3, 2.4),
        rnd(0.6, 0.95),
        ms * rnd(0.75, 1.1),
      );
    }
    const from = clock,
      t0 = performance.now();
    let last = t0;
    const go = (now) => {
      if (!root.isConnected || now - t0 > ms) return;
      step(from + now - t0, Math.min(50, Math.max(0, now - last)));
      last = now;
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
  return { step };
}
