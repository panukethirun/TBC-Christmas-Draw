// Lumi, the ice princess: moves the drawings of lumiArt.js. Her cape, hem and braid stir in the
// wind, her arms and head are jointed, and one pose turns into another shape by shape.
import { ribbon } from "../lanternKit.js";
import { clamp, TAU } from "../paintKit.js";
import { C, HEADS, POSES } from "./lumiArt.js";

const lerp = (a, b, q) => a + (b - a) * q;
const lerp2 = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
/** From the soles to the top of her hair, in the sheet's pixels. */
const HEIGHT = 446;

const parsed = new Map();
/** "x,y x,y!" as [[x, y, corner]]. */
function points(d) {
  let p = parsed.get(d);
  if (!p)
    parsed.set(
      d,
      (p = d
        .trim()
        .split(/\s+/)
        .map((s) => {
          const [x, y] = s.replace("!", "").split(",").map(Number);
          return [x, y, s.endsWith("!")];
        })),
    );
  return p;
}
/** The curves of a smooth line through points: [x1, y1, x2, y2, x, y] for each. */
function curves(p, open) {
  const n = p.length,
    out = [];
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const at = (j) => (open ? p[clamp(j, 0, n - 1)] : p[(j + n) % n]),
      [z, a, b, c] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.36,
      way = (u, v) => {
        const d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
        return [((v[0] - u[0]) / d) * l, ((v[1] - u[1]) / d) * l];
      },
      t0 = a[2] ? way(a, b) : way(z, b),
      t1 = b[2] ? way(a, b) : way(a, c);
    out.push([a[0] + t0[0], a[1] + t0[1], b[0] - t1[0], b[1] - t1[1], b[0], b[1]]);
  }
  return out;
}
function outline(p, open) {
  const path = new Path2D();
  path.moveTo(p[0][0], p[0][1]);
  for (const c of curves(p, open)) path.bezierCurveTo(...c);
  if (!open) path.closePath();
  return path;
}
/** N spots at even distances along the same line, to turn one shape into another. */
const N = 72;
function even(p, open) {
  const all = [[p[0][0], p[0][1]]];
  let [x, y] = p[0];
  for (const [a, b, c, d, e, f] of curves(p, open)) {
    for (let i = 1; i <= 8; i++) {
      const t = i / 8,
        u = 1 - t;
      all.push([
        u ** 3 * x + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * e,
        u ** 3 * y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * f,
      ]);
    }
    [x, y] = [e, f];
  }
  const run = [0];
  for (let i = 1; i < all.length; i++)
    run.push(
      run[i - 1] +
        Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]),
    );
  const total = run.at(-1),
    out = [];
  for (let i = 0, j = 1; i < N; i++) {
    const s = (i / (N - 1)) * total;
    while (j < run.length - 1 && run[j] < s) j++;
    out.push(
      lerp2(all[j - 1], all[j], (s - run[j - 1]) / (run[j] - run[j - 1] || 1)),
    );
  }
  return out;
}

const bounds = (p) => {
  let y0 = 1e9,
    y1 = -1e9;
  for (const q of p) {
    y0 = Math.min(y0, q[1]);
    y1 = Math.max(y1, q[1]);
  }
  return [y0, y1];
};

