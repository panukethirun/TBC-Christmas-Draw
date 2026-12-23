// The jack-in-the-box: a painted wooden chest bound in brass. Its crank turns and plays,
// the lid jumps twice, then flies open, and a brass spring throws the number's sign up.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  flying,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  bounce,
  box,
  BRASS,
  disc,
  grain,
  groundShadow,
  INK,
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

const P = (d) => new Path2D(d);
// The chest: its front, and how far the side runs back on the stage and in truth. The sign
// it throws up is SW x SH.
export const BW = 452,
  BH = 246,
  DX = 104,
  DY = 62,
  DEEP = 236,
  LIP = 20,
  SW = 446,
  SH = 224;

const gilt = (g, path, w, x0, x1) => {
  g.strokeStyle = "#3d2a0d";
  g.lineWidth = w + 2;
  g.stroke(path);
  g.strokeStyle = lin(g, x0, 0, x1, 30, BRASS);
  g.lineWidth = w;
  g.stroke(path);
};
const round = (x, y, w, h, r) => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};
const stud = (g, x, y, r) => {
  g.fillStyle = "rgba(24,8,6,.5)";
  disc(g, x + r * 0.25, y + r * 0.4, r * 1.1);
  g.fill();
  g.fillStyle = rad(g, x - r * 0.4, y - r * 0.4, 0, x, y, r, [
    [0, "#fff3cf"],
    [0.5, "#c0994f"],
    [1, "#5d4419"],
  ]);
  disc(g, x, y, r);
  g.fill();
};

