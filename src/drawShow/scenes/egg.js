// The boiled egg: a speckled shell in a brass egg cup. A silver spoon taps it three times, the
// cracks run a little further each time until warm light shows through them, the top falls away
// in the very pieces the cracks have drawn, and the number rises out of the shell.
import { clamp, easeOut, flying, paintGlow, rnd, TAU } from "../paintKit.js";
import {
  CREAM,
  disc,
  easeBack,
  groundShadow,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const BRASS_ROUND = [
  [0, "#33240d"],
  [0.07, "#8a6a35"],
  [0.18, "#f1e2b8"],
  [0.25, "#fff8df"],
  [0.33, "#c8a766"],
  [0.52, "#8d6c36"],
  [0.74, "#4d3716"],
  [0.87, "#a3834a"],
  [0.95, "#d3b77c"],
  [1, "#4d3716"],
];

/** Half the width of the egg at y (-1 the top, 1 the bottom), for a half width of 1. */
export const eggHalf = (y) =>
  Math.sqrt(Math.max(0, 1 - y * y)) * (1 + 0.13 * y);

/** The outline from y0 on one side over the top (or under the bottom) to the other side. */
const arcPts = (A, B, y0, dir, n = 40) => {
  const a0 = Math.acos(-y0 * dir),
    out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 * (1 - (2 * i) / n),
      y = -Math.cos(a) * dir;
    out.push([Math.sign(a) * eggHalf(y) * A, y * B]);
  }
  return out;
};

function paintShell(A, B, k) {
  return pic(A * 2.4, B * 2.2, A * 1.2, B * 1.1, k, (g) => {
    poly(g, arcPts(A, B, 0.9999, 1, 90));
    g.save();
    g.clip();
    g.fillStyle = rad(
      g,
      -A * 0.36,
      -B * 0.42,
      A * 0.05,
      A * 0.05,
      0,
      B * 1.12,
      [
        [0, "#fffdf6"],
        [0.32, "#f8eedb"],
        [0.62, "#e2cfb0"],
        [0.86, "#b39a78"],
        [1, "#8b7355"],
      ],
    );
    g.fillRect(-A * 1.2, -B * 1.1, A * 2.4, B * 2.2);
    // Light coming back from below on the shaded side.
    g.fillStyle = rad(
      g,
      -A * 0.25,
      -B * 0.2,
      B * 0.78,
      -A * 0.1,
      -B * 0.1,
      B * 1.2,
      [
        [0, "rgba(232,208,160,0)"],
        [1, "rgba(238,214,166,.75)"],
      ],
    );
    g.fillRect(-A * 1.2, -B * 1.1, A * 2.4, B * 2.2);
    // Speckles: mostly pinpricks, a few larger, closer together and flatter near the edge.
    for (let i = 0; i < 330; i++) {
      const y = Math.sin(rnd(-1.5, 1.5)),
        a = rnd(-1.5, 1.5),
        s = B * (Math.random() < 0.12 ? rnd(0.008, 0.017) : rnd(0.002, 0.007));
      g.fillStyle = `rgba(${i % 3 ? "122,86,56" : "92,70,58"},${rnd(0.22, 0.62)})`;
      disc(
        g,
        Math.sin(a) * eggHalf(y) * A,
        y * B,
        s * (0.3 + 0.7 * Math.cos(a)),
        s * rnd(0.7, 1.1),
        rnd(-0.3, 0.3),
      );
      g.fill();
    }
    // The dull sheen of a shell, with the window in it.
    g.fillStyle = rad(
      g,
      -A * 0.42,
      -B * 0.5,
      0,
      -A * 0.42,
      -B * 0.5,
      A * 0.55,
      [
        [0, "rgba(255,255,255,.8)"],
        [0.35, "rgba(255,255,255,.32)"],
        [1, "rgba(255,255,255,0)"],
      ],
    );
    g.fillRect(-A * 1.2, -B * 1.1, A * 2.4, B * 2.2);
    g.save();
    g.translate(-A * 0.44, -B * 0.52);
    g.rotate(-0.52);
    g.fillStyle = "rgba(255,255,255,.75)";
    disc(g, 0, 0, A * 0.085, B * 0.13, 0.15);
    g.fill();
    g.restore();
    g.restore();
  });
}

