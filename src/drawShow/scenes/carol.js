// A page of carol music: the old sheet rolls open, the notes of "Silent Night" hop along the
// staff, whose lines ring like strings, then leap off in groups and run together into the
// figures. Drawn on a board of 1404 x 785, x from its middle.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import {
  disc,
  grain,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const INK = "#143a2f",
  SEPIA = "#6f5836",
  PAGE = { w: 1090, h: 540, y: 420 },
  // The staff: its middle line on the page and its ends; GAP is the space between its lines.
  MID = -26,
  LEFT = -500,
  RIGHT = 500;
export const GAP = 27;

// The melody: its step above the bottom line, its length in beats, its syllable; | ends a bar.
const TUNE =
  "2:1.5:Si-  3:.5:  2:1:lent | 0:3:night, | 2:1.5:Ho-  3:.5:  2:1:ly | 0:3:night, | 6:2:All 6:1:is | 4:3:calm, | 5:2:All 5:1:is | 2:3:bright.";

/** Lays the tune out along the staff: the notes and where the bars end. */
function engrave() {
  const notes = [],
    bars = [];
  let x = 0;
  for (const w of TUNE.split(/\s+/)) {
    if (w === "|") {
      bars.push(x + 0.02);
      x += 0.5;
      continue;
    }
    const [step, beats, word] = w.split(":");
    notes.push({ x, step: +step, beats: +beats, word });
    x += 0.82 + 0.16 * Math.sqrt(+beats) + (+beats === 1.5 ? 0.22 : 0);
  }
  const at = (q) => -372 + (q / (x + 0.1)) * (RIGHT - 14 + 372);
  for (const n of notes) {
    n.x = at(n.x) + 16;
    n.y = MID + GAP * (2 - n.step / 2);
    n.up = n.step < 4;
  }
  return { notes, bars: bars.map(at) };
}

/** A pen stroke through points [x, y, width], smooth between them. */
function penStroke(g, pts, s) {
  const at = (i) => pts[clamp(i, 0, pts.length - 1)],
    left = [],
    right = [];
  const curve = (a, b, c, d, t) =>
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t ** 3);
  const line = [];
  for (let i = 0; i < pts.length - 1; i++)
    for (let j = 0; j < 12; j++)
      line.push(
        [0, 1, 2].map((m) =>
          curve(at(i - 1)[m], at(i)[m], at(i + 1)[m], at(i + 2)[m], j / 12),
        ),
      );
  line.forEach(([x, y, w], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)],
      [bx, by] = line[Math.min(line.length - 1, i + 1)],
      l = Math.hypot(bx - ax, by - ay) || 1,
      nx = (-(by - ay) / l) * w * 0.5,
      ny = ((bx - ax) / l) * w * 0.5;
    left.push([(x + nx) * s, (y + ny) * s]);
    right.unshift([(x - nx) * s, (y - ny) * s]);
  });
  g.beginPath();
  [...left, ...right].forEach(([x, y], i) =>
    i ? g.lineTo(x, y) : g.moveTo(x, y),
  );
  g.closePath();
  g.fill("nonzero");
}
/** The treble clef, curled round the line at y, for lines GAP apart. */
export function clef(g, x, y, ink = INK) {
  g.save();
  g.translate(x, y);
  g.fillStyle = ink;
  penStroke(
    g,
    [
      [0.12, 0.62, 0.1],
      [-0.5, 0.36, 0.2],
      [-0.58, -0.36, 0.3],
      [0.1, -0.9, 0.36],
      [0.95, -0.42, 0.4],
      [1.02, 0.5, 0.34],
      [0.15, 1.04, 0.2],
      [-1.02, 0.78, 0.38],
      [-1.62, -0.3, 0.54],
      [-1.22, -1.5, 0.5],
      [-0.3, -2.55, 0.36],
      [0.5, -3.5, 0.34],
      [0.72, -4.5, 0.3],
      [0.38, -5.05, 0.14],
      [-0.1, -4.6, 0.3],
      [-0.24, -3.6, 0.28],
      [0.02, -1.7, 0.17],
      [0.36, 0.6, 0.17],
      [0.58, 2.1, 0.18],
      [0.32, 3.0, 0.2],
      [-0.36, 3.12, 0.16],
      [-0.72, 2.7, 0.14],
    ],
    GAP,
  );
  disc(g, -0.52 * GAP, 2.62 * GAP, 0.36 * GAP);
  g.fill();
  g.restore();
}

