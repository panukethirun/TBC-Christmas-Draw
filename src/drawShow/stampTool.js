// The wooden stamp itself, a small solid turned freely in space, and the art shared by its
// scene (stampDesk.js) and what follows it (stampPress.js): the rubber's worn ink, the
// perforated paper, the little Christmas pictures.
import { rnd, sheet, snowflake, TAU } from "./paintKit.js";

export const INK = "#163e33";
export const SEAL = "#b8282e";
export const PAPER = "#f4ecd6";
/** One unit of height stands this far up the screen: the desk is seen from above, tilted. */
export const TALL = 0.62;

export const lin = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
export const rad = (g, x, y, r0, r1, stops) => {
  const q = g.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
/** Paints with a blur of r canvas pixels. */
export const soft = (g, r, draw) => {
  g.save();
  g.filter = `blur(${r}px)`;
  draw();
  g.restore();
};
/** A value over time: keys are [ms, value, the easing that leads to it]. */
export const track = (keys) => (t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, v, ease = (q) => q] = keys[i];
    if (t >= b) continue;
    const [a, u] = keys[i - 1];
    return u + (v - u) * ease((t - a) / (b - a));
  }
  return keys.at(-1)[1];
};

/* ---------- ink and paper ---------- */

/** Takes specks out of what is painted in w x h, as rubber leaves them; em sets their size. */
export function wear(g, w, h, em, much = 1) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  const n = Math.round(((w * h) / (em * em)) * 150 * much);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rnd(0.25, 0.9);
    g.beginPath();
    g.ellipse(
      rnd(0, w),
      rnd(0, h),
      em * rnd(0.003, 0.012),
      em * rnd(0.003, 0.009),
      rnd(0, TAU),
      0,
      TAU,
    );
    g.fill();
  }
  // A few wider places where it hardly touched.
  for (let i = 0; i < n / 60; i++) {
    const x = rnd(0, w),
      y = rnd(0, h),
      r = em * rnd(0.06, 0.18);
    g.globalAlpha = rnd(0.1, 0.24);
    g.fillStyle = rad(g, x, y, 0, r, [
      [0, "#000"],
      [1, "#0000"],
    ]);
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
}

/** Where the holes go along the edge of a w x h label, corners included. */
export function holes(w, h, em) {
  const at = [],
    nx = Math.round(w / (em * 0.1)),
    ny = Math.round(h / (em * 0.1));
  for (let i = 0; i < nx; i++)
    at.push([(w * i) / nx, 0], [w - (w * i) / nx, h]);
  for (let i = 0; i < ny; i++)
    at.push([w, (h * i) / ny], [0, h - (h * i) / ny]);
  return at;
}
export const HOLE = 0.028; // their radius, in em
export function punch(g, at, r) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000";
  g.beginPath();
  for (const [x, y] of at) {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, TAU);
  }
  g.fill();
  g.restore();
}

/** The frame that is printed round the digits, in a w x h label. */
export function printFrame(g, w, h, em, col) {
  const m = em * 0.115;
  g.save();
  g.strokeStyle = g.fillStyle = col;
  g.lineWidth = em * 0.034;
  g.beginPath();
  g.roundRect(m, m, w - m * 2, h - m * 2, em * 0.13);
  g.stroke();
  g.lineWidth = em * 0.011;
  g.beginPath();
  g.roundRect(
    m + em * 0.042,
    m + em * 0.042,
    w - m * 2 - em * 0.084,
    h - m * 2 - em * 0.084,
    em * 0.095,
  );
  g.stroke();
  g.restore();
}

