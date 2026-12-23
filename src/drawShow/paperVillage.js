// The paper-plane scenes, single (engine.js) and group (groupEngine.js): a snowy village in
// the evening where children at the attic windows throw paper planes, one for each winner.
// The camera goes up with the planes; each loops once, comes in close and opens fold by fold
// (paperPlane.js) into the letter it was made of, with the number written on it.
import {
  clamp,
  easeInOut,
  easeOut,
  fir,
  mixUp,
  paintGlow,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";
import { drawPlane, facing, foldable, route } from "./paperPlane.js";

/** A letter is this many times as wide as it is high. */
export const LETTER = 1.42;
const FLAT = TAU / 4;
const lerp = (a, b, q) => a + (b - a) * q;

/* ---------- the letter ---------- */

const BORDER = 0.036;
const WINE = "#8f4242",
  GREEN = "#3c6f5b";
// The written side: cream paper with an airmail edge and the marks of its folds.
function letterFront(g) {
  const L = LETTER,
    q = g.createLinearGradient(0, -0.5, L * 0.5, 0.5);
  q.addColorStop(0, "#fffaf0");
  q.addColorStop(1, "#f3e9d4");
  g.fillStyle = q;
  g.fillRect(0, -0.5, L, 1);
  // Slanted stripes round the edge.
  g.save();
  g.beginPath();
  g.rect(0, -0.5, L, 1);
  g.rect(BORDER, -0.5 + BORDER, L - BORDER * 2, 1 - BORDER * 2);
  g.clip("evenodd");
  const w = 0.052;
  for (let i = -24; i < L / w + 24; i++) {
    if (i % 2) continue;
    g.fillStyle = i % 4 ? GREEN : WINE;
    g.beginPath();
    g.moveTo(i * w, 0.5);
    g.lineTo((i + 1) * w, 0.5);
    g.lineTo((i + 1) * w + 0.5, -0.5);
    g.lineTo(i * w + 0.5, -0.5);
    g.fill();
  }
  g.restore();
  // Every crease shows as a fine line, light on one side.
  const mark = (x0, y0, x1, y1) => {
    for (const [c, d] of [
      ["#b39f7a55", 0],
      ["#ffffffb0", 0.004],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = 0.004;
      g.beginPath();
      g.moveTo(x0, y0 + d);
      g.lineTo(x1, y1 + d);
      g.stroke();
    }
  };
  mark(0, 0, L, 0);
  for (const m of [1, -1])
    for (const a of [(7.5 * TAU) / 360, TAU / 16, TAU / 8]) {
      const far = Math.min(L, 0.5 / Math.tan(a));
      mark(L - far, m * far * Math.tan(a), L, 0);
    }
}
// The outside: pale sage with a scatter of snowflakes.
function letterBack(g) {
  g.fillStyle = "#d5dfcd";
  g.fillRect(0, -0.5, LETTER, 1);
  g.strokeStyle = "#ffffffb8";
  g.lineCap = "round";
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6; j++)
      snowflake(
        g,
        0.09 + i * 0.16 + (j % 2) * 0.08,
        -0.42 + j * 0.17,
        (i + j) % 3 ? 0.022 : 0.036,
      );
}

/* ---------- the village ---------- */

const SNOW = "#edf2e8",
  SNOW_SHADE = "#b9cbbf";
const WALLS = [
  "#5d3f38",
  "#4a5d4c",
  "#6e5a42",
  "#4b4a56",
  "#5a4a3a",
  "#3f594f",
];

function paintFar(g, W, H) {
  const hill = (y, a, f, ph, c0, c1) => {
    const q = g.createLinearGradient(0, y - a, 0, H);
    q.addColorStop(0, c0);
    q.addColorStop(1, c1);
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, H);
    for (let i = 0; i <= 40; i++)
      g.lineTo(
        (i / 40) * W,
        y +
          Math.sin((i / 40) * f * TAU + ph) * a +
          Math.sin(i * 0.9 + ph) * a * 0.18,
      );
    g.lineTo(W, H);
    g.fill();
  };
  const tree = (x, y, h, c, snow) => {
    for (let i = 0; i < 4; i++) {
      const t = y - h + (i * h) / 4.6,
        w = h * (0.13 + i * 0.075);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x, t);
      g.lineTo(x + w, t + h * 0.36);
      g.quadraticCurveTo(x, t + h * 0.3, x - w, t + h * 0.36);
      g.fill();
      g.fillStyle = snow;
      g.beginPath();
      g.moveTo(x, t);
      g.lineTo(x - w * 0.75, t + h * 0.27);
      g.quadraticCurveTo(x - w * 0.3, t + h * 0.2, x + w * 0.12, t + h * 0.14);
      g.fill();
    }
  };
  hill(H * 0.66, H * 0.045, 1.2, 0.6, "#44705f", "#1d4437");
  for (let i = 0; i < 26; i++) {
    const x = ((i + rnd(0.1, 0.9)) / 26) * W;
    tree(x, H * rnd(0.7, 0.74), H * rnd(0.07, 0.12), "#234c3d", "#6d9584");
  }
  // The church, its windows lit.
  const x = W * 0.63,
    y = H * 0.75,
    u = H * 0.2;
  g.fillStyle = "#35574a";
  g.fillRect(x, y - u * 0.62, u * 0.95, u);
  g.fillStyle = "#3f6455";
  g.fillRect(x - u * 0.34, y - u * 1.02, u * 0.36, u * 1.4);
  g.fillStyle = "#c2d3c6";
  g.beginPath();
  g.moveTo(x - u * 0.02, y - u * 0.6);
  g.lineTo(x + u * 0.12, y - u);
  g.lineTo(x + u * 0.86, y - u);
  g.lineTo(x + u * 1.02, y - u * 0.6);
  g.fill();
  g.beginPath();
  g.moveTo(x - u * 0.41, y - u);
  g.lineTo(x - u * 0.16, y - u * 1.85);
  g.lineTo(x + u * 0.09, y - u);
  g.fill();
  g.fillStyle = "#8fab9c";
  g.beginPath();
  g.moveTo(x - u * 0.16, y - u * 1.85);
  g.lineTo(x + u * 0.09, y - u);
  g.lineTo(x - u * 0.12, y - u);
  g.fill();
  g.strokeStyle = "#e6d6a8";
  g.lineWidth = u * 0.028;
  g.beginPath();
  g.moveTo(x - u * 0.16, y - u * 1.84);
  g.lineTo(x - u * 0.16, y - u * 2.12);
  g.moveTo(x - u * 0.235, y - u * 2.02);
  g.lineTo(x - u * 0.085, y - u * 2.02);
  g.stroke();
  g.fillStyle = "#f0d594";
  for (const [a, b, w, h] of [
    [-0.16, -0.72, 0.1, 0.2],
    [0.2, -0.42, 0.1, 0.24],
    [0.47, -0.42, 0.1, 0.24],
    [0.74, -0.42, 0.1, 0.24],
  ]) {
    g.beginPath();
    g.roundRect(x + (a - w / 2) * u, y + b * u, w * u, h * u, [
      (w * u) / 2,
      (w * u) / 2,
      0,
      0,
    ]);
    g.fill();
  }
  hill(H * 0.79, H * 0.03, 1.7, 2.4, "#6c9584", "#2c5a49");
  for (let i = 0; i < 16; i++)
    tree(
      ((i + rnd(0, 1)) / 16) * W,
      H * rnd(0.84, 0.9),
      H * rnd(0.13, 0.2),
      "#1c4335",
      "#8fb0a1",
    );
}

