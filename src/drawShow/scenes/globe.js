// The snow globe: turned walnut and brass, a village with its church inside. It is shaken,
// the snow whirls up until nothing can be seen, and the number stands in the sky over the
// village as it settles.
import { clamp, easeInOut, easeOut, put, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  CREAM,
  disc,
  easeBack,
  groundShadow,
  layer,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
  wood,
} from "./kit.js";

function firTree(g, x, y, h) {
  const w = h * 0.52;
  g.fillStyle = "#2c1d14";
  g.fillRect(x - h * 0.03, y - h * 0.1, h * 0.06, h * 0.12);
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * 0.19,
      half = w * (0.2 + i * 0.1),
      low = top + h * 0.34;
    g.fillStyle = lin(g, x - half, 0, x + half, 0, [
      [0, "#3a7a63"],
      [0.5, "#1d4d3d"],
      [1, "#0c2b22"],
    ]);
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x + half * 0.35, low - h * 0.09, x + half, low);
    g.quadraticCurveTo(x, low + h * 0.05, x - half, low);
    g.quadraticCurveTo(x - half * 0.35, low - h * 0.09, x, top);
    g.fill();
    // Snow lying along the boughs, thicker on the lit side.
    g.fillStyle = "#e9f1f6";
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x - half * 0.3, low - h * 0.1, x - half, low);
    g.quadraticCurveTo(
      x - half * 0.55,
      low - h * 0.06,
      x - half * 0.3,
      low - h * 0.035,
    );
    g.quadraticCurveTo(
      x - half * 0.1,
      low - h * 0.12,
      x + half * 0.25,
      low - h * 0.1,
    );
    g.closePath();
    g.fill();
  }
}

function house(g, x, y, w, h, church) {
  const wall = lin(g, x, 0, x + w, 0, [
    [0, "#8d6a4c"],
    [1, "#4b3527"],
  ]);
  g.fillStyle = wall;
  g.fillRect(x, y - h, w, h);
  const lit = (px, py, pw, ph, arch) => {
    g.save();
    g.shadowColor = "#ffcf7a";
    g.shadowBlur = w * 0.3;
    g.fillStyle = "#ffe0a0";
    box(g, px, py, pw, ph, arch ? [pw / 2, pw / 2, 0, 0] : 1);
    g.fill();
    g.restore();
    g.strokeStyle = "#5a3d22";
    g.lineWidth = Math.max(0.6, pw * 0.1);
    g.beginPath();
    g.moveTo(px + pw / 2, py);
    g.lineTo(px + pw / 2, py + ph);
    g.stroke();
  };
  const snowRoof = (x0, x1, base, peak) => {
    const m = (x0 + x1) / 2;
    g.fillStyle = lin(g, x0, 0, x1, 0, [
      [0, "#fbfdff"],
      [0.5, "#dfe9f1"],
      [1, "#a9bccb"],
    ]);
    g.beginPath();
    g.moveTo(m, peak);
    g.lineTo(x1, base);
    g.quadraticCurveTo(x1, base + w * 0.09, x1 - w * 0.1, base + w * 0.03);
    g.quadraticCurveTo(
      m,
      base - (base - peak) * 0.62,
      x0 + w * 0.1,
      base + w * 0.03,
    );
    g.quadraticCurveTo(x0, base + w * 0.09, x0, base);
    g.closePath();
    g.fill();
  };
  // The gable, under its snow.
  g.fillStyle = "#6d4f38";
  poly(g, [
    [x, y - h],
    [x + w / 2, y - h - w * 0.52],
    [x + w, y - h],
  ]);
  g.fill();
  if (church) {
    const tw = w * 0.36,
      tx = x + w / 2 - tw / 2,
      top = y - h * 2.1;
    g.fillStyle = wall;
    g.fillRect(tx, top, tw, h * 2.1);
    lit(tx + tw * 0.3, top + tw * 0.4, tw * 0.4, tw * 0.75, true);
    snowRoof(x - w * 0.08, tx + 1, y - h, y - h - w * 0.4);
    snowRoof(tx + tw - 1, x + w * 1.08, y - h, y - h - w * 0.4);
    g.fillStyle = "#6d4f38";
    g.fillRect(tx, top + tw * 1.35, tw, h * 2.1 - tw * 1.35);
    lit(tx + tw * 0.22, y - tw * 1.05, tw * 0.56, tw * 1.05, true);
    lit(x + w * 0.1, y - h * 0.75, w * 0.12, h * 0.5, true);
    lit(x + w * 0.78, y - h * 0.75, w * 0.12, h * 0.5, true);
    snowRoof(tx - tw * 0.16, tx + tw * 1.16, top, top - tw * 1.7);
    g.strokeStyle = "#e8cf94";
    g.lineWidth = Math.max(1, w * 0.035);
    const cx = x + w / 2,
      cy = top - tw * 1.7;
    g.beginPath();
    g.moveTo(cx, cy + 1);
    g.lineTo(cx, cy - tw * 0.62);
    g.moveTo(cx - tw * 0.19, cy - tw * 0.4);
    g.lineTo(cx + tw * 0.19, cy - tw * 0.4);
    g.stroke();
  } else {
    lit(x + w * 0.16, y - h * 0.72, w * 0.24, h * 0.4);
    lit(x + w * 0.6, y - h * 0.72, w * 0.24, h * 0.4);
    g.fillStyle = "#5a4030";
    g.fillRect(x + w * 0.7, y - h - w * 0.5, w * 0.13, w * 0.36);
    g.fillStyle = "#f4f8fb";
    g.fillRect(x + w * 0.68, y - h - w * 0.54, w * 0.17, w * 0.07);
    snowRoof(x - w * 0.13, x + w * 1.13, y - h + w * 0.02, y - h - w * 0.58);
  }
}

