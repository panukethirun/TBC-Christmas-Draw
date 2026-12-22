// The stage-light scene: a dark theatre set for a Christmas play, number cards standing in a
// row, and big lamps on a bar above that swing from card to card, then all come to rest on
// one. The set and the lamps are painted once. A frame lays the dark over the set, cuts the
// light out of it, and draws the beams in the haze. The lamps stay lit after the draw: see
// rig below, and spotCard.js, which leads them from there.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  paintGlow,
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
const smooth = (v) => {
  const q = clamp(v, 0, 1);
  return q * q * (3 - 2 * q);
};
// Warm white in the middle, a breath of ice and mint at the sides.
const LIGHTS = ["220,238,250", "255,242,214", "222,246,230"];

/* ---------- light ---------- */

// A picture worked out point by point: at(x, y), both from -1 to 1, gives its strength.
function paintLight(w, h, rgb, at) {
  const s = sheet(w, h, 1),
    px = s.g.createImageData(w, h),
    c = rgb.split(",").map(Number);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      px.data[i] = c[0];
      px.data[i + 1] = c[1];
      px.data[i + 2] = c[2];
      px.data[i + 3] =
        255 * clamp(at((x / (w - 1)) * 2 - 1, (y / (h - 1)) * 2 - 1), 0, 1);
    }
  s.g.putImageData(px, 0, 0);
  return s.cv;
}
// How wide a beam is at the lens, of its width on the floor.
const NECK = 0.17;
// A beam in the haze, from the lens (top) to the floor: brightest in its core and up by the
// lens, thinning out on the way down.
const paintBeam = (rgb, neck = NECK) =>
  paintLight(220, 260, rgb, (x, y) => {
    const v = (y + 1) / 2,
      u = Math.abs(x) / (neck + (1 - neck) * v),
      edge = smooth((1 - u) / 0.3);
    return (
      edge *
      (0.6 + 0.4 * (1 - u)) *
      (0.13 + 0.62 * (1 - v) ** 1.7) *
      smooth((1 - v) / 0.12 + 0.15)
    );
  });
// What it lights on a card: an upright patch with a soft edge.
const paintHit = () =>
  paintLight(150, 190, "0,0,0", (x, y) =>
    smooth((1 - (Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4) ** (1 / 3.4)) / 0.24),
  );
const paintPool = (rgb) =>
  paintLight(240, 120, rgb, (x, y) => smooth((1 - Math.hypot(x, y)) / 0.32));

/* ---------- the set ---------- */

// A wooden cut-out of a snowy fir, propped on the stage. x: its middle, y: its foot.
function paintFir(g, x, y, h, tone) {
  const w = h * 0.54,
    [lit, body, dark] = tone;
  g.fillStyle = "#3c2a1c";
  g.fillRect(x - h * 0.03, y - h * 0.13, h * 0.06, h * 0.13);
  for (let i = 0; i < 4; i++) {
    // From the lowest skirt up, each one over the last.
    const top = y - h * (0.5 + i * 0.167),
      foot = y - h * (0.1 + i * 0.19),
      r = (w / 2) * (1 - i * 0.2);
    const skirt = () => {
      g.beginPath();
      g.moveTo(x, top);
      g.quadraticCurveTo(x + r * 0.3, foot - h * 0.1, x + r, foot);
      for (let j = 0; j < 4; j++) {
        const x1 = x + r - ((j + 1) * r) / 2;
        g.quadraticCurveTo(x1 + r / 4, foot + h * 0.05, x1, foot);
      }
      g.quadraticCurveTo(x - r * 0.3, foot - h * 0.1, x, top);
      g.closePath();
    };
    skirt();
    g.fillStyle = grad(g, x - r, 0, x + r, 0, [
      [0, lit],
      [0.45, body],
      [1, dark],
    ]);
    g.fill();
    g.save();
    skirt();
    g.clip();
    // Its shade on the skirt below, and snow on the tip.
    g.strokeStyle = "rgba(4,18,13,.5)";
    g.lineWidth = h * 0.02;
    skirt();
    g.stroke();
    g.fillStyle = "#e6e8da";
    g.beginPath();
    g.moveTo(x - r, top - h * 0.02);
    g.lineTo(x + r, top - h * 0.02);
    g.lineTo(x + r * 0.42, top + h * 0.12);
    g.quadraticCurveTo(x + r * 0.2, top + h * 0.07, x, top + h * 0.12);
    g.quadraticCurveTo(
      x - r * 0.2,
      top + h * 0.17,
      x - r * 0.42,
      top + h * 0.1,
    );
    g.fill();
    g.restore();
  }
}

