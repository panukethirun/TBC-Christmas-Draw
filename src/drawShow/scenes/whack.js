// The mole field: a drift of deep snow with burrows in it. Moles in elf hats pop up and look
// about; a wooden mallet goes along the front row by itself, each mole takes its bonk on the
// hat, ducks back down with its eyes shut, and the next digit of the number hops out instead.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  groundShadow,
  INK,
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

const OAK = ["#3b2413", "#7a5232", "#a87c50", "#d3ab7a"];

/** A little fir with snow on its boughs. */
export function firTree(g, x, y, h) {
  g.fillStyle = "#3a281c";
  g.fillRect(x - h * 0.035, y - h * 0.12, h * 0.07, h * 0.13);
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * 0.19,
      half = h * 0.52 * (0.24 + i * 0.11),
      low = top + h * 0.35,
      bough = () => {
        g.beginPath();
        g.moveTo(x, top);
        g.quadraticCurveTo(x + half * 0.35, low - h * 0.09, x + half, low);
        for (let j = 1; j <= 4; j++) {
          const e = x + half - (half * 2 * j) / 4;
          g.quadraticCurveTo(e + half * 0.25, low + h * 0.05, e, low);
        }
        g.quadraticCurveTo(x - half * 0.35, low - h * 0.09, x, top);
      };
    bough();
    g.fillStyle = lin(g, x - half, 0, x + half, 0, [
      [0, "#3f7f67"],
      [0.5, "#1f5342"],
      [1, "#0f3328"],
    ]);
    g.fill();
    g.save();
    bough();
    g.clip();
    g.translate(-half * 0.1, -h * 0.075);
    bough();
    g.fillStyle = lin(g, x - half, 0, x + half, 0, [
      [0, "#ffffff"],
      [0.6, "#dce9ef"],
      [1, "#a9c0cd"],
    ]);
    g.fill();
    g.restore();
  }
}

/** The drift the moles live in, X half its width, from its far edge at y0 to its near one. */
function paintField(g, H, CX, X, y0, y1, k) {
  const edge = (dy) => {
    g.beginPath();
    g.moveTo(CX - X * 0.97, lerp(y0, y1, 0.62) + dy);
    g.bezierCurveTo(
      CX - X * 1.05,
      lerp(y0, y1, 0.3) + dy,
      CX - X * 0.92,
      y0 + H * 0.02 + dy,
      CX - X * 0.7,
      y0 + H * 0.012 + dy,
    );
    g.bezierCurveTo(
      CX - X * 0.45,
      y0 - H * 0.02 + dy,
      CX - X * 0.2,
      y0 + H * 0.022 + dy,
      CX + X * 0.08,
      y0 + H * 0.006 + dy,
    );
    g.bezierCurveTo(
      CX + X * 0.36,
      y0 - H * 0.018 + dy,
      CX + X * 0.56,
      y0 - H * 0.012 + dy,
      CX + X * 0.76,
      y0 + H * 0.016 + dy,
    );
    g.bezierCurveTo(
      CX + X * 0.98,
      y0 + H * 0.05 + dy,
      CX + X * 1.04,
      lerp(y0, y1, 0.36) + dy,
      CX + X * 0.985,
      lerp(y0, y1, 0.66) + dy,
    );
    g.bezierCurveTo(
      CX + X * 0.95,
      y1 - H * 0.02 + dy,
      CX + X * 0.74,
      y1 - H * 0.012 + dy,
      CX + X * 0.56,
      y1 + H * 0.004 + dy,
    );
    g.bezierCurveTo(
      CX + X * 0.3,
      y1 + H * 0.02 + dy,
      CX + X * 0.1,
      y1 - H * 0.008 + dy,
      CX - X * 0.16,
      y1 + H * 0.006 + dy,
    );
    g.bezierCurveTo(
      CX - X * 0.42,
      y1 + H * 0.018 + dy,
      CX - X * 0.9,
      y1 + H * 0.004 + dy,
      CX - X * 0.97,
      lerp(y0, y1, 0.62) + dy,
    );
    g.closePath();
  };
  const under = pic(g.canvas.width / k, H * 1.1, 0, 0, 0.4, (q) => {
    const g0 = g;
    g = q;
    q.filter = "blur(9px)";
    q.fillStyle = "rgba(3,18,14,.6)";
    edge(H * 0.055);
    q.fill();
    g = g0;
  });
  put(g, under, 0, 0);
  // The thickness of the snow, showing along the near edge.
  for (let i = 10; i >= 0; i--) {
    edge(H * 0.0042 * i);
    g.fillStyle = `rgb(${lerp(196, 112, i / 10)},${lerp(214, 146, i / 10)},${lerp(224, 162, i / 10)})`;
    g.fill();
  }
  edge(0);
  g.save();
  g.clip();
  g.fillStyle = lin(g, CX - X * 0.5, y0, CX + X * 0.3, y1, [
    [0, "#e3edf2"],
    [0.4, "#f6fafb"],
    [0.8, "#eaf2f5"],
    [1, "#cfdfe7"],
  ]);
  g.fillRect(CX - X * 1.1, y0 - H * 0.1, X * 2.2, H);
  // Long low waves in it, blue on the side away from the light.
  for (let i = 0; i < 15; i++) {
    const x = CX + rnd(-1, 1) * X,
      y = rnd(y0 + H * 0.03, y1),
      w = H * rnd(0.12, 0.3);
    for (const [dy, c] of [
      [0, "rgba(255,255,255,.7)"],
      [H * 0.022, "rgba(150,184,202,.3)"],
    ]) {
      g.save();
      g.translate(x, y + dy);
      g.scale(1, 0.09);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, w, [
        [0, c],
        [1, c.replace(/[\d.]+\)$/, "0)")],
      ]);
      g.fillRect(-w, -w, w * 2, w * 2);
      g.restore();
    }
  }
  for (let i = 0; i < 520; i++) {
    g.fillStyle = i % 3 ? `rgba(140,172,190,${rnd(0.15, 0.4)})` : "#ffffff";
    g.fillRect(CX + rnd(-1, 1) * X, rnd(y0, y1), rnd(0.6, 1.7), rnd(0.6, 1.4));
  }
  g.restore();
  // A bright, soft lip where the top turns over the edge.
  edge(0);
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.lineWidth = H * 0.004;
  g.stroke();
}

