/* Washing the window ("window" in groupEngine.js), up to the moment the cloth takes over.
   A pressure washer stands on one side, its hose running along the floor to a trigger gun
   that comes in from the other: the fan of water strips the dirt off in two long passes
   and leaves a wet, murky film. Then a steel foam tank takes its place, and a wide foam
   gun covers the whole pane in thick white foam.
   Everything is laid out with the machine on the left and the gun on the right; flip turns
   the whole picture round. */
import {
  TAU,
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  put,
  rnd,
  sheet,
  snowflake,
  stage,
} from "./paintKit.js";

const INK = "#1d2a27",
  GREEN = "#2f6a52",
  GREEN_DEEP = "#163b2d",
  CREAM = "#efe4c8",
  RUBBER = "#262e30",
  GLOVE = "#6f98a3",
  GLOVE_DEEP = "#456a75";

const across = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, c]) => q.addColorStop(at, c));
  return q;
};
const BRASS = [
  [0, "#f0dba0"],
  [0.35, "#c39a4e"],
  [1, "#6f5122"],
];
const STEEL = [
  [0, "#8d9a9d"],
  [0.22, "#f6f9f9"],
  [0.5, "#b9c4c6"],
  [1, "#59676b"],
];
const box = (g, x, y, w, h, r, fill) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
};
const disc = (g, x, y, r, fill) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
};
const brass = (g, x, y, w, h, r = 3) =>
  box(g, x, y, w, h, r, across(g, 0, y, 0, y + h, BRASS));

function wheel(g, x, y, r) {
  disc(g, x, y, r, "#14191a");
  const q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r);
  q.addColorStop(0, "#4b5658");
  q.addColorStop(1, "#1b2223");
  disc(g, x, y, r * 0.93, q);
  disc(g, x, y, r * 0.6, "#0f1415");
  disc(
    g,
    x,
    y,
    r * 0.55,
    across(g, 0, y - r, 0, y + r, [
      [0, CREAM],
      [1, "#a89a78"],
    ]),
  );
  g.fillStyle = "#2a3230";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    disc(
      g,
      x + Math.cos(a) * r * 0.34,
      y + Math.sin(a) * r * 0.34,
      r * 0.1,
      "#3b4442",
    );
  }
  disc(g, x, y, r * 0.15, "#b08d48");
}
function gauge(g, x, y, r) {
  disc(g, x, y, r, across(g, x, y - r, x, y + r, BRASS));
  disc(g, x, y, r * 0.8, "#fbf7ea");
  g.strokeStyle = "#4b5a57";
  g.lineWidth = r * 0.07;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.75 + (1.5 * i) / 8);
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55);
    g.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7);
    g.stroke();
  }
}
const floorShade = (g, x, y, w) => {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.12);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, w);
  q.addColorStop(0, "rgba(6,18,14,.6)");
  q.addColorStop(1, "rgba(6,18,14,0)");
  g.fillStyle = q;
  g.fillRect(-w, -w, w * 2, w * 2);
  g.restore();
};

/* The machines and guns are drawn in units of a thousandth of the stage height. A machine's
   origin is on the floor under it; out is where its hose starts, dial where its needle turns. */
function painted(s, k, w, h, ox, oy, draw) {
  const p = sheet(w * s, h * s, k);
  p.g.scale(s, s);
  p.g.translate(ox, oy);
  p.g.lineCap = p.g.lineJoin = "round";
  draw(p.g);
  return Object.assign(p, { ox: ox * s, oy: oy * s });
}

