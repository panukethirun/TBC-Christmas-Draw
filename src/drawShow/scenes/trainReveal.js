// After the toy train: engine and wagons steam off, and as the wagons pass, the crates hop
// down, slide into each other and stand as one long crate with the number. For its colour
// the engine runs through behind it with a full head of steam; where the cloud has gone by,
// the card stands in its place. The celebration is a loop of track round the card with toy
// trains on it, blowing rings of steam and letting presents go.
import {
  clamp,
  easeInOut,
  easeOut,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  disc,
  grain,
  INK,
  lerp,
  lin,
  pic,
  putAt,
  smooth,
  span,
  wood,
} from "./kit.js";
import { behindCards, field, frames, party, tone } from "./revealKit.js";
import {
  ball,
  bow,
  DUSK,
  IVORY,
  paintCrate,
  paintEngine,
  paintPuff,
  paintWagon,
  paintWheel,
  PINE,
  WINE,
} from "./train.js";

// In the units of a crate: the size of its digit, and how far the digit's middle is above
// the crate's foot and above the rim of the wagon it stands in.
const TYPE = 84,
  LOW = 44.5,
  RIM = 39.5,
  REACH = { l: 2.4, r: 2.4, t: 1.25, b: 1.3 };

/** Where every figure of an element stands, seen from a point, in the card's pixels. */
function figures(e, x0, y0, q) {
  const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    out = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    [...n.data].forEach((ch, i) => {
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const b = range.getBoundingClientRect();
      if (b.width)
        out.push({
          ch,
          x: (b.left + b.width / 2 - x0) / q,
          y: (b.top + b.height / 2 - y0) / q,
        });
    });
  return out;
}
/** The label let into a crate, painted alone, so that it covers the crate beside it. */
const paintLabel = (u, k) =>
  pic(78 * u, 82 * u, 38.6 * u, 85.6 * u, k, (g) => {
    g.scale(u, u);
    g.fillStyle = lin(g, 0, -85, 0, -5, [
      [0, "#fbf4e2"],
      [0.5, "#f4ecd6"],
      [1, "#e9ddbf"],
    ]);
    g.fillRect(-38, -84.4, 76.4, 79);
    grain(g, -38, -85, 77, 80, 300, "#8a6a4018", "#ffffff26");
    g.fillStyle = lin(g, 0, -84.4, 0, -77, [
      [0, "rgba(58,36,19,.4)"],
      [1, "rgba(58,36,19,0)"],
    ]);
    g.fillRect(-38, -84.4, 76.4, 8);
  });
/** Draws crates standing at { x, y, z }, their labels last: near ones become one crate. */
function drawCrates(g, crates, label, list) {
  list.forEach((c, i) =>
    putAt(g, crates[i % crates.length], c.x, c.y, { a: c.a, sx: c.z }),
  );
  for (const c of list) putAt(g, label, c.x, c.y, { a: c.a, sx: c.z });
}

