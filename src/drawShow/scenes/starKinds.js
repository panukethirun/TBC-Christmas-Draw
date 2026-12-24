// The stars of the group scene (starGroup.js), no two alike: each kind has its own shape,
// its own way of flying in and its own trail. Their light is the same white. Drawn with drawStar() of star.js, so the
// reveal can take any of them along.
import { paintGlow, rnd, sheet, TAU } from "../paintKit.js";
import { lin, pic, putAt, rad, smooth, span } from "./kit.js";
import { paintGlint, paintHairs, paintRays, ray } from "./star.js";

const UP = -TAU / 4;
/** The light of every star, its beam and its number. */
export const WHITE = "255,255,255";
/** The tones of a ray. */
const TONES = [
  [0, `rgba(${WHITE},1)`],
  [0.16, `rgba(${WHITE},.9)`],
  [0.45, `rgba(${WHITE},.38)`],
  [0.75, `rgba(${WHITE},.12)`],
  [1, `rgba(${WHITE},0)`],
];
const paintCore = (S, k, body = 0.27) =>
  pic(S * 4, S * 4, S * 2, S * 2, k, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, S * 2, [
      [0, `rgba(${WHITE},.6)`],
      [0.1, `rgba(${WHITE},.34)`],
      [0.28, `rgba(${WHITE},.13)`],
      [0.6, `rgba(${WHITE},.04)`],
      [1, `rgba(${WHITE},0)`],
    ]);
    g.fillRect(-S * 2, -S * 2, S * 4, S * 4);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, S * body, [
      [0, "#ffffff"],
      [0.45, "rgba(255,255,255,.96)"],
      [0.64, `rgba(${WHITE},.7)`],
      [1, `rgba(${WHITE},0)`],
    ]);
    g.fillRect(-S, -S, S * 2, S * 2);
  });
// Every picture of rays has the size of paintRays(), which the reveal measures by.
const paintShape = (S, k, paint) =>
  pic(S * 4, S * 5, S * 2, S * 2, k, (g) => {
    g.globalCompositeOperation = "lighter";
    paint(g);
  });

/** A snow crystal of radius r: six arms with two pairs of barbs. */
function crystal(g, r) {
  g.lineCap = "round";
  for (const [w, c] of [
    [0.16, `rgba(${WHITE},.16)`],
    [0.075, `rgba(${WHITE},.5)`],
    [0.034, "rgba(255,255,255,.95)"],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = r * w;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + UP,
        at = (d, b = a, e = 0) =>
          [Math.cos, Math.sin].map((f) => f(a) * d * r + f(b) * e * r);
      g.moveTo(...at(0.12));
      g.lineTo(...at(1));
      for (const [d, e] of [
        [0.42, 0.24],
        [0.68, 0.2],
      ])
        for (const m of [-1, 1]) {
          g.moveTo(...at(d));
          g.lineTo(...at(d, a + m * 0.95, e));
        }
    }
    g.stroke();
  }
}
/** A five-pointed star of radius r with rounded points. */
function fivePath(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10 + UP,
      d = i % 2 ? r * 0.46 : r;
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  g.closePath();
}

/* A kind: id;
   paint(S, k): the pictures and habits drawStar() goes by;
   bits(H, k): pictures of the dust it sheds, the first the most common;
   fly(q, from, to, side, H): its place at q, 0 to 1, of the way in;
   tail: how thick the light behind it is; shed: how much dust. */
const bezier = (a, b, c, d, u) => {
  const v = 1 - u;
  return [0, 1].map(
    (i) =>
      v ** 3 * a[i] +
      3 * v * v * u * b[i] +
      3 * v * u * u * c[i] +
      u ** 3 * d[i],
  );
};
const slowing = (q, p) => 1 - (1 - q) ** p;
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