/** A burrow: snow heaped round it, earth inside. With lip, only the part in front of it. */
export const paintHole = (r, k, lip) =>
  pic(r * 3.2, r * 1.6, r * 1.6, r * 0.75, k, (g) => {
    const ry = r * 0.29;
    if (lip) {
      g.beginPath();
      g.rect(-r * 1.6, 0, r * 3.2, r);
      g.ellipse(0, 0, r * 0.985, ry * 0.97, 0, 0, Math.PI);
      g.clip("evenodd");
    }
    const lumps = (grow, dy) => {
      g.beginPath();
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * TAU,
          z = 1 + 0.035 * Math.sin(a * 5 + 1) + 0.025 * Math.sin(a * 9);
        g.lineTo(
          Math.cos(a) * r * grow * z,
          Math.sin(a) * ry * (grow + 0.32) * z + dy,
        );
      }
      g.closePath();
    };
    lumps(1.38, r * 0.07);
    g.fillStyle = rad(g, 0, r * 0.07, r * 0.9, 0, r * 0.07, r * 1.45, [
      [0, "rgba(120,158,180,.55)"],
      [1, "rgba(120,158,180,0)"],
    ]);
    g.fill();
    lumps(1.24, r * 0.015);
    g.fillStyle = lin(g, -r, -r * 0.4, r * 0.7, r * 0.5, [
      [0, "#ffffff"],
      [0.45, "#f4f9fb"],
      [0.8, "#c6d9e3"],
      [1, "#a3bfce"],
    ]);
    g.fill();
    g.fillStyle = lin(g, 0, r * 0.28, 0, r * 0.5, [
      [0, "rgba(130,166,188,0)"],
      [1, "rgba(130,166,188,.6)"],
    ]);
    g.fill();
    if (lip) {
      g.strokeStyle = "#ffffff";
      g.lineWidth = r * 0.05;
      g.beginPath();
      g.ellipse(0, 0, r * 1.0, ry * 1.02, 0, 0.1, Math.PI - 0.1);
      g.stroke();
      return;
    }
    disc(g, 0, 0, r, ry);
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, -ry, 0, ry, [
      [0, "#6f5442"],
      [0.3, "#3d2b20"],
      [0.75, "#1b120d"],
      [1, "#120b08"],
    ]);
    g.fillRect(-r, -ry, r * 2, ry * 2);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = pick(["#8a6b5599", "#2a1c1499", "#a58a7466"]);
      disc(g, rnd(-r, r), -ry * rnd(0.2, 1), r * rnd(0.008, 0.028));
      g.fill();
    }
    g.restore();
  });

