// The stage lights, for a special prize: the light goes down on the last result, and in the dark
// hall of the church one spotlight finds the host before the stage, who announces the prize. The
// lamps above light up one after the other and turn to us; their light carries us over to the other side,
// where the whole congregation sits in the dark. Three spotlights search the pews, and we go with
// them, near to the people in one corner after the other (SHOTS). They pass over the winner once,
// turn back, and all come together there. The winner stands up and raises an arm,
// everyone cheers, and we go up to the white band round the wrist until it fills the view. A light
// runs over it, and there is the number; the light goes from the band, and the number keeps it.
// What follows is in stageLightsReveal.js. The hall is painted in stageLightsHall.js, the people in
// stageLightsPeople.js, the light in stageLightsRig.js, and stageLightsShow.js puts them together.
import { easeOut, pick, rnd, sheet } from "../paintKit.js";
import { layer, lerp, number, pic, play, putAt, smooth, span } from "./kit.js";
import { paintFigures } from "./jarReveal.js";
import { frostDust } from "./lumiIce.js";
import { BAND, BAND_SHAPE } from "./stageLightsPeople.js";
import { glare, ready, WARM } from "./stageLightsRig.js";
import { bandAt, CLOSE_WIDE, HOST_AT, lastShow, newShow, RAIL_LAMPS, SHOTS, WIN } from "./stageLightsShow.js";

/** How long it takes, and in that time (ms): */
export const STAGE_MS = 12000;
const DUSK = [100, 800], // the light goes down on the last result, and the dark hall is there
  KEY = 700, // the spotlight finds the host
  SAY = [950, 2650], // who announces the prize
  LAMPS = [2250, 85], // the lamps light up, so long after one another
  TURN = [2850, 3300, 3850], // their light fills the view, and leaves us on the other side
  FOUND = 7350, // the search is over
  RISES = [7450, 7950], // the winner stands up
  RAISES = [7750, 8300], // and raises an arm
  NEAR = [8650, 10300], // we go up to the band
  READ = [10150, 10850], // light runs over it, and the figures are there
  LIFT = [10950, 11650]; // the figures leave it

/** How dark it is behind the number once it has come to the middle. */
export const QUIET = 0.66;
/** How near we end up: the band is this wide in the picture. */
export const CLOSE = CLOSE_WIDE / (BAND.w * WIN.s);
/** The size of the figures on the band, in its measure. */
const INK = 7.7;

/** Where the three spotlights look: [when, x, y, how wide], and where each comes from. */
const SEARCH = [
  {
    from: [250, -260],
    // Over the faces in the left corner, then deeper into the hall.
    way: [[3200, 620, 560, 140], [3950, 160, 660, 135], [4700, 440, 700, 145], [5150, 430, 560, 120], [5650, 640, 530, 120], [6300, 380, 640, 150], [6800, 700, 600, 140]],
  },
  {
    from: [1350, -260],
    // Over the right corner; then it passes over the winner, stops beyond, and turns back.
    way: [[3200, 1480, 640, 160], [4100, 1200, 600, 145], [5000, 1440, 560, 140], [5900, 1230, 720, 140], [6550, 1470, 690, 150], [7000, 850, 690, 155], [7060, 845, 690, 155]],
  },
  {
    from: [800, -300],
    way: [[3200, 900, 500, 100], [3900, 480, 600, 110], [4600, 200, 780, 130], [5150, 700, 480, 105], [5550, 480, 505, 105], [6150, 1480, 590, 120], [6600, 1230, 600, 125]],
  },
];
/** Where the camera is in the hall: [x, y, z]. In each of its shots it still moves on a little. */
function cameraAt(t) {
  const inShot = ({ at = 3300, x, y, z }, m) => [x + m * (t - at) * 0.022, y, Math.log(z) + (t - at) * 0.00005];
  let to = inShot(SHOTS[0], 0);
  for (let i = 1; i < SHOTS.length; i++) {
    const a = SHOTS[i - 1],
      b = SHOTS[i],
      q = smooth(span(t, a.till, b.at)),
      next = inShot(b, SHOTS[i + 1] ? Math.sign(SHOTS[i + 1].x - b.x) : 0);
    if (q <= 0) break;
    to = to.map((v, j) => lerp(v, next[j], q));
    // On a long way from one to the other it draws back.
    if (i > 1) to[2] -= 0.42 * Math.min(1, Math.abs(a.x - b.x) / 700) * Math.sin(Math.PI * q) ** 2;
  }
  return [to[0], to[1], Math.exp(to[2])];
}
const HOME = [FOUND, WIN.x + 12, WIN.y - 78, 178];
function beamAt({ way }, t) {
  const all = [...way, HOME],
    i = all.findIndex(([at]) => at > t);
  if (i === 0) return all[0].slice(1);
  if (i < 0) return HOME.slice(1);
  const [a, b] = [all[i - 1], all[i]],
    q = smooth(span(t, a[0], b[0]));
  return [1, 2, 3].map((j) => lerp(a[j], b[j], q));
}

