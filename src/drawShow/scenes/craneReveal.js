// After the toy claw machine: the two halves of the ball come back and close behind the number,
// and it hops out of the machine and rolls to the centre in it. For the colour the claw brings
// a ball in the band colour and lets go: it knocks the first one open, and its own two halves
// slide apart with the card between them. The celebration is a rain of balls and small toys
// that bounce off the floor and the card.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { paintBall, paintHalf, paintHub, paintProng, TOYS } from "./crane.js";
import { hexOf } from "./jarReveal.js";
import {
  box,
  disc,
  easeBack,
  lerp,
  lin,
  pic,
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
} from "./revealKit.js";

// A shade deeper than among the others, so the pale figures stand out on it.
const deepen = ([, mid, low]) =>
  mid === TOYS.at(-1)[1]
    ? ["#b9c9d8", "#6f869c", "#33475a"]
    : [mid, hexOf(mix(mid, low, 0.62)), low];
const mix = (a, b, q) => {
  const v = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(v(a, i), v(b, i), q)))})`;
};

/** How far above the middle of a card the stage ends, in the card's pixels. */
const roomAbove = (card) => {
  const b = card.getBoundingClientRect(),
    stage = card.closest(".draw-display");
  return stage
    ? ((b.top + b.height / 2 - stage.getBoundingClientRect().top) *
        card.offsetWidth) /
        b.width
    : card.offsetHeight * 1.6;
};
/** The big ball behind a number, whole: draw(a) with what is printed on it turned by a. */
function toyBall(f, r, colour) {
  const { k } = f,
    ball = paintBall(r, k, colour),
    // Two stripes and a few stars run round it; they turn, its shine does not.
    print = pic(r * 2, r * 2, r, r, k, (g) => {
      disc(g, 0, 0, r * 0.985);
      g.clip();
      g.strokeStyle = `${colour[0]}66`;
      g.lineWidth = r * 0.07;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(0, d * r * 1.05, r * 1.25, r * 0.5, 0, 0, TAU);
        g.stroke();
      }
      g.fillStyle = "#ffffff30";
      for (const [x, y, s] of [
        [0, -0.8, 0.09],
        [-0.42, -0.73, 0.06],
        [0.42, -0.73, 0.06],
        [0, 0.8, 0.09],
        [-0.42, 0.73, 0.06],
        [0.42, 0.73, 0.06],
      ]) {
        star(g, x * r, y * r, s * r);
        g.fill();
      }
    });
  return (a) => {
    put(f.g, ball, 0, 0);
    putAt(f.g, print, 0, 0, { a });
  };
}
const star = (g, x, y, r, a = -TAU / 4) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const q = a + (i / 10) * TAU,
      d = i % 2 ? r * 0.48 : r;
    g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
  }
  g.closePath();
};

const SHUT = 190; // the ball is closed
function carry(o) {
  const { card, number, finals, x, y, kx, ky, ms, delay = 0 } = o,
    f = field(card, number, { pad: { l: 2.2, r: 2.2, t: 1.6, b: 1.6 } }),
    { g, em, k } = f,
    r = Math.min(em * 1.06, roomAbove(card) * 0.78),
    colour = deepen(finals[0]?.rv?.colour ?? TOYS[1]),
    ball = toyBall(f, r, colour),
    halves = [-1, 1].map((q) => paintHalf(r, k, colour, q, 1.02)),
    bits = flying(g, em * 3),
    H = card.offsetHeight;
  f.cv.rig = { colour, r };
  const pose = (dx, dy, sx, sy = sx) =>
    `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
  card.animate(
    [
      { transform: pose(x, y, kx, ky) },
      {
        transform: pose(x, y, kx, ky),
        offset: 0.13,
        easing: "cubic-bezier(.4,0,.6,1)",
      },
      // Down a little before it jumps.
      {
        transform: pose(x, y + H * 0.05, kx * 1.05, ky * 0.95),
        offset: 0.23,
        easing: "cubic-bezier(.2,.6,.4,1)",
      },
      {
        transform: pose(x * 0.4, y * 0.4 - H * 0.13, 0.99, 1.03),
        offset: 0.47,
        easing: "cubic-bezier(.6,0,.85,.5)",
      },
      {
        transform: pose(0, H * 0.05, 1.03),
        offset: 0.66,
        easing: "ease-out",
      },
      { transform: pose(0, H * 0.075, 1.08, 0.94), offset: 0.72 },
      { transform: pose(0, -H * 0.05, 0.98, 1.02), offset: 0.85 },
      { transform: pose(0, 0, 1) },
    ],
    { duration: ms, delay, fill: "backwards", easing: "ease-in-out" },
  );
  let clicked = false;
  frames(f.cv, ms, (t, dt) => {
    f.wipe();
    if (t < SHUT) {
      // Together from either side, the way they went.
      const q = 1 - easeOut(span(t, 0, SHUT));
      halves.forEach((half, i) => {
        const d = i ? 1 : -1;
        putAt(g, half, d * q * 2.1 * em, d * q * 0.95 * em, {
          a: d * q * 1.2,
          o: span(t, 0, 90),
        });
      });
      return;
    }
    if (!clicked) {
      clicked = true;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        bits.add({
          k: "glint",
          x: Math.cos(a) * r,
          y: Math.sin(a) * r * 0.3,
          vx: Math.cos(a) * em * rnd(1, 2.6),
          vy: Math.sin(a) * em * rnd(1, 2.6),
          s: em * rnd(0.03, 0.07),
          a: rnd(0, 1.5),
          c: "#ffffff",
          life: rnd(260, 480),
          fall: em * 2,
        });
      }
    }
    // It rolls the way it goes and rocks to rest.
    const q = span(t, SHUT, ms * 0.9);
    ball(easeInOut(q) * TAU + Math.sin(q * 9) * 0.16 * q * (1 - q) * 2);
    bits.step(dt);
  });
}
const exit = (scene, ms) => {
  // The machine ducks and drops out of the picture.
  scene.style.transformOrigin = "50% 100%";
  return scene.animate(
    [
      { transform: "none", easing: "ease-in-out" },
      { transform: "none", offset: 0.24, easing: "ease-out" },
      {
        transform: "translateY(-3%) scale(.99,1.02)",
        offset: 0.42,
        easing: "cubic-bezier(.6,0,.9,.6)",
      },
      { transform: "translateY(112%) scale(1)" },
    ],
    { duration: ms * 0.88, fill: "forwards" },
  );
};

