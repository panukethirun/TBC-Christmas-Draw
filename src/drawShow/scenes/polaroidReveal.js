// After the instant camera: the print itself comes to the centre with its number and is
// trimmed to the shape of the card on the way. For the colour the flash goes once more, the
// picture fogs over, and what develops this time is the band colour. The celebration is two
// cameras shooting prints into the air.
import {
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { PL_SCENES } from "../sharedArt.js";
import { grain, lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
import {
  drawCamera,
  GREETINGS,
  paintCameraParts,
  paintGreeting,
  paintPhoto,
  paintPrint,
  PRINT,
} from "./polaroid.js";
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

const PAPER = "#f7f0df",
  EDGE = 0.085; // the white round the trimmed print, in em

/** The print at 0, 0, trimmed q of the way from the camera's format to the card. */
function drawPrint(f, { photo, print, z }, q, { edge = EDGE, over } = {}) {
  const { g, w, h, em, corner } = f,
    u = z * em,
    win = PRINT.win * u,
    // Its four edges, from the middle of the picture.
    l = lerp((PRINT.w / 2) * u, w / 2, q),
    t = lerp(PRINT.top * u, h / 2, q),
    b = lerp((PRINT.h - PRINT.top) * u, h / 2, q),
    r = lerp(4 * u, corner, q),
    e = edge * em,
    il = lerp(win / 2, w / 2 - e, q),
    it = lerp(win / 2, h / 2 - e, q);
  g.save();
  g.shadowColor = "rgba(3,18,14,.5)";
  g.shadowBlur = 0.16 * em * f.k;
  g.shadowOffsetY = 0.07 * em * f.k;
  g.fillStyle = PAPER;
  g.beginPath();
  g.roundRect(-l, -t, l * 2, t + b, r);
  g.fill();
  g.restore();
  g.fillStyle = lin(g, -l, -t, l, b, [
    [0, "rgba(255,255,255,.5)"],
    [0.5, "rgba(255,255,255,0)"],
    [1, "rgba(150,128,92,.22)"],
  ]);
  g.fill();
  g.save();
  g.beginPath();
  g.roundRect(-il, -it, il * 2, it * 2, Math.max(0, r - e) * q + 2 * u);
  g.clip();
  // The picture fills the window: as that gets wider, it is a closer view.
  const s = Math.max(il, it) * 2;
  if (photo) g.drawImage(photo.cv, -s / 2, -s / 2, s, s);
  over?.(il, it);
  g.restore();
  g.strokeStyle = "rgba(30,24,16,.3)";
  g.lineWidth = em * 0.008;
  if (edge) g.stroke();
  // What was written under the picture is the first to go.
  if (print) putAt(g, print, 0, 0, { sx: u, o: 1 - q * 9 });
}

function carry(o) {
  const { card, number, finals, ms, delay = 0 } = o,
    rv = finals[0]?.rv;
  const move = travel(o, {
    peak: 1.09,
    up: 0.03,
    turn: -1.6,
    from: ((rv?.lean ?? 0) * 180) / Math.PI,
  });
  if (!rv) return move;
  const room = (PRINT.h / 2) * rv.z,
    f = field(card, number, {
      pad: { l: 0.6, r: 0.6, t: Math.max(0.4, room - 0.2), b: room + 1 },
    });
  f.cv.rig = f;
  f.look = rv;
  // It is here from the first frame on, so the scene can let it go.
  drawPrint(f, rv, 0);
  rv.taken = true;
  frames(f.cv, ms + delay, (t) => {
    f.wipe();
    drawPrint(f, rv, easeInOut(span(t, delay + ms * 0.08, delay + ms * 0.7)));
  });
}
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: "translate(-7%, 9%) rotate(-4deg)", opacity: 0 },
    ],
    { duration: ms * 0.6, easing: "ease-in", fill: "forwards" },
  );

