// The paper snowflake: a sheet folded into a thin wedge, twelve layers thick. Scissors snip
// their way along it by themselves, the offcuts flutter down, and the paper is unfolded one
// fold at a time; the last fold opens like a card on the number printed across the middle.
import { clamp, easeInOut, easeOut, put, rnd, TAU } from "../paintKit.js";
import {
  BRASS,
  disc,
  easeBack,
  grain,
  INK,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";

// The wedge, for a sheet of radius 1: an arm of the flake lies along the x axis, and the edge
// between two arms along the line at 30 degrees.
const TURN = TAU / 12;
const polar = (r, deg) => [
  r * Math.cos((deg / 360) * TAU),
  r * Math.sin((deg / 360) * TAU),
];
const SHEET = [[0, 0], [1, 0], polar(Math.cos(TURN), 30)];
const HALF = 0.04; // half the width of an arm
/** A twig off the arm, seen from its outer to its inner root. */
const twig = (xo, xi, len) => {
  const at = (x, l) => [x + l * 0.5, HALF + l * 0.866];
  return [
    at(xo, 0),
    at(xo, len),
    at((xo + xi) / 2, len + 0.035),
    at(xi, len),
    at(xi, 0),
  ];
};
const SMALL = twig(0.895, 0.845, 0.085),
  LARGE = twig(0.785, 0.722, 0.165);
const rim = (s) => [lerp(1, SHEET[2][0], s), lerp(0, SHEET[2][1], s)];
const PETAL = [
  [0.668, HALF],
  [0.648, 0.075],
  polar(0.625, 13),
  polar(0.625, 18),
  polar(0.68, 21.5),
  polar(0.72, 25.5),
  polar(0.8, 30),
];
// What each snip takes away; `edge` is the part of its outline that the scissors follow.
export const CUTS = [
  {
    edge: [rim(0.62), ...LARGE.slice(2), ...PETAL],
    rest: [SHEET[2]],
    from: rim(0.8),
    to: [0.7, 0.1],
  },
  {
    edge: [rim(0.3), ...SMALL.slice(2), ...LARGE.slice(0, 3)],
    rest: [rim(0.62)],
    from: rim(0.46),
    to: [0.82, 0.06],
  },
  {
    edge: [[1, 0], [0.965, 0.032], [0.935, HALF], ...SMALL.slice(0, 3)],
    rest: [rim(0.3)],
    from: [0.985, -0.1],
    to: [0.925, 0.05],
  },
  {
    edge: [polar(0.45, 30), polar(0.5, 25.2), polar(0.57, 30)],
    rest: [],
    from: polar(0.6, 36),
    to: polar(0.47, 28),
  },
  {
    edge: [
      [0.598, 0],
      [0.64, 0.026],
      [0.69, 0],
    ],
    rest: [],
    from: [0.675, -0.07],
    to: [0.625, 0.02],
  },
].map((q) => ({ ...q, off: [...q.edge, ...q.rest] }));

/** One wedge of the paper with these cuts made in it. */
export const paintWedge = (R, k, cuts, tone = "#f8f4ea") =>
  pic(R * 1.04, R * 0.54, R * 0.02, R * 0.02, k, (g) => {
    poly(
      g,
      SHEET.map(([x, y]) => [x * R, y * R]),
    );
    g.fillStyle = tone;
    g.fill();
    g.globalCompositeOperation = "source-atop";
    // Fibres, and the fold on either side pressed flat.
    for (let i = 0; i < 90; i++) {
      const x = rnd(0, R),
        y = rnd(0, R * 0.5),
        a = rnd(0, TAU),
        l = R * rnd(0.01, 0.035);
      g.strokeStyle = i % 2 ? "rgba(150,138,112,.2)" : "rgba(255,255,255,.7)";
      g.lineWidth = rnd(0.4, 0.9);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
        x + Math.cos(a + 0.7) * l * 1.6,
        y + Math.sin(a + 0.7) * l * 1.6,
      );
      g.stroke();
    }
    grain(
      g,
      0,
      0,
      R,
      R * 0.52,
      700,
      "rgba(140,126,98,.16)",
      "rgba(255,255,255,.5)",
    );
    g.globalCompositeOperation = "source-atop";
    for (const [a, m] of [
      [0, 1],
      [TURN, -1],
    ]) {
      g.save();
      g.rotate(a);
      g.scale(1, m);
      g.fillStyle = lin(g, 0, 0, 0, R * 0.05, [
        [0, "rgba(104,112,104,.34)"],
        [0.1, "rgba(104,112,104,.12)"],
        [1, "rgba(104,112,104,0)"],
      ]);
      g.fillRect(0, 0, R, R * 0.05);
      g.restore();
    }
    g.globalCompositeOperation = "source-over";
    for (const cut of cuts) snip(g, R, cut);
  });
