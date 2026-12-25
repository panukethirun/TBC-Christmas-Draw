// After the grand fireworks (grandFireworks.js): the number, still burning, comes to the centre
// over the quiet lake. For the colour one more comet climbs, and behind the number a giant shell
// opens in the band colour, over the whole sky and in the water; its sparks fill the card from
// the middle outwards. In the celebration everything goes up again round the card, with that
// colour in it. The lake stays, with a shell now and then, until the next draw.
import { clamp, easeOut, pick, rnd, TAU } from "../paintKit.js";
import { lerp, smooth, span } from "./kit.js";
import { frostDust } from "./lumiIce.js";
import { behindCards, cardPath, field, frames, plateFace, plateInk, plateOf, settle, stepBack, tone, travel } from "./revealKit.js";
import { FAR, fireFigures, giant, lamps, lastShow, newShow, QUIET } from "./grandFireworks.js";
import { block, climb, crackle, fan, LIGHT, lightOf, shell, thousand } from "./grandFireworksShells.js";

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv,
    f = field(card, number, { pad: 0.9, front: true }),
    fire = fireFigures(number, f.k),
    dust = frostDust(f.em * 3.4);
  if (rv) rv.go = true;
  const t0 = performance.now(),
    draw = (o = 1) => fire.draw(f.g, performance.now() - t0, o);
  // The colour step lets go of it.
  f.cv.fire = { draw, wipe: f.wipe };
  draw();
  travel(o, { peak: 1.14, up: 0.06 });
  // It goes on glittering until then.
  frames(f.cv, ms + 700, (t, dt) => {
    if (f.cv.fire.taken) return;
    f.wipe();
    draw();
    if (t < ms && Math.random() < dt / 16) {
      const [x, y] = pick(fire.rim) ?? [0, 0];
      dust.add(x, y, { v: 0.1, s: 1.3 });
    }
    dust.step(f.g, dt, 0.4);
  });
}

/** The colour as light, strong enough to stay that colour in the sky. */
function bright(hex) {
  const c = lightOf(hex),
    top = Math.max(...c, 0.05);
  return c.map((v) => (v / top) * 1.05);
}

const OPEN = 300, // the shell opens
  FULL = 820, // it has reached the edge
  AFTER = 210, // and as long behind it comes the night of the plate
  END = 1260;
