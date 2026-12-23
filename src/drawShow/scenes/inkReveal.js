// After the watercolour: the wash runs together round the number and floats off the sheet
// with it, rippling like water. For the colour a loaded brush lays three wet strokes of the
// band colour round the figures, and they bloom into one another as far as the edge of the
// card. The celebration is a stage of wet paper: blots open, drops run, and a fine brush
// writes stars between them.
import {
  clamp,
  easeInOut,
  easeOut,
  put,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import {
  CREAM,
  disc,
  lerp,
  lin,
  pic,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
import { noise, paintHair, paintHandle, paintTooth } from "./ink.js";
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

const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
/**
 * A small picture written to pixel by pixel, one whole number a pixel (alpha first). It is
 * kept in main memory, where writing it every frame costs next to nothing.
 */
const grid = (nx, ny) => {
  const cv = document.createElement("canvas");
  cv.width = nx;
  cv.height = ny;
  const g = cv.getContext("2d", { willReadFrequently: true }),
    img = g.createImageData(nx, ny);
  return {
    cv,
    px: new Uint32Array(img.data.buffer),
    lay: () => g.putImageData(img, 0, 0),
  };
};
/** at(age) for ages from 0 to `to`, looked up by whole steps instead of worked out. */
const table = (to, at) => {
  const N = 255,
    all = Uint32Array.from({ length: N + 1 }, (_, i) => at((i / N) * to));
  return (age) => (age <= 0 ? 0 : all[age >= to ? N : ((age / to) * N) | 0]);
};
const alpha = (a) => Math.round(clamp(a, 0, 1) * 255) * 2 ** 24;

/** A drop of paint, r its half width, wet and lit from the upper left. */
const paintDrop = (r, [cr, cg, cb], k) =>
  pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (g) => {
    const c = (q, a) =>
      `rgba(${[cr, cg, cb].map((v) => Math.round(clamp(v * q, 0, 255))).join()},${a})`;
    disc(g, 0, 0, r);
    g.fillStyle = rad(g, -r * 0.25, -r * 0.3, 0, 0, 0, r, [
      [0, c(1.25, 0.9)],
      [0.7, c(1, 0.95)],
      [0.92, c(0.6, 1)],
      [1, c(0.6, 0)],
    ]);
    g.fill();
    g.fillStyle = "rgba(255,255,250,.7)";
    disc(g, -r * 0.35, -r * 0.42, r * 0.22, r * 0.12, -0.7);
    g.fill();
  });

function carry(o) {
  const { card, number, kx, ky, ms, delay = 0 } = o,
    rv = o.finals[0]?.rv;
  travel(o, { peak: 1.1, up: 0.07, turn: -1.4, at: 0.6 });
  if (!rv) return;
  const { u, wash, gathered, paper, layers } = rv,
    { w: WW, h: WH } = wash,
    em = parseFloat(getComputedStyle(number).fontSize),
    px = u / kx,
    py = u / ky,
    side = (WW / 2) * px + 0.1 * em - number.offsetWidth / 2,
    f = field(card, number, {
      pad: {
        l: side / em,
        r: side / em,
        t: ((WH / 2) * py - number.offsetHeight / 2) / em + 0.05,
        b: ((WH / 2) * py - number.offsetHeight / 2) / em + 0.5,
      },
    }),
    { g } = f,
    K = wash.cv.width / WW;
  // The wash with the paper it lies on, but only as far as the wash goes.
  const piece = pic(WW, WH, WW / 2, WH / 2, K, (q) => {
    for (let i = 0; i < 4; i++) put(q, wash, 0, 0);
    q.globalCompositeOperation = "source-in";
    put(q, paper, 0, 0);
    q.globalCompositeOperation = "source-atop";
    put(q, wash, 0, 0);
    q.globalAlpha = 0.9;
    put(q, gathered, 0, 0);
  });
  // How far out every spot is, in parts of the pool that is left at the end.
  const NX = 180,
    NY = 91,
    rough = noise(NX, NY, [
      [22, 1],
      [9, 0.6],
      [4, 0.25],
    ]),
    tw = (f.w / 2 - 0.05 * em) / px,
    th = (f.h / 2 - 0.04 * em) / py,
    far = Float32Array.from({ length: NX * NY }, (_, i) => {
      const x = (((i % NX) + 0.5) / NX - 0.5) * WW,
        y = ((Math.floor(i / NX) + 0.5) / NY - 0.5) * WH;
      return (
        ((x / tw) ** 4 + (y / th) ** 4) ** 0.25 * (1 + (rough[i] - 0.5) * 0.36)
      );
    }),
    most = Math.max(...far) + 0.2,
    left = grid(NX, NY),
    edge = grid(NX, NY);
  // Light moving over the water.
  const glints = Array.from({ length: 9 }, () => ({
    x: rnd(-0.85, 0.85) * tw,
    y: rnd(-0.85, 0.85) * th,
    l: rnd(0.14, 0.34) * tw,
    ph: rnd(0, TAU),
  }));
  const bead = paintDrop(em * 0.05, [38, 92, 84], f.k),
    drips = Array.from({ length: 11 }, (_, i) => ({
      x: ((i + rnd(0.2, 0.8)) / 11 - 0.5) * f.w * 0.92,
      at: ms * rnd(0.16, 0.42),
      s: rnd(0.45, 1.1),
      hang: rnd(90, 190),
    }));
  layers[0].style.opacity = 0;
  layers[1].animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: ms * 0.4,
    delay,
    fill: "forwards",
    easing: "ease-in",
  });
  const draw = (t) => {
    f.wipe();
    g.globalCompositeOperation = "source-over";
    g.save();
    g.scale(px, py);
    if (!t) {
      put(g, piece, 0, 0);
      return g.restore();
    }
    const R = lerp(most, 0.95, smooth(span(t, 0, ms * 0.72)) ** 0.6),
      // It never quite comes to rest.
      swell =
        ((0.026 * Math.sin(Math.PI * span(t, 0, ms)) ** 0.8 +
          0.006 * span(t, 0, ms)) *
          em) /
        px,
      sway = (y) =>
        swell *
        (Math.sin(y * 0.032 + t / 85) + 0.5 * Math.sin(y * 0.072 - t / 60));
    // In rows, each a little to the side: seen through moving water.
    const rows = 90,
      k = piece.cv.height / WH,
      hh = WH / rows;
    for (let i = 0; i < rows; i++) {
      const y = -WH / 2 + i * hh;
      if (Math.abs(y) > th * R * 1.3 + 12) continue;
      g.drawImage(
        piece.cv,
        0,
        i * hh * k,
        piece.cv.width,
        hh * k,
        -WW / 2 + sway(y),
        y,
        WW,
        hh + 0.6 / py,
      );
    }
    for (let i = 0, y = 0; y < NY; y++) {
      const shift = sway((y / NY - 0.5) * WH) / tw;
      for (let x = 0; x < NX; x++, i++) {
        const d = R - far[i] + (x < NX / 2 ? -shift : shift);
        left.px[i] = alpha(d * 24);
        // Paint gathers in a dark line where the water draws back.
        edge.px[i] =
          alpha(d < 0.09 ? 0.62 - Math.abs(d - 0.03) * 7 : 0) + 0x2c3a10;
      }
    }
    left.lay();
    edge.lay();
    g.globalCompositeOperation = "destination-in";
    g.drawImage(left.cv, -WW / 2, -WH / 2, WW, WH);
    g.globalCompositeOperation = "source-atop";
    g.drawImage(edge.cv, -WW / 2, -WH / 2, WW, WH);
    g.lineCap = "round";
    g.strokeStyle = "#eef8f2";
    for (const c of glints) {
      const go = t / 210 + c.ph,
        bend = Math.sin(go * 1.3) * 16;
      g.globalAlpha = Math.max(0, Math.sin(go)) * 0.34 * span(t, 40, 260);
      g.lineWidth = 3 + 2 * Math.sin(go * 0.7);
      g.beginPath();
      g.moveTo(c.x - c.l / 2, c.y);
      g.bezierCurveTo(
        c.x - c.l * 0.2,
        c.y - bend,
        c.x + c.l * 0.2,
        c.y + bend,
        c.x + c.l / 2,
        c.y + bend * 0.3,
      );
      g.stroke();
    }
    g.restore();
    // What drips off comes out from under it.
    g.globalCompositeOperation = "destination-over";
    for (const d of drips) {
      const a = t - d.at;
      if (a < 0) continue;
      const hang = easeOut(span(a, 0, d.hang)),
        fall = Math.max(0, a - d.hang) / 1000,
        y = f.h * 0.46 + em * (0.07 * hang + 3.4 * fall * fall);
      if (fall > 0.42) continue;
      putAt(g, bead, d.x, y, {
        sx: d.s * hang * (1 - fall),
        sy: d.s * hang * (1 + fall * 2.4),
        o: 1 - span(fall, 0.26, 0.42),
      });
    }
  };
  f.cv.rig = true;
  draw(0);
  frames(f.cv, ms + delay + 900, (t) => draw(Math.max(0.01, t - delay)));
}
/** The sheet, without its picture, sinks away. */
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1, easing: "cubic-bezier(.4,0,.8,.6)" },
      { transform: "translateY(9%) rotate(.8deg)", opacity: 1, offset: 0.42 },
      { transform: "translateY(34%) rotate(2.4deg)", opacity: 0, offset: 0.86 },
      { transform: "translateY(34%) rotate(2.4deg)", opacity: 0 },
    ],
    { duration: ms, fill: "forwards" },
  );