/** Lacquered boards; the wood shows through a little. */
function lacquer(g, w, h, c) {
  g.fillStyle = lin(g, 0, 0, w * 0.35, h, [
    [0, c[0]],
    [0.35, c[1]],
    [1, c[2]],
  ]);
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const y = rnd(0, h);
    g.strokeStyle = i % 2 ? "rgba(20,4,4,.13)" : "rgba(255,214,190,.08)";
    g.lineWidth = rnd(0.5, 1.8);
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(w * 0.3, y + rnd(-6, 6), w * 0.7, y + rnd(-6, 6), w, y);
    g.stroke();
  }
  grain(g, 0, 0, w, h, 500, "#1a040426", "#ffd9c81c");
}
/** Brass straps round a panel's corners. */
function corners(g, w, h, r) {
  for (const [x, y, sx, sy] of [
    [0, 0, 1, 1],
    [w, 0, -1, 1],
    [0, h, 1, -1],
    [w, h, -1, -1],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(sx, sy);
    const p = P(
      `M0 0H${r}Q${r * 0.98} ${r * 0.36} ${r * 0.6} ${r * 0.36}Q${r * 0.36} ${r * 0.36} ${r * 0.36} ${r * 0.6}Q${r * 0.36} ${r * 0.98} 0 ${r}Z`,
    );
    g.fillStyle = "rgba(20,6,4,.45)";
    g.save();
    g.translate(1.5, 2.5);
    g.fill(p);
    g.restore();
    g.fillStyle = lin(g, 0, 0, r * 0.8, r * 0.8, [
      [0, "#f8edc9"],
      [0.4, "#c09a50"],
      [1, "#6a4d1f"],
    ]);
    g.fill(p);
    g.strokeStyle = "rgba(70,48,14,.7)";
    g.lineWidth = 1;
    g.stroke(p);
    stud(g, r * 0.2, r * 0.2, r * 0.075);
    stud(g, r * 0.66, r * 0.18, r * 0.055);
    stud(g, r * 0.18, r * 0.66, r * 0.055);
    g.restore();
  }
}

const WINE = ["#96404a", "#752a37", "#431620"];
const DARK = ["#5d2029", "#47151f", "#260a11"];
const PINE = ["#4d8a72", "#28604c", "#123c2e"];

/** One wall of the chest: harlequin panel, medallion with its star. */
function wall(g, w, h, tone, medal) {
  lacquer(g, w, h, tone);
  const m = 24,
    pw = w - m * 2,
    ph = h - m * 2;
  g.save();
  g.clip(round(m, m, pw, ph, 10));
  g.fillStyle = lin(g, 0, m, 0, h - m, [
    [0, PINE[1]],
    [1, PINE[2]],
  ]);
  g.fillRect(m, m, pw, ph);
  const d = ph / 3.2,
    e = d * 0.62;
  for (let j = -1; j < 8; j++)
    for (let i = -1; i < pw / e + 1; i++) {
      if ((i + j) % 2) continue;
      const x = w / 2 + (i - Math.round(pw / e / 2)) * e,
        y = m + j * d * 0.5 + d * 0.3;
      g.fillStyle = j % 2 ? "rgba(144,196,170,.12)" : "rgba(4,24,18,.2)";
      poly(g, [
        [x, y - d / 2],
        [x + e, y],
        [x, y + d / 2],
        [x - e, y],
      ]);
      g.fill();
    }
  g.fillStyle = lin(g, 0, m, 0, m + 20, [
    [0, "rgba(4,16,12,.6)"],
    [1, "rgba(4,16,12,0)"],
  ]);
  g.fillRect(m, m, pw, 20);
  g.restore();
  gilt(g, round(m, m, pw, ph, 10), 3.4, m, w - m);
  g.strokeStyle = "rgba(240,224,184,.55)";
  g.lineWidth = 1.2;
  g.stroke(round(m + 9, m + 9, pw - 18, ph - 18, 6));
  if (medal) {
    const R = ph * 0.37;
    g.save();
    g.translate(w / 2, h / 2);
    g.fillStyle = "rgba(4,16,12,.5)";
    disc(g, 3, 6, R * 1.12);
    g.fill();
    g.fillStyle = lin(g, -R, -R, R, R, BRASS);
    disc(g, 0, 0, R * 1.12);
    g.fill();
    g.fillStyle = rad(g, -R * 0.4, -R * 0.5, R * 0.1, 0, 0, R, [
      [0, WINE[0]],
      [0.6, WINE[1]],
      [1, WINE[2]],
    ]);
    disc(g, 0, 0, R);
    g.fill();
    g.strokeStyle = "#e9d6a6";
    g.lineWidth = 1.4;
    g.setLineDash([1.6, 5]);
    g.lineCap = "round";
    disc(g, 0, 0, R * 0.9);
    g.stroke();
    g.setLineDash([]);
    // The star, cut in facets: one side of each point in the light.
    for (let i = 0; i < 10; i++) {
      const p = (n) => {
        const a = -TAU / 4 + (n * TAU) / 10,
          q = n % 2 ? R * 0.32 : R * 0.8;
        return [Math.cos(a) * q, Math.sin(a) * q];
      };
      const a = -TAU / 4 + ((i + 0.5) * TAU) / 10,
        lit = Math.cos(a + (i % 2 ? 0.55 : -0.55) + 2.3);
      g.fillStyle =
        lit > 0.5
          ? "#fffaf0"
          : lit > 0
            ? "#efe3c6"
            : lit > -0.5
              ? "#d3c19a"
              : "#b7a27a";
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 0.8;
      poly(g, [[0, 0], p(i), p(i + 1)]);
      g.fill();
      g.stroke();
    }
    g.restore();
  }
}

export const paintFront = (s, k) =>
  pic(BW * s, BH * s, 0, 0, k, (g) => {
    g.scale(s, s);
    wall(g, BW, BH, WINE, true);
    corners(g, BW, BH, 46);
    // The hasp, sprung open, under the rim.
    g.fillStyle = lin(g, 0, 0, 0, 14, [
      [0, "rgba(24,6,6,.6)"],
      [1, "rgba(24,6,6,0)"],
    ]);
    g.fillRect(0, 0, BW, 14);
    g.fillStyle = lin(g, 0, BH - 30, 0, BH, [
      [0, "rgba(20,4,6,0)"],
      [1, "rgba(20,4,6,.45)"],
    ]);
    g.fillRect(0, BH - 30, BW, 30);
  });
export const paintSide = (s, k) =>
  pic(DEEP * s, BH * s, 0, 0, k, (g) => {
    g.scale(s, s);
    wall(g, DEEP, BH, DARK, false);
    corners(g, DEEP, BH, 40);
    g.fillStyle = "rgba(16,4,8,.34)";
    g.fillRect(0, 0, DEEP, BH);
    // The brass plate the crank turns in.
    g.fillStyle = lin(g, 70, 70, 160, 170, BRASS);
    disc(g, DEEP / 2, BH / 2, 44);
    g.fill();
    g.strokeStyle = "#4a3413";
    g.lineWidth = 2;
    disc(g, DEEP / 2, BH / 2, 36);
    g.stroke();
    for (let i = 0; i < 4; i++)
      stud(
        g,
        DEEP / 2 + Math.cos(i * 1.57 + 0.8) * 30,
        BH / 2 + Math.sin(i * 1.57 + 0.8) * 30,
        4,
      );
  });
export const paintLid = (s, k, inside) =>
  pic(BW * s, DEEP * s, 0, 0, k, (g) => {
    g.scale(s, s);
    if (inside) {
      // Lined with cream paper printed with little stars.
      g.fillStyle = lin(g, 0, 0, BW, DEEP, [
        [0, "#cdbd95"],
        [0.5, "#b29f76"],
        [1, "#7d6c4b"],
      ]);
      g.fillRect(0, 0, BW, DEEP);
      g.strokeStyle = "rgba(96,40,44,.5)";
      for (let y = 26, j = 0; y < DEEP; y += 40, j++)
        for (let x = j % 2 ? 24 : 48; x < BW; x += 48) snowflake(g, x, y, 9);
      g.strokeStyle = "#5a1f29";
      g.lineWidth = 18;
      g.strokeRect(4, 4, BW - 8, DEEP - 8);
      gilt(g, round(13, 13, BW - 26, DEEP - 26, 4), 2, 0, BW);
    } else {
      lacquer(g, BW, DEEP, PINE);
      gilt(g, round(20, 20, BW - 40, DEEP - 40, 8), 3, 0, BW);
      g.strokeStyle = "rgba(240,226,190,.85)";
      snowflake(g, BW / 2, DEEP / 2, 62);
      snowflake(g, 78, DEEP / 2, 26);
      snowflake(g, BW - 78, DEEP / 2, 26);
      corners(g, BW, DEEP, 40);
    }
  });

/** The sign: enamel on wood in a brass frame, a sprig tied on top. Origin: its middle. */
export const paintSign = (s, k) =>
  pic(
    (SW + 40) * s,
    (SH + 110) * s,
    (SW / 2 + 20) * s,
    (SH / 2 + 80) * s,
    k,
    (g) => {
      g.scale(s, s);
      const x = -SW / 2,
        y = -SH / 2;
      // The socket the spring is screwed into.
      g.fillStyle = lin(g, -46, 0, 46, 0, BRASS);
      box(g, -46, SH / 2 - 6, 92, 16, 5);
      g.fill();
      g.fillStyle = "#2f1b0f";
      box(g, x + 3, y + 7, SW, SH, 20);
      g.fill();
      box(g, x, y, SW, SH, 20);
      wood(g, x, y, SW, SH, ["#4a2f1c", "#7d5636", "#a87c50", "#d0a877"]);
      gilt(g, round(x + 7, y + 7, SW - 14, SH - 14, 15), 5, x, -x);
      const face = round(x + 15, y + 15, SW - 30, SH - 30, 10);
      g.fillStyle = lin(g, x, y, x + SW * 0.5, -y, [
        [0, "#fffaf0"],
        [0.5, "#f4ecd6"],
        [1, "#e5d8b8"],
      ]);
      g.fill(face);
      g.save();
      g.clip(face);
      grain(g, x, y, SW, SH, 400, "#8a6a4018", "#ffffff30");
      g.fillStyle = lin(g, 0, y + 15, 0, y + 30, [
        [0, "rgba(58,36,19,.35)"],
        [1, "rgba(58,36,19,0)"],
      ]);
      g.fillRect(x, y + 15, SW, 16);
      g.restore();
      g.strokeStyle = "#8f6d35";
      g.lineWidth = 1.4;
      g.stroke(round(x + 23, y + 23, SW - 46, SH - 46, 6));
      g.fillStyle = g.strokeStyle = "#7c2f3b";
      for (const q of [-1, 1])
        for (const p of [-1, 1])
          snowflake(g, q * (SW / 2 - 37), p * (SH / 2 - 37), 8);
      // Fir, berries and a wine bow.
      g.translate(0, y + 4);
      for (const [l, a] of [
        [64, -0.2],
        [54, -0.62],
        [60, Math.PI + 0.24],
        [52, Math.PI + 0.64],
      ])
        fir(g, 0, 0, l, a);
      for (const q of [-1, 1]) {
        g.save();
        g.scale(q, 1);
        g.fillStyle = "#4d1822";
        g.fill(P("M0 0L22 34L30 24L34 28L12 -2Z"));
        g.fillStyle = lin(g, 0, -34, 26, 10, [
          [0, "#b9606a"],
          [0.5, "#86303c"],
          [1, "#4d1822"],
        ]);
        g.fill(P("M0 -2C8 -34 42 -42 42 -14C42 4 14 6 0 -2Z"));
        g.fillStyle = "#3f121bcc";
        g.fill(P("M9 -7C18 -25 33 -30 34 -16C33 -4 18 -4 9 -7Z"));
        g.restore();
      }
      g.fillStyle = lin(g, -8, -10, 8, 8, [
        [0, "#b9606a"],
        [1, "#702531"],
      ]);
      box(g, -7.5, -11, 15, 17, 5);
      g.fill();
      berry(g, -14, 6, 5);
      berry(g, 14, 7, 5);
      berry(g, 19, -1, 4.4);
    },
  );

/** The brass spring, from its foot at x0, y0 up to x1, y1; s: the scale of the chest. */
export function drawSpring(g, s, x0, y0, x1, y1, coils = 9) {
  const R = 40 * s,
    steps = 14;
  // The far half of every coil first, then the near half over the sign's socket.
  for (const near of [0, 1]) {
    const path = new Path2D();
    for (let i = 0; i < coils; i++)
      for (let j = 0; j <= steps; j++) {
        const q = (i + (near * 0.5 + (j / steps) * 0.5)) / coils,
          a = (near ? 0 : Math.PI) + (j / steps) * Math.PI,
          mx = x0 + (x1 - x0) * q ** 1.7,
          px = mx + Math.cos(a) * R,
          py = y0 + (y1 - y0) * q + Math.sin(a) * R * 0.3;
        if (j) path.lineTo(px, py);
        else path.moveTo(px, py);
      }
    g.lineCap = "round";
    for (const [col, w, dy] of near
      ? [
          ["#3d2a0d", 12, 1],
          [lin(g, x0 - R, 0, x0 + R, 0, BRASS), 8.6, 0],
          ["rgba(255,248,224,.85)", 1.8, -2.2],
        ]
      : [
          ["#23170a", 10, 1],
          ["#74572a", 6.6, 0],
        ]) {
      g.strokeStyle = col;
      g.lineWidth = w * s;
      g.save();
      g.translate(0, dy * s);
      g.stroke(path);
      g.restore();
    }
  }
}

/** A note cut from brass. */
const paintNote = (s, k, kind) =>
  pic(60 * s, 70 * s, 30 * s, 40 * s, k, (g) => {
    g.scale(s, s);
    g.shadowColor = "#06201799";
    g.shadowBlur = 5 * k;
    g.shadowOffsetY = 2 * k;
    g.fillStyle = g.strokeStyle = lin(g, -20, -34, 20, 20, [
      [0, "#fff6da"],
      [0.5, "#d9bf86"],
      [1, "#a5854a"],
    ]);
    g.lineWidth = 3.4;
    g.beginPath();
    if (kind) {
      g.ellipse(-13, 14, 9, 6.6, -0.35, 0, TAU);
      g.ellipse(15, 9, 9, 6.6, -0.35, 0, TAU);
      g.fill();
      g.stroke(P("M-5.5 12V-22M22.5 7V-27"));
      g.fill(P("M-7.2 -24L24.2 -30V-20L-7.2 -14Z"));
    } else {
      g.ellipse(-6, 14, 9.6, 7, -0.35, 0, TAU);
      g.fill();
      g.stroke(P("M2 12V-28"));
      g.fill(P("M0.4 -30C4 -18 18 -16 15 0C13 -8 6 -11 0.4 -12Z"));
    }
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const s = Math.min(W / 1180, H / 825);
  const X = W / 2 - ((BW + DX) / 2) * s,
    Y = H * 0.945 - BH * s,
    CX = W / 2;
  const front = paintFront(s, k),
    side = paintSide(s, k),
    lidOut = paintLid(s, k, false),
    lidIn = paintLid(s, k, true),
    sign = paintSign(s, k),
    notes = [0, 1].map((q) => paintNote(s, k, q)),
    shadow = groundShadow(330 * s, 40 * s, 1, 0.6);
  // Where the sign comes to rest: a hand's breadth of spring above the chest.
  const REST = Y - DY * 0.5 * s - 62 * s - (SH / 2) * s,
    SIZE = Math.min(196 * s, (SW * 0.84 * s) / (c.len * 0.655));

  const back = live();
  const num = number(
    c,
    root,
    CX,
    REST + 3 * s,
    SIZE,
    `color:${INK};text-shadow:none;padding:0;visibility:hidden`,
  );
  // For the way out: carry() sets left, the moment the sign takes off for good.
  num.rv = {
    sign,
    s,
    foot: Y + 130 * s,
    rim: Y - 2 * s,
    y: REST + 3 * s,
    left: 0,
  };
  c.final(num);
  const over = live(),
    bits = flying(back.g, H);

  const POP = D * 0.45,
    HALF = D * 0.086,
    THROW = REST + 330 * s;
  const jumps = [D * 0.2, D * 0.33];
  // Turns of the crank: faster and faster, then caught by the catch.
  const crank = (t) => {
    const q = clamp(t / POP, 0, 1);
    return (
      TAU * (0.35 + 1.1 * q + 1.5 * q ** 2.2) +
      0.5 *
        Math.exp(-Math.max(0, t - POP) / 90) *
        Math.sin(Math.max(0, t - POP) / 34)
    );
  };
  const tunes = Array.from({ length: 8 }, (_, i) => ({
    at: D * (0.015 + 0.052 * i),
    x: X + (BW + DX * 0.6 + rnd(-10, 60)) * s,
    y: Y + rnd(-40, 40) * s,
    dx: (i % 3 ? rnd(20, 130) : rnd(-150, -40)) * s,
    up: rnd(150, 250) * s,
    a: rnd(-0.3, 0.3),
    kind: i % 2,
    big: rnd(0.75, 1.1),
  }));
  let popped = false;
  const burst = () => {
    const out = (kind, n, vx, vy, more) => {
      for (let i = 0; i < n; i++)
        bits.add({
          k: kind,
          x: CX + rnd(-170, 170) * s,
          y: Y - DY * 0.5 * s,
          vx: rnd(-vx, vx) * s,
          vy: -rnd(0.35, 1) * vy * s,
          a: rnd(0, TAU),
          va: rnd(-6, 6),
          drag: 1.7,
          ...more(),
        });
    };
    out("puff", 6, 260, 380, () => ({
      s: rnd(55, 100) * s,
      life: 640,
      fall: 0,
    }));
    out("flake", 26, 780, 1080, () => ({
      s: rnd(4, 9) * s,
      life: rnd(900, 1600),
    }));
    out("glint", 18, 820, 980, () => ({
      s: rnd(6, 13) * s,
      c: "#fff4d2",
      life: rnd(600, 1100),
    }));
  };

  await play(c, (t, dt) => {
    back.begin(t, dt);
    over.begin(t, dt);
    const g = back.g,
      f = over.g;
    const since = Math.max(0, t - POP);

    // How the chest stands: it trembles to the tune, hops at each jump of the lid, and is
    // pressed down as the spring leaves.
    const wind = smooth(span(t, D * 0.08, POP)) * (t < POP ? 1 : 0);
    let hop = 0,
      deg = 0;
    jumps.forEach((at, i) => {
      const q = span(t, at, at + D * 0.075);
      if (q > 0 && q < 1) {
        hop += Math.sin(Math.PI * q) * (5 + 5 * i) * s;
        deg += Math.sin(Math.PI * q) * (9 + 8 * i);
      }
    });
    const off = num.rv.left ? performance.now() - num.rv.left + 1 : 0,
      kick = off
        ? Math.exp(-off / 110) * Math.sin(off / 30) * 0.9
        : t > POP
          ? Math.exp(-since / 95) * Math.cos(since / 38)
          : 0,
      squash = 1 - 0.075 * kick,
      tilt = wind * Math.sin(t / 19) * 0.0065 + (t > POP ? 0.012 * kick : 0);
    // The lid: thrown open, it swings back and forth on its hinge until it rests.
    if (t > POP)
      deg =
        112 * easeOut(clamp(since / (D * 0.05), 0, 1)) +
        15 * Math.exp(-since / 150) * Math.sin(since / 42);
    // Nothing holds the lid up any more: it claps shut.
    if (off) deg *= 1 - bounce(span(off, 190, 560));

    const stand = (q) => {
      q.save();
      q.translate(CX, Y + BH * s - hop);
      q.rotate(tilt);
      q.scale(1 + (1 - squash) * 0.5, squash);
      q.translate(-CX, -(Y + BH * s));
    };
    putAt(g, shadow, CX + 12 * s, Y + BH * s, {
      sx: 1 - hop / (90 * s),
      o: 0.95,
    });
    stand(g);
    stand(f);

    // The lid, on its hinge along the back edge.
    const lid = (q) => {
      const th = (deg * Math.PI) / 180,
        ax = (-DX * Math.cos(th)) / DEEP,
        ay = (DY * Math.cos(th) - DEEP * 0.94 * Math.sin(th)) / DEEP,
        inner = ay < 0;
      q.save();
      q.translate(X + DX * s, Y - DY * s);
      q.transform(1, 0, ax, ay, 0, 0);
      put(q, inner ? lidIn : lidOut, 0, 0);
      q.restore();
      // Its edge.
      const ex = X + DX * s + ax * DEEP * s,
        ey = Y - DY * s + ay * DEEP * s,
        lip = LIP * s * Math.max(0.35, Math.cos(th));
      q.fillStyle = lin(q, ex, 0, ex + BW * s, 0, BRASS);
      q.fillRect(ex, inner ? ey - lip * 0.6 : ey, BW * s, lip);
      q.fillStyle = "rgba(40,24,6,.35)";
      q.fillRect(
        ex,
        inner ? ey - lip * 0.6 : ey + lip * 0.62,
        BW * s,
        lip * 0.38,
      );
      if (!inner) {
        // The lid's right edge runs back to the hinge.
        const hx = X + (DX + BW) * s,
          hy = Y - DY * s;
        q.fillStyle = "#6b4e20";
        poly(q, [
          [ex + BW * s, ey],
          [hx, hy],
          [hx, hy + lip],
          [ex + BW * s, ey + lip],
        ]);
        q.fill();
      }
    };
    if (deg > 40) lid(g);
    // The dark inside.
    g.fillStyle = lin(g, 0, Y - DY * s, 0, Y, [
      [0, "#0c0405"],
      [1, "#33131a"],
    ]);
    poly(g, [
      [X, Y],
      [X + DX * s, Y - DY * s],
      [X + (DX + BW) * s, Y - DY * s],
      [X + BW * s, Y],
    ]);
    g.fill();
    g.restore();

    // What flies out with it, behind the sign so that it never hides the number.
    if (t >= POP && !popped) {
      popped = true;
      burst();
    }
    bits.step(dt);

    // The sign on its spring: thrown up, then dying bounces, each a third of the last.
    const calm = 1 - smooth(span(t, D * 0.78, D * 0.88)),
      fly =
        t < POP
          ? 1
          : Math.exp((-since / HALF) * 1.12) *
            Math.cos((since / HALF) * Math.PI) *
            calm,
      sy = REST + (THROW - REST) * fly,
      sa =
        t < POP
          ? 0
          : 0.15 *
            Math.exp((-since / HALF) * 0.62) *
            Math.sin((since / HALF) * 2.05) *
            calm,
      sx = CX + Math.sin(sa) * 150 * s;
    if (t > POP - 20 && !off) {
      drawSpring(
        g,
        s,
        CX,
        Y + 130 * s,
        sx - Math.sin(sa) * (SH / 2) * s,
        sy + Math.cos(sa) * (SH / 2 + 8) * s,
      );
      putAt(g, sign, sx, sy, { a: sa });
      num.style.visibility = "visible";
      num.style.transform =
        Math.abs(sy - REST) < 0.02 && Math.abs(sa) < 1e-4
          ? "none"
          : `translate(${sx - CX}px,${sy - REST}px) rotate(${sa}rad)`;
    }

    // Front and side, over whatever is still in the chest.
    put(f, front, X, Y);
    f.save();
    f.transform(DX / DEEP, -DY / DEEP, 0, 1, X + BW * s, Y);
    put(f, side, 0, 0);
    f.restore();
    f.strokeStyle = "rgba(255,226,196,.5)";
    f.lineWidth = 1.4 * s;
    f.beginPath();
    f.moveTo(X + BW * s, Y + 2 * s);
    f.lineTo(X + BW * s, Y + (BH - 2) * s);
    f.stroke();
    // The rim.
    f.fillStyle = lin(f, X, 0, X + BW * s, 0, BRASS);
    f.fillRect(X - 1, Y - 2 * s, BW * s + 2, 7 * s);
    f.fillStyle = "#8a6a30";
    poly(f, [
      [X + BW * s, Y - 2 * s],
      [X + (BW + DX) * s, Y - (DY + 2) * s],
      [X + (BW + DX) * s, Y - (DY - 5) * s],
      [X + BW * s, Y + 5 * s],
    ]);
    f.fill();
    if (deg <= 40) lid(f);

    // The crank, turning in the plane of the side.
    const th = crank(t),
      ox = X + (BW + DX / 2) * s,
      oy = Y + (BH / 2 - DY / 2) * s,
      hub = ox + 24 * s,
      kx = hub + ((Math.sin(th) * DX) / DEEP) * 74 * s,
      ky = oy - (Math.cos(th) + (Math.sin(th) * DY) / DEEP) * 60 * s;
    f.lineCap = "round";
    const bar = (x0, y0, x1, y1, w) => {
      for (const [col, q, dy] of [
        ["#3d2a0d", 1.35, 0.6],
        ["#b8975a", 1, 0],
        ["#fbf0ca", 0.32, -w * 0.24],
      ]) {
        f.strokeStyle = col;
        f.lineWidth = w * q * s;
        f.beginPath();
        f.moveTo(x0, y0 + dy * s);
        f.lineTo(x1, y1 + dy * s);
        f.stroke();
      }
    };
    bar(ox, oy, hub, oy, 13);
    bar(hub, oy, kx, ky, 10);
    stud(f, hub, oy, 8 * s);
    bar(kx, ky, kx + 12 * s, ky, 7);
    // Its turned wooden handle.
    f.fillStyle = lin(f, 0, ky - 13 * s, 0, ky + 13 * s, [
      [0, "#d3a877"],
      [0.35, "#8a5f3a"],
      [1, "#33200f"],
    ]);
    box(f, kx + 9 * s, ky - 12 * s, 46 * s, 24 * s, [
      8 * s,
      12 * s,
      12 * s,
      8 * s,
    ]);
    f.fill();
    f.restore();

    for (const n of tunes) {
      const q = span(t, n.at, n.at + D * 0.36);
      if (q <= 0 || q >= 1) continue;
      putAt(
        f,
        notes[n.kind],
        n.x + n.dx * easeOut(q) + Math.sin(q * 8 + n.a * 9) * 11 * s,
        n.y - n.up * easeInOut(0.5 * q + 0.12) * 1.2,
        {
          a: n.a + Math.sin(q * 9) * 0.2,
          sx: n.big * (0.5 + 0.5 * easeOut(clamp(q * 3, 0, 1))),
          o: Math.min(1, q * 7) * (1 - smooth(span(q, 0.55, 1))),
        },
      );
    }
  });
}
