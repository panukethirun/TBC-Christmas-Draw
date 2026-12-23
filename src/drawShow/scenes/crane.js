// The toy claw machine: a bright red cabinet, light-blue glass and a chrome claw on a cable
// that sways. It picks one ball out of the heap, the rest roll into the gap, and the ball
// comes up to the glass and opens on the number.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  pick,
  put,
  rnd,
  sheet,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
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
} from "./kit.js";

const P = (d) => new Path2D(d);
// The cabinet in its own units; the glass is the opening in its front.
const CW = 520,
  CH = 640,
  GX = 34,
  GY = 106,
  GW = 452,
  GH = 394,
  FLOOR = 494,
  R = 31; // the radius of a ball
// Bright toy colours, none of them a wristband's: light, true and shaded.
export const TOYS = [
  ["#ff9db4", "#f0305e", "#8d0b30"],
  ["#a6d8ff", "#2b8df2", "#0d3f8c"],
  ["#a5f2bf", "#22b458", "#0a5a2c"],
  ["#dcbcff", "#9a4bf0", "#4a1690"],
  ["#ffc6e9", "#f763bd", "#97246d"],
  ["#a8f4fb", "#0ebad0", "#05586a"],
  ["#ffffff", "#e9eff6", "#8799ad"],
];
const CHROME = [
  [0, "#5f6d78"],
  [0.16, "#f7fbfe"],
  [0.34, "#aebbc6"],
  [0.52, "#46525d"],
  [0.6, "#8d9ba7"],
  [0.82, "#eef4f8"],
  [1, "#6c7a86"],
];

export const paintBall = (r, k, [hi, mid, low]) =>
  pic(r * 2.1, r * 2.1, r * 1.05, r * 1.05, k, (g) => {
    g.fillStyle = rad(g, -r * 0.34, -r * 0.4, r * 0.05, 0, 0, r, [
      [0, hi],
      [0.42, mid],
      [0.82, low],
      [1, low],
    ]);
    disc(g, 0, 0, r);
    g.fill();
    // Light thrown up from below, then the lamp and the window in its gloss.
    g.fillStyle = rad(g, r * 0.25, r * 0.5, 0, r * 0.25, r * 0.45, r * 0.62, [
      [0, `${hi}88`],
      [1, `${hi}00`],
    ]);
    disc(g, 0, 0, r * 0.985);
    g.fill();
    g.save();
    g.translate(-r * 0.36, -r * 0.46);
    g.rotate(-0.68);
    g.fillStyle = lin(g, 0, -r * 0.2, 0, r * 0.2, [
      [0, "rgba(255,255,255,.98)"],
      [1, "rgba(255,255,255,.18)"],
    ]);
    disc(g, 0, 0, r * 0.35, r * 0.19);
    g.fill();
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.42)";
    g.lineWidth = r * 0.05;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 0, r * 0.88, 0.55, 1.35);
    g.stroke();
  });

/**
 * Half of the ball, open: its shell and the pale inside of the bowl. q is -1 for the top;
 * tall: how much of it is shown, in radii.
 */
export const paintHalf = (r, k, [hi, mid, low], q, tall = 0.85) =>
  pic(r * 2.2, r * 2 * tall, r * 1.1, r * tall, k, (g) => {
    g.beginPath();
    g.arc(0, 0, r, q < 0 ? Math.PI : 0, q < 0 ? TAU : Math.PI);
    g.closePath();
    g.fillStyle = rad(g, -r * 0.34, -r * 0.4, r * 0.05, 0, 0, r, [
      [0, hi],
      [0.42, mid],
      [0.9, low],
      [1, low],
    ]);
    g.fill();
    if (q < 0) {
      g.save();
      g.translate(-r * 0.36, -r * 0.5);
      g.rotate(-0.62);
      g.fillStyle = "rgba(255,255,255,.75)";
      disc(g, 0, 0, r * 0.32, r * 0.13);
      g.fill();
      g.restore();
    }
    g.fillStyle = mid;
    disc(g, 0, 0, r, r * 0.25);
    g.fill();
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, low],
      [0.45, "#f4f7fa"],
      [1, "#c8d3dd"],
    ]);
    disc(g, 0, 0, r * 0.93, r * 0.21);
    g.fill();
  });