/**
 * The number lit up: a picture to lie exactly over the page's own figures, its origin in the
 * middle of the number's box, and spots along the edge of the figures.
 */
export function litFigures(num, k) {
  const em = parseFloat(getComputedStyle(num).fontSize),
    flat = paintFigures(num, k, "#fff", false),
    m = em * 0.4,
    w = flat.w + m * 2,
    h = flat.h + m * 2,
    lay = (g) => g.drawImage(flat.cv, -flat.ox, -flat.oy, flat.w, flat.h);
  const face = pic(w, h, w / 2, h / 2, k, (g) => {
    lay(g);
    g.globalCompositeOperation = "source-in";
    const c = g.createLinearGradient(0, -em * 0.38, 0, em * 0.38);
    c.addColorStop(0, "#ffffff");
    c.addColorStop(0.5, "#fffaf0");
    c.addColorStop(1, "#f6dccf");
    g.fillStyle = c;
    g.fillRect(-w / 2, -h / 2, w, h);
  });
  const all = pic(w, h, w / 2, h / 2, k, (g) => {
    for (const [c, r, y] of [
      ["rgba(30,6,18,.75)", 0.12, 0.035],
      ["rgba(255,226,206,.55)", 0.28, 0],
      ["rgba(255,244,230,.6)", 0.07, 0],
    ]) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = em * r * k;
      g.shadowOffsetY = em * y * k;
      lay(g);
      g.restore();
    }
    g.drawImage(face.cv, -w / 2, -h / 2, w, h);
  });
  // Their edge, found in a small copy.
  const q = Math.min(k, 90 / em),
    small = document.createElement("canvas"),
    rim = [];
  small.width = Math.ceil(flat.w * q);
  small.height = Math.ceil(flat.h * q);
  const sg = small.getContext("2d", { willReadFrequently: true });
  sg.drawImage(flat.cv, 0, 0, flat.w * q, flat.h * q);
  const d = sg.getImageData(0, 0, small.width, small.height),
    solid = (x, y) => d.data[(y * d.width + x) * 4 + 3] > 120;
  for (let y = 1; y < d.height - 1; y++)
    for (let x = 1; x < d.width - 1; x++)
      if (solid(x, y) && !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) rim.push([x / q - flat.ox, y / q - flat.oy]);
  // A gleam that runs over them now and then, on a sheet of its own.
  const gleam = pic(w, h, w / 2, h / 2, Math.min(k, 1), () => {}),
    glints = Array.from({ length: 7 }, (_, i) => ({ at: pick(rim) ?? [0, 0], ph: i / 7, last: 0 }));
  return {
    em,
    rim,
    pic: all,
    /** At 0, 0. */
    draw(g, t, o = 1) {
      putAt(g, all, 0, 0, { o });
      const x = lerp(-0.7, 0.7, ((t / 1900) % 1) * 1.5) * w,
        s = gleam.g;
      if (x < w * 0.7) {
        s.globalCompositeOperation = "source-over";
        s.clearRect(-w / 2, -h / 2, w, h);
        s.drawImage(flat.cv, -flat.ox, -flat.oy, flat.w, flat.h);
        s.globalCompositeOperation = "source-in";
        const c = s.createLinearGradient(x - em * 0.3, -em * 0.1, x + em * 0.3, em * 0.1);
        c.addColorStop(0, "rgba(255,214,196,0)");
        c.addColorStop(0.5, "rgba(255,190,176,.5)");
        c.addColorStop(1, "rgba(255,214,196,0)");
        s.fillStyle = c;
        s.fillRect(-w / 2, -h / 2, w, h);
        putAt(g, gleam, 0, 0, { o });
      }
      for (const s of glints) {
        const q = (t / 1300 + s.ph) % 1;
        if (q < s.last) s.at = pick(rim) ?? s.at;
        s.last = q;
        glare(g, s.at[0], s.at[1], em * 0.13 * Math.sin(Math.PI * q), o * Math.sin(Math.PI * q), WARM, 1.1);
      }
    },
  };
}
/** How the bare number of the page looks under and after that picture. */
export const LIT_INK = "color:#fffaf0;text-shadow:0 .035em .12em #1e0612bf,0 0 .28em #ffe2ce8c";

