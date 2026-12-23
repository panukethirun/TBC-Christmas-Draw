// After the proclamation: the open scroll comes along with its number, its rods turning until
// only the lines round the number are out. For the colour the rods roll together over it, and
// open once more on cloth in the band colour, which is pulled flat into the card. The
// celebration is a fanfare: long trumpets at the sides sound out ribbons, bells and stars.
import { clamp, easeInOut, easeOut, put, rnd, TAU } from "../paintKit.js";
import {
  BRASS,
  CREAM,
  disc,
  easeBack,
  grain,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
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
import { paintWound, scrollParts } from "./scroll.js";

const emOf = (e) => parseFloat(getComputedStyle(e).fontSize);

/** How thick a rod is with what is left on it, the scroll being open h to each side. */
const thick = ({ R0, R1, OPEN }, h) =>
  Math.sqrt(R1 ** 2 + (R0 ** 2 - R1 ** 2) * (1 - span(h, R0, OPEN)));

/**
 * The scroll about 0, 0, open h to each side in the scene's pixels; sx, sy: how large it is.
 * lay(shown) puts down what lies between the rods; skin: what is wound
 * round them; spin: how much further they have turned.
 */
function drawScroll(g, parts, h, sx, sy, lay, { skin, spin = 0 } = {}) {
  const r = thick(parts, h),
    shown = Math.max(0, h - r * 0.35),
    deep = Math.min(shown, (r * 2.2 + parts.R1) * 1.25);
  g.save();
  g.scale(sx, sy);
  if (shown > r * 0.6) {
    lay(shown);
    // Where it lifts to the rods it goes into shade: more under the upper one.
    putAt(g, parts.curl, 0, -shown, { sx: 1, sy: deep / 100 });
    putAt(g, parts.curl, 0, shown, { sx: 1, sy: -deep / 100, o: 0.8 });
  }
  parts.roll(g, 0, -h, r, h + spin, skin);
  parts.roll(g, 0, h, r, -h - spin, skin);
  g.restore();
}
const shadow = (g, parts, h, sx, sy, S) => {
  g.save();
  g.scale(sx, sy);
  putAt(g, parts.cast, S * 0.012, S * 0.022, {
    sx: 1,
    sy: (h + thick(parts, h)) / 100,
  });
  g.restore();
};
const laySheet = (g, { sheet, OPEN }) => {
  const k = sheet.cv.width / sheet.w;
  return (shown) => {
    const s = Math.min(shown, OPEN);
    g.drawImage(
      sheet.cv,
      0,
      (sheet.oy - s) * k,
      sheet.cv.width,
      s * 2 * k,
      -sheet.ox,
      -s,
      sheet.w,
      s * 2,
    );
  };
};
/** Open as far as the card is high: the rods lie along its long edges. */
const cardOpen = (parts, h, sy) => h / 2 / sy + parts.R1 * 0.6;

function carry(o) {
  const { card, number, kx, ky, ms } = o,
    rv = o.finals[0]?.rv;
  travel(o, { peak: 1.05, up: 0.03, turn: -0.7, at: 0.6 });
  if (!rv) return;
  rv.gone = true;
  const { parts, w, S, dy } = rv,
    em = emOf(number),
    wide = (w / 2 + S * 0.16) / kx,
    high = (S * 0.6) / ky,
    f = field(card, number, {
      pad: {
        l: (wide - number.offsetWidth / 2) / em,
        r: (wide - number.offsetWidth / 2) / em,
        t: (high - number.offsetHeight / 2) / em,
        b: (high - number.offsetHeight / 2) / em,
      },
    }),
    { g } = f,
    sy = 1 / ky,
    to = cardOpen(parts, f.h, sy),
    lay = laySheet(g, parts);
  const draw = (t) => {
    // Rolled up before it is at its largest: a low stage has no room for all of it.
    const u = smooth(span(t, 0, ms * 0.58)),
      sx = lerp(1 / kx, f.w / w, u),
      h = lerp(parts.OPEN, to, u);
    f.wipe();
    g.translate(0, dy * sy * (1 - u));
    shadow(g, parts, h, sx, sy, S);
    drawScroll(g, parts, h, sx, sy, lay);
  };
  // The colour step takes the scroll over from here.
  f.cv.rig = { parts, S, w, sy };
  draw(0);
  frames(f.cv, ms, draw);
}
// The scroll was all there was.
const exit = (scene) => {
  scene.style.opacity = 0;
};

/** The cloth, w x h about its middle: a woven ground with stars in it and a gold braid. */
const paintCloth = (w, h, corner, em, band, k) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    cardPath(g, w, h, corner);
    g.fillStyle = band;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = lin(g, -w / 2, -h / 2, w * 0.2, h / 2, [
      [0, tone(band, 0.3, 0.55)],
      [0.45, tone(band, 0.2, 0)],
      [1, tone(band, -0.5, 0.35)],
    ]);
    g.fillRect(-w / 2, -h / 2, w, h);
    weave(g, w, h, em, band);
    g.restore();
    const d = em * 0.075;
    for (const [lw, c] of [
      [0.03, tone(band, -0.5, 0.45)],
      [0.02, "#edc987"],
    ]) {
      cardPath(g, w, h, corner, -d);
      g.strokeStyle = c;
      g.lineWidth = em * lw;
      g.stroke();
    }
  });