export const paintInside = (R, k) =>
  pic(R * 2, R * 2, R, R, k, (g) => {
    disc(g, 0, 0, R * 0.985);
    g.clip();
    g.fillStyle = lin(g, 0, -R, 0, R * 0.6, [
      [0, "#0a2338"],
      [0.5, "#1c4a60"],
      [1, "#5f8f9b"],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(255,248,226,${rnd(0.25, 0.9)})`;
      disc(g, rnd(-R, R), rnd(-R, R * 0.1), rnd(0.5, R * 0.007));
      g.fill();
    }
    const hill = (y, c0, c1, a, b) => {
      g.fillStyle = lin(g, 0, y - R * 0.2, 0, R, [
        [0, c0],
        [1, c1],
      ]);
      g.beginPath();
      g.moveTo(-R, y + a * R);
      g.bezierCurveTo(-R * 0.4, y - a * R, R * 0.2, y + b * R, R, y - b * R);
      g.lineTo(R, R);
      g.lineTo(-R, R);
      g.fill();
    };
    hill(R * 0.3, "#547f8f", "#3e6878", 0.06, 0.08);
    for (let i = 0; i < 24; i++) {
      const x = -R + (i / 23) * R * 2,
        h = R * rnd(0.09, 0.17);
      g.fillStyle = "#2c5966";
      poly(g, [
        [x, R * 0.33 - h],
        [x + h * 0.27, R * 0.36],
        [x - h * 0.27, R * 0.36],
      ]);
      g.fill();
    }
    hill(R * 0.42, "#d5e3ec", "#9fb8c8", 0.05, 0.03);
    firTree(g, -R * 0.66, R * 0.5, R * 0.42);
    firTree(g, R * 0.69, R * 0.5, R * 0.46);
    house(g, -R * 0.5, R * 0.52, R * 0.24, R * 0.13);
    house(g, R * 0.3, R * 0.53, R * 0.25, R * 0.14);
    house(g, -R * 0.13, R * 0.55, R * 0.27, R * 0.14, true);
    firTree(g, -R * 0.24, R * 0.61, R * 0.26);
    firTree(g, R * 0.24, R * 0.62, R * 0.23);
    // Light from the windows on the snow.
    hill(R * 0.6, "#f7fbfd", "#a8bfce", 0.03, 0.05);
    g.globalCompositeOperation = "screen";
    for (const [x, w] of [
      [0, 0.24],
      [-R * 0.38, 0.17],
      [R * 0.42, 0.17],
    ]) {
      g.save();
      g.translate(x, R * 0.62);
      g.scale(1, 0.32);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, R * w, [
        [0, "rgba(255,196,110,.75)"],
        [1, "rgba(255,196,110,0)"],
      ]);
      g.fillRect(-R, -R, R * 2, R * 2);
      g.restore();
    }
    g.globalCompositeOperation = "source-over";
    // The glass bends the light away towards the rim.
    g.fillStyle = rad(g, 0, -R * 0.05, R * 0.55, 0, 0, R, [
      [0, "rgba(4,22,30,0)"],
      [0.7, "rgba(4,22,30,.18)"],
      [1, "rgba(4,22,30,.72)"],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
  });

export const paintGlass = (R, k) =>
  pic(R * 2.1, R * 2.1, R * 1.05, R * 1.05, k, (g) => {
    g.fillStyle = rad(g, 0, 0, R * 0.82, 0, 0, R, [
      [0, "rgba(214,238,240,0)"],
      [0.72, "rgba(214,238,240,.12)"],
      [0.93, "rgba(236,250,250,.5)"],
      [1, "rgba(150,190,190,.3)"],
    ]);
    disc(g, 0, 0, R);
    g.fill();
    g.lineWidth = R * 0.012;
    g.strokeStyle = lin(g, -R, -R, R, R, [
      [0, "#f4fffd"],
      [0.5, "#7fa9a6"],
      [1, "#dff3ee"],
    ]);
    disc(g, 0, 0, R * 0.994);
    g.stroke();
    // A tall window mirrored on the upper left, bent to the glass.
    g.save();
    disc(g, 0, 0, R * 0.93);
    g.clip();
    g.rotate(-0.72);
    for (const [a0, a1] of [
      [-0.3, -0.03],
      [0.03, 0.3],
    ]) {
      g.fillStyle = lin(g, 0, -R * 0.92, 0, -R * 0.62, [
        [0, "rgba(255,255,255,.62)"],
        [1, "rgba(255,255,255,.06)"],
      ]);
      g.beginPath();
      g.arc(0, 0, R * 0.9, a0 - TAU / 4, a1 - TAU / 4);
      g.arc(0, R * 0.05, R * 0.74, a1 - TAU / 4, a0 - TAU / 4, true);
      g.closePath();
      g.fill();
    }
    g.restore();
    // And the light that has gone through, low on the other side.
    g.lineCap = "round";
    g.strokeStyle = "rgba(255,246,220,.5)";
    g.lineWidth = R * 0.03;
    g.beginPath();
    g.arc(0, 0, R * 0.91, 0.42, 1.05);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.85)";
    disc(g, -R * 0.36, -R * 0.79, R * 0.028, R * 0.018, -0.4);
    g.fill();
  });

export const paintBase = (R, k) => {
  const w = R * 0.86,
    h = R * 0.52;
  return pic(w * 2.3, h * 1.5, w * 1.15, h * 0.3, k, (g) => {
    const tier = (y0, y1, x0, x1, paint) => {
      g.beginPath();
      g.moveTo(-x0, y0);
      g.bezierCurveTo(
        -x0,
        y0 + (y1 - y0) * 0.6,
        -x1,
        y1 - (y1 - y0) * 0.6,
        -x1,
        y1,
      );
      g.quadraticCurveTo(0, y1 + h * 0.12, x1, y1);
      g.bezierCurveTo(
        x1,
        y1 - (y1 - y0) * 0.6,
        x0,
        y0 + (y1 - y0) * 0.6,
        x0,
        y0,
      );
      g.closePath();
      paint();
    };
    const turned = () => {
      wood(g, -w * 1.1, -h * 0.2, w * 2.2, h * 1.4);
    };
    const round = (alpha) => {
      g.fillStyle = lin(g, -w, 0, w, 0, [
        [0, `rgba(12,6,3,${alpha})`],
        [0.24, "rgba(255,224,170,.26)"],
        [0.42, "rgba(255,224,170,.02)"],
        [0.72, `rgba(12,6,3,${alpha * 0.5})`],
        [1, `rgba(12,6,3,${alpha})`],
      ]);
      g.fill();
    };
    tier(0, h * 0.72, w * 0.72, w * 0.94, turned);
    tier(0, h * 0.72, w * 0.72, w * 0.94, () => round(0.7));
    tier(h * 0.7, h * 0.98, w, w * 1.04, turned);
    tier(h * 0.7, h * 0.98, w, w * 1.04, () => round(0.75));
    for (const [y, x, t] of [
      [0, 0.75, 0.1],
      [h * 0.66, 0.97, 0.06],
    ]) {
      g.fillStyle = lin(g, -w * x, 0, w * x, 0, BRASS);
      tier(y - h * t * 0.4, y + h * t, w * x, w * x, () => g.fill());
      g.strokeStyle = "rgba(40,24,6,.5)";
      g.lineWidth = 1;
      g.stroke();
    }
    // The brass plate.
    g.save();
    g.translate(0, h * 0.42);
    box(g, -w * 0.46, -h * 0.13, w * 0.92, h * 0.27, h * 0.05);
    g.shadowColor = "#1a0d06aa";
    g.shadowBlur = h * 0.06;
    g.shadowOffsetY = h * 0.02 * k;
    g.fillStyle = lin(g, -w * 0.5, -h * 0.1, w * 0.5, h * 0.12, BRASS);
    g.fill();
    g.restore();
    g.save();
    g.translate(0, h * 0.43);
    g.strokeStyle = "#5a421a99";
    g.lineWidth = 1;
    box(g, -w * 0.435, -h * 0.1, w * 0.87, h * 0.19, h * 0.035);
    g.stroke();
    g.fillStyle = "#3b2a0e";
    g.font = `600 ${h * 0.17}px "Dancing Script", cursive`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("Merry Christmas", 0, h * 0.005);
    g.restore();
  });
};

/** A soft bank of flying snow in the colour rgb, for a ball of radius R. */
export const paintBank = (R, rgb) =>
  pic(R * 2, R * 2, R, R, 0.5, (g) => {
    for (let i = 0; i < 90; i++) {
      const a = rnd(0, TAU),
        r = R * Math.sqrt(rnd(0, 0.8)) * (i % 4 ? 1 : 0.5),
        s = R * rnd(0.12, 0.3),
        x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      g.fillStyle = rad(g, x, y, 0, x, y, s, [
        [0, `rgba(${rgb},.26)`],
        [1, `rgba(${rgb},0)`],
      ]);
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  });
export const paintFleck = (rgb) =>
  pic(16, 16, 8, 8, 2, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 8, [
      [0, `rgb(${rgb})`],
      [0.45, `rgba(${rgb},.9)`],
      [1, `rgba(${rgb},0)`],
    ]);
    g.fillRect(-8, -8, 16, 16);
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const R = Math.min(W * 0.2, H * 0.305),
    CX = W / 2,
    CY = H * 0.46,
    foot = R * 0.9;
  const inside = paintInside(R, k),
    glass = paintGlass(R, k),
    base = paintBase(R, k),
    shadow = groundShadow(R * 1.25, R * 0.17, k, 0.6);
  // Flying snow: several banks of it, turning, make the white-out.
  const bank = paintBank(R, "240,248,252"),
    fleck = paintFleck("255,255,255");
  const back = live();
  const num = number(
    c,
    root,
    CX,
    CY - R * 0.24,
    c.fit(R * 1.62),
    `color:${CREAM};opacity:0;text-shadow:0 .02em 0 #cdb98c,0 .05em .14em #04161edd`,
  );
  c.final(num);
  const front = live();
  // Each flake lies on the ground, is swept up into its own place in the whirl, and falls
  // from wherever the whirl leaves it.
  const snow = Array.from({ length: 360 }, () => {
    const z = Math.random(),
      lie = R * (0.6 + 0.28 * Math.random());
    return {
      x: rnd(-1, 1) * Math.sqrt((R * 0.93) ** 2 - lie ** 2),
      y: lie,
      lie,
      z,
      a: rnd(0, TAU),
      r: R * Math.sqrt(rnd(0.01, 0.88)),
      sp: rnd(0.75, 1.25),
      fall: R * (0.16 + 0.5 * z),
      s: R * (0.006 + 0.021 * z ** 2.2),
      ph: rnd(0, TAU),
      up: rnd(0, 0.14),
    };
  });
  // The reveal lifts the ball off its base, and says so with `gone`.
  const rv = (num.rv = { R, inside, glass, bank, fleck, snow, gone: false });
  const SHAKE = D * 0.46,
    pivot = CY + R + foot * 0.42;
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    // Three swings of the globe, each a little smaller, on the edge of its base.
    const env = Math.sin(Math.PI * span(t, 0.06 * D, SHAKE)) ** 0.7 || 0,
      lean =
        Math.sin(((t - 0.06 * D) / (SHAKE - 0.06 * D)) * TAU * 2.5) *
        0.24 *
        env;
    const come = easeBack(span(t, 0, D * 0.16)),
      hop = Math.abs(lean) * R * 0.18;
    putAt(g, shadow, CX, pivot + R * 0.03, { sx: 1 - hop / R, o: come * 0.95 });
    if (rv.gone) return put(front.g, base, CX, CY + R * 0.9);
    const place = (q) => {
      q.translate(CX, pivot - hop);
      q.rotate(lean);
      q.scale(0.86 + 0.14 * come, 0.86 + 0.14 * come);
      q.globalAlpha = clamp(t / (D * 0.09), 0, 1);
      q.translate(0, CY - pivot);
    };
    g.save();
    place(g);
    put(g, inside, 0, 0);

    // How far the storm hides the village, and how much of it is still in the air.
    const storm =
      smooth(span(t, D * 0.14, D * 0.42)) *
      (1 - smooth(span(t, D * 0.52, D * 0.88)));
    g.save();
    disc(g, 0, 0, R * 0.98);
    g.clip();
    for (let i = 0; i < 3; i++)
      putAt(g, bank, 0, 0, {
        a: (t / 1000) * (4.2 - i * 1.1) + i * 2,
        sx: 1.05 + i * 0.12,
        o: storm * 0.95,
      });
    g.restore();
    g.restore();

    f.save();
    place(f);
    const wind = 1 - smooth(span(t, D * 0.4, D * 0.7));
    for (const p of snow) {
      const x0 = p.x,
        y0 = p.y,
        lift = smooth(span(t, D * (0.1 + p.up), D * (0.26 + p.up)));
      if (wind > 0.05) {
        p.a += sec * (6.5 + 4 * p.z) * p.sp * wind * lift;
        const wob = 1 + 0.06 * Math.sin(t / 90 + p.ph),
          tx = Math.cos(p.a) * p.r * wob - lean * R * 0.5,
          ty = Math.sin(p.a) * p.r * wob,
          near = 1 - Math.exp(-sec * 9 * lift * wind);
        p.x += (tx - p.x) * near;
        p.y += (ty - p.y) * near;
      }
      if (lift === 1) {
        p.y += p.fall * (1 - wind) * sec;
        p.x += Math.sin(t / 230 + p.ph) * R * 0.09 * (1 - wind) * sec;
      }
      const room = Math.sqrt(Math.max(0, (R * 0.95) ** 2 - p.y ** 2));
      p.x = clamp(p.x, -room, room);
      if (wind < 0.5) p.y = Math.min(p.y, p.lie);
      const dx = p.x - x0,
        dy = p.y - y0,
        v = Math.hypot(dx, dy) * 0.75,
        s = p.s;
      f.globalAlpha = 0.55 + 0.45 * p.z;
      if (v > s * 1.6) {
        f.save();
        f.translate(p.x, p.y);
        f.rotate(Math.atan2(dy, dx));
        f.drawImage(fleck.cv, -v - s, -s, (v + s) * 2, s * 2);
        f.restore();
      } else
        f.drawImage(fleck.cv, p.x - s * 1.4, p.y - s * 1.4, s * 2.8, s * 2.8);
    }
    f.globalAlpha = clamp(t / (D * 0.09), 0, 1);
    put(f, glass, 0, 0);
    put(f, base, 0, R * 0.9);
    f.restore();

    // The number comes forward out of the white.
    const q = easeInOut(span(t, D * 0.5, D * 0.82));
    num.style.opacity = q;
    num.style.filter = q < 1 ? `blur(${(1 - q) * R * 0.05}px)` : "none";
    num.style.transform = q < 1 ? `scale(${0.8 + 0.2 * easeOut(q)})` : "none";
  });
}
