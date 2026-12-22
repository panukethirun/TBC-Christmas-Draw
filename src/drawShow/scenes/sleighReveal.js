// After Santa's sleigh: the number comes to the centre out of the burst of snow. For its
// colour the ribbon off the parcel, satin in the band colour, flies in, lays itself to and
// fro behind the number and is pulled tight into the card. The celebration is a sky full of
// small sleighs letting presents go.
import { clamp, rnd, TAU } from "../paintKit.js";
import { lerp, smooth, span } from "./kit.js";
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
import { drawParcel, paintParcel, sleighSnow, sleighTeam } from "./sleigh.js";

// Slow to start, quick through the middle, gentle at the end.
const easeInOutSoft = (q) => lerp(q, smooth(q), 0.75);

function carry(o) {
  travel(o, { peak: 1.16, up: 0.12 });
  // The snow it came out of goes along and is shaken off.
  const f = field(o.card, o.number, { pad: 1.4, k: 1 }),
    snow = sleighSnow(f.em / 190, f.em * 3);
  let left = 0;
  frames(f.cv, o.ms + 250, (t, dt, sec) => {
    f.wipe();
    for (left += dt; left > 0 && t < o.ms * 0.72; left -= 16)
      snow.drift(1, rnd(-0.5, 0.5) * f.w, rnd(-0.3, 0.45) * f.h, 0.8, -o.x * 2);
    snow.step(f.g, dt, sec);
  }).then(() => f.cv.remove());
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
    duration: ms * 0.8,
    fill: "forwards",
  });

// The satin ribbon off the parcel: it flies in, lays itself behind the number to and fro,
// one row under the other, and is pulled tight until the rows close up into the card.
const ROWS = 3,
  LAID = 800, // ms until all of it is there
  TIGHT = 1060; // and until it is pulled tight
