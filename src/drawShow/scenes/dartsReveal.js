// After the darts: the slip of paper comes down to the centre on its parachute, which folds
// up there and slips away behind it. For the colour a parachute in the band colour drops
// over the slip; four darts pin its corners, one after the other, and the silk is pulled
// tight into the card. The celebration is a drop of small parachutes with parcels, stars and
// gingerbread, while darts fly up and burst balloons.
import { burstBits, makeBalloon } from "../balloonArt.js";
import { drawCords, drawDart, paintChute, unit } from "../dartSky.js";
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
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

/** tone() as a hex, for painters that add their own transparency. */
const hexTone = (hex, q) =>
  "#" +
  tone(hex, q)
    .match(/\d+/g)
    .slice(0, 3)
    .map((v) => (+v).toString(16).padStart(2, "0"))
    .join("");

const PAPER = "#f6efdc",
  // The slip in the scene, in its own em, from the middle of its figures (drawShow.css).
  TOP = 0.79,
  FOOT = 0.67,
  EDGE = 0.08,
  // The figures stand a little above the middle of the card.
  MID = -0.015;

/** Room round the card for the parachute; less to the sides between other cards. */
const room = (n) =>
  n > 1 ? { l: 0.5, r: 0.5, t: 2.2, b: 0.9 } : { l: 1, r: 1, t: 2.2, b: 1.3 };
const onLowLine = (i, n) => n > 3 && i >= Math.ceil(n / 2);

/** The slip of paper, trimmed q of the way from the scene's size to the card's. */
function drawSlip(f, half, q) {
  const { g, w, h, em, corner, k } = f,
    x = lerp(half, w / 2, q),
    t = lerp(MID * em - TOP * em, -h / 2, q),
    b = lerp(MID * em + FOOT * em, h / 2, q),
    r = lerp(EDGE * em, corner, q);
  g.save();
  g.shadowColor = "rgba(0,0,0,.6)";
  g.shadowBlur = 0.16 * em * k;
  g.shadowOffsetY = 0.06 * em * k;
  g.fillStyle = PAPER;
  g.beginPath();
  g.roundRect(-x, t, x * 2, b - t, r);
  g.fill();
  g.restore();
  // The fine red line along its edge.
  const e = 0.0375 * em;
  g.strokeStyle = "rgba(143,50,56,.35)";
  g.lineWidth = 0.015 * em;
  g.beginPath();
  g.roundRect(-x + e, t + e, (x - e) * 2, b - t - e * 2, Math.max(0, r - e));
  g.stroke();
}

