// Snowballs thrown at the screen: three burst on the glass at the sides, the last one right
// in the middle. Its snow cracks, comes loose in lumps and falls, and the number is behind it.
// The snow is modelled as a height map and lit, so it has real thickness.
import {
  clamp,
  easeOut,
  mixUp,
  paintGlow,
  pick,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  easeBack,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const SOFT = 128;
/** Cloudy noise around 0 that repeats every SOFT steps, read with cloud(x, y). */
export function makeCloud() {
  const n = new Float32Array(SOFT * SOFT);
  for (const [cells, amp] of [
    [4, 0.5],
    [8, 0.28],
    [16, 0.17],
    [32, 0.12],
  ]) {
    const v = Array.from({ length: cells * cells }, () => rnd(-1, 1)),
      step = SOFT / cells;
    for (let y = 0; y < SOFT; y++)
      for (let x = 0; x < SOFT; x++) {
        const cx = Math.floor(x / step),
          cy = Math.floor(y / step),
          fx = smooth(x / step - cx),
          fy = smooth(y / step - cy),
          x1 = (cx + 1) % cells,
          y1 = ((cy + 1) % cells) * cells,
          y0 = cy * cells;
        n[y * SOFT + x] +=
          amp *
          lerp(
            lerp(v[y0 + cx], v[y0 + x1], fx),
            lerp(v[y1 + cx], v[y1 + x1], fx),
            fy,
          );
      }
  }
  return (x, y) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      a = (iy & 127) * SOFT,
      b = ((iy + 1) & 127) * SOFT,
      l = ix & 127,
      r = (ix + 1) & 127;
    return (
      (n[a + l] * (1 - fx) + n[a + r] * fx) * (1 - fy) +
      (n[b + l] * (1 - fx) + n[b + r] * fx) * fy
    );
  };
}

/**
 * Lights a height map from the upper left: white where it faces the light, blue where not.
 * dye: 256 colours from the darkest to the lightest, r, g, b one after another, for snow
 * that is not white.
 */
export function light(h, cover, w, H, dye) {
  const img = new ImageData(w, H),
    d = img.data;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        a = cover[i];
      if (a <= 0) continue;
      const nx = h[i - 1] - h[i + 1],
        ny = h[i - w] - h[i + w],
        lit = (1.02 - 0.5 * nx - 0.68 * ny) / Math.sqrt(nx * nx + ny * ny + 4),
        q = clamp(lit * 1.72 - 0.02, 0, 1),
        spark = Math.random(),
        s = clamp(q + (spark - 0.5) * 0.05 + (spark > 0.996 ? 0.3 : 0), 0, 1),
        j = i * 4;
      if (dye) {
        const c = Math.round(s * 255) * 3;
        d[j] = dye[c];
        d[j + 1] = dye[c + 1];
        d[j + 2] = dye[c + 2];
        d[j + 3] = 255 * a;
        continue;
      }
      // Shadow blue, then the pale blue of thin snow, then white.
      d[j] = s < 0.5 ? 118 + 176 * s : 206 + 96 * (s - 0.5);
      d[j + 1] = s < 0.5 ? 148 + 150 * s : 223 + 62 * (s - 0.5);
      d[j + 2] = s < 0.5 ? 172 + 122 * s : 233 + 44 * (s - 0.5);
      d[j + 3] = 255 * a;
    }
  return img;
}
export const asPic = (img, size) => {
  const p = pic(img.width, img.height, img.width / 2, img.height / 2, 1, (g) =>
    g.putImageData(img, 0, 0),
  );
  p.w /= size;
  p.h /= size;
  p.ox /= size;
  p.oy /= size;
  return p;
};

/**
 * The snow a ball leaves on the glass: a thick lumpy middle, rx by ry, with arms and drops
 * thrown outwards. size: pixels per unit.
 */
