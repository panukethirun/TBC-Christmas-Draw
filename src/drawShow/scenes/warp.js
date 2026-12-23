// A flight through numbers and stars hung in the depth: a slow drift, a breath back, then
// faster and faster until everything is drawn out into light. A soft glow, and the number
// itself comes up from far away, brakes, and stands still among stars that hang again.
import { clamp, easeOut, flying, pick, rnd, TAU } from "../paintKit.js";
import {
  CREAM,
  disc,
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

const DEEP = 6;
const FONT = (s) => `800 ${s}px Manrope, sans-serif`;

const paintText = (text, s, k, ink) => {
  const w = s * (0.68 * text.length + 0.3);
  return pic(w, s * 1.1, w / 2, s * 0.55, k, (g) => {
    g.font = FONT(s);
    g.textAlign = "center";
    const m = g.measureText("0");
    g.fillStyle = ink;
    g.fillText(
      text,
      0,
      (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
    );
  });
};

/** A star drawn out along x: its bright end at 0, its tail 100 long. ink: "r,g,b". */
export const paintStreak = (ink) =>
  pic(112, 12, 106, 6, 2, (g) => {
    g.fillStyle = lin(g, -100, 0, 0, 0, [
      [0, `rgba(${ink},0)`],
      [0.7, `rgba(${ink},.45)`],
      [1, `rgba(${ink},1)`],
    ]);
    g.beginPath();
    g.moveTo(-100, 0);
    g.quadraticCurveTo(-20, -1.2, 0, -2.6);
    g.arc(0, 0, 2.6, -TAU / 4, TAU / 4);
    g.quadraticCurveTo(-20, 1.2, -100, 0);
    g.fill();
  });
/** A star standing still, its longest rays 28. */
export const paintStarlet = () =>
  pic(60, 60, 30, 30, 1.5, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 16, [
      [0, "rgba(255,252,236,1)"],
      [0.22, "rgba(255,250,230,.55)"],
      [1, "rgba(214,240,222,0)"],
    ]);
    disc(g, 0, 0, 16);
    g.fill();
    g.fillStyle = "#fffaea";
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 2.4 : i % 4 ? 17 : 28,
        a = (i * TAU) / 8;
      g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    g.fill();
  });
/** A ring of light, about 104 in radius; mid and rim are its colours as "r,g,b". */
export const paintHoop = (mid = "220,248,228", rim = "250,255,240") =>
  pic(240, 240, 120, 120, 1.5, (g) => {
    g.fillStyle = rad(g, 0, 0, 66, 0, 0, 118, [
      [0, `rgba(${mid},0)`],
      [0.72, `rgba(${mid},.2)`],
      [0.88, `rgba(${rim},.75)`],
      [1, `rgba(${mid},0)`],
    ]);
    disc(g, 0, 0, 119);
    g.fill();
  });

