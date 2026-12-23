// After the jigsaw: the picture lifts out of its tray still joined, a little loose in its
// cuts, and comes to the centre with the number. For its colour the pieces turn over one by
// one to their backs in the band colour and are pressed home till the seams close. The
// celebration throws pieces up from below; some of them make a star and a tree.
import {
  clamp,
  easeInOut,
  easeOut,
  pick,
  put,
  rnd,
  sheet,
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
import { bevel, cutBoard } from "./puzzle.js";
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

/**
 * Cuts a picture (about its middle, w x h) into its pieces, drawn sx, sy as large; round is
 * the radius of its corners. Each is a picture with its origin at the piece's own.
 */
function cutUp(picture, w, h, pieces, { sx = 1, sy = 1, k, round = 0, s }) {
  const W = w * sx,
    H = h * sy;
  return pieces.map((p) => {
    const a = (p.wide * sx) / 2,
      b = (p.tall * sy) / 2;
    return pic(a * 2, b * 2, a, b, k, (g) => {
      g.save();
      g.translate(-p.x * sx, -p.y * sy);
      if (round) {
        cardPath(g, W, H, round);
        g.clip();
      }
      g.translate(p.x * sx, p.y * sy);
      g.scale(sx, sy);
      g.save();
      g.clip(p.path);
      g.drawImage(picture.cv, -w / 2 - p.x, -h / 2 - p.y, w, h);
      g.restore();
      bevel(g, p.path, s);
      g.restore();
    });
  });
}
/** The size of each piece's picture, knobs and all. */
const measure = (pieces, pw, tall, reach) => {
  for (const p of pieces) {
    p.wide = pw + reach * 2;
    p.tall = tall(p) + reach * 2;
  }
  return pieces;
};
/** One colour in the shape of a picture. */
const flatOf = (s, k, col) =>
  pic(s.w, s.h, s.ox, s.oy, k, (g) => {
    put(g, s, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = col;
    g.fillRect(-s.ox, -s.oy, s.w, s.h);
  });
/**
 * A piece in the air: up is its height (0 lies flat), flip how far it is turned over about
 * the axis, spin its turn. It shows its face or, past a quarter turn, its back.
 */
function drawPiece(
  g,
  q,
  x,
  y,
  { up = 0, flip = 0, axis = 0, spin = 0, z = 1, o = 1, thick },
) {
  const cos = Math.cos(flip),
    sin = Math.sin(flip),
    grow = z * (1 + up * 0.3);
  const lay = (img, deep, alpha = 1, dx = 0, dy = 0, swell = 1) => {
    g.save();
    g.globalAlpha *= alpha * o;
    g.translate(x + dx, y + dy);
    g.scale(grow * swell, grow * swell);
    g.rotate(axis);
    g.translate(0, deep * thick);
    g.scale(
      1,
      Math.max(0.04, Math.abs(cos)) *
        (q.back && cos < 0 ? 1 : Math.sign(cos || 1)),
    );
    g.rotate(spin - axis);
    g.drawImage(img.cv, -img.ox, -img.oy, img.w, img.h);
    g.restore();
  };
  if (up > 0.02)
    lay(
      q.shade,
      0,
      0.5 * Math.min(1, up * 2),
      up * thick * 2.4,
      up * thick * 5,
    );
  if (up > 0.02)
    for (const d of [1, 0.6, 0.25])
      lay(q.side, (cos > 0 ? 1 : -1) * d * (0.25 + Math.abs(sin)));
  lay(cos > 0 || !q.back ? q.face : q.back, 0);
}

/** A board for a card that comes with none: plain paper. */
function plainBoard(w, h, k) {
  const { pieces, reach, pw } = cutBoard(w, h),
    lines = [0.3, 0.4, 0.3];
  measure(pieces, pw, (p) => lines[p.r] * h, reach);
  return {
    w,
    h,
    s: h * 0.0052,
    pieces,
    bare: pic(w, h, 0, 0, k, (g) => {
      g.fillStyle = "#f4ecd6";
      g.fillRect(0, 0, w, h);
    }),
  };
}

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0].rv,
    f = field(card, number, { pad: 0.75 }),
    { g, w, h, corner, k, em } = f;
  travel(o, { peak: 1.12, up: 0.05, turn: 1.6 });
  let board;
  if (rv) {
    rv.out = performance.now();
    // The picture without its number: the paper that was there before it.
    const bare = sheet(rv.w, rv.h, rv.picture.cv.width / rv.w);
    bare.g.drawImage(rv.picture.cv, 0, 0, rv.w, rv.h);
    bare.g.translate(rv.w / 2, rv.h / 2);
    put(bare.g, rv.clean, 0, 0);
    for (const p of rv.pieces) {
      p.wide = p.face.w;
      p.tall = p.face.h;
    }
    board = { w: rv.w, h: rv.h, s: rv.s, pieces: rv.pieces, bare };
  } else board = plainBoard(w, h, k);
  f.cv.rig = { f, board };
  const U = rv ? 1 / o.kx : 1,
    faces = cutUp(board.bare, board.w, board.h, board.pieces, {
      k: k * U,
      s: board.s,
    }),
    shade = pic(140, 140, 70, 70, 0.5, (q) => {
      q.filter = "blur(5px)";
      q.fillStyle = "rgba(3,20,15,.66)";
      q.fillRect(-50, -50, 100, 100);
    }),
    // How loose each piece sits when the board is lifted.
    loose = board.pieces.map(() => ({
      a: rnd(-1, 1),
      x: rnd(-1, 1),
      y: rnd(-1, 1),
      ph: rnd(0, TAU),
    }));
  // The cuts across the figures go as the number comes free of the picture.
  const top = rv && field(card, number, { pad: 0.2, front: true });
  if (top) {
    putAt(top.g, rv.cuts, 0, 0, { sx: U });
    top.cv.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 260,
      fill: "forwards",
    }).onfinish = () => top.cv.remove();
  }
  frames(f.cv, ms, (t) => {
    const T = t / ms,
      q = smooth(span(T, 0.1, 0.72)),
      sx = lerp(U, w / board.w, q),
      sy = lerp(U, h / board.h, q),
      lift = smooth(span(T, 0, 0.3)) * (1 - 0.7 * span(T, 0.62, 1)),
      give = Math.sin(Math.PI * span(T, 0.06, 0.94)) ** 0.8;
    f.wipe();
    putAt(g, shade, lift * em * 0.03, lift * em * 0.13, {
      sx: (board.w * sx) / 100,
      sy: (board.h * sy) / 100,
      o: lift,
    });
    g.save();
    cardPath(
      g,
      board.w * sx,
      board.h * sy,
      corner * smooth(span(T, 0.5, 0.95)),
      give * em * 0.1,
    );
    g.clip();
    board.pieces.forEach((p, i) => {
      const l = loose[i],
        sway = Math.sin(T * 9 + l.ph + p.x / board.w) * 0.5 + 0.5;
      putAt(
        g,
        faces[i],
        p.x * sx * (1 + 0.035 * give) + l.x * give * em * 0.012 * sway,
        p.y * sy * (1 + 0.045 * give) + l.y * give * em * 0.012 * sway,
        { a: l.a * 0.028 * give * sway, sx: sx * 1.0015, sy: sy * 1.0015 },
      );
    });
    g.restore();
  });
}
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }],
    {
      duration: ms * 0.92,
      fill: "forwards",
    },
  );

