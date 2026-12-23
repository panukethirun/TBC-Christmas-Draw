// After the flight through the stars: it goes on, straight for the number, with the stars
// streaking past. For the colour the ship drops out of warp: the streaks turn to the band
// colour, rush in from all sides and stop dead behind the number, piling up into the card.
// The celebration lets comets and streaks of stars burst out from behind it.
import { clamp, easeOut, paintGlow, pick, rnd, TAU } from "../paintKit.js";
import { lerp, pic, poly, putAt, rad, smooth, span } from "./kit.js";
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
import { paintHoop, paintStarlet, paintStreak } from "./warp.js";

/** "rgba(1,2,3,1)" as "1,2,3", which the painters of the scene take. */
const ink = (c) => c.slice(5, -3);
const CREAMS = ["255,250,230", "202,236,214", "240,220,170"];
const DEEP = 6;

/** Stars in the depth round the number, r px from it at a depth of 1. */
function flight(n, r) {
  const place = (s) => {
    const a = rnd(0, TAU);
    s.a = a;
    s.r = r * rnd(0.62, 2.4);
    return s;
  };
  const stars = Array.from({ length: n }, () =>
    place({ z: rnd(0.3, DEEP), s: rnd(0.6, 1.4), c: Math.floor(rnd(0, 3)) }),
  );
  return (g, v, sec, pics, thick, o, far, move = true) => {
    for (const s of stars) {
      if (move) s.z -= v * sec;
      if (s.z < 0.16) place(s).z += DEEP - 0.3;
      const x = s.r / s.z,
        back = s.r / (s.z + Math.max(0.012, v * 0.034));
      if (back > far) {
        s.z = 0;
        continue;
      }
      const w = (thick * s.s) / Math.sqrt(s.z),
        l = Math.max(w * 2, x - back);
      putAt(g, pics[s.c % pics.length], Math.cos(s.a) * x, Math.sin(s.a) * x, {
        a: s.a,
        sx: l / 100,
        sy: w / 2.6,
        o: o * smooth(clamp((DEEP - s.z) / 3, 0, 1)),
      });
    }
  };
}

/** How far the stage reaches past the number, in em, for a canvas all over it. */
function room(card, number, scene) {
  const nb = number.getBoundingClientRect(),
    sb = scene.getBoundingClientRect(),
    em =
      parseFloat(getComputedStyle(number).fontSize) *
      (nb.width / number.offsetWidth || 1);
  return {
    l: Math.max(0, nb.left - sb.left) / em,
    r: Math.max(0, sb.right - nb.right) / em,
    t: Math.max(0, nb.top - sb.top) / em,
    b: Math.max(0, sb.bottom - nb.bottom) / em,
  };
}
const PAD = { l: 2.6, r: 2.6, t: 1.8, b: 1.8 };

function carry(o) {
  const { card, number, finals, scene, ms, delay = 0 } = o,
    rv = finals[0]?.rv;
  if (rv) rv.go = true;
  const f = field(card, number, {
      pad: o.n > 1 ? PAD : room(card, number, scene),
      k: 1,
    }),
    pics = CREAMS.map(paintStreak),
    fly = flight(250, f.em * 0.9),
    far = Math.hypot(f.cv.offsetWidth, f.cv.offsetHeight) * 0.55;
  travel(o, { peak: 1.34, up: 0, at: 0.6 });
  const rig = (f.cv.rig = { f, fly, far, v: 0, done: false });
  // On until the colour step takes over.
  frames(f.cv, delay + ms + 1500, (t, dt, sec) => {
    if (rig.done) return;
    f.wipe();
    const q = t - delay;
    rig.v =
      7.5 * smooth(span(q, 60, ms * 0.45)) -
      3.4 * smooth(span(q, ms * 0.6, ms));
    fly(f.g, rig.v, sec, pics, f.em * 0.011, smooth(span(q, 80, 420)), far);
  });
}
// The numbers and stars of the scene fly past and are gone.
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0 }],
    { duration: ms * 0.88, fill: "forwards" },
  );