const paintPage = (notes, k) =>
  pic(PAGE.w + 90, PAGE.h + 90, PAGE.w / 2 + 40, PAGE.h / 2 + 35, k, (g) => {
    const { w, h } = PAGE,
      X = -w / 2,
      Y = -h / 2;
    // The outline, a little worn, with its lower right corner turned up.
    const CUT = 96;
    const outline = new Path2D();
    outline.moveTo(X, Y);
    for (const [x0, y0, x1, y1] of [
      [X, Y, -X, Y],
      [-X, Y, -X, -Y - CUT * 0.72],
      [-X - CUT, -Y, X, -Y],
      [X, -Y, X, Y],
    ]) {
      outline.lineTo(x0, y0);
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 26);
      for (let i = 1; i < n; i++)
        outline.lineTo(
          lerp(x0, x1, i / n) + rnd(-1.1, 1.1),
          lerp(y0, y1, i / n) + rnd(-1.1, 1.1),
        );
      outline.lineTo(x1, y1);
    }
    outline.closePath();
    g.save();
    g.shadowColor = "rgba(3,18,14,.55)";
    g.shadowBlur = 26 * k;
    g.shadowOffsetX = 8 * k;
    g.shadowOffsetY = 15 * k;
    g.fillStyle = "#f2e6c8";
    g.fill(outline);
    g.restore();
    g.save();
    g.clip(outline);
    g.fillStyle = rad(g, -90, -70, 60, 0, 0, w * 0.6, [
      [0, "#fbf4e0"],
      [0.6, "#f4e9cd"],
      [0.88, "#e6d4ab"],
      [1, "#cfb684"],
    ]);
    g.fillRect(X, Y, w, h);
    // Age: soft stains, foxing, a crease down the middle.
    for (let i = 0; i < 16; i++) {
      const x = pick([X, -X]) * rnd(0.6, 1.05),
        y = rnd(Y, -Y),
        r = rnd(20, 80);
      g.fillStyle = rad(g, x, y, 0, x, y, r, [
        [0, "rgba(150,112,56,.09)"],
        [0.8, "rgba(150,112,56,.055)"],
        [1, "rgba(150,112,56,0)"],
      ]);
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    grain(g, X, Y, w, h, 3200, "#7a5a2a26", "#ffffff55");
    for (const [x, c] of [
      [-2, "rgba(90,64,26,.16)"],
      [2, "rgba(255,255,255,.4)"],
    ]) {
      g.fillStyle = lin(g, x - 5, 0, x + 5, 0, [
        [0, c.replace(/[\d.]+\)$/, "0)")],
        [0.5, c],
        [1, c.replace(/[\d.]+\)$/, "0)")],
      ]);
      g.fillRect(x - 5, Y, 10, h);
    }
    // The page does not lie quite flat.
    g.fillStyle = lin(g, X, 0, -X, 0, [
      [0, "rgba(70,48,16,.34)"],
      [0.035, "rgba(255,255,255,.34)"],
      [0.12, "rgba(255,255,255,0)"],
      [0.3, "rgba(90,64,26,.05)"],
      [0.42, "rgba(255,255,255,.12)"],
      [0.72, "rgba(90,64,26,.06)"],
      [0.9, "rgba(255,255,255,.2)"],
      [1, "rgba(70,48,16,.22)"],
    ]);
    g.fillRect(X, Y, w, h);
    g.restore();

    // What is engraved on it, but for the lines and the notes.
    g.fillStyle = INK;
    g.textAlign = "center";
    g.font = '600 62px "Dancing Script", cursive';
    g.fillText("Silent Night", 0, Y + 88);
    g.font = '600 25px "Dancing Script", cursive';
    g.fillStyle = SEPIA;
    g.textAlign = "right";
    g.fillText("Franz Gruber", RIGHT - 4, Y + 104);
    g.textAlign = "left";
    g.fillText("Tenderly", LEFT + 4, Y + 104);
    clef(g, LEFT + 60, MID + GAP);
    g.textAlign = "center";
    g.fillStyle = "#3f4a35";
    g.font = '600 29px "Dancing Script", cursive';
    for (const n of notes) g.fillText(n.word, n.x, MID + GAP * 5.55);
    g.fillStyle = INK;
    g.fillRect(LEFT - 1, MID - GAP * 2, 2.4, GAP * 4);
    g.fillRect(RIGHT - 13, MID - GAP * 2, 2, GAP * 4);
    g.fillRect(RIGHT - 7, MID - GAP * 2, 7, GAP * 4);
    // A tailpiece: fir and berries between two pen flourishes.
    for (const m of [-1, 1]) {
      g.save();
      g.translate(0, 206);
      g.scale(m, 1);
      g.fillStyle = "#a88a50";
      penStroke(
        g,
        [
          [1.5, 0.1, 0.03],
          [3, -0.55, 0.13],
          [4.7, 0.1, 0.14],
          [6.2, 0.45, 0.07],
          [7.2, 0, 0.1],
          [6.9, -0.6, 0.1],
          [6.3, -0.35, 0.05],
          [6.5, 0.05, 0.03],
        ],
        GAP,
      );
      fir(g, 4, 0, 50, -0.18);
      fir(g, 4, 3, 40, 0.42);
      g.restore();
    }
    for (const [x, y] of [
      [-8, 205],
      [8, 207],
      [0, 195],
    ])
      berry(g, x, y, 7.5);

    // The turned corner: its shadow, and the back of the paper rolled over the edge.
    const cx = -X,
      cy = -Y;
    g.save();
    g.beginPath();
    g.moveTo(cx, cy - CUT * 0.72);
    g.quadraticCurveTo(cx - CUT * 0.42, cy - CUT * 0.42, cx - CUT, cy);
    g.quadraticCurveTo(
      cx - CUT * 0.86,
      cy - CUT * 0.62,
      cx - CUT * 0.62,
      cy - CUT * 0.94,
    );
    g.quadraticCurveTo(cx - CUT * 0.3, cy - CUT * 0.72, cx, cy - CUT * 0.72);
    g.shadowColor = "rgba(50,34,8,.6)";
    g.shadowBlur = 14 * k;
    g.shadowOffsetX = -5 * k;
    g.shadowOffsetY = -3 * k;
    g.fillStyle = lin(
      g,
      cx - CUT * 0.8,
      cy - CUT * 0.8,
      cx - CUT * 0.3,
      cy - CUT * 0.3,
      [
        [0, "#c9ae78"],
        [0.35, "#fdf6e2"],
        [0.7, "#e2cd9d"],
        [1, "#9c7f49"],
      ],
    );
    g.fill();
    g.restore();
  });

