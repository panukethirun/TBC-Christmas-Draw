// After the jack-in-the-box: the sign ducks, springs clean out of the chest and bounces over
// to the centre, its spring trailing after it. For the colour, harlequin patches spring up
// over the sign one after another from the middle out, until they are the card. The
// celebration is a row of small chests that pop open with springs, stars and paper curls.
import {
  clamp,
  easeInOut,
  easeOut,
  fir,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  BRASS,
  CREAM,
  disc,
  easeBack,
  groundShadow,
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
  BH,
  BW,
  DEEP,
  drawSpring,
  DX,
  DY,
  LIP,
  paintFront,
  paintLid,
  paintSide,
  paintSign,
  SH,
} from "./jackbox.js";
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

/** Goes through [t, value, ease] and stays at the last value. */
const track = (keys) => (t) => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [t0, a] = keys[i - 1],
    [t1, b, ease = smooth] = keys[i];
  return lerp(a, b, ease(span(t, t0, t1)));
};
const up = (q) => 1 - (1 - q) ** 2,
  down = (q) => q * q;

const LEAVES = 0.25, // when the spring comes out of the chest, in parts of the time
  LANDS = 0.69;

function carry(o) {
  const { card, number, kx, ky, ms, delay = 0 } = o,
    rv = o.finals[0]?.rv;
  if (!rv) return void travel(o, { peak: 1.12, up: 0.3, turn: -3 });
  rv.left = performance.now();
  const { sign, s } = rv,
    em = parseFloat(getComputedStyle(number).fontSize),
    f = field(card, number, { pad: { l: 0.7, r: 0.7, t: 0.7, b: 2.6 } }),
    { g } = f,
    T = (q) => q * ms,
    // As high as the stage lets it, seen from where the card will be.
    box = number.getBoundingClientRect(),
    apex = clamp(
      box.top +
        box.height / 2 -
        o.scene.getBoundingClientRect().top -
        0.86 * em,
      0.2 * em,
      0.62 * em,
    );
  const Y = track([
      [0, o.y],
      [T(0.13), o.y + 44 * s, easeInOut],
      [T(0.46), -apex, up],
      [T(LANDS), 0, down],
      [T(0.74), 0.09 * em, up],
      [T(0.84), -0.13 * em, up],
      [T(0.93), 0.03 * em, down],
      [ms, 0],
    ]),
    X = track([
      [T(0.13), o.x],
      [T(LANDS), 0],
    ]),
    Z = track([
      [T(0.13), 0],
      [T(0.5), 1.12, easeInOut],
      [T(LANDS), 1],
    ]),
    A = track([
      [T(0.13), 0],
      [T(0.3), -0.09, up],
      [T(0.55), 0.06],
      [T(LANDS), -0.03],
      [T(0.8), 0.03],
      [T(0.92), -0.012],
      [ms, 0],
    ]),
    // How flat the landing presses it.
    P = track([
      [T(LANDS - 0.02), 0],
      [T(0.74), 1, up],
      [T(0.83), -0.5],
      [T(0.93), 0.35],
      [ms, 0],
    ]);
  const at = (t) => {
    const z = Z(t),
      p = P(t) * 0.05;
    return {
      x: X(t),
      y: Y(t),
      a: A(t),
      sx: lerp(kx, 1, z) * (1 + p),
      sy: lerp(ky, 1, z) * (1 - p),
    };
  };
  const steps = 60;
  card.animate(
    Array.from({ length: steps + 1 }, (_, i) => {
      const q = at((i / steps) * ms);
      return {
        transform: `translate(${q.x}px, ${q.y}px) rotate(${q.a}rad) scale(${q.sx}, ${q.sy})`,
      };
    }),
    { duration: ms, delay, fill: "backwards" },
  );
  // The spring's foot, on the stage: held in the chest, then whipping after the sign, then
  // set down under it.
  const low = (SH / 2 + 8) * s,
    rest = low / ky + 0.55 * em,
    inChest = o.y + rv.foot - rv.y,
    rim = o.y + rv.rim - rv.y,
    foot = { x: o.x, y: inChest, vx: 0, vy: 0 },
    ground = groundShadow(0.62 * em, 0.08 * em, 1, 0.6);
  // Once it is out it is shorter, as densely wound as before: COILS of its nine.
  const COILS = 6;
  let inside = true, // some of it is still behind the front of the chest
    whole = true;
  const draw = (t, dt) => {
    const q = at(t),
      foots = t < T(LEAVES),
      sec = Math.min(dt, 34) / 1000;
    if (!foots && whole) {
      whole = false;
      foot.y = lerp(q.y + low / ky, foot.y, COILS / 9);
    }
    if (!foots && t < T(LANDS)) {
      // It hangs from the sign by its own pull, a little behind.
      const tx = q.x - q.a * 0.5 * em,
        ty = q.y + low / ky + 0.4 * em;
      for (let i = 0; i < 4; i++) {
        const d = sec / 4;
        foot.vx += ((tx - foot.x) * 900 - foot.vx * 26) * d;
        foot.vy += ((ty - foot.y) * 900 - foot.vy * 26) * d;
        foot.x += foot.vx * d;
        foot.y += foot.vy * d;
      }
      const near = smooth(span(t, T(LANDS - 0.09), T(LANDS)));
      foot.x = lerp(foot.x, 0, near);
      foot.y = lerp(foot.y, rest, near);
    } else if (!foots) {
      foot.x = 0;
      foot.y = rest;
    }
    // From the stage into the field, in the scene's pixels.
    const cos = Math.cos(-q.a),
      sin = Math.sin(-q.a),
      into = (x, y) => {
        const u = x - q.x,
          v = y - q.y;
        return [
          ((u * cos - v * sin) / q.sx) * kx,
          ((u * sin + v * cos) / q.sy) * ky,
        ];
      };
    f.wipe();
    g.save();
    g.scale(1 / kx, 1 / ky);
    if (t > T(LANDS - 0.12)) {
      const [x, y] = into(0, rest + 0.03 * em);
      putAt(g, ground, x, y, {
        sx: kx,
        o: span(t, T(LANDS - 0.12), T(LANDS)),
      });
    }
    const [x, y] = into(foot.x, foot.y);
    g.save();
    inside &&= foots || (foot.y > rim && t < T(0.5));
    if (inside) {
      // What is still in the chest is behind its front.
      const [, edge] = into(0, rim);
      g.beginPath();
      g.rect(-2e3, -2e3, 4e3, 2e3 + edge);
      g.clip();
    }
    drawSpring(g, s, x, y, 0, low - 3 * s, whole ? 9 : COILS);
    g.restore();
    put(g, sign, 0, -3 * s);
    g.restore();
  };
  // The colour step finds it standing here.
  f.cv.rig = { sign, s, kx, ky, foot: rest, ground };
  draw(0, 0);
  frames(f.cv, ms + delay, (t, dt) => draw(Math.max(0, t - delay), dt));
}

