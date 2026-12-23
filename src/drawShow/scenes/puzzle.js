// The jigsaw: a shallow walnut tray, and thick card pieces that tumble in cardboard side up,
// turn over and are pressed home. The edge goes in first, the row with the number last.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  mixUp,
  pick,
  put,
  rnd,
  sheet,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  disc,
  easeBack,
  grain,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  span,
  wood,
} from "./kit.js";

const PAPER = "#f4ecd6",
  INK = "#163e33",
  SIX = 6,
  // Where the rows part: the middle one is taller, so the number is nearly all in it.
  ROW_LINES = [-0.5, -0.2, 0.2, 0.5];

/** One cut from a to b, with a knob to the side s, as the points of four curves. */
function cut([ax, ay], [bx, by], s, size) {
  const L = Math.hypot(bx - ax, by - ay),
    ux = (bx - ax) / L,
    uy = (by - ay) / L,
    m = 0.5 + rnd(-0.05, 0.05),
    n = (size / L) * s,
    wide = (size / L) * rnd(0.92, 1.08);
  return [
    [0, 0],
    [0.16, 0.05 * n],
    [m - 0.02, -0.1 * n],
    [m - 0.1 * wide, 0.06 * n],
    [m - 0.15 * wide, 0.12 * n],
    [m - 0.2 * wide, 0.27 * n],
    [m, 0.27 * n],
    [m + 0.2 * wide, 0.27 * n],
    [m + 0.15 * wide, 0.12 * n],
    [m + 0.1 * wide, 0.06 * n],
    [m + 0.02, -0.1 * n],
    [0.84, 0.05 * n],
    [1, 0],
  ].map(([t, o]) => [ax + (ux * t - uy * o) * L, ay + (uy * t + ux * o) * L]);
}

/** The pieces of a w x h board about its middle: { r, k, x, y, path }, path about x, y. */
export function cutBoard(w, h, COLS = SIX, LINES = ROW_LINES) {
  const ROWS = LINES.length - 1,
    pw = w / COLS,
    size = Math.min(pw, h * 0.3),
    at = (r, k) => [(k - COLS / 2) * pw, LINES[r] * h],
    side = () => pick([-1, 1]),
    straight = (a, b) => [a, a, b, b];
  const across = Array.from({ length: ROWS + 1 }, (_, r) =>
    Array.from({ length: COLS }, (_, k) =>
      r % ROWS
        ? cut(at(r, k), at(r, k + 1), side(), size)
        : straight(at(r, k), at(r, k + 1)),
    ),
  );
  const down = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS + 1 }, (_, k) =>
      k % COLS
        ? cut(at(r, k), at(r + 1, k), side(), size)
        : straight(at(r, k), at(r + 1, k)),
    ),
  );
  const pieces = [];
  for (let r = 0; r < ROWS; r++)
    for (let k = 0; k < COLS; k++) {
      const x = (k + 0.5 - COLS / 2) * pw,
        y = ((LINES[r] + LINES[r + 1]) / 2) * h,
        path = new Path2D(),
        go = (pts) => {
          for (let i = 1; i < pts.length; i += 3)
            path.bezierCurveTo(
              ...pts.slice(i, i + 3).flatMap(([a, b]) => [a - x, b - y]),
            );
        };
      const [a, b] = at(r, k);
      path.moveTo(a - x, b - y);
      go(across[r][k]);
      go(down[r][k + 1]);
      go([...across[r + 1][k]].reverse());
      go([...down[r][k]].reverse());
      path.closePath();
      pieces.push({ r, k, x, y, path });
    }
  return { pieces, reach: size * 0.32, pw, ph: h * 0.4 };
}

