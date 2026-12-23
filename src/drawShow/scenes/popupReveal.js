// After the pop-up card: the sign leaves its posts and comes to the centre with the number,
// while the village folds flat and its card shuts. For the colour a paper witch flies by on
// her broom and touches the number with her wand: the sign folds over like a greeting card
// and is the card. The celebration is a pop-up village springing up along the foot of the
// stage, with trails of wand dust over it.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  disc,
  easeBack,
  grain,
  INK,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
import { paper } from "./paperArt.js";
import {
  cut,
  deer,
  drift,
  FOIL,
  foilStar,
  paperFir,
  paperHouse,
} from "./popup.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
  travel,
} from "./revealKit.js";

const PAD = 0.75;
const softShade = () =>
  pic(140, 140, 70, 70, 0.5, (q) => {
    q.filter = "blur(5px)";
    q.fillStyle = "rgba(3,20,15,.62)";
    q.fillRect(-50, -50, 100, 100);
  });

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0].rv,
    f = field(card, number, { pad: PAD }),
    { g, w, h, corner } = f;
  travel(o, { peak: 1.17, up: 0.1, turn: -2 });
  const rig = (f.cv.rig = { f, plate: null });
  if (!rv) {
    cardPath(g, w, h, corner);
    g.clip();
    paper(g, -w / 2, -h / 2, w, h, "#fbf6e6", "#eee3c8");
    return;
  }
  rv.out = performance.now();
  const z = rv.z / o.kx,
    shade = softShade();
  Object.assign(rig, { plate: rv.plate(), z, pw: rv.w * z, ph: rv.h * z });
  frames(f.cv, ms, (t) => {
    const up = smooth(span(t, 0, 320)) * (1 - 0.6 * smooth(span(t, 620, ms)));
    f.wipe();
    putAt(g, shade, up * f.em * 0.03, up * f.em * 0.12, {
      sx: rig.pw / 100,
      sy: rig.ph / 100,
      o: up,
    });
    putAt(g, rig.plate, 0, 0, { sx: z });
  });
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms * 0.92,
    fill: "forwards",
  });

/**
 * The witch, a paper figure flying to the right, `u` its hundredth; the star of her wand is
 * the origin.
 */