function carry(o) {
  const { card, number, finals, scene, ms, delay = 0, n = 1, i = 0 } = o,
    rv = finals[0]?.rv,
    low = onLowLine(i, n),
    side = (i + 1) % 2 ? 1 : -1,
    f = field(card, number, { pad: room(n) }),
    { g, em } = f,
    half = finals[0] ? finals[0].offsetWidth / 2 / o.kx : f.w / 2;
  f.cv.rig = f;
  // Printed on paper, the figures throw no shadow.
  number.style.setProperty("--look-text-shadow", "none");
  travel(o, { peak: 1.07, up: low ? -0.05 : 0.03, turn: -2.5 * side });
  if (rv) {
    rv.taken = true;
    if (!i) {
      rv.leave(ms * 0.86);
      frames(scene, ms, (t, dt) => rv.step(rv.D + t, dt));
    }
  }
  // Between two lines of cards it folds early, off the numbers above.
  const c0 = low ? 0.06 : 0.42,
    c1 = low ? 0.5 : 0.9;
  const draw = (t) => {
    const u = span(t, delay, delay + ms);
    f.wipe();
    if (rv) {
      const z = 1 / o.ky,
        w = rv.w * z,
        fold = span(u, c0, c1),
        // The slip swings under it until it folds.
        sw =
          Math.sin(u * 9) *
          0.1 *
          Math.sin(Math.PI * clamp(u / c1, 0, 1)) *
          side,
        slip = (MID - TOP) * em,
        // It loses its air, sinks aside and is gone behind the paper.
        away = fold * fold,
        x = side * away * f.w * 0.42,
        y = lerp(slip - rv.cord * z, em * 0.15, away),
        slack = 1 - smooth(span(fold, 0.1, 0.45));
      if (fold < 1) {
        g.save();
        g.translate(0, slip);
        g.rotate(sw);
        g.translate(0, -slip);
        g.strokeStyle = `rgba(246,240,222,${0.85 * slack})`;
        g.lineWidth = rv.line * z;
        g.save();
        g.translate(x, y);
        drawCords(g, w * (1 - 0.4 * fold), half * 0.8, slip - y + em * 0.05);
        g.restore();
        // The dome in upright strips, so that the wind can ripple it as it folds.
        const { chute: s } = rv,
          N = fold > 0 ? 72 : 1,
          sx = z * (1 - 0.5 * smooth(fold)),
          sy = z * (1 - 0.68 * smooth(fold));
        g.translate(x, y);
        g.rotate(side * fold * 0.9);
        g.globalAlpha = 1 - span(fold, 0.8, 1);
        const pw = s.cv.width / N,
          dw = (s.w / N) * sx;
        for (let j = 0; j < N; j++) {
          const wave =
            Math.sin((j / N) * 15 - t / 45) *
            w *
            0.09 *
            Math.sin(Math.PI * Math.min(1, fold * 1.15));
          g.drawImage(
            s.cv,
            j * pw,
            0,
            pw,
            s.cv.height,
            -s.ox * sx + j * dw,
            -s.oy * sy + wave,
            dw + (N > 1 ? 0.7 : 0),
            s.h * sy,
          );
        }
        g.restore();
      }
    }
    drawSlip(f, half, easeInOut(span(u, 0.12, 0.72)));
  };
  // It is here from the first frame on, so the scene can let it go.
  draw(0);
  frames(f.cv, ms + delay, draw);
}
/** The balloons go by themselves (dartSky.js); this only clears the last of them. */
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: ms * 0.14,
    delay: ms * 0.76,
    fill: "both",
  });

/* ---------- the silk ---------- */

