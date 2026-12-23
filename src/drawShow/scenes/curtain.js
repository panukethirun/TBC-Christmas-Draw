// The Christmas play: a small gilded theatre with heavy velvet curtains. They part and are
// caught back at the sides, the stage behind is still dark, then the lamp comes on over the
// number and the footlights follow one by one.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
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
  wood,
} from "./kit.js";

const FOLDS = 7;

/** What velvet is dyed with, as r,g,b: its deepest shade, shade, sheen, light, body, dusk. */
const WINE = {
  base: "#74181d",
  tones: [
    "24,3,6",
    "60,8,13",
    "190,58,58",
    "226,104,94",
    "150,36,40",
    "48,6,10",
  ],
  nap: "255,170,150",
};
/** Velvet hanging in folds; deep: how far they are pushed together. */
export const paintVelvet = (w, h, k, deep, dye = WINE) =>
  pic(w, h, 0, 0, k, (g) => {
    const [deepest, shade, sheen, light, body, dusk] = dye.tones;
    g.fillStyle = dye.base;
    g.fillRect(0, 0, w, h);
    const f = w / FOLDS;
    for (let i = 0; i < FOLDS; i++) {
      const x = i * f,
        lit = 0.5 + 0.5 * deep;
      g.fillStyle = lin(g, x, 0, x + f, 0, [
        [0, `rgba(${deepest},${0.55 + 0.4 * deep})`],
        [0.2, `rgba(${shade},${0.35 + 0.3 * deep})`],
        [0.4, `rgba(${sheen},${0.5 * lit})`],
        [0.52, `rgba(${light},${0.5 * lit})`],
        [0.64, `rgba(${body},${0.4 * lit})`],
        [0.86, `rgba(${dusk},${0.4 + 0.35 * deep})`],
        [1, `rgba(${deepest},${0.55 + 0.4 * deep})`],
      ]);
      g.fillRect(x, 0, f + 0.5, h);
      // A pleat stitched at the top opens out on its way down.
      g.fillStyle = lin(g, 0, 0, 0, h * 0.4, [
        [0, "rgba(20,2,5,.55)"],
        [1, "rgba(20,2,5,0)"],
      ]);
      poly(g, [
        [x, 0],
        [x + f * 0.32, 0],
        [x + f * 0.06, h * 0.4],
      ]);
      g.fill();
    }
    // The pile of the velvet.
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = i % 2 ? `rgba(${dye.nap},.06)` : "rgba(10,0,2,.1)";
      g.fillRect(rnd(0, w), rnd(0, h), 0.8, rnd(2, h * 0.035));
    }
    // A gold braid and fringe along the hem.
    const y = h * 0.93;
    g.fillStyle = lin(g, 0, y, 0, y + h * 0.02, BRASS);
    g.fillRect(0, y, w, h * 0.018);
    for (let x = 0; x < w; x += Math.max(1.4, w * 0.008)) {
      const d = Math.abs(((x / f) % 1) - 0.5) * 2;
      g.strokeStyle = d > 0.62 ? "#5b431c" : d > 0.3 ? "#94753a" : "#d9c08a";
      g.lineWidth = Math.max(1, w * 0.005);
      g.beginPath();
      g.moveTo(x, y + h * 0.018);
      g.lineTo(x + rnd(-1, 1), y + h * 0.055);
      g.stroke();
    }
    g.fillStyle = lin(g, 0, 0, 0, h, [
      [0, "rgba(14,2,4,.6)"],
      [0.2, "rgba(14,2,4,0)"],
      [0.75, "rgba(14,2,4,0)"],
      [1, "rgba(14,2,4,.5)"],
    ]);
    g.fillRect(0, 0, w, h);
  });

