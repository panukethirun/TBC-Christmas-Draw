// The glass jar: folded paper slips whirl round a hand that stirs them, the hand dips in,
// pinches one and lifts it out, and the slip is unfolded, once across and once down, with the
// number written inside.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
  disc,
  easeBack,
  grain,
  groundShadow,
  INK,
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

const SKIN = {
  base: "#d9a37d",
  light: "#f7d3b0",
  shade: "#9c5c40",
  line: "#6f3d29",
};

/* ---- The hand. Drawn in units of about 1/200 of its length, pointing down, seen from the
   thumb's side; the tips of thumb and forefinger meet at 0, 0. ---- */

/** A finger: a smooth tube along the joints p ([x, y, radius]), rounded at the tip. */
function tube(p) {
  const at = (i) => p[clamp(i, 0, p.length - 1)],
    mid = [];
  for (let i = 0; i < p.length - 1; i++)
    for (let j = 0; j < 10; j++) {
      const q = j / 10,
        spline = (n) => {
          const [a, b, c, d] = [
            at(i - 1)[n],
            at(i)[n],
            at(i + 1)[n],
            at(i + 2)[n],
          ];
          return (
            0.5 *
            (2 * b +
              (c - a) * q +
              (2 * a - 5 * b + 4 * c - d) * q * q +
              (3 * b - a - 3 * c + d) * q ** 3)
          );
        };
      mid.push([spline(0), spline(1), spline(2)]);
    }
  mid.push(p.at(-1));
  const left = [],
    right = [];
  let a = 0;
  mid.forEach(([x, y, r], i) => {
    const n = mid[Math.min(i + 1, mid.length - 1)],
      m = mid[Math.max(i - 1, 0)];
    a = Math.atan2(n[1] - m[1], n[0] - m[0]);
    left.push([x + Math.sin(a) * r, y - Math.cos(a) * r]);
    right.push([x - Math.sin(a) * r, y + Math.cos(a) * r]);
  });
  const path = new Path2D(),
    [x, y, r] = p.at(-1);
  left.forEach((q, i) => (i ? path.lineTo(...q) : path.moveTo(...q)));
  path.arc(x, y, r, a - TAU / 4, a + TAU / 4);
  right.reverse().forEach((q) => path.lineTo(...q));
  path.closePath();
  return path;
}
/** Skin inside a path, rounded by light from the upper left; d is how deep the shading goes. */
function skin(g, path, d, x0, y0, x1, y1) {
  g.save();
  g.clip(path);
  g.fillStyle = lin(g, x0, y0, x1, y1, [
    [0, "#e4b18a"],
    [0.6, SKIN.base],
    [1, "#d1916f"],
  ]);
  g.fillRect(-200, -300, 500, 500);
  for (const [dx, col, w, o] of [
    [-0.42, SKIN.shade, 1.3, 0.75],
    [0.36, SKIN.light, 0.75, 0.95],
  ]) {
    g.save();
    g.filter = `blur(${d * 0.42 * g.getTransform().a}px)`;
    g.globalAlpha = o;
    g.strokeStyle = col;
    g.lineWidth = d * w;
    g.translate(d * dx, d * dx * 0.7);
    g.stroke(path);
    g.restore();
  }
  g.restore();
  g.strokeStyle = SKIN.line;
  g.globalAlpha = 0.75;
  g.lineWidth = 1.5;
  g.lineJoin = "round";
  g.stroke(path);
  g.globalAlpha = 1;
}
function crease(g, x, y, a, l, o = 0.5) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = SKIN.shade;
  g.lineCap = "round";
  g.globalAlpha = o;
  for (const [dy, w, m] of [
    [0, 1.5, 1],
    [3.4, 1.1, 0.7],
  ]) {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-l * m, dy - 1);
    g.quadraticCurveTo(0, dy + 1.6, l * m, dy - 1);
    g.stroke();
  }
  g.restore();
}
function nail(g, x, y, a, w, l) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(-w, -l * 0.5);
  g.bezierCurveTo(-w, -l * 1.02, w, -l * 1.02, w, -l * 0.5);
  g.lineTo(w * 0.92, l * 0.5);
  g.bezierCurveTo(w * 0.6, l * 0.95, -w * 0.6, l * 0.95, -w * 0.92, l * 0.5);
  g.closePath();
  g.fillStyle = lin(g, -w, -l, w, l, [
    [0, "#fbe3d3"],
    [0.6, "#efbfa8"],
    [1, "#d99a82"],
  ]);
  g.fill();
  g.strokeStyle = "rgba(140,78,56,.65)";
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = "rgba(255,255,255,.75)";
  disc(g, -w * 0.35, -l * 0.1, w * 0.17, l * 0.42, 0.05);
  g.fill();
  g.restore();
}