const TIP = [101, 21];
const paintWitch = (u, k) =>
  pic(124 * u, 96 * u, 114 * u, 40 * u, k, (g) => {
    g.scale(u, u);
    g.translate(-TIP[0], -TIP[1]);
    g.lineCap = g.lineJoin = "round";
    const s = 0.55,
      edge = "#fff8e6b0",
      cloth = (x0, y0, x1, y1, a, b) =>
        lin(g, x0, y0, x1, y1, [
          [0, a],
          [1, b],
        ]);
    // The cloak, blown out behind her.
    g.beginPath();
    g.moveTo(48, 32);
    g.bezierCurveTo(34, 30, 24, 24, 6, 27);
    g.quadraticCurveTo(14, 32, 10, 38);
    g.quadraticCurveTo(18, 39, 18, 46);
    g.quadraticCurveTo(26, 45, 29, 52);
    g.bezierCurveTo(38, 52, 46, 48, 52, 40);
    g.closePath();
    cut(g, s, cloth(6, 26, 48, 52, "#3b3355", "#584b78"), edge);
    g.strokeStyle = "rgba(20,14,34,.35)";
    g.lineWidth = 0.7;
    for (const [a, b, c, d] of [
      [44, 35, 14, 36],
      [46, 39, 22, 44],
    ]) {
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo((a + c) / 2, b - 1, c, d);
      g.stroke();
    }
    // The broom: a full bunch of straw, bound twice, on a walnut stick.
    g.beginPath();
    g.moveTo(28, 57);
    g.bezierCurveTo(18, 48, 8, 48, -4, 51);
    g.lineTo(-1, 55);
    g.lineTo(-6, 58);
    g.lineTo(-2, 61.5);
    g.lineTo(-5, 66);
    g.lineTo(1, 68);
    g.bezierCurveTo(12, 71, 21, 68, 29, 62);
    g.closePath();
    cut(g, s, cloth(0, 48, 6, 70, "#d6bd86", "#94753f"), edge);
    g.strokeStyle = "rgba(84,58,22,.55)";
    g.lineWidth = 0.6;
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.moveTo(26, 57.5 + i * 0.55);
      g.quadraticCurveTo(13, 52 + i * 1.9, -1, 52.5 + i * 2);
      g.stroke();
    }
    g.strokeStyle = "#2d1a0f";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(24, 60.2);
    g.lineTo(103, 48.4);
    g.stroke();
    g.strokeStyle = "#8a5f3a";
    g.lineWidth = 2.8;
    g.stroke();
    g.strokeStyle = "rgba(226,184,132,.8)";
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(26, 59);
    g.lineTo(102, 47.6);
    g.stroke();
    for (const x of [20, 24.5]) {
      g.strokeStyle = "#5b7f92";
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(x, 54);
      g.quadraticCurveTo(x + 2, 60, x + 0.6, 66);
      g.stroke();
    }
    // Boots under the hem.
    for (const [x, y] of [
      [48, 55],
      [56, 56],
    ]) {
      g.beginPath();
      g.moveTo(x, y - 4);
      g.lineTo(x + 2, y + 7);
      g.quadraticCurveTo(x + 4, y + 10, x + 11, y + 8);
      g.quadraticCurveTo(x + 13, y + 4.4, x + 8, y + 4);
      g.lineTo(x + 7, y - 4);
      g.closePath();
      cut(g, s, cloth(x, y, x + 11, y + 8, "#4a3527", "#241710"), "#e7cfae88");
    }
    // Her dress, with a hem of paper lace.
    g.beginPath();
    g.moveTo(35, 57);
    g.bezierCurveTo(36, 42, 44, 31, 53, 29);
    g.bezierCurveTo(62, 31, 68, 44, 70, 54);
    g.quadraticCurveTo(53, 61, 35, 57);
    g.closePath();
    cut(g, s, cloth(38, 30, 68, 56, "#8a7cab", "#4c4170"), edge);
    g.fillStyle = "#f6ecd2";
    for (let i = 0; i < 9; i++) {
      const q = i / 8;
      disc(g, lerp(37, 68.6, q), 56.4 - 2.4 * q + 5 * q * (1 - q), 1.9);
      g.fill();
    }
    g.fillStyle = "rgba(246,236,210,.8)";
    for (const [x, y] of [
      [46, 45],
      [55, 40],
      [54, 50],
      [62, 48],
      [47, 52],
    ]) {
      foilStar(g, x, y, 1.5);
      g.fill();
    }
    // The hand on the broom, then the arm with the wand.
    const arm = (pts, a, b) => {
      g.beginPath();
      g.moveTo(...pts[0]);
      g.quadraticCurveTo(...pts[1], ...pts[2]);
      g.lineTo(...pts[3]);
      g.quadraticCurveTo(...pts[4], ...pts[5]);
      g.closePath();
      cut(g, s, cloth(...pts[0], ...pts[2], a, b), edge);
    };
    disc(g, 76.5, 50.4, 2.7);
    cut(g, s * 0.7, "#e3b995", "#fff8e688");
    arm(
      [
        [55, 35],
        [66, 39],
        [74.5, 46],
        [71.5, 52.5],
        [61, 48],
        [52, 44],
      ],
      "#6f6194",
      "#463b66",
    );
    g.strokeStyle = "#4a3324";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(83, 29);
    g.lineTo(TIP[0], TIP[1]);
    g.stroke();
    disc(g, 84.6, 28.4, 2.7);
    cut(g, s * 0.7, "#e3b995", "#fff8e688");
    arm(
      [
        [55, 31],
        [70, 29],
        [81.5, 24.4],
        [84, 32.6],
        [70, 38],
        [57, 39],
      ],
      "#9486b6",
      "#594c7e",
    );
    // Hair and a long scarf in the wind.
    g.beginPath();
    g.moveTo(58, 11);
    g.bezierCurveTo(46, 10, 44, 22, 31, 22);
    g.quadraticCurveTo(35, 26, 30, 29);
    g.bezierCurveTo(42, 32, 50, 29, 57, 25);
    g.closePath();
    cut(g, s, cloth(32, 20, 56, 24, "#a2734c", "#70482e"), edge);
    for (const [y, a, b] of [
      [4, "#7f9fb0", "#4c6c80"],
      [0, "#9fbac7", "#64889c"],
    ]) {
      g.beginPath();
      g.moveTo(55, 27 + y * 0.4);
      g.bezierCurveTo(44, 26 + y, 38, 33 + y, 25, 30 + y);
      g.lineTo(27, 34 + y);
      g.lineTo(23, 37 + y);
      g.bezierCurveTo(38, 40 + y, 46, 34 + y, 58, 31 + y * 0.4);
      g.closePath();
      cut(g, s, cloth(26, 28, 56, 34, a, b), edge);
    }
    // Her face: a round cheek, a smiling eye.
    disc(g, 60, 19, 7.8);
    cut(
      g,
      s,
      rad(g, 62, 17, 1, 60, 19, 9, [
        [0, "#f4d2b0"],
        [1, "#d9a67e"],
      ]),
      "#fff8e688",
    );
    disc(g, 68, 20, 1.4);
    g.fillStyle = "#e3b48d";
    g.fill();
    g.fillStyle = "rgba(196,106,92,.42)";
    disc(g, 61.4, 22, 2.1, 1.6);
    g.fill();
    g.strokeStyle = "#4a2f20";
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(63.4, 18.8, 1.6, Math.PI * 1.1, Math.PI * 1.95);
    g.moveTo(62.6, 23.4);
    g.quadraticCurveTo(65, 25, 66.4, 22.8);
    g.stroke();
    g.beginPath();
    g.moveTo(51, 27);
    g.quadraticCurveTo(59, 31.6, 66, 26.6);
    g.lineTo(65.6, 30.6);
    g.quadraticCurveTo(59, 34.4, 52, 31);
    g.closePath();
    cut(g, s, "#b5cbd5", edge);
    // The fringe, and the hat with its crooked point.
    g.beginPath();
    g.moveTo(51, 18);
    g.quadraticCurveTo(52, 9, 66, 11.6);
    g.quadraticCurveTo(60, 14, 51, 18);
    g.closePath();
    g.fillStyle = "#8a5d3c";
    g.fill();
    g.beginPath();
    g.moveTo(49, 11.6);
    g.bezierCurveTo(50, 2, 45, -6, 31, -9);
    g.bezierCurveTo(46, -15, 60, -6, 68, 9.6);
    g.closePath();
    cut(g, s, cloth(40, -8, 64, 10, "#6c5e91", "#3b3158"), edge);
    g.beginPath();
    g.moveTo(49.2, 10);
    g.quadraticCurveTo(49.6, 6.6, 49, 4);
    g.quadraticCurveTo(57, 5, 64.6, 3.4);
    g.lineTo(67.6, 9);
    g.closePath();
    g.fillStyle = lin(g, 49, 0, 67, 0, FOIL);
    g.fill();
    disc(g, 58, 11.6, 16, 3.2, -0.09);
    cut(g, s, cloth(42, 10, 74, 12, "#564a78", "#2e2647"), edge);
    // The star of the wand, in foil.
    foilStar(g, TIP[0], TIP[1], 6.4, 0.42);
    cut(
      g,
      s,
      lin(g, TIP[0] - 6, TIP[1] - 6, TIP[0] + 6, TIP[1] + 6, FOIL),
      "#fffaf0",
    );
  });

