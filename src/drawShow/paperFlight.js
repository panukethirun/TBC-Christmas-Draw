// The paper-plane scenes, single (engine.js) and group (groupEngine.js), on the stage's own
// night sky. Planes sweep in from outside the picture, one for each winner: close by at
// first, shaking the snow off their wings, then away into the sky and round in a loop. Each
// comes back in close and opens fold by fold (paperPlane.js) into the letter it was made of,
// with the number written on it.
import {
  clamp,
  easeInOut,
  mixUp,
  paintGlow,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";
import { drawPlane, facing, foldable, route } from "./paperPlane.js";

/** A letter is this many times as wide as it is high. */
export const LETTER = 1.42;
const FLAT = TAU / 4;
const lerp = (a, b, q) => a + (b - a) * q;

/* ---------- the letter ---------- */

const BORDER = 0.036;
const WINE = "#8f4242",
  GREEN = "#3c6f5b";
// The written side: cream paper with an airmail edge and the marks of its folds.
function letterFront(g) {
  const L = LETTER,
    q = g.createLinearGradient(0, -0.5, L * 0.5, 0.5);
  q.addColorStop(0, "#fffaf0");
  q.addColorStop(1, "#f3e9d4");
  g.fillStyle = q;
  g.fillRect(0, -0.5, L, 1);
  // Slanted stripes round the edge.
  g.save();
  g.beginPath();
  g.rect(0, -0.5, L, 1);
  g.rect(BORDER, -0.5 + BORDER, L - BORDER * 2, 1 - BORDER * 2);
  g.clip("evenodd");
  const w = 0.052;
  for (let i = -24; i < L / w + 24; i++) {
    if (i % 2) continue;
    g.fillStyle = i % 4 ? GREEN : WINE;
    g.beginPath();
    g.moveTo(i * w, 0.5);
    g.lineTo((i + 1) * w, 0.5);
    g.lineTo((i + 1) * w + 0.5, -0.5);
    g.lineTo(i * w + 0.5, -0.5);
    g.fill();
  }
  g.restore();
  // Every crease shows as a fine line, light on one side.
  const mark = (x0, y0, x1, y1) => {
    for (const [c, d] of [
      ["#b39f7a55", 0],
      ["#ffffffb0", 0.004],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = 0.004;
      g.beginPath();
      g.moveTo(x0, y0 + d);
      g.lineTo(x1, y1 + d);
      g.stroke();
    }
  };
  mark(0, 0, L, 0);
  for (const m of [1, -1])
    for (const a of [(7.5 * TAU) / 360, TAU / 16, TAU / 8]) {
      const far = Math.min(L, 0.5 / Math.tan(a));
      mark(L - far, m * far * Math.tan(a), L, 0);
    }
}
// The outside: pale sage with a scatter of snowflakes.
function letterBack(g) {
  g.fillStyle = "#d5dfcd";
  g.fillRect(0, -0.5, LETTER, 1);
  g.strokeStyle = "#ffffffb8";
  g.lineCap = "round";
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6; j++)
      snowflake(
        g,
        0.09 + i * 0.16 + (j % 2) * 0.08,
        -0.42 + j * 0.17,
        (i + j) % 3 ? 0.022 : 0.036,
      );
}

/* ---------- the scene ---------- */

// How large a plane is along its way, against its open letter: close by as it comes in, far
// off at the top of its loop, and near again where it opens.
const CLOSE = 1.15,
  AWAY = 0.34,
  NEAR = 0.66,
  TURN = 0.6; // how far along the way it is furthest off
const soft = (q) => q * q * (3 - 2 * q);
const sizeAt = (u) =>
  u < TURN
    ? lerp(CLOSE, AWAY, soft(u / TURN))
    : lerp(AWAY, NEAR, soft((u - TURN) / (1 - TURN)));

// Fast as it comes in, slower towards its place: how far along the way it is at q of its
// time, and the other way about.
const PACE = 1.55;
const gone = (q) => 1 - (1 - q) ** PACE;
const whenAt = (u) => 1 - (1 - u) ** (1 / PACE);

/**
 * letters: for each number { x, y, the middle of its letter when open; s, its height; go: when
 * its plane comes in; near: when it has come in close; open: when it lies open;
 * card(el): puts the number in el }. passing: how many small planes go by far off.
 */
export function paperFlight({ root, W, H, D, letters, passing = 0 }) {
  const { live } = stage(root, W, H),
    air = live(),
    base = live(),
    inks = document.createElement("div"),
    over = live();
  inks.className = "pv-inks";
  over.cv.before(inks);

  /* the planes */
  const n = letters.length,
    paper = foldable({
      L: LETTER,
      front: letterFront,
      back: letterBack,
      r: 0.012,
      q: Math.min(
        720,
        Math.max(...letters.map((l) => l.s)) *
          Math.min(devicePixelRatio || 1, 2),
      ),
    });
  // Each comes in from its own side and at its own slant.
  const first = Math.random() < 0.5 ? 1 : -1,
    slants = mixUp([0.04, -0.3, 0.32, -0.12, 0.2]);
  const T0 = Math.min(...letters.map((l) => l.go));
  const planes = letters.map((l, i) => {
    // Which way it flies: towards the nearer edge, or its loop would be outside the picture.
    const edge = l.x < W * 0.38 ? -1 : l.x > W * 0.62 ? 1 : 0,
      m = edge || (i % 2 ? -first : first),
      // The loop, its size, and where it is flown before the plane turns in to its place.
      R = Math.min(H * 0.16, W * 0.12) * rnd(0.94, 1.08),
      a = slants[i % slants.length] * (n === 1 ? 0.5 : 1),
      at = (dx, dy) => [
        l.x - m * (dx * Math.cos(a) + dy * Math.sin(a)),
        l.y + dy * Math.cos(a) - dx * Math.sin(a),
      ],
      c = [l.s * LETTER * 0.36 + R * 0.7, -R * 0.75],
      ring = [0.62, 0.1, -0.5, -1.05, -1.6, -2.2, -2.85, -3.5, -4.1, -4.7].map(
        (q) => at(c[0] - Math.cos(q) * R, c[1] + Math.sin(q) * R),
      ),
      // From outside the picture, every third one from high up, down past us and up again.
      wide = l.s * CLOSE * LETTER * 0.6,
      from = [
        m > 0 ? -wide : W + wide,
        H * (i % 3 === 2 ? rnd(0.08, 0.2) : rnd(0.66, 0.8)),
      ],
      dip = (q, y) => [lerp(from[0], ring[0][0], q), y],
      low = Math.min(H * 0.86, Math.max(H * 0.76, ring[0][1] + H * 0.12)),
      way = route([
        from,
        dip(0.42, lerp(from[1], low, 0.8)),
        dip(0.78, low - H * 0.02),
        ...ring,
        at(l.s * 0.34, l.s * 0.03),
        [l.x, l.y],
      ]);
    const level = m > 0 ? 0 : Math.PI,
      el = document.createElement("div");
    el.className = "pv-letter";
    el.style.cssText = `width:${l.s * LETTER}px;height:${l.s}px;font-size:${l.s}px;opacity:0`;
    const hi = document.createElement("p");
    hi.textContent = "Merry Christmas";
    el.append(hi);
    inks.append(el);
    l.card(el);
    return {
      ...l,
      m,
      el,
      way,
      // Level, by the shorter way round from the heading it arrives with.
      turnIn: level + TAU * Math.round((way.end - level) / TAU),
      sway: rnd(0, TAU),
      // The snow that comes off its wings, by where on the way it falls.
      dust: Array.from({ length: n > 1 ? 24 : 40 }, () => {
        const u = rnd(0.02, 0.8),
          p = way.at(u),
          size = l.s * sizeAt(u),
          off = rnd(-0.3, 0.3) * size;
        return {
          at: l.go + whenAt(u) * (l.near - l.go),
          x: p.x - Math.sin(p.heading) * off,
          y: p.y + Math.cos(p.heading) * off,
          // Carried along a little by the plane.
          vx: Math.cos(p.heading) * size * rnd(0.1, 0.45),
          vy: Math.sin(p.heading) * size * rnd(0.05, 0.25),
          r: Math.max(H * 0.004, size * rnd(0.012, 0.028)),
          ms: rnd(420, 820),
        };
      }),
    };
  });

  /* snow in the air */
  const flakes = Array.from({ length: 46 }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      d: rnd(0.35, 1),
      ph: rnd(0, TAU),
    })),
    fleck = paintGlow(H * 0.01, "240,248,244", 2),
    shade = softShade(H * 0.4);

  // Others far off, on their way to somebody else.
  const others = Array.from({ length: passing }, (_, i) => ({
    m: i % 2 ? 1 : -1,
    y: H * (0.1 + 0.8 * ((i * 0.618) % 1)),
    s: H * rnd(0.045, 0.075),
    from: T0 + (D - T0) * (0.12 + (0.62 * i) / Math.max(1, passing)),
    ms: rnd(1900, 2500),
    ph: rnd(0, TAU),
  }));
  const drawOthers = (g, t) => {
    for (const o of others) {
      const q = (t - o.from) / o.ms;
      if (q <= 0 || q >= 1.1) continue;
      const at = (v) => [
        o.m > 0 ? lerp(-0.06, 1.06, v) * W : lerp(1.06, -0.06, v) * W,
        o.y + Math.sin(v * 5 + o.ph) * H * 0.05 - v * H * 0.06,
      ];
      const [x, y] = at(q),
        [x2, y2] = at(q + 0.01);
      g.save();
      g.globalAlpha = 0.6;
      g.strokeStyle = "rgba(255,246,221,.45)";
      g.lineWidth = H * 0.003;
      g.setLineDash([H * 0.012, H * 0.012]);
      g.beginPath();
      for (let i = 0; i <= 10; i++) g.lineTo(...at(q - 0.02 - i * 0.014));
      g.stroke();
      g.setLineDash([]);
      drawPlane(g, g, paper, {
        x,
        y,
        s: o.s,
        pose: facing({
          heading: Math.atan2(y2 - y, x2 - x),
          m: o.m,
          tilt: 0.62 + 0.12 * Math.sin(q * 9 + o.ph),
        }),
        open: 0,
      });
      g.restore();
    }
  };

  function step(t, dt) {
    air.begin(t, dt);
    base.begin(t, dt);
    over.begin(t, dt);
    const g = base.g,
      up = over.g;

    for (const f of flakes) {
      const y = (f.y + t * H * 0.00012 * f.d) % (H * 1.04),
        s = H * 0.009 * f.d;
      air.g.globalAlpha = 0.25 + 0.5 * f.d;
      air.g.drawImage(
        fleck.cv,
        f.x + Math.sin(t / 420 + f.ph) * H * 0.012 - s,
        y - s - H * 0.02,
        s * 2,
        s * 2,
      );
    }
    air.g.globalAlpha = 1;
    drawOthers(air.g, t);

    for (const o of planes) {
      if (t < o.go) continue;
      shed(up, o, t);
      if (t < o.open) wake(g, o, t);
      const q = clamp((t - o.go) / (o.near - o.go), 0, 1),
        along = gone(q),
        at = o.way.at(along),
        close = clamp((t - o.near) / (o.open - o.near), 0, 1),
        k = easeInOut(clamp(close * 1.5, 0, 1)),
        // Keel, long edges, corners: one after another, each with a small rest.
        fold = [
          [0, 0.4],
          [0.36, 0.7],
          [0.7, 1],
        ].map(([a, b]) => easeInOut(clamp((close - a) / (b - a), 0, 1))),
        open = fold[0] < 1 ? fold[0] : fold[1] < 1 ? 1 + fold[1] : 2 + fold[2],
        // The open sheet sways a little on the air before it lies still.
        rest = clamp((t - o.near) / Math.max(1, D * 0.985 - o.near), 0, 1),
        sway =
          Math.sin(rest * 7 + 0.6) * (1 - rest) ** 1.5 * Math.min(1, close * 3),
        heading = lerp(at.heading, o.turnIn, k) + sway * 0.05,
        s = lerp(sizeAt(along), 1, k) * o.s,
        x = at.x,
        y = at.y - Math.sin(Math.PI * close) * o.s * 0.05;
      const pose = facing({
        heading,
        m: o.m,
        tilt: lerp(0.62 + 0.26 * Math.sin(q * TAU), FLAT, k) + sway * 0.2,
        // Away from us at first, then back.
        toward: -0.4 * Math.sin(TAU * Math.min(1, along * 0.85)) * (1 - k),
        roll: (1 - k) * 0.22 * Math.sin(q * 9 + o.sway) * q,
      });
      if (fold[2] > 0) {
        // The shade of the paper on the air behind it, as it opens.
        g.globalAlpha = fold[2] ** 2 * 0.8;
        g.drawImage(
          shade.cv,
          x - s * LETTER * 0.62,
          y - s * 0.56,
          s * LETTER * 1.24,
          s * 1.24,
        );
        g.globalAlpha = 1;
      }
      drawPlane(up, g, paper, { x, y, s, pose, open });
      const { ex, ey } = pose,
        z = (s / o.s) * o.m;
      o.el.style.opacity = clamp((open - 1.3) / 0.7, 0, 1);
      o.el.style.transform =
        rest >= 1 && open >= 3
          ? `translate(${o.x}px,${o.y}px) translate(-50%,-50%)`
          : `translate(${x}px,${y}px) matrix(${ex[0] * z},${ex[1] * z},${ey[0] * z},${ey[1] * z},0,0) translate(-50%,-50%)`;
    }
  }

  // The way it came, in fine dashes that fade behind it.
  function wake(g, o, t) {
    const old = clamp((t - o.near) / 260, 0, 1);
    if (old >= 1) return;
    const now = gone(clamp((t - o.go) / (o.near - o.go), 0, 1));
    g.lineCap = "round";
    let last = null;
    for (let i = 0; i <= 90; i++) {
      const u = now - (i / 90) * ((H * 1.05) / o.way.len);
      if (u <= 0) break;
      const at = o.way.at(u),
        on = ((u * o.way.len) / (H * 0.034)) % 1 < 0.56,
        pt = [at.x, at.y + (i / 90) * H * 0.02];
      if (last && on && i > 7) {
        g.strokeStyle = `rgba(255,246,221,${0.62 * (1 - i / 90) * (1 - old)})`;
        // Finer the further off.
        g.lineWidth = H * 0.011 * sizeAt(u) * (1 - (i / 90) * 0.5);
        g.beginPath();
        g.moveTo(...last);
        g.lineTo(...pt);
        g.stroke();
      }
      last = pt;
    }
  }

  // The snow off its wings: thrown on a little, then falling.
  function shed(g, o, t) {
    for (const f of o.dust) {
      const q = (t - f.at) / f.ms;
      if (q <= 0 || q >= 1) continue;
      const on = 1 - (1 - q) ** 2;
      g.globalAlpha = 0.85 * (1 - q) ** 1.2;
      g.drawImage(
        fleck.cv,
        f.x + f.vx * on - f.r,
        f.y + f.vy * on + H * 0.09 * q * q - f.r,
        f.r * 2,
        f.r * 2,
      );
    }
    g.globalAlpha = 1;
  }

  // For what follows (paperMail.js): the paper itself, and the way out of the scene.
  root.paperRig = {
    art: paper.flat.front,
    leave(ms) {
      for (const e of [base.cv, over.cv, inks]) e.style.visibility = "hidden";
      root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ms,
        easing: "cubic-bezier(.4,0,.7,1)",
        fill: "forwards",
      });
    },
  };
  return { step };
}

function softShade(h) {
  const s = sheet(LETTER * 1.24 * h, 1.24 * h, 0.5);
  s.g.shadowColor = "#04140fb0";
  s.g.shadowBlur = h * 0.035;
  s.g.shadowOffsetY = h * 0.012;
  s.g.fillStyle = "#04140f";
  s.g.fillRect(LETTER * 0.12 * h, 0.06 * h, LETTER * h, h);
  return s;
}
