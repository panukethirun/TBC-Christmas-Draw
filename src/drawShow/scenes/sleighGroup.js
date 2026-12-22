// Santa's sleigh for 2 to 5 numbers: the team of sleigh.js flies by with its banner and
// tosses out the first few parcels, how many and where being different every time; then it
// comes back small along the top of the stage and lets go the rest. They open one after
// another as they arrive.
import { easeOut, mixUp, rnd, TAU } from "../paintKit.js";
import { layer, number, play, putAt, smooth, span } from "./kit.js";
import {
  BL,
  drawParcel,
  lin1,
  NUMBER_LOOK,
  paintHalo,
  paintParcel,
  riseNumber,
  sleighSnow,
  sleighTeam,
} from "./sleigh.js";

// How fast a parcel opens, as in the single scene's 1.5 s.
const PACE = 1700;

// The places the first pass served last time, so that it is not the same twice running.
let served = "";
function firstPlaces(n) {
  const all = Array.from({ length: n }, (_, i) => i);
  let some, key;
  do {
    some = mixUp(all).slice(0, 1 + Math.floor(Math.random() * (n - 1)));
    key = `${n}:${some.sort().join()}`;
  } while (n > 2 && key === served);
  served = key;
  return new Set(some);
}

export async function scene(c) {
  const { W, H, D, texts, rows, cols } = c;
  const { root, k, live } = layer(c);
  const m = Math.min(W / 1180, H / 660),
    two = rows > 1,
    // Two numbers in a line keep together rather than going to the edges.
    step = (W * (two ? 0.88 : 0.9)) / Math.max(cols, 2.6),
    size = Math.min(c.cfit(step * 0.94), H * (two ? 0.19 : 0.25)),
    gs = Math.min(H * (two ? 0.17 : 0.22), step * 0.5),
    FAR = two ? 0.42 : 0.5,
    HIGH = H * (two ? 0.225 : 0.25);
  const { team, say } = sleighTeam(m, k, c.label),
    snow = sleighSnow(m, H),
    halo = paintHalo(gs * 1.6),
    parcel = paintParcel(gs, k);
  const back = live();

  const FALL = D * (two ? 0.115 : 0.125),
    OUT = D * 0.36,
    BACK = D * 0.3,
    AWAY = D * 0.88,
    LONG = (52 + BL + 470) * m,
    // The small sleigh's own left edge: its sack is 72 units in from its back.
    flight = (q) => W + 40 * m - q * (W + 700 * m * FAR),
    sackAt = (q) => flight(q) + (480 - 72) * m * FAR;
  // The first pass: the sleigh's back at t, the line it follows, and when its back is at x.
  const passAt = (t) => lin1(t / OUT) * (W + LONG) - LONG + (52 + BL) * m,
    wayAt = (x, u) =>
      (H * 0.43) / m + Math.sin(((x + u * m) / W) * TAU * 0.82 + 0.5) * 30,
    timeAt = (x) => {
      let a = 0,
        b = OUT;
      for (let i = 0; i < 24; i++) {
        const mid = (a + b) / 2;
        if (passAt(mid) < x) a = mid;
        else b = mid;
      }
      return b;
    };
  const early = firstPlaces(texts.length);
  const drops = texts.map((text, i) => {
    const { k: at, m: many } = c.spot(i),
      line = c.line(i),
      // Two lines of the same length stand staggered, so no two parcels fall together.
      stagger = two && texts.length === 4 ? (line ? -0.22 : 0.22) : 0,
      x = W / 2 + (at - (many - 1) / 2 + stagger) * step,
      y = H * (two ? (line ? 0.81 : 0.5) : 0.6),
      num = number(c, root, x, y, size, NUMBER_LOOK);
    num.textContent = text;
    c.final(i, num, { reveal: "sleigh" });
    if (early.has(i)) {
      // Tossed up out of the sack just before the place: it hangs in the air while the
      // banner goes by behind it, and lands when the cloth is out of the way.
      const sx = x - gs * 0.7,
        t = timeAt(sx - 72 * m),
        clear = timeAt(x + (52 + BL) * m + size * 0.5);
      return {
        x,
        y,
        num,
        toss: H * (two ? 0.2 : 0.24),
        from: { x: sx, y: (wayAt(sx - 72 * m, 72) + 8) * m },
        drop: t,
        open: Math.max(t + FALL * 1.35, clear),
        turn: -rnd(5.4, 6.8),
        burst: false,
      };
    }
    // Let go when the sack is a little past the place, so it swings in under it.
    const lead = W * 0.035,
      q = (sackAt(0) - x - lead) / (sackAt(0) - sackAt(1)),
      t = BACK + q * (AWAY - BACK);
    return {
      x,
      y,
      num,
      from: { x: x + lead, y: HIGH + 40 * m * FAR },
      drop: t,
      open: t + FALL * (line ? 1.25 : 1),
      turn: rnd(4.2, 5.6),
      burst: false,
    };
  });

  let said = 0;
  await play({ D, root, wait: c.wait }, (t, dt, sec) => {
    back.begin(t, dt);
    const g = back.g;
    if (t - said > 90 && t < OUT) {
      said = t;
      say();
    }
    snow.step(g, dt, sec);

    // First pass: in fast, easy past the middle so the banner is seen, and away.
    if (t < OUT) {
      const x = passAt(t),
        way = (u) => wayAt(x, u);
      g.save();
      g.translate(x, 0);
      team(g, t, way, true);
      g.restore();
      snow.drift(3, x + 20 * m, (way(20) + 62) * m, 1, -W * 0.6);
    }
    // Back again, small and far off, over every place.
    if (t > BACK && t < AWAY) {
      const q = span(t, BACK, AWAY),
        x = flight(q),
        y = HIGH + Math.sin(q * TAU) * H * 0.008;
      g.save();
      g.translate(x + 480 * m * FAR, y);
      g.scale(-FAR, FAR);
      team(g, t, (u) => Math.sin(u / 130 + q * 9) * 7, false);
      g.restore();
      snow.drift(1, x + 470 * m * FAR, y + 34 * m * FAR, 0.5, W * 0.4);
    }

    // The upper line first: the lower parcels fall past in front.
    for (const p of drops) {
      if (t < p.drop) continue;
      const q = span(t, p.drop, p.open),
        since = t - p.open,
        x = p.from.x + (p.x - p.from.x) * easeOut(q),
        down = p.y + gs * 0.12 - p.from.y,
        y =
          p.from.y +
          // A throw: up by p.toss, then down past where it began.
          (p.toss ? down * q * q - 4 * p.toss * q * (1 - q) : down * q ** 1.7);
      if (since > 0) {
        const o = span(since, 0, PACE * 0.24);
        putAt(g, halo, p.x, p.y, {
          sx: 0.35 + 0.65 * easeOut(o),
          o: Math.sin(Math.PI * Math.min(1, o * 0.85 + 0.12)) * 0.55,
        });
        riseNumber(p.num, since, gs, PACE);
        if (!p.burst) {
          p.burst = true;
          snow.burst(46, p.x, p.y, gs);
        }
      } else if (q > 0.05)
        snow.drift(1, x, y - gs * (0.08 + 0.22 * smooth(q)), 0.6, 0);
      drawParcel(
        g,
        parcel,
        gs,
        x,
        y,
        q,
        (1 - q) * -p.turn * (1 - 0.25 * q),
        since,
        PACE,
      );
    }
  });
}