/** The four-pointed glints of the wand. */
function dust() {
  const bits = [];
  return {
    add: (o) => bits.push({ age: 0, a: rnd(0, TAU), ...o }),
    step(g, dt, sec, fall, out = 1) {
      for (const q of bits) {
        if ((q.age += dt) > q.life || q.age < 0) continue;
        const v = q.age / q.life,
          drag = Math.exp(-2.4 * sec),
          r = q.r * Math.sin(Math.PI * Math.min(1, 0.18 + v * 0.82));
        q.vx *= drag;
        q.vy = q.vy * drag + fall * sec;
        q.x += q.vx * sec;
        q.y += q.vy * sec;
        g.save();
        g.globalAlpha = out * (1 - v * v);
        g.translate(q.x, q.y);
        g.rotate(q.a + v * 1.2);
        g.fillStyle = q.c;
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU,
            d = i % 2 ? r * 0.24 : r;
          g.lineTo(Math.sin(a) * d, -Math.cos(a) * d);
        }
        g.fill();
        g.restore();
      }
    },
  };
}

/** The place at time t on a smooth way through [time, x, y] stops. */
function along(stops, t) {
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [a, b] = [stops[i], stops[i + 1]],
    before = stops[i - 1] ?? a,
    after = stops[i + 2] ?? b,
    T = b[0] - a[0],
    q = clamp((t - a[0]) / T, 0, 1),
    at = (n) => {
      const m0 = ((b[n] - before[n]) / (b[0] - before[0])) * T,
        m1 = ((after[n] - a[n]) / (after[0] - a[0])) * T;
      return (
        (2 * q ** 3 - 3 * q * q + 1) * a[n] +
        (q ** 3 - 2 * q * q + q) * m0 +
        (3 * q * q - 2 * q ** 3) * b[n] +
        (q ** 3 - q * q) * m1
      );
    };
  return [at(1), at(2)];
}

