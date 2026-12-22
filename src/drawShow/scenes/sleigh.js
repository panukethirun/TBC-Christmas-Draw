// Santa's sleigh, all of it in one tone of champagne gold with no other colour: two reindeer
// in harness and a banner in tow with numbers passing over it. It flies by, comes back small and far off, and lets a parcel
// fall that opens into the number.
import { clamp, easeInOut, easeOut, pick, put, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  CREAM,
  disc,
  easeBack,
  grain,
  layer,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

// Everything is drawn in units of its own; m turns them into pixels.
const P = (d) => new Path2D(d);
// Made at the first draw, so that nothing is built while the app loads.
const once = (d) => {
  let p;
  return () => (p ??= P(d));
};
const COAT = [
  [0, "#c6ac78"],
  [0.35, "#9a7f4c"],
  [0.75, "#725a30"],
  [1, "#554120"],
];

const DEER = once(
  "M37 84C33 69 45 61 60 61C78 61 97 67 111 60C123 54 131 43 137 32C141 24 149 20 157 23C165 26 171 31 179 36C184 40 182 46 176 47C168 48 161 48 156 52C151 58 150 68 146 80C141 94 131 101 118 102C100 103 86 95 70 97C53 100 40 99 37 84Z",
);
const EAR = once("M144 30C137 23 129 22 124 26C128 34 137 37 145 35Z");

function antlers(g, dx, tone, lit) {
  g.save();
  g.translate(dx, 0);
  g.lineCap = g.lineJoin = "round";
  for (const [c, w, o] of [
    [tone, 4.4, 0],
    [lit, 1.5, -0.8],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke(
      P(
        `M148 ${24 + o}C146 12 138 3 124 ${1 + o}M143 ${12 + o}C148 6 150 0 148 -8M134 ${4 + o}C137 -2 137 -8 133 -14M125 ${1 + o}C122 -3 121 -7 122 -11M149 ${21 + o}C154 15 161 14 166 9`,
      ),
    );
  }
  g.restore();
}

const paintDeer = (m, k) =>
  pic(200 * m, 150 * m, 10 * m, 24 * m, k, (g) => {
    g.scale(m, m);
    antlers(g, -5, "#836a3c", "#a38752");
    // The tail, white below.
    g.fillStyle = "#ecddb6";
    g.fill(P("M43 76C31 72 22 62 25 51C34 53 45 62 48 71Z"));
    g.fillStyle = lin(g, 60, 20, 84, 108, COAT);
    g.fill(DEER());
    g.save();
    g.clip(DEER());
    // Pale throat, chest and belly, then the shade under the barrel.
    for (const [x, y, r, c] of [
      [141, 72, 24, "rgba(241,227,193,.95)"],
      [92, 106, 26, "rgba(231,213,172,.55)"],
      [174, 45, 9, "rgba(241,227,193,.7)"],
      [70, 60, 34, "rgba(227,208,165,.4)"],
      [48, 92, 22, "rgba(52,38,17,.4)"],
      [112, 88, 20, "rgba(52,38,17,.28)"],
    ]) {
      g.fillStyle = rad(g, x, y, 0, x, y, r, [
        [0, c],
        [1, c.replace(/[\d.]+\)$/, "0)")],
      ]);
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Hair, lying back along the body and shaggy at the throat.
    for (let i = 0; i < 240; i++) {
      const ruff = i % 3 === 0,
        x = ruff ? rnd(128, 152) : rnd(36, 176),
        y = ruff ? rnd(50, 100) : rnd(24, 102),
        l = rnd(2.5, 6);
      g.strokeStyle = i % 2 ? "rgba(63,47,21,.22)" : "rgba(246,236,210,.24)";
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (ruff ? l * 0.35 : l), y + (ruff ? l : l * 0.25));
      g.stroke();
    }
    g.strokeStyle = "rgba(249,241,220,.75)";
    g.lineWidth = 2;
    g.stroke(DEER());
    g.restore();
    // The blanket, its fringe, and the girth.
    const rug = P(
      "M66 59C79 62 95 65 108 60C110 70 110 79 107 88C94 92 79 91 67 88C64 78 64 69 66 59Z",
    );
    g.fillStyle = lin(g, 0, 58, 0, 92, [
      [0, "#967b49"],
      [1, "#49371a"],
    ]);
    g.fill(rug);
    g.save();
    g.clip(rug);
    g.strokeStyle = "#ecddb7";
    g.lineWidth = 1.6;
    g.stroke(P("M60 82C80 87 96 87 112 82"));
    g.lineWidth = 1;
    g.setLineDash([2, 3]);
    g.stroke(P("M60 66C80 71 96 71 112 66"));
    g.restore();
    g.strokeStyle = "#ecddb7";
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 69; x < 107; x += 2.6) {
      const y = 88.4 + 2.4 * Math.sin(((x - 66) / 41) * Math.PI);
      g.moveTo(x, y);
      g.lineTo(x - 0.6, y + 4);
    }
    g.stroke();
    // Collar and bridle with brass bells.
    g.lineCap = "round";
    g.strokeStyle = "#3e2e15";
    g.lineWidth = 6;
    g.stroke(P("M119 57C122 72 130 86 145 86"));
    g.strokeStyle = "#896f40";
    g.lineWidth = 4;
    g.stroke(P("M119 56C122 71 130 85 145 85"));
    g.strokeStyle = "#3e2e15";
    g.lineWidth = 1.8;
    g.stroke(P("M145 33L158 49M167 28L163 48M145 33C150 34 160 32 166 30"));
    for (const [x, y, r] of [
      [121, 65, 2.8],
      [125, 74, 3],
      [131, 81, 3.2],
      [139, 86, 3.4],
      [163, 38, 1.7],
    ]) {
      g.fillStyle = rad(g, x - r * 0.4, y - r * 0.5, 0, x, y, r, [
        [0, "#f9f2de"],
        [0.45, "#c9b07b"],
        [1, "#71592e"],
      ]);
      disc(g, x, y, r);
      g.fill();
    }
    g.fillStyle = lin(g, 124, 22, 142, 36, [
      [0, "#c6ac78"],
      [1, "#725a30"],
    ]);
    g.fill(EAR());
    antlers(g, 0, "#b79c67", "#f1e4c3");
    g.fillStyle = "#2d200f";
    disc(g, 160, 32, 2.3, 2.7, -0.3);
    g.fill();
    disc(g, 179.6, 40, 3.3, 3, 0.4);
    g.fill();
    g.fillStyle = "#fffbf1";
    disc(g, 160.6, 31, 0.8);
    g.fill();
    disc(g, 179, 38.8, 0.9);
    g.fill();
  });

