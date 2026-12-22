// The presents of the gift scenes, one box or a pile of them (engine.js, groupEngine.js).
// Every part is painted once; the boxes are then only moved, so the browser never repaints
// them. Only the snow and paper that fly are drawn frame by frame.
import {
  clamp,
  easeOut,
  flying,
  mixUp,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";

// Plain satin papers: shade, colour and light, each with the ribbon that suits it.
const IVORY = ["#b9ab98", "#f6efe2", "#ffffff"],
  RED = ["#7d0c1c", "#d0213a", "#ff7683"];
const WRAPS = [
  { p: ["#7f0d1e", "#cf2139", "#f4596a"], r: IVORY },
  { p: ["#0a4f35", "#168a58", "#4cc48b"], r: RED },
  {
    p: ["#12306f", "#2a63c9", "#6c9ff2"],
    r: ["#8fa3bd", "#e6eef8", "#ffffff"],
  },
  { p: ["#c4b9ab", "#f3ece0", "#ffffff"], r: RED },
  {
    p: ["#4b1a6b", "#8240b4", "#b67fe0"],
    r: ["#b96f93", "#ffd0e2", "#ffffff"],
  },
];
/** n wraps, all different, in a random order. */
export const giftWraps = (n) => mixUp([...WRAPS]).slice(0, n);

// Sizes as shares of the box's own size s: the body, its mouth and the lid.
const BW = 0.4,
  BH = 0.58,
  LW = 0.445,
  LT = 0.625,
  LB = 0.475,
  TOP = 0.12,
  IN = 0.075;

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
const canvas = (w, h, ox, oy, k) => {
  const a = sheet(w, h, k);
  a.ox = ox;
  a.oy = oy;
  a.g.translate(ox, oy);
  return a;
};

// Satin ribbon running down from y0 to y1.
function ribbon(g, [lo, mid, hi], w, y0, y1) {
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [
    [0, lo],
    [0.12, mid],
    [0.36, hi],
    [0.55, mid],
    [0.88, mid],
    [1, lo],
  ]);
  g.fillRect(-w / 2, y0, w, y1 - y0);
  g.fillStyle = rgba(lo, 0.45);
  for (const x of [-0.4, 0.37]) g.fillRect(x * w, y0, w * 0.03, y1 - y0);
}

export function paintBody({ p: [lo, mid, hi], r }, s, k) {
  const a = canvas(s, s * 0.66, s / 2, s * 0.62, k),
    { g } = a,
    face = [
      [-BW * s, -BH * s],
      [BW * s, -BH * s],
      [BW * 0.965 * s, 0],
      [-BW * 0.965 * s, 0],
    ];
  g.save();
  poly(g, face);
  g.fillStyle = grad(g, -BW * s, 0, BW * s, 0, [
    [0, lo],
    [0.1, mid],
    [0.32, hi],
    [0.55, mid],
    [1, lo],
  ]);
  g.fill();
  g.clip();
  // A slanting sheen on the paper, and the dark that gathers near the ground.
  g.fillStyle = grad(g, -BW * s, -BH * s, BW * 0.7 * s, 0, [
    [0, "rgba(255,255,255,.16)"],
    [0.3, "rgba(255,255,255,0)"],
    [0.46, "rgba(255,255,255,.13)"],
    [0.6, "rgba(255,255,255,0)"],
  ]);
  g.fillRect(-s, -s, 2 * s, 2 * s);
  ribbon(g, r, s * 0.115, -BH * s, 0);
  g.fillStyle = grad(g, 0, -BH * s, 0, 0, [
    [0, "rgba(255,255,255,.1)"],
    [0.35, "rgba(0,0,0,0)"],
    [0.8, "rgba(4,8,30,.14)"],
    [1, "rgba(4,8,30,.42)"],
  ]);
  g.fillRect(-s, -s, 2 * s, 2 * s);
  // The folded edge of the paper round the mouth.
  g.fillStyle = rgba(hi, 0.75);
  g.fillRect(-BW * s, -BH * s, 2 * BW * s, s * 0.008);
  g.restore();
  return a;
}