const TOUCH = 400,
  FOLD = 430; // how long the sign takes to fold over
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig?.f),
    f = old?.rig.f ?? field(card, number, { pad: PAD }),
    { g, w, h, em, corner, k } = f,
    air = field(card, number, {
      pad: { l: 2.4, r: 2.4, t: 1.3, b: 1.2 },
      front: true,
    }),
    v = air.g,
    shade = softShade(),
    ink = old && number.animate([{ color: INK }, { color: INK }], 9999),
    pw = old?.rig.pw ?? w,
    ph = old?.rig.ph ?? h;
  // She flies between the figures and the top of the stage, and is as large as fits there.
  const seat = number.getBoundingClientRect(),
    roof = document.querySelector(".draw-fx")?.getBoundingClientRect().top ?? 0,
    zoom = card.getBoundingClientRect().width / card.offsetWidth || 1,
    room = (seat.top + seat.height / 2 - roof) / zoom / em - 0.36,
    tall = clamp(room / 0.88, 0.8, 1.42),
    over = -(0.36 + 0.48 * tall) * em;
  // The sign as it stands, and the card in its paper with a line of foil.
  const plain = pic(w, h, w / 2, h / 2, k, (q) => {
      cardPath(q, w, h, corner);
      paper(q, -w / 2, -h / 2, w, h, "#fbf6e6", "#eee3c8");
    }),
    sign = old?.rig.plate ?? plain,
    z = old?.rig.z ?? 1,
    face = pic(w, h, w / 2, h / 2, k, (q) => {
      cardPath(q, w, h, corner);
      q.clip();
      q.fillStyle = band;
      q.fillRect(-w / 2, -h / 2, w, h);
      q.fillStyle = lin(q, -w / 2, -h / 2, w * 0.2, h / 2, [
        [0, tone(band, 0.3, 0.3)],
        [0.5, tone(band, 0, 0)],
        [1, tone(band, -0.35, 0.18)],
      ]);
      q.fillRect(-w / 2, -h / 2, w, h);
      grain(q, -w / 2, -h / 2, w, h, 1200, "rgba(50,20,6,.13)", "#ffffff2a");
    }),
    witch = paintWitch((em * tall) / 100, k),
    glow = paintGlow(em * 0.5, "255,240,200", 1),
    magic = dust();
  // Up from the left, a touch on the first figure, and away over the top.
  const spot = [-w * 0.33, -h * 0.27],
    way = [
      [0, -w / 2 - 2 * em, 0.75 * em],
      [TOUCH * 0.62, -w * 0.62, 0.12 * em],
      [TOUCH, ...spot],
      [TOUCH + 190, -w * 0.12, over],
      [TOUCH + 420, w * 0.42, over],
      [TOUCH + 760, w / 2 + 3.6 * em, over - 0.3 * em],
    ];
  const F = h * 3.2,
    tints = ["#fff6dd", "#f1d79a", "#ffffff", tone(band, 0.45), band];
  const SETTLE = TOUCH + 60 + FOLD + 60,
    END = TOUCH + 800;
  let burst = false,
    shown = null,
    left = 0;
  await frames(f.cv, END, (t, dt, sec) => {
    f.wipe();
    const q = span(t, TOUCH + 40, TOUCH + 40 + FOLD),
      // It is lifted slowly, falls over quickly and bounces once.
      a =
        Math.PI *
        (q < 0.8
          ? easeInOut(q / 0.8)
          : 1 - 0.045 * Math.sin(Math.PI * span(q, 0.8, 1))),
      grow = easeOut(span(q, 0, 0.62)),
      W = lerp(pw, w, grow),
      H = lerp(ph, h, grow),
      knock = Math.sin(Math.PI * span(t, TOUCH, TOUCH + 150));
    putAt(g, shade, em * 0.01, em * 0.05, {
      sx: W / 100,
      sy: H / 100,
      o: 0.75,
    });
    if (!q)
      putAt(g, sign, 0, 0, { sx: z * (1 - 0.018 * knock), a: 0.008 * knock });
    else {
      // The lower half of the sign lies still until the other comes down on it.
      const half = (s, up, zx, zy) => {
        g.save();
        g.beginPath();
        g.rect(-w, up ? -h * 1.2 : 0, w * 2, h * 1.2);
        g.clip();
        putAt(g, s, 0, 0, { sx: zx, sy: zy });
        g.restore();
      };
      half(face, true, W / w, H / h);
      if (a < Math.PI - 0.02 || q < 0.8) half(sign, false, z, z);
      if (q >= 0.8) half(face, false, W / w, H / h);
      // Its shadow, falling on both halves in turn.
      g.fillStyle = lin(g, 0, 0, 0, a < Math.PI / 2 ? -H * 0.5 : H * 0.5, [
        [0, `rgba(40,20,6,${0.4 * Math.sin(a)})`],
        [1, "rgba(40,20,6,0)"],
      ]);
      g.fillRect(-W / 2, a < Math.PI / 2 ? -H / 2 : 0, W, H / 2);
      // The leaf: the sign on the side we see first, the lower half of the card on its back.
      const n = 18,
        c = Math.cos(a),
        s = Math.sin(a),
        front = c > 0,
        img = front ? sign : face,
        kk = img.cv.height / img.h,
        reach = front ? img.h / 2 : h / 2,
        size = front ? z * lerp(1, H / ph, 0.5) : H / h,
        sx = front ? z * lerp(1, W / pw, 0.5) : W / w,
        at = (d) => {
          const D = d * size,
            p = F / (F - D * s);
          return [-D * c * p, p];
        };
      for (let i = 0; i < n; i++) {
        const d0 = (reach * i) / n,
          d1 = (reach * (i + 1)) / n,
          [y0, p0] = at(d0),
          [y1, p1] = at(d1),
          p = (p0 + p1) / 2;
        g.drawImage(
          img.cv,
          0,
          (front ? img.oy - d1 : img.oy + d0) * kk,
          img.cv.width,
          (d1 - d0) * kk,
          -img.ox * sx * p,
          Math.min(y0, y1) - 0.3,
          img.w * sx * p,
          Math.abs(y1 - y0) + 0.6,
        );
      }
      const [ye, pe] = at(front ? ph / 2 / z : h / 2);
      poly(g, [
        [-W / 2, 0],
        [W / 2, 0],
        [(W / 2) * pe, ye],
        [(-W / 2) * pe, ye],
      ]);
      g.fillStyle = front
        ? `rgba(40,24,8,${0.42 * s})`
        : `rgba(255,244,214,${0.34 * s})`;
      g.fill();
      // The crease, pressed flat at the end.
      const line = 0.3 * (1 - span(t, SETTLE - 60, SETTLE + 120));
      g.fillStyle = tone(band, -0.6, line);
      g.fillRect(-W / 2, -0.8, W, 1.4);
      g.fillStyle = tone(band, 0.7, line);
      g.fillRect(-W / 2, 0.7, W, 1.1);
    }

    // The witch, her wand leaving a trail.
    air.wipe();
    const [x, y] = along(way, t),
      [x1, y1] = along(way, t + 14),
      steep = Math.atan2(y1 - y, x1 - x),
      flick = Math.sin(Math.PI * span(t, TOUCH - 130, TOUCH + 110));
    for (left += dt; left > 0; left -= 7)
      magic.add({
        x: x + rnd(-0.04, 0.04) * em,
        y: y + rnd(-0.04, 0.04) * em,
        vx: rnd(-0.5, 0.2) * em,
        vy: rnd(-0.35, 0.35) * em,
        r: rnd(0.02, 0.065) * em,
        life: rnd(320, 640),
        c: tints[Math.floor(rnd(0, t < TOUCH ? 3 : 5))],
      });
    if (!burst && t >= TOUCH) {
      burst = true;
      for (let i = 0; i < 46; i++) {
        const b = rnd(0, TAU),
          s = rnd(0.5, 4.2) * em;
        magic.add({
          x: spot[0],
          y: spot[1],
          vx: Math.cos(b) * s,
          vy: Math.sin(b) * s,
          r: rnd(0.03, 0.09) * em,
          life: rnd(350, 720),
          c: tints[i % 5],
        });
      }
    }
    // Dust springs from the edges as the card falls open.
    if (q > 0.55 && q < 0.95)
      for (let i = 0; i < 3; i++) {
        const m = i % 2 ? 1 : -1;
        magic.add({
          x: rnd(-0.5, 0.5) * W,
          y: m * H * 0.5,
          vx: rnd(-0.6, 0.6) * em,
          vy: m * rnd(0.3, 1.4) * em,
          r: rnd(0.02, 0.06) * em,
          life: rnd(300, 560),
          c: tints[i + 1],
        });
      }
    const flash = span(t, TOUCH - 20, TOUCH + 260);
    if (flash > 0 && flash < 1)
      putAt(v, glow, ...spot, {
        sx: 0.4 + 1.6 * easeOut(flash),
        o: 0.8 * (1 - flash),
      });
    magic.step(v, dt, sec, em * 1.1);
    putAt(v, witch, x, y, {
      a: clamp(steep * 0.42, -0.5, 0.4) + flick * 0.2 + Math.sin(t / 95) * 0.03,
      o: 1 - span(t, END - 110, END - 10),
    });
    if (t > SETTLE) shown ??= settle(layer, 190).then(() => ink?.cancel());
  });
  await (shown ?? settle(layer, 190));
  ink?.cancel();
  f.cv.remove();
  air.cv.remove();
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    e = H / 760,
    at = (w, h, paint) => pic(w * 1.3, h * 1.3, w * 0.65, h * 1.2, k, paint);
  const firs = [
      at(H * 0.24, H * 0.36, (q) => paperFir(q, 0, 0, H * 0.34, e * 1.4)),
      at(H * 0.18, H * 0.25, (q) =>
        paperFir(q, 0, 0, H * 0.23, e * 1.3, ["#5d9680", "#2f6a56"]),
      ),
    ],
    walls = [
      ...bands.map((b) => [tone(b, 0.18, 1), tone(b, -0.28, 1)]),
      ["#8fa5a8", "#5f7a82"],
      ["#c3a683", "#8f7355"],
    ],
    houses = walls.map((c) =>
      at(H * 0.22, H * 0.24, (q) =>
        paperHouse(q, 0, 0, H * 0.17, H * 0.21, c, e * 1.4),
      ),
    ),
    church = at(H * 0.3, H * 0.38, (q) =>
      paperHouse(
        q,
        0,
        0,
        H * 0.2,
        H * 0.36,
        ["#d2b892", "#957857"],
        e * 1.4,
        true,
      ),
    ),
    stag = [1, -1].map((m) =>
      at(H * 0.2, H * 0.24, (q) => deer(q, 0, 0, H * 0.13, m, e * 1.4)),
    ),
    // Foil and coloured stars on springs of folded paper.
    stars = [
      FOIL,
      ...bands.map((b) => [
        [0, tone(b, 0.4)],
        [0.5, b],
        [1, tone(b, -0.25)],
      ]),
    ].map((c) =>
      pic(H * 0.14, H * 0.14, H * 0.07, H * 0.07, k, (q) => {
        const r = H * 0.056;
        q.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU,
            d = i % 2 ? r * 0.5 : r;
          q.lineTo(Math.sin(a) * d, -Math.cos(a) * d);
        }
        q.closePath();
        cut(q, e * 1.4, lin(q, -r, -r, r, r, c), "#fff8e6");
        // Folded along its points.
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU,
            b = a + TAU / 10;
          poly(q, [
            [0, 0],
            [Math.sin(a) * r, -Math.cos(a) * r],
            [Math.sin(b) * r * 0.5, -Math.cos(b) * r * 0.5],
          ]);
          q.fillStyle = "rgba(255,250,232,.32)";
          q.fill();
        }
      }),
    ),
    snow = (up, seed, top, low) =>
      pic(W * 1.04, H * 0.24, W * 0.52, H * 0.22, k, (q) =>
        drift(
          q,
          W * 1.03,
          Array.from(
            { length: 8 },
            (_, i) => H * (up + 0.022 * Math.sin(i * 2.1 + seed)),
          ),
          e * 1.4,
          top,
          low,
        ),
      ),
    banks = [
      snow(0.12, 0, "#e3ebe6", "#a9c0c0"),
      snow(0.07, 2, "#fbfbf6", "#cddbdc"),
    ],
    witch = paintWitch((H * 0.2) / 100, k);
  // Who stands where: [picture, x, row, size]; the middle ones come first.
  const back = [
      [firs[0], 0.04],
      [church, 0.15],
      [firs[1], 0.25],
      [houses[1 % houses.length], 0.345],
      [firs[1], 0.44],
      [houses[0], 0.535],
      [firs[0], 0.64],
      [houses.at(-1), 0.745],
      [firs[1], 0.835],
      [houses[0], 0.905],
      [firs[0], 0.985],
    ].map(([img, x], i) => ({ img, x: x * W, row: 0, z: i % 2 ? 1 : 0.92 })),
    near = [
      [firs[1], 0.095],
      [stag[0], 0.2],
      [firs[1], 0.4],
      [stag[1], 0.6],
      [firs[1], 0.7],
      [stag[1], 0.8],
      [firs[1], 0.93],
    ].map(([img, x]) => ({ img, x: x * W, row: 1, z: 0.8 })),
    sprung = Array.from({ length: 9 }, (_, i) => ({
      img: stars[i % stars.length],
      x: W * (0.07 + i * 0.1075),
      up:
        H * (Math.abs(i - 4) < 3 ? 0.2 + 0.02 * (i % 3) : 0.4 + 0.12 * (i % 2)),
      ph: rnd(0, TAU),
      t0: 330 + Math.abs(i - 4) * 55,
    }));
  for (const q of [...back, ...near])
    q.t0 = 60 + Math.abs(q.x / W - 0.5) * 2 * 330 + q.row * 130;
  const magic = dust(),
    tints = [
      "#fff6dd",
      "#f1d79a",
      "#ffffff",
      ...bands.map((b) => tone(b, 0.35)),
    ],
    // The witch over the top, and two trails of dust that she sends round the cards.
    ways = [
      [
        [120, -W * 0.05, H * 0.3],
        [700, W * 0.3, H * 0.12],
        [1200, W * 0.72, H * 0.17],
        [1800, W * 1.25, H * 0.05],
      ],
      [
        [150, W * 0.03, H * 0.95],
        [600, W * 0.13, H * 0.45],
        [950, W * 0.3, H * 0.16],
        [1350, W * 0.12, H * 0.3],
        [1750, W * 0.02, H * 0.05],
      ],
      [
        [350, W * 0.97, H * 0.95],
        [800, W * 0.86, H * 0.5],
        [1100, W * 0.93, H * 0.24],
        [1450, W * 0.8, H * 0.1],
        [1800, W * 0.99, H * 0.02],
      ],
    ];
  const flakes = Array.from({ length: 26 }, () => ({
    x: rnd(0, W),
    y: rnd(-0.3, 0.8) * H,
    v: rnd(0.12, 0.26) * H,
    s: rnd(0.007, 0.015) * H,
    a: rnd(0, TAU),
  }));
  let left = 0;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const gone = 1 - smooth(clamp(out * 1.15, 0, 1)),
      come = easeOut(span(t, 0, 260));
    g.strokeStyle = "#f6f7f0";
    for (const q of flakes) {
      g.globalAlpha = 0.75 * out * Math.min(1, t / 300);
      snowflake(
        g,
        q.x + Math.sin(t / 420 + q.a) * H * 0.012,
        q.y + (q.v * t) / 1000,
        q.s,
      );
    }
    g.globalAlpha = 1;
    // Every one stands up from the fold, and lies down again at the end.
    const stand = (q, foot) => {
      const s = span(t, q.t0, q.t0 + 360);
      if (!s) return;
      const up = Math.max(0.01, easeBack(easeOut(s)) * (1 - gone)),
        sway =
          Math.sin(t / 130 + q.x) *
          0.02 *
          (1 - span(t, q.t0 + 300, q.t0 + 900));
      putAt(g, q.img, q.x, foot, { sx: q.z, sy: q.z * up, a: sway });
    };
    for (const q of sprung) {
      const s = span(t, q.t0, q.t0 + 420);
      if (!s) continue;
      const h = q.up * easeBack(easeOut(s)) * (1 - gone),
        lean = Math.sin(t / 170 + q.ph) * H * 0.012 * s,
        foot = H * 0.93,
        n = 11;
      // Its spring: a strip of paper folded to and fro.
      for (let i = 0; i < n; i++) {
        const y0 = foot - (h * i) / n,
          y1 = foot - (h * (i + 1)) / n,
          x0 = q.x + (lean * i * i) / (n * n),
          x1 = q.x + (lean * (i + 1) ** 2) / (n * n),
          m = i % 2 ? 1 : -1,
          a = H * 0.0085;
        poly(g, [
          [x0 - a * 0.6 + m * a, y0],
          [x0 + a * 0.6 + m * a, y0],
          [x1 + a * 0.6 - m * a, y1],
          [x1 - a * 0.6 - m * a, y1],
        ]);
        g.fillStyle = i % 2 ? "#f3ead2" : "#c9bc98";
        g.fill();
      }
      putAt(g, q.img, q.x + lean, foot - h - H * 0.035, {
        a: Math.sin(t / 210 + q.ph) * 0.16,
        sx: easeOut(s) * (1 - 0.6 * gone),
      });
    }
    for (const q of back) stand(q, H * 0.92);
    putAt(g, banks[0], W / 2, H * (1.13 - 0.13 * come + 0.22 * gone), {});
    for (const q of near) stand(q, H * 0.965);
    putAt(g, banks[1], W / 2, H * (1.16 - 0.14 * come + 0.22 * gone), {});

    for (left += dt; left > 0; left -= 12)
      for (const [i, w] of ways.entries()) {
        if (t < w[0][0] || t > w.at(-1)[0]) continue;
        const [x, y] = along(w, t);
        magic.add({
          x: x + rnd(-0.006, 0.006) * H,
          y: y + rnd(-0.006, 0.006) * H,
          vx: rnd(-0.07, 0.07) * H,
          vy: rnd(-0.07, 0.05) * H,
          r: rnd(0.005, 0.017) * H,
          life: rnd(450, 900),
          c: tints[Math.floor(rnd(0, tints.length))],
          i,
        });
      }
    magic.step(g, dt, sec, H * 0.12, out);
    const [w] = ways;
    if (t > w[0][0] && t < w.at(-1)[0]) {
      const [x, y] = along(w, t),
        [x1, y1] = along(w, t + 14);
      putAt(g, witch, x, y, {
        a: Math.atan2(y1 - y, x1 - x) * 0.5 + Math.sin(t / 110) * 0.04,
        o: out,
      });
    }
    for (const q of ways.slice(1)) {
      if (t < q[0][0] || t > q.at(-1)[0]) continue;
      const [x, y] = along(q, t);
      putAt(g, stars[0], x, y, { a: t / 180, sx: 0.42, o: out });
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
