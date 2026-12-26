// After the stage lights (stageLights.js): the number, still lit, comes to the middle while the
// raised arm behind it goes dark. For the colour the white band of the wrist runs round the number
// and closes with a snap, and two spotlights with a filter in the band colour come over it from
// both ends: where they have been, it is the card. In the celebration we are back in the hall
// before the stage: the host below the card, the winner on the stage beside it, lamps in that
// colour, paper in the air, and the congregation with their arms up. It goes on, more quietly,
// until the next draw.
import { clamp, easeOut, pick, rnd, TAU } from "../paintKit.js";
import { lerp, smooth, span } from "./kit.js";
import { frostDust } from "./lumiIce.js";
import { behindCards, cardPath, field, frames, plateFace, plateInk, plateOf, settle, stepBack, tone, travel } from "./revealKit.js";
import { litFigures } from "./stageLights.js";
import { glare, PAPER, WARM } from "./stageLightsRig.js";
import { lastShow, newShow, RAIL_LAMPS } from "./stageLightsShow.js";

const showOn = (card) => {
  const e = card.closest(".draw-display")?.querySelector(".fx-run");
  return e && lastShow(e.clientWidth, e.clientHeight);
};

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv,
    f = field(card, number, { pad: 0.9, front: true }),
    lit = litFigures(number, f.k),
    dust = frostDust(f.em * 3.4);
  if (rv) rv.go = true;
  const t0 = performance.now(),
    draw = (o = 1) => lit.draw(f.g, performance.now() - t0, o);
  // The colour step lets go of it.
  f.cv.lit = { draw, wipe: f.wipe };
  draw();
  travel(o, { peak: 1.13, up: 0.04 });
  frames(f.cv, ms + 700, (t, dt) => {
    if (f.cv.lit.taken) return;
    f.wipe();
    draw();
    if (t < ms && Math.random() < dt / 18) {
      const [x, y] = pick(lit.rim) ?? [0, 0];
      dust.add(x, y, { v: 0.1, s: 1.2 });
    }
    dust.step(f.g, dt, 0.2);
  });
}

/** The colour "r,g,b" as light: as bright as it gets. */
export function light(hex) {
  const n = parseInt(hex.slice(1), 16),
    c = [n >> 16, (n >> 8) & 255, n & 255],
    top = Math.max(...c, 40);
  return c.map((v) => Math.round((v / top) * 255)).join();
}

const RUN = [40, 560], // the band runs round the number
  DYE = [430, 1040], // the coloured light comes over it
  END = 1300;
