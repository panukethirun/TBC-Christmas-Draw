// A paper plane that is really folded: a sheet of paper, creased the way the classic dart is,
// drawn at any stage between the plane and the flat sheet. Used by the paper-plane scenes
// (paperVillage.js) and by what follows them (paperMail.js).
//
// The sheet is measured in its own height: x from 0 to L along it, y from -0.5 to 0.5 across,
// with the nose at (L, 0). Every crease runs from the nose, at an angle to the middle line:
// the corners fold in at 45°, the new edges again at 22.5°, and the wings down at KEEL. The
// three folds never overlap in time, so at any moment only one crease is moving; what is
// already folded lies flat and is painted into the paper beforehand (bake()).
import { clamp, rgba, sheet, TAU } from "./paintKit.js";

const CORNER = TAU / 8,
  EDGE = TAU / 16,
  KEEL = (7.5 * TAU) / 360;

/* ---------- small vectors ---------- */

const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
// v turned by a about the unit axis k.
const turn = (v, k, a) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    x = cross(k, v),
    d = dot(k, v) * (1 - c);
  return v.map((q, i) => q * c + x[i] * s + k[i] * d);
};

/* ---------- the paper and its creases ---------- */

// The part of the upper half sheet between the creases at angles a and b.
function sector(L, a, b) {
  let P = [
    [0, 0],
    [L, 0],
    [L, 0.5],
    [0, 0.5],
  ];
  for (const [q, s] of [
    [a, 1],
    [b, -1],
  ]) {
    const side = ([x, y]) => s * (y * Math.cos(q) - (L - x) * Math.sin(q)),
      out = [];
    P.forEach((p, i) => {
      const n = P[(i + 1) % P.length],
        f = side(p),
        g = side(n);
      if (f >= -1e-9) out.push(p);
      if ((f > 1e-9 && g < -1e-9) || (f < -1e-9 && g > 1e-9)) {
        const u = f / (f - g);
        out.push([p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u]);
      }
    });
    P = out;
  }
  return P;
}
const flip = (P) => P.map(([x, y]) => [x, -y]);
const trace = (g, P) => {
  g.beginPath();
  P.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
};
// Both halves in one outline.
const whole = (P) => [...P, ...flip(P).reverse()];

/**
 * A sheet ready to fold, L times as long as it is high. front and back: a colour, or a painter
 * (g) working in the sheet's own measure; r: the radius of its corners; q: pixels per sheet
 * height to paint at. With plain set, only the colours are kept, for small planes far off.
 */
export function foldable({ L, front, back, r = 0, q = 300, plain = false }) {
  const parts = {
    keel: sector(L, 0, KEEL),
    wing: sector(L, KEEL, EDGE),
    body: whole(sector(L, 0, EDGE)),
    edge: sector(L, EDGE, CORNER),
    house: whole(sector(L, 0, CORNER)),
    corner: sector(L, CORNER, TAU / 4),
    // What the folded corners cover in the middle.
    tuck: [
      [L, 0],
      [L - 0.5, -0.5],
      [L - 0.5, 0.5],
    ],
  };
  const M = { L, r, parts, plain, front, back };
  if (plain) return M;

  const page = (paint) => {
    const s = sheet(L, 1, q);
    s.g.translate(0, 0.5);
    paint(s.g);
    return s.cv;
  };
  const side = (paint) =>
    page((g) => {
      g.beginPath();
      g.roundRect(0, -0.5, L, 1, r);
      g.clip();
      if (typeof paint === "string") {
        g.fillStyle = paint;
        g.fillRect(0, -0.5, L, 1);
      } else paint(g);
    });
  // Folding along the crease at angle a: keep is what stays, flap what comes over.
  const fold = (s, a, keep, flap) => ({
    front: page((g) => {
      g.save();
      trace(g, keep);
      g.clip();
      g.drawImage(s.front, 0, -0.5, L, 1);
      g.restore();
      for (const m of [1, -1]) {
        const c = Math.cos(2 * a),
          d = m * Math.sin(2 * a);
        g.save();
        // Mirrored in the crease, seen from its other side.
        g.transform(c, -d, -d, -c, L - c * L, d * L);
        const P = m > 0 ? flap : flip(flap);
        // The flap by itself first, so that the shade it throws on the paper under it has
        // its shape, rounded corners and all.
        const over = page((f) => {
          trace(f, P);
          f.clip();
          f.drawImage(s.back, 0, -0.5, L, 1);
          f.globalCompositeOperation = "source-atop";
          f.fillStyle = "#2a1f100d";
          f.fillRect(0, -0.5, L, 1);
        });
        g.shadowColor = "#1c140a66";
        g.shadowBlur = 0.022 * q;
        g.drawImage(over, 0, -0.5, L, 1);
        g.restore();
      }
      // Nothing of the shade outside the folded paper.
      g.globalCompositeOperation = "destination-in";
      trace(g, keep);
      g.fill();
    }),
    back: page((g) => {
      trace(g, keep);
      g.clip();
      g.drawImage(s.back, 0, -0.5, L, 1);
    }),
  });
  const flat = { front: side(front), back: side(back) },
    house = fold(flat, CORNER, parts.house, parts.corner),
    dart = fold(house, EDGE, parts.body, parts.edge);
  return Object.assign(M, { flat, house, dart });
}

