// The candle scenes, single (engine.js) and group (groupEngine.js): a stone chapel on a snowy
// night, wax candles waiting in the dark on a table dressed with fir. The star outside the
// window sends a light down to the first wick, and it is passed on from candle to candle; the
// wax glows as each one takes, and the number pressed into it can be read. What follows the
// draw is in candleWax.js.
import {
  clamp,
  easeInOut,
  easeOut,
  fir,
  mixUp,
  paintGlow,
  put,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

const GLOW = "255,196,112";
const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const round = (g, x, y, r, stops) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};

/* ---------- a candle flame ---------- */

/** A flame h tall, its origin at the wick. */
export function paintTaper(h, k) {
  const s = sheet(h * 1.2, h * 1.5, k),
    { g } = s;
  s.ox = h * 0.6;
  s.oy = h * 1.25;
  g.translate(s.ox, s.oy);
  const drop = (w, y0, y1, fill, blur) => {
    const l = y0 - y1;
    g.filter = `blur(${(h * blur * k).toFixed(2)}px)`;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(0, y0);
    g.bezierCurveTo(-w * 0.95, y0, -w * 0.7, y0 - l * 0.52, 0, y1);
    g.bezierCurveTo(w * 0.7, y0 - l * 0.52, w * 0.95, y0, 0, y0);
    g.fill();
  };
  drop(h * 0.3, h * 0.07, -h * 1.02, "rgba(255,138,40,.6)", 0.05);
  drop(
    h * 0.25,
    h * 0.05,
    -h * 0.97,
    grad(g, 0, 0, 0, -h, [
      [0, "rgba(255,176,84,.75)"],
      [0.3, "#ffdc8a"],
      [0.65, "#ffcf6e"],
      [1, "#ffa53c"],
    ]),
    0.018,
  );
  drop(h * 0.15, -h * 0.05, -h * 0.68, "#fffbe6", 0.03);
  g.filter = `blur(${(h * 0.03 * k).toFixed(2)}px)`;
  g.fillStyle = "rgba(96,140,214,.5)";
  g.beginPath();
  g.ellipse(0, h * 0.015, h * 0.09, h * 0.06, 0, 0, TAU);
  g.fill();
  g.filter = "none";
  return s;
}
/** Draws it at x, y, never quite still: s its size (1 as painted), lean to one side. */
export function drawTaper(g, spr, x, y, s, t, ph, lean = 0) {
  if (s <= 0.01) return;
  const sway =
      lean + 0.07 * Math.sin(t / 210 + ph) + 0.04 * Math.sin(t / 87 + ph * 2),
    sy = s * (1 + 0.05 * Math.sin(t / 66 + ph) + 0.03 * Math.sin(t / 41 + ph)),
    sx = s * (1 - 0.05 * Math.sin(t / 66 + ph));
  g.save();
  g.transform(sx, 0, -sway * sy, sy, x, y);
  put(g, spr, 0, 0);
  g.restore();
}

/* ---------- the chapel ---------- */

function arch(g, x, hw, top, foot) {
  const spring = top + hw * 1.45;
  g.moveTo(x - hw, foot);
  g.lineTo(x - hw, spring);
  g.quadraticCurveTo(x - hw, top + hw * 0.5, x, top);
  g.quadraticCurveTo(x + hw, top + hw * 0.5, x + hw, spring);
  g.lineTo(x + hw, foot);
  g.closePath();
}
function farFir(g, x, y, h) {
  const right = [0, 1, 2, 3].flatMap((i) => {
    const w = h * (0.09 + i * 0.055),
      v = y - h + ((i + 1) * h) / 4;
    return [
      [w, v],
      [w * 0.5, v],
    ];
  });
  g.beginPath();
  g.moveTo(x, y - h);
  for (const [w, v] of right) g.lineTo(x + w, v);
  for (const [w, v] of right.reverse()) g.lineTo(x - w, v);
  g.closePath();
  g.fill();
}