/* ---------- the colour ---------- */

/** The claw with its ball, s of its own units; draw(x, y, o): y of its hub, o how far open. */
function claw(g, s, k) {
  const hub = paintHub(s, k),
    prong = paintProng(s, k, false),
    behind = paintProng(s, k, true);
  return (x, y, o, held, top) => {
    for (const [c, w] of [
      ["#33404b", 3.4],
      ["#cfd9e1", 1.4],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w * s;
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x, y);
      g.stroke();
    }
    g.save();
    g.translate(x, y);
    putAt(g, behind, 0, 26 * s, { sy: 1 - o * 0.16 });
    held?.();
    for (const q of [-1, 1]) {
      g.save();
      g.scale(q, 1);
      putAt(g, prong, 15 * s, 25 * s, { a: -o * 0.52 });
      g.restore();
    }
    put(g, hub, 0, 0);
    g.restore();
  };
}
const GRIP = 73, // from the claw's hub to the middle of its ball, and that ball's radius
  HELD = 31;

const REACH = 270, // the claw is down
  HIT = 390, // its ball knocks the first one open
  IN = 540, // and is behind the number
  WIDE = 900; // the card is open
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    em0 = parseFloat(getComputedStyle(number).fontSize),
    room = roomAbove(card),
    f = field(card, number, {
      pad: { l: 1.8, r: 1.8, t: room / em0, b: 1.4 },
    }),
    { g, w, h, em, corner, k } = f,
    rig = old?.rig,
    R = h * 0.54, // the ball when it is behind the number
    r0 = em * 0.27,
    s = r0 / HELD,
    tones = [
      hexOf(tone(band, 0.55)),
      hexOf(tone(band, 0.08)),
      hexOf(tone(band, -0.2)),
    ],
    ball = paintBall(R, k, tones),
    grab = claw(g, s, k),
    bits = flying(g, em * 3),
    // The colour's own two halves, as caps on the ends of the card.
    cap = pic(R * 1.02, R * 2.04, R * 1.01, R * 1.02, k, (q) => {
      q.beginPath();
      q.arc(0, 0, R, TAU / 4, (TAU * 3) / 4);
      q.closePath();
      q.clip();
      q.fillStyle = rad(q, -R * 0.2, -R * 0.45, R * 0.05, 0, 0, R, [
        [0, tones[0]],
        [0.45, tones[1]],
        [0.95, tones[2]],
        [1, tones[2]],
      ]);
      q.fillRect(-R, -R, R, R * 2);
    });
  const top = -room - em * 0.1,
    hubY = -(rig ? rig.r : h * 0.6) - r0 * 0.9 - GRIP * s,
    from = hubY + GRIP * s;
  let open = null,
    shown = false;
  if (rig) {
    open = {
      whole: toyBall(f, rig.r, rig.colour),
      halves: [-1, 1].map((q) => paintHalf(rig.r, k, rig.colour, q, 1.02)),
    };
    old.remove();
  }
  let done;
  const settled = new Promise((r) => (done = r));
  const step = (t, dt) => {
    f.wipe();
    // The first ball: whole until it is hit, then its halves fall away to the sides.
    if (open && t < HIT) {
      const push = span(t, HIT - 40, HIT);
      g.save();
      g.scale(1 + 0.03 * push, 1 - 0.05 * push);
      open.whole(0);
      g.restore();
    }
    const v = span(t, HIT, HIT + 380),
      part = easeOut(v);
    const fall = (i) => {
      if (!open || v <= 0 || v >= 1) return;
      const d = i ? 1 : -1;
      putAt(
        g,
        open.halves[i],
        d * part * em * 1.75,
        d * -0.06 * em * (1 - v) + (v * v * 1.5 - part * 0.3) * em,
        { a: d * part * 1.5 + v * d * 0.5, o: 1 - smooth(span(v, 0.45, 1)) },
      );
    };
    fall(0);
    fall(1);

    // The claw: down, open, and up.
    const down = easeOut(span(t, 0, REACH)) - easeInOut(span(t, HIT - 40, 720)),
      y = lerp(top - 130 * s, hubY, down),
      loose = easeBack(span(t, REACH - 10, REACH + 80)),
      sway = Math.sin(t / 70) * em * 0.025 * (1 - span(t, 0, REACH));
    const colourBall = (x, cy, r, sq = 0) =>
      putAt(g, ball, x, cy, { sx: (r / R) * (1 + sq), sy: (r / R) * (1 - sq) });
    if (t < 760)
      grab(
        sway,
        y,
        t < REACH - 10 ? 0 : loose,
        t < REACH ? () => colourBall(0, GRIP * s, r0) : null,
        top,
      );
    // Its ball drops, faster and faster, and swells as it comes to us.
    if (t >= REACH && t < IN) {
      const q = span(t, REACH, IN);
      colourBall(
        0,
        lerp(from, 0, q * q),
        lerp(r0, R, smooth(span(q, 0.35, 1))),
      );
    }
    if (t >= HIT && !shown) {
      shown = true;
      for (let i = 0; i < 22; i++) {
        const a = rnd(0, TAU);
        bits.add({
          k: i % 4 ? "glint" : "flake",
          x: Math.cos(a) * em * rnd(0.3, 0.9),
          y: from + em * 0.3 + Math.sin(a) * em * 0.3,
          vx: Math.cos(a) * em * rnd(2, 6),
          vy: Math.sin(a) * em * rnd(1.5, 4),
          s: em * (i % 4 ? rnd(0.03, 0.07) : rnd(0.014, 0.026)),
          a: rnd(0, 1.5),
          va: rnd(-5, 5),
          c: "#ffffff",
          life: rnd(320, 620),
          fall: em * 3,
        });
      }
    }
    if (t >= IN) {
      // Squashed as it lands; then it opens in the middle and the card runs out of it.
      const land = Math.sin(Math.PI * span(t, IN, IN + 110)) * 0.1,
        q = span(t, IN + 70, WIDE),
        go = q < 1 ? easeBack(q) : 1,
        W = lerp(R * 2, w, go) * (1 + land),
        flat = smooth(span(q, 0.45, 1)),
        T = lerp(R * 2, h, smooth(span(q, 0, 0.7))) * (1 - land),
        c = lerp(T / 2, corner, smooth(span(q, 0.2, 0.95)));
      g.save();
      g.shadowColor = "rgba(6,31,26,.4)";
      g.shadowBlur = 0.11 * em * k;
      g.shadowOffsetY = 0.05 * em * k;
      cardPath(g, W, T, c);
      g.fillStyle = band;
      g.fill();
      g.restore();
      g.save();
      cardPath(g, W, T, c);
      g.clip();
      // The plate between the halves is lit from above.
      g.globalAlpha = 1 - flat;
      g.fillStyle = lin(g, 0, -T / 2, 0, T / 2, [
        [0, tone(band, 0.34, 0.9)],
        [0.35, tone(band, 0.1, 0.2)],
        [1, tone(band, -0.25, 0.8)],
      ]);
      g.fillRect(-W / 2, -T / 2, W, T);
      for (const d of [-1, 1]) {
        const x = d * Math.max(0, W / 2 - R * (1 + land));
        // Each half throws its shade on the plate.
        g.fillStyle = lin(g, x, 0, x - d * em * 0.24, 0, [
          [0, "rgba(46,18,2,.26)"],
          [1, "rgba(46,18,2,0)"],
        ]);
        g.fillRect(Math.min(x, x - d * em * 0.24), -T / 2, em * 0.24, T);
        g.save();
        g.translate(x, 0);
        // Lit from above, on either side.
        g.scale(-d * (1 + land), T / 2 / R);
        put(g, cap, 0, 0);
        g.restore();
        g.globalAlpha = 1 - flat;
      }
      // One long shine over all of it.
      g.globalAlpha = 0.75 * (1 - smooth(span(q, 0.55, 1)));
      g.fillStyle = lin(g, 0, -T * 0.42, 0, -T * 0.2, [
        [0, "rgba(255,255,255,.85)"],
        [1, "rgba(255,255,255,.05)"],
      ]);
      box(
        g,
        -W / 2 + R * 0.38,
        -T * 0.42,
        W - R * 0.76 - (1 - go) * R * 0.5,
        T * 0.17,
        T * 0.085,
      );
      g.fill();
      g.restore();
    }
    bits.step(dt);
    if (t >= WIDE - 30 && done) {
      settle(layer, 170).then(done);
      done = null;
    }
  };
  step(0, 0);
  await Promise.race([frames(f.cv, WIDE + 200, step), settled]);
  await settled;
  f.cv.remove();
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.04,.97)", offset: 0.35 },
      { transform: "scale(.99,1.01)", offset: 0.7 },
      { transform: "scale(1)" },
    ],
    { duration: 280, easing: "ease-in-out" },
  );
}

