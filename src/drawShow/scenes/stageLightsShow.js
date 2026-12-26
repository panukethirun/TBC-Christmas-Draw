// The picture of the stage lights (stageLights.js): the two views of the hall with everyone in
// them, under one light. The scene and its celebration say what is lit and who does what. All
// places are in the space of a picture 1600 x 900 that covers the stage of the app.
import { clamp, sheet, TAU } from "../paintKit.js";
import { lerp, pic, putAt, smooth } from "./kit.js";
import {
  AISLE,
  aisleAt,
  BACK_LAMPS,
  paintAisle,
  paintHall,
  paintLamp,
  paintPew,
  paintRail,
  paintStage,
  PH,
  PW,
  RAIL_LAMPS,
  RAIL_Y,
} from "./stageLightsHall.js";
import { anyone, BAND, dice, forearm, newGuest, newHost, paintBack, person, seat, WINNER } from "./stageLightsPeople.js";
import { beam, glare, newDark, newPaper, ready, WARM, warmUp } from "./stageLightsRig.js";

/** The rows of pews, from the back to the front: the necks of those in them, and their size. */
const ROWS = [
  [430, 0.42],
  [457, 0.5],
  [492, 0.61],
  [541, 0.74],
  [606, 0.9],
  [692, 1.1],
  [804, 1.36],
];
/** The rows at the back are painted together: nobody sees a face move there. */
const FAR_ROWS = 3;
/** Where the winner sits: at the aisle, in this row, on the right. */
const WIN_ROW = 5;
export const WIN = { x: AISLE + aisleAt(1.1) + 50, y: 692, s: 1.1 };
/** The elbow of the raised arm, from the neck, and so the middle of the band. */
const ELBOW = [62, -2];
export const bandAt = (rise = 1) => [WIN.x + ELBOW[0] * WIN.s, WIN.y - RISE * rise + (ELBOW[1] - BAND.up) * WIN.s];
/** How wide the band is in the picture when we are nearest. */
export const CLOSE_WIDE = 760;
/** How far someone comes up who stands up. */
const RISE = 66;
/** The groups of people the camera goes to while the spotlights search: from when to when it is
    there, the middle of its view, and how near it is. The first is the whole hall, and the last
    the winner, whom it stays with. */
export const SHOTS = [
  { till: 3550, x: 800, y: 450, z: 1 },
  { at: 4150, till: 4650, x: 300, y: 675, z: 2.45 },
  { at: 5130, till: 5480, x: 560, y: 535, z: 2.6 },
  { at: 6200, till: 6600, x: 1300, y: 675, z: 2.5 },
  { at: 7250, x: 965, y: 610, z: 1.42 },
];
/** Where the host stands: on the floor before the stage, in the middle. */
export const HOST_AT = { x: 800, y: 856, s: 1.05 };

const breath = () => new Promise((r) => setTimeout(r, 0));