// What shows of the inside once the lid is off: the far wall, lit from within.
export function paintInside({ p: [lo, mid] }, s, k) {
  const a = canvas(s, s * 0.8, s / 2, s * 0.76, k),
    { g } = a,
    y = -BH * s;
  poly(g, [
    [-BW * s, y + s * 0.01],
    [-(BW - IN) * s, y - TOP * s],
    [(BW - IN) * s, y - TOP * s],
    [BW * s, y + s * 0.01],
  ]);
  g.fillStyle = grad(g, 0, y - TOP * s, 0, y, [
    [0, mid],
    [0.25, lo],
    [1, "#fff4dc"],
  ]);
  g.fill();
  g.strokeStyle = rgba(mid, 1);
  g.lineWidth = s * 0.012;
  g.stroke();
  return a;
}

export function paintBow(g, [lo, mid, hi], s) {
  const loop = (dir, turn, L, w) => {
    g.save();
    g.scale(dir, 1);
    g.rotate(turn);
    const shape = () => {
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(0.22 * L, -0.95 * w, 0.95 * L, -1.15 * w, L, -0.2 * w);
      g.bezierCurveTo(1.03 * L, 0.42 * w, 0.42 * L, 0.45 * w, 0, 0);
    };
    shape();
    g.fillStyle = grad(g, 0, 0, L, -0.3 * w, [
      [0, lo],
      [0.28, mid],
      [0.55, hi],
      [0.8, mid],
      [1, lo],
    ]);
    g.fill();
    // Looking into the loop: the ribbon's own shaded back.
    g.beginPath();
    g.moveTo(0.2 * L, -0.12 * w);
    g.bezierCurveTo(
      0.42 * L,
      -0.62 * w,
      0.84 * L,
      -0.72 * w,
      0.87 * L,
      -0.24 * w,
    );
    g.bezierCurveTo(0.87 * L, 0.06 * w, 0.45 * L, 0.12 * w, 0.2 * L, -0.12 * w);
    g.fillStyle = grad(g, 0.2 * L, 0, 0.87 * L, 0, [
      [0, lo],
      [0.6, lo],
      [1, mid],
    ]);
    g.fill();
    g.fillStyle = "rgba(10,6,24,.2)";
    g.fill();
    // Gathers near the knot, and the light along the top edge.
    shape();
    g.clip();
    g.strokeStyle = rgba(lo, 0.55);
    g.lineWidth = s * 0.004;
    for (const q of [-0.5, -0.2, 0.12]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(0.16 * L, q * w * 0.7, 0.34 * L, q * w * 1.25);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,.6)";
    g.lineWidth = s * 0.009;
    g.beginPath();
    g.moveTo(0.3 * L, -0.74 * w);
    g.quadraticCurveTo(0.62 * L, -0.98 * w, 0.88 * L, -0.64 * w);
    g.stroke();
    g.restore();
  };
  const tail = (dir, x, y, w) => {
    g.save();
    g.scale(dir, 1);
    g.beginPath();
    g.moveTo(0, -w * 0.4);
    g.bezierCurveTo(x * 0.5, -w * 0.6, x * 0.7, y * 0.3, x + w * 0.5, y);
    g.lineTo(x - w * 0.02, y - w * 0.3);
    g.lineTo(x - w * 0.5, y + w * 0.12);
    g.bezierCurveTo(x * 0.45, y * 0.55, x * 0.3, w * 0.5, 0, w * 0.4);
    g.closePath();
    g.fillStyle = grad(g, 0, 0, x, y, [
      [0, lo],
      [0.35, mid],
      [0.6, hi],
      [1, mid],
    ]);
    g.fill();
    g.restore();
  };
  tail(1, s * 0.2, s * 0.17, s * 0.075);
  tail(-1, s * 0.17, s * 0.2, s * 0.075);
  loop(1, -1.02, s * 0.2, s * 0.12);
  loop(-1, -1.02, s * 0.2, s * 0.12);
  loop(1, -0.3, s * 0.27, s * 0.155);
  loop(-1, -0.3, s * 0.27, s * 0.155);
  g.beginPath();
  g.ellipse(0, -s * 0.012, s * 0.043, s * 0.05, 0, 0, TAU);
  g.fillStyle = grad(g, -s * 0.04, -s * 0.05, s * 0.04, s * 0.04, [
    [0, hi],
    [0.45, mid],
    [1, lo],
  ]);
  g.fill();
  g.strokeStyle = rgba(lo, 0.5);
  g.lineWidth = s * 0.004;
  for (const x of [-0.016, 0.004, 0.022]) {
    g.beginPath();
    g.moveTo(x * s, -s * 0.05);
    g.quadraticCurveTo(x * s * 1.5, -s * 0.01, x * s, s * 0.03);
    g.stroke();
  }
}

