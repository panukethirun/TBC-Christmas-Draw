// The Christmas tree: its fairy lights flicker, then run round it faster and faster, while
// the figures on three glass baubles settle one after the other; then the star flares.
import { clamp, easeOut, paintGlow, put, rnd, TAU } from "../paintKit.js";
import {
  box,
  CREAM,
  disc,
  easeBack,
  groundShadow,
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

/** One fir bough, len long, pointing right: a stem with twigs, all thick with needles. */
export const paintBough = (len, k) =>
  pic(len * 1.16, len * 0.84, len * 0.04, len * 0.42, k, (g) => {
    const twigs = [[0, 0, 0, len * 1.02]];
    for (let i = 1; i < 8; i++)
      for (const m of [-1, 1]) {
        const u = i / 8 + rnd(-0.04, 0.04);
        twigs.push([
          u * len,
          0,
          m * rnd(0.5, 0.72),
          len * 0.42 * (1 - u * 0.72) * rnd(0.85, 1.1),
        ]);
      }
    g.lineCap = "round";
    for (const [color, dy, wide, reach] of [
      ["#071f18", 0.022, 0.017, 1.06],
      ["#12402f", 0.008, 0.012, 1],
      ["#27614a", -0.004, 0.0085, 0.94],
      ["#4f8a6f", -0.013, 0.005, 0.8],
      ["#93bfa6", -0.018, 0.0028, 0.55],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = len * wide;
      g.beginPath();
      for (const [x, y, a, l] of twigs) {
        const cos = Math.cos(a),
          sin = Math.sin(a),
          n = Math.max(6, Math.round(l / (len * 0.026)));
        for (let j = 0; j <= n; j++) {
          const u = j / n,
            px = x + cos * l * u,
            py = y + sin * l * u + dy * len,
            s = len * 0.085 * reach * (1 - u * 0.45) * rnd(0.75, 1.15);
          for (const m of [-1, 1]) {
            const b = a + m * rnd(0.5, 0.85) * (1 - u * 0.4);
            g.moveTo(px, py);
            g.lineTo(px + Math.cos(b) * s, py + Math.sin(b) * s);
          }
        }
      }
      g.stroke();
    }
    g.strokeStyle = "#3d2a1c88";
    g.lineWidth = len * 0.012;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(len * 0.7, 0);
    g.stroke();
  });

/** A glass ball of radius r: [light, body, deep] are its colours. */
export function glassBall(g, r, [light, body, deep]) {
  disc(g, 0, 0, r);
  g.fillStyle = rad(g, -r * 0.34, -r * 0.42, r * 0.06, 0, 0, r * 1.02, [
    [0, light],
    [0.38, body],
    [0.86, deep],
    [1, "#0b1a1a"],
  ]);
  g.fill();
  // The tree and its lights thrown back from below.
  g.save();
  g.clip();
  g.globalCompositeOperation = "screen";
  g.fillStyle = rad(g, r * 0.3, r * 0.95, 0, r * 0.3, r * 0.95, r * 0.8, [
    [0, "rgba(150,196,172,.5)"],
    [1, "rgba(150,196,172,0)"],
  ]);
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
}
export function brassCap(g, r) {
  g.strokeStyle = "#c9ab6b";
  g.lineWidth = r * 0.05;
  disc(g, 0, -r * 1.27, r * 0.1);
  g.stroke();
  g.beginPath();
  g.moveTo(-r * 0.2, -r * 1.17);
  g.lineTo(r * 0.2, -r * 1.17);
  g.lineTo(r * 0.23, -r * 0.94);
  g.quadraticCurveTo(0, -r * 0.88, -r * 0.23, -r * 0.94);
  g.closePath();
  g.fillStyle = lin(g, -r * 0.23, 0, r * 0.23, 0, [
    [0, "#5d4419"],
    [0.28, "#e6d3a0"],
    [0.6, "#a5813f"],
    [1, "#4e3813"],
  ]);
  g.fill();
  g.strokeStyle = "#4e381366";
  g.lineWidth = r * 0.02;
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    g.moveTo(i * r * 0.055, -r * 1.15);
    g.lineTo(i * r * 0.063, -r * 0.93);
  }
  g.stroke();
}

export const TINTS = {
  blue: ["#a9c1d0", "#4d7089", "#1c3447"],
  wine: ["#c99a9b", "#7c343d", "#38121a"],
  pearl: ["#fffaf0", "#cfc7b2", "#7c7461"],
  sage: ["#c4d6c8", "#648876", "#23443a"],
  brass: ["#ece3c6", "#968251", "#443718"],
};

/** A large bauble with room for a figure on its front, a beaded band above and below. */
const paintBauble = (r, tint, k) =>
  pic(r * 2.6, r * 3.1, r * 1.3, r * 1.75, k, (g) => {
    g.save();
    g.shadowColor = "rgba(2,14,10,.75)";
    g.shadowBlur = r * 0.3 * k;
    g.shadowOffsetX = r * 0.05 * k;
    g.shadowOffsetY = r * 0.12 * k;
    disc(g, 0, 0, r * 0.98);
    g.fillStyle = "#0b1a1a";
    g.fill();
    g.restore();
    g.strokeStyle = "#cdb583";
    g.lineWidth = Math.max(1, r * 0.022);
    g.beginPath();
    g.moveTo(0, -r * 1.36);
    g.lineTo(0, -r * 1.75);
    g.stroke();
    glassBall(g, r, TINTS[tint]);
    // The bands follow the round of the glass.
    g.save();
    disc(g, 0, 0, r * 0.995);
    g.clip();
    for (const y of [-0.67, 0.67]) {
      const half = Math.sqrt(1 - y * y) * r;
      for (const o of [-0.06, 0.06]) {
        g.strokeStyle = "rgba(226,206,156,.6)";
        g.lineWidth = r * 0.016;
        g.beginPath();
        g.ellipse(0, (y + o * 1.2) * r, half * 1.02, r * 0.13, 0, 0, Math.PI);
        g.stroke();
      }
      for (let i = 0; i < 17; i++) {
        const a = (Math.PI * (i + 0.5)) / 17,
          x = Math.cos(a) * half * 0.99,
          s = r * 0.024;
        g.fillStyle = `rgba(240,226,188,${0.35 + 0.5 * Math.sin(a)})`;
        disc(
          g,
          x,
          y * r + Math.sin(a) * r * 0.13,
          s * (0.3 + 0.7 * Math.sin(a)),
          s,
        );
        g.fill();
      }
    }
    g.restore();
    // A window in the glass, and the light through it on the far side.
    g.save();
    g.rotate(-0.68);
    for (const [a0, a1] of [
      [-0.36, -0.04],
      [0.04, 0.36],
    ]) {
      g.fillStyle = lin(g, 0, -r * 0.93, 0, -r * 0.62, [
        [0, "rgba(255,255,255,.72)"],
        [1, "rgba(255,255,255,.05)"],
      ]);
      g.beginPath();
      g.arc(0, 0, r * 0.92, a0 - TAU / 4, a1 - TAU / 4);
      g.arc(0, r * 0.06, r * 0.72, a1 - TAU / 4, a0 - TAU / 4, true);
      g.closePath();
      g.fill();
    }
    g.restore();
    g.lineCap = "round";
    g.strokeStyle = "rgba(255,250,234,.34)";
    g.lineWidth = r * 0.04;
    g.beginPath();
    g.arc(0, 0, r * 0.91, 0.5, 1.25);
    g.stroke();
    brassCap(g, r);
  });

/** The star on top, folded metal: every point has a light and a dark side. */
const paintStar = (r, k) =>
  pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (g) => {
    const at = (i) => {
      const a = (i / 10) * TAU - TAU / 4,
        d = i % 2 ? r * 0.43 : r;
      return [Math.cos(a) * d, Math.sin(a) * d];
    };
    g.save();
    g.shadowColor = "rgba(2,14,10,.6)";
    g.shadowBlur = r * 0.2 * k;
    g.shadowOffsetY = r * 0.08 * k;
    poly(
      g,
      Array.from({ length: 10 }, (_, i) => at(i)),
    );
    g.fillStyle = "#8a6d3a";
    g.fill();
    g.restore();
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = at(i),
        [x1, y1] = at(i + 1),
        m = Math.atan2(y0 + y1, x0 + x1),
        lit = 0.5 + 0.34 * Math.cos(m + 2.2) + (i % 2 ? -0.2 : 0.2);
      poly(g, [
        [0, 0],
        [x0, y0],
        [x1, y1],
      ]);
      g.fillStyle = lin(g, 0, 0, (x0 + x1) / 2, (y0 + y1) / 2, [
        [0, `rgb(${[118 + 128 * lit, 101 + 127 * lit, 62 + 132 * lit]})`],
        [1, `rgb(${[84 + 126 * lit, 69 + 122 * lit, 36 + 108 * lit]})`],
      ]);
      g.fill();
    }
    g.strokeStyle = "rgba(255,248,222,.55)";
    g.lineWidth = r * 0.018;
    g.beginPath();
    for (let i = 0; i < 10; i += 2) {
      g.moveTo(0, 0);
      g.lineTo(...at(i));
    }
    g.stroke();
  });