async function color({ card, number, layer, band, cards }) {
  layer.style.opacity = 0;
  const many = cards.length > 1,
    // A lower line of cards gets its ribbon from below, clear of the cards above.
    flip = card.offsetTop > cards[0].offsetTop + 8 ? -1 : 1,
    f = field(card, number, {
      pad: many ? 1.5 : 3.2,
      k: many ? 1.25 : undefined,
    }),
    { g, w, h, em, corner } = f,
    rh = h / ROWS,
    reach = 2.9,
    // How far the bends swing out past the card, kept clear of its neighbours.
    out = many ? 0.17 : 0.52,
    snow = sleighSnow(em / 190, em * 4);

  // The way it takes, as points { x, y, a, row, turn }: a is the lean of the ribbon's
  // breadth, turn how far round a bend it is, -1 (left) to 1 (right).
  const path = [];
  const into = 34,
    along = 26,
    bend = 12;
  if (many) {
    // Between other cards it stays over its own: from far off up on the right it comes down
    // to the left, and round a bend into the first row.
    for (let i = 0; i < into; i++) {
      const q = 1 - i / into;
      path.push({
        x: w * (1.02 * smooth(q) - 0.5),
        y: -h / 2 - rh / 2 - em * 1.15 * q ** 1.5,
        a: -0.5 * q * (1 - q),
        row: -1,
        turn: 0,
        free: q,
      });
    }
    for (let i = 0; i < bend; i++) {
      const q = i / bend;
      path.push({
        x: -w / 2,
        y: -h / 2 - rh / 2 + rh * smooth(q),
        a: 0,
        row: q - 1,
        turn: -Math.sin(q * Math.PI),
        free: 0,
      });
    }
  } else
    for (let i = 0; i < into; i++) {
      // In from outside in a sweep that levels out along the first row.
      const q = 1 - i / into,
        u = q * 2.5,
        rx = reach * 0.62,
        ry = reach * 0.42;
      path.push({
        x: -w / 2 - Math.sin(u) * rx * em,
        y: -h / 2 + rh / 2 - (1 - Math.cos(u)) * ry * em,
        a: Math.atan2(ry * Math.sin(u), rx * Math.cos(u)),
        row: 0,
        turn: 0,
        free: q,
      });
    }
  const first = path.length;
  for (let r = 0; r < ROWS; r++) {
    const way = r % 2 ? -1 : 1,
      y = -h / 2 + rh * (r + 0.5);
    for (let i = 0; i <= along; i++)
      path.push({
        x: way * w * (i / along - 0.5),
        y,
        a: 0,
        row: r,
        turn: 0,
        free: 0,
      });
    if (r < ROWS - 1)
      for (let i = 1; i < bend; i++) {
        const q = i / bend;
        path.push({
          x: (way * w) / 2,
          y: y + rh * smooth(q),
          a: 0,
          row: r + q,
          turn: way * Math.sin(q * Math.PI),
          free: 0,
        });
      }
  }
  // How far along it each point lies, the bends counted at their widest.
  let long = 0;
  path.forEach((p, i) => {
    const b = path[i - 1];
    if (b)
      long += Math.hypot(
        p.x + p.turn * out * em - b.x - b.turn * out * em,
        p.y - b.y,
      );
    p.s = long;
  });
  const start = path[first].s,
    body = long - start,
    // Band colour, lighter and darker, in steps: a colour string for every quad is dear.
    shades = Array.from({ length: 33 }, (_, i) => {
      const q = (i - 16) / 16;
      return tone(band, q > 0 ? q * 0.6 : q * 0.72);
    }),
    shade = (q) => shades[Math.round(clamp(q, -1, 1) * 16) + 16];

  const draw = (t) => {
    const go = easeInOutSoft(clamp(t / LAID, 0, 1)),
      head = long * go,
      tail = Math.min(start, Math.max(0, head - body)),
      loose = 1 - smooth(span(t, LAID - 60, TIGHT)),
      // It springs a little past tight and back.
      snap = Math.sin(Math.PI * span(t, TIGHT - 90, TIGHT + 110)) * 0.03,
      at = (p) => {
        const wave =
            Math.sin(p.s / (0.62 * em) - t / 95) *
            (0.05 + 0.09 * p.free * (many ? 0.4 : 1)) *
            em,
          // The newest of it still flutters; what has lain a while is calm.
          fresh = clamp(1 - (head - p.s) / (2.6 * em), 0, 1);
        const x =
            p.x +
            p.turn *
              out *
              (1 + 0.18 * Math.sin(t / 130 + p.row * 2)) *
              em *
              loose,
          y = p.y + wave * loose * (0.45 + 0.9 * fresh);
        // Half its breadth: a hair's gap between the rows until they are pulled together.
        const b =
            (rh / 2) *
              (1 + 0.06 * (1 - loose) - 0.1 * loose + snap) *
              (many ? 1 - 0.75 * p.free : 1) +
            0.4,
          lean =
            p.a +
            0.09 *
              Math.sin(p.s / (0.9 * em) - t / 120) *
              loose *
              (fresh + p.free);
        return {
          x,
          y,
          ux: -Math.sin(lean) * b,
          uy: Math.cos(lean) * b,
          p,
        };
      };
    const pts = [];
    for (let i = 0; i < path.length; i++) {
      const p = path[i],
        n = path[i + 1];
      if (p.s >= tail && p.s <= head) pts.push(at(p));
      // The two ends, between the points.
      for (const e of [tail, head])
        if (n && p.s < e && n.s > e) {
          const q = (e - p.s) / (n.s - p.s),
            v = {};
          for (const key in p) v[key] = lerp(p[key], n[key], q);
          pts.push(at(v));
        }
    }
    if (pts.length < 2) return null;
    g.save();
    g.scale(1, flip);
    // Its outline is the card's in the end.
    if (loose < 0.6) {
      cardPath(g, w, h, corner, loose * (out + 0.2) * em);
      g.clip();
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 1,
        // How much of its face it shows: little in a bend, where it goes dark.
        face = Math.abs((dx * a.uy - dy * a.ux) / (d * Math.hypot(a.ux, a.uy))),
        back = Math.floor(a.p.row + 0.5) % 2,
        gleam = Math.sin(a.p.s / (0.8 * em) - t / 170);
      const q =
        loose *
        ((face - 1) * 0.95 +
          0.55 *
            Math.max(0, 1 - Math.abs(face - 0.8) * 6) *
            (face < 0.98 ? 1 : 0) +
          0.2 * gleam -
          0.16 * back);
      // A little over the next one, so no seam shows.
      const ox = (dx / d) * 0.8,
        oy = (dy / d) * 0.8;
      g.fillStyle = shade(q);
      g.beginPath();
      g.moveTo(a.x - a.ux, a.y - a.uy);
      g.lineTo(b.x - b.ux + ox, b.y - b.uy + oy);
      g.lineTo(b.x + b.ux + ox, b.y + b.uy + oy);
      g.lineTo(a.x + a.ux, a.y + a.uy);
      g.fill();
    }
    if (loose > 0.02) {
      // Both ends are cut to a swallow's tail.
      for (const [e, b] of [
        [pts.at(-1), pts.at(-2)],
        [pts[0], pts[1]],
      ]) {
        const d = Math.hypot(e.x - b.x, e.y - b.y) || 1,
          tx = ((e.x - b.x) / d) * rh * 0.42 * loose,
          ty = ((e.y - b.y) / d) * rh * 0.42 * loose;
        g.fillStyle = band;
        for (const side of [-1, 1]) {
          g.beginPath();
          g.moveTo(e.x, e.y);
          g.lineTo(e.x + e.ux * side, e.y + e.uy * side);
          g.lineTo(e.x + e.ux * side + tx, e.y + e.uy * side + ty);
          g.fill();
        }
      }
      // Satin: a broad light along the upper half and shade below, then a gold thread
      // along either edge.
      const line = (side, wide, c) => {
        g.strokeStyle = c;
        g.lineWidth = wide;
        g.beginPath();
        pts.forEach((p, i) =>
          g[i ? "lineTo" : "moveTo"](p.x + p.ux * side, p.y + p.uy * side),
        );
        g.stroke();
      };
      g.lineJoin = "round";
      line(-0.34, rh * 0.3, tone(band, 0.75, 0.2 * loose));
      line(-0.4, rh * 0.1, tone(band, 0.9, 0.24 * loose));
      line(0.62, rh * 0.34, tone(band, -0.8, 0.2 * loose));
      line(0.98, em * 0.02, tone(band, -0.8, 0.5 * loose));
      for (const side of [-0.82, 0.82])
        line(side, em * 0.022, `rgba(246,222,160,${0.9 * loose})`);
    }
    g.restore();
    const e = pts.at(-1);
    return { x: e.x, y: e.y * flip };
  };

  let puffed = false,
    settled = false;
  const shown = new Promise((r) => setTimeout(r, TIGHT + 40)).then(() =>
    settle(layer, 160).then(() => {
      settled = true;
    }),
  );
  frames(f.cv, TIGHT + 700, (t, dt, sec) => {
    f.wipe();
    // The finished card takes over from the ribbon.
    if (!settled) {
      const e = draw(t);
      if (e && t < LAID) snow.drift(many ? 1 : 2, e.x, e.y, 1.1, -em * 1.5);
    }
    if (t > TIGHT - 40 && !puffed) {
      puffed = true;
      // Shaken off all round as it snaps tight.
      for (let i = 0; i < (many ? 26 : 54); i++) {
        const a = rnd(0, TAU);
        snow.drift(
          1,
          clamp(Math.cos(a) * w * 0.75, -w / 2, w / 2),
          clamp(Math.sin(a) * h * 0.75, -h / 2, h / 2),
          1.25,
          Math.cos(a) * em * 6,
        );
      }
    }
    snow.step(g, dt, sec);
  }).then(() => f.cv.remove());
  await new Promise((r) => setTimeout(r, TIGHT - 70));
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(.965)", offset: 0.28 },
      { transform: "scale(1.04)", offset: 0.62 },
      { transform: "scale(1)" },
    ],
    { duration: 380, easing: "ease-in-out" },
  );
  await shown;
  await new Promise((r) => setTimeout(r, 120));
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    m = H / 1500,
    gs = H * 0.085,
    { team } = sleighTeam(m, k, () => ""),
    parcel = paintParcel(gs, k),
    snow = sleighSnow(H / 900, H),
    tints = ["#f1d79a", "#fff6dd", ...bands.map((b) => tone(b, 0.2))];
  // Three teams at different heights, two one way and one the other.
  const teams = [
    { y: 0.13, way: 1, t0: -160, ms: 1500, z: 1 },
    { y: 0.86, way: 1, t0: 160, ms: 1500, z: 1.12 },
    { y: 0.3, way: -1, t0: 0, ms: 1650, z: 0.72 },
  ].map((q) => ({ ...q, ph: rnd(0, TAU), next: 0.12 }));
  const gifts = [],
    stars = [];
  const inCard = (x, y) =>
    cards.some(
      (c) => Math.abs(x - c.x) < c.w / 2 && Math.abs(y - c.y) < c.h / 2,
    );
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    snow.step(g, dt, sec);
    for (const q of teams) {
      const u = (t - q.t0) / q.ms;
      if (u < 0 || u > 1) continue;
      const long = 620 * m * q.z,
        x = lerp(-long, W + 40 * m, q.way > 0 ? u : 1 - u),
        y = H * q.y,
        way = (a) => Math.sin(((x + a * m) / W) * TAU + q.ph) * 34;
      g.save();
      g.translate(q.way > 0 ? x : x + long, y);
      g.scale(q.way * q.z, q.z);
      team(g, t, way, false);
      g.restore();
      const back = q.way > 0 ? x : x + long;
      snow.drift(1, back, y + 60 * m, 0.7, -q.way * W * 0.4);
      if (u > q.next && u < 0.92) {
        q.next += 0.115;
        gifts.push({
          x: back + q.way * 70 * m,
          y,
          vx: q.way * W * 0.12,
          vy: -H * 0.12,
          a: rnd(0, TAU),
          va: rnd(-6, 6),
          open: rnd(300, 520),
          age: 0,
        });
      }
    }
    for (const p of gifts) {
      p.age += dt;
      const since = p.age - p.open;
      if (since < 0) {
        p.vy += H * 1.1 * sec;
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        p.a += p.va * sec;
      } else if (!p.done) {
        p.done = true;
        if (!inCard(p.x, p.y)) snow.burst(7, p.x, p.y, gs * 0.8);
        for (let i = 0; i < 13; i++) {
          const a = (i / 13) * TAU + rnd(-0.2, 0.2),
            v = rnd(0.12, 0.42) * H;
          stars.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v - H * 0.1,
            r: rnd(0.006, 0.014) * H,
            a: rnd(0, TAU),
            c: tints[i % tints.length],
            age: 0,
            life: rnd(500, 900),
          });
        }
      }
      drawParcel(g, parcel, gs, p.x, p.y, 0.62, p.a, since, 1700);
    }
    for (const s of stars) {
      s.age += dt;
      if (s.age > s.life) continue;
      const drag = Math.exp(-2.6 * sec);
      s.vx *= drag;
      s.vy = s.vy * drag + H * 0.5 * sec;
      s.x += s.vx * sec;
      s.y += s.vy * sec;
      g.globalAlpha = out * (1 - (s.age / s.life) ** 2);
      g.fillStyle = s.c;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = s.a + s.age / 240 + (i / 10) * TAU,
          r = i % 2 ? s.r * 0.45 : s.r;
        g.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r);
      }
      g.fill();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 90 };