// The window under the gable: a child stands in it when open.
const paneOf = (h) => ({ x: h.x, y: h.y, w: h.w * 0.34, h: h.w * 0.36 });

function litPane(g, x, y, w, h, glow, open) {
  g.save();
  g.globalAlpha = open ? 0.75 : 0.4;
  g.drawImage(glow.cv, x - w * 1.5, y - h * 1.4, w * 3, h * 2.8);
  g.restore();
  const box = (d) => {
    g.beginPath();
    g.roundRect(x - w / 2 - d, y - h / 2 - d, w + d * 2, h + d * 2, [
      w * 0.5,
      w * 0.5,
      0,
      0,
    ]);
  };
  g.fillStyle = "#2f211a";
  box(w * 0.08);
  g.fill();
  const q = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  q.addColorStop(0, "#c98f4c");
  q.addColorStop(1, "#f5d899");
  g.fillStyle = q;
  box(0);
  g.fill();
  if (!open) {
    g.strokeStyle = "#3b2a20";
    g.lineWidth = w * 0.06;
    g.beginPath();
    g.moveTo(x, y - h / 2);
    g.lineTo(x, y + h / 2);
    g.moveTo(x - w / 2, y + h * 0.06);
    g.lineTo(x + w / 2, y + h * 0.06);
    g.stroke();
  }
}

