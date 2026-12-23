// Darts at balloons in the open air, shared by the single and the group draw: bright
// balloons float over the stage's own background and a thrower in a bobble hat, seen from
// behind, sends a dart up at them. The balloon bursts, and the slip of paper that was folded
// inside comes down on a little parachute of the balloon's colours, with the number on it.
// The balloons, the parachutes and the thrower are painted once; a frame only moves them.

import { burstBits, paintBalloon, PAINTS, PRINTS } from "./balloonArt.js";
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  put,
  rgba,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";

const CREAM = "#ebdfc4";

const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const poly = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};

/* ---------- the thrower ---------- */

const WOOL = ["#10382b", "#2a604b", "#5f957c"],
  HAT = ["#4d191f", "#96383e", "#c27570"];

// Rows of knitted stitches: little Vs, following the round of the cloth.
function knit(g, x, y, w, h, s, c) {
  g.strokeStyle = c;
  g.lineWidth = s * 0.2;
  g.lineCap = "round";
  g.beginPath();
  for (let v = y; v < y + h; v += s * 0.8)
    for (let u = x; u < x + w; u += s) {
      g.moveTo(u, v);
      g.lineTo(u + s * 0.42, v + s * 0.62);
      g.lineTo(u + s * 0.84, v);
    }
  g.stroke();
}