function paintWasher(s, k) {
  const p = painted(s, k, 440, 560, 220, 530, (g) => {
    floorShade(g, 0, 2, 200);
    // The push handle.
    g.strokeStyle = "#141a1b";
    g.lineWidth = 19;
    g.beginPath();
    g.moveTo(-112, -300);
    g.lineTo(-126, -470);
    g.quadraticCurveTo(-128, -500, -98, -500);
    g.lineTo(-40, -500);
    g.stroke();
    g.strokeStyle = "#4d5a5c";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-116, -300);
    g.lineTo(-130, -470);
    g.stroke();
    box(
      g,
      -92,
      -513,
      74,
      26,
      13,
      across(g, 0, -513, 0, -487, [
        [0, "#4b5658"],
        [1, "#171d1e"],
      ]),
    );
    // Its housing, glossy green over a dark chassis.
    box(
      g,
      -150,
      -120,
      312,
      92,
      26,
      across(g, 0, -120, 0, -28, [
        [0, "#3a4547"],
        [1, "#12181a"],
      ]),
    );
    const shell = () => {
      g.beginPath();
      g.moveTo(-140, -92);
      g.bezierCurveTo(-158, -210, -146, -330, -118, -358);
      g.quadraticCurveTo(-104, -376, -70, -376);
      g.lineTo(66, -376);
      g.quadraticCurveTo(112, -374, 128, -330);
      g.bezierCurveTo(150, -262, 160, -170, 154, -92);
      g.closePath();
    };
    shell();
    g.fillStyle = across(g, -150, -380, 150, -90, [
      [0, "#5b9b7f"],
      [0.35, GREEN],
      [1, GREEN_DEEP],
    ]);
    g.fill();
    g.save();
    shell();
    g.clip();
    g.fillStyle = CREAM;
    g.fillRect(-170, -134, 340, 20);
    g.fillStyle = "rgba(0,0,0,.2)";
    g.fillRect(-170, -114, 340, 24);
    g.fillStyle = across(g, -140, 0, -60, 0, [
      [0, "rgba(255,255,255,0)"],
      [0.4, "rgba(255,255,255,.3)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    g.fillRect(-140, -360, 70, 222);
    // Air vents.
    g.strokeStyle = "rgba(8,28,20,.65)";
    g.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(-84, -352 + i * 15);
      g.lineTo(-10, -352 + i * 15);
      g.stroke();
    }
    g.restore();
    // The hose, wound on its reel.
    disc(g, 14, -205, 92, "rgba(5,20,14,.5)");
    disc(g, 10, -210, 90, "#1a2122");
    for (let r = 84; r > 34; r -= 11) {
      g.lineWidth = 10;
      g.strokeStyle = RUBBER;
      g.beginPath();
      g.arc(10, -210, r - 5, 0, TAU);
      g.stroke();
      g.lineWidth = 2.6;
      g.strokeStyle = "#76858a";
      g.beginPath();
      g.arc(10, -210, r - 4, 3.4, 5.2);
      g.stroke();
    }
    disc(
      g,
      10,
      -210,
      32,
      across(g, 0, -242, 0, -178, [
        [0, "#fbf3dc"],
        [1, "#bfae84"],
      ]),
    );
    g.strokeStyle = GREEN;
    snowflake(g, 10, -210, 20);
    // The dial, the outlet and the wheels.
    gauge(g, 82, -326, 31);
    box(g, 138, -80, 34, 34, 6, "#20292a");
    brass(g, 160, -76, 32, 26, 4);
    wheel(g, -92, -58, 60);
    wheel(g, 104, -32, 34);
  });
  return Object.assign(p, {
    out: [190 * s, -63 * s],
    dial: [82 * s, -326 * s, 31 * s],
  });
}

function paintTank(s, k) {
  const p = painted(s, k, 400, 640, 190, 610, (g) => {
    floorShade(g, 0, 2, 170);
    // Legs and wheels, then the steel barrel with its domed ends.
    g.strokeStyle = "#57666a";
    g.lineWidth = 13;
    for (const x of [-82, 82]) {
      g.beginPath();
      g.moveTo(x, -110);
      g.lineTo(x * 1.12, -44);
      g.stroke();
    }
    // The hand rail.
    g.strokeStyle = "#7d8b8e";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(-104, -380);
    g.lineTo(-128, -506);
    g.quadraticCurveTo(-131, -524, -112, -524);
    g.lineTo(-78, -524);
    g.stroke();
    const metal = across(g, -112, 0, 112, 0, [
      [0, "#68777b"],
      [0.13, "#c9d3d4"],
      [0.27, "#ffffff"],
      [0.42, "#d3dcdc"],
      [0.62, "#93a2a5"],
      [0.84, "#6a797d"],
      [0.95, "#a3b0b2"],
      [1, "#5a686c"],
    ]);
    g.beginPath();
    g.moveTo(-112, -400);
    g.bezierCurveTo(-110, -462, -52, -474, 0, -474);
    g.bezierCurveTo(52, -474, 110, -462, 112, -400);
    g.lineTo(112, -120);
    g.bezierCurveTo(108, -82, 54, -72, 0, -72);
    g.bezierCurveTo(-54, -72, -108, -82, -112, -120);
    g.closePath();
    g.fillStyle = metal;
    g.fill();
    // The green of the stage and the floor, caught in the steel.
    g.fillStyle = across(g, 0, -474, 0, -72, [
      [0, "rgba(255,255,255,.35)"],
      [0.2, "rgba(255,255,255,0)"],
      [0.7, "rgba(20,60,46,0)"],
      [1, "rgba(20,60,46,.5)"],
    ]);
    g.fill();
    g.lineWidth = 5;
    for (const y of [-398, -124]) {
      g.strokeStyle = "rgba(60,76,80,.6)";
      g.beginPath();
      g.ellipse(0, y, 111, 14, 0, 0.05, Math.PI - 0.05);
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,.6)";
      g.lineWidth = 2.5;
      g.beginPath();
      g.ellipse(0, y + 5, 111, 14, 0, 0.05, Math.PI - 0.05);
      g.stroke();
      g.lineWidth = 5;
    }
    // Its label.
    box(
      g,
      -62,
      -322,
      118,
      118,
      22,
      across(g, 0, -322, 0, -204, [
        [0, "#3f7d62"],
        [1, "#1f4f3c"],
      ]),
    );
    g.strokeStyle = CREAM;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(-55, -315, 104, 104, 17);
    g.stroke();
    snowflake(g, -3, -263, 36);
    // The level tube.
    box(g, 122, -372, 17, 220, 8, "rgba(236,246,247,.85)");
    box(g, 125, -290, 11, 134, 5, "#8fb9c4");
    brass(g, 104, -384, 38, 17);
    brass(g, 104, -160, 38, 17);
    // Filler cap, safety valve and dial on top.
    brass(g, -14, -520, 28, 52, 4);
    brass(g, 48, -500, 18, 40, 4);
    disc(g, 57, -504, 13, across(g, 0, -517, 0, -491, BRASS));
    box(
      g,
      -70,
      -494,
      40,
      30,
      6,
      across(g, 0, -494, 0, -464, [
        [0, "#4b5658"],
        [1, "#171d1e"],
      ]),
    );
    gauge(g, 0, -548, 40);
    // The tap the hose leaves from.
    brass(g, 96, -112, 74, 24, 5);
    g.save();
    g.translate(136, -112);
    g.rotate(-0.5);
    box(g, -6, -10, 58, 13, 6, GREEN);
    g.restore();
    wheel(g, -92, -36, 38);
    wheel(g, 92, -36, 38);
  });
  return Object.assign(p, {
    out: [168 * s, -100 * s],
    dial: [0, -548 * s, 40 * s],
  });
}