function paintHouse(g, h, H, glow) {
  const { x, w } = h,
    eave = h.y + w * 0.26,
    apex = h.y - w * 0.47,
    half = w * 0.44,
    wall = g.createLinearGradient(x - half, 0, x + half, 0);
  wall.addColorStop(0, h.wall);
  wall.addColorStop(1, "#1f2f28");
  /* chimney */
  const cx = x + h.side * w * 0.26;
  g.fillStyle = "#4a332c";
  g.fillRect(cx - w * 0.055, apex + w * 0.05, w * 0.11, w * 0.32);
  g.fillStyle = SNOW;
  g.beginPath();
  g.roundRect(cx - w * 0.075, apex + w * 0.015, w * 0.15, w * 0.06, w * 0.03);
  g.fill();
  /* front */
  g.fillStyle = wall;
  g.beginPath();
  g.moveTo(x, apex + w * 0.05);
  g.lineTo(x + half, eave);
  g.lineTo(x + half, H * 1.1);
  g.lineTo(x - half, H * 1.1);
  g.lineTo(x - half, eave);
  g.fill();
  g.strokeStyle = "#2a1d17";
  g.lineWidth = w * 0.028;
  g.beginPath();
  g.moveTo(x - half, eave + w * 0.03);
  g.lineTo(x + half, eave + w * 0.03);
  for (const m of [-1, 1]) {
    g.moveTo(x + m * w * 0.3, eave);
    g.lineTo(x + m * w * 0.2, h.y - w * 0.1);
    g.moveTo(x + m * half * 0.97, eave);
    g.lineTo(x + m * half * 0.97, H * 1.1);
  }
  g.stroke();
  /* windows below, and a string of small lights along the beam */
  for (const m of [-1, 1])
    litPane(g, x + m * w * 0.21, eave + w * 0.28, w * 0.17, w * 0.24, glow);
  g.strokeStyle = "#17251f";
  g.lineWidth = w * 0.008;
  g.beginPath();
  const bulbs = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24,
      by = eave + w * 0.05 + Math.abs(Math.sin(u * Math.PI * 3)) * w * 0.045;
    g.lineTo(x + (u * 2 - 1) * half, by);
    if (i % 2) bulbs.push([x + (u * 2 - 1) * half, by + w * 0.012]);
  }
  g.stroke();
  bulbs.forEach(([bx, by], i) => {
    g.fillStyle = ["#fbe9b9", "#a9cdb8", "#d99a92"][i % 3];
    g.beginPath();
    g.arc(bx, by, w * 0.013, 0, TAU);
    g.fill();
  });
  /* the window under the gable, its shutters and its snowy sill */
  const p = paneOf(h);
  litPane(g, p.x, p.y, p.w, p.h, glow, h.open);
  if (h.open)
    for (const m of [-1, 1]) {
      const sx = p.x + m * p.w * 0.73;
      g.fillStyle = "#35604f";
      g.beginPath();
      g.roundRect(
        sx - p.w * 0.15,
        p.y - p.h * 0.36,
        p.w * 0.3,
        p.h * 0.88,
        p.w * 0.04,
      );
      g.fill();
      g.strokeStyle = "#224438";
      g.lineWidth = p.w * 0.03;
      g.beginPath();
      for (let i = 1; i < 6; i++) {
        g.moveTo(sx - p.w * 0.1, p.y - p.h * 0.36 + (i * p.h * 0.88) / 6);
        g.lineTo(sx + p.w * 0.1, p.y - p.h * 0.36 + (i * p.h * 0.88) / 6);
      }
      g.stroke();
    }
  /* roof: a dark edge under a thick, uneven coat of snow */
  const ex = half + w * 0.09,
    ey = eave + w * 0.085;
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = "#2b1e18";
  g.lineWidth = w * 0.06;
  g.beginPath();
  g.moveTo(x - ex, ey);
  g.lineTo(x, apex + w * 0.03);
  g.lineTo(x + ex, ey);
  g.stroke();
  for (const [c, d, t] of [
    [SNOW_SHADE, 0.012, 0.085],
    [SNOW, -0.012, 0.07],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w * t;
    g.beginPath();
    g.moveTo(x - ex, ey + w * (d - 0.035));
    g.lineTo(x, apex + w * (d - 0.01));
    g.lineTo(x + ex, ey + w * (d - 0.035));
    g.stroke();
  }
  // Icicles under the eaves.
  g.fillStyle = "#dfeae3cc";
  for (const m of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const u = 0.45 + i * 0.1,
        ix = x + m * ex * u,
        iy = lerp(apex, ey, u) + w * 0.03,
        l = w * (0.03 + ((i * 7) % 5) * 0.012);
      g.beginPath();
      g.moveTo(ix - w * 0.012, iy);
      g.lineTo(ix + w * 0.012, iy);
      g.lineTo(ix, iy + l);
      g.fill();
    }
}