export function paintLid({ p: [lo, mid, hi], r }, s, k) {
  const a = canvas(s * 1.1, s * 0.75, s * 0.55, s * 0.5, k),
    { g } = a,
    h = (LT - LB) * s,
    w = LW * s,
    rib = s * 0.115;
  // The shadow it throws on the box goes when it goes.
  g.fillStyle = grad(g, 0, h, 0, h + s * 0.06, [
    [0, "rgba(6,6,28,.5)"],
    [1, "rgba(6,6,28,0)"],
  ]);
  g.fillRect(-BW * s, h, 2 * BW * s, s * 0.06);
  // The top, seen a little from above, with the ribbon running away over it.
  const top = -TOP * s,
    back = w - IN * s;
  poly(g, [
    [-w, 0.5],
    [-back, top],
    [back, top],
    [w, 0.5],
  ]);
  g.fillStyle = grad(g, -w, 0, w, top, [
    [0, mid],
    [0.4, hi],
    [1, mid],
  ]);
  g.fill();
  poly(g, [
    [-rib / 2, 0.5],
    [-rib * 0.41, top],
    [rib * 0.41, top],
    [rib / 2, 0.5],
  ]);
  g.fillStyle = grad(g, 0, 0, 0, top, [
    [0, r[2]],
    [1, r[1]],
  ]);
  g.fill();
  // The front rim.
  g.save();
  g.beginPath();
  g.roundRect(-w, 0, 2 * w, h, [0, 0, s * 0.012, s * 0.012]);
  g.fillStyle = grad(g, -w, 0, w, 0, [
    [0, lo],
    [0.08, mid],
    [0.32, hi],
    [0.55, mid],
    [1, lo],
  ]);
  g.fill();
  g.clip();
  ribbon(g, r, rib, 0, h);
  g.fillStyle = grad(g, 0, 0, 0, h, [
    [0, "rgba(255,255,255,.28)"],
    [0.1, "rgba(255,255,255,.06)"],
    [0.6, "rgba(0,0,0,0)"],
    [1, "rgba(4,8,30,.3)"],
  ]);
  g.fillRect(-w, 0, 2 * w, h);
  g.restore();
  // The bow's soft shadow, then the bow.
  g.save();
  g.translate(0, top * 0.45);
  g.scale(1, 0.3);
  const sh = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.27);
  sh.addColorStop(0, "rgba(6,6,28,.5)");
  sh.addColorStop(1, "rgba(6,6,28,0)");
  g.fillStyle = sh;
  g.fillRect(-s * 0.3, -s * 0.3, s * 0.6, s * 0.6);
  g.restore();
  g.translate(0, top * 0.62);
  paintBow(g, r, s);
  return a;
}

function paintShadow(s, k) {
  const a = canvas(s * 1.3, s * 0.3, s * 0.65, s * 0.15, k),
    { g } = a;
  g.scale(1, 0.2);
  const q = g.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 0.62);
  q.addColorStop(0, "rgba(2,14,18,.62)");
  q.addColorStop(1, "rgba(2,14,18,0)");
  g.fillStyle = q;
  g.fillRect(-s, -s, 2 * s, 2 * s);
  return a;
}