/** The parts of the hand, each turning about its knuckle. */
function paintHand(u, k) {
  // Each picture has its knuckle, x and y, as its origin.
  const part = (x, y, paint) =>
    pic(260 * u, 300 * u, (90 + x) * u, (260 + y) * u, k, (g) => {
      g.scale(u, u);
      g.translate(-x, -y);
      paint(g);
    });
  const finger = (p, d, more, root) => ({
    x: p[0][0] * u,
    y: p[0][1] * u,
    s: part(p[0][0], p[0][1], (g) => {
      const [a, b] = [p[0], p.at(-1)];
      skin(g, tube(p), d, a[0] - 20, a[1], b[0] + 14, b[1]);
      more?.(g);
      if (!root) return;
      // Where it grows out of the hand its edges are lost in the skin.
      const [r0, r1] = root;
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = lin(g, ...r0, ...r1, [
        [0, "rgba(0,0,0,0)"],
        [1, "#000"],
      ]);
      g.fillRect(-200, -300, 500, 500);
    }),
  });
  const pinky = finger(
      [
        [66, -120, 14],
        [92, -92, 13],
        [92, -64, 11],
        [79, -45, 9],
      ],
      13,
      (g) => crease(g, 95, -84, 0.9, 6),
    ),
    ring = finger(
      [
        [54, -114, 16],
        [80, -76, 15.5],
        [75, -40, 13],
        [58, -18, 10.5],
      ],
      15,
      (g) => {
        crease(g, 83, -70, 0.8, 7);
        nail(g, 68, -25, 0.75, 4, 8);
      },
    ),
    middle = finger(
      [
        [38, -112, 17],
        [60, -68, 16.5],
        [52, -28, 14],
        [31, -3, 11],
      ],
      16,
      (g) => {
        crease(g, 63, -62, 0.7, 8);
        nail(g, 43.5, -11, 0.85, 4.6, 9);
      },
    ),
    index = finger(
      [
        [14, -122, 19],
        [32, -66, 17],
        [24, -28, 14.5],
        [6, -4, 11],
      ],
      17,
      (g) => {
        crease(g, 34, -62, 0.45, 9);
        crease(g, 26, -30, 0.7, 7, 0.4);
        nail(g, 17.5, -11, 0.78, 5, 9.5);
      },
      [
        [10, -124],
        [22, -96],
      ],
    ),
    thumb = finger(
      [
        [-6, -158, 26],
        [-32, -108, 21],
        [-31, -52, 18],
        [-7, -5, 12.5],
      ],
      19,
      (g) => {
        crease(g, -32, -56, -0.25, 10, 0.55);
        nail(g, -20, -21, -0.5, 7, 11.5);
      },
      [
        [-2, -152],
        [-26, -104],
      ],
    ),
    palm = part(0, 0, (g) => {
      const q = new Path2D();
      q.moveTo(-15, -258);
      q.bezierCurveTo(-13, -215, -20, -196, -34, -168);
      q.bezierCurveTo(-46, -142, -44, -118, -32, -104);
      q.bezierCurveTo(-16, -98, -10, -104, 2, -98);
      q.bezierCurveTo(12, -88, 26, -90, 36, -96);
      q.bezierCurveTo(48, -94, 56, -96, 62, -104);
      q.bezierCurveTo(74, -104, 82, -112, 82, -126);
      q.bezierCurveTo(82, -168, 62, -200, 62, -258);
      q.closePath();
      skin(g, q, 26, -40, -200, 80, -90);
      // Knuckles, the tendons behind them and the fold of the thumb.
      for (const [x, y] of [
        [38, -112],
        [57, -118],
        [71, -128],
      ]) {
        g.fillStyle = rad(g, x - 3, y - 4, 0, x, y, 13, [
          [0, "rgba(255,222,190,.8)"],
          [1, "rgba(255,222,190,0)"],
        ]);
        disc(g, x, y, 13);
        g.fill();
        g.strokeStyle = "rgba(156,92,64,.28)";
        g.lineWidth = 3;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(x - 1, y - 18);
        g.quadraticCurveTo(x - 8, y - 48, x * 0.55 + 8, y - 76);
        g.stroke();
      }
      g.strokeStyle = "rgba(140,78,54,.4)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-3, -100);
      g.quadraticCurveTo(4, -122, 0, -146);
      g.stroke();
    });
  return { pinky, ring, middle, index, thumb, palm };
}

