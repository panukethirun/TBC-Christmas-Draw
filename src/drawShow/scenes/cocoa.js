// Hot cocoa seen from above, in a stoneware cup on its saucer. The foam turns, a brass stencil
// with a fine mesh is laid on, a sieve taps cocoa over it by itself, and when the stencil is
// lifted away the number lies on the foam in powder.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  layer,
  lerp,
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

const COCOA = "#4a2a18";
export const GLAZE = ["#b9c9c8", "#84999b", "#5a7076", "#33464c"];

const fillAll = (g, r, style) => {
  g.fillStyle = style;
  g.fillRect(-r, -r, r * 2, r * 2);
};

/** Glazed stoneware: a disc of glaze lit from the upper left, with iron speckles. */
function glaze(g, r) {
  disc(g, 0, 0, r);
  g.save();
  g.clip();
  fillAll(
    g,
    r,
    lin(g, -r * 0.7, -r * 0.75, r * 0.7, r * 0.75, [
      [0, GLAZE[0]],
      [0.35, GLAZE[1]],
      [0.75, GLAZE[2]],
      [1, GLAZE[3]],
    ]),
  );
  for (let i = 0; i < 420; i++) {
    const a = rnd(0, TAU),
      q = r * Math.sqrt(Math.random());
    g.fillStyle =
      i % 4
        ? `rgba(48,38,30,${rnd(0.15, 0.5)})`
        : `rgba(236,242,238,${rnd(0.1, 0.35)})`;
    disc(g, Math.cos(a) * q, Math.sin(a) * q, r * rnd(0.0015, 0.006));
    g.fill();
  }
  g.restore();
}
/** A soft light or shade along a circle, strongest at the angle a and gone a third round. */
function band(g, r, w, a, rgb, alpha, blur = w * 0.5) {
  const x = Math.cos(a) * r,
    y = Math.sin(a) * r;
  g.save();
  g.filter = `blur(${blur}px)`;
  g.lineWidth = w;
  g.strokeStyle = lin(g, x, y, -x * 0.2, -y * 0.2, [
    [0, `rgba(${rgb},${alpha})`],
    [0.35, `rgba(${rgb},${alpha * 0.8})`],
    [1, `rgba(${rgb},0)`],
  ]);
  disc(g, 0, 0, r);
  g.stroke();
  g.restore();
}
const LIT = -TAU * 0.375; // the upper left
const DIM = TAU * 0.125;

const paintSaucer = (S, k) =>
  pic(S * 2.1, S * 2.1, S * 1.05, S * 1.05, k, (g) => {
    glaze(g, S);
    // The rim turns up, the well sinks, and the foot ring stands in the middle.
    g.save();
    disc(g, 0, 0, S);
    g.clip();
    band(g, S * 0.955, S * 0.05, LIT, "255,255,255", 0.75);
    band(g, S * 0.9, S * 0.05, DIM, "226,240,238", 0.3);
    band(g, S * 0.985, S * 0.06, DIM, "12,26,30", 0.75);
    band(g, S * 0.84, S * 0.09, LIT, "18,34,38", 0.42);
    g.strokeStyle = "#5c4030";
    g.lineWidth = S * 0.014;
    disc(g, 0, 0, S * 0.992);
    g.stroke();
    g.restore();
  });