/** The part of the sheet still rolled up, 2 x 100 wide, seen from its back. */
const paintRoll = (k) =>
  pic(260, PAGE.h + 40, 130, PAGE.h / 2 + 20, k, (g) => {
    const h = PAGE.h + 10;
    g.fillStyle = lin(g, -130, 0, -40, 0, [
      [0, "rgba(50,34,8,0)"],
      [1, "rgba(50,34,8,.5)"],
    ]);
    g.fillRect(-130, -PAGE.h / 2, 90, PAGE.h);
    g.fillStyle = lin(g, -46, 0, 46, 0, [
      [0, "#8d7142"],
      [0.18, "#d8c28f"],
      [0.38, "#fdf5df"],
      [0.62, "#dcc797"],
      [1, "#7c6236"],
    ]);
    g.beginPath();
    g.moveTo(-46, -h / 2);
    g.quadraticCurveTo(0, -h / 2 - 14, 46, -h / 2);
    g.lineTo(46, h / 2);
    g.quadraticCurveTo(0, h / 2 + 14, -46, h / 2);
    g.fill();
    g.strokeStyle = "rgba(80,56,20,.5)";
    g.lineWidth = 1.4;
    for (const r of [34, 20, 8]) {
      g.beginPath();
      g.ellipse(0, h / 2 + 1, r, r * 0.14, 0, 0, TAU);
      g.stroke();
    }
  });

