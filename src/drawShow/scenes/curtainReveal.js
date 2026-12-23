// After the Christmas play: a gilded batten is let down from the flies, hooks on to the
// figures and lowers them to the centre while the theatre sinks through the floor. For the
// colour, velvet of the band colour drops from both ends of that batten, is drawn together
// behind the number, and is trimmed with braid into the card. The celebration has footlights,
// flowers and paper stars thrown from the house, and small theatres raising their curtains.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  paintFrame,
  paintSet,
  paintShell,
  paintShine,
  paintStar,
  paintValance,
  paintVelvet,
} from "./curtain.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  grain,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  rad,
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
  travel,
} from "./revealKit.js";

const emOf = (e) => parseFloat(getComputedStyle(e).fontSize);
/** A band colour as the "r,g,b" the velvet is painted with. */
const dyed = (band, q) => tone(band, q).slice(5, -3);
const velvetOf = (band) => ({
  base: band,
  tones: [-0.78, -0.5, 0.26, 0.46, 0.08, -0.62].map((q) => dyed(band, q)),
  nap: dyed(band, 0.7),
});

/** The batten, w wide about its middle: a gilded pole with turned ends, d its half height. */
const paintBatten = (w, d, k) =>
  pic(w + d * 8, d * 5, w / 2 + d * 4, d * 2.5, k, (g) => {
    box(g, -w / 2, -d, w, d * 2, d);
    g.fillStyle = lin(g, 0, -d, 0, d, [
      [0, "#7a5a26"],
      [0.28, "#fbeec6"],
      [0.5, "#c09a50"],
      [0.82, "#6d4f20"],
      [1, "#3d2a0d"],
    ]);
    g.fill();
    // A ribbon carved round it.
    g.save();
    g.clip();
    g.strokeStyle = "rgba(74,50,14,.38)";
    g.lineWidth = d * 0.28;
    g.beginPath();
    for (let x = -w / 2; x < w / 2 + d * 4; x += d * 2.6) {
      g.moveTo(x, d);
      g.quadraticCurveTo(x + d * 0.4, 0, x + d * 1.5, -d);
    }
    g.stroke();
    grain(g, -w / 2, -d, w, d * 2, 260, "#3a2a1444", "#ffffff40");
    g.restore();
    for (const s of [-1, 1]) {
      g.fillStyle = lin(g, 0, -d * 1.7, 0, d * 1.7, BRASS);
      box(g, s * (w / 2) - d * 0.35, -d * 1.5, d * 0.7, d * 3, d * 0.3);
      g.fill();
      const x = s * (w / 2 + d * 1.9);
      disc(g, x, 0, d * 1.6);
      g.fillStyle = rad(g, x - d * 0.5, -d * 0.6, 0, x, 0, d * 1.65, [
        [0, "#fff6da"],
        [0.35, "#d9bd80"],
        [0.75, "#8c6a30"],
        [1, "#4b3512"],
      ]);
      g.fill();
    }
  });
/** A length of twisted rope, r half its width. */
const paintRope = (r, len, k) =>
  pic(r * 3, len, r * 1.5, len, k, (g) => {
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, "#4b3716"],
      [0.35, "#e3cf9c"],
      [0.6, "#b8975a"],
      [1, "#4b3716"],
    ]);
    g.fillRect(-r, -len, r * 2, len);
    g.strokeStyle = "rgba(62,42,12,.7)";
    g.lineWidth = r * 0.35;
    g.beginPath();
    for (let y = -len; y < r * 2; y += r * 1.7) {
      g.moveTo(-r, y);
      g.lineTo(r, y - r * 1.5);
    }
    g.stroke();
  });

