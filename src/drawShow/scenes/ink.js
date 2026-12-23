// Watercolour: a loaded round brush touches cold-press paper here and there, each touch blooms
// outwards through the wet, greens and dusty blues run into one another, and the number comes
// up out of the wash as bare paper, as if it had been drawn there with wax. Drawn on a board
// of 1404 x 785, x from its middle.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  put,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import {
  BRASS,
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

const PAPER = { w: 1100, h: 560, y: 430 },
  BARE = "#f8f1df",
  // The wash is worked out on a grid of 2 px cells; how far it has run, on every third one.
  CELL = 2,
  STEP = 3,
  NX = 540,
  NY = 273,
  PIGMENTS = [
    [24, 84, 66],
    [46, 86, 108],
    [32, 100, 80],
    [18, 66, 60],
    [66, 102, 124],
  ];

/** Smooth noise from 0 to 1 over an nx x ny grid, from layers of [cell size, weight]. */
export function noise(nx, ny, layers) {
  const out = new Float32Array(nx * ny),
    total = layers.reduce((s, [, w]) => s + w, 0);
  for (const [size, weight] of layers) {
    const gx = Math.ceil(nx / size) + 2,
      knots = Float32Array.from(
        { length: gx * (Math.ceil(ny / size) + 2) },
        Math.random,
      );
    const col = new Int32Array(nx),
      fx = new Float32Array(nx);
    for (let x = 0; x < nx; x++) {
      col[x] = Math.floor(x / size);
      fx[x] = smooth(x / size - col[x]);
    }
    for (let y = 0; y < ny; y++) {
      const r = Math.floor(y / size) * gx,
        v = smooth(y / size - Math.floor(y / size));
      for (let x = 0; x < nx; x++) {
        const i = r + col[x],
          a = knots[i] + (knots[i + 1] - knots[i]) * fx[x],
          b = knots[i + gx] + (knots[i + gx + 1] - knots[i + gx]) * fx[x];
        out[y * nx + x] += ((a + (b - a) * v) * weight) / total;
      }
    }
  }
  return out;
}

/** The tooth of cold-press paper, lit from the upper left: a tile to lay over things. */
let toothTile;
export function paintTooth() {
  if (toothTile) return toothTile;
  const n = 128,
    s = sheet(n, n, 1),
    // Sampled on a wrapped blend, so that the tile joins up with itself.
    raw = noise(n * 2, n * 2, [
      [7, 1],
      [4, 0.8],
      [2, 0.35],
    ]),
    bump = (x, y) => {
      const a = x % n,
        b = y % n,
        u = a / n,
        v = b / n,
        at = (p, q) => raw[q * n * 2 + p];
      return (
        (at(a, b) * u + at(a + n, b) * (1 - u)) * v +
        (at(a, b + n) * u + at(a + n, b + n) * (1 - u)) * (1 - v)
      );
    },
    img = s.g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const slope = bump(x + 1, y + 1) - bump(x, y),
        i = (y * n + x) * 4;
      img.data.fill(slope > 0 ? 255 : 52, i, i + 3);
      img.data[i + 3] = Math.min(120, Math.abs(slope) * 420);
    }
  s.g.putImageData(img, 0, 0);
  return (toothTile = s.cv);
}