/** The cup from above: its rim, the handle, and the cream inside wall down to the drink. */
const paintCup = (R, F, k) =>
  pic(R * 3.4, R * 2.6, R * 1.3, R * 1.3, k, (g) => {
    // The shade it throws over the saucer.
    g.save();
    g.filter = `blur(${R * 0.06}px)`;
    g.fillStyle = "rgba(8,22,24,.6)";
    disc(g, R * 0.075, R * 0.1, R * 1.01);
    g.fill();
    g.rotate(0.42);
    box(g, R * 0.8, -R * 0.09, R * 0.72, R * 0.24, R * 0.1);
    g.fill();
    g.restore();
    // The handle, a rounded strap pointing away from the light.
    g.save();
    g.rotate(0.36);
    g.beginPath();
    g.moveTo(R * 0.9, -R * 0.15);
    g.bezierCurveTo(R * 1.08, -R * 0.09, R * 1.2, -R * 0.1, R * 1.36, -R * 0.1);
    g.bezierCurveTo(R * 1.5, -R * 0.1, R * 1.5, R * 0.1, R * 1.36, R * 0.1);
    g.bezierCurveTo(R * 1.2, R * 0.1, R * 1.08, R * 0.09, R * 0.9, R * 0.15);
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, -R * 0.12, 0, R * 0.12, [
      [0, GLAZE[1]],
      [0.22, "#dfe9e6"],
      [0.42, GLAZE[1]],
      [0.8, GLAZE[3]],
      [1, GLAZE[2]],
    ]);
    g.fillRect(R * 0.8, -R * 0.2, R, R * 0.4);
    g.fillStyle = lin(g, R * 0.95, 0, R * 1.5, 0, [
      [0, "rgba(10,24,28,.6)"],
      [0.25, "rgba(10,24,28,0)"],
      [0.8, "rgba(10,24,28,0)"],
      [1, "rgba(10,24,28,.55)"],
    ]);
    g.fillRect(R * 0.8, -R * 0.2, R, R * 0.4);
    g.restore();
    g.restore();
    glaze(g, R);
    g.save();
    disc(g, 0, 0, R);
    g.clip();
    band(g, R * 0.985, R * 0.05, DIM, "10,24,28", 0.8);
    g.restore();
    // The lip, where the glaze breaks brown, and the wall inside it.
    g.fillStyle = lin(g, -R * 0.7, -R * 0.7, R * 0.7, R * 0.7, [
      [0, "#a5826380"],
      [0.5, "#7b5a40"],
      [1, "#5a3e2b"],
    ]);
    disc(g, 0, 0, R * 0.965);
    g.fill();
    g.fillStyle = lin(g, -R * 0.7, -R * 0.7, R * 0.7, R * 0.7, [
      [0, "#a3937a"],
      [0.35, "#cfc0a4"],
      [1, "#fff6e2"],
    ]);
    disc(g, 0, 0, R * 0.94);
    g.fill();
    band(g, R * 0.968, R * 0.022, LIT, "255,255,255", 0.95, R * 0.006);
    band(g, R * 0.968, R * 0.012, DIM, "255,244,220", 0.6, R * 0.005);
    // The cocoa itself, dark against the wall.
    fillFoam(g, F);
  });