/** Rounds the cut edges of a piece: light along the upper left, dark along the lower right. */
export function bevel(g, path, s) {
  g.save();
  g.clip(path);
  g.lineWidth = s * 1.5;
  g.strokeStyle = "rgba(20,28,16,.3)";
  g.translate(-s * 0.4, -s * 0.5);
  g.stroke(path);
  g.translate(s * 0.8, s);
  g.strokeStyle = "rgba(255,253,240,.5)";
  g.stroke(path);
  g.translate(-s * 0.4, -s * 0.5);
  g.lineWidth = s * 0.55;
  g.strokeStyle = "rgba(40,36,20,.5)";
  g.stroke(path);
  g.restore();
}

/**
 * The digits as the page sets its even-width figures: each centred in its cell by its ink,
 * the 1 a little to the left.
 */
function paintDigits(g, { font, size, digits, y }) {
  g.font = font;
  for (const [ch, x] of digits) {
    const m = g.measureText(ch),
      mid = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    g.fillText(ch, x - mid - (ch === "1" ? size * 0.025 : 0), y);
  }
}

/**
 * The picture on the puzzle, about its middle: a knitted-green border round winter paper.
 * before() is called when all but the number is on the paper.
 */
function paintPicture(g, w, h, type, before) {
  const X = -w / 2,
    Y = -h / 2,
    edge = h * 0.115;
  g.fillStyle = rad(g, -w * 0.1, -h * 0.15, h * 0.1, 0, 0, w * 0.6, [
    [0, "#faf4e3"],
    [0.6, PAPER],
    [1, "#e6dcc0"],
  ]);
  g.fillRect(X, Y, w, h);
  // A quiet wood along the bottom with its church, and snowflakes over it.
  const low = h / 2 - edge;
  for (const [n, tall, tone, up] of [
    [30, 0.2, "#dfdfc6", 0.055],
    [22, 0.15, "#cbd3b9", 0],
  ]) {
    g.fillStyle = tone;
    g.beginPath();
    g.ellipse(0, low + h * 0.06, w * 0.6, h * (0.13 + up), 0, 0, TAU);
    g.fill();
    for (let i = 0; i < n; i++) {
      const x = X + ((i + rnd(0.2, 0.8)) / n) * w,
        s = h * tall * rnd(0.6, 1),
        y = low - h * up - h * 0.035;
      for (let j = 0; j < 3; j++)
        (poly(g, [
          [x, y - s + j * s * 0.24],
          [x + s * (0.13 + j * 0.05), y - s * 0.5 + j * s * 0.26],
          [x - s * (0.13 + j * 0.05), y - s * 0.5 + j * s * 0.26],
        ]),
          g.fill());
    }
  }
  g.strokeStyle = "#dbdcc3";
  for (let i = 0; i < 26; i++)
    snowflake(
      g,
      X + ((i + rnd(0.2, 0.8)) / 26) * w,
      lerp(Y + edge * 1.5, h * 0.14, ((i * 7) % 11) / 10),
      h * rnd(0.016, 0.034),
    );
  before();
  g.fillStyle = INK;
  paintDigits(g, type);

  // The border.
  g.beginPath();
  g.rect(X, Y, w, h);
  g.roundRect(X + edge, Y + edge, w - edge * 2, h - edge * 2, edge * 0.5);
  g.fillStyle = lin(g, X, Y, -X, -Y, [
    [0, "#2d6b54"],
    [0.5, "#1f5443"],
    [1, "#153f32"],
  ]);
  g.fill("evenodd");
  g.strokeStyle = "#e9dfc0";
  g.fillStyle = "#e9dfc0";
  const nx = Math.round((w - edge) / edge),
    ny = Math.round((h - edge) / edge),
    motif = (x, y, i) => {
      if (i % 2) snowflake(g, x, y, edge * 0.27);
      else
        for (const [a, b] of [
          [0, 0.16],
          [0.16, 0],
          [0, -0.16],
          [-0.16, 0],
        ])
          (disc(g, x + a * edge, y + b * edge, edge * 0.05), g.fill());
    };
  for (let i = 1; i < nx; i++)
    for (const m of [-1, 1])
      motif(
        X + edge / 2 + ((w - edge) * i) / nx,
        (m * (h - edge)) / 2,
        i + (m > 0 ? 1 : 0),
      );
  for (let i = 1; i < ny; i++)
    for (const m of [-1, 1])
      motif((m * (w - edge)) / 2, Y + edge / 2 + ((h - edge) * i) / ny, i);
  for (const [o, lw, tone] of [
    [0.13, 0.035, "#c9ab6b"],
    [0.97, 0.05, "#b8975a"],
    [1.08, 0.02, "#c9ab6b"],
  ]) {
    g.lineWidth = edge * lw;
    g.strokeStyle = tone;
    const e = edge * o;
    box(g, X + e, Y + e, w - e * 2, h - e * 2, o > 0.5 ? edge * 0.5 : 2);
    g.stroke();
  }
  // Fir and berries in the corners.
  for (const mx of [-1, 1])
    for (const my of [-1, 1]) {
      g.save();
      g.scale(mx, my);
      g.translate(X + edge * 0.62, Y + edge * 0.62);
      fir(g, 0, 0, edge * 1.9, 0.12);
      fir(g, 0, 0, edge * 1.6, TAU / 4 - 0.12);
      fir(g, 0, 0, edge * 1.3, TAU / 8);
      for (const [a, b] of [
        [0.16, 0.02],
        [-0.04, 0.2],
        [-0.08, -0.08],
      ])
        berry(g, a * edge, b * edge, edge * 0.13);
      g.restore();
    }
  grain(g, X, Y, w, h, 2600, "#3a2a1418", "#ffffff2a");
}