/** The batten on its ropes, and the hooks that hold the figures, for a card w x h. */
function rigging(w, h, em, n, up, k) {
  const d = em * 0.034,
    y = -h / 2 - d * 0.6,
    batten = paintBatten(w * 1.02, d, k),
    rope = paintRope(em * 0.017, up, k),
    // The top of the figures, and where each has its middle.
    top = -0.37 * em,
    xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 0.645 * em);
  return {
    y,
    d,
    /** Let down by `far`, the hooks reaching `hold` of their way to the figures. */
    draw(g, far, hold) {
      g.save();
      g.translate(0, far);
      for (const s of [-1, 1]) put(g, rope, s * w * 0.36, y);
      if (hold > 0)
        for (const x of xs)
          for (const s of [-1, 1]) {
            const x1 = x + s * 0.13 * em,
              y1 = lerp(y, top + 0.02 * em - far, hold);
            for (const [c, lw] of [
              ["#4b3716", 0.016],
              ["#d8c08a", 0.009],
            ]) {
              g.strokeStyle = c;
              g.lineWidth = em * lw;
              g.beginPath();
              g.moveTo(x1, y);
              g.lineTo(x1, y1);
              g.stroke();
            }
            if (hold < 1) continue;
            disc(g, x1, y1 - em * 0.004, em * 0.021);
            g.fillStyle = rad(
              g,
              x1 - em * 0.007,
              y1 - em * 0.01,
              0,
              x1,
              y1,
              em * 0.022,
              [
                [0, "#fff3cf"],
                [0.5, "#c9a45c"],
                [1, "#5d4419"],
              ],
            );
            g.fill();
          }
      put(g, batten, 0, y);
      // The knots of the ropes.
      for (const s of [-1, 1]) {
        g.fillStyle = "#4b3716";
        box(
          g,
          s * w * 0.36 - em * 0.03,
          y - d * 1.4,
          em * 0.06,
          d * 2.8,
          em * 0.014,
        );
        g.fill();
        g.strokeStyle = "#dcc793";
        g.lineWidth = em * 0.012;
        for (const q of [-0.7, 0, 0.7]) {
          g.beginPath();
          g.moveTo(s * w * 0.36 - em * 0.028, y + q * d + d * 0.2);
          g.lineTo(s * w * 0.36 + em * 0.028, y + q * d - d * 0.2);
          g.stroke();
        }
      }
      g.restore();
    },
  };
}

const HOOKED = 0.2; // the batten has the figures, in parts of the time
function carry(o) {
  const { card, number, x, y, kx, ky, ms, delay = 0, scene } = o;
  if (!o.finals[0]?.rv) return void travel(o);
  o.finals[0].rv.gone = true;
  const em = emOf(number),
    box0 = number.getBoundingClientRect(),
    // Up to the top of the stage from where the card will be, and a little past it.
    over =
      (box0.top + box0.height / 2 - scene.getBoundingClientRect().top) /
        Math.min(1, ky) +
      0.6 * em,
    half = number.offsetHeight / 2,
    f = field(card, number, {
      pad: { l: 0.4, r: 0.4, t: (over - half) / em, b: -0.4 },
    }),
    rig = rigging(f.w, f.h, em, number.textContent.length, over, f.k);
  // The weight comes off the boards, it is hoisted clear, lowered, and swings to rest.
  const steps = 60,
    at = (t) => {
      const q = t / ms,
        go = smooth(span(q, HOOKED, 0.78)),
        lift =
          -0.1 * em * Math.sin(Math.PI * smooth(span(q, HOOKED, 0.6))) +
          0.045 * em * Math.sin(Math.PI * span(q, 0.66, 0.98)),
        sag =
          0.02 * em * Math.sin(Math.PI * span(q, HOOKED - 0.05, HOOKED + 0.06)),
        swing =
          0.03 *
          span(q, HOOKED, 0.4) *
          Math.cos(span(q, HOOKED, 1) * TAU * 1.5) *
          (1 - span(q, 0.5, 1)) ** 1.2;
      return {
        // It hangs from far above: a lean takes it to the side as well.
        x: lerp(x, 0, go) - swing * em * 2.4,
        y: lerp(y, 0, go) + lift + sag,
        a: swing,
        sx: lerp(kx, 1, go),
        sy: lerp(ky, 1, go),
      };
    };
  card.animate(
    Array.from({ length: steps + 1 }, (_, i) => {
      const q = at((i / steps) * ms);
      return {
        transform: `translate(${q.x}px, ${q.y}px) rotate(${q.a}rad) scale(${q.sx}, ${q.sy})`,
      };
    }),
    { duration: ms, delay, fill: "backwards" },
  );
  const draw = (t) => {
    f.wipe();
    const come = easeBack(span(t, 0, ms * HOOKED * 0.75));
    rig.draw(
      f.g,
      -(1 - come) * (over - f.h / 2 + 0.2 * em),
      smooth(span(t, ms * HOOKED * 0.6, ms * HOOKED)),
    );
  };
  f.cv.rig = { rig, over };
  draw(0);
  frames(f.cv, ms + delay, (t) => draw(Math.max(0, t - delay)));
}
/** The theatre sinks through the floor as its lights go down. */
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1 },
      {
        transform: "none",
        opacity: 1,
        offset: 0.2,
        easing: "cubic-bezier(.5,0,.9,.55)",
      },
      { transform: "translateY(58%) scale(.97)", opacity: 0.9, offset: 0.72 },
      { transform: "translateY(98%) scale(.95)", opacity: 0, offset: 0.88 },
      { transform: "translateY(98%) scale(.95)", opacity: 0 },
    ],
    { duration: ms, fill: "forwards" },
  );

