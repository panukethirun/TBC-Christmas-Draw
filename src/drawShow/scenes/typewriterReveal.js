// After the typewriter: the sheet is clicked up out of the machine, torn off against its
// steel fingers and comes to the centre with the number. For its colour the type bars strike
// it with stars, row after row, the sheet jumping back at the end of each, until the fresh
// ink of the stars runs together. The celebration is a row of round keys that type a
// greeting by themselves, with paper streamers full of printed stars.
import {
  clamp,
  easeInOut,
  easeOut,
  pick,
  put,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import {
  disc,
  easeBack,
  grain,
  INK,
  lerp,
  lin,
  pic,
  putAt,
  smooth,
  span,
} from "./kit.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
} from "./revealKit.js";
import { paintBar, paintKey } from "./typewriter.js";

const softShade = () =>
  pic(140, 140, 70, 70, 0.5, (q) => {
    q.filter = "blur(5px)";
    q.fillStyle = "rgba(3,20,15,.62)";
    q.fillRect(-50, -50, 100, 100);
  });

function carry(o) {
  const { card, number, finals, ms, x, y, kx, ky } = o,
    rv = finals[0].rv,
    f = field(card, number, { pad: { l: 0.55, r: 0.55, t: 0.55, b: 1.35 } }),
    { g, w, h, em, corner, k } = f,
    shade = softShade();
  // A sheet as the number stands on it when all is done, for the colour step.
  const rig = (f.cv.rig = { f, sheet: null });
  const U = rv ? rv.u / kx : 1,
    SW = rv ? rv.size.w * U : w,
    up = rv ? rv.size.digits * U : h / 2;
  // The torn edge, the same all the way.
  const rags = Array.from({ length: 74 }, (_, i) =>
    i % 7 === 3 ? rnd(-1, 1.5) : rnd(-0.7, 0.7),
  );
  rig.sheet = pic(SW, up * 2, SW / 2, up, k, (q) => {
    q.fillStyle = "#f8f2e1";
    q.fillRect(-SW / 2, -up, SW, up * 2);
    if (rv) {
      q.beginPath();
      q.rect(-SW / 2, -up, SW, up * 2);
      q.clip();
      putAt(q, rv.paper, 0, -up, { sx: U });
      putAt(q, rv.heading, 0, -up + rv.size.heading * U, { sx: U });
    }
  });
  if (!rv) {
    cardPath(g, w, h, corner);
    g.clip();
    put(g, rig.sheet, 0, 0);
    return;
  }
  rv.out = performance.now();
  const { TORN } = rv,
    sy = ky / kx,
    from = kx;
  // Up by clicks with the roller, off with a jerk, then over to the centre.
  const pose = (t) => {
    const go = span(t, TORN, ms * 0.94),
      p = easeInOut(go) * 0.65 + 0.35 * smooth(go),
      jerk = Math.sin(Math.PI * span(t, TORN - 50, TORN + 170)),
      z = lerp(from, 1, p) * (1 + 0.13 * Math.sin(Math.PI * smooth(go)));
    return {
      x: x * (1 - p),
      y:
        (y - rv.pull(t) * rv.u) * (1 - p) -
        jerk * em * 0.12 +
        Math.sin(Math.PI * span(t, ms * 0.8, ms)) * em * 0.02,
      a: jerk * -3.2 + Math.sin(Math.PI * go) * 2.2,
      z,
    };
  };
  card.animate(
    Array.from({ length: 81 }, (_, i) => {
      const q = pose((i / 80) * ms);
      return {
        transform: `translate(${q.x}px, ${q.y}px) rotate(${q.a}deg) scale(${q.z}, ${q.z * sy ** (1 - i / 80)})`,
      };
    }),
    { duration: ms },
  );
  // Where the ink took badly fades as it dries.
  const wet = field(card, number, { pad: 0, front: true });
  rv.thin.forEach((s, i) =>
    putAt(wet.g, s, (i - (rv.thin.length - 1) / 2) * em * 0.635, 0, { sx: U }),
  );
  wet.cv.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 300,
    fill: "forwards",
  }).onfinish = () => wet.cv.remove();

  frames(f.cv, ms, (t) => {
    f.wipe();
    const since = performance.now() - rv.out,
      trim = smooth(span(t, ms * 0.6, ms * 0.95)),
      rip = span(since, TORN - 90, TORN),
      half = lerp(SW / 2, w / 2, trim),
      top = -lerp(up, h / 2, trim),
      low = lerp((rv.edge + rv.pull(since)) * U, h / 2, trim),
      rag = em * 0.016 * (1 - trim),
      lift = smooth(span(t, TORN - 30, TORN + 200)) * (1 - 0.6 * trim);
    if (since > TORN - 30)
      putAt(g, shade, lift * em * 0.03, (top + low) / 2 + lift * em * 0.11, {
        sx: (half * 2) / 100,
        sy: (low - top) / 100,
        o: 0.85 * lift,
      });
    g.save();
    const r = corner * trim;
    g.beginPath();
    g.moveTo(-half, top + r);
    g.quadraticCurveTo(-half, top, -half + r, top);
    g.lineTo(half - r, top);
    g.quadraticCurveTo(half, top, half, top + r);
    g.lineTo(half, low - r);
    // The tear runs from left to right.
    g.quadraticCurveTo(half, low, half - r, low);
    for (let i = rags.length - 2; i > 0; i--) {
      const u = i / (rags.length - 1),
        X = lerp(-half + r, half - r, u);
      g.lineTo(X, low + (u < rip ? rags[i] * rag : 0));
    }
    g.lineTo(-half + r, low);
    g.quadraticCurveTo(-half, low, -half, low - r);
    g.closePath();
    g.clip();
    g.drawImage(
      rig.sheet.cv,
      -half,
      top,
      half * 2,
      up * 2 * lerp(1, h / (up * 2), trim),
    );
    if (rip && trim < 1) {
      // The bare fibres along the tear.
      g.strokeStyle = `rgba(255,255,252,${0.9 * (1 - trim)})`;
      g.lineWidth = em * 0.022;
      g.beginPath();
      for (let i = 0; i < rags.length; i++) {
        const u = i / (rags.length - 1);
        if (u > rip) break;
        g.lineTo(lerp(-half, half, u), low + rags[i] * rag - em * 0.004);
      }
      g.stroke();
    }
    g.restore();
  });
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms * 0.92,
    fill: "forwards",
  });