function carry(o) {
  const { card, number, finals, ms } = o,
    f = field(card, number, { pad: REACH }),
    { g, em, k } = f,
    rv = finals[0].rv,
    q = card.getBoundingClientRect().width / card.offsetWidth || 1,
    nb = number.getBoundingClientRect(),
    x0 = nb.left + nb.width / 2,
    y0 = nb.top + nb.height / 2,
    to = figures(number, x0, y0, q),
    from = finals.flatMap((e) => figures(e, x0, y0, q)),
    U = em / TYPE,
    big = [DUSK, IVORY, PINE].map((c) => paintCrate(U, k, c)),
    label = paintLabel(U, k),
    n = to.length,
    crates = to.map((_, i) => big[(((n - 1 - i) % 3) + 3) % 3]),
    // The middle of a digit is 1.5 below that of its label.
    // A crate's own origin is its foot, that far below the middle of its digit.
    rest = to.map((d) => ({ x: d.x - 0.2 * U, y: d.y + LOW * U, z: 1 }));
  f.cv.rig = { f, crates, label, rest };
  number.animate([{ opacity: 0 }, { opacity: 0 }], ms);
  if (!rv || from.length !== n) {
    drawCrates(g, crates, label, rest);
    return;
  }
  rv.out = performance.now();
  const u = rv.u,
    small = u / U,
    rim = from[0].y + RIM * u,
    paintDigit = (ch, x, y, size, a) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.font = `800 ${size}px Manrope, sans-serif`;
      g.textAlign = "center";
      const m = g.measureText(ch);
      g.fillStyle = INK;
      g.fillText(
        ch,
        0,
        (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
      );
      g.restore();
    };
  frames(f.cv, ms, (t) => {
    f.wipe();
    const since = performance.now() - rv.out,
      list = rest.map((r, i) => {
        const t0 = 250 + (n - 1 - i) * 55,
          p =
            easeInOut(span(t, t0, t0 + 430)) * 0.5 +
            0.5 * span(t, t0, t0 + 430),
          rolled = rv.roll(Math.min(since, t0 + 40)),
          sx = from[i].x - 0.2 * u + rolled,
          sy = from[i].y + LOW * u,
          // Landed, the row gives a little and comes to rest.
          land = span(t, t0 + 430, t0 + 640),
          give = Math.sin(Math.PI * land) * (1 - land) * 0.05,
          crouch = Math.sin(Math.PI * span(t, t0 - 90, t0 + 30)) * 3 * u;
        return {
          x: lerp(sx, r.x, p),
          y:
            lerp(sy, r.y, p) -
            Math.sin(Math.PI * p) * em * 0.62 +
            crouch +
            give * em,
          z: lerp(small, 1, smooth(p)) * (1 + Math.sin(Math.PI * p) * 0.07),
          a: Math.sin(Math.PI * 2 * p) * (i % 2 ? 0.1 : -0.1),
          p,
        };
      });
    // While a crate stands in its wagon the rim hides its foot.
    list.forEach((c, i) => {
      if (c.p > 0.12) return;
      g.save();
      g.beginPath();
      g.rect(-9999, -9999, 19998, 9999 + rim);
      g.clip();
      putAt(g, rv.crates[i], c.x, c.y, { a: c.a, sx: c.z / small });
      g.restore();
    });
    const loose = list.filter((c) => c.p > 0.12);
    drawCrates(
      g,
      crates.filter((_, i) => list[i].p > 0.12),
      label,
      loose,
    );
    if (t < ms)
      list.forEach((c, i) => {
        const s = c.z * U,
          up = LOW * s;
        paintDigit(
          to[i].ch,
          c.x + 0.2 * s + Math.sin(c.a) * up,
          c.y - Math.cos(c.a) * up,
          TYPE * s,
          c.a,
        );
      });
  });
}
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.62 }, { opacity: 0 }],
    { duration: ms * 0.92, fill: "forwards" },
  );