/** The round Approve! seal, r its radius, round 0, 0. */
export function sealArt(g, r, col) {
  g.save();
  g.strokeStyle = g.fillStyle = col;
  g.lineWidth = r * 0.1;
  g.beginPath();
  g.arc(0, 0, r * 0.94, 0, TAU);
  g.stroke();
  g.lineWidth = r * 0.035;
  g.beginPath();
  g.arc(0, 0, r * 0.81, 0, TAU);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `800 ${r * 0.36}px Manrope, sans-serif`;
  g.fillText("Approve!", 0, r * 0.125);
  for (const s of [-1, 1]) {
    g.fillRect(-r * 0.76, s * r * 0.25 - r * 0.02, r * 1.52, r * 0.04);
    for (const i of [-1, 0, 1])
      star(g, i * r * 0.27, s * r * (i ? 0.47 : 0.54), r * 0.105);
  }
  g.restore();
}
export function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10 - TAU / 4,
      q = i % 2 ? r * 0.44 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fill();
}

/* ---------- little pictures, one colour each, about s across round 0, 0 ---------- */

export const PICTURES = {
  tree(g, s) {
    for (const [y, w, h] of [
      [-0.5, 0.2, 0.34],
      [-0.29, 0.29, 0.38],
      [-0.03, 0.38, 0.4],
    ]) {
      g.beginPath();
      g.moveTo(0, y * s);
      g.quadraticCurveTo(w * 0.35 * s, (y + h * 0.6) * s, w * s, (y + h) * s);
      g.quadraticCurveTo(0, (y + h * 0.84) * s, -w * s, (y + h) * s);
      g.quadraticCurveTo(-w * 0.35 * s, (y + h * 0.6) * s, 0, y * s);
      g.fill();
    }
    g.fillRect(-0.05 * s, 0.33 * s, 0.1 * s, 0.15 * s);
  },
  flake(g, s) {
    g.lineCap = "round";
    snowflake(g, 0, 0, s * 0.46);
  },
  star(g, s) {
    star(g, 0, 0, s * 0.48);
  },
  bell(g, s) {
    g.beginPath();
    g.moveTo(0, -0.42 * s);
    g.bezierCurveTo(0.3 * s, -0.4 * s, 0.24 * s, 0.05 * s, 0.4 * s, 0.24 * s);
    g.lineTo(-0.4 * s, 0.24 * s);
    g.bezierCurveTo(-0.24 * s, 0.05 * s, -0.3 * s, -0.4 * s, 0, -0.42 * s);
    g.fill();
    g.beginPath();
    g.arc(0, 0.34 * s, 0.09 * s, 0, TAU);
    g.fill();
  },
  gift(g, s) {
    g.fillRect(-0.36 * s, -0.02 * s, 0.31 * s, 0.44 * s);
    g.fillRect(0.05 * s, -0.02 * s, 0.31 * s, 0.44 * s);
    g.fillRect(-0.42 * s, -0.2 * s, 0.37 * s, 0.14 * s);
    g.fillRect(0.05 * s, -0.2 * s, 0.37 * s, 0.14 * s);
    g.lineWidth = 0.065 * s;
    for (const m of [-1, 1]) {
      g.beginPath();
      g.ellipse(m * 0.15 * s, -0.31 * s, 0.14 * s, 0.075 * s, m * -0.5, 0, TAU);
      g.stroke();
    }
  },
  candle(g, s) {
    g.fillRect(-0.12 * s, -0.08 * s, 0.24 * s, 0.4 * s);
    g.fillRect(-0.3 * s, 0.35 * s, 0.6 * s, 0.08 * s);
    g.beginPath();
    g.moveTo(0, -0.48 * s);
    g.quadraticCurveTo(0.17 * s, -0.24 * s, 0, -0.14 * s);
    g.quadraticCurveTo(-0.17 * s, -0.24 * s, 0, -0.48 * s);
    g.fill();
  },
};

