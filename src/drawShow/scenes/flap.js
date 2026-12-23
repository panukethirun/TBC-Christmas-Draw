// The split-flap board of an old airport hall: a walnut case with brass trim hung from two
// rods. Its small flaps spell the heading, the big ones fall leaf by leaf, each digit slows
// down, and its last leaf drops, bounces and settles.
import { berry, fir, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  grain,
  layer,
  lerp,
  lin,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
  wood,
} from "./kit.js";

const PAINT = "#f5ecd2";
const FONT = (s) => `800 ${s}px Manrope, sans-serif`;
const HEAD = "CHRISTMAS GIFT";
const NEXT = "*NEXT*";

const TIN = {
  up: ["#35493f", "#2a3c34", "#1f2f28"],
  low: ["#283a32", "#1f2f28", "#17241f"],
};
/**
 * A flap with its sign painted on: enamel on tin, split at the middle by the hinge. tin: the
 * enamel of both halves, from their top down.
 */
export function leafPic(w, h, k, paint, tin = TIN) {
  return pic(w, h, w / 2, h / 2, k, (g) => {
    const r = h * 0.05,
      slit = h * 0.006;
    for (const up of [true, false]) {
      box(
        g,
        -w / 2,
        up ? -h / 2 : slit,
        w,
        h / 2 - slit,
        up ? [r, r, 0, 0] : [0, 0, r, r],
      );
      g.fillStyle = up
        ? lin(g, 0, -h / 2, 0, 0, [
            [0, tin.up[0]],
            [0.3, tin.up[1]],
            [1, tin.up[2]],
          ])
        : lin(g, 0, 0, 0, h / 2, [
            [0, tin.low[0]],
            [0.5, tin.low[1]],
            [1, tin.low[2]],
          ]);
      g.fill();
      // Light comes from the upper left.
      g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [
        [0, "rgba(255,248,224,.09)"],
        [0.5, "rgba(255,248,224,0)"],
        [1, "rgba(0,8,6,.22)"],
      ]);
      g.fill();
    }
    paint(g);
    g.save();
    g.globalCompositeOperation = "source-atop";
    // The bent edges of the tin at the hinge and at the rims.
    for (const [y, c, t] of [
      [-h / 2, "rgba(255,250,230,.4)", 0.008],
      [-slit * 2.6, "rgba(0,8,6,.45)", 0.01],
      [slit, "rgba(255,250,230,.26)", 0.007],
      [h / 2 - h * 0.012, "rgba(0,8,6,.5)", 0.012],
    ]) {
      g.fillStyle = c;
      g.fillRect(-w / 2, y, w, Math.max(0.7, h * t));
    }
    g.restore();
    if (w > 60) grain(g, -w / 2, -h / 2, w, h, 500, "#00100a22", "#fff8e018");
    g.clearRect(-w / 2, -slit, w, slit * 2);
  });
}

/**
 * One half of a flap turned about the hinge at cx, cy, seen in perspective: a = 0 upright,
 * PI hanging down. Drawn in strips, each as wide as its distance to the eye makes it.
 */
function leaf(g, s, cx, cy, a, n) {
  const h = s.h / 2,
    far = s.h * 2.3,
    kx = s.cv.width / s.w,
    up = a < Math.PI / 2,
    at = (r) => far / (far - Math.sin(a) * r);
  for (let i = 0; i < n; i++) {
    const r0 = (i / n) * h,
      r1 = ((i + 1) / n) * h,
      y0 = -Math.cos(a) * r0 * at(r0),
      y1 = -Math.cos(a) * r1 * at(r1),
      w = s.w * at((r0 + r1) / 2),
      top = Math.min(y0, y1);
    g.drawImage(
      s.cv,
      0,
      (up ? h - r1 : h + r0) * kx,
      s.cv.width,
      (r1 - r0) * kx,
      cx - w / 2,
      cy + top - (up && i ? 0 : 0.3),
      w,
      Math.abs(y1 - y0) + 0.6,
    );
  }
  const w0 = s.w / 2,
    w1 = w0 * at(h),
    end = cy - Math.cos(a) * h * at(h);
  return { w0, w1, end };
}