async function color({ card, number, layer, band: hex }) {
  layer.style.opacity = 0;
  const band = plateInk(card, hex),
    old = [...card.querySelectorAll("canvas.cx")].find((e) => e.lit),
    f = field(card, number, { pad: 1.7 }),
    top = field(card, number, { pad: 1.7, front: true }),
    { g, em } = f,
    { w, h, r } = plateOf(f),
    face = await plateFace(card, f.w, f.k, band),
    dust = frostDust(em * 3.4),
    glow = light(band),
    show = showOn(card),
    // Where the ring of the plate is, and how wide the band runs there.
    ring = { w: w * 0.955, h: h * 0.905, wide: f.w * 0.034 },
    round = 2 * (ring.w - ring.h) + Math.PI * ring.h;
  if (old) old.lit.taken = true;
  stepBack(number, old, 260, 560);
  let shown,
    snapped = false;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    const run = easeOut(span(t, ...RUN)),
      dye = smooth(span(t, ...DYE)),
      // How far in from both ends the colour has come.
      edge = lerp(-w * 0.62, w * 0.06, dye);
    if (show && t > DYE[0]) show.gel = glow;
    // The band, white, from the top to both sides until it closes at the foot.
    if (run > 0 && dye < 1) {
      for (const m of [-1, 1]) {
        g.save();
        g.scale(m, 1);
        const p = new Path2D(),
          R = ring.h / 2,
          X = ring.w / 2 - R;
        p.moveTo(0, -R);
        p.lineTo(X, -R);
        p.arc(X, 0, R, -TAU / 4, TAU / 4);
        p.lineTo(0, R);
        g.setLineDash([(round / 2) * run + 0.5, round]);
        for (const [c, l, y] of [
          ["rgba(20,4,14,.4)", ring.wide * 1.25, em * 0.02],
          ["#c6bfd4", ring.wide * 1.12, 0],
          ["#ffffff", ring.wide * 0.86, -ring.wide * 0.05],
        ]) {
          g.save();
          g.translate(0, y);
          g.strokeStyle = c;
          g.lineWidth = l;
          g.stroke(p);
          g.restore();
        }
        g.restore();
      }
    }
    // It snaps shut.
    if (!snapped && t > RUN[1] - 120) {
      snapped = true;
      for (let i = 0; i < 26; i++) dust.add(0, ring.h / 2, { v: 0.32, s: 1.6, c: "#ffffff" });
    }
    const snap = Math.sin(Math.PI * span(t, RUN[1] - 160, RUN[1] + 260));
    glare(top.g, 0, ring.h / 2, em * 0.62, snap, WARM, 1.3);
    // Where the coloured light has been it is the plate.
    if (dye > 0) {
      g.save();
      if (dye < 1) {
        g.beginPath();
        for (const m of [-1, 1]) {
          const x = m * -edge;
          g.moveTo(m * w, -h);
          g.lineTo(x, -h);
          g.quadraticCurveTo(x - m * h * 0.34, 0, x, h);
          g.lineTo(m * w, h);
          g.closePath();
        }
        g.clip();
      }
      face(g);
      g.restore();
    }
    // The two spotlights themselves.
    const on = Math.sin(Math.PI * span(t, DYE[0] - 60, DYE[1] + 130));
    if (on > 0)
      for (const m of [-1, 1]) {
        const x = m * -edge - m * h * 0.1,
          R = h * 0.78;
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = on * 0.85;
        const c = g.createRadialGradient(x, 0, 0, x, 0, R);
        c.addColorStop(0, `rgba(${glow},.95)`);
        c.addColorStop(0.62, `rgba(${glow},.62)`);
        c.addColorStop(0.82, `rgba(${glow},.16)`);
        c.addColorStop(1, `rgba(${glow},0)`);
        g.fillStyle = c;
        g.fillRect(x - R, -R, R * 2, R * 2);
        g.restore();
        if (Math.random() < dt / 14 && dye < 1) dust.add(x, rnd(-0.5, 0.5) * h, { v: 0.16, s: 1.5, c: pick(["#ffffff", tone(band, 0.4)]) });
      }
    // Its edge lights up when it is whole.
    const flash = Math.sin(Math.PI * span(t, DYE[1] - 130, END));
    if (flash > 0) {
      top.g.save();
      top.g.globalCompositeOperation = "lighter";
      top.g.strokeStyle = tone(band, 0.6, 0.75 * flash);
      top.g.lineWidth = em * 0.035 * flash;
      cardPath(top.g, w, h, r);
      top.g.stroke();
      top.g.restore();
    }
    if (old) {
      old.lit.wipe();
      old.lit.draw(1 - smooth(span(t, DYE[1] - 120, END - 90)));
    }
    dust.step(top.g, dt, 0.24);
    if (!shown && t > DYE[1] + 60) shown = settle(layer, 180);
  });
  f.cv.remove();
  top.cv.remove();
  old?.remove();
  await shown;
}

/* ---------- the celebration, which stays ---------- */

const LOUD = 9, // seconds in which it is at its height
  CALM_MS = 32; // after that every other frame will do