/** Takes one offcut out of a painted wedge, and leaves a clean cut edge. */
function snip(g, R, cut) {
  g.fillStyle = g.strokeStyle = "#000";
  g.globalCompositeOperation = "destination-out";
  poly(
    g,
    cut.off.map(([x, y]) => [x * R, y * R]),
  );
  g.fill();
  // Right over the edge of the sheet and the folds, so no hair of paper is left there.
  g.lineWidth = R * 0.008;
  g.beginPath();
  [cut.edge.at(-1), ...cut.rest, cut.edge[0]].forEach(([x, y], i) =>
    i ? g.lineTo(x * R, y * R) : g.moveTo(x * R, y * R),
  );
  g.stroke();
  g.globalCompositeOperation = "source-atop";
  poly(
    g,
    cut.off.map(([x, y]) => [x * R, y * R]),
  );
  g.strokeStyle = "rgba(122,116,96,.6)";
  g.lineWidth = Math.max(0.8, R * 0.0036);
  g.lineJoin = "round";
  g.stroke();
  g.globalCompositeOperation = "source-over";
}

/** One half of the scissors, lying along x with the screw at 0: blade ahead, ring behind. */
const paintHalf = (L, k) =>
  pic(L * 2.1, L * 0.9, L * 0.98, L * 0.35, k, (g) => {
    // The brass shank and its ring.
    const cx = -L * 0.72,
      cy = L * 0.2;
    g.lineCap = "round";
    const shank = () => {
      g.beginPath();
      g.moveTo(L * 0.02, -L * 0.012);
      g.bezierCurveTo(
        -L * 0.2,
        L * 0.0,
        -L * 0.3,
        L * 0.05,
        cx + L * 0.19,
        cy - L * 0.07,
      );
    };
    for (const [w, col, o] of [
      [0.092, "#4f3a16", 0.01],
      [0.078, "#a5833f", 0],
      [0.034, "#efe0b2", -0.014],
    ]) {
      g.save();
      g.translate(o * L * 0.4, o * L);
      g.strokeStyle = col;
      g.lineWidth = L * w;
      shank();
      g.stroke();
      disc(g, cx, cy, L * 0.2, L * 0.145, 0.14);
      g.stroke();
      g.restore();
    }
    // The blade: a flat with a bevel ground towards the straight cutting edge.
    const blade = () => {
      g.beginPath();
      g.moveTo(-L * 0.08, L * 0.035);
      g.lineTo(L, L * 0.004);
      g.quadraticCurveTo(L * 0.72, -L * 0.055, L * 0.3, -L * 0.082);
      g.quadraticCurveTo(L * 0.05, -L * 0.1, -L * 0.08, -L * 0.055);
      g.closePath();
    };
    blade();
    g.fillStyle = lin(g, 0, -L * 0.09, 0, L * 0.035, [
      [0, "#7f908c"],
      [0.18, "#f2f7f5"],
      [0.5, "#b3c0bc"],
      [0.72, "#6d7e7a"],
      [0.76, "#e8efec"],
      [1, "#ffffff"],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, 0, L, 0, [
      [0, "rgba(30,48,44,.5)"],
      [0.3, "rgba(30,48,44,0)"],
      [0.5, "rgba(255,255,255,.55)"],
      [0.6, "rgba(255,255,255,0)"],
      [1, "rgba(30,48,44,.25)"],
    ]);
    g.fillRect(-L * 0.1, -L * 0.1, L * 1.2, L * 0.2);
    g.restore();
    g.strokeStyle = "rgba(20,40,36,.55)";
    g.lineWidth = Math.max(0.6, L * 0.006);
    blade();
    g.stroke();
  });

/** Where the digits of the number stand, to paint them exactly under the real one. */
function digitSpots(num) {
  const at = num.getBoundingClientRect(),
    z = at.width / num.offsetWidth || 1,
    fs = parseFloat(num.style.fontSize),
    text = num.firstChild;
  return {
    fs,
    font: `800 ${fs}px Manrope, sans-serif`,
    w: num.offsetWidth,
    h: num.offsetHeight,
    xs: [...text.data].map((_, i) => {
      const q = document.createRange();
      q.setStart(text, i);
      q.setEnd(text, i + 1);
      const b = q.getBoundingClientRect();
      return (
        ((b.left + b.right) / 2 - at.left) / z -
        num.offsetWidth / 2 -
        fs * 0.0075
      );
    }),
  };
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const CX = W / 2,
    CY = H * 0.565,
    R = Math.min(H * 0.436, W * 0.42),
    BIG = 1.36, // how much larger the wedge is held while it is cut
    REST = -TAU / 6; // the first arm points up and to the right in the end
  const work = paintWedge(R, k * BIG, []),
    offcuts = CUTS.map(({ off }) => {
      const mx = (off.reduce((s, p) => s + p[0], 0) / off.length) * R,
        my = (off.reduce((s, p) => s + p[1], 0) / off.length) * R,
        r =
          Math.max(...off.map(([x, y]) => Math.hypot(x * R - mx, y * R - my))) +
          2;
      return {
        mx,
        my,
        s: pic(r * 2, r * 2, r, r, k * BIG, (g) => {
          g.translate(-mx, -my);
          poly(
            g,
            off.map(([x, y]) => [x * R, y * R]),
          );
          g.save();
          g.clip();
          put(g, work, 0, 0);
          g.restore();
          g.strokeStyle = "rgba(122,116,96,.6)";
          g.lineWidth = 1;
          g.stroke();
        }),
      };
    });

  // The paper at each stage of unfolding, about the middle of the flake.
  const size = R * 1.04,
    whole = (paint, q = k) => pic(size * 2, size * 2, size, size, q, paint);
  const w30 = paintWedge(R, k, CUTS);
  const w60 = whole((g) => {
      for (const m of [1, -1]) putAt(g, w30, 0, 0, { sx: 1, sy: m });
    }),
    w180 = whole((g) => {
      for (const i of [-1, 0, 1]) putAt(g, w60, 0, 0, { a: (i * TAU) / 6 });
    }),
    w360 = whole((g) => {
      for (const i of [0, 1]) putAt(g, w180, 0, 0, { a: (i * TAU) / 2 });
    });
  const tint = (s, col) =>
    whole((g) => {
      put(g, s, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = col;
      g.fillRect(-size, -size, size * 2, size * 2);
    }, k * 0.6);
  const soft = (s) => {
    const flat = tint(s, "#04140f");
    return whole((g) => {
      g.filter = `blur(${H * 0.008}px)`;
      put(g, flat, 0, 0);
    }, k * 0.5);
  };
  const dark = {
      w30: tint(w30, "#33443f"),
      w60: tint(w60, "#33443f"),
      w180: tint(w180, "#33443f"),
    },
    shade = {
      w30: soft(w30),
      w60: soft(w60),
      w180: soft(w180),
      w360: soft(w360),
    };
  // Opened flat the paper still remembers its folds: ridges and valleys, lit from upper left.
  const relief = whole((g) => {
    for (let i = 0; i < 12; i++) {
      const a = i * TURN,
        ridge = i % 2 ? -1 : 1;
      for (const m of [1, -1]) {
        // Which way this side of the fold leans, against the light.
        const lean = Math.cos(REST + a + (m * TAU) / 4 + TAU * 0.375) * ridge;
        g.save();
        g.rotate(a);
        g.scale(1, m);
        poly(g, [
          [0, 0],
          [R, 0],
          [R, R * 0.27],
        ]);
        const rgb = lean > 0 ? "255,255,255" : "70,92,92",
          o = lean > 0 ? 0.85 * lean : -0.34 * lean;
        g.fillStyle = lin(g, 0, 0, 0, R * 0.17, [
          [0, `rgba(${rgb},${o})`],
          [0.35, `rgba(${rgb},${o * 0.45})`],
          [1, `rgba(${rgb},0)`],
        ]);
        g.fill();
        g.restore();
      }
    }
    g.globalCompositeOperation = "destination-in";
    put(g, w360, 0, 0);
  });
  const L = H * 0.27,
    blade = paintHalf(L, k),
    bladeShade = pic(L * 2.1, L * 0.9, L * 0.98, L * 0.35, 0.5, (g) => {
      g.filter = `blur(${L * 0.02}px)`;
      put(g, blade, 0, 0);
      g.filter = "none";
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "rgba(20,36,32,.5)";
      g.fillRect(-L, -L, L * 3, L * 3);
    });

  const back = live();
  const num = number(
    c,
    root,
    CX,
    CY,
    c.fit(R * 1.33),
    `color:${INK};opacity:0;text-shadow:none`,
  );
  c.final(num);
  const spots = digitSpots(num),
    ink = pic(spots.w, spots.h, spots.w / 2, spots.h / 2, k, (g) => {
      g.font = spots.font;
      g.textAlign = "center";
      g.fillStyle = INK;
      const m = g.measureText("0"),
        y =
          (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 -
          spots.fs * 0.015;
      c.digits.forEach((d, i) => g.fillText(d, spots.xs[i], y));
    });
  // What snowflakeReveal.js goes on with. Once it has the flake (gone) it is not drawn here.
  const rv = {
    R,
    REST,
    fs: spots.fs,
    flake: w360,
    relief,
    shade: shade.w360,
    scraps: offcuts.map((q) => q.s),
    gone: false,
  };
  num.rv = rv;
  const front = live();

  const times = [
    [0.11, 0.2],
    [0.24, 0.3],
    [0.335, 0.385],
    [0.42, 0.46],
    [0.485, 0.52],
  ];
  // How the paper is held: a corner down and close to us, then flat in the middle.
  const hold = (p) => {
    const q = easeInOut(span(p, 0.52, 0.72)),
      swing = easeBack(span(p, 0.52, 0.84));
    return {
      x: CX,
      y: lerp(H * 0.93, CY, q),
      z: lerp(BIG, 1, q),
      a: lerp(-TAU / 4 - TURN / 2, REST, swing),
    };
  };
  const toStage = (h, [x, y]) => {
    const co = Math.cos(h.a) * R * h.z,
      si = Math.sin(h.a) * R * h.z;
    return [h.x + x * co - y * si, h.y + x * si + y * co];
  };
  // The scissors: where the screw is, which way they point and how far they are open.
  const OPEN = 0.36;
  const start = { x: W * 0.86, y: H * 0.1, a: Math.PI * 0.86, o: OPEN };
  const pose = (i, q) => {
    const h = hold(0),
      A = toStage(h, CUTS[i].from),
      B = toStage(h, CUTS[i].to),
      a = Math.atan2(B[1] - A[1], B[0] - A[0]),
      reach = lerp(
        Math.hypot(B[0] - A[0], B[1] - A[1]) + L * 0.42,
        L * 0.96,
        q,
      );
    return {
      x: B[0] - Math.cos(a) * reach,
      y: B[1] - Math.sin(a) * reach,
      a,
      o: OPEN * (1 - q) + 0.02,
    };
  };
  const near = (from, to) =>
    from + ((((to - from) % TAU) + TAU * 1.5) % TAU) - TAU / 2;
  const between = (m, n, q) => ({
    x: lerp(m.x, n.x, q),
    y: lerp(m.y, n.y, q),
    a: lerp(m.a, near(m.a, n.a), q),
    o: lerp(m.o, n.o, smooth(clamp(q * 1.6, 0, 1))),
  });
  const scissors = (p) => {
    const i = times.findIndex(([, b]) => p < b);
    if (i < 0)
      return between(
        pose(4, 1),
        { ...start, x: W * 1.15, y: -H * 0.2 },
        span(p, 0.52, 0.66) ** 1.6,
      );
    const [a, b] = times[i];
    if (p >= a) return pose(i, smooth(span(p, a, b)));
    const from = i ? pose(i - 1, 1) : start;
    return between(
      from,
      pose(i, 0),
      easeInOut(span(p, i ? times[i - 1][1] : 0, a)),
    );
  };

  let done = 0,
    bits = [];
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g,
      p = t / D,
      beat = (sec * 1500) / D,
      h = hold(p);
    while (done < CUTS.length && p >= times[done][1]) {
      const o = offcuts[done],
        side = CUTS[done].from[1] > 0 ? 1 : -1,
        [x, y] = toStage(h, [o.mx / R, o.my / R]);
      snip(work.g, R, CUTS[done]);
      // They spring off on the side of the cut, layer from layer.
      for (let i = 0; i < 3; i++)
        bits.push({
          s: o.s,
          x: x + rnd(-1, 1) * i * H * 0.006,
          y,
          z: h.z,
          a: h.a,
          vx: side * (0.95 - i * 0.2 + rnd(0, 0.15)) * H,
          vy: rnd(-0.55, -0.2) * H,
          va: rnd(-4, 4),
          ph: 0,
          vp: rnd(3, 8) * (i % 2 ? 1 : -1),
          age: 0,
        });
      done++;
    }
    const came = easeOut(span(p, 0, 0.1));
    let jolt = 0;
    for (const [, b] of times)
      if (p > b) jolt += Math.exp((b - p) * 42) * Math.sin((p - b) * 160);
    g.globalAlpha = f.globalAlpha = clamp(p / 0.07, 0, 1);
    const sc = scissors(p),
      half = (q, m, s) => {
        q.save();
        q.translate(sc.x, sc.y);
        q.rotate(sc.a + (m * sc.o) / 2);
        q.scale(1, m);
        put(q, s, 0, 0);
        q.restore();
      };
    const cutting = p < 0.66;

    g.save();
    if (rv.gone) g.globalAlpha = 0;
    else if (p < 0.52) {
      // One blade goes under the paper.
      half(g, -1, blade);
      g.translate(h.x, h.y + (1 - came) * H * 0.12);
      g.rotate(h.a + jolt * 0.012);
      g.scale(h.z, h.z);
      g.save();
      g.rotate(-h.a);
      g.translate(H * 0.012, H * 0.02);
      g.rotate(h.a);
      putAt(g, shade.w30, 0, 0, { o: 0.5 });
      g.restore();
      // The layers under the top one, each a hair out of line.
      for (let i = 4; i >= 0; i--)
        putAt(g, work, i * H * 0.0008, i * H * 0.0013, { a: i * 0.0045 });
      const i = times.findIndex(([a, b]) => p >= a && p < b);
      if (i >= 0) {
        const e = CUTS[i].edge,
          n = (e.length - 1) * smooth(span(p, ...times[i]));
        g.strokeStyle = "#4d5a52";
        g.lineWidth = H * 0.0022;
        g.beginPath();
        g.moveTo(e[0][0] * R, e[0][1] * R);
        for (let j = 1; j < e.length && j - 1 < n; j++) {
          const u = Math.min(1, n - j + 1);
          g.lineTo(
            lerp(e[j - 1][0], e[j][0], u) * R,
            lerp(e[j - 1][1], e[j][1], u) * R,
          );
        }
        g.stroke();
      }
    } else {
      g.translate(h.x, h.y);
      g.rotate(h.a);
      g.scale(h.z, h.z);
      const lay = (s, drop, o = 0.5) => {
        g.save();
        g.rotate(-h.a);
        g.translate(H * 0.008 * drop, H * 0.014 * drop);
        g.rotate(h.a);
        putAt(g, s, 0, 0, { o });
        g.restore();
      };
      // A flap swinging over about the line at angle a: q 0 folded on top, 1 flat beside it.
      const flap = (name, s, a, q, inked) => {
        const th = Math.PI * q,
          co = Math.cos(th),
          si = Math.sin(th),
          m = 1 + 0.07 * si;
        const swing = (pc, o, w = co) => {
          g.save();
          g.rotate(a);
          g.scale(m, w * m);
          g.rotate(-a);
          putAt(g, pc, 0, 0, { o });
          g.restore();
        };
        // Its shade on the paper below, ahead of it.
        if (si > 0.02)
          swing(dark[name], 0.3 * si, clamp(co - 0.22 * si, -1, 1));
        swing(s, 1);
        if (co < 0 && inked) {
          g.save();
          g.rotate(a);
          g.scale(m, -co * m);
          g.beginPath();
          g.rect(-R * 1.1, 0, R * 2.2, R * 1.1 * Math.sign(inked));
          g.clip();
          g.rotate(-a - REST);
          put(g, ink, 0, 0);
          g.restore();
        }
        swing(dark[name], co > 0 ? 0.42 * si : 0.5 * si);
      };
      const u1 = easeInOut(span(p, 0.52, 0.61)),
        u2 = easeInOut(span(p, 0.585, 0.69)),
        u3 = easeInOut(span(p, 0.61, 0.715)),
        u4 = span(p, 0.695, 0.835),
        // The last flap falls open, and springs once when it lands.
        last =
          u4 < 1
            ? smooth(u4) ** 0.9
            : 1 -
              0.045 *
                Math.exp((0.835 - p) * 45) *
                Math.abs(Math.sin((p - 0.835) * 90));
      if (u2 === 0) {
        lay(shade.w30, 1.4);
        put(g, w30, 0, 0);
        flap("w30", w30, 0, u1);
      } else if (u4 === 0) {
        lay(shade.w60, 1.2);
        if (u1 < 1) {
          put(g, w30, 0, 0);
          flap("w30", w30, 0, u1);
        } else put(g, w60, 0, 0);
        flap("w60", w60, TURN, u2);
        flap("w60", w60, -TURN, u3);
      } else {
        lay(last < 1 ? shade.w180 : shade.w360, 1);
        if (last < 1) {
          put(g, w180, 0, 0);
          g.save();
          g.beginPath();
          g.rect(0, -R * 1.1, R * 1.1, R * 2.2);
          g.clip();
          g.rotate(-REST);
          put(g, ink, 0, 0);
          g.restore();
          flap("w180", w180, TAU / 4, last, 1);
        } else {
          put(g, w360, 0, 0);
          g.save();
          g.rotate(-REST);
          if (p < 0.88) put(g, ink, 0, 0);
          g.restore();
        }
        putAt(g, relief, 0, 0, { o: smooth(span(p, 0.8, 0.88)) });
      }
    }
    g.restore();
    num.style.opacity = p >= 0.88 ? 1 : 0;

    bits = bits.filter((b) => b.y < H * 1.2);
    for (const b of bits) {
      b.age += beat;
      b.vx *= Math.exp(-1.4 * beat);
      b.vy = Math.min(H * 1.5, b.vy + H * 4 * beat);
      b.ph += b.vp * beat;
      b.a += b.va * beat;
      b.x += (b.vx + Math.sin(b.ph * 1.3) * H * 0.16) * beat;
      b.y += b.vy * beat;
      const turn = Math.cos(b.ph);
      f.save();
      f.translate(b.x, b.y);
      f.rotate(b.a);
      f.scale(b.z, b.z * (Math.abs(turn) < 0.1 ? 0.1 : turn));
      put(f, b.s, 0, 0);
      f.restore();
    }
    if (cutting) {
      if (p >= 0.52) half(f, -1, blade);
      f.save();
      f.translate(H * 0.008, H * 0.014);
      half(f, 1, bladeShade);
      f.restore();
      half(f, 1, blade);
      const s = L * 0.032;
      disc(f, sc.x, sc.y, s);
      f.fillStyle = lin(f, sc.x - s, sc.y - s, sc.x + s, sc.y + s, BRASS);
      f.fill();
      f.strokeStyle = "#3b2a0e";
      f.lineWidth = s * 0.3;
      f.beginPath();
      f.moveTo(sc.x - s * 0.6, sc.y + s * 0.3);
      f.lineTo(sc.x + s * 0.6, sc.y - s * 0.3);
      f.stroke();
    }
  });
}