/** A place on the board with its flaps: from one sign to the next, a from 0 to PI. */
export function drawFlap(g, x, y, from, to, a, n) {
  const { w, h } = from,
    k = from.cv.width / w,
    half = (s, low) =>
      g.drawImage(
        s.cv,
        0,
        low ? (h / 2) * k : 0,
        w * k,
        (h / 2) * k,
        x - w / 2,
        low ? y : y - h / 2,
        w,
        h / 2,
      );
  half(a > 0 ? to : from, false);
  half(a >= Math.PI ? to : from, true);
  if (a <= 0 || a >= Math.PI) return;
  const s = Math.sin(a),
    first = a < Math.PI / 2;
  // The falling leaf darkens what it uncovers, and throws its shadow on the leaf below.
  if (first) {
    g.fillStyle = `rgba(0,10,7,${0.55 * (1 - s)})`;
    g.fillRect(x - w / 2, y - h / 2, w, h / 2);
  }
  const drop = (h / 2) * (first ? s * 0.8 : 1);
  g.fillStyle = `rgba(0,10,7,${first ? 0.5 * s : 0.18 + 0.36 * s})`;
  g.fillRect(x - w / 2, y, w, drop);
  const e = leaf(g, first ? from : to, x, y, a, n);
  g.fillStyle = first
    ? `rgba(0,10,7,${0.62 * s})`
    : `rgba(255,250,228,${0.26 * s})`;
  poly(g, [
    [x - e.w0, y],
    [x + e.w0, y],
    [x + e.w1, e.end],
    [x - e.w1, e.end],
  ]);
  g.fill();
  // The thickness of its free edge.
  g.fillStyle = first ? "#5c7066" : "#a9b6a6";
  const t = Math.max(0.8, h * 0.012 * s);
  g.fillRect(x - e.w1, e.end - t / 2, e.w1 * 2, t);
}

/** The case, w x h about its middle, with a dark well for each place in wells. */
function paintCase(w, h, F, k, wells) {
  const m = F * 0.4,
    T = F * 0.15;
  return pic(w + m * 2, h + m * 2, w / 2 + m, h / 2 + m, k, (g) => {
    const x = -w / 2,
      y = -h / 2;
    g.save();
    g.shadowColor = "rgba(2,16,12,.62)";
    g.shadowBlur = F * 0.22 * k;
    g.shadowOffsetX = F * 0.04 * k;
    g.shadowOffsetY = F * 0.12 * k;
    box(g, x, y, w, h, F * 0.09);
    g.fillStyle = "#2e1b10";
    g.fill();
    g.restore();
    // Four mitred rails of walnut.
    g.save();
    box(g, x, y, w, h, F * 0.09);
    g.clip();
    const X = x + w,
      Y = y + h,
      rail = (pts, ...area) => {
        poly(g, pts);
        wood(g, ...area);
      };
    const tl = [x + T, y + T],
      tr = [X - T, y + T],
      br = [X - T, Y - T],
      bl = [x + T, Y - T];
    rail([[x, y], [X, y], tr, tl], x, y, w, T);
    rail([[x, Y], [X, Y], br, bl], x, Y - T, w, T);
    rail([[x, y], tl, bl, [x, Y]], x, y, T, h);
    rail([[X, y], tr, br, [X, Y]], X - T, y, T, h);
    g.fillStyle = lin(g, x, y, X, Y, [
      [0, "rgba(255,230,190,.2)"],
      [0.4, "rgba(255,230,190,0)"],
      [1, "rgba(14,6,2,.5)"],
    ]);
    g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(20,10,4,.5)";
    g.lineWidth = 1;
    for (const [a, b] of [
      [[x, y], tl],
      [[X, y], tr],
      [[X, Y], br],
      [[x, Y], bl],
    ]) {
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.stroke();
    }
    g.restore();
    g.lineWidth = F * 0.01;
    g.strokeStyle = lin(g, x, y, x, Y, [
      [0, "rgba(255,226,180,.65)"],
      [0.12, "rgba(255,226,180,.08)"],
      [1, "rgba(10,4,2,.7)"],
    ]);
    box(g, x + F * 0.005, y + F * 0.005, w - F * 0.01, h - F * 0.01, F * 0.085);
    g.stroke();
    // The face: dark metal brushed sideways.
    const fx = x + T,
      fy = y + T,
      fw = w - T * 2,
      fh = h - T * 2;
    g.save();
    box(g, fx, fy, fw, fh, F * 0.03);
    g.clip();
    g.fillStyle = lin(g, fx, fy, fx + fw, fy + fh, [
      [0, "#25362f"],
      [0.45, "#15231e"],
      [1, "#0c1713"],
    ]);
    g.fillRect(fx, fy, fw, fh);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = i % 2 ? "rgba(214,236,222,.05)" : "rgba(0,8,6,.16)";
      const l = rnd(fw * 0.1, fw * 0.6);
      g.fillRect(
        rnd(fx - l, fx + fw),
        rnd(fy, fy + fh),
        l,
        rnd(0.4, F * 0.006),
      );
    }
    // Shade under the frame.
    g.strokeStyle = "rgba(0,8,6,.5)";
    for (let i = 1; i < 6; i++) {
      g.lineWidth = (i * F * 0.03) / 2;
      g.globalAlpha = 0.34;
      box(g, fx, fy, fw, fh, F * 0.03);
      g.stroke();
    }
    g.restore();
    g.lineWidth = F * 0.026;
    g.strokeStyle = lin(g, fx, fy, fx + fw, fy + fh, BRASS);
    box(g, fx, fy, fw, fh, F * 0.03);
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = "rgba(30,18,4,.6)";
    box(
      g,
      fx + F * 0.014,
      fy + F * 0.014,
      fw - F * 0.028,
      fh - F * 0.028,
      F * 0.02,
    );
    g.stroke();
    for (const q of wells) {
      const p = q.big ? F * 0.035 : F * 0.012,
        wx = q.x - q.w / 2 - p,
        wy = q.y - q.h / 2 - p,
        ww = q.w + p * 2,
        wh = q.h + p * 2;
      box(g, wx, wy, ww, wh, p * 1.4);
      g.fillStyle = "#040b08";
      g.fill();
      g.lineWidth = q.big ? F * 0.012 : 0.8;
      g.strokeStyle = lin(g, 0, wy, 0, wy + wh, [
        [0, "rgba(0,6,4,.9)"],
        [1, q.big ? "rgba(216,196,144,.6)" : "rgba(190,214,198,.24)"],
      ]);
      g.stroke();
      if (!q.big) continue;
      // The pack of leaves still to come, edge on.
      for (let i = 3; i > 0; i--) {
        g.fillStyle = `rgb(${18 + 9 * (3 - i)},${30 + 11 * (3 - i)},${25 + 10 * (3 - i)})`;
        const o = i * F * 0.0075;
        box(g, q.x - q.w / 2 + o, q.y - q.h / 2 - o, q.w - o * 2, q.h + o * 2, [
          F * 0.05,
        ]);
        g.fill();
      }
    }
    // Brass screws on the corners of the case.
    for (const [sx, sy] of [
      [x + T / 2, y + T / 2],
      [X - T / 2, y + T / 2],
      [x + T / 2, Y - T / 2],
      [X - T / 2, Y - T / 2],
    ]) {
      const r = F * 0.034;
      g.fillStyle = "rgba(14,6,2,.55)";
      disc(g, sx + r * 0.2, sy + r * 0.28, r * 1.08);
      g.fill();
      g.fillStyle = rad(g, sx - r * 0.4, sy - r * 0.4, 0, sx, sy, r, [
        [0, "#f7ebc6"],
        [0.5, "#b8975a"],
        [1, "#5d4419"],
      ]);
      disc(g, sx, sy, r);
      g.fill();
      g.save();
      g.translate(sx, sy);
      g.rotate(rnd(0, Math.PI));
      g.fillStyle = "#4a3410";
      g.fillRect(-r * 0.75, -r * 0.13, r * 1.5, r * 0.26);
      g.restore();
    }
  });
}