function cheer(o) {
  if (!o.W || !o.H) return;
  const { g, W, H, cards, bands, alive, settled } = o,
    k = Math.min(devicePixelRatio || 1, Math.max(1, 1920 / W)),
    left = lastShow(W, H),
    goesOn = !!left?.root?.isConnected,
    show = left ?? newShow(W, H, k),
    root = show.root,
    tints = [...new Set(bands)].map(light),
    hexes = [...new Set(bands)],
    colours = [...PAPER, ...hexes, ...hexes, ...hexes, ...hexes.map((c) => tone(c, 0.4))],
    x1 = Math.max(...cards.map((c) => c.x + plateOf(c).w / 2)),
    foot = Math.max(...cards.map((c) => c.y + plateOf(c).h / 2)),
    // The host stands before the stage, the hair just below the card.
    host = { x: 800, y: Math.max(show.seen[3] + 28, show.from(0, foot)[1] + 330), s: 1.05 },
    // The winner is on the stage, beside the card.
    guestX = Math.min(show.seen[2] - 95, show.from(x1, 0)[0] + 175);
  let start,
    last = 0,
    next = 0.12,
    before = null;
  const cannon = (n) => {
    for (let i = 0; i < n; i++) {
      const m = i % 2 ? 1 : -1;
      show.paper.add(800 + m * rnd(640, 720), 790, -m * rnd(40, 1500), -rnd(600, 2500), colours, rnd(0.8, 1.35));
    }
  };
  const step = (now) => {
    const t = (now - start) / 1000 + (settled ? LOUD + 1 : 0),
      dt = clamp((now - last) / 1000, 0, 0.05),
      loud = 1 - smooth(span(t, LOUD - 1.5, LOUD + 1.5)),
      on = goesOn || !settled ? smooth(span(t, 0.05, 0.75)) : 1;
    last = now;
    if (t >= next && t < LOUD) {
      cannon(next < 1 ? 220 : 130);
      next += 2.7;
    }
    if (Math.random() < dt * lerp(5, 34, loud)) show.paper.add(rnd(show.seen[0], show.seen[2]), show.seen[1] - 20, 0, 60, colours, rnd(0.8, 1.2));
    const beat = Math.sin(t * 2.4);
    show.stage(t, {
      view: { z: lerp(1.07, 1, easeOut(span(t, 0, 1.6))) },
      amb: [118, 92, 116].map((v) => v * lerp(0.86, 1, loud)),
      pools: [
        [host.x, host.y - 140, 190, 260, 0.95],
        [guestX, 560, 175, 230, 0.95],
        [800, 330, 210, 190, 0.5],
        ...[0, 1, 2, 3].map((i) => [260 + i * 360 + Math.sin(t * 0.9 + i * 2) * 150, 610, 200, 74, 0.55, tints[i % tints.length]]),
        ...[0, 1, 2].map((i) => [400 + i * 400 + Math.sin(t * 0.7 + i * 2.4) * 190, 390, 200, 190, 0.42 * lerp(0.6, 1, loud), i % 2 ? WARM : tints[i % tints.length]]),
      ],
      lamps: RAIL_LAMPS.map((x, i) => {
        const m = i < 4 ? -1 : 1,
          // They open like a fan, and swing in pairs that mirror each other.
          n = m < 0 ? i : 7 - i,
          swing = Math.sin(t * lerp(0.5, 1.15, loud) + n * 0.8) * lerp(150, 300, loud);
        return {
          to: [x + m * (swing + 40), 800],
          r: 128,
          o: lerp(0.34, 0.62, loud) * smooth(span(t, n * 0.09, n * 0.09 + 0.25)),
          rgb: i % 2 ? WARM : tints[n % tints.length],
          face: 0.3 * loud,
        };
      }),
      host: {
        ...host,
        hand: [lerp(72, 80, 0.5 + beat / 2), lerp(-168, -190, 0.5 + beat / 2)],
        look: [0.5, -0.1],
        glad: true,
        bob: -Math.abs(Math.sin(t * 4.2)) * 4 * loud,
        lean: Math.sin(t * 2.1) * 0.015,
        nod: Math.sin(t * 4.2) * lerp(0.03, 0.08, loud),
      },
      guest: {
        x: guestX,
        y: 668,
        s: 0.96,
        up: lerp(0.86, 1, 0.5 + beat / 2),
        sway: Math.sin(t * lerp(2, 5, loud)) * lerp(0.4, 1, loud),
        bob: Math.abs(Math.sin(t * 5)) * 17 * loud,
        look: [-0.3, -0.1],
        band: hexes[0],
      },
      crowd: smooth(span(t, 0.15, 0.95)),
      wild: lerp(0.3, 1, loud),
    });
    show.fall(dt);
    g.clearRect(0, 0, W, H);
    g.save();
    behindCards(g, W, H, cards.map(plateOf));
    if (before && on < 1) {
      g.drawImage(before, 0, 0, W, H);
      g.globalAlpha = on;
    }
    g.drawImage(show.cv, 0, 0, W, H);
    g.restore();
    if (on >= 1) before = null;
  };
  // It has no end: it is taken off with the next draw, or when the stage is left.
  let opened = false;
  const frame = (now) => {
    if (!g.canvas.isConnected) return;
    if (!alive()) {
      // As it fades for the next draw the card is gone: without this its place would show.
      if (g.canvas.celebrationLeaving && !g.canvas.closest(".draw-display")?.querySelector(".last-round")) g.drawImage(show.cv, 0, 0, W, H);
      return;
    }
    requestAnimationFrame(frame);
    if (start === undefined) start = last = now;
    if (opened && (settled || now - start > LOUD * 1000 + 2500) && now - last < CALM_MS - 4) return;
    step(now);
    if (!opened) {
      opened = true;
      // This canvas shows it all now.
      root?.remove();
      show.root = null;
    }
  };
  if (goesOn) {
    // The raised arm, as it was left, gives way to the stage.
    before = document.createElement("canvas");
    before.width = show.cv.width;
    before.height = show.cv.height;
    before.getContext("2d").drawImage(show.cv, 0, 0);
  } else if (!settled) g.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
  if (show.ready) requestAnimationFrame(frame);
  else void show.paint().then(() => requestAnimationFrame(frame));
}

/**
 * stays: the hall is left standing behind the number and its colour, and the celebration goes on
 * until the next draw; o.settled starts it as it is later on, for a stage of another size.
 */
export const reveal = { carry, exit() {}, color, cheer, stays: true, gap: 180 };