/** The dried wash, exactly the card: uneven, with the tooth of the paper in it. */
function paintWash(w, h, corner, em, band, k) {
  const cell = 3.2,
    nx = Math.ceil(w / cell),
    ny = Math.ceil(h / cell),
    lie = noise(nx, ny, [
      [35, 1],
      [13, 0.8],
      [5, 0.4],
    ]),
    warp = noise(nx, ny, [
      [28, 1],
      [9, 0.5],
    ]),
    c = rgbOf(band),
    s = sheet(nx, ny, 1),
    img = s.g.createImageData(nx, ny);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x,
        v = y / ny + (warp[i] - 0.5) * 0.17,
        // The line where one stroke ran into the next.
        seam = Math.max(
          0,
          1 - Math.min(Math.abs(v - 0.345), Math.abs(v - 0.655)) / 0.016,
        ),
        thin = clamp((lie[i] - 0.3) * 1.9, 0, 1),
        light = lerp(0.84, 1.03, thin) * (1 - 0.13 * seam),
        pale = 0.2 * thin * thin;
      for (let q = 0; q < 3; q++)
        img.data[i * 4 + q] = lerp(c[q] * light, [255, 240, 208][q], pale);
      img.data[i * 4 + 3] = 255;
    }
  s.g.putImageData(img, 0, 0);
  return pic(w, h, w / 2, h / 2, k, (g) => {
    cardPath(g, w, h, corner);
    g.save();
    g.clip();
    g.imageSmoothingQuality = "high";
    g.drawImage(s.cv, -w / 2, -h / 2, w, h);
    g.globalAlpha = 0.24;
    g.fillStyle = g.createPattern(paintTooth(), "repeat");
    g.fillRect(-w / 2, -h / 2, w, h);
    g.globalAlpha = 1;
    for (const [lw, a] of [
      [0.09, 0.12],
      [0.035, 0.32],
    ]) {
      cardPath(g, w, h, corner);
      g.lineWidth = em * lw;
      g.strokeStyle = tone(band, -0.55, a);
      g.stroke();
    }
    g.restore();
  });
}