function fillFoam(g, F) {
  g.save();
  disc(g, 0, 0, F);
  g.clip();
  fillAll(
    g,
    F,
    rad(g, 0, 0, F * 0.2, 0, 0, F, [
      [0, "#f6e6cb"],
      [0.7, "#ecd3ae"],
      [0.86, "#c99a6b"],
      [0.95, "#8d5a37"],
      [1, "#5a3420"],
    ]),
  );
  // Foam is not even: soft clouds in it.
  for (let i = 0; i < 70; i++) {
    const a = rnd(0, TAU),
      q = F * Math.sqrt(rnd(0, 0.8)),
      s = F * rnd(0.06, 0.2),
      x = Math.cos(a) * q,
      y = Math.sin(a) * q;
    g.fillStyle = rad(g, x, y, 0, x, y, s, [
      [0, i % 2 ? "rgba(255,248,232,.4)" : "rgba(196,150,104,.22)"],
      [1, "rgba(255,248,232,0)"],
    ]);
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  g.restore();
}

/** The streaks of cocoa through the foam, spiralling in; it is turned, fast in the middle. */
function paintSwirl(F, from, to, arms, k) {
  const sharp = pic(F * 2, F * 2, F, F, k, (g) => {
    for (let i = 0; i < arms * 9; i++) {
      const j = i % 9,
        a0 =
          (Math.floor(i / 9) / arms) * TAU + (j / 9) * 0.75 + rnd(-0.05, 0.05),
        r0 = from * rnd(0.9, 1.3),
        r1 = to * rnd(0.86, 1),
        wide = F * 0.016 * (1 - j * 0.07),
        edge = (m) => (_, n) => {
          const q = (m > 0 ? n : 36 - n) / 36,
            r =
              F * lerp(r0, r1, q ** 0.85) +
              m * wide * Math.sin(Math.PI * q) ** 1.5,
            a = a0 + 2.5 * q;
          return [Math.cos(a) * r, Math.sin(a) * r];
        };
      poly(g, [
        ...Array.from({ length: 37 }, edge(1)),
        ...Array.from({ length: 37 }, edge(-1)),
      ]);
      g.fillStyle =
        pick(["#8a5836", "#a87449", "#6f4327", "#fff4de"]) +
        pick(["70", "94", "b8"]);
      g.fill();
    }
  });
  return pic(F * 2, F * 2, F, F, k, (g) => {
    g.filter = `blur(${F * 0.006}px)`;
    put(g, sharp, 0, 0);
  });
}

/** The bare cocoa, once its foam is off: dark, with a thin line of foam left at the wall. */
const paintDrink = (F, k) =>
  pic(F * 2.1, F * 2.1, F * 1.05, F * 1.05, k, (g) => {
    disc(g, 0, 0, F);
    g.save();
    g.clip();
    fillAll(
      g,
      F,
      rad(g, -F * 0.25, -F * 0.3, 0, 0, 0, F, [
        [0, "#8d5a3a"],
        [0.5, "#6b3f27"],
        [0.88, "#4a2817"],
        [1, "#2e170c"],
      ]),
    );
    band(g, F * 0.8, F * 0.1, LIT, "255,226,190", 0.35);
    for (let i = 0; i < 90; i++) {
      const a = rnd(0, TAU),
        r = F * (i % 3 ? rnd(0.94, 0.99) : rnd(0.2, 0.9)),
        s = F * rnd(0.008, 0.024);
      g.fillStyle = `rgba(236,211,174,${rnd(0.35, 0.8)})`;
      disc(g, Math.cos(a) * r, Math.sin(a) * r, s * 1.6, s, a + TAU / 4);
      g.fill();
    }
    g.restore();
  });
/** A curl of steam. */
export const paintWisp = (H, k = 0.6) =>
  pic(H * 0.2, H * 0.4, H * 0.1, H * 0.2, k, (g) => {
    g.filter = `blur(${H * 0.009}px)`;
    g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = `rgba(255,252,244,${0.34 - i * 0.08})`;
      g.lineWidth = H * (0.012 + i * 0.013);
      g.beginPath();
      g.moveTo(0, H * 0.16);
      g.bezierCurveTo(
        H * 0.07,
        H * 0.07,
        -H * 0.075,
        -H * 0.02,
        H * 0.01,
        -H * 0.15,
      );
      g.stroke();
    }
  });

/** Bubbles, crowded at the edge of the cup and in a few rafts on the foam. */
const paintBubbles = (F, k) =>
  pic(F * 2, F * 2, F, F, k, (g) => {
    const spots = [];
    for (let i = 0; i < 150; i++) {
      const a = rnd(0, TAU);
      spots.push([a, F * rnd(0.93, 0.985), F * rnd(0.006, 0.02)]);
    }
    for (let raft = 0; raft < 5; raft++) {
      const a = rnd(0, TAU),
        r = F * rnd(0.72, 0.88);
      for (let i = 0; i < 12; i++)
        spots.push([
          a + rnd(-0.12, 0.12),
          r + F * rnd(-0.05, 0.05),
          F * rnd(0.006, 0.024),
        ]);
    }
    for (const [a, r, s] of spots) {
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      g.fillStyle = rad(g, x + s * 0.2, y + s * 0.2, s * 0.2, x, y, s, [
        [0, "rgba(255,246,226,.16)"],
        [0.7, "rgba(255,246,226,.34)"],
        [0.88, "rgba(110,66,38,.65)"],
        [1, "rgba(110,66,38,0)"],
      ]);
      disc(g, x, y, s);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.95)";
      disc(g, x - s * 0.36, y - s * 0.36, s * 0.2);
      g.fill();
    }
  });