// A gun points left, the tip of its nozzle at the origin. wrist: where the arm joins.
// The gloved hand: palm behind the grip, fingers round it from the front.
function palm(g) {
  g.fillStyle = across(g, 0, 40, 0, 190, [
    [0, GLOVE],
    [1, GLOVE_DEEP],
  ]);
  g.beginPath();
  g.moveTo(612, 22);
  g.bezierCurveTo(690, -2, 740, 40, 752, 98);
  g.bezierCurveTo(760, 150, 730, 196, 680, 200);
  g.lineTo(626, 180);
  g.closePath();
  g.fill();
}
function fingers(g) {
  const F = [
    [562, 46, 74],
    [584, 80, 74],
    [594, 113, 72],
    [604, 145, 64],
  ];
  for (const [x, y, w] of F) {
    g.save();
    g.translate(x, y);
    g.rotate(0.1);
    box(g, -3, -15, w + 5, 35, 17, "rgba(24,48,56,.55)");
    box(
      g,
      -2,
      -17,
      w,
      32,
      16,
      across(g, 0, -17, 0, 15, [
        [0, "#9dc0c8"],
        [0.45, GLOVE],
        [1, GLOVE_DEEP],
      ]),
    );
    g.restore();
  }
  // The thumb lies forward along the body.
  g.lineWidth = 32;
  g.strokeStyle = GLOVE_DEEP;
  g.beginPath();
  g.moveTo(690, 30);
  g.quadraticCurveTo(650, 2, 606, 8);
  g.stroke();
  g.lineWidth = 25;
  g.strokeStyle = "#84abb5";
  g.beginPath();
  g.moveTo(690, 27);
  g.quadraticCurveTo(650, -1, 608, 5);
  g.stroke();
}
function grip(g, fill) {
  // Trigger guard, trigger, then the grip with its ribs.
  g.strokeStyle = INK;
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(520, 24);
  g.bezierCurveTo(508, 100, 540, 150, 622, 190);
  g.stroke();
  g.lineWidth = 15;
  g.strokeStyle = "#c8a45a";
  g.beginPath();
  g.moveTo(566, 26);
  g.quadraticCurveTo(552, 66, 576, 104);
  g.stroke();
  g.beginPath();
  g.moveTo(588, 10);
  g.lineTo(664, 10);
  g.quadraticCurveTo(672, 110, 704, 212);
  g.quadraticCurveTo(676, 230, 640, 218);
  g.quadraticCurveTo(606, 120, 588, 10);
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.translate(672, 214);
  g.rotate(-0.3);
  brass(g, -19, 0, 38, 30, 4);
  g.restore();
}
const GRIP_END = [682, 244];
const WRIST = [716, 124];

function paintWaterGun(s, k) {
  return painted(s, k, 820, 360, 30, 80, (g) => {
    palm(g);
    grip(
      g,
      across(g, 590, 0, 700, 0, [
        [0, "#4a5658"],
        [0.4, "#2c3638"],
        [1, "#12181a"],
      ]),
    );
    // The lance: steel tube, rubber sleeve, brass collar and a flat fan nozzle.
    box(g, 40, -9, 480, 18, 9, across(g, 0, -9, 0, 9, STEEL));
    box(
      g,
      318,
      -17,
      200,
      34,
      15,
      across(g, 0, -17, 0, 17, [
        [0, "#5d6a6c"],
        [0.4, RUBBER],
        [1, "#0d1213"],
      ]),
    );
    g.strokeStyle = "rgba(0,0,0,.45)";
    g.lineWidth = 4;
    for (let x = 338; x < 500; x += 17) {
      g.beginPath();
      g.moveTo(x, -14);
      g.lineTo(x, 14);
      g.stroke();
    }
    brass(g, 44, -15, 34, 30, 4);
    brass(g, 82, -12, 12, 24, 3);
    g.beginPath();
    g.moveTo(0, -11);
    g.lineTo(46, -17);
    g.lineTo(46, 17);
    g.lineTo(0, 11);
    g.closePath();
    g.fillStyle = across(g, 0, -17, 0, 17, [
      [0, "#8fc3a9"],
      [0.5, GREEN],
      [1, GREEN_DEEP],
    ]);
    g.fill();
    // The body.
    g.beginPath();
    g.moveTo(498, -26);
    g.lineTo(640, -40);
    g.quadraticCurveTo(706, -40, 712, 0);
    g.quadraticCurveTo(708, 32, 664, 34);
    g.lineTo(498, 28);
    g.quadraticCurveTo(486, 0, 498, -26);
    g.fillStyle = across(g, 0, -40, 0, 34, [
      [0, "#6fae92"],
      [0.35, GREEN],
      [1, GREEN_DEEP],
    ]);
    g.fill();
    box(g, 520, -20, 96, 9, 4, "rgba(255,255,255,.28)");
    brass(g, 486, -22, 16, 44, 4);
    fingers(g);
  });
}
function paintFoamGun(s, k) {
  return painted(s, k, 820, 360, 30, 80, (g) => {
    palm(g);
    grip(
      g,
      across(g, 590, 0, 700, 0, [
        [0, "#7f8d90"],
        [0.4, "#4b585b"],
        [1, "#263033"],
      ]),
    );
    // A wide barrel of steel that flares into a flat mouth.
    box(g, 190, -21, 330, 42, 12, across(g, 0, -21, 0, 21, STEEL));
    g.beginPath();
    g.moveTo(0, -58);
    g.quadraticCurveTo(110, -46, 200, -23);
    g.lineTo(200, 23);
    g.quadraticCurveTo(110, 46, 0, 58);
    g.closePath();
    g.fillStyle = across(g, 0, -58, 0, 58, STEEL);
    g.fill();
    g.beginPath();
    g.ellipse(2, 0, 9, 58, 0, 0, TAU);
    g.fillStyle = "#33413f";
    g.fill();
    g.strokeStyle = "#dfe7e7";
    g.lineWidth = 4;
    g.stroke();
    // Air holes, where the foam is whipped up.
    for (let i = 0; i < 4; i++) disc(g, 246 + i * 30, -2, 7.5, "#3b494b");
    brass(g, 196, -28, 22, 56, 5);
    brass(g, 392, -28, 26, 56, 5);
    g.save();
    g.translate(405, -26);
    g.rotate(0.25);
    box(g, -7, -34, 74, 14, 7, GREEN);
    brass(g, -8, -34, 16, 36, 3);
    g.restore();
    g.beginPath();
    g.moveTo(498, -30);
    g.lineTo(640, -38);
    g.quadraticCurveTo(700, -38, 706, 0);
    g.quadraticCurveTo(702, 32, 664, 34);
    g.lineTo(498, 30);
    g.closePath();
    g.fillStyle = across(g, 0, -38, 0, 34, STEEL);
    g.fill();
    fingers(g);
  });
}