const JUMP = 170, // the stars are drawn out once more
  COME = 270, // one streak on its way in
  PILE = 560; // from the first to stop to the last
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas")].find((c) => c.rig),
    rig = old?.rig;
  if (rig) rig.done = true;
  const f = rig?.f ?? field(card, number, { pad: PAD, k: 1 }),
    // The card itself is painted sharp, on a canvas of its own over the stars.
    c = field(card, number, { pad: 0.5 }),
    { g, w, h, em, corner } = f,
    far = rig?.far ?? Math.hypot(f.cv.offsetWidth, f.cv.offsetHeight) * 0.55,
    fly = rig?.fly ?? flight(250, em * 0.9),
    v0 = rig?.v ?? 2,
    creams = CREAMS.map(paintStreak),
    tones = [0.62, 0.32, 0.1, 0.45].map((q) => paintStreak(ink(tone(band, q)))),
    core = ink(tone(band, 0)),
    hoop = paintHoop(core, ink(tone(band, 0.7))),
    glow = paintGlow(em, core, 1);
  // The light one streak leaves where it stops: long, lying the way it came.
  const heap = [0, 0.16, -0.14].map((q) =>
    pic(200, 200, 100, 100, 1, (p) => {
      const at = ink(tone(band, q));
      p.fillStyle = rad(p, 0, 0, 0, 0, 0, 100, [
        [0, `rgba(${at},1)`],
        [0.5, `rgba(${at},.82)`],
        [1, `rgba(${at},0)`],
      ]);
      p.fillRect(-100, -100, 200, 200);
    }),
  );
  const pile = field(card, number, { pad: 0 });
  pile.cv.remove();
  const NX = Math.round((13 * w) / h / 2) * 2,
    NY = 11,
    lines = Array.from({ length: NX * NY }, (_, i) => {
      const x = (((i % NX) + rnd(0.1, 0.9)) / NX - 0.5) * w,
        y = ((Math.floor(i / NX) + rnd(0.1, 0.9)) / NY - 0.5) * h,
        // Those for the middle stop first and the rest pile up round them.
        d = Math.max(Math.abs(x) / (w / 2), Math.abs(y) / (h / 2));
      return {
        x,
        y,
        a: Math.atan2(y, x),
        from: far * rnd(0.75, 1.05),
        at: JUMP + COME + PILE * clamp(d * 0.86 + rnd(-0.12, 0.14), 0, 1),
        p: pick(tones),
        h: pick(heap),
        thick: rnd(0.55, 1.5),
      };
    });
  const full = JUMP + COME + PILE,
    end = full + 420;
  const shown = new Promise((r) => setTimeout(r, full + 40)).then(() =>
    settle(layer, 190),
  );
  frames(card, full + 40, () => {}).then(() =>
    card.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.05)", offset: 0.35 },
        { transform: "scale(1)" },
      ],
      { duration: 280, easing: "ease-in-out" },
    ),
  );
  await frames(f.cv, end, (t, dt, sec) => {
    f.wipe();
    c.wipe();
    // The stars leap, turning from cream to the band colour, and are left behind.
    const jump = smooth(span(t, 0, JUMP)),
      left = 1 - smooth(span(t, JUMP, JUMP + COME * 1.3));
    if (left > 0) {
      const v = lerp(v0, 13, jump);
      fly(g, v, sec, creams, em * 0.011, left * (1 - jump), far);
      fly(g, v, sec, tones, em * 0.017, left * jump, far, false);
    }
    const ring = span(t, full - 60, end);
    if (ring > 0) {
      g.globalCompositeOperation = "lighter";
      const s = 1 + 1.15 * easeOut(ring);
      putAt(g, hoop, 0, 0, {
        sx: (w * 0.56 * s) / 104,
        sy: (h * 0.66 * s) / 104,
        o: 0.8 * (1 - ring) ** 1.5,
      });
      g.globalCompositeOperation = "source-over";
    }
    // Light gathers where they are going.
    const warm = smooth(span(t, JUMP, full)) * (1 - span(t, full, end));
    putAt(g, glow, 0, 0, {
      sx: (w * 0.85) / em,
      sy: (h * 1.05) / em,
      o: 0.5 * warm,
    });
    for (const l of lines) {
      const q = 1 + (t - l.at) / COME;
      if (q <= 0) continue;
      const cos = Math.cos(l.a),
        sin = Math.sin(l.a),
        away = (u) => l.from * (1 - clamp(u, 0, 1)) ** 1.5,
        d = away(q),
        tail = away(q - 0.3);
      if (q >= 1 && !l.done) {
        l.done = true;
        // It stops: its light stays in the card.
        putAt(pile.g, l.h, l.x, l.y, {
          a: l.a,
          sx: (em * 0.3) / 100,
          sy: (em * 0.13) / 100,
        });
        putAt(pile.g, l.p, l.x + cos * em * 0.05, l.y + sin * em * 0.05, {
          a: l.a + Math.PI,
          sx: (em * 0.34) / 100,
          sy: (em * 0.007) / 2.6,
          o: 0.55,
        });
      }
      if (tail - d < em * 0.02) continue;
      putAt(g, l.p, l.x + cos * d, l.y + sin * d, {
        a: l.a + Math.PI,
        sx: (tail - d) / 100,
        sy: (em * 0.012 * l.thick) / 2.6,
        o: smooth(clamp(q * 4, 0, 1)),
      });
    }
    // What has gathered, held in the shape of the card.
    const q = c.g,
      solid = smooth(span(t, full - 170, full + 20));
    q.save();
    if (solid > 0) {
      cardPath(q, w, h, corner);
      q.shadowColor = `rgba(6,31,26,${0.42 * solid})`;
      q.shadowBlur = em * 0.16 * c.k;
      q.shadowOffsetY = em * 0.06 * c.k;
      q.globalAlpha = solid;
      q.fillStyle = band;
      q.fill();
      q.shadowColor = "transparent";
      q.globalAlpha = 1;
    }
    cardPath(q, w, h, corner);
    q.clip();
    q.drawImage(pile.cv, -w / 2, -h / 2, w, h);
    // One flash through it as everything stands still.
    const flash = span(t, full - 90, full + 200);
    if (flash > 0 && flash < 1) {
      q.fillStyle = tone(band, 0.75, 0.2 * Math.sin(Math.PI * flash ** 0.6));
      q.fillRect(-w, -h, w * 2, h * 2);
    }
    q.restore();
  });
  f.cv.remove();
  c.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

