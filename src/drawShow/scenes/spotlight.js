// The lights are out over a wall of little enamel number plates on brass nails. A searchlight
// from above wanders over them, sweeps past the right one, hesitates, comes back and stays;
// that plate leaves its nail and comes forward into the light.
import { clamp, easeInOut, flying, mixUp, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  CREAM,
  disc,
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

const DARK = "3,12,9";
const FONT = (s) => `800 ${s}px Manrope, sans-serif`;

/** The size of a plate whose number is F high. */
export const plateSize = (F, len) => ({
  w: F * (0.66 * len + 0.66),
  h: F * 1.52,
});

/** An enamel plate in a brass rim, about its middle, with its eyelet above. */
export function paintPlate(F, len, k, text) {
  const { w, h } = plateSize(F, len),
    r = h * 0.2;
  return pic(w * 1.2, h * 1.5, w * 0.6, h * 0.82, k, (g) => {
    const plate = (inset, y = 0) =>
      box(
        g,
        -w / 2 + inset,
        -h / 2 + inset + y,
        w - inset * 2,
        h - inset * 2,
        Math.max(1, r - inset * 0.8),
      );
    // The eyelet it hangs by.
    const ey = -h / 2 - F * 0.08;
    g.fillStyle = lin(g, -F * 0.17, ey, F * 0.17, ey + F * 0.1, BRASS);
    g.beginPath();
    g.arc(0, ey, F * 0.17, 0, TAU);
    g.arc(0, ey - F * 0.01, F * 0.075, 0, TAU, true);
    g.fill();
    g.fillStyle = "#3f2c0c";
    plate(0, F * 0.035);
    g.fill();
    g.fillStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, BRASS);
    plate(0);
    g.fill();
    g.strokeStyle = "rgba(255,248,220,.6)";
    g.lineWidth = F * 0.012;
    plate(F * 0.008);
    g.stroke();
    // The enamel lies a little sunk in the rim.
    const t = F * 0.075;
    g.fillStyle = "#33240a";
    plate(t - F * 0.012);
    g.fill();
    g.save();
    plate(t);
    g.clip();
    g.fillStyle = rad(g, -w * 0.2, -h * 0.34, 0, 0, 0, w * 0.68, [
      [0, "#3a7a63"],
      [0.45, "#1d5342"],
      [1, "#0a2a20"],
    ]);
    g.fillRect(-w / 2, -h / 2, w, h);
    // The gloss of the glaze.
    g.fillStyle = lin(g, 0, -h / 2, 0, h * 0.06, [
      [0, "rgba(255,255,255,.26)"],
      [1, "rgba(255,255,255,.02)"],
    ]);
    g.beginPath();
    g.moveTo(-w / 2, -h / 2);
    g.lineTo(w / 2, -h / 2);
    g.lineTo(w / 2, -h * 0.2);
    g.quadraticCurveTo(0, -h * 0.02, -w / 2, h * 0.1);
    g.fill();
    g.restore();
    g.strokeStyle = "rgba(255,244,220,.55)";
    g.lineWidth = F * 0.016;
    plate(t + F * 0.055);
    g.stroke();
    if (!text) return;
    g.font = FONT(F);
    g.textAlign = "center";
    const m = g.measureText("0"),
      base = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    g.fillStyle = "rgba(2,20,14,.8)";
    g.fillText(text, 0, base + F * 0.035);
    g.fillStyle = CREAM;
    g.fillText(text, 0, base);
  });
}
const paintShadow = (F, len, k, soft) => {
  const { w, h } = plateSize(F, len);
  return pic(w * 1.7, h * 1.9, w * 0.85, h * 0.95, k, (g) => {
    g.shadowColor = "rgba(1,10,7,.85)";
    g.shadowBlur = F * soft * k;
    g.shadowOffsetX = w * 4 * k;
    box(g, -w / 2 - w * 4, -h / 2, w, h, h * 0.2);
    g.fill();
  });
};
/** The brass nail at 0, 0, and the cord down to the eyelet. */
const paintNail = (F, drop, k) =>
  pic(F, drop + F * 0.6, F * 0.5, F * 0.3, k, (g) => {
    g.lineWidth = F * 0.05;
    g.lineCap = "round";
    g.strokeStyle = "#cbb68a";
    g.beginPath();
    g.moveTo(-F * 0.03, 0);
    g.lineTo(-F * 0.06, drop);
    g.moveTo(F * 0.03, 0);
    g.lineTo(F * 0.06, drop);
    g.stroke();
    const r = F * 0.12;
    g.fillStyle = "rgba(2,14,10,.6)";
    disc(g, r * 0.3, r * 0.4, r * 1.1);
    g.fill();
    g.fillStyle = rad(g, -r * 0.4, -r * 0.4, 0, 0, 0, r, [
      [0, "#fbf1d0"],
      [0.5, "#b8975a"],
      [1, "#5d4419"],
    ]);
    disc(g, 0, 0, r);
    g.fill();
  });