export async function scene(c) {
  const { W, H, D, text } = c;
  const { root, k, live } = layer(c);
  const F = Math.min(c.fit(W * 0.62), H * 0.33),
    CX = W / 2,
    CY = H * 0.54,
    // Where everything comes from: a little above the middle.
    VY = H * 0.43,
    eye = W * 0.36,
    SIZE = H * 0.046,
    LS = 84;
  const labels = Array.from({ length: 30 }, () => {
    let l = c.label();
    for (let n = 0; n < 8 && l === text; n++) l = c.label();
    return paintText(l, LS, 1, "#f4ecd6");
  });
  const streaks = ["255,250,230", "202,236,214", "240,220,170"].map(
      paintStreak,
    ),
    star = paintStarlet(),
    glow = pic(200, 200, 100, 100, 1, (g) => {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 100, [
        [0, "rgba(246,255,238,.85)"],
        [0.18, "rgba(214,244,222,.42)"],
        [0.5, "rgba(158,214,184,.13)"],
        [1, "rgba(158,214,184,0)"],
      ]);
      g.fillRect(-100, -100, 200, 200);
    }),
    hoop = paintHoop();
  // The number once more in green, for what it trails behind it in the depth.
  const echo = paintText(text, F, k, "#8fc7aa");

  // Everything keeps clear of the axis, where the number comes along.
  const place = (o) => {
    const a = rnd(0, TAU),
      r = o.pic ? rnd(0.36, 1.5) : rnd(0.14, 1.7);
    o.x = Math.cos(a) * r;
    o.y = Math.sin(a) * r * 0.66;
    return o;
  };
  const things = [
    ...Array.from({ length: 300 }, () => ({
      ink: pick(streaks),
      s: rnd(0.5, 1.3),
      ph: rnd(0, TAU),
    })),
    ...Array.from({ length: 105 }, () => ({ pic: pick(labels) })),
  ].map((o) => place({ ...o, z: rnd(0.2, DEEP) }));

  const view = live();
  const num = number(
    c,
    root,
    CX,
    CY,
    F,
    `padding:0;line-height:1;letter-spacing:0;font-variant-numeric:normal;color:${CREAM};text-shadow:0 .018em 0 #c9b88f,0 .05em .13em #03140edd;visibility:hidden`,
  );
  c.final(num);
  const front = live(),
    sparks = flying(front.g, H),
    BORN = D * 0.55,
    HERE = D * 0.86;
  let turn = 0,
    burst = false;
  // For warpReveal.js: once go is set the flight goes on, past the number.
  const rv = (num.rv = { go: false });
  let flown = 0;

  await play(c, (t, dt) => {
    view.begin(t, dt);
    front.begin(t, dt);
    const g = view.g,
      p = t / D;
    // Depth flown through in one draw time: back a little, off, and hard on the brake.
    const rush =
      smooth(span(p, 0.07, 0.46)) ** 1.8 * (1 - smooth(span(p, 0.6, 0.88)));
    let v = 0.14 - 0.7 * Math.sin(Math.PI * span(p, 0.02, 0.14)) + 13.5 * rush;
    if (rv.go) v += 11 * smooth(span((flown += dt), 0, 420));
    const long = Math.max(0, v) * 0.024;
    turn += v * 0.03 * (dt / D) * 4;
    const cos = Math.cos(turn),
      sin = Math.sin(turn);
    const come = span(t, BORN, HERE),
      calm = smooth(span(p, 0.6, 0.86));

    g.globalCompositeOperation = "screen";
    const flash = Math.exp(-(((p - 0.6) / 0.075) ** 2));
    putAt(g, glow, CX, lerp(VY, CY, calm), {
      sx: (H * (0.42 + 0.4 * flash)) / 100,
      o: 0.3 * rush + 0.45 * flash + 0.16 * calm,
    });
    g.globalCompositeOperation = "source-over";

    for (const o of things) {
      o.z -= (v * dt) / D;
      if (o.z < 0.1) place(o).z += DEEP - 0.1;
      else if (o.z > DEEP) o.z -= DEEP - 0.1;
      const x = o.x * cos - o.y * sin,
        y = o.x * sin + o.y * cos,
        at = eye / o.z,
        X = CX + x * at,
        Y = VY + y * at;
      const seen =
        smooth(clamp((DEEP - o.z) / (DEEP * 0.75), 0, 1)) *
        smooth(span(o.z, 0.1, 0.26));
      if (o.pic) {
        if (X < -W * 0.2 || X > W * 1.2 || Y < -H * 0.2 || Y > H * 1.2)
          continue;
        // Out of the way of the number, once that has come.
        const by = Math.hypot((X - CX) / (F * 1.75), (Y - CY) / (F * 0.95)),
          clear = 1 - calm * (1 - smooth(span(by, 0.9, 1.5))),
          size = SIZE / LS,
          // Smeared along its way, in copies close enough to run together.
          back = o.z + long * 0.6,
          way = Math.hypot(X - CX, Y - VY) * (1 - o.z / back),
          n = Math.min(9, Math.floor(way / ((SIZE / o.z) * 0.16))),
          bright = seen * clear * lerp(1, 0.24, calm);
        for (let j = n; j >= 0; j--) {
          const z = lerp(o.z, back, j / (n || 1));
          putAt(g, o.pic, CX + (x * eye) / z, VY + (y * eye) / z, {
            sx: size / z,
            o: bright * (j ? 0.17 * (1 - j / (n + 1)) : 0.86),
          });
        }
        continue;
      }
      if (X < -W * 0.4 || X > W * 1.4 || Y < -H * 0.4 || Y > H * 1.4) continue;
      const far = eye / (o.z + long * 2.2),
        dx = X - (CX + x * far),
        dy = Y - (VY + y * far),
        l = Math.hypot(dx, dy),
        w = (H * 0.0022 * o.s) / Math.sqrt(o.z) + H * 0.0005;
      if (l > w * 3)
        putAt(g, o.ink, X, Y, {
          a: Math.atan2(dy, dx),
          sx: l / 100,
          sy: w / 2.6,
          o: seen,
        });
      const hang = 1 - smooth(span(l, w * 2, w * 12));
      if (hang > 0)
        putAt(g, star, X, Y, {
          sx: (w / 5.5) * (0.8 + 0.3 * Math.sin(t / 160 + o.ph)),
          o: seen * hang,
        });
    }

    // Up from the depth: its echoes behind it draw together as it brakes.
    if (come > 0) {
      const q = 1 - come,
        z = 1 + 11 * q ** 2.7 - 0.05 * Math.sin(Math.PI * span(come, 0.72, 1)),
        gone = smooth(span(come, 0, 0.3));
      const reach = 0.05 + 2.4 * q ** 1.2;
      for (let j = 12; j > 0 && q > 0; j--) {
        const e = z + (j / 12) * reach;
        putAt(g, echo, CX, VY + (CY - VY) / e, {
          sx: 1 / e,
          o: gone * 0.34 * (1 - j / 13) * smooth(span(q, 0, 0.2)),
        });
      }
      if (!rv.go) num.style.visibility = "visible";
      num.style.opacity = gone;
      num.style.transform =
        q > 0
          ? `translateY(${(CY - VY) * (1 / z - 1)}px) scale(${1 / z})`
          : "none";
    }
    // A ring of light runs out as it stops.
    const wave = span(t, HERE - D * 0.1, HERE + D * 0.16);
    if (wave > 0 && wave < 1) {
      g.globalCompositeOperation = "screen";
      const s = lerp(F * 0.6, W * 0.62, easeOut(wave)) / 104;
      putAt(g, hoop, CX, CY, {
        sx: s,
        sy: s * 0.62,
        o: 0.38 * (1 - wave) ** 1.4,
      });
      g.globalCompositeOperation = "source-over";
    }
    if (!burst && t > HERE - D * 0.06) {
      burst = true;
      for (let i = 0; i < 16; i++) {
        const a = ((i + rnd(0, 0.9)) / 16) * TAU,
          s = H * rnd(0.3, 0.7);
        sparks.add({
          k: "glint",
          c: "#fffbe8",
          x: CX + Math.cos(a) * F * 1.25,
          y: CY + Math.sin(a) * F * 0.55,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s * 0.6,
          fall: 0,
          s: H * rnd(0.012, 0.032),
          a: rnd(0, 0.5),
          life: rnd(420, 800),
        });
      }
    }
    sparks.step(dt);
  });
}