// The light out of an open box: a soft fan, widest and faintest at the top.
function paintBeam(s, k) {
  const h = s * 1.25,
    a = canvas(s * 2, h + s * 0.1, s, h, k),
    { g } = a;
  g.filter = `blur(${s * 0.075 * k}px)`;
  for (const [x0, x1, o] of [
    [0.34, 0.62, 0.3],
    [0.22, 0.4, 0.24],
    [0.1, 0.17, 0.2],
  ]) {
    poly(g, [
      [-x0 * s, 0],
      [-x1 * s, -h * 0.94],
      [x1 * s, -h * 0.94],
      [x0 * s, 0],
    ]);
    g.fillStyle = grad(g, 0, 0, 0, -h * 0.94, [
      [0, `rgba(255,246,222,${o})`],
      [0.5, `rgba(255,246,222,${o * 0.45})`],
      [1, "rgba(255,246,222,0)"],
    ]);
    g.fill();
  }
  return a;
}

/**
 * Set the presents up in `root`.
 *
 * boxes: [{ x, y, s, wrap, open, rise, card }] in stage pixels: x, y the middle of the
 * box's foot, s its size, open when it bursts open (ms), rise how far above the foot the
 * number comes to rest, card(holder) puts the number in and returns it. List the ones
 * further back first. The caller runs step(t, dt) every frame.
 */