/** A postage stamp w wide with one of the pictures: { cv, w, h, ox, oy }. */
export function postage(kind, w, k, tone, ink = PAPER) {
  const h = w * 1.22,
    s = sheet(w, h, k),
    { g } = s;
  s.ox = w / 2;
  s.oy = h / 2;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  const nx = 7,
    ny = 9,
    at = [];
  for (let i = 0; i <= nx; i++) at.push([(w * i) / nx, 0], [(w * i) / nx, h]);
  for (let i = 1; i < ny; i++) at.push([0, (h * i) / ny], [w, (h * i) / ny]);
  punch(g, at, w * 0.042);
  const m = w * 0.13;
  g.fillStyle = lin(g, 0, 0, w, h, [
    [0, tone],
    [1, `color-mix(in srgb, ${tone} 72%, #04140f)`],
  ]);
  g.fillRect(m, m, w - m * 2, h - m * 2);
  g.strokeStyle = ink;
  g.globalAlpha = 0.5;
  g.lineWidth = w * 0.014;
  g.strokeRect(m * 1.4, m * 1.4, w - m * 2.8, h - m * 2.8);
  g.globalAlpha = 1;
  g.fillStyle = g.strokeStyle = ink;
  g.translate(w / 2, h / 2);
  PICTURES[kind](g, w * 0.52);
  return s;
}

/* ---------- the stamp ---------- */

/** The stamp's own axes on the screen: how far one unit of each goes, and (d) towards the
    eye. pitch tips it back until its rubber shows; roll and yaw as the hand turns. */
function axes({ yaw = 0, pitch = 0, roll = 0 }) {
  const c = Math.cos,
    s = Math.sin;
  const out = ([x, y, z]) => {
    const X = x * c(yaw) - y * s(yaw),
      Y = x * s(yaw) + y * c(yaw);
    return { x: X, y: Y - TALL * z, d: TALL * Y + z };
  };
  return {
    X: out([c(roll), s(roll) * s(pitch), -s(roll) * c(pitch)]),
    Y: out([0, c(pitch), s(pitch)]),
    Z: out([s(roll), -c(roll) * s(pitch), c(roll) * c(pitch)]),
  };
}

function grain(g, w, h, tones, em) {
  g.fillStyle = lin(g, 0, 0, w, 0, [
    [0, tones[1]],
    [0.3, tones[0]],
    [0.72, tones[0]],
    [1, tones[2]],
  ]);
  g.fillRect(0, 0, w, h);
  g.save();
  const n = Math.ceil((h / em) * 26);
  for (let i = 0; i < n; i++) {
    const y = rnd(0, h),
      b = em * rnd(-0.05, 0.05);
    g.globalAlpha = rnd(0.08, 0.3);
    g.strokeStyle = i % 4 ? "#4a2a12" : "#f0cb98";
    g.lineWidth = em * rnd(0.004, 0.013);
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(w * 0.3, y + b, w * 0.65, y - b, w, y + b * 0.6);
    g.stroke();
  }
  g.restore();
}

// The handle, turned on a lathe: u goes up it, from the brass collar to the knob.
const handleRadius = (u) => {
  if (u < 0.075) return 0.98 - (u < 0.02 ? 0.05 : 0);
  if (u < 0.1) return 0.76;
  const mix = (a, b, q) => a + (b - a) * (0.5 - Math.cos(Math.PI * q) / 2);
  const bulb = Math.sqrt(Math.max(0, 1 - ((u - 0.765) / 0.236) ** 2));
  if (u < 0.3) return mix(0.74, 0.43, (u - 0.1) / 0.2);
  if (u < 0.56) return Math.max(mix(0.43, 0.6, (u - 0.3) / 0.26), bulb);
  return bulb;
};
const GROOVES = [0.125, 0.5, 0.53];

/**
 * A stamp in pixels. box: w x d across the paper, h high; round: r instead of w, d. em: the
 * size the details go by. rubber(g, w, d): paints its face as the print lies on the paper.
 * ink: the colour the rubber's edge has once it is wet.
 */