function paintSill(g, h) {
  const p = paneOf(h),
    y = p.y + p.h * 0.5;
  g.fillStyle = "#3a2a21";
  g.fillRect(p.x - p.w * 0.66, y, p.w * 1.32, p.h * 0.1);
  g.fillStyle = SNOW;
  g.beginPath();
  g.roundRect(
    p.x - p.w * 0.68,
    y - p.h * 0.07,
    p.w * 1.36,
    p.h * 0.12,
    p.h * 0.06,
  );
  g.fill();
  fir(g, p.x - p.w * 0.5, y + p.h * 0.1, p.w * 0.34, 0.25);
  fir(g, p.x + p.w * 0.5, y + p.h * 0.1, p.w * 0.34, Math.PI - 0.25);
}

/* ---------- a child at the window ---------- */

const KIDS = [
  {
    skin: "#eac3a0",
    hair: "#4b2f20",
    hat: "#e9e1cc",
    cuff: "#4c7f6a",
    knit: "#8c4a48",
  },
  {
    skin: "#d9a67c",
    hair: "#2a1c16",
    hat: "#4c7f6a",
    cuff: "#e9e1cc",
    knit: "#5b6b86",
  },
  {
    skin: "#f0cfb0",
    hair: "#7a4a28",
    hat: "#8c4a48",
    cuff: "#e9e1cc",
    knit: "#4c7f6a",
  },
  {
    skin: "#c08a62",
    hair: "#1f1512",
    hat: "#5b6b86",
    cuff: "#e9e1cc",
    knit: "#76557a",
  },
  {
    skin: "#e6b890",
    hair: "#3a2418",
    hat: "#76557a",
    cuff: "#e9e1cc",
    knit: "#7a8a5a",
  },
];
// Where the hand is, r being the size of the head and m the side the child throws to.
const reach = (p, r, m, a) => [
  p.x + m * r * 1.05 + m * Math.cos(a) * r * 1.9,
  p.y + p.h * 0.36 + Math.sin(a) * r * 1.9,
];
function drawKid(g, p, kid, m, a, lean) {
  const r = p.w * 0.235,
    x = p.x - m * r * 0.45 + m * lean * r * 0.45,
    y = p.y + p.h * 0.02;
  g.save();
  g.beginPath();
  g.rect(p.x - p.w * 3, p.y - p.h * 3, p.w * 6, p.h * 3.47);
  g.clip();
  g.lineCap = "round";
  // Jumper.
  g.fillStyle = kid.knit;
  g.beginPath();
  g.moveTo(x - r * 1.2, p.y + p.h);
  g.quadraticCurveTo(x - r * 1.25, y + r * 1, x, y + r * 0.85);
  g.quadraticCurveTo(x + r * 1.25, y + r * 1, x + r * 1.2, p.y + p.h);
  g.fill();
  // Hair, face, cheeks.
  g.fillStyle = kid.hair;
  g.beginPath();
  g.arc(x, y + r * 0.1, r * 1.06, 0, TAU);
  g.fill();
  g.fillStyle = kid.skin;
  g.beginPath();
  g.arc(x + m * r * 0.08, y + r * 0.16, r * 0.92, 0, TAU);
  g.fill();
  g.fillStyle = "#d9837455";
  for (const e of [-1, 1]) {
    g.beginPath();
    g.arc(x + m * r * 0.18 + e * r * 0.5, y + r * 0.42, r * 0.19, 0, TAU);
    g.fill();
  }
  g.fillStyle = "#2a1a14";
  for (const e of [-1, 1]) {
    g.beginPath();
    g.ellipse(
      x + m * r * 0.2 + e * r * 0.33,
      y + r * 0.14,
      r * 0.085,
      r * 0.13,
      0,
      0,
      TAU,
    );
    g.fill();
  }
  g.fillStyle = "#7c2f2a";
  g.beginPath();
  g.arc(x + m * r * 0.2, y + r * 0.42, r * 0.22, 0, Math.PI);
  g.fill();
  // Bobble hat.
  g.fillStyle = kid.hat;
  g.beginPath();
  g.arc(x, y - r * 0.12, r * 1.04, Math.PI, 0);
  g.fill();
  g.beginPath();
  g.arc(x - m * r * 0.12, y - r * 1.22, r * 0.3, 0, TAU);
  g.fill();
  g.fillStyle = kid.cuff;
  g.beginPath();
  g.roundRect(x - r * 1.12, y - r * 0.36, r * 2.24, r * 0.4, r * 0.18);
  g.fill();
  g.restore();
  // The throwing arm, out over the sill.
  const s = [p.x + m * r * 1.05, p.y + p.h * 0.36],
    [hx, hy] = reach(p, r, m, a);
  g.lineCap = "round";
  g.strokeStyle = "#0002";
  g.lineWidth = r * 0.78;
  g.beginPath();
  g.moveTo(s[0], s[1] + r * 0.06);
  g.lineTo(lerp(s[0], hx, 0.82), lerp(s[1], hy, 0.82) + r * 0.06);
  g.stroke();
  g.strokeStyle = kid.knit;
  g.lineWidth = r * 0.66;
  g.beginPath();
  g.moveTo(...s);
  g.lineTo(lerp(s[0], hx, 0.82), lerp(s[1], hy, 0.82));
  g.stroke();
  g.fillStyle = kid.cuff;
  g.beginPath();
  g.arc(hx, hy, r * 0.42, 0, TAU);
  g.fill();
}