/** One part of a leg, hanging from its joint; the far pair is in shade. */
const paintLimb = (m, k, top, low, len, far, hoof) =>
  pic(40 * m, (len + 20) * m, 20 * m, 10 * m, k, (g) => {
    g.scale(m, m);
    g.beginPath();
    g.moveTo(-top, -3);
    g.bezierCurveTo(-top, len * 0.4, -low, len * 0.6, -low, len);
    g.arc(0, len, low, Math.PI, 0, true);
    g.bezierCurveTo(low, len * 0.6, top, len * 0.4, top, -3);
    g.arc(0, -3, top, 0, Math.PI, true);
    g.closePath();
    g.fillStyle = lin(g, -top, 0, top, 0, [
      [0, far ? "#765e32" : "#ae935d"],
      [0.5, far ? "#594522" : "#856c3d"],
      [1, far ? "#463418" : "#5f4a25"],
    ]);
    g.fill();
    if (!hoof) return;
    g.fillStyle = far ? "#c0a772" : "#ebdbb4";
    box(g, -low - 0.3, len - 9, low * 2 + 0.6, 7, 1.5);
    g.fill();
    g.fillStyle = far ? "#2a1e0e" : "#352712";
    g.fill(
      P(
        `M${-low - 0.8} ${len - 3}L${low + 0.6} ${len - 3}L${low + 3} ${len + 5}L${-low - 1.5} ${len + 5}Z`,
      ),
    );
  });

const BODY = once(
  "M24 30C28 60 32 93 62 97L166 97C196 97 216 80 219 52C221 35 214 23 202 23C193 23 189 31 193 37C198 45 197 55 185 61C170 68 142 63 122 63C97 63 86 58 80 40C75 24 60 10 41 11C28 12 22 20 24 30Z",
);
const RUNNER = once(
  "M12 127C60 130 140 130 190 127C222 125 242 106 238 86C235 72 219 74 220 86C221 93 228 94 231 89",
);

