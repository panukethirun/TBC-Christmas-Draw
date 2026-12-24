// Darts at balloons in the open air, a group draw: bright balloons come up over the stage's own
// background, one dart to a number rises after them, and each in turn takes aim, draws back and
// flies by itself; nobody throws them. The balloon bursts, and the slip of paper that was folded
// inside comes down on a little parachute of the balloon's colours, with the number on it.
// The balloons are soft: they stretch as they rise, wobble when a burst or a neighbour shoves
// them, lean with the wind, turn about their strings, and the strings trail after them.

import { burstBits, makeBalloon, PAINTS, PRINTS } from "./balloonArt.js";
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  put,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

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
  rod(0, 0.3, 0.026, "#b4bfce", "#ffffff");
  rod(0.27, 0.56, 0.095, "#8793a8", "#ffffff");
  rod(0.33, 0.34, 0.1, "#4c5870", "#c4cede");
  rod(0.46, 0.47, 0.1, "#4c5870", "#c4cede");
  rod(0.57, 0.76, 0.05, "#d9ceb0", "#fffaf0");
  // Four flights, the far ones first.
  const R = 0.155,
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
      ? `rgb(${138 + 78 * lit},${34 + 34 * lit},${44 + 34 * lit})`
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
}) {
  const cam = document.createElement("div");
  cam.className = "dk-cam";
  root.append(cam);
  const { k, live } = stage(cam, W, H),
    IN = Math.min(620, D * 0.17);

  /* the balloons: the ones that hold a number, others about them, small ones far off */
  const back = live(),
    paints = mixUp([...PAINTS]),
    prints = mixUp([...PRINTS]),
    balloons = [],
    LINKS = 7; // of a string
  const place = (x, y, r, z) => {
    const n = balloons.length,
      p = paints[n % paints.length],
      far = z < 0.5,
      o = {
        x,
        y,
        r,
        z,
        p,
        art: makeBalloon(
          r,
          p,
          far ? "plain" : prints[n % prints.length],
          far ? 0.22 : 0,
          k,
        ),
        ph: rnd(0, TAU),
        wait: far ? 0 : rnd(0, IN * 0.45),
        // Long or round, a little of each.
        form: rnd(-0.05, 0.06),
        // Off its place by dx, dy: it starts under the stage. hx, hy: where it makes room to.
        dx: 0,
        dy: far ? H * 0.25 : H * 1.2 + r - y,
        vx: 0,
        vy: 0,
        hx: 0,
        hy: 0,
        // How it is stretched [xx, yy, xy], and how fast that changes.
        e: [0, 0, 0],
        ev: [0, 0, 0],
        tilt: 0,
        tv: 0,
        spin: rnd(0, TAU),
        turn: rnd(0.25, 0.6) * (n % 2 ? 1 : -1),
        whirl: 0,
        link: (r * rnd(2, 2.8)) / LINKS,
        rope: null,
        at: null,
        gone: -1,
      };
    balloons.push(o);
    return o;
  };
  const R = H * 0.086,
    targets = want.map(({ x, y }) => ({
      b: place(x, y, R * rnd(0.96, 1.06), 1),
      el: null,
      popped: -1,
      at: null,
    }));
  // How far a balloon of half-width r at x, y stays clear of the slip under the place o.
  const HALF = size * 1.5,
    clear = (o, x, y, r) =>
      Math.max(
        Math.abs(x - o.x) - HALF - r,
        Math.abs(y - o.y - size * 1.05) - size * 0.85 - r * 1.2,
      );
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
        // Clear of the slips that will hang there; the small ones may pass behind.
        if (z > 0.5) for (const o of want) d = Math.min(d, clear(o, x, y, r));
        if (d > room) ((room = d), (best = [x, y]));
      }
      if (room > r * 0.15) place(best[0], best[1], r, z);
    }
  };
  scatter(more, 0.06, 0.09, 1, 0.13, 0.66);
  scatter(6, 0.024, 0.036, 0.3, 0.14, 0.75);
  const drawn = [...balloons].sort((a, b) => a.z - b.z || a.r - b.r),
    nearby = balloons.filter((o) => o.z > 0.5);

  let now = 0,
    // Once the numbers leave: { t, ms }, when and for how long the rest has.
    left = null;
  // Each floats about its place in its own time; the small ones far off go on rising.
  const pos = (o) => [
    o.x + o.dx + Math.sin(now / 900 + o.ph) * o.r * 0.14,
    o.y +
      o.dy -
      (left ? clamp((now - left.t) / left.ms, 0, 1) ** 2 : 0) *
        H *
        (0.75 + 0.45 * o.z) -
      H * (o.z < 0.5 ? 0.14 : 0.02) * (now / D) +
      Math.sin(now / 560 + o.ph * 1.7) * o.r * 0.12,
  ];
  // The wind: a light breeze, and a gust that crosses the stage every so often.
  const wind = (x, t) => {
    const at = (t - 500 - (x / W) * 520) / 1500,
      f = at - Math.floor(at);
    return (
      H *
      (0.7 * Math.sin(t / 1100 - (x / W) * 2.4) +
        (at > 0 && f < 0.3 ? 3 * Math.sin((f / 0.3) * Math.PI) ** 2 : 0))
    );
  };
  // Pressed along (nx, ny): it flattens that way, bulges the other, and wobbles after.
  const press = (o, nx, ny, f) => {
    o.ev[0] -= f * (nx * nx - 0.6 * ny * ny);
    o.ev[1] -= f * (ny * ny - 0.6 * nx * nx);
    o.ev[2] -= f * 1.6 * nx * ny;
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

  /* the darts: side by side at the foot of the stage until their turn comes */
  const FLY = clamp(D * 0.1, 190, 300),
    LEN = H * 0.29,
    REST = 0.84, // its size while it waits
    UP = [0, -0.72, 0.69],
    throws = order.map((i, n) => {
      const go = hits[n] - FLY,
        since = n ? hits[n - 1] - FLY + 60 : IN * 0.7;
      return {
        i,
        n,
        hit: hits[n],
        go,
        since,
        pull: Math.min(240, (go - since) * 0.6),
        x: W / 2 + (n - (order.length - 1) / 2) * H * 0.125,
        from: [0, 0],
        shot: false,
        lit: 0,
      };
    });

  // Where a dart is at q of its flight (1: at the balloon; it then flies on and falls away
  // into the distance), and which way it points: quick near us, slower and smaller far off.
  const Z = 0.85,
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
        H * 0.07 * 4 * q * (1 - q) * s * 1.35,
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

  let shake = -1e9;

  function burst(n, t) {
    const o = targets[n],
      { b } = o,
      [x, y] = pos(b);
    o.at = [x, y];
    o.popped = shake = b.gone = t;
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
    for (const c of balloons) {
      if (c.gone >= 0) continue;
      const ux = c.x + c.hx - x,
        uy = c.y + c.hy - y,
        d = Math.max(1, Math.hypot(ux, uy));
      if (d < H * 0.75) {
        const f = 1 - d / (H * 0.75);
        c.vx += (ux / d) * f * H * 1.5 * c.z;
        c.vy += (uy / d) * f * H * 1.5 * c.z;
        c.whirl += Math.sign(ux || 1) * f * 7;
        press(c, ux / d, uy / d, f * 11);
      }
      if (c.z < 0.5 || targets.some((q) => q.b === c)) continue;
      // In the way of the slip: out by the shortest way that is free.
      const by = -clear({ x, y }, c.x + c.hx, c.y + c.hy, c.r);
      if (by <= 0) continue;
      const cx = c.x + c.hx,
        wx = HALF + c.r - Math.abs(cx - x),
        wy = size * 0.85 + c.r * 1.2 - Math.abs(c.y + c.hy - y - size * 1.05);
      const ways = [
        [Math.sign(cx - x || 1) * wx, 0],
        [-Math.sign(cx - x || 1) * (2 * HALF + 2 * c.r - wx), 0],
        [0, Math.sign(c.y + c.hy - y - size * 1.05) * wy],
      ].map(([mx, my]) => {
        const X = cx + mx,
          Y = c.y + c.hy + my,
          taken = want.some((q) => clear(q, X, Y, c.r) < -c.r * 0.5),
          off = X < c.r || X > W - c.r || Y < c.r || Y > H * 0.85;
        return { mx, my, cost: Math.hypot(mx, my) + (taken || off ? W : 0) };
      });
      const { mx, my } = ways.sort((a, b) => a.cost - b.cost)[0];
      c.hx += mx;
      c.hy += my;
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

  /* moves everything soft on by s seconds */
  function move(t, s) {
    for (let i = 0; i < nearby.length; i++)
      for (let j = i + 1; j < nearby.length; j++) {
        const a = nearby[i],
          b = nearby[j];
        if (a.gone >= 0 || b.gone >= 0 || !a.at || !b.at) continue;
        const ux = b.at[0] - a.at[0],
          uy = (b.at[1] - a.at[1]) * 0.88,
          d = Math.max(1, Math.hypot(ux, uy)),
          deep = a.r + b.r - d;
        if (deep <= 0) continue;
        const nx = ux / d,
          ny = uy / d,
          f = deep * 90 * s;
        a.vx -= nx * f;
        a.vy -= ny * f;
        b.vx += nx * f;
        b.vy += ny * f;
        press(a, nx, ny, (deep / a.r) * 60 * s);
        press(b, nx, ny, (deep / b.r) * 60 * s);
      }
    for (const o of balloons) {
      const { rope } = o,
        blow = wind(o.x, t) * o.z;
      if (o.gone < 0) {
        if (t >= o.wait) {
          o.vx += ((o.hx - o.dx) * 60 - o.vx * 8 + blow) * s;
          o.vy += ((o.hy - o.dy) * 60 - o.vy * 10.5) * s;
          o.dx += o.vx * s;
          o.dy += o.vy * s;
        }
        const at = pos(o),
          was = o.at ?? at,
          // How fast it really goes, whatever moves it.
          vx = (at[0] - was[0]) / s,
          vy = (at[1] - was[1]) / s,
          v = Math.hypot(vx, vy),
          pull = Math.min(0.17, v / (H * 9)) / Math.max(1, v * v);
        o.at = at;
        // Stretched along its way, on a spring: that is the wobble.
        [
          (vx * vx - 0.6 * vy * vy) * pull,
          (vy * vy - 0.6 * vx * vx) * pull + o.form,
          1.6 * vx * vy * pull,
        ].forEach((to, j) => {
          o.ev[j] += ((to - o.e[j]) * 820 - o.ev[j] * 7.5) * s;
          o.e[j] = clamp(o.e[j] + o.ev[j] * s, -0.3, 0.3);
        });
        const lean =
          Math.sin(t / 760 + o.ph) * 0.07 +
          clamp(vx / (H * 2.2) + blow / (H * 16), -0.42, 0.42);
        o.tv += ((lean - o.tilt) * 95 - o.tv * 7) * s;
        o.tilt += o.tv * s;
        o.whirl *= Math.exp(-1.7 * s);
        o.spin += (o.turn + o.whirl) * s;
      }
      // The knot, where the string is tied.
      const ky = o.r * 1.42,
        lx = -Math.sin(o.tilt) * ky,
        ly = Math.cos(o.tilt) * ky,
        kx = o.at[0] + lx * (1 + o.e[0]) + ly * o.e[2],
        kn = o.at[1] + ly * (1 + o.e[1]) + lx * o.e[2];
      if (!rope) {
        o.rope = Array.from({ length: LINKS + 1 }, (_, i) => {
          const x = kx + Math.sin(i * 1.3 + o.ph) * o.r * 0.12,
            y = kn + i * o.link;
          return { x, y, px: x, py: y };
        });
        continue;
      }
      rope.forEach((p, i) => {
        const x = p.x,
          y = p.y,
          keep = Math.exp(-3.2 * s);
        p.x += (p.x - p.px) * keep + blow * 0.5 * s * s * (i / LINKS);
        p.y += (p.y - p.py) * keep + H * 2.2 * s * s;
        p.px = x;
        p.py = y;
      });
      for (let n = 0; n < 4; n++) {
        // A burst balloon lets go of its string, which falls.
        if (o.gone < 0) ((rope[0].x = kx), (rope[0].y = kn));
        for (let i = 0; i < LINKS; i++) {
          const a = rope[i],
            b = rope[i + 1],
            ux = b.x - a.x,
            uy = b.y - a.y,
            d = Math.max(0.01, Math.hypot(ux, uy)),
            f = (d - o.link) / d,
            m = i || o.gone >= 0 ? 0.5 : 0;
          a.x += ux * f * m;
          a.y += uy * f * m;
          b.x -= ux * f * (1 - m);
          b.y -= uy * f * (1 - m);
        }
      }
    }
  }

  function step(t, dt) {
    now = t;
    // In short steps, so that a slow machine keeps the springs steady.
    const parts = clamp(Math.ceil(dt / 12), 1, 5),
      s = clamp(dt, 1, 60) / 1000 / parts;
    for (let i = 0; i < parts; i++) move(t, s);

    for (const o of throws) {
      if (t >= o.go) o.shot = true;
      if (o.shot && targets[o.i].popped < 0 && t >= o.hit) burst(o.i, t);
    }

    /* the balloons and their strings */
    back.begin(t, dt);
    const bg = back.g;
    bg.lineCap = bg.lineJoin = "round";
    for (const o of drawn) {
      const fade = o.gone < 0 ? 1 : 1 - (t - o.gone) / 800;
      if (fade <= 0) continue;
      const { rope } = o;
      if (rope) {
        bg.globalAlpha = (0.3 + 0.45 * o.z) * fade;
        bg.strokeStyle = "#f3f6ff";
        bg.lineWidth = Math.max(0.8, o.r * 0.028);
        bg.beginPath();
        bg.moveTo(rope[0].x, rope[0].y);
        for (let i = 1; i < LINKS; i++)
          bg.quadraticCurveTo(
            rope[i].x,
            rope[i].y,
            (rope[i].x + rope[i + 1].x) / 2,
            (rope[i].y + rope[i + 1].y) / 2,
          );
        bg.stroke();
        bg.globalAlpha = 1;
      }
      if (o.gone >= 0) continue;
      const [x, y] = o.at;
      let e = o.e;
      const due = throws.find((q) => targets[q.i].b === o);
      if (due && t > due.go - due.pull) {
        // It trembles while the dart draws back, and the point pushes it in before it goes.
        const [dx, dy] = heading(due, 0.9),
          l = Math.hypot(dx, dy) || 1,
          dent = clamp((t - due.hit + 45) / 45, 0, 1) ** 2 * 0.24,
          fear =
            Math.sin(t / 13) *
            0.016 *
            clamp((t - due.go + due.pull) / due.pull, 0, 1),
          nx = dx / l,
          ny = dy / l;
        e = [
          e[0] - dent * (nx * nx - 0.6 * ny * ny) + fear,
          e[1] - dent * (ny * ny - 0.6 * nx * nx) - fear,
          e[2] - dent * 1.6 * nx * ny,
        ];
      }
      o.art.draw(bg, { x, y, tilt: o.tilt, spin: o.spin, e });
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
      drawDart(bg, x, y, heading(o, q), LEN * z, o.roll + q * 7);
      bg.globalAlpha = 1;
    }
    for (let i = 0; i < targets.length; i++) sail(i, t);

    fly(dt);

    /* the darts still waiting, and the one that takes aim */
    for (const o of throws) {
      if (o.shot) continue;
      const a = clamp((t - IN * 0.3 - o.n * 60) / 460, 0, 1),
        up = 1 - (1 - a) ** 3 * (1 - 2 * a),
        look = easeInOut(
          clamp((t - o.since) / (o.go - o.since - o.pull), 0, 1),
        ),
        pull = easeInOut(clamp((t - o.go + o.pull) / o.pull, 0, 1)),
        bob = (1 - pull) * H * 0.007,
        // Its point: a little forward as it wakes, then back, trembling, to fly.
        base = [
          o.x + Math.sin(t / 410 + o.n * 1.9) * bob * 0.6,
          H * 0.775 + (1 - up) * H * 0.5 + Math.sin(t / 290 + o.n) * bob,
        ];
      o.from = base;
      const to = heading(o, 0),
        w = 0.16 + 0.84 * look,
        d = unit(UP.map((v, j) => v + (to[j] - v) * w)),
        off = H * (0.03 * look * (1 - pull) - 0.055 * pull),
        shiver = Math.sin(t / 8) * H * 0.0014 * pull;
      o.from = [base[0] + d[0] * off + shiver, base[1] + d[1] * off];
      o.roll = 0.55 + t / 1400 + o.n;
      drawDart(
        g,
        ...o.from,
        d,
        LEN * (REST + (1 - REST) * easeOut(look)),
        o.roll,
      );
    }

    /* the dart in the air, and the streak it leaves */
    for (const o of throws) {
      if (!o.shot || targets[o.i].popped >= 0) continue;
      const q = clamp((t - o.go) / FLY, 0, 1),
        [x, y, z] = spot(o, q);
      g.lineCap = "round";
      for (let j = 0; j < 12; j++) {
        const a = q - j * 0.035,
          b = a - 0.035;
        if (b < 0) break;
        const [ax, ay, az] = spot(o, a),
          [bx, by] = spot(o, b);
        g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - j / 12)})`;
        g.lineWidth = H * 0.018 * az * (1 - j / 13);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
      }
      if (q > o.lit) {
        o.lit = q + 0.09;
        add({
          k: "glint",
          x: x + rnd(-1, 1) * H * 0.02,
          y: y + rnd(0, 1) * H * 0.04,
          s: H * rnd(0.01, 0.02),
          a: rnd(0, 1),
          c: "#fffdf4",
          life: rnd(260, 480),
        });
      }
      drawDart(g, x, y, heading(o, q), LEN * z, o.roll + q * 7);
    }

    /* a jolt at the burst */
    const j = Math.max(0, 1 - (t - shake) / 200) ** 2 * H * 0.005;
    cam.style.transform = j
      ? `translate(${Math.sin(t * 0.11) * j}px, ${Math.cos(t * 0.13) * j}px)`
      : "none";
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