/** A heap of foam, px across: many small bubbles, light from above, soft at the edge. */
export function foamPuff(px) {
  const cv = document.createElement("canvas"),
    g = cv.getContext("2d"),
    R = px / 2;
  cv.width = cv.height = px;
  const dot = (x, y, r, rim) => {
    const q = g.createRadialGradient(
      x - r * 0.15,
      y - r * 0.35,
      r * 0.1,
      x,
      y,
      r,
    );
    q.addColorStop(0, "#ffffff");
    q.addColorStop(0.62, "#fdfeff");
    q.addColorStop(0.92, rim);
    q.addColorStop(1, "rgba(222,235,240,0)");
    g.fillStyle = q;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  // The uneven outline, the lower lumps a little in the shade.
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4 + rnd(-0.4, 0.4),
      r = R * rnd(0.1, 0.3),
      q = R * rnd(0.84, 0.97) - r;
    dot(
      R + Math.cos(a) * q,
      R + Math.sin(a) * q,
      r,
      Math.sin(a) > 0.2 ? "#d3e2e8" : "#e9f2f5",
    );
  }
  dot(R, R * 0.96, R * 0.8, "rgba(250,253,254,.5)");
  for (let i = 0; i < 12; i++) {
    const a = rnd(0, TAU),
      q = rnd(0.1, 0.62) * R;
    dot(
      R + Math.cos(a) * q,
      R + Math.sin(a) * q,
      R * rnd(0.1, 0.24),
      "#eaf2f5",
    );
  }
  // Fine bubbles all through it.
  for (let i = 0; i < 150; i++) {
    const a = rnd(0, TAU),
      q = Math.sqrt(Math.random()) * 0.84 * R,
      r = R * rnd(0.006, 0.022),
      x = R + Math.cos(a) * q,
      y = R + Math.sin(a) * q;
    g.fillStyle = "rgba(150,182,196,.34)";
    g.beginPath();
    g.arc(x, y + r * 0.4, r, 0, TAU);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(x, y - r * 0.2, r * 0.8, 0, TAU);
    g.fill();
  }
  return cv;
}

// A drop of water sitting on the glass.
function paintBead() {
  const cv = document.createElement("canvas"),
    g = cv.getContext("2d"),
    q = g.createRadialGradient(24, 27, 2, 24, 24, 22);
  cv.width = cv.height = 48;
  q.addColorStop(0, "rgba(232,246,252,.75)");
  q.addColorStop(0.6, "rgba(150,186,200,.6)");
  q.addColorStop(0.92, "rgba(52,80,94,.75)");
  q.addColorStop(1, "rgba(52,80,94,0)");
  g.fillStyle = q;
  g.beginPath();
  g.arc(24, 24, 22, 0, TAU);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.ellipse(17, 15, 5, 3.4, -0.6, 0, TAU);
  g.fill();
  return cv;
}

// What the water leaves on the glass: a murky film with the wash marks in it. It is
// solid, so no number can be read before the cloth has passed.
function paintFilm({ g }, W, H) {
  g.fillStyle = across(g, 0, 0, 0, H, [
    [0, "#688486"],
    [1, "#506e70"],
  ]);
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const x = rnd(0, W),
      y = rnd(0, H),
      r = rnd(0.08, 0.3) * H,
      q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, i % 2 ? "rgba(196,216,216,.24)" : "rgba(48,74,76,.26)");
    q.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 150; i++) {
    const x = rnd(-0.1, 1) * W,
      y = rnd(0, H);
    g.strokeStyle = i % 3 ? "rgba(222,238,240,.13)" : "rgba(44,70,74,.14)";
    g.lineWidth = rnd(0.001, 0.007) * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + rnd(0.1, 0.5) * W, y + rnd(-0.01, 0.01) * H);
    g.stroke();
  }
}