/** The mole without its hat and eyes, standing at 0; s is about its height. */
export const paintMole = (s, k) =>
  pic(s * 1.3, s * 1.45, s * 0.65, s * 1.05, k, (g) => {
    const body = () => {
      g.beginPath();
      g.moveTo(-s * 0.42, s * 0.34);
      g.bezierCurveTo(
        -s * 0.47,
        -s * 0.1,
        -s * 0.43,
        -s * 0.36,
        -s * 0.35,
        -s * 0.58,
      );
      g.bezierCurveTo(
        -s * 0.25,
        -s * 0.9,
        s * 0.25,
        -s * 0.9,
        s * 0.35,
        -s * 0.58,
      );
      g.bezierCurveTo(
        s * 0.43,
        -s * 0.36,
        s * 0.47,
        -s * 0.1,
        s * 0.42,
        s * 0.34,
      );
      g.closePath();
    };
    body();
    g.fillStyle = rad(
      g,
      -s * 0.16,
      -s * 0.52,
      s * 0.04,
      0,
      -s * 0.2,
      s * 0.72,
      [
        [0, "#a98a72"],
        [0.4, "#866750"],
        [0.75, "#5e4536"],
        [1, "#3d2b22"],
      ],
    );
    g.fill();
    // Fur: short strokes lying downwards and out, thickest over the edge of the shape.
    g.lineCap = "round";
    for (let i = 0; i < 1100; i++) {
      const y = rnd(-0.78, 0.3),
        half =
          y < -0.45
            ? 0.4 * Math.sqrt(Math.max(0, 1 - ((y + 0.45) / 0.36) ** 2))
            : 0.43,
        u = rnd(-1, 1),
        x = Math.sign(u) * Math.abs(u) ** 0.8 * half,
        lit = -x * 0.9 - y * 0.6 + rnd(-0.35, 0.35);
      g.strokeStyle =
        lit > 0.45
          ? "rgba(206,176,150,.5)"
          : lit > 0.1
            ? "rgba(150,118,94,.5)"
            : "rgba(52,36,28,.42)";
      g.lineWidth = s * rnd(0.004, 0.009);
      const l = s * rnd(0.03, 0.06),
        a = Math.PI / 2 - x * 1.5 + rnd(-0.25, 0.25);
      g.beginPath();
      g.moveTo(x * s, y * s);
      g.lineTo(x * s + Math.cos(a) * l, y * s + Math.sin(a) * l);
      g.stroke();
    }
    // The pale chest and muzzle.
    const pale = (x, y, rx, ry, c0, c1) => {
      g.save();
      g.translate(x * s, y * s);
      g.scale(1, ry / rx);
      g.fillStyle = rad(g, -rx * s * 0.25, -rx * s * 0.3, 0, 0, 0, rx * s, [
        [0, c0],
        [0.65, c1],
        [1, "rgba(190,160,134,0)"],
      ]);
      g.fillRect(-rx * s, -rx * s, rx * s * 2, rx * s * 2);
      g.restore();
    };
    pale(0, 0.06, 0.27, 0.3, "rgba(232,212,188,.9)", "rgba(206,178,150,.65)");
    pale(
      -0.2,
      -0.33,
      0.1,
      0.075,
      "rgba(206,128,116,.6)",
      "rgba(206,128,116,.3)",
    );
    pale(
      0.2,
      -0.33,
      0.1,
      0.075,
      "rgba(206,128,116,.5)",
      "rgba(206,128,116,.25)",
    );
    for (const m of [-1, 1])
      pale(m * 0.075, -0.325, 0.135, 0.115, "#f6e6d0", "rgba(226,202,174,.95)");
    // Two teeth, the mouth, whiskers, and the big soft nose.
    g.fillStyle = "#5a3329";
    g.beginPath();
    g.moveTo(-s * 0.07, -s * 0.265);
    g.quadraticCurveTo(0, -s * 0.25, s * 0.07, -s * 0.265);
    g.quadraticCurveTo(0, -s * 0.15, -s * 0.07, -s * 0.265);
    g.fill();
    g.fillStyle = "#fffaf0";
    for (const x of [-0.031, 0.002]) {
      box(g, x * s, -s * 0.262, s * 0.029, s * 0.045, s * 0.008);
      g.fill();
    }
    g.strokeStyle = "#5a3d30";
    g.lineWidth = s * 0.011;
    g.beginPath();
    g.moveTo(-s * 0.115, -s * 0.285);
    g.quadraticCurveTo(-s * 0.05, -s * 0.235, 0, -s * 0.272);
    g.quadraticCurveTo(s * 0.05, -s * 0.235, s * 0.115, -s * 0.285);
    g.moveTo(0, -s * 0.272);
    g.lineTo(0, -s * 0.34);
    g.stroke();
    g.strokeStyle = "rgba(255,244,226,.7)";
    g.lineWidth = s * 0.006;
    for (const m of [-1, 1])
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(m * s * 0.13, s * (-0.335 + i * 0.022));
        g.quadraticCurveTo(
          m * s * 0.26,
          s * (-0.37 + i * 0.03),
          m * s * 0.36,
          s * (-0.375 + i * 0.055),
        );
        g.stroke();
      }
    g.fillStyle = rad(g, -s * 0.025, -s * 0.42, 0, 0, -s * 0.385, s * 0.085, [
      [0, "#f3c4bb"],
      [0.45, "#c9817c"],
      [1, "#8b4a4c"],
    ]);
    disc(g, 0, -s * 0.385, s * 0.078, s * 0.056);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.85)";
    disc(g, -s * 0.026, -s * 0.408, s * 0.02, s * 0.011, -0.3);
    g.fill();
  });