const paintSleigh = (m, k) =>
  pic(280 * m, 150 * m, 10 * m, 8 * m, k, (g) => {
    g.scale(m, m);
    g.lineCap = "round";
    // Struts and runners.
    for (const [c, w, dy] of [
      ["#564220", 6.5, 0.8],
      ["#bfa570", 4, 0],
      ["#f3e8c9", 1.1, -1],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.save();
      g.translate(0, dy);
      g.stroke(
        P(
          "M66 95C60 105 56 116 50 127M96 97C96 110 92 118 88 128M150 97C152 110 156 118 162 128M184 93C188 106 194 114 200 125",
        ),
      );
      g.stroke(RUNNER());
      g.restore();
    }
    // The body: ivory lacquer on wood, turning under towards the bottom.
    g.fillStyle = lin(g, 60, 8, 90, 100, [
      [0, "#fdf7ea"],
      [0.45, "#f1e4c3"],
      [0.8, "#cfb682"],
      [1, "#997e4b"],
    ]);
    g.fill(BODY());
    g.save();
    g.clip(BODY());
    g.fillStyle = lin(g, 150, 0, 224, 0, [
      [0, "rgba(81,62,30,0)"],
      [1, "rgba(81,62,30,.42)"],
    ]);
    g.fillRect(150, 0, 80, 110);
    grain(g, 14, 8, 210, 92, 420, "#735b3024", "#fffbf130");
    // The dark panel along its side, with a brass scroll and a snowflake at the end.
    g.fillStyle = lin(g, 0, 68, 0, 96, [
      [0, "#82683b"],
      [1, "#4c391b"],
    ]);
    const panel = P(
      "M44 70C48 84 54 89 66 89L164 89C184 89 200 82 206 66C192 74 176 74 160 73C130 71 80 74 44 70Z",
    );
    g.fill(panel);
    g.strokeStyle = "#dbc696";
    g.lineWidth = 1.4;
    g.stroke(panel);
    g.lineWidth = 1.5;
    g.stroke(
      P(
        "M62 80C74 74 82 87 94 81S114 75 126 81S146 87 158 80S176 76 186 78M94 81C98 76 104 76 104 80S98 83 97 80M126 81C130 86 136 86 136 82S130 78 129 82M158 80C162 75 168 76 167 80",
      ),
    );
    g.restore();
    g.strokeStyle = "#796034";
    g.lineWidth = 4;
    g.stroke(BODY());
    g.strokeStyle = lin(g, 20, 10, 220, 90, BRASS);
    g.lineWidth = 2.6;
    g.stroke(BODY());
    // A lantern on the dash, for the light ahead.
    g.fillStyle = rad(g, 216, 28, 0, 216, 28, 22, [
      [0, "rgba(243,232,202,.7)"],
      [1, "rgba(243,232,202,0)"],
    ]);
    g.fillRect(192, 4, 50, 50);
    g.fillStyle = "#f8f0da";
    box(g, 212, 23, 8, 10, 2);
    g.fill();
    g.strokeStyle = "#83693b";
    g.lineWidth = 1.8;
    g.stroke();
    g.stroke(P("M211 22L216 17L221 22M216 23L216 33"));
  });

const paintSack = (m, k) =>
  pic(110 * m, 110 * m, 55 * m, 100 * m, k, (g) => {
    g.scale(m, m);
    // Parcels looking out of the top.
    const parcel = (x, y, w, h, a, c0, c1, tie) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = lin(g, -w, -h, w, h, [
        [0, c0],
        [1, c1],
      ]);
      box(g, -w / 2, -h / 2, w, h, 1.5);
      g.fill();
      g.fillStyle = tie;
      g.fillRect(-w * 0.09, -h / 2, w * 0.18, h);
      g.fillRect(-w / 2, -h * 0.16, w, h * 0.16);
      g.restore();
    };
    parcel(-19, -76, 24, 26, -0.35, "#bda36e", "#7c6336", "#f4e8cb");
    parcel(18, -78, 22, 26, 0.3, "#9d824e", "#5b4623", "#e6d5ac");
    parcel(0, -82, 24, 24, -0.05, "#f5eace", "#c6ac78", "#896f40");
    const bag = P(
      "M-26 -66C-40 -58 -46 -30 -42 -8C-40 2 -20 4 0 4S40 2 42 -8C46 -32 38 -58 26 -66C14 -60 -14 -60 -26 -66Z",
    );
    g.fillStyle = rad(g, -14, -44, 4, 0, -30, 56, [
      [0, "#d4bc89"],
      [0.5, "#ac915b"],
      [1, "#69522a"],
    ]);
    g.fill(bag);
    g.save();
    g.clip(bag);
    g.lineWidth = 0.5;
    for (let i = -110; i < 60; i += 2.4) {
      g.strokeStyle = i % 4.8 ? "rgba(73,55,25,.2)" : "rgba(247,238,214,.16)";
      g.beginPath();
      g.moveTo(-50, i);
      g.lineTo(50, i + 30);
      g.moveTo(-50, i + 50);
      g.lineTo(50, i + 20);
      g.stroke();
    }
    g.strokeStyle = "rgba(69,51,23,.5)";
    g.lineWidth = 2;
    g.stroke(
      P(
        "M-18 -62C-22 -44 -30 -30 -30 -10M4 -61C6 -44 2 -30 6 -12M18 -62C24 -46 26 -30 26 -14",
      ),
    );
    g.restore();
    g.strokeStyle = "#e9d9b1";
    g.lineWidth = 2.4;
    g.stroke(P("M-28 -64C-14 -57 14 -57 28 -64"));
  });