async function color({ card, number, layer, band: hex }) {
  layer.style.opacity = 0;
  const band = plateInk(card, hex),
    old = [...card.querySelectorAll("canvas.cx")].find((e) => e.fire),
    f = field(card, number, { pad: 1.4 }),
    top = field(card, number, { pad: 1.4, front: true }),
    { g, em } = f,
    { w, h, r: corner } = plateOf(f),
    face = await plateFace(card, f.w, f.k, band),
    dust = frostDust(em * 3.4),
    far = Math.hypot(w, h) / 2,
    col = bright(hex);
  if (old) old.fire.taken = true;
  // In the sky behind.
  const stage = card.closest(".draw-display")?.querySelector(".fx-run"),
    sb = stage?.getBoundingClientRect(),
    show = sb && lastShow(stage.clientWidth, stage.clientHeight);
  if (show?.root?.isConnected) {
    const nb = number.getBoundingClientRect(),
      q = sb.width / stage.clientWidth || 1,
      [x, y] = show.spot((nb.left + nb.width / 2 - sb.left) / q, (nb.top + nb.height / 2 - sb.top) / q),
      b = block(show.t);
    climb(b, { x0: x, x, y, t: OPEN / 1000, rise: 0.29, w: 3.4, trail: 0.2, bright: 1.6 });
    giant(b, { x, y, t: OPEN / 1000, r: 1.5, n: 1300, life: 2.6, outer: [col, col], heart: [LIGHT.silver, col], core: [col, LIGHT.silver], ring: LIGHT.silver, bright: 1.7 });
    show.fire(b.done());
  }
  const rays = Array.from({ length: 150 }, (_, i) => ({
    a: (i / 150) * TAU + rnd(-0.03, 0.03),
    v: rnd(0.8, 1.12),
    c: [tone(band, 0.5), tone(band, 0.25), tone(band, -0.18), "rgba(255,255,255,1)"][i % 4],
    w: rnd(0.008, 0.024) * em,
  }));
  stepBack(number, old, OPEN + 120, 560);
  let shown, burst;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    const q = easeOut(span(t, OPEN, FULL)),
      R = far * 1.08 * q,
      night = far * 1.08 * easeOut(span(t, OPEN + AFTER, FULL + AFTER)),
      calm = smooth(span(t, FULL - 100, FULL + AFTER));
    if (q > 0) {
      g.save();
      // The colour runs ahead, and what is left of it at the edge is the ring.
      cardPath(g, w, h, corner);
      g.clip();
      g.fillStyle = band;
      g.beginPath();
      g.arc(0, 0, R, 0, TAU);
      g.fill();
      if (night > 0) {
        g.save();
        g.beginPath();
        g.arc(0, 0, night, 0, TAU);
        g.clip();
        face(g);
        g.restore();
      }
      // The sparks that carry it outwards, and what they leave behind.
      g.lineCap = "round";
      for (const r of rays) {
        const head = R * r.v,
          tail = head * lerp(0.15, 0.7, q);
        g.globalAlpha = (1 - calm) * 0.9;
        g.strokeStyle = r.c;
        g.lineWidth = r.w;
        g.beginPath();
        g.moveTo(Math.cos(r.a) * tail, Math.sin(r.a) * tail);
        g.lineTo(Math.cos(r.a) * head, Math.sin(r.a) * head);
        g.stroke();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(Math.cos(r.a) * head, Math.sin(r.a) * head, r.w * 1.3, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      const white = (1 - span(t, OPEN, OPEN + 340)) ** 2;
      if (white > 0) {
        const c = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, R));
        c.addColorStop(0, `rgba(255,255,255,${white})`);
        c.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = c;
        g.fillRect(-w / 2, -h / 2, w, h);
      }
      g.restore();
      // Whole now, with its shadow.
      if (calm > 0) {
        g.globalAlpha = calm;
        face(g);
        g.globalAlpha = 1;
      }
      // Its edge lights up where they arrive.
      const edge = Math.sin(Math.PI * span(t, FULL - 330, END - 60));
      if (edge > 0) {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.strokeStyle = tone(band, 0.6, 0.8 * edge);
        g.lineWidth = em * 0.03 * edge;
        cardPath(g, w, h, corner);
        g.stroke();
        g.restore();
      }
    }
    if (!burst && t > FULL - 260) {
      burst = true;
      for (let i = 0; i < 130; i++) {
        // On its round ends or along its sides, and outwards from there.
        const a = rnd(0, TAU),
          vx = Math.cos(a),
          vy = Math.sin(a),
          x = vx * corner + Math.sign(vx) * rnd(0, 1) * (w / 2 - corner),
          y = vy * corner;
        dust.add(x, y, { v: 0.16, s: 1.5, vx: vx * em * rnd(0.4, 1.6), vy: vy * em * rnd(0.4, 1.6), c: pick(["#ffffff", tone(band, 0.5), tone(band, 0.2)]) });
      }
    }
    if (old) {
      old.fire.wipe();
      old.fire.draw(1 - smooth(span(t, FULL - 60, END - 60)));
    }
    dust.step(top.g, dt, 0.3);
    if (!shown && t > FULL + AFTER) shown = settle(layer, 200);
  });
  f.cv.remove();
  top.cv.remove();
  old?.remove();
  await shown;
}

/* ---------- the celebration, which stays ---------- */

const LOUD = 8, // seconds in which everything goes up
  CALM_MS = 32; // after that every other frame will do