export function splatMap(rx, ry, size, cloud, arms) {
  const reach = arms ? 1.72 : 1.35,
    w = Math.ceil(rx * reach * 2 * size),
    H = Math.ceil(ry * reach * 2 * size),
    sum = new Float32Array(w * H);
  const lump = (x, y, r, amp = 1, long = 1, a = 0) => {
    const cx = w / 2 + x * size,
      cy = H / 2 + y * size,
      R = r * size,
      far = R * long,
      cos = Math.cos(a),
      sin = Math.sin(a);
    const x1 = Math.min(w - 2, cx + far),
      y1 = Math.min(H - 2, cy + far);
    for (let py = Math.max(1, Math.floor(cy - far)); py < y1; py++)
      for (let px = Math.max(1, Math.floor(cx - far)); px < x1; px++) {
        const dx = px - cx,
          dy = py - cy,
          u = (dx * cos + dy * sin) / far,
          v = (dy * cos - dx * sin) / R,
          q = 1 - u * u - v * v;
        if (q > 0) sum[py * w + px] += amp * q * q;
      }
  };
  lump(0, 0, Math.min(rx, ry) * 0.95, 1.1, rx / ry);
  const n = arms ? 11 : 4;
  for (let i = 0; i < n; i++) {
    const a = ((i + rnd(-0.25, 0.25)) / n) * TAU,
      d = rnd(0.5, 0.66);
    lump(
      Math.cos(a) * rx * d,
      Math.sin(a) * ry * d,
      Math.min(rx, ry) * rnd(0.36, 0.5),
      rnd(0.7, 1),
    );
  }
  // Short thick tongues all round, a few of them long and breaking up.
  for (let i = 0; i < arms; i++) {
    const a = ((i + rnd(-0.6, 0.6)) / arms) * TAU,
      cos = Math.cos(a),
      sin = Math.sin(a),
      len = i % 4 ? rnd(0.92, 1.12) : rnd(1.2, 1.5),
      wide = ry * rnd(0.09, 0.19);
    for (let d = 0.72; d < len; d += 0.07) {
      const q = (d - 0.72) / (len - 0.72);
      if (q > 0.5 && Math.random() < 0.3) continue;
      const off = ry * rnd(-0.05, 0.05);
      lump(
        cos * rx * d - sin * off,
        sin * ry * d + cos * off,
        wide * (1 - 0.72 * q) * rnd(0.7, 1.25),
        0.95,
        rnd(1, 1.5),
        a,
      );
    }
  }
  // And crumbs flung out, fewer and smaller the further they went.
  for (let i = 0; i < arms * 5; i++) {
    const a = rnd(0, TAU),
      far = rnd(0, 1) ** 1.7,
      d = 1 + 0.66 * far;
    lump(
      Math.cos(a) * rx * d,
      Math.sin(a) * ry * d,
      ry * rnd(0.012, 0.05) * (1.2 - 0.7 * far),
      1.3,
      rnd(1, 2.1),
      a,
    );
  }
  const h = new Float32Array(w * H),
    cover = new Float32Array(w * H),
    f = 128 / (ry * 1.5 * size),
    deep = ry * size * 0.2;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (sum[i] < 0.03) continue;
      const c = cloud(x * f, y * f),
        e = sum[i] + c * 0.24 + cloud(x * f * 5, y * f * 5) * 0.12 - 0.2;
      if (e <= 0) continue;
      cover[i] = Math.min(1, e / 0.05);
      // A steep round edge, then a gently heaped top.
      const edge = Math.min(1, e / 0.5);
      h[i] =
        deep *
        (Math.sqrt(edge * (2 - edge)) +
          0.42 * Math.min(2.6, sum[i]) +
          0.34 * c +
          0.1 * cloud(x * f * 3.7 + 40, y * f * 3.7) +
          0.013 * cloud(x * f * 11, y * f * 11 + 70));
    }
  return { h, cover, w, H };
}