/** Two quills of cinnamon tied with twine, and a star of anise beside them. */
const paintSpice = (L, k) =>
  pic(L * 1.5, L * 0.8, L * 0.62, L * 0.4, k, (g) => {
    const shade = (fn) => {
      g.save();
      g.filter = `blur(${L * 0.018}px)`;
      g.fillStyle = "rgba(6,20,18,.55)";
      g.translate(L * 0.02, L * 0.04);
      fn();
      g.fill();
      g.restore();
    };
    const quill = (y, a, len) => {
      const w = L * 0.115;
      g.save();
      g.translate(0, y);
      g.rotate(a);
      shade(() => box(g, -len / 2, -w / 2, len, w, w * 0.2));
      box(g, -len / 2, -w / 2, len, w, w * 0.16);
      g.save();
      g.clip();
      g.fillStyle = lin(g, 0, -w / 2, 0, w / 2, [
        [0, "#7d5237"],
        [0.2, "#b98660"],
        [0.42, "#8d5c3c"],
        [0.5, "#3f2415"],
        [0.56, "#9c6b48"],
        [0.75, "#7a4c30"],
        [1, "#3a2114"],
      ]);
      g.fillRect(-len / 2, -w / 2, len, w);
      for (let i = 0; i < 46; i++) {
        g.strokeStyle = i % 2 ? "rgba(48,26,14,.35)" : "rgba(222,176,136,.3)";
        g.lineWidth = rnd(0.4, w * 0.03);
        const x = rnd(-len / 2, len / 2),
          yy = rnd(-w / 2, w / 2);
        g.beginPath();
        g.moveTo(x, yy);
        g.lineTo(x + len * rnd(0.05, 0.2), yy + w * rnd(-0.03, 0.03));
        g.stroke();
      }
      g.restore();
      // The two curls of the bark at the cut end.
      for (const m of [-1, 1]) {
        g.fillStyle = "#c79a72";
        disc(g, -len / 2, m * w * 0.24, w * 0.09, w * 0.24);
        g.fill();
        g.fillStyle = "#3a2114";
        disc(g, -len / 2, m * w * 0.24, w * 0.05, w * 0.16);
        g.fill();
      }
      g.restore();
    };
    quill(-L * 0.075, 0.1, L * 0.98);
    quill(L * 0.05, -0.05, L * 1.05);
    for (let i = 0; i < 5; i++) {
      const x = L * (-0.035 + i * 0.018);
      g.strokeStyle = i % 2 ? "#cdbb96" : "#efe3c6";
      g.lineWidth = L * 0.016;
      g.beginPath();
      g.moveTo(x, -L * 0.15);
      g.quadraticCurveTo(x + L * 0.02, 0, x - L * 0.005, L * 0.118);
      g.stroke();
    }
    g.save();
    g.translate(L * 0.68, L * 0.1);
    const petal = (r) => {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * 0.45, -r * 0.34, r, 0);
      g.quadraticCurveTo(r * 0.45, r * 0.34, 0, 0);
    };
    for (let i = 0; i < 8; i++) {
      const r = L * rnd(0.135, 0.165);
      g.save();
      g.rotate((i / 8) * TAU + 0.2);
      shade(() => petal(r));
      petal(r);
      g.fillStyle = lin(g, 0, -r * 0.2, 0, r * 0.2, [
        [0, "#a06d4a"],
        [0.5, "#4c2b1a"],
        [1, "#6d4329"],
      ]);
      g.fill();
      g.fillStyle = "#d3a47c";
      disc(g, r * 0.5, 0, r * 0.12, r * 0.06);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#4c2b1a";
    disc(g, 0, 0, L * 0.022);
    g.fill();
    g.restore();
  });