/** Turned brass: each row of it is the same strip of reflections, as wide as the cup there. */
function paintCup(A, H, k) {
  const strip = pic(256, 1, 0, 0, 1, (g) => {
    g.fillStyle = lin(g, 0, 0, 256, 0, BRASS_ROUND);
    g.fillRect(0, 0, 256, 1);
  });
  const h = H * 0.27,
    // The bowl, the stem with its knop, and the foot.
    half = (v) =>
      A *
      (v < 0.05
        ? 1.02 - 0.03 * smooth(v / 0.05)
        : v < 0.56
          ? 0.17 + 0.82 * (1 - ((v - 0.05) / 0.51) ** 2.1) ** 0.62
          : v < 0.8
            ? 0.17 + 0.11 * Math.exp(-(((v - 0.685) / 0.03) ** 2))
            : v < 0.955
              ? lerp(0.17, 0.76, smooth((v - 0.8) / 0.155) ** 1.25)
              : 0.76);
  return pic(A * 2.3, h * 1.3, A * 1.15, h * 0.15, k, (g) => {
    const sag = (x) => (x / A) * H * 0.036;
    // Drawn as nested ellipses from the foot up, so every edge is round.
    for (let y = h; y >= 0; y -= 0.6 / k) {
      const x = half(y / h);
      g.save();
      g.beginPath();
      g.ellipse(0, y, x, sag(x), 0, 0, TAU);
      g.clip();
      g.drawImage(strip.cv, -x, y - sag(x), x * 2, sag(x) * 2 + 1);
      g.restore();
    }
    // Tops face the light, undersides fall into shade.
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = lin(g, 0, 0, 0, h * 1.12, [
      [0.02, "rgba(255,246,214,.22)"],
      [0.12, "rgba(255,246,214,0)"],
      [0.3, "rgba(40,24,6,.06)"],
      [0.54, "rgba(34,20,4,.62)"],
      [0.62, "rgba(34,20,4,.1)"],
      [0.7, "rgba(34,20,4,.5)"],
      [0.78, "rgba(255,246,214,.16)"],
      [0.88, "rgba(255,246,214,.24)"],
      [0.93, "rgba(34,20,4,.15)"],
      [1, "rgba(34,20,4,.6)"],
    ]);
    g.fillRect(-A * 1.15, -h * 0.15, A * 2.3, h * 1.3);
    // A row of beads chased round the bowl under the rim.
    const y = h * 0.13;
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI,
        x = -Math.cos(a) * A * 0.955,
        yy = y + Math.sin(a) * H * 0.034,
        s = H * 0.0062;
      g.fillStyle = rad(g, x - s * 0.4, yy - s * 0.4, 0, x, yy, s, [
        [0, "#fff6d6"],
        [0.5, "#b8975a"],
        [1, "#4d3716"],
      ]);
      disc(g, x, yy, s * (0.35 + 0.65 * Math.sin(a)), s);
      g.fill();
    }
    g.strokeStyle = "rgba(60,40,12,.55)";
    g.lineWidth = Math.max(0.7, H * 0.0014);
    for (const o of [-0.012, 0.012]) {
      g.beginPath();
      g.ellipse(0, y + o * H, A * 0.96, H * 0.034, 0, 0.04, Math.PI - 0.04);
      g.stroke();
    }
    // Open at the top, where the egg goes in; the shade it lies in there falls on the shell.
    g.globalCompositeOperation = "destination-out";
    disc(g, 0, 0, A * 0.965, H * 0.0325);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.fillStyle = lin(g, 0, -H * 0.012, 0, H * 0.0325, [
      [0, "rgba(58,34,8,0)"],
      [1, "rgba(58,34,8,.62)"],
    ]);
    g.fill();
    g.strokeStyle = lin(g, -A, 0, A, 0, BRASS_ROUND);
    g.lineWidth = H * 0.007;
    g.beginPath();
    g.ellipse(0, 0, A * 0.985, H * 0.0345, 0, -0.12, Math.PI + 0.12);
    g.stroke();
  });
}