/** Threads across x, and small stars woven in tone on tone. */
function weave(g, w, h, em, band) {
  const step = em * 0.3;
  g.fillStyle = tone(band, 0.55, 0.3);
  for (let j = 0, y = -h / 2 + step * 0.5; y < h / 2; j++, y += step * 0.6)
    for (
      let x = -w / 2 + (j % 2 ? step : step * 0.5);
      x < w / 2 + step;
      x += step
    ) {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU,
          r = em * (i % 2 ? 0.011 : j % 2 ? 0.036 : 0.026);
        g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.fill();
    }
  g.lineWidth = 0.7;
  for (const [c, a] of [
    [tone(band, 0.6, 0.12), 0],
    [tone(band, -0.6, 0.12), 1.2],
  ]) {
    g.strokeStyle = c;
    g.beginPath();
    for (let y = -h / 2 + a; y < h / 2; y += 2.6) {
      g.moveTo(-w / 2, y);
      g.lineTo(w / 2, y);
    }
    g.stroke();
  }
  grain(g, -w / 2, -h / 2, w, h, 700, tone(band, -0.7, 0.16), "#fff6e020");
}
/** A gold fringe hanging from its braid, w wide and h long, its top at 0. */
const paintFringe = (w, h, k) =>
  pic(w, h * 1.1, w / 2, 0, k, (g) => {
    for (let x = -w / 2 + 1; x < w / 2 - 1; x += 1.7) {
      const twist = Math.sin(x * 0.9);
      g.strokeStyle =
        twist > 0.4 ? "#efdba6" : twist > -0.3 ? "#b8975a" : "#6d5122";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, h * 0.15);
      g.quadraticCurveTo(
        x + rnd(-1.5, 1.5),
        h * 0.6,
        x + rnd(-2, 2),
        h * rnd(0.9, 1.04),
      );
      g.stroke();
    }
    g.fillStyle = lin(g, 0, 0, 0, h * 0.28, BRASS);
    g.fillRect(-w / 2, 0, w, h * 0.26);
    g.fillStyle = "rgba(60,38,8,.4)";
    for (let x = -w / 2; x < w / 2; x += h * 0.16) {
      poly(g, [
        [x, h * 0.05],
        [x + h * 0.1, h * 0.21],
        [x + h * 0.05, h * 0.21],
      ]);
      g.fill();
    }
  });