/** Head and shoulders from behind; r: about the head's half-width. Origin: the neck. */
function paintThrower(r, k) {
  const s = sheet(r * 5.6, r * 6, k),
    { g } = s;
  s.ox = r * 2.8;
  s.oy = r * 3.2;
  g.translate(s.ox, s.oy);
  // The jumper.
  const body = () => {
    g.beginPath();
    g.moveTo(-2.35 * r, 3 * r);
    g.bezierCurveTo(-2.3 * r, 1.3 * r, -2 * r, 0.72 * r, -0.75 * r, 0.3 * r);
    g.quadraticCurveTo(0, 0.1 * r, 0.75 * r, 0.3 * r);
    g.bezierCurveTo(2 * r, 0.72 * r, 2.3 * r, 1.3 * r, 2.35 * r, 3 * r);
    g.closePath();
  };
  g.save();
  body();
  g.clip();
  g.fillStyle = grad(g, -2.3 * r, 0, 2.3 * r, 0, [
    [0, WOOL[0]],
    [0.3, WOOL[1]],
    [0.5, "#316d56"],
    [0.75, WOOL[1]],
    [1, WOOL[0]],
  ]);
  g.fillRect(-3 * r, -r, 6 * r, 5 * r);
  knit(g, -2.6 * r, 0, 5.2 * r, 3 * r, r * 0.13, "rgba(4,34,24,.26)");
  // A band of snowflakes and dots round the shoulders.
  g.strokeStyle = g.fillStyle = CREAM;
  g.lineCap = "round";
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.27,
      X = Math.sin(a) * 2.25 * r,
      Y = 2.75 * r - Math.cos(a) * 1.75 * r;
    g.save();
    g.translate(X, Y);
    g.rotate(a * 0.8);
    snowflake(g, 0, 0, r * 0.2);
    for (const y of [-0.33, 0.35]) {
      g.beginPath();
      for (let j = -1; j <= 1; j++) {
        g.moveTo(j * r * 0.2 + r * 0.045, y * r);
        g.arc(j * r * 0.2, y * r, r * 0.045, 0, TAU);
      }
      g.fill();
    }
    g.restore();
  }
  g.fillStyle = grad(g, 0, 0.1 * r, 0, 1.1 * r, [
    [0, "rgba(2,22,16,.65)"],
    [1, "rgba(2,22,16,0)"],
  ]);
  g.fillRect(-3 * r, -r, 6 * r, 5 * r);
  g.restore();
  // Lamplight along the shoulders.
  g.strokeStyle = "rgba(255,232,196,.5)";
  g.lineWidth = r * 0.05;
  g.save();
  body();
  g.clip();
  body();
  g.stroke();
  g.restore();

  // Neck, ears and hair.
  g.fillStyle = "#b9805c";
  g.fillRect(-0.4 * r, -0.4 * r, 0.8 * r, 0.8 * r);
  for (const m of [-1, 1]) {
    g.fillStyle = "#d99d77";
    g.beginPath();
    g.ellipse(m * 0.97 * r, -0.62 * r, 0.15 * r, 0.24 * r, m * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(130,64,38,.5)";
    g.beginPath();
    g.ellipse(m * 0.98 * r, -0.6 * r, 0.07 * r, 0.13 * r, m * 0.2, 0, TAU);
    g.fill();
  }
  g.fillStyle = grad(g, -r, 0, r, 0, [
    [0, "#24140c"],
    [0.35, "#5a3520"],
    [0.6, "#452716"],
    [1, "#1f110a"],
  ]);
  g.beginPath();
  g.moveTo(-0.96 * r, -r);
  g.bezierCurveTo(-1.02 * r, -0.2 * r, -0.6 * r, 0.12 * r, 0, 0.12 * r);
  g.bezierCurveTo(0.6 * r, 0.12 * r, 1.02 * r, -0.2 * r, 0.96 * r, -r);
  g.fill();
  g.strokeStyle = "rgba(150,96,62,.35)";
  g.lineWidth = r * 0.025;
  g.beginPath();
  for (let i = -6; i <= 6; i++) {
    g.moveTo(i * 0.14 * r, -0.9 * r);
    g.quadraticCurveTo(i * 0.15 * r, -0.3 * r, i * 0.1 * r, 0.06 * r);
  }
  g.stroke();

  // The scarf.
  const scarf = (y, h, w) => {
    g.fillStyle = grad(g, -w * r, 0, w * r, 0, [
      [0, "#a99c86"],
      [0.3, "#efe5cc"],
      [0.62, "#eadfc9"],
      [1, "#93866f"],
    ]);
    g.beginPath();
    g.roundRect(-w * r, y * r, 2 * w * r, h * r, h * r * 0.5);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgba(143,50,56,.88)";
    for (let i = -4; i <= 4; i++)
      g.fillRect((i * 0.36 - 0.05) * r, y * r, 0.1 * r, h * r);
    g.fillStyle = grad(g, 0, y * r, 0, (y + h) * r, [
      [0, "rgba(255,255,255,.2)"],
      [0.5, "rgba(60,30,20,0)"],
      [1, "rgba(60,30,20,.45)"],
    ]);
    g.fillRect(-2 * r, y * r, 4 * r, h * r);
    g.restore();
  };
  scarf(0.14, 0.36, 1.02);
  scarf(-0.1, 0.36, 0.86);

  // The hat: a ribbed dome, a turned-up brim.
  const dome = () => {
    g.beginPath();
    g.moveTo(-1.03 * r, -0.95 * r);
    g.bezierCurveTo(-1.08 * r, -2.05 * r, -0.55 * r, -2.3 * r, 0, -2.32 * r);
    g.bezierCurveTo(
      0.55 * r,
      -2.3 * r,
      1.08 * r,
      -2.05 * r,
      1.03 * r,
      -0.95 * r,
    );
    g.closePath();
  };
  g.save();
  dome();
  g.clip();
  const q = g.createRadialGradient(
    -0.35 * r,
    -1.8 * r,
    0.1 * r,
    0,
    -1.4 * r,
    1.5 * r,
  );
  q.addColorStop(0, HAT[2]);
  q.addColorStop(0.45, HAT[1]);
  q.addColorStop(1, HAT[0]);
  g.fillStyle = q;
  g.fillRect(-2 * r, -3 * r, 4 * r, 3 * r);
  for (let i = -6; i <= 6; i++) {
    const x = Math.sin((i / 6.6) * 1.5) * 1.05 * r;
    for (const [c, d] of [
      ["rgba(46,12,18,.5)", 0],
      ["rgba(232,178,166,.24)", 0.05],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = r * 0.045;
      g.beginPath();
      g.moveTo(x + d * r, -0.9 * r);
      g.quadraticCurveTo(x * 1.02 + d * r, -1.9 * r, x * 0.15, -2.34 * r);
      g.stroke();
    }
  }
  g.restore();
  g.fillStyle = grad(g, -1.12 * r, 0, 1.12 * r, 0, [
    [0, "#9d917d"],
    [0.32, "#efe5cc"],
    [0.6, "#efe5d2"],
    [1, "#85795f"],
  ]);
  g.beginPath();
  g.roundRect(-1.12 * r, -1.22 * r, 2.24 * r, 0.52 * r, 0.2 * r);
  g.fill();
  g.save();
  g.clip();
  g.lineWidth = r * 0.05;
  for (let i = -8; i <= 8; i++) {
    const x = Math.sin((i / 8.6) * 1.5) * 1.12 * r;
    g.strokeStyle = "rgba(96,78,54,.4)";
    g.beginPath();
    g.moveTo(x, -1.24 * r);
    g.lineTo(x, -0.68 * r);
    g.stroke();
  }
  g.fillStyle = grad(g, 0, -1.22 * r, 0, -0.7 * r, [
    [0, "rgba(255,255,255,.35)"],
    [0.4, "rgba(80,56,36,0)"],
    [1, "rgba(80,56,36,.4)"],
  ]);
  g.fillRect(-2 * r, -2 * r, 4 * r, 2 * r);
  g.restore();
  return s;
}

/** The hat's bobble, on its own so it can lag behind the head. */
function paintBobble(r, k) {
  const s = sheet(r * 2.8, r * 2.8, k),
    { g } = s;
  s.ox = s.oy = r * 1.4;
  g.translate(s.ox, s.oy);
  g.lineCap = "round";
  for (let i = 0; i < 420; i++) {
    const a = rnd(0, TAU),
      d = Math.sqrt(Math.random()) * r * 0.95,
      x = Math.cos(a) * d,
      y = Math.sin(a) * d,
      l = clamp(0.62 - (x * 0.35 + y * 0.6) / r, 0, 1);
    g.strokeStyle = `rgb(${142 + 98 * l},${134 + 98 * l},${108 + 100 * l})`;
    g.lineWidth = r * 0.075;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24);
    g.stroke();
  }
  return s;
}