/** The stage behind the curtains: boards running away from us, a dark back cloth. */
export const paintSet = (w, h, k) =>
  pic(w, h, 0, 0, k, (g) => {
    const floor = h * 0.77;
    g.fillStyle = rad(g, w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.6, [
      [0, "#3a1f1a"],
      [0.6, "#1f0f0d"],
      [1, "#0f0706"],
    ]);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 15; i++) {
      const x = (i / 14) * w;
      g.fillStyle = lin(g, x - w * 0.035, 0, x + w * 0.035, 0, [
        [0, "rgba(0,0,0,0)"],
        [0.5, "rgba(0,0,0,.2)"],
        [1, "rgba(0,0,0,0)"],
      ]);
      g.fillRect(x - w * 0.035, 0, w * 0.07, floor);
    }
    g.fillStyle = lin(g, 0, floor, 0, h, [
      [0, "#3a2415"],
      [1, "#7c5432"],
    ]);
    g.fillRect(0, floor, w, h - floor);
    for (let i = -9; i <= 9; i++) {
      const x0 = w / 2 + i * w * 0.062,
        x1 = w / 2 + i * w * 0.094;
      g.strokeStyle = "rgba(18,8,3,.75)";
      g.lineWidth = Math.max(1, w * 0.0022);
      g.beginPath();
      g.moveTo(x0, floor);
      g.lineTo(x1, h);
      g.stroke();
      g.strokeStyle = "rgba(255,214,160,.1)";
      g.beginPath();
      g.moveTo(x0 + w * 0.003, floor);
      g.lineTo(x1 + w * 0.004, h);
      g.stroke();
    }
    g.fillStyle = lin(g, 0, floor - h * 0.05, 0, floor + h * 0.03, [
      [0, "rgba(8,3,2,0)"],
      [0.62, "rgba(8,3,2,.7)"],
      [1, "rgba(8,3,2,0)"],
    ]);
    g.fillRect(0, floor - h * 0.05, w, h * 0.08);
  });

/** Swags of velvet across the top, each with its fringe. */
export const paintValance = (w, h, k) =>
  pic(w, h * 1.3, 0, 0, k, (g) => {
    const n = 5,
      s = w / n;
    const swag = (x) => {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h * 0.42);
      g.bezierCurveTo(
        x + s * 0.2,
        h * 1.16,
        x + s * 0.8,
        h * 1.16,
        x + s,
        h * 0.42,
      );
      g.lineTo(x + s, 0);
      g.closePath();
    };
    for (let i = 0; i < n; i++) {
      const x = i * s;
      g.save();
      g.shadowColor = "rgba(8,0,2,.8)";
      g.shadowBlur = h * 0.14 * k;
      g.shadowOffsetY = h * 0.06 * k;
      swag(x);
      g.fillStyle = lin(g, 0, 0, 0, h, [
        [0, "#4a0e13"],
        [0.55, "#8e2429"],
        [1, "#6a161b"],
      ]);
      g.fill();
      g.restore();
      g.save();
      swag(x);
      g.clip();
      for (let j = 1; j < 6; j++) {
        const y = h * (0.02 + j * 0.15);
        g.strokeStyle = "rgba(24,2,5,.5)";
        g.lineWidth = h * 0.07;
        g.beginPath();
        g.moveTo(x, h * 0.05 * j - h * 0.1);
        g.bezierCurveTo(
          x + s * 0.25,
          y + h * 0.18,
          x + s * 0.75,
          y + h * 0.18,
          x + s,
          h * 0.05 * j - h * 0.1,
        );
        g.stroke();
        g.strokeStyle = "rgba(232,116,104,.35)";
        g.lineWidth = h * 0.03;
        g.translate(0, h * 0.05);
        g.stroke();
        g.translate(0, -h * 0.05);
      }
      g.restore();
      for (let j = 0; j <= 46; j++) {
        const q = j / 46,
          m = 1 - q,
          px =
            x + 3 * m * m * q * s * 0.2 + 3 * m * q * q * s * 0.8 + q ** 3 * s,
          py = (m ** 3 + q ** 3) * h * 0.42 + 3 * m * q * h * 1.16;
        g.strokeStyle = j % 3 ? "#c7a767" : "#7d602c";
        g.lineWidth = s * 0.012;
        g.beginPath();
        g.moveTo(px, py - h * 0.03);
        g.lineTo(px, py + h * 0.12);
        g.stroke();
      }
      swag(x);
      g.save();
      g.clip();
      g.strokeStyle = "#e6cf97";
      g.lineWidth = h * 0.06;
      g.stroke();
      g.restore();
    }
    g.fillStyle = "rgba(10,1,3,.4)";
    g.fillRect(0, 0, w, h * 0.1);
  });