// What the fan of water takes off the dirt at one spot: a tall, ragged stripe, with a few
// thin lines where it leaves some behind.
function paintBite(w, h) {
  const s = sheet(w, h, 1);
  s.g.fillStyle = across(s.g, 0, 0, w, 0, [
    [0, "rgba(0,0,0,0)"],
    [0.35, "#000"],
    [0.65, "#000"],
    [1, "rgba(0,0,0,0)"],
  ]);
  for (let y = 0; y < h;) {
    const d = rnd(1, h * 0.014),
      edge = Math.min(y, h - y) / (h * 0.14);
    s.g.globalAlpha =
      Math.random() > edge ? 0 : Math.random() < 0.1 ? rnd(0.02, 0.1) : 1;
    s.g.fillRect(0, y, w, d + 0.5);
    y += d;
  }
  return s;
}

/**
 * pane: the element of the glass. dirt: the 2D context of the dirt on it, in stage pixels.
 * at: when each part starts and ends, in ms: { water: [a, b], foam: [a, b], end }.
 * pace: 1 at full length, less when the show has to be shorter.
 * step(t, dt) draws a frame. After end, bake() turns all that is on the glass into part of
 * the dirt layer, for the cloth to wipe off.
 */
export function glassWash({ pane, dirt, W, H, flip, pace, at }) {
  const s = H / 1000,
    layers = stage(pane, W, H),
    { k } = layers,
    film = layers.still(),
    on = layers.still();
  // Under the dirt, so it shows where the water has been.
  pane.insertBefore(film.cv, dirt.canvas);
  paintFilm(film, W, H);
  const air = layers.live();
  for (const c of [on.cv, air.cv]) c.style.zIndex = 2;
  const turn = (g) => {
    if (flip) {
      g.translate(W, 0);
      g.scale(-1, 1);
    }
  };

  const [W0, W1] = at.water,
    [F0, F1] = at.foam;
  const washer = paintWasher(s, k),
    tank = paintTank(s, k),
    waterGun = paintWaterGun(s, k),
    foamGun = paintFoamGun(s, k),
    mist = paintGlow(H * 0.1, "240,249,253", 1),
    clot = paintGlow(H * 0.05, "255,255,255", 1),
    needle = (g, m, x, y, q) => {
      const a = Math.PI * (0.75 + 1.5 * q),
        [dx, dy, r] = m.dial;
      g.strokeStyle = "#8c2f2b";
      g.lineWidth = r * 0.11;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x + dx, y + dy);
      g.lineTo(
        x + dx + Math.cos(a) * r * 0.62,
        y + dy + Math.sin(a) * r * 0.62,
      );
      g.stroke();
      disc(g, x + dx, y + dy, r * 0.13, INK);
    };

  // Where a spray meets the glass: across the upper half and back along the lower one.
  // u runs from 0 to 2.
  const smooth = (q) => q * q * (3 - 2 * q);
  const path = (u) => {
    const back = u >= 1,
      q = back ? u - 1 : u,
      e = q - Math.sin(TAU * q) * 0.05,
      down = smooth(clamp((u - 0.93) / 0.14, 0, 1));
    return {
      x: W * (back ? -0.02 + 1.08 * e : 1.0 - 1.02 * e),
      y: H * (0.26 + 0.48 * down + 0.02 * Math.sin(u * 9)),
    };
  };
  const spot = (t, a, b) => path(clamp((t - a) / (b - a), 0, 1) * 2);
  // The gun follows its spray, but not all the way: the far side is reached by aiming.
  const aim = (p) => {
    const x = 0.5 * W + 0.53 * p.x,
      y = 0.37 * H + 0.4 * p.y + 0.12 * H * (p.x / W);
    return { x, y, a: Math.atan2(y - p.y, x - p.x) };
  };

  /* ----- on the glass: drops, dirty water, foam ----- */
  const bead = paintBead(),
    bite = paintBite(H * 0.17, H * 0.7);
  // When the water passes x on its first or second way across.
  const passes = (x, back) => {
    let a = back ? 1 : 0,
      b = a + 1;
    for (let i = 0; i < 12; i++) {
      const m = (a + b) / 2;
      if (path(m).x < x === back) a = m;
      else b = m;
    }
    return W0 + ((W1 - W0) * a) / 2;
  };
  const drops = Array.from({ length: 170 }, (_, i) => {
    const back = i % 2 === 0,
      big = Math.random() < 0.16,
      x = rnd(0, W);
    return {
      t0: passes(x, back) + rnd(10, 90),
      gone: back ? Infinity : passes(x, true),
      x,
      y: H * (back ? rnd(0.46, 1) : rnd(0, 0.5)),
      r: H * (big ? rnd(0.011, 0.017) : rnd(0.003, 0.008)),
      run: big ? H * rnd(0.1, 0.34) : 0,
      w: rnd(-0.008, 0.008) * H,
    };
  });
  // Dirt washed loose runs down below the first stripe, until the second one takes it.
  const mud = Array.from({ length: 44 }, () => {
    const x = rnd(0, W);
    return {
      x,
      t0: passes(x, false) + rnd(0, 60),
      t1: passes(x, true),
      y: H * rnd(0.46, 0.56),
      run: H * rnd(0.14, 0.46),
      w: H * rnd(0.004, 0.013),
      bend: H * rnd(-0.012, 0.012),
    };
  });
  const FLY = 25 * pace,
    SWELL = 160 * pace,
    puffs = [0, 1, 2, 3].map(() => foamPuff(Math.round(H * 0.42 * k))),
    count = Math.round((W / H) * 48),
    rows = [-0.2, 0.17, -0.02];
  const foam = Array.from({ length: count }, (_, i) => {
    const t0 = F0 + ((F1 - F0) * i) / (count - 1),
      p = spot(t0, F0, F1),
      low = p.y > H / 2;
    return {
      t0,
      x: p.x + rnd(-0.05, 0.05) * H,
      y: p.y + (rows[i % 3] * (low ? -1 : 1) + rnd(-0.03, 0.03)) * H,
      r: H * rnd(0.165, 0.215),
      img: puffs[i % 4],
      rot: rnd(-0.5, 0.5),
    };
  });
  // Puffs that have stopped swelling are kept here, so only the growing ones are redrawn.
  // It reaches past the top edge, which it sags down over.
  const TOP = H * 0.03,
    coat = sheet(W, H + TOP, k);
  coat.g.translate(0, TOP);
  let set = 0;
  const shade = (g, x, y, r) =>
    disc(g, x, y + r * 0.13, r * 0.93, "rgba(96,126,138,.34)");
  const puff = (g, f, x, y, r) => {
    g.save();
    g.translate(x, y);
    g.rotate(f.rot);
    g.drawImage(f.img, -r, -r, r * 2, r * 2);
    g.restore();
  };
  let bitten = W0;
  const strip = (t) => {
    const to = Math.min(t, W1);
    if (to <= bitten) return;
    const n = Math.ceil(((to - bitten) / (W1 - W0)) * 2 * (W / (H * 0.035)));
    dirt.save();
    turn(dirt);
    dirt.globalCompositeOperation = "destination-out";
    for (let i = 1; i <= n; i++) {
      const p = spot(bitten + ((to - bitten) * i) / n, W0, W1);
      dirt.drawImage(
        bite.cv,
        p.x - bite.w / 2,
        p.y - bite.h / 2,
        bite.w,
        bite.h,
      );
    }
    dirt.restore();
    bitten = to;
  };
  const onGlass = (t) => {
    const g = on.g;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    turn(g);
    g.lineCap = "round";
    for (const m of mud) {
      const q = (t - m.t0) / 420;
      if (q <= 0 || t > m.t1 + 40) continue;
      const y = m.y + m.run * easeOut(Math.min(1, q));
      g.strokeStyle = "rgba(84,76,60,.42)";
      g.lineWidth = m.w;
      g.beginPath();
      g.moveTo(m.x, m.y - H * 0.03);
      g.quadraticCurveTo(m.x + m.bend, (m.y + y) / 2, m.x, y);
      g.stroke();
      disc(g, m.x, y, m.w * 0.8, "rgba(74,67,52,.55)");
    }
    // Once the foam is on, nothing under it shows.
    if (t < F1 + FLY + SWELL)
      for (const d of drops) {
        const age = t - d.t0;
        if (age <= 0 || t > d.gone + 60) continue;
        const run = d.run * easeInOut(clamp(age / 700, 0, 1)),
          y = d.y + run;
        if (run > 1) {
          g.strokeStyle = "rgba(206,230,236,.4)";
          g.lineWidth = d.r * 0.9;
          g.beginPath();
          g.moveTo(d.x, d.y);
          g.quadraticCurveTo(d.x + d.w, d.y + run / 2, d.x, y);
          g.stroke();
        }
        g.drawImage(bead, d.x - d.r, y - d.r * 1.1, d.r * 2, d.r * 2.3);
      }
    // The foam: every puff's cool shadow goes under all the others, so the heaps read as
    // one thick coat. It sags a little as it grows heavy.
    const sag = H * 0.014 * easeInOut(clamp((t - F0) / (at.end - F0), 0, 1)),
      kg = coat.g;
    for (; set < count && t >= foam[set].t0 + FLY + SWELL; set++) {
      const f = foam[set];
      kg.globalCompositeOperation = "destination-over";
      shade(kg, f.x, f.y, f.r);
      kg.globalCompositeOperation = "source-over";
      puff(kg, f, f.x, f.y, f.r);
    }
    const grow = [];
    for (let i = set; i < count && t > foam[i].t0 + FLY; i++) {
      const f = foam[i],
        q = clamp((t - f.t0 - FLY) / SWELL, 0, 1);
      grow.push([f, f.r * (0.5 + 0.5 * easeOut(q))]);
    }
    for (const [f, r] of grow) shade(g, f.x, f.y + sag, r);
    if (set) g.drawImage(coat.cv, 0, sag - TOP, W, H + TOP);
    for (const [f, r] of grow) puff(g, f, f.x, f.y + sag, r);
  };

  /* ----- in the air: machines, hose, gun, spray ----- */
  let bits = [];
  const hose = (g, a, b, sway, tone) => {
    const draw = (dy, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a[0], a[1] + dy);
      const mx = a[0] + (b[0] - a[0]) * 0.52;
      g.bezierCurveTo(
        a[0] + 0.1 * W,
        a[1] + dy,
        a[0] + 0.12 * W,
        0.975 * H + sway + dy,
        mx,
        0.95 * H - sway + dy,
      );
      g.bezierCurveTo(
        mx + 0.13 * W,
        0.93 * H - sway * 3 + dy,
        b[0] + b[2] * 0.1 * H - 0.04 * W,
        Math.max(b[1] + 0.1 * H, 0.985 * H) + dy,
        b[0],
        b[1] + dy,
      );
      g.stroke();
    };
    g.lineCap = "round";
    draw(H * 0.012, H * 0.026, "rgba(6,18,14,.32)");
    draw(0, H * 0.025, tone[0]);
    draw(-H * 0.001, H * 0.018, tone[1]);
    draw(-H * 0.0055, H * 0.0042, tone[2]);
  };
  // A point of the gun's own drawing, on the stage.
  const onGun = (p, [x, y]) => {
    const c = Math.cos(p.a),
      n = Math.sin(p.a);
    return [p.x + (x * c - y * n) * s, p.y + (x * n + y * c) * s];
  };
  const arm = (g, p) => {
    const [x, y] = onGun(p, WRIST),
      ex = x + 0.14 * H,
      ey = y + 0.62 * H,
      part = (a, b, w, c) => {
        g.strokeStyle = c;
        g.lineWidth = w * H;
        g.beginPath();
        g.moveTo(x + (ex - x) * a, y + (ey - y) * a);
        g.lineTo(x + (ex - x) * b, y + (ey - y) * b);
        g.stroke();
      };
    g.lineCap = "round";
    part(0, 0.2, 0.09, GLOVE_DEEP);
    part(0, 0.18, 0.074, GLOVE);
    g.lineCap = "butt";
    part(0.2, 1, 0.128, GREEN_DEEP);
    part(0.2, 1, 0.1, "#2c6149");
    part(0.17, 0.24, 0.14, CREAM);
    part(0.2, 0.21, 0.14, "rgba(120,100,60,.35)");
  };
  const spray = (g, t, dt, p, hit, half, power) => {
    // The fan, from the nozzle to an upright line on the glass.
    const fan = (h, a, b) => {
      const q = g.createLinearGradient(p.x, p.y, hit.x, hit.y);
      q.addColorStop(0, `rgba(246,252,255,${a * power})`);
      q.addColorStop(1, `rgba(226,242,248,${b * power})`);
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(p.x, p.y - H * 0.005);
      g.lineTo(hit.x, hit.y - h);
      g.quadraticCurveTo(hit.x - H * 0.05, hit.y, hit.x, hit.y + h);
      g.lineTo(p.x, p.y + H * 0.005);
      g.fill();
    };
    fan(half, 0.62, 0.2);
    fan(half * 0.55, 0.5, 0.16);
    g.lineCap = "round";
    g.setLineDash([H * 0.09, H * 0.035, H * 0.03, H * 0.05]);
    for (let i = 0; i < 26; i++) {
      const v = ((i + 0.5) / 26) * 2 - 1 + rnd(-0.03, 0.03);
      g.strokeStyle = `rgba(255,255,255,${power * rnd(0.25, 0.75)})`;
      g.lineWidth = H * rnd(0.0012, 0.0036);
      g.lineDashOffset = -t * H * 0.006 - i * 37;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(hit.x + rnd(-0.015, 0.015) * H, hit.y + v * half);
      g.stroke();
    }
    g.setLineDash([]);
    // It breaks into mist and drops where it lands.
    for (let i = 0; i < 7; i++) {
      const r = H * rnd(0.05, 0.1),
        y = hit.y + ((i + 0.5) / 3.5 - 1) * half;
      g.globalAlpha = 0.62 * power;
      g.drawImage(mist.cv, hit.x - r, y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    for (let n = (dt / 16) * 2.4 * power; n > Math.random(); n--)
      bits.push({
        mist: true,
        x: hit.x,
        y: hit.y + rnd(-1, 1) * half,
        vx: rnd(-0.25, 0.35) * H,
        vy: rnd(-0.3, 0.12) * H,
        r: H * rnd(0.05, 0.1),
        age: 0,
        life: rnd(240, 460),
      });
    for (let n = (dt / 16) * 9 * power; n > Math.random(); n--) {
      const v = rnd(-1, 1);
      bits.push({
        x: hit.x,
        y: hit.y + v * half,
        vx: rnd(-0.9, 0.9) * H,
        vy: (v * 0.8 + rnd(-0.6, 0.3)) * H,
        r: H * rnd(0.0008, 0.0026),
        age: 0,
        life: rnd(120, 300),
      });
    }
  };
  const foamSpray = (g, t, dt, p, hit) => {
    const q = g.createLinearGradient(p.x, p.y, hit.x, hit.y),
      half = H * 0.24,
      nx = Math.sin(p.a) * 0.05 * H,
      ny = Math.cos(p.a) * 0.05 * H;
    q.addColorStop(0, "rgba(255,255,255,.96)");
    q.addColorStop(0.5, "rgba(252,254,255,.8)");
    q.addColorStop(1, "rgba(248,252,254,0)");
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(p.x + nx, p.y - ny);
    g.quadraticCurveTo(
      (p.x + hit.x) / 2,
      (p.y + hit.y) / 2 - half * 0.45,
      hit.x,
      hit.y - half,
    );
    g.lineTo(hit.x, hit.y + half);
    g.quadraticCurveTo(
      (p.x + hit.x) / 2,
      (p.y + hit.y) / 2 + half * 0.45,
      p.x - nx,
      p.y + ny,
    );
    g.fill();
    // Soft clots thicken it, with gobs of foam among them, each on its own line from the
    // mouth of the gun and growing as it goes.
    for (let i = 0; i < 120; i++) {
      const u = (t / 170 + i * 0.618) % 1,
        v = Math.sin(i * 12.9898) * half * (0.35 + 0.65 * u),
        gob = i % 2,
        r =
          H *
          (gob ? 0.012 + 0.04 * u : 0.03 + 0.05 * u) *
          (0.7 + 0.6 * ((i * 0.37) % 1));
      g.globalAlpha = gob ? 1 : 0.75;
      g.drawImage(
        gob ? puffs[i % 4] : clot.cv,
        p.x + (hit.x - p.x) * u - r,
        p.y + (hit.y + v - p.y) * u - r,
        r * 2,
        r * 2,
      );
    }
    g.globalAlpha = 1;
  };
  const flecks = (g, dt) => {
    const sec = dt / 1000;
    bits = bits.filter((b) => (b.age += dt) < b.life);
    g.strokeStyle = "rgba(246,252,255,.85)";
    for (const b of bits) {
      const f = b.age / b.life;
      b.vy += (b.mist ? 0.3 : 2.2) * H * sec;
      b.x += b.vx * sec;
      b.y += b.vy * sec;
      if (b.mist) {
        const r = b.r * (0.7 + 0.9 * f);
        g.globalAlpha = 0.42 * (1 - f);
        g.drawImage(mist.cv, b.x - r, b.y - r, r * 2, r * 2);
      } else {
        g.globalAlpha = 0.75 * (1 - f);
        g.lineWidth = b.r * 2;
        g.beginPath();
        g.moveTo(b.x, b.y);
        g.lineTo(b.x - b.vx * 0.012, b.y - b.vy * 0.012);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  };
  // One machine with its hose and gun, for as long as it is on the stage: in and out are
  // the times (start, length) it arrives and leaves.
  const rig = (
    g,
    t,
    dt,
    { machine, gun, tone, from, to, start, leave, shoot },
  ) => {
    if (t < start || t > leave + 150 * pace) return;
    const here = easeOut(clamp((t - start) / (170 * pace), 0, 1)),
      gone = clamp((t - leave) / (150 * pace), 0, 1) ** 2,
      firing = t > from && t < to,
      power = clamp(Math.min(t - from, to - t) / 35, 0, 1);
    const hum = firing ? Math.sin(t * 0.21) * H * 0.0016 : 0,
      x = 0.135 * W - (1 - here + gone) * 0.3 * W,
      y = 0.985 * H + hum;
    const hit = spot(t, from, to),
      p = aim(hit),
      off = 1 - here + gone;
    p.x +=
      off * 0.24 * W +
      (firing ? Math.sin(t * 0.13) * H * 0.0022 + power * H * 0.006 : 0);
    p.y += off * 0.34 * H + (firing ? Math.sin(t * 0.17 + 1) * H * 0.0022 : 0);
    const end = onGun(p, GRIP_END);
    if (firing) shoot(g, t, dt, p, hit, power);
    put(g, machine, x, y);
    needle(
      g,
      machine,
      x,
      y,
      0.08 + (firing ? 0.66 + 0.03 * Math.sin(t * 0.09) : 0),
    );
    arm(g, p);
    hose(
      g,
      [x + machine.out[0], y + machine.out[1]],
      [end[0], end[1], Math.sin(p.a)],
      firing ? Math.sin(t * 0.03) * H * 0.004 : 0,
      tone,
    );
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    put(g, gun, 0, 0);
    g.restore();
  };
  const inAir = (t, dt) => {
    air.begin(t, dt);
    const g = air.g;
    turn(g);
    flecks(g, dt);
    rig(g, t, dt, {
      machine: washer,
      gun: waterGun,
      tone: ["#10181a", "#354144", "#93a5a9"],
      from: W0,
      to: W1,
      start: -90,
      leave: W1,
      shoot: (...a) => spray(...a.slice(0, 5), H * 0.29, a[5]),
    });
    rig(g, t, dt, {
      machine: tank,
      gun: foamGun,
      tone: ["#33535c", "#7fa3ad", "#dcebee"],
      from: F0,
      to: F1,
      start: F0 - 110 * pace,
      leave: F1,
      shoot: foamSpray,
    });
  };

  let over = false;
  return {
    step(t, dt) {
      if (over) return;
      strip(t);
      onGlass(Math.min(t, at.end));
      inAir(t, dt);
    },
    bake() {
      if (over) return;
      over = true;
      dirt.save();
      dirt.globalCompositeOperation = "destination-over";
      dirt.drawImage(film.cv, 0, 0, W, H);
      dirt.globalCompositeOperation = "source-over";
      dirt.drawImage(on.cv, 0, 0, W, H);
      dirt.restore();
      for (const c of [film.cv, on.cv, air.cv]) c.remove();
    },
  };
}