/** A brass rod the board hangs by, its foot at 0, 0. */
const paintRod = (F, len, k) =>
  pic(F * 0.3, len + F * 0.1, F * 0.15, len, k, (g) => {
    const tube = (r, y0, y1) => {
      g.fillStyle = lin(g, -r, 0, r, 0, BRASS);
      box(g, -r, y0, r * 2, y1 - y0, r * 0.3);
      g.fill();
    };
    tube(F * 0.018, -len, 0);
    tube(F * 0.042, -F * 0.13, -F * 0.07);
    tube(F * 0.075, -F * 0.06, F * 0.02);
  });

/** Fir and berries round a corner of the case, about 0, 0, with their shadow on the wood. */
function paintSprig(F, k) {
  const size = [F * 1.2, F * 1.2, F * 0.32, F * 0.32, k];
  const art = pic(...size, (g) => {
    for (const along of [0, Math.PI / 2])
      for (let i = 3; i >= 0; i--)
        for (const side of i === 3 ? [0] : [-0.62, 0.62, 0])
          fir(
            g,
            Math.cos(along) * F * 0.12 * i,
            Math.sin(along) * F * 0.12 * i,
            F * (0.28 - 0.025 * i),
            along + side,
          );
    for (const [bx, by, r] of [
      [0.075, -0.012, 0.044],
      [-0.012, 0.075, 0.044],
      [0.008, 0.002, 0.05],
    ])
      berry(g, bx * F, by * F, r * F);
  });
  return pic(...size, (g) => {
    g.shadowColor = "rgba(8,6,2,.6)";
    g.shadowBlur = F * 0.05 * k;
    g.shadowOffsetX = F * 0.012 * k;
    g.shadowOffsetY = F * 0.03 * k;
    putAt(g, art, 0, 0);
  });
}