/** The mitten from behind, thumb to the left, fingers up. Origin: the palm. */
function paintMitten(r, k) {
  const s = sheet(r * 3, r * 3.6, k),
    { g } = s;
  s.ox = r * 1.5;
  s.oy = r * 1.7;
  g.translate(s.ox, s.oy);
  const wool = (x) =>
    grad(g, x - r, -r, x + r * 0.9, r * 0.8, [
      [0, HAT[2]],
      [0.45, HAT[1]],
      [1, HAT[0]],
    ]);
  // Fingers curled over, then the palm.
  g.fillStyle = wool(0);
  g.beginPath();
  g.moveTo(-0.62 * r, 0.95 * r);
  g.bezierCurveTo(-0.95 * r, 0.3 * r, -0.9 * r, -1.15 * r, -0.05 * r, -1.2 * r);
  g.bezierCurveTo(0.8 * r, -1.2 * r, 0.98 * r, 0.1 * r, 0.62 * r, 0.95 * r);
  g.closePath();
  g.fill();
  g.save();
  g.clip();
  knit(g, -r, -1.2 * r, 2 * r, 2.2 * r, r * 0.2, "rgba(56,14,20,.3)");
  g.strokeStyle = "rgba(255,255,255,.92)";
  snowflake(g, 0.08 * r, -0.12 * r, r * 0.4);
  g.restore();
  // The cuff.
  g.fillStyle = grad(g, -0.8 * r, 0, 0.8 * r, 0, [
    [0, "#a2957f"],
    [0.35, "#efe5cc"],
    [1, "#94876f"],
  ]);
  g.beginPath();
  g.roundRect(-0.76 * r, 0.78 * r, 1.52 * r, 0.56 * r, 0.2 * r);
  g.fill();
  g.strokeStyle = "rgba(96,78,54,.4)";
  g.lineWidth = r * 0.06;
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    g.moveTo(i * 0.2 * r, 0.82 * r);
    g.lineTo(i * 0.2 * r, 1.3 * r);
  }
  g.stroke();
  return s;
}
/** Its thumb, laid over the dart it holds. */
function paintThumb(r, k) {
  const s = sheet(r * 2, r * 2, k),
    { g } = s;
  s.ox = s.oy = r;
  g.translate(r, r);
  g.rotate(-0.75);
  g.fillStyle = grad(g, -0.3 * r, -0.4 * r, 0.3 * r, 0.4 * r, [
    [0, HAT[2]],
    [0.5, HAT[1]],
    [1, HAT[0]],
  ]);
  g.strokeStyle = "rgba(56,14,20,.4)";
  g.lineWidth = r * 0.04;
  g.beginPath();
  g.roundRect(-0.27 * r, -0.72 * r, 0.54 * r, 1.3 * r, 0.27 * r);
  g.fill();
  g.stroke();
  return s;
}

/* ---------- the dart ---------- */

/**
 * A dart in space. (x, y): its point on the stage. d: the way it flies, as a unit vector
 * (right, down, away from us); L: its length here; roll: the turn of its flights.
 */
export function drawDart(g, x, y, d, L, roll) {
  const [dx, dy, dz] = d,
    P = (u) => [x - dx * L * u, y - dy * L * u];
  // Two directions square to the dart, for the flights.
  const h = Math.hypot(dx, dz) || 1,
    e1 = [dz / h, 0, -dx / h],
    e2 = [(-dy * dx) / h, h, (-dy * dz) / h];
  const rod = (u0, u1, w, c, hi) => {
    const [ax, ay] = P(u0),
      [bx, by] = P(u1);
    g.lineCap = "round";
    for (const [col, lw, o] of [
      [c, w, 0],
      [hi, w * 0.36, -w * 0.18],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = Math.max(0.6, lw * L);
      g.beginPath();
      g.moveTo(ax + o * L, ay + o * L);
      g.lineTo(bx + o * L + 0.01, by + o * L);
      g.stroke();
    }
  };
  rod(0, 0.3, 0.022, "#8d99ab", "#ffffff");
  rod(0.27, 0.56, 0.085, "#4c5870", "#f4f8ff");
  rod(0.33, 0.34, 0.09, "#2f394c", "#9aa8c0");
  rod(0.46, 0.47, 0.09, "#2f394c", "#9aa8c0");
  rod(0.57, 0.76, 0.045, "#2a604b", "#8fbfa3");
  // Four flights, the far ones first.
  const R = 0.125,
    fins = [0, 1, 2, 3].map((i) => {
      const a = roll + (i * TAU) / 4,
        v = [0, 1, 2].map((j) => Math.cos(a) * e1[j] + Math.sin(a) * e2[j]);
      return { i, v };
    });
  fins.sort((p, q) => q.v[2] - p.v[2]);
  for (const { i, v } of fins) {
    const at = (u, r) => {
      const [px, py] = P(u);
      return [px + v[0] * r * L, py + v[1] * r * L];
    };
    const lit = clamp(0.5 - v[1] * 0.4 - v[0] * 0.3, 0, 1),
      red = i % 2 === 0;
    poly(g, [at(0.7, 0), at(0.8, R * 0.9), at(1, R), at(0.95, 0)]);
    g.fillStyle = red
      ? `rgb(${104 + 74 * lit},${36 + 34 * lit},${42 + 34 * lit})`
      : `rgb(${176 + 64 * lit},${168 + 62 * lit},${142 + 62 * lit})`;
    g.fill();
    g.strokeStyle = "rgba(40,6,18,.45)";
    g.lineWidth = Math.max(0.5, L * 0.008);
    g.stroke();
  }
}

export const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((a) => a / l);
};