const IN = 100, // the brush touches down
  STROKE = 205,
  TURN = 45,
  WET = 1010; // all of it has run together
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  number.style.setProperty("--look-color", CREAM);
  const old = [...card.querySelectorAll("canvas.cx")].find((c) => c.rig),
    f = field(card, number, { pad: 0.1 }),
    over = field(card, number, {
      pad: { l: 0.7, r: 2.6, t: 3, b: 0.6 },
      front: true,
    }),
    { g, w, h, em, corner } = f,
    m = em * 0.0064,
    laid = paintWash(w, h, corner, em, band, f.k),
    handle = paintHandle(m * over.k),
    hair = paintHair(m * over.k, [tone(band, -0.2), band, tone(band, -0.35)]),
    bead = paintDrop(em * 0.045, rgbOf(band), over.k),
    rows = [-0.32, 0, 0.32],
    edgeX = w / 2 - 0.12 * em,
    begins = (i) => IN + i * (STROKE + TURN);
  // When the wet gets to every spot: with the brush in the middle of a stroke, later where
  // the paint runs out from it, last of all along the edge of the card.
  const cell = 4,
    nx = Math.ceil(w / cell),
    ny = Math.ceil(h / cell),
    ragged = noise(nx, ny, [
      [15, 1],
      [6, 0.7],
      [3, 0.35],
    ]),
    when = new Float32Array(nx * ny);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x,
        X = (x + 0.5) * cell - w / 2,
        Y = (y + 0.5) * cell - h / 2 + (ragged[i] - 0.5) * 0.34 * em;
      let at = 1e9;
      rows.forEach((r, n) => {
        const along = (n % 2 ? -X : X) / (edgeX * 2) + 0.5,
          past = Math.max(0, Math.abs(X) - edgeX) / em,
          off = Math.abs(Y - r * h) / (0.2 * h);
        at = Math.min(
          at,
          begins(n) +
            clamp(along, 0, 1) * STROKE +
            Math.max(0, off - 0.72) ** 1.4 * 560 +
            past * 900 * ragged[i],
        );
      });
      const rim =
        Math.min(
          w / 2 - Math.abs(X),
          h / 2 - Math.abs((y + 0.5) * cell - h / 2),
        ) / em;
      at += Math.max(0, 1 - rim / 0.1) * ragged[i] * 330;
      // Hairs that ran dry leave streaks, which fill last.
      at += Math.max(0, ragged[(y * nx + (x >> 3)) % (nx * ny)] - 0.62) * 480;
      when[i] = Math.min(at, WET - 110);
    }
  const reach = grid(nx, ny),
    wet = grid(nx, ny),
    dark = rgbOf(band).map((c) => Math.round(c * 0.45)),
    line = dark[0] + dark[1] * 256 + dark[2] * 65536,
    drops = [0, 1].flatMap((n) =>
      Array.from({ length: 9 }, () => ({
        at: begins(n) + STROKE * rnd(0.85, 1.05),
        x: (n % 2 ? -1 : 1) * edgeX,
        y: rows[n] * h,
        vx: (n % 2 ? -1 : 1) * rnd(0.5, 2.4) * em,
        vy: -rnd(-0.4, 1.5) * em,
        s: rnd(0.3, 1.1),
      })),
    );
  const soaks = table(110, (a) => alpha(a / 46)),
    // Dark where it is just arriving, then a wet shine.
    shines = table(374, (a) =>
      a < 110
        ? alpha(Math.sin((a / 110) * Math.PI) * 0.5) + line
        : alpha(Math.sin(((a - 110) / 264) * Math.PI) * 0.2) + 0xe6f6ff,
    );
  const paint = (t) => {
    for (let i = 0; i < when.length; i++) {
      const a = t - when[i];
      reach.px[i] = soaks(a);
      wet.px[i] = shines(a);
    }
    reach.lay();
    wet.lay();
    f.wipe();
    g.globalCompositeOperation = "source-over";
    g.drawImage(reach.cv, -w / 2, -h / 2, nx * cell, ny * cell);
    g.globalCompositeOperation = "source-in";
    put(g, laid, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.drawImage(wet.cv, -w / 2, -h / 2, nx * cell, ny * cell);
    g.globalCompositeOperation = "source-over";
  };
  /** Where the tip of the brush is, how high over the paper and how hard it is pressed. */
  const last = begins(2) + STROKE;
  const tip = (t) => {
    if (t < IN) {
      const q = easeOut(span(t, 0, IN));
      return [
        lerp(-edgeX - 0.5 * em, -edgeX, q),
        rows[0] * h - (1 - q) * 1.5 * em,
        1 - q,
        q,
      ];
    }
    if (t > last) {
      const q = span(t, last, last + 200) ** 1.6;
      return [
        edgeX + q * 2.6 * em,
        rows[2] * h - q * 2.6 * em,
        q,
        1 - Math.min(1, q * 5),
      ];
    }
    const n = Math.min(2, Math.floor((t - IN) / (STROKE + TURN))),
      q = span(t, begins(n), begins(n) + STROKE),
      turn = smooth(span(t, begins(n) + STROKE, begins(n) + STROKE + TURN)),
      s = n % 2 ? -1 : 1;
    return [
      s * lerp(-edgeX, edgeX, q),
      lerp(rows[n], rows[Math.min(2, n + 1)], turn) * h +
        Math.sin(q * 9 + n) * 0.015 * em,
      0,
      1,
    ];
  };
  const brush = (t) => {
    const b = over.g;
    over.wipe();
    for (const d of drops) {
      const a = (t - d.at) / 1000;
      if (a <= 0 || a > 0.45) continue;
      putAt(b, bead, d.x + d.vx * a, d.y + d.vy * a + 3.6 * em * a * a, {
        sx: d.s * (1 - a),
        o: 1 - span(a, 0.28, 0.45),
      });
    }
    if (t > last + 200) return;
    const [x, y, high, press] = tip(t),
      [x1] = tip(t + 16),
      drag = clamp((x1 - x) / em / 0.25, -1, 1) * press,
      give = 1 - 0.24 * press;
    b.save();
    b.globalAlpha = 1 - span(t, last + 130, last + 200);
    b.translate(x, y);
    b.scale(m, m);
    b.rotate(0.62 + drag * 0.13 + high * 0.12);
    b.translate(0, -112 * give);
    put(b, handle, 0, 0);
    // The hair trails behind the way it goes.
    b.rotate(drag * 0.3);
    b.scale(1 + 0.42 * press, give);
    put(b, hair, 0, 0);
    b.restore();
  };
  old?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], {
    duration: WET - 120,
    fill: "forwards",
  });
  const whole = frames(f.cv, WET, (t) => {
    paint(t);
    brush(t);
  });
  await new Promise((r) => setTimeout(r, WET - 20));
  await settle(layer, 260);
  await whole;
  for (const e of [f.cv, over.cv, old]) e?.remove();
}

