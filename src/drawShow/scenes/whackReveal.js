// After the mole field: the moles come up under the digits and toss them to the centre, each
// on its own clod of snow; the clods stick together. For the colour the mallet is back for one
// last bonk: the snow bursts, and a painted board in the band colour springs out behind the
// number. In the celebration moles pop up all over a snowy bank and wave little flags.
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
import {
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
import {
  firTree,
  paintEyes,
  paintHat,
  paintHole,
  paintMallet,
  paintMole,
  paintPaw,
} from "./whack.js";

/** The middle and height of every digit in an element, as they stand on the screen. */
function digitsOf(e) {
  const out = [],
    walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
    range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    [...n.data].forEach((ch, i) => {
      if (!ch.trim()) return;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const b = range.getBoundingClientRect();
      out.push({
        ch,
        x: (b.left + b.right) / 2,
        y: (b.top + b.bottom) / 2,
        h: b.height,
      });
    });
  return out;
}

/* ---------- the clods of snow ---------- */

const lumps = (g, r, ph, grow = 1) => {
  g.beginPath();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * TAU,
      z =
        (0.95 +
          0.045 * Math.sin(a * 5 + ph) +
          0.03 * Math.sin(a * 8 + ph * 2.3) +
          0.012 * Math.sin(a * 17 + ph)) *
        grow;
    g.lineTo(Math.cos(a) * r * z, Math.sin(a) * r * 1.03 * z);
  }
  g.closePath();
};
/** A clod in two layers, so that several drawn layer by layer run into one. */
function paintClod(r, ph, k) {
  const size = [r * 2.6, r * 2.8, r * 1.3, r * 1.3, k];
  return {
    under: pic(...size, (g) => {
      for (let i = 8; i >= 0; i--) {
        g.save();
        g.translate(0, r * 0.021 * i);
        lumps(g, r, ph);
        g.fillStyle = `rgb(${lerp(204, 120, i / 8)},${lerp(220, 154, i / 8)},${lerp(230, 172, i / 8)})`;
        g.fill();
        g.restore();
      }
    }),
    top: pic(...size, (g) => {
      lumps(g, r, ph, 0.985);
      g.save();
      g.clip();
      g.fillStyle = lin(g, -r * 0.4, -r, r * 0.4, r, [
        [0, "#ffffff"],
        [0.45, "#f4f9fb"],
        [1, "#dbe8ee"],
      ]);
      g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
      for (let i = 0; i < 16; i++) {
        const x = rnd(-0.7, 0.7) * r,
          y = rnd(-0.7, 0.75) * r,
          w = r * rnd(0.14, 0.34);
        g.fillStyle = rad(g, x, y, 0, x, y, w, [
          [0, i % 2 ? "rgba(255,255,255,.75)" : "rgba(150,184,202,.2)"],
          [1, "rgba(220,234,242,0)"],
        ]);
        g.fillRect(x - w, y - w, w * 2, w * 2);
      }
      for (let i = 0; i < 90; i++) {
        g.fillStyle = i % 3 ? `rgba(140,172,190,${rnd(0.15, 0.4)})` : "#ffffff";
        g.fillRect(rnd(-r, r), rnd(-r, r), rnd(0.8, 1.9), rnd(0.8, 1.6));
      }
      g.restore();
    }),
  };
}
const drawClods = (g, clods, o = 1) => {
  for (const part of ["under", "top"])
    for (const c of clods)
      putAt(g, c[part], c.x, c.y, {
        a: c.a,
        sx: c.s * (c.sx ?? 1),
        sy: c.s * (c.sy ?? 1),
        o: o * c.o,
      });
};
/** One clod for each place { x, y } a digit has on the card. */
const makeClods = (at, em, k) =>
  at.map(({ x, y }, i) => ({
    ...paintClod(em * 0.53, i * 1.9 + 0.6, k),
    x,
    y,
    a: 0,
    s: 1,
    o: 1,
  }));