export async function scene(c) {
  const { W, H, D, len, text } = c;
  const { root, k, live } = layer(c);
  const F = Math.min(c.fit(W * 0.6), H * 0.31),
    S = H * 0.058 * Math.min(1, 3 / len),
    small = plateSize(S, len),
    big = plateSize(F, len),
    drop = S * 0.42,
    hang = drop + S * 0.08 + small.h / 2,
    AT = { x: W / 2, y: H * 0.555 },
    r0 = H * 0.215;

  // Seven by four nails, not quite in line; one of them is the one.
  const cells = [];
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 7; x++)
      cells.push({
        x: W * (0.05 + (0.9 * (x + 0.5 + (y % 2 ? 0.14 : -0.14))) / 7),
        y: H * (0.215 + 0.196 * y),
        a0: rnd(-0.05, 0.05),
      });
  for (const p of cells) {
    p.x += rnd(-0.012, 0.012) * W;
    p.y += rnd(-0.016, 0.016) * H;
    p.a = p.a0;
    p.va = 0;
  }
  const win = cells[Math.floor(rnd(0, cells.length - 0.01))],
    seen = new Set([text]);
  for (const p of cells) {
    let label = c.label();
    for (let n = 0; n < 12 && seen.has(label); n++) label = c.label();
    seen.add(label);
    p.pic = paintPlate(S, len, k, p === win ? text : label);
  }
  const nail = paintNail(S, drop, k),
    shade = paintShadow(S, len, k, 0.28),
    plate = paintPlate(F, len, k),
    bigShade = paintShadow(F, len, 0.4, 0.4);
  // The brass rim alone: what still shows of a plate just outside the light.
  const rim = pic(
    small.w * 1.1,
    small.h * 1.1,
    small.w * 0.55,
    small.h * 0.55,
    k,
    (g) => {
      g.strokeStyle = "#e9d6a4";
      g.lineWidth = S * 0.05;
      box(g, -small.w / 2, -small.h / 2, small.w, small.h, small.h * 0.2);
      g.stroke();
    },
  );
  const pool = pic(200, 200, 100, 100, 1, (g) => {
    g.fillStyle = rad(g, -8, -10, 0, 0, 0, 100, [
      [0, "rgba(255,246,218,.34)"],
      [0.45, "rgba(255,244,212,.2)"],
      [0.8, "rgba(240,240,208,.07)"],
      [1, "rgba(240,240,208,0)"],
    ]);
    g.fillRect(-100, -100, 200, 200);
  });
  // The beam in the air, from the lamp at 0, 0 to 400 along x, 200 wide there.
  const beam = pic(400, 220, 0, 110, 1, (g) => {
    for (let i = 0; i < 26; i++) {
      const q = 1 - i / 26;
      g.fillStyle = lin(g, 0, 0, 400, 0, [
        [0, "rgba(255,240,206,.032)"],
        [0.55, "rgba(255,240,206,.017)"],
        [1, "rgba(255,246,222,0)"],
      ]);
      g.beginPath();
      g.moveTo(0, -4 * q);
      g.lineTo(400, -100 * q);
      g.lineTo(400, 100 * q);
      g.lineTo(0, 4 * q);
      g.fill();
    }
  });
  const mote = pic(12, 12, 6, 6, 2, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 6, [
      [0, "rgba(255,250,230,1)"],
      [0.4, "rgba(255,250,230,.5)"],
      [1, "rgba(255,250,230,0)"],
    ]);
    g.fillRect(-6, -6, 12, 12);
  });
  const dust = Array.from({ length: 90 }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    s: H * rnd(0.0016, 0.0052),
    a: rnd(0, TAU),
    v: H * rnd(0.01, 0.04),
  }));

  // The way of the light: two other plates far apart, past the right one, and back to it.
  const face = (p) => ({ x: p.x, y: p.y + hang }),
    goal = face(win),
    far = mixUp(cells.filter((p) => p !== win)).map(face),
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    p2 = far.find((p) => dist(p, goal) > W * 0.36) ?? far[0],
    p1 =
      far.find((p) => dist(p, p2) > W * 0.32 && dist(p, goal) > W * 0.2) ??
      far[1],
    past = dist(p2, goal),
    p3 = {
      x: clamp(
        goal.x + ((goal.x - p2.x) / past) * r0 * 1.15,
        W * 0.06,
        W * 0.94,
      ),
      y: clamp(
        goal.y + ((goal.y - p2.y) / past) * r0 * 1.15,
        H * 0.25,
        H * 0.92,
      ),
    },
    way = [
      { a: 0.04, b: 0.25, from: { x: W * 0.5, y: H * 0.3 }, to: p1, bow: 0.16 },
      { a: 0.28, b: 0.47, from: p1, to: p2, bow: -0.18 },
      { a: 0.49, b: 0.64, from: p2, to: p3, bow: 0.06 },
      { a: 0.665, b: 0.755, from: p3, to: goal, bow: 0 },
    ];
  const lightAt = (t) => {
    let q = way[0];
    for (const s of way) if (t >= s.a * D) q = s;
    const u = span(t, q.a * D, q.b * D),
      e = q === way[3] ? easeBack(u) : easeInOut(u),
      side = Math.sin(Math.PI * clamp(e, 0, 1)) * q.bow,
      dx = q.to.x - q.from.x,
      dy = q.to.y - q.from.y;
    return {
      x: q.from.x + dx * e - dy * side,
      y: q.from.y + dy * e + dx * side,
    };
  };

  const view = live();
  const num = number(
    c,
    root,
    AT.x,
    AT.y,
    F,
    `padding:0;line-height:1;letter-spacing:0;font-variant-numeric:normal;color:${CREAM};text-shadow:0 .035em 0 #02140ecc;visibility:hidden`,
  );
  c.final(num);
  // Once the reveal has the plate, the light stays on the place until the scene is gone.
  const rv = (num.rv = { F, plate, shade: bigShade, gone: false });
  const front = live(),
    sparks = flying(front.g, H),
    LOCK = D * 0.755,
    BIG = D * 0.875,
    LAMP = { x: W * 0.5, y: -H * 0.3 };
  let was = lightAt(0),
    rung = false;

  await play(c, (t, dt, sec) => {
    view.begin(t, dt);
    front.begin(t, dt);
    const g = view.g,
      f = front.g;
    const up = span(t, LOCK, BIG),
      grow = easeInOut(up),
      over =
        grow +
        0.035 *
          Math.sin(
            Math.PI * span(t, LOCK + (BIG - LOCK) * 0.7, BIG + D * 0.03),
          ),
      size = lerp(S / F, 1, over),
      lift = Math.sin(Math.PI * grow),
      px = lerp(goal.x, AT.x, grow),
      py = lerp(goal.y, AT.y, grow) - lift * H * 0.04;
    const spot = up > 0 ? { x: px, y: py } : lightAt(t),
      fast = dt ? Math.hypot(spot.x - was.x, spot.y - was.y) / dt : 0,
      out = rv.gone ? 1 : 1 - smooth(span(t, D, D + 420));
    // The lamp strikes, and opens up again for the big plate.
    const on = smooth(span(t, D * 0.05, D * 0.13)),
      strike = 0.12 * Math.exp(-(((t - LOCK) / (D * 0.03)) ** 2)),
      r = lerp(
        r0 * (0.5 + 0.5 * easeBack(on)) * (1 - strike),
        big.w * 0.74,
        grow,
      );

    // The plates, each with its shadow thrown away from the light, swinging a little after it.
    for (const p of cells) {
      const own = p === win && up > 0,
        x = p.x,
        y = p.y + hang,
        dx = x - spot.x,
        dy = y - spot.y,
        off = Math.hypot(dx, dy),
        near = 1 - smooth(span(off, r * 0.3, r * 1.35)),
        cast = 0.2 * Math.min(1, r0 / (off || 1));
      p.va += (-(p.a - p.a0) * 170 - p.va * 4.5) * sec;
      p.va += near * ((spot.x - was.x) / W) * 16;
      p.a += p.va * sec;
      const o = own ? 1 - span(t, LOCK, LOCK + D * 0.03) : 1;
      putAt(g, shade, x + dx * cast + S * 0.1, y + dy * cast + S * 0.2, {
        a: p.a,
        o: (0.35 + 0.65 * near) * o,
      });
      putAt(g, nail, x, p.y, { a: own ? 0 : p.a, o: own ? 0.9 : 1 });
      if (own) continue;
      g.save();
      g.translate(x, p.y);
      g.rotate(p.a);
      putAt(g, p.pic, 0, hang);
      g.restore();
    }

    // The dark, with a hole where the light falls, drawn long when it falls slantwise.
    const slant = Math.atan2(spot.y - LAMP.y, spot.x - LAMP.x),
      long = 1 + 0.16 * Math.abs(Math.cos(slant)) * (1 - grow),
      dark = smooth(span(t, 0, D * 0.12)) * out,
      hole = 1 - on + 0.66 * grow;
    g.save();
    g.translate(spot.x, spot.y);
    g.rotate(slant);
    g.scale(long, 1);
    const shut = (a) =>
      `rgba(${DARK},${dark * lerp(a, 0.945, clamp(hole, 0, 1))})`;
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, r * 1.45, [
      [0, shut(0)],
      [0.42, shut(0.05)],
      [0.6, shut(0.28)],
      [0.72, shut(0.66)],
      [0.84, shut(0.88)],
      [1, shut(0.945)],
    ]);
    const R = W + H;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.globalCompositeOperation = "screen";
    putAt(g, pool, 0, 0, {
      sx: (r * 1.05) / 100,
      o: on * out * lerp(1, 0.55, grow),
    });
    g.restore();
    // Rims that catch a little of it from outside.
    for (const p of cells) {
      const d = Math.hypot(p.x - spot.x, p.y + hang - spot.y) / r,
        o =
          d > 0.8
            ? 0.34 * on * out * Math.exp(-((d - 1.1) ** 2) * 2.6) * (1 - grow)
            : 0;
      if (o < 0.02) continue;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      putAt(g, rim, 0, hang, { o });
      g.restore();
    }
    // The beam, and the dust that shows only inside it.
    const dx = spot.x - LAMP.x,
      dy = spot.y - LAMP.y,
      reach = Math.hypot(dx, dy);
    g.save();
    g.globalCompositeOperation = "screen";
    putAt(g, beam, LAMP.x, LAMP.y, {
      a: slant,
      sx: (reach * 1.08) / 400,
      sy: (r * 0.95) / 100,
      o: on * out * lerp(1, 0.6, grow),
    });
    for (const q of dust) {
      q.a += sec * 0.9;
      q.x += (Math.cos(q.a) * q.v + fast * W * 0.004) * sec;
      q.y += (Math.sin(q.a * 0.7) * q.v + H * 0.012) * sec;
      const u = ((q.x - LAMP.x) * dx + (q.y - LAMP.y) * dy) / reach ** 2,
        v =
          Math.abs((q.x - LAMP.x) * dy - (q.y - LAMP.y) * dx) /
          reach /
          (r * u || 1),
        o =
          (1 - smooth(span(v, 0.45, 1))) *
          (1 - smooth(span(u, 1, 1 + r / reach)));
      putAt(g, mote, q.x, q.y, { sx: q.s / 3, o: o * on * out * 0.85 });
    }
    g.restore();

    // The plate comes forward; the number on it is the real one.
    if (up > 0 && !rv.gone) {
      const tilt = lerp(win.a, 0, smooth(up)) + lift * 0.05;
      putAt(g, bigShade, px + F * 0.06, py + F * (0.1 + 0.16 * lift), {
        a: tilt,
        sx: size,
        o: 0.9 * out,
      });
      putAt(g, plate, px, py, { a: tilt, sx: size });
      num.style.visibility = "visible";
      num.style.transform =
        t < BIG + D * 0.03
          ? `translate(${px - AT.x}px,${py - AT.y}px) rotate(${tilt}rad) scale(${size})`
          : "none";
    }
    // A gleam runs over the glaze as it stops.
    const s = span(t, BIG - D * 0.03, BIG + D * 0.1);
    if (s > 0 && s < 1 && !rv.gone) {
      f.save();
      f.translate(px, py);
      f.scale(size, size);
      box(f, -big.w / 2, -big.h / 2, big.w, big.h, big.h * 0.2);
      f.clip();
      f.transform(1, 0, -0.4, 1, lerp(-0.75, 0.75, smooth(s)) * big.w, 0);
      f.fillStyle = lin(f, -F * 0.3, 0, F * 0.3, 0, [
        [0, "rgba(255,252,236,0)"],
        [0.5, "rgba(255,252,236,.4)"],
        [1, "rgba(255,252,236,0)"],
      ]);
      f.fillRect(-F * 0.3, -big.h, F * 0.6, big.h * 2);
      f.restore();
    }
    if (!rung && t > BIG - D * 0.02) {
      rung = true;
      for (let i = 0; i < 12; i++) {
        const a = ((i + rnd(0.1, 0.9)) / 12) * TAU;
        sparks.add({
          k: "glint",
          c: "#fff6dc",
          x: AT.x + Math.cos(a) * big.w * rnd(0.5, 0.58),
          y: AT.y + Math.sin(a) * big.h * rnd(0.55, 0.68),
          s: H * rnd(0.014, 0.034),
          a: rnd(0, 0.5),
          life: rnd(300, 640),
        });
      }
    }
    sparks.step(dt);
    was = spot;
  });
}