/** Light in fine needles, for the moment the star flares. */
const paintFlare = (r, k) =>
  pic(r * 2, r * 2, r, r, k, (g) => {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 40; i++) {
      const l = r * (i % 4 ? rnd(0.35, 0.65) : rnd(0.75, 1)),
        w = r * rnd(0.007, 0.016);
      g.save();
      g.rotate((i / 40) * TAU + rnd(-0.04, 0.04));
      g.fillStyle = lin(g, 0, 0, l, 0, [
        [0, "rgba(255,246,222,.75)"],
        [0.4, "rgba(250,236,204,.28)"],
        [1, "rgba(250,236,204,0)"],
      ]);
      poly(g, [
        [0, -w],
        [l, 0],
        [0, w],
      ]);
      g.fill();
      g.restore();
    }
  });

/** A wrapped box standing on y, seen a little from above. */
function gift(g, x, y, w, h, [face, side, lid], ribbon) {
  const d = w * 0.2;
  g.save();
  g.shadowColor = "rgba(2,14,10,.6)";
  g.shadowBlur = w * 0.18;
  g.shadowOffsetY = w * 0.06;
  g.fillStyle = lin(g, x, 0, x + w, 0, [
    [0, face],
    [1, side],
  ]);
  box(g, x, y - h, w, h, w * 0.02);
  g.fill();
  g.restore();
  poly(g, [
    [x, y - h],
    [x + d * 0.5, y - h - d],
    [x + w - d * 0.5, y - h - d],
    [x + w, y - h],
  ]);
  g.fillStyle = lin(g, x, 0, x + w, 0, [
    [0, lid],
    [1, face],
  ]);
  g.fill();
  const rb = lin(g, x, 0, x + w, 0, [
    [0, ribbon[0]],
    [1, ribbon[1]],
  ]);
  g.fillStyle = rb;
  g.fillRect(x + w * 0.42, y - h, w * 0.16, h);
  poly(g, [
    [x + w * 0.42, y - h],
    [x + w * 0.44, y - h - d],
    [x + w * 0.56, y - h - d],
    [x + w * 0.58, y - h],
  ]);
  g.fill();
  // The bow: two loops and two tails.
  const bx = x + w / 2,
    by = y - h - d * 0.55,
    s = w * 0.25;
  for (const m of [-1, 1]) {
    g.beginPath();
    g.moveTo(bx, by);
    g.bezierCurveTo(
      bx + m * s * 0.4,
      by - s,
      bx + m * s * 1.35,
      by - s * 0.9,
      bx + m * s * 1.1,
      by - s * 0.15,
    );
    g.bezierCurveTo(
      bx + m * s * 0.9,
      by + s * 0.2,
      bx + m * s * 0.4,
      by + s * 0.12,
      bx,
      by,
    );
    g.fillStyle = rb;
    g.fill();
    g.strokeStyle = "rgba(20,14,8,.3)";
    g.lineWidth = Math.max(0.6, w * 0.012);
    g.stroke();
  }
  disc(g, bx, by, s * 0.2);
  g.fillStyle = ribbon[0];
  g.fill();
  g.stroke();
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live, still } = layer(c);
  const CX = W / 2,
    TIP = H * 0.232,
    LOW = H * 0.885,
    HALF = H * 0.43;
  // The baubles with the figures: how large, how high, how far apart.
  const R = Math.min(H * 0.11, (H * 0.36) / c.len, (W * 0.3) / c.len),
    BY = H * 0.67,
    gap = R * 2.06,
    slot = c.digits.map((_, i) => (i - (c.len - 1) / 2) * gap);
  // How wide the tree is at a height, and a spot on its front: u from -1 to 1 across.
  const wide = (y) =>
      HALF * (0.05 + 0.95 * clamp((y - TIP) / (LOW - TIP), 0, 1) ** 0.94),
    spot = (y, u) => [
      CX + Math.sin((u * TAU) / 4) * wide(y) * 0.86,
      y + Math.cos((u * TAU) / 4) * wide(y) * 0.13,
    ];

  const g0 = still().g;
  put(g0, groundShadow(HALF * 1.05, H * 0.055, k, 0.62), CX, H * 0.945);
  // The trunk, in a turned wooden tub.
  g0.fillStyle = lin(g0, CX - H * 0.03, 0, CX + H * 0.03, 0, [
    [0, "#4a2f1c"],
    [0.4, "#6e492c"],
    [1, "#24150c"],
  ]);
  g0.fillRect(CX - H * 0.026, LOW - H * 0.05, H * 0.052, H * 0.09);
  g0.save();
  poly(g0, [
    [CX - H * 0.082, H * 0.893],
    [CX + H * 0.082, H * 0.893],
    [CX + H * 0.066, H * 0.956],
    [CX - H * 0.066, H * 0.956],
  ]);
  wood(g0, CX - H * 0.085, H * 0.89, H * 0.17, H * 0.07);
  g0.fillStyle = lin(g0, CX - H * 0.08, 0, CX + H * 0.08, 0, [
    [0, "rgba(12,6,3,.45)"],
    [0.3, "rgba(255,224,170,.14)"],
    [1, "rgba(12,6,3,.65)"],
  ]);
  g0.fill();
  g0.restore();

  // The tree on a sheet of its own, so that it can be shaded as one: rows of boughs from the
  // bottom up, each row in the shade of the one above.
  const tree = pic(HALF * 2.5, H * 0.86, HALF * 1.25, 0, k, (g) => {
    const top = H * 0.12;
    g.translate(0, -top);
    const L = H * 0.3,
      boughs = [0, 1, 2, 3].map(() => paintBough(L, k)),
      rows = 17;
    for (let r = 0; r < rows; r++) {
      const q = r / (rows - 1),
        y = lerp(H * 0.745, TIP + H * 0.012, q ** 0.92),
        half = wide(y + H * 0.05) * rnd(0.95, 1.06),
        n = Math.max(3, Math.round(lerp(15, 4, q)));
      // The shade this row throws on the ones below.
      g.globalCompositeOperation = "source-atop";
      g.save();
      g.translate(0, y + half * 0.17);
      g.scale(1, 0.34);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, half * 1.02, [
        [0, "rgba(3,16,12,.72)"],
        [0.75, "rgba(3,16,12,.42)"],
        [1, "rgba(3,16,12,0)"],
      ]);
      g.fillRect(-half * 1.1, -half * 1.1, half * 2.2, half * 2.2);
      g.restore();
      g.globalCompositeOperation = "source-over";
      const order = Array.from({ length: n }, (_, i) =>
        n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
      ).sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const u0 of order) {
        const f = ((u0 + rnd(-0.05, 0.05)) * TAU) / 4,
          dx = Math.sin(f) * half,
          dy = half * (0.13 + 0.24 * Math.cos(f)) + H * 0.02,
          long = Math.hypot(dx, dy) * rnd(0.92, 1.1);
        putAt(g, boughs[Math.floor(rnd(0, 4))], dx * 0.06, y, {
          a: Math.atan2(dy, dx),
          sx: long / L,
          sy: (0.34 + (half / HALF) * 0.42) * (Math.random() < 0.5 ? 1 : -1),
        });
      }
    }
    // Strong boughs for the baubles to hang from.
    for (const x of slot) {
      const y = BY - R * 1.75,
        x0 = x * 0.3,
        y0 = y - H * 0.055,
        long = Math.hypot(x - x0, y - y0) + H * 0.05;
      putAt(g, boughs[1], x0, y0, {
        a: Math.atan2(y - y0, x - x0),
        sx: long / L,
        sy: 0.5,
      });
    }
    // The leader the star stands on.
    putAt(g, boughs[0], 0, TIP + H * 0.05, { a: -TAU / 4, sx: 0.24, sy: 0.2 });
    // Light from the upper left, the right side falling into shade.
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = lin(g, -HALF, H * 0.35, HALF, H * 0.75, [
      [0, "rgba(206,232,214,.2)"],
      [0.38, "rgba(206,232,214,.03)"],
      [0.6, "rgba(3,16,14,.1)"],
      [1, "rgba(3,16,14,.55)"],
    ]);
    g.fillRect(-HALF * 1.3, 0, HALF * 2.6, H);
    g.globalCompositeOperation = "source-over";
  });
  g0.save();
  g0.shadowColor = "rgba(2,16,12,.5)";
  g0.shadowBlur = H * 0.035 * k;
  g0.shadowOffsetX = H * 0.012 * k;
  g0.shadowOffsetY = H * 0.014 * k;
  put(g0, tree, CX, H * 0.12);
  g0.restore();

  // Bead garlands round the tree, small baubles and sugar canes on its boughs.
  const bead = pic(H * 0.014, H * 0.014, H * 0.007, H * 0.007, k * 1.5, (g) => {
    disc(g, 0, 0, H * 0.0046);
    g.fillStyle = rad(g, -H * 0.0016, -H * 0.0018, 0, 0, 0, H * 0.0048, [
      [0, "#fffaf0"],
      [0.45, "#d9caa2"],
      [1, "#6d5a34"],
    ]);
    g.fill();
  });
  for (const [y, u0, u1] of [
    [0.32, -0.95, 0.9],
    [0.43, -0.95, 0.95],
    [0.55, -0.95, 0.95],
    [0.685, -0.96, 0.95],
    [0.77, -0.94, 0.94],
  ]) {
    let px = 0,
      py = 0;
    for (let i = 0; i <= 900; i++) {
      const q = i / 900,
        u = lerp(u0, u1, q),
        [x, y1] = spot(H * (y + q * 0.045), u),
        // It hangs between the boughs that hold it.
        yy = y1 + Math.abs(Math.sin(q * Math.PI * 3.5)) * H * 0.016;
      if (i && Math.hypot(x - px, yy - py) < H * 0.0096) continue;
      put(g0, bead, x, yy);
      [px, py] = [x, yy];
    }
  }
  const small = ["blue", "wine", "pearl", "brass", "sage"].map((t) =>
    pic(H * 0.06, H * 0.07, H * 0.03, H * 0.04, k, (g) => {
      const r = H * 0.0165;
      g.save();
      g.shadowColor = "rgba(2,14,10,.7)";
      g.shadowBlur = r * 0.6 * k;
      g.shadowOffsetY = r * 0.3 * k;
      disc(g, 0, 0, r * 0.97);
      g.fill();
      g.restore();
      glassBall(g, r, TINTS[t]);
      g.fillStyle = "rgba(255,255,255,.8)";
      disc(g, -r * 0.4, -r * 0.46, r * 0.2, r * 0.13, -0.7);
      g.fill();
      brassCap(g, r);
    }),
  );
  const turn = Math.floor(rnd(0, 5));
  [
    [0.3, -0.3],
    [0.345, 0.5],
    [0.39, -0.62],
    [0.4, 0.05],
    [0.455, 0.72],
    [0.47, -0.3],
    [0.5, -0.86],
    [0.505, 0.36],
    [0.77, -0.84],
    [0.775, 0.84],
    [0.8, -0.5],
    [0.805, 0.05],
    [0.79, 0.44],
    [0.825, -0.66],
    [0.85, -0.27],
    [0.85, 0.27],
    [0.83, 0.68],
  ].forEach(([y, u], i) => {
    const [x, y1] = spot(H * y, u + rnd(-0.05, 0.05));
    putAt(g0, small[(i * 2 + turn) % 5], x, y1, {
      sx: rnd(0.8, 1.05) * (0.75 + y * 0.35),
    });
  });
  for (const [y, u, m] of [
    [0.43, -0.42, 1],
    [0.52, 0.62, -1],
    [0.815, -0.68, 1],
    [0.81, 0.74, -1],
  ]) {
    const [x, y1] = spot(H * y, u);
    g0.save();
    g0.translate(x, y1);
    g0.scale((m * H) / 500, H / 500);
    g0.rotate(0.12);
    g0.lineCap = "round";
    for (const [color, w, dash] of [
      ["#0b1f1866", 5.4, []],
      ["#efe6d2", 4, []],
      ["#7c343d", 4, [2.6, 3.4]],
    ]) {
      g0.strokeStyle = color;
      g0.lineWidth = w;
      g0.setLineDash(dash);
      if (dash.length) g0.lineCap = "butt";
      g0.beginPath();
      g0.moveTo(0, 17);
      g0.lineTo(0, 0);
      g0.arc(5, 0, 5, Math.PI, TAU);
      g0.stroke();
    }
    g0.restore();
  }
  gift(
    g0,
    CX - H * 0.235,
    H * 0.955,
    H * 0.125,
    H * 0.075,
    ["#7c343d", "#4a1a22", "#9a5158"],
    ["#efe2bd", "#a08349"],
  );
  gift(
    g0,
    CX + H * 0.105,
    H * 0.952,
    H * 0.15,
    H * 0.06,
    ["#4d7089", "#26425a", "#7896aa"],
    ["#f3ead4", "#b9ad90"],
  );
  gift(
    g0,
    CX - H * 0.135,
    H * 0.962,
    H * 0.075,
    H * 0.046,
    ["#d8ccb0", "#97896a", "#efe6d0"],
    ["#4f7a68", "#28473c"],
  );

  // ---- what moves ----
  const back = live();
  const flip = Math.random() < 0.5 ? 1 : 0,
    glassPics = ["blue", "wine"].map((t) => paintBauble(R, t, k));
  const lock = c.digits.map(
    (_, i) => D * lerp(0.36, 0.8, c.len > 1 ? i / (c.len - 1) : 1),
  );
  const baubles = c.digits.map((d, i) => {
    const x = CX + slot[i],
      num = number(
        c,
        root,
        x,
        BY,
        R * 1.4,
        `color:${CREAM};text-shadow:0 .02em 0 #b7a67c,0 .04em .1em #08131ae0;transform-origin:50% calc(50% - ${R * 1.75}px)`,
      );
    num.textContent = c.rd(i);
    return {
      d,
      x,
      num,
      at: lock[i],
      p: glassPics[(i + flip) % 2],
      ph: rnd(0, TAU),
    };
  });
  c.final(baubles.map((b) => b.num));
  const star = paintStar(H * 0.048, k * 1.4),
    flare = paintFlare(H * 0.24, k),
    bloom = paintGlow(H * 0.05, "255,232,190", 1),
    bulb = pic(20, 20, 10, 10, 2, (g) => {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 10, [
        [0, "#ffffff"],
        [0.4, "#fff3d8"],
        [0.62, "rgba(255,226,176,.6)"],
        [1, "rgba(255,220,164,0)"],
      ]);
      g.fillRect(-10, -10, 20, 20);
    });
  // One string of lights wound round the tree from the top to the bottom.
  const lights = [];
  for (let r = 0; r < 9; r++) {
    const y = lerp(0.28, 0.795, r / 8),
      n = Math.round(lerp(4, 17, r / 8));
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) / n,
        u = (r % 2 ? 1 - q : q) * 1.88 - 0.94,
        [x, y1] = spot(H * (y + q * 0.03), u);
      lights.push({
        x: x + rnd(-1, 1) * H * 0.006,
        y: y1 + rnd(-1, 1) * H * 0.009,
        s: rnd(0.8, 1.15),
        v: 0,
        flick: 0,
        on: false,
      });
    }
  }
  const STAR = [CX, H * 0.224],
    FLARE = D * 0.835;
  let beat = 0,
    step = 0,
    roll = 0;
  // For treeReveal.js: it takes the lights off the tree, and the baubles rock as the
  // figures leave them.
  const rv = (baubles[0].num.rv = {
    lights,
    // Those a bauble hangs in front of.
    under: (l) =>
      baubles.some((b) => Math.hypot(l.x - b.x, l.y - BY) < R * 1.04),
    bulb,
    bloom,
    H,
    taken: false,
  });
  let left = 0;

  await play(c, (t, dt) => {
    back.begin(t, dt);
    const g = back.g,
      p = Math.min(1, t / D);
    // The beat of the lights quickens: at first any of them, then every fourth, then every
    // second one, running along the string.
    beat += dt / (150 - 112 * p);
    while (beat > 1) {
      beat--;
      step++;
      for (const l of lights)
        if (Math.random() < 0.55) l.on = Math.random() < 0.6;
    }
    const all = span(t, FLARE, FLARE + D * 0.08),
      wake = span(t, 0, D * 0.12);
    g.globalCompositeOperation = "lighter";
    if (rv.taken) left += dt;
    lights.forEach((l, i) => {
      if (rv.taken) return;
      let want =
        p < 0.3 ? l.on : p < 0.6 ? (i + step) % 4 < 2 : (i + step) % 2 === 0;
      want = Math.max(
        want ? 1 : 0.1,
        all * (0.78 + 0.22 * Math.sin(t / 130 + i)),
      );
      // A ring of light runs out over the tree from a bauble as its figure settles.
      for (const b of baubles) {
        const s = (t - b.at) / (D * 0.2);
        if (s > 0 && s < 1) {
          const off = Math.hypot(l.x - b.x, l.y - BY) / H - 0.08 - s * 0.45;
          want = Math.max(want, 1.5 * (1 - s) * Math.exp(-((off / 0.05) ** 2)));
        }
      }
      want *= wake;
      l.v += (want - l.v) * (1 - Math.exp(-dt / (want > l.v ? 16 : 48)));
      const r = H * 0.036 * l.s * (0.7 + 0.3 * l.v),
        b = H * 0.0095 * l.s;
      g.globalAlpha = Math.min(1, l.v * 0.5);
      g.drawImage(bloom.cv, l.x - r, l.y - r, r * 2, r * 2);
      g.globalAlpha = Math.min(1, 0.22 + l.v);
      g.drawImage(bulb.cv, l.x - b, l.y - b, b * 2, b * 2);
    });

    // The star: a glow that follows the lights, and the flare once every figure is there.
    const f = span(t, FLARE, FLARE + D * 0.15),
      burst = f > 0 ? Math.exp(-3.2 * f) * Math.min(1, f * 9) : 0;
    g.globalAlpha = 1;
    putAt(g, bloom, ...STAR, {
      sx: 1.9 + 1.6 * burst,
      o: 0.3 + 0.25 * p + 0.4 * burst,
    });
    if (f > 0)
      for (const m of [1, -1])
        putAt(g, flare, ...STAR, {
          a: (m * t) / 1900,
          sx: 0.45 + 0.55 * easeOut(f),
          o: 0.5 * burst + 0.32 * smooth(f),
        });
    g.globalCompositeOperation = "source-over";
    putAt(g, star, ...STAR, {
      a: Math.sin(t / 420) * 0.02,
      sx: 1 + 0.3 * Math.sin(Math.PI * Math.min(1, f * 1.25)) ** 2 + 0.08 * f,
    });
    g.globalCompositeOperation = "lighter";
    putAt(g, bulb, STAR[0] - H * 0.008, STAR[1] - H * 0.01, {
      sx: (H * (0.03 + 0.06 * burst)) / 10,
      o: 0.35 * p + burst,
    });
    g.globalCompositeOperation = "source-over";

    // The baubles hang and sway; each is given a nudge as its figure settles.
    roll += dt;
    const next = roll > 62;
    if (next) roll %= 62;
    baubles.forEach((b, i) => {
      const done = t >= b.at,
        s = span(t, b.at, b.at + D * 0.1),
        calm = 1 - smooth(span(t, D * 0.7, D * 0.88)),
        a =
          Math.sin(t / 210 + b.ph) * 0.028 * calm +
          (done ? Math.sin(s * TAU * 1.5) * 0.085 * (1 - s) ** 1.5 : 0) +
          Math.sin(left / 95 + i) * 0.12 * Math.exp(-left / 420) * (left > 0),
        drop =
          (1 - easeBack(span(t, D * 0.02 * i, D * (0.16 + 0.02 * i)))) *
          R *
          0.8;
      g.save();
      g.translate(b.x, BY - R * 1.75 - drop);
      g.rotate(a);
      put(g, b.p, 0, R * 1.75);
      if (s > 0 && s < 1) {
        // The glass fills with light for a moment.
        g.globalCompositeOperation = "lighter";
        putAt(g, bloom, 0, R * 1.75, {
          sx: (R * (1.3 + 0.5 * s)) / (H * 0.05),
          o: 0.75 * (1 - s) ** 2,
        });
      }
      g.restore();
      if (done && !b.done) {
        b.done = true;
        b.num.textContent = b.d;
      } else if (!done && next) b.num.textContent = c.rd(i);
      const e = b.num.style;
      e.opacity = done ? 1 : 0.6;
      e.transform =
        a || drop ? `translateY(${-drop}px) rotate(${a}rad)` : "none";
    });
  });
}