export const KINDS = [
  {
    // The guiding star itself: a long ray downwards. It sweeps in over a high arc.
    id: "guide",
    paint: (S, k) => ({
      rays: paintRays(S, k, TONES),
      hairs: paintHairs(S, k, TONES),
      core: paintCore(S, k),
    }),
    bits: (H, k) => [
      paintGlow(H * 0.05, WHITE, 1),
      paintGlint(H * 0.03, k * 2, TONES),
    ],
    tail: 1,
    shed: 1,
    fly(q, a, b, side, H) {
      const u = 0.45 * slowing(q, 2) + 0.55 * smooth(q),
        // High, but not out of sight over the top.
        high = Math.max(Math.min(a[1], b[1]) - H * 0.24, H * -0.05);
      return bezier(
        a,
        [a[0] + (b[0] - a[0]) * 0.2, high],
        [b[0] + (b[0] - a[0]) * 0.16, high + H * 0.08],
        b,
        u,
      );
    },
  },
  {
    // A comet: straight and quick, braking hard. Its tail streams on when it has come to rest.
    id: "comet",
    paint(S, k) {
      const tones = TONES,
        streak = pic(S * 3.4, S * 1.3, S * 0.2, S * 0.65, k, (g) => {
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < 26; i++) {
            const a = rnd(-1, 1),
              len = S * rnd(1.4, 3.1) * (1 - Math.abs(a) * 0.35);
            g.strokeStyle = lin(g, 0, 0, len, 0, [
              [0, `rgba(255,255,255,${rnd(0.2, 0.42)})`],
              [0.35, `rgba(${WHITE},.17)`],
              [1, `rgba(${WHITE},0)`],
            ]);
            g.lineWidth = S * rnd(0.02, 0.09);
            g.beginPath();
            g.moveTo(0, a * S * 0.08);
            g.quadraticCurveTo(len * 0.5, a * S * 0.2, len, a * S * 0.5);
            g.stroke();
          }
        });
      const pics = {
        rays: paintShape(S, k, (g) => {
          // Short and slanting, with a flare to either side.
          for (let i = 0; i < 4; i++)
            ray(g, TAU / 8 + (i * TAU) / 4, S * 0.95, S * 0.07, 0.95, tones);
          for (const a of [0, TAU / 2])
            ray(g, a, S * 1.75, S * 0.035, 0.9, tones);
        }),
        hairs: paintHairs(S * 0.8, k, tones),
        core: paintCore(S, k, 0.33),
        tail: { a: UP, len: 1 },
        extra(g, x, y, size, t, o) {
          const { a, len } = pics.tail;
          for (const m of [-1, 1])
            putAt(g, streak, x, y, {
              a: a + m * 0.05 + 0.05 * Math.sin(t / 310 + m),
              sx: size * len * (1 + 0.05 * Math.sin(t / 130 + m * 2)),
              sy: size * m,
              o: o * 0.75,
            });
        },
      };
      return pics;
    },
    bits: (H, k) => [
      paintGlow(H * 0.05, WHITE, 1),
      paintGlint(H * 0.03, k * 2, TONES),
    ],
    tail: 0.7,
    shed: 0.45,
    fly: (q, a, b, side, H) =>
      bezier(
        a,
        [a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.2 - H * 0.03],
        mix(a, b, 0.75),
        b,
        slowing(q, 2.6),
      ),
  },
  {
    // A snow crystal: it drifts from side to side as it sinks, turning slowly, and it snows.
    id: "crystal",
    paint: (S, k) => ({
      rays: paintShape(S, k, (g) => crystal(g, S * 0.86)),
      hairs: paintHairs(S * 0.6, k, TONES),
      core: paintCore(S, k, 0.2),
      turn: (t) => t / 2100,
    }),
    bits: (H, k) => {
      const r = H * 0.03,
        flake = pic(r * 2, r * 2, r, r, k * 2, (g) => crystal(g, r * 0.86));
      return [paintGlow(H * 0.05, WHITE, 1), flake];
    },
    tail: 0.45,
    shed: 0.5,
    flakes: 0.45, // this part of its dust is crystals
    fly(q, a, b, side, H) {
      const u = 0.6 * slowing(q, 1.8) + 0.4 * q,
        [x, y] = mix(a, b, u);
      return [
        x + side * Math.sin(q * TAU * 1.5) * H * 0.19 * (1 - q),
        y + Math.abs(Math.sin(q * TAU * 1.5)) * H * 0.045 * (1 - q),
      ];
    },
  },
  {
    // A five-pointed star that tumbles through a loop, dropping small ones like itself.
    id: "five",
    paint: (S, k) => ({
      rays: paintShape(S, k, (g) => {
        g.lineJoin = "round";
        for (const [w, c] of [
          [0.4, `rgba(${WHITE},.1)`],
          [0.22, `rgba(${WHITE},.2)`],
        ]) {
          fivePath(g, S * 0.66);
          g.lineWidth = S * w;
          g.strokeStyle = c;
          g.stroke();
        }
        g.globalCompositeOperation = "source-over";
        g.fillStyle = rad(g, 0, 0, 0, 0, 0, S * 0.7, [
          [0, "#ffffff"],
          [0.5, "#ffffff"],
          [1, `rgb(${WHITE})`],
        ]);
        g.strokeStyle = "#ffffff";
        g.lineWidth = S * 0.07;
        fivePath(g, S * 0.62);
        g.fill();
        g.stroke();
      }),
      hairs: paintHairs(S * 0.95, k, TONES),
      core: paintCore(S, k, 0.3),
      turn: (t) => 0.17 * Math.sin(t / 330),
    }),
    bits: (H, k) => {
      const r = H * 0.03,
        small = pic(r * 2, r * 2, r, r, k * 2, (g) => {
          g.lineJoin = "round";
          g.fillStyle = "#ffffff";
          g.strokeStyle = `rgb(${WHITE})`;
          g.lineWidth = r * 0.14;
          fivePath(g, r * 0.7);
          g.fill();
          g.stroke();
        });
      return [paintGlow(H * 0.05, WHITE, 1), small];
    },
    tail: 0.55,
    shed: 0.55,
    flakes: 0.4,
    rolls: 2,
    fly(q, a, b, side, H) {
      const [x, y] = mix(a, b, 0.5 * slowing(q, 1.8) + 0.5 * q),
        w = TAU * smooth(span(q, 0.25, 0.86)),
        r = H * 0.13;
      return [x + side * Math.sin(w) * r, y - (1 - Math.cos(w)) * r];
    },
  },
  {
    // A star with a ring and two moons. It winds in, and the moons draw a double thread.
    id: "ringed",
    paint(S, k) {
      const tones = TONES,
        moon = paintGlint(S * 0.34, k * 1.5, tones),
        RX = 1.06,
        RY = 0.34,
        TILT = -0.36;
      const ring = pic(S * 2.6, S * 2.6, S * 1.3, S * 1.3, k, (g) => {
        g.globalCompositeOperation = "lighter";
        g.rotate(TILT);
        for (const [d, w, o] of [
          [1, 0.12, 0.13],
          [1, 0.03, 0.75],
          [0.8, 0.018, 0.45],
        ]) {
          g.strokeStyle = `rgba(${WHITE},${o})`;
          g.lineWidth = S * w;
          g.beginPath();
          g.ellipse(0, 0, S * RX * d, S * RY * d, 0, 0, TAU);
          g.stroke();
        }
      });
      const pics = {
        rays: paintShape(S, k, (g) => {
          for (let i = 0; i < 8; i++)
            ray(
              g,
              (i * TAU) / 8 + UP,
              S * (i % 2 ? 0.55 : 0.85),
              S * 0.045,
              0.8,
              tones,
            );
        }),
        hairs: paintHairs(S * 0.55, k, tones),
        core: paintCore(S, k, 0.42),
        /** Where moon m is, from the star's middle, when the star has size 1. */
        moonAt(m, t) {
          const a = t / 210 + (m * TAU) / 2,
            x = Math.cos(a) * RX * S,
            y = Math.sin(a) * RY * S;
          return [
            x * Math.cos(TILT) - y * Math.sin(TILT),
            x * Math.sin(TILT) + y * Math.cos(TILT),
          ];
        },
        extra(g, x, y, size, t, o) {
          putAt(g, ring, x, y, { sx: size, o: o * 0.9 });
          for (const m of [0, 1]) {
            const [dx, dy] = pics.moonAt(m, t);
            putAt(g, moon, x + dx * size, y + dy * size, { sx: size, o });
          }
        },
      };
      return pics;
    },
    bits: (H, k) => [
      paintGlow(H * 0.05, WHITE, 1),
      paintGlint(H * 0.03, k * 2, TONES),
    ],
    tail: 0.25,
    shed: 0.8,
    fly(q, a, b, side, H) {
      const u = 0.6 * slowing(q, 1.9) + 0.4 * q,
        [x, y] = mix(a, b, u),
        r =
          H *
          0.21 *
          Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.08)) *
          (1 - q) ** 0.6,
        w = side * q * TAU * 1.6;
      return q < 1 ? [x + Math.cos(w) * r, y + Math.sin(w) * r * 0.8] : b;
    },
  },
].map((o) => ({
  ...o,
  rgb: WHITE,
  tones: TONES,
}));

/** A copy of a beam's picture in another light. */
export function tinted(p, rgb) {
  const s = sheet(p.w, p.h, p.cv.width / p.w);
  s.ox = p.ox;
  s.oy = p.oy;
  s.g.drawImage(p.cv, 0, 0, p.w, p.h);
  s.g.globalCompositeOperation = "source-in";
  s.g.fillStyle = `rgb(${rgb})`;
  s.g.fillRect(0, 0, p.w, p.h);
  return s;
}