/** The backs of the pieces together: lacquered card in the band colour with a snow pattern. */
const paintBack = (w, h, band, k) =>
  pic(w, h, 0, 0, k, (g) => {
    g.fillStyle = band;
    g.fillRect(0, 0, w, h);
    g.fillStyle = rad(g, w * 0.36, h * 0.2, 0, w * 0.5, h * 0.5, w * 0.66, [
      [0, tone(band, 0.3, 0.42)],
      [0.55, tone(band, 0.1, 0)],
      [1, tone(band, -0.35, 0.4)],
    ]);
    g.fillRect(0, 0, w, h);
    const m = h / 6;
    g.strokeStyle = tone(band, 0.6, 0.4);
    for (let i = 0; i <= w / m + 1; i++)
      for (let j = 0; j < 7; j++) {
        const x = (i + (j % 2) / 2) * m,
          y = j * m;
        if ((i + j) % 2) snowflake(g, x, y, m * 0.17);
        else {
          disc(g, x, y, m * 0.045);
          g.fillStyle = tone(band, 0.6, 0.5);
          g.fill();
        }
      }
    grain(g, 0, 0, w, h, 900, "rgba(50,20,6,.12)", "#ffffff24");
  });

const TURN = 340, // one piece is over
  ALL = 600; // the last one starts
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig?.board),
    f = old?.rig.f ?? field(card, number, { pad: 0.75 }),
    { g, w, h, em, corner, k } = f,
    board = old?.rig.board ?? plainBoard(w, h, k),
    sx = w / board.w,
    sy = h / board.h,
    how = { sx, sy, k, round: corner, s: board.s },
    ground = paintBack(w, h, band, k),
    big = { ...ground },
    ink = number.animate([{ color: INK }, { color: INK }], 9999);
  const faces = cutUp(board.bare, board.w, board.h, board.pieces, how),
    backs = cutUp(big, board.w, board.h, board.pieces, how),
    thick = em * 0.05;
  const list = board.pieces.map((p, i) => {
    const mid = p.x / board.w + 0.5;
    return {
      face: faces[i],
      back: backs[i],
      side: flatOf(faces[i], k * 0.6, "#7c6643"),
      shade: flatOf(faces[i], k * 0.15, "#03120e"),
      lit: flatOf(faces[i], k * 0.4, "#fff6dc"),
      x: p.x * sx,
      y: p.y * sy,
      // From left to right, but not in a straight line.
      at:
        clamp(mid * 0.72 + [0.14, 0, 0.26][p.r] + rnd(-0.04, 0.04), 0, 1) * ALL,
      axis: rnd(-0.5, 0.5) + (p.r === 1 ? TAU / 4 : 0),
    };
  });
  // Under them a sheet of plain cardboard, so the number always has a ground.
  const floor = pic(w, h, w / 2, h / 2, k, (q) => {
    cardPath(q, w, h, corner, -1.5);
    q.fillStyle = lin(q, 0, -h / 2, 0, h / 2, [
      [0, "#a8946c"],
      [1, "#c4b088"],
    ]);
    q.fill();
    q.clip();
    grain(q, -w / 2, -h / 2, w, h, 700, "#4a381e40", "#e6d8b638");
  });
  const shade = pic(140, 140, 70, 70, 0.5, (q) => {
    q.filter = "blur(5px)";
    q.fillStyle = "rgba(3,20,15,.6)";
    q.fillRect(-50, -50, 100, 100);
  });
  const CLOSE = ALL + TURN - 10,
    END = CLOSE + 170;
  let shown = null;
  await frames(f.cv, END, (t) => {
    f.wipe();
    putAt(g, shade, em * 0.01, em * 0.05, {
      sx: w / 100,
      sy: h / 100,
      o: 0.75,
    });
    put(g, floor, 0, 0);
    const air = [];
    for (const p of list) {
      const q = span(t, p.at, p.at + TURN);
      if (q > 0 && q < 1) air.push([p, q]);
      else {
        // The knock of being pressed home.
        const press = Math.sin(
          Math.PI * span(t, p.at + TURN, p.at + TURN + 110),
        );
        putAt(g, q ? p.back : p.face, p.x, p.y, { sx: 1 - 0.02 * press });
        const flash = span(t, p.at + TURN, p.at + TURN + 200);
        if (q && flash < 1)
          putAt(g, p.lit, p.x, p.y, { o: 0.42 * (1 - flash) });
      }
    }
    air.sort((a, b) => Math.sin(Math.PI * a[1]) - Math.sin(Math.PI * b[1]));
    for (const [p, q] of air) {
      const up = Math.sin(Math.PI * q) ** 0.8;
      drawPiece(g, p, p.x, p.y - up * em * 0.05, {
        up,
        flip: Math.PI * easeInOut(span(q, 0.08, 0.86)),
        axis: p.axis,
        thick,
      });
    }
    // The seams close.
    const shut = smooth(span(t, CLOSE, END));
    if (shut) {
      g.save();
      g.globalAlpha = shut;
      cardPath(g, w, h, corner);
      g.clip();
      g.drawImage(ground.cv, -w / 2, -h / 2, w, h);
      g.restore();
    }
    if (t > CLOSE + 60) shown ??= settle(layer, 200);
  });
  await (shown ?? settle(layer, 200));
  ink.cancel();
  f.cv.remove();
}