const SHUT = 300, // the rods have met
  TURN = 70, // and are changed over
  OPENS = 470, // the cloth is out
  OFF = 300; // the rods are gone
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((c) => c.rig),
    f = field(card, number, { pad: { l: 1.1, r: 1.1, t: 1.5, b: 1.7 } }),
    { g, w, h, em, corner } = f,
    {
      parts,
      S,
      w: wide,
      sy,
    } = old?.rig ?? {
      parts: scrollParts(w, em / 0.32, f.k),
      S: em / 0.32,
      w,
      sy: 1,
    },
    sx = w / wide,
    k = parts.sheet.cv.width / parts.sheet.w,
    out = cardOpen(parts, h, sy),
    met = parts.R0 * 1.02,
    cloth = paintCloth(w, h, corner, em, band, f.k),
    fringe = paintFringe(w * 0.97, em * 0.2, f.k);
  // What is wound on the rods the second time.
  const skin = {
    hide: pic(wide + 8, parts.wrap, wide / 2 + 4, parts.wrap / 2, k, (q) => {
      q.beginPath();
      q.rect(-wide / 2, -parts.wrap / 2, wide, parts.wrap);
      q.fillStyle = band;
      q.fill();
      weave(q, wide, parts.wrap, em / sy, band);
      q.fillStyle = "#edc987";
      for (const s of [-1, 1])
        q.fillRect(
          s * (wide / 2 - (em * 0.075) / sx) - (em * 0.01) / sx,
          -parts.wrap / 2,
          (em * 0.02) / sx,
          parts.wrap,
        );
    }),
    wound: paintWound(
      [tone(band, -0.35), tone(band, 0.3), tone(band, -0.65)],
      tone(band, -0.8, 0.6),
    ),
  };
  const lay = laySheet(g, parts),
    flat = SHUT + TURN + OPENS,
    look = getComputedStyle(layer);
  const glints = Array.from({ length: 26 }, () => ({
    x: rnd(-0.5, 0.5) * w,
    vx: rnd(-0.6, 0.6) * em,
    vy: (Math.random() < 0.5 ? -1 : 1) * rnd(0.8, 2.4) * em,
    s: rnd(0.03, 0.085) * em,
    a: rnd(0, TAU),
  }));
  let cream = false;
  const draw = (t) => {
    f.wipe();
    old?.remove();
    const closing = t < SHUT + TURN,
      // They spin on as they meet, and it is cloth that comes round.
      spin = S * 0.9 * easeOut(span(t, SHUT - 40, SHUT + TURN + 160)),
      openQ = span(t, SHUT + TURN, flat),
      open = clamp(easeBack(easeInOut(openQ) ** 0.8), 0, 1.02),
      knock = Math.exp(-Math.max(0, t - SHUT) / 60),
      H = closing
        ? lerp(out, met, span(t, 0, SHUT) ** 1.9)
        : lerp(met, out, open),
      r = thick(parts, H);
    // The number shows as far as the rods are apart.
    const half = Math.max(0, H - r * 1.01) * sy;
    number.style.clipPath =
      t < flat && half < h / 2 ? `inset(${h / 2 - half}px -20px)` : "none";
    if (!closing && !cream) {
      cream = true;
      number.style.setProperty("--look-color", CREAM);
      number.style.setProperty("--look-text-shadow", look.textShadow);
    }
    const jolt = t > SHUT && t < SHUT + TURN + 120 ? knock * em * 0.02 : 0;
    g.translate(0, jolt);
    if (closing) {
      shadow(g, parts, H, sx, sy, S);
      drawScroll(g, parts, H, sx, sy, lay, { spin });
      const over = span(t, SHUT - 30, SHUT + TURN);
      if (!over) return;
      g.save();
      g.globalAlpha = over;
      drawScroll(g, parts, H, sx, sy, () => {}, { skin, spin });
      g.restore();
      return;
    }
    const gone = span(t, flat - 40, flat + OFF);
    if (!gone) {
      shadow(g, parts, H, sx, sy, S);
      // It hangs from the lower rod and swings as that goes down.
      g.save();
      g.translate(0, (H + r * 0.7) * sy);
      g.transform(1, 0, Math.sin(t / 60) * 0.16 * (1 - openQ), 1, 0, 0);
      putAt(g, fringe, 0, 0, { sx: 1, sy: easeOut(span(openQ, 0, 0.35)) });
      g.restore();
      drawScroll(
        g,
        parts,
        H,
        sx,
        sy,
        (shown) => {
          g.save();
          g.scale(1 / sx, 1 / sy);
          g.beginPath();
          g.rect(-w, -shown * sy, w * 2, shown * 2 * sy);
          g.clip();
          put(g, cloth, 0, 0);
          g.restore();
        },
        { skin, spin },
      );
    } else {
      put(g, cloth, 0, 0);
      // The cloth is free: the rods spin off, one up and one down.
      for (const s of [-1, 1]) {
        const q = gone,
          far = H * sy + (s < 0 ? 0.75 * q ** 1.6 : 0.2 * q + q * q) * em;
        g.save();
        g.globalAlpha = 1 - smooth(span(q, 0.45, 1));
        g.translate(0, s * far);
        g.rotate(s * q * q * 0.05);
        if (s > 0) put(g, fringe, 0, r * 0.7 * sy);
        g.scale(sx, sy);
        parts.roll(g, 0, 0, r, -s * (H + spin + q * S * 0.5), skin);
        g.restore();
      }
    }
    // Gold dust knocked out of the cloth as it opens.
    const since = (t - SHUT - TURN) / 1000;
    if (since > 0 && since < 0.6)
      for (const p of glints) {
        const q = since / 0.6,
          z = p.s * Math.sin(Math.PI * Math.min(1, q * 1.1));
        if (z > 0.3)
          glint(
            g,
            p.x + p.vx * since,
            p.vy * easeOut(q) * 0.6,
            z,
            p.a,
            "#fff0c8",
          );
      }
  };
  draw(0);
  const whole = frames(f.cv, flat + OFF, draw).then(() => f.cv.remove());
  await new Promise((r) => setTimeout(r, flat - 30));
  await settle(layer, 190);
  number.style.clipPath = "none";
  await whole;
}
function glint(g, x, y, r, a, c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const q = a + (i / 8) * TAU,
      z = i % 2 ? r * 0.18 : r;
    g.lineTo(x + Math.cos(q) * z, y + Math.sin(q) * z);
  }
  g.fill();
}