const paintPaper = (tooth, k) =>
  pic(
    PAPER.w + 110,
    PAPER.h + 110,
    PAPER.w / 2 + 50,
    PAPER.h / 2 + 45,
    k,
    (g) => {
      const { w, h } = PAPER,
        deckle = new Path2D();
      // A torn, feathery edge: long waves with small teeth on them.
      const ph = [0, 1, 2].map(() => rnd(0, TAU)),
        round = 2 * (w + h),
        n = Math.round(round / 4);
      for (let i = 0; i < n; i++) {
        const d = (i / n) * round,
          off =
            3.2 * Math.sin(d / 47 + ph[0]) +
            2.2 * Math.sin(d / 17 + ph[1]) +
            rnd(-1.6, 1.6),
          [x, y] =
            d < w
              ? [d, off]
              : d < w + h
                ? [w - off, d - w]
                : d < 2 * w + h
                  ? [2 * w + h - d, h - off]
                  : [off, round - d];
        deckle.lineTo(x - w / 2, y - h / 2);
      }
      deckle.closePath();
      g.save();
      g.shadowColor = "rgba(3,18,14,.6)";
      g.shadowBlur = 24 * k;
      g.shadowOffsetX = 8 * k;
      g.shadowOffsetY = 14 * k;
      g.fillStyle = "#e6dabd";
      g.fill(deckle);
      g.restore();
      g.save();
      g.clip(deckle);
      g.fillStyle = rad(g, -160, -120, 60, 0, 0, w * 0.62, [
        [0, "#fdf8ea"],
        [0.6, BARE],
        [1, "#ebdfc4"],
      ]);
      g.fillRect(-w / 2, -h / 2, w, h);
      // The edge thins out, and catches the light on the upper left.
      g.lineWidth = 15;
      g.strokeStyle = "rgba(196,176,132,.2)";
      g.stroke(deckle);
      g.lineWidth = 6;
      g.strokeStyle = "rgba(255,255,250,.75)";
      g.stroke(deckle);
      g.translate(-1.4, -1.8);
      g.lineWidth = 2.4;
      g.strokeStyle = "rgba(150,126,80,.45)";
      g.stroke(deckle);
      g.translate(1.4, 1.8);
      g.globalAlpha = 0.38;
      g.fillStyle = g.createPattern(tooth, "repeat");
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    },
  );

/**
 * The finished wash as a picture, and when the wet reaches each spot (in ms, on every third
 * cell). Each touch of the brush spreads from its middle, warped by the paper.
 */
function mixWash(dabs, D) {
  const warpX = noise(NX, NY, [
      [58, 1],
      [25, 0.5],
      [10, 0.16],
    ]),
    warpY = noise(NX, NY, [
      [58, 1],
      [25, 0.5],
      [10, 0.16],
    ]),
    pool = noise(NX, NY, [
      [44, 1],
      [15, 0.7],
      [6, 0.35],
    ]),
    s = sheet(NX, NY, 1),
    img = s.g.createImageData(NX, NY),
    px = img.data,
    mx = NX / STEP,
    my = NY / STEP,
    when = new Float32Array(mx * my).fill(Infinity);
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      const i = y * NX + x,
        X = (x - NX / 2) * CELL + (warpX[i] - 0.5) * 170,
        Y = (y - NY / 2) * CELL + (warpY[i] - 0.5) * 170,
        // It dries before it gets to the edge of the sheet.
        out = Math.max(Math.abs(x / NX - 0.5), Math.abs(y / NY - 0.5)) * 2,
        stop = 10 * Math.max(0, out - 0.7 - warpX[i] * 0.16) ** 1.5;
      if (stop > 1.02) continue;
      let f1 = 9,
        f2 = 9,
        r = 0,
        gr = 0,
        b = 0,
        sum = 0,
        at = Infinity;
      for (const d of dabs) {
        const f = ((X - d.x) ** 2 + (Y - d.y) ** 2) / d.r ** 2 + stop;
        if (f < f1) {
          f2 = f1;
          f1 = f;
        } else if (f < f2) f2 = f;
        if (f < 1) at = Math.min(at, d.t + f * D * 0.3);
        if (f > 5) continue;
        const w = 1 / (0.04 + f) ** 3;
        sum += w;
        r += d.c[0] * w;
        gr += d.c[1] * w;
        b += d.c[2] * w;
      }
      if (f1 > 1.02) continue;
      // Pigment lies unevenly, gathers in a dark line where the wash dried at its edge, and
      // a fainter one where two blooms met.
      const rim = clamp((f1 - 0.88) / 0.1, 0, 1) ** 2,
        // Looked up through the same warp, so that no grid shows in it.
        qx = clamp(Math.round(x + (warpY[i] - 0.5) * 70), 0, NX - 1),
        qy = clamp(Math.round(y + (warpX[i] - 0.5) * 70), 0, NY - 1),
        lie = pool[qy * NX + qx],
        seam = Math.max(0, 1 - (f2 - f1) / 0.07) * clamp((lie - 0.4) * 4, 0, 1),
        thin = lie * 0.95 + Math.random() * 0.07,
        light = lerp(0.62, 1.32, thin) * (1 - 0.42 * rim) * (1 - 0.24 * seam),
        j = i * 4;
      px[j] = (r / sum) * light;
      px[j + 1] = (gr / sum) * light;
      px[j + 2] = (b / sum) * light;
      px[j + 3] =
        255 * lerp(1.02, 0.66, thin) * smooth(clamp((1.02 - f1) / 0.05, 0, 1));
      if (x % STEP === 1 && y % STEP === 1)
        when[((y - 1) / STEP) * mx + (x - 1) / STEP] = at;
    }
  s.g.putImageData(img, 0, 0);
  return { cv: s.cv, when, mx, my };
}