/* ---------- the scene ---------- */

const BACK = -1.85, // the arm drawn back
  OUT = -0.62; // and thrown forward

/**
 * letters: for each number { x, y, the middle of its letter when open; s, its height; go: when
 * its plane is thrown; near: when it has come in close; open: when it lies open;
 * card(el): puts the number in el }. climb: how far the village sinks as the camera follows.
 */
export function paperVillage({
  root,
  W,
  H,
  D,
  letters,
  climb = 0.5,
  passing = 0,
}) {
  const { still, live } = stage(root, W, H),
    far = still(),
    near = still(),
    base = live(),
    inks = document.createElement("div"),
    over = live();
  inks.className = "pv-inks";
  over.cv.before(inks);
  for (const l of [far, near]) l.cv.style.willChange = "transform";

  /* houses: one for each plane among the others */
  const n = letters.length,
    count = Math.max(n, Math.round(W / (H * 0.44))),
    w = Math.min(H * 0.5, (W / count) * 1.02),
    glow = paintGlow(H * 0.1, "255,214,140", 1),
    walls = mixUp([...WALLS]),
    spots = mixUp(Array.from({ length: count }, (_, i) => i)),
    // A house at the very edge would throw its plane off the stage.
    chosen = (
      count - 2 >= n ? spots.filter((i) => i && i < count - 1) : spots
    ).slice(0, n),
    houses = Array.from({ length: count }, (_, i) => ({
      x: ((i + 0.5) / count) * W + rnd(-0.02, 0.02) * H,
      y: H * (0.7 + (i % 2 ? 0.045 : -0.02) + rnd(-0.015, 0.015)),
      w: w * rnd(0.94, 1.04),
      side: i % 3 ? 1 : -1,
      wall: walls[i % walls.length],
      open: chosen.includes(i),
    }));
  paintFar(far.g, W, H);
  houses.forEach((h) => paintHouse(near.g, h, H, glow));
  houses.forEach((h) => h.open && paintSill(near.g, h));

  /* the planes */
  const paper = foldable({
    L: LETTER,
    front: letterFront,
    back: letterBack,
    r: 0.012,
    q: Math.min(
      720,
      Math.max(...letters.map((l) => l.s)) * Math.min(devicePixelRatio || 1, 2),
    ),
  });
  // Each comes in from its own side and at its own slant.
  const first = Math.random() < 0.5 ? 1 : -1,
    slants = mixUp([0.04, -0.3, 0.32, -0.12, 0.2]),
    kids = mixUp([...KIDS]);
  const T0 = Math.min(...letters.map((l) => l.go)),
    T1 = Math.max(...letters.map((l) => l.near)),
    cam = (t) => easeInOut(clamp((t - T0) / (T1 - T0), 0, 1)),
    sink = (t) => cam(t) * climb * H;
  const planes = letters.map((l, i) => {
    const house = houses[chosen[i]],
      p = paneOf(house),
      r = p.w * 0.235,
      m = n === 1 ? (house.x < W / 2 ? 1 : -1) : i % 2 ? -first : first,
      side = house.x < W * 0.14 ? 1 : house.x > W * 0.86 ? -1 : m,
      out = reach(p, r, side, OUT),
      // The loop, its size, and where it is flown before the plane turns in to its place.
      R = Math.min(H * 0.16, W * 0.12) * rnd(0.94, 1.08),
      a = slants[i % slants.length] * (n === 1 ? 0.5 : 1),
      at = (dx, dy) => [
        l.x - m * (dx * Math.cos(a) + dy * Math.sin(a)),
        l.y + dy * Math.cos(a) - dx * Math.sin(a),
      ],
      c = [l.s * LETTER * 0.36 + R * 0.7, -R * 0.75],
      ring = [0.62, 0.1, -0.5, -1.05, -1.6, -2.2, -2.85, -3.5, -4.1, -4.7].map(
        (q) => at(c[0] - Math.cos(q) * R, c[1] + Math.sin(q) * R),
      ),
      way = route([
        out,
        [out[0] + side * H * 0.12, out[1] - H * 0.09],
        ...ring,
        at(l.s * 0.34, l.s * 0.03),
        [l.x, l.y],
      ]);
    const level = m > 0 ? 0 : Math.PI,
      el = document.createElement("div");
    el.className = "pv-letter";
    el.style.cssText = `width:${l.s * LETTER}px;height:${l.s}px;font-size:${l.s}px;opacity:0`;
    const hi = document.createElement("p");
    hi.textContent = "Merry Christmas";
    el.append(hi);
    inks.append(el);
    l.card(el);
    return {
      ...l,
      m,
      side,
      p,
      r,
      el,
      way,
      kid: kids[i % kids.length],
      // Level, by the shorter way round from the heading it arrives with.
      turnIn: level + TAU * Math.round((way.end - level) / TAU),
      sway: rnd(0, TAU),
    };
  });

  /* snow in the air, falling faster as the camera climbs */
  const flakes = Array.from({ length: 46 }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      d: rnd(0.35, 1),
      ph: rnd(0, TAU),
    })),
    fleck = paintGlow(H * 0.01, "240,248,244", 2),
    shade = softShade(H * 0.4);

  // Others far off, on their way to somebody else.
  const others = Array.from({ length: passing }, (_, i) => ({
    m: i % 2 ? 1 : -1,
    y: H * (0.1 + 0.8 * ((i * 0.618) % 1)),
    s: H * rnd(0.045, 0.075),
    from: T0 + (D - T0) * (0.12 + (0.62 * i) / Math.max(1, passing)),
    ms: rnd(1900, 2500),
    ph: rnd(0, TAU),
  }));
  const drawOthers = (g, t, down) => {
    for (const o of others) {
      const q = (t - o.from) / o.ms;
      if (q <= 0 || q >= 1.1) continue;
      const at = (v) => [
        o.m > 0 ? lerp(-0.06, 1.06, v) * W : lerp(1.06, -0.06, v) * W,
        o.y + Math.sin(v * 5 + o.ph) * H * 0.05 - v * H * 0.06 + down * 0.05,
      ];
      const [x, y] = at(q),
        [x2, y2] = at(q + 0.01);
      g.save();
      g.globalAlpha = 0.6;
      g.strokeStyle = "rgba(255,246,221,.45)";
      g.lineWidth = H * 0.003;
      g.setLineDash([H * 0.012, H * 0.012]);
      g.beginPath();
      for (let i = 0; i <= 10; i++) g.lineTo(...at(q - 0.02 - i * 0.014));
      g.stroke();
      g.setLineDash([]);
      drawPlane(g, g, paper, {
        x,
        y,
        s: o.s,
        pose: facing({
          heading: Math.atan2(y2 - y, x2 - x),
          m: o.m,
          tilt: 0.62 + 0.12 * Math.sin(q * 9 + o.ph),
        }),
        open: 0,
      });
      g.restore();
    }
  };

  const armOf = (o, t) => {
    const back = o.go - Math.min(D * 0.12, 260);
    if (t < back) return -1.1 + 0.12 * Math.sin(t / 90 + o.sway);
    if (t < o.go) {
      const q = (t - back) / (o.go - back);
      return q < 0.55
        ? lerp(-1.1, BACK, easeOut(q / 0.55))
        : lerp(BACK, OUT, ((q - 0.55) / 0.45) ** 2);
    }
    // Waving after it.
    return lerp(
      OUT,
      -1.25 + 0.4 * Math.sin((t - o.go) / 75),
      clamp((t - o.go) / 220, 0, 1),
    );
  };
  const along = (o, t) =>
    1 - (1 - clamp((t - o.go) / (o.near - o.go), 0, 1)) ** 1.55;

  function step(t, dt) {
    const down = sink(t);
    near.cv.style.transform = `translate3d(0,${down}px,0)`;
    far.cv.style.transform = `translate3d(0,${down * 0.52}px,0)`;
    base.begin(t, dt);
    over.begin(t, dt);
    const g = base.g,
      up = over.g;

    for (const f of flakes) {
      const y =
          (((f.y + (t * H * 0.00007 + down * 1.3) * f.d) % (H * 1.04)) +
            H * 1.04) %
          (H * 1.04),
        s = H * 0.009 * f.d;
      g.globalAlpha = 0.25 + 0.5 * f.d;
      g.drawImage(
        fleck.cv,
        f.x + Math.sin(t / 420 + f.ph) * H * 0.012 - s,
        y - s - H * 0.02,
        s * 2,
        s * 2,
      );
    }
    g.globalAlpha = 1;
    drawOthers(g, t, down);

    for (const o of planes) {
      const arm = armOf(o, t);
      if (o.p.y - o.p.h * 2 + down < H) {
        g.save();
        g.translate(0, down);
        drawKid(
          g,
          o.p,
          o.kid,
          o.side,
          arm,
          clamp((arm - BACK) / (OUT - BACK), 0, 1),
        );
        g.restore();
      }
      if (t < o.go) {
        // Held by its keel, nose to the way it will go.
        const [hx, hy] = reach(o.p, o.r, o.side, arm);
        drawPlane(up, up, paper, {
          x: hx + o.side * o.r * 1.05,
          y: hy - o.r * 0.5 + down,
          s: o.r * 3,
          pose: facing({
            heading: o.side > 0 ? -0.35 : Math.PI + 0.35,
            m: o.side,
            tilt: 0.45,
          }),
          open: 0,
        });
        continue;
      }
      if (t < o.open) wake(g, o, t, down);
      const q = clamp((t - o.go) / (o.near - o.go), 0, 1),
        at = o.way.at(along(o, t)),
        close = clamp((t - o.near) / (o.open - o.near), 0, 1),
        k = easeInOut(clamp(close * 1.5, 0, 1)),
        // Keel, long edges, corners: one after another, each with a small rest.
        fold = [
          [0, 0.4],
          [0.36, 0.7],
          [0.7, 1],
        ].map(([a, b]) => easeInOut(clamp((close - a) / (b - a), 0, 1))),
        open = fold[0] < 1 ? fold[0] : fold[1] < 1 ? 1 + fold[1] : 2 + fold[2],
        // The open sheet sways a little on the air before it lies still.
        rest = clamp((t - o.near) / Math.max(1, D * 0.985 - o.near), 0, 1),
        sway =
          Math.sin(rest * 7 + 0.6) * (1 - rest) ** 1.5 * Math.min(1, close * 3),
        // Where the flight points and how it banks: over on its side through the loop.
        side = o.side === o.m ? 0 : 1 - clamp(q * 5, 0, 1),
        heading = lerp(at.heading, o.turnIn, k) + sway * 0.05,
        s = lerp(lerp(o.r * 3, o.s * 0.66, easeInOut(q)), o.s, k),
        x = at.x,
        y =
          at.y +
          // The path is laid out on the stage; at the window it still moves with the houses.
          down * (1 - easeOut(clamp(q * 2.2, 0, 1))) -
          Math.sin(Math.PI * close) * o.s * 0.05;
      const pose = facing({
        heading,
        m: side > 0.5 ? o.side : o.m,
        tilt: lerp(0.62 + 0.26 * Math.sin(q * TAU), FLAT, k) + sway * 0.2,
        toward: 0.34 * Math.sin(Math.PI * q) * (1 - k),
        roll: (1 - k) * 0.22 * Math.sin(q * 9 + o.sway) * q,
      });
      if (fold[2] > 0) {
        // The shade of the paper on the air behind it, as it opens.
        g.globalAlpha = fold[2] ** 2 * 0.8;
        g.drawImage(
          shade.cv,
          x - s * LETTER * 0.62,
          y - s * 0.56,
          s * LETTER * 1.24,
          s * 1.24,
        );
        g.globalAlpha = 1;
      }
      drawPlane(up, g, paper, { x, y, s, pose, open });
      const { ex, ey } = pose,
        z = (s / o.s) * o.m;
      o.el.style.opacity = clamp((open - 1.3) / 0.7, 0, 1);
      o.el.style.transform =
        rest >= 1 && open >= 3
          ? `translate(${o.x}px,${o.y}px) translate(-50%,-50%)`
          : `translate(${x}px,${y}px) matrix(${ex[0] * z},${ex[1] * z},${ey[0] * z},${ey[1] * z},0,0) translate(-50%,-50%)`;
    }
  }

  // The way it came, in fine dashes that fade behind it.
  function wake(g, o, t, down) {
    const gone = clamp((t - o.near) / 260, 0, 1);
    if (gone >= 1) return;
    g.lineCap = "round";
    let last = null;
    for (let i = 0; i <= 90; i++) {
      const u = Math.max(0, along(o, t) - (i / 90) * ((H * 1.05) / o.way.len)),
        at = o.way.at(u),
        d = u * o.way.len;
      if (u <= 0) break;
      const on = (d / (H * 0.034)) % 1 < 0.56,
        lag = (i / 90) * H * 0.05 * cam(t);
      const pt = [at.x, at.y + lag];
      if (last && on && i > 7) {
        g.strokeStyle = `rgba(255,246,221,${0.62 * (1 - i / 90) * (1 - gone)})`;
        g.lineWidth = H * 0.0065 * (1 - (i / 90) * 0.5);
        g.beginPath();
        g.moveTo(...last);
        g.lineTo(...pt);
        g.stroke();
      }
      last = pt;
    }
  }

  // For what follows (paperMail.js): the paper itself, and the way out of the scene.
  root.paperRig = {
    art: paper.flat.front,
    leave(ms) {
      for (const e of [base.cv, over.cv, inks]) e.style.visibility = "hidden";
      const opts = {
        duration: ms,
        easing: "cubic-bezier(.4,0,.7,1)",
        fill: "forwards",
      };
      [near, far].forEach((l, i) =>
        l.cv.animate(
          [
            { transform: l.cv.style.transform },
            {
              transform: `translate3d(0,${(climb * (i ? 0.52 : 1) + (i ? 0.22 : 0.4)) * H}px,0)`,
            },
          ],
          opts,
        ),
      );
      root.animate([{ opacity: 1 }, { opacity: 0 }], opts);
    },
  };
  return { step };
}

function softShade(h) {
  const s = sheet(LETTER * 1.24 * h, 1.24 * h, 0.5);
  s.g.shadowColor = "#04140fb0";
  s.g.shadowBlur = h * 0.035;
  s.g.shadowOffsetY = h * 0.012;
  s.g.fillStyle = "#04140f";
  s.g.fillRect(LETTER * 0.12 * h, 0.06 * h, LETTER * h, h);
  return s;
}