const GORES = 6,
  HITS = [450, 545, 640, 735], // ms at which the darts strike
  // Their corners, across and back.
  CORNERS = [
    [-1, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
  ],
  TIGHT = 830,
  DONE = 960;
async function color({ card, number, layer, band, i, cards }) {
  layer.style.opacity = 0;
  const n = cards.length,
    many = n > 1,
    low = card.offsetTop > cards[0].offsetTop + 8,
    f =
      [...card.querySelectorAll("canvas.cx")].find((e) => e.rig)?.rig ??
      field(card, number, { pad: room(n) }),
    { g, w, h, em, corner } = f,
    top = field(card, number, {
      pad: many
        ? { l: 0.5, r: 0.5, t: 0.6, b: 0.9 }
        : { l: 1, r: 1, t: 1, b: 1.3 },
      front: true,
    }),
    // Dark to light, from the band colour itself up to the paler gores in eight steps.
    shades = Array.from({ length: 9 }, (_, j) => j * 0.03).map((base) =>
      Array.from({ length: 81 }, (_, j) => {
        const q = (j - 40) / 40;
        // The light gores darken from their own tone.
        return tone(band, q > 0 ? lerp(base, 0.85, q) : lerp(base, -0.72, -q));
      }),
    );
  // The points of the silk: u across, v from the crown to the hem.
  const NX = many ? 30 : 60,
    NY = many ? 8 : 12,
    // How far over the card it starts, and how large.
    from = low ? 0.15 : many ? 1.2 : 1.9,
    pts = Array.from({ length: NY + 1 }, () => []);
  const silk = (t) => {
    const fall = span(t, 0, 330) ** 1.5,
      open = easeOut(span(t, 0, 240)),
      hemY = lerp(-h / 2 - from * em, h * 0.56, fall),
      W0 = w * 0.6 * lerp(many ? 0.35 : 0.5, 1, open),
      H0 = em * lerp(0.5, low ? 0.5 : 0.95, open),
      // The crown stays above the slip while the hem goes down over it.
      crownY = Math.min(hemY - H0, -h / 2 - em * 0.16),
      // Each corner is pulled tight by its dart, with a spring in it.
      pull = HITS.map((at) =>
        t < at ? 1 : Math.exp(-(t - at) / 34) * Math.cos((t - at) / 26) * 0.7,
      ),
      last = 1 - smooth(span(t, HITS[3], TIGHT));
    let loose = 0;
    for (let a = 0; a <= NY; a++)
      for (let b = 0; b <= NX; b++) {
        const v = a / NY,
          u = (b / NX) * 2 - 1,
          // Settling on the slip, the hem first, the crown last.
          m = smooth(span(t, 210 + (1 - v) * 130, 400 + (1 - v) * 70)),
          // How loose the silk is here: by the corners that are not pinned yet.
          l =
            CORNERS.reduce(
              (sum, [cx, cy], j) =>
                sum + pull[j] * (1 + cx * u) * (1 + cy * (v * 2 - 1)) * 0.25,
              0,
            ) *
              0.75 +
            last * 0.25,
          s = Math.sin((v * TAU) / 4),
          ripple =
            Math.sin(u * 7 + v * 3 - t / 62) * 0.6 +
            Math.sin(u * 3.2 - v * 6 + t / 85) * 0.4,
          // Between the seams the hem is scalloped.
          scallop =
            Math.abs(Math.sin(((u + 1) / 2) * GORES * Math.PI)) * v ** 4;
        const dx = u * W0 * s ** 0.75,
          dy =
            lerp(hemY, crownY, Math.cos((v * TAU) / 4)) - scallop * em * 0.12,
          fx =
            u * (w / 2 + 0.6) * (1 + 0.05 * l) +
            Math.sin(v * 5 + t / 70) * em * 0.05 * l,
          fy =
            (v - 0.5) * (h + 1.2) * (1 + 0.1 * l) +
            ripple * em * 0.085 * l +
            (v ** 4 * 0.13 - scallop * 0.07) * em * l;
        const lean =
          Math.cos(u * 7 + v * 3 - t / 62) * 0.5 +
          Math.cos(u * 3.2 - v * 6 + t / 85) * 0.3;
        pts[a][b] = {
          x: lerp(dx, fx, m),
          y: lerp(dy, fy, m),
          // The light: from the upper left on the dome, on the folds once it lies.
          q: lerp(0.3 - u * 0.42 - v * 0.38, lean * 0.62 * l, m),
        };
        if (a === 0) loose = Math.max(loose, l);
      }
    const gore = smooth(span(t, HITS[2], TIGHT)),
      calm = t >= HITS[1];
    g.save();
    if (calm) {
      cardPath(g, w, h, corner, 0.18 * em * last);
      g.clip();
    }
    // One gore light, the next in the band colour; tight, they are all alike.
    for (let b = 0; b < NX; b++) {
      const light = Math.floor((b / NX) * GORES) % 2;
      // A strip from crown to hem, its light running smoothly down it.
      const y0 = pts[0][b].y,
        y1 = pts[NY][b].y,
        table = shades[light ? Math.round((1 - gore) * 8) : 0],
        run = g.createLinearGradient(0, y0, 0, Math.max(y1, y0 + 1));
      g.beginPath();
      for (let a = 0; a <= NY; a++) {
        const p = pts[a][b],
          q = clamp((p.q + pts[a][b + 1].q) / 2, -1, 1);
        run.addColorStop(
          clamp((p.y - y0) / Math.max(1, y1 - y0), 0, 1),
          table[Math.round(q * 40) + 40],
        );
        g.lineTo(p.x, p.y);
      }
      for (let a = NY; a >= 0; a--)
        g.lineTo(pts[a][b + 1].x + 1, pts[a][b + 1].y);
      g.fillStyle = run;
      g.fill();
    }
    // The seams, stitched.
    if (gore < 1) {
      g.strokeStyle = tone(band, -0.6, 0.4 * (1 - gore));
      g.lineWidth = em * 0.012;
      g.beginPath();
      for (let j = 0; j <= GORES; j++) {
        const b = Math.round((j / GORES) * NX);
        for (let a = 0; a <= NY; a++)
          g[a ? "lineTo" : "moveTo"](pts[a][b].x, pts[a][b].y);
      }
      g.stroke();
    }
    g.restore();
    // Where the hem is, over the figures.
    return pts[NY][NX / 2].y - em * 0.04;
  };

  // The darts: in from in front of the stage, to stand quivering in the corners.
  const L = em * (many ? 0.52 : 0.66),
    inset = Math.max(corner * 0.6, em * 0.09);
  const dart = (j, t) => {
    const s = t - HITS[j] + 120;
    if (s < 0) return;
    const [cx, cy] = CORNERS[j],
      q = Math.min(1, s / 120),
      off = Math.max(0, t - DONE + 30 - j * 25) / 1000,
      gone = 1 - span(off, 0.14, 0.3);
    if (gone <= 0) return;
    const shake =
        q < 1 ? 0 : Math.exp(-(s - 120) / 70) * Math.sin((s - 120) / 9) * 0.14,
      d = unit([
        -cx * 0.62 + shake,
        (cy > 0 ? -0.55 : -0.2) + shake + off * 2.4,
        0.62,
      ]),
      far = (1 - q) * em * (many ? 1.2 : 2.6);
    top.g.globalAlpha = Math.min(1, q * 3) * gone;
    drawDart(
      top.g,
      cx * (w / 2 - inset) - d[0] * far,
      cy * (h / 2 - inset) - d[1] * far + off * off * em * 26,
      d,
      L * (1 + 1.1 * (1 - q)),
      0.55 + q * 5,
    );
    top.g.globalAlpha = 1;
  };

  // The figures are dark on the paper and light on the silk: a second set in the card's own
  // ink takes over as the hem goes down past them.
  const own = getComputedStyle(number),
    ink = getComputedStyle(layer),
    twin = document.createElement("div");
  twin.className = "cx";
  twin.textContent = number.textContent;
  twin.style.cssText = `box-sizing:border-box;left:${number.offsetLeft}px;top:${number.offsetTop}px;width:${w}px;height:${h}px;padding:${own.padding};border:1px solid transparent;font-family:${own.fontFamily};font-size:${own.fontSize};font-weight:${own.fontWeight};line-height:${own.lineHeight};font-variant-numeric:${own.fontVariantNumeric};letter-spacing:${own.letterSpacing};text-align:center;white-space:nowrap;color:${ink.color};text-shadow:${ink.textShadow}`;
  const split = (y) => {
    const at = clamp(y + h / 2, 0, h);
    twin.style.clipPath = `inset(-9% -9% ${h - at}px)`;
    number.style.clipPath = `inset(${at}px -9% -9%)`;
  };
  split(-h);
  card.append(twin);
  let settled = false;
  frames(f.cv, DONE + 330, (t) => {
    f.wipe();
    if (!settled) {
      if (t < 480) drawSlip(f, w / 2, 1);
      split(t < 480 ? silk(t) : (silk(t), h));
      if (t >= HITS[3]) {
        g.globalAlpha = smooth(span(t, HITS[3], TIGHT));
        g.fillStyle = band;
        cardPath(g, w, h, corner);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    top.wipe();
    for (let j = 0; j < 4; j++) dart(j, t);
  }).then(() => {
    f.cv.remove();
    top.cv.remove();
    // Also when the show was stopped half-way.
    number.style.clipPath = "";
  });
  // Thok, thok, thok, thok: each throws the card a little the way it flew.
  const keys = [{ transform: "none" }];
  HITS.forEach((at, j) => {
    const [cx, cy] = CORNERS[j],
      a = cx * cy * 1.1;
    keys.push(
      { offset: (at - 6) / DONE, transform: "none" },
      {
        offset: (at + 18) / DONE,
        transform: `translate(${-cx * 0.018}em, ${-0.02}em) rotate(${a}deg) scale(.985)`,
      },
      {
        offset: (at + 52) / DONE,
        transform: `rotate(${-a * 0.4}deg) scale(1.008)`,
      },
    );
  });
  keys.push(
    { offset: (HITS[3] + 90) / DONE, transform: "none" },
    {
      transform: "none",
    },
  );
  card.animate(keys, { duration: DONE });
  await settle(layer, 150, TIGHT + 10);
  settled = true;
  twin.remove();
  number.style.clipPath = "";
  await new Promise((r) => setTimeout(r, DONE + 330 - TIGHT - 160));
}

/* ---------- the drop ---------- */

const CREAM = "#fff4dc",
  SILKS = [
    ["#e2a09c", "#a5423f", "#4a1318"],
    ["#a5d3b8", "#3d8463", "#0f3a29"],
    ["#b6cfdf", "#5b83a0", "#1f3c52"],
  ];

/** A small parcel, s across, hanging from 0, 0. */
const paintParcel = (s, k, [lite, body, deep], ribbon) =>
  pic(s * 1.2, s * 1.4, s * 0.6, s * 0.3, k, (g) => {
    const w = s * 0.44,
      h = s * 0.72;
    g.beginPath();
    g.roundRect(-w, 0, w * 2, h, s * 0.04);
    g.fillStyle = lin(g, -w, 0, w, h, [
      [0, lite],
      [0.35, body],
      [1, deep],
    ]);
    g.fill();
    g.fillStyle = lin(g, 0, 0, 0, h, [
      [0, "rgba(255,255,255,.3)"],
      [0.2, "rgba(255,255,255,0)"],
      [1, "rgba(10,20,14,.35)"],
    ]);
    g.fill();
    g.fillStyle = ribbon;
    g.fillRect(-s * 0.065, 0, s * 0.13, h);
    g.fillRect(-w, h * 0.4, w * 2, s * 0.13);
    g.fillStyle = "rgba(40,24,8,.18)";
    g.fillRect(s * 0.03, 0, s * 0.035, h);
    g.fillRect(-w, h * 0.4 + s * 0.095, w * 2, s * 0.035);
    // The bow, two loops and a knot.
    for (const m of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(m * s * 0.1, -s * 0.28, m * s * 0.4, -s * 0.24, 0, 0);
      g.fillStyle = ribbon;
      g.fill();
      g.strokeStyle = "rgba(60,38,14,.45)";
      g.lineWidth = s * 0.02;
      g.stroke();
    }
    g.fillStyle = ribbon;
    g.beginPath();
    g.arc(0, 0, s * 0.07, 0, TAU);
    g.fill();
    g.stroke();
  });

const BISCUIT = [
  [0, "#dcae76"],
  [0.55, "#b17c48"],
  [1, "#6e4523"],
];
/** A biscuit cut to a shape, with piped icing. */
const biscuit = (s, k, cut, ice) =>
  pic(s * 1.3, s * 1.5, s * 0.65, s * 0.15, k, (g) => {
    g.translate(0, s * 0.56);
    cut(g);
    g.lineJoin = "round";
    // Its thickness, then its face.
    g.save();
    g.translate(s * 0.025, s * 0.035);
    g.fillStyle = "#5a371b";
    g.fill();
    g.restore();
    cut(g);
    g.fillStyle = rad(g, -s * 0.18, -s * 0.22, 0, 0, 0, s * 0.75, BISCUIT);
    g.fill();
    g.strokeStyle = g.fillStyle = CREAM;
    g.lineWidth = s * 0.035;
    g.lineCap = "round";
    ice(g);
  });
const star = (g, r) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - TAU / 4,
      l = i % 2 ? r * 0.55 : r;
    g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
  }
  g.closePath();
};
const paintStar = (s, k) =>
  biscuit(
    s,
    k,
    (g) => star(g, s * 0.56),
    (g) => {
      star(g, s * 0.4);
      g.stroke();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - TAU / 4;
        g.beginPath();
        g.arc(Math.cos(a) * s * 0.18, Math.sin(a) * s * 0.18, s * 0.03, 0, TAU);
        g.fill();
      }
    },
  );