const POP = 60, // the flash
  FOG = 260, // the old picture is gone
  DONE = 1080; // and the new one all there
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  let f = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig)?.rig;
  if (!f) f = field(card, number, { pad: 0.7 });
  const { g, w, h, em, corner, k } = f,
    look = { z: 0, photo: f.look?.photo },
    shine = field(card, number, { pad: 1.3, front: true, k: 1 }),
    glow = paintGlow(em * 1.2, "255,252,240", 0.5);
  // What develops: blot after blot of the colour comes up on the film and stays.
  const film = pic(w, h, w / 2, h / 2, k * 0.7, () => {}),
    blot = pic(em, em, em / 2, em / 2, 1, (q) => {
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, em / 2, [
        [0, tone(band, -0.05, 0.62)],
        [0.55, tone(band, 0, 0.36)],
        [1, tone(band, 0, 0)],
      ]);
      q.fillRect(-em / 2, -em / 2, em, em);
    }),
    deep = pic(em, em, em / 2, em / 2, 1, (q) => {
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, em / 2, [
        [0, tone(band, -0.32, 0.5)],
        [1, tone(band, -0.32, 0)],
      ]);
      q.fillRect(-em / 2, -em / 2, em, em);
    });
  // First at the corners, then everywhere; each with its moment.
  const blots = Array.from({ length: 90 }, (_, i) => {
    const x = rnd(-0.55, 0.55),
      y = rnd(-0.6, 0.6),
      edge = Math.max(Math.abs(x) / 0.55, Math.abs(y) / 0.6);
    return {
      x: x * w,
      y: y * h,
      s: rnd(0.5, 1.5),
      at: FOG * 0.7 + (1 - edge) * 330 + rnd(0, 230),
      p: i % 5 ? blot : deep,
    };
  });
  const mottle = pic(w, h, w / 2, h / 2, 1, (q) => {
    q.fillStyle = "#c9cdbd";
    q.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 26; i++) {
      const x = rnd(-0.5, 0.5) * w,
        y = rnd(-0.5, 0.5) * h,
        r = rnd(0.2, 0.7) * em;
      q.fillStyle = rad(q, x, y, 0, x, y, r, [
        [0, i % 2 ? "rgba(232,232,214,.55)" : "rgba(142,152,142,.4)"],
        [1, i % 2 ? "rgba(232,232,214,0)" : "rgba(142,152,142,0)"],
      ]);
      q.fillRect(x - r, y - r, r * 2, r * 2);
    }
    grain(q, -w / 2, -h / 2, w, h, 700, "#5a605020", "#ffffff30");
  });
  card.animate(
    [0, 1.3, -1.1, 0.8, -0.5, 0].map((a, i) => ({
      transform: `rotate(${a}deg) scale(${i === 1 ? 1.03 : 1})`,
    })),
    { duration: 620, delay: POP + 90, easing: "ease-in-out" },
  );
  const last = [];
  const run = frames(f.cv, DONE + 160, (t) => {
    while (blots.length) {
      const i = blots.findIndex((b) => b.at <= t);
      if (i < 0) break;
      const [b] = blots.splice(i, 1);
      last.push(b);
    }
    // A blot comes up over a few frames rather than at once.
    for (const b of last) {
      if (b.n === 6) continue;
      b.n = (b.n ?? 0) + 1;
      putAt(film.g, b.p, b.x, b.y, { sx: b.s * (0.6 + b.n * 0.07), o: 0.4 });
    }
    f.wipe();
    const fog = smooth(span(t, POP, FOG)),
      full = smooth(span(t, DONE * 0.62, DONE)),
      // The picture grows over the white edge.
      edge = EDGE * (1 - easeInOut(span(t, DONE * 0.45, DONE * 0.85)));
    drawPrint(f, look, 1, {
      edge,
      over() {
        putAt(g, mottle, 0, 0, { o: look.photo ? fog : 1 });
        put(g, film, 0, 0);
      },
    });
    if (full > 0) {
      g.globalAlpha = full;
      g.fillStyle = band;
      cardPath(g, w, h, corner);
      g.fill();
      g.globalAlpha = 1;
    }
    // The flash, up at the corner where a camera has it, and its light on the glossy face.
    shine.wipe();
    const q = shine.g,
      pop = t < POP ? t / POP : Math.exp(-(t - POP) / 90);
    if (pop > 0.02) {
      q.save();
      cardPath(q, w, h, corner);
      q.clip();
      q.fillStyle = `rgba(255,253,244,${0.62 * pop})`;
      q.fillRect(-w / 2, -h / 2, w, h);
      q.restore();
      putAt(q, glow, w * 0.42, -h * 0.5, { o: pop, sx: 0.7 + pop * 0.5 });
      putAt(q, glow, w * 0.42, -h * 0.5, { o: pop, sx: 1.6 * pop, sy: 0.07 });
      putAt(q, glow, w * 0.42, -h * 0.5, { o: pop, sx: 0.05, sy: 0.9 * pop });
    }
    const band0 = lerp(-0.8, 0.9, easeOut(span(t, FOG, DONE + 100))) * w;
    q.save();
    cardPath(q, w, h, corner);
    q.clip();
    q.transform(1, 0, -0.5, 1, 0, 0);
    q.fillStyle = lin(q, band0 - em * 0.4, 0, band0 + em * 0.4, 0, [
      [0, "rgba(255,255,255,0)"],
      [0.35, "rgba(255,255,255,.2)"],
      [0.5, "rgba(255,255,255,.05)"],
      [0.62, "rgba(255,255,255,.13)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    q.fillRect(band0 - em * 0.4, -h, em * 0.8, h * 2);
    q.restore();
  });
  await new Promise((r) => setTimeout(r, DONE - 60));
  await settle(layer, 180);
  await run;
  f.cv.remove();
  shine.cv.remove();
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    Z = (H * 0.27) / 480,
    parts = paintCameraParts(k * Z),
    small = (H * 0.24) / PRINT.h,
    frame = paintPrint(k * small),
    film = mixUp([...PL_SCENES.keys()]).slice(0, 5),
    photos = film.map((i) => paintPhoto(i, k * small)),
    // Some are of the winner's colour: a star in a field of it.
    fields = bands.map((b) =>
      pic(
        PRINT.win,
        PRINT.win,
        PRINT.win / 2,
        PRINT.win / 2,
        k * small,
        (q) => {
          const s = PRINT.win / 2;
          q.fillStyle = rad(q, -s * 0.3, -s * 0.4, 0, 0, 0, s * 1.5, [
            [0, tone(b, 0.25)],
            [0.5, b],
            [1, tone(b, -0.4)],
          ]);
          q.fillRect(-s, -s, s * 2, s * 2);
          q.fillStyle = "#fff4dc";
          q.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * TAU - TAU / 4,
              r = i % 2 ? s * 0.26 : s * 0.6;
            q.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          q.fill();
        },
      ),
    ),
    glow = paintGlow(H * 0.16, "255,252,240", 0.5);
  const cams = [
    { x: 0.13, a: 0.34, shots: [120, 420, 720, 1020] },
    { x: 0.87, a: -0.34, shots: [270, 570, 870, 1170] },
  ];
  const prints = cams.flatMap((c, j) =>
    c.shots.flatMap((at, i) =>
      [0, 1].map((n) => ({
        at: at + 40 + n * 90,
        x: c.x * W + (j ? -1 : 1) * H * 0.05,
        y: H * 0.78,
        vx: (j ? -1 : 1) * W * rnd(0.06, 0.52),
        vy: -H * rnd(1.5, 2.5),
        a: rnd(-0.4, 0.4),
        va: rnd(-2.6, 2.6),
        sp: rnd(3.4, 6.4),
        ph: rnd(-0.4, 0.4),
        s: rnd(0.72, 1.12),
        p:
          (i + n + j) % 3 === 1
            ? fields[(i + j) % fields.length]
            : photos[(i * 2 + n + j) % photos.length],
      })),
    ),
  );
  // A greeting on each of the sixteen, all different.
  const words = mixUp([...GREETINGS]);
  prints.forEach((p, i) => (p.words = paintGreeting(k * small, words[i])));
  // More flashes, from cameras out in the dark.
  const pops = Array.from({ length: 13 }, (_, i) => ({
    at: 80 + i * 115 + rnd(-30, 30),
    x: rnd(0.04, 0.96) * W,
    y: rnd(0.06, 0.9) * H,
    s: rnd(0.35, 0.9),
  }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    for (const p of pops) {
      const s = t - p.at;
      if (s < 0 || s > 320) continue;
      const q = s < 30 ? s / 30 : Math.exp(-(s - 30) / 70);
      putAt(g, glow, p.x, p.y, { o: q * 0.8, sx: p.s * (0.5 + 0.5 * q) });
      putAt(g, glow, p.x, p.y, { o: q, sx: p.s * 1.5 * q, sy: 0.03 });
      putAt(g, glow, p.x, p.y, { o: q, sx: 0.03, sy: p.s * 1.1 * q });
    }
    for (const p of prints) {
      if (t < p.at) continue;
      const drag = Math.exp(-1.5 * sec);
      p.vx *= drag;
      p.vy = p.vy * drag + H * 2.1 * sec;
      // Falling, it rides on the air.
      if (p.vy > H * 0.42) p.vy = H * 0.42;
      p.x += (p.vx + Math.sin(t / 190 + p.ph * 9) * H * 0.1) * sec;
      p.y += p.vy * sec;
      p.a += p.va * sec * 0.6;
      // It sways as it falls, its face to us all the time.
      const flip = Math.cos(1.2 * Math.sin(((t - p.at) / 1000) * p.sp + p.ph)),
        z = small * p.s * (0.6 + 0.4 * span(t, p.at, p.at + 200));
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(z * flip, z);
      put(g, p.p, 0, 0);
      put(g, frame, 0, 0);
      put(g, p.words, 0, 0);
      g.restore();
    }
    for (const c of cams) {
      const up = smooth(span(t, 0, 240)) * (1 - smooth(span(t, 1560, 1900))),
        at = c.shots.findLast((s) => t > s - 90) ?? c.shots[0],
        since = t - at,
        kick = since > 0 ? Math.exp(-since / 60) : 0;
      g.save();
      g.translate(c.x * W, H * (1.27 - 0.34 * up) + kick * H * 0.012);
      g.rotate(c.a * (0.8 + 0.2 * up));
      g.scale(Z, Z);
      drawCamera(g, parts, since, 1500);
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 170 };
