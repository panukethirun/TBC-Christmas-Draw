// The elves' toy workshop for 2 to 5 numbers. Bare wooden toys roll out of the toy machine and
// stop at an elf each. The elves paint them, and one after another take the mallet and knock
// the figures of the number on; a toy that is ready is wound up and comes to life.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  put,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import {
  CREAM,
  easeBack,
  groundShadow,
  layer,
  lerp,
  number,
  play,
  putAt,
  smooth,
  span,
} from "./kit.js";
import {
  BRUSH,
  drawArm,
  drawElf,
  ELVES,
  FACE,
  MACHINE,
  MALLET,
  paintBench,
  paintBrush,
  paintCog,
  paintKey,
  paintMachine,
  paintMallet,
  paintParts,
  PAINTS,
  paintToy,
  TOY_KINDS,
} from "./toyArt.js";

// The way of the brush over a toy: across and back, lower each time.
const SWEEP = [
  [-1.15, -1.95],
  [1.15, -1.75],
  [-1.15, -1.2],
  [1.15, -0.95],
  [-1.15, -0.45],
  [1.15, -0.15],
];
const sweepAt = (q) => {
  const f = clamp(q, 0, 1) * (SWEEP.length - 1),
    i = Math.min(SWEEP.length - 2, Math.floor(f)),
    v = smooth(f - i);
  return [
    lerp(SWEEP[i][0], SWEEP[i + 1][0], v),
    lerp(SWEEP[i][1], SWEEP[i + 1][1], v),
  ];
};
const UP = -0.95, // the angle of the mallet when it is lifted
  DOWN = -3.2, // and on the figure, its handle pointing left
  REST = [0.78, -1.5]; // the right hand between two jobs