/** The gilded arch round the stage, with a fir garland over it. */
export const paintFrame = (w, h, b, k) =>
  pic(w + b * 4, h + b * 5, b * 2, b * 2.6, k, (g) => {
    const hole = () => g.rect(0, 0, w, h);
    g.beginPath();
    g.roundRect(-b, -b, w + b * 2, h + b * 1.9, b * 0.35);
    hole();
    g.save();
    g.shadowColor = "rgba(3,18,14,.6)";
    g.shadowBlur = b * 0.9 * k;
    g.shadowOffsetY = b * 0.3 * k;
    g.fillStyle = "#3b2214";
    g.fill("evenodd");
    g.restore();
    for (const [x, y, bw, bh] of [
      [-b, -b, w + b * 2, b],
      [-b, 0, b, h],
      [w, 0, b, h],
      [-b, h, w + b * 2, b * 0.9],
    ]) {
      box(g, x, y, bw, bh, b * 0.2);
      wood(g, x, y, bw, bh, ["#24130b", "#4a2b19", "#6d4429", "#96683f"]);
    }
    for (const [o, lw] of [
      [0.02, 0.16],
      [0.9, 0.12],
    ]) {
      g.strokeStyle = lin(g, 0, -b, w * 0.7, h, BRASS);
      g.lineWidth = b * lw;
      g.strokeRect(-b * o, -b * o, w + b * 2 * o, h + b * 2 * o * 0.95);
    }
    // Rosettes at the corners.
    for (const [x, y] of [
      [-b / 2, -b / 2],
      [w + b / 2, -b / 2],
      [-b / 2, h + b * 0.45],
      [w + b / 2, h + b * 0.45],
    ]) {
      g.fillStyle = rad(g, x - b * 0.12, y - b * 0.14, 0, x, y, b * 0.42, [
        [0, "#fbf0cd"],
        [0.5, "#b8975a"],
        [1, "#55401a"],
      ]);
      for (let i = 0; i < 8; i++) {
        disc(
          g,
          x + Math.cos((i * TAU) / 8) * b * 0.24,
          y + Math.sin((i * TAU) / 8) * b * 0.24,
          b * 0.14,
        );
        g.fill();
      }
      disc(g, x, y, b * 0.16);
      g.fill();
    }
    // The garland lies along the top and hangs over both corners.
    const at = (q) => [
      lerp(-b * 0.8, w + b * 0.8, q),
      -b * 0.78 + Math.sin(q * Math.PI * 5) ** 2 * b * 0.5,
    ];
    for (let i = 0; i <= 46; i++) {
      const [x, y] = at(i / 46);
      fir(
        g,
        x,
        y,
        b * rnd(0.8, 1.15),
        (i % 2 ? 0.55 : -0.5) + (i < 23 ? 0 : Math.PI) + rnd(-0.3, 0.3),
      );
    }
    for (const s of [0, 1])
      for (let i = 0; i < 7; i++)
        fir(
          g,
          s ? w + b * 0.62 : -b * 0.62,
          -b * 0.5 + i * b * 0.42,
          b * (0.95 - i * 0.07),
          TAU / 4 + rnd(-0.6, 0.6),
        );
    for (let i = 0; i < 11; i++) {
      const [x, y] = at((i + 0.5) / 11);
      for (const [dx, dy] of [
        [-0.13, 0],
        [0.13, 0.03],
        [0, 0.17],
      ])
        berry(g, x + dx * b, y + dy * b, b * 0.13);
    }
  });

export const paintStar = (r, k) =>
  pic(r * 2.2, r * 2.2, r * 1.1, r * 1.1, k, (g) => {
    for (let i = 0; i < 16; i++) {
      const a0 = (i * TAU) / 16,
        a1 = ((i + 1) * TAU) / 16,
        R = (j) => (j % 2 ? r * 0.3 : j % 4 ? r * 0.6 : r);
      poly(g, [
        [0, 0],
        [Math.sin(a0) * R(i), -Math.cos(a0) * R(i)],
        [Math.sin(a1) * R(i + 1), -Math.cos(a1) * R(i + 1)],
      ]);
      g.fillStyle = i % 2 ? "#8b6a34" : "#e9d49c";
      g.fill();
    }
  });