const paintSanta = (m, k) =>
  pic(90 * m, 110 * m, 40 * m, 84 * m, k, (g) => {
    g.scale(m, m);
    const wool = (pts) => {
      for (const [x, y, r] of pts) {
        g.fillStyle = rad(g, x - r * 0.4, y - r * 0.5, 0, x, y, r, [
          [0, "#fffbf1"],
          [0.6, "#f4e9cc"],
          [1, "#d6bf8c"],
        ]);
        disc(g, x, y, r);
        g.fill();
      }
    };
    g.fillStyle = rad(g, -8, -28, 3, 0, -14, 40, [
      [0, "#a98d57"],
      [0.5, "#8a7041"],
      [1, "#453317"],
    ]);
    g.fill(P("M-22 14C-28 -10 -20 -38 0 -40C18 -40 24 -22 24 14Z"));
    wool([
      [6, -4, 3.6],
      [7, 2, 3.6],
      [7, 8, 3.6],
      [5, -10, 3.6],
    ]);
    // Head, beard, moustache.
    g.fillStyle = rad(g, 3, -53, 1, 6, -49, 12, [
      [0, "#ddc899"],
      [1, "#a98d57"],
    ]);
    disc(g, 6, -49, 11);
    g.fill();
    wool([
      [-4, -43, 5],
      [-2, -37, 6],
      [4, -34, 7],
      [10, -36, 6.4],
      [13, -41, 4.6],
      [8, -29, 5],
      [3, -40, 5],
      [10, -43, 3.6],
    ]);
    g.fillStyle = "#b29762";
    disc(g, 16.4, -47.4, 2.6, 2.3);
    g.fill();
    g.fillStyle = "#382a13";
    disc(g, 11, -51.4, 1.3);
    g.fill();
    g.fillStyle = lin(g, -8, -72, 12, -54, [
      [0, "#a98d57"],
      [1, "#70582e"],
    ]);
    g.fill(P("M-6 -56C-8 -70 4 -76 12 -68C16 -64 17 -60 17 -56Z"));
    wool([
      [-5, -56, 4],
      [0, -58, 4],
      [6, -58.6, 4],
      [12, -58, 4],
      [16.6, -56, 3.6],
    ]);
  });
/** The end of his cap, flying behind him. */
const paintCap = (m, k) =>
  pic(50 * m, 24 * m, 44 * m, 12 * m, k, (g) => {
    g.scale(m, m);
    g.fillStyle = lin(g, 0, -8, 0, 8, [
      [0, "#a98d57"],
      [1, "#70582e"],
    ]);
    g.fill(P("M4 -8C-10 -9 -24 -4 -34 -1L-34 2C-22 4 -8 8 2 9Z"));
    g.fillStyle = rad(g, -38, -2, 0, -36, 0, 6, [
      [0, "#fffbf1"],
      [1, "#dcc697"],
    ]);
    disc(g, -36, 0, 5.6);
    g.fill();
  });
const paintArm = (m, k) =>
  pic(50 * m, 30 * m, 8 * m, 12 * m, k, (g) => {
    g.scale(m, m);
    g.lineCap = "round";
    g.strokeStyle = "#70582e";
    g.lineWidth = 12;
    g.stroke(P("M0 1L24 4"));
    g.strokeStyle = "#9d824e";
    g.lineWidth = 8;
    g.stroke(P("M0 -1L23 2"));
    g.strokeStyle = "#f6ecd2";
    g.lineWidth = 5.5;
    g.stroke(P("M27 -2L26 9"));
    g.fillStyle = "#564220";
    disc(g, 33, 4, 5.4, 4.8);
    g.fill();
  });