/** Where the digits stand, seen from the middle of the number. */
function places(card, number) {
  const b = number.getBoundingClientRect(),
    z = b.width / number.offsetWidth || 1,
    see = (d) => ({
      ch: d.ch,
      x: (d.x - (b.left + b.right) / 2) / z,
      y: (d.y - (b.top + b.bottom) / 2) / z,
      h: d.h / z,
    });
  return { to: digitsOf(number).map(see), see };
}
const crumb = (x, y, u, i) => ({
  k: i % 4 ? "puff" : "paper",
  x,
  y,
  vx: rnd(-0.5, 0.5) * u,
  vy: rnd(-0.6, 0.2) * u,
  fall: u * 1.6,
  a: rnd(0, TAU),
  va: rnd(-8, 8),
  sp: rnd(4, 9),
  s: i % 4 ? u * rnd(0.03, 0.06) : u * rnd(0.004, 0.01),
  c: i % 3 ? "#ffffff" : "#c3d8e2",
  life: rnd(280, 520),
});

/* ---------- the moles toss the digits over ---------- */

const GAP = 70, // from one mole to the next
  LEAD = 70; // it is up under its digit
function carry({ card, number, finals, ms }) {
  const { to, see } = places(card, number),
    from = finals.flatMap(digitsOf).map(see),
    f = field(card, number, { pad: { l: 2.2, r: 2.2, t: 1.6, b: 1.6 } }),
    { g, em } = f,
    u = em * 3.4,
    clods = makeClods(to, em, f.k),
    bits = flying(g, u),
    cs = getComputedStyle(number);
  f.cv.clods = clods;
  finals[0]?.rv?.toss(GAP, LEAD);
  const digits = to.map((q, i) => {
    const e = document.createElement("span");
    e.className = "cx";
    e.textContent = q.ch;
    e.style.cssText = `left:${number.offsetLeft + f.w / 2 + q.x}px;top:${number.offsetTop + f.h / 2 + q.y}px;translate:-50% -50%;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-variant-numeric:tabular-nums;line-height:${q.h}px;color:${cs.color};text-shadow:${cs.textShadow}`;
    card.append(e);
    const a = from[i] ?? { ...q, y: q.y + em };
    return { e, x: a.x, y: a.y, s: a.h / q.h, to: q, turn: i % 2 ? 9 : -9 };
  });
  const own = number.animate([{ opacity: 0 }, { opacity: 0 }], {
    duration: ms,
    fill: "forwards",
  });
  // The last one lands a moment before the time is up.
  const flight = Math.min(640, ms - 170 - GAP * (to.length - 1));
  let shed = 0;
  const step = (t, dt) => {
    f.wipe();
    digits.forEach((d, i) => {
      const at = t - i * GAP - LEAD,
        q = clamp(at / flight, 0, 1),
        way = lerp(q, smooth(q), 0.6),
        since = at - flight,
        // Up in an arc, larger as it comes past us, and it lands with a small squash.
        high = Math.sin(Math.PI * q ** 0.8),
        land =
          since > 0 ? Math.exp(-since / 65) * Math.cos(since / 27) * 0.11 : 0,
        push = at < 0 ? smooth(span(at, -40, 0)) * 0.05 : 0.05 * (1 - q),
        x = lerp(d.x, d.to.x, way),
        y =
          lerp(d.y, d.to.y, way) -
          high * em * (0.72 - 0.1 * (i % 2)) -
          push * em,
        s = lerp(d.s, 1, way) * (1 + 0.16 * high),
        a = d.turn * Math.sin(TAU * q * 0.9) * (1 - q * 0.5);
      d.e.style.transform = `translate(${x - d.to.x}px,${y - d.to.y + land * em * 0.3}px) rotate(${a}deg) scale(${s * (1 + land)},${s * (1 - land)})`;
      Object.assign(clods[i], {
        x,
        y: y + land * em * 0.3,
        a: (a * Math.PI) / 180,
        s,
        sx: 1 + land,
        sy: 1 - land,
        o: smooth(span(at, -55, 10)),
      });
      if (since > 0 && !d.down) {
        d.down = true;
        for (let j = 0; j < 12; j++)
          bits.add(crumb(x + rnd(-0.5, 0.5) * em, y + 0.45 * em, u, j));
      }
      // Bits crumble off on the way.
      if (at > 0 && q < 0.8 && (shed += dt) > 26) {
        shed = 0;
        bits.add(crumb(x + rnd(-0.4, 0.4) * em, y + 0.4 * em, u, 0));
      }
    });
    // The card's own number takes over from its digits in one frame.
    if (t >= ms) {
      own.cancel();
      digits.forEach((d) => d.e.remove());
    }
    drawClods(g, clods);
    bits.step(dt);
  };
  step(0, 0);
  // A little longer, for the last of the powder to settle.
  frames(f.cv, ms + 500, step);
}
// The bank of snow sinks out of the picture with the moles on it, once they have thrown.
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1 },
      {
        transform: "none",
        opacity: 1,
        offset: 0.34,
        easing: "cubic-bezier(.5,0,.8,.6)",
      },
      { transform: "translateY(52%)", opacity: 1, offset: 0.86 },
      { transform: "translateY(66%)", opacity: 0 },
    ],
    { duration: ms * 0.9, fill: "forwards" },
  );