/** The finished card in velvet: hanging nearly flat, with its braid. */
const paintCard = (w, h, corner, em, band, k) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    cardPath(g, w, h, corner);
    g.fillStyle = band;
    g.fill();
    g.save();
    g.clip();
    const n = 14,
      s = w / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + i * s;
      g.fillStyle = lin(g, x, 0, x + s, 0, [
        [0, tone(band, -0.5, 0.3)],
        [0.3, tone(band, -0.3, 0.08)],
        [0.52, tone(band, 0.45, 0.24)],
        [0.75, tone(band, -0.3, 0.06)],
        [1, tone(band, -0.5, 0.3)],
      ]);
      g.fillRect(x, -h / 2, s + 0.5, h);
    }
    grain(g, -w / 2, -h / 2, w, h, 900, tone(band, -0.6, 0.12), "#fff6e01c");
    g.restore();
  });

const DROP = 190, // the curtains have come down
  DRAWN = 640, // and are drawn together
  FLAT = 900, // smoothed out and trimmed
  AWAY = 300; // the batten goes up again
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((c) => c.rig),
    em0 = emOf(number),
    over = old?.rig.over ?? number.offsetHeight / 2 + 2 * em0,
    f = field(card, number, {
      pad: {
        l: 0.5,
        r: 0.5,
        t: (over - number.offsetHeight / 2) / em0,
        b: 0.6,
      },
    }),
    { g, w, h, em, corner, k } = f,
    rig = old?.rig.rig ?? rigging(w, h, em, number.textContent.length, over, k),
    cw = w * 0.54,
    // Longer than the card by its hem and fringe.
    ch = h * 1.08,
    dye = velvetOf(band),
    loose = paintVelvet(cw, ch, k, 0, dye),
    tight = paintVelvet(cw, ch, k, 1, dye),
    flat = paintCard(w, h, corner, em, band, k),
    look = getComputedStyle(layer),
    rows = Math.round(ch / 4);
  number.style.setProperty("--look-color", look.color);
  number.style.setProperty("--look-text-shadow", look.textShadow);

  const half = (t, side) => {
    g.save();
    if (side) g.scale(-1, 1);
    g.translate(-w / 2, -h / 2);
    const down = easeOut(span(t, side * 25, DROP + side * 25)),
      swing =
        t > DRAWN
          ? Math.exp(-(t - DRAWN) / 90) * Math.sin((t - DRAWN) / 32)
          : 0;
    for (let i = 0; i < rows; i++) {
      const v = i / rows;
      if (v > down) break;
      const late = v * 90,
        o = easeInOut(span(t, 130 + late * 0.6, DRAWN - 90 + late)),
        // Bunched at the end of the batten, thinner in the middle than at the hem.
        bunch = 0.13 + 0.05 * Math.sin(v * 3.1 - 0.4) + 0.04 * v,
        ww =
          cw *
          (lerp(bunch, 1, o) +
            Math.sin(Math.PI * o) * 0.06 * Math.sin(v * 5 - t / 60) * v +
            swing * 0.035 * v * v),
        // Until it is down the hem comes first: the cloth slides past.
        sy = clamp(v + 1 - down, 0, 1 - 1 / rows) * ch,
        sh = ch / rows;
      g.drawImage(tight.cv, 0, sy * k, cw * k, sh * k, 0, v * ch, ww, sh + 0.7);
      if (o > 0) {
        g.globalAlpha = o;
        g.drawImage(
          loose.cv,
          0,
          sy * k,
          cw * k,
          sh * k,
          0,
          v * ch,
          ww,
          sh + 0.7,
        );
        g.globalAlpha = 1;
      }
    }
    // Rings on the batten.
    const o = easeInOut(span(t, 130, DRAWN - 90));
    if (down > 0.1)
      for (let i = 0; i < 6; i++) {
        const x = ((i + 0.4) / 6) * cw * lerp(0.14, 1, o);
        g.strokeStyle = "#5d4419";
        g.lineWidth = em * 0.017;
        disc(g, x, -rig.d * 0.6, em * 0.016, rig.d * 1.7);
        g.stroke();
        g.strokeStyle = "#f0dca8";
        g.lineWidth = em * 0.008;
        g.stroke();
      }
    g.restore();
  };
  // The braid that is laid round it from the middle of the top, both ways.
  const d = em * 0.075,
    braid = new Path2D(),
    R = Math.max(1, corner - d),
    X = w / 2 - d,
    T = h / 2 - d,
    long = 2 * (2 * X + 2 * T) - 8 * R + TAU * R;
  for (const s of [-1, 1]) {
    braid.moveTo(0, -T);
    braid.arcTo(s * X, -T, s * X, T, R);
    braid.arcTo(s * X, T, 0, T, R);
    braid.lineTo(0, T);
  }
  const draw = (t) => {
    f.wipe();
    old?.remove();
    const trim = smooth(span(t, DRAWN + 20, FLAT - 60)),
      gone = span(t, FLAT - 40, FLAT - 40 + AWAY);
    if (!gone || gone < 1) {
      // The hooks let go first, the batten takes the ropes up with it.
      const up = gone ** 2 * (over - h / 2 + 0.4 * em);
      if (t > DRAWN && !gone) rig.draw(g, 0, 1 - span(t, DRAWN, DRAWN + 120));
      else rig.draw(g, -up, gone ? 0 : 1);
    }
    g.save();
    if (t > DRAWN) {
      // The hem is taken up and the corners rounded.
      const low = ch - h;
      g.beginPath();
      g.roundRect(-w / 2, -h / 2, w, h + low * (1 - trim), corner * trim);
      g.clip();
    }
    if (t < FLAT + 20) {
      half(t, 1);
      half(t, 0);
    }
    if (trim) {
      g.globalAlpha = trim;
      put(g, flat, 0, 0);
      g.globalAlpha = 1;
      g.lineCap = "round";
      const run = (long / 2) * smooth(span(t, DRAWN + 20, FLAT));
      for (const [c, lw] of [
        [tone(band, -0.55, 0.5), 0.032],
        ["#edc987", 0.02],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = em * lw;
        g.setLineDash([run, long]);
        g.stroke(braid);
      }
      g.setLineDash([]);
    }
    g.restore();
  };
  draw(0);
  const whole = frames(f.cv, FLAT - 40 + AWAY, draw).then(() => f.cv.remove());
  await new Promise((r) => setTimeout(r, FLAT + 10));
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.04)", offset: 0.4 },
      { transform: "scale(1)" },
    ],
    { duration: 280, easing: "ease-in-out" },
  );
  await settle(layer, 190);
  await whole;
}