function makeShow(W, H, k) {
  const s = Math.max(W / PW, H / PH),
    main = sheet(W, H, k),
    { cv, g } = main,
    dark = newDark(W, H),
    paper = newPaper(),
    // A stage wider than the picture shows less of its height: rather the top than the foot.
    tall = H / s,
    MIDDLE = tall >= PH - 1 ? PH / 2 : lerp(PH / 2, 24 + tall / 2, 0.55),
    P = {},
    everyone = [];
  let K = k,
    view = { x: PW / 2, y: MIDDLE, z: 1 },
    blurred = null,
    frame = 0;
  cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;

  /** Puts a canvas, q as fine as the stage, into the space of the picture. */
  const place = (to, q) => {
    const f = s * q * view.z;
    to.setTransform(f, 0, 0, f, (W / 2) * q - view.x * f, (H / 2) * q - view.y * f);
  };
  const home = () => g.setTransform(K, 0, 0, K, 0, 0);
  const start = (v) => {
    view = { x: PW / 2, y: MIDDLE, z: 1, ...v };
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    place(g, K);
  };

  /**
   * Host or guest where they stand. They are all lines, and lines drawn on the big canvas slow down
   * the whole picture: they are drawn on a small sheet, and that is laid on the picture.
   */
  function figure({ draw, on }, how) {
    const { s: size } = how;
    on.g.clearRect(0, 0, on.w, on.h);
    draw(on.g, 130, 310, 1, how);
    g.drawImage(on.cv, how.x - 130 * size, how.y - 310 * size, on.w * size, on.h * size);
  }

  function seats() {
    const d = dice(77);
    ROWS.forEach(([y, size], row) => {
      for (const m of [-1, 1])
        for (let i = 0; i < 24; i++) {
          const x = AISLE + m * (aisleAt(size) + (50 + i * 101) * size + (i ? d(-7, 7) * size : 0));
          if (x < -90 || x > PW + 90) break;
          const who = anyone(d),
            empty = d() < 0.05;
          if (row === WIN_ROW && m > 0 && !i) {
            everyone.push({ row, x: WIN.x, y, s: size, p: { ...WINNER }, win: true, ph: 0 });
            continue;
          }
          // Nobody hides the winner.
          if (empty || (row === WIN_ROW + 1 && m > 0 && !i)) continue;
          const small = who.child ? 0.84 : 1;
          everyone.push({ row, x, y: y + (who.child ? 17 * size : 0) + d(-4, 4) * size, s: size * small, p: who, ph: who.ph, glad: 0 });
        }
    });
  }

  const show = {
    W,
    H,
    cv,
    g,
    s,
    k,
    paper,
    ready: false,
    root: null,
    t: 0,
    /** A point of the picture on the stage, and back. */
    spot: (x, y) => [W / 2 + (x - view.x) * view.z * s, H / 2 + (y - view.y) * view.z * s],
    from: (X, Y, z = 1) => [PW / 2 + (X - W / 2) / (s * z), MIDDLE + (Y - H / 2) / (s * z)],
    /** What of the picture can be seen: [left, top, right, foot]. */
    seen: [PW / 2 - W / s / 2, MIDDLE - tall / 2, PW / 2 + W / s / 2, MIDDLE + tall / 2],
    middle: MIDDLE,
    size(q) {
      K = q;
      cv.width = Math.ceil(W * q);
      cv.height = Math.ceil(H * q);
    },
    drop() {
      cv.remove();
    },
    async paint() {
      const q = Math.min(2, s * k);
      warmUp();
      P.stage = paintStage(q * 1.12);
      await breath();
      P.rail = paintRail(q);
      P.lamp = paintLamp(q * 1.2);
      // Each is drawn on a sheet of its own (figure).
      P.host = { draw: newHost(q * 1.5), on: sheet(260, 330, q * 1.4) };
      P.guest = { draw: newGuest(q * 1.3), on: sheet(260, 330, q * 1.2) };
      P.shadow = pic(100, 20, 50, 10, q, (g) => {
        g.fillStyle = "#32020a";
        g.beginPath();
        g.ellipse(0, 0, 48, 9, 0, 0, TAU);
        g.fill();
      });
      await breath();
      P.hall = paintHall(q);
      P.aisle = paintAisle(q);
      P.pew = paintPew(q * 1.8);
      await breath();
      seats();
      let n = 0;
      for (const e of everyone) {
        e.n = n;
        // Finer are those whom the camera goes near.
        const close = SHOTS.some(({ x, y, z }) => z > 2 && Math.abs(e.x - x) < PW / 2 / z + 70 && Math.abs(e.y - 40 - y) < PH / 2 / z + 90);
        e.p = seat(e.p, Math.min(e.win ? 5 : 3.2, q * e.s * (e.win ? 4 : close ? 2.4 : 1.25)));
        if (++n % 12 === 0) await breath();
      }
      // The rows at the back, those with even and with odd places apart, so that they can move.
      P.far = [];
      for (let row = 0; row < FAR_ROWS; row++) {
        const [y, size] = ROWS[row],
          half = [0, 1].map(() => sheet(PW, 150 * size, q * 1.8));
        everyone.filter((e) => e.row === row).forEach((e, i) => {
          const to = half[i % 2].g;
          to.save();
          to.translate(0, 95 * size - y);
          person(to, e.p, e.x, e.y, e.s, { look: [Math.sin(e.ph) * 0.6, -0.4], mood: e.p.keen > 0.45 ? 1 : 0 });
          to.restore();
        });
        P.far.push(half);
        await breath();
      }
      const d = dice(5);
      P.backs = Array.from({ length: 9 }, (_, i) => paintBack(d, q * 0.9, i % 3 !== 1));
      // The raised arm as it is seen on the way to the band, and at the end of it.
      const shot = (x0, y0, w, h, k1) => {
        const own = sheet(w, h, k1);
        own.g.translate(-x0, -y0);
        forearm(own.g, 1, null, [36 - ELBOW[0], 36 - ELBOW[1]]);
        return { cv: own.cv, x0, y0, w, h };
      };
      const unit = (s * k * CLOSE_WIDE) / BAND.w,
        [w, h] = [(W * k) / unit + 1, (H * k) / unit + 6];
      P.raise = sheet(120, 190, q * 1.6);
      P.raise.g.translate(60, 118);
      P.arm = shot(-44, -118, 74, 172, unit * 0.5);
      await breath();
      P.close = shot(-w / 2, -BAND.up - h / 2, w, h, unit);
      ready(P.arm, P.close);
      show.ready = true;
    },

    /* ---------- the stage from the hall ---------- */
    /**
     * o: view; amb: the light there is everywhere [r, g, b]; pools: [x, y, rx, ry, o, rgb][];
     * lamps: for each on the rail { to: [x, y], r, o, rgb }; host, guest: how they stand (with
     * their place); crowd: 0 to 1, how much of the hall's backs is there; wild: how they wave.
     */
    stage(t, { view: v, amb = [40, 34, 58], pools = [], lamps = [], host, guest, crowd = 0, wild = 0, rim = 1 }) {
      show.t = t;
      start(v);
      putAt(g, P.stage, 0, 0);
      const on = (at, tint = 0.5) => {
        // Their shadows on the carpet.
        putAt(g, P.shadow, at.x + 8, at.y - 1, { sx: at.s, o: tint });
      };
      if (host) {
        on(host);
        figure(P.host, host);
      }
      if (guest) {
        on(guest);
        figure(P.guest, guest);
      }
      dark.begin(amb, place);
      for (const [x, y, rx, ry, o, rgb] of pools) dark.pool(x, y, rx, ry, o, rgb);
      dark.over(g);
      // The rail with its lamps: dark, but for what they send out.
      putAt(g, P.rail, PW / 2, RAIL_Y);
      const head = (i) => {
        const l = lamps[i],
          x = RAIL_LAMPS[i],
          y = RAIL_Y + 30,
          to = l?.to ?? [x, 900];
        return { l, x, y, a: Math.atan2(to[1] - y, to[0] - x) - TAU / 4 };
      };
      for (let i = 0; i < RAIL_LAMPS.length; i++) {
        const { x, y, a } = head(i);
        putAt(g, P.lamp, x, y, { a });
      }
      for (let i = 0; i < RAIL_LAMPS.length; i++) {
        const { l, x, y, a } = head(i);
        if (!l || l.o <= 0) continue;
        const X = x - Math.sin(a) * 36,
          Y = y + Math.cos(a) * 36;
        beam(g, X, Y, l.to[0], l.to[1], l.r, l.o, l.rgb);
        glare(g, X, Y, 62 + 40 * (l.face ?? 0), Math.min(1, l.o * 1.5), l.rgb, l.face ? 1.5 : 0);
      }
      if (crowd > 0) {
        // Those who sit in front of us, from behind.
        const low = view.y + tall / 2 / view.z;
        for (let i = 0; i < 17; i++) {
          const near = i % 2,
            size = near ? 1.12 : 0.84,
            b = P.backs[(i * 4) % P.backs.length],
            hop = Math.abs(Math.sin(t * (3.1 + (i % 4) * 0.35) + i * 1.7)) * 13 * wild,
            x = 20 + i * 98 + Math.sin(i * 5.1) * 16;
          // The aisle is free, and so is the view of the host.
          if (Math.abs(x - AISLE) < 150) continue;
          g.save();
          g.globalAlpha = Math.min(1, crowd * 1.4) * (near ? 1 : 0.92);
          g.translate(x, low + (near ? 34 : -12) + 190 * (1 - smooth(crowd)) - hop);
          g.rotate(Math.sin(t * 2.3 + i * 2.1) * 0.05 * wild);
          g.scale(size * (i % 3 ? 1 : -1), size);
          g.drawImage(b.cv, -95, -150, 190, 300);
          g.restore();
        }
      }
      if (rim < 1) {
        home();
        g.fillStyle = `rgba(8,4,14,${1 - rim})`;
        g.fillRect(0, 0, W, H);
        place(g, K);
      }
    },

    /* ---------- the hall from the stage ---------- */
    /**
     * o: view; amb; pools: { x, y, r, o, rgb, from: [x, y] } of light on the crowd, each with
     * its beam; back: 0 to 1, the lamps at the back; found: 0 to 1, everyone sees who it is; rise
     * and arm: how far the winner has stood up and raised the arm; joy: 0 to 1, how the others
     * cheer; ink(g): the number on the band; near: 0 to 1, how near we are; only: "hall" for all
     * but the winner.
     */
    hall(t, { view: v, amb = [66, 49, 78], pools = [], back = 0.5, found = 0, rise = 0, arm = 0, joy = 0, ink, near = 0, only }) {
      show.t = t;
      start(v);
      const far = view.z > 3.2 && blurred;
      if (!far) {
        frame++;
        putAt(g, P.hall, 0, 0);
        putAt(g, P.aisle, 0, 0);
        for (let row = 0; row < ROWS.length; row++) {
          const [y, size] = ROWS[row];
          if (row < FAR_ROWS)
            P.far[row].forEach((h, i) =>
              g.drawImage(h.cv, 0, y - 95 * size - Math.abs(Math.sin(t * (1.1 + 3 * joy) + i * 1.6 + row)) * (1.2 + 5 * joy) * size, PW, 150 * size),
            );
          else for (const e of everyone) if (e.row === row && !e.win) one(e, t, { pools, found, joy });
          // Their own pew is behind them, but before those in the row further back.
          const next = ROWS[row + 1];
          if (next) {
            const f = next[1];
            for (const m of [-1, 1]) {
              g.save();
              g.translate(AISLE + m * aisleAt(f), next[0] + 8 * f);
              g.scale(m * f, f);
              g.drawImage(P.pew.cv, -P.pew.ox, -P.pew.oy, P.pew.w, P.pew.h);
              g.restore();
            }
          }
          if (row === WIN_ROW && only !== "hall") winner(t, rise, arm, near, ink);
        }
      } else {
        // So near, the hall is out of focus, and moves less than what is before us.
        const z = view.z ** 0.42,
          [bx, by] = bandAt();
        home();
        const [X, Y] = [W / 2 + (bx - view.x) * view.z * s, H / 2 + (by - view.y) * view.z * s];
        g.drawImage(blurred.cv, X - bx * s * z, Y - by * s * z, PW * s * z, PH * s * z);
        place(g, K);
      }
      if (!far) {
        dark.begin(amb, place);
        for (const p of pools) dark.pool(p.x, p.y, p.r, p.r * 1.06, p.o, p.rgb);
        dark.over(g);
        for (const [x, y] of BACK_LAMPS) {
          glare(g, x, y, 74, back, "255,214,176", 1);
          beam(g, x, y, lerp(800, x, 1.5), 640, 130, back * 0.13, "255,214,176");
        }
      }
      for (const p of pools) if (p.from) beam(g, p.from[0], p.from[1], p.x, p.y, p.r * 1.05, p.o * (p.haze ?? 0.6), p.rgb);
      if (far) winner(t, rise, arm, near, ink);
    },
    /** Keeps the hall as it is lit now, out of focus, for the end of the way to the band. */
    blur(t, o) {
      const was = K;
      show.size(Math.min(k, 640 / W));
      show.hall(t, { ...o, only: "hall", view: { x: PW / 2, y: PH / 2, z: 1 } });
      const a = sheet(PW, PH, 0.05),
        b = sheet(PW, PH, 0.2),
        // The part of the picture the stage shows.
        [l, u] = [PW / 2 - W / s / 2, PH / 2 - tall / 2];
      a.g.imageSmoothingQuality = b.g.imageSmoothingQuality = "high";
      a.g.fillStyle = "#1a0f1f";
      a.g.fillRect(0, 0, PW, PH);
      a.g.drawImage(cv, l, u, W / s, tall);
      b.g.drawImage(a.cv, 0, 0, PW, PH);
      // Lamps and lights out of focus are round.
      const d = dice(8);
      b.g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 46; i++) {
        const c = ["255,226,196", "214,232,255", "255,196,206", "196,236,216"][Math.floor(d(4))],
          r = d(9, 25);
        b.g.fillStyle = `rgba(${c},${d(0.1, 0.34)})`;
        b.g.beginPath();
        b.g.arc(d(PW), d(120, 760), r, 0, TAU);
        b.g.fill();
        b.g.strokeStyle = `rgba(${c},.16)`;
        b.g.lineWidth = 2.5;
        b.g.stroke();
      }
      // Made large with care once, not in every frame: "high" on the stage itself is dear, and
      // would stay on for all that is drawn after it.
      const c = sheet(PW, PH, 0.75);
      c.g.imageSmoothingQuality = "high";
      c.g.drawImage(b.cv, 0, 0, PW, PH);
      ready(c);
      blurred = c;
      show.size(was);
    },
    sharp() {
      blurred = null;
    },
    /** Paper that falls, over all of it. */
    fall(sec, o = 1) {
      place(g, K);
      paper.step(g, sec, show.seen[3], o);
    },
    /** The space of the stage itself, for what goes over the picture. */
    flat() {
      home();
      return g;
    },
    /** White light over all of it, from x, y on the stage. */
    flood(x, y, o) {
      if (o <= 0) return;
      home();
      const r = Math.hypot(W, H) * lerp(0.25, 1.5, o),
        c = g.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, `rgba(255,252,244,${Math.min(1, o * 1.5)})`);
      c.addColorStop(0.45, `rgba(${WARM},${Math.min(1, o * 1.15)})`);
      c.addColorStop(1, `rgba(${WARM},${clamp(o * 2 - 1, 0, 1)})`);
      g.fillStyle = c;
      g.fillRect(0, 0, W, H);
    },
  };

  /** Someone in the pews: they look for the light, and at whoever it finds. */
  function one(e, t, { pools, found, joy }) {
    let lit = 0,
      to = [0, -0.3];
    let best = 0;
    for (const p of pools) {
      const l = Math.hypot(p.x - e.x, (p.y - (e.y - 40 * e.s)) * 0.95) / p.r;
      const q = smooth(clamp(1.35 - l, 0, 1)) * p.o;
      lit = Math.max(lit, q);
      const w = p.o / (0.5 + l);
      if (w > best) {
        best = w;
        to = [clamp((p.x - e.x) / 260, -1, 1) * (1 - q), q > 0.4 ? -0.75 : clamp((p.y - e.y) / 300, -0.5, 0.4)];
      }
    }
    if (found) {
      const dx = WIN.x - e.x;
      to = [lerp(to[0], clamp(dx / 190, -1, 1), found), lerp(to[1], clamp((WIN.y - 70 - e.y) / 260, -0.6, 0.5), found)];
    }
    // They do not turn all at once.
    e.look ??= to;
    e.look = [lerp(e.look[0], to[0], 0.14), lerp(e.look[1], to[1], 0.14)];
    e.glad = lerp(e.glad, lit > 0.3 ? 1 : 0, lit > 0.3 ? 0.2 : 0.03);
    const cheers = joy * (e.p.keen > 0.5 ? 1 : 0.25),
      up = Math.max(smooth(clamp(cheers * 1.6 - 0.35, 0, 1)), e.p.keen > 0.72 ? smooth(clamp(e.glad * 1.5 - 0.5, 0, 1)) * 0.9 : 0),
      blink = (t * 0.27 + e.ph) % 1 > 0.975 ? 1 : 0,
      hop = Math.abs(Math.sin(t * 4.2 + e.ph)) * 11 * cheers * e.s;
    // Out of the view, or not their turn to be drawn anew.
    e.p.waits = (frame + e.n) % (view.z > 1.8 ? 3 : 4) !== 0;
    if (Math.abs(e.x - view.x) > W / (2 * s * view.z) + 110 * e.s || Math.abs(e.y - view.y) > tall / 2 / view.z + 190 * e.s) return;
    person(g, e.p, e.x, e.y + Math.sin(t * 1.3 + e.ph) * 1.2 * e.s - hop - e.glad * 4 * e.s, e.s, {
      look: e.look,
      mood: joy > 0.4 && e.p.keen > 0.3 ? 2 : e.glad > 0.45 || found > 0.5 ? 1 : 0,
      blink,
      lean: Math.sin(t * 0.9 + e.ph) * 0.02 + e.look[0] * 0.035,
      up,
      sway: Math.sin(t * 4.6 + e.ph),
    });
  }
  function winner(t, rise, arm, near, ink) {
    const e = everyone.find((q) => q.win),
      y = WIN.y - RISE * rise,
      far = near >= 1;
    // The arm comes up on the outer side, from behind the shoulder.
    if (arm > 0) {
      const ex = lerp(36, ELBOW[0], arm),
        ey = lerp(74, ELBOW[1], arm),
        turn = lerp(Math.PI, 0, arm) + Math.sin(t * 9) * 0.07 * arm * (1 - smooth(clamp(near * 3, 0, 1))),
        [dx, dy] = [36 - ex, 36 - ey],
        [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      g.save();
      g.translate(WIN.x, y);
      g.scale(WIN.s, WIN.s);
      g.translate(ex, ey);
      g.rotate(turn);
      if (arm < 1) {
        const { cv: c, g: to } = P.raise;
        to.clearRect(-60, -118, 120, 190);
        forearm(to, 1, null, [dx * cos + dy * sin, dy * cos - dx * sin]);
        g.drawImage(c, -60, -118, 120, 190);
      } else {
        // Up, it is only a picture, and the number is drawn on it.
        const { cv: c, x0, y0, w, h } = near < 0.97 ? P.arm : P.close;
        g.drawImage(c, x0, y0, w, h);
        g.translate(0, -BAND.up);
        ink?.(g);
      }
      g.restore();
    }
    if (!far)
      person(g, e.p, WIN.x, y, WIN.s, {
        look: [arm * 0.2, -0.5 * arm],
        mood: arm > 0.5 ? 2 : rise > 0.02 ? 1 : 0,
        lean: Math.sin(t * 1.4) * 0.012 * (1 - near),
      });
  }
  return show;
}

/** What the last scene was painted with, for the celebration to go on in the same picture. */
let set = null;
export const lastShow = (W, H) => (set?.ready && Math.abs(set.W - W) < 2 && Math.abs(set.H - H) < 2 ? set : null);
export const newShow = (W, H, k) => {
  set?.drop();
  return (set = makeShow(W, H, k));
};
export { RAIL_LAMPS };