/* ---------- one last bonk ---------- */

/** The board: the card in the band colour, with wood under the paint. */
function paintBoard({ w, h, em, corner, k }, band) {
  const p = em * 0.3,
    size = [w + p * 2, h + p * 2, w / 2 + p, h / 2 + p, k];
  const paint = pic(...size, (g) => {
    cardPath(g, w, h, corner);
    g.fillStyle = band;
    g.fill();
  });
  const grain = pic(...size, (g) => {
    cardPath(g, w, h, corner);
    g.clip();
    for (const y of [-0.17, 0.17]) {
      g.fillStyle = tone(band, -0.5, 0.75);
      g.fillRect(-w, y * h, w * 2, em * 0.012);
      g.fillStyle = tone(band, 0.4, 0.5);
      g.fillRect(-w, y * h + em * 0.012, w * 2, em * 0.009);
    }
    for (let i = 0; i < 46; i++) {
      const y = rnd(-0.5, 0.5) * h,
        x = rnd(-0.6, 0.3) * w,
        l = rnd(0.2, 0.6) * w,
        b = rnd(-0.03, 0.03) * em;
      g.strokeStyle = tone(band, i % 2 ? -0.3 : 0.25, rnd(0.2, 0.45));
      g.lineWidth = em * rnd(0.004, 0.011);
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + l * 0.3, y + b, x + l * 0.7, y - b, x + l, y);
      g.stroke();
    }
    // Rounded edges, lit from the upper left.
    for (const [d, c] of [
      [1, tone(band, 0.6, 0.8)],
      [-1, tone(band, -0.6, 0.7)],
    ]) {
      g.save();
      g.translate(d * em * 0.012, d * em * 0.016);
      cardPath(g, w, h, corner);
      g.strokeStyle = c;
      g.lineWidth = em * 0.03;
      g.stroke();
      g.restore();
    }
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        const px = x * (w / 2 - em * 0.14),
          py = y * (h / 2 - em * 0.14),
          r = em * 0.035;
        g.fillStyle = rad(g, px - r * 0.4, py - r * 0.4, 0, px, py, r, [
          [0, "#fff4cf"],
          [0.45, "#c8a766"],
          [1, "#5d4419"],
        ]);
        disc(g, px, py, r);
        g.fill();
      }
  });
  const shade = pic(...size.slice(0, 4), 0.5, (g) => {
    g.shadowColor = "rgba(3,20,15,.55)";
    g.shadowBlur = em * 0.09;
    g.shadowOffsetX = 4000 * 0.5;
    g.shadowOffsetY = em * 0.03;
    g.translate(-4000, 0);
    cardPath(g, w, h, corner);
    g.fill();
  });
  return { paint, grain, shade };
}
/** Lumps the snow breaks into. */
const paintChunks = (r, k) =>
  [0.7, 2.1, 3.4, 5.2].map((ph) => {
    const c = paintClod(r, ph, k);
    return pic(r * 2.6, r * 2.8, r * 1.3, r * 1.3, k, (g) => {
      put(g, c.under, 0, 0);
      put(g, c.top, 0, 0);
    });
  });