/* ---------- the parachute ---------- */

// Its dome is an arc over the origin; the hem is scalloped, one scallop to a panel.
const PANELS = 6,
  // Where the seams meet the hem, from -1 to 1, closer together toward the edges.
  seam = (i) => Math.sin(((i / PANELS) * 2 - 1) * 1.45) / Math.sin(1.45),
  hem = (u) => 0.1 - 0.16 * u * u;

/** A dome of half-width w in the two tones of a balloon and white. Origin: its hem. */
export function paintChute(w, [lite, body, deep], k) {
  const s = sheet(w * 2.2, w * 1.4, k),
    { g } = s;
  s.ox = w * 1.1;
  s.oy = w * 1.12;
  g.translate(s.ox, s.oy);
  const T = -0.98 * w,
    side = (u) => {
      // A seam from the crown to the hem, bulging outward.
      g.bezierCurveTo(
        u * 0.62 * w,
        T * 1.0,
        u * 1.04 * w,
        T * 0.52,
        u * w,
        hem(u) * w,
      );
    };
  const pale = body === "#dfe7f5";
  for (let i = 0; i < PANELS; i++) {
    const a = seam(i),
      b = seam(i + 1);
    g.beginPath();
    g.moveTo(0, T);
    side(a);
    g.quadraticCurveTo(
      ((a + b) / 2) * w,
      (hem((a + b) / 2) - 0.13) * w,
      b * w,
      hem(b) * w,
    );
    // Back up the other seam.
    g.bezierCurveTo(b * 1.04 * w, T * 0.52, b * 0.62 * w, T, 0, T);
    const tone = i % 2 ? ["#ffffff", "#eef3fb", "#a9b6cf"] : [lite, body, deep];
    g.fillStyle = grad(
      g,
      0,
      T,
      0,
      0.1 * w,
      pale && i % 2 === 0
        ? [
            [0, "#e3ebfa"],
            [0.5, "#b4c4e4"],
            [1, "#7487b4"],
          ]
        : [
            [0, tone[0]],
            [0.45, tone[1]],
            [1, tone[2]],
          ],
    );
    g.fill();
    g.strokeStyle = "rgba(20,20,50,.22)";
    g.lineWidth = w * 0.012;
    g.stroke();
  }
  // Round: lit from the upper left, shaded on the right.
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = grad(g, -w, 0, w, 0, [
    [0, "rgba(10,14,50,.22)"],
    [0.3, "rgba(255,255,255,.24)"],
    [0.55, "rgba(255,255,255,0)"],
    [1, "rgba(10,14,50,.42)"],
  ]);
  g.fillRect(-w * 1.1, -w * 1.2, w * 2.2, w * 1.5);
  g.globalCompositeOperation = "source-over";
  return s;
}

/**
 * The cords of a parachute of half-width w: from its scallops to the two corners of what
 * hangs on it, half to either side and drop under the hem.
 */
export function drawCords(g, w, half, drop) {
  g.beginPath();
  for (let i = 0; i <= PANELS; i++) {
    const s = seam(i);
    g.moveTo(s * w, hem(s) * w);
    const m = i < PANELS / 2 ? -1 : i > PANELS / 2 ? 1 : 0;
    g.lineTo(m * half, drop);
  }
  g.stroke();
}

/**
 * Set the sky up in `root`.
 * targets: the balloons that hold a number, as { x, y }; hits: when each is hit, in ms and in
 * order; order: which goes first, second…
 * size: the font size of the numbers; more: how many other balloons float about.
 * dolly: how far the camera moves in after the dart (0: it stays).
 * Returns { holds, hang(i, el), step(t, dt) }. The slip of balloon i goes into holds[i].
 */