export async function scene(c) {
  const { W, H, D, n, texts, len } = c;
  const { root, k, still, live } = layer(c);
  // Timed for a 5 s show; a screen that opens late plays it faster.
  const pace = Math.min(1, D / 5000),
    u = Math.min((W * 0.87) / (n * 2.32), (H * 0.94) / 3.75),
    place = Math.min(2.95 * u, (W * 0.87) / n),
    // A full row leaves some room to the machine.
    mid = W / 2 + (n > 3 ? W * 0.03 : 0),
    belt = Math.min(H - 0.58 * u, H * 0.6 + 1.7 * u),
    size = u * 0.94 * Math.min(1, 3 / len),
    doorX = mid - (n * place) / 2 - 0.02 * u;
  paintBench(still().g, W, H, belt, u);
  const far = live(),
    g = far.g;

  const looks = mixUp(ELVES.map((look, own) => ({ look, own }))),
    kinds = mixUp([...TOY_KINDS]),
    order = mixUp(texts.map((_, i) => i)),
    ends = n > 2 ? c.seq(0.55, 0.87) : c.seq(0.58, 0.82),
    beat = Math.min(250, 720 / len) * pace, // between two blows
    mallet = paintMallet(u, k),
    key = paintKey(u, k),
    shade = groundShadow(1.1 * u, 0.12 * u, k, 0.75),
    machine = paintMachine(u, k),
    cogA = paintCog(0.27 * u, 9, k),
    cogB = paintCog(0.17 * u, 7, k),
    cog = paintCog(0.19 * u, 10, k),
    // Where the hats leave room, parts go by on a line overhead.
    line = H * 0.115,
    room = belt - 3.3 * u - line,
    hung = Math.min(room, H * 0.2),
    parts = hung > H * 0.11 ? mixUp(paintParts(hung, k)) : null;

  const spots = texts.map((text, i) => {
    const x = mid + (i - (n - 1) / 2) * place,
      { look, own } = looks[i],
      // Never the colour the elf behind it wears.
      paint = PAINTS[(own + 1) % PAINTS.length],
      second = PAINTS[(own + 3) % PAINTS.length],
      num = number(
        c,
        root,
        x,
        belt + FACE * u,
        size,
        `color:${CREAM};text-shadow:0 .022em 0 #cdb789,0 .042em 0 #93794a,0 .075em .06em #0009;padding:0`,
      ),
      figures = [...text].map((d) => {
        const s = document.createElement("span");
        s.textContent = d;
        s.style.cssText = "display:inline-block;opacity:0";
        num.append(s);
        return s;
      }),
      half = num.offsetWidth / 2,
      rank = order.indexOf(i),
      last = ends[rank];
    num.rv = { left: 0 };
    c.final(i, num, { reveal: "toys" });
    return {
      x,
      num,
      text,
      look,
      paint,
      figures,
      xs: figures.map((s) => (s.offsetLeft + s.offsetWidth / 2 - half) / u),
      tips: figures.map(() => rnd(0.12, 0.26) * (Math.random() < 0.5 ? -1 : 1)),
      hits: figures.map((_, j) => last - (len - 1 - j) * beat),
      last,
      done: 0,
      bare: paintToy(u, k, kinds[i]),
      toy: paintToy(u, k, kinds[i], paint, second),
      brush: paintBrush(u, k, paint),
      mask: sheet(2.5 * u, 2.3 * u, k * 0.5),
      wet: sheet(2.5 * u, 2.3 * u, k),
      swept: 0,
      brushFrom: (1250 + rank * 110) * pace,
      brushTo: (1890 + rank * 110) * pace,
      rise: (60 + i * 75) * pace,
      ph: rnd(0, TAU),
      hit: -1e4,
      whole: false,
      y: 0,
      gone: 0,
    };
  });
  const near = live(),
    f = near.g,
    bits = flying(f, H);

  // How far the toys come: all of them wait in the machine at first.
  const run = mid + ((n - 1) / 2) * place - doorX + 1.3 * u,
    IN = [180 * pace, 1230 * pace];
  let steam = 0,
    before = 0;

  /** Moves the figures of a number to where they are at t. */
  const setFigures = (o, t) => {
    if (o.whole) return;
    if (t > o.last + 210 * pace) {
      // All of them are on and still: from here it is one plain number.
      o.whole = true;
      o.num.textContent = o.text;
      return;
    }
    o.figures.forEach((s, j) => {
      const q = span(t, o.hits[j] - 215 * pace, o.hits[j] - 75 * pace);
      if (!q) return;
      const v = easeOut(q),
        after = t - o.hits[j],
        flat = after < 0 ? 0 : easeBack(span(after, 0, 150 * pace));
      s.style.opacity = 1;
      s.style.transform = `translate(${(1 - v) * (-0.95 - o.xs[j]) * u}px,${(v - 1) * 0.75 * u}px) rotate(${o.tips[j] * (1 - flat)}rad) scale(${1.14 - 0.14 * flat})`;
    });
  };

  const elf = (o, t, leaving, busy) => {
    const up = easeBack(span(t, o.rise, o.rise + 430 * pace)),
      since = t - o.last,
      glad = span(since, 0, 130 * pace),
      hop = glad
        ? Math.abs(Math.sin(since / (120 * pace))) *
          Math.exp(-since / (900 * pace)) *
          0.17
        : 0,
      painting = t > o.brushFrom && t < o.brushTo,
      knock = t >= o.hit ? Math.exp(-(t - o.hit) / 70) : 0,
      [bx] = sweepAt(span(t, o.brushFrom, o.brushTo)),
      // The others look over at the one who is at work.
      watch = busy && busy !== o ? Math.sign(busy.x - o.x) : t < IN[1] ? -1 : 0,
      sway = painting
        ? bx * 0.07
        : 0.02 * Math.sin(t / 260 + o.ph) - knock * 0.03;
    o.gone = leaving ? smooth(span(leaving, 330, 640)) : 0;
    o.y = (1 - up) * 3.2 + o.gone * 3.3 - hop + knock * 0.05;
    g.save();
    g.translate(o.x, belt + o.y * u);
    g.rotate(sway * 0.5);
    g.scale(u, u);
    drawElf(g, o.look, {
      joy: glad,
      shut: (t + o.ph * 700) % 2300 < 110 || t - o.hit < 70,
      look: painting
        ? [bx, 0.8]
        : glad
          ? [0, 0]
          : [watch, busy === o ? 1 : 0.2],
      tilt: sway + watch * 0.06 * (1 - glad),
      swing: clamp(
        -sway * 5 + hop * 2 + 0.12 * Math.sin(t / 210 + o.ph) - knock * 0.5,
        -0.9,
        0.7,
      ),
    });
    g.restore();
  };

  /** The paint on a toy, as far as the brush has been. */
  const wetPaint = (o, q) => {
    const m = o.mask.g,
      s = o.wet;
    m.lineCap = m.lineJoin = "round";
    m.lineWidth = 0.74 * u;
    m.beginPath();
    for (let i = 0; i <= 12; i++) {
      const [px, py] = sweepAt(lerp(o.swept, q, i / 12));
      m.lineTo((px + 1.25) * u, (py + 2.15) * u);
    }
    m.stroke();
    o.swept = q;
    s.g.globalCompositeOperation = "source-over";
    s.g.clearRect(0, 0, s.w + 1, s.h + 1);
    s.g.drawImage(o.mask.cv, 0, 0, s.w, s.h);
    s.g.globalCompositeOperation = "source-in";
    s.g.drawImage(o.toy.cv, 0, 0, s.w, s.h);
    g.drawImage(s.cv, -o.toy.ox, -o.toy.oy, s.w, s.h);
  };

  const toy = (o, t, x, v) => {
    const since = t - o.hit,
      press = since >= 0 ? Math.exp(-since / 60) * 0.055 : 0,
      // Wound up, it rocks on its feet.
      wound = t - o.last,
      alive = span(wound, 260 * pace, 420 * pace),
      lean =
        clamp(-v * 0.045, -0.06, 0.06) + alive * 0.028 * Math.sin(wound / 62),
      jump = alive * Math.abs(Math.sin(wound / 124)) * 0.035 * u,
      q = span(t, o.brushFrom, o.brushTo);
    put(g, shade, x, belt + 0.06 * u);
    g.save();
    g.translate(x, belt + 0.07 * u - jump);
    g.rotate(lean);
    g.scale(1 + press, 1 - press);
    if (q === 1) {
      putAt(g, key, 0.96 * u, -0.72 * u, {
        sx: easeBack(span(t, o.brushTo, o.brushTo + 200 * pace)),
        sy: Math.cos(alive ? wound / 85 : 0.6),
      });
      put(g, o.toy, 0, 0);
    } else {
      put(g, o.bare, 0, 0);
      if (q > 0) wetPaint(o, q);
    }
    g.restore();
    if (!o.num.rv.left) {
      setFigures(o, t);
      o.num.style.transform = `translate(${x - o.x}px,${0.07 * u - jump}px) rotate(${lean}rad) scale(${1 + press},${1 - press})`;
    }
  };

  /** Where the hands of an elf are, and what the right one holds: [picture, angle, alpha]. */
  const hands = (o, t) => {
    const w = smooth(span(t, o.brushFrom - 240 * pace, o.brushFrom)),
      away = smooth(span(t, o.brushTo, o.brushTo + 170 * pace));
    let left = [-0.72, -1.32],
      right = REST;
    if (!w) return { left, right };
    if (away < 1) {
      const [px, py] = sweepAt(span(t, o.brushFrom, o.brushTo)),
        ang = 1.95 - px * 0.4,
        on = w * (1 - away);
      right = [
        lerp(REST[0], px - Math.cos(ang) * BRUSH, on),
        lerp(REST[1], py - Math.sin(ang) * BRUSH, on),
      ];
      return {
        left,
        right,
        tool: [
          o.brush,
          lerp(-0.9, ang, on),
          Math.min(1, w * 3, (1 - away) * 2),
        ],
      };
    }
    // The mallet: up, and down on each figure in turn.
    let ang = UP + 0.05 * Math.sin(t / 240 + o.ph);
    const j = o.hits.findIndex((h) => t < h + 60 * pace),
      since = t - o.last - 60 * pace;
    if (j >= 0 && t > o.hits[j] - beat * 1.1) {
      const h = o.hits[j],
        to = o.xs[j] + MALLET,
        from = j ? o.xs[j - 1] + MALLET : REST[0],
        over = smooth(span(t, h - beat * 0.9, h - 95 * pace)),
        down =
          span(t, h - 85 * pace, h) ** 2 *
          (1 - 0.35 * span(t, h + 15 * pace, h + 60 * pace));
      right = [lerp(from, to, over), lerp(REST[1] + 0.1, FACE - 0.1, down)];
      ang = lerp(UP - 0.25, DOWN, down);
    } else if (since > 0) {
      // Done: both arms go up.
      const glad = smooth(span(since, 0, 200 * pace)),
        wave = Math.sin(since / (95 * pace));
      right = [
        lerp(REST[0], 0.68 + 0.1 * wave, glad),
        lerp(REST[1], -2.4 + 0.06 * wave, glad),
      ];
      left = [
        lerp(-0.72, -0.8 + 0.1 * wave, glad),
        lerp(-1.32, -2.5 - 0.06 * wave, glad),
      ];
      ang = lerp(UP, -1.1 + 0.3 * wave, glad);
    }
    // The other hand brings the next figure, and is off before the blow.
    const m = o.hits.findIndex((h) => t < h);
    if (m >= 0) {
      const at = o.hits[m],
        v = easeOut(span(t, at - 215 * pace, at - 75 * pace)),
        off = span(t, at - 70 * pace, at - 5 * pace);
      if (v)
        left = [
          lerp(lerp(-0.95, o.xs[m], v) - 0.1, -0.8, off),
          lerp(FACE - 0.3 - (1 - v) * 0.75, -1.35, off),
        ];
    }
    return {
      left,
      right,
      tool: [
        mallet,
        ang,
        span(t, o.brushTo + 120 * pace, o.brushTo + 220 * pace),
      ],
    };
  };

  /** Chips and glints where a figure has been knocked on. */
  const struck = (o) => {
    const x = o.x + o.xs[o.done] * u,
      y = belt + (FACE - 0.05) * u,
      end = o.done === o.hits.length - 1;
    o.hit = o.hits[o.done++];
    bits.add({ k: "ring", x, y, r: 0.3 * u, c: "#fff2cf", life: 260 });
    for (let i = 0; i < (end ? 22 : 9); i++) {
      const a = rnd(0, TAU),
        s = rnd(1.2, end ? 4.6 : 3) * u,
        chip = i % 3;
      bits.add({
        k: chip ? "paper" : "glint",
        x: end ? o.x + rnd(-0.9, 0.9) * u : x,
        y: end ? y + rnd(-0.4, 0.2) * u : y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 1.2 * u,
        a,
        va: rnd(-6, 6),
        sp: rnd(3, 9),
        s: u * (chip ? rnd(0.015, 0.045) : rnd(0.08, 0.2)),
        c: ["#fff6dd", "#ecd6ae", o.paint[0]][chip],
        life: rnd(320, 680),
      });
    }
  };

  await play({ D, root, wait: c.wait }, (t, dt) => {
    far.begin(t, dt);
    near.begin(t, dt);
    const now = performance.now(),
      leaving = Math.max(
        0,
        ...spots.map((o) => (o.num.rv.left ? now - o.num.rv.left : 0)),
      ),
      // When the numbers are off, the belt takes the toys away.
      go = (leaving / 760) ** 2 * W * 0.95,
      come = easeInOut(span(t, ...IN)),
      moved = come * run + go,
      v = dt ? (moved - before) / dt : 0; // px a ms
    before = moved;
    const busy = spots.find((o) => t < o.last && t > o.hits[0] - 300 * pace);

    if (parts) {
      const gap = hung * 1.35,
        on = t * 0.00016 * H + go * 0.4,
        first = Math.ceil((on - gap) / gap),
        come = easeOut(span(t, 0, 420 * pace));
      g.save();
      g.translate(0, (come - 1) * (line + hung));
      g.fillStyle = "#6d5223";
      g.fillRect(0, line - 0.012 * H, W, 0.012 * H);
      g.fillStyle = "#cdb176";
      g.fillRect(0, line - 0.012 * H, W, 0.004 * H);
      for (let i = first; i * gap - on < W + gap; i++)
        putAt(g, parts[((i % 5) + 5) % 5], i * gap - on, line, {
          a: 0.07 * Math.sin(t / 330 + i * 1.7),
        });
      g.restore();
    }
    g.save();
    g.beginPath();
    g.rect(-9, -9, W + 18, belt + 10);
    g.clip();
    for (const o of spots) elf(o, t, leaving, busy);
    g.restore();

    // The belt.
    const slat = 0.3 * u;
    g.fillStyle = "#1a2422";
    g.fillRect(0, belt, W, 0.17 * u);
    g.fillStyle = "#3a4a45";
    for (let x = (moved % slat) - slat; x < W; x += slat)
      g.fillRect(x, belt + 0.012 * u, slat * 0.86, 0.13 * u);
    g.fillStyle = "rgba(255,255,255,.16)";
    g.fillRect(0, belt, W, 0.025 * u);
    for (let i = 0; (i + 0.2) * 1.16 * u < W; i++)
      putAt(g, cog, (i + 0.5) * 1.16 * u, belt + 0.42 * u, {
        a: moved / (0.19 * u) + i,
      });

    g.save();
    g.beginPath();
    g.rect(doorX - 0.05 * u, -9, W * 2, H + 18);
    g.clip();
    for (const o of spots) {
      const x = o.x - (1 - come) * run + go;
      if (x > doorX - 1.3 * u && x < W + 1.4 * u) toy(o, t, x, v);
    }
    g.restore();

    // The machine shakes as it turns the toys out.
    const work =
        t < IN[1] ? smooth(span(t, 0, 200)) : 1 - span(t, IN[1], IN[1] + 300),
      [wx, wy, wr] = MACHINE.window,
      a = t / 420 + come * 7;
    g.save();
    g.translate(doorX, belt + 0.05 * u);
    g.rotate(work * 0.008 * Math.sin(t / 17));
    g.scale(1, 1 + work * 0.013 * Math.sin(t / 41));
    put(g, machine, 0, 0);
    g.beginPath();
    g.arc(wx * u, wy * u, wr * u, 0, TAU);
    g.clip();
    putAt(g, cogA, (wx - 0.1) * u, (wy + 0.08) * u, { a });
    putAt(g, cogB, (wx + 0.23) * u, (wy - 0.19) * u, { a: 0.2 - a * 1.3 });
    g.restore();
    for (steam += dt * (0.35 + work); steam > 75; steam -= 75)
      bits.add({
        k: "puff",
        x: doorX + (MACHINE.chimney[0] + rnd(-0.05, 0.05)) * u,
        y: belt + MACHINE.chimney[1] * u,
        vx: rnd(0.1, 0.4) * u,
        vy: -rnd(0.9, 1.5) * u,
        drag: 1.2,
        fall: 0,
        s: rnd(0.16, 0.34) * u,
        life: rnd(700, 1100),
      });

    // Arms and tools, in front of the toys.
    f.save();
    f.beginPath();
    f.rect(-9, -9, W + 18, belt + 9);
    f.clip();
    for (const o of spots) {
      if (o.y < 2.4) {
        const { left, right, tool } = hands(o, t);
        f.save();
        f.translate(o.x, belt + o.y * u);
        f.scale(u, u);
        drawArm(f, o.look, -1, ...left);
        if (tool) {
          f.save();
          f.scale(1 / u, 1 / u);
          putAt(f, tool[0], right[0] * u, right[1] * u, {
            a: tool[1],
            o: tool[2],
          });
          f.restore();
        }
        drawArm(f, o.look, 1, ...right);
        f.restore();
      }
      const q = span(t, o.brushFrom, o.brushTo);
      if (q > 0 && q < 1 && Math.random() < dt / 22) {
        const [px, py] = sweepAt(q);
        bits.add({
          k: "paper",
          x: o.x + px * u,
          y: belt + py * u,
          vx: rnd(-1.6, 1.6) * u,
          vy: rnd(-2, -0.4) * u,
          a: rnd(0, TAU),
          va: rnd(-4, 4),
          sp: 1,
          s: rnd(0.012, 0.035) * u,
          c: o.paint[0],
          life: rnd(300, 560),
        });
      }
      while (o.done < o.hits.length && t >= o.hits[o.done]) struck(o);
    }
    f.restore();
    bits.step(dt);
  });
}