/** A branch of frost, as woven into the cape. */
function frost(g, x, y, s, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = "rgba(233,247,255,.75)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, -s);
  g.lineTo(0, s);
  for (let i = -3; i <= 3; i++) {
    const l = s * (0.44 - Math.abs(i) * 0.09),
      Y = i * s * 0.25;
    for (const m of [-1, 1]) {
      g.moveTo(0, Y);
      g.lineTo(m * l, Y - l * 0.8);
      g.moveTo(m * l * 0.55, Y - l * 0.44);
      g.lineTo(m * l * 0.6, Y - l * 0.95);
    }
  }
  g.stroke();
  g.restore();
}
/** A flower of ice in her hair. */
function flower(g, x, y, r) {
  g.save();
  g.translate(x, y);
  for (const [n, s, c, off] of [
    [8, 1, "#8fa3cf", 0.2],
    [8, 0.86, "#c3d2ef", 0],
    [6, 0.55, "#f4f8ff", 0.3],
  ]) {
    g.fillStyle = c;
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(off + (i / n) * TAU);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-r * 0.24 * s, -r * 0.55 * s);
      g.lineTo(0, -r * s * (i % 2 ? 1 : 1.2));
      g.lineTo(r * 0.24 * s, -r * 0.55 * s);
      g.fill();
      g.restore();
    }
  }
  g.fillStyle = "#8f86f0";
  g.beginPath();
  g.arc(0, 0, r * 0.17, 0, TAU);
  g.fill();
  g.restore();
}
/** Hair plaited along a line of points, w wide at its two ends. */
function plait(g, pts, w0, w1, tail) {
  const n = Math.max(4, Math.round(pts.length));
  for (let i = 0; i < n - 1; i++) {
    const [x, y] = pts[i],
      [u, v] = pts[i + 1],
      a = Math.atan2(v - y, u - x),
      l = Math.hypot(u - x, v - y),
      w = lerp(w0, w1, i / n);
    for (const m of [-1, 1]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-l * 0.35, m * w * 0.1);
      g.quadraticCurveTo(l * 0.1, m * w * 0.78, l * 1.25, m * w * 0.42);
      g.quadraticCurveTo(l * 1.2, -m * w * 0.1, l * 0.5, -m * w * 0.16);
      g.closePath();
      g.fillStyle = m > 0 ? "#cdbfa9" : "#f3ead7";
      g.fill();
      g.strokeStyle = "rgba(120,106,98,.6)";
      g.lineWidth = 0.7;
      g.stroke();
      g.restore();
    }
  }
  if (!tail) return;
  const [x, y] = pts.at(-1),
    [u, v] = pts.at(-2),
    a = Math.atan2(y - v, x - u);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = "#dfd2bc";
  g.beginPath();
  g.moveTo(-2, -w1 * 0.4);
  g.quadraticCurveTo(w1 * 0.9, -w1 * 0.9, w1 * 2.2, 0);
  g.quadraticCurveTo(w1 * 0.9, w1 * 0.8, -2, w1 * 0.4);
  g.fill();
  g.fillStyle = "#b9c8e8";
  g.fillRect(-3, -w1 * 0.5, 4, w1);
  g.restore();
}

/**
 * Lumi, tall px from her soles to her hair. draw(g, x, y, o) stands her with her feet at x, y
 * and gives back where her palm and her neck are on the stage. o: { from, to, q } the poses and how far
 * she is from one to the other; t ms for the wind; wind its strength; lift how far the arm that
 * throws is raised, in radians; nod her head; lean all of her.
 */