/** The tray: a mitred walnut frame round a floor with the cuts faintly pressed in it. */
const paintTray = (w, h, rim, pieces, k) =>
  pic(w + rim * 4, h + rim * 4, w / 2 + rim * 2, h / 2 + rim * 2, k, (g) => {
    const X = -w / 2,
      Y = -h / 2,
      gap = rim * 0.14;
    g.save();
    g.shadowColor = "rgba(3,18,14,.6)";
    g.shadowBlur = rim * 1.1 * k;
    g.shadowOffsetX = rim * 0.3 * k;
    g.shadowOffsetY = rim * 0.55 * k;
    g.fillStyle = "#2e1b10";
    box(g, X - rim, Y - rim, w + rim * 2, h + rim * 2, rim * 0.4);
    g.fill();
    g.restore();
    g.fillStyle = "#a79572";
    g.fillRect(X - gap, Y - gap, w + gap * 2, h + gap * 2);
    grain(g, X, Y, w, h, 2600, "#4a381e40", "#e6d8b638");
    for (const p of pieces) {
      g.save();
      g.translate(p.x + 0.8, p.y + 1);
      g.lineWidth = 1.4;
      g.strokeStyle = "rgba(255,246,220,.35)";
      g.stroke(p.path);
      g.translate(-0.8, -1);
      g.strokeStyle = "rgba(60,42,20,.45)";
      g.stroke(p.path);
      g.restore();
    }
    // The frame, side by side so that its corners are mitred.
    const x0 = X - rim,
      y0 = Y - rim,
      x1 = -x0,
      y1 = -y0,
      a = X - gap,
      b = Y - gap;
    g.save();
    box(g, x0, y0, w + rim * 2, h + rim * 2, rim * 0.4);
    g.clip();
    for (const [pts, bx, shade] of [
      [
        [
          [x0, y0],
          [x1, y0],
          [-a, b],
          [a, b],
        ],
        [x0, y0, x1 - x0, b - y0],
        "rgba(255,226,176,.12)",
      ],
      [
        [
          [x0, y1],
          [x1, y1],
          [-a, -b],
          [a, -b],
        ],
        [x0, -b, x1 - x0, y1 + b],
        "rgba(20,8,2,.22)",
      ],
      [
        [
          [x0, y0],
          [a, b],
          [a, -b],
          [x0, y1],
        ],
        [x0, y0, a - x0, y1 - y0],
        "rgba(255,226,176,.05)",
      ],
      [
        [
          [x1, y0],
          [-a, b],
          [-a, -b],
          [x1, y1],
        ],
        [-a, y0, x1 + a, y1 - y0],
        "rgba(20,8,2,.3)",
      ],
    ]) {
      g.save();
      poly(g, pts);
      wood(g, ...bx);
      poly(g, pts);
      g.fillStyle = shade;
      g.fill();
      g.strokeStyle = "rgba(24,12,4,.55)";
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }
    g.strokeStyle = "rgba(255,226,176,.5)";
    g.lineWidth = rim * 0.07;
    box(g, x0 + 1, y0 + 1, w + rim * 2, h + rim * 2, rim * 0.4);
    g.stroke();
    g.restore();
    // The shadow the frame throws on the floor.
    g.save();
    g.beginPath();
    g.rect(a, b, -a * 2, -b * 2);
    g.clip();
    g.lineWidth = rim * 0.3;
    g.strokeStyle = "rgba(20,8,2,.6)";
    g.shadowColor = "rgba(20,8,2,.8)";
    g.shadowBlur = rim * 0.6 * k;
    g.shadowOffsetX = rim * 0.2 * k;
    g.shadowOffsetY = rim * 0.3 * k;
    g.strokeRect(a, b, -a * 2, -b * 2);
    g.restore();
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const w = Math.min(W * 0.64, H * 1.16),
    h = w * 0.52,
    rim = h * 0.062,
    CX = W / 2,
    CY = H * 0.55,
    thick = h * 0.026,
    size = Math.min(c.fit(W) * 1.13, (w * 0.82) / (c.len * 0.66 + 0.72));
  const back = live();
  const num = number(
    c,
    root,
    CX,
    CY + size * 0.015,
    size,
    `color:${INK};text-shadow:none;opacity:0`,
  );
  c.final(num);
  const front = live();

  // The number is part of the picture: painted where the page will set it.
  const font = `800 ${size}px Manrope, sans-serif`;
  if (!document.fonts.check(font))
    await Promise.race([document.fonts.load(font), c.wait(250)]);
  const mark = c.el("i", "", num);
  mark.style.display = "inline-block";
  const y = c.rel(mark).y - CY,
    left = c.rel(root).x - W / 2,
    range = document.createRange();
  mark.remove();
  const stageLeft = c.root.getBoundingClientRect().left + left;
  const digits = c.digits.map((ch, i) => {
    range.setStart(num.firstChild, i);
    range.setEnd(num.firstChild, i + 1);
    const r = range.getBoundingClientRect();
    return [ch, r.left - stageLeft + (r.width - size * 0.015) / 2 - CX];
  });

  const { pieces, reach, pw, ph } = cutBoard(w, h),
    s = h * 0.0052;
  const picture = sheet(w, h, k);
  picture.g.translate(w / 2, h / 2);
  const type = { font, size, digits, y };
  // The paper as it is without the number, for the reveal to put back.
  const clean = pic(w * 0.72, h * 0.6, w * 0.36, h * 0.3, k, () => {});
  paintPicture(picture.g, w, h, type, () => {
    clean.g.drawImage(picture.cv, -w / 2, -h / 2, w, h);
  });
  const tray = paintTray(w, h, rim, pieces, k);
  // The board as far as it is done, and the cuts across the digits, to lie over the number.
  const board = pic(w, h, w / 2, h / 2, k, () => {}),
    cuts = pic(w, h, w / 2, h / 2, k, (g) => {
      for (const p of pieces) {
        g.save();
        g.translate(p.x, p.y);
        bevel(g, p.path, s);
        g.restore();
      }
      g.globalCompositeOperation = "destination-in";
      // One fill for all of them: each fill would keep only its own digit.
      const all = sheet(w, h, k);
      all.g.translate(w / 2, h / 2);
      paintDigits(all.g, type);
      g.drawImage(all.cv, -w / 2, -h / 2, w, h);
    });
  const pwAll = pw + reach * 2,
    phAll = ph + reach * 2,
    cutOut = (kk, paint) => pic(pwAll, phAll, pwAll / 2, phAll / 2, kk, paint);
  for (const p of pieces) {
    p.face = cutOut(k, (g) => {
      g.save();
      g.clip(p.path);
      g.drawImage(picture.cv, -w / 2 - p.x, -h / 2 - p.y, w, h);
      g.restore();
      bevel(g, p.path, s);
    });
    p.under = cutOut(k * 0.7, (g) => {
      g.save();
      g.clip(p.path);
      g.fillStyle = lin(g, -pw, -ph, pw, ph, [
        [0, "#b9a684"],
        [1, "#8f7b5a"],
      ]);
      g.fillRect(-pwAll, -phAll, pwAll * 2, phAll * 2);
      grain(g, -pwAll / 2, -phAll / 2, pwAll, phAll, 260);
      g.restore();
      bevel(g, p.path, s);
    });
    p.side = cutOut(k * 0.7, (g) => {
      g.fillStyle = lin(g, -pw / 2, 0, pw / 2, 0, [
        [0, "#8b7450"],
        [1, "#5d4a2f"],
      ]);
      g.fill(p.path);
    });
    p.shade = cutOut(k * 0.3, (g) => {
      g.filter = `blur(${h * 0.012 * k * 0.3}px)`;
      g.fillStyle = "#03120e";
      g.fill(p.path);
    });
    p.lit = cutOut(k * 0.7, (g) => {
      g.strokeStyle = "#fff6dc";
      g.lineWidth = s * 2.4;
      g.stroke(p.path);
    });
  }

  // The edge first, then the row with the number; the last piece is one from its middle.
  const last = pieces[SIX + pick([2, 3])],
    row = mixUp(pieces.filter((p) => p.r === 1 && p !== last)),
    rest = mixUp(pieces.filter((p) => p.r !== 1)),
    FLY = D * 0.27;
  rest.forEach((p, i) => (p.at = D * lerp(0.27, 0.6, i / (rest.length - 1))));
  row.forEach((p, i) => (p.at = D * lerp(0.65, 0.785, i / (row.length - 1))));
  last.at = D * 0.84;
  const order = [...rest, ...row, last];
  order.forEach((p, i) => {
    // They come from all round, in turn left and right, off the stage.
    const a = (i % 2 ? 0 : TAU / 2) + rnd(-0.85, 0.85),
      far = W * 0.62 + pw;
    p.fx = Math.cos(a) * far;
    p.fy = Math.sin(a) * far * 0.8;
    p.bend = rnd(-0.16, 0.16) * W;
    p.turn = rnd(1.6, 3.4) * pick([-1, 1]);
    p.axis = rnd(0, TAU);
    p.flip = (p === last ? 3 : pick([1, 3])) * (TAU / 2);
  });

  const airborne = (g, p, t) => {
    const q = span(t, p.at - FLY, p.at),
      way = easeOut(clamp(q / 0.86, 0, 1)),
      // It waits a hair above its place, then is pressed in.
      z =
        q < 0.86
          ? 0.1 + 0.9 * (1 - q / 0.86) ** 1.6
          : 0.1 * (1 - span(q, 0.86, 1) ** 2),
      side = Math.sin(Math.PI * way) * p.bend,
      x = CX + p.x + (p.fx - p.x) * (1 - way) + side * 0.4,
      y = CY + p.y + (p.fy - p.y) * (1 - way) + side,
      flip = p.flip * (1 - easeInOut(clamp(q / 0.84, 0, 1))),
      cos = Math.cos(flip),
      sin = Math.sin(flip),
      a = p.turn * (1 - way),
      grow = 1 + z * 0.75;
    const lay = (img, o, dx = 0, dy = 0, deep = 0) => {
      g.save();
      g.globalAlpha = o;
      g.translate(x + dx, y + dy);
      g.scale(grow, grow);
      g.rotate(p.axis);
      g.translate(0, deep * sin * thick);
      g.scale(1, Math.max(0.03, Math.abs(cos)) * Math.sign(cos || 1));
      g.rotate(a - p.axis);
      g.drawImage(img.cv, -img.ox, -img.oy, img.w, img.h);
      g.restore();
    };
    lay(p.shade, 0.55 - 0.35 * z, z * h * 0.2, z * h * 0.34);
    const low = thick * 0.3 * z;
    for (let i = 0; i < 5; i++) {
      const deep = cos > 0 ? 1 - i / 5 : i / 5;
      lay(p.side, 1, 0, low * 2, deep);
    }
    lay(cos > 0 ? p.face : p.under, 1, 0, 0, cos > 0 ? 0 : 1);
  };

  // For the reveal: once it sets `out`, the board is its own to draw, and the empty tray here
  // tips over and drops away.
  const rv = (num.rv = {
    out: 0,
    w,
    h,
    s,
    thick,
    pieces,
    picture,
    clean,
    cuts,
  });
  let knock = 0;
  const step = (t, dt, sec) => {
    back.begin(t, dt);
    const g = back.g;
    if (rv.out) {
      front.begin(t, dt);
      const q = span(performance.now() - rv.out, 60, 900);
      return putAt(g, tray, CX, CY + H * 1.15 * q ** 2.4, {
        a: 0.16 * q ** 1.6,
        sx: 1 - 0.06 * q,
      });
    }
    for (const p of order)
      if (!p.in && t >= p.at) {
        p.in = true;
        put(board.g, p.face, p.x, p.y);
        knock = p === last ? 1.8 : 0.7;
      }
    knock *= Math.exp(-sec * 13);
    const come = easeBack(span(t, 0, D * 0.15)),
      press = 0.011 * Math.sin(Math.PI * span(t, last.at, last.at + D * 0.06));
    g.save();
    g.translate(CX, CY + (1 - come) * h * 0.2 + knock * s);
    g.scale(0.92 + 0.08 * come - press, 0.92 + 0.08 * come - press);
    g.globalAlpha = clamp(t / (D * 0.09), 0, 1);
    put(g, tray, 0, 0);
    put(g, board, 0, 0);
    for (const p of order) {
      const f = span(t, p.at, p.at + D * 0.13);
      if (p.in && f < 1) putAt(g, p.lit, p.x, p.y, { o: (1 - f) * 0.8 });
    }
    // Light runs over the finished picture.
    const run = span(t, last.at, D * 1.22);
    if (run > 0 && run < 1) {
      const x = lerp(-w * 0.75, w * 0.75, easeInOut(run)),
        b = w * 0.14;
      g.beginPath();
      g.rect(-w / 2, -h / 2, w, h);
      g.clip();
      g.transform(1, 0, -0.35, 1, 0, 0);
      g.fillStyle = lin(g, x - b, 0, x + b, 0, [
        [0, "rgba(255,252,236,0)"],
        [0.5, "rgba(255,252,236,.5)"],
        [1, "rgba(255,252,236,0)"],
      ]);
      g.fillRect(x - b, -h / 2, b * 2, h);
    }
    g.restore();
    for (const p of order) if (!p.in && t > p.at - FLY) airborne(g, p, t);

    // Once the board lies still, the page's own number takes the place of the printed one.
    const still = t > last.at + D * 0.06;
    num.style.opacity = still ? 1 : 0;
    front.begin(t, dt);
    if (still) put(front.g, cuts, CX, CY);
  };
  await play(c, step, 1100);
}