const paintHead = (open, k) =>
  pic(56, 46, 28, 23, k, (g) => {
    g.fillStyle = INK;
    disc(g, 0, 0, GAP * 0.66, GAP * 0.47, -0.36);
    if (open) g.ellipse(0, 0, GAP * 0.5, GAP * 0.23, -0.62, 0, TAU);
    g.fill("evenodd");
    if (open) return;
    g.fillStyle = "rgba(200,230,214,.3)";
    disc(g, -5, -5, 6, 2.4, -0.4);
    g.fill();
  });

/** How long the page takes to roll up after the draw. */
export const ROLL_MS = 560;

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  // Between the question line, about 105 px down on any stage, and the foot of the stage.
  const u = Math.min(W / 1404, H / 785, (H * 0.95 - 105) / 590),
    K = k * u,
    top = H * 0.94 - 738 * u,
    size = Math.min(c.fit(W) * 1.12, 258 * u, (700 * u) / (c.len * 0.66)),
    S = size / u,
    cell = S * 0.635,
    tall = S * 0.86;
  const back = live();
  // The figures as they will stay; each shows once its ink has run together.
  const num = number(
    c,
    root,
    W / 2,
    top + (PAGE.y + MID) * u,
    size,
    `color:${INK};text-shadow:none`,
  );
  num.textContent = "";
  const figures = c.digits.map((d) => {
    const e = c.el("span", "", num, d);
    e.style.opacity = 0;
    return e;
  });
  // What carolReveal.js goes on with. Once it has the number (gone) the page rolls up again;
  // edge is how far it still reaches, in the pixels of the stage.
  const rv = { u, fs: size, ends: [LEFT, RIGHT], gone: false, edge: W };
  num.rv = rv;
  let left = 0;
  c.final(num);

  const { notes, bars } = engrave(),
    page = paintPage(notes, K),
    roll = paintRoll(K),
    full = paintHead(false, K),
    open = paintHead(true, K);
  // The melody's beat, on which each note hops.
  const PLAY = [0.14 * D, 0.47 * D],
    HOP = 0.1 * D,
    beats = notes.reduce((s, n) => s + Math.sqrt(n.beats), 0);
  let beat = 0;
  for (const n of notes) {
    n.t = lerp(...PLAY, beat / beats);
    beat += Math.sqrt(n.beats);
  }

  // Each figure: the shape of it, and the notes that become it, by where they land in it.
  const blot = pic(200, 200, 100, 100, K, (g) => {
    g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU,
        r = 82 + 9 * Math.sin(a * 5 + 1) + 6 * Math.sin(a * 9);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.fill();
  });
  const signs = c.digits.map((d, i) => {
    const shape = pic(cell * 1.1, tall, (cell * 1.1) / 2, tall / 2, K, (g) => {
      g.font = `800 ${S}px Manrope, sans-serif`;
      const m = g.measureText(d);
      g.fillStyle = INK;
      // As the page sets its even-width figures: by the ink, the 1 a little to the left.
      g.fillText(
        d,
        (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 -
          (d === "1" ? S * 0.025 : 0),
        S * 0.368,
      );
    });
    const mask = sheet(40, 40, 1);
    mask.g.drawImage(shape.cv, 0, 0, 40, 40);
    const px = mask.g.getImageData(0, 0, 40, 40).data,
      inside = [];
    for (let j = 0; j < 1600; j++)
      if (px[j * 4 + 3] > 220)
        inside.push([
          (((j % 40) + 0.5) / 40 - 0.5) * cell * 1.1,
          ((Math.floor(j / 40) + 0.5) / 40 - 0.5) * tall,
        ]);
    return {
      shape,
      inside,
      wet: pic(cell * 1.1, tall, (cell * 1.1) / 2, tall / 2, K, () => {}),
      x: (i - (c.len - 1) / 2) * cell,
      t: D * (c.len > 1 ? lerp(0.67, 0.79, i / (c.len - 1)) : 0.76),
      spots: [],
    };
  });
  notes.forEach((n, i) => {
    const s = signs[Math.floor((i * c.len) / notes.length)],
      nth = s.spots.length,
      of = notes.filter(
        (_, j) => Math.floor((j * c.len) / notes.length) === signs.indexOf(s),
      ).length,
      band = s.inside.filter(
        ([, y]) => Math.floor((y / tall + 0.5) * of) === nth,
      ),
      [x, y] = pick(band.length ? band : s.inside);
    n.land = s.t + (nth - of + 1) * 0.02 * D;
    n.go = n.land - 0.19 * D;
    n.to = [s.x + x, MID + y];
    n.rise = rnd(75, 100);
    n.spin = rnd(0.35, 0.6) * Math.sign(n.to[0] - n.x);
    s.spots.push({ x, y, t: n.land });
  });

  /** A note whose head is at 0, 0; lean bends the stem, bare takes stem and flag away. */
  const drawNote = (g, n, lean, bare) => {
    const m = n.up ? 1 : -1,
      len = GAP * 3.4 * (1 - bare),
      x0 = m * GAP * 0.58,
      x1 = x0 + lean * len,
      y1 = -m * len;
    if (len > 2) {
      g.strokeStyle = INK;
      g.lineCap = "butt";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, -m * 4);
      g.quadraticCurveTo(x0 + lean * len * 0.3, y1 * 0.5, x1, y1);
      g.stroke();
      if (n.beats < 1) {
        const f = 1 - bare,
          w = lean * 60;
        g.fillStyle = INK;
        g.beginPath();
        g.moveTo(x1 - 1.4, y1);
        g.bezierCurveTo(
          x1 + 3,
          y1 + 24 * f,
          x1 + (30 - w) * f,
          y1 + 26 * f,
          x1 + (17 - w * 1.4) * f,
          y1 + 66 * f,
        );
        g.bezierCurveTo(
          x1 + (22 - w) * f,
          y1 + 38 * f,
          x1 + 8 * f,
          y1 + 34 * f,
          x1 - 1.4,
          y1 + 24 * f,
        );
        g.fill();
      }
    }
    put(g, n.beats >= 2 ? open : full, 0, 0);
    if (n.beats % 1 === 0.5 || n.beats === 3)
      if (n.beats > 1 && bare < 0.5) {
        g.fillStyle = INK;
        disc(g, GAP * 1.02, n.step % 2 ? 0 : -GAP * 0.42, 3.8);
        g.fill();
      }
  };

  await play(c, (t, dt) => {
    back.begin(t, dt);
    const g = back.g;
    g.globalAlpha = clamp(t / (D * 0.08), 0, 1);
    g.translate(W / 2, top + PAGE.y * u);
    g.scale(u, u);
    // The page rolls open to the right, off a roll that grows thin.
    const since = rv.gone ? t - (left ||= t) : 0,
      out =
        easeInOut(span(t, 0, D * 0.17)) - easeInOut(span(since, 30, ROLL_MS)),
      edge = lerp(-PAGE.w / 2 + 50, PAGE.w / 2, out),
      thick = 1 - 0.75 * out,
      drop = span(since, ROLL_MS - 60, ROLL_MS + 230),
      off = drop ** 2;
    rv.edge = W / 2 + (edge + 46 * thick - drop * 2400) * u;
    g.save();
    if (out < 1) {
      g.beginPath();
      g.rect(-900, -500, off ? 0 : 900 + edge, 1000);
      g.clip();
    }
    put(g, page, 0, 0);

    // The lines, ringing where a note has just come down.
    const rings = [];
    for (const n of notes) {
      const a = t - n.t - HOP * 0.86;
      if (a > 0 && a < 420) rings.push([n.x, 7 * Math.exp(-a / 105), a, 74]);
    }
    for (const s of signs) {
      const a = t - s.t;
      if (a > 0 && a < 520) rings.push([s.x, 11 * Math.exp(-a / 130), a, 120]);
    }
    g.strokeStyle = SEPIA;
    g.lineWidth = 1.7;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(LEFT, MID + i * GAP);
      if (rings.length)
        for (let x = LEFT + 14; x < RIGHT; x += 14) {
          let y = 0;
          for (const [rx, amp, a, w] of rings)
            y +=
              amp *
              Math.sin(a * 0.062 + i * 0.7) *
              Math.exp(-(((x - rx) / w) ** 2));
          g.lineTo(x, MID + i * GAP + y);
        }
      g.lineTo(RIGHT, MID + i * GAP);
      g.stroke();
    }

    // The bar lines pale as the figures take their place.
    g.fillStyle = rgba(INK, 1 - 0.8 * span(t, D * 0.55, D * 0.7));
    for (const x of bars) g.fillRect(x - 1, MID - GAP * 2, 2, GAP * 4);

    for (const n of notes) {
      if (t >= n.land) continue;
      const fly = span(t, n.go, n.land);
      g.save();
      if (fly > 0) {
        // Off the staff in an arc, leaning into it, and down into its figure.
        const q = easeInOut(fly),
          [tx, ty] = n.to;
        g.translate(
          lerp(n.x, tx, q),
          lerp(n.y, ty, q) - Math.sin(Math.PI * q) * n.rise,
        );
        g.rotate(n.spin * Math.sin(Math.PI * q));
        const big = 1 + 0.45 * Math.sin(Math.PI * q);
        g.scale(big, big);
        drawNote(g, n, -0.25 * Math.sin(TAU * q), smooth(span(fly, 0.4, 0.85)));
      } else {
        // A hop on its beat: it sinks, springs up long, and lands flat; the stem follows.
        const h = (t - n.t) / HOP,
          up = h > 0 && h < 0.86 ? Math.sin((Math.PI * h) / 0.86) : 0,
          sink =
            h > -0.35 && h < 0
              ? Math.sin((Math.PI * (h + 0.35)) / 0.35)
              : h > 0.86 && h < 1.5
                ? Math.sin((Math.PI * (h - 0.86)) / 0.64)
                : 0,
          sway =
            h > 0 ? Math.sin(h * 5.2) * 0.34 * Math.exp(-h * 0.8) : -0.1 * sink;
        g.translate(n.x, n.y - up * 46 + sink * 3);
        g.scale(1 + 0.16 * sink - 0.07 * up, 1 - 0.2 * sink + 0.09 * up);
        drawNote(g, n, (n.up ? 1 : -1) * sway, 0);
      }
      g.restore();
    }

    // Where they land the ink runs, and fills the figure from inside.
    signs.forEach((s, i) => {
      const from = s.spots[0].t,
        dry = s.t + D * 0.065;
      figures[i].style.opacity = t >= dry ? 1 : 0;
      if (t < from || t >= dry) return;
      const q = s.wet.g;
      q.globalCompositeOperation = "source-over";
      q.clearRect(-cell, -tall, cell * 2, tall * 2);
      for (const p of s.spots) {
        const r = easeOut(span(t, p.t, dry)) * S * 0.78 + (t >= p.t ? 9 : 0);
        if (r > 0) putAt(q, blot, p.x, p.y, { a: p.x, sx: r / 82 });
      }
      q.globalCompositeOperation = "source-in";
      put(q, s.shape, 0, 0);
      put(g, s.wet, s.x, MID);
    });
    g.restore();
    if (out < 1) {
      g.save();
      // Rolled up at the end, it tips over and drops. Its shade falls on the page alone.
      g.translate(edge - off * 160, off * 620);
      g.rotate(-off * 0.7);
      if (rv.gone) {
        g.beginPath();
        g.rect(
          Math.min(-47 * thick, off ? 0 : -PAGE.w / 2 - edge),
          -400,
          2000,
          800,
        );
        g.clip();
      }
      putAt(g, roll, 0, 0, { sx: thick, sy: 1, o: 1 - span(out, 0.9, 1) });
      g.restore();
    }
  });
}