export function lumi(tall) {
  const Z = tall / HEIGHT;

  /** A pose's own shape with the wind in it, seen from between her feet. */
  const blown = (pose, d, w, t, wind, turn) => {
    const [ax, ay] = pose.at,
      [nx, ny] = pose.neck;
    return points(d).map(([x, y, c]) => {
      if (w) {
        const far = clamp(Math.hypot(x - nx, y - ny) / 300, 0, 1.1) ** 1.5 * w,
          s = t / 210 - Math.hypot(x - nx, y - ny) / 62;
        x += Math.sin(s) * 8 * far * wind;
        y += Math.cos(s * 0.8 + x / 90) * 5 * far * wind;
      }
      if (turn) [x, y] = turn(x, y);
      return [x - ax, y - ay, c];
    });
  };

  /** How far the neck has gone from where the nearer pose has it. */
  const slipOf = (A, B, q) => {
    const at = (p) => [p.headAt[0] - p.at[0], p.headAt[1] - p.at[1]],
      a = at(A),
      b = at(B),
      n = q < 0.5 ? a : b,
      m = lerp2(a, b, q);
    return [m[0] - n[0], m[1] - n[1]];
  };
  function shapes(g, listOf, A, B, q, o, turnOf) {
    const near = q < 0.5 ? A : B,
      still = q <= 0 ? A : q >= 1 ? B : null;
    const other = near === A ? B : A,
      slip = slipOf(A, B, q);
    for (const [name, col, d, m] of listOf(near)) {
      const open = !!m.line,
        own = blown(near, d, m.w, o.t, o.wind, turnOf?.(near));
      let path,
        p = own,
        alpha = m.o ?? 1;
      if (still) path = outline(own, open);
      else {
        const twin = listOf(other).find((s) => s[0] === name);
        if (twin) {
          const far = even(
            blown(other, twin[2], twin[3].w, o.t, o.wind, turnOf?.(other)),
            open,
          );
          const k = near === A ? q : 1 - q;
          p = even(own, open).map((v, i) => lerp2(v, far[i], k));
        } else {
          // Only in one of the two: it goes along with her neck and fades.
          alpha *= Math.abs(q - 0.5) * 2;
          p = even(own, open).map(([x, y]) => [x + slip[0], y + slip[1]]);
        }
        path = new Path2D();
        p.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
        if (!open) path.closePath();
      }
      const c = C[col] ?? col;
      let paint = c;
      if (m.soft) {
        // A blush, without an edge.
        const x = p.reduce((s, v) => s + v[0], 0) / p.length,
          y = p.reduce((s, v) => s + v[1], 0) / p.length,
          r = Math.max(...p.map((v) => Math.hypot(v[0] - x, v[1] - y)));
        paint = g.createRadialGradient(x, y, 0, x, y, r);
        paint.addColorStop(0, c);
        paint.addColorStop(0.4, `${c}cc`);
        paint.addColorStop(1, `${c}00`);
      }
      if (Array.isArray(c)) {
        const [y0, y1] = bounds(p);
        paint = g.createLinearGradient(0, y0, 0, y1);
        paint.addColorStop(0, c[0]);
        paint.addColorStop(1, c[1]);
      }
      g.globalAlpha = o.o * alpha;
      if (open) {
        g.strokeStyle = paint;
        g.lineWidth = m.line;
        g.stroke(path);
      } else {
        g.fillStyle = paint;
        g.fill(path);
      }
      if (m.rim) {
        g.strokeStyle = C.rim;
        g.lineWidth = m.rim;
        g.globalAlpha = o.o * 0.8;
        g.stroke(path);
      }
      if (m.dust) {
        // Glitter of frost on the cloth; every speck twinkles in its own time.
        const mx = p.reduce((s, v) => s + v[0], 0) / p.length,
          my = p.reduce((s, v) => s + v[1], 0) / p.length;
        g.fillStyle = "#f3fffd";
        for (let i = 0; i < m.dust * 2; i++) {
          const v = p[(i * 5 + 1) % p.length],
            u = 0.25 + ((i * 0.37) % 0.6),
            r = 0.75 + 0.55 * Math.sin(o.t / 170 + i * 2.1);
          g.globalAlpha = o.o * 0.8;
          g.beginPath();
          g.arc(lerp(mx, v[0], u), lerp(my, v[1], u), Math.max(0.2, r), 0, TAU);
          g.fill();
        }
      }
      if (m.frost && still) {
        const [x, y, s, a] = m.frost;
        g.globalAlpha = o.o;
        const [[X, Y]] = blown(near, `${x},${y}`, m.w, o.t, o.wind);
        frost(g, X, Y, s, a);
      }
    }
    g.globalAlpha = o.o;
  }

  /** Where the joints of an arm are now. */
  function joints(id, A, B, q, o) {
    const from = (pose) => {
      const { s, e, w, fan } = pose.arms[id],
        rel = ([x, y]) => [x - pose.at[0], y - pose.at[1]];
      return { s: rel(s), e: rel(e), w: rel(w), fan };
    };
    const a = from(A),
      b = from(B),
      j = {
        s: lerp2(a.s, b.s, q),
        e: lerp2(a.e, b.e, q),
        w: lerp2(a.w, b.w, q),
        fan: a.fan.map((f, i) => lerp2(f, b.fan[i], q)),
      };
    if (id === "A" && o.lift) {
      const c = Math.cos(-o.lift),
        s = Math.sin(-o.lift),
        round = ([x, y]) => [
          j.s[0] + (x - j.s[0]) * c - (y - j.s[1]) * s,
          j.s[1] + (x - j.s[0]) * s + (y - j.s[1]) * c,
        ];
      j.e = round(j.e);
      j.w = round(j.w);
      j.fan = j.fan.map(([d, l]) => [d - o.lift, l]);
    }
    return j;
  }
  function hand(g, { w, fan }) {
    const mid = fan.slice(0, 4).reduce((q, f) => q + f[0], 0) / 4,
      size = Math.max(...fan.map((f) => f[1])) / 48,
      on = (d, l) => [w[0] + Math.cos(d) * l, w[1] + Math.sin(d) * l];
    g.fillStyle = "#ffd9c8";
    g.strokeStyle = "#dd9788";
    g.lineWidth = 0.9;
    fan.forEach(([d, l], i) => {
      const thumb = i === 4,
        base = on(lerp(mid, d, thumb ? 0.55 : 0.72), (thumb ? 9 : 17) * size),
        tip = on(d, l),
        bend = lerp2(base, tip, 0.5);
      const f = ribbon(
        [base, [bend[0], bend[1] - 0.8], tip],
        thumb ? [6 * size, 5 * size, 3] : [5.4 * size, 4.8 * size, 2.8],
      );
      g.stroke(f);
      g.fill(f);
    });
    g.fill(
      ribbon(
        [w, on(mid, 9 * size), on(mid, 20 * size)],
        [9, 14 * size, 13 * size],
      ),
    );
  }
  function arm(g, j) {
    const { s, e, w } = j;
    // The hand first, its wrist goes into the sleeve.
    hand(g, j);
    // Bare to a little below the shoulder, then the long glove.
    const skin = g.createLinearGradient(0, s[1] - 10, 0, s[1] + 14);
    skin.addColorStop(0, C.skin[0]);
    skin.addColorStop(1, C.skin[1]);
    g.fillStyle = skin;
    g.fill(ribbon([s, lerp2(s, e, 0.35), lerp2(s, e, 0.7)], [20, 19, 16]));
    const cut = [lerp2(s, e, 0.42), lerp2(s, e, 0.72), e, lerp2(e, w, 0.5), w],
      sleeve = ribbon(cut, [19.5, 20, 19, 16, 11.5]);
    g.fillStyle = "#a9c6e2";
    g.fill(sleeve);
    g.save();
    g.clip(sleeve);
    g.fillStyle = "#d9e9f7";
    g.fill(ribbon(cut.map(([x, y]) => [x - 1, y - 4.5]), [15, 15, 14, 12, 9]));
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 7; i++) {
      const p = i < 3 ? lerp2(cut[0], e, 0.2 + i * 0.3) : lerp2(e, w, (i - 2.6) / 4.6);
      g.moveTo(p[0] - 3.4, p[1] + 2.6);
      g.lineTo(p[0], p[1] - 3.4);
      g.lineTo(p[0] + 3.4, p[1] + 2.6);
      g.moveTo(p[0], p[1] - 5);
      g.lineTo(p[0], p[1] + 5);
    }
    g.stroke();
    g.restore();
    const cuff = lerp2(e, w, 0.93);
    g.strokeStyle = "#f3f7ff";
    g.lineWidth = 2.4;
    const n = Math.atan2(w[1] - e[1], w[0] - e[0]) + Math.PI / 2;
    g.beginPath();
    g.moveTo(cuff[0] + Math.cos(n) * 6.4, cuff[1] + Math.sin(n) * 6.4);
    g.lineTo(cuff[0] - Math.cos(n) * 6.4, cuff[1] - Math.sin(n) * 6.4);
    g.stroke();
  }

  function draw(g, x, y, opts = {}) {
    const o = {
      from: "gather",
      to: "gather",
      q: 0,
      t: 0,
      wind: 1,
      lift: 0,
      nod: 0,
      lean: 0,
      sx: 1,
      o: 1,
      ...opts,
    };
    const A = POSES[o.from],
      B = POSES[o.to],
      q = A === B ? 0 : o.q,
      near = q < 0.5 ? A : B,
      a = joints("A", A, B, q, o),
      b = joints("B", A, B, q, o),
      breath = Math.sin(o.t / 420) * 0.9;
    g.save();
    g.globalAlpha = o.o;
    g.translate(x, y);
    g.rotate(o.lean);
    g.scale(Z * o.sx, Z);
    g.lineCap = g.lineJoin = "round";
    const layer = (key) => shapes(g, (p) => p[key], A, B, q, o);

    /** The head in its place on a pose: moved onto the neck, and turned about it. */
    const seat = (pose) => {
      const H = HEADS[pose.head],
        r = (pose.headTurn ?? 0) + o.nod,
        c = Math.cos(r),
        s = Math.sin(r),
        [nx, ny] = H.neck,
        [px, py] = pose.headAt;
      return (X, Y) => [
        px + (X - nx) * c - (Y - ny) * s,
        py + (X - nx) * s + (Y - ny) * c + breath * 0.4,
      ];
    };
    const head = () => {
      shapes(g, (p) => HEADS[p.head].parts, A, B, q, o, seat);
      const H = HEADS[near.head],
        go = seat(near),
        slip = slipOf(A, B, q),
        off = [near.at[0] - slip[0], near.at[1] - slip[1]];
      g.globalAlpha = o.o * (q > 0 && q < 1 ? Math.abs(q - 0.5) * 2 : 1);
      for (const d of H.plait) {
        const p = even(points(d), true).filter((_, i) => i % 9 === 0);
        plait(
          g,
          p.map(([X, Y]) => {
            const [u, v] = go(X, Y);
            return [u - off[0], v - off[1]];
          }),
          7,
          7,
        );
      }
      for (const [X, Y, r] of H.flowers) {
        const [u, v] = go(X, Y);
        flower(g, u - off[0], v - off[1], r);
      }
      g.globalAlpha = o.o;
    };
    const braid = () => {
      const pose = B.braid && q > 0 ? B : A;
      if (!pose.braid) return;
      const out = pose === B && A !== B ? clamp(q, 0, 1) : 1,
        root = points(pose.braid)[0],
        line = even(
          points(pose.braid).map(([X, Y], i, all) => {
            const u = i / (all.length - 1),
              s = Math.sin(o.t / 190 - u * 2.6) * 7 * u * o.wind;
            return [
              lerp(root[0], X, out) - pose.at[0] + s * 0.3,
              lerp(root[1], Y, out) - pose.at[1] + s,
            ];
          }),
          true,
        ).filter((_, i) => i % 8 === 0);
      if (out > 0.15) plait(g, line, 17, 9, true);
    };
    const strap = (i) =>
      shapes(g, (p) => [p.straps[i]], A, B, q, o);

    if (near.head === "front") {
      layer("back");
      layer("legs");
      layer("skirt");
      layer("body");
      head();
      arm(g, a);
      arm(g, b);
      strap(0);
      strap(1);
      hand(g, a);
      hand(g, b);
    } else if (near === POSES.shoot) {
      arm(g, b);
      strap(1);
      layer("back");
      braid();
      layer("legs");
      layer("skirt");
      layer("body");
      head();
      arm(g, a);
      strap(0);
    } else {
      braid();
      layer("back");
      layer("legs");
      layer("skirt");
      arm(g, a);
      layer("body");
      strap(0);
      head();
      arm(g, b);
      strap(1);
    }
    g.restore();

    const far = a.fan[2],
      place = ([u, v]) => {
        const X = u * Z * o.sx,
          Y = v * Z,
          c = Math.cos(o.lean),
          s = Math.sin(o.lean);
        return [x + X * c - Y * s, y + X * s + Y * c];
      };
    return {
      // A little in front of the open hand.
      palm: place([
        a.w[0] + Math.cos(far[0] + 0.28) * 74,
        a.w[1] + Math.sin(far[0] + 0.28) * 74,
      ]),
      hands: place([711 - 706, 176 - 493]),
    };
  }
  return { draw, z: Z };
}