/** A gilded sprig of fir, l long. */
function sprig(g, l, a) {
  g.save();
  g.rotate(a);
  g.lineCap = "round";
  for (const [c, w, o] of [
    ["#5d4722", 0.034, 0.012],
    ["#c9ae74", 0.02, 0],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = l * w;
    g.beginPath();
    g.moveTo(0, l * o);
    g.lineTo(l, l * o);
    for (let u = 0.12; u < 1; u += 0.055)
      for (const q of [-1, 1]) {
        g.moveTo(l * u, l * o);
        g.lineTo(l * (u + 0.13), l * (o + q * 0.2 * (1.1 - u)));
      }
    g.stroke();
  }
  g.restore();
}

/** The parcel: gold paper, ivory ribbon and a gilded sprig; its lid comes off. */
export function paintParcel(s, k) {
  const FRONT = [
      [0, "#ccb47f"],
      [0.6, "#a58954"],
      [1, "#7c6336"],
    ],
    SIDE = [
      [0, "#846a3c"],
      [1, "#503d1d"],
    ],
    dx = s * 0.24,
    dy = -s * 0.13;
  const face = (g, x, y, w, h, side, c) => {
    g.save();
    g.translate(x, y);
    if (side) g.transform(dx / w, dy / w, 0, 1, 0, 0);
    g.fillStyle = lin(g, 0, 0, side ? w : w * 0.5, h, c);
    g.fillRect(0, 0, w, h);
    grain(g, 0, 0, w, h, 240, "#503d1e30", "#f6ecd33a");
    // The ribbon round the middle.
    g.fillStyle = lin(g, w * 0.41, 0, w * 0.59, 0, [
      [0, side ? "#a78b55" : "#dac494"],
      [0.3, side ? "#dac493" : "#fdf7ea"],
      [0.65, side ? "#c8af7b" : "#efe1bc"],
      [1, side ? "#907645" : "#c5ab76"],
    ]);
    g.fillRect(w * 0.41, 0, w * 0.18, h);
    g.restore();
  };
  const top = (g, x, y, w, c) => {
    g.save();
    g.transform(1, 0, dx / dy, 1, x, y);
    g.fillStyle = lin(g, 0, dy, w, 0, c);
    g.fillRect(0, dy, w, -dy);
    g.restore();
  };
  const body = pic(s * 1.3, s * 1.1, s * 0.62, s * 0.3, k, (g) => {
    top(g, -s * 0.52, 0, s * 0.8, [
      [0, "#53401f"],
      [1, "#332511"],
    ]);
    face(g, -s * 0.52, 0, s * 0.8, s * 0.64, false, FRONT);
    face(g, s * 0.28, 0, s * 0.8, s * 0.64, true, SIDE);
    g.fillStyle = lin(g, 0, 0, 0, s * 0.14, [
      [0, "rgba(42,31,14,.55)"],
      [1, "rgba(42,31,14,0)"],
    ]);
    g.fillRect(-s * 0.52, 0, s * 0.8, s * 0.14);
  });
  const lid = pic(s * 1.4, s * 1.1, s * 0.66, s * 0.62, k, (g) => {
    top(g, -s * 0.56, -s * 0.06, s * 0.88, [
      [0, "#dac494"],
      [1, "#bea46f"],
    ]);
    face(g, -s * 0.56, -s * 0.06, s * 0.88, s * 0.18, false, FRONT);
    face(g, s * 0.32, -s * 0.06, s * 0.88, s * 0.18, true, SIDE);
    // The ribbon over the top, a sprig under the bow, and the bow.
    const x0 = -s * 0.12,
      x1 = x0 + dx;
    g.fillStyle = "#f3e7c8";
    g.beginPath();
    g.moveTo(x0 - s * 0.08, -s * 0.06);
    g.lineTo(x1 - s * 0.08, -s * 0.06 + dy);
    g.lineTo(x1 + s * 0.08, -s * 0.06 + dy);
    g.lineTo(x0 + s * 0.08, -s * 0.06);
    g.fill();
    g.save();
    g.translate(0, -s * 0.12);
    sprig(g, s * 0.42, -0.32);
    sprig(g, s * 0.38, Math.PI + 0.38);
    for (const q of [-1, 1]) {
      g.save();
      g.scale(q, 1);
      g.fillStyle = "#d8c290";
      g.fill(P(`M0 0L${s * 0.17} ${s * 0.16}L${s * 0.25} ${s * 0.08}Z`));
      g.fillStyle = lin(g, 0, -s * 0.3, s * 0.1, 0, [
        [0, "#fef9ee"],
        [0.6, "#ecddb7"],
        [1, "#c3a975"],
      ]);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(
        s * 0.06,
        -s * 0.28,
        s * 0.32,
        -s * 0.34,
        s * 0.3,
        -s * 0.12,
      );
      g.bezierCurveTo(s * 0.28, s * 0.02, s * 0.12, s * 0.03, 0, 0);
      g.fill();
      g.fillStyle = "rgba(109,85,44,.55)";
      g.beginPath();
      g.moveTo(s * 0.05, -s * 0.03);
      g.quadraticCurveTo(s * 0.2, -s * 0.23, s * 0.25, -s * 0.13);
      g.quadraticCurveTo(s * 0.23, -s * 0.03, s * 0.05, -s * 0.03);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#f7eed7";
    box(g, -s * 0.05, -s * 0.065, s * 0.1, s * 0.12, s * 0.035);
    g.fill();
    g.restore();
  });
  return { body, lid };
}

// The banner, in units.
export const BL = 250;
const BH = 96;
/**
 * Two deer, the sleigh and the banner, m pixels to a unit. label() gives the numbers that
 * pass over the cloth: say() writes the next. team() draws it all.
 */
export function sleighTeam(m, k, label) {
  const deer = paintDeer(m, k),
    sleigh = paintSleigh(m, k),
    sack = paintSack(m, k),
    santa = paintSanta(m, k),
    cap = paintCap(m, k),
    arm = paintArm(m, k);
  const limb = (far) => ({
    fore: [
      paintLimb(m, k, 8, 4.2, 25, far),
      paintLimb(m, k, 4, 2.7, 27, far, true),
    ],
    hind: [
      paintLimb(m, k, 12, 4.4, 28, far),
      paintLimb(m, k, 4.2, 2.8, 30, far, true),
    ],
  });
  const near = limb(false),
    far = limb(true);
  // The banner's cloth: painted flat, numbers and all, then hung in the wind.
  const linen = pic(BL * m, BH * m, 0, 0, k, (g) => {
    g.scale(m, m);
    g.fillStyle = "#f4e9cd";
    g.fill(P(`M0 0H${BL}V${BH}H0L26 ${BH / 2}Z`));
    grain(g, 0, 0, BL, BH, 900, "#856b3d20", "#fffbf150");
    g.strokeStyle = "#896f40";
    g.lineWidth = 3;
    g.stroke(P(`M8 6H${BL - 14}V${BH - 6}H8L32 ${BH / 2}Z`));
    g.strokeStyle = "#bfa570";
    g.lineWidth = 1;
    g.setLineDash([4, 3]);
    g.stroke(P(`M17 11H${BL - 19}V${BH - 11}H17L38 ${BH / 2}Z`));
  });
  const cloth = pic(BL * m, BH * m, 0, 0, k, () => {});
  const say = () => {
    const g = cloth.g;
    g.clearRect(0, 0, BL * m, BH * m);
    put(g, linen, 0, 0);
    g.fillStyle = "#3d2d14";
    g.font = `800 ${70 * m}px Manrope, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label(), BL * 0.54 * m, BH * 0.53 * m);
  };
  say();

  /** One leg: its two parts, from the phase of the gallop. */
  const leg = (g, set, kind, x, y, ph) => {
    const [up, low] = set[kind],
      fore = kind === "fore",
      s = Math.sin(ph),
      fold = Math.max(0, Math.cos(ph)) ** 1.3;
    g.save();
    g.translate(x * m, y * m);
    g.rotate(fore ? -0.12 - s * 0.85 : 0.28 - s * 0.78);
    put(g, up, 0, 0);
    g.translate(0, (fore ? 25 : 28) * m);
    g.rotate(fore ? fold * 1.55 + 0.1 : fold * 1.1 - 0.42);
    put(g, low, 0, 0);
    g.restore();
  };
  const runDeer = (g, ph) => {
    leg(g, far, "hind", 56, 86, ph + 0.6);
    leg(g, far, "fore", 126, 92, ph + 3.5);
    put(g, deer, 0, 0);
    leg(g, near, "hind", 52, 88, ph);
    leg(g, near, "fore", 122, 93, ph + 2.8);
  };

  /** The whole team, the sleigh's back at 0, heading right; way(x) is the line it follows. */
  const team = (g, t, way, banner) => {
    const at = (x) => {
      const y = way(x);
      return [x * m, y * m, Math.atan2(way(x + 40) - way(x - 40), 80)];
    };
    const [, sy, sa] = at(110),
      ph = (t / 1000) * TAU * 3.1;
    const pose = [0, 1].map((i) => {
      const x0 = 262 + i * 176,
        p = ph + i * 1.1,
        [, y, a] = at(x0 + 90);
      return {
        x0,
        p,
        y: y / m + Math.sin(p + 0.8) * 5 - 6,
        a: a + Math.sin(p) * 0.07,
      };
    });
    const on = (q, px, py) => {
      const X = px - 95,
        Y = py - 80;
      return [
        q.x0 + 95 + X * Math.cos(q.a) - Y * Math.sin(q.a),
        q.y + 40 + X * Math.sin(q.a) + Y * Math.cos(q.a),
      ];
    };
    const bob = Math.sin(ph * 0.5) * 2;
    const rope = (a, b, sag, w, col) => {
      g.strokeStyle = col;
      g.lineWidth = w * m;
      g.beginPath();
      g.moveTo(a[0] * m, a[1] * m);
      g.quadraticCurveTo(
        ((a[0] + b[0]) / 2) * m,
        ((a[1] + b[1]) / 2 + sag) * m,
        b[0] * m,
        b[1] * m,
      );
      g.stroke();
    };
    const inSleigh = (x, y) => {
      const X = x - 110,
        Y = y - 60,
        q = sy / m + bob;
      return [
        110 + X * Math.cos(sa) - Y * Math.sin(sa),
        q + X * Math.sin(sa) + Y * Math.cos(sa),
      ];
    };
    if (banner) {
      // Folds run back along the cloth, deeper towards its free end.
      const wave = (u) =>
          Math.sin(t / 62 + u * 8.5) * (2 + 10 * u) +
          Math.sin(t / 97 + u * 4) * 5 * u,
        lead = -52,
        yAt = (u) => way(lead - u * BL) + wave(u) - 34,
        n = 34,
        dw = (BL * m) / n;
      const top = inSleigh(26, 40),
        low = inSleigh(36, 84);
      rope(top, [lead + 2, yAt(0) + 4], 4, 1.4, "#e2cea2");
      rope(low, [lead + 2, yAt(0) + BH - 4], 6, 1.4, "#ccb37e");
      g.save();
      const edge = [];
      for (let i = 0; i <= n; i++)
        edge.push([lead * m - i * dw, yAt(i / n) * m]);
      g.fillStyle = lin(
        g,
        edge[0][0],
        0,
        edge[n][0],
        0,
        Array.from({ length: 18 }, (_, i) => {
          const u = i / 17,
            slope = (wave(u + 0.02) - wave(u - 0.02)) / 7;
          return [
            u,
            slope > 0
              ? `rgba(72,54,25,${Math.min(0.5, slope * 0.42)})`
              : `rgba(255,251,241,${Math.min(0.55, -slope * 0.4)})`,
          ];
        }),
      );
      const iw = cloth.cv.width / n;
      for (let i = 0; i < n; i++) {
        // Each strip leans with the cloth.
        const slope = (edge[i][1] - edge[i + 1][1]) / dw;
        g.save();
        g.transform(1, slope, 0, 1, edge[i][0], edge[i][1]);
        g.drawImage(
          cloth.cv,
          cloth.cv.width - (i + 1) * iw,
          0,
          iw,
          cloth.cv.height,
          -dw - 0.5,
          0,
          dw + 1,
          BH * m,
        );
        g.restore();
      }
      g.beginPath();
      edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      const tail = edge[n];
      g.lineTo(tail[0] + 26 * m, tail[1] + (BH * m) / 2);
      for (let i = n; i >= 0; i--) g.lineTo(edge[i][0], edge[i][1] + BH * m);
      g.fill();
      g.restore();
      // The spar it is laced to.
      const y0 = yAt(0);
      g.lineCap = "round";
      rope([lead, y0 - 5], [lead, y0 + BH + 5], 0, 6, "#634d27");
      rope([lead - 1, y0 - 4], [lead - 1, y0 + BH + 4], 0, 2, "#c6ac78");
    }
    // The harness runs behind the deer, the reins in front.
    const q0 = inSleigh(214, 70);
    for (const q of pose) rope(q0, on(q, 88, 86), 6 + bob, 2.2, "#4c3a1b");
    g.save();
    g.translate(110 * m, sy + bob * m);
    g.rotate(sa);
    g.translate(-110 * m, -60 * m);
    putAt(g, sack, 72 * m, 74 * m, { a: -0.14 + bob * 0.012 });
    put(g, santa, 126 * m, 62 * m + bob * 0.7 * m);
    putAt(g, cap, 124 * m, (-4 + bob * 0.7) * m, {
      a: 0.12 + Math.sin(t / 70) * 0.16,
      sy: 1,
    });
    put(g, sleigh, 0, 0);
    putAt(g, arm, 130 * m, (34 + bob * 0.7) * m, {
      a: 0.08 + Math.sin(ph * 0.5) * 0.1,
    });
    g.restore();
    for (const q of [pose[1], pose[0]]) {
      g.save();
      g.translate((q.x0 + 95) * m, (q.y + 40) * m);
      g.rotate(q.a);
      g.translate(-95 * m, -80 * m);
      runDeer(g, q.p);
      g.restore();
      rope(inSleigh(162, 38), on(q, 158, 48), 16 + bob * 2, 1.5, "#3e2e15");
    }
  };

  return { team, say };
}

/** The glittering snow: puff() throws a flake, drift() a few behind something flying. */
export function sleighSnow(m, H) {
  const fleck = pic(16, 16, 8, 8, 2, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 8, [
      [0, "#ffffff"],
      [0.3, "rgba(255,250,235,.9)"],
      [1, "rgba(255,244,214,0)"],
    ]);
    g.fillRect(-8, -8, 16, 16);
  });
  const glint = pic(40, 40, 20, 20, 2, (g) => {
    g.fillStyle = "#fff8e4";
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      g.rotate(TAU / 4);
      g.moveTo(0, -19);
      g.quadraticCurveTo(1.6, -1.6, 19, 0);
      g.quadraticCurveTo(1.6, 1.6, 0, 0);
    }
    g.fill();
  });
  // The snow they kick up, glittering.
  let snow = [];
  const throwSnow = (x, y, vx, vy, s, life) =>
    snow.push({
      x,
      y,
      vx,
      vy,
      s,
      life,
      age: 0,
      star: Math.random() < 0.14,
      a: rnd(0, 1),
      ph: rnd(0, TAU),
    });

  const drift = (n, x, y, s, vx) => {
    for (let i = 0; i < n; i++)
      throwSnow(
        x + rnd(-16, 16) * s,
        y + rnd(-9, 9) * s,
        vx * rnd(0.05, 0.32),
        rnd(-75, 90) * s,
        (1.4 + 5.6 * Math.random() ** 3) * s * m,
        rnd(420, 950),
      );
  };

  /** Bursts out of an opened parcel of size gs at x, y; n flakes. */
  const burst = (n, x, y, gs) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        v = rnd(1.04, 5.6) * gs;
      throwSnow(
        x + Math.cos(a) * gs * 0.3,
        y + Math.sin(a) * gs * 0.2,
        Math.cos(a) * v * 1.35,
        Math.sin(a) * v * 0.8 - gs * 0.5,
        pick([2, 3, 4, 6]) * m * rnd(0.8, 1.4),
        rnd(500, 1150),
      );
    }
  };
  const step = (g, dt, sec) => {
    for (const p of snow) {
      p.age += dt;
      p.vx *= Math.exp(-2 * sec);
      p.vy += H * 0.14 * sec;
      p.x += (p.vx + Math.sin(p.age / 130 + p.ph) * 14) * sec;
      p.y += p.vy * sec;
      const u = p.age / p.life,
        tw = 0.6 + 0.4 * Math.sin(p.age / 38 + p.ph);
      const o = (1 - u) * tw;
      if (p.star) putAt(g, glint, p.x, p.y, { a: p.a, sx: p.s / 9, o });
      else putAt(g, fleck, p.x, p.y, { sx: p.s / 5, o });
    }
    snow = snow.filter((p) => p.age < p.life);
  };
  return { drift, burst, step };
}

/** The light that comes out with a number; R is its reach. */
export const paintHalo = (R) =>
  pic(R * 2, R * 2, R, R, 0.5, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, R, [
      [0, "rgba(255,246,220,.75)"],
      [0.3, "rgba(255,240,205,.3)"],
      [1, "rgba(255,240,205,0)"],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
  });

/**
 * A parcel of size gs at x, y while it falls (q 0 to 1), turned by a, and as it opens at
 * `open`: its lid is thrown off and the rest drops away, in ms after that.
 */
export function drawParcel(g, parcel, gs, x, y, q, a, since, D) {
  const size = 0.26 + 0.74 * smooth(q),
    gone = span(since, 0, D * 0.17),
    squash = q === 1 ? Math.sin(Math.PI * span(since, 0, D * 0.05)) : 0;
  if (gone >= 1) return;
  const o = 1 - smooth(span(gone, 0.35, 1));
  putAt(g, parcel.body, x, y + gone ** 2 * gs * 1.75, {
    a: a + gone * 0.35,
    sx: size * (1 + squash * 0.1),
    sy: size * (1 - squash * 0.14),
    o,
  });
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const up = easeOut(gone);
  putAt(g, parcel.lid, -up * gs * 1.42, -up * gs * 1.5 + gone ** 2 * gs, {
    a: -gone * 2.6,
    sx: size,
    o,
  });
  g.restore();
}
/** Its number comes out: small and low at first, past its size, and still. */
export function riseNumber(el, since, gs, D) {
  const r = span(since, 0, D * 0.115);
  el.style.opacity = clamp(r * 4, 0, 1);
  el.style.transform =
    r < 1
      ? `translateY(${(1 - easeInOut(r)) * gs * 0.3}px) scale(${0.25 + 0.75 * easeBack(r)})`
      : "none";
}
export const NUMBER_LOOK = `color:${CREAM};opacity:0;text-shadow:0 .02em 0 #cdb98c,0 .05em .12em #04161ecc`;

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const m = Math.min(W / 1180, H / 660),
    CX = W / 2,
    CY = H * 0.53;
  const { team, say } = sleighTeam(m, k, c.label),
    snow = sleighSnow(m, H),
    halo = paintHalo(H * 0.4);
  const gs = H * 0.24,
    parcel = paintParcel(gs, k);

  const back = live();
  const num = number(c, root, CX, H * 0.5, c.fit(W * 0.6), NUMBER_LOOK);
  c.final(num);

  const FAR = 0.5,
    OUT = D * 0.47,
    BACK = D * 0.41,
    AWAY = D * 0.8,
    DROP = D * 0.575,
    OPEN = D * 0.755;
  const LONG = (52 + BL + 470) * m;
  let said = 0,
    burst = false;
  // Where the small sleigh is when it lets go: just past the middle.
  const from = { x: CX + W * 0.05, y: H * 0.285 };

  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    const g = back.g;
    if (t - said > 75 && t < OUT) {
      said = t;
      say();
    }
    snow.step(g, dt, sec);

    // First pass: in fast, easy past the middle so the banner is seen, and away.
    if (t < OUT) {
      const q = t / OUT,
        x = lin1(q) * (W + LONG) - LONG + (52 + BL) * m,
        way = (u) =>
          (H * 0.43) / m + Math.sin(((x + u * m) / W) * TAU * 0.82 + 0.5) * 30;
      g.save();
      g.translate(x, 0);
      team(g, t, way, true);
      g.restore();
      snow.drift(5, x + 20 * m, (way(20) + 62) * m, 1, -W);
      if (t % 2 < 1.2) snow.drift(1, x + 330 * m, (way(330) + 60) * m, 0.8, -W);
    }
    // Back again, small and far off, the other way.
    if (t > BACK && t < AWAY) {
      const q = span(t, BACK, AWAY),
        s = FAR,
        x = W + 40 * m - q * (W + 700 * m * s),
        y = H * 0.29 - Math.sin(q * Math.PI) * H * 0.035;
      g.save();
      g.translate(x + 480 * m * s, y);
      g.scale(-s, s);
      team(g, t, (u) => Math.sin(u / 130 + q * 5) * 7, false);
      g.restore();
      snow.drift(2, x + 470 * m * s, y + 34 * m * s, 0.55, W * 0.6);
    }

    // The parcel falls towards us, turning, and checks itself before it opens.
    if (t > DROP && t < D + 300) {
      const q = span(t, DROP, OPEN),
        x = from.x + (CX - from.x) * easeOut(q),
        y = from.y + (CY - from.y) * q ** 1.7;
      drawParcel(
        g,
        parcel,
        gs,
        x,
        y,
        q,
        (1 - q) * -5.2 * (1 - 0.25 * q),
        t - OPEN,
        D,
      );
      if (q > 0.05 && q < 1)
        snow.drift(1, x, y - gs * (0.08 + 0.22 * smooth(q)), 0.7, 0);
    }
    if (t > OPEN) {
      const q = span(t, OPEN, OPEN + D * 0.22);
      putAt(g, halo, CX, H * 0.5, {
        sx: 0.35 + 0.65 * easeOut(q),
        o: Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)) * 0.6,
      });
      if (!burst) {
        burst = true;
        snow.burst(90, CX, CY, gs);
      }
      riseNumber(num, t - OPEN, gs, D);
    }
  });
}
/** Distance along the first pass: slowest in the middle. */
export const lin1 = (q) => q + 0.085 * Math.sin(q * TAU);