export function dartSky({
  root,
  W,
  H,
  D,
  targets: want,
  hits,
  order,
  size,
  more,
  dolly = 0,
}) {
  const cam = document.createElement("div");
  cam.className = "dk-cam";
  root.append(cam);
  const { k, live } = stage(cam, W, H),
    IN = Math.min(520, D * 0.26);

  /* the balloons: the ones that hold a number, others about them, small ones far off */
  const back = live(),
    paints = mixUp([...PAINTS]),
    prints = mixUp([...PRINTS]),
    balloons = [];
  const place = (x, y, r, z) => {
    const n = balloons.length,
      p = paints[n % paints.length],
      o = {
        x,
        y,
        r,
        z,
        p,
        spr: paintBalloon(
          r,
          p,
          z < 0.5 ? "plain" : prints[(n * 5) % prints.length],
          z < 0.5 ? 0.22 : 0,
          k,
        ),
        ph: rnd(0, TAU),
        len: rnd(1.7, 2.5),
        wait: rnd(0, IN * 0.45),
        // Its shove from a burst nearby, and the place it is making for.
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        hx: 0,
        hy: 0,
        gone: false,
      };
    balloons.push(o);
    return o;
  };
  const R = H * 0.082,
    targets = want.map(({ x, y }) => ({
      b: place(x, y, R * rnd(0.96, 1.06), 1),
      el: null,
      popped: -1,
      at: null,
    }));
  // Each of the others goes where there is most room, out of a few dozen places.
  const scatter = (n, r0, r1, z, y0, y1) => {
    for (let i = 0; i < n; i++) {
      const r = H * rnd(r0, r1);
      let best = null,
        room = -1e9;
      for (let j = 0; j < 40; j++) {
        const x = rnd(r * 1.6, W - r * 1.6),
          y = rnd(y0, y1) * H;
        let d = Math.min(x, W - x) * 1.5;
        for (const o of balloons)
          d = Math.min(
            d,
            Math.hypot(x - o.x, (y - o.y) * 0.85) - (r + o.r) * 1.1,
          );
        if (d > room) ((room = d), (best = [x, y]));
      }
      if (room > r * 0.15) place(best[0], best[1], r, z);
    }
  };
  scatter(more, 0.06, 0.088, 1, 0.13, 0.66);
  scatter(5, 0.026, 0.036, 0.3, 0.1, 0.6);
  const drawn = [...balloons].sort((a, b) => a.z - b.z || a.r - b.r);

  let now = 0,
    // Once the numbers leave: { t, ms }, when and for how long the rest has.
    left = null;
  // They come up into place and go on rising a little, each swaying in its own time.
  const pos = (o) => {
    const e = easeOut(clamp((now - o.wait) / (IN * 0.55), 0, 1));
    return [
      o.x + o.dx + Math.sin(now / 900 + o.ph) * o.r * 0.12,
      o.y +
        o.dy +
        (1 - e) * H * 0.22 * (0.4 + 0.6 * o.z) -
        (left ? clamp((now - left.t) / left.ms, 0, 1) ** 2 : 0) *
          H *
          (0.75 + 0.45 * o.z) -
        H * 0.02 * o.z * (now / D) +
        Math.sin(now / 620 + o.ph * 1.7) * o.r * 0.09,
    ];
  };

  /* the slips of paper, between the balloons and whatever flies */
  const tags = document.createElement("div");
  tags.className = "dk-tags";
  cam.append(tags);
  const holds = targets.map(() => {
    const e = document.createElement("div");
    e.className = "dk-hold";
    tags.append(e);
    return e;
  });

  const over = live(),
    { g } = over,
    { add, step: fly } = flying(g, H);

  /* the parachutes: how wide, how far under the hem the slip hangs, how far they sink */
  const CW = size * 0.92,
    CORD = size * 0.5,
    SINK = H * 0.035,
    chutes = targets.map(({ b }) => paintChute(CW, b.p, k));

  /* the thrower */
  const HR = H * 0.074,
    head = paintThrower(HR, k),
    bobble = paintBobble(HR * 0.44, k),
    MR = H * 0.047,
    mitten = paintMitten(MR, k),
    thumb = paintThumb(MR, k),
    CX = W / 2 - H * 0.02,
    NECK = H * 0.935,
    SHOULDER = [HR * 1.72, HR * 1.05],
    FLY = clamp(D * 0.14, 190, 300),
    SNAP = clamp(D * 0.035, 55, 90);
  const throws = order.map((i, n) => ({
    i,
    hit: hits[n],
    go: hits[n] - FLY,
    from: null,
  }));

  // Hand positions from the thrower's neck, and how near the hand is to us.
  const READY = [H * 0.225, -H * 0.115, 1],
    BACK = [H * 0.262, -H * 0.075, 1.16],
    THROW = [H * 0.15, -H * 0.275, 0.86],
    AFTER = [H * 0.15, -H * 0.12, 0.88];
  const mix = (a, b, q) => a.map((v, j) => v + (b[j] - v) * q);
  function pose(t) {
    for (let n = 0; n < throws.length; n++) {
      const { go } = throws[n],
        s0 = n ? throws[n - 1].go + SNAP * 2.4 : 0;
      if (t < go - SNAP) {
        const q = clamp((t - s0) / Math.max(1, go - SNAP - s0), 0, 1),
          a = easeInOut(clamp(q / 0.55, 0, 1)),
          b = easeInOut(clamp((q - 0.45) / 0.55, 0, 1));
        return mix(mix(n ? AFTER : [H * 0.2, H * 0.12, 1], READY, a), BACK, b);
      }
      if (t < go) return mix(BACK, THROW, ((t - go + SNAP) / SNAP) ** 1.6);
      if (t < go + SNAP * 2.4)
        return mix(THROW, AFTER, easeOut((t - go) / (SNAP * 2.4)));
    }
    return AFTER;
  }

  // Where a dart is at q of its flight (1: at the balloon; it then flies on and falls away
  // into the distance), and which way it points: quick near us, slower and smaller far off.
  const Z = 1.25,
    LEN = H * 0.25,
    near = (q) => 1 / (1 + Z * q),
    along = (q) => (1 - near(q)) / (1 - near(1));
  const aim = (i) => targets[i].at ?? pos(targets[i].b);
  const spot = (o, q) => {
    const [tx, ty] = aim(o.i),
      s = near(q);
    return [
      o.from[0] + (tx - o.from[0]) * along(q),
      o.from[1] +
        (ty - o.from[1]) * along(q) -
        H * 0.17 * 4 * q * (1 - q) * s * 1.35,
      s,
    ];
  };
  const heading = (o, q) => {
    const a = spot(o, Math.max(0, q - 0.02)),
      b = spot(o, q + 0.02),
      e = q + 0.02 - Math.max(0, q - 0.02),
      s = near(q);
    return unit([(b[0] - a[0]) / e / s, (b[1] - a[1]) / e / s, H * 0.95]);
  };

  let shake = -1e9,
    lean = 0,
    vb = 0,
    bobX = 0,
    lastX = 0;

  function burst(n, t) {
    const o = targets[n],
      { b } = o,
      [x, y] = pos(b);
    o.at = [x, y];
    o.popped = shake = t;
    b.gone = true;
    burstBits(add, x, y, b.r * 1.1, b.p);
    for (let i = 0; i < 9; i++)
      add({
        k: "glint",
        x: x + rnd(-1, 1) * H * 0.17,
        y: y + rnd(-0.8, 1) * H * 0.15,
        s: H * rnd(0.012, 0.03),
        a: rnd(0, 1),
        c: "#fffdf4",
        life: rnd(260, 620),
      });
    // The air it gives off shoves the others, and they make room for the slip.
    const half = (o.el?.offsetWidth ?? size * 2.6) / 2,
      cy = y + CORD + size * 0.7;
    for (const c of balloons) {
      if (c.gone) continue;
      const ux = c.x + c.hx - x,
        uy = c.y + c.hy - y,
        d = Math.max(1, Math.hypot(ux, uy));
      if (d < H * 0.6) {
        const f = (1 - d / (H * 0.6)) * H * 1.1 * c.z;
        c.vx += (ux / d) * f;
        c.vy += (uy / d) * f;
      }
      if (c.z < 0.5 || targets.some((q) => q.b === c)) continue;
      const wy = c.y + c.hy - cy,
        need = Math.hypot(
          ux / (half * 1.1 + c.r),
          wy / (size * 1.5 + c.r * 1.2),
        );
      if (need < 1) {
        // Sideways mostly: there is more room there.
        const e = 1 / Math.max(0.3, need) - 1;
        c.hx += (Math.abs(ux) < c.r * 0.4 ? Math.sign(ux || 1) * c.r : ux) * e;
        c.hy += wy * e * 0.5;
      }
    }
  }

  cam.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 240,
    easing: "ease-out",
    fill: "backwards",
  });

  // The parachute opens over the place of the burst, the slip unfolds under it, and the two
  // swing to rest together before the scene ends.
  function sail(n, t) {
    const { el, popped, at } = targets[n];
    // Taken: the slip has left the scene with its parachute.
    if (popped < 0 || !el || el.rv.taken) return;
    const a = t - popped,
      open = clamp(a / 250, 0, 1),
      u = 1 - (1 - open) ** 3 * (1 - 2.2 * open),
      late = clamp((a - 50) / 230, 0, 1),
      v = 1 - (1 - late) ** 3 * (1 - 2.2 * late),
      rest = clamp((D * 0.985 - t) / (D * 0.12), 0, 1),
      sw =
        Math.sin(a / 150 + (n % 2) * Math.PI) *
        Math.exp(-a / 620) *
        0.15 *
        rest,
      y =
        at[1] +
        SINK * easeInOut(clamp(a / Math.max(1, D * 0.985 - popped), 0, 1)),
      bg = back.g,
      drop = CORD * (0.3 + 0.7 * u),
      half = (el.offsetWidth / 2) * 0.8;
    bg.save();
    bg.translate(at[0], y);
    bg.rotate(sw);
    // Cords from the scallops to two corners of the slip.
    bg.strokeStyle = "rgba(246,240,222,.85)";
    bg.lineWidth = Math.max(0.8, H * 0.0024);
    drawCords(bg, CW * u, half * (0.5 + 0.5 * v), drop + size * 0.05);
    bg.scale(0.2 + 0.8 * u, Math.max(0.1, u));
    put(bg, chutes[n], 0, 0);
    bg.restore();
    holds[n].style.transform = `translate(${at[0]}px, ${y}px)`;
    if (late > 0) el.style.visibility = "visible";
    el.style.transform = `rotate(${sw}rad) translateY(${drop}px) scale(${0.5 + 0.5 * Math.min(1, v)}, ${Math.max(0.04, v)})`;
  }

  function step(t, dt) {
    const s = dt / 1000;
    now = t;

    /* the balloons and their ribbons */
    back.begin(t, dt);
    const bg = back.g;
    bg.lineCap = "round";
    for (const o of drawn) {
      if (o.gone) continue;
      o.vx += ((o.hx - o.dx) * 60 - o.vx * 8) * s;
      o.vy += ((o.hy - o.dy) * 60 - o.vy * 8) * s;
      o.dx += o.vx * s;
      o.dy += o.vy * s;
      const [x, y] = pos(o),
        tilt =
          Math.sin(t / 760 + o.ph) * 0.07 + clamp(o.vx / (H * 3), -0.35, 0.35),
        kx = x - Math.sin(tilt) * o.r * 1.45,
        ky = y + Math.cos(tilt) * o.r * 1.45,
        L = o.r * o.len,
        w =
          Math.sin(t / 480 + o.ph) * o.r * 0.2 - clamp(o.vx * 0.05, -o.r, o.r);
      bg.globalAlpha = 0.3 + 0.4 * o.z;
      bg.strokeStyle = "#f3f6ff";
      bg.lineWidth = Math.max(0.8, o.r * 0.028);
      bg.beginPath();
      bg.moveTo(kx, ky);
      bg.bezierCurveTo(
        kx + o.r * 0.24,
        ky + L * 0.3,
        kx - o.r * 0.26 + w,
        ky + L * 0.55,
        kx + w * 1.4,
        ky + L,
      );
      bg.stroke();
      bg.globalAlpha = 1;
      bg.save();
      bg.translate(x, y);
      bg.rotate(tilt);
      put(bg, o.spr, 0, 0);
      bg.restore();
    }

    /* the thrower's pose */
    const last = throws[throws.length - 1],
      cur = throws.find((o) => t < o.go + SNAP) ?? last,
      want = clamp((aim(cur.i)[0] - CX) / (W * 0.4), -1, 1);
    lean += (want - lean) * (1 - Math.exp(-s * 11));
    const [hx, hy, hs] = pose(t),
      up = easeOut(clamp((t - IN * 0.2) / (IN * 0.75), 0, 1)),
      sink = easeInOut(clamp((t - last.go - SNAP * 1.4) / (D * 0.17), 0, 1)),
      push = clamp((H * -0.09 - hy) / (H * 0.19), 0, 1),
      nx = CX + lean * H * 0.035,
      ny = NECK + (1 - up) * H * 0.34 + sink * H * 0.42 - push * H * 0.012,
      hand = [nx + hx + lean * H * (0.03 + 0.05 * push), ny + hy];

    for (const o of throws) {
      if (!o.from && t >= o.go) o.from = [hand[0], hand[1] - H * 0.07];
      if (o.from && targets[o.i].popped < 0 && t >= o.hit) burst(o.i, t);
    }

    over.begin(t, dt);

    /* darts that have gone through their balloon fly on, behind everything */
    for (const o of throws) {
      const { popped } = targets[o.i];
      if (popped < 0) continue;
      const q = 1 + (t - popped) / (FLY * 1.25);
      if (q > 3) continue;
      const [x, y, z] = spot(o, q);
      bg.globalAlpha = clamp((3 - q) / 0.8, 0, 1);
      drawDart(bg, x, y, heading(o, q), LEN * z, 0.55 + q * 7);
      bg.globalAlpha = 1;
    }
    for (let i = 0; i < targets.length; i++) sail(i, t);

    fly(dt);

    /* the dart in the air, and the streak it leaves */
    for (const o of throws) {
      if (!o.from || targets[o.i].popped >= 0) continue;
      const q = clamp((t - o.go) / FLY, 0, 1),
        [x, y, z] = spot(o, q);
      g.lineCap = "round";
      for (let j = 0; j < 9; j++) {
        const a = q - j * 0.035,
          b = a - 0.035;
        if (b < 0) break;
        const [ax, ay, az] = spot(o, a),
          [bx, by] = spot(o, b);
        g.strokeStyle = `rgba(255,255,255,${0.42 * (1 - j / 9)})`;
        g.lineWidth = H * 0.017 * az * (1 - j / 10);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
      }
      drawDart(g, x, y, heading(o, q), LEN * z, 0.55 + q * 7);
    }

    /* the thrower, in front of it all */
    if (sink < 1) {
      const sx = nx + SHOULDER[0],
        sy = ny + SHOULDER[1],
        // The elbow: out to the right, wherever the two halves of the arm meet.
        [wx, wy] = [hand[0], hand[1] + MR * hs * 1.1],
        mx = (sx + wx) / 2,
        my = (sy + wy) / 2,
        d = Math.max(1, Math.hypot(wx - sx, wy - sy)),
        A = H * 0.15,
        bend = Math.sqrt(Math.max(0, A * A - (d * d) / 4)),
        ex = mx - ((wy - sy) / d) * bend,
        ey = my + ((wx - sx) / d) * bend;
      const sleeve = (c, w, o) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(sx + o, sy);
        // Two straight halves, the elbow a little rounded.
        g.lineTo(ex + (sx - ex) * 0.22 + o, ey + (sy - ey) * 0.22);
        g.quadraticCurveTo(
          ex + o,
          ey,
          ex + (wx - ex) * 0.22 + o,
          ey + (wy - ey) * 0.22,
        );
        g.lineTo(wx + o * 0.7, wy);
        g.stroke();
      };
      g.lineCap = "round";
      g.lineJoin = "round";
      sleeve("rgba(3,20,15,.55)", H * 0.088, H * 0.004);
      sleeve(WOOL[0], H * 0.08, 0);
      sleeve(WOOL[1], H * 0.06, -H * 0.005);
      sleeve(rgba(WOOL[2], 0.5), H * 0.018, -H * 0.019);

      g.save();
      g.translate(nx, ny);
      g.rotate(lean * 0.05 - push * 0.03);
      put(g, head, 0, 0);
      g.restore();
      // The bobble trails the head.
      const tx = nx + lean * HR * 0.1;
      vb +=
        (-(bobX * 210) - vb * 9 - ((tx - lastX) / Math.max(s, 0.004)) * 5) * s;
      if (t < 40) vb = 0;
      bobX += vb * s;
      lastX = tx;
      put(
        g,
        bobble,
        tx + clamp(bobX, -HR * 0.35, HR * 0.35),
        ny - HR * 2.5 + push * HR * 0.16,
      );

      // The hand: mitten, the dart in it, and the thumb over that.
      const held = throws.find((o) => !o.from),
        tilt = lean * 0.18 + (hs - 1) * 1.1;
      g.save();
      g.translate(hand[0], hand[1]);
      g.rotate(tilt);
      g.scale(hs, hs);
      put(g, mitten, 0, 0);
      g.restore();
      // The next dart is in the hand by the time it comes back up.
      const n = throws.indexOf(held),
        before = throws[n - 1]?.go;
      if (held && (!n || t > before + (held.go - before) * 0.36)) {
        const [tx, ty] = aim(held.i),
          dir = unit([
            (tx - hand[0]) * 0.45,
            (ty - hand[1]) * 0.55 - H * 0.12,
            H * 0.3,
          ]);
        drawDart(
          g,
          hand[0] - MR * 0.2 * hs + dir[0] * LEN * 0.4 * hs,
          hand[1] - MR * 0.62 * hs + dir[1] * LEN * 0.4 * hs,
          dir,
          LEN * hs,
          0.55,
        );
      }
      g.save();
      g.translate(hand[0], hand[1]);
      g.rotate(tilt);
      g.scale(hs, hs);
      put(g, thumb, -MR * 0.5, -MR * 0.35);
      g.restore();
    }

    /* the camera: in after the dart, a jolt at the burst, home before the end */
    const j = Math.max(0, 1 - (t - shake) / 200) ** 2 * H * 0.005;
    let z = 1;
    if (dolly) {
      const a = easeInOut(clamp((t - last.go + SNAP) / (FLY + SNAP), 0, 1)),
        b = easeInOut(
          clamp((t - last.hit - 60) / (D * 0.93 - last.hit - 60), 0, 1),
        );
      z = 1 + dolly * a * (1 - b);
    }
    const [fx, fy] = aim(last.i);
    if (dolly) cam.style.transformOrigin = `${fx}px ${fy}px`;
    cam.style.transform =
      z === 1 && !j
        ? "none"
        : `translate(${Math.sin(t * 0.11) * j}px, ${Math.cos(t * 0.13) * j}px) scale(${z})`;
  }

  return {
    holds,
    hang(i, el) {
      targets[i].el = el;
      el.style.visibility = "hidden";
      // What follows the draw (scenes/dartsReveal.js) takes the slip and its parachute over
      // and lets the other balloons go, within ms.
      el.rv = {
        chute: chutes[i],
        w: CW,
        cord: CORD,
        line: Math.max(0.8, H * 0.0024),
        D,
        step,
        leave(ms) {
          left = { t: now, ms };
        },
      };
    },
    step,
  };
}