/** A comet flying to the right, its head at 0, 0, about 100 long: a tail in strands. */
const paintComet = (light, mid, k) =>
  pic(124, 44, 110, 22, k, (g) => {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 15; i++) {
      const u = i / 14 - 0.5,
        long = 104 * (1 - Math.abs(u) * 0.85) * rnd(0.75, 1),
        y = u * 9,
        end = u * 30 + rnd(-2, 2),
        t = i % 3 ? mid : light,
        q = g.createLinearGradient(0, 0, -long, 0);
      q.addColorStop(0, `rgba(${t},.85)`);
      q.addColorStop(0.4, `rgba(${t},.4)`);
      q.addColorStop(1, `rgba(${t},0)`);
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(0, y * 0.55 - 1.6);
      g.quadraticCurveTo(-long * 0.4, y - 2.2, -long, end);
      g.quadraticCurveTo(-long * 0.4, y + 2.2, 0, y * 0.55 + 1.6);
      g.fill();
    }
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 10, [
      [0, "rgba(255,255,255,1)"],
      [0.2, "rgba(255,252,238,.9)"],
      [0.42, `rgba(${light},.55)`],
      [1, `rgba(${mid},0)`],
    ]);
    g.fillRect(-14, -14, 28, 28);
  });
/** A small star cut in facets, light on one side and dark on the other. */
const paintGem = (r, [light, mid, deep], k) =>
  pic(r * 2.2, r * 2.2, r * 1.1, r * 1.1, k, (g) => {
    const at = (i) => {
      const a = (i / 10) * TAU - TAU / 4,
        d = i % 2 ? r * 0.44 : r;
      return [Math.cos(a) * d, Math.sin(a) * d];
    };
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = at(i),
        [x1, y1] = at(i + 1),
        lit =
          Math.cos(Math.atan2(y0 + y1, x0 + x1) + 2.2) + (i % 2 ? -0.5 : 0.5);
      poly(g, [
        [0, 0],
        [x0, y0],
        [x1, y1],
      ]);
      g.fillStyle = lit > 0.5 ? light : lit > -0.4 ? mid : deep;
      g.fill();
    }
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    gold = ["255,240,200", "226,190,116"],
    silver = ["244,252,255", "146,186,204"],
    kinds = [
      gold,
      ...bands.map((b) => [ink(tone(b, 0.72)), ink(tone(b, 0.12))]),
    ],
    comets = [...kinds, silver].map(([a, b]) => paintComet(a, b, k * 2)),
    streaks = [
      "255,250,230",
      "240,220,170",
      ...bands.flatMap((b) => [ink(tone(b, 0.5)), ink(tone(b, 0.15))]),
    ].map(paintStreak),
    gems = [
      ["#fff6dc", "#e2be74", "#8a6830"],
      ...bands.map((b) => [tone(b, 0.65), tone(b, 0.1), tone(b, -0.4)]),
      ["#f4fafc", "#a9c1d0", "#4d7089"],
    ].map((c) => paintGem(H * 0.022, c, k)),
    star = paintStarlet(),
    hoop = paintHoop("240,220,170", "255,248,222"),
    each = Math.ceil(30 / cards.length);
  // Comets, each on a bend of its own, evenly round every card.
  const flying = cards.flatMap((c, n) =>
    Array.from({ length: each }, (_, i) => ({
      c,
      a: ((i * 0.382 + n * 0.21) % 1) * TAU,
      bend: rnd(-0.5, 0.5),
      // A burst of them first, then one after another.
      t0: i < each * 0.36 ? rnd(-90, 60) : (i / each) * 1350 - 250,
      ms: rnd(700, 1000),
      p: comets[(i + n) % comets.length],
      size: rnd(0.7, 1.25),
      shed: 0,
    })),
  );
  // And streaks out of the depth behind it.
  const rush = Array.from({ length: 260 }, (_, i) => ({
    c: cards[i % cards.length],
    a: rnd(0, TAU),
    t0: rnd(-350, 1350),
    ms: rnd(420, 760),
    s: rnd(0.5, 1.5),
    p: pick(streaks),
  }));
  const bits = [],
    reach = Math.hypot(W, H) * 0.62;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalCompositeOperation = "lighter";
    for (const c of cards)
      for (const t0 of [0, 420]) {
        const q = span(t, t0, t0 + 700);
        if (q <= 0 || q >= 1) continue;
        const s = 1 + 2.4 * easeOut(q);
        putAt(g, hoop, c.x, c.y, {
          sx: (c.w * 0.5 * s) / 104,
          sy: (c.h * 0.6 * s) / 104,
          o: 0.55 * (1 - q) ** 1.4,
        });
      }
    for (const s of rush) {
      const q = (t - s.t0) / s.ms;
      if (q <= 0 || q >= 1) continue;
      const cos = Math.cos(s.a),
        sin = Math.sin(s.a),
        d = reach * q ** 2.1,
        back = reach * Math.max(0, q - 0.13) ** 2.1,
        x = s.c.x + cos * (s.c.w * 0.28 + d),
        y = s.c.y + sin * (s.c.h * 0.28 + d);
      putAt(g, s.p, x, y, {
        a: s.a,
        sx: (d - back) / 100,
        sy: (H * 0.003 * s.s * (0.6 + q * 1.4)) / 2.6,
        o: out * smooth(span(q, 0, 0.2)),
      });
    }
    for (const c of flying) {
      const q = (t - c.t0) / c.ms;
      if (q <= 0 || q >= 1.25) continue;
      const at = (u) => {
          const d = reach * u,
            a = c.a + c.bend * u;
          return [
            c.c.x + Math.cos(a) * (c.c.w * 0.36 + d),
            c.c.y + Math.sin(a) * (c.c.h * 0.3 + d),
          ];
        },
        [x, y] = at(q),
        [x1, y1] = at(q - 0.02),
        s = H * 0.0036 * c.size * (0.6 + 0.7 * q);
      putAt(g, c.p, x, y, {
        a: Math.atan2(y - y1, x - x1),
        sx: s * (0.7 + 0.5 * q),
        sy: s,
        o: out * smooth(span(q, 0, 0.12)),
      });
      // It sheds stars as it goes.
      for (c.shed += dt; c.shed > 36; c.shed -= 36) {
        const gem = Math.random() < 0.45;
        bits.push({
          x: x + rnd(-1, 1) * H * 0.012,
          y: y + rnd(-1, 1) * H * 0.012,
          vx: (x - x1) * rnd(3, 11) + rnd(-1, 1) * H * 0.07,
          vy: (y - y1) * rnd(3, 11) + rnd(-1, 1) * H * 0.07,
          p: gem ? pick(gems) : star,
          s: gem ? rnd(0.4, 1.05) : (H * rnd(0.008, 0.02)) / 28,
          a: gem ? rnd(0, TAU) : 0,
          va: gem ? rnd(-4, 4) : 0,
          gem,
          age: 0,
          life: rnd(420, 900),
        });
      }
    }
    for (const b of bits) {
      b.age += dt;
      if (b.age > b.life) continue;
      const q = b.age / b.life,
        drag = Math.exp(-1.6 * sec);
      b.vx *= drag;
      b.vy = b.vy * drag + H * 0.12 * sec;
      b.x += b.vx * sec;
      b.y += b.vy * sec;
      g.globalCompositeOperation = b.gem ? "source-over" : "lighter";
      putAt(g, b.p, b.x, b.y, {
        a: b.a + (b.va * b.age) / 1000,
        sx: b.s * Math.min(1, q * 8) * (b.gem ? 1 : 1 - q * 0.5),
        o: out * (1 - q ** 3),
      });
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