const LINE = "และผู้ที่ได้รับรางวัลก็คือ!!!";
// The font of the slides. Its letters are small for their size.
const TEXT = "700 68px JasmineUPC, 'Noto Sans Thai', sans-serif",
  HIGH = 88;
/** The bubble with what the host says, and its words by themselves: the tip of the tail is at 0, 0. */
function newBubble(k) {
  const w = (() => {
      const { g } = sheet(1, 1, 1);
      g.font = TEXT;
      return g.measureText(LINE).width + 62;
    })(),
    X = -36 - w,
    paint = (f) => pic(w + 76, 150, w + 66, 128, k, f);
  return {
    w,
    face: paint((g) => {
      g.shadowColor = "#12030acc";
      g.shadowBlur = 24 * k;
      g.shadowOffsetY = 6 * k;
      g.fillStyle = "#fff8ec";
      g.beginPath();
      g.roundRect(X, -100, w, HIGH, 40);
      // The tail runs the same way round as the bubble, or a hole is left where they meet.
      g.moveTo(X + w - 20, -42);
      g.quadraticCurveTo(X + w - 8, -30, 0, 0);
      g.quadraticCurveTo(X + w - 18, -6, X + w - 62, -18);
      g.fill();
    }),
    words: paint((g) => {
      g.font = TEXT;
      g.fillStyle = "#6b1c2b";
      g.textBaseline = "middle";
      g.fillText(LINE, X + 31, -57);
    }),
  };
}
/** It at x, y. q: 0 to 1, how much is there; said: how much of the line; room: how far it may go to the left. */
function putBubble(g, b, x, y, q, o, said, room) {
  if (o <= 0 || q <= 0) return;
  const pop = 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2,
    z = pop * Math.min(1, room / (b.w + 36));
  if (z <= 0) return;
  putAt(g, b.face, x, y, { sx: z, o });
  const { cv, ox, oy, h, w } = b.words,
    part = (61 + (b.w - 62) * said) / w;
  g.save();
  g.globalAlpha = o;
  g.translate(x, y);
  g.scale(z, z);
  g.drawImage(cv, 0, 0, cv.width * part, cv.height, -ox, -oy, w * part, h);
  g.restore();
}

