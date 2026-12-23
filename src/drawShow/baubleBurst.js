// The glass bauble ("bauble", single and group): it hangs over the stage, cracks in
// three knocks with light building up inside, and shatters, leaving its cap on the cord and
// the number in its place. In a group (scenes/baubleGroup.js) each number has one, in a
// colour of its own.
// The cracks run along the very edges it then breaks at, and each splinter is cut out of the
// painted bauble, silvered on the inside. Everything is painted once and then only moved.
import {
  clamp,
  easeOut,
  flying,
  paintGlow,
  put,
  rgba,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";

// The stage's own greens, with ivory glass and old gold. Nothing in a wristband's colour.
const GOLD = ["#6d5426", "#b89a5c", "#efe0b6"];

const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const radial = (g, x, y, r0, x1, y1, r1, stops) => {
  const q = g.createRadialGradient(x, y, r0, x1, y1, r1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const poly = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const canvas = (w, h, ox, oy, k) => {
  const a = sheet(w, h, k);
  a.ox = ox;
  a.oy = oy;
  a.g.translate(ox, oy);
  return a;
};

/* ---------- the bauble ---------- */

// Glass and enamel: ivory with a green band.
const GLASS = {
  g: ["#fffdf7", "#f0e9da", "#cdc2ab", "#877d68", "#3c3a30"],
  b: ["#0c3326", "#2b6b51", "#64a486"],
  ink: "#f7f0de",
};
// The glasses of a group: the same painting, each in one colour with ivory flakes on its band.
export const GLASSES = [
  {
    g: ["#f3c9cc", "#c25c68", "#93303f", "#5f1b28", "#2c0c13"],
    b: ["#3d0f1a", "#7d2636", "#b9606c"],
    ink: "#fbf1e0",
  },
  {
    g: ["#cfe4f0", "#6c9fc0", "#3d6f94", "#234a68", "#0e2333"],
    b: ["#12283c", "#2a5272", "#5f93b5"],
    ink: "#fbf1e0",
  },
  {
    g: ["#e3d3ee", "#9f7dbb", "#6d4c8b", "#46305e", "#1f1430"],
    b: ["#2a1a3d", "#533a70", "#8b6ba8"],
    ink: "#fbf1e0",
  },
  {
    g: ["#cdeadd", "#6db597", "#3b8569", "#1f5a45", "#0b2a20"],
    b: ["#0c3326", "#22614a", "#5aa384"],
    ink: "#fbf1e0",
  },
  {
    g: ["#f8dde4", "#dc9fb0", "#b87388", "#7f4a5c", "#38202a"],
    b: ["#542c3b", "#935468", "#cd8ea0"],
    ink: "#fff6ea",
  },
];
const TILT = 0.2;

/** A painted glass bauble of radius R, its middle at the origin. */
export function paintBall(R, k, glass = GLASS) {
  const a = canvas(R * 2.04, R * 2.04, R * 1.02, R * 1.02, k),
    { g } = a,
    { g: G, b: B, ink } = glass;
  // A point on the globe, seen from a little below its middle.
  const P = (lon, lat) => [
    R * Math.cos(lat) * Math.sin(lon),
    R *
      (Math.sin(lat) * Math.cos(TILT) +
        Math.cos(lat) * Math.cos(lon) * Math.sin(TILT)),
  ];
  const ring = (lat, back) => {
    const pts = [];
    for (let i = -20; i <= 20; i++) pts.push(P((i / 20) * 1.62, lat));
    return back ? pts.reverse() : pts;
  };
  const line = (lat, w, c) => {
    g.beginPath();
    ring(lat).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  const gold = grad(g, -R, 0, R, 0, [
    [0, GOLD[0]],
    [0.3, GOLD[2]],
    [0.5, GOLD[1]],
    [0.75, GOLD[2]],
    [1, GOLD[0]],
  ]);
  g.save();
  g.beginPath();
  g.arc(0, 0, R, 0, TAU);
  g.clip();
  g.fillStyle = radial(
    g,
    -0.34 * R,
    -0.4 * R,
    0,
    -0.1 * R,
    -0.12 * R,
    1.2 * R,
    [
      [0, G[0]],
      [0.32, G[1]],
      [0.62, G[2]],
      [0.86, G[3]],
      [1, G[4]],
    ],
  );
  g.fillRect(-R, -R, 2 * R, 2 * R);

  // The enamel band round the middle, with snowflakes between gold lines.
  const L = 0.29;
  poly(g, [...ring(-L), ...ring(L, true)]);
  g.fillStyle = grad(g, -R, 0, R, 0, [
    [0, B[0]],
    [0.3, B[2]],
    [0.52, B[1]],
    [1, B[0]],
  ]);
  g.fill();
  for (const m of [-1, 1]) {
    line(m * L, R * 0.03, gold);
    line(m * (L + 0.055), R * 0.009, gold);
    line(m * (L - 0.05), R * 0.007, gold);
  }
  const STEP = TAU / 11;
  for (let i = -3; i <= 3; i++) {
    const lon = i * STEP + 0.06,
      w = Math.cos(lon);
    if (w > 0.08) {
      const [x, y] = P(lon, 0);
      g.save();
      g.translate(x, y);
      g.scale(w, 1);
      g.strokeStyle = ink;
      g.lineCap = "round";
      snowflake(g, 0, 0, R * 0.155);
      g.restore();
    }
    // Between two flakes, a gold bead; above and below the band, gold drops.
    for (const [dl, lat, r] of [
      [0.5, 0, 0.022],
      [0, -0.44, 0.017],
      [0.5, -0.44, 0.017],
      [0, 0.44, 0.017],
      [0.5, 0.44, 0.017],
    ]) {
      const b = lon + dl * STEP,
        c = Math.cos(b);
      if (c < 0.06) continue;
      const [x, y] = P(b, lat);
      g.fillStyle = gold;
      g.beginPath();
      g.ellipse(x, y, R * r * c, R * r, 0, 0, TAU);
      g.fill();
    }
    for (const m of [-1, 1]) {
      const n = 7,
        l = [],
        r = [];
      for (let j = 0; j <= n; j++) {
        const u = j / n,
          lat = m * (0.54 + u * 0.44),
          s = 0.1 * Math.sin(Math.PI * Math.pow(u, 0.6)) * (1 - u * 0.2);
        l.push(P(lon - s, lat));
        r.unshift(P(lon + s, lat));
      }
      poly(g, [...l, ...r]);
      g.fillStyle = gold;
      g.fill();
    }
  }

  // Shade: darker away from the light, and green light from the stage along the far rim.
  g.fillStyle = radial(g, -0.28 * R, -0.34 * R, R * 0.35, 0, 0, R * 1.04, [
    [0, "rgba(14,20,12,0)"],
    [0.55, "rgba(14,20,12,.1)"],
    [0.85, "rgba(10,20,14,.42)"],
    [1, "rgba(6,18,12,.72)"],
  ]);
  g.fillRect(-R, -R, 2 * R, 2 * R);
  g.globalCompositeOperation = "screen";
  g.fillStyle = radial(g, -0.16 * R, -0.2 * R, R * 0.94, 0, 0, R * 1.16, [
    [0, "rgba(120,196,160,0)"],
    [0.5, "rgba(150,214,182,.5)"],
    [1, "rgba(120,196,160,0)"],
  ]);
  g.fillRect(-R, -R, 2 * R, 2 * R);
  // Little lights, small in the glass.
  for (const [x, y, r] of [
    [0.52, 0.5, 0.05],
    [0.66, 0.26, 0.036],
    [0.3, 0.72, 0.04],
    [-0.42, 0.68, 0.03],
    [0.62, -0.44, 0.034],
  ]) {
    g.fillStyle = radial(g, x * R, y * R, 0, x * R, y * R, r * 2 * R, [
      [0, "rgba(255,244,214,.9)"],
      [0.35, "rgba(255,240,206,.5)"],
      [1, "rgba(255,240,206,0)"],
    ]);
    g.fillRect(-R, -R, 2 * R, 2 * R);
  }
  g.globalCompositeOperation = "source-over";

  // A window in the glass, bent with it, and a smaller glint across from it.
  const pane = (a0, a1, r0, r1, o) => {
    g.beginPath();
    g.arc(0, 0, r1 * R, a0, a1);
    g.arc(0, 0, r0 * R, a1, a0, true);
    g.closePath();
    g.fillStyle = grad(g, -0.8 * R, -0.8 * R, -0.1 * R, -0.1 * R, [
      [0, `rgba(255,255,255,${o})`],
      [1, `rgba(255,255,255,${o * 0.35})`],
    ]);
    g.fill();
  };
  g.filter = `blur(${R * 0.012 * k}px)`;
  pane(-2.72, -2.3, 0.58, 0.84, 0.85);
  pane(-2.24, -1.96, 0.6, 0.85, 0.75);
  g.filter = `blur(${R * 0.02 * k}px)`;
  pane(0.55, 1.05, 0.86, 0.91, 0.55);
  g.filter = "none";
  g.restore();
  return a;
}

/** The gold cap, its wire loop, and the ring the cord goes through; origin: the ball's. */
export function paintCap(R, k) {
  const a = canvas(R * 0.8, R * 0.72, R * 0.4, R * 1.56, k),
    { g } = a,
    y = -0.965 * R,
    w = 0.175 * R,
    h = 0.17 * R;
  g.strokeStyle = GOLD[1];
  g.lineWidth = R * 0.024;
  g.beginPath();
  g.ellipse(0, y - h - R * 0.1, R * 0.062, R * 0.105, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = GOLD[2];
  g.lineWidth = R * 0.008;
  g.stroke();
  const metal = grad(g, -w, 0, w, 0, [
    [0, GOLD[0]],
    [0.22, GOLD[1]],
    [0.36, "#fff6da"],
    [0.52, GOLD[1]],
    [0.85, GOLD[0]],
    [1, GOLD[1]],
  ]);
  g.fillStyle = metal;
  // A crimped skirt under a domed top.
  g.beginPath();
  g.moveTo(-w, y - h * 0.8);
  g.quadraticCurveTo(0, y - h * 1.35, w, y - h * 0.8);
  g.lineTo(w * 1.1, y);
  for (let i = 0; i < 8; i++) {
    const x1 = w * 1.1 * (1 - (i + 1) / 4);
    g.quadraticCurveTo(x1 + w * 0.14, y + h * 0.36, x1, y + h * 0.06);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = rgba(GOLD[0], 0.6);
  g.lineWidth = R * 0.007;
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    g.moveTo(i * w * 0.25, y - h * 0.74);
    g.lineTo(i * w * 0.275, y + h * 0.05);
  }
  g.stroke();
  g.strokeStyle = rgba(GOLD[2], 0.9);
  g.lineWidth = R * 0.01;
  g.beginPath();
  g.moveTo(-w, y - h * 0.78);
  g.quadraticCurveTo(0, y - h * 0.62, w, y - h * 0.78);
  g.stroke();
  return a;
}

/* ---------- how it breaks ---------- */

/**
 * The disc of radius R broken the way struck glass breaks: crooked rays out of the point it
 * is hit at, joined by shorter cracks across. cells: the pieces; cracks: [from, to, how far
 * from that point it starts, whether it is a ray].
 */
function shatter(R, hx, hy) {
  const RAYS = 11,
    AT = [0, 0.17, 0.4, 0.7, 1],
    turn = rnd(0, TAU);
  const spots = Array.from({ length: RAYS }, (_, i) => {
    const a = turn + ((i + rnd(-0.3, 0.3)) / RAYS) * TAU;
    return AT.map((f, n) => {
      const b = a + (n && n < 4 ? rnd(-0.11, 0.11) : 0),
        c = Math.cos(b),
        d = Math.sin(b),
        // How far the rim is in that direction.
        m = hx * c + hy * d,
        rim = -m + Math.sqrt(m * m + R * R - hx * hx - hy * hy),
        l = rim * (n && n < 4 ? f * rnd(0.78, 1.2) : f);
      return [hx + c * l, hy + d * l];
    });
  });
  const cells = [],
    cracks = [],
    crack = (p, q, ray) =>
      cracks.push([p, q, Math.hypot(p[0] - hx, p[1] - hy), ray]);
  spots.forEach((s, i) => {
    const o = spots[(i + 1) % RAYS];
    for (let n = 0; n < 4; n++) crack(s[n], s[n + 1], true);
    // The rim between the two rays.
    const a0 = Math.atan2(s[4][1], s[4][0]);
    let a1 = Math.atan2(o[4][1], o[4][0]);
    if (a1 < a0) a1 += TAU;
    const rim = [1, 2, 3, 4, 5].map((u) => {
      const a = a0 + ((a1 - a0) * u) / 6;
      return [Math.cos(a) * R, Math.sin(a) * R];
    });
    cells.push([s[0], s[1], o[1]]);
    crack(s[1], o[1], false);
    // Some pieces stay whole from one ring to the next, others split across a corner.
    const long = Math.random() < 0.35;
    if (long) cells.push([s[1], s[2], s[3], o[3], o[2], o[1]]);
    else {
      crack(s[2], o[2], false);
      if (Math.random() < 0.4) {
        cells.push([s[1], s[2], o[2]], [s[1], o[2], o[1]]);
        crack(s[1], o[2], false);
      } else cells.push([s[1], s[2], o[2], o[1]]);
      cells.push([s[2], s[3], o[3], o[2]]);
    }
    crack(s[3], o[3], false);
    if (Math.random() < 0.5) {
      cells.push(
        [s[3], s[4], ...rim.slice(0, 3)],
        [s[3], ...rim.slice(2), o[4], o[3]],
      );
      crack(s[3], rim[2], false);
    } else cells.push([s[3], s[4], ...rim, o[4], o[3]]);
  });
  return { cells, cracks };
}

/** One piece of the bauble: its painted side, and the silver of the inside. */
function splinter(ball, pts, R, k, glass) {
  let cx = 0,
    cy = 0;
  for (const [x, y] of pts) {
    cx += x / pts.length;
    cy += y / pts.length;
  }
  const r = Math.max(...pts.map(([x, y]) => Math.hypot(x - cx, y - cy))) + 2,
    own = pts.map(([x, y]) => [x - cx, y - cy]);
  const side = (fill) => {
    const a = canvas(r * 2, r * 2, r, r, k),
      { g } = a;
    poly(g, own);
    g.save();
    g.clip();
    fill(g);
    g.restore();
    // The broken edge catches the light.
    g.lineJoin = "round";
    g.strokeStyle = "rgba(255,255,255,.7)";
    g.lineWidth = R * 0.011;
    g.stroke();
    return a;
  };
  const t = rnd(0, TAU),
    dx = Math.cos(t) * r,
    dy = Math.sin(t) * r;
  return {
    cx,
    cy,
    r,
    front: side((g) => put(g, ball, -cx, -cy)),
    back: side((g) => {
      g.fillStyle = grad(g, -dx, -dy, dx, dy, [
        [0, glass?.g[2] ?? "#6f8a80"],
        [0.35, glass?.g[0] ?? "#dfe9e4"],
        [0.5, "#ffffff"],
        [0.62, glass?.g[1] ?? "#b4c7be"],
        [1, glass?.g[3] ?? "#4d6a5f"],
      ]);
      g.fillRect(-r, -r, 2 * r, 2 * r);
    }),
  };
}

/**
 * Hang the bauble up in `root`. card(holder) puts the number in and returns it. The caller
 * runs step(t, dt) every frame, on past D as well while the scene gives way.
 *
 * For one of several, one says { x, y, R, glass, at }: its place, radius, colours and when it
 * breaks. They share the layers { k, under, over }, which the caller clears every frame.
 */
export function baubleBurst({ root, W, H, D, card, one, layers }) {
  const own = layers ? null : stage(root, W, H),
    k = layers?.k ?? own.k,
    R = one?.R ?? Math.min(W * 0.16, H * 0.28),
    // The middle of the area the number is centred in.
    CX = one?.x ?? W / 2,
    CY = one?.y ?? H * 0.55,
    // What flies off goes as far as suits the size of the bauble.
    F = one ? one.R / 0.28 : H,
    // The cord comes down from above the stage.
    TOP = -H * 0.02,
    BREAK = one?.at ?? D * 0.56,
    KNOCKS = [
      [BREAK - D * 0.29, 0.42],
      [BREAK - D * 0.17, 0.95],
      [BREAK - D * 0.07, 2.2],
    ];

  const ball = paintBall(R, k, one?.glass),
    cap = paintCap(R, k),
    hx = rnd(-0.22, 0.22) * R,
    hy = rnd(-0.12, 0.16) * R,
    { cells, cracks } = shatter(R, hx, hy);
  // The neck that stays in the cap, torn off along its lower edge.
  const neck = canvas(R, R * 0.4, R * 0.5, R * 1.02, k);
  poly(neck.g, [
    [-0.4 * R, -1.02 * R],
    [-0.34 * R, -0.9 * R],
    [-0.22 * R, -0.86 * R],
    [-0.15 * R, -0.77 * R],
    [-0.03 * R, -0.87 * R],
    [0.08 * R, -0.74 * R],
    [0.17 * R, -0.87 * R],
    [0.31 * R, -0.84 * R],
    [0.4 * R, -1.02 * R],
  ]);
  neck.g.clip();
  put(neck.g, ball, 0, 0);

  const glow = paintGlow(R * 1.9, "255,244,216", k / 4),
    inner = paintGlow(R, "255,246,220", k / 2);
  const under = layers?.under ?? own.live(),
    holder = document.createElement("div");
  holder.className = "bb-num";
  if (one) holder.style.cssText = `left:${CX}px;top:${CY}px`;
  root.insertBefore(holder, layers?.over.cv ?? null);
  const number = card(holder);
  number.style.opacity = 0;
  const over = layers?.over ?? own.live(),
    { add, step: fly } = flying(over.g, F);

  // Splinters: x, y from the bauble's middle, z toward the viewer.
  const pieces = cells.map((pts) => {
    const p = splinter(ball, pts, R, k, one?.glass),
      dx = p.cx - hx,
      dy = p.cy - hy,
      d = Math.hypot(dx, dy) || 1,
      a = d < R * 0.12 ? rnd(0, TAU) : Math.atan2(dy, dx) + rnd(-0.2, 0.2),
      v = F * rnd(0.95, 1.9) * (1.15 - 0.3 * (d / R));
    return {
      ...p,
      x: p.cx,
      y: p.cy,
      z: 0,
      vx: Math.cos(a) * v * 1.25,
      vy: Math.sin(a) * v - F * 0.32,
      // Of several, few come close: they would hide the numbers beside them.
      vz: one ? rnd(-1.1, 0.42) : rnd(-0.9, 1.5),
      axis: rnd(0, TAU),
      flip: 0,
      vf: rnd(5, 13) * (Math.random() < 0.5 ? -1 : 1),
      spin: 0,
      vs: rnd(-4, 4),
      shine: rnd(0.5, 0.95),
    };
  });
  // Glass dust and slivers, too small to be cut from the painting.
  let dust = [];
  const sliver = (x, y, vx, vy, s, life) =>
    dust.push({
      x,
      y,
      vx,
      vy,
      s,
      life,
      age: 0,
      a: rnd(0, TAU),
      va: rnd(-14, 14),
      sp: rnd(8, 20),
      c: Math.random() < 0.7 ? "#f6f2e6" : (one?.glass.g[1] ?? "#a9cdb9"),
      q: [rnd(0.3, 0.7), rnd(-0.6, 0.6)],
    });

  let now = 0,
    // Once the number leaves: { t, ms, x, y }, when, for how long, and where it goes.
    left = null,
    knock = 0,
    broken = false,
    // The swing: angle and speed, and the cord's stretch, each on a spring.
    ang = 0.11,
    va = 0,
    drop = -F * 0.34,
    vd = F * 1.4;

  // Where a point of the bauble is on the screen now.
  const at = (x, y) => {
    const l = CY - TOP + drop + y;
    return [
      CX - Math.sin(ang) * l + Math.cos(ang) * x,
      TOP + Math.cos(ang) * l + Math.sin(ang) * x,
    ];
  };

  const smash = () => {
    broken = true;
    const [bx, by] = at(0, 0);
    for (const p of pieces) {
      p.x += bx - CX;
      p.y += by - CY;
    }
    // Freed of its weight, the cord springs back up.
    vd = -F * 1.5;
    va += rnd(0.5, 1) * (Math.random() < 0.5 ? -1 : 1);
    add({ k: "flash", x: bx, y: by, r: R * 0.95, life: 260 });
    for (let i = 0; i < 90; i++) {
      const a = rnd(0, TAU),
        v = F * rnd(0.5, 2.6),
        r = Math.sqrt(Math.random()) * R * 0.9;
      sliver(
        bx + Math.cos(a) * r,
        by + Math.sin(a) * r,
        Math.cos(a) * v,
        Math.sin(a) * v - F * 0.2,
        F * rnd(0.003, 0.011),
        rnd(600, 1300),
      );
    }
    for (let i = 0; i < 16; i++)
      add({
        k: "glint",
        x: CX + rnd(-1.9, 1.9) * R,
        y: CY + rnd(-1.05, 1.05) * R,
        vx: 0,
        vy: 0,
        fall: F * 0.05,
        a: rnd(-0.25, 0.25),
        s: F * rnd(0.014, 0.032),
        c: "#fffdf4",
        life: rnd(300, 700),
        age: -rnd(0, 520),
      });
  };

  const drawCracks = (g, reach, light) => {
    g.lineCap = "round";
    // Rays first, then the finer cracks across.
    for (const [ray, w] of [
      [true, 1],
      [false, 0.6],
    ]) {
      g.beginPath();
      for (const [p, q, d, r] of cracks) {
        if (r !== ray) continue;
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          u = clamp((reach - d) / l, 0, 1);
        if (!u) continue;
        g.moveTo(p[0], p[1]);
        g.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u);
      }
      // Light seeping out, the dark of the split, and its bright edge.
      g.strokeStyle = `rgba(255,240,200,${0.08 + 0.3 * light})`;
      g.lineWidth = R * w * (0.02 + 0.05 * light);
      g.stroke();
      g.strokeStyle = `rgba(30,28,18,${0.8 * (1 - light * 0.8)})`;
      g.lineWidth = R * w * 0.015;
      g.stroke();
      g.strokeStyle = `rgba(255,252,240,${0.5 + 0.5 * light})`;
      g.lineWidth = R * w * (0.006 + 0.008 * light);
      g.stroke();
    }
  };

  const drawPiece = (g, p) => {
    const s = (p.small ?? 1) / (1 - clamp(p.z, -1.5, 0.62)),
      turn = Math.cos(p.flip);
    g.save();
    const far = s / (p.small ?? 1);
    g.translate(CX + p.x * far, CY + p.y * far);
    g.rotate(p.axis);
    g.scale(s, s * (Math.abs(turn) < 0.06 ? 0.06 : turn));
    g.rotate(p.spin - p.axis);
    const face = turn > 0 ? p.front : p.back;
    put(g, face, 0, 0);
    // A flash of light as it turns through the right angle.
    const lit = 1 - Math.abs(Math.abs(turn) - p.shine) * 7;
    if (lit > 0 && p.flip) {
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = lit * 0.75;
      put(g, p.back, 0, 0);
    }
    g.restore();
  };

  /**
   * The glass after the number has left: it hangs in the air for a moment, then every piece
   * is drawn in a turn after the number and is gone when it gets there.
   */
  const gather = (g, o, t) => {
    const u = (t - left.t) / left.ms,
      tx = left.x - CX,
      ty = left.y - CY;
    pieces.forEach((p, i) => {
      p.from ??= [p.x - tx, Math.min(p.y, F * 0.62) - ty, p.z];
      const q = clamp((u - 0.1 - 0.3 * (i / pieces.length)) / 0.5, 0, 1),
        e = q * q * (2 - q),
        a = e * 1.5,
        r = (1 - e) * (1 + 0.12 * Math.sin(q * Math.PI));
      if (q >= 1) return;
      const [x, y, z] = p.from;
      p.x = tx + (x * Math.cos(a) - y * Math.sin(a)) * r;
      p.y = ty + (x * Math.sin(a) + y * Math.cos(a)) * r;
      // Nearer to us or further off, it ends up as deep as the number.
      p.z = z * (1 - e);
      p.small = 1 - 0.72 * e;
      drawPiece(p.vz > 0.35 ? o : g, p);
    });
  };

  return {
    /** The number leaves for x, y on the stage; what is left goes within ms. */
    leave(ms, x, y) {
      left = { t: now, ms, x, y };
    },
    step(t, dt) {
      const sec = dt / 1000;
      now = t;
      if (!layers) {
        under.begin(t, dt);
        over.begin(t, dt);
      }
      const g = under.g,
        o = over.g;

      // The bauble drops in on its cord, bobs and swings.
      const bob = broken ? 260 : 420;
      // With the number gone the cord is pulled up out of the picture.
      if (left && t - left.t > left.ms * 0.12) vd -= H * 9 * sec;
      else vd += (-bob * drop - 15 * vd) * sec;
      drop += vd * sec;
      va += (-30 * ang - (broken ? 1.6 : 2.4) * va) * sec;
      ang += va * sec;

      while (!broken && knock < 3 && t >= KNOCKS[knock][0]) {
        // Each knock cracks it further, jolts it and lets a few chips fall.
        va += (knock % 2 ? 1 : -1) * (0.35 + 0.22 * knock);
        vd += F * (0.22 + 0.12 * knock);
        for (let i = 0; i < 5 + knock * 5; i++) {
          const a = rnd(0, TAU),
            [x, y] = at(hx + rnd(-0.25, 0.25) * R, hy + rnd(-0.25, 0.25) * R);
          sliver(
            x,
            y,
            Math.cos(a) * F * rnd(0.1, 0.5),
            Math.sin(a) * F * 0.35 - F * 0.1,
            F * rnd(0.003, 0.007),
            rnd(400, 800),
          );
        }
        const [x, y] = at(hx, hy);
        add({
          k: "glint",
          x,
          y,
          a: 0.2,
          s: F * (0.05 + 0.02 * knock),
          c: "#fffdf4",
          life: 220,
        });
        knock++;
      }
      if (!broken && t >= BREAK) smash();

      // Light behind: it grows inside the glass, then stays softly round the number.
      const inside = knock
        ? clamp((t - KNOCKS[0][0]) / (BREAK - KNOCKS[0][0]), 0, 1)
        : 0;
      const [bx, by] = at(0, 0),
        since = t - BREAK;
      g.save();
      g.globalAlpha = broken
        ? 0.8 * Math.exp(-since / 130) + 0.15
        : 0.12 + inside ** 2 * 0.6;
      if (left)
        g.globalAlpha *= clamp(1 - (t - left.t) / (left.ms * 0.5), 0, 1);
      if (broken) {
        const s = 1 + 0.35 * easeOut(clamp(since / 300, 0, 1));
        g.translate(CX, CY);
        g.scale(s * 1.35, s);
        put(g, glow, 0, 0);
      } else put(g, glow, bx, by);
      g.restore();

      // The cord, then what hangs on it.
      const [lx, ly] = at(0, -1.33 * R);
      g.strokeStyle = GOLD[0];
      g.lineWidth = Math.max(1.6, H * 0.0055);
      g.beginPath();
      g.moveTo(CX, TOP);
      g.lineTo(lx, ly);
      g.stroke();
      g.strokeStyle = GOLD[2];
      g.lineWidth *= 0.45;
      g.stroke();
      g.save();
      g.translate(bx, by);
      g.rotate(ang);
      if (!broken) {
        // It trembles harder as the light presses outward.
        const m = inside ** 2 * R * 0.02;
        g.translate(rnd(-m, m), rnd(-m, m));
        put(g, ball, 0, 0);
        if (knock) {
          const [t0, r1] = KNOCKS[knock - 1],
            r0 = knock > 1 ? KNOCKS[knock - 2][1] : 0,
            q = easeOut(clamp((t - t0) / 90, 0, 1));
          g.save();
          g.beginPath();
          g.arc(0, 0, R * 0.995, 0, TAU);
          g.clip();
          g.globalCompositeOperation = "screen";
          g.globalAlpha = 0.15 + 0.8 * inside ** 1.6;
          g.translate(hx * 0.5, hy * 0.5);
          g.scale(1.15, 1.15);
          put(g, inner, 0, 0);
          g.restore();
          // The cracks stop at the rim.
          g.save();
          g.beginPath();
          g.arc(0, 0, R * 0.995, 0, TAU);
          g.clip();
          drawCracks(g, (r0 + (r1 - r0) * q) * R, inside);
          g.restore();
        }
      } else put(g, neck, 0, 0);
      put(g, cap, 0, 0);
      g.restore();

      if (broken) {
        for (const p of pieces) {
          p.flip += p.vf * sec * (left ? 0.5 : 1);
          p.spin += p.vs * sec;
          if (left) continue;
          const e = Math.exp(-1.5 * sec);
          p.vx *= e;
          p.vy = p.vy * e + F * 2.5 * sec;
          p.x += p.vx * sec;
          p.y += p.vy * sec;
          p.z += p.vz * sec;
          if (CY + p.y < H * 1.75) drawPiece(p.vz > 0.35 ? o : g, p);
        }
        if (left) gather(g, o, t);
        // The number was inside all along: it comes forward out of the glass.
        const q = clamp((since - 20) / Math.min(430, D * 0.3), 0, 1),
          back = 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2;
        number.style.opacity = clamp(q * 5, 0, 1);
        number.style.transform =
          q < 1 ? `scale(${0.34 + 0.66 * back})` : "none";
      }

      dust = dust.filter((q) => (q.age += dt) < q.life);
      for (const q of dust) {
        const e = Math.exp(-2.2 * sec);
        q.vx *= e;
        q.vy = q.vy * e + F * 1.9 * sec;
        q.x += q.vx * sec;
        q.y += q.vy * sec;
        const f = q.age / q.life,
          lit = Math.abs(Math.cos((q.age / 1000) * q.sp + q.a));
        o.save();
        o.globalAlpha = (0.35 + 0.65 * lit) * (f > 0.7 ? (1 - f) / 0.3 : 1);
        o.translate(q.x, q.y);
        o.rotate(q.a + (q.age / 1000) * q.va);
        o.scale(1, 0.3 + 0.7 * lit);
        o.fillStyle = q.c;
        poly(o, [
          [-q.s, -q.s * 0.4],
          [q.s, -q.s * q.q[0]],
          [q.s * q.q[1], q.s * 0.9],
        ]);
        o.fill();
        o.restore();
      }
      fly(dt);
    },
  };
}