const BONK = 330;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 1.5, r: 1.9, t: 1.6, b: 1.5 } }),
    { g, w, h, em } = f,
    old = [...card.children].find((e) => e.clods),
    clods = old?.clods ?? makeClods(places(card, number).to, em, f.k),
    board = paintBoard(f, band),
    chunks = paintChunks(em * 0.15, f.k),
    L = em * 1.32,
    d = em * 0.5,
    mallet = paintMallet(L, d, f.k),
    u = em * 3.4,
    bits = flying(g, u),
    top = Math.min(...clods.map((c) => c.y)) - em * 0.5,
    hx = w * 0.13,
    lumpsOut = [];
  const ink = getComputedStyle(layer);
  let hit = false,
    pale = false;
  // Where the grip is and how it leans, t ms from the bonk.
  const swing = (t) => {
    const HIT = -TAU / 4 - 0.02,
      HIGH = -0.8,
      x = hx + L,
      y = top - d * 0.5;
    if (t < 0) {
      const q = easeOut(span(t, -BONK, -95)),
        down = span(t, -80, 0) ** 2;
      return {
        x: lerp(x + em * 1.7, x, q),
        y: lerp(y - em * 0.5, y + em * 0.02, q),
        a: lerp(
          HIGH + 0.3 * (1 - q) + 0.16 * Math.sin(Math.PI * span(t, -190, -40)),
          HIT,
          down,
        ),
      };
    }
    const q = span(t, 25, 330);
    return {
      x: x + em * 2.1 * q ** 1.7,
      y: y - em * (0.12 * easeOut(span(t, 0, 90)) + 0.75 * q * q),
      a: HIT + 0.95 * easeOut(span(t, 10, 200)),
    };
  };
  const step = (t, dt) => {
    f.wipe();
    const a = t - BONK;
    if (a < 0) {
      drawClods(g, clods, old ? 1 : span(t, 0, 160));
    } else {
      if (!hit) {
        hit = true;
        for (let i = 0; i < 34; i++) {
          const q = (i / 34) * TAU * 3 + rnd(-0.3, 0.3),
            v = u * rnd(0.8, 1.7);
          lumpsOut.push({
            p: chunks[i % 4],
            x: Math.cos(q) * w * 0.4,
            y: Math.sin(q) * h * 0.4,
            vx: Math.cos(q) * v * 1.3,
            vy: Math.sin(q) * v * 0.8 - u * 0.2,
            a: rnd(0, TAU),
            va: rnd(-9, 9),
            z: rnd(0.3, 1.25),
          });
        }
        for (let i = 0; i < 26; i++) {
          const q = rnd(0, TAU);
          bits.add({
            k: "puff",
            x: Math.cos(q) * w * 0.4,
            y: Math.sin(q) * h * 0.4,
            vx: Math.cos(q) * u * rnd(0.3, 0.9),
            vy: Math.sin(q) * u * rnd(0.2, 0.6),
            fall: u * 0.25,
            s: em * rnd(0.12, 0.3),
            life: rnd(320, 620),
          });
        }
        for (let i = 0; i < 9; i++) {
          const q = -Math.PI * (0.05 + (0.9 * i) / 8);
          bits.add({
            k: "glint",
            x: hx + Math.cos(q) * d * 0.6,
            y: top,
            vx: Math.cos(q) * u * 0.7,
            vy: Math.sin(q) * u * 0.55,
            fall: 0,
            a: rnd(-0.3, 0.3),
            s: em * rnd(0.07, 0.12),
            c: i % 2 ? "#fff6dd" : "#e2cd96",
            life: rnd(320, 460),
          });
        }
      }
      // On the board the number is no longer ink on snow.
      if (!pale && a > 45) {
        pale = true;
        number.style.setProperty("--look-color", ink.color);
        number.style.setProperty("--look-text-shadow", ink.textShadow);
      }
      // The board springs out past its size, and back.
      const s = 1 - Math.exp(-a / 105) * Math.cos(a / 60),
        o = 1 - smooth(span(a, 330, 520));
      if (s > 0.02) {
        putAt(g, board.shade, 0, em * 0.05, { sx: s, o });
        putAt(g, board.paint, 0, 0, { sx: s });
        putAt(g, board.grain, 0, 0, { sx: s, o });
      }
      if (a < 60)
        drawClods(
          g,
          clods.map((c) => ({ ...c, sx: 1 + a / 420, sy: 1 - a / 260 })),
          1 - a / 60,
        );
      const sec = dt / 1000;
      for (const q of lumpsOut) {
        q.vy += u * 3.6 * sec;
        q.x += q.vx * sec;
        q.y += q.vy * sec;
        q.a += q.va * sec;
        putAt(g, q.p, q.x, q.y, {
          a: q.a,
          sx: q.z * (1 - 0.4 * span(a, 200, 560)),
          o: 1 - span(a, 260, 460),
        });
      }
    }
    bits.step(dt);
    if (a < 330) {
      const m = swing(a),
        fast = a < 0 ? clamp((swing(a - 14).a - m.a) * 1.6, 0, 1) : 0,
        o = Math.min(1, (t / 90) ** 2) * (1 - span(a, 200, 330));
      if (fast > 0.05)
        for (const ago of [26, 13]) {
          const q = swing(a - ago);
          putAt(g, mallet, q.x, q.y, { a: q.a, o: (3.2 / ago) * fast });
        }
      putAt(g, mallet, m.x, m.y, { a: m.a, o });
    }
  };
  step(0, 0);
  old?.remove();
  // The whole card takes the blow, and rocks.
  card.animate(
    [0, 45, 110, 190, 270, 350, 440].map((t, i) => ({
      offset: t / 440,
      transform: `translateY(${[0, 0.075, -0.03, 0.02, -0.01, 0.004, 0][i]}em) rotate(${[0, 1.6, -2.6, 1.7, -0.9, 0.35, 0][i]}deg)`,
      easing: "ease-in-out",
    })),
    { delay: BONK, duration: 440 },
  );
  const painted = frames(f.cv, BONK + 700, step);
  await settle(layer, 190, BONK + 430);
  await painted;
  f.cv.remove();
}