const starPath = (g, r, inner = 0.48, a0 = 0) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = a0 + (i / 10) * TAU,
      q = i % 2 ? r * inner : r;
    g.lineTo(Math.sin(a) * q, -Math.cos(a) * q);
  }
  g.closePath();
};

const ROWS = 4,
  LINE = 178, // one row, with the sheet's way back
  BACK = 46,
  HOLD = 170, // it stands clear on the paper
  RUN = 330; // a star has run into its neighbours
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig?.sheet),
    f =
      old?.rig.f ??
      field(card, number, { pad: { l: 0.55, r: 0.55, t: 0.55, b: 1.35 } }),
    { g, w, h, em, corner, k } = f,
    shade = softShade(),
    ink = number.animate([{ color: INK }, { color: INK }], 9999);
  const sheetPic =
    old?.rig.sheet ??
    pic(w, h, w / 2, h / 2, k, (q) => {
      q.fillStyle = "#f8f2e1";
      q.fillRect(-w / 2, -h / 2, w, h);
    });
  const ch = h / ROWS,
    n = Math.round(w / (ch * 0.98)),
    cw = w / n,
    r = ch * 0.5,
    // As the type leaves it: solid, with paper showing where it struck unevenly.
    star = pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (q) => {
      starPath(q, r * 1.02);
      q.fillStyle = q.strokeStyle = band;
      q.lineJoin = "round";
      q.lineWidth = r * 0.14;
      q.fill();
      q.stroke();
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = lin(q, -r, -r, r, r, [
        [0, tone(band, -0.4, 0.16)],
        [1, tone(band, -0.4, 0.34)],
      ]);
      q.fillRect(-r * 2, -r * 2, r * 4, r * 4);
      for (let i = 0; i < 34; i++) {
        q.fillStyle = `rgba(251,246,232,${rnd(0.15, 0.55)})`;
        disc(q, rnd(-r, r), rnd(-r, r), rnd(0.4, 1.5));
        q.fill();
      }
    }),
    // And as it spreads: a wet blot, lighter than the type.
    blot = pic(200, 200, 100, 100, 1, (q) => {
      q.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * TAU,
          d = 90 + 5 * Math.sin(a * 5 + 1) + 4 * Math.sin(a * 9);
        q.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      q.fillStyle = band;
      q.fill();
    }),
    ground = pic(w, h, w / 2, h / 2, k, (q) => {
      q.fillStyle = band;
      q.fillRect(-w / 2, -h / 2, w, h);
      grain(q, -w / 2, -h / 2, w, h, 900, "rgba(50,20,6,.12)", "#ffffff24");
    });
  const hits = [];
  for (let i = 0; i < ROWS; i++)
    for (let j = 0; j < n; j++)
      hits.push({
        x: (j + 0.5 - n / 2) * cw,
        y: (i + 0.5 - ROWS / 2) * ch,
        t: 60 + i * LINE + ((j + 0.5) / n) * (LINE - BACK),
        a: rnd(-0.12, 0.12),
        hinge: rnd(-0.6, 0.6) * em,
      });
  // The bars come up from the well of a machine below the picture.
  const HINGE = h / 2 + em * 1.5,
    bars = Array.from({ length: ROWS }, (_, i) =>
      paintBar(HINGE - (i + 0.5 - ROWS / 2) * ch, r * 1.35, r * 1.5, k),
    );
  // With every stroke the sheet moves on a little; at the end of a row it is thrown back.
  const travelled = (t) => {
    const at = t - 60,
      i = Math.floor(at / LINE);
    if (at < 0 || i >= ROWS) return 0;
    const q = (at - i * LINE) / (LINE - BACK);
    return q < 1
      ? lerp(1, -1, q)
      : lerp(
          -1,
          i < ROWS - 1 ? 1 : 0,
          smooth((at - i * LINE - (LINE - BACK)) / BACK),
        );
  };
  const TYPED = 60 + ROWS * LINE,
    END = TYPED + 290;
  card.animate(
    Array.from({ length: 121 }, (_, i) => {
      const t = (i / 120) * TYPED;
      return {
        transform: `translate(${travelled(t) * em * 0.035 * smooth(clamp(t / 60, 0, 1))}px, ${Math.sin(t * 0.9) * em * 0.004}px)`,
      };
    }),
    TYPED,
  );
  let shown = null;
  await frames(f.cv, END, (t) => {
    f.wipe();
    putAt(g, shade, em * 0.01, em * 0.045, {
      sx: w / 100,
      sy: h / 100,
      o: 0.75,
    });
    g.save();
    cardPath(g, w, h, corner);
    g.clip();
    g.drawImage(sheetPic.cv, -w / 2, -h / 2, w, h);
    for (const q of hits) {
      const s = span(t, q.t + HOLD, q.t + HOLD + RUN);
      if (s > 0)
        putAt(g, blot, q.x, q.y, {
          a: q.a * 9,
          sx: (r * lerp(0.4, 1.62, easeOut(s))) / 90,
        });
    }
    for (const q of hits)
      if (t >= q.t)
        putAt(g, star, q.x, q.y, {
          a: q.a,
          sx: 1 + 0.16 * (1 - span(t, q.t, q.t + 70)),
          o: 1 - 0.75 * span(t, q.t + HOLD + 120, q.t + HOLD + RUN),
        });
    // All of it wet: one even ground.
    const even = smooth(span(t, TYPED + 90, TYPED + 260));
    if (even) {
      g.globalAlpha = even;
      put(g, ground, 0, 0);
    }
    g.restore();
    // The type bars pass behind the figures, so the number can be read all the while.
    for (const [i, q] of hits.entries()) {
      const s =
        t < q.t
          ? span(t, q.t - 50, q.t) ** 1.6
          : 1 - smooth(span(t, q.t + 10, q.t + 62));
      if (s <= 0) continue;
      const bar = bars[Math.floor(i / n)],
        long = Math.hypot(q.x - q.hinge, HINGE - q.y),
        reach = HINGE - q.y,
        lift = lerp(-0.1, TAU / 4, s),
        near = (long / reach) * (1 + 0.2 * Math.cos(lift));
      putAt(g, bar, q.hinge, HINGE, {
        a: Math.atan2(q.x - q.hinge, HINGE - q.y),
        sx: near,
        sy: near * Math.max(0.05, Math.sin(Math.max(0, lift))),
        o: clamp(s * 5, 0, 1),
      });
    }
    if (t > TYPED + 150) shown ??= settle(layer, 200);
  });
  await (shown ?? settle(layer, 200));
  ink.cancel();
  f.cv.remove();
}