/** The brush, its tip end at 0, 0 where the ferrule ends; the hair is a picture of its own. */
export const paintHandle = (k) =>
  pic(70, 480, 35, 470, k, (g) => {
    const wood = new Path2D();
    wood.moveTo(-13, -76);
    wood.bezierCurveTo(-20, -130, -19, -180, -12, -260);
    wood.bezierCurveTo(-7, -340, -5, -410, -4, -452);
    wood.quadraticCurveTo(0, -464, 4, -452);
    wood.bezierCurveTo(5, -410, 7, -340, 12, -260);
    wood.bezierCurveTo(19, -180, 20, -130, 13, -76);
    wood.closePath();
    g.fillStyle = lin(g, -19, 0, 19, 0, [
      [0, "#4a171d"],
      [0.22, "#9a4a4c"],
      [0.42, "#7a2f35"],
      [1, "#2f0d12"],
    ]);
    g.fill(wood);
    g.save();
    g.clip(wood);
    g.fillStyle = "#e6d6ae";
    g.fillRect(-20, -470, 40, 34);
    g.fillStyle = lin(g, -20, 0, 20, 0, BRASS);
    g.fillRect(-20, -436, 40, 4);
    g.fillStyle = "rgba(255,240,232,.55)";
    g.beginPath();
    g.moveTo(-10, -100);
    g.bezierCurveTo(-13.5, -150, -12, -200, -6, -300);
    g.bezierCurveTo(-9, -200, -9, -150, -7, -100);
    g.fill();
    g.restore();
    // The ferrule: seamless brass with two crimped rings.
    g.beginPath();
    g.moveTo(-19, 0);
    g.lineTo(-13.5, -84);
    g.lineTo(13.5, -84);
    g.lineTo(19, 0);
    g.quadraticCurveTo(0, 7, -19, 0);
    g.fillStyle = lin(g, -18, 0, 18, 0, BRASS);
    g.fill();
    for (const y of [-70, -58, -50]) {
      g.strokeStyle = "rgba(60,38,8,.6)";
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(-15, y);
      g.quadraticCurveTo(0, y + 4, 15, y);
      g.stroke();
      g.strokeStyle = "rgba(255,248,220,.7)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-15, y + 2);
      g.quadraticCurveTo(0, y + 6, 15, y + 2);
      g.stroke();
    }
  });