/** The chest claps shut and drops out of the picture, hopping once. */
const exit = (scene, ms) => {
  scene.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "translateY(-1.6%)", offset: 0.34, easing: "ease-in" },
      { transform: "translateY(72%)", offset: 0.8 },
      { transform: "translateY(72%)" },
    ],
    { duration: ms, fill: "forwards" },
  );
};

/** One harlequin patch, a x b from its middle: a cushion with a stitched edge. */
const paintPatch = (a, b, c, k) => {
  const m = Math.max(a, b) * 0.25;
  return pic((a + m) * 2, (b + m) * 2, a + m, b + m, k, (g) => {
    const lozenge = (q) =>
      poly(g, [
        [0, -b * q],
        [a * q, 0],
        [0, b * q],
        [-a * q, 0],
      ]);
    lozenge(1.012);
    g.fillStyle = c[1];
    g.fill();
    // Each side takes the light in its own way, only a little.
    const sides = [
      [-1, -1, "rgba(255,246,226,.2)"],
      [1, -1, "rgba(255,246,226,.07)"],
      [1, 1, "rgba(38,16,4,.17)"],
      [-1, 1, "rgba(38,16,4,.08)"],
    ];
    for (const [x, y, tint] of sides) {
      poly(g, [
        [x * a, 0],
        [0, y * b],
        [0, y * b * 0.86],
        [x * a * 0.86, 0],
      ]);
      g.fillStyle = tint;
      g.fill();
    }
    g.save();
    lozenge(1);
    g.clip();
    g.fillStyle = rad(g, -a * 0.2, -b * 0.3, 0, 0, 0, a * 0.9, [
      [0, c[0]],
      [0.7, tone("#ffffff", 0, 0)],
    ]);
    g.fillRect(-a, -b, a * 2, b * 2);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = i % 2 ? "rgba(255,246,226,.12)" : "rgba(38,16,4,.1)";
      g.fillRect(rnd(-a, a), rnd(-b, b), rnd(1, 5), 0.8);
    }
    g.restore();
    lozenge(0.8);
    g.setLineDash([a * 0.055, a * 0.05]);
    g.lineCap = "round";
    g.strokeStyle = "rgba(255,240,206,.55)";
    g.lineWidth = Math.max(1, a * 0.018);
    g.stroke();
  });
};