/* ---------- wet paper all over ---------- */

/**
 * Blots over the whole stage, laid out on a grid of small cells: their picture, and when
 * the wet gets to every cell.
 */
function mixBlots(W, H, blots, cell) {
  const nx = Math.ceil(W / cell),
    ny = Math.ceil(H / cell),
    warp = [0, 1].map(() =>
      noise(nx, ny, [
        [25, 1],
        [10, 0.5],
      ]),
    ),
    pic0 = sheet(nx, ny, 1),
    img = pic0.g.createImageData(nx, ny),
    when = new Float32Array(nx * ny).fill(Infinity),
    seen = new Float32Array(nx * ny).fill(9);
  for (const b of blots) {
    const R = b.r * 1.7,
      x0 = Math.max(0, Math.floor((b.x - R) / cell)),
      x1 = Math.min(nx - 1, Math.ceil((b.x + R) / cell)),
      y0 = Math.max(0, Math.floor((b.y - R) / cell)),
      y1 = Math.min(ny - 1, Math.ceil((b.y + R) / cell));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = y * nx + x,
          X = x * cell - b.x + (warp[0][i] - 0.5) * b.r * 1.05,
          Y = y * cell - b.y + (warp[1][i] - 0.5) * b.r * 1.05,
          d = Math.hypot(X, Y) / b.r;
        if (d > 1.02 || d > seen[i]) continue;
        const lie = warp[1][i] * 0.6 + warp[0][i] * 0.4,
          rim = clamp((d - 0.8) / 0.18, 0, 1) ** 2,
          // A cauliflower inside: a second, fainter tide line.
          tide = Math.max(
            0,
            1 - Math.abs(d - 0.52 - (lie - 0.5) * 0.4) / 0.045,
          ),
          light =
            lerp(0.9, 1.22, lie) *
            lerp(1.12, 1, clamp(d * 1.6, 0, 1)) *
            (1 - 0.3 * rim - 0.13 * tide),
          fade = seen[i] < 1 ? clamp((seen[i] - d) / 0.12, 0, 1) : 1,
          a =
            clamp((1.02 - d) / 0.05, 0, 1) *
            lerp(0.95, 0.34, clamp((lie - 0.2) * 1.5, 0, 1)) *
            (1 + 0.3 * rim);
        const j = i * 4,
          was = img.data[j + 3] / 255;
        for (let q = 0; q < 3; q++)
          img.data[j + q] = lerp(
            img.data[j + q],
            b.c[q] * light,
            was ? fade : 1,
          );
        img.data[j + 3] = Math.max(was, a) * 255;
        when[i] = Math.min(when[i], b.at + d ** 1.6 * b.ms);
        seen[i] = d;
      }
  }
  pic0.g.putImageData(img, 0, 0);
  return { cv: pic0.cv, when, nx, ny };
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    palette = [
      ...bands.map(rgbOf),
      [122, 164, 150],
      ...bands.map((b) =>
        rgbOf(b).map((v, i) => lerp(v, [255, 240, 205][i], 0.42)),
      ),
      [104, 136, 158],
      [226, 203, 152],
    ];
  // Round the stage, one after another; what falls behind a card is only seen at its edge.
  const n = 15,
    blots = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + rnd(-0.12, 0.12),
        out = i % 3 === 1 ? 0.78 : 1;
      return {
        x: W / 2 + Math.cos(a) * W * 0.44 * out,
        y: H / 2 + Math.sin(a) * H * 0.42 * (out + 0.02),
        r: H * (i % 3 === 1 ? rnd(0.055, 0.08) : rnd(0.095, 0.14)),
        at: 90 + ((i * 7) % n) * 48,
        ms: rnd(420, 640),
        c: palette[i % palette.length],
      };
    }),
    cell = Math.max(2.4, H / 225),
    wash = mixBlots(W, H, blots, cell),
    { nx, ny, when } = wash,
    reach = grid(nx, ny),
    front = grid(nx, ny),
    soaks = table(90, (a) => alpha(a / 50)),
    shines = table(216, (a) =>
      a >= 215 ? 0 : alpha(Math.sin((a / 216) * Math.PI) * 0.34) + 0xe8f8ff,
    ),
    tooth = g.createPattern(paintTooth(), "repeat"),
    beads = palette.map((c) => paintDrop(H * 0.011, c, k));
  const runs = blots
    .filter((b, i) => i % 2 === 0 || b.y < H * 0.4)
    .map((b) => ({
      x: b.x + rnd(-0.4, 0.4) * b.r,
      y: b.y + b.r * 0.5,
      at: b.at + b.ms * 0.8,
      go: H * rnd(0.16, 0.42),
      c: b.c,
      bead: beads[palette.indexOf(b.c)],
      ph: rnd(0, TAU),
      s: rnd(0.75, 1.25),
    }));
  const splash = blots.flatMap((b) =>
    Array.from({ length: 7 }, () => {
      const a = rnd(0, TAU),
        v = rnd(0.6, 1.7);
      return {
        x: b.x,
        y: b.y,
        at: b.at,
        vx: Math.cos(a) * v * b.r * 2.4,
        vy: Math.sin(a) * v * b.r * 2.4,
        s: rnd(0.25, 0.75),
        bead: beads[palette.indexOf(b.c)],
      };
    }),
  );
  // Stars written in one go of a pointed brush, thick and thin.
  const stars = Array.from({ length: 13 }, (_, i) => {
    const a = ((i + 0.5) / 13) * TAU + rnd(-0.15, 0.15),
      out = i % 2 ? 0.8 : 1;
    return {
      x: W / 2 + Math.cos(a) * W * 0.42 * out,
      y: H / 2 + Math.sin(a) * H * 0.4,
      r: H * rnd(0.032, 0.062),
      a: rnd(-0.25, 0.25),
      at: 330 + ((i * 5) % 13) * 78,
      c: i % 3 === 1 ? "#f0d598" : "#fff6e0",
      jog: Array.from({ length: 6 }, () => rnd(-0.09, 0.09)),
    };
  });
  const write = (q, p) => {
    const at = (i) => {
      const a = q.a - TAU / 4 + i * TAU * 0.4;
      return [
        q.x + Math.cos(a + q.jog[i]) * q.r * (1 + q.jog[i]),
        q.y + Math.sin(a + q.jog[i]) * q.r * (1 + q.jog[i]),
      ];
    };
    g.fillStyle = q.c;
    const N = 14;
    for (let i = 0; i < 5; i++) {
      const go = clamp(p * 5 - i, 0, 1);
      if (!go) return;
      const [x0, y0] = at(i),
        [x1, y1] = at(i + 1),
        len = Math.hypot(x1 - x0, y1 - y0),
        ux = (x1 - x0) / len,
        uy = (y1 - y0) / len,
        A = [],
        B = [];
      for (let j = 0; j <= N; j++) {
        const v = (j / N) * go,
          thick =
            q.r *
            (0.02 +
              0.1 * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.08)) ** 1.4),
          bow = Math.sin(Math.PI * v) * q.r * 0.07,
          x = x0 + ux * len * v - uy * bow,
          y = y0 + uy * len * v + ux * bow;
        A.push([x - uy * thick, y + ux * thick]);
        B.push([x + uy * thick, y - ux * thick]);
      }
      g.beginPath();
      for (const [x, y] of A.concat(B.reverse())) g.lineTo(x, y);
      g.fill();
    }
  };
  const grown = Math.max(...when.filter(Number.isFinite)) + 260;
  const lay = (cv) => g.drawImage(cv, 0, 0, nx * cell, ny * cell);
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    if (t < grown) {
      for (let i = 0; i < when.length; i++) {
        const a = t - when[i];
        if (a <= 0) continue;
        reach.px[i] = soaks(a);
        front.px[i] = shines(a);
      }
      reach.lay();
      front.lay();
    }
    // The wash as far as it has run, on a stage still clean.
    g.globalAlpha = out;
    lay(reach.cv);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-in";
    lay(wash.cv);
    g.globalCompositeOperation = "source-atop";
    if (t < grown) lay(front.cv);
    g.globalAlpha = 0.3;
    g.fillStyle = tooth;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = out;
    for (const b of blots) {
      // The drop that makes it, just before it lands.
      const q = span(t, b.at - 90, b.at);
      if (q > 0 && q < 1)
        putAt(g, beads[palette.indexOf(b.c)], b.x, b.y - (1 - q) * H * 0.12, {
          sx: 1.5,
          sy: 2.1,
          o: q,
        });
    }
    for (const p of splash) {
      const a = (t - p.at) / 1000;
      if (a <= 0) continue;
      const q = easeOut(span(a, 0, 0.32));
      putAt(g, p.bead, p.x + p.vx * q * 0.5, p.y + p.vy * q * 0.5, {
        sx: p.s * Math.min(1, a * 14),
      });
    }
    for (const r of runs) {
      const q = easeInOut(span(t, r.at, r.at + 820));
      if (!q) continue;
      const y1 = r.y + r.go * q,
        x = (y) => r.x + Math.sin(y / (H * 0.045) + r.ph) * H * 0.004,
        wide = H * 0.0062 * r.s;
      g.fillStyle = lin(g, 0, r.y, 0, y1, [
        [0, `rgba(${r.c.map(Math.round).join()},.12)`],
        [1, `rgba(${r.c.map(Math.round).join()},.8)`],
      ]);
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const y = lerp(r.y, y1, i / 14);
        g.lineTo(x(y) - wide * (0.5 + 0.5 * (i / 14)), y);
      }
      for (let i = 14; i >= 0; i--) {
        const y = lerp(r.y, y1, i / 14);
        g.lineTo(x(y) + wide * (0.5 + 0.5 * (i / 14)), y);
      }
      g.fill();
      putAt(g, r.bead, x(y1), y1, { sx: r.s * 0.85, sy: r.s * 1.15 });
    }
    for (const q of stars) {
      const p = span(t, q.at, q.at + 300);
      if (p) write(q, p);
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