/** The splat with cracks through it, cut along them into the lumps that will fall. */
function crumble(map, rx, ry, size, cloud) {
  const { h, cover, w, H } = map,
    seeds = [],
    f = 128 / (ry * size);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      const x =
          ((i + (j % 2 ? 0.25 : -0.25) + rnd(-0.28, 0.28)) / 2.5 - 1) * 0.95,
        y = ((j + rnd(-0.28, 0.28)) / 1.5 - 1) * 0.8;
      seeds.push({
        x: w / 2 + x * rx * size,
        y: H / 2 + y * ry * size,
        x0: w,
        y0: H,
        x1: 0,
        y1: 0,
      });
    }
  const own = new Uint8Array(w * H),
    cut = new Float32Array(h),
    gap = ry * size * 0.05,
    deep = ry * size * 0.13;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!cover[i]) continue;
      const px =
          x + cloud(x * f, y * f) * gap * 5 + cloud(y * f * 5, x * f * 5) * gap,
        py =
          y +
          cloud(x * f + 60, y * f) * gap * 5 +
          cloud(x * f * 5, y * f * 5) * gap;
      let near = 1e9,
        next = 1e9,
        who = 0;
      for (let s = 0; s < seeds.length; s++) {
        const dx = seeds[s].x - px,
          dy = seeds[s].y - py,
          q = dx * dx + dy * dy;
        if (q < near) {
          next = near;
          near = q;
          who = s;
        } else if (q < next) next = q;
      }
      own[i] = who;
      const S = seeds[who],
        q = Math.min(1, (Math.sqrt(next) - Math.sqrt(near)) / (gap * 2));
      cut[i] -= deep * (1 - q) ** 2;
      if (x < S.x0) S.x0 = x;
      if (x > S.x1) S.x1 = x;
      if (y < S.y0) S.y0 = y;
      if (y > S.y1) S.y1 = y;
    }
  const all = light(cut, cover, w, H).data;
  return seeds
    .filter((s) => s.x1 > s.x0)
    .map((s) => {
      const id = seeds.indexOf(s),
        cw = s.x1 - s.x0 + 1,
        ch = s.y1 - s.y0 + 1,
        img = new ImageData(cw, ch),
        from = new Uint32Array(all.buffer),
        to = new Uint32Array(img.data.buffer);
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const i = (y + s.y0) * w + x + s.x0;
          if (own[i] === id) to[y * cw + x] = from[i];
        }
      const p = asPic(img, size);
      return {
        p,
        x: ((s.x0 + s.x1) / 2 - w / 2) / size,
        y: ((s.y0 + s.y1) / 2 - H / 2) / size,
      };
    });
}