const SPREAD = 560, // the last patch springs up
  POP = 270; // how long one takes
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((c) => c.rig),
    f = field(card, number, { pad: { l: 0.7, r: 0.7, t: 0.7, b: 1.4 } }),
    { g, w, h, em, corner } = f,
    s0 = em / 190,
    rig = old?.rig ?? { sign: paintSign(s0, f.k), s: s0, kx: 1, ky: 1 },
    { sign, s, kx, ky } = rig;
  // The harlequin: nine patches along the card, five up, more round the edge.
  const a = w / 9,
    b = h / 5,
    tones = [
      [tone(band, 0.3, 0.5), band],
      [tone(band, 0.32, 0.45), tone(band, 0.13)],
      [tone(band, 0.2, 0.5), tone(band, -0.17)],
    ].map((c) => paintPatch(a, b, c, f.k)),
    shade = pic(a * 2.8, b * 2.8, a * 1.4, b * 1.4, 0.6, (q) => {
      q.scale(1, b / a);
      q.fillStyle = rad(q, 0, 0, a * 0.2, 0, 0, a * 1.35, [
        [0, "rgba(38,16,4,.5)"],
        [0.6, "rgba(38,16,4,.24)"],
        [1, "rgba(38,16,4,0)"],
      ]);
      q.fillRect(-a * 1.4, -a * 1.4, a * 2.8, a * 2.8);
    }),
    patches = [];
  for (let j = -6; j <= 6; j++)
    for (let i = -10; i <= 10; i++) {
      if ((i + j) % 2) continue;
      const x = i * a,
        y = j * b;
      if (Math.abs(x) > w / 2 + a * 0.9 || Math.abs(y) > h / 2 + b * 0.9)
        continue;
      const far = Math.hypot(x / (w / 2), (y / (h / 2)) * 0.8);
      patches.push({
        x,
        y,
        spr: tones[((((i - j) / 2 + j * 2) % 3) + 3) % 3],
        at: 40 + (SPREAD - 40) * clamp(far / 1.35, 0, 1) + rnd(-26, 26),
        turn: rnd(-0.5, 0.5),
      });
    }
  patches.sort((p, q) => p.at - q.at);
  const all = Math.max(...patches.map((p) => p.at)) + POP;

  // Its figures in cream lie over the dark ones, let out as the patches get there.
  const twin = number.cloneNode(true);
  twin.removeAttribute("data-testid");
  twin.setAttribute("aria-hidden", "true");
  twin.classList.add("cx");
  twin.style.cssText = `left:${number.offsetLeft}px;top:${number.offsetTop}px;width:${w}px;height:${h}px;margin:0;z-index:0;clip-path:circle(0px)`;
  twin.style.setProperty("--look-color", CREAM);
  twin.style.setProperty(
    "--look-text-shadow",
    getComputedStyle(layer).textShadow,
  );
  card.append(twin);
  // It ducks, and jumps as the first ones hit it; the last ones make it swell.
  card.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "translateY(2.5%) scale(1.03, .95)", offset: 0.07 },
      { transform: "translateY(-3%) scale(.99, 1.03)", offset: 0.2 },
      { transform: "none", offset: 0.34 },
      { transform: "scale(1.015)", offset: 0.6 },
      { transform: "scale(1.06)", offset: 0.76, easing: "ease-in-out" },
      { transform: "scale(.985)", offset: 0.88, easing: "ease-in-out" },
      { transform: "none" },
    ],
    { duration: all + 330 },
  );
  const draw = (t) => {
    f.wipe();
    old?.remove();
    const lit = Math.max(0, t - 40 - POP * 0.42) / (SPREAD - 40);
    if (lit < 1.1)
      twin.style.clipPath = `ellipse(${lit * 1.35 * (w / 2)}px ${(lit * 1.35 * h) / 1.6}px)`;
    else {
      twin.style.clipPath = "none";
      number.style.setProperty("--look-color", CREAM);
    }
    // The sign shrinks away behind them.
    const small = smooth(span(t, SPREAD * 0.4, SPREAD * 0.95)),
      bare = t < all;
    if (rig.foot && t < 200) {
      // The spring snaps up behind the sign.
      const q = down(span(t, 30, 190));
      putAt(g, rig.ground, 0, rig.foot + 0.03 * em, { sx: 1 - q, o: 1 - q });
      g.save();
      g.scale(1 / kx, 1 / ky);
      drawSpring(
        g,
        s,
        0,
        lerp(rig.foot * ky, (SH / 2 - 40) * s, q),
        0,
        (SH / 2 + 5) * s,
        6,
      );
      g.restore();
    }
    if (bare) {
      g.save();
      g.scale((1 - small * 0.24) / kx, (1 - small * 0.24) / ky);
      put(g, sign, 0, -3 * s);
      g.restore();
    }
    g.save();
    cardPath(g, w, h, corner);
    g.clip();
    for (const p of patches) {
      const q = span(t, p.at, p.at + POP);
      if (!q) continue;
      const z = easeBack(q),
        high = Math.sin(Math.PI * clamp(q * 1.25, 0, 1));
      if (q < 1)
        putAt(g, shade, p.x + a * 0.08 * high, p.y + b * 0.25 * high, {
          sx: z * 1.02,
          o: high,
        });
      putAt(g, p.spr, p.x, p.y - b * 0.16 * high, {
        a: p.turn * (1 - easeOut(q)),
        sx: z * (1 + 0.16 * high),
      });
    }
    // A brass stud where the points of four patches meet.
    for (const p of patches) {
      const q = span(t, p.at + POP * 0.8, p.at + POP * 1.5);
      if (q) putAt(g, stud, p.x + a, p.y, { sx: easeBack(q) });
    }
    g.restore();
  };
  const stud = pic(em * 0.1, em * 0.1, em * 0.05, em * 0.05, f.k, (q) => {
    q.fillStyle = "rgba(38,16,4,.45)";
    disc(q, em * 0.004, em * 0.009, em * 0.028);
    q.fill();
    q.fillStyle = rad(q, -em * 0.009, -em * 0.01, 0, 0, 0, em * 0.026, [
      [0, "#fff3cf"],
      [0.5, "#d0aa62"],
      [1, "#6d4f20"],
    ]);
    disc(q, 0, 0, em * 0.025);
    q.fill();
  });
  draw(0);
  const whole = frames(f.cv, all + 330, draw);
  await new Promise((r) => setTimeout(r, all + 90));
  await settle(layer, 200);
  await whole;
  f.cv.remove();
  twin.remove();
}