/** Both eyes: open and shining, or shut in a smile. */
export const paintEyes = (s, k, shut) =>
  pic(s * 0.6, s * 0.3, s * 0.3, s * 0.15, k, (g) => {
    for (const m of [-1, 1]) {
      const x = m * s * 0.155;
      if (shut) {
        g.lineCap = "round";
        g.strokeStyle = "#241812";
        g.lineWidth = s * 0.024;
        g.beginPath();
        g.moveTo(x - s * 0.052, s * 0.018);
        g.quadraticCurveTo(x, -s * 0.052, x + s * 0.052, s * 0.018);
        g.stroke();
      } else {
        g.fillStyle = "rgba(230,206,182,.55)";
        disc(g, x, 0, s * 0.068, s * 0.074);
        g.fill();
        g.fillStyle = rad(g, x, s * 0.03, 0, x, 0, s * 0.055, [
          [0, "#5a4032"],
          [0.7, "#1d1310"],
          [1, "#120b09"],
        ]);
        disc(g, x, 0, s * 0.05, s * 0.056);
        g.fill();
        g.fillStyle = "#ffffff";
        disc(g, x - s * 0.017, -s * 0.021, s * 0.017);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.6)";
        disc(g, x + s * 0.018, s * 0.022, s * 0.008);
        g.fill();
      }
    }
  });

/** A pink digging paw laid over the snow. */
export const paintPaw = (s, k) =>
  pic(s * 0.4, s * 0.3, s * 0.2, s * 0.1, k, (g) => {
    g.fillStyle = "rgba(96,132,154,.45)";
    disc(g, s * 0.012, s * 0.06, s * 0.13, s * 0.07);
    g.fill();
    g.fillStyle = "#6d5241";
    disc(g, 0, -s * 0.03, s * 0.09, s * 0.055);
    g.fill();
    for (let i = 0; i < 4; i++) {
      const x = s * (-0.078 + i * 0.052),
        y = s * (0.045 + (i === 1 || i === 2 ? 0.014 : 0));
      g.fillStyle = lin(g, 0, 0, 0, s * 0.11, [
        [0, "#e3aca2"],
        [1, "#b77671"],
      ]);
      disc(g, x, y, s * 0.03, s * 0.047);
      g.fill();
      g.fillStyle = "#f7ead8";
      poly(g, [
        [x - s * 0.014, y + s * 0.034],
        [x + s * 0.014, y + s * 0.034],
        [x, y + s * 0.078],
      ]);
      g.fill();
    }
    g.fillStyle = "rgba(255,226,216,.6)";
    disc(g, -s * 0.02, s * 0.008, s * 0.07, s * 0.022);
    g.fill();
  });