export async function scene(c) {
  const { W, H, D, text } = c;
  await Promise.race([
    Promise.all(["800 90px Manrope", "700 68px JasmineUPC"].map((f) => document.fonts.load(f, text + LINE))),
    c.wait(250),
  ]).catch((e) => {
    // Without its font the bubble has the next best; a scene that was taken off stops here.
    if (e === "abort") throw e;
  });
  const { root, k, live } = layer(c),
    pace = D / STAGE_MS,
    show = lastShow(W, H) ?? newShow(W, H, k),
    s = show.s,
    F = Math.min((W * 0.56) / (text.length * 0.66 + 0.72), 206 * s, 260),
    [NX, NY] = [W / 2, H * 0.485];
  const said = newBubble(Math.min(2.5, s * k * 1.34));
  show.size(k);
  show.sharp();
  show.gel = null;
  show.cv.style.opacity = 0;
  root.append(show.cv);
  const num = number(c, root, NX, NY, F, `padding:0;line-height:1.1;letter-spacing:0;${LIT_INK};opacity:0`),
    front = live(),
    dust = frostDust(H),
    rv = (num.rv = { go: false });
  c.final(num);
  show.root = root;
  if (!show.ready) void show.paint();

  const last = [...(root.closest(".draw-display")?.querySelectorAll(".last-round > *") ?? [])];
  let figures,
    gone = 0,
    slow = 0,
    seen = 0,
    shot = false,
    blurred = false;

  const { w: BW, h: BH } = BAND,
    unit = s * k * CLOSE * WIN.s,
    words = pic(BW, BH, BW / 2, BH / 2, unit, (g) => {
      g.fillStyle = "#34182b";
      g.font = `800 ${INK}px Manrope, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const m = g.measureText("0");
      g.fillText(text, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - 0.15);
    }),
    // The light that runs over it, no further than the band goes.
    gleam = pic(BW + 3, BH + 3, BW / 2 + 1.5, BH / 2 + 1.5, unit / 2, () => {}),
    shape = new Path2D(BAND_SHAPE);
  /** The number on the band. how: 0 to 1 how far the light has run over it; o: how strong. */
  const ink = (how, o, streak) => (g) => {
    if (how > 0 && o > 0) {
      const { cv } = words;
      g.save();
      g.globalAlpha = o;
      g.drawImage(cv, 0, 0, cv.width * how, cv.height, -BW / 2, -BH / 2, BW * how, BH);
      g.restore();
    }
    if (streak <= 0) return;
    const x = lerp(-BW / 2, BW / 2, how),
      to = gleam.g,
      q = to.createLinearGradient(x - 5, 0, x + 5, 0);
    q.addColorStop(0, "rgba(255,255,255,0)");
    q.addColorStop(0.5, "rgba(255,255,255,1)");
    q.addColorStop(1, "rgba(255,255,255,0)");
    to.globalCompositeOperation = "copy";
    to.fillStyle = q;
    to.fillRect(x - 5, -BH, 10, BH * 2);
    to.globalCompositeOperation = "destination-in";
    to.fillStyle = "#fff";
    to.fill(shape);
    putAt(g, gleam, 0, 0, { o: streak });
  };

  /* ---------- on the stage ---------- */
  const onStage = (t, sec) => {
    const lit = t < KEY ? 0 : t < KEY + 60 ? 0.7 : t < KEY + 130 ? 0.15 : 1,
      push = smooth(span(t, KEY, 3300)),
      zoom = lerp(1, 1.34, push),
      open = smooth(span(t, 1150, 1650)),
      wave = smooth(span(t, 2450, 2850)),
      talk = t > SAY[0] + 60 && t < 2500 ? 0.35 + 0.65 * Math.abs(Math.sin(sec * 13) * Math.sin(sec * 5.3 + 1)) : 0,
      lamps = RAIL_LAMPS.map((x, i) => {
        if (i === 2) return { to: [HOST_AT.x, 830], r: 165, o: 0.85 * lit };
        // From both ends to the middle, and each turns up to us.
        const n = Math.min(i, 7 - i) * 2 + (i > 3 ? 1 : 0),
          on = LAMPS[0] + n * LAMPS[1],
          up = smooth(span(t, on + 60, on + 620));
        return { to: [lerp(x, 800 + (x - 800) * 2.4, up), lerp(760, 1150, up)], r: lerp(110, 340, up), o: 0.8 * smooth(span(t, on, on + 70)), face: up };
      });
    show.stage(sec, {
      view: { x: 800, y: lerp(show.middle, 606, push), z: zoom },
      amb: [44, 34, 60].map((v) => v * smooth(span(t, ...DUSK)) + 34 * span(t, LAMPS[0], TURN[1])),
      pools: [
        [HOST_AT.x, 704, 176, 256, lit],
        [HOST_AT.x, 858, 205, 50, lit * 0.8],
        [800, 340, 170, 170, 0.34 * smooth(span(t, KEY + 200, KEY + 1100))],
      ],
      lamps,
      host: {
        ...HOST_AT,
        // The arm leaves the reindeer and opens to the hall, then goes up to the lamps: there they are.
        hand: [lerp(lerp(72, 82, open), 62, wave), lerp(lerp(-140, -166, open), -236, wave)],
        nod: Math.sin(sec * 3.4) * 0.045,
        look: [lerp(-0.2, 0.55, open), lerp(0, -0.7, wave)],
        say: talk,
        voice: talk ? [0, 1, 2].map((i) => (sec * 1.5 + i / 3) % 1) : [],
        glad: wave > 0.6,
        lean: Math.sin(sec * 2.2) * 0.012,
        bob: -Math.abs(Math.sin(sec * 5)) * 1.4 * (talk ? 1 : 0),
        blink: (sec * 0.6) % 1 > 0.95 ? 1 : 0,
      },
    });
    // What the voice says.
    const mouth = [HOST_AT.x - 38 * HOST_AT.s, HOST_AT.y - 216 * HOST_AT.s],
      g = show.g;
    putBubble(g, said, mouth[0], mouth[1], span(t, SAY[0], SAY[0] + 260), 1 - span(t, 2700, 2850), smooth(span(t, SAY[0] + 160, SAY[0] + 1050)), mouth[0] - 800 + W / (2 * s * zoom) - 22);
    const flood = smooth(span(t, TURN[0], TURN[1]));
    show.flood(W / 2, H * 0.3, flood);
  };

  /* ---------- in the hall ---------- */
  const inHall = (t, sec) => {
    const rise = smooth(span(t, ...RISES)),
      arm = easeOut(span(t, ...RAISES)),
      joy = smooth(span(t, RAISES[0] + 150, RAISES[1] + 100)),
      found = smooth(span(t, FOUND - 120, FOUND + 260)),
      near = span(t, ...NEAR),
      e = near * near * (3 - 2 * near),
      // First from one group to the next, then up to the band. Where it is in the view runs to the middle.
      [X0, Y0, z0] = cameraAt(t),
      z = Math.exp(lerp(Math.log(z0), Math.log(CLOSE), e)),
      [bx, by] = bandAt(1),
      // Never past the edge of the picture.
      [half, high] = [W / (2 * s * z0), H / (2 * s * z0)],
      x0 = Math.min(1600 - half, Math.max(half, X0)),
      y0 = z0 < 1.02 ? show.middle : lerp(show.middle, Math.min(900 - high, Math.max(high, Y0)), Math.min(1, (z0 - 1.02) / 0.4)),
      at = 1 - (1 - e) ** 2.4,
      sx = lerp((bx - x0) * z0, 0, at),
      sy = lerp((by - y0) * z0, (NY - H / 2) / s, at),
      view = { x: bx - sx / z, y: by - sy / z, z };
    const gel = show.gel ?? WARM;
    const pools = SEARCH.map((b, i) => {
      const [x, y, r] = beamAt(b, t),
        still = 1 - found;
      return {
        x: x + Math.sin(sec * 2.6 + i * 2) * 7 * still,
        y: y + Math.cos(sec * 2.1 + i) * 5 * still,
        r: r * (1 + 0.12 * Math.sin(Math.PI * span(t, FOUND - 60, FOUND + 320))),
        o: (i ? 0.92 : 1) * lerp(1, 0.6, found),
        haze: lerp(0.62, 0.8, found),
        rgb: WARM,
        from: b.from,
      };
    });
    if (!blurred) {
      // The hall as it will be, out of focus, while the light still hides that it takes a moment.
      blurred = true;
      const [, x, y, r] = HOME;
      show.blur(sec, {
        amb: [66, 49, 78].map((v) => v * 0.72 + 26),
        pools: SEARCH.map((b) => ({ x, y, r, o: 0.6, haze: 0.8, rgb: WARM, from: b.from })),
        back: 0.42,
        found: 1,
        joy: 1,
      });
    }
    const running = span(t, ...READ),
      lift = smooth(span(t, ...LIFT));
    const o = {
      view,
      pools,
      amb: [66, 49, 78].map((v) => v * lerp(1, 0.72, found) + 26 * joy),
      back: 0.42 + 0.1 * Math.sin(sec * 1.7),
      found,
      rise,
      arm,
      joy,
      near,
    };
    // So near, the beams are behind the arm and come from the upper corners.
    if (view.z > 3.2) {
      const q = smooth(span(view.z, 3.2, 12)),
        px = 1 / z;
      o.pools = [-1, 1].map((m) => ({
        x: view.x - m * 330 * px,
        y: view.y + 420 * px,
        r: 300 * px,
        o: 0.75 * q,
        haze: 1,
        rgb: gel,
        from: [view.x + m * (850 + Math.sin(sec * 0.8 + m) * 60) * px, view.y - 560 * px],
      }));
    }
    show.hall(sec, { ...o, ink: ink(running, 1 - span(t, LIFT[0], LIFT[0] + 260), Math.sin(Math.PI * running)) });
    const g = show.flat(),
      [X, Y] = show.spot(...bandAt(rise));
    // The band catches the light.
    if (arm > 0.7 && near < 0.75) {
      const b = Math.sin(Math.PI * span(t, RAISES[1] - 120, NEAR[1] - 500)) ** 0.7;
      glare(g, X, Y, (46 + 90 * near) * s * (1 + 0.12 * Math.sin(sec * 17)), b, WARM, 1.7);
    }
    // Paper, shot up from both ends of the row.
    if (!shot && t > RAISES[1] - 150) {
      shot = true;
      for (let i = 0; i < 230; i++) {
        const m = i % 2 ? 1 : -1;
        show.paper.add(800 + m * rnd(610, 700), 800, -m * rnd(80, 1500), -rnd(500, 2300), undefined, rnd(0.8, 1.3));
      }
    }
    // The light goes from the band, and the figures keep it.
    const dim = Math.max(lift * 0.5, 0) + (QUIET - 0.5) * smooth(span(gone, 0, 900));
    if (lift > 0) {
      const v = g.createRadialGradient(W / 2, NY, H * 0.1, W / 2, NY, H * 1.05);
      v.addColorStop(0, `rgba(38,8,24,${dim})`);
      v.addColorStop(1, `rgba(14,4,12,${Math.min(0.94, dim * 1.35)})`);
      g.fillStyle = v;
      g.fillRect(0, 0, W, H);
    }
    show.flood(W / 2, H * 0.34, 1 - smooth(span(t, TURN[1], TURN[2])));
  };

  await play(
    c,
    (real, dt) => {
      // The celebration has taken the picture over, and paints it itself.
      if (show.root !== root) return;
      const t = real / pace,
        sec = t / 1000;
      if (rv.go) gone += dt;
      last.forEach((e) => {
        e.style.opacity = 1 - smooth(span(t, DUSK[0], DUSK[1] - 150));
      });
      const g = front.g;
      front.begin(real, dt);
      if (!show.ready) return;
      show.cv.style.opacity = smooth(span(t, ...DUSK));
      // Slow while the lights search: fewer pixels do.
      if (t > 3500 && seen < 24) {
        slow += dt;
        if (++seen === 24 && slow > 24 * 27) show.size(k * 0.66);
      }
      // While all is still dark, so that nothing halts later on.
      if (!figures) {
        figures = litFigures(num, k);
        // Painted for good now, not when they are first needed.
        ready(figures.pic, words);
      }
      if (t < TURN[1]) onStage(t, sec);
      else inHall(t, sec);
      if (show.paper.many) show.fall(dt / 1000, 1 - smooth(span(t, lerp(...NEAR, 0.4), lerp(...NEAR, 0.75))));

      if (t > LIFT[0] && !rv.go) {
        // Out of the band to where the page has its number.
        const q = smooth(span(t, ...LIFT)),
          o = span(t, LIFT[0], LIFT[0] + 240),
          from = (INK * WIN.s * CLOSE * s) / F,
          done = t > LIFT[1] + 40,
          size = lerp(from, 1, q) + 0.1 * Math.sin(Math.PI * q);
        num.style.opacity = done ? 1 : 0;
        glare(g, NX, NY, F * (1.1 + 1.1 * q), 0.5 * Math.sin(Math.PI * span(t, LIFT[0], LIFT[1] + 200)), "255,214,196");
        g.save();
        g.translate(NX, NY - Math.sin(Math.PI * q) * F * 0.08);
        g.scale(size, size);
        figures.draw(g, t - LIFT[0], o);
        g.restore();
        if (Math.random() < dt / 26) {
          const [x, y] = pick(figures.rim) ?? [0, 0];
          dust.add(NX + x, NY + y, { v: 0.06, s: 1.1, life: 900 });
        }
      } else if (rv.go) num.style.opacity = 0;
      dust.step(g, dt, 0.14);
    },
    // Until the celebration takes over.
    6000,
  );
}