/* ===== The celebration ===== */

/** A picture that will be put together: its pieces with the way each one comes. */
function shapeKit(size, k, paint) {
  const lines = [-0.5, -0.25, 0, 0.25, 0.5],
    { pieces, reach, pw } = cutBoard(size, size, 4, lines);
  measure(pieces, pw, () => size / 4, reach);
  const picture = pic(size, size, 0, 0, k, (g) => {
      g.translate(size / 2, size / 2);
      paint(g, size);
    }),
    // A thumbnail to look at: pieces with next to nothing of the picture are left out.
    N = 48,
    small = document.createElement("canvas");
  small.width = small.height = N;
  const q = small.getContext("2d", { willReadFrequently: true });
  q.drawImage(picture.cv, 0, 0, N, N);
  const { data } = q.getImageData(0, 0, N, N),
    filled = (p) => {
      let n = 0;
      for (let i = 0; i < 64; i++) {
        const x = (p.x / size + 0.5 + ((i % 8) / 7 - 0.5) * 0.25) * (N - 1),
          y = (p.y / size + 0.5 + ((i >> 3) / 7 - 0.5) * 0.25) * (N - 1);
        if (data[(Math.round(y) * N + Math.round(x)) * 4 + 3] > 100) n++;
      }
      return n > 3;
    };
  return pieces.filter(filled).map((p) => {
    const face = pic(p.wide, p.tall, p.wide / 2, p.tall / 2, k, (g) => {
      g.save();
      g.clip(p.path);
      g.drawImage(picture.cv, -size / 2 - p.x, -size / 2 - p.y, size, size);
      g.restore();
      // The cut edges, only where there is picture.
      g.globalCompositeOperation = "source-atop";
      bevel(g, p.path, size * 0.007);
    });
    return {
      x: p.x,
      y: p.y,
      face,
      back: flatOf(face, k * 0.5, "#a8946c"),
      side: flatOf(face, k * 0.4, "#6d5836"),
      shade: flatOf(face, k * 0.15, "#03120e"),
    };
  });
}
const starPath = (g, r, inner = 0.46) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU,
      q = i % 2 ? r * inner : r;
    g.lineTo(Math.sin(a) * q, -Math.cos(a) * q);
  }
  g.closePath();
};
function paintStar(g, size, band) {
  const r = size * 0.53;
  g.translate(0, size * 0.045);
  g.lineJoin = "round";
  starPath(g, r * 0.92, 0.5);
  g.fillStyle = g.strokeStyle = "#fbf1d6";
  g.lineWidth = size * 0.06;
  g.stroke();
  g.fill();
  // Its ten faces, light and dark by turns.
  for (let i = 0; i < 10; i++) {
    const at = (j) => {
      const a = (j / 10) * TAU,
        q = j % 2 ? r * 0.45 : r * 0.9;
      return [Math.sin(a) * q, -Math.cos(a) * q];
    };
    poly(g, [[0, 0], at(i), at(i + 1)]);
    g.fillStyle = i % 2 ? tone(band, 0.42) : i % 4 ? band : tone(band, -0.12);
    g.fill();
  }
  grain(
    g,
    -size / 2,
    -size / 2,
    size,
    size,
    500,
    "rgba(50,20,6,.14)",
    "#ffffff30",
  );
}
function paintTree(g, size, band) {
  const u = size / 100;
  g.scale(u, u);
  g.lineJoin = "round";
  const tiers = [
    [-47, -14, 22],
    [-31, 8, 32],
    [-12, 34, 42],
  ];
  const outline = () => {
    g.beginPath();
    g.rect(-7, 32, 14, 15);
    for (const [a, b, s] of tiers) {
      g.moveTo(0, a);
      g.lineTo(s, b);
      g.quadraticCurveTo(0, b + 7, -s, b);
      g.closePath();
    }
  };
  outline();
  g.strokeStyle = g.fillStyle = "#fbf1d6";
  g.lineWidth = 6;
  g.stroke();
  g.fill();
  g.fillStyle = "#6b4a30";
  g.fillRect(-5, 32, 10, 13);
  for (const [a, b, s] of [...tiers].reverse()) {
    g.beginPath();
    g.moveTo(0, a);
    g.lineTo(s, b);
    g.quadraticCurveTo(0, b + 7, -s, b);
    g.closePath();
    g.fillStyle = lin(g, -s, 0, s, 0, [
      [0, "#6da68d"],
      [0.5, "#3f7d66"],
      [1, "#205242"],
    ]);
    g.fill();
    g.strokeStyle = "#f4efdc";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-s * 0.7, b - (b - a) * 0.28);
    g.quadraticCurveTo(0, b + 1, s * 0.7, b - (b - a) * 0.28);
    g.stroke();
  }
  for (const [x, y, c] of [
    [-14, -13, band],
    [9, -8, "#8fabbd"],
    [-22, 14, "#e2c27a"],
    [2, 13, band],
    [23, 17, "#e2c27a"],
    [-13, 30, "#8fabbd"],
    [14, 32, band],
  ]) {
    disc(g, x, y, 3.6);
    g.fillStyle = rad(g, x - 1.2, y - 1.4, 0, x, y, 3.8, [
      [0, "#fff6e0"],
      [0.4, c],
      [1, c],
    ]);
    g.fill();
  }
  grain(g, -50, -50, 100, 100, 400, "#0a251d22", "#ffffff22");
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    size = H * 0.4,
    thick = H * 0.009,
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    right = Math.max(...cards.map((c) => c.x + c.w / 2)),
    side = (a, b) =>
      b - a > size * 0.8
        ? (a + b) / 2
        : a < W / 2
          ? size * 0.42
          : W - size * 0.42;
  const sets = [
    {
      x: side(0, left),
      y: H * 0.5,
      kit: shapeKit(size, k, (q, s) => paintStar(q, s, bands[0])),
    },
    {
      x: side(right, W),
      y: H * 0.5,
      kit: shapeKit(size, k, (q, s) => paintTree(q, s, bands.at(-1))),
    },
  ];
  for (const s of sets)
    s.kit.forEach((p, i) =>
      Object.assign(p, {
        // From below, the lowest pieces first.
        t0: 40 + (0.5 - p.y / size) * 300 + rnd(0, 90),
        fx: rnd(-0.22, 0.22) * W,
        flip: pick([2, 3]) * Math.PI,
        axis: rnd(0, TAU),
        spin: rnd(-2.4, 2.4),
        out: rnd(-0.5, 0.5),
        i,
      }),
    );
  // Loose pieces of many puzzles, for the fountain.
  const u = H * 0.115,
    { pieces, reach } = cutBoard(u * 4, u * 3, 4, [-0.5, -1 / 6, 1 / 6, 0.5]),
    tints = [
      ...bands.flatMap((b) => [b, tone(b, 0.3)]),
      "#f4ecd6",
      "#3f7d66",
      "#7f9fb2",
      "#cdb27a",
    ],
    inner = pieces.filter((p) => p.r === 1 || (p.k > 0 && p.k < 3)),
    looks = tints.map((c, i) => {
      const p = inner[i % inner.length],
        d = u + reach * 2,
        face = pic(d, d, d / 2, d / 2, k, (q) => {
          q.save();
          q.clip(p.path);
          q.fillStyle = c;
          q.fillRect(-d, -d, d * 2, d * 2);
          q.fillStyle = lin(q, -u / 2, -u / 2, u / 2, u / 2, [
            [0, "rgba(255,250,232,.3)"],
            [0.5, "rgba(255,250,232,0)"],
            [1, "rgba(30,16,4,.22)"],
          ]);
          q.fillRect(-d, -d, d * 2, d * 2);
          q.strokeStyle = c === "#f4ecd6" ? "#3f7d66" : "rgba(255,248,226,.75)";
          if (i % 3 === 0) snowflake(q, 0, 0, u * 0.24);
          grain(q, -d / 2, -d / 2, d, d, 90, "#3a2a1422", "#ffffff2a");
          q.restore();
          bevel(q, p.path, u * 0.028);
        });
      // Pieces of the same cut have the same back.
      p.under ??= {
        back: flatOf(face, k * 0.5, "#b39d74"),
        side: flatOf(face, k * 0.4, "#6d5836"),
        shade: flatOf(face, k * 0.15, "#03120e"),
      };
      return { face, ...p.under };
    });
  const jets = [0.12, 0.36, 0.64, 0.88],
    G = H * 2.1,
    throwUp = Array.from({ length: 52 }, (_, i) => {
      const x = jets[i % 4],
        up = rnd(0.62, 1.05) * H;
      return {
        q: looks[i % looks.length],
        x: x * W + rnd(-0.03, 0.03) * W,
        vx: rnd(-0.17, 0.17) * W + (0.5 - x) * W * 0.06,
        vy: -Math.sqrt(2 * G * up),
        t0: (i / 52) * 1050,
        a: rnd(0, TAU),
        va: rnd(-4, 4),
        vf: rnd(5, 9),
        z: rnd(0.55, 1),
      };
    });
  const flash = 1150;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const p of throwUp) {
      const s = (t - p.t0) / 1000,
        y = H * 1.08 + p.vy * s + (G / 2) * s * s;
      if (s < 0 || y > H * 1.12) continue;
      drawPiece(g, p.q, p.x + p.vx * s, y, {
        up: 0.6,
        flip: p.vf * s,
        axis: p.a,
        spin: p.a + p.va * s,
        z: p.z,
        o: out,
        thick,
      });
    }
    for (const s of sets) {
      // Together it swells a little, then falls apart again.
      const beat =
          1 + 0.05 * Math.sin(Math.PI * span(t, flash - 60, flash + 260)),
        apart = 1 - out;
      const flying = [];
      for (const p of s.kit) {
        const q = span(t, p.t0, p.t0 + 640);
        if (!q) continue;
        const way = easeOut(q),
          up = (1 - way) * 1.4 + apart;
        const at = [
          s.x +
            p.x * beat * (1 + apart * 0.5) +
            p.fx * (1 - way) +
            p.out * apart * size * 0.5,
          s.y +
            p.y * beat +
            (H * 0.75 - p.y) * (1 - way) -
            Math.sin(Math.PI * way) * H * 0.06 +
            apart * apart * H * 0.32,
        ];
        const pose = {
          up: q < 1 || apart ? up : 0,
          flip:
            p.flip * (1 - easeInOut(clamp(q / 0.9, 0, 1))) * 1 + apart * 2.2,
          axis: p.axis,
          spin: p.spin * (1 - way) + apart * p.out * 2,
          z: beat,
          o: out,
          thick,
        };
        // Back to front it must end face up.
        if (q < 1) flying.push([p, at, pose]);
        else drawPiece(g, p, ...at, pose);
      }
      for (const [p, at, pose] of flying) drawPiece(g, p, ...at, pose);
      const glow = Math.sin(Math.PI * span(t, flash - 40, flash + 420));
      if (glow > 0) {
        g.save();
        g.translate(s.x, s.y);
        g.fillStyle = "#fff8e2";
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + 0.3,
            d =
              size * (0.56 + 0.12 * easeBack(span(t, flash - 40, flash + 300))),
            r = size * 0.05 * glow * (i % 2 ? 0.7 : 1);
          g.save();
          g.translate(Math.cos(a) * d, Math.sin(a) * d);
          g.beginPath();
          for (let j = 0; j < 8; j++) {
            const b = (j / 8) * TAU,
              e = j % 2 ? r * 0.22 : r;
            g.lineTo(Math.sin(b) * e, -Math.cos(b) * e);
          }
          g.fill();
          g.restore();
        }
        g.restore();
      }
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