/** A footlight: a brass shell, b its half width, and its light thrown up behind it. */
export const paintShell = (b, k) =>
  pic(b * 2, b * 1.2, b, b, k, (g) => {
    g.beginPath();
    g.moveTo(-b * 0.62, 0);
    g.bezierCurveTo(-b * 0.7, -b * 1.0, b * 0.7, -b * 1.0, b * 0.62, 0);
    g.closePath();
    g.fillStyle = lin(g, -b * 0.6, 0, b * 0.6, 0, BRASS);
    g.fill();
    g.strokeStyle = "rgba(60,40,12,.7)";
    g.lineWidth = Math.max(0.8, b * 0.05);
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(i * b * 0.1, 0);
      g.lineTo(i * b * 0.23, -b * (0.72 - Math.abs(i) * 0.09));
      g.stroke();
    }
  });
export const paintShine = (b, k) =>
  pic(b * 6, b * 6, b * 3, b * 4.4, k, (g) => {
    g.fillStyle = rad(g, 0, -b * 0.4, 0, 0, -b * 0.9, b * 2.9, [
      [0, "rgba(255,238,200,.95)"],
      [0.3, "rgba(255,224,170,.62)"],
      [1, "rgba(255,206,140,0)"],
    ]);
    g.fillRect(-b * 3, -b * 4.4, b * 6, b * 6);
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const w = Math.min(W * 0.72, H * 1.18),
    h = w * 0.55,
    b = w * 0.03,
    X = (W - w) / 2,
    Y = H * 0.185 + b * 0.6,
    cw = w * 0.53;
  const set = paintSet(w, h, k),
    loose = paintVelvet(cw, h, k, 0),
    tight = paintVelvet(cw, h, k, 1),
    valance = paintValance(w, h * 0.17, k),
    frame = paintFrame(w, h, b, k),
    star = paintStar(b * 0.95, k),
    under = groundShadow(w * 0.6, h * 0.09, k, 0.55);
  // The lamp's light: the cone in the air, its pool on the boards.
  const beam = pic(w * 0.8, h, w * 0.4, 0, k, (g) => {
    g.filter = `blur(${w * 0.012 * k}px)`;
    g.fillStyle = lin(g, 0, 0, 0, h * 0.86, [
      [0, "rgba(255,240,208,.6)"],
      [0.5, "rgba(255,236,200,.25)"],
      [1, "rgba(255,232,190,.1)"],
    ]);
    poly(g, [
      [-w * 0.05, -h * 0.1],
      [w * 0.05, -h * 0.1],
      [w * 0.31, h * 0.87],
      [-w * 0.31, h * 0.87],
    ]);
    g.fill();
  });
  const pool = pic(w * 0.84, h * 0.24, w * 0.42, h * 0.12, k, (g) => {
    g.scale(1, (h * 0.12) / (w * 0.42));
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, w * 0.42, [
      [0, "rgba(255,236,200,.8)"],
      [0.6, "rgba(255,226,180,.45)"],
      [0.8, "rgba(255,220,170,.12)"],
      [1, "rgba(255,220,170,0)"],
    ]);
    g.fillRect(-w * 0.42, -w * 0.42, w * 0.84, w * 0.84);
  });
  const shell = paintShell(b, k),
    shine = paintShine(b, k);
  // The cord that catches a curtain back, with its tassel.
  const cord = pic(cw * 0.6, b * 5, cw * 0.05, b, k, (g) => {
    const rope = (lw, col) => {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(cw * 0.16, b * 1.5, cw * 0.33, b * 0.25);
      g.stroke();
    };
    rope(b * 0.55, "#4b3716");
    rope(b * 0.4, "#b8975a");
    g.setLineDash([b * 0.12, b * 0.16]);
    rope(b * 0.32, "#efe0b2");
    g.setLineDash([]);
    g.fillStyle = lin(g, cw * 0.11, 0, cw * 0.11 + b, 0, BRASS);
    disc(g, cw * 0.14, b * 1.05, b * 0.36);
    g.fill();
    poly(g, [
      [cw * 0.14 - b * 0.28, b * 1.3],
      [cw * 0.14 + b * 0.28, b * 1.3],
      [cw * 0.14 + b * 0.46, b * 2.9],
      [cw * 0.14 - b * 0.46, b * 2.9],
    ]);
    g.fill();
    g.fillStyle = "#4b3716aa";
    g.fillRect(cw * 0.14 - b * 0.3, b * 1.45, b * 0.6, b * 0.12);
  });

  const back = live();
  const num = number(
    c,
    root,
    W / 2,
    Y + h * 0.5,
    c.fit(w * 0.6),
    `text-shadow:0 .015em 0 #cdb68a,0 .05em .16em #120605;visibility:hidden`,
  );
  // Set by carry() on the way out: the number here is then left hidden.
  num.rv = { gone: false };
  c.final(num);
  const front = live();
  const stars = [
    [0.27, 0.36, 1],
    [0.36, 0.25, 0.6],
    [0.64, 0.27, 0.66],
    [0.74, 0.34, 0.9],
  ].map(([x, y, s]) => ({ x: x * w, y: y * h, s, ph: rnd(0, TAU) }));
  const dust = Array.from({ length: 34 }, () => ({
    q: rnd(-1, 1),
    y: rnd(0, 0.8),
    s: rnd(0.0012, 0.003) * w,
    v: rnd(0.02, 0.06),
    ph: rnd(0, TAU),
  }));
  const OPEN = D * 0.2,
    SHUT = D * 0.62,
    LAMP = D * 0.6,
    rows = Math.round(h * 0.6);

  await play(c, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    const come = easeBack(span(t, 0, D * 0.15)),
      show = span(t, 0, D * 0.09);
    const place = (q) => {
      q.globalAlpha = show;
      q.translate(W / 2, Y + h);
      q.scale(0.93 + 0.07 * come, 0.93 + 0.07 * come);
      q.translate(-w / 2, -h);
    };
    g.save();
    g.globalAlpha = show;
    put(g, under, W / 2, Y + h + b * 1.1);
    g.restore();
    g.save();
    place(g);
    put(g, set, 0, 0);
    // The lamp flickers once as it catches.
    const lampAge = t - LAMP,
      lamp =
        lampAge < 0
          ? 0
          : lampAge < D * 0.03
            ? 0.7
            : lampAge < D * 0.05
              ? 0.25
              : smooth(span(lampAge, D * 0.05, D * 0.12));
    for (const s of stars) {
      const a = Math.sin(t / 420 + s.ph) * 0.05;
      g.save();
      g.translate(s.x, 0);
      g.rotate(a);
      g.strokeStyle = "rgba(214,190,140,.45)";
      g.lineWidth = Math.max(0.8, w * 0.001);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, s.y);
      g.stroke();
      putAt(g, star, 0, s.y, {
        sx: s.s * Math.cos(t / 500 + s.ph * 2) || 0.01,
        sy: s.s,
        o: 0.35 + 0.65 * lamp,
      });
      g.restore();
    }
    g.globalCompositeOperation = "screen";
    putAt(g, beam, w / 2, 0, { o: lamp * 0.9 });
    putAt(g, pool, w / 2, h * 0.87, { o: lamp });
    g.fillStyle = "#fff0d0";
    for (const p of dust) {
      const y = (p.y + (t / 1000) * p.v) % 0.8,
        x =
          w / 2 +
          p.q * w * (0.05 + 0.24 * y) +
          Math.sin(t / 600 + p.ph) * w * 0.006;
      g.globalAlpha = lamp * (0.35 + 0.3 * Math.sin(t / 300 + p.ph));
      disc(g, x, y * h, p.s);
      g.fill();
    }
    g.restore();

    // The number stands on the dark stage and is lit with the lamp.
    const rise = easeOut(span(t, LAMP - D * 0.02, D * 0.84));
    if (!num.rv.gone)
      num.style.visibility = t > OPEN * 0.9 ? "visible" : "hidden";
    num.style.color =
      lamp >= 1
        ? CREAM
        : `rgb(${lerp(74, 255, lamp)},${lerp(48, 244, lamp)},${lerp(38, 220, lamp)})`;
    num.style.transform = rise < 1 ? `scale(${0.93 + 0.07 * rise})` : "none";

    f.save();
    place(f);
    f.save();
    f.beginPath();
    f.rect(0, 0, w, h);
    f.clip();
    // Footlights along the front, lit from the middle outwards.
    for (let i = 0; i < 11; i++) {
      const x = w * (0.1 + 0.08 * i),
        on = easeOut(
          span(
            t,
            D * (0.68 + Math.abs(i - 5) * 0.022),
            D * (0.72 + Math.abs(i - 5) * 0.022),
          ),
        );
      f.save();
      f.globalCompositeOperation = "screen";
      putAt(f, shine, x, h, {
        o: on * (0.7 + 0.05 * Math.sin(t / 90 + i * 2)),
      });
      f.restore();
      put(f, shell, x, h);
    }

    // The curtains: drawn row by row, the hem a little behind the rail.
    const swing =
      t > SHUT
        ? Math.exp(-(t - SHUT) / (D * 0.13)) *
          Math.sin((t - SHUT) / (D * 0.045))
        : 0;
    for (const side of [0, 1]) {
      f.save();
      if (side) {
        f.translate(w, 0);
        f.scale(-1, 1);
      }
      for (let i = 0; i < rows; i++) {
        const v = i / rows,
          o = easeInOut(
            span(t, OPEN + v * D * 0.045, SHUT - D * 0.05 + v * D * 0.05),
          ),
          // Caught by the cord, narrow there and falling free below it.
          held =
            v < 0.6
              ? 0.36 - 0.17 * smooth(v / 0.6)
              : 0.19 + 0.11 * easeOut((v - 0.6) / 0.4),
          breath = Math.sin(t / 260 + v * 3 + side) * 0.006 * v,
          ww =
            cw *
            (lerp(1, held * 1.06, o) +
              breath +
              swing * 0.03 * v * v +
              Math.sin(Math.PI * o) * 0.05 * Math.sin(v * 5 - t / 70) * v),
          sy = v * h,
          sh = h / rows;
        f.drawImage(loose.cv, 0, sy * k, cw * k, sh * k, 0, sy, ww, sh + 0.7);
        if (o > 0) {
          f.globalAlpha = show * o;
          f.drawImage(tight.cv, 0, sy * k, cw * k, sh * k, 0, sy, ww, sh + 0.7);
          f.globalAlpha = show;
        }
      }
      const tied = easeBack(span(t, SHUT - D * 0.08, SHUT + D * 0.05));
      if (tied > 0)
        putAt(f, cord, 0, h * 0.575, {
          sx: 0.78,
          sy: 0.9,
          a: swing * 0.12,
          o: tied,
        });
      f.restore();
    }
    // The lamp on the closed velvet, before it opens.
    const house =
      span(t, D * 0.08, D * 0.2) * (1 - smooth(span(t, D * 0.24, D * 0.42)));
    if (house > 0) {
      f.save();
      f.globalCompositeOperation = "screen";
      f.globalAlpha = house * 0.42;
      f.translate(w / 2, h * 0.52);
      f.scale(1.15, 1);
      f.fillStyle = rad(f, 0, 0, 0, 0, 0, h * 0.42, [
        [0, "rgba(255,226,190,.85)"],
        [0.8, "rgba(255,214,176,.5)"],
        [0.9, "rgba(255,214,176,.1)"],
        [1, "rgba(255,214,176,0)"],
      ]);
      f.fillRect(-h, -h, h * 2, h * 2);
      f.restore();
    }
    f.translate(0, -h * 0.008);
    put(f, valance, 0, 0);
    f.restore();
    put(f, frame, 0, 0);
    f.restore();
  });
}