/** The woollen sleeve above the wrist: wine red knit with a ribbed cream cuff. */
const paintSleeve = (u, k) =>
  pic(230 * u, 1250 * u, 92 * u, 1246 * u, k, (g) => {
    g.scale(u, u);
    const arm = () => {
      g.beginPath();
      g.moveTo(-26, -268);
      g.bezierCurveTo(-36, -420, -46, -700, -54, -1246);
      g.lineTo(112, -1246);
      g.bezierCurveTo(98, -700, 88, -420, 76, -268);
      g.closePath();
    };
    arm();
    g.save();
    g.clip();
    g.fillStyle = "#74353b";
    g.fillRect(-100, -1250, 240, 1000);
    // Rows of stitches, two cables between them.
    g.lineCap = "round";
    for (const [col, w, o] of [
      ["#4c1f25", 4.6, 1.4],
      ["#8f4a4f", 3.2, 0],
      ["#ad6a6b", 1, -1],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let y = -1244; y < -262; y += 10)
        for (let x = -72; x < 116; x += 13) {
          g.moveTo(x - 5, y + o);
          g.lineTo(x, y + 8 + o);
          g.lineTo(x + 5, y + o);
        }
      g.stroke();
    }
    g.fillStyle = lin(g, -52, 0, 100, 0, [
      [0, "rgba(30,6,10,.55)"],
      [0.2, "rgba(255,206,196,.2)"],
      [0.4, "rgba(255,206,196,.02)"],
      [0.72, "rgba(30,6,10,.3)"],
      [1, "rgba(30,6,10,.75)"],
    ]);
    g.fillRect(-100, -1250, 240, 1000);
    g.fillStyle = lin(g, 0, -300, 0, -262, [
      [0, "rgba(30,6,10,0)"],
      [1, "rgba(30,6,10,.5)"],
    ]);
    g.fillRect(-100, -300, 240, 40);
    g.restore();
    // The cuff, a roll of ribs.
    const cuff = () => {
      g.beginPath();
      g.moveTo(-30, -286);
      g.quadraticCurveTo(-37, -256, -28, -222);
      g.quadraticCurveTo(24, -208, 74, -222);
      g.quadraticCurveTo(86, -256, 80, -286);
      g.quadraticCurveTo(25, -274, -30, -286);
      g.closePath();
    };
    cuff();
    g.save();
    g.clip();
    g.fillStyle = "#efe4cc";
    g.fillRect(-60, -300, 180, 100);
    for (let i = 0; i <= 13; i++) {
      const x = -33 + i * 8.9;
      g.strokeStyle = "rgba(142,120,86,.7)";
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, -290);
      g.quadraticCurveTo(x + (x - 24) * 0.06, -250, x, -208);
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,.75)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 4, -290);
      g.quadraticCurveTo(x + 4 + (x - 24) * 0.06, -250, x + 4, -208);
      g.stroke();
    }
    g.fillStyle = lin(g, -34, 0, 84, 0, [
      [0, "rgba(84,62,34,.45)"],
      [0.22, "rgba(255,255,255,.28)"],
      [0.55, "rgba(84,62,34,.06)"],
      [1, "rgba(84,62,34,.62)"],
    ]);
    g.fillRect(-60, -300, 180, 100);
    g.restore();
  });