/** The engine with its wheels and rods, in units u: draw(g, x), its rail at y = 0. */
function locomotive(u, k) {
  const body = paintEngine(u, k),
    wheel = paintWheel(20, u, k, 8, WINE),
    small = paintWheel(12.5, u, k, 6, WINE);
  return (g, X) => {
    const turn = X / (20 * u),
      px = Math.cos(turn) * 10 * u,
      py = Math.sin(turn) * 10 * u,
      wy = -20 * u;
    put(g, body, 0, 0);
    putAt(g, small, 58 * u, -12.5 * u, { a: X / (12.5 * u) });
    for (const x of [-60, -8]) putAt(g, wheel, x * u, wy, { a: turn });
    g.lineCap = "round";
    for (const [col, w] of [
      ["#20160c", 6],
      ["#b5ad9a", 3.4],
      ["#f3efe2", 1.2],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w * u;
      g.beginPath();
      g.moveTo(-60 * u + px, wy + py);
      g.lineTo(-8 * u + px, wy + py);
      g.lineTo(26 * u + px, -24 * u);
      g.lineTo(34 * u, -24 * u);
      g.stroke();
    }
    for (const x of [-60, -8]) ball(g, x * u + px, wy + py, 2.8 * u);
  };
}

const RUN = 820; // the engine is through
async function color({ card, number, layer, band }) {
  // The card shows behind the cloud, with a soft edge; its mask reaches 1 em past it, for the
  // sprigs on its corners.
  const clear = (x) => {
    layer.style.maskImage = `linear-gradient(90deg,#000 calc(1em + ${x - SOFT}px),#0000 calc(1em + ${x}px))`;
  };
  layer.style.cssText +=
    ";mask-origin:border-box;mask-position:-1em -1em;mask-size:calc(100% + 2em) calc(100% + 2em);mask-repeat:no-repeat;mask-clip:no-clip";
  const SOFT = parseFloat(getComputedStyle(number).fontSize) * 0.42;
  clear(-SOFT * 9);
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig?.rest),
    f = old?.rig.f ?? field(card, number, { pad: REACH }),
    { g, w, h, em, k } = f,
    air = field(card, number, { pad: REACH, front: true, k: Math.min(1, k) }),
    u = em * 0.0118,
    rail = h / 2 + em * 0.3,
    loco = locomotive(u, k),
    from = -w / 2 - 2.6 * em,
    to = w / 2 + 3 * em,
    puffs = [0, 1, 2, 3].map(() => paintPuff(em * 0.3, 1)),
    tinted = puffs.map((p) =>
      pic(p.w, p.h, p.ox, p.oy, 1, (q) => {
        put(q, p, 0, 0);
        q.globalCompositeOperation = "source-atop";
        q.fillStyle = tone(band, 0.5, 0.3);
        q.fillRect(-p.ox, -p.oy, p.w, p.h);
      }),
    ),
    rest = old?.rig.rest,
    crate = () =>
      pic(
        w + em * 1.4,
        h + em * 1.4,
        w / 2 + em * 0.7,
        h / 2 + em * 0.7,
        k,
        (q) => drawCrates(q, old.rig.crates, old.rig.label, rest),
      ),
    row = rest && crate();
  const c = rest ? INK : "#fff4dc",
    ink = number.animate([{ color: c }, { color: c }], 9999);
  // The rails it comes on, fading at both ends.
  const track = pic(w + 5 * em, 16 * u, w / 2 + 2.5 * em, 2 * u, k, (q) => {
    const L = w + 5 * em;
    for (let x = -L / 2; x < L / 2; x += 26 * u) {
      box(q, x, 3 * u, 13 * u, 7 * u, u);
      wood(q, x, 3 * u, 13 * u, 7 * u, [
        "#2b1a10",
        "#553822",
        "#7f5a3a",
        "#a57d55",
      ]);
    }
    q.fillStyle = lin(q, 0, 0, 0, 4 * u, [
      [0, "#f6eed6"],
      [0.4, "#b8a57c"],
      [1, "#2c2214"],
    ]);
    q.fillRect(-L / 2, 0, L, 4 * u);
    q.globalCompositeOperation = "destination-in";
    q.fillStyle = lin(q, -L / 2, 0, L / 2, 0, [
      [0.03, "rgba(0,0,0,0)"],
      [0.3, "#000"],
      [0.7, "#000"],
      [0.97, "rgba(0,0,0,0)"],
    ]);
    q.fillRect(-L, -20 * u, L * 2, 60 * u);
  });
  const steam = [];
  const puff = (x, y, vx, vy, s, life, o, hot) =>
    steam.push({
      x,
      y,
      vx,
      vy,
      s,
      life,
      o,
      a: rnd(0, TAU),
      age: 0,
      img: (hot ? tinted : puffs)[Math.floor(rnd(0, 4))],
    });
  let left = 0;
  const END = 1330;
  await frames(f.cv, END, (t, dt, sec) => {
    f.wipe();
    air.wipe();
    const p = span(t, 0, RUN),
      x = lerp(from, to, p + 0.06 * Math.sin(p * TAU)),
      // The cloud's back edge: behind it the card is clear.
      edge = lerp(
        -w / 2 - 0.4 * em,
        w / 2 + 1.1 * em,
        span(x, -w / 2 + 0.75 * em, w / 2 + 2.1 * em),
      );
    const lit =
      smooth(span(t, 0, 130)) * (1 - smooth(span(t, RUN - 40, RUN + 260)));
    putAt(g, track, 0, rail, { o: lit });
    if (p < 1) {
      g.save();
      g.translate(x, rail + Math.sin(t / 26) * 0.6);
      loco(g, x);
      g.restore();
    }
    // The crate goes where the card already covers it.
    if (row && edge < w / 2 + em) {
      // In upright strips, each on whole pixels: solid ahead, fading into the cloud.
      const wide = row.cv.width,
        tall = row.cv.height,
        px = (x) => Math.round((x + row.ox) * k),
        a0 = px(edge - SOFT * 1.7),
        a1 = px(edge - SOFT * 0.7),
        by = Math.max(1, Math.round((a1 - a0) / 32));
      const strip = (from, to) => {
        const l = Math.max(0, from),
          n = Math.min(wide, to) - l;
        if (n > 0)
          g.drawImage(
            row.cv,
            l,
            0,
            n,
            tall,
            l / k - row.ox,
            -row.oy,
            n / k,
            tall / k,
          );
      };
      for (let x = a0; x < a1; x += by) {
        g.globalAlpha = clamp((x + by / 2 - a0) / (a1 - a0), 0, 1);
        strip(x, Math.min(a1, x + by));
      }
      g.globalAlpha = 1;
      strip(a1, wide);
    }
    clear(w / 2 + edge);

    const a = air.g;
    if (p > 0.03 && p < 1)
      for (left += dt; left > 0; left -= 11) {
        const cx = x + 53 * u,
          top = rail - 134 * u;
        // From the chimney, thrown back over the card, and from the cylinders below.
        puff(
          cx,
          top + rnd(0, 0.25) * em,
          -rnd(1, 3.4) * em,
          rnd(-1.4, 1) * em,
          rnd(0.65, 1.05),
          rnd(430, 700),
          0.95,
        );
        // Thickest where the crate gives way to the card, and soon gone behind that.
        if (edge > -w / 2 - 0.3 * em && edge < w / 2 + 0.6 * em)
          for (let i = 0; i < 2; i++)
            puff(
              edge - SOFT / 2 + rnd(-0.12, 0.26) * em,
              rnd(-0.62, 0.66) * h,
              rnd(0.2, 1.6) * em,
              -rnd(0, 0.6) * em,
              rnd(0.75, 1.1),
              rnd(230, 360),
              1,
              Math.random() < 0.4,
            );
        if (Math.random() < 0.5)
          puff(
            x + 44 * u,
            rail - 12 * u,
            rnd(-2, 0.6) * em,
            -rnd(0, 0.5) * em,
            rnd(0.5, 0.8),
            rnd(300, 560),
            0.8,
          );
      }
    for (const q of steam) {
      if ((q.age += dt) > q.life) continue;
      const v = q.age / q.life,
        drag = Math.exp(-2.6 * sec);
      q.vx *= drag;
      q.vy = q.vy * drag - 0.5 * em * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      putAt(a, q.img, q.x, q.y, {
        a: q.a + v * 0.7,
        sx: q.s * (0.45 + 0.9 * easeOut(v)),
        o: q.o * Math.min(1, v * 7) * (1 - v) ** 0.9,
      });
    }
  });
  layer.style.maskImage = "none";
  ink?.cancel();
  f.cv.remove();
  air.cv.remove();
}