export function giftPile({ root, W, H, D, boxes }) {
  const { k, still, live } = stage(root, W, H),
    FALL = Math.min(520, D * 0.17);

  // The snow they land on, and more presents out of focus behind.
  const ground = still();
  {
    const { g } = ground,
      feet = [...new Set(boxes.map((b) => b.y))].sort((a, b) => a - b),
      far = boxes[0].s * 0.62;
    const drift = (y, tilt, o) => {
      g.beginPath();
      g.moveTo(0, y + tilt * H);
      g.bezierCurveTo(
        W * 0.3,
        y - H * 0.035,
        W * 0.62,
        y + H * 0.03,
        W,
        y - tilt * H,
      );
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.closePath();
      g.fillStyle = grad(g, 0, y - H * 0.03, 0, Math.min(H, y + H * 0.42), [
        [0, `rgba(214,236,240,${o})`],
        [0.25, `rgba(150,196,200,${o * 0.6})`],
        [1, `rgba(90,150,150,${o * 0.12})`],
      ]);
      g.fill();
    };
    feet.forEach((y, i) => {
      const line = y - boxes[0].s * 0.16;
      if (!i) {
        // Painted small and blurred small, then drawn large: soft, and quick to make.
        const q = k * 0.25,
          soft = sheet(W, H, q);
        for (const x of [0.03, 0.115, 0.2, 0.8, 0.885, 0.97]) {
          const s = far * rnd(0.75, 1.15),
            w = pick(WRAPS),
            bx = x * W + rnd(-0.01, 0.01) * W;
          put(soft.g, paintBody(w, s, q), bx, line + H * 0.02);
          put(soft.g, paintLid(w, s, q), bx, line + H * 0.02 - LT * s);
        }
        const out = sheet(W, H, q);
        out.g.filter = `blur(${H * 0.007 * q}px) brightness(.62)`;
        out.g.drawImage(soft.cv, 0, 0, W, H);
        g.drawImage(out.cv, 0, 0, W, H);
      }
      drift(line, i % 2 ? -0.012 : 0.012, 0.62);
    });
    for (let i = 0; i < 70; i++) {
      const y = rnd(feet[0], H);
      g.fillStyle = `rgba(255,255,255,${rnd(0.15, 0.6)})`;
      g.beginPath();
      g.arc(rnd(0, W), y, rnd(0.6, 1.8), 0, TAU);
      g.fill();
    }
    ground.cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D * 0.1 });
  }

  const order = mixUp(boxes.map((_, i) => i));
  const all = boxes.map((b, i) => {
    const { s } = b,
      el = (z, parent = root) => {
        const e = document.createElement("div");
        e.style.cssText = `position:absolute;left:0;top:0;width:0;height:0;z-index:${z};will-change:transform`;
        parent.append(e);
        return e;
      };
    const lay = (a, parent, y = 0) => {
      a.cv.style.cssText = `position:absolute;left:${-a.ox}px;top:${y - a.oy}px;width:${a.w}px;height:${a.h}px`;
      parent.append(a.cv);
      return a.cv;
    };
    const place = el(i + 1);
    place.style.left = b.x + "px";
    place.style.top = b.y + "px";
    place.style.willChange = "auto";
    const shade = el(0, place);
    lay(paintShadow(s, k), shade);
    const behind = el(1, place),
      hold = el(2, place),
      front = el(3, place),
      lid = el(4, place);
    lay(paintInside(b.wrap, s, k), behind);
    const beam = lay(paintBeam(s, k / 5), hold, -BH * s);
    beam.style.opacity = 0;
    lay(paintBody(b.wrap, s, k), front);
    // Light that finds its way out under the lid while the box shakes.
    const leak = lay(paintGlow(s * 0.5, "255,244,214", k / 2), front, -LB * s);
    leak.style.transform = "scale(1,.16)";
    leak.style.opacity = 0;
    lay(paintLid(b.wrap, s, k), lid, -LT * s);
    const num = document.createElement("div");
    num.className = "gp-num";
    hold.append(num);
    const card = b.card(num);
    card.style.opacity = 0;
    const land = order.indexOf(i) * D * 0.045 + FALL + D * 0.02;
    return {
      ...b,
      shade,
      behind,
      front,
      lid,
      beam,
      leak,
      card,
      land,
      landed: false,
      off: null,
      ph: rnd(0, 6),
      side: Math.random() < 0.5 ? -1 : 1,
      lean: rnd(-7, 7),
    };
  });

  const air = live();
  air.cv.style.zIndex = boxes.length + 2;
  const { add, step: fly } = flying(air.g, H);

  const land = (o) => {
    o.landed = true;
    for (let i = 0; i < 16; i++) {
      const m = i % 2 ? 1 : -1;
      add({
        k: "puff",
        x: o.x + m * o.s * rnd(0.2, 0.42),
        y: o.y - o.s * 0.01,
        vx: m * rnd(0.1, 0.55) * H,
        vy: -rnd(0.02, 0.2) * H,
        s: o.s * rnd(0.07, 0.17),
        life: rnd(320, 620),
        fall: H * 0.25,
      });
    }
  };
  const burst = (o) => {
    const { s, x } = o,
      y = o.y - BH * s,
      [, mid, hi] = o.wrap.p;
    o.off = {
      x: 0,
      y: 0,
      vx: o.side * rnd(0.5, 0.66) * H,
      vy: -rnd(1.6, 1.8) * H,
      a: 0,
      va: o.side * rnd(150, 230),
    };
    for (let i = 0; i < 44; i++) {
      const a = -TAU / 4 + rnd(-0.8, 0.8),
        v = rnd(0.6, 2.3) * H;
      add({
        k: i % 4 ? "paper" : "flake",
        x: x + rnd(-0.26, 0.26) * s,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        drag: 2.6,
        a: rnd(0, TAU),
        va: rnd(-6, 6),
        sp: rnd(6, 13),
        s: H * rnd(0.004, 0.008),
        c: pick([mid, hi, o.wrap.r[1], "#ffffff"]),
        life: rnd(900, 1500),
        fall: H * 0.8,
      });
    }
    for (let i = 0; i < 12; i++)
      add({
        k: "glint",
        x: x + rnd(-0.6, 0.6) * s,
        y: y - rnd(0, 0.95) * s,
        vx: 0,
        vy: -0.03 * H,
        fall: 0,
        a: rnd(-0.2, 0.2),
        s: H * rnd(0.012, 0.026),
        c: "#fffdf4",
        life: rnd(320, 760),
        age: -rnd(0, 420),
      });
    // The number climbs out from inside and comes to rest over the box.
    const up = (h, q) => `translateY(${-h}px) scale(${q})`;
    o.card.animate(
      [
        { opacity: 0, transform: up(BH * 0.55 * s, 0.25) },
        { opacity: 1, transform: up(BH * s, 0.45), offset: 0.22 },
        { opacity: 1, transform: up(o.rise * 1.06, 1.08), offset: 0.68 },
        { opacity: 1, transform: up(o.rise, 1) },
      ],
      {
        duration: Math.max(400, D * 0.16),
        // The lid clears the way first.
        delay: 110,
        easing: "cubic-bezier(.25,.8,.35,1)",
        fill: "both",
      },
    );
  };

  return {
    step(t, dt) {
      const sec = dt / 1000;
      air.begin(t, dt);
      for (const o of all) {
        const { s } = o;
        let y = 0,
          rot = 0,
          sx = 1,
          sy = 1,
          gap = 0;
        if (t < o.land) {
          const q = clamp((t - o.land + FALL) / FALL, 0, 1);
          y = -(1 - q * q) * (o.y + s * 0.4);
          rot = o.lean * (1 - q);
          sy = 1 + 0.06 * q;
          sx = 1 - 0.04 * q;
        } else {
          if (!o.landed) land(o);
          // Squash on landing, then settle like jelly.
          const a = t - o.land,
            jelly = Math.exp(-a / 105) * Math.cos(a / 42) * 0.17;
          sy = 1 - jelly;
          sx = 1 + jelly * 0.6;
          gap = Math.max(0, Math.sin(Math.min(Math.PI, a / 70))) * 0.05 * s;
          if (t < o.open) {
            // It shakes in fits, each stronger, light showing under the lid.
            const p = clamp(
                (a - 160) / Math.max(200, o.open - o.land - 160),
                0,
                1,
              ),
              fit = 0.35 + 0.65 * Math.max(0, Math.sin(p * p * 15 + 0.4)),
              power = p * fit;
            rot += Math.sin(t / 27 + o.ph) * 5.5 * power;
            y -= Math.abs(Math.sin(t / 54 + o.ph)) * power * s * 0.055;
            gap += Math.abs(Math.sin(t / 33 + o.ph)) * power * s * 0.045;
            o.leak.style.opacity = (p * p * (0.45 + 0.55 * fit)).toFixed(3);
            // Holds its breath just before it goes.
            const hush = clamp((t - o.open + 110) / 110, 0, 1);
            sy -= 0.13 * hush;
            sx += 0.07 * hush;
            rot *= 1 - hush;
          } else {
            const b = t - o.open,
              jump = Math.exp(-b / 120) * Math.cos(b / 48) * 0.14;
            if (!o.off) burst(o);
            sy += jump;
            sx -= jump * 0.55;
            o.leak.style.opacity = Math.max(0, 1 - b / 160).toFixed(3);
            const glow = easeOut(clamp(b / 260, 0, 1));
            o.beam.style.opacity = (
              glow *
              (0.9 + 0.1 * Math.sin(t / 260 + o.ph))
            ).toFixed(3);
            o.beam.style.transform = `scale(${0.6 + 0.4 * glow},${0.4 + 0.6 * glow})`;
          }
        }
        const m = `translateY(${y}px) rotate(${rot}deg) scale(${sx},${sy})`;
        o.front.style.transform = o.behind.style.transform = m;
        const near = clamp(1 + y / (H * 0.6), 0, 1);
        o.shade.style.transform = `scale(${0.5 + 0.5 * near})`;
        o.shade.style.opacity = near * near;
        if (!o.off)
          o.lid.style.transform = `${m} translateY(${-gap}px) rotate(${gap * 0.14 * o.side}deg)`;
        else if (o.off.y < H * 1.5) {
          const f = o.off;
          f.vy += H * 2.3 * sec;
          f.x += f.vx * sec;
          f.y += f.vy * sec;
          f.a += f.va * sec;
          const pivot = LT * s;
          o.lid.style.transform = `translate(${f.x}px,${f.y - pivot}px) rotate(${f.a}deg) translateY(${pivot}px)`;
          // It falls out of the picture behind the presents, never across a number.
          o.lid.style.opacity = clamp(1 - (f.vy / H - 0.1) * 2.6, 0, 1);
        }
      }
      fly(dt);
    },
  };
}