/* ---------- the celebration ---------- */

const CHEEKS = "#c98f86";
/** Small toys, each r in radius. */
const TOY = {
  bear(g, r) {
    const fur = (x, y, q, squash = 1) => {
      g.fillStyle = rad(g, x - q * 0.35, y - q * 0.4, 0, x, y, q, [
        [0, "#d9b184"],
        [0.55, "#a8794b"],
        [1, "#6b4526"],
      ]);
      disc(g, x, y, q, q * squash);
      g.fill();
    };
    for (const d of [-1, 1]) {
      fur(d * r * 0.62, -r * 0.6, r * 0.33);
      g.fillStyle = CHEEKS;
      disc(g, d * r * 0.62, -r * 0.58, r * 0.17);
      g.fill();
    }
    fur(0, 0.05 * r, r * 0.92, 0.9);
    g.fillStyle = "#f0dcb8";
    disc(g, 0, r * 0.32, r * 0.42, r * 0.32);
    g.fill();
    g.fillStyle = "#2b1a10";
    disc(g, 0, r * 0.17, r * 0.13, r * 0.09);
    g.fill();
    for (const d of [-1, 1]) {
      disc(g, d * r * 0.34, -r * 0.1, r * 0.085);
      g.fill();
    }
    g.strokeStyle = "#2b1a10";
    g.lineWidth = r * 0.05;
    g.lineCap = "round";
    g.beginPath();
    g.arc(-r * 0.11, r * 0.34, r * 0.11, 0.2, 2.9);
    g.moveTo(r * 0.22, r * 0.36);
    g.arc(r * 0.11, r * 0.34, r * 0.11, 0.2, 2.9);
    g.stroke();
  },
  star(g, r, c) {
    g.lineJoin = "round";
    star(g, 0, r * 0.06, r * 0.86);
    g.strokeStyle = hexOf(tone(c, -0.3));
    g.lineWidth = r * 0.3;
    g.stroke();
    g.fillStyle = rad(g, -r * 0.3, -r * 0.4, 0, 0, 0, r, [
      [0, hexOf(tone(c, 0.6))],
      [0.6, c],
      [1, hexOf(tone(c, -0.25))],
    ]);
    g.strokeStyle = g.fillStyle;
    g.lineWidth = r * 0.2;
    g.stroke();
    g.fill();
    g.fillStyle = "#2b1a10";
    for (const d of [-1, 1]) {
      disc(g, d * r * 0.2, -r * 0.02, r * 0.07, r * 0.1);
      g.fill();
    }
    g.strokeStyle = "#2b1a10";
    g.lineWidth = r * 0.05;
    g.beginPath();
    g.arc(0, r * 0.13, r * 0.13, 0.3, Math.PI - 0.3);
    g.stroke();
  },
  drum(g, r, c) {
    const body = () => {
      g.beginPath();
      g.moveTo(-r * 0.86, -r * 0.45);
      g.lineTo(-r * 0.86, r * 0.5);
      g.ellipse(0, r * 0.5, r * 0.86, r * 0.3, 0, Math.PI, 0, true);
      g.lineTo(r * 0.86, -r * 0.45);
      g.closePath();
    };
    body();
    g.fillStyle = lin(g, -r * 0.86, 0, r * 0.86, 0, [
      [0, hexOf(tone(c, -0.3))],
      [0.28, hexOf(tone(c, 0.35))],
      [0.6, c],
      [1, hexOf(tone(c, -0.45))],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = "#f4ecd6";
    g.lineWidth = r * 0.07;
    g.beginPath();
    for (let i = 0; i <= 8; i++)
      g.lineTo((i / 4 - 1) * r * 0.86, i % 2 ? -r * 0.2 : r * 0.62);
    g.stroke();
    g.restore();
    g.strokeStyle = "#c9ab6b";
    g.lineWidth = r * 0.13;
    g.beginPath();
    g.ellipse(0, r * 0.5, r * 0.86, r * 0.3, 0, 0, Math.PI);
    g.stroke();
    disc(g, 0, -r * 0.45, r * 0.86, r * 0.3);
    g.fillStyle = "#fbf3de";
    g.fill();
    g.stroke();
  },
};

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    r = H * 0.036,
    warm = ["#c9ab6b", "#8fb3a2", "#7d9cc0"],
    colours = [
      ...bands.flatMap((b) => {
        const q = [hexOf(tone(b, 0.55)), b, hexOf(tone(b, -0.3))];
        return [q, q];
      }),
      ["#ffffff", "#f3e8cf", "#a89468"],
      ["#f7ecc9", "#d3b06a", "#7b5a24"],
      TOYS[1],
      TOYS[2],
      TOYS[5],
    ],
    balls = colours.map((c) => paintBall(r, k, c)),
    toys = [
      ...["bear", "bear"].map((n) => [n]),
      ...["star", "drum"].flatMap((n) =>
        [warm[0], bands[0]].map((c) => [n, c]),
      ),
      ["drum", warm[2]],
      ["star", warm[1]],
    ].map(([n, c]) =>
      pic(r * 3, r * 3, r * 1.5, r * 1.5, k, (q) => TOY[n](q, r * 1.25, c)),
    );
  const s = r / HELD,
    grab = claw(g, s, k),
    claws = [0.11, 0.89].map((x, i) => ({
      x: x * W,
      t0: i * 120,
      low: H * (0.2 + i * 0.06),
      art: balls[i],
      gone: false,
    }));
  const things = [];
  const throwIn = (x, y, art, vx, vy, size = 1) =>
    things.push({
      art,
      x,
      y,
      vx,
      vy,
      r: r * size,
      a: rnd(0, TAU),
      z: size,
      sq: 0,
    });
  const bounce = (q, c, sec) => {
    // The card's outline, as a box with round corners.
    const hx = c.w / 2 - c.r,
      hy = c.h / 2 - c.r,
      nx = q.x - c.x - clamp(q.x - c.x, -hx, hx),
      ny = q.y - c.y - clamp(q.y - c.y, -hy, hy),
      d = Math.hypot(nx, ny),
      min = c.r + q.r * 0.9;
    if (!d || d > min) return;
    const ux = nx / d,
      uy = ny / d,
      v = q.vx * ux + q.vy * uy;
    q.x += ux * (min - d);
    q.y += uy * (min - d);
    if (v >= 0) return;
    q.vx -= 1.7 * v * ux;
    q.vy -= 1.7 * v * uy;
    q.vx += rnd(-0.1, 0.1) * H + (Math.sign(q.x - c.x) * H * sec) / 0.1;
    q.sq = Math.min(0.22, (-v / H) * 0.16);
  };
  let next = 0,
    n = 0;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    // From above, thick at first; every third one is a toy.
    for (; t > next && t < 1300; next += lerp(14, 44, t / 1300)) {
      const toy = n++ % 3 === 2;
      throwIn(
        rnd(0.02, 0.98) * W,
        -H * rnd(0.06, 0.2),
        pick(toy ? toys : balls),
        rnd(-0.3, 0.3) * H,
        rnd(0.2, 0.9) * H,
        rnd(0.75, 1.55),
      );
    }
    for (const c of claws) {
      const u = t - c.t0,
        down = easeOut(span(u, 0, 420)) - easeInOut(span(u, 640, 1200)),
        y = lerp(-130 * s, c.low, down);
      if (u < 0 || u > 1200) continue;
      if (u > 470 && !c.gone) {
        c.gone = true;
        throwIn(c.x, y + GRIP * s, c.art, 0, 0);
      }
      grab(
        c.x + Math.sin(u / 160) * r * 0.3 * down,
        y,
        easeBack(span(u, 460, 560)),
        c.gone ? null : () => put(g, c.art, 0, GRIP * s),
        -10,
      );
    }
    for (const q of things) {
      q.vy += H * 2.6 * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      q.a += (q.vx / q.r) * sec;
      q.sq *= Math.exp(-11 * sec);
      for (const c of cards) bounce(q, c, sec);
      const floor = H * 0.985 - q.r;
      // They go on through the floor once the lights are going down.
      if (q.y > floor && q.vy > 0 && out > 0.6) {
        q.y = floor;
        q.vy *= -rnd(0.56, 0.74);
        q.vx = q.vx * 0.9 + rnd(-0.12, 0.12) * H;
        q.sq = Math.min(0.24, (-q.vy / H) * 0.2);
      }
      if (q.y > H + q.r * 2) continue;
      g.save();
      g.translate(q.x, q.y + q.sq * q.r);
      g.scale(q.z * (1 + q.sq), q.z * (1 - q.sq));
      // Balls keep their shine up; toys turn over.
      if (toys.includes(q.art)) g.rotate(q.a);
      put(g, q.art, 0, 0);
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