export async function scene(c) {
  const { W, H, D, len } = c;
  const { root, k, live } = layer(c);
  const F = Math.min(c.fit(W * 0.62), H * 0.3),
    tw = F * 0.84,
    th = F * 1.2,
    gap = F * 0.12,
    row = len * tw + (len - 1) * gap,
    inner = Math.max(row, F * 2.5),
    bw = inner + F * 0.66,
    bh = F * 2.28,
    CX = W / 2,
    CY = H * 0.555,
    digitY = F * 0.23,
    headY = -F * 0.665;
  // The places on the board, about its middle.
  const cellW = inner / (HEAD.length + NEXT.length + 1.2),
    small = { w: cellW * 0.88, h: cellW * 1.36, y: headY },
    head = [...HEAD].map((ch, i) => ({
      ch,
      x: -inner / 2 + cellW * (i + 0.5),
      ...small,
    })),
    next = [...NEXT].map((ch, i) => ({
      ch,
      x: inner / 2 - cellW * (NEXT.length - i - 0.5),
      ...small,
    })),
    slots = c.digits.map((ch, i) => ({
      ch,
      x: -row / 2 + tw / 2 + i * (tw + gap),
      y: digitY,
      w: tw,
      h: th,
      big: true,
    }));
  const letters = [...head.filter((q) => q.ch !== " "), ...next];
  const board = paintCase(bw, bh, F, k, [...letters, ...slots]),
    rod = paintRod(F, CY - bh / 2, k),
    sprig = paintSprig(F, k);
  const sign = (s) => (g) => {
    g.font = FONT(s);
    g.textAlign = "center";
    const m = g.measureText("0");
    return (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  };
  const blank = leafPic(tw, th, k, () => {});
  const face = [..."0123456789"].map((ch) =>
    leafPic(tw, th, k, (g) => {
      const base = sign(F)(g);
      g.fillStyle = "rgba(0,8,6,.55)";
      g.fillText(ch, 0, base + F * 0.012);
      g.fillStyle = PAINT;
      g.fillText(ch, 0, base);
    }),
  );
  const tiny = {};
  for (const { ch } of letters)
    tiny[ch] ??= leafPic(small.w, small.h, k * 1.4, (g) => {
      g.fillStyle = "#e3cd97";
      if (ch === "*") {
        const r = small.w * 0.36;
        g.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * TAU) / 4,
            b = a + TAU / 8;
          g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
          g.lineTo(Math.sin(b) * r * 0.32, -Math.cos(b) * r * 0.32);
        }
        g.fill();
      } else g.fillText(ch, 0, sign(cellW * 0.86)(g));
    });
  const set = Object.keys(tiny);
  // The leaves each letter turns before it stands.
  letters.forEach((q, i) => {
    const end = D * (0.16 + 0.012 * i),
      n = 2 + (i % 3),
      d = D * 0.05;
    let from = set[(i * 5 + 3) % set.length];
    q.turns = Array.from({ length: n }, (_, j) => {
      const to =
        j === n - 1 ? q.ch : set[Math.floor(rnd(0, set.length - 0.01))];
      const o = { t: end - (n - j) * d, d, from: tiny[from], to: tiny[to] };
      from = to;
      return o;
    });
  });
  // The leaves of each digit: a quick run, the last few ever slower, the last with a bounce.
  slots.forEach((q, i) => {
    q.lock = D * (0.46 + (0.36 * (i + 1)) / len);
    const slow = [0.17, 0.105, 0.075, 0.062].map((f) => f * D),
      ds = [];
    let t = q.lock;
    while (t > D * (0.07 + 0.02 * i)) {
      const d = slow[ds.length] ?? D * 0.055;
      ds.push(d);
      t -= d;
    }
    let from = c.rd(i);
    q.turns = ds.reverse().map((d, j) => {
      let to = c.rd(i);
      for (let n = 0; n < 6 && to === from; n++) to = c.rd(i);
      if (j === ds.length - 1) to = q.ch;
      const o = { t, d, from: face[from], to: face[to] };
      from = to;
      t += d;
      return o;
    });
  });
  const back = live();
  const nums = slots.map((q) => {
    const e = c.el("div", "", root, q.ch);
    e.style.cssText = `position:absolute;left:${CX + q.x}px;top:${CY + q.y}px;translate:-50% -50%;font:${FONT(F)};line-height:1;color:${PAINT};text-shadow:0 .012em 0 #000806;opacity:0`;
    return e;
  });
  c.final(nums);
  const front = live();
  // What lies over the digits: the slit of the hinge and its brass pins.
  const hinge = pic(tw * 1.2, F * 0.16, tw * 0.6, F * 0.08, k, (g) => {
    g.fillStyle = "#030a07";
    g.fillRect(-tw / 2, -F * 0.008, tw, F * 0.016);
    for (const s of [-1, 1]) {
      const x = s * (tw / 2 + F * 0.005);
      g.fillStyle = lin(g, 0, -F * 0.05, 0, F * 0.05, BRASS);
      box(g, x - F * 0.019, -F * 0.05, F * 0.038, F * 0.1, F * 0.01);
      g.fill();
      g.strokeStyle = "rgba(30,18,4,.7)";
      g.lineWidth = 0.8;
      g.stroke();
    }
  });
  // The reveal unhooks the digits' leaves from the board, and says so with `gone`.
  const rv = (nums[0].rv = { F, blank, hinge, gone: false });
  const gleam = pic(tw, th * 1.2, tw / 2, th * 0.6, 0.6, (g) => {
    g.transform(1, 0, -0.35, 1, 0, 0);
    g.fillStyle = lin(g, -tw * 0.3, 0, tw * 0.3, 0, [
      [0, "rgba(255,250,232,0)"],
      [0.5, "rgba(255,250,232,.42)"],
      [1, "rgba(255,250,232,0)"],
    ]);
    g.fillRect(-tw * 0.3, -th, tw * 0.6, th * 2);
  });
  const fall = (p, last) =>
    !last
      ? Math.PI * p ** 1.55
      : p < 0.56
        ? Math.PI * (p / 0.56) ** 2
        : Math.PI -
          (p < 0.84
            ? 0.42 * Math.sin(Math.PI * span(p, 0.56, 0.84))
            : 0.12 * Math.sin(Math.PI * span(p, 0.84, 1)));
  const turn = (g, q, t, n) => {
    let o = q.turns[0];
    for (const u of q.turns) if (u.t <= t) o = u;
    const p = span(t, o.t, o.t + o.d),
      last = q.big && o === q.turns.at(-1);
    drawFlap(g, q.x, q.y, o.from, o.to, p < 1 ? fall(p, last) : Math.PI, n);
  };
  await play(c, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    // It is let down on its rods and swings to rest; every last leaf gives it a small knock.
    const come = easeBack(span(t, 0, D * 0.2)),
      sway =
        Math.sin((t / D) * 26) * 0.012 * (1 - smooth(span(t, 0, D * 0.36)));
    let knock = 0;
    for (const q of slots) {
      const u = (t - q.lock + D * 0.17 * 0.44) / D;
      if (u > 0) knock += Math.sin(u * 150) * Math.exp(-u * 55) * F * 0.02;
    }
    const y = CY - lerp(H * 0.09, 0, come) + knock;
    g.translate(CX, -H * 0.4);
    g.rotate(sway);
    g.translate(0, H * 0.4 + y);
    for (const s of [-1, 1]) putAt(g, rod, s * bw * 0.36, -bh / 2);
    putAt(g, board, 0, 0);
    for (const q of letters) turn(g, q, t, 1);
    slots.forEach((q, i) => {
      if (rv.gone) return;
      const done = t >= q.lock;
      if (done) putAt(g, blank, q.x, q.y);
      else turn(g, q, t, 14);
      nums[i].style.opacity = done ? 1 : 0;
      nums[i].style.transform =
        Math.abs(knock) > 0.05 && t < D * 0.92
          ? `translateY(${knock}px)`
          : "none";
    });
    putAt(g, sprig, -bw / 2 + F * 0.07, -bh / 2 + F * 0.07);
    f.translate(CX, -H * 0.4);
    f.rotate(sway);
    f.translate(0, H * 0.4 + y);
    if (rv.gone) return;
    for (const q of slots) {
      const o = q.turns.at(-1),
        a = t < q.lock ? span(t, o.t, o.t + o.d) : 1;
      // The leaf in the air is in front of its hinge.
      if (a === 0 || a > 0.5) putAt(f, hinge, q.x, q.y);
      const s = span(t, q.lock - D * 0.05, q.lock + D * 0.13);
      if (s <= 0 || s >= 1) continue;
      f.save();
      box(f, q.x - tw / 2, q.y - th / 2, tw, th, F * 0.05);
      f.clip();
      putAt(f, gleam, q.x + lerp(-tw * 1.1, tw * 1.1, smooth(s)), q.y);
      f.restore();
    }
  });
}