/** The elf hat, its fur band centred on 0. */
export const paintHat = (s, k) =>
  pic(s * 1.2, s * 1.0, s * 0.5, s * 0.78, k, (g) => {
    const felt = () => {
      g.beginPath();
      g.moveTo(-s * 0.29, 0);
      g.bezierCurveTo(
        -s * 0.27,
        -s * 0.3,
        -s * 0.12,
        -s * 0.52,
        s * 0.08,
        -s * 0.58,
      );
      g.bezierCurveTo(
        s * 0.28,
        -s * 0.63,
        s * 0.42,
        -s * 0.5,
        s * 0.47,
        -s * 0.33,
      );
      g.bezierCurveTo(
        s * 0.36,
        -s * 0.42,
        s * 0.28,
        -s * 0.42,
        s * 0.24,
        -s * 0.36,
      );
      g.bezierCurveTo(s * 0.27, -s * 0.22, s * 0.29, -s * 0.12, s * 0.29, 0);
      g.closePath();
    };
    felt();
    g.fillStyle = lin(g, -s * 0.26, -s * 0.4, s * 0.32, -s * 0.1, [
      [0, "#6fa48a"],
      [0.35, "#3f7a62"],
      [0.7, "#22543f"],
      [1, "#12382a"],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = "rgba(10,36,26,.45)";
    g.lineWidth = s * 0.03;
    for (const [a, b, c, d] of [
      [0.2, -0.36, 0.04, -0.42],
      [0.24, -0.3, 0.1, -0.22],
      [-0.05, -0.02, -0.06, -0.2],
    ]) {
      g.beginPath();
      g.moveTo(a * s, b * s);
      g.quadraticCurveTo(((a + c) / 2) * s, (b - 0.06) * s, c * s, d * s);
      g.stroke();
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = i % 2 ? "rgba(200,230,214,.16)" : "rgba(6,30,20,.2)";
      g.fillRect(rnd(-0.3, 0.5) * s, rnd(-0.62, 0) * s, s * 0.012, s * 0.006);
    }
    g.restore();
    // The brass bell at the tip.
    const bx = s * 0.475,
      by = -s * 0.285,
      r = s * 0.062;
    g.fillStyle = rad(g, bx - r * 0.35, by - r * 0.4, 0, bx, by, r, [
      [0, "#fff4cf"],
      [0.4, "#c8a766"],
      [1, "#5d4419"],
    ]);
    disc(g, bx, by, r);
    g.fill();
    g.strokeStyle = "#4a3413";
    g.lineWidth = r * 0.2;
    g.beginPath();
    g.moveTo(bx - r * 0.55, by + r * 0.3);
    g.lineTo(bx + r * 0.55, by + r * 0.3);
    g.stroke();
    // Fur band: small tufts, light above, shaded below.
    for (let row = 0; row < 3; row++)
      for (let i = 0; i <= 15; i++) {
        const u = (i / 15) * 2 - 1,
          x = u * s * 0.32 + rnd(-0.008, 0.008) * s,
          y = s * (0.03 - row * 0.032 + 0.035 * (1 - u * u)),
          q = s * rnd(0.036, 0.046);
        g.fillStyle = rad(g, x - q * 0.3, y - q * 0.4, 0, x, y, q, [
          [0, "#fffdf6"],
          [0.6, row ? "#f3ead8" : "#dccfb8"],
          [1, "rgba(206,192,166,.2)"],
        ]);
        disc(g, x, y, q);
        g.fill();
      }
  });

/** The mallet, held at 0 with its handle straight up; d is the thickness of its head. */
export const paintMallet = (L, d, k) =>
  pic(d * 2, L + d * 1.4, d, L + d * 0.8, k, (g) => {
    const hw = d * 0.1;
    g.beginPath();
    g.moveTo(-hw * 0.85, -L);
    g.lineTo(hw * 0.85, -L);
    g.bezierCurveTo(
      hw * 0.7,
      -L * 0.5,
      hw * 1.5,
      -L * 0.2,
      hw * 1.35,
      d * 0.06,
    );
    g.quadraticCurveTo(0, d * 0.2, -hw * 1.35, d * 0.06);
    g.bezierCurveTo(-hw * 1.5, -L * 0.2, -hw * 0.7, -L * 0.5, -hw * 0.85, -L);
    wood(g, -hw * 1.6, -L, hw * 3.2, L + d * 0.2, [
      "#4a2d18",
      "#8a5f3a",
      "#b98a5a",
      "#dcb98a",
    ]);
    g.strokeStyle = "#6d2f33";
    g.lineWidth = d * 0.05;
    for (let i = 0; i < 6; i++) {
      const y = -L * 0.05 - i * d * 0.055;
      g.beginPath();
      g.moveTo(-hw * 1.4, y);
      g.quadraticCurveTo(0, y + d * 0.03, hw * 1.4, y - d * 0.012);
      g.stroke();
    }
    // The head: a turned barrel, struck on its flat ends.
    const w = d * 0.76,
      head = () => {
        g.beginPath();
        g.moveTo(-w, -L - d * 0.45);
        g.quadraticCurveTo(0, -L - d * 0.58, w, -L - d * 0.45);
        g.quadraticCurveTo(w * 1.09, -L, w, -L + d * 0.45);
        g.quadraticCurveTo(0, -L + d * 0.58, -w, -L + d * 0.45);
        g.quadraticCurveTo(-w * 1.09, -L, -w, -L - d * 0.45);
        g.closePath();
      };
    head();
    wood(g, -w * 1.1, -L - d * 0.58, w * 2.2, d * 1.16, OAK);
    head();
    g.save();
    g.clip();
    for (const x of [-0.66, 0.66]) {
      g.save();
      g.translate(x * w, -L);
      g.fillStyle = lin(g, 0, -d * 0.55, 0, d * 0.55, BRASS);
      g.fillRect(-w * 0.09, -d * 0.6, w * 0.18, d * 1.2);
      g.fillStyle = "rgba(30,18,6,.4)";
      g.fillRect(w * 0.09, -d * 0.6, w * 0.025, d * 1.2);
      g.restore();
    }
    g.fillStyle = lin(g, 0, -L - d * 0.55, 0, -L + d * 0.55, [
      [0, "rgba(255,236,200,.1)"],
      [0.18, "rgba(255,240,210,.5)"],
      [0.34, "rgba(255,236,200,0)"],
      [0.7, "rgba(36,18,6,.12)"],
      [1, "rgba(36,18,6,.6)"],
    ]);
    g.fillRect(-w * 1.1, -L - d * 0.6, w * 2.2, d * 1.2);
    // A small star burnt into the wood.
    g.fillStyle = "rgba(74,42,20,.7)";
    g.translate(0, -L);
    poly(
      g,
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * TAU,
          r = d * (i % 2 ? 0.075 : 0.18);
        return [Math.sin(a) * r, -Math.cos(a) * r];
      }),
    );
    g.fill();
    g.restore();
    head();
    g.strokeStyle = "rgba(40,22,10,.6)";
    g.lineWidth = Math.max(0.7, d * 0.012);
    g.stroke();
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, still, live } = layer(c);
  const CX = W / 2,
    n = c.len,
    X = Math.min(H * 0.84, W * 0.47),
    s = H * 0.235,
    r = H * 0.128;
  const gap = Math.min(H * 0.43, (X * 1.62) / n),
    FRONT = H * 0.805,
    BACK = H * 0.53;
  const field = still();
  paintField(field.g, H, CX, X, H * 0.41, H * 0.9, k);
  firTree(field.g, CX - X * 0.7, H * 0.455, H * 0.2);
  firTree(field.g, CX - X * 0.84, H * 0.5, H * 0.26);
  firTree(field.g, CX + X * 0.72, H * 0.45, H * 0.17);
  firTree(field.g, CX + X * 0.85, H * 0.505, H * 0.25);

  const pits = { 1: paintHole(r, k), 0.74: paintHole(r * 0.74, k) },
    lips = { 1: paintHole(r, k, true), 0.74: paintHole(r * 0.74, k, true) },
    mole = paintMole(s, k),
    eyes = paintEyes(s, k),
    smile = paintEyes(s, k, true),
    paw = paintPaw(s, k),
    hat = paintHat(s, k),
    L = H * 0.37,
    d = H * 0.135,
    mallet = paintMallet(L, d, k),
    shade = groundShadow(H * 0.13, H * 0.03, k, 0.4);
  const hole = (x, y, z) => {
    put(field.g, pits[z], x, y);
    return {
      x,
      y,
      z,
      ev: [],
      blink: rnd(300, 900),
      sway: rnd(0, 9),
      lean: 0,
      v: 0,
      was: 0,
    };
  };
  const far = (
      n > 2
        ? Array.from({ length: n - 1 }, (_, i) => (i - (n - 2) / 2) * gap)
        : [-H * 0.42, H * 0.42]
    ).map((x) => hole(CX + x, BACK, 0.74)),
    row = c.digits.map((_, i) => hole(CX + (i - (n - 1) / 2) * gap, FRONT, 1));

  const back = live();
  const size = Math.min(H * 0.28, gap * 0.95),
    DY = H * 0.605;
  const digs = c.digits.map((v, i) => {
    const e = c.el("div", "card bare", root, v);
    e.style.cssText += `;position:absolute;left:${row[i].x}px;top:${DY}px;translate:-50% -50%;font-size:${size}px;color:${INK};opacity:0;text-shadow:0 .02em 0 #ffffff,0 .045em .06em #7fa3b799`;
    return e;
  });
  c.final(digs);
  // For the reveal: the moles come up once more, one under each digit, and toss it.
  let clock = 0;
  const dents = [];
  digs[0].rv = {
    s,
    toss(gap, lead) {
      row.forEach((h, i) => {
        h.ev.push({ t: clock + i * gap, kind: "cheer" });
        dents.push({ t: clock + i * gap + lead, x: h.x });
      });
    },
  };
  const front = live(),
    bits = flying(front.g, H);

  // What happens when. First a miss in the back row, then one bonk a digit.
  const stops = c.stops(0.31, 0.765),
    pace = Math.min(0.157, 0.47 / n) * D,
    joker = pick(far),
    others = far.filter((h) => h !== joker);
  const strikes = [
    { t: stops[0] - pace, h: joker, top: 0 },
    ...row.map((h, i) => ({ t: stops[i], h, i, top: s * 0.86 })),
  ];
  const add = (h, t, kind) => h.ev.push({ t, kind });
  const early = pick(row);
  add(early, 0.01 * D, "up");
  add(early, 0.15 * D, "down");
  add(joker, strikes[0].t - 0.2 * D, "up");
  add(joker, strikes[0].t - 0.035 * D, "down");
  others.forEach((h, i) => {
    add(h, (0.05 + i * 0.05) * D, "up");
    add(h, strikes[0].t + (0.02 + i * 0.03) * D, "down");
  });
  row.forEach((h, i) => {
    add(h, Math.max(0.16 * D, stops[i] - pace * 0.95), "up");
    add(h, stops[i], "hit");
  });
  // In the end the back row comes up to see.
  far.forEach((h, i) => add(h, (0.86 + i * 0.03) * D, "cheer"));

  const RISE = 0.075 * D;
  // How far a mole is up, how squashed it is, and what its face does.
  const state = (h, t) => {
    const e = h.ev.findLast((q) => t >= q.t);
    if (!e) return null;
    const q = (t - e.t) / RISE;
    if (e.kind === "up" || e.kind === "cheer") {
      const hop =
        e.kind === "cheer"
          ? Math.abs(Math.sin((t - e.t) / 95)) * 0.06 * span(q, 1, 1.5)
          : 0;
      return {
        up: easeBack(clamp(q, 0, 1)) + hop,
        sy:
          1 +
          0.16 * Math.sin(Math.PI * clamp(q, 0, 1)) -
          0.09 * Math.sin(Math.PI * clamp(q - 0.9, 0, 1)),
        glad: e.kind === "cheer",
      };
    }
    if (e.kind === "down") {
      const v = clamp(q / 0.65, 0, 1);
      return v < 1 ? { up: 1 - v * v, sy: 1 + 0.12 * v } : null;
    }
    // The bonk: flattened at once, a wobble back, then down it goes.
    const v = (t - e.t) / (0.105 * D);
    if (v >= 1) return null;
    return {
      up: 1 - smooth(span(v, 0.42, 1)),
      sy:
        v < 0.12
          ? lerp(1, 0.6, v / 0.12)
          : 1 - 0.4 * Math.exp(-(v - 0.12) * 9) * Math.cos((v - 0.12) * 17),
      hit: true,
      glad: true,
    };
  };
  const drawMole = (g, h, t, sec) => {
    const m = state(h, t);
    if (!m) return 0;
    const z = h.z,
      drop = (1 - m.up) * s * 1.35;
    // The hat trails behind every move of the head.
    const want = (m.up - h.was) * -1.6 + Math.sin(t / 260 + h.sway) * 0.05;
    h.was = m.up;
    h.v += ((want - h.lean) * 420 - h.v * 17) * sec;
    h.lean = clamp(h.lean + h.v * sec, -0.5, 0.5);
    g.save();
    g.translate(h.x, h.y);
    g.scale(z, z);
    g.beginPath();
    g.rect(-r * 1.6, -H, r * 3.2, H);
    g.ellipse(0, 0, r * 0.985, r * 0.285, 0, 0, Math.PI);
    g.clip();
    g.translate(0, drop);
    g.scale(1 + (1 - m.sy) * 0.62, m.sy);
    g.rotate(Math.sin(t / 210 + h.sway) * 0.03);
    put(g, mole, 0, 0);
    const look = Math.sin(t / 330 + h.sway) * s * 0.012,
      shut = (t + h.blink) % 900 < 80;
    if (m.glad) put(g, smile, 0, -s * 0.5);
    else putAt(g, eyes, look, -s * 0.5, { sx: 1, sy: shut ? 0.12 : 1 });
    const low = m.hit ? (1 - m.sy) * 0.22 : 0;
    putAt(g, hat, 0, s * (-0.655 + low), {
      a: -0.07 + h.lean,
      sx: 1.04,
      sy: 1 - low * 1.4,
    });
    g.restore();
    return m.up;
  };
  const paws = (g, h, up) => {
    if (up > 0.35)
      for (const m of [-1, 1])
        putAt(g, paw, h.x + m * r * 0.63 * h.z, h.y + r * 0.2 * h.z, {
          sx: h.z * m * Math.min(1, up),
          sy: h.z * Math.min(1, up),
          a: m * -0.12,
          o: (up - 0.35) * 5,
        });
  };

  // The mallet: carried to each place while it is raised, held back a moment, and let fall.
  const HIT = -TAU / 4 - 0.04,
    HIGH = -0.72,
    SLAM = 0.04 * D,
    HOLD = 0.02 * D;
  const grip = (q) => ({ x: q.h.x + L, y: q.h.y - q.top * q.h.z - d * 0.78 });
  const off = { x: CX + X * 1.25, y: H * 0.62 };
  const swing = (t) => {
    const j = strikes.findIndex((q) => t < q.t),
      last = j < 0,
      prev = strikes[last ? strikes.length - 1 : j - 1],
      to = last ? { x: W * 1.2, y: H * 0.5 } : grip(strikes[j]),
      from = prev ? grip(prev) : off,
      t0 = prev ? prev.t + HOLD : 0,
      t1 = last ? prev.t + 0.2 * D : strikes[j].t - SLAM;
    if (prev && t < t0)
      return {
        ...from,
        a: HIT + 0.05 * Math.sin(((t - prev.t) / HOLD) * Math.PI),
      };
    if (!last && t > t1)
      return {
        ...to,
        a: lerp(HIGH + 0.17, HIT, span(t, t1, strikes[j].t) ** 2),
      };
    const q = span(t, t0, t1),
      m = last ? q * q : easeInOut(q);
    return {
      x: lerp(from.x, to.x, m),
      y: lerp(from.y, to.y, m) - Math.sin(Math.PI * m) * H * 0.04,
      a: prev
        ? lerp(HIT, HIGH, easeOut(clamp(q * 1.7, 0, 1))) +
          0.17 * smooth(span(q, 0.6, 1))
        : HIGH + 0.17 * smooth(q),
    };
  };
  let struck = 0;
  await play(c, (t, dt, sec) => {
    clock = t;
    back.begin(t, dt);
    front.begin(t, dt);
    // Where the snow under a digit went with it, a hollow is left.
    for (const q of dents)
      if (t >= q.t && !q.done) {
        q.done = true;
        const y = DY + size * 0.05;
        disc(field.g, q.x, y, size * 0.4, size * 0.33);
        field.g.fillStyle = lin(field.g, 0, y - size * 0.4, 0, y + size * 0.4, [
          [0, "#93b0c0"],
          [0.5, "#bcd0db"],
          [1, "#e4eef2"],
        ]);
        field.g.fill();
        disc(field.g, q.x, y + size * 0.05, size * 0.36, size * 0.27);
        field.g.fillStyle = "rgba(226,237,243,.75)";
        field.g.fill();
      }
    const g = back.g,
      f = front.g,
      p = t / D;
    g.globalAlpha =
      f.globalAlpha =
      field.cv.style.opacity =
        clamp(p / 0.07, 0, 1);
    for (const h of far) {
      const up = drawMole(g, h, t, sec);
      put(g, lips[h.z], h.x, h.y);
      paws(g, h, up);
    }
    for (const h of row) {
      const up = drawMole(g, h, t, sec);
      put(f, lips[1], h.x, h.y);
      paws(f, h, up);
    }
    while (struck < strikes.length && t >= strikes[struck].t) {
      const q = strikes[struck++],
        x = q.h.x,
        y = q.h.y - q.top * 0.62 * q.h.z;
      for (let i = 0; i < 9; i++)
        bits.add({
          k: "puff",
          x: x + rnd(-1, 1) * r * q.h.z,
          y: q.h.y - H * rnd(0, 0.03),
          vx: rnd(-0.5, 0.5) * H,
          vy: rnd(-0.35, -0.05) * H,
          fall: H * 0.3,
          s: H * rnd(0.03, 0.06) * q.h.z,
          life: rnd(320, 520),
        });
      for (let i = 0; i < 14; i++) {
        const a = rnd(-2.9, -0.24);
        bits.add({
          k: "paper",
          x: x + Math.cos(a) * r,
          y: q.h.y,
          vx: Math.cos(a) * H * rnd(0.3, 0.9),
          vy: Math.sin(a) * H * rnd(0.3, 0.9),
          fall: H * 2.4,
          a: rnd(0, TAU),
          va: rnd(-8, 8),
          sp: rnd(4, 9),
          s: H * rnd(0.002, 0.006),
          c: i % 3 ? "#ffffff" : "#c3d8e2",
          life: rnd(350, 600),
        });
      }
      if (q.i !== undefined)
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * (0.08 + (0.84 * i) / 6);
          bits.add({
            k: "glint",
            x: x + Math.cos(a) * H * 0.06,
            y,
            vx: Math.cos(a) * H * 0.75,
            vy: Math.sin(a) * H * 0.6,
            fall: 0,
            a: rnd(-0.3, 0.3),
            s: H * rnd(0.018, 0.032),
            c: i % 2 ? "#fff6dd" : "#e2cd96",
            life: rnd(360, 520),
          });
        }
    }
    // Each digit hops up out of the burrow as its mole goes down, and lands with a bounce.
    digs.forEach((e, i) => {
      const q = span(t, stops[i] + 0.055 * D, stops[i] + 0.125 * D),
        up = easeBack(q);
      e.style.opacity = clamp(q * 8, 0, 1);
      e.style.transform =
        q < 1
          ? `translateY(${(1 - up) * (FRONT - DY) * 0.98}px) scale(${lerp(0.3, 1, easeOut(q)) * (1 - 0.1 * Math.sin(Math.PI * q))},${lerp(0.3, 1, easeOut(q)) * (1 + 0.14 * Math.sin(Math.PI * q))})`
          : "none";
    });
    const m = swing(t),
      hx = m.x + Math.sin(m.a) * L,
      hy = m.y - Math.cos(m.a) * L,
      ground = hy < H * 0.5 ? BACK : FRONT;
    if (m.x < W * 1.15) {
      putAt(f, shade, hx, ground + H * 0.03, {
        o: 0.6 * clamp(1 - (ground - hy) / (H * 0.5), 0, 1),
      });
      const fast = clamp((swing(t - 14).a - m.a) * 1.6, 0, 1);
      if (fast > 0.05)
        for (const [ago, o] of [
          [26, 0.12],
          [13, 0.24],
        ]) {
          const w = swing(t - ago);
          putAt(f, mallet, w.x, w.y, { a: w.a, o: o * fast });
        }
      putAt(f, mallet, m.x, m.y, { a: m.a });
    }
    bits.step(dt);
  });
}