/* ---------- drawing it ---------- */

// Light from above, a little to the left.
const LIGHT = unit([-0.32, -0.62, 0.74]);

/**
 * Which way a plane faces: heading is the angle of its flight on the screen, m = -1 for one
 * that flies the other way up to the left; tilt: how far its top is turned to us (0 from the
 * side, a quarter turn from straight above); toward: its nose coming at us; roll: about its
 * own length.
 */
export function facing({ heading, m = 1, tilt, toward = 0, roll = 0 }) {
  const c = Math.cos(heading),
    s = Math.sin(heading),
    ex = [c * Math.cos(toward), s * Math.cos(toward), Math.sin(toward)];
  let ez = [s * m * Math.cos(tilt), -c * m * Math.cos(tilt), Math.sin(tilt)];
  const d = dot(ez, ex);
  ez = unit(ez.map((v, i) => v - ex[i] * d));
  if (roll) ez = turn(ez, ex, roll);
  return { ex, ey: cross(ez, ex), ez };
}

/** Which way a plane faces when it flies along v, its top towards up; z comes at us. */
export function flyingAlong(v, up) {
  const ex = unit(v),
    d = dot(up, ex),
    ez = unit(up.map((q, i) => q - ex[i] * d));
  return { ex, ey: cross(ez, ex), ez };
}

/**
 * Draws the plane with its middle at x, y, its sheet s pixels high. open: 0 the plane, 1 its
 * wings flat, 2 the long edges out, 3 the corners out: the flat sheet. top is drawn on for
 * everything over the writing; under for the paper it is written on (null: not drawn).
 */
export function drawPlane(top, under, M, { x, y, s, pose, open }) {
  const { L, parts, plain, r } = M,
    { ex, ey, ez } = pose,
    shut = 1 - clamp(open, 0, 1),
    // The keel hangs below the wings, which hold the middle.
    lift = shut * 0.09,
    mid = L * (0.5 - 0.06 * shut),
    nose = [0, 1, 2].map(
      (i) => [x, y, 0][i] + s * ((L - mid) * ex[i] - lift * ez[i]),
    );

  // One piece of paper: P its outline, map its turn about the nose, half -1 for the lower one.
  const place = (map, half) => {
    const at = (v) => {
        const q = map(v);
        return [0, 1, 2].map(
          (i) => s * (q[0] * ex[i] + q[1] * half * ey[i] + q[2] * ez[i]),
        );
      },
      U = at([1, 0, 0]),
      V = at([0, half, 0]);
    return { U, V, n: unit(cross(U, V)) };
  };
  const piece = (g, P, { U, V, n }, tex) => {
    if (!g) return;
    const front = n[2] > 0,
      lit = Math.max(0, dot(n, LIGHT) * (front ? 1 : -1)) / LIGHT[2];
    g.save();
    g.transform(U[0], U[1], V[0], V[1], nose[0] - L * U[0], nose[1] - L * U[1]);
    trace(g, P);
    if (plain) {
      g.fillStyle = front ? M.front : M.back;
      g.fill();
    } else {
      g.clip();
      if (r) {
        g.beginPath();
        g.roundRect(0, -0.5, L, 1, r);
        g.clip();
      }
      g.drawImage(front ? tex.front : tex.back, 0, -0.5, L, 1);
    }
    const a = lit < 1 ? (1 - lit) * 0.44 : (lit - 1) * 0.5;
    if (a > 0.004) {
      g.fillStyle = rgba(lit < 1 ? "#12261f" : "#ffffff", a);
      if (plain) g.fill();
      else g.fillRect(0, -0.5, L, 1);
    }
    g.restore();
  };
  const still = place((v) => v, 1),
    crease = (a) => [-Math.cos(a), Math.sin(a), 0];

  if (open < 1) {
    /* the plane: the middle folded up into a keel, the wings folded back down */
    const up = shut * (TAU / 4 - 0.13),
      down = shut * (TAU / 4 - 0.34),
      X = [1, 0, 0],
      k = crease(KEEL),
      halves = [1, -1].map((h) => ({
        h,
        keel: place((v) => turn(v, X, up), h),
        wing: place((v) => turn(turn(v, k, down), X, up), h),
      }));
    // The half further from us first.
    if (ey[2] > 0) halves.reverse();
    for (const { h, keel, wing } of halves) {
      const P = [
        [h > 0 ? parts.keel : flip(parts.keel), keel],
        [h > 0 ? parts.wing : flip(parts.wing), wing],
      ];
      // The wing is on the outer side of its keel: in front when we look from there.
      if (keel.n[2] > 0) P.reverse();
      for (const [p, at] of P) piece(top, p, at, M.dart);
    }
    return;
  }
  const [a, body, tuck, flap, before, after] =
      open < 2
        ? [EDGE, parts.body, true, parts.edge, M.dart, M.house]
        : [CORNER, parts.house, false, parts.corner, M.house, M.flat],
    q = open < 2 ? open - 1 : clamp(open - 2, 0, 1);
  if (q >= 1 && open >= 3)
    return piece(under, whole(sector(L, 0, TAU / 4)), still, M.flat);
  piece(under, body, still, after ?? before);
  if (tuck) {
    // The corners are still folded in, over the writing.
    top.save();
    clipTo(top, body, still, nose, L);
    piece(top, parts.tuck, still, M.house);
    top.restore();
  }
  for (const h of [1, -1])
    piece(
      top,
      h > 0 ? flap : flip(flap),
      place((v) => turn(v, crease(a), -(1 - q) * (TAU / 2 - 0.02)), h),
      after,
    );
}
function clipTo(g, P, { U, V }, nose, L) {
  g.beginPath();
  P.forEach(([x, y]) =>
    g.lineTo(
      nose[0] + (x - L) * U[0] + y * V[0],
      nose[1] + (x - L) * U[1] + y * V[1],
    ),
  );
  g.closePath();
  g.clip();
}