/* ---------- curtain calls ---------- */

/** A rose on its stem, r the half width of the flower. */
const paintRose = (r, [light, mid, dark], k) =>
  pic(r * 3.4, r * 6, r * 1.7, r * 1.6, k, (g) => {
    g.lineCap = "round";
    for (const [c, lw] of [
      ["#173f2f", 0.2],
      ["#4f8a6c", 0.09],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = r * lw;
      g.beginPath();
      g.moveTo(0, r * 0.6);
      g.quadraticCurveTo(r * 0.3, r * 2.2, -r * 0.1, r * 4.1);
      g.stroke();
    }
    for (const [y, s] of [
      [1.9, 1],
      [2.7, -1],
    ]) {
      g.save();
      g.translate(r * 0.13, r * y);
      g.scale(s, 1);
      g.rotate(-0.5);
      g.fillStyle = lin(g, 0, -r * 0.4, 0, r * 0.4, [
        [0, "#5f9a7c"],
        [1, "#1b4a37"],
      ]);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * 0.5, -r * 0.55, r * 1.3, 0);
      g.quadraticCurveTo(r * 0.5, r * 0.45, 0, 0);
      g.fill();
      g.restore();
    }
    // Petals from the outside in, each lit along its rim.
    for (const [n, R, q, turn] of [
      [5, 0.62, 0.62, 0],
      [5, 0.42, 0.52, 0.6],
      [3, 0.2, 0.42, 0.2],
    ])
      for (let i = 0; i < n; i++) {
        const a = turn + (i / n) * TAU,
          x = Math.cos(a) * r * R * 0.8,
          y = Math.sin(a) * r * R * 0.7;
        disc(g, x, y, r * q, r * q * 0.88, a);
        g.fillStyle = rad(g, x * 0.4, y * 0.4, 0, x, y, r * q, [
          [0, dark],
          [0.62, mid],
          [1, light],
        ]);
        g.fill();
        g.strokeStyle = dark;
        g.lineWidth = r * 0.035;
        g.stroke();
      }
    g.strokeStyle = dark;
    g.lineWidth = r * 0.08;
    g.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = i * 0.5,
        z = r * 0.015 * i;
      g.lineTo(Math.cos(a) * z, Math.sin(a) * z * 0.9);
    }
    g.stroke();
  });