/* ---------- the fanfare ---------- */

/** A herald's trumpet, L long, its mouthpiece at 0 and its bell to the right. */
const paintTrumpet = (L, k) =>
  pic(L * 1.06, L * 0.42, L * 0.02, L * 0.21, k, (g) => {
    const r = L * 0.012;
    const tube = (y, x0, x1, q = 1) => {
      g.fillStyle = lin(g, 0, y - r * q, 0, y + r * q, BRASS_LIT);
      g.fillRect(x0, y - r * q, x1 - x0, r * 2 * q);
    };
    // The loop under the main tube, which the banner hangs from.
    g.lineCap = "round";
    for (const [c, lw, d] of [
      ["#4b3512", 2.5, 0],
      ["#b08c49", 2, -0.1],
      ["#f3e6bd", 0.7, -0.5],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = r * lw;
      g.beginPath();
      g.roundRect(L * 0.13, d * r, L * 0.54, L * 0.075, L * 0.037);
      g.stroke();
    }
    tube(0, L * 0.035, L * 0.68);
    // The bell flares out of the tube.
    const bell = new Path2D();
    bell.moveTo(L * 0.66, -r);
    bell.bezierCurveTo(
      L * 0.86,
      -r * 1.7,
      L * 0.94,
      -L * 0.045,
      L * 0.99,
      -L * 0.12,
    );
    bell.lineTo(L * 0.99, L * 0.12);
    bell.bezierCurveTo(L * 0.94, L * 0.045, L * 0.86, r * 1.7, L * 0.66, r);
    bell.closePath();
    g.fillStyle = lin(g, 0, -L * 0.1, 0, L * 0.12, [
      [0, "#8c6a30"],
      [0.22, "#d9bd80"],
      [0.38, "#fff4d0"],
      [0.5, "#c39f5c"],
      [0.72, "#7a5a26"],
      [1, "#b8975a"],
    ]);
    g.fill(bell);
    g.save();
    g.clip(bell);
    g.fillStyle = lin(g, L * 0.66, 0, L, 0, [
      [0, "rgba(60,38,8,.1)"],
      [0.75, "rgba(60,38,8,0)"],
      [1, "rgba(60,38,8,.45)"],
    ]);
    g.fillRect(L * 0.6, -L * 0.2, L * 0.4, L * 0.4);
    g.restore();
    // Its mouth, seen a little from the side.
    disc(g, L * 0.99, 0, L * 0.03, L * 0.122);
    g.fillStyle = lin(g, 0, -L * 0.12, 0, L * 0.12, BRASS);
    g.fill();
    disc(g, L * 0.995, 0, L * 0.022, L * 0.108);
    g.fillStyle = rad(g, L * 0.985, 0, 0, L * 0.99, 0, L * 0.11, [
      [0, "#2a1a08"],
      [0.5, "#5d4419"],
      [1, "#a5854a"],
    ]);
    g.fill();
    // Rings on the tube, and the mouthpiece.
    for (const x of [0.13, 0.4, 0.665]) {
      g.fillStyle = lin(g, 0, -r * 1.9, 0, r * 1.9, BRASS_LIT);
      g.beginPath();
      g.roundRect(L * x - r * 0.8, -r * 1.9, r * 1.6, r * 3.8, r * 0.7);
      g.fill();
    }
    g.fillStyle = lin(g, 0, -r * 2, 0, r * 2, BRASS_LIT);
    poly(g, [
      [L * 0.045, -r * 0.9],
      [L * 0.012, -r * 1.3],
      [0, -r * 2],
      [0, r * 2],
      [L * 0.012, r * 1.3],
      [L * 0.045, r * 0.9],
    ]);
    g.fill();
  });
const BRASS_LIT = [
  [0, "#7a5a26"],
  [0.3, "#fbeec6"],
  [0.55, "#c09a50"],
  [1, "#4b3512"],
];
/** The banner of a trumpet, w x h, hanging from its top edge. */
const paintBanner = (w, h, band, k) =>
  pic(w, h * 1.12, 0, 0, k, (g) => {
    const cut = () =>
      poly(g, [
        [0, 0],
        [w, 0],
        [w, h * 0.78],
        [w * 0.5, h],
        [0, h * 0.78],
      ]);
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * w,
        y = h * (1 - 0.22 * Math.abs(i / 30 - 1));
      g.strokeStyle = i % 3 ? "#c7a767" : "#7d602c";
      g.lineWidth = w * 0.013;
      g.beginPath();
      g.moveTo(x, y - 2);
      g.lineTo(x, y + h * 0.09);
      g.stroke();
    }
    cut();
    g.fillStyle = lin(g, 0, 0, w, h, [
      [0, tone(band, 0.18)],
      [0.5, band],
      [1, tone(band, -0.3)],
    ]);
    g.fill();
    g.save();
    g.clip();
    cut();
    g.strokeStyle = "#edc987";
    g.lineWidth = w * 0.05;
    g.stroke();
    g.restore();
    const cy = h * 0.42,
      R = w * 0.3;
    for (let i = 0; i < 16; i++) {
      const p = (n) => {
        const a = (n / 16) * TAU,
          q = n % 2 ? R * 0.3 : n % 4 ? R * 0.58 : R;
        return [w / 2 + Math.sin(a) * q, cy - Math.cos(a) * q];
      };
      poly(g, [[w / 2, cy], p(i), p(i + 1)]);
      g.fillStyle = i % 2 ? "#e2c893" : "#fff4dc";
      g.fill();
    }
  });