/** Velvet at the back, boards in front, a row of firs, and a foot for each card. */
function paintSet(g, W, H, { FLOOR, cards, cw, foot }) {
  const folds = Math.round(W / (H * 0.085)),
    f = W / folds;
  g.fillStyle = "#1b4a3b";
  g.fillRect(0, 0, W, FLOOR);
  for (let i = 0; i < folds; i++) {
    const x = i * f,
      s = rnd(0.32, 0.46) * f;
    g.fillStyle = grad(g, x, 0, x + f, 0, [
      [0, "#0c2a20"],
      [s / f, "#2f6b56"],
      [s / f + 0.14, "#3b7c65"],
      [0.8, "#174234"],
      [1, "#0c2a20"],
    ]);
    g.fillRect(x, 0, f + 1, FLOOR);
  }
  g.fillStyle = grad(g, 0, 0, 0, FLOOR, [
    [0, "rgba(3,14,10,.82)"],
    [0.45, "rgba(3,14,10,.2)"],
    [0.9, "rgba(3,14,10,.1)"],
    [1, "rgba(3,14,10,.7)"],
  ]);
  g.fillRect(0, 0, W, FLOOR);

  /* the boards, running towards us */
  g.fillStyle = grad(g, 0, FLOOR, 0, H, [
    [0, "#4b3524"],
    [0.3, "#765538"],
    [1, "#5a3f29"],
  ]);
  g.fillRect(0, FLOOR, W, H - FLOOR);
  const far = H * 0.15,
    near = H * 0.27,
    n = Math.ceil(W / far / 2) + 1;
  for (let i = -n; i <= n; i++) {
    const a = W / 2 + i * far,
      b = W / 2 + i * near;
    if (i % 2) {
      g.fillStyle = "rgba(255,226,178,.055)";
      g.beginPath();
      g.moveTo(a, FLOOR);
      g.lineTo(a + far, FLOOR);
      g.lineTo(b + near, H);
      g.lineTo(b, H);
      g.fill();
    }
    g.strokeStyle = "rgba(24,13,6,.6)";
    g.lineWidth = H * 0.0028;
    g.beginPath();
    g.moveTo(a, FLOOR);
    g.lineTo(b, H);
    g.stroke();
  }
  g.fillStyle = grad(g, 0, FLOOR, 0, FLOOR + H * 0.05, [
    [0, "rgba(8,6,3,.6)"],
    [1, "rgba(8,6,3,0)"],
  ]);
  g.fillRect(0, FLOOR, W, H * 0.05);

  /* the firs, standing between the cards */
  const tones = [
      ["#6d9f86", "#3c705a", "#1b4334"],
      ["#8db39b", "#547f6a", "#2a5140"],
      ["#5b8d78", "#2d5e4b", "#12382b"],
    ],
    gap = cards[1].x - cards[0].x;
  for (let i = 0; i <= cards.length; i++) {
    const x = cards[0].x + (i - 0.5) * gap + rnd(-0.05, 0.05) * gap,
      h = H * rnd(0.36, 0.5),
      y = FLOOR + H * rnd(0.018, 0.034);
    g.fillStyle = "rgba(10,6,3,.4)";
    g.beginPath();
    g.ellipse(x, y, h * 0.2, H * 0.011, 0, 0, TAU);
    g.fill();
    paintFir(g, x, y, h, tones[i % 3]);
  }

  /* the feet of the cards */
  for (const { x } of cards) {
    const r = cw * 0.27;
    g.fillStyle = "rgba(14,7,3,.45)";
    g.beginPath();
    g.ellipse(x, foot + r * 0.1, r * 1.7, r * 0.32, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#5c4320";
    g.beginPath();
    g.ellipse(x, foot + r * 0.09, r, r * 0.23, 0, 0, TAU);
    g.fill();
    g.fillStyle = grad(g, x - r, 0, x + r, 0, [
      [0, "#8a6a34"],
      [0.35, "#ecd6a0"],
      [0.6, "#b8944f"],
      [1, "#694d22"],
    ]);
    g.beginPath();
    g.ellipse(x, foot, r, r * 0.23, 0, 0, TAU);
    g.fill();
    g.fillRect(x - r * 0.09, foot - cw * 0.4, r * 0.18, cw * 0.4);
  }
}

/* ---------- the lamps ---------- */

// The bar they hang from, wound with fir.
function paintBar(g, W, H, y) {
  const r = H * 0.011;
  g.fillStyle = grad(g, 0, y - r, 0, y + r, [
    [0, "#3b4b45"],
    [0.3, "#87978d"],
    [1, "#111d18"],
  ]);
  g.fillRect(0, y - r, W, r * 2);
  g.lineCap = "round";
  for (const [c, lw, s] of [
    ["#0b2a1f", 0.0042, 1],
    ["#255844", 0.003, 0.9],
    ["#4e8169", 0.0015, 0.75],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = H * lw;
    g.beginPath();
    for (let x = -H * 0.02; x < W + H * 0.02; x += H * 0.0042) {
      const my = y - H * 0.004 + Math.sin(x / (H * 0.075)) * H * 0.008,
        a = rnd(-1, 1) * 1.25 + (Math.random() < 0.5 ? 0 : Math.PI),
        l = H * rnd(0.012, 0.026) * s;
      g.moveTo(x, my);
      g.lineTo(x + Math.cos(a) * l, my + Math.sin(a) * l);
    }
    g.stroke();
  }
  for (let x = H * 0.05; x < W; x += H * rnd(0.09, 0.13)) {
    const by = y + Math.sin(x / (H * 0.075)) * H * 0.008,
      b = H * 0.0065,
      q = g.createRadialGradient(x - b * 0.3, by - b * 0.4, 0, x, by, b);
    q.addColorStop(0, "#f8efd8");
    q.addColorStop(0.5, "#cdb988");
    q.addColorStop(1, "#5d4a26");
    g.fillStyle = q;
    g.beginPath();
    g.arc(x, by, b, 0, TAU);
    g.fill();
  }
}

// A theatre lamp pointing straight down, its origin where it turns. s: the size of its body.
// Its lens is at LENS below the origin.
const LENS = 0.66;
function paintLamp(s, k) {
  const p = sheet(s * 2, s * 2, k),
    { g } = p;
  p.ox = p.oy = s;
  g.translate(s, s);
  const metal = (r) =>
    grad(g, -r, 0, r, 0, [
      [0, "#0d1613"],
      [0.22, "#4c5d56"],
      [0.36, "#83948b"],
      [0.55, "#2f3d37"],
      [1, "#070d0b"],
    ]);
  const brass = (r) =>
    grad(g, -r, 0, r, 0, [
      [0, "#4c3717"],
      [0.3, "#ead29a"],
      [0.6, "#a7833f"],
      [1, "#3d2b11"],
    ]);
  const box = (x, y, w, h, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x * s, y * s, w * s, h * s, r * s);
    g.fill();
  };
  // Cap with its cooling fins, the body, and a brass ring at each end.
  box(-0.2, -0.56, 0.4, 0.2, 0.09, metal(0.2 * s));
  for (let i = 0; i < 3; i++)
    box(-0.27, -0.45 + i * 0.075, 0.54, 0.042, 0.02, metal(0.27 * s));
  box(-0.3, -0.24, 0.6, 0.62, 0.07, metal(0.3 * s));
  box(-0.315, -0.2, 0.63, 0.045, 0.02, brass(0.315 * s));
  // The hood opens out towards the lens.
  g.fillStyle = metal(0.4 * s);
  g.beginPath();
  g.moveTo(-0.3 * s, 0.34 * s);
  g.lineTo(0.3 * s, 0.34 * s);
  g.lineTo(0.4 * s, 0.62 * s);
  g.lineTo(-0.4 * s, 0.62 * s);
  g.fill();
  box(-0.32, 0.31, 0.64, 0.05, 0.02, brass(0.32 * s));
  box(-0.42, 0.6, 0.84, 0.06, 0.025, brass(0.42 * s));
  // The knob it turns on.
  g.fillStyle = "#caa963";
  g.beginPath();
  g.arc(0, 0.06 * s, 0.075 * s, 0, TAU);
  g.fill();
  g.fillStyle = "#4c3717";
  g.beginPath();
  g.arc(0, 0.06 * s, 0.032 * s, 0, TAU);
  g.fill();
  return p;
}
// The fork it hangs in, from the bar down to the knob.
function paintFork(g, x, bar, y, s) {
  g.strokeStyle = "#131f1a";
  g.lineCap = g.lineJoin = "round";
  const path = () => {
    g.beginPath();
    g.moveTo(x - s * 0.4, y + s * 0.06);
    g.lineTo(x - s * 0.4, bar + s * 0.2);
    g.lineTo(x + s * 0.4, bar + s * 0.2);
    g.lineTo(x + s * 0.4, y + s * 0.06);
    g.moveTo(x, bar + s * 0.2);
    g.lineTo(x, bar);
  };
  g.lineWidth = s * 0.1;
  path();
  g.stroke();
  g.strokeStyle = "#61726a";
  g.lineWidth = s * 0.045;
  path();
  g.stroke();
}

/* ---------- the scene ---------- */

/**
 * cards: { x, e }, left to right: the middle of each card and its element; win: the index of
 * the one the lights stop on. box: { cw, ch, cy, r }: the size, middle and corner of a card.
 * layer: where the set goes, under the cards. Returns { step(t, dt) }, to call every frame,
 * and lock, when the last lamp arrives.
 */
export function followSpot({ root, layer, W, H, D, cards, win, box }) {
  const { cw, ch, cy, r } = box,
    FLOOR = H * 0.735,
    foot = cy + ch / 2 + H * 0.035,
    BAR = H * 0.045,
    PIVOT = H * 0.135,
    S = Math.min(H * 0.15, W * 0.1),
    base = stage(layer, W, H),
    k = base.k;
  paintSet(base.still().g, W, H, { FLOOR, cards, cw, foot });
  root.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: Math.min(220, D * 0.12),
    easing: "ease-out",
  });

  const over = stage(root, W, H),
    shade = over.live(),
    { g } = shade,
    bar = over.still().g,
    top = over.live(),
    { add, step: fly } = flying(top.g, H);

  const many = cards.length > 3 ? 3 : 2,
    xs = many === 3 ? [0.17, 0.5, 0.83] : [0.2, 0.8],
    tint = many === 3 ? LIGHTS : [LIGHTS[0], LIGHTS[1]],
    LOCK = D * 0.72;
  paintBar(bar, W, H, BAR);
  xs.forEach((x) => paintFork(bar, x * W, BAR, PIVOT, S));

  const body = paintLamp(S, k),
    hit = paintHit(),
    hole = paintPool("0,0,0"),
    glass = paintGlow(S * 0.42, "255,250,236", k),
    halo = paintGlow(S * 1.7, "255,240,206", 0.5),
    mote = paintGlow(H * 0.006, "255,248,226", k);

  // Each lamp looks at two of the other cards, never two lamps at one card, then turns to
  // the winner. They arrive one just after another.
  const others = mixUp(cards.filter((_, i) => i !== win));
  const lamps = xs.map((fx, i) => {
    const x = fx * W,
      a = others[i % others.length].x,
      b = others[(i + 1) % others.length].x,
      end = LOCK - (many - 1 - i) * D * 0.035,
      on = D * (0.05 + i * 0.045);
    return {
      x,
      on,
      end,
      beam: paintBeam(tint[i]),
      pool: paintPool(tint[i]),
      way: [
        [on, a + (a < W / 2 ? -1 : 1) * cw * 0.9],
        [D * 0.24 + i * D * 0.015, a],
        [D * 0.31 + i * D * 0.015, a],
        [D * 0.46 + i * D * 0.015, b],
        [D * 0.53 + i * D * 0.01, b],
        [end, cards[win].x],
      ],
    };
  });
  const aim = (o, t) => {
    let i = 0;
    while (i < o.way.length - 2 && t > o.way[i + 1][0]) i++;
    const [t0, x0] = o.way[i],
      [t1, x1] = o.way[i + 1];
    return x0 + (x1 - x0) * easeInOut(clamp((t - t0) / (t1 - t0), 0, 1));
  };
  // A lamp flickers once as it strikes.
  const power = (o, t) => {
    const q = (t - o.on) / (D * 0.05);
    return q < 0 ? 0 : q < 0.4 ? 0.8 : q < 0.7 ? 0.25 : 1;
  };

  const motes = Array.from({ length: 90 }, () => ({
    x: rnd(0, W),
    y: rnd(0.2, 0.92) * H,
    s: rnd(0.35, 1),
    vx: rnd(-0.012, 0.012) * H,
    vy: rnd(-0.02, 0.008) * H,
    ph: rnd(0, TAU),
  }));

  const RX = cw * 0.7,
    RY = ch * 0.74,
    PX = cw * 0.86,
    PY = cw * 0.25,
    FY = foot - H * 0.002;
  let burst = false;

  // A lamp turned to tx: its beam ends at end, as wide as half either side.
  const lampAt = (o, tx, end, half) => {
    const a = Math.atan2(tx - o.x, end - PIVOT);
    return {
      o,
      tx,
      a,
      end,
      half,
      tint: 0,
      lx: o.x + Math.sin(a) * S * LENS,
      ly: PIVOT + Math.cos(a) * S * LENS,
    };
  };
  function drawBeams(l) {
    g.save();
    // Leans over towards its target while staying level across.
    const len = l.end - l.ly;
    g.transform(1, 0, (l.tx - l.lx) / len, 1, l.lx, l.ly);
    for (const [img, a] of l.beams) {
      if (a <= 0) continue;
      g.globalAlpha = l.p * a;
      g.drawImage(img, -l.half, 0, l.half * 2, len);
    }
    g.restore();
  }
  function drawLamp(l, kick) {
    const h = top.g;
    h.save();
    h.translate(l.o.x, PIVOT);
    h.rotate(-l.a);
    put(h, body, 0, 0);
    h.translate(0, S * LENS);
    // The lens, seen edge on.
    const lens = (c, a, q) => {
      h.globalAlpha = a;
      h.fillStyle = c;
      h.beginPath();
      h.ellipse(0, 0, S * 0.37 * q, S * 0.085 * q, 0, 0, TAU);
      h.fill();
    };
    lens("#16211d", 1, 1);
    if (l.p) {
      lens("#fffaf0", l.p, 0.94);
      // The gel in front of it.
      if (l.tint) lens(gel.lens, l.p * l.tint * 0.85, 0.94);
      h.globalCompositeOperation = "lighter";
      h.scale(1.25, 0.7);
      for (const [glow, wide, a] of [
        [glass, halo, 1 - l.tint],
        gel ? [gel.glass, gel.halo, l.tint] : [glass, halo, 0],
      ]) {
        if (a <= 0) continue;
        h.globalAlpha = l.p * a;
        put(h, glow, 0, 0);
        h.globalAlpha = l.p * a * (0.2 + 0.4 * kick);
        put(h, wide, 0, 0);
      }
    }
    h.restore();
  }
  function drawDust(now, t, dt, hidden) {
    const h = top.g;
    h.globalCompositeOperation = "lighter";
    for (const m of motes) {
      m.x += (m.vx * dt) / 1000;
      m.y += (m.vy * dt) / 1000;
      let lit = 0;
      for (const l of now) {
        const v = (m.y - l.ly) / (l.end - l.ly);
        if (v < 0.05 || v > 1) continue;
        const u =
          Math.abs(m.x - l.lx - (l.tx - l.lx) * v) /
          (l.half * (NECK + (1 - NECK) * v));
        lit = Math.max(lit, l.p * smooth((1 - u) / 0.4));
      }
      if (lit < 0.02 || hidden(m.x, m.y)) continue;
      h.globalAlpha = lit * m.s * (0.45 + 0.4 * Math.sin(t / 240 + m.ph));
      const s = mote.w * m.s;
      h.drawImage(mote.cv, m.x - s / 2, m.y - s / 2, s, s);
    }
    h.globalAlpha = 1;
    h.globalCompositeOperation = "source-over";
  }

  function step(t, dt) {
    const after = clamp((t - LOCK) / (D * 0.2), 0, 1),
      kick = t < LOCK ? 0 : Math.exp(-(t - LOCK) / (D * 0.09)),
      hop =
        t < LOCK
          ? 0
          : H *
            0.022 *
            Math.sin(Math.PI * clamp((t - LOCK) / (D * 0.13), 0, 1));
    cards[win].e.style.transform = `translateY(${-hop}px)`;
    const now = lamps.map((o) => ({
      ...lampAt(o, aim(o, t), FY + PY * 0.5, PX * 1.02),
      p: power(o, t),
      beams: [[o.beam, 0.72 + 0.28 * kick]],
    }));

    /* the dark, with the light cut out of it */
    shade.begin(t, dt);
    // The house lights go down; the set stays a shadow, the cards go nearly black.
    g.fillStyle = `rgba(3,13,10,${0.82 * smooth(t / (D * 0.09))})`;
    g.fillRect(0, 0, W, H);
    const cardPath = () => {
      g.beginPath();
      cards.forEach(({ x }, i) =>
        g.roundRect(
          x - cw / 2 - 0.5,
          cy - ch / 2 - 0.5 - (i === win ? hop : 0),
          cw + 1,
          ch + 1,
          r,
        ),
      );
    };
    g.globalCompositeOperation = "destination-out";
    for (const l of now) {
      g.globalAlpha = l.p * 0.8;
      g.drawImage(hole, l.tx - PX * 1.12, FY - PY * 1.12, PX * 2.24, PY * 2.24);
      // A little of it reaches the velvet and the firs behind.
      g.globalAlpha = l.p * (0.36 + 0.24 * after);
      g.drawImage(hit, l.tx - RX * 1.5, cy - RY * 1.35, RX * 3, RY * 2.7);
    }

    // The cards last: what spills past the one a lamp is on must not show the others.
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.fillStyle = `rgba(7,23,18,${0.98 * smooth(t / (D * 0.07))})`;
    cardPath();
    g.fill();

    /* the beams and the pools they make */
    for (const l of now) {
      g.globalAlpha = l.p * 0.2;
      g.drawImage(l.o.pool, l.tx - PX, FY - PY, PX * 2, PY * 2);
      drawBeams(l);
    }
    g.globalAlpha = 1;

    /* the cards in the light: clear of both the dark and the haze */
    g.save();
    cardPath();
    g.clip();
    g.globalCompositeOperation = "destination-out";
    for (const l of now) {
      g.globalAlpha = l.p;
      g.drawImage(hit, l.tx - RX, cy - RY - hop, RX * 2, RY * 2);
    }
    g.restore();
    g.globalAlpha = 1;

    top.begin(t, dt);
    for (const l of now) drawLamp(l, kick);
    // No dust over a card, where it would dot the number.
    drawDust(now, t, dt, (x, y) =>
      cards.some(
        (c) => Math.abs(x - c.x) < cw / 2 && Math.abs(y - cy) < ch / 2 + hop,
      ),
    );

    if (!burst && t >= LOCK) {
      burst = true;
      // Glints round the edge of the card as the lights meet.
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + rnd(-0.15, 0.15),
          c = Math.cos(a),
          s = Math.sin(a),
          q = Math.min(cw / 2 / Math.abs(c), ch / 2 / Math.abs(s));
        add({
          k: "glint",
          x: cards[win].x + c * (q + cw * 0.05),
          y: cy + s * (q + cw * 0.05),
          vx: c * H * rnd(0.12, 0.4),
          vy: s * H * rnd(0.12, 0.4),
          fall: 0,
          s: H * rnd(0.012, 0.03),
          a: rnd(-0.3, 0.3),
          c: i % 3 ? "#fff8e4" : "#d9efe2",
          life: D * rnd(0.14, 0.27),
        });
      }
    }
    fly(dt);
  }

  /* ---------- after the draw ---------- */

  // The band colour in the lamps, once there is one.
  let gel = null;
  /**
   * The lamps after the draw. follow(paper, ms) hides the scene's card and keeps the lamps on
   * paper, which carries the number to the centre in ms; the set goes dark behind it.
   * lamps: what each lamp does, left to right, to be changed at any time: swing (how far it
   * looks from the paper's middle, in its widths), power and tint (0 white, 1 in the gel).
   * load(rgb) puts in a gel; flash() flares them all; fade(ms) brings the house lights up
   * and clears the stage.
   */
  const rig = {
    lamps: lamps.map(() => ({ swing: 0, power: 1, tint: 0 })),
    load(rgb) {
      gel = {
        lens: `rgb(${rgb})`,
        glass: paintGlow(S * 0.42, rgb, k),
        halo: paintGlow(S * 1.7, rgb, 0.5),
        spill: paintGlow(H * 0.5, rgb, 0.25),
        beam: paintBeam(rgb, neck),
      };
    },
    flash() {
      flared = performance.now();
    },
    fade(ms) {
      root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ms,
        easing: "ease-in-out",
        fill: "forwards",
      });
      setTimeout(() => root.remove(), ms);
    },
    follow(paper, ms) {
      cards[win].e.style.visibility = "hidden";
      const born = performance.now(),
        at = root.getBoundingClientRect(),
        q = W / at.width;
      // The beams are wider at the big card but leave the lens as narrow as before.
      neck = Math.min(NECK, (S * 0.36) / (paper.offsetWidth * 0.6 * q));
      const wide = lamps.map((_, i) => paintBeam(tint[i], neck));
      let last = born;
      const loop = (time) => {
        if (!root.isConnected || !paper.isConnected) return;
        const t = Math.max(0, time - born),
          dt = clamp(time - last, 0, 50);
        last = time;
        const b = paper.getBoundingClientRect();
        after(t, dt, easeInOut(clamp(t / (ms * 0.7), 0, 1)), wide, {
          x: (b.left + b.width / 2 - at.left) * q,
          y: (b.top + b.height / 2 - at.top) * q,
          w: b.width * q,
          h: b.height * q,
        });
        requestAnimationFrame(loop);
      };
      loop(born);
    },
  };
  let neck = NECK,
    flared = -Infinity;
  // m: how far the paper has come, 0 to 1; b: where it is.
  function after(t, dt, m, wide, b) {
    const mix = (x, y) => x + (y - x) * m,
      kick = Math.exp(-Math.max(0, performance.now() - flared) / 170),
      now = lamps.map((o, i) => {
        const s = rig.lamps[i],
          // They are never quite still.
          sway = Math.sin(t / 520 + i * 2.1) * W * 0.004 * m;
        return {
          ...lampAt(
            o,
            b.x + s.swing * b.w + sway,
            mix(FY + PY * 0.5, b.y + b.h * 0.62),
            mix(PX * 1.02, b.w * 0.6),
          ),
          p: s.power,
          tint: s.tint,
          beams: [
            [o.beam, (1 - m) * 0.72],
            [wide[i], m * (1 - s.tint) * 0.8],
            ...(gel ? [[gel.beam, s.tint * (0.9 + 0.5 * kick)]] : []),
          ],
        };
      });
    shade.begin(1e9, dt);
    g.fillStyle = `rgba(3,13,10,${mix(0.82, 0.9)})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-out";
    for (const l of now) {
      g.globalAlpha = l.p * mix(0.8, 0.3);
      g.drawImage(hole, l.tx - PX * 1.12, FY - PY * 1.12, PX * 2.24, PY * 2.24);
      g.globalAlpha = l.p * mix(0.6, 0.34);
      const w = mix(RX * 1.5, b.w * 0.85),
        h = mix(RY * 1.35, b.h * 1.15);
      g.drawImage(hit, l.tx - w, mix(cy, b.y) - h, w * 2, h * 2);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.fillStyle = "rgba(7,23,18,.98)";
    g.beginPath();
    cards.forEach(({ x }, i) => {
      if (i !== win)
        g.roundRect(x - cw / 2 - 0.5, cy - ch / 2 - 0.5, cw + 1, ch + 1, r);
    });
    g.fill();
    for (const l of now) {
      g.globalAlpha = l.p * mix(0.2, 0.08);
      g.drawImage(l.o.pool, l.tx - PX, FY - PY, PX * 2, PY * 2);
      if (gel && l.tint) {
        // The gel's colour on the velvet round the card.
        g.globalAlpha = l.p * l.tint * (0.16 + 0.3 * kick);
        const w = b.w * (0.95 + 0.3 * kick),
          h = b.h * (1.35 + 0.4 * kick);
        g.drawImage(gel.spill.cv, l.tx - w, b.y - h, w * 2, h * 2);
      }
      drawBeams(l);
    }
    g.globalAlpha = 1;
    top.begin(1e9, dt);
    for (const l of now) drawLamp(l, kick);
    drawDust(now, t, dt, () => false);
    fly(dt);
  }
  root.spotRig = rig;
  return { step, lock: LOCK };
}