/* ---------- the celebration ---------- */

/** A star cut in facets, each catching the light its own way. */
const paintStar = (r, c, k) =>
  pic(r * 2.2, r * 2.2, r * 1.1, r * 1.1, k, (g) => {
    const p = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU - TAU / 4,
        q = i % 2 ? r * 0.46 : r;
      return [Math.cos(a) * q, Math.sin(a) * q, a];
    });
    p.forEach(([x, y, a], i) => {
      const [x1, y1] = p[(i + 1) % 10],
        lit = Math.cos(a + (i % 2 ? 0.9 : -0.3) + 2.3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(x, y);
      g.lineTo(x1, y1);
      g.closePath();
      g.fillStyle = g.strokeStyle = tone(c, lit > 0 ? lit * 0.6 : lit * 0.42);
      g.lineWidth = 0.6;
      g.fill();
      g.stroke();
    });
  });
const paintEarth = (r, k) =>
  [0, 1, 2].map((n) =>
    pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (g) => {
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          q = r * rnd(0.65, 1);
        g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.85);
      }
      g.closePath();
      g.fillStyle = lin(g, -r, -r, r, r, [
        [0, "#8d6d56"],
        [0.5, "#54392a"],
        [1, "#2a1a12"],
      ]);
      g.fill();
      g.save();
      g.clip();
      for (let i = 0; i < 14; i++) {
        g.fillStyle = pick(["#a58a7488", "#1b120d88", "#eef5f8aa"]);
        disc(g, rnd(-r, r), rnd(-r, r), r * rnd(0.06, 0.16 + n * 0.02));
        g.fill();
      }
      g.restore();
    }),
  );