/** A snowball part way through its roll: the light stays, the lumps turn. */
export function ballPic(r, size, turn, cloud, dye) {
  const w = Math.ceil(r * 2.3 * size),
    h = new Float32Array(w * w),
    cover = new Float32Array(w * w),
    R = r * size,
    f = 60 / R,
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++) {
      const dx = x - w / 2,
        dy = y - w / 2,
        u = (dx * cos + dy * sin) * f + 64,
        v = (dy * cos - dx * sin) * f + 64,
        c = cloud(u, v),
        d = Math.hypot(dx, dy) / (R * (1 + 0.16 * c));
      if (d >= 1) continue;
      cover[y * w + x] = Math.min(1, (1 - d) * R * 0.5);
      h[y * w + x] =
        R *
        (0.95 * Math.sqrt(1 - d * d) + 0.16 * c + 0.03 * cloud(u * 4, v * 4));
    }
  return asPic(light(h, cover, w, w, dye), size);
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live, still } = layer(c);
  const cloud = makeCloud(),
    size = Math.min(1, k * 0.62),
    CX = W / 2,
    CY = H * 0.55,
    RY = H * 0.29,
    RX = Math.min(RY * 1.24, W * 0.3);
  // The shape of a splat, dark and soft: its shadow on the stage.
  const shadowOf = (p) =>
    pic(
      p.w + H * 0.08,
      p.h + H * 0.08,
      p.ox + H * 0.04,
      p.oy + H * 0.04,
      0.4,
      (g) => {
        g.shadowColor = "rgba(2,16,13,.62)";
        g.shadowBlur = H * 0.03 * 0.4;
        g.shadowOffsetX = 4000 + H * 0.007 * 0.4;
        g.shadowOffsetY = H * 0.02 * 0.4;
        g.drawImage(p.cv, -p.ox - 4000 / 0.4, -p.oy, p.w, p.h);
      },
    );
  const spots = mixUp([
    [0.19, 0.36],
    [0.82, 0.34],
    [0.16, 0.76],
    [0.84, 0.75],
  ])
    .slice(0, 3)
    .sort((a, b) => a[0] - b[0]);
  if (Math.random() < 0.5) spots.reverse();
  // Never two in a row on the same side.
  if (spots[0][0] < 0.5 === spots[1][0] < 0.5)
    [spots[1], spots[2]] = [spots[2], spots[1]];
  const hits = [0.15, 0.27, 0.38, 0.51].map((at, i) => {
    const main = i === 3,
      r = main ? RY : H * rnd(0.105, 0.13),
      map = splatMap(
        main ? RX : r * rnd(1, 1.15),
        r,
        size,
        cloud,
        main ? 19 : 13,
      ),
      p = asPic(light(map.h, map.cover, map.w, map.H), size);
    return {
      main,
      map,
      p,
      shade: shadowOf(p),
      r,
      at: at * D,
      x: main ? CX : (spots[i][0] + rnd(-0.02, 0.02)) * W,
      y: main ? CY : (spots[i][1] + rnd(-0.03, 0.03)) * H,
      from: [W * (i % 2 ? rnd(0.7, 0.9) : rnd(0.1, 0.3)), H * rnd(0.84, 0.95)],
      roll: rnd(0, TAU),
      done: false,
    };
  });
  const big = hits[3],
    OPEN = D * 0.585;
  const lumps = crumble(big.map, RX, RY, size, cloud).map((l) => ({
    ...l,
    // The lower ones go first and those above follow, with nothing left to hold them.
    at: OPEN + D * (0.1 * (0.5 - l.y / RY / 2.4) + rnd(0, 0.035)),
    vx: (l.x / RX) * H * rnd(0.1, 0.34),
    va: rnd(-1, 1) * 2,
    slip: H * rnd(0.008, 0.02),
    loose: false,
  }));
  const BR = H * 0.12,
    balls = Array.from({ length: 8 }, (_, i) =>
      ballPic(BR, size, (i / 8) * TAU, cloud),
    ),
    clump = (r, q) => {
      const m = splatMap(r * 1.15, r * 0.85, q, cloud, 0);
      return asPic(light(m.h, m.cover, m.w, m.H), q);
    },
    clumps = [0, 1, 2].map(() => clump(H * 0.034, k * 0.9)),
    crumbs = [0, 1, 2, 3, 4].map(() => clump(H * 0.02, k)),
    puff = paintGlow(H * 0.05, "232,242,248", 1),
    fleck = pic(16, 16, 8, 8, 2, (g) => {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 8, [
        [0, "#ffffff"],
        [0.5, "rgba(244,250,253,.9)"],
        [1, "rgba(230,242,248,0)"],
      ]);
      g.fillRect(-8, -8, 16, 16);
    });
  // The film of slush that is left on the glass where the big one was.
  const film = pic(RX * 2.6, RY * 2.6, RX * 1.3, RY * 1.3, 0.5, (g) => {
    for (let i = 0; i < 60; i++) {
      const a = rnd(0, TAU),
        q = Math.sqrt(rnd(0, 0.85)),
        x = Math.cos(a) * q * RX,
        y = Math.sin(a) * q * RY,
        s = RY * rnd(0.1, 0.3);
      g.fillStyle = rad(g, x, y, 0, x, y, s, [
        [0, "rgba(206,226,236,.07)"],
        [1, "rgba(206,226,236,0)"],
      ]);
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  });

  const wet = still(),
    back = live();
  const num = number(
    c,
    root,
    CX,
    CY,
    c.fit(RX * 2.16),
    "color:#f8fbff;opacity:0;text-shadow:0 .018em 0 #b3c7d5,0 .036em 0 #8fa9bb,0 .07em .14em #03140fd0",
  );
  c.final(num);
  const front = live();

  let bits = [],
    slides = [],
    knock = -1e9,
    force = 0;
  const throwSnow = (x, y, n, r, v, up = 0) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        q = rnd(0.25, 1),
        lump = Math.random() < 0.3;
      bits.push({
        x: x + Math.cos(a) * r * rnd(0.3, 1),
        y: y + Math.sin(a) * r * rnd(0.3, 1),
        vx: Math.cos(a) * v * q,
        vy: Math.sin(a) * v * q - up,
        s: lump ? rnd(0.25, 0.8) : H * rnd(0.0022, 0.006),
        crumb: lump ? pick(crumbs) : null,
        a: rnd(-0.6, 0.6),
        age: 0,
        life: rnd(0.35, 0.9),
      });
    }
  };
  // Where a ball is, q of the way from the thrower to the glass, in perspective.
  const FLY = D * 0.17,
    EYE = [W / 2, H * 0.44];
  const place = (b, q) => {
    const z = 1 + 6.5 * (1 - q),
      lob = Math.sin(Math.PI * q) * H * 0.62;
    return [
      EYE[0] + lerp((b.from[0] - EYE[0]) * 7.5, b.x - EYE[0], q) / z,
      EYE[1] + (lerp((b.from[1] - EYE[1]) * 7.5, b.y - EYE[1], q) - lob) / z,
      1 / z,
    ];
  };

  // For snowballReveal.js: once go is set, what is left on the glass loses its hold.
  const rv = (num.rv = { go: false, crumbs, fleck });
  let since = 0;
  const loose = (i) => {
    const q = Math.max(0, since - 60 * i) / 1000;
    return H * (0.22 * q + 2.5 * q * q);
  };

  await play(c, (t, dt, sec) => {
    if (rv.go) since += dt;
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    // Each hit knocks the glass.
    const jolt = Math.exp(-(t - knock) / 55) * force;
    const jx = Math.sin(t / 8) * jolt,
      jy = Math.cos(t / 9.5) * jolt;
    g.translate(jx, jy);
    f.translate(jx, jy);

    for (const [i, b] of hits.entries()) {
      if (!b.done && t >= b.at) {
        b.done = true;
        knock = t;
        force = H * (b.main ? 0.014 : 0.006);
        throwSnow(
          b.x,
          b.y,
          b.main ? 90 : 36,
          b.r * 0.6,
          H * (b.main ? 1.5 : 0.95),
          H * 0.12,
        );
        if (!b.main)
          for (let i = 0; i < 3; i++)
            slides.push({
              p: clumps[(i + slides.length) % 3],
              x: b.x + b.r * (i - 1 + rnd(-0.25, 0.25)) * 0.6,
              y: b.y + b.r * rnd(0.35, 0.6),
              s: rnd(0.6, 1.2),
              v: rnd(0.12, 0.3) * H,
              wait: b.at + D * rnd(0.03, 0.09),
              ph: rnd(0, TAU),
              last: null,
            });
      }
      if (t < b.at) continue;
      const q = span(t, b.at, b.at + D * 0.06),
        land = 0.55 + 0.45 * easeBack(q),
        sag = b.main
          ? 0
          : smooth(span(t, b.at + D * 0.1, D * 1.5)) * b.r * 0.22;
      if (b.main) continue;
      const y = b.y + sag + loose(i);
      if (y > H * 1.4) continue;
      putAt(g, b.shade, b.x, y, { sx: land, o: q });
      putAt(g, b.p, b.x, y, {
        sx: land * (1 - (sag / b.r) * 0.1),
        sy: land * (1 + (sag / b.r) * 0.3),
      });
    }

    // Clumps creep down the glass, catching and slipping, and leave it wet behind them.
    for (const s of slides) {
      if (t > s.wait) {
        if (rv.go) s.y += (H * (0.3 + since / 260) * since * sec) / 260;
        s.y += s.v * (0.35 + Math.max(0, Math.sin(t / 95 + s.ph)) * 1.6) * sec;
        s.x += Math.sin(s.y / (H * 0.021) + s.ph) * H * 0.008 * sec;
        const w = H * 0.02 * s.s,
          y = Math.round(s.y * k) / k;
        if (s.last !== null && y > s.last) {
          wet.g.fillStyle = lin(wet.g, s.x - w, 0, s.x + w, 0, [
            [0, "rgba(226,240,246,.2)"],
            [0.14, "rgba(190,214,222,.12)"],
            [0.8, "rgba(6,30,26,.1)"],
            [0.95, "rgba(236,247,250,.22)"],
            [1, "rgba(226,240,246,0)"],
          ]);
          wet.g.fillRect(s.x - w, s.last, w * 2, y - s.last);
        }
        s.last = Math.max(s.last ?? 0, y);
      }
      putAt(g, s.p, s.x, s.y, {
        sx: s.s,
        sy: s.s * 1.12,
        o: span(t, s.wait - D * 0.04, s.wait),
      });
    }

    // The big one: whole, then cracked, then gone lump by lump.
    if (t >= big.at) {
      const q = span(t, big.at, big.at + D * 0.055),
        land = 0.5 + 0.5 * easeBack(q),
        crack = span(t, OPEN - D * 0.045, OPEN),
        gone = span(t, OPEN + D * 0.04, OPEN + D * 0.2);
      num.style.opacity = crack;
      putAt(g, film, CX, CY, { o: 1 - span(t, D * 0.9, D * 1.3) * 0.7 });
      putAt(g, big.shade, CX, CY, { sx: land, o: q * (1 - gone) });
      if (crack < 1) putAt(f, big.p, CX, CY, { sx: land });
      if (crack > 0)
        for (const l of lumps) {
          const go = Math.max(0, t - l.at) / D,
            slide = smooth(span(t, OPEN - D * 0.02, l.at));
          if (go > 0 && !l.loose) {
            l.loose = true;
            throwSnow(CX + l.x, CY + l.y, 7, H * 0.05, H * 0.12);
          }
          const y = CY + l.y + l.slip * slide + 11.5 * H * go * go;
          if (y > H * 1.3) continue;
          putAt(f, l.p, CX + l.x + l.vx * go * 1.4, y, {
            a: l.va * go * (1 + go * 3),
            sx: 1 - go * 0.5,
            o: crack,
          });
        }
    }

    for (const b of hits) {
      const q = (t - b.at) / FLY + 1;
      if (q <= 0 || q > 1.06) continue;
      const [x, y, s] = place(b, Math.min(1, q)),
        r = (b.main ? 1.05 : 0.6) * s,
        frame = balls[Math.floor(((b.roll + q * 9) / TAU) * 8) & 7];
      // Two fainter balls behind it for the speed, and the powder it sheds.
      for (let i = 2; i > 0; i--) {
        const [gx, gy, gs] = place(b, Math.max(0, q - i * 0.035));
        putAt(f, frame, gx, gy, { sx: (r / s) * gs, o: 0.2 });
      }
      const flat = span(q, 0.97, 1.06);
      putAt(f, frame, x, y, {
        sx: r * (1 + flat * 0.35),
        o: Math.min(1, q * 6),
      });
      if (q > 0.25 && q < 1 && Math.random() < sec * 90)
        bits.push({
          x: x + rnd(-1, 1) * BR * r,
          y: y + rnd(-1, 1) * BR * r,
          vx: rnd(-1, 1) * H * 0.08,
          vy: rnd(-0.4, 1) * H * 0.08,
          s: H * rnd(0.003, 0.007) * (0.4 + s),
          crumb: null,
          age: 0,
          life: rnd(0.25, 0.5),
        });
    }

    // A breath of powder at each hit, and everything that was knocked off.
    for (const b of hits) {
      const q = span(t, b.at, b.at + D * 0.2);
      if (q <= 0 || q >= 1) continue;
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + b.roll,
          d = b.r * (0.75 + 0.75 * easeOut(q)),
          r = b.r * (0.35 + 0.45 * easeOut(q));
        f.globalAlpha = 0.3 * (1 - q);
        f.drawImage(
          puff.cv,
          b.x + Math.cos(a) * d - r,
          b.y + Math.sin(a) * d - r,
          r * 2,
          r * 2,
        );
      }
    }
    bits = bits.filter((p) => (p.age += sec) < p.life && p.y < H * 1.05);
    const drag = Math.exp(-1.7 * sec);
    for (const p of bits) {
      p.vx *= drag;
      p.vy = p.vy * drag + H * 2.3 * sec;
      p.x += p.vx * sec;
      p.y += p.vy * sec;
      f.globalAlpha = Math.min(1, (1 - p.age / p.life) * 3);
      if (p.crumb) putAt(f, p.crumb, p.x, p.y, { a: p.a, sx: p.s });
      else f.drawImage(fleck.cv, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
    }
    f.globalAlpha = 1;
  });
}