/* ---------- a row of chests ---------- */

/** The jacks on the springs, r high from their middle; their foot is at r. */
function paintJacks(r, bands, k) {
  const make = (paint) => pic(r * 2.6, r * 2.8, r * 1.3, r * 1.5, k, paint);
  const facets = (g, R, light, dark, n = 5) => {
    for (let i = 0; i < n * 2; i++) {
      const p = (m) => {
        const q = (m / (n * 2)) * TAU,
          z = m % 2 ? R * 0.45 : R;
        return [Math.sin(q) * z, -Math.cos(q) * z];
      };
      poly(g, [[0, 0], p(i), p(i + 1)]);
      g.fillStyle = g.strokeStyle = i % 2 ? dark : light;
      g.lineWidth = 0.7;
      g.fill();
      g.stroke();
    }
  };
  const star = (light, dark) => make((g) => facets(g, r * 1.12, light, dark)),
    ball = (c, line) =>
      make((g) => {
        g.fillStyle = lin(g, -r * 0.2, 0, r * 0.2, 0, BRASS);
        g.fillRect(-r * 0.2, -r * 1.12, r * 0.4, r * 0.3);
        disc(g, 0, 0, r * 0.92);
        g.fillStyle = rad(g, -r * 0.32, -r * 0.4, 0, 0, 0, r * 0.95, c);
        g.fill();
        g.save();
        g.clip();
        g.strokeStyle = line;
        g.lineWidth = r * 0.05;
        for (const q of [-0.42, 0.42]) {
          g.beginPath();
          g.ellipse(0, q * r, r, r * 0.13, 0, 0, Math.PI);
          g.stroke();
        }
        g.lineWidth = r * 0.06;
        snowflake(g, 0, r * 0.06, r * 0.34);
        g.fillStyle = "rgba(255,255,255,.5)";
        disc(g, -r * 0.38, -r * 0.46, r * 0.16, r * 0.09, -0.7);
        g.fill();
        g.restore();
      });
  return [
    star("#fff6dd", "#d6b878"),
    ball(
      [
        [0, "#a9c9c4"],
        [0.45, "#4f7d85"],
        [1, "#1f3f49"],
      ],
      "#f1e6c8",
    ),
    ...bands.map((b) => star(tone(b, 0.42), tone(b, -0.16))),
    make((g) => {
      g.fillStyle = "#5c3a22";
      g.fillRect(-r * 0.12, r * 0.7, r * 0.24, r * 0.4);
      for (let j = 3; j >= 0; j--) {
        const y = -r * 0.75 + j * r * 0.42,
          n = 3 + j * 2;
        for (let i = 0; i < n; i++) {
          const q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
          fir(
            g,
            q * r * 0.08 * j,
            y,
            r * (0.42 + j * 0.13),
            TAU / 4 - q * 1.15,
          );
        }
      }
      g.save();
      g.translate(0, -r * 0.92);
      facets(g, r * 0.32, "#fff3cf", "#c9a45c");
      g.restore();
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i % 2 ? "#f0dfb4" : "#a53a41";
        disc(
          g,
          Math.sin(i * 2.4) * r * (0.1 + i * 0.06),
          -r * 0.45 + i * r * 0.15,
          r * 0.06,
        );
        g.fill();
      }
    }),
    ...bands.map((b) =>
      ball(
        [
          [0, tone(b, 0.7)],
          [0.45, b],
          [1, tone(b, -0.6)],
        ],
        "#fff0cf",
      ),
    ),
  ];
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    n = clamp(Math.round(W / (H * 0.27)), 5, 11),
    s = (W / n / (BW + DX)) * 0.8,
    r = H * 0.052,
    art = {
      front: paintFront(s, k),
      side: paintSide(s, k),
      lid: paintLid(s, k, false),
      inner: paintLid(s, k, true),
    },
    jacks = paintJacks(r, bands, k),
    tints = [
      ["#f8ecd0", "#b39a66"],
      ...bands.map((b) => [tone(b, 0.18), tone(b, -0.42)]),
      ["#7fa899", "#2f5f4f"],
      ["#e2c27e", "#8a6a30"],
    ],
    bits = tints
      .slice(0, 2 + bands.length)
      .map(([c, d]) =>
        pic(r, r, r / 2, r / 2, k, (q) => star5(q, r * 0.42, c, d)),
      );
  const floor = H * 0.992 - BH * s;
  const boxes = Array.from({ length: n }, (_, i) => {
    const mid = i - (n - 1) / 2,
      x = W / 2 + mid * (W / n) - ((BW + DX) / 2) * s,
      cx = x + ((BW + DX) / 2) * s,
      under = cards.some((c) => Math.abs(cx - c.x) < c.w / 2 + r),
      foot = cards.reduce(
        (y, c) =>
          Math.max(y, Math.abs(cx - c.x) < c.w / 2 + r ? c.y + c.h / 2 : 0),
        0,
      );
    return {
      x,
      cx,
      at: 60 + rnd(0, 60) + Math.abs(mid) * 40,
      // From both ends inwards, like a tune.
      pop:
        380 + (Math.abs(Math.abs(mid) - (n - 1) / 2) / n) * 900 + (i % 2) * 90,
      // Under a card there is less room to jump.
      high: under
        ? Math.max(r * 1.2, floor - DY * s - foot - r * 1.25)
        : H * rnd(0.3, 0.5),
      lean: rnd(-0.09, 0.09) + mid * 0.012,
      jack: jacks[i % jacks.length],
      ph: rnd(0, TAU),
    };
  });
  const flown = [];
  for (const b of boxes) {
    for (let i = 0; i < 9; i++) {
      const a = -TAU / 4 + rnd(-0.62, 0.62),
        v = rnd(0.9, 2.7) * H;
      flown.push({
        at: b.pop + rnd(0, 60),
        x: b.cx + rnd(-0.3, 0.3) * BW * s,
        y: floor,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        a: rnd(0, TAU),
        va: rnd(-7, 7),
        s: rnd(0.5, 1.25),
        spr: bits[i % bits.length],
      });
    }
    for (let i = 0; i < 2; i++) {
      const a = -TAU / 4 + (i ? 1 : -1) * rnd(0.12, 0.5),
        v = rnd(1.6, 2.7) * H;
      flown.push({
        at: b.pop + 20 + i * 50,
        x: b.cx,
        y: floor,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        a: rnd(0, TAU),
        curl: tints[Math.floor(rnd(0, tints.length))],
        wide: H * rnd(0.011, 0.016),
        turns: rnd(4.5, 6.5) * (i ? 1 : -1),
      });
    }
  }
  const DRAG = 2.2,
    FALL = H * 1.15,
    way = (p, age) => {
      const q = (1 - Math.exp(-DRAG * age)) / DRAG;
      return [p.x + p.vx * q, p.y + p.vy * q + (FALL * (age - q)) / DRAG];
    };
  // A paper curl: wound tight like a shaving, its tail still close to the chest.
  const curl = (p, age, out) => {
    const N = 64,
      pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        [x, y] = way(p, Math.max(0, age - u * Math.min(0.42, age * 0.8))),
        q = u * p.turns * TAU + p.a + age * 4,
        R = p.wide * 1.5 * Math.min(1, age * 5) * (0.55 + 0.45 * u);
      pts.push([x + Math.cos(q) * R, y + Math.sin(q) * R * 0.5, Math.sin(q)]);
    }
    g.globalAlpha = out;
    g.lineCap = "round";
    // The half turned away first.
    for (const near of [0, 1]) {
      g.strokeStyle = p.curl[near ? 0 : 1];
      g.lineWidth = p.wide * (near ? 0.62 : 0.5);
      g.beginPath();
      let on = false;
      for (const [x, y, z] of pts) {
        if (z >= -0.12 === !!near || Math.abs(z) < 0.12) {
          if (on) g.lineTo(x, y);
          else g.moveTo(x, y);
          on = true;
        } else on = false;
      }
      g.stroke();
    }
  };
  const chest = (b, y, t, squash, deg) => {
    const X = b.x;
    g.save();
    g.translate(b.cx, y + BH * s);
    g.scale(1 + (1 - squash) * 0.5, squash);
    g.translate(-b.cx, -(y + BH * s));
    const th = (deg * Math.PI) / 180,
      ax = (-DX * Math.cos(th)) / DEEP,
      ay = (DY * Math.cos(th) - DEEP * 0.94 * Math.sin(th)) / DEEP,
      inner = ay < 0,
      lid = () => {
        g.save();
        g.translate(X + DX * s, y - DY * s);
        g.transform(1, 0, ax, ay, 0, 0);
        put(g, inner ? art.inner : art.lid, 0, 0);
        g.restore();
        const ex = X + DX * s + ax * DEEP * s,
          ey = y - DY * s + ay * DEEP * s,
          lip = LIP * s * Math.max(0.35, Math.cos(th));
        g.fillStyle = brass;
        g.save();
        g.translate(ex, 0);
        g.fillRect(0, inner ? ey - lip * 0.6 : ey, BW * s, lip);
        g.restore();
      };
    if (deg > 40) lid();
    poly(g, [
      [X, y],
      [X + DX * s, y - DY * s],
      [X + (DX + BW) * s, y - DY * s],
      [X + BW * s, y],
    ]);
    g.fillStyle = "#1f0b0f";
    g.fill();
    g.restore();
    return () => {
      g.save();
      g.translate(b.cx, y + BH * s);
      g.scale(1 + (1 - squash) * 0.5, squash);
      g.translate(-b.cx, -(y + BH * s));
      put(g, art.front, X, y);
      g.save();
      g.transform(DX / DEEP, -DY / DEEP, 0, 1, X + BW * s, y);
      put(g, art.side, 0, 0);
      g.restore();
      g.save();
      g.translate(X, 0);
      g.fillStyle = brass;
      g.fillRect(-1, y - 2 * s, BW * s + 2, 7 * s);
      g.restore();
      if (deg <= 40) lid();
      g.restore();
    };
  };
  const brass = lin(g, 0, 0, BW * s, 0, BRASS);

  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const p of flown) {
      const age = (t - p.at) / 1000;
      if (age <= 0) continue;
      if (p.curl) curl(p, age, out);
      else {
        const [x, y] = way(p, age);
        if (y < H + r)
          putAt(g, p.spr, x, y, { a: p.a + p.va * age, sx: p.s, o: out });
      }
    }
    g.globalAlpha = 1;
    for (const b of boxes) {
      const come = easeBack(span(t, b.at, b.at + 280)),
        go = down(span(t, o.ms - 340, o.ms - 40)),
        y = floor + (1 - come + go * 1.5) * (BH + DY) * s * 1.2,
        since = Math.max(0, t - b.pop),
        kick = since ? Math.exp(-since / 90) * Math.cos(since / 36) : 0,
        shiver = since || t < b.pop - 170 ? 0 : Math.sin(t / 13) * 1.6 * s * 6,
        deg = since
          ? 112 * easeOut(clamp(since / 75, 0, 1)) +
            15 * Math.exp(-since / 150) * Math.sin(since / 42)
          : 0;
      g.save();
      g.translate(shiver, 0);
      const front = chest(b, y, t, 1 - 0.09 * kick, deg);
      if (since) {
        const spring = 1 - Math.exp(-since / 105) * Math.cos(since / 62),
          back = 1 - smooth(span(t, o.ms - 420, o.ms - 120)),
          sway =
            b.lean +
            Math.sin(since / 125 + b.ph) * 0.16 * Math.exp(-since / 900),
          len = Math.max(0.1, b.high * spring * back + DY * s),
          x1 = b.cx + Math.sin(sway) * len,
          y1 = y - Math.cos(sway) * len;
        drawSpring(g, s * 1.7, b.cx, y + BH * s * 0.4, x1, y1, 8);
        putAt(g, b.jack, x1, y1 - r * 0.95, { a: sway * 1.7 });
      }
      front();
      g.restore();
    }
  });
}
function star5(g, r, light, dark) {
  for (let i = 0; i < 10; i++) {
    const p = (m) => {
      const q = (m / 10) * TAU,
        z = m % 2 ? r * 0.44 : r;
      return [Math.sin(q) * z, -Math.cos(q) * z];
    };
    poly(g, [[0, 0], p(i), p(i + 1)]);
    g.fillStyle = i % 2 ? dark : light;
    g.fill();
  }
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
