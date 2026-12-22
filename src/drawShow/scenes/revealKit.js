// Shared by the reveals (<scene>Reveal.js): what follows a scene's last frame, up to the
// result. A reveal is an object with these steps, played one after another:
//
//   carry(o)   the number leaves the scene and comes to the centre, about o.ms long.
//              o: { card, number, finals, scene, x, y, kx, ky, ms, delay, i, n }: finals are
//              the elements that showed it (hidden by now), scene the layer they are in;
//              x, y and kx, ky say where and how large the card starts, seen from its place.
//   exit(scene, ms)  the rest of the scene goes. Once, also when there are several cards.
//   color(o)   forms the card; a promise that ends when it is all there, within 1.6 s.
//              o: { card, number, layer, band, i, n, cards }: layer is the finished card, not
//              yet shown, with its own copy of the number; cards are all there are.
//   cheer(o)   the celebration round the finished cards.
//              o: { g, W, H, cards, bands, alive, ms }: cards are { x, y, w, h, r }, middles.
//   gap        ms between one card's colour and the next in a group; 0 for all at once.
//
// Everything a reveal puts in the card has the class cx: it is taken away with the show.
import { clamp, sheet } from "../paintKit.js";

/**
 * A canvas in the card that moves with it, its origin in the middle of the number's box and
 * reaching `pad` em past it on every side (or { l, r, t, b }). Behind the number unless front.
 * w, h, em and corner are the card's; wipe() clears it and undoes any move.
 */
export function field(card, number, { pad = 1, front = false, k } = {}) {
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    w = number.offsetWidth,
    h = number.offsetHeight,
    corner = Math.min(parseFloat(cs.borderRadius) || 0, h / 2),
    p = typeof pad === "number" ? { l: pad, r: pad, t: pad, b: pad } : pad,
    K = k ?? Math.min(devicePixelRatio || 1, 2),
    W = w + (p.l + p.r) * em,
    H = h + (p.t + p.b) * em,
    s = sheet(W, H, K),
    { cv, g } = s;
  cv.className = "cx";
  cv.style.cssText = `left:${number.offsetLeft - p.l * em}px;top:${number.offsetTop - p.t * em}px;width:${W}px;height:${H}px;z-index:${front ? 4 : -1}`;
  card.append(cv);
  const wipe = () => {
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, W + 2, H + 2);
    g.translate(p.l * em + w / 2, p.t * em + h / 2);
  };
  wipe();
  return { cv, g, w, h, em, corner, k: K, wipe };
}

/** The outline of a card w x h round 0, 0, drawn `grow` px larger. */
export function cardPath(g, w, h, corner, grow = 0) {
  g.beginPath();
  g.roundRect(
    -w / 2 - grow,
    -h / 2 - grow,
    w + grow * 2,
    h + grow * 2,
    Math.max(0, corner + grow),
  );
}

/** Runs step(t, dt, sec) for ms, as long as el is on the page. */
export const frames = (el, ms, step) =>
  new Promise((done) => {
    const t0 = performance.now();
    let last = t0;
    const next = (now) => {
      if (!el.isConnected) return done();
      const t = Math.max(0, now - t0),
        dt = clamp(now - last, 0, 50);
      last = now;
      step(Math.min(t, ms), dt, dt / 1000);
      if (t >= ms) return done();
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  });

/**
 * Brings the card from where the number stood in the scene to its place, past its size and
 * back. up: how far it swings up on the way, in parts of its height; turn: how far it leans,
 * in degrees; peak: its largest size; from: how far it leant in the scene.
 */
export function travel(
  o,
  { peak = 1.14, up = 0.05, turn = 0, at = 0.64, from = 0 } = {},
) {
  const { card, x, y, kx, ky, ms, delay = 0 } = o;
  return card.animate(
    [
      {
        transform: `translate(${x}px, ${y}px) rotate(${from}deg) scale(${kx}, ${ky})`,
        easing: "cubic-bezier(.45,0,.2,1)",
      },
      {
        transform: `translate(0px, ${-up * card.offsetHeight}px) rotate(${turn}deg) scale(${peak}, ${peak})`,
        offset: at,
        easing: "cubic-bezier(.4,0,.3,1)",
      },
      { transform: "translate(0px, 0px) rotate(0deg) scale(1, 1)" },
    ],
    { duration: ms, delay, fill: "backwards" },
  );
}

/** The finished card comes up over what was painted of it. */
export function settle(layer, ms = 180, delay = 0) {
  layer.style.opacity = 0;
  const a = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: ms,
    delay,
    fill: "forwards",
    easing: "ease-out",
  });
  return a.finished.catch(() => {});
}

/** The band colour lighter (q > 0, towards warm white) or darker (q < 0), as "rgb(…)". */
export function tone(hex, q, a = 1) {
  const n = parseInt(hex.slice(1), 16),
    to = q > 0 ? [255, 246, 226] : [38, 16, 4],
    f = Math.abs(q),
    v = [n >> 16, (n >> 8) & 255, n & 255].map((c, i) =>
      Math.round(c + (to[i] - c) * f),
    );
  return `rgba(${v.join()},${a})`;
}

/**
 * Runs a celebration: step(t, dt, sec, out) for o.ms on a clean canvas; out goes from 1 to
 * 0 over the last 450 ms.
 */
export function party({ g, W, H, alive, ms }, step) {
  const t0 = performance.now();
  let last = t0;
  const next = (now) => {
    if (!alive()) return;
    const t = Math.max(0, now - t0),
      dt = clamp(now - last, 0, 50);
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    g.save();
    step(t, dt, dt / 1000, clamp((ms - t) / 450, 0, 1));
    g.restore();
    requestAnimationFrame(next);
  };
  requestAnimationFrame(next);
}
/** Clips to the stage round the cards, so what is drawn seems to pass behind them. */
export function behindCards(g, W, H, cards) {
  g.beginPath();
  g.rect(0, 0, W, H);
  for (const c of cards)
    g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
  g.clip("evenodd");
}