/** The spoon, seen from its back, lying to the left of the end of its handle. */
function paintSpoon(L, H, k) {
  const bx = H * 0.082,
    by = H * 0.052;
  return pic(L + bx * 3, by * 4, L + bx * 1.8, by * 2, k, (g) => {
    const body = new Path2D();
    body.moveTo(-L - bx, 0);
    body.bezierCurveTo(
      -L - bx,
      -by * 0.95,
      -L - bx * 0.2,
      -by * 1.12,
      -L + bx * 0.35,
      -by * 0.85,
    );
    body.bezierCurveTo(
      -L + bx * 0.85,
      -by * 0.6,
      -L + bx * 0.95,
      -by * 0.17,
      -L + bx * 1.45,
      -by * 0.15,
    );
    body.bezierCurveTo(
      -L * 0.55,
      -by * 0.13,
      -L * 0.3,
      -by * 0.2,
      -L * 0.13,
      -by * 0.34,
    );
    body.bezierCurveTo(-L * 0.05, -by * 0.42, 0, -by * 0.28, bx * 0.08, 0);
    body.bezierCurveTo(
      0,
      by * 0.28,
      -L * 0.05,
      by * 0.42,
      -L * 0.13,
      by * 0.34,
    );
    body.bezierCurveTo(
      -L * 0.3,
      by * 0.2,
      -L * 0.55,
      by * 0.13,
      -L + bx * 1.45,
      by * 0.15,
    );
    body.bezierCurveTo(
      -L + bx * 0.95,
      by * 0.17,
      -L + bx * 0.85,
      by * 0.6,
      -L + bx * 0.35,
      by * 0.85,
    );
    body.bezierCurveTo(
      -L - bx * 0.2,
      by * 1.12,
      -L - bx,
      by * 0.95,
      -L - bx,
      0,
    );
    g.save();
    g.clip(body);
    g.fillStyle = lin(g, 0, -by * 0.42, 0, by * 0.42, [
      [0, "#f5f8f7"],
      [0.3, "#c3cdcb"],
      [0.48, "#5f6f6c"],
      [0.62, "#93a19e"],
      [0.85, "#eef3f1"],
      [1, "#7d8b88"],
    ]);
    g.fillRect(-L - bx * 2, -by * 2, L + bx * 3, by * 4);
    // The bowl bulges towards us: bright sky above, the dark room, light from below.
    g.save();
    disc(g, -L, 0, bx * 1.06, by * 1.06);
    g.clip();
    g.fillStyle = lin(g, 0, -by, 0, by, [
      [0, "#dfe7e4"],
      [0.22, "#fbfdfc"],
      [0.46, "#a9b8b4"],
      [0.6, "#3f5650"],
      [0.72, "#6b807a"],
      [0.9, "#dbe5e1"],
      [1, "#8b9a96"],
    ]);
    g.fillRect(-L - bx * 1.2, -by * 1.2, bx * 2.5, by * 2.4);
    g.fillStyle = "rgba(34,62,54,.55)";
    g.beginPath();
    g.moveTo(-L - bx, by * 0.1);
    g.quadraticCurveTo(-L, by * 0.62, -L + bx, by * 0.05);
    g.quadraticCurveTo(-L, by * 0.3, -L - bx, by * 0.1);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.95)";
    disc(g, -L - bx * 0.32, -by * 0.48, bx * 0.3, by * 0.13, -0.18);
    g.fill();
    g.fillStyle = rad(g, -L, 0, by * 0.5, -L, 0, bx * 1.05, [
      [0, "rgba(20,40,36,0)"],
      [0.75, "rgba(20,40,36,0)"],
      [1, "rgba(20,40,36,.5)"],
    ]);
    g.fillRect(-L - bx * 1.2, -by * 1.2, bx * 2.5, by * 2.4);
    g.restore();
    // A thread and a sprig engraved at the end of the handle.
    g.strokeStyle = "rgba(54,72,68,.7)";
    g.lineWidth = Math.max(0.7, by * 0.03);
    g.beginPath();
    g.moveTo(-L * 0.42, 0);
    g.bezierCurveTo(
      -L * 0.25,
      -by * 0.05,
      -L * 0.17,
      -by * 0.26,
      -L * 0.09,
      -by * 0.25,
    );
    g.bezierCurveTo(
      -L * 0.03,
      -by * 0.24,
      -L * 0.03,
      by * 0.24,
      -L * 0.09,
      by * 0.25,
    );
    g.bezierCurveTo(-L * 0.17, by * 0.26, -L * 0.25, by * 0.05, -L * 0.42, 0);
    for (let i = 0; i < 4; i++) {
      const x = -L * (0.14 - i * 0.022);
      g.moveTo(x, 0);
      g.lineTo(x + by * 0.13, -by * 0.13);
      g.moveTo(x, 0);
      g.lineTo(x + by * 0.13, by * 0.13);
    }
    g.moveTo(-L * 0.17, 0);
    g.lineTo(-L * 0.05, 0);
    g.stroke();
    g.restore();
    g.strokeStyle = "rgba(20,44,38,.6)";
    g.lineWidth = Math.max(0.7, H * 0.0012);
    g.stroke(body);
  });
}