/** The stencil: a brass plate with snowflakes cut in it round a window of fine mesh. */
const paintStencil = (R, M, k) =>
  pic(R * 2.9, R * 2.1, R * 1.05, R * 1.05, k, (g) => {
    g.save();
    g.rotate(-0.5);
    box(g, R * 0.9, -R * 0.12, R * 0.42, R * 0.24, R * 0.08);
    g.fillStyle = lin(g, 0, -R * 0.12, 0, R * 0.12, BRASS);
    g.fill();
    g.restore();
    disc(g, 0, 0, R);
    g.fillStyle = lin(g, -R * 0.8, -R * 0.7, R * 0.8, R * 0.7, [
      [0, "#e9d8a8"],
      [0.22, "#b8975a"],
      [0.4, "#f1e4bb"],
      [0.6, "#b8975a"],
      [0.82, "#8a6a35"],
      [1, "#c9ab6b"],
    ]);
    g.fill();
    // Turned on a lathe: fine rings in the metal.
    g.lineWidth = Math.max(0.5, R * 0.002);
    for (let r = M; r < R; r += R * 0.014) {
      g.strokeStyle = `rgba(${pick(["90,66,26", "255,246,214"])},.16)`;
      disc(g, 0, 0, r);
      g.stroke();
    }
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = g.strokeStyle = "#000";
    const mid = (R + M) / 2,
      s = (R - M) * 0.29;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.1;
      if (i % 2) {
        disc(g, Math.cos(a) * mid, Math.sin(a) * mid, s * 0.28);
        g.fill();
      } else {
        g.lineCap = "round";
        snowflake(g, Math.cos(a) * mid, Math.sin(a) * mid, s);
      }
    }
    disc(g, 0, 0, M);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.save();
    disc(g, 0, 0, M);
    g.clip();
    fillAll(g, M, "#d9c49a");
    g.lineWidth = Math.max(0.5, R * 0.0035);
    for (let x = -M; x < M; x += R * 0.018) {
      g.strokeStyle = "rgba(255,246,220,.55)";
      g.beginPath();
      g.moveTo(x, -M);
      g.lineTo(x, M);
      g.stroke();
      g.strokeStyle = "rgba(110,82,40,.45)";
      g.beginPath();
      g.moveTo(-M, x);
      g.lineTo(M, x);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = lin(g, -M, -M, M, M, BRASS);
    g.lineWidth = R * 0.022;
    disc(g, 0, 0, M);
    g.stroke();
    g.lineWidth = R * 0.014;
    g.strokeStyle = lin(g, -R, -R, R, R, [
      [0, "#fff9e2"],
      [0.5, "#a4824280"],
      [1, "#5d4419"],
    ]);
    disc(g, 0, 0, R * 0.992);
    g.stroke();
  });

/** The sieve, held level over the cup: rim, bowl of mesh with cocoa in it, wooden handle. */
const paintSieve = (r, k) =>
  pic(r * 6.4, r * 3, r * 1.4, r * 1.5, k, (g) => {
    const silver = (y0, y1) =>
      lin(g, 0, y0, 0, y1, [
        [0, "#f4f8f6"],
        [0.4, "#9fadaa"],
        [0.6, "#61716e"],
        [1, "#d3dcd9"],
      ]);
    g.fillStyle = silver(-r * 0.09, r * 0.09);
    box(g, r * 0.95, -r * 0.075, r * 0.9, r * 0.15, r * 0.05);
    g.fill();
    box(g, r * 1.75, -r * 0.15, r * 2.9, r * 0.3, [
      r * 0.08,
      r * 0.15,
      r * 0.15,
      r * 0.08,
    ]);
    wood(g, r * 1.75, -r * 0.15, r * 2.9, r * 0.3);
    g.fillStyle = "#1f120a";
    disc(g, r * 4.4, 0, r * 0.05);
    g.fill();
    g.fillStyle = lin(g, r * 1.75, 0, r * 2, 0, BRASS);
    g.fillRect(r * 1.75, -r * 0.16, r * 0.14, r * 0.32);
    // A small hook opposite the handle to rest it on a cup.
    box(g, -r * 1.24, -r * 0.13, r * 0.3, r * 0.26, r * 0.08);
    g.fillStyle = silver(-r * 0.13, r * 0.13);
    g.fill();
    g.save();
    disc(g, 0, 0, r * 0.95);
    g.clip();
    fillAll(
      g,
      r,
      rad(g, -r * 0.2, -r * 0.2, 0, 0, 0, r, [
        [0, "#7b5033"],
        [0.55, "#54321f"],
        [0.8, "rgba(84,50,31,.75)"],
        [1, "rgba(60,40,28,.35)"],
      ]),
    );
    for (let i = 0; i < 260; i++) {
      const a = rnd(0, TAU),
        q = r * 0.75 * Math.sqrt(Math.random());
      g.fillStyle = pick(["#94654380", "#2e180d80", "#b5835a66"]);
      disc(g, Math.cos(a) * q, Math.sin(a) * q, r * rnd(0.008, 0.026));
      g.fill();
    }
    g.lineWidth = Math.max(0.5, r * 0.012);
    for (let x = -r; x < r; x += r * 0.075) {
      g.strokeStyle = "rgba(226,234,230,.42)";
      g.beginPath();
      g.moveTo(x, -r);
      g.quadraticCurveTo(x * 1.25, 0, x, r);
      g.moveTo(-r, x);
      g.quadraticCurveTo(0, x * 1.25, r, x);
      g.stroke();
    }
    band(g, r * 0.93, r * 0.12, LIT, "16,10,6", 0.6);
    g.restore();
    g.lineWidth = r * 0.12;
    g.strokeStyle = lin(g, -r, -r, r, r, [
      [0, "#ffffff"],
      [0.3, "#aab7b4"],
      [0.55, "#5d6d6a"],
      [0.8, "#c8d3cf"],
      [1, "#7c8c88"],
    ]);
    disc(g, 0, 0, r);
    g.stroke();
  });