/** A present, s wide, in paper of the colour c with a ribbon r. */
const paintGift = (s, c, r, k) =>
  pic(s * 1.3, s * 1.5, s * 0.65, s * 0.9, k, (g) => {
    const a = s / 2;
    box(g, -a, -a * 0.8, s, s * 0.9, s * 0.05);
    g.fillStyle = lin(g, -a, 0, a, a, [
      [0, c[0]],
      [0.5, c[1]],
      [1, c[2]],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = "rgba(255,248,226,.35)";
    for (const [x, y] of [
      [-0.3, -0.12],
      [0.3, 0.3],
      [-0.28, 0.32],
      [0.3, -0.14],
    ])
      snowflake(g, x * s, y * s, s * 0.09);
    g.restore();
    g.fillStyle = "rgba(20,10,4,.28)";
    g.fillRect(-a, -a * 0.8 + s * 0.2, s, s * 0.03);
    g.fillStyle = c[0];
    box(g, -a * 1.06, -a * 0.86, s * 1.06, s * 0.22, s * 0.04);
    g.fill();
    g.fillStyle = lin(g, -s * 0.08, 0, s * 0.08, 0, [
      [0, r[0]],
      [1, r[1]],
    ]);
    g.fillRect(-s * 0.08, -a * 0.86, s * 0.16, s * 0.96);
    bow(g, 0, -a * 0.86, s * 0.34, r);
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    u = H * 0.00142,
    loco = locomotive(u, k),
    tubs = [WINE, DUSK, PINE].map((c) => paintWagon(u, k, c)),
    truck = paintWheel(15, u, k, 6, WINE),
    paints = [
      ...bands.map((b) => [tone(b, 0.35, 1), b, tone(b, -0.45, 1)]),
      DUSK,
      IVORY,
      PINE,
    ],
    gifts = paints.map((c) =>
      paintGift(58 * u, c, c === IVORY ? WINE : IVORY, k),
    ),
    puffs = [0, 1, 2].map(() => paintPuff(20 * u, 1));
  // The loop, seen from a little above: far side over the cards, near side under them.
  const low = Math.max(...cards.map((c) => c.y + c.h / 2)),
    cx = W / 2,
    yb = Math.max(H * 0.9, Math.min(low + 145 * u, H * 0.965)),
    yt = H * 0.225,
    cy = (yb + yt) / 2,
    ry = (yb - yt) / 2,
    rx = W * 0.445,
    // A little squarer than an oval, so the trains turn quickly at the ends.
    sq = (v) => Math.sign(v) * Math.abs(v) ** 0.78,
    at = (a) => {
      const s = Math.sin(a);
      return {
        x: cx + rx * sq(Math.cos(a)),
        y: cy + ry * sq(s),
        z: 0.8 + 0.2 * s,
      };
    };
  const track = pic(W, H, 0, 0, Math.min(k, 1.5), (q) => {
    const N = 104,
      rails = (d) => {
        q.beginPath();
        for (let i = 0; i <= 160; i++) {
          const p = at((i / 160) * TAU);
          q.lineTo(
            cx + (p.x - cx) * (1 + (d * u) / rx),
            p.y + d * u * 0.42 * Math.sin((i / 160) * TAU),
          );
        }
        q.closePath();
      };
    q.lineCap = "round";
    for (const [w, c, dy] of [
      [6, "rgba(3,18,14,.4)", 3],
      [5, "#553822", 0],
      [2, "#9a7450", -1.2],
    ]) {
      q.strokeStyle = c;
      q.lineWidth = w * u;
      q.beginPath();
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU,
          p = at(a),
          dx = Math.cos(a) * 13 * u,
          d = Math.sin(a) * 7 * u + 1.5 * u;
        q.moveTo(p.x - dx, p.y - d + dy * u);
        q.lineTo(p.x + dx, p.y + d + dy * u);
      }
      q.stroke();
    }
    for (const d of [-8, 8])
      for (const [w, c, dy] of [
        [3.4, "#2c2214", 1],
        [2.2, "#b8a57c", 0],
        [0.8, "#fff6dc", -0.7],
      ]) {
        q.save();
        q.translate(0, dy * u);
        rails(d);
        q.strokeStyle = c;
        q.lineWidth = w * u;
        q.stroke();
        q.restore();
      }
  });
  const steam = [],
    rings = [],
    loose = [],
    trains = [0, 1].map((i) => ({
      a0: TAU * (0.02 + i * 0.5),
      chuff: i * 60,
      ring: 140 + i * 130,
      drop: 260 + i * 120,
    }));
  const LAP = 3400;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    // The track is laid from the front round both sides.
    const laid = easeOut(span(t, 0, 340)),
      ease = easeOut(span(t, 0, 420));
    g.save();
    if (laid < 1) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, W, TAU / 4 - laid * Math.PI, TAU / 4 + laid * Math.PI);
      g.clip();
    }
    g.globalAlpha = out;
    put(g, track, 0, 0);
    g.restore();
    const show = [];
    for (const q of trains) {
      const a = q.a0 - (t / LAP) * TAU - 0.25 * easeOut(span(t, 0, 600)),
        // Spaced along the track, not round the clock.
        gap = 0.235;
      for (let i = 0; i < 4; i++) {
        let b = a;
        for (let j = 0; j < i; j++) {
          const p = at(b),
            r = at(b + 0.02),
            step = Math.hypot(r.x - p.x, (r.y - p.y) * 1.5) / 0.02;
          b += clamp(((j ? 116 : 150) * u * p.z) / step, 0.05, gap * 1.6);
        }
        show.push({ q, i, b, ...at(b) });
      }
    }
    show.sort((a, b) => a.y - b.y);
    for (const c of show) {
      const s = Math.sin(c.b),
        turn = Math.sign(s || 1) * clamp(Math.abs(s) * 2.2, 0.3, 1),
        size = c.z * ease,
        far = c.b * rx;
      g.save();
      g.globalAlpha = out * Math.min(1, ease * 2);
      g.translate(c.x, c.y);
      g.fillStyle = "rgba(3,18,14,.32)";
      disc(g, 0, 3 * u, 62 * u * size * Math.abs(turn), 7 * u);
      g.fill();
      g.scale(size * turn, size);
      if (!c.i) loco(g, -far);
      else {
        const gift = gifts[(c.i + (c.q === trains[0] ? 0 : 1)) % gifts.length];
        putAt(g, gift, 0, -66 * u + Math.sin(t / 60 + c.i) * 1.2 * u, {
          sx: 1.12,
        });
        put(g, tubs[c.i % 3], 0, 0);
        for (const x of [-31, 31])
          putAt(g, truck, x * u, -15 * u, { a: -far / (15 * u) });
      }
      g.restore();
      if (c.i) {
        if (c.i === 2 && t > c.q.drop && t < 1500) {
          c.q.drop += 165;
          loose.push({
            x: c.x,
            y: c.y - 80 * u * size,
            vx: (c.x - cx) * 0.35 + rnd(-0.08, 0.08) * W,
            vy: -H * rnd(0.55, 0.85),
            a: rnd(-0.4, 0.4),
            va: rnd(-5, 5),
            s: rnd(0.7, 1) * size,
            img: gifts[loose.length % gifts.length],
          });
        }
        continue;
      }
      const px = c.x + 53 * u * size * turn,
        py = c.y - 134 * u * size;
      if (t > c.q.chuff && out > 0.5) {
        c.q.chuff += 46;
        steam.push({
          x: px,
          y: py,
          vx: rnd(-20, 20) * u,
          vy: -rnd(40, 90) * u,
          s: rnd(0.5, 0.85) * size,
          age: 0,
          life: rnd(420, 700),
          a: rnd(0, TAU),
          i: steam.length % 3,
        });
      }
      if (t > c.q.ring && out > 0.6) {
        c.q.ring += 270;
        rings.push({ x: px, y: py, vx: rnd(-14, 14) * u, s: size, age: 0 });
      }
    }
    for (const q of steam) {
      if ((q.age += dt) > q.life) continue;
      const v = q.age / q.life;
      q.x += q.vx * sec;
      q.y += q.vy * sec * (1 - v * 0.5);
      putAt(g, puffs[q.i], q.x, q.y, {
        a: q.a + v,
        sx: q.s * (0.4 + 1.1 * easeOut(v)),
        o: 0.75 * Math.min(1, v * 8) * (1 - v) * out,
      });
    }
    // Rings of steam, wider as they rise.
    g.lineCap = "round";
    for (const q of rings) {
      if ((q.age += dt) > 950) continue;
      const v = q.age / 950,
        r = (9 + 34 * easeOut(v)) * u * q.s,
        y = q.y - 150 * u * easeOut(v),
        x = q.x + q.vx * v;
      for (const [w, c, d] of [
        [0.62, "rgba(214,230,224,.32)", 0.1],
        [0.36, "rgba(250,250,242,.6)", 0],
        [0.12, "rgba(255,255,255,.85)", -0.12],
      ]) {
        g.globalAlpha = Math.min(1, v * 7) * (1 - v) ** 0.8 * out;
        g.strokeStyle = c;
        g.lineWidth = r * w * (1 - v * 0.45);
        disc(g, x, y + d * r, r, r * 0.42);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    for (const q of loose) {
      q.vy += H * 1.75 * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      q.a += q.va * sec;
      putAt(g, q.img, q.x, q.y, { a: q.a, sx: q.s, o: out });
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