const WORDS = ["MERRY", "CHRISTMAS"];
function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    // The keys: a row right across the foot of the stage.
    letters = [...WORDS.join(" ")],
    step = Math.min(W / (letters.length + 1.2), H * 0.115),
    z = step / 45,
    faces = {};
  const keys = letters.flatMap((ch, i) => {
    if (ch === " ") return [];
    faces[ch] ??= paintKey(ch, z, k);
    const far = Math.abs(i - (letters.length - 1) / 2);
    return [
      {
        img: faces[ch],
        x: W / 2 + (i - (letters.length - 1) / 2) * step,
        y: H * 0.9 - far * far * H * 0.0007,
        t0: 20 + far * 26,
        // Two rounds of typing, left to right.
        taps: [430 + i * 42, 1130 + i * 34],
        i,
      },
    ];
  });
  // Paper streamers, cream with stars in the colours of the winners.
  const wide = H * 0.042,
    N = 78,
    SEG = H * 0.0125,
    ribbons = Array.from({ length: 15 }, (_, i) => {
      const from = i % 2 ? 1 : 0,
        low = i < 8;
      return {
        x: low ? W * lerp(0.03, 0.97, i / 7) : W * (from ? 1.02 : -0.02),
        y: low ? H * 1.06 : H * rnd(0.25, 0.75),
        vx: low ? rnd(-0.16, 0.16) * W : (from ? -1 : 1) * rnd(0.3, 0.5) * W,
        vy: low ? -rnd(1.5, 2.05) * H : -rnd(0.6, 1.1) * H,
        t0: (low ? 40 : 260) + (i % 8) * 80,
        turn: rnd(0.27, 0.36) * pick([-1, 1]),
        ph: rnd(0, TAU),
        r: rnd(0.026, 0.04) * H,
        long: Math.round(rnd(0.7, 1) * N),
        ink: bands[i % bands.length],
        back: [0.35, 0.2, 0.08, 0].map((d) =>
          tone(bands[i % bands.length], -d),
        ),
      };
    }),
    // Cream paper, darker where it turns away.
    PAPER = ["#cbbb94", "#e0d3b0", "#f1e8cf", "#fbf6e8"];
  const G = H * 1.25,
    path = (q, s) => {
      // Thrown up, slowed by the air, then sinking.
      const d = (1 - Math.exp(-1.7 * s)) / 1.7;
      return [q.x + q.vx * d, q.y + q.vy * d + (G * (s - d)) / 1.7];
    };
  // While they fade the streamers are drawn by themselves, so that they do so as a whole.
  const loops = sheet(W, H, Math.min(k, 1.5));
  const sparks = [];
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const L = out < 1 ? loops.g : g;
    if (out < 1) L.clearRect(0, 0, W, H);
    for (const q of ribbons) {
      const s = (t - q.t0) / 1000;
      if (s <= 0) continue;
      // Back along the way it flew, a step of the same length each time, wound round it.
      const pts = [];
      let at = s,
        [x, y] = path(q, s),
        left = 0;
      while (pts.length <= q.long && at > 0) {
        at -= 0.012;
        const [x1, y1] = path(q, Math.max(0, at)),
          d = Math.hypot(x1 - x, y1 - y) || 0.01,
          tx = (x1 - x) / d,
          ty = (y1 - y) / d;
        for (; left < d && pts.length <= q.long; left += SEG) {
          const j = pts.length,
            a = q.ph + j * q.turn + s * 3.4,
            open = Math.min(1, j / 8) * q.r;
          pts.push({
            x: x + tx * left - ty * Math.cos(a) * open,
            y: y + ty * left + tx * Math.cos(a) * open,
            tx: (tx * wide) / 2,
            ty: (ty * wide) / 2,
            c: Math.sin(a) * Math.sign(q.turn),
          });
        }
        left -= d;
        [x, y] = [x1, y1];
      }
      // The far half of every turn first, its back in the colour of the ink.
      const tint = (p) => Math.min(3, Math.floor(Math.abs(p.c) * 4));
      L.lineWidth = 0.8;
      for (const near of [false, true])
        for (let j = 0; j + 1 < pts.length;) {
          // As many steps at once as have the same colour.
          const from = j,
            shade = tint(pts[j]);
          do j++;
          while (
            j + 1 < pts.length &&
            pts[j].c > 0 === pts[from].c > 0 &&
            tint(pts[j]) === shade
          );
          if (pts[from].c > 0 !== near) continue;
          L.beginPath();
          for (let i = from; i <= j; i++)
            L.lineTo(pts[i].x - pts[i].tx, pts[i].y - pts[i].ty);
          for (let i = j; i >= from; i--)
            L.lineTo(pts[i].x + pts[i].tx, pts[i].y + pts[i].ty);
          L.closePath();
          L.fillStyle = L.strokeStyle = (near ? PAPER : q.back)[shade];
          L.fill();
          L.stroke();
        }
      for (let j = 2; j + 1 < pts.length; j++) {
        const a = pts[j];
        if (a.c < 0.55 || j % 3) continue;
        L.save();
        L.translate(a.x, a.y);
        L.rotate(q.ph + j);
        starPath(L, wide * 0.27);
        L.fillStyle = q.ink;
        L.fill();
        L.restore();
      }
    }
    g.globalAlpha = out;
    if (out < 1) g.drawImage(loops.cv, 0, 0, W, H);
    // The keys spring up, then go down one after another; each lets a few stars fly.
    for (const q of keys) {
      const come = span(t, q.t0, q.t0 + 340);
      if (!come) continue;
      let down = 0;
      for (const [j, at] of q.taps.entries()) {
        const s = t - at;
        down = Math.max(
          down,
          s < 0 ? span(s, -60, 0) ** 2 : 1 - easeBack(span(s, 20, 240)),
        );
        if (s >= 0 && !(q.done > j)) {
          q.done = j + 1;
          for (let i = 0; i < 4; i++)
            sparks.push({
              x: q.x,
              y: q.y - step * 0.4,
              vx: rnd(-0.16, 0.16) * W,
              vy: -rnd(0.55, 1.15) * H,
              r: rnd(0.009, 0.019) * H,
              a: rnd(0, TAU),
              va: rnd(-7, 7),
              c: [
                bands[q.i % bands.length],
                "#f1d79a",
                "#fff6dd",
                tone(bands[0], 0.35),
              ][i],
              age: 0,
              life: rnd(700, 1050),
            });
        }
      }
      const sink = (1 - smooth(clamp(out * 1.3, 0, 1))) * H * 0.22,
        y = q.y + (1 - easeBack(come)) * H * 0.26 + down * step * 0.2 + sink;
      g.globalAlpha = 1;
      // Its lever and the shade under it.
      g.fillStyle = lin(g, q.x - step * 0.07, 0, q.x + step * 0.07, 0, [
        [0, "#4c5553"],
        [0.4, "#e3eae5"],
        [1, "#3c4543"],
      ]);
      g.fillRect(q.x - step * 0.06, y, step * 0.12, H - y + 4);
      g.fillStyle = "rgba(3,18,14,.4)";
      disc(
        g,
        q.x + step * 0.05,
        y + step * (0.22 - down * 0.12),
        step * 0.44,
        step * 0.36,
      );
      g.fill();
      // The brass cup it sits in.
      g.fillStyle = "#6a4d1f";
      disc(g, q.x, y + step * 0.07, step * 0.455, step * 0.45);
      g.fill();
      putAt(g, q.img, q.x, y, { sx: z * (1 - down * 0.04) });
    }
    for (const q of sparks) {
      if ((q.age += dt) > q.life) continue;
      const drag = Math.exp(-1.5 * sec);
      q.vx *= drag;
      q.vy = q.vy * drag + H * 1.1 * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      g.save();
      g.globalAlpha = out * (1 - (q.age / q.life) ** 3);
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.va * q.age) / 1000);
      starPath(g, q.r);
      g.fillStyle = q.c;
      g.fill();
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