/** Draws the first part (q of 1) of a line of points. */
export function trace(g, pts, q) {
  const n = (pts.length - 1) * q;
  if (n <= 0) return;
  g.beginPath();
  g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && i - 1 < n; i++) {
    const f = Math.min(1, n - i + 1);
    g.lineTo(
      lerp(pts[i - 1][0], pts[i][0], f),
      lerp(pts[i - 1][1], pts[i][1], f),
    );
  }
  g.stroke();
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const CX = W / 2,
    CY = H * 0.5,
    A = H * 0.205,
    B = H * 0.285,
    LIP = CY + B * 0.54,
    GROUND = LIP + H * 0.27;

  // Where the shell will break: a ragged ring right round, and cracks from the spoon's mark.
  const OPEN = -0.04,
    X = eggHalf(OPEN) * A,
    RY = H * 0.045;
  const ring = (dir) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i / 15) * Math.PI,
        z = i % 15 ? (i % 2 ? -1 : 1) * rnd(0.004, 0.016) * H : 0;
      return [-Math.cos(a) * X, OPEN * B + dir * Math.sin(a) * RY + z];
    });
  const front = ring(1),
    behind = ring(-1),
    over = arcPts(A, B, OPEN, 1, 30),
    T = [A * 0.42, -B * 0.56];
  // The edge of the top, all the way round: along the ring, then back over the crown.
  const edge = [...front, ...over.slice(1, -1)],
    ends = [1, 5, 9, 13, 21, 33].map((i) => i + Math.round(rnd(-0.6, 0.6))),
    cracks = ends.map((i) => {
      const [x, y] = edge[i],
        dx = x - T[0],
        dy = y - T[1],
        n = 11;
      return Array.from({ length: n + 1 }, (_, j) => {
        const z = j % n ? rnd(-0.06, 0.06) + (j % 2 ? 0.02 : -0.02) : 0;
        return [T[0] + (dx * j) / n - dy * z, T[1] + (dy * j) / n + dx * z];
      });
    });
  // The ring runs out both ways from under the mark.
  const ringR = front.slice(9),
    ringL = front.slice(0, 10).reverse();

  const shell = paintShell(A, B, k),
    cup = paintCup(H * 0.198, H, k),
    L = H * 0.5,
    spoon = paintSpoon(L, H, k),
    shadow = groundShadow(H * 0.27, H * 0.045, k, 0.62),
    glow = paintGlow(H * 0.42, "255,226,164", 0.5);
  // The inside of the cup behind the egg.
  const bowl = pic(H * 0.41, H * 0.075, H * 0.205, H * 0.0375, k, (g) => {
    g.fillStyle = lin(g, -H * 0.2, 0, H * 0.2, 0, [
      [0, "#a98a50"],
      [0.12, "#3a280e"],
      [0.88, "#2a1c08"],
      [1, "#8a6a35"],
    ]);
    disc(g, 0, 0, H * 0.202, H * 0.0355);
    g.fill();
  });
  const thick = H * 0.006;
  const shards = cracks.map((from, i) => {
    const to = cracks[(i + 1) % cracks.length],
      last = i === cracks.length - 1,
      side = last
        ? [...edge.slice(ends[i]), ...edge.slice(0, ends[0] + 1)]
        : edge.slice(ends[i], ends[i + 1] + 1),
      pts = [...from, ...side.slice(1, -1), ...[...to].reverse().slice(0, -1)],
      mx = pts.reduce((s, p) => s + p[0], 0) / pts.length,
      my = pts.reduce((s, p) => s + p[1], 0) / pts.length,
      r =
        Math.max(...pts.map((p) => Math.hypot(p[0] - mx, p[1] - my))) +
        thick * 2;
    const face = (inner) =>
      pic(r * 2, r * 2, r, r, k, (g) => {
        g.translate(-mx, -my);
        // The broken edge, then the face of the shell on top of it.
        g.save();
        g.translate(thick * 0.5, thick);
        poly(g, pts);
        g.fillStyle = inner ? "#a98f6b" : "#fff6e2";
        g.fill();
        g.strokeStyle = "#8c7452";
        g.lineWidth = Math.max(0.6, thick * 0.2);
        g.stroke();
        g.restore();
        poly(g, pts);
        g.save();
        g.clip();
        if (inner) {
          g.fillStyle = rad(g, mx + r * 0.3, my + r * 0.3, 0, mx, my, r, [
            [0, "#fffdf5"],
            [0.6, "#efe2c9"],
            [1, "#bca27c"],
          ]);
          g.fillRect(mx - r, my - r, r * 2, r * 2);
        } else g.drawImage(shell.cv, -shell.ox, -shell.oy, shell.w, shell.h);
        g.restore();
      });
    return { out: face(false), inn: face(true), x: mx, y: my, a: 0, flip: 0 };
  });
  // What stays in the cup: the hollow behind, and the shell in front with its broken rim.
  const hollow = pic(A * 2.4, B, A * 1.2, B * 0.5, k, (g) => {
    const mouth = [...behind, ...[...front].reverse().slice(1, -1)];
    g.save();
    g.translate(0, -thick * 1.1);
    poly(g, mouth);
    g.fillStyle = "#fff8e8";
    g.fill();
    g.restore();
    poly(g, mouth);
    g.save();
    g.clip();
    g.fillStyle = rad(g, 0, RY * 1.5, 0, 0, RY * 0.4, X * 1.05, [
      [0, "#fffbe9"],
      [0.4, "#ffe7b2"],
      [0.75, "#d9b67c"],
      [1, "#9a7a4e"],
    ]);
    g.fillRect(-A * 1.2, -B * 0.5, A * 2.4, B);
    g.restore();
  });
  const rest = pic(A * 2.4, B * 1.4, A * 1.2, B * 0.3, k, (g) => {
    const low = arcPts(A, B, OPEN, -1, 50);
    if (low[0][0] < 0) low.reverse();
    poly(g, [...front, ...low.slice(1, -1)]);
    g.save();
    g.clip();
    g.drawImage(shell.cv, -shell.ox, -shell.oy, shell.w, shell.h);
    // Light from inside comes faintly through the shell near the break.
    g.fillStyle = lin(g, 0, 0, 0, B * 0.5, [
      [0, "rgba(255,222,150,.5)"],
      [1, "rgba(255,222,150,0)"],
    ]);
    g.fillRect(-A * 1.2, -B * 0.3, A * 2.4, B);
    g.lineJoin = "round";
    g.strokeStyle = "#b59668";
    g.lineWidth = thick * 2.6;
    poly(g, front);
    g.beginPath();
    front.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.stroke();
    g.strokeStyle = "#fffaec";
    g.lineWidth = thick * 1.9;
    g.stroke();
    g.restore();
  });
  // The light that has been shut in, seen for a moment as the pieces part.
  const core = pic(A * 2.4, B * 1.3, A * 1.2, B * 1.1, k, (g) => {
    poly(g, edge);
    g.fillStyle = rad(g, 0, -B * 0.2, 0, 0, -B * 0.3, B * 0.85, [
      [0, "#fffdf0"],
      [0.5, "#ffeab8"],
      [1, "rgba(255,214,140,.55)"],
    ]);
    g.fill();
  });
  const back = live();
  const num = number(
    c,
    root,
    CX,
    H * 0.315,
    c.fit(H * 0.76),
    `color:${CREAM};opacity:0;text-shadow:0 .02em 0 #cdb98c,0 .05em .14em #04161edd`,
  );
  c.final(num);
  const fore = live(),
    bits = flying(fore.g, H);

  const taps = [0.17, 0.3, 0.43].map((f) => f * D),
    SPLIT = 0.52 * D;
  // The spoon: held up, drawn back a little, brought down, and it springs off the shell.
  const lift = (t) => {
    let r = 0.17;
    for (const tk of taps) {
      const d = (t - tk) / D;
      if (d < 0 && d > -0.09)
        r =
          d < -0.04
            ? lerp(0.17, 0.25, smooth((d + 0.09) / 0.05))
            : 0.25 * (1 - ((d + 0.04) / 0.04) ** 2);
      else if (d >= 0 && d < 0.05) r = 0.17 * easeOut(d / 0.05);
    }
    return r;
  };
  const REST = -0.36,
    tip = H * 0.05,
    MX = CX + T[0],
    MY = CY + T[1];
  let tapped = 0,
    open = false;
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    fore.begin(t, dt);
    const g = back.g,
      f = fore.g,
      p = t / D,
      come = easeBack(span(p, 0, 0.12)),
      beat = (sec * 1500) / D;
    while (tapped < 3 && t >= taps[tapped]) {
      tapped++;
      for (let i = 0; i < 5 + tapped * 3; i++)
        bits.add({
          k: "paper",
          x: MX,
          y: MY - H * 0.005,
          vx: rnd(-0.45, 0.5) * H,
          vy: rnd(-0.75, -0.2) * H,
          fall: H * 2.2,
          a: rnd(0, TAU),
          va: rnd(-9, 9),
          sp: rnd(6, 14),
          s: H * rnd(0.002, 0.006),
          c: "#fbf0da",
          life: rnd(380, 650),
        });
      bits.add({ k: "puff", x: MX, y: MY, s: H * 0.03, life: 260 });
    }
    // The egg rocks in its cup at each tap, and shivers before it gives way.
    let rock = 0;
    for (const tk of taps)
      if (t > tk)
        rock -=
          0.045 *
          Math.exp((tk - t) / (D * 0.045)) *
          Math.sin((t - tk) / (D * 0.012));
    const shiver = span(p, 0.45, 0.52) * (1 - span(p, 0.52, 0.56));
    rock += shiver * 0.016 * Math.sin(t / 9);
    const warm = smooth(span(p, 0.44, 0.52)),
      lit = smooth(span(p, 0.5, 0.6));

    g.globalAlpha = f.globalAlpha = clamp(p / 0.08, 0, 1);
    putAt(g, shadow, CX, GROUND + H * 0.004);
    if (lit > 0)
      putAt(g, glow, CX, CY - H * 0.06, {
        sx: 0.7 + 0.45 * easeOut(lit),
        sy: 0.6 + 0.45 * easeOut(lit),
        o: lit * (0.62 + 0.05 * Math.sin(t / 130)),
      });
    putAt(g, bowl, CX, LIP + (1 - come) * H * 0.02);
    const egg = (q) => {
      q.translate(CX, LIP + (1 - come) * -H * 0.05);
      q.rotate(rock);
      q.translate(0, CY - LIP);
    };
    g.save();
    egg(g);
    if (t >= SPLIT) {
      putAt(g, core, 0, 0, { o: 1 - span(p, 0.53, 0.6) });
      putAt(g, hollow, 0, 0);
    }
    g.restore();

    f.save();
    egg(f);
    if (t < SPLIT) {
      putAt(f, shell, 0, 0);
      // How far each line has run after one, two and three taps.
      const grow = (a) =>
        a.reduce(
          (s, v, i) =>
            s +
            (v - (a[i - 1] ?? 0)) *
              easeOut(span(t, taps[i], taps[i] + D * 0.05)),
          0,
        );
      const star = grow([0.45, 0.85, 1]),
        round = grow([0, 0.45, 1]);
      f.lineCap = f.lineJoin = "round";
      const lines = (w, col) => {
        f.lineWidth = w;
        f.strokeStyle = col;
        cracks.forEach((q, i) =>
          trace(f, q, star * (i % 2 ? 1 : 0.85 + 0.15 * star)),
        );
        trace(f, ringR, round);
        trace(f, ringL, round);
      };
      if (tapped) {
        f.save();
        f.translate(H * 0.0012, H * 0.0016);
        lines(H * 0.0036, "rgba(255,252,240,.8)");
        f.restore();
        lines(H * (0.0026 + 0.002 * warm), "#5b4028");
        if (warm > 0) {
          f.globalCompositeOperation = "lighter";
          lines(H * 0.02, `rgba(255,190,90,${0.22 * warm})`);
          lines(H * 0.008, `rgba(255,214,130,${0.6 * warm})`);
          f.globalCompositeOperation = "source-over";
          lines(H * 0.0034, `rgba(255,248,222,${warm})`);
        }
      }
    } else putAt(f, rest, 0, 0);
    f.restore();
    putAt(f, cup, CX, LIP + (1 - come) * H * 0.02);

    if (t >= SPLIT && !open) {
      open = true;
      shards.forEach((s, i) => {
        const dx = s.x / A,
          dy = (s.y + B * 0.45) / B;
        s.x += CX;
        s.y += CY;
        // Up a little and well out to the sides, clear of the number.
        const way = Math.abs(dx) < 0.25 ? (i % 2 ? 1 : -1) : Math.sign(dx);
        s.vx = way * (0.72 + 0.4 * Math.abs(dx) + rnd(0, 0.16)) * H;
        s.vy = (-0.62 + dy * 0.4 + rnd(-0.12, 0.12)) * H;
        s.va = dx * rnd(2.5, 5);
        s.vf = rnd(5, 9) * (i % 2 ? 1 : -1);
        s.floor = GROUND + H * rnd(-0.05, 0.005);
      });
      for (let i = 0; i < 26; i++)
        bits.add({
          k: "paper",
          x: CX + rnd(-1, 1) * X,
          y: CY + rnd(-0.04, 0.02) * H,
          vx: rnd(-0.9, 0.9) * H,
          vy: rnd(-1.3, -0.3) * H,
          fall: H * 2.4,
          a: rnd(0, TAU),
          va: rnd(-9, 9),
          sp: rnd(6, 14),
          s: H * rnd(0.002, 0.008),
          c: i % 3 ? "#f6e9cf" : "#d8bf95",
          life: rnd(500, 900),
        });
    }
    if (open)
      for (const s of shards) {
        if (!s.still) {
          s.vy += H * 7.6 * beat;
          s.x += s.vx * beat;
          s.y += s.vy * beat;
          s.a += s.va * beat;
          s.flip += s.vf * beat;
          if (s.y > s.floor) {
            s.y = s.floor;
            if (s.vy < H * 0.9) s.still = true;
            s.vy *= -0.32;
            s.vx *= 0.5;
            s.va *= 0.4;
            s.vf *= 0.4;
          }
        }
        // Lying down, each piece ends on its back or its front.
        const near =
            clamp((s.y - s.floor + H * 0.14) / (H * 0.14), 0, 1) *
            (s.vy > 0 || s.still ? 1 : 0.6),
          turn = lerp(s.flip, Math.round(s.flip / Math.PI) * Math.PI, near),
          q = Math.cos(turn);
        putAt(f, shadow, s.x, s.floor + H * 0.012, {
          sx: 0.26,
          sy: 0.3,
          o: 0.8 * near,
        });
        f.save();
        f.translate(s.x, s.y);
        f.scale(1, lerp(1, 0.52, near));
        f.rotate(s.a);
        f.scale(
          (Math.abs(q) < 0.08 ? 0.08 : Math.abs(q)) * Math.sign(q || 1),
          1,
        );
        putAt(f, q >= 0 ? s.out : s.inn, 0, 0);
        f.restore();
      }

    // The spoon swings in from the right, and is drawn away once the shell gives.
    const inn = easeOut(span(p, 0.0, 0.12)),
      away = span(p, 0.5, 0.68) ** 2,
      ang = REST + lift(t) + away * 0.5,
      px = MX + Math.cos(REST) * L + (1 - inn) * W * 0.3 + away * W * 0.6,
      py =
        MY +
        Math.sin(REST) * L -
        tip * Math.cos(REST) -
        (1 - inn) * H * 0.1 -
        away * H * 0.35;
    if (t < SPLIT)
      putAt(f, shadow, MX, MY + H * 0.012, {
        sx: 0.24,
        sy: 0.4,
        o: 0.75 * clamp(1 - lift(t) / 0.12, 0, 1),
      });
    if (away < 1) putAt(f, spoon, px, py, { a: ang });
    bits.step(dt);

    // The number swells up out of the shell and settles above it.
    const q = span(p, 0.53, 0.8),
      up = easeBack(q);
    num.style.opacity = span(p, 0.525, 0.56);
    num.style.transform =
      q < 1
        ? `translateY(${(1 - up) * H * 0.2}px) scale(${lerp(0.22, 1, up)})`
        : "none";
  });
}