function snowOnGlass(g) {
  g.strokeStyle = "rgba(255,255,255,.5)";
  for (const [x, y, s] of [
    [120, 178, 17],
    [214, 222, 11],
    [306, 170, 13],
    [398, 224, 18],
    [160, 288, 12],
    [352, 292, 11],
    [262, 306, 16],
  ])
    snowflake(g, x, y, s);
}

/** Everything behind the balls: walls going back, the lamp, the rail. */
const paintInside = (s, k) =>
  pic(CW * s, CH * s, 0, 0, k, (g) => {
    g.scale(s, s);
    const L = GX,
      T = GY,
      E = GX + GW,
      B = GY + GH,
      l = 76,
      t = 140,
      e = 444,
      b = 452;
    const wall = (pts, c) => {
      g.fillStyle = c;
      poly(g, pts);
      g.fill();
    };
    g.fillStyle = lin(g, 0, t, 0, b, [
      [0, "#e3f5ff"],
      [0.5, "#a9dbf8"],
      [1, "#69b3e4"],
    ]);
    g.fillRect(l - 1, t - 1, e - l + 2, b - t + 2);
    snowOnGlass(g);
    wall(
      [
        [L, T],
        [l, t],
        [l, b],
        [L, B],
      ],
      lin(g, L, 0, l, 0, [
        [0, "#5aa3d6"],
        [1, "#a5d6f4"],
      ]),
    );
    wall(
      [
        [E, T],
        [e, t],
        [e, b],
        [E, B],
      ],
      lin(g, e, 0, E, 0, [
        [0, "#8fc9ec"],
        [1, "#4289be"],
      ]),
    );
    wall(
      [
        [L, B],
        [l, b],
        [e, b],
        [E, B],
      ],
      "#3f7ba8",
    );
    wall(
      [
        [L, T],
        [l, t],
        [e, t],
        [E, T],
      ],
      "#f6fcff",
    );
    g.strokeStyle = "rgba(255,255,255,.6)";
    g.lineWidth = 1.4;
    g.strokeRect(l, t, e - l, b - t);
    // The lamp in the roof lights the back wall.
    g.fillStyle = rad(g, 260, 118, 6, 260, 118, 250, [
      [0, "rgba(255,255,255,.85)"],
      [0.4, "rgba(255,255,255,.26)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    g.fillRect(L, T, GW, 260);
    // The rail the claw runs on.
    g.fillStyle = "rgba(30,74,110,.25)";
    g.fillRect(L, 143, GW, 7);
    g.fillStyle = lin(g, 0, 124, 0, 137, CHROME);
    g.fillRect(L, 124, GW, 13);
  });

const paintCabinet = (s, k) =>
  pic(570 * s, 652 * s, 12 * s, 4 * s, k, (g) => {
    g.scale(s, s);
    const red = (x0, x1) =>
      lin(g, x0, 0, x1, 0, [
        [0, "#b3101f"],
        [0.14, "#ff5a62"],
        [0.3, "#ea2435"],
        [0.75, "#cf1527"],
        [1, "#8f0a19"],
      ]);
    const trim = (x, y, w, h) => {
      g.fillStyle = lin(g, 0, y, 0, y + h, CHROME);
      g.fillRect(x, y, w, h);
    };
    // Its right side, going back.
    g.fillStyle = lin(g, 520, 0, 548, 0, [
      [0, "#8f0a19"],
      [1, "#52040d"],
    ]);
    poly(g, [
      [516, 90],
      [546, 78],
      [546, 618],
      [516, 634],
    ]);
    g.fill();
    g.fillStyle = "#6d0713";
    g.beginPath();
    g.roundRect(20, -2, 532, 92, 24);
    g.fill();
    // The posts beside the glass, and the opening left clear.
    for (const x of [0, GX + GW]) {
      g.fillStyle = red(x, x + GX);
      g.fillRect(x, 92, GX, 420);
      g.fillStyle = "rgba(255,255,255,.5)";
      g.fillRect(x + 6, 104, 2.4, 392);
    }
    g.strokeStyle = lin(g, GX, GY, GX + GW, GY + GH, [
      [0, "#ffffff"],
      [0.3, "#9fadb8"],
      [0.6, "#eef4f8"],
      [1, "#65737f"],
    ]);
    g.lineWidth = 7;
    box(g, GX, GY, GW, GH, 8);
    g.stroke();
    g.strokeStyle = "rgba(16,38,60,.5)";
    g.lineWidth = 1.6;
    box(g, GX + 4, GY + 4, GW - 8, GH - 8, 6);
    g.stroke();
    // The glass: the room mirrored in long slanted bands, brighter at the edges.
    g.save();
    box(g, GX + 4, GY + 4, GW - 8, GH - 8, 6);
    g.clip();
    for (const [x, w, o] of [
      [70, 58, 0.34],
      [142, 16, 0.26],
      [356, 74, 0.2],
    ]) {
      g.fillStyle = lin(g, 0, GY, 0, GY + GH, [
        [0, `rgba(255,255,255,${o})`],
        [0.6, `rgba(255,255,255,${o * 0.3})`],
        [1, "rgba(255,255,255,0)"],
      ]);
      poly(g, [
        [x + 90, GY],
        [x + 90 + w, GY],
        [x + w - 70, GY + GH],
        [x - 70, GY + GH],
      ]);
      g.fill();
    }
    g.fillStyle = lin(g, GX, 0, GX + GW, 0, [
      [0, "rgba(255,255,255,.3)"],
      [0.05, "rgba(255,255,255,0)"],
      [0.94, "rgba(14,52,86,0)"],
      [1, "rgba(14,52,86,.34)"],
    ]);
    g.fillRect(GX, GY, GW, GH);
    g.restore();
    // The marquee.
    g.fillStyle = "rgba(60,4,12,.55)";
    g.fillRect(0, 92, CW, 14);
    box(g, -8, 0, CW + 16, 95, 24);
    g.fillStyle = lin(g, 0, 0, 0, 95, [
      [0, "#ff6a70"],
      [0.12, "#f0303f"],
      [0.6, "#d3182a"],
      [1, "#980c1c"],
    ]);
    g.fill();
    g.strokeStyle = lin(g, 0, 0, CW, 95, [
      [0, "#ffffff"],
      [0.4, "#c2ccd4"],
      [0.7, "#ffffff"],
      [1, "#7c8a95"],
    ]);
    g.lineWidth = 4;
    g.stroke();
    box(g, 26, 21, CW - 52, 54, 14);
    g.fillStyle = lin(g, 0, 21, 0, 75, [
      [0, "#7e0815"],
      [1, "#b01324"],
    ]);
    g.fill();
    g.save();
    g.font = '600 41px "Dancing Script", cursive';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#ffd9a8";
    g.shadowBlur = 13 * s * k;
    g.fillStyle = "#fff7e4";
    g.fillText("Merry Christmas", CW / 2, 50);
    g.shadowBlur = 4 * s * k;
    g.fillText("Merry Christmas", CW / 2, 50);
    g.restore();
    g.fillStyle = "rgba(255,255,255,.2)";
    box(g, 6, 4, CW - 12, 9, 5);
    g.fill();
    // The base: candy stripes under lacquer.
    box(g, -8, 504, CW + 16, 126, [6, 6, 18, 18]);
    g.fillStyle = red(-8, CW + 8);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgba(255,255,255,.17)";
    for (let x = -120; x < 560; x += 46) {
      poly(g, [
        [x, 634],
        [x + 20, 634],
        [x + 104, 520],
        [x + 84, 520],
      ]);
      g.fill();
    }
    g.fillStyle = lin(g, 0, 504, 0, 630, [
      [0, "rgba(255,255,255,.16)"],
      [0.25, "rgba(255,255,255,0)"],
      [0.7, "rgba(70,0,10,0)"],
      [1, "rgba(70,0,10,.55)"],
    ]);
    g.fillRect(-8, 504, CW + 16, 126);
    g.restore();
    trim(-8, 500, CW + 16, 11);
    // The controls on a brushed plate.
    box(g, 26, 530, 224, 78, 12);
    g.fillStyle = lin(g, 26, 530, 250, 608, [
      [0, "#f6fafc"],
      [0.45, "#b9c5ce"],
      [1, "#7f8d98"],
    ]);
    g.fill();
    g.strokeStyle = "rgba(60,4,12,.6)";
    g.lineWidth = 2;
    g.stroke();
    for (const [x, y] of [
      [38, 542],
      [238, 542],
      [38, 596],
      [238, 596],
    ]) {
      g.fillStyle = "#5b6872";
      disc(g, x, y, 3);
      g.fill();
    }
    g.fillStyle = "#2c353c";
    disc(g, 92, 572, 25, 18);
    g.fill();
    g.fillStyle = "#59666f";
    disc(g, 92, 570, 19, 12);
    g.fill();
    // The chute, a flap hung in it.
    box(g, 300, 528, 184, 84, 12);
    g.fillStyle = lin(g, 0, 528, 0, 612, CHROME);
    g.fill();
    box(g, 308, 536, 168, 68, 8);
    g.fillStyle = lin(g, 0, 536, 0, 604, [
      [0, "#05080c"],
      [1, "#28323c"],
    ]);
    g.fill();
    box(g, 314, 540, 156, 50, 5);
    g.fillStyle = lin(g, 314, 540, 470, 590, [
      [0, "rgba(190,222,240,.6)"],
      [0.4, "rgba(110,150,176,.32)"],
      [1, "rgba(50,80,102,.4)"],
    ]);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.5)";
    g.lineWidth = 1.4;
    g.stroke();
    // Feet.
    g.fillStyle = "#16100f";
    for (const x of [22, 440]) {
      box(g, x, 628, 58, 13, [0, 0, 6, 6]);
      g.fill();
    }
  });

/** The claw's fixed parts, hanging from the end of the cable. */
export const paintHub = (s, k) =>
  pic(80 * s, 62 * s, 40 * s, 14 * s, k, (g) => {
    g.scale(s, s);
    g.fillStyle = lin(g, -9, 0, 9, 0, CHROME);
    box(g, -8, -12, 16, 16, 3);
    g.fill();
    g.fillStyle = lin(g, -26, 0, 26, 0, [
      [0, "#8f0a19"],
      [0.25, "#ff6a70"],
      [0.5, "#e02434"],
      [1, "#7a0714"],
    ]);
    g.fill(P("M-25 24V12C-25 4 -14 1 0 1S25 4 25 12V24Z"));
    g.fillStyle = lin(g, -28, 0, 28, 0, CHROME);
    box(g, -28, 21, 56, 10, 4);
    g.fill();
    box(g, -15, 30, 30, 9, 4);
    g.fill();
  });
/** One prong, in the pose it has round the ball; it turns about its joint at 0, 0. */
export const paintProng = (s, k, back) =>
  pic(70 * s, 112 * s, 22 * s, 14 * s, k, (g) => {
    g.scale(s, s);
    g.lineCap = g.lineJoin = "round";
    const arm = back
      ? P("M0 0C6 12 6 24 4 42C3 58 1 70 0 78")
      : P("M0 0C15 8 27 26 26 46C25 64 14 76 -3 80");
    for (const [c, w, dx, dy] of [
      ["#26313a", 11, 0.6, 0.8],
      [back ? "#75838f" : "#9dabb6", 8.4, 0, 0],
      [back ? "#a9b6c0" : "#eef4f8", 3.4, -1.4, -0.8],
      ["#ffffff", back ? 0.1 : 1.3, -1.9, -1.2],
    ]) {
      g.save();
      g.translate(dx, dy);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(arm);
      g.restore();
    }
    g.fillStyle = rad(g, -2, -2, 0, 0, 0, 8, [
      [0, "#ffffff"],
      [0.5, "#9dabb6"],
      [1, "#3c4852"],
    ]);
    disc(g, 0, 0, 7);
    g.fill();
    if (back) return;
    // A rubber tip.
    g.strokeStyle = "#2d3740";
    g.lineWidth = 11;
    g.stroke(P("M3 78.6L-4 80"));
  });

/** A heap of balls that fall, roll and rest against each other. */
function heap() {
  const lo = GX + 8 + R,
    hi = GX + GW - 8 - R,
    low = FLOOR - R,
    balls = [];
  for (let j = 0; balls.length < 25; j++)
    for (let i = 0; i < 7 - (j % 2) && balls.length < 25; i++)
      balls.push({
        x: lo + (i + (j % 2) * 0.5) * ((hi - lo) / 6) + rnd(-7, 7),
        y: low - j * R * 1.9 - rnd(0, 6),
        vx: 0,
        vy: 0,
        c: Math.floor(rnd(0, TOYS.length)),
      });
  /** One even step; tips are the claw's, which push. */
  const step = (h, tips = []) => {
    for (const b of balls) {
      b.px = b.x;
      b.py = b.y;
      b.lain = false;
      if (b.held) continue;
      b.vy += 2400 * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            dd = dx * dx + dy * dy;
          if (dd >= 4 * R * R || dd === 0) continue;
          const d = Math.sqrt(dd),
            push = (2 * R - d) / d,
            wa = a.held ? 0 : b.held ? 1 : 0.5;
          a.x -= dx * push * wa;
          a.y -= dy * push * wa;
          b.x += dx * push * (1 - wa);
          b.y += dy * push * (1 - wa);
          (dy > 0 ? a : b).lain = true;
        }
        if (a.held) continue;
        for (const [tx, ty] of tips) {
          const dx = a.x - tx,
            dy = a.y - ty,
            d = Math.hypot(dx, dy);
          if (d < R + 5 && d > 0) {
            a.x += (dx / d) * (R + 5 - d) * 0.5;
            a.y += (dy / d) * (R + 5 - d) * 0.5;
          }
        }
        a.x = clamp(a.x, lo, hi);
        if (a.y >= low) {
          a.y = low;
          a.lain = true;
        }
      }
    }
    for (const b of balls) {
      if (b.held) continue;
      b.vx = clamp((b.x - b.px) / h, -520, 520) * 0.97;
      b.vy = clamp((b.y - b.py) / h, -260, 1100) * 0.985;
      // Lying on others, come to rest rather than tremble.
      if (b.lain && Math.abs(b.vx) + Math.abs(b.vy) < 26) {
        b.x = b.px;
        b.y = b.py;
        b.vx = b.vy = 0;
      }
    }
  };
  for (let i = 0; i < 150; i++) step(0.008);
  return { balls, step };
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  // As tall as fits under the question line.
  const s = Math.min(W / 760, (H * 0.96 - Math.max(H * 0.15, 102)) / CH),
    X = W / 2 - (CW / 2) * s,
    Y = H * 0.96 - CH * s,
    toX = (x) => X + x * s,
    toY = (y) => Y + y * s;

  const inside = paintInside(s, k),
    cabinet = paintCabinet(s, k),
    hub = paintHub(s, k),
    prong = paintProng(s, k, false),
    behind = paintProng(s, k, true),
    toys = TOYS.map((q) => paintBall(R * s, k, q)),
    floor = groundShadow(330 * s, 34 * s, 1, 0.65),
    dark = pic(R * 2.8 * s, R * 2.8 * s, R * 1.4 * s, R * 1.4 * s, 1, (g) => {
      const r = R * 1.4 * s;
      g.fillStyle = rad(g, 0, 0, r * 0.5, 0, 0, r, [
        [0, "rgba(8,34,62,.5)"],
        [1, "rgba(8,34,62,0)"],
      ]);
      g.fillRect(-r, -r, r * 2, r * 2);
    }),
    bulb = pic(26 * s, 26 * s, 13 * s, 13 * s, k, (g) => {
      g.scale(s, s);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 13, [
        [0, "#ffffff"],
        [0.26, "#fff3d6"],
        [0.4, "rgba(255,226,170,.42)"],
        [1, "rgba(255,226,170,0)"],
      ]);
      g.fillRect(-13, -13, 26, 26);
    });

  const { balls, step } = heap();
  // The balls further back do not move: they are part of the picture behind.
  {
    const g = inside.g;
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++) {
        if (j === 3 && Math.random() < 0.55) continue;
        const x = (66 + i * 55 + (j % 2) * 26 + rnd(-6, 6)) * s,
          y = (456 - j * 46 + rnd(-5, 5)) * s;
        if (x < 62 * s || x > 458 * s) continue;
        put(g, dark, x, y + 3 * s);
        putAt(g, pick(toys), x, y, { sx: 0.9 });
        g.fillStyle = "rgba(24,78,124,.34)";
        disc(g, x, y, R * 0.9 * s);
        g.fill();
      }
    g.restore();
  }

  // One with nothing on top of it, not too near the walls.
  const free = balls.filter(
    (b) =>
      !balls.some(
        (o) => o !== b && o.y < b.y - R * 0.5 && Math.abs(o.x - b.x) < R * 1.7,
      ),
  );
  const inner = free.filter((b) => Math.abs(b.x - CW / 2) < 130),
    prize = pick(inner.length ? inner : free);
  prize.held = true;
  const colour = TOYS[prize.c],
    BIG = 96 * s,
    big = paintBall(BIG, k, colour),
    halves = [-1, 1].map((q) => paintHalf(BIG, k, colour, q));

  const back = live();
  const NX = W / 2,
    NY = toY(GY + 132);
  const size = Math.min(200 * s, (GW * 0.9 * s) / (c.len * 0.655));
  const num = number(
    c,
    root,
    NX,
    NY,
    size,
    `color:${CREAM};opacity:0;padding:0;text-shadow:0 .02em 0 #d5c39b,0 .05em .1em #06243fdd,0 0 .3em #0a3357aa`,
  );
  c.final(num);
  // The ball it came in, for craneReveal.js.
  num.rv = { colour };
  const front = live(),
    bits = flying(back.g, H);

  // The claw's round, in shares of the draw time.
  const HOME = 96,
    TOP = 176,
    GRIP = 73,
    DOWN = prize.y - GRIP,
    [GO, DROP, SHUT, UP, OVER, OPEN] = [0.03, 0.2, 0.34, 0.4, 0.52, 0.62].map(
      (q) => q * D,
    ),
    LET = D * 0.63,
    CRACK = D * 0.725;
  const trolley = (t) => {
    const a = easeInOut(span(t, GO, DROP)),
      b = easeInOut(span(t, OVER, OPEN)),
      z = easeInOut(span(t, CRACK, D * 1.05));
    return (
      HOME +
      (prize.x - HOME) * a +
      (CW / 2 - prize.x) * b +
      (HOME - 10 - CW / 2) * z
    );
  };
  const height = (t) => {
    const down = easeInOut(span(t, DROP, SHUT)),
      q = span(t, UP, OVER);
    return (
      TOP +
      (DOWN - TOP) * (down - easeInOut(q)) -
      Math.sin(Math.PI * span(t, UP - D * 0.02, UP)) * -2
    );
  };
  const openness = (t) =>
    t < SHUT
      ? 0.35 + 0.65 * smooth(span(t, DROP - D * 0.05, DROP + D * 0.05))
      : t < LET
        ? 1 - smooth(span(t, SHUT, UP))
        : easeBack(span(t, LET, LET + D * 0.05));
  let clock = 0,
    swing = 0,
    rate = 0,
    cracked = false;

  const lamps = [];
  for (let i = 0; i < 18; i++) {
    lamps.push([28 + i * 27.3, 11.5], [28 + i * 27.3, 84]);
  }
  for (const y of [34, 60]) lamps.push([9, y], [CW - 9, y]);
  // The dimmed glass behind the number, cut to the opening.
  const dusk = sheet(GW * s, GH * s, 1);
  dusk.g.fillStyle = rad(
    dusk.g,
    (GW / 2) * s,
    132 * s,
    40 * s,
    (GW / 2) * s,
    132 * s,
    330 * s,
    [
      [0, "rgba(14,76,130,.74)"],
      [0.6, "rgba(18,88,146,.5)"],
      [1, "rgba(18,88,146,.16)"],
    ],
  );
  box(dusk.g, 4 * s, 4 * s, (GW - 8) * s, (GH - 8) * s, 6 * s);
  dusk.g.fill();

  await play(c, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    for (; clock < t; clock += 4) {
      const h = 4,
        a =
          (trolley(clock + h) - 2 * trolley(clock) + trolley(clock - h)) /
          (h * h * 1e-6);
      rate += (-95 * swing - 5.5 * rate - (a / 160) * 0.42) * 0.004;
      swing += rate * 0.004;
      const x = trolley(clock),
        y = height(clock),
        o = openness(clock);
      const tips =
        clock > DROP && clock < OVER
          ? [-1, 1].map((q) => [x + q * (14 + 36 * o), y + 104 - 16 * o])
          : [];
      if (clock > UP && balls.includes(prize))
        balls.splice(balls.indexOf(prize), 1);
      if (clock > DROP) step(0.004, tips);
    }
    const x = trolley(t),
      y = height(t),
      o = openness(t),
      // The cable hangs straight while the claw is among the balls.
      th =
        clamp(swing, -0.32, 0.32) *
        (1 -
          0.92 * smooth(span(t, DROP, SHUT)) * (1 - smooth(span(t, UP, OVER))));

    putAt(g, floor, X + 268 * s, toY(CH - 4));
    put(g, inside, X, Y);

    // The balls, those lower down in front.
    for (const b of balls) {
      if (b === prize && t > DROP) continue;
      put(g, dark, toX(b.x), toY(b.y + 3));
      put(g, toys[b.c], toX(b.x), toY(b.y));
    }

    // The claw on its cable.
    const top = 134;
    g.save();
    g.translate(toX(x), toY(top));
    g.rotate(-th);
    for (const [col, w] of [
      ["#33404b", 3.4],
      ["#cfd9e1", 1.4],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w * s;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, (y - top) * s);
      g.stroke();
    }
    g.translate(0, (y - top) * s);
    putAt(g, behind, 0, 26 * s, { sy: 1 - o * 0.16 });
    // Its prize, still in the heap or already in the claw, is in front of the far prong.
    if (t > DROP && t < LET)
      put(g, toys[prize.c], 0, (t > UP ? GRIP : prize.y - y) * s);
    for (const q of [-1, 1]) {
      g.save();
      g.scale(q, 1);
      putAt(g, prong, 15 * s, 25 * s, { a: -o * 0.52 });
      g.restore();
    }
    put(g, hub, 0, 0);
    g.restore();
    // The trolley.
    box(g, toX(x - 30), toY(117), 60 * s, 25 * s, 6 * s);
    g.fillStyle = lin(g, 0, toY(117), 0, toY(142), [
      [0, "#ff6a70"],
      [0.5, "#dd2030"],
      [1, "#7a0714"],
    ]);
    g.fill();
    for (const q of [-18, 18]) {
      g.fillStyle = lin(g, 0, toY(122), 0, toY(137), CHROME);
      disc(g, toX(x + q), toY(130), 7 * s);
      g.fill();
    }

    put(g, cabinet, X, Y);
    const dim = smooth(span(t, D * 0.68, D * 0.78));
    if (dim) {
      g.globalAlpha = dim;
      g.drawImage(dusk.cv, toX(GX), toY(GY), GW * s, GH * s);
      g.globalAlpha = 1;
    }
    // The marquee's lamps glow by turns, softly.
    lamps.forEach(([lx, ly], i) =>
      putAt(g, bulb, toX(lx), toY(ly), {
        o: 0.62 + 0.38 * Math.sin(t / 130 + (i % 3) * 2.1),
      }),
    );
    // The stick follows the claw, the button lights as it goes down.
    const lean = clamp((trolley(t + 30) - trolley(t - 30)) / 60, -1, 1) * 0.5,
      down = t > DROP - 40 && t < UP;
    g.save();
    g.translate(toX(92), toY(570));
    g.rotate(lean);
    g.fillStyle = lin(g, -5 * s, 0, 5 * s, 0, CHROME);
    box(g, -4 * s, -42 * s, 8 * s, 44 * s, 3 * s);
    g.fill();
    putAt(g, toys[2], 0, -50 * s, { sx: 0.5 });
    g.restore();
    g.fillStyle = "#59666f";
    disc(g, toX(186), toY(574), 27 * s, 20 * s);
    g.fill();
    putAt(g, toys[5], toX(186), toY(down ? 571 : 566), { sx: 0.72, sy: 0.5 });
    if (down) putAt(g, bulb, toX(186), toY(568), { sx: 4, sy: 2.8, o: 0.7 });

    bits.step(dt);

    // The ball leaves the claw, comes up to the glass, and opens.
    if (t >= LET && t < D + 500) {
      const q = easeInOut(span(t, LET, CRACK)),
        fromY = toY(y + GRIP),
        bx = NX,
        by = fromY + (NY - fromY) * q + Math.sin(Math.PI * q) * 26 * s,
        r = (R / 96) * (1 - q) + q;
      if (t < CRACK) {
        const shake = span(t, CRACK - D * 0.03, CRACK);
        putAt(f, big, bx + Math.sin(t / 7) * 2.4 * shake * s, by, { sx: r });
      } else {
        const v = span(t, CRACK, CRACK + D * 0.17),
          part = easeOut(v),
          gone = 1 - smooth(span(v, 0.35, 0.95));
        halves.forEach((half, i) => {
          const d = i ? 1 : -1;
          putAt(
            f,
            half,
            bx + d * part * 268 * s,
            by + (d * part * 150 + v * v * 90) * s,
            {
              a: d * part * 1.2,
              sx: 1 - part * 0.12,
              o: gone,
            },
          );
        });
        if (!cracked) {
          cracked = true;
          for (let i = 0; i < 30; i++) {
            const a = rnd(0, TAU),
              sp = rnd(260, 820) * s;
            bits.add({
              k: i % 3 ? "glint" : "flake",
              x: bx + Math.cos(a) * 60 * s,
              y: by + Math.sin(a) * 40 * s,
              vx: Math.cos(a) * sp * 1.3,
              vy: Math.sin(a) * sp,
              s: (i % 3 ? rnd(7, 16) : rnd(4, 7)) * s,
              a: rnd(0, 1.5),
              va: rnd(-5, 5),
              c: "#ffffff",
              life: rnd(420, 820),
              fall: H * 0.25,
            });
          }
        }
        const n = span(t, CRACK, CRACK + D * 0.1);
        num.style.opacity = clamp(n * 4, 0, 1);
        num.style.transform =
          n < 1 ? `scale(${0.35 + 0.65 * easeBack(n)})` : "none";
      }
    }
  });
}