const paintGinger = (s, k) =>
  biscuit(
    s,
    k,
    (g) => {
      const u = s / 10;
      g.beginPath();
      g.arc(0, -3.4 * u, 2.1 * u, 2.2, 0.94);
      g.bezierCurveTo(2 * u, -1.9 * u, 4.6 * u, -2.3 * u, 4.6 * u, -0.8 * u);
      g.bezierCurveTo(4.6 * u, 0.6 * u, 2.5 * u, 0.1 * u, 1.9 * u, 0.5 * u);
      g.bezierCurveTo(2 * u, 2.2 * u, 3.6 * u, 3.6 * u, 3 * u, 4.6 * u);
      g.bezierCurveTo(2 * u, 5.8 * u, 0.7 * u, 4.6 * u, 0, 2.9 * u);
      g.bezierCurveTo(-0.7 * u, 4.6 * u, -2 * u, 5.8 * u, -3 * u, 4.6 * u);
      g.bezierCurveTo(-3.6 * u, 3.6 * u, -2 * u, 2.2 * u, -1.9 * u, 0.5 * u);
      g.bezierCurveTo(-2.5 * u, 0.1 * u, -4.6 * u, 0.6 * u, -4.6 * u, -0.8 * u);
      g.bezierCurveTo(
        -4.6 * u,
        -2.3 * u,
        -2 * u,
        -1.9 * u,
        -1.24 * u,
        -1.7 * u,
      );
      g.closePath();
    },
    (g) => {
      const u = s / 10,
        dot = (x, y, r) => {
          g.beginPath();
          g.arc(x * u, y * u, r * u, 0, TAU);
          g.fill();
        };
      dot(-0.75, -3.8, 0.27);
      dot(0.75, -3.8, 0.27);
      dot(0, -0.4, 0.34);
      dot(0, 1, 0.34);
      g.beginPath();
      g.arc(0, -3.3 * u, 1.05 * u, 0.5, Math.PI - 0.5);
      // Piped cuffs on its hands and feet.
      for (const m of [-1, 1]) {
        g.moveTo(m * 3.5 * u, -1.8 * u);
        g.lineTo(m * 3.6 * u, -0.2 * u);
        g.moveTo(m * 1.2 * u, 3.9 * u);
        g.lineTo(m * 2.9 * u, 3.3 * u);
      }
      g.stroke();
    },
  );

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    CW = H * 0.085,
    S = H * 0.09,
    air = flying(g, H),
    own = [...new Set(bands)].map((b) => [
      hexTone(b, 0.45),
      b,
      hexTone(b, -0.5),
    ]);
  const silks = [own[0], SILKS[1], SILKS[0], own.at(-1), SILKS[2]].map((p) =>
      paintChute(CW, p, k),
    ),
    loads = [
      paintParcel(S, k, SILKS[1], CREAM),
      paintStar(S, k),
      paintParcel(S, k, own[0], CREAM),
      paintGinger(S, k),
      paintParcel(S, k, ["#fffaf0", "#eadfc6", "#a3916c"], "#a5423f"),
      paintStar(S, k),
      paintGinger(S, k),
    ];
  // Places all over the stage, each where there is most room round the cards and the rest.
  const taken = [];
  const place = (r, y0, y1) => {
    let best = null,
      most = -1e9;
    for (let j = 0; j < 50; j++) {
      const x = rnd(0.03, 0.97) * W,
        y = rnd(y0, y1) * H;
      let d = H;
      for (const c of cards) {
        const out = Math.max(
          Math.abs(x - c.x) - c.w / 2,
          Math.abs(y - c.y) - c.h / 2,
        );
        // Half hidden behind a card is fine, all of it is not.
        if (out < r * 0.6) d = Math.min(d, out - r * 2);
      }
      for (const q of taken)
        d = Math.min(d, Math.hypot(x - q.x, (y - q.y) * 0.8) - r - q.r);
      if (d > most) ((most = d), (best = { x, y, r }));
    }
    taken.push(best);
    return best;
  };

  // Balloons for the darts.
  const R = H * 0.07,
    paints = [own[0], SILKS[0], own.at(-1), SILKS[2], SILKS[1]],
    marks = paints.map((p, i) => {
      const { x, y } = place(R, 0.12, 0.84);
      return {
        x,
        y,
        p,
        art: makeBalloon(
          R,
          [...p, CREAM],
          ["snow", "candy", "dots", "nordic", "candy"][i],
          0,
          k,
        ),
        hit: 560 + i * 225,
        ph: rnd(0, TAU),
        from: [W * (x < W / 2 ? 0.34 : 0.66) + rnd(-0.1, 0.1) * W, H * 1.12],
      };
    });
  // They drop in fast from above, their parachutes snap open, and they float.
  const n = 20,
    drops = Array.from({ length: n }, (_, i) => {
      const z = 0.55 + 0.65 * ((i * 0.377 + 0.2) % 1),
        { x, y } = place(CW * z, 0.02, 0.94);
      return {
        x,
        // Its parachute is above its middle.
        at: y - CW * z * 0.3,
        t0: (i / n) * 620 - 60 + rnd(-40, 40),
        z,
        silk: silks[i % silks.length],
        load: loads[i % loads.length],
        ph: rnd(0, TAU),
      };
    }).sort((a, b) => a.z - b.z);
  const FLY = 230;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.lineCap = "round";
    for (const m of marks) {
      if (m.popped) continue;
      const up = easeOut(span(t, 0, 420)),
        x = m.x + Math.sin(t / 420 + m.ph) * R * 0.12,
        y = m.y + (1 - up) * (H * 1.2 - m.y) - t * H * 0.00001;
      if (t >= m.hit) {
        m.popped = true;
        burstBits(air.add, x, y, R, m.p, [CREAM, "#ffffff", m.p[1], "#a5d3b8"]);
        continue;
      }
      g.globalAlpha = out * 0.7;
      g.strokeStyle = "#f3ecd8";
      g.lineWidth = R * 0.03;
      g.beginPath();
      g.moveTo(x, y + R * 1.4);
      g.quadraticCurveTo(x + R * 0.3, y + R * 2.2, x - R * 0.1, y + R * 3);
      g.stroke();
      g.globalAlpha = out;
      // Stretched as it shoots up, then wobbling to rest.
      const e = 0.13 * Math.exp(-t / 330) * Math.cos(t / 62);
      m.art.draw(g, {
        x,
        y,
        tilt: Math.sin(t / 380 + m.ph) * 0.08,
        spin: m.ph + t / 1500 + 2 * up,
        e: [-0.6 * e, e, 0],
      });
    }
    for (const d of drops) {
      const s = t - d.t0;
      if (s < 0) continue;
      const open = span(s, 170, 420),
        u = 1 - (1 - open) ** 3 * (1 - 2.2 * open),
        w = CW * d.z,
        y =
          lerp(d.at, -H * 0.25, Math.exp(-s / 210)) +
          (s / 1000) * H * 0.13 * d.z +
          (1 - out) ** 2 * H * 0.1,
        sw =
          Math.sin(t / 330 + d.ph) * 0.16 +
          Math.sin(s / 120) * 0.2 * Math.exp(-s / 500),
        drop = w * (0.5 + 0.55 * u);
      g.save();
      g.globalAlpha = out;
      g.translate(d.x + Math.sin(t / 660 + d.ph) * w * 0.3, y);
      g.rotate(sw);
      g.strokeStyle = "rgba(246,240,222,.8)";
      g.lineWidth = Math.max(0.7, H * 0.0017 * d.z);
      drawCords(g, w * (0.2 + 0.8 * u), S * 0.05 * d.z, drop);
      putAt(g, d.load, 0, drop, { sx: d.z, a: sw * 0.6 });
      const c = d.z * (0.2 + 0.8 * u);
      putAt(g, d.silk, 0, 0, { sx: c, sy: d.z * Math.max(0.15, u) });
      g.restore();
    }
    // The darts, up from in front of the stage and away from us.
    for (const m of marks) {
      const q = (t - m.hit + FLY) / FLY;
      if (q < 0 || q > 2.6) continue;
      const at = (v) => {
          const s = 1 / (1 + 1.1 * v),
            e = (1 - s) / (1 - 1 / 2.1);
          return [
            lerp(m.from[0], m.x, e),
            lerp(m.from[1], m.y, e) - H * 0.32 * v * (1 - v) * s,
            s,
          ];
        },
        [x, y, s] = at(q),
        [x1, y1] = at(q + 0.03),
        d = unit([(x1 - x) / 0.03 / s, (y1 - y) / 0.03 / s, H * 0.8]);
      if (q < 1)
        for (let j = 0; j < 8; j++) {
          const [ax, ay] = at(Math.max(0, q - j * 0.04)),
            [bx, by] = at(Math.max(0, q - j * 0.04 - 0.04));
          g.strokeStyle = `rgba(255,250,236,${0.4 * (1 - j / 8) * out})`;
          g.lineWidth = H * 0.014 * s * (1 - j / 9);
          g.beginPath();
          g.moveTo(ax, ay);
          g.lineTo(bx, by);
          g.stroke();
        }
      g.globalAlpha = out * (1 - span(q, 1.7, 2.6));
      drawDart(g, x, y, d, H * 0.25 * s, 0.55 + q * 7);
      g.globalAlpha = 1;
    }
    g.globalAlpha = 1;
    air.step(dt);
  });
}

export const reveal = { carry, exit, color, cheer, gap: 100 };