/** One folded slip with a number on it: two leaves of paper, a little open. */
const paintSlip = (w, h, label, tone, k) =>
  pic(w * 1.3, h * 2, w * 0.65, h, k, (g) => {
    const gape = rnd(0.12, 0.42) * h * pick([1, -1]),
      bow = rnd(-0.12, 0.12) * h,
      leaf = (dy, dx) => {
        g.beginPath();
        g.moveTo(-w / 2, -h / 2);
        g.quadraticCurveTo(0, -h / 2 + bow, w / 2, -h / 2);
        g.lineTo(w / 2 + dx, h / 2 + dy);
        g.quadraticCurveTo(dx, h / 2 + dy + bow, -w / 2 + dx, h / 2 + dy);
        g.closePath();
      };
    // The leaf behind, in shade, and the thickness of the fold.
    leaf(gape, h * 0.16);
    g.fillStyle = lin(g, 0, -h / 2, 0, h * 0.8, [
      [0, "#8f8a74"],
      [1, "#cfc7ad"],
    ]);
    g.fill();
    g.strokeStyle = "rgba(70,72,56,.5)";
    g.lineWidth = Math.max(0.5, h * 0.018);
    g.stroke();
    leaf(0, 0);
    g.fillStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, [
      [0, "#fffdf4"],
      [0.5, tone],
      [1, "#d8cfb6"],
    ]);
    g.fill();
    g.stroke();
    g.fillStyle = lin(g, 0, -h / 2, 0, -h * 0.3, [
      [0, "rgba(120,112,88,.5)"],
      [1, "rgba(120,112,88,0)"],
    ]);
    g.fill();
    g.fillStyle = INK;
    g.font = `800 ${h * 0.66}px Manrope, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, h * 0.06);
  });

/* ---- The jar, about the middle of its mouth. J: half the width of its body. ---- */
const jarSide = (g, J, m, h) => {
  g.bezierCurveTo(m * J * 0.71, J * 0.34, m * J, J * 0.36, m * J, J * 0.7);
  g.lineTo(m * J, h - J * 0.22);
  g.bezierCurveTo(
    m * J,
    h - J * 0.04,
    m * J * 0.9,
    h,
    m * J * 0.74,
    h + J * 0.03,
  );
};
function jarPath(g, J, h) {
  g.beginPath();
  g.moveTo(-J * 0.71, J * 0.05);
  jarSide(g, J, -1, h);
  g.quadraticCurveTo(0, h + J * 0.12, J * 0.74, h + J * 0.03);
  g.bezierCurveTo(J * 0.9, h, J, h - J * 0.04, J, h - J * 0.22);
  g.lineTo(J, J * 0.7);
  g.bezierCurveTo(J, J * 0.36, J * 0.71, J * 0.34, J * 0.71, J * 0.05);
  g.closePath();
}
const RIM = 0.115; // how flat its mouth is seen
export const paintJarBack = (J, h, k) =>
  pic(J * 2.4, h * 1.3, J * 1.2, h * 0.12, k, (g) => {
    jarPath(g, J, h);
    g.fillStyle = lin(g, -J, 0, J, 0, [
      [0, "rgba(206,232,226,.3)"],
      [0.12, "rgba(150,190,182,.1)"],
      [0.5, "rgba(190,222,214,.13)"],
      [0.88, "rgba(120,164,156,.08)"],
      [1, "rgba(206,232,226,.26)"],
    ]);
    g.fill();
    // The heavy bottom, light caught in it.
    g.save();
    g.clip();
    g.fillStyle = rad(g, -J * 0.1, h * 0.99, 0, 0, h * 0.96, J * 0.95, [
      [0, "rgba(226,246,240,.4)"],
      [1, "rgba(226,246,240,0)"],
    ]);
    g.translate(0, h * 0.86);
    g.scale(1, 0.16);
    g.translate(0, -h * 0.86);
    g.fillRect(-J, -h * 3, J * 2, h * 9);
    g.restore();
    g.lineWidth = J * 0.05;
    g.strokeStyle = "rgba(196,226,220,.5)";
    g.beginPath();
    g.ellipse(0, 0, J * 0.72, J * RIM, 0, Math.PI, TAU);
    g.stroke();
    g.lineWidth = J * 0.012;
    g.strokeStyle = "rgba(248,255,252,.8)";
    g.beginPath();
    g.ellipse(0, -J * 0.018, J * 0.73, J * RIM, 0, Math.PI, TAU);
    g.stroke();
  });
export const paintJarFront = (J, h, k) =>
  pic(J * 2.6, h * 1.3, J * 1.3, h * 0.12, k, (g) => {
    g.save();
    jarPath(g, J, h);
    g.clip();
    // Thick glass: dark and bright lines crowd together at the edges.
    for (const [w, col] of [
      [0.24, "rgba(20,56,48,.26)"],
      [0.15, "rgba(214,240,232,.22)"],
      [0.085, "rgba(12,42,36,.42)"],
      [0.045, "rgba(236,252,246,.62)"],
      [0.014, "rgba(255,255,255,.9)"],
    ]) {
      jarPath(g, J, h);
      g.lineWidth = J * w;
      g.strokeStyle = col;
      g.stroke();
    }
    // The heel of the jar.
    for (const [y, w, col] of [
      [0.005, 0.05, "rgba(14,44,38,.34)"],
      [-0.02, 0.02, "rgba(236,252,246,.5)"],
      [0.035, 0.018, "rgba(236,252,246,.42)"],
    ]) {
      g.lineWidth = J * w;
      g.strokeStyle = col;
      g.beginPath();
      g.ellipse(
        0,
        h - J * 0.07 + J * y,
        J * 0.86,
        J * 0.13,
        0,
        0.12,
        Math.PI - 0.12,
      );
      g.stroke();
    }
    g.restore();
    // A window on the left shoulder and down the side, a thinner light on the right.
    const streak = (x0, x1, y0, y1, bend, o) => {
      g.beginPath();
      g.moveTo(x0 * J, y0 * h);
      g.bezierCurveTo(
        (x0 - bend) * J,
        lerp(y0, y1, 0.12) * h,
        (x0 - bend) * J,
        lerp(y0, y1, 0.3) * h,
        (x0 - bend) * J,
        y1 * h,
      );
      g.quadraticCurveTo(
        ((x0 + x1) / 2 - bend) * J,
        (y1 + 0.015) * h,
        (x1 - bend) * J,
        y1 * h,
      );
      g.bezierCurveTo(
        (x1 - bend) * J,
        lerp(y0, y1, 0.32) * h,
        (x1 - bend * 0.7) * J,
        lerp(y0, y1, 0.14) * h,
        x1 * J,
        y0 * h,
      );
      g.closePath();
      g.fillStyle = lin(g, 0, y0 * h, 0, y1 * h, [
        [0, `rgba(255,255,255,${o})`],
        [0.45, `rgba(255,255,255,${o * 0.5})`],
        [1, `rgba(255,255,255,${o * 0.06})`],
      ]);
      g.fill();
    };
    streak(-0.66, -0.52, 0.27, 0.8, 0.16, 0.62);
    streak(-0.475, -0.44, 0.26, 0.72, 0.16, 0.4);
    streak(0.7, 0.735, 0.34, 0.86, -0.16, 0.42);
    // The brass collar round the neck.
    const y = J * 0.2,
      t = J * 0.17,
      collar = (y0, tt, rx) => {
        g.beginPath();
        g.ellipse(0, y0, rx, J * RIM, 0, 0, Math.PI);
        g.lineTo(-rx, y0 - tt);
        g.ellipse(0, y0 - tt, rx, J * RIM, 0, Math.PI, 0, true);
        g.closePath();
      };
    collar(y + J * 0.03, t, J * 0.75);
    g.fillStyle = "rgba(8,26,22,.4)";
    g.fill();
    collar(y, t, J * 0.75);
    g.fillStyle = lin(g, -J * 0.75, 0, J * 0.75, 0, [
      [0, "#4d3716"],
      [0.08, "#a3834a"],
      [0.2, "#f3e6bd"],
      [0.27, "#fff8e0"],
      [0.36, "#c8a766"],
      [0.56, "#8d6c36"],
      [0.78, "#5a4018"],
      [0.92, "#b8975a"],
      [1, "#4d3716"],
    ]);
    g.fill();
    for (const [o, col] of [
      [0.012, "rgba(255,248,220,.8)"],
      [0.05, "rgba(60,40,12,.6)"],
      [0.062, "rgba(255,248,220,.5)"],
      [0.115, "rgba(60,40,12,.6)"],
      [0.127, "rgba(255,248,220,.5)"],
      [0.165, "rgba(60,40,12,.7)"],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = Math.max(0.8, J * 0.007);
      g.beginPath();
      g.ellipse(0, y - t + J * o, J * 0.75, J * RIM, 0, 0.03, Math.PI - 0.03);
      g.stroke();
    }
    // A sprig of fir tucked under it.
    g.save();
    g.translate(-J * 0.52, y + J * 0.02);
    for (const [a, l] of [
      [2.5, 0.34],
      [1.9, 0.3],
      [0.55, 0.3],
      [1.2, 0.26],
    ])
      fir(g, 0, 0, J * l, a);
    for (const [bx, by] of [
      [0, 0.02],
      [0.06, -0.02],
      [0.035, 0.06],
    ])
      berry(g, bx * J, by * J, J * 0.032);
    g.restore();
    // The rolled rim in front.
    for (const [w, col, dy] of [
      [0.07, "rgba(18,52,44,.4)", 0.012],
      [0.056, "rgba(200,230,222,.62)", 0],
      [0.02, "rgba(255,255,255,.9)", -0.012],
      [0.01, "rgba(24,60,52,.5)", 0.024],
    ]) {
      g.lineWidth = J * w;
      g.strokeStyle = col;
      g.lineCap = "round";
      g.beginPath();
      g.ellipse(0, J * dy, J * 0.72, J * RIM, 0, -0.02, Math.PI + 0.02);
      g.stroke();
    }
  });

/** The paper opened out, w x h, its two folds still in it; H is the height of the stage. */
export const paintNote = (w, h, H, k, paint) =>
  pic(w + 4, h + 4, w / 2 + 2, h / 2 + 2, k, (g) => {
    box(g, -w / 2, -h / 2, w, h, H * 0.004);
    g.fillStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, [
      [0, "#fffbef"],
      [0.6, "#f7efdb"],
      [1, "#ebdfc3"],
    ]);
    g.fill();
    grain(
      g,
      -w / 2,
      -h / 2,
      w,
      h,
      1500,
      "rgba(150,130,92,.16)",
      "rgba(255,255,255,.45)",
    );
    // The two folds stay in it.
    for (const [x0, y0, x1, y1, gw, gh] of [
      [0, -h / 2, H * 0.03, -h / 2, H * 0.03, h],
      [-w / 2, 0, -w / 2, H * 0.03, w, H * 0.03],
    ]) {
      for (const [m, col] of [
        [1, "rgba(128,108,74,.3)"],
        [-1, "rgba(255,255,255,.7)"],
      ]) {
        g.save();
        g.scale(gw < gh ? m : 1, gw < gh ? 1 : m);
        g.fillStyle = lin(g, x0, gw < gh ? 0 : y0, x1, gw < gh ? 0 : y1, [
          [0, col],
          [1, col.replace(/[\d.]+\)$/, "0)")],
        ]);
        g.fillRect(x0, gw < gh ? y0 : 0, gw, gh);
        g.restore();
      }
    }
    paint?.(g);
    box(g, -w / 2, -h / 2, w, h, H * 0.004);
    g.strokeStyle = "rgba(120,100,66,.55)";
    g.lineWidth = Math.max(0.8, H * 0.0016);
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

/** For how long after the paper is taken the thumb is drawn by who took it. */
export const THUMB_MS = 170;

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const CX = W / 2,
    J = H * 0.33,
    MOUTH = H * 0.335,
    DEEP = H * 0.6,
    FLOOR = MOUTH + DEEP;
  const u = H * 0.00112,
    hand = paintHand(u, k),
    sleeve = paintSleeve(u, k),
    jarBack = paintJarBack(J, DEEP, k),
    jarFront = paintJarFront(J, DEEP, k),
    shadow = groundShadow(J * 1.35, H * 0.05, k, 0.62);

  // The slips. While the hand stirs each one goes round in its own ring; then it sinks to its
  // own place in the heap.
  const TONES = ["#f8f1dd", "#f3ead0", "#e6ecd9", "#f5e9dd"],
    art = Array.from({ length: 16 }, (_, i) =>
      paintSlip(H * 0.1, H * 0.052, c.label(), TONES[i % 4], k),
    );
  const rows = [8, 9, 9, 8, 7, 5],
    slips = rows.flatMap((n, row) =>
      Array.from({ length: n }, (_, i) => {
        const wide = J * [0.66, 0.76, 0.8][Math.min(row, 2)] * (1 - row * 0.03);
        return {
          s: pick(art),
          hx: lerp(-wide, wide, (i + 0.5) / n) + rnd(-0.03, 0.03) * J,
          hy:
            FLOOR -
            J * 0.165 -
            row * H * 0.034 +
            (Math.abs(i / n - 0.5) - 0.25) * row * H * 0.018 +
            rnd(-0.01, 0.01) * H,
          ha: rnd(-0.75, 0.75),
          th: rnd(0, TAU),
          r: J * Math.sqrt(rnd(0.12, 0.66)),
          y: rnd(0, 1),
          w: rnd(0.8, 1.25),
          ph: rnd(0, TAU),
          vp: rnd(4, 9) * pick([1, -1]),
          a: rnd(0, TAU),
          va: rnd(-5, 5),
          s0: 0.5 + rnd(0, 0.09),
        };
      }),
    );

  // The paper, opened out: w x h, folded once down the middle and once across.
  const w = Math.min(H * 0.78, W * 0.7),
    h = H * 0.315,
    NY = H * 0.392,
    PIN = { x: H * 0.215, y: -h / 2 + H * 0.022 };
  const back = live();
  const num = number(
    c,
    root,
    CX,
    NY,
    c.fit(w * 1.02),
    `color:${INK};opacity:0;text-shadow:none`,
  );
  c.final(num);
  const spots = digitSpots(num);
  const outside = paintNote(w, h, H, k),
    blank = paintNote(w, h, H, k, (g) => {
      g.strokeStyle = "rgba(18,63,49,.5)";
      g.lineWidth = Math.max(0.8, H * 0.002);
      box(
        g,
        -w / 2 + H * 0.016,
        -h / 2 + H * 0.016,
        w - H * 0.032,
        h - H * 0.032,
        H * 0.008,
      );
      g.stroke();
    }),
    inside = pic(w + 4, h + 4, w / 2 + 2, h / 2 + 2, k, (g) => {
      put(g, blank, 0, 0);
      g.font = spots.font;
      g.textAlign = "center";
      g.fillStyle = INK;
      const m = g.measureText("0"),
        y =
          (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 -
          spots.fs * 0.015;
      c.digits.forEach((d, i) => g.fillText(d, spots.xs[i], y));
    }),
    noteShade = pic(w * 1.2, h * 1.5, w * 0.6, h * 0.75, 0.5, (g) => {
      g.filter = `blur(${H * 0.009}px)`;
      g.fillStyle = "rgba(4,20,15,.55)";
      g.fillRect(-w / 2, -h / 2, w, h);
    });
  /** A part of the paper, x0 to x1 and y0 to y1 of the whole, darkened by o. */
  const piece = (g, s, x0, y0, x1, y1, o = 0) => {
    g.save();
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.clip();
    put(g, s, 0, 0);
    if (o > 0.01) {
      g.fillStyle = `rgba(66,54,30,${o})`;
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    g.restore();
  };
  const drawNote = (g, x, y, a, z, across, down) => {
    const X = w / 2 + 2,
      Y = h / 2 + 2;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(z, z);
    g.translate(-PIN.x, -PIN.y);
    const c1 = Math.cos(Math.PI * across),
      c2 = Math.cos(Math.PI * down);
    // Its shade on the jar behind.
    const left = across < 0.5 ? 0 : (w / 2) * c1,
      low = down < 0.5 ? 0 : (-h / 2) * c2;
    g.save();
    g.translate((left + w / 2) / 2 + H * 0.01, (low - h / 2) / 2 + H * 0.02);
    g.scale((w / 2 - left) / w, (low + h / 2) / h);
    putAt(g, noteShade, 0, 0, { o: 0.9 });
    g.restore();
    if (across < 1) {
      piece(g, outside, 0, -Y, X, 0);
      g.scale(-c1, 1);
      piece(
        g,
        outside,
        -X,
        -Y,
        0,
        0,
        (c1 > 0 ? 0.16 : 0.3) * Math.sin(Math.PI * across),
      );
    } else {
      piece(g, inside, -X, -Y, X, 0, 0.22 * Math.max(0, c2));
      g.scale(1, -c2);
      piece(
        g,
        c2 > 0 ? outside : inside,
        -X,
        0,
        X,
        Y,
        (c2 > 0 ? 0.3 : 0.42) * Math.sin(Math.PI * down),
      );
    }
    g.restore();
  };

  // The way of the finger tips: round and round among the slips, down for one, and out.
  const END = { x: CX + PIN.x, y: NY + PIN.y };
  const way = (p) => {
    const th = -1.9 + p * TAU * 4.3,
      calm = 1 - smooth(span(p, 0.44, 0.54)),
      stir = {
        x: CX - H * 0.045 + Math.cos(th) * H * 0.105 * calm,
        y: H * 0.79 + Math.sin(th) * H * 0.034 * calm,
        a: 0.2 - Math.cos(th) * 0.07 * calm,
      };
    stir.y += Math.sin(Math.PI * span(p, 0.5, 0.625)) * H * 0.055;
    const up = easeInOut(span(p, 0.585, 0.755)),
      over = easeInOut(span(p, 0.66, 0.79));
    return {
      x: lerp(stir.x, END.x, over),
      y:
        lerp(stir.y, END.y, up) -
        Math.sin(Math.PI * span(p, 0.7, 0.84)) * H * 0.012,
      a: lerp(stir.a, 0.72, over),
    };
  };
  // What jarReveal.js goes on with. Once it has the paper (gone) the hand lets go and is off,
  // and the jar sinks; the thumb, which lay over the paper, is drawn by it for a moment.
  const rv = { paper: blank, w, h, fs: spots.fs, gone: false, since: 0 };
  num.rv = rv;
  let left = 0;
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    if (rv.gone) rv.since = t - (left ||= t);
    const g = back.g,
      after = rv.since,
      p = t / D,
      beat = (sec * 1500) / D;
    g.globalAlpha = clamp(p / 0.07, 0, 1);
    const at = way(p),
      off = span(after, 40, 460) ** 2.2,
      sink = span(after, 90, 760) ** 2.4,
      stirring = 1 - smooth(span(p, 0.46, 0.62)),
      // Fingers part to take hold, and close on the slip.
      open =
        0.5 +
        0.3 * Math.sin(t / 95) * stirring +
        0.7 * smooth(span(p, 0.47, 0.54)),
      grip = easeOut(span(p, 0.555, 0.59)),
      gap = open * (1 - grip) + 1.5 * easeOut(span(after, 0, 170));
    at.x += off * H * 0.42;
    at.y -= off * H * 0.8;
    at.a -= off * 0.3;
    putAt(g, shadow, CX, FLOOR + J * 0.06, { o: 1 - sink });
    g.save();
    // It rocks as it goes down, and what is in it hops.
    g.translate(CX, FLOOR + sink * H * 0.86);
    g.rotate(Math.sin(after / 75) * 0.022 * span(after, 0, 160));
    g.translate(-CX, -FLOOR);
    put(g, jarBack, CX, MOUTH);

    for (const s of slips) {
      s.th += beat * s.w * (1.2 + 6.4 * stirring);
      s.ph += beat * s.vp * stirring;
      s.a += beat * s.va * stirring;
      const q = smooth(span(p, s.s0, s.s0 + 0.17)),
        // The whirl climbs the glass at the outside.
        x = Math.cos(s.th) * s.r,
        y =
          lerp(FLOOR - J * 0.2, FLOOR - J * (0.55 + 0.62 * (s.r / J)), s.y) +
          Math.sin(s.th) * s.r * 0.2 +
          Math.sin(t / 150 + s.ph) * H * 0.006,
        flip = lerp(Math.cos(s.ph), 1, q);
      s.front = Math.sin(s.th) > 0 || q > 0.5;
      s.px =
        CX +
        lerp(x, s.hx, q) +
        Math.sin(q * Math.PI * 2 + s.ph) * H * 0.012 * (1 - q);
      s.py =
        lerp(y, s.hy, q) -
        Math.abs(Math.sin(after / 95 + s.ph)) * H * 0.02 * span(after, 0, 120);
      s.pa = lerp(Math.sin(s.a) * 0.9, s.ha, q);
      s.sz = lerp(0.86 + 0.14 * Math.sin(s.th), 1, q);
      s.sx = Math.max(0.16, Math.abs(flip));
    }
    const drawSlips = (front) => {
      for (const s of slips)
        if (s.front === front)
          putAt(g, s.s, s.px, s.py, { a: s.pa, sx: s.sz * s.sx, sy: s.sz });
    };

    // The arm, and what it holds between thumb and forefinger.
    const grow = smooth(span(p, 0.69, 0.8)),
      across = easeInOut(span(p, 0.7, 0.785)),
      down = span(p, 0.775, 0.865),
      out = p > 0.72,
      sway =
        Math.sin((p - 0.62) * 46) *
        0.16 *
        Math.exp(-Math.max(0, p - 0.7) * 22) *
        span(p, 0.6, 0.66) *
        (1 - span(p, 0.8, 0.86));
    const limb = (part, turn, q = g) =>
      putAt(q, part.s, part.x, part.y, { a: turn });
    const place = (g) => {
      g.translate(at.x, at.y);
      g.rotate(at.a);
      const z = lerp(1, 1.12, grow);
      g.scale(z, z);
    };
    const wag = (i) => Math.sin(t / 85 + i * 0.9) * 0.05 * stirring;
    const drawArm = () => {
      g.save();
      place(g);
      limb(hand.pinky, -0.12 * gap + wag(3));
      limb(hand.ring, -0.12 * gap + wag(2));
      limb(hand.middle, -0.13 * gap + wag(1));
      put(g, hand.palm, 0, 0);
      limb(hand.index, -0.13 * gap + wag(0) * 0.6);
      put(g, sleeve, 0, 0);
      g.restore();
    };
    const drawThumb = (g = back.g) => {
      g.save();
      place(g);
      limb(hand.thumb, 0.16 * gap, g);
      g.restore();
    };
    const drawHeld = () => {
      if (p > 0.57)
        drawNote(
          g,
          at.x,
          at.y,
          sway,
          lerp(0.3, 1, easeBack(grow)),
          across,
          down < 1 ? smooth(down) : 1,
        );
    };
    drawSlips(false);
    rv.thumb = drawThumb;
    if (rv.gone) {
      drawSlips(true);
      put(g, jarFront, CX, MOUTH);
      g.restore();
      drawArm();
      if (after > THUMB_MS) drawThumb();
      return;
    }
    drawArm();
    if (!out) {
      drawHeld();
      drawThumb();
    }
    drawSlips(true);
    put(g, jarFront, CX, MOUTH);
    if (out) {
      drawHeld();
      drawThumb();
    }
    g.restore();
    num.style.opacity = p >= 0.875 ? 1 : 0;
  });
}