// The night outside, one view across all the windows.
function paintNight(g, W, H, star, church) {
  g.fillStyle = grad(g, 0, 0, 0, H * 0.7, [
    [0, "#0b2733"],
    [0.55, "#1c4a52"],
    [1, "#4f7f79"],
  ]);
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#eef6ea";
  for (let i = 0; i < W / (H * 0.02); i++) {
    g.globalAlpha = rnd(0.15, 0.75);
    g.beginPath();
    g.arc(rnd(0, W), rnd(0, H * 0.5), H * rnd(0.0012, 0.0032), 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = round(g, star.x, star.y, H * 0.3, [
    [0, "rgba(255,240,200,.5)"],
    [0.4, "rgba(255,236,190,.12)"],
    [1, "rgba(255,236,190,0)"],
  ]);
  g.fillRect(0, 0, W, H);
  const hill = (y, a, c0, c1, ph) => {
    g.fillStyle = grad(g, 0, y - a, 0, y + H * 0.2, [
      [0, c0],
      [1, c1],
    ]);
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8)
      g.lineTo(x, y + Math.sin((x / H) * 2.3 + ph) * a);
    g.lineTo(W, H);
    g.fill();
  };
  hill(H * 0.63, H * 0.025, "#7fa49a", "#5a837a", 0.6);
  g.fillStyle = "#1f463f";
  for (let x = 0; x < W; x += H * rnd(0.05, 0.13))
    if (Math.abs(x - church) > H * 0.12)
      farFir(g, x, H * 0.665, H * rnd(0.07, 0.15));
  // A little church with its windows lit.
  const u = H * 0.012,
    y = H * 0.685;
  g.save();
  g.translate(church, y);
  g.fillStyle = "#2c4f49";
  g.fillRect(-2 * u, -7 * u, 9 * u, 7 * u);
  g.fillRect(-6 * u, -12 * u, 4.4 * u, 12 * u);
  g.fillStyle = "#d3e0d4";
  g.beginPath();
  g.moveTo(-2.4 * u, -6.6 * u);
  g.lineTo(-0.4 * u, -10.4 * u);
  g.lineTo(6 * u, -10.4 * u);
  g.lineTo(7.8 * u, -6.6 * u);
  g.fill();
  g.beginPath();
  g.moveTo(-6.6 * u, -11.8 * u);
  g.lineTo(-3.8 * u, -20 * u);
  g.lineTo(-1 * u, -11.8 * u);
  g.fill();
  g.fillRect(-4.05 * u, -23 * u, 0.5 * u, 3.4 * u);
  g.fillRect(-4.8 * u, -22 * u, 2 * u, 0.5 * u);
  g.fillStyle = "#ffd591";
  for (const [x, t] of [
    [-3.8, -8.4],
    [0.4, -4.6],
    [2.6, -4.6],
    [4.8, -4.6],
  ]) {
    g.beginPath();
    arch(g, x * u, 0.62 * u, t * u, (t + 2.7) * u);
    g.fill();
  }
  g.restore();
  hill(H * 0.7, H * 0.018, "#b9cfc3", "#7c9f95", 2.4);
}

/** Stone wall and windows, painted as the candles light them. Returns the glass's outline. */
function paintWall(g, W, H, { panes, star, church, SILL }) {
  g.fillStyle = "#3a6a56";
  g.fillRect(0, 0, W, SILL + 2);
  // Courses of stone.
  const rh = H * 0.092;
  for (let j = 0; j * rh < SILL; j++)
    for (let x = -rnd(0, 1) * rh * 2; x < W;) {
      const w = rh * rnd(1.5, 2.6);
      g.fillStyle = `rgba(${Math.random() < 0.5 ? "10,34,26" : "190,214,186"},${rnd(0.02, 0.12)})`;
      g.fillRect(x, j * rh, w, rh);
      g.fillStyle = "rgba(9,32,24,.5)";
      g.fillRect(x, j * rh, H * 0.004, rh);
      g.fillStyle = "rgba(220,236,206,.1)";
      g.fillRect(x + H * 0.004, j * rh + H * 0.004, w - H * 0.004, H * 0.003);
      x += w;
    }
  g.fillStyle = "rgba(9,32,24,.5)";
  for (let j = 1; j * rh < SILL; j++) g.fillRect(0, j * rh, W, H * 0.004);

  const glass = new Path2D();
  for (const { x, hw, top } of panes) {
    // The stone surround, stepping in to the glass.
    for (const [o, c] of [
      [0.05, "#22483a"],
      [0.043, "#7d9c84"],
      [0.03, "#54806a"],
      [0.012, "#1b3d30"],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      arch(g, x, hw + H * o, top - H * o * 1.25, SILL);
      g.fill();
    }
    arch(glass, x, hw, top, SILL);
  }
  g.save();
  g.clip(glass);
  paintNight(g, W, H, star, church);
  g.restore();
  for (const { x, hw, top } of panes) {
    const spring = top + hw * 1.45;
    g.save();
    g.beginPath();
    arch(g, x, hw, top, SILL);
    g.clip();
    // Frost creeping in from the edges of the panes.
    for (const [cx, cy, r, a] of [
      [x - hw, SILL - H * 0.02, 0.17, 0.5],
      [x + hw, SILL - H * 0.02, 0.2, 0.5],
      [x, top, 0.09, 0.28],
    ]) {
      g.fillStyle = round(g, cx, cy, H * r, [
        [0, `rgba(232,244,236,${a})`],
        [1, "rgba(232,244,236,0)"],
      ]);
      g.fillRect(cx - H * r, cy - H * r, H * r * 2, H * r * 2);
    }
    const bars = new Path2D();
    bars.moveTo(x, SILL);
    bars.lineTo(x, spring);
    bars.quadraticCurveTo(
      x - hw * 0.02,
      top + hw * 0.75,
      x - hw * 0.62,
      top + hw * 0.52,
    );
    bars.moveTo(x, spring);
    bars.quadraticCurveTo(
      x + hw * 0.02,
      top + hw * 0.75,
      x + hw * 0.62,
      top + hw * 0.52,
    );
    for (let y = spring; y < SILL; y += H * 0.125) {
      bars.moveTo(x - hw, y);
      bars.lineTo(x + hw, y);
    }
    for (const [w, c, dx] of [
      [0.017, "#143127", 0],
      [0.006, "#6f927b", -0.003],
    ]) {
      g.save();
      g.translate(H * dx, H * dx);
      g.lineWidth = H * w;
      g.strokeStyle = c;
      g.stroke(bars);
      g.restore();
    }
    // The depth of the wall on the glass.
    g.strokeStyle = "rgba(6,22,17,.5)";
    g.lineWidth = H * 0.03;
    g.beginPath();
    arch(g, x, hw, top, SILL + H * 0.05);
    g.stroke();
    g.restore();
  }
  return glass;
}

function paintWood(g, x, y, w, h, stops) {
  g.fillStyle = grad(g, 0, y, 0, y + h, stops);
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.lineWidth = Math.max(0.6, h * 0.012);
  for (let i = 0; i < h / 5; i++) {
    const v = y + rnd(0, h);
    g.strokeStyle = `rgba(${Math.random() < 0.6 ? "32,18,10" : "214,166,112"},${rnd(0.05, 0.2)})`;
    g.beginPath();
    g.moveTo(x, v);
    g.bezierCurveTo(
      x + w * 0.3,
      v + rnd(-3, 3),
      x + w * 0.6,
      v + rnd(-3, 3),
      x + w,
      v,
    );
    g.stroke();
  }
  g.restore();
}

function cone(g, x, y, r, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (let i = 5; i >= 0; i--) {
    const v = -r * 1.1 + i * r * 0.42,
      w = r * [0.35, 0.62, 0.78, 0.8, 0.68, 0.42][i];
    for (let j = -1; j <= 1; j++) {
      g.fillStyle = ["#4a3020", "#6d4a31", "#573a27"][j + 1];
      g.beginPath();
      g.ellipse(j * w * 0.55, v, w * 0.5, r * 0.32, 0, 0, TAU);
      g.fill();
      g.strokeStyle = "rgba(226,190,140,.45)";
      g.lineWidth = r * 0.06;
      g.beginPath();
      g.ellipse(j * w * 0.55, v, w * 0.46, r * 0.28, 0, 0.3, Math.PI - 0.3);
      g.stroke();
    }
  }
  g.restore();
}
function goldBall(g, x, y, r) {
  g.fillStyle = round(g, x - r * 0.35, y - r * 0.4, r * 1.5, [
    [0, "#fff1c4"],
    [0.28, "#d9b469"],
    [0.75, "#85642f"],
    [1, "#4c3819"],
  ]);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
// Fir laid along a line, with cones and small gold balls in it.
function garland(g, x0, x1, y, len) {
  for (let x = x0; x < x1; x += len * 0.3) {
    fir(g, x, y + rnd(-0.12, 0.1) * len, len * rnd(0.8, 1.1), rnd(-0.5, 0.3));
    fir(
      g,
      x + len * 0.4,
      y + rnd(-0.12, 0.1) * len,
      len * rnd(0.7, 1),
      Math.PI + rnd(-0.3, 0.5),
    );
  }
  for (
    let x = x0 + len * rnd(0.2, 0.6), i = 0;
    x < x1;
    x += len * rnd(0.55, 1), i++
  )
    if (i % 3 === 1) cone(g, x, y - len * 0.08, len * 0.15, rnd(-0.7, 0.7));
    else
      for (let j = 0; j < 3; j++)
        goldBall(
          g,
          x + [0, 0.13, 0.06][j] * len,
          y + [0, 0.01, -0.11][j] * len,
          len * 0.07,
        );
}

/* ---------- a candle ---------- */

const RIM = 0.1; // the height of its round top, in widths
/** A pillar w wide and h tall on a brass dish, origin at the middle of its foot. */
function paintCandle({ w, h, wicks, wick, runs, honey }, k, lit) {
  const m = w * 0.45,
    s = sheet(w + m * 2, h + m * 1.2, k),
    { g } = s,
    ry = w * RIM;
  s.ox = w / 2 + m;
  s.oy = h + m * 0.6;
  g.translate(s.ox, s.oy);

  /* the dish */
  const brass = lit
    ? ["#6d4a1c", "#e2b765", "#fff0bd", "#b98a3e", "#5c3d17"]
    : ["#1d2d22", "#52604a", "#83876a", "#3f4c39", "#18261d"];
  const metal = grad(g, -w * 0.72, 0, w * 0.72, 0, [
    [0, brass[0]],
    [0.25, brass[1]],
    [0.4, brass[2]],
    [0.62, brass[3]],
    [1, brass[4]],
  ]);
  g.fillStyle = brass[4];
  g.beginPath();
  g.ellipse(0, ry * 0.75, w * 0.61, ry * 1.45, 0, 0, TAU);
  g.fill();
  g.fillStyle = metal;
  g.beginPath();
  g.ellipse(0, ry * 0.4, w * 0.62, ry * 1.45, 0, 0, TAU);
  g.fill();
  g.fillStyle = lit ? "#a8782f" : "#33422f";
  g.beginPath();
  g.ellipse(0, ry * 0.3, w * 0.55, ry * 1.15, 0, 0, TAU);
  g.fill();

  /* the wax */
  const hw = w / 2,
    body = new Path2D();
  body.moveTo(-hw, -h);
  body.lineTo(-hw, 0);
  body.ellipse(0, 0, hw, ry, 0, Math.PI, 0, true);
  body.lineTo(hw, -h);
  body.ellipse(0, -h, hw, ry, 0, 0, Math.PI, true);
  g.save();
  g.clip(body);
  if (lit) {
    // Light seeps down through it from the flame.
    g.fillStyle = grad(
      g,
      0,
      -h - ry,
      0,
      ry,
      honey
        ? [
            [0, "#fff0c2"],
            [0.16, "#fbd384"],
            [0.5, "#efb35f"],
            [0.82, "#cd8740"],
            [1, "#94592a"],
          ]
        : [
            [0, "#fffae2"],
            [0.16, "#ffe7ae"],
            [0.5, "#f6cb84"],
            [0.82, "#d99d58"],
            [1, "#a0683a"],
          ],
    );
  } else
    g.fillStyle = grad(g, 0, -h, 0, 0, [
      [0, honey ? "#6b7257" : "#7c8a78"],
      [1, honey ? "#414e3c" : "#4b5e52"],
    ]);
  g.fillRect(-hw, -h - ry, w, h + ry * 2);
  const side = lit ? "104,48,12" : "8,28,22";
  g.fillStyle = grad(g, -hw, 0, hw, 0, [
    [0, `rgba(${side},.6)`],
    [0.2, `rgba(${side},.12)`],
    [0.36, `rgba(${side},0)`],
    [0.66, `rgba(${side},.08)`],
    [1, `rgba(${side},.72)`],
  ]);
  g.fillRect(-hw, -h - ry, w, h + ry * 2);
  g.restore();

  /* wax that has run down its sides */
  const pale = lit ? "#fff3cc" : honey ? "#7d846a" : "#8d9b89",
    shadow = lit ? "rgba(128,66,22,.42)" : "rgba(6,24,18,.45)";
  for (const [x, l, r] of runs) {
    const edge = Math.sqrt(1 - (x * 2) ** 2) * ry,
      y0 = -h + edge - ry * 0.35,
      y1 = y0 + l * h,
      a = r * w,
      X = x * w;
    const run = (dx, c, q) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(X + dx - a * 1.9 * q, y0);
      g.quadraticCurveTo(
        X + dx - a * 0.7 * q,
        y0 + a * 0.6,
        X + dx - a * 0.72 * q,
        y0 + a * 2.4,
      );
      g.lineTo(X + dx - a * q, y1 - a);
      g.arc(X + dx, y1 - a, a * q, Math.PI, 0, true);
      g.lineTo(X + dx + a * 0.72 * q, y0 + a * 2.4);
      g.quadraticCurveTo(
        X + dx + a * 0.7 * q,
        y0 + a * 0.6,
        X + dx + a * 1.9 * q,
        y0,
      );
      g.fill();
    };
    run(a * 0.45, shadow, 1.05);
    run(
      0,
      grad(g, 0, y0, 0, y1, [
        [0, pale],
        [1, lit ? "#f4c27a" : honey ? "#59644c" : "#66786a"],
      ]),
      1,
    );
    g.fillStyle = lit ? "rgba(255,255,244,.85)" : "rgba(214,230,214,.3)";
    g.beginPath();
    g.ellipse(X - a * 0.35, y1 - a * 1.25, a * 0.2, a * 0.5, 0.2, 0, TAU);
    g.fill();
  }

  /* its top: a rim and a pool of melted wax */
  g.fillStyle = pale;
  g.beginPath();
  g.ellipse(0, -h, hw, ry, 0, 0, TAU);
  g.fill();
  g.fillStyle = lit
    ? round(g, 0, -h, hw, [
        [0, "#fffbe8"],
        [0.6, "#ffe49c"],
        [1, "#e9a950"],
      ])
    : "#4a5c4f";
  g.beginPath();
  g.ellipse(0, -h + ry * 0.1, hw * 0.86, ry * 0.76, 0, 0, TAU);
  g.fill();
  for (const x of wicks) {
    g.strokeStyle = lit ? "#4a2410" : "#141f19";
    g.lineWidth = wick * 0.2;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, -h + ry * 0.15);
    g.quadraticCurveTo(
      x - wick * 0.12,
      -h - wick * 0.4,
      x + wick * 0.05,
      -h - wick * 0.8,
    );
    g.stroke();
  }
  return s;
}

/* ---------- the scene ---------- */

/**
 * candles: { x, foot, w, h, flame, wicks, lock, digits }, in the order they are lit: the
 * middle and the foot of each, its size, how tall its flames are and how many, when it takes
 * light, and the elements showing its number. shelf: { x, y, w } of a raised step for a
 * back row. Each digits element is given .wicks, the flames that go with it ({ x, y, h }).
 */
export function candleHope({ root, W, H, D, candles, shelf }) {
  const { k, still, live } = stage(root, W, H),
    SILL = H * 0.81,
    pitch = H * 0.8,
    side = Math.ceil((W / 2 - H * 0.2) / pitch),
    panes = Array.from({ length: side * 2 + 1 }, (_, i) => ({
      x: W / 2 + (i - side) * pitch,
      hw: H * 0.255,
      top: H * 0.075,
    })),
    // Outside the window to the left, over the candles, and a church to the right.
    star = { x: Math.max(H * 0.14, W / 2 - pitch - H * 0.1), y: H * 0.26 },
    church = Math.min(W - H * 0.1, W / 2 + pitch + H * 0.09);

  const dark = still(),
    warm = still();
  /* the room by candlelight */
  const g0 = warm.g,
    glass = paintWall(g0, W, H, { panes, star, church, SILL });
  g0.fillStyle = "#1c100a";
  g0.fillRect(0, SILL - H * 0.012, W, H * 0.03);
  paintWood(g0, 0, SILL, W, H * 0.145, [
    [0, "#5a3c26"],
    [1, "#8f633f"],
  ]);
  paintWood(g0, 0, SILL + H * 0.145, W, H, [
    [0, "#6b472c"],
    [0.06, "#3d2617"],
    [1, "#2a190f"],
  ]);
  g0.fillStyle = "rgba(255,214,160,.35)";
  g0.fillRect(0, SILL + H * 0.143, W, H * 0.005);
  garland(g0, -H * 0.05, W + H * 0.05, SILL + H * 0.012, H * 0.13);
  if (shelf) {
    const { x, y, w } = shelf,
      l = x - w / 2;
    g0.fillStyle = "rgba(6,18,13,.45)";
    g0.fillRect(l - H * 0.02, y, w + H * 0.04, SILL + H * 0.07 - y);
    paintWood(g0, l, y + H * 0.05, w, SILL + H * 0.05 - y - H * 0.05, [
      [0, "#4a3020"],
      [1, "#5e3f29"],
    ]);
    paintWood(g0, l - H * 0.015, y - H * 0.035, w + H * 0.03, H * 0.075, [
      [0, "#6b482d"],
      [1, "#99693f"],
    ]);
    g0.fillStyle = "#3a2416";
    g0.fillRect(l - H * 0.015, y + H * 0.04, w + H * 0.03, H * 0.014);
    garland(g0, l + H * 0.02, l + w - H * 0.04, SILL + H * 0.03, H * 0.11);
  }
  // A soft shadow under every dish.
  for (const c of candles) {
    g0.save();
    g0.translate(c.x, c.foot + c.w * 0.13);
    g0.scale(1, 0.2);
    g0.fillStyle = round(g0, 0, 0, c.w * 0.95, [
      [0, "rgba(20,8,2,.8)"],
      [0.65, "rgba(20,8,2,.55)"],
      [1, "rgba(20,8,2,0)"],
    ]);
    g0.fillRect(-c.w, -c.w, c.w * 2, c.w * 2);
    g0.restore();
  }

  /* the same room with only the night in the windows */
  const g1 = dark.g,
    all = (g, s) => g.drawImage(s.cv, 0, 0, W, H);
  all(g1, warm);
  g1.globalCompositeOperation = "multiply";
  g1.fillStyle = "#2b4a47";
  g1.fillRect(0, 0, W, H);
  g1.globalCompositeOperation = "source-over";
  g1.save();
  g1.clip(glass);
  g1.beginPath();
  g1.rect(0, 0, W, SILL - H * 0.09);
  g1.clip();
  g1.globalAlpha = 0.55;
  if (!shelf) all(g1, warm);
  g1.restore();

  /* and the light that falls from the candles */
  const cx = W / 2,
    cy = H * 0.5,
    reach = Math.max(W * 0.56, H * 0.9);
  g0.globalCompositeOperation = "multiply";
  g0.fillStyle = round(g0, cx, cy, reach, [
    [0, "#fff1d6"],
    [0.45, "#c9b592"],
    [1, "#4d5a4c"],
  ]);
  g0.fillRect(0, 0, W, H);
  g0.globalCompositeOperation = "lighter";
  g0.fillStyle = round(g0, cx, cy, reach * 0.8, [
    [0, "rgba(255,170,80,.2)"],
    [1, "rgba(255,170,80,0)"],
  ]);
  g0.fillRect(0, 0, W, H);
  // Dark enough up there for the words on the stage.
  for (const g of [g0, g1]) {
    g.globalCompositeOperation = "source-over";
    g.fillStyle = grad(g, 0, 0, 0, H * 0.3, [
      [0, "rgba(4,18,14,.72)"],
      [1, "rgba(4,18,14,0)"],
    ]);
    g.fillRect(0, 0, W, H * 0.3);
  }
  warm.cv.style.opacity = 0;

  /* the candles */
  const wax = still(),
    top = live(),
    { g } = top,
    inks = document.createElement("div");
  inks.className = "cn-inks";
  root.append(inks);
  const C = candles.map((c, i) => {
    const xs = Array.from({ length: c.wicks }, (_, j) =>
        c.wicks > 1 ? (j / (c.wicks - 1) - 0.5) * c.w * 0.56 : 0,
      ),
      look = {
        w: c.w,
        h: c.h,
        wicks: xs,
        wick: c.flame * 0.3,
        honey: i % 2 === 1,
        // Down the sides only, clear of the number.
        runs: mixUp([
          [-0.42, rnd(0.3, 0.5), 0.034],
          [-0.31, rnd(0.09, 0.15), 0.036],
          [0.34, rnd(0.09, 0.16), 0.036],
          [0.43, rnd(0.22, 0.42), 0.032],
          [0.12, rnd(0.05, 0.08), 0.034],
        ]).slice(0, 4),
      };
    put(wax.g, paintCandle(look, k, false), c.x, c.foot);
    c.digits.forEach((e) => inks.append(e));
    const flames = xs.map((x, j) => ({
      x: c.x + x,
      y: c.foot - c.h - c.flame * 0.2,
      h: c.flame,
      at: c.lock + j * 55,
      ph: rnd(0, TAU),
    }));
    // One flame for each figure, so they can go with it.
    c.digits.forEach((e) => (e.wicks = flames));
    return { ...c, spr: paintCandle(look, k, true), flames, lit: false };
  });

  const biggest = Math.max(...C.map((c) => c.flame)),
    taper = paintTaper(biggest, k),
    halo = paintGlow(H * 0.3, GLOW, 0.4),
    spark = paintGlow(H * 0.018, "255,232,176", 1),
    puff = paintGlow(H * 0.03, "205,218,206", 0.6),
    flakes = Array.from({ length: Math.round((W / H) * 34) }, () => ({
      x: rnd(0, W),
      y: rnd(0, SILL),
      r: H * rnd(0.0022, 0.0055),
      v: H * rnd(0.05, 0.11),
      ph: rnd(0, TAU),
    }));
  // Between one wick and the next the light goes in an arc.
  const hops = C.map((c, i) => {
    const to = c.flames[0],
      last = C[i - 1]?.flames.at(-1),
      from = last ? { x: last.x, y: last.y - last.h * 0.5 } : star,
      t1 = c.lock,
      t0 = Math.max(last ? last.at + 20 : D * 0.05, t1 - 620);
    return {
      from,
      to,
      t0,
      t1,
      mx: (from.x + to.x) / 2,
      my:
        Math.min(from.y, to.y) -
        (last ? Math.min(H * 0.13, Math.abs(from.x - to.x) * 0.45) : H * 0.02),
    };
  });
  const bits = [],
    add = (o) => bits.push({ age: 0, ...o });
  let due = 0;

  // Snow falls behind whatever stands in front of the panes.
  const covers = C.map((c) => [
    c.x - c.w / 2,
    c.foot - c.h - c.w * RIM,
    c.w,
    c.h + c.w * RIM,
  ]);
  if (shelf)
    covers.push([shelf.x - shelf.w / 2, shelf.y - H * 0.035, shelf.w, H]);
  const outside = covers.map((r) => {
    const p = new Path2D();
    p.rect(0, 0, W, H);
    p.rect(...r);
    return p;
  });

  function drawSnow(t, dt) {
    g.save();
    g.clip(glass);
    for (const p of outside) g.clip(p, "evenodd");
    g.fillStyle = "#eef5ea";
    for (const f of flakes) {
      f.y += (f.v * dt) / 1000;
      if (f.y > SILL) f.y = 0;
      g.globalAlpha = 0.6;
      g.beginPath();
      g.arc(f.x + Math.sin(t / 700 + f.ph) * H * 0.012, f.y, f.r, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  function drawStar(t) {
    // It flares as it lets go of the light.
    const kick = Math.max(0, 1 - Math.abs(t - hops[0].t0 - 60) / 260),
      r = H * (0.05 + 0.006 * Math.sin(t / 130) + 0.035 * kick);
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.55 + 0.45 * kick;
    g.drawImage(halo.cv, star.x - r * 2.4, star.y - r * 2.4, r * 4.8, r * 4.8);
    g.globalAlpha = 1;
    g.fillStyle = "#fff6d8";
    g.translate(star.x, star.y);
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16,
        q = i % 2 ? 0.1 : i % 4 ? 0.3 : i === 8 ? 1.55 : 1;
      g.lineTo(Math.sin(a) * r * q, -Math.cos(a) * r * q);
    }
    g.fill();
    g.restore();
  }
  function drawBits(dt) {
    const s = dt / 1000;
    for (const q of bits) {
      q.age += dt;
      const f = q.age / q.life;
      if (f >= 1) continue;
      q.x += q.vx * s;
      q.y += q.vy * s;
      if (q.smoke) {
        const r = q.r * (0.5 + 2 * f);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.2 * Math.min(1, f * 6) * (1 - f);
        g.drawImage(
          puff.cv,
          q.x + Math.sin(q.age / 170 + q.ph) * r * 0.5 - r,
          q.y - r,
          r * 2,
          r * 2,
        );
      } else {
        q.vy += H * (q.fall ?? 0.25) * s;
        const r = q.r * (1 - f * 0.6);
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = 1 - f;
        g.drawImage(spark.cv, q.x - r, q.y - r, r * 2, r * 2);
      }
    }
    while (bits.length && bits[0].age >= bits[0].life) bits.shift();
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }

  /** One frame; glow: how lit the wax is, burn: how tall the flames, after the draw. */
  function step(t, dt, glow = 1, burn = 1) {
    top.begin(t, dt);
    drawSnow(t, dt);
    drawStar(t);
    let light = 0;
    for (const c of C) {
      const a = clamp((t - c.lock) / 380, 0, 1) * glow;
      light += a / C.length;
      if (!a) continue;
      g.globalAlpha = a * (0.97 + 0.03 * Math.sin(t / 73 + c.x));
      put(g, c.spr, c.x, c.foot);
      g.globalAlpha = 1;
    }
    warm.cv.style.opacity = (
      light *
      (0.97 + 0.03 * Math.sin(t / 91) * Math.sin(t / 57))
    ).toFixed(3);
    for (const c of C)
      for (const f of c.flames) {
        const a = t - f.at;
        if (a < 0) continue;
        if (!c.lit) {
          c.lit = true;
          c.digits.forEach((e) => e.classList.add("lit"));
        }
        if (!f.on) {
          f.on = true;
          for (let i = 0; i < 9; i++) {
            const v = rnd(-Math.PI, 0);
            add({
              x: f.x,
              y: f.y - f.h * 0.4,
              vx: Math.cos(v) * f.h * rnd(1, 3),
              vy: Math.sin(v) * f.h * rnd(1, 3.4),
              r: H * rnd(0.004, 0.01),
              life: rnd(260, 520),
            });
          }
        }
        // It catches, leaps up and settles.
        const q = Math.min(1, a / 170),
          size =
            easeOut(q) * (1 + 0.42 * Math.exp(-a / 130) * Math.sin(a / 48)),
          flash = Math.exp(-a / 170),
          r = (f.h * 1.75 + H * 0.05) * (1 + 0.5 * flash);
        if (burn <= 0) continue;
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = (0.34 + 0.4 * flash) * q * burn;
        g.drawImage(halo.cv, f.x - r, f.y - f.h * 0.4 - r, r * 2, r * 2);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1;
        drawTaper(g, taper, f.x, f.y, (size * burn * f.h) / biggest, t, f.ph);
      }
    /* the light on its way */
    for (const h of hops) {
      if (t < h.t0 || t > h.t1) continue;
      const u = easeInOut((t - h.t0) / (h.t1 - h.t0)) ** 0.9,
        v = 1 - u,
        x = v * v * h.from.x + 2 * v * u * h.mx + u * u * h.to.x,
        y =
          v * v * h.from.y + 2 * v * u * h.my + u * u * (h.to.y - h.to.h * 0.3),
        r = H * 0.045;
      for (due += dt * 0.09; due > 1; due--)
        add({
          x: x + rnd(-1, 1) * H * 0.006,
          y: y + rnd(-1, 1) * H * 0.006,
          vx: rnd(-1, 1) * H * 0.04,
          vy: rnd(-1, 1) * H * 0.04,
          r: H * rnd(0.005, 0.014),
          fall: 0.12,
          life: rnd(260, 620),
        });
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.9;
      g.drawImage(halo.cv, x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4);
      g.globalAlpha = 1;
      g.drawImage(spark.cv, x - r * 0.62, y - r * 0.62, r * 1.24, r * 1.24);
      g.globalCompositeOperation = "source-over";
    }
    drawBits(dt);
  }

  /** After the draw. leave(ms): the flames have gone with the number, so the wax goes dark,
      the wicks smoke, and the candles give way to the night in the window; fade(ms) clears
      the stage. */
  root.candleRig = {
    leave(ms) {
      for (const c of C) {
        c.digits.forEach((e) => (e.style.visibility = "hidden"));
        for (const f of c.flames)
          for (let i = 0; i < 7; i++)
            add({
              smoke: true,
              x: f.x,
              y: f.y,
              vx: rnd(-0.01, 0.03) * H,
              vy: -rnd(0.12, 0.3) * H,
              r: f.h * rnd(0.12, 0.24),
              ph: i,
              life: ms * rnd(0.5, 0.95),
            });
      }
      const born = performance.now();
      let last = born;
      const loop = (now) => {
        if (!root.isConnected) return;
        const t = Math.max(0, now - born);
        step(
          D + 900 + t,
          clamp(now - last, 0, 50),
          1 - clamp(t / (ms * 0.6), 0, 1),
          0,
        );
        last = now;
        requestAnimationFrame(loop);
      };
      loop(born);
      wax.cv.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 1, transform: "none", offset: 0.25 },
          { opacity: 0, transform: "translateY(7%)" },
        ],
        { duration: ms, easing: "ease-in", fill: "forwards" },
      );
    },
    fade(ms) {
      root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ms,
        easing: "ease-in-out",
        fill: "forwards",
      });
      setTimeout(() => root.remove(), ms);
    },
  };
  return { step };
}