const paintPetal = (r, [light, mid, dark], k) =>
  pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (g) => {
    g.beginPath();
    g.moveTo(0, r);
    g.bezierCurveTo(-r * 1.2, r * 0.3, -r * 0.8, -r, 0, -r * 0.72);
    g.bezierCurveTo(r * 0.8, -r, r * 1.2, r * 0.3, 0, r);
    g.fillStyle = lin(g, 0, r, 0, -r, [
      [0, dark],
      [0.4, mid],
      [1, light],
    ]);
    g.fill();
  });

/** What stands on the small stages, r high from its middle: star, fir, bell. */
const paintProps = (r, k) => {
  const make = (paint) => pic(r * 2.6, r * 2.6, r * 1.3, r * 1.3, k, paint);
  const facets = (g, R) => {
    for (let i = 0; i < 10; i++) {
      const p = (n) => {
        const a = (n / 10) * TAU,
          q = n % 2 ? R * 0.44 : R;
        return [Math.sin(a) * q, -Math.cos(a) * q];
      };
      poly(g, [[0, 0], p(i), p(i + 1)]);
      g.fillStyle = g.strokeStyle = i % 2 ? "#cfae6c" : "#fff3d2";
      g.lineWidth = 0.6;
      g.fill();
      g.stroke();
    }
  };
  return [
    make((g) => facets(g, r)),
    make((g) => {
      g.fillStyle = "#5c3a22";
      g.fillRect(-r * 0.1, r * 0.7, r * 0.2, r * 0.35);
      for (let j = 3; j >= 0; j--)
        for (let i = 0; i < 4 + j * 2; i++) {
          const q = (i / (3 + j * 2)) * 2 - 1;
          fir(
            g,
            q * r * 0.07 * j,
            -r * 0.75 + j * r * 0.4,
            r * (0.4 + j * 0.12),
            TAU / 4 - q * 1.1,
          );
        }
      for (let i = 0; i < 8; i++)
        berry(
          g,
          Math.sin(i * 2.4) * r * (0.1 + i * 0.065),
          -r * 0.4 + i * r * 0.15,
          r * 0.065,
        );
      g.translate(0, -r * 0.9);
      facets(g, r * 0.28);
    }),
    make((g) => {
      disc(g, 0, r * 0.86, r * 0.2);
      g.fillStyle = "#6d4f20";
      g.fill();
      g.beginPath();
      g.moveTo(-r * 0.85, r * 0.75);
      g.bezierCurveTo(-r * 0.55, r * 0.4, -r * 0.62, -r * 0.7, 0, -r * 0.75);
      g.bezierCurveTo(
        r * 0.62,
        -r * 0.7,
        r * 0.55,
        r * 0.4,
        r * 0.85,
        r * 0.75,
      );
      g.quadraticCurveTo(0, r * 0.95, -r * 0.85, r * 0.75);
      g.fillStyle = lin(g, -r * 0.8, 0, r * 0.8, 0, [
        [0, "#7a5a26"],
        [0.3, "#fbeec6"],
        [0.55, "#c9a45c"],
        [1, "#6d4f20"],
      ]);
      g.fill();
      fir(g, 0, -r * 0.72, r * 0.6, 0.35);
      fir(g, 0, -r * 0.72, r * 0.6, Math.PI - 0.35);
      berry(g, 0, -r * 0.72, r * 0.13);
      berry(g, r * 0.17, -r * 0.62, r * 0.1);
    }),
  ];
};

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    // Small theatres in the room beside the cards.
    tw = clamp(left * 0.62, H * 0.2, H * 0.36),
    th = tw * 0.62,
    b = tw * 0.042,
    set = paintSet(tw, th, k),
    frame = paintFrame(tw, th, b, k),
    valance = paintValance(tw, th * 0.19, k),
    drapes = bands.map((c) => paintVelvet(tw, th, k, 0.35, velvetOf(c))),
    props = paintProps(th * 0.27, k),
    lampW = H * 0.021,
    shell = paintShell(lampW, k),
    shine = paintShine(lampW * 2.2, k),
    r = H * 0.026,
    dyes = [
      ["#fffaf0", "#f0e0c2", "#b79a6e"],
      ["#c9747b", "#86303c", "#4a1620"],
      ...bands.map((c) => [tone(c, 0.5), tone(c, 0.05), tone(c, -0.5)]),
    ],
    roses = dyes.map((c) => paintRose(r, c, k)),
    petals = dyes.map((c) => paintPetal(H * 0.013, c, k)),
    star = paintStar(H * 0.024, k);
  const glow = pic(tw, th, tw / 2, th / 2, 0.5, (q) => {
    q.fillStyle = rad(q, 0, th * 0.1, 0, 0, th * 0.1, tw * 0.45, [
      [0, "rgba(255,236,200,.62)"],
      [0.6, "rgba(255,226,180,.2)"],
      [1, "rgba(255,220,170,0)"],
    ]);
    q.fillRect(-tw / 2, -th / 2, tw, th);
  });
  const spots = [
    { x: left * 0.47, y: H * 0.235, at: 60, up: 420 },
    { x: W - left * 0.47, y: H * 0.235, at: 130, up: 560 },
    { x: left * 0.47, y: H * 0.62, at: 200, up: 700 },
    { x: W - left * 0.47, y: H * 0.62, at: 270, up: 840 },
  ].map((q, i) => ({
    ...q,
    high: i < 2,
    drape: drapes[i % drapes.length],
    prop: props[[0, 1, 2, 0][i]],
    ph: rnd(0, TAU),
  }));
  const FALL = H * 1.5,
    thrown = Array.from({ length: 46 }, (_, i) => {
      const x = rnd(0.02, 0.98) * W,
        rise = H * rnd(0.5, 0.98),
        kind = i % 5 < 2 ? "rose" : i % 5 < 4 ? "star" : "petal";
      return {
        kind,
        x,
        // Thrown towards the middle, with a hand's difference between them.
        vx: (W / 2 - x) * rnd(0.05, 0.4) + rnd(-0.06, 0.06) * W,
        vy: -Math.sqrt(2 * FALL * rise),
        at: 120 + (i / 46) * 1050 + rnd(0, 90),
        a: rnd(-0.5, 0.5),
        va: rnd(-5, 5),
        s: rnd(0.75, 1.2),
        spr:
          kind === "rose"
            ? roses[i % roses.length]
            : kind === "star"
              ? star
              : petals[i % petals.length],
        ph: rnd(0, TAU),
      };
    }),
    flutter = Array.from({ length: 44 }, (_, i) => ({
      x: rnd(0, W),
      y: rnd(-0.25, 0.35) * H,
      v: rnd(0.24, 0.42) * H,
      at: rnd(150, 900),
      s: rnd(0.7, 1.25),
      spr: petals[i % petals.length],
      ph: rnd(0, TAU),
      va: rnd(1.5, 4),
    })),
    lamps = Math.max(9, Math.round(W / (H * 0.13)));

  const theatre = (q, t) => {
    const come = easeBack(span(t, q.at, q.at + 380)),
      go = span(t, o.ms - 380, o.ms - 60) ** 2,
      away = q.high ? -q.y - th : H - q.y + th,
      y = q.y + away * (1 - come + go),
      sway = q.high ? Math.sin(t / 260 + q.ph) * 0.012 : 0,
      since = t - q.up;
    if (come <= 0 || go >= 1) return;
    g.save();
    if (q.high) {
      // Let down on two ropes.
      g.translate(q.x, -H * 0.1);
      g.rotate(sway);
      g.translate(-q.x, H * 0.1);
      for (const s of [-1, 1])
        for (const [c, lw] of [
          ["#4b3716", 0.0052],
          ["#d3bb85", 0.0026],
        ]) {
          g.strokeStyle = c;
          g.lineWidth = H * lw;
          g.beginPath();
          g.moveTo(q.x + s * tw * 0.36, -H * 0.1);
          g.lineTo(q.x + s * tw * 0.36, y - th / 2 - b * 0.6);
          g.stroke();
        }
    }
    g.translate(q.x - tw / 2, y - th / 2);
    g.save();
    g.beginPath();
    g.rect(0, 0, tw, th);
    g.clip();
    put(g, set, 0, 0);
    const lit = smooth(span(since, 60, 260));
    g.globalCompositeOperation = "screen";
    putAt(g, glow, tw / 2, th / 2, { o: lit });
    g.globalCompositeOperation = "source-over";
    if (since > 0) {
      const hop = Math.abs(Math.sin(since / 190)) * th * 0.07 * lit;
      putAt(g, q.prop, tw / 2, th * 0.56 - hop, {
        a: Math.sin(since / 190) * 0.17,
        sx: easeBack(span(since, 40, 330)),
      });
    }
    // The curtain goes up in swags, the middle of each behind its cords.
    const up = easeInOut(span(since, 0, 420)),
      N = 24,
      d = q.drape;
    if (up < 1)
      for (let i = 0; i < N; i++) {
        const u = i / N,
          swag = Math.sin(((u * 4) % 1) * Math.PI),
          hem =
            th * (1 - up * 1.12) + swag * th * 0.16 * Math.sin(Math.PI * up);
        if (hem <= 0) continue;
        g.drawImage(
          d.cv,
          u * d.cv.width,
          0,
          d.cv.width / N,
          d.cv.height,
          u * tw,
          0,
          tw / N + 0.6,
          hem,
        );
      }
    put(g, valance, 0, -th * 0.01);
    g.restore();
    put(g, frame, 0, 0);
    g.restore();
  };

  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const lightsUp = smooth(span(t, 0, 250));
    g.save();
    g.globalCompositeOperation = "screen";
    for (let i = 0; i < lamps; i++) {
      const mid = Math.abs(i - (lamps - 1) / 2),
        on = easeOut(span(t, 40 + mid * 45, 200 + mid * 45));
      putAt(g, shine, ((i + 0.5) / lamps) * W, H, {
        sx: 1 + 0.06 * Math.sin(t / 80 + i * 2),
        sy: 1.5 + 0.2 * Math.sin(t / 120 + i),
        o: on * 0.5 * out,
      });
    }
    g.restore();
    for (const p of flutter) {
      const age = (t - p.at) / 1000;
      if (age <= 0) continue;
      putAt(
        g,
        p.spr,
        p.x + Math.sin(age * 3 + p.ph) * H * 0.03,
        p.y + p.v * age,
        {
          a: p.ph + Math.sin(age * 2.6 + p.ph) * 1.2,
          sx: p.s,
          sy: p.s * (0.35 + 0.65 * Math.abs(Math.cos(age * p.va + p.ph))),
          o: out * Math.min(1, age * 5),
        },
      );
    }
    for (const q of spots) theatre(q, t);
    for (const p of thrown) {
      const age = (t - p.at) / 1000;
      if (age <= 0) continue;
      const y = H * 1.05 + p.vy * age + (FALL * age * age) / 2;
      if (y > H * 1.15) continue;
      putAt(g, p.spr, p.x + p.vx * age, y, {
        a: p.a + p.va * age,
        sx: p.s * (p.kind === "star" ? Math.cos(age * 5 + p.ph) || 0.01 : 1),
        sy: p.s,
        o: out,
      });
    }
    const sink = (1 - lightsUp + (1 - out) ** 2) * lampW * 1.6;
    for (let i = 0; i < lamps; i++)
      putAt(g, shell, ((i + 0.5) / lamps) * W, H + sink, { sx: 1.25 });
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