function cheer(o) {
  const { g, W, H, cards, bands, alive, settled } = o,
    k = Math.min(devicePixelRatio || 1, Math.max(1, 1920 / W)),
    // The very lake the number came out of, if it is still behind the card.
    // Otherwise it starts with an empty sky, not with what is left of an earlier draw.
    left = lastShow(W, H),
    goesOn = !!left?.root?.isConnected,
    show = goesOn ? left : newShow(W, H, k),
    root = show.root,
    t0 = goesOn ? show.t : 0,
    first = { ...show.view },
    own = bands.map(bright),
    cols = [LIGHT.silver, ...own, LIGHT.mint, ...own, LIGHT.ice],
    half = W / H / 2 / FAR.zoom,
    cx = show.spot(cards[0].x, cards[0].y, { x: 0, ...FAR }),
    // How far from the middle the sky is free of the cards.
    free = Math.max(...cards.map((c) => Math.abs(c.x - W / 2) + c.w / 2)) / H / FAR.zoom,
    side = (q) => lerp(Math.min(free + 0.1, half * 0.8), half * 0.95, q);
  let nth = 0;
  const now = () => t0 + (performance.now() - start) / 1000;
  /** Something beside the cards or behind them, a little different every time. */
  const send = (at, small) => {
    const i = nth++,
      m = i % 2 ? 1 : -1,
      x = m * side(rnd(0, 1)),
      y = rnd(0.72, 1.45),
      b = block(at),
      c = cols[i % cols.length],
      t = 0.7;
    climb(b, { x0: x * 0.9, x, y, t, rise: 0.68, w: 2.4 });
    const kind = i % 5;
    if (kind === 1) thousand(b, { x, y, t, r: 0.42, n: 28, each: 16, size: 0.12, colours: [c, LIGHT.silver] });
    else if (kind === 3) shell(b, { x, y, t, r: 0.62, n: 190, c, c2: LIGHT.silver, change: 1.1, life: 2.3, trail: 0.7, glitter: 1, w: 2.6, drag: 1.9, fall: 0.2 });
    else {
      shell(b, { x, y, t, r: small ? 0.48 : 0.6, n: 380, c, c2: kind === 2 ? LIGHT.silver : c, change: 0.8, life: 1.8, trail: 0.24, w: 2.3 });
      shell(b, { x, y, t, r: 0.2, n: 60, c: LIGHT.silver, life: 1.3, trail: 0.14, w: 2.2, flash: 0 });
    }
    show.fire(b.done());
  };
  /** A giant behind the cards, far wider than they are. */
  const great = (at, i) => {
    const b = block(at),
      c = i % 2 ? LIGHT.silver : own[0];
    climb(b, { x0: 0, x: cx[0], y: cx[1], t: 0.75, rise: 0.73, w: 3.6, bright: 1.4 });
    giant(b, { x: cx[0], y: cx[1], t: 0.75, r: 1.6, n: 1100, life: 3.2, outer: [c, i % 2 ? LIGHT.champagne : c], heart: [LIGHT.silver, own[0]], core: [own[0], LIGHT.silver], ring: i % 2 ? own[0] : LIGHT.silver, bright: 1.2 });
    crackle(b, { x: cx[0], y: cx[1], t: 2, r: 1.6, n: 260, over: 1.8, w: 2.2 });
    show.fire(b.done());
  };
  const row = (at) => {
    const b = block(at);
    for (let i = 0; i < 15; i++) {
      const x = (i / 7 - 1) * half * 0.93,
        far = Math.abs(i - 7);
      fan(b, { x, t: far * 0.07, n: 5, spread: 0.6, h: 0.5 + 0.05 * far, c: i % 2 ? own[0] : LIGHT.silver, w: 2.4 });
    }
    show.fire(b.done());
  };
  const start = performance.now();
  let next = t0 + (settled ? 0.2 : 0.1),
    greatAt = t0 + (settled ? 4 : 1.5),
    rowAt = t0 + (settled ? 2 : 0.15),
    greats = 0,
    lampsAt = t0,
    opened = false,
    last = start;
  if (!goesOn && !settled)
    g.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
  // A stage of another size starts in the middle of it.
  if (settled) for (const back of [1.5, 1.1]) send(t0 - back + 0.4, true);

  const step = () => {
    const T = now(),
      t = T - t0,
      loud = !settled && t < LOUD;
    if (T >= lampsAt) {
      show.fire(lamps(T, 0, 24));
      lampsAt = T + 21;
    }
    // After a pause of the window it does not catch up with what it missed.
    if (T >= next) {
      send(T, !loud);
      if (loud) send(T + rnd(0.03, 0.12));
      next = T + (loud ? 0.42 : rnd(1.1, 2));
    }
    if (T >= greatAt) {
      great(T, greats++);
      greatAt = T + (loud ? 3.4 : rnd(9, 13));
    }
    if (T >= rowAt) {
      row(T);
      rowAt = T + (loud ? 2.7 : rnd(12, 17));
    }
    const q = smooth(clamp(t / 1.4, 0, 1));
    show.draw(T, {
      x: 0,
      zoom: lerp(goesOn ? first.zoom : FAR.zoom, FAR.zoom, q),
      hor: lerp(goesOn ? first.hor : FAR.hor, FAR.hor, q),
      bank: 1,
      quiet: goesOn ? QUIET * (1 - smooth(clamp(t / 0.9, 0, 1))) : 0,
    });
  };
  // It has no end: it is taken off with the next draw, or when the stage is left.
  const frame = (t) => {
    if (!g.canvas.isConnected) return;
    if (!alive()) {
      // As it fades for the next draw the card is gone: without this its place would show.
      if (g.canvas.celebrationLeaving && !g.canvas.closest(".draw-display")?.querySelector(".last-round")) {
        step();
        g.drawImage(show.cv, 0, 0, W, H);
      }
      return;
    }
    requestAnimationFrame(frame);
    if (opened && (settled || t - start > LOUD * 1000 + 2500) && t - last < CALM_MS - 4) return;
    last = t;
    step();
    g.clearRect(0, 0, W, H);
    g.save();
    behindCards(g, W, H, cards.map(plateOf));
    g.drawImage(show.cv, 0, 0, W, H);
    g.restore();
    if (!opened) {
      opened = true;
      // This canvas shows it all now.
      root?.remove();
      show.root = null;
    }
  };
  requestAnimationFrame(frame);
}

/**
 * stays: the lake is left standing behind the number and its colour, and the celebration goes on
 * until the next draw; o.settled starts it as it is later on, for a stage of another size.
 */
export const reveal = { carry, exit() {}, color, cheer, stays: true, gap: 180 };