/** load: the colours of the paint in it, from the middle of the hair to its tip. */
export const paintHair = (k, load = ["#2f4438", "#164a3b", "#0c3028"]) =>
  pic(80, 130, 40, 8, k, (g) => {
    const belly = new Path2D();
    belly.moveTo(-18, -2);
    belly.bezierCurveTo(-30, 34, -25, 66, 0, 112);
    belly.bezierCurveTo(25, 66, 30, 34, 18, -2);
    belly.quadraticCurveTo(0, 5, -18, -2);
    g.save();
    g.clip(belly);
    g.fillStyle = lin(g, 0, 0, 0, 112, [
      [0, "#4d3320"],
      [0.22, "#6e4c2e"],
      [0.42, load[0]],
      [0.6, load[1]],
      [1, load[2]],
    ]);
    g.fillRect(-40, -8, 80, 130);
    for (let i = 0; i < 46; i++) {
      const x = -26 + (i / 45) * 52;
      g.strokeStyle = i % 3 ? "rgba(10,20,14,.28)" : "rgba(226,206,164,.2)";
      g.lineWidth = rnd(0.6, 1.3);
      g.beginPath();
      g.moveTo(x * 0.68, -3);
      g.bezierCurveTo(x * 1.1, 32, x * 0.95, 66, x * 0.06, 112);
      g.stroke();
    }
    g.fillStyle = lin(g, -28, 0, 28, 0, [
      [0, "rgba(0,0,0,.3)"],
      [0.3, "rgba(255,255,255,.12)"],
      [1, "rgba(0,0,0,.42)"],
    ]);
    g.fillRect(-40, -8, 80, 130);
    // Wet: the load of colour shines.
    g.fillStyle = "rgba(226,248,240,.6)";
    g.beginPath();
    g.moveTo(-13, 40);
    g.bezierCurveTo(-15, 58, -11, 74, -5, 86);
    g.bezierCurveTo(-8, 70, -9, 56, -8, 41);
    g.fill();
    g.restore();
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  // Between the question line, about 105 px down on any stage, and the foot of the stage.
  const u = Math.min(W / 1404, H / 785, (H * 0.95 - 105) / 595),
    K = k * u,
    top = H * 0.94 - 738 * u,
    size = Math.min(c.fit(W) * 1.2, 276 * u, (800 * u) / (c.len * 0.645)),
    S = size / u,
    step = S * 0.635;
  const back = live(),
    washed = live(),
    lifted = live();
  const num = number(
    c,
    root,
    W / 2,
    top + PAPER.y * u,
    size,
    `color:${BARE};opacity:0;text-shadow:0 .012em .045em #0c2f2699`,
  );
  c.final(num);
  const front = live();

  // Where the brush touches: up and down across the sheet, from left to right.
  const N = Math.max(6, c.len * 2 + 2),
    tints = mixUp([...PIGMENTS]);
  const dabs = Array.from({ length: N }, (_, i) => {
    const across = (i / (N - 1)) * 2 - 1;
    return {
      x: across * 385 + rnd(-14, 14),
      y: (i % 2 ? 1 : -1) * rnd(62, 84) * (1 - 0.35 * Math.abs(across)),
      r: rnd(196, 226),
      t: D * lerp(0.15, 0.53, i / (N - 1)),
      c: tints[i % tints.length],
    };
  });
  const wash = mixWash(dabs, D),
    { mx, my, when } = wash,
    tooth = paintTooth(),
    paper = paintPaper(tooth, K),
    handle = paintHandle(K),
    hair = paintHair(K),
    shade = pic(150, 660, 75, 500, K * 0.3, (g) => {
      g.filter = `blur(${7 * K * 0.3}px)`;
      put(g, handle, 0, 0);
      put(g, hair, 0, 0);
      g.filter = "none";
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#0b1d16";
      g.fillRect(-75, -500, 150, 660);
    });
  // The wash at full size, with the pigment settled into the tooth of the paper.
  const w = NX * CELL,
    h = NY * CELL,
    full = pic(w, h, w / 2, h / 2, K, (g) => {
      g.imageSmoothingQuality = "high";
      g.drawImage(wash.cv, -w / 2, -h / 2, w, h);
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = 0.3;
      g.fillStyle = g.createPattern(tooth, "repeat");
      g.fillRect(-w / 2, -h / 2, w, h);
    });
  const middle = (i) => (i - (c.len - 1) / 2) * step - S * 0.0075;
  const figures = pic(w, h, w / 2, h / 2, K, (g) => {
    // As the page sets its even-width figures: by the ink, the 1 a little to the left.
    g.font = `800 ${S}px Manrope, sans-serif`;
    c.digits.forEach((d, i) => {
      const m = g.measureText(d);
      g.fillText(
        d,
        middle(i) +
          (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 -
          (d === "1" ? S * 0.025 : 0),
        S * 0.368,
      );
    });
  });
  // Colour pushed off the bare figures gathers round them.
  const gathered = pic(w, h, w / 2, h / 2, K * 0.5, (g) => {
    g.filter = `blur(${7 * K * 0.5}px)`;
    g.globalAlpha = 0.6;
    put(g, figures, 0, 0);
    put(g, figures, 0, 3);
    g.globalCompositeOperation = "source-in";
    g.filter = "none";
    g.globalAlpha = 1;
    g.fillStyle = "#0a2c25";
    g.fillRect(-w / 2, -h / 2, w, h);
  });

  // The figures cut out of the bare sheet.
  const bare = pic(w, h, w / 2, h / 2, K, (g) => {
    put(g, figures, 0, 0);
    g.globalCompositeOperation = "source-in";
    put(g, paper, 0, 0);
  });
  // What the way out takes along: the wash, and where the sheet still shows it.
  num.rv = {
    u,
    wash: full,
    gathered,
    paper,
    layers: [lifted.cv, washed.cv],
  };
  const grid = () => {
      const s = sheet(mx, my, 1),
        img = s.g.createImageData(mx, my);
      return { ...s, img, px: new Uint32Array(img.data.buffer) };
    },
    reach = grid(),
    edge = grid(),
    clear = grid(),
    drift = noise(mx, my, [
      [18, 1],
      [7, 0.6],
      [3, 0.3],
    ]),
    // When each column of the grid begins to clear: figure by figure, from the left.
    clears = Float32Array.from({ length: mx }, (_, x) => {
      const q = clamp(((x / mx - 0.5) * w) / (step * c.len) + 0.5, 0, 1);
      return D * lerp(0.6, 0.72, q);
    });
  // What a spot shows by the time since it was wetted, in 256 steps over AGE: it takes the
  // colour; at the front that is darker, and just behind it is a wet shine.
  const AGE = D * 0.32,
    soaked = new Uint32Array(256),
    fronts = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const a = i / 255;
    soaked[i] = Math.round(clamp(a / 0.11, 0, 1) * 255) * 2 ** 24;
    fronts[i] =
      a < 0.34
        ? Math.round(Math.sin((a / 0.34) * Math.PI) * 105) * 2 ** 24 + 0x2a300c
        : Math.round(Math.sin(((a - 0.34) / 0.66) * Math.PI) * 34) * 2 ** 24 +
          0xfff6ea;
  }
  const spread = (t) => {
    const lifting = t >= D * 0.6;
    for (let i = 0; i < when.length; i++) {
      const a = t - when[i],
        q = a > 0 ? Math.min(255, (a / AGE) * 255) | 0 : 0;
      reach.px[i] = soaked[q];
      edge.px[i] = fronts[q];
      if (lifting)
        clear.px[i] =
          Math.round(
            clamp(
              ((t - clears[i % mx]) / (D * 0.12) - drift[i] * 0.85) * 4,
              0,
              1,
            ) * 255,
          ) *
          2 ** 24;
    }
    for (const s of [reach, edge, clear]) s.g.putImageData(s.img, 0, 0);
    const lay = (q, s) => q.drawImage(s.cv, -w / 2, -h / 2, w, h),
      g = washed.g;
    lay(g, reach);
    g.globalCompositeOperation = "source-in";
    put(g, full, 0, 0);
    g.globalCompositeOperation = "source-atop";
    lay(g, edge);
    if (!lifting) return;
    g.globalAlpha = smooth(span(t, 0.66 * D, 0.86 * D)) * 0.9;
    put(g, gathered, 0, 0);
    const b = lifted.g;
    lay(b, clear);
    b.globalCompositeOperation = "source-in";
    put(b, bare, 0, 0);
  };

  // Drops shaken off the brush, out on the margins.
  const drop = pic(40, 40, 20, 20, K, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 16, [
      [0, "rgba(38,92,84,.62)"],
      [0.72, "rgba(34,84,78,.7)"],
      [0.92, "rgba(16,58,52,.95)"],
      [1, "rgba(16,58,52,0)"],
    ]);
    g.fillRect(-20, -20, 40, 40);
  });
  const drops = Array.from({ length: 34 }, (_, i) => {
    const d = dabs[i % N];
    return {
      x: clamp(d.x * 1.12 + rnd(-70, 70), -500, 500),
      y: (i % 3 ? 1 : -1) * rnd(212, 252),
      s: rnd(0.12, 0.5) * (i % 5 ? 1 : 1.5),
      t: d.t + rnd(0.01, 0.05) * D,
    };
  }).filter(({ x, y }) => {
    // Only on what stays bare.
    const col = Math.round((x / w + 0.5) * mx),
      line = Math.round((y / h + 0.5) * my);
    return !Number.isFinite(when[line * mx + col]);
  });

  const OUT = { x: 900, y: -260 };
  await play(c, (t, dt) => {
    // Once it is dry the wash is left as it is.
    const dry = t > D * 0.96;
    for (const l of dry ? [back, front] : [back, washed, lifted, front]) {
      l.begin(t, dt);
      l.g.globalCompositeOperation = "source-over";
    }
    const g = back.g,
      f = front.g,
      come = easeOut(span(t, 0, 0.13 * D));
    for (const q of dry ? [g, f] : [g, washed.g, lifted.g, f]) {
      q.translate(W / 2, top + (PAPER.y + (1 - come) * 40) * u);
      q.scale(u, u);
      q.globalAlpha = clamp(t / (0.09 * D), 0, 1);
    }
    put(g, paper, 0, 0);
    if (t > dabs[0].t && !dry) spread(t);
    for (const d of drops) {
      const q = easeOut(span(t, d.t, d.t + 0.05 * D));
      if (q > 0) putAt(g, drop, d.x, d.y, { sx: d.s * q });
    }
    num.style.opacity = smooth(span(t, 0.82 * D, 0.88 * D));

    // The brush: pressed down at each touch, lifted in an arc to the next, then away.
    const i = dabs.findIndex((d) => d.t > t),
      last = dabs[N - 1];
    let x, y, high;
    if (i === 0) {
      const q = easeInOut(span(t, 0.02 * D, dabs[0].t));
      x = lerp(OUT.x * -0.2, dabs[0].x, q);
      y = lerp(OUT.y - 200, dabs[0].y, q);
      high = 1 - q;
    } else if (i > 0) {
      const a = dabs[i - 1],
        q = easeInOut(span(t, lerp(a.t, dabs[i].t, 0.18), dabs[i].t));
      x = lerp(a.x, dabs[i].x, q);
      y = lerp(a.y, dabs[i].y, q);
      high = Math.sin(Math.PI * q) * 0.3;
      y -= high * 90;
    } else {
      const q = span(t, last.t + 0.03 * D, last.t + 0.2 * D) ** 1.8;
      if (q >= 1) return;
      x = lerp(last.x, OUT.x, q);
      y = lerp(last.y, OUT.y, q);
      high = q;
    }
    const near = Math.min(...dabs.map((d) => Math.abs(t - d.t - 0.006 * D))),
      press = Math.max(0, 1 - (near / (0.03 * D)) ** 2),
      lean = 0.66 - 0.05 * press + high * 0.1;
    // The tip stays where it is while the hair gives under it; the shadow meets it there.
    const give = 1 - 0.26 * press,
      hold = (dx, dy, paint) => {
        f.save();
        f.translate(x + dx, y + dy);
        f.rotate(lean);
        f.translate(0, -112 * give);
        paint();
        f.restore();
      };
    hold(6 + high * 90, 9 + high * 120, () =>
      putAt(f, shade, 0, 0, { sx: 1, sy: give, o: 0.42 - high * 0.3 }),
    );
    hold(0, 0, () => {
      put(f, handle, 0, 0);
      f.rotate(-0.12 * press + high * 0.05);
      f.scale(1 + 0.24 * press, give);
      put(f, hair, 0, 0);
    });
  });
}