export function makeStamp({ w, d, r, h, em, k, rubber, ink, label }) {
  if (r) w = d = r * 2;
  const RUB = em * 0.13,
    LONG = em * 1.3,
    WIDE = em * 0.36,
    lip = em * 0.045; // the block stands out past the rubber
  const face = sheet(w, d, k);
  rubber(face.g, w, d);
  let front, top;
  if (!r) {
    front = sheet(w, h, k);
    grain(front.g, w, h, ["#b07f4c", "#8b5f36", "#75502d"], em);
    const g = front.g;
    g.fillStyle = lin(g, 0, 0, 0, h, [
      [0, "#ffe3b34d"],
      [0.12, "#ffe3b300"],
      [0.75, "#2a140500"],
      [1, "#2a140599"],
    ]);
    g.fillRect(0, 0, w, h);
    // A brass plate let into the wood.
    const pw = Math.min(w * 0.56, em * 1.5),
      ph = h * 0.56,
      px = (w - pw) / 2,
      py = h * 0.2;
    g.fillStyle = "#2a140580";
    g.beginPath();
    g.roundRect(
      px - em * 0.012,
      py - em * 0.012,
      pw + em * 0.024,
      ph + em * 0.03,
      em * 0.05,
    );
    g.fill();
    g.fillStyle = lin(g, px, py, px + pw, py + ph, [
      [0, "#8a6a34"],
      [0.3, "#d8bc83"],
      [0.5, "#f1dfb4"],
      [0.68, "#b8935098"],
      [1, "#8a6a34"],
    ]);
    g.beginPath();
    g.roundRect(px, py, pw, ph, em * 0.045);
    g.fill();
    g.fillStyle = "#4a3212";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${ph * 0.6}px Manrope, sans-serif`;
    g.letterSpacing = `${ph * 0.14}px`;
    g.fillText(label, w / 2 + ph * 0.07, py + ph * 0.55);

    top = sheet(w, d, k);
    grain(top.g, w, d, ["#c08f5a", "#a87844", "#99693a"], em);
    top.g.strokeStyle = "#f3d3a0";
    top.g.globalAlpha = 0.55;
    top.g.lineWidth = em * 0.03;
    top.g.strokeRect(0, 0, w, d);
    // The handle's foot shades the wood round it.
    top.g.globalAlpha = 1;
    top.g.fillStyle = rad(
      top.g,
      w / 2 + em * 0.05,
      d / 2 + em * 0.03,
      WIDE * 0.8,
      WIDE * 1.7,
      [
        [0, "#2a1405b3"],
        [1, "#2a140500"],
      ],
    );
    top.g.fillRect(0, 0, w, d);
  }

  // Bands of a unit circle, dark at the sides; one set per slope of the turned wood.
  const shades = new WeakMap();
  const shadesOf = (g) => {
    let s = shades.get(g);
    if (s) return s;
    const across = (stops) => lin(g, -1, 0, 1, 0, stops);
    s = {
      wood: Array.from({ length: 9 }, (_, i) => {
        const up = i / 8,
          m = (dark, lit) =>
            `color-mix(in srgb, ${lit} ${Math.round(up * 100)}%, ${dark})`;
        return across([
          [0, m("#3d2210", "#7d532d")],
          [0.2, m("#7a4d28", "#c4935c")],
          [0.34, m("#a87645", "#f0cc97")],
          [0.5, m("#8b5d33", "#d3a26a")],
          [0.8, m("#5a3519", "#99693a")],
          [1, m("#2c170a", "#6a4322")],
        ]);
      }),
      groove: across([
        [0, "#24120a"],
        [0.34, "#6d4522"],
        [1, "#1c0e07"],
      ]),
      brass: across([
        [0, "#5e4419"],
        [0.22, "#c9a45c"],
        [0.34, "#fbedc2"],
        [0.48, "#c39d54"],
        [0.8, "#86672f"],
        [1, "#4f3812"],
      ]),
      rubber: across([
        [0, "#0c1512"],
        [0.35, "#33443c"],
        [1, "#0a100e"],
      ]),
    };
    shades.set(g, s);
    return s;
  };

  /** Draws it with the middle of its rubber at x, y, z above the paper. size: a little more
      the nearer it is; squash 0..1 as it is pressed; wet: its edge carries ink. */
  function draw(
    g,
    { x, y, z = 0, size = 1, squash = 0, wet = false, ...turned },
  ) {
    const a = axes(turned),
      rub = RUB * (1 - 0.45 * squash);
    g.save();
    g.translate(x, y - TALL * z);
    g.scale(size, size);
    const at = (u, v, q) => [
      a.X.x * u + a.Y.x * v + a.Z.x * q,
      a.X.y * u + a.Y.y * v + a.Z.y * q,
    ];
    // A picture over the side that starts at o and runs along two of the axes.
    const side = (cv, o, U, ul, V, vl) => {
      g.save();
      g.transform(U.x, U.y, V.x, V.y, o[0], o[1]);
      g.drawImage(cv, 0, 0, ul, vl);
      g.restore();
    };
    const flat = (col, pts) => {
      g.fillStyle = col;
      g.beginPath();
      pts.forEach((p) => g.lineTo(...at(...p)));
      g.closePath();
      g.fill();
    };
    const up = a.Z.d > 0;
    const disc = (radius, q, fill) => {
      // Seen edge-on it still has some thickness, or the wood would come out in stripes.
      const A = [a.X.x * radius, a.X.y * radius],
        B = [a.Y.x * radius, a.Y.y * radius],
        len = Math.hypot(...A) || 1,
        thick = Math.abs(A[0] * B[1] - A[1] * B[0]) / len;
      if (thick < 1.6) {
        B[0] = (-A[1] / len) * 1.6;
        B[1] = (A[0] / len) * 1.6;
      }
      g.save();
      g.transform(A[0], A[1], B[0], B[1], ...at(0, 0, q));
      g.fillStyle = fill;
      g.beginPath();
      g.arc(0, 0, 1, 0, TAU);
      g.fill();
      g.restore();
    };
    const S = shadesOf(g);
    // Discs from q0 up to q1, laid down from the far end to the near one.
    const lathe = (q0, q1, radius, fill) => {
      const steps = Math.max(
        2,
        Math.ceil((Math.hypot(a.Z.x, a.Z.y) * (q1 - q0) * size) / 1.5),
      );
      for (let i = 0; i <= steps; i++) {
        const u = up ? i / steps : 1 - i / steps,
          rr = radius(u);
        if (rr > 0.4) disc(rr, q0 + (q1 - q0) * u, fill(u));
      }
    };

    const block = () => {
      const b = rub + h;
      if (r) {
        const base = () => {
          lathe(
            0,
            rub,
            () => r - lip,
            () => S.rubber,
          );
        };
        const wood = () =>
          lathe(
            rub,
            b,
            (u) => r * (u > 0.8 ? 1 - ((u - 0.8) / 0.2) ** 2 * 0.09 : 1),
            (u) => S.wood[u > 0.86 ? 8 : u < 0.12 ? 1 : 4],
          );
        if (up) {
          base();
          wood();
        } else {
          wood();
          base();
          side(face.cv, at(-r, -r, 0), a.X, w, a.Y, d);
        }
        return;
      }
      const hw = w / 2,
        hd = d / 2,
        iw = hw - lip,
        id = hd - lip,
        edge = wet ? ink : "#26302b";
      const rubberBox = () => {
        const s = Math.sign(a.X.d) || 1;
        flat("#111a16", [
          [s * iw, -id, 0],
          [s * iw, id, 0],
          [s * iw, id, rub],
          [s * iw, -id, rub],
        ]);
        const v = a.Y.d > 0 ? id : -id;
        flat(edge, [
          [-iw, v, 0],
          [iw, v, 0],
          [iw, v, rub],
          [-iw, v, rub],
        ]);
      };
      const woodBox = () => {
        const s = Math.sign(a.X.d) || 1;
        flat(s > 0 ? "#6b4727" : "#94683c", [
          [s * hw, -hd, rub],
          [s * hw, hd, rub],
          [s * hw, hd, b],
          [s * hw, -hd, b],
        ]);
        if (a.Y.d > 0)
          side(front.cv, at(-hw, hd, b), a.X, w, { x: -a.Z.x, y: -a.Z.y }, h);
        else
          flat("#7d5531", [
            [-hw, -hd, rub],
            [hw, -hd, rub],
            [hw, -hd, b],
            [-hw, -hd, b],
          ]);
        if (up) side(top.cv, at(-hw, -hd, b), a.X, w, a.Y, d);
        else
          flat("#5a3a1f", [
            [-hw, -hd, rub],
            [hw, -hd, rub],
            [hw, hd, rub],
            [-hw, hd, rub],
          ]);
      };
      if (up) {
        rubberBox();
        woodBox();
      } else {
        woodBox();
        rubberBox();
        side(face.cv, at(-hw, -hd, 0), a.X, w, a.Y, d);
      }
    };
    const handle = () => {
      const q0 = rub + h;
      lathe(
        q0,
        q0 + LONG,
        (u) => handleRadius(u) * WIDE,
        (u) => {
          if (u < 0.09) return S.brass;
          if (GROOVES.some((v) => Math.abs(u - v) < 0.008)) return S.groove;
          // Wood that faces up catches the lamp; under a swelling it is dark.
          const slope =
            (handleRadius(u + 0.02) - handleRadius(u - 0.02)) / 0.04;
          return S.wood[Math.round(Math.max(0, Math.min(8, 4 - slope * 1.15)))];
        },
      );
      // The lamp in the varnish.
      const [cx, cy] = at(-WIDE * 0.34, 0, q0 + LONG * 0.84);
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.45);
      g.scale(1, 0.6);
      g.fillStyle = rad(g, 0, 0, 0, WIDE * 0.34, [
        [0, "#fffaeae6"],
        [0.4, "#fff3d680"],
        [1, "#fff3d600"],
      ]);
      g.fillRect(-WIDE, -WIDE, WIDE * 2, WIDE * 2);
      g.restore();
    };
    if (up) {
      block();
      handle();
    } else {
      handle();
      block();
    }
    g.restore();
  }

  // Its shadow, thrown by a lamp up on the left, painted sharp and soft.
  const CAST = [0.5, 0.34],
    m = em * 0.7,
    tall = h + LONG,
    sw = w + m * 2 + tall * CAST[0],
    sh = d + m * 2 + tall * CAST[1];
  const shades2 = [0.035, 0.13].map((blur) => {
    const s = sheet(sw, sh, k * 0.5);
    soft(s.g, blur * em * k * 0.5, () => {
      const g = s.g;
      g.translate(m + w / 2, m + d / 2);
      g.fillStyle = "#03110c";
      g.beginPath();
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const q = (h * i) / n;
        if (r) {
          g.moveTo(q * CAST[0] + r, q * CAST[1]);
          g.arc(q * CAST[0], q * CAST[1], r, 0, TAU);
        } else g.rect(q * CAST[0] - w / 2, q * CAST[1] - d / 2, w, d);
      }
      for (let i = 0; i <= 40; i++) {
        const u = i / 40,
          q = h + LONG * u,
          rr = handleRadius(u) * WIDE;
        g.moveTo(q * CAST[0] + rr, q * CAST[1]);
        g.arc(q * CAST[0], q * CAST[1], rr, 0, TAU);
      }
      g.fill();
    });
    return s;
  });
  function shadow(g, { x, y, z = 0, yaw = 0, alpha = 1 }) {
    const high = Math.min(1, z / (em * 1.5));
    g.save();
    g.translate(x + z * CAST[0], y + z * CAST[1]);
    g.rotate(yaw);
    shades2.forEach((s, i) => {
      g.globalAlpha = alpha * (i ? high * 0.5 : (1 - high) * 0.62);
      if (g.globalAlpha > 0.01)
        g.drawImage(s.cv, -m - w / 2, -m - d / 2, sw, sh);
    });
    g.restore();
  }
  return { draw, shadow, w, d, h };
}