/** A pennant on its stick, waving: 0 is where the paw holds it. */
function drawFlag(g, s, a, t, c) {
  g.save();
  g.rotate(a);
  const tall = s * 0.92;
  g.lineCap = "round";
  g.strokeStyle = "#5c3a22";
  g.lineWidth = s * 0.042;
  g.beginPath();
  g.moveTo(0, s * 0.12);
  g.lineTo(0, -tall);
  g.stroke();
  g.strokeStyle = "#c79a68";
  g.lineWidth = s * 0.014;
  g.beginPath();
  g.moveTo(-s * 0.008, s * 0.1);
  g.lineTo(-s * 0.008, -tall);
  g.stroke();
  const N = 12,
    long = s * 0.78,
    wide = s * 0.4,
    at = (q) => Math.sin(t / 85 - q * 5.2) * s * 0.075 * q,
    y0 = -tall + s * 0.03;
  g.beginPath();
  for (let i = 0; i <= N; i++)
    g.lineTo((i / N) * long, y0 + at(i / N) + (i / N) * wide * 0.5);
  for (let i = N; i >= 0; i--)
    g.lineTo((i / N) * long, y0 + at(i / N) + wide - (i / N) * wide * 0.5);
  g.closePath();
  g.fillStyle = c.band;
  g.fill();
  g.fillStyle = lin(
    g,
    0,
    0,
    long,
    0,
    [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => {
      const v = Math.cos(t / 85 - q * 5.2);
      return [
        q,
        v > 0 ? tone(c.band, 0.6, v * 0.5) : tone(c.band, -0.6, -v * 0.5),
      ];
    }),
  );
  g.fill();
  putAt(g, c.star, long * 0.27, y0 + wide * 0.5 + at(0.27), { a: 0.1 });
  g.fillStyle = "#e6cf92";
  disc(g, 0, -tall - s * 0.02, s * 0.04);
  g.fill();
  g.restore();
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    s = H * 0.2,
    r = H * 0.108,
    own = [...new Set(bands)];
  const mole = paintMole(s, k),
    eyes = paintEyes(s, k),
    smile = paintEyes(s, k, true),
    paw = paintPaw(s, k),
    hat = paintHat(s, k),
    pit = paintHole(r, k),
    lip = paintHole(r, k, true),
    earth = paintEarth(H * 0.013, k),
    flags = own.map((band) => ({
      band,
      star: paintStar(s * 0.12, "#f3e2bb", k),
    })),
    stars = ["#f3e2bb", "#d8b978", ...own].map((c) =>
      paintStar(H * 0.026, c, k),
    ),
    bits = flying(g, H);
  // A bank of snow, low under the card and rising to both sides.
  const rise = (x) => {
    const u = Math.abs((x / W) * 2 - 1);
    return (
      H *
      (0.845 -
        0.17 * smooth(span(u, 0.3, 1)) +
        0.008 * Math.sin(x / (H * 0.09)))
    );
  };
  const crest = (q, dy) => {
    q.beginPath();
    q.moveTo(-9, H * 1.3);
    for (let x = -9; x <= W + 9; x += 8) q.lineTo(x, rise(x) + dy);
    q.lineTo(W + 9, H * 1.3);
    q.closePath();
  };
  const holes = [-0.9, -0.62, -0.345, -0.06, 0.235, 0.53, 0.83].map((u, i) => {
    const x = W * (0.5 + u * 0.5);
    return {
      x,
      y: rise(x) + H * (0.085 + (i % 2 ? 0.035 : 0)),
      z: i % 2 ? 1.06 : 0.94,
      side: u < 0 ? 1 : -1,
      t0: 190 + Math.abs(u) * 330 + (i % 2) * 90,
      // Some duck and come up again.
      again: i % 3 === 1 ? 1050 + i * 30 : 0,
      flag: flags[i % flags.length],
      ph: rnd(0, 9),
      lean: 0,
      v: 0,
      was: 0,
      up: 0,
      seen: 0,
    };
  });
  const bank = pic(W, H * 0.45, 0, H * 0.02, k, (q) => {
    q.translate(0, -H * 0.62);
    for (const [u, h] of [
      [0.035, 0.2],
      [0.11, 0.15],
      [0.9, 0.16],
      [0.968, 0.21],
    ])
      firTree(q, W * u, rise(W * u) + H * 0.02, H * h * 0.62);
    crest(q, 0);
    q.fillStyle = lin(q, 0, H * 0.66, 0, H, [
      [0, "#f8fbfc"],
      [0.5, "#e2edf2"],
      [1, "#a9c2cf"],
    ]);
    q.fill();
    q.save();
    q.clip();
    for (let i = 0; i < 26; i++) {
      const x = rnd(0, W),
        w = H * rnd(0.1, 0.26),
        y = rise(x) + rnd(0.03, 0.3) * H;
      q.save();
      q.translate(x, y);
      q.scale(1, 0.12);
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, w, [
        [0, i % 2 ? "rgba(255,255,255,.75)" : "rgba(150,184,202,.35)"],
        [1, "rgba(220,234,242,0)"],
      ]);
      q.fillRect(-w, -w, w * 2, w * 2);
      q.restore();
    }
    for (let i = 0; i < 380; i++) {
      q.fillStyle = i % 3 ? `rgba(140,172,190,${rnd(0.15, 0.4)})` : "#ffffff";
      q.fillRect(rnd(0, W), rnd(0.66, 1) * H, rnd(0.7, 1.8), rnd(0.7, 1.5));
    }
    q.restore();
    crest(q, 0);
    q.strokeStyle = "rgba(255,255,255,.95)";
    q.lineWidth = H * 0.005;
    q.stroke();
    for (const h of holes) putAt(q, pit, h.x, h.y, { sx: h.z });
  });
  const things = [],
    G = H * 2.3;
  const burst = (h) => {
    for (let i = 0; i < 15; i++) {
      const a = rnd(-2.5, -0.64),
        // The earth drops back soon, the stars go right up.
        v = H * (i % 2 ? rnd(0.5, 1.2) : rnd(1, 2));
      things.push({
        p:
          i % 2
            ? earth[i % 3]
            : stars[((i / 2 + things.length) % stars.length) | 0],
        x: h.x + Math.cos(a) * r * 0.6,
        y: h.y,
        vx: Math.cos(a) * v * 0.5,
        vy: Math.sin(a) * v,
        a: rnd(0, TAU),
        va: rnd(-7, 7),
        z: rnd(0.7, 1.3),
      });
    }
    for (let i = 0; i < 6; i++)
      bits.add({
        k: "puff",
        x: h.x + rnd(-1, 1) * r,
        y: h.y,
        vx: rnd(-0.4, 0.4) * H,
        vy: rnd(-0.35, -0.05) * H,
        fall: H * 0.3,
        s: H * rnd(0.03, 0.055),
        life: rnd(320, 520),
      });
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const low =
      (1 - easeOut(span(t, 0, 300))) * H * 0.42 + (1 - out) ** 2 * H * 0.42;
    g.translate(0, low);
    putAt(g, bank, 0, H * 0.62);
    /* stars and earth, behind the moles */
    for (const q of things) {
      q.vy += G * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      q.a += q.va * sec;
      if (q.y < H * 1.05)
        putAt(g, q.p, q.x, q.y, { a: q.a, sx: q.z, o: out * 1.5 });
    }
    for (const h of holes) {
      let e = span(t, h.t0, h.t0 + 130),
        n = 1;
      if (h.again && t > h.again) {
        n = 2;
        e =
          t < h.again + 230
            ? 1 - span(t, h.again, h.again + 90) ** 2
            : span(t, h.again + 230, h.again + 360);
        if (t < h.again + 230) n = 1;
      }
      if (e > 0.05 && n > h.seen) {
        h.seen = n;
        burst(h);
      }
      if (e <= 0) continue;
      const hop = e === 1 ? Math.abs(Math.sin(t / 105 + h.ph)) * 0.09 : 0,
        up = easeBack(e) + hop,
        sy = 1 + 0.16 * Math.sin(Math.PI * e) - (hop ? 0.05 - hop : 0) * 0.6,
        want = (up - h.was) * -1.6 + Math.sin(t / 260 + h.ph) * 0.05;
      h.was = up;
      h.v += ((want - h.lean) * 420 - h.v * 17) * sec;
      h.lean = clamp(h.lean + h.v * sec, -0.5, 0.5);
      const wave = Math.sin(t / 125 + h.ph) * 0.3,
        hold = (q) => {
          q.translate(h.side * s * 0.41, -s * 0.16);
          drawFlag(q, s * 0.98, h.side * 0.32 + wave, t + h.ph * 90, h.flag);
          putAt(q, paw, 0, -s * 0.02, { a: h.side * -0.9 + wave, sx: 0.95 });
        };
      g.save();
      g.translate(h.x, h.y);
      g.scale(h.z, h.z);
      g.beginPath();
      g.rect(-H, -H, H * 2, H);
      g.ellipse(0, 0, r * 0.985, r * 0.285, 0, 0, Math.PI);
      g.clip();
      g.translate(0, (1 - up) * s * 1.35);
      g.scale(1 + (1 - sy) * 0.62, sy);
      g.rotate(Math.sin(t / 125 + h.ph) * 0.05);
      put(g, mole, 0, 0);
      if ((h.ph * 10) % 3 < 2) put(g, smile, 0, -s * 0.5);
      else putAt(g, eyes, 0, -s * 0.5);
      putAt(g, hat, 0, s * -0.655, { a: -0.07 + h.lean, sx: 1.04 });
      hold(g);
      g.restore();
    }
    for (const h of holes) {
      putAt(g, lip, h.x, h.y, { sx: h.z });
      if (h.was > 0.35 && h.seen)
        putAt(g, paw, h.x - h.side * r * 0.63 * h.z, h.y + r * 0.2 * h.z, {
          sx: -h.side * h.z * Math.min(1, h.was),
          sy: h.z * Math.min(1, h.was),
          a: h.side * 0.12,
          o: (h.was - 0.35) * 5,
        });
    }
    bits.step(dt);
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