/** A little bell with its bow, r its half width. */
const paintBell = (r, k) =>
  pic(r * 3, r * 3.4, r * 1.5, r * 1.6, k, (g) => {
    g.fillStyle = "#6d4c1e";
    disc(g, 0, r * 1.02, r * 0.24);
    g.fill();
    const body = new Path2D();
    body.moveTo(-r, r * 0.9);
    body.bezierCurveTo(-r * 0.7, r * 0.5, -r * 0.75, -r * 0.75, 0, -r * 0.85);
    body.bezierCurveTo(r * 0.75, -r * 0.75, r * 0.7, r * 0.5, r, r * 0.9);
    body.quadraticCurveTo(0, r * 1.12, -r, r * 0.9);
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, "#7a5a26"],
      [0.28, "#f8ebc2"],
      [0.5, "#cba75f"],
      [0.85, "#6d4f20"],
      [1, "#a98748"],
    ]);
    g.fill(body);
    g.strokeStyle = "rgba(74,50,14,.65)";
    g.lineWidth = r * 0.08;
    g.beginPath();
    g.moveTo(-r * 0.78, r * 0.55);
    g.quadraticCurveTo(0, r * 0.75, r * 0.78, r * 0.55);
    g.stroke();
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      g.fillStyle = lin(g, 0, -r * 1.4, r * 0.8, -r * 0.6, [
        [0, "#b9606a"],
        [1, "#5b1c27"],
      ]);
      g.beginPath();
      g.moveTo(0, -r * 0.9);
      g.bezierCurveTo(
        r * 0.2,
        -r * 1.7,
        r * 1.05,
        -r * 1.6,
        r * 0.95,
        -r * 1.0,
      );
      g.bezierCurveTo(r * 0.9, -r * 0.6, r * 0.3, -r * 0.7, 0, -r * 0.9);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#8a3a42";
    disc(g, 0, -r * 0.92, r * 0.17);
    g.fill();
  });