/** Where the digits of the number stand, to paint them exactly under the real one. */
function digitSpots(num) {
  const at = num.getBoundingClientRect(),
    z = at.width / num.offsetWidth || 1,
    fs = parseFloat(num.style.fontSize),
    text = num.firstChild;
  return {
    fs,
    font: `800 ${fs}px Manrope, sans-serif`,
    w: num.offsetWidth,
    h: num.offsetHeight,
    xs: [...text.data].map((_, i) => {
      const q = document.createRange();
      q.setStart(text, i);
      q.setEnd(text, i + 1);
      const b = q.getBoundingClientRect();
      return (
        ((b.left + b.right) / 2 - at.left) / z -
        num.offsetWidth / 2 -
        fs * 0.0075
      );
    }),
  };
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const CX = W / 2,
    CY = H * 0.553,
    R = H * 0.312,
    F = R * 0.905,
    S = H * 0.4,
    M = R * 0.83;
  const saucer = paintSaucer(S, k),
    cup = paintCup(R, F, k),
    outer = paintSwirl(F, 0.2, 0.93, 3, k),
    inner = paintSwirl(F, 0.02, 0.55, 3, k),
    bubbles = paintBubbles(F, k),
    spice = paintSpice(H * 0.25, k),
    stencil = paintStencil(R * 1.02, M, k),
    r = H * 0.105,
    sieve = paintSieve(r, k);
  const shadeOf = (s, blur, a) =>
    pic(
      s.w + blur * 6,
      s.h + blur * 6,
      s.ox + blur * 3,
      s.oy + blur * 3,
      0.5,
      (g) => {
        g.filter = `blur(${blur * 0.5}px)`;
        put(g, s, 0, 0);
        g.filter = "none";
        g.globalCompositeOperation = "source-in";
        g.fillStyle = `rgba(6,18,16,${a})`;
        g.fillRect(
          -s.ox - blur * 3,
          -s.oy - blur * 3,
          s.w + blur * 6,
          s.h + blur * 6,
        );
      },
    );
  const saucerShade = shadeOf(saucer, H * 0.03, 0.6),
    stencilShade = shadeOf(stencil, H * 0.02, 0.55),
    sieveShade = shadeOf(sieve, H * 0.018, 0.5);
  // The foam goes quiet and pale in the middle, under the stencil.
  const calm = pic(F * 2, F * 2, F, F, k, (g) => {
    disc(g, 0, 0, F);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, F * 0.95, [
      [0, "rgba(247,232,206,.96)"],
      [0.7, "rgba(247,232,206,.86)"],
      [0.88, "rgba(247,232,206,.3)"],
      [1, "rgba(247,232,206,0)"],
    ]);
    g.fill();
  });
  const wisp = paintWisp(H);
  const back = live();
  const num = number(
    c,
    root,
    CX,
    CY,
    c.fit(F * 2.32),
    `color:${COCOA};opacity:0;text-shadow:none`,
  );
  c.final(num);
  // Powder is not a clean shape: loose grains round the digits, lighter and darker ones in them.
  const spots = digitSpots(num),
    powder = pic(spots.w, spots.h, spots.w / 2, spots.h / 2, k, (g) => {
      const digits = () => {
        g.font = spots.font;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        const m = g.measureText("0"),
          y =
            (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 -
            spots.fs * 0.015;
        c.digits.forEach((d, i) => g.fillText(d, spots.xs[i], y));
      };
      g.save();
      g.filter = `blur(${spots.fs * 0.032}px)`;
      g.fillStyle = "#000";
      digits();
      g.restore();
      const w = spots.w / 2,
        h = spots.h / 2;
      g.globalCompositeOperation = "source-in";
      const dots = pic(spots.w, spots.h, w, h, k, (q) => {
        for (let i = 0; i < 5000; i++) {
          q.fillStyle = pick([
            "#7a4c2ecc",
            "#8f5f3dcc",
            "#2c160acc",
            "#65391fcc",
          ]);
          const s = spots.fs * rnd(0.003, 0.009);
          q.fillRect(rnd(-w, w), rnd(-h, h), s, s);
        }
      });
      put(g, dots, 0, 0);
    });
  const front = live();
  // For the reveal: the foam as it lies in the cup, with the powder on it. Once it is taken
  // the cup shows the cocoa underneath.
  let drink = null;
  num.rv = {
    F,
    powder,
    take() {
      drink = paintDrink(F, k);
      return pic(F * 2, F * 2, F, F, k, (g) => {
        disc(g, 0, 0, F);
        g.clip();
        put(g, cup, 0, 0);
        putAt(g, outer, 0, 0, { a: turn, o: 0.75 });
        putAt(g, inner, 0, 0, { a: turnIn });
        put(g, calm, 0, 0);
        putAt(g, bubbles, 0, 0, { a: turn * 0.35 });
      });
    },
  };

  // The powder that has come down on the stencil.
  const bed = pic(R * 2.1, R * 2.1, R * 1.05, R * 1.05, k, (g) => {
      disc(g, 0, 0, R);
      g.clip();
    }),
    blot = pic(H * 0.09, H * 0.09, H * 0.045, H * 0.045, 1, (g) =>
      fillAll(
        g,
        H * 0.045,
        rad(g, 0, 0, 0, 0, 0, H * 0.045, [
          [0, "rgba(94,56,33,.27)"],
          [1, "rgba(94,56,33,0)"],
        ]),
      ),
    );
  const TONES = ["#5e3821", "#74482b", "#45260f", "#8a5a38"];
  let falling = [];
  const wisps = mixUp([-0.62, -0.2, 0.25, 0.66]).map((x, i) => ({
    x,
    d: i * 0.21 + rnd(0, 0.1),
    s: rnd(0.8, 1.15),
  }));
  const from = rnd(0, TAU);
  let turn = from,
    turnIn = from,
    tap = 0;
  const TAPS = 8;
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g,
      p = t / D,
      beat = (sec * 1500) / D,
      come = easeBack(span(p, 0, 0.13));
    g.globalAlpha = f.globalAlpha = clamp(p / 0.07, 0, 1);
    // The drink has just been stirred: it slows down, quickest in the middle.
    const spin = 0.35 + 5.2 * Math.exp(-p * 2.6);
    turn -= spin * beat;
    turnIn -= spin * 1.75 * beat;
    const on = (q, x = 0, y = 0) => {
      q.translate(CX + x, CY + y);
      q.scale(0.86 + 0.14 * come, 0.86 + 0.14 * come);
    };
    g.save();
    on(g);
    putAt(g, saucerShade, H * 0.018, H * 0.03);
    putAt(g, saucer, 0, 0);
    putAt(g, spice, -H * 0.31, H * 0.215, { a: 0.95 });
    putAt(g, cup, 0, 0);
    if (drink) put(g, drink, 0, 0);
    else {
      putAt(g, outer, 0, 0, { a: turn, o: 1 - 0.25 * span(p, 0.3, 0.6) });
      putAt(g, inner, 0, 0, { a: turnIn });
      putAt(g, calm, 0, 0, { o: smooth(span(p, 0.29, 0.5)) });
      putAt(g, bubbles, 0, 0, { a: turn * 0.35 });
    }
    g.restore();

    // The stencil is laid on with a small settle, and later picked up by its tab.
    const down = span(p, 0.17, 0.3),
      off = span(p, 0.68, 0.85),
      up = off ** 2.2;
    num.style.opacity = p > 0.6 ? 1 : 0;
    f.save();
    on(f);
    if (p > 0.6 && !drink) put(f, powder, 0, 0);
    if (down > 0 && off < 1) {
      const far = 1 - easeOut(down),
        settle = Math.sin(clamp((p - 0.25) / 0.07, 0, 1) * Math.PI) * 0.012,
        high = far + up + 0.1 * Math.sin(Math.PI * Math.min(1, off * 2.4)),
        x = far * W * 0.42 + up * W * 0.55,
        y = -far * H * 0.5 - up * H * 0.62,
        tilt =
          1 -
          Math.min(0.62, far * 0.5 + easeOut(Math.min(1, off * 1.6)) * 0.42),
        o = Math.min(1, down * 6);
      putAt(
        f,
        stencilShade,
        x + H * (0.008 + high * 0.09),
        y + H * (0.012 + high * 0.16),
        {
          o: o * (1 - 0.6 * Math.min(1, high)),
          sx: 1 + settle,
        },
      );
      f.save();
      f.globalAlpha *= o;
      f.translate(x, y);
      // It turns about the line across the way it is lifted.
      f.rotate(-0.85);
      f.scale(tilt * (1 + settle + high * 0.12), 1 + settle + high * 0.12);
      f.rotate(0.85 + far * 0.9 + up * 0.5);
      put(f, stencil, 0, 0);
      put(f, bed, 0, 0);
      f.restore();
    }

    // The sieve comes in from the upper right, taps itself along over the cup and goes.
    const a0 = 0.31,
      a1 = 0.68,
      q = clamp((p - a0) / (a1 - a0), 0, 1),
      inn = easeInOut(span(p, 0.25, 0.35)),
      out = easeInOut(span(p, 0.64, 0.74)),
      beatNo = q * TAPS,
      since = beatNo % 1,
      jerk = q > 0 && q < 1 ? Math.exp(-since * 5) * Math.cos(since * 16) : 0,
      th = q * TAU * 1.5 - 2.4,
      rr = R * (0.6 - 0.42 * q),
      sx = Math.cos(th) * rr + (1 - inn + out) * W * 0.5 + jerk * H * 0.012,
      sy =
        Math.sin(th) * rr * 0.95 - (1 - inn + out) * H * 0.5 - jerk * H * 0.007,
      sa = -0.62 + jerk * 0.05 + (1 - inn) * 0.4;
    const next = [];
    for (const d of falling) {
      d.t += beat / 0.15;
      if (d.t < 1) {
        const s = d.s * (1.7 - 0.7 * d.t);
        f.fillStyle = d.c;
        f.fillRect(d.x + d.dx * d.t, d.y + d.dy * d.t, s, s);
        next.push(d);
      } else {
        bed.g.fillStyle = d.c;
        bed.g.fillRect(d.x + d.dx, d.y + d.dy, d.s, d.s);
        if (d.blot) put(bed.g, blot, d.x + d.dx, d.y + d.dy);
      }
    }
    falling = next;
    if (q > 0.02 && q < 0.97) {
      const hit = Math.floor(beatNo) !== tap;
      if (hit) tap = Math.floor(beatNo);
      const n = hit ? 130 : Math.round((1500 * sec * 1500) / D);
      for (let i = 0; i < n; i++) {
        const a = rnd(0, TAU),
          w = r * Math.sqrt(Math.random()) * 0.95,
          b = rnd(0, H * 0.035);
        falling.push({
          x: sx + Math.cos(a) * w,
          y: sy + Math.sin(a) * w,
          dx: Math.cos(a) * b + H * 0.008,
          dy: Math.sin(a) * b + H * 0.018,
          t: rnd(-0.2, 0.3),
          s: H * rnd(0.0013, 0.0032),
          c: pick(TONES),
          blot: i % 3 === 0,
        });
      }
    }
    if (inn > 0 && out < 1) {
      putAt(f, sieveShade, sx + H * 0.03, sy + H * 0.055, { a: sa });
      putAt(f, sieve, sx, sy, { a: sa, sx: 1.03 });
    }
    f.restore();

    // Steam, thin enough to read through.
    for (const w of wisps) {
      const life = (p * 0.95 + w.d + 0.2) % 1,
        o = Math.sin(Math.PI * life) * (0.75 - 0.45 * span(p, 0.7, 0.85));
      putAt(
        f,
        wisp,
        CX + w.x * R + Math.sin(t / 420 + w.d * 20) * H * 0.012,
        CY + H * (0.06 - 0.36 * life),
        {
          sx: w.s * (0.8 + 0.7 * life),
          sy: w.s * (0.8 + 0.3 * life),
          a: Math.sin(t / 600 + w.d * 9) * 0.12,
          o,
        },
      );
    }
  });
}