/** The outline of the paper lying flat at this stage, in sheet measure. */
export const flatPart = (M, open) => (open < 2 ? M.parts.body : M.parts.house);

/* ---------- flight ---------- */

/** A smooth line through points; at(u) gives the place and heading u of the way along. */
export function route(points) {
  const C = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p = [-1, 0, 1, 2].map(
      (k) => points[clamp(i + k, 0, points.length - 1)],
    );
    // Evenly paced however far apart the points are (centripetal).
    const T = [0];
    for (let k = 1; k < 4; k++)
      T.push(
        T[k - 1] +
          Math.max(
            1e-3,
            Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]) ** 0.5,
          ),
      );
    for (let j = 0; j < 20; j++) {
      const t = T[1] + ((T[2] - T[1]) * j) / 20,
        mix = (a, b, ta, tb) =>
          a.map((v, d) => (v * (tb - t) + b[d] * (t - ta)) / (tb - ta)),
        a1 = mix(p[0], p[1], T[0], T[1]),
        a2 = mix(p[1], p[2], T[1], T[2]),
        a3 = mix(p[2], p[3], T[2], T[3]),
        b1 = mix(a1, a2, T[0], T[2]),
        b2 = mix(a2, a3, T[1], T[3]);
      C.push(mix(b1, b2, T[1], T[2]));
    }
  }
  C.push(points.at(-1));
  const far = [0];
  for (let i = 1; i < C.length; i++)
    far.push(
      far[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]),
    );
  const len = far.at(-1);
  // Headings unwound, so a loop turns all the way round.
  const head = [];
  for (let i = 0; i < C.length; i++) {
    const a = C[Math.max(0, i - 1)],
      b = C[Math.min(C.length - 1, i + 1)],
      h = Math.atan2(b[1] - a[1], b[0] - a[0]),
      last = head[i - 1] ?? h;
    head.push(last + Math.atan2(Math.sin(h - last), Math.cos(h - last)));
  }
  return {
    len,
    end: head.at(-1),
    at(u) {
      const d = clamp(u, 0, 1) * len;
      let lo = 1,
        hi = C.length - 1;
      while (lo < hi) {
        const k = (lo + hi) >> 1;
        far[k] < d ? (lo = k + 1) : (hi = k);
      }
      const f = (d - far[lo - 1]) / (far[lo] - far[lo - 1] || 1),
        mix = (a, b) => a + (b - a) * f;
      return {
        x: mix(C[lo - 1][0], C[lo][0]),
        y: mix(C[lo - 1][1], C[lo][1]),
        heading: mix(head[lo - 1], head[lo]),
      };
    },
  };
}