const paintStar = (r, light, dark, k) =>
  pic(r * 2.2, r * 2.2, r * 1.1, r * 1.1, k, (g) => {
    for (let i = 0; i < 10; i++) {
      const p = (n) => {
        const a = (n / 10) * TAU,
          q = n % 2 ? r * 0.44 : r;
        return [Math.sin(a) * q, -Math.cos(a) * q];
      };
      poly(g, [[0, 0], p(i), p(i + 1)]);
      g.fillStyle = g.strokeStyle = i % 2 ? dark : light;
      g.lineWidth = 0.6;
      g.fill();
      g.stroke();
    }
  });

/** The way a thing thrown from a trumpet takes: carried out fast, then falling slowly. */
const flight = (p, age) => {
  const q = (1 - Math.exp(-p.drag * age)) / p.drag;
  return [p.x + p.vx * q, p.y + p.vy * q + (p.fall * (age - q)) / p.drag];
};

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    L = H * 0.56,
    horn = paintTrumpet(L, k),
    bw = L * 0.24,
    bh = L * 0.34,
    flags = bands.map((b) => paintBanner(bw, bh, b, k)),
    bell = paintBell(H * 0.022, k),
    stars = [
      paintStar(H * 0.02, "#fff4d6", "#d3b06c", k),
      ...bands.map((b) => paintStar(H * 0.018, tone(b, 0.5), tone(b, -0.1), k)),
    ],
    silks = [
      ["#f4e6c4", "#a98f5c"],
      ...bands.map((b) => [tone(b, 0.12), tone(b, -0.45)]),
      ["#6f9c8a", "#2b5a4a"],
    ];
  // Two at each side: the lower pair points up, the upper pair a little less.
  const horns = [
    { x: -0.02, y: 1.02, a: -0.82, z: 1, at: 60, blasts: [330, 830, 1270] },
    { x: -0.05, y: 0.52, a: -0.3, z: 0.86, at: 170, blasts: [520, 1040] },
  ].flatMap((q) => [
    { ...q, side: 1 },
    {
      ...q,
      side: -1,
      at: q.at + 60,
      blasts: q.blasts.map((b) => b + 90),
    },
  ]);
  const air = [];
  for (const [n, q] of horns.entries()) {
    q.flag = flags[n % flags.length];
    const tip = {
      x: q.x * W + Math.cos(q.a) * L * q.z,
      y: q.y * H + Math.sin(q.a) * L * q.z,
    };
    if (q.side < 0) tip.x = W - tip.x;
    q.tip = tip;
    q.blasts.forEach((at, b) => {
      const thrown = (kind, spread, v0, v1, more) => {
        const a = q.a + rnd(-spread, spread),
          v = rnd(v0, v1) * H;
        air.push({
          kind,
          at: at + rnd(0, 90),
          ...tip,
          vx: Math.cos(a) * v * q.side,
          vy: Math.sin(a) * v,
          drag: 2.1,
          fall: H * 0.52,
          ph: rnd(0, TAU),
          va: rnd(-5, 5),
          s: rnd(0.75, 1.25),
          ...more,
        });
      };
      for (let i = 0; i < 2; i++)
        thrown("silk", 0.42, 1.5, 2.6, {
          c: silks[(n + b + i) % silks.length],
          fall: H * 0.3,
          long: rnd(0.5, 0.75),
          wide: H * rnd(0.013, 0.019),
        });
      for (let i = 0; i < 2; i++)
        thrown("bell", 0.5, 1.1, 2.3, { fall: H * 0.75 });
      for (let i = 0; i < 9; i++)
        thrown("star", 0.75, 0.7, 2.8, { spr: stars[i % stars.length] });
    });
  }
  // Ribbons behind everything, then what is small.
  air.sort((a, b) => (a.kind === "silk" ? 0 : 1) - (b.kind === "silk" ? 0 : 1));

  const silk = (p, age, o1) => {
    const N = 30,
      pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        a = Math.max(0, age - u * p.long),
        [x, y] = flight(p, a),
        w = H * 0.034 * Math.min(1, a * 2.4) * p.s;
      pts.push([
        x + Math.sin(a * 13 + p.ph) * w,
        y + Math.cos(a * 11 + p.ph) * w,
      ]);
    }
    for (let i = 0; i < N; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        d = Math.hypot(x1 - x0, y1 - y0);
      if (d < 0.4) continue;
      const nx = (-(y1 - y0) / d) * p.wide * 0.5,
        ny = ((x1 - x0) / d) * p.wide * 0.5,
        turn = (j) => Math.cos(j * 0.52 + p.ph + age * 5),
        h0 = 0.22 + 0.78 * Math.abs(turn(i)),
        h1 = 0.22 + 0.78 * Math.abs(turn(i + 1));
      g.fillStyle = turn(i + 0.5) > 0 ? p.c[0] : p.c[1];
      poly(g, [
        [x0 + nx * h0, y0 + ny * h0],
        [x1 + nx * h1, y1 + ny * h1],
        [x1 - nx * h1, y1 - ny * h1],
        [x0 - nx * h0, y0 - ny * h0],
      ]);
      g.globalAlpha = o1;
      g.fill();
    }
  };

  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const p of air) {
      const age = (t - p.at) / 1000;
      if (age <= 0) continue;
      if (p.kind === "silk") {
        silk(p, age, out);
        continue;
      }
      const [x, y] = flight(p, age),
        a = p.ph + p.va * age;
      putAt(g, p.kind === "bell" ? bell : p.spr, x, y, {
        a: p.kind === "bell" ? Math.sin(age * 11 + p.ph) * 0.5 : a,
        sx: p.s * Math.min(1, age * 9),
        o: out,
      });
    }
    for (const q of horns) {
      const come = easeBack(span(t, q.at, q.at + 300)),
        go = smooth(span(t, o.ms - 330, o.ms - 30)),
        since = Math.min(
          ...q.blasts.map((b) => (t >= b ? t - b : Infinity)),
          1e4,
        ),
        kick = Math.exp(-since / 110),
        lift = -0.05 * Math.exp(-since / 260),
        slide = (1 - come + go * 1.2) * -L * 1.05 - kick * L * 0.03;
      g.save();
      if (q.side < 0) {
        g.translate(W, 0);
        g.scale(-1, 1);
      }
      g.translate(q.x * W, q.y * H);
      g.rotate(q.a + lift);
      g.scale(q.z, q.z);
      g.translate(slide, 0);
      // The sound going out of it.
      if (since < 420) {
        g.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const u = since / 420 - i * 0.16;
          if (u <= 0 || u >= 1) continue;
          g.globalAlpha = (1 - u) * 0.55 * out;
          g.strokeStyle = "#fff2cf";
          g.lineWidth = H * 0.004;
          g.beginPath();
          g.arc(L * 0.93, 0, L * (0.12 + 0.3 * u), -0.62, 0.62);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      // The banner hangs straight down whatever way the trumpet points, and it flaps.
      const N = 12,
        fl = q.flag;
      for (let i = 0; i < N; i++) {
        const u = i / N,
          x = L * 0.26 + u * bw;
        g.save();
        g.translate(x, L * 0.074);
        g.transform(
          1,
          0,
          Math.tan(clamp(q.a + lift, -0.9, 0.9)) * 0.55,
          1,
          0,
          0,
        );
        const wave = Math.sin(t / 70 + u * 5) * (0.03 + 0.05 * kick);
        g.scale(1, 1 + wave);
        g.drawImage(
          fl.cv,
          u * fl.cv.width,
          0,
          fl.cv.width / N,
          fl.cv.height,
          0,
          0,
          bw / N + 0.6,
          fl.h,
        );
        g.fillStyle = `rgba(30,14,4,${0.12 + 0.12 * Math.sin(t / 70 + u * 5 + 1.4)})`;
        g.fillRect(0, 0, bw / N + 0.3, bh * 0.78);
        g.restore();
      }
      g.translate(L, 0);
      g.scale(1 + kick * 0.02, 1 + kick * 0.09);
      g.translate(-L, 0);
      put(g, horn, 0, 0);
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
