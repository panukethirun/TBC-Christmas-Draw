// The sky behind the whale of stars, and the hill it begins on: mountains and woods in the snow,
// and four children looking up. All of it stands still and is painted once, in the space of the picture, 1672 x 941, on a stage of any width: what lies at
// the sides goes on past the edges.
import { TAU } from "../paintKit.js";
import { lerp, lin, poly, rad } from "./kit.js";
import { dice, star, through } from "./starWhaleArt.js";

const glow = (g, x, y, R, rgb, o) => {
  g.fillStyle = rad(g, x, y, 0, x, y, R, [
    [0, `rgba(${rgb},${o})`],
    [0.4, `rgba(${rgb},${o * 0.35})`],
    [1, `rgba(${rgb},0)`],
  ]);
  g.fillRect(x - R, y - R, R * 2, R * 2);
};

/** How far the sky goes on above the picture, for when we rise. */
export const SKY_TOP = -270;
/** The Milky Way, from the lower left to the upper right. */
function milkyWay(g, x0, x1, r) {
  const mid = (x) => 330 - (x - 836) * 0.34 + Math.sin(x / 260) * 26,
    at = (spread) => {
      const x = r(x0, x1),
        d = (r() + r() + r() - 1.5) * spread;
      return [x + d * 0.32, mid(x) + d];
    };
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 150; i++) {
    const [x, y] = at(150);
    glow(g, x, y, r(60, 170), ["70,110,240", "110,90,235", "60,150,235"][i % 3], r(0.03, 0.075));
  }
  for (let i = 0; i < 60; i++) glow(g, ...at(46), r(26, 74), i % 4 ? "170,196,255" : "214,170,255", r(0.04, 0.1));
  g.restore();
  // Dark dust along its middle.
  for (let i = 0; i < 46; i++) glow(g, ...at(40), r(18, 52), "5,14,66", r(0.1, 0.26));
  for (let i = 0; i < (x1 - x0) * 1.5; i++) {
    const [x, y] = at(170);
    g.fillStyle = `rgba(${r() < 0.6 ? "255,255,255" : "176,206,255"},${r(0.2, 0.8)})`;
    g.fillRect(x, y, r(0.6, 1.5), r(0.6, 1.5));
  }
}

/** The sky from x0 to x1, with its stars and a few clouds. */
export function paintSky(g, x0, x1) {
  const r = dice(21),
    w = x1 - x0;
  g.fillStyle = lin(g, 0, SKY_TOP, 0, 700, [
    [0, "#020728"],
    [0.26, "#030b3a"],
    [0.55, "#07195f"],
    [0.82, "#123a99"],
    [1, "#3a76d2"],
  ]);
  g.fillRect(x0, SKY_TOP, w, 941 - SKY_TOP);
  glow(g, 850, 650, 620, "70,140,235", 0.35);
  for (let i = 0; i < 26; i++) glow(g, r(x0, x1), r(SKY_TOP, 420), r(90, 260), i % 3 ? "28,64,190" : "74,48,190", r(0.1, 0.26));
  milkyWay(g, x0, x1, r);
  for (let i = 0; i < w; i++) {
    const y = SKY_TOP + r() ** 1.3 * (660 - SKY_TOP);
    g.fillStyle = `rgba(${r() < 0.7 ? "255,255,255" : "160,200,255"},${r(0.25, 0.95) * (1 - Math.max(0, y) / 900)})`;
    g.beginPath();
    g.arc(r(x0, x1), y, r(0.4, 1.35), 0, TAU);
    g.fill();
  }
  for (let i = 0; i < w / 36; i++) star(g, r(x0, x1), r(SKY_TOP, 560), r(1.5, 2.9), r(0.6, 1));
  // Low clouds: long soft wisps.
  for (const [x, y, s] of [[70, 372, 1], [1590, 420, 1.3], [330, 616, 1.1], [1430, 610, 1], [-260, 430, 1.4], [1960, 330, 1.2]])
    for (let i = 0; i < 16; i++) {
      const R = r(26, 60) * s;
      g.save();
      g.translate(x + r(-90, 90) * s, y + r(-9, 9) * s);
      g.scale(1.9, 0.26);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, R, [[0, "rgba(110,158,240,.16)"], [1, "rgba(110,158,240,0)"]]);
      g.fillRect(-R, -R, R * 2, R * 2);
      g.restore();
    }
}

/** A snowy mountain: its lit side, its shaded side, and ribs of rock running down from the top. */
function mountain(g, x, y, w, h, r, far) {
  const pts = [[x, y]],
    left = [],
    right = [];
  for (let i = 1; i <= 7; i++) {
    const q = i / 7;
    left.unshift([x - w * q * r(0.88, 1.08), y + h * q ** 0.86 * r(0.94, 1.05)]);
    right.push([x + w * q * r(0.88, 1.08), y + h * q ** 0.86 * r(0.94, 1.05)]);
  }
  const all = [...left, ...pts, ...right];
  g.save();
  poly(g, all);
  g.fillStyle = lin(g, 0, y, 0, y + h, [
    [0, far ? "#7da9ec" : "#a9c9fb"],
    [0.5, far ? "#4f82d4" : "#6596e4"],
    [1, "#3a6fca"],
  ]);
  g.fill();
  g.clip();
  // The side away from the light.
  g.fillStyle = far ? "rgba(26,62,160,.6)" : "rgba(20,50,146,.72)";
  const ridge = [[x, y]];
  for (let i = 1; i <= 8; i++) ridge.push([x + w * (0.07 * i + (i % 2 ? 0.07 : -0.05)) * r(0.7, 1.2), y + (h * i) / 8]);
  poly(g, [...ridge, [x + w * 1.3, y + h], [x + w * 1.3, y]]);
  g.fill();
  // Ribs: dark on the light side, light on the dark one.
  for (let i = 0; i < 60; i++) {
    const q = r(0.1, 0.92),
      side = i % 2 ? 1 : -1,
      X = x + side * w * q * r(0.05, 0.85),
      Y = y + h * q,
      l = h * r(0.07, 0.24),
      lean = side * r(0.35, 0.95);
    g.fillStyle = side < 0 ? `rgba(28,64,160,${r(0.3, 0.62)})` : `rgba(140,182,248,${r(0.25, 0.6)})`;
    poly(g, [[X, Y], [X + lean * l * 0.45, Y + l * 0.4], [X + lean * l * 1.15, Y + l], [X + lean * l * 0.5, Y + l * 0.72], [X + lean * l * 0.16, Y + l * 0.42]]);
    g.fill();
  }
  g.restore();
}

/** A row of fir tops along points [x, y], filled down to `foot`. */
function forest(g, pts, foot, c, r, size) {
  g.fillStyle = c;
  for (let i = 0; i < pts.length - 1; i++) {
    const [[a, b], [e, f]] = [pts[i], pts[i + 1]];
    g.beginPath();
    g.moveTo(a, foot);
    g.lineTo(a, b);
    for (let x = a; x < e; ) {
      const w = size * r(0.32, 0.6),
        y = lerp(b, f, (x - a) / (e - a)),
        h = size * r(0.7, 1.7);
      g.lineTo(x, y);
      g.lineTo(x + w * 0.32, y - h * 0.45);
      g.lineTo(x + w * 0.24, y - h * 0.45);
      g.lineTo(x + w * 0.5, y - h);
      g.lineTo(x + w * 0.76, y - h * 0.45);
      g.lineTo(x + w * 0.68, y - h * 0.45);
      g.lineTo(x + w, y);
      x += w;
    }
    g.lineTo(e, f);
    g.lineTo(e, foot);
    g.fill();
  }
}
const hill = (g, pts, fill) => {
  g.beginPath();
  through(g, pts);
  g.lineTo(pts.at(-1)[0], 960);
  g.lineTo(pts[0][0], 960);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
};

/** A fir under snow, x at its foot; `near` is one in front, with thick pads of snow. */
function fir(g, x, y, h, r, near = 0) {
  const w = h * (near ? 0.36 : 0.29),
    n = near ? 7 : 6;
  g.fillStyle = "#0a1a56";
  g.fillRect(x - h * 0.015, y - h * 0.1, h * 0.03, h * 0.1);
  for (let i = n - 1; i >= 0; i--) {
    const q = (i + 1) / n,
      top = y - h + h * 0.86 * (i / n) ** 1.05,
      low = y - h + h * 0.93 * q,
      W = w * q ** 0.92,
      m = 6 + i;
    // The needles hang in points.
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x + W * 0.35, lerp(top, low, 0.62), x + W, low);
    for (let j = 1; j <= m; j++) {
      const X = x + W - (2 * W * j) / m;
      g.lineTo(X + W / m, low - h * 0.026 + r(0, 0.012) * h);
      g.lineTo(X, low + h * r(0, 0.02) - (Math.abs(X - x) < W * 0.5 ? -h * 0.012 : 0));
    }
    g.quadraticCurveTo(x - W * 0.35, lerp(top, low, 0.62), x, top);
    g.fillStyle = lin(g, x - W, 0, x + W, 0, [
      [0, near ? "#122c7c" : "#1b3f96"],
      [0.5, near ? "#0c2068" : "#143381"],
      [1, near ? "#08164e" : "#0f2a70"],
    ]);
    g.fill();
    // Snow lies on it in one thick pad that hangs over the edge in lobes.
    const d = low - top,
      k = near ? 7 : 5,
      edge = (q) => top + d * (0.5 + 0.46 * Math.abs(q) ** 0.8);
    g.beginPath();
    g.moveTo(x, top - d * 0.02);
    g.quadraticCurveTo(x + W * 0.38, lerp(top, low, 0.5), x + W * 0.97, low - d * 0.1);
    g.quadraticCurveTo(x + W * 1.07, low + d * 0.02, x + W * 0.94, edge(0.94) + d * 0.08);
    for (let j = 0; j < k; j++) {
      const a = 0.94 - (1.88 * j) / k,
        b = a - 1.88 / k,
        m = (a + b) / 2;
      g.bezierCurveTo(x + W * (a - 0.04), edge(m) + d * r(0.16, 0.34), x + W * (b + 0.1), edge(m) + d * r(0.1, 0.3), x + W * b, edge(b) - d * r(0.02, 0.16) * (j < k - 1 ? 1 : -0.5));
    }
    g.quadraticCurveTo(x - W * 1.07, low + d * 0.02, x - W * 0.97, low - d * 0.1);
    g.quadraticCurveTo(x - W * 0.38, lerp(top, low, 0.5), x, top - d * 0.02);
    g.fillStyle = lin(g, x - W * 0.8, top, x + W * 0.55, low + d * 0.3, near
      ? [[0, "#f4f8ff"], [0.4, "#c3d8fd"], [0.75, "#7fa4ec"], [1, "#4d77cf"]]
      : [[0, "#cfe1ff"], [0.45, "#94b8f3"], [1, "#4a78ca"]]);
    g.fill();
  }
}

/** The mountains, the woods and the snow before them. */
function paintValley(g, x0, x1) {
  const r = dice(5);
  for (const [x, y, w, h, far] of [
    [790, 662, 210, 90, 1], [1010, 664, 190, 86, 1], [70, 640, 260, 130, 1], [-260, 600, 300, 170, 1], [1940, 580, 320, 190, 1],
    [470, 640, 190, 110, 1], [1250, 612, 175, 130], [1544, 554, 235, 190], [1436, 596, 200, 150], [582, 614, 190, 130],
  ])
    mountain(g, x, y, w, h, r, far);
  // Mist in front of their feet.
  g.fillStyle = lin(g, 0, 660, 0, 775, [[0, "rgba(96,152,232,0)"], [1, "rgba(92,146,228,.92)"]]);
  g.fillRect(x0, 660, x1 - x0, 300);
  const W = (pts) => [[x0 - 20, pts[0][1] - 10], ...pts, [x1 + 20, pts.at(-1)[1] - 14]];
  forest(g, W([[430, 668], [560, 686], [700, 706], [860, 716], [1000, 722], [1160, 716], [1300, 696], [1480, 680], [1600, 664]]), 760, "#2a59b4", r, 12);
  g.fillStyle = lin(g, 0, 690, 0, 780, [[0, "rgba(104,158,236,0)"], [1, "rgba(104,158,236,.7)"]]);
  g.fillRect(x0, 690, x1 - x0, 270);
  forest(g, W([[360, 730], [520, 744], [660, 754], [800, 744], [980, 738], [1100, 734], [1240, 726], [1400, 716], [1560, 700]]), 790, "#17398f", r, 17);
  const snow = (a, b, y, h) => lin(g, 0, y, 0, y + h, [[0, a], [1, b]]);
  hill(g, W([[380, 772], [560, 766], [760, 758], [920, 752], [1100, 760], [1300, 756], [1480, 740], [1660, 722]]), snow("#8db4f3", "#4f82d6", 730, 130));
  for (const [x, y, h] of [[672, 806, 60], [760, 802, 48], [1306, 776, 56], [1478, 756, 50], [1450, 772, 44], [560, 812, 70], [1180, 768, 36]]) fir(g, x, y, h, r);
  hill(g, W([[420, 838], [640, 846], [800, 832], [1010, 822], [1300, 812], [1480, 790], [1660, 760]]), snow("#8fb6f5", "#3e70c8", 790, 150));
}

/* ---------- in front ---------- */

const NIGHT = "#0c1a5c",
  EDGE = "rgba(178,212,255,.95)";
/** A dark figure with the light of the sky along the side that faces it. */
function dark(g, pts, fill = NIGHT, rim = 1) {
  const p = new Path2D();
  through(p, pts, true);
  g.fillStyle = fill;
  g.fill(p);
  if (!rim) return;
  g.save();
  g.clip(p);
  g.translate(-2.3, 1.5);
  g.strokeStyle = EDGE;
  g.lineWidth = 2.1 * rim;
  g.globalAlpha = 0.95;
  // Only what the shift leaves inside shows: the upper right edge.
  g.shadowColor = "rgba(120,180,255,.9)";
  g.shadowBlur = 7;
  const q = new Path2D();
  q.rect(-500, -500, 3000, 3000);
  q.addPath(p);
  g.fillStyle = EDGE;
  g.fill(q, "evenodd");
  g.restore();
}
const blob = (x, y, rx, ry = rx, n = 10, rough = 0, r) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      q = 1 + (rough ? r(-rough, rough) : 0);
    return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q];
  });

/** Four children looking up, in the space of the picture. */
function paintChildren(g) {
  const r = dice(3),
    SCARF = "#33479c",
    COAT = "#101f66",
    skin = "#5a6cb8";
  // The tall one with a scarf in the wind.
  dark(g, [[164, 706], [186, 706], [183, 742], [178, 764], [163, 764], [160, 742]], "#0a164e");
  dark(g, [[184, 706], [210, 704], [206, 740], [203, 770], [184, 770], [184, 740]], "#0a164e");
  dark(g, [[148, 762], [172, 764], [170, 780], [172, 789], [146, 787]], "#080f3c");
  dark(g, [[179, 767], [203, 768], [203, 782], [212, 794], [178, 793]], "#080f3c");
  dark(g, [[176, 624], [212, 620], [219, 640], [219, 676], [216, 688], [206, 704], [176, 706], [152, 700], [155, 670], [164, 645]], COAT);
  dark(g, [[203, 690], [215, 690], [214, 704], [205, 706]], skin);
  dark(g, [[172, 618], [130, 622], [84, 637, 1], [100, 657, 1], [140, 640], [178, 630]], SCARF);
  dark(g, [[180, 622], [150, 640], [104, 664, 1], [124, 681, 1], [152, 656], [196, 632]], SCARF);
  dark(g, [[202, 562], [220, 562], [224, 582], [223, 594], [219, 604], [205, 608], [190, 590]], skin);
  dark(g, [[168, 600], [165, 580], [172, 563], [190, 556], [210, 558], [222, 570], [223, 580], [208, 590], [196, 602], [182, 605]], "#14236e");
  dark(g, blob(165, 565, 12, 12, 13, 0.09, r), "#24367f");
  dark(g, [[170, 606], [196, 604], [219, 608], [221, 620], [200, 626], [172, 622]], SCARF);
  // The one with ear muffs.
  dark(g, [[232, 752], [248, 752], [244, 782], [230, 782]], "#0a164e");
  dark(g, [[254, 752], [270, 752], [268, 784], [255, 784]], "#0a164e");
  dark(g, [[226, 777], [247, 779], [246, 802], [226, 800]], "#080f3c");
  dark(g, [[251, 779], [271, 780], [271, 796], [277, 806], [251, 805]], "#080f3c");
  dark(g, [[236, 654], [270, 645], [285, 652], [292, 690], [298, 710], [289, 718], [291, 750], [262, 755], [232, 752], [212, 744], [224, 706], [222, 690]], COAT);
  dark(g, [[287, 716], [298, 716], [297, 729], [288, 730]], skin);
  dark(g, [[268, 598], [282, 604], [284, 616], [280, 630], [266, 630]], skin);
  dark(g, [[240, 604], [252, 592], [268, 591], [281, 598], [280, 610], [270, 628], [270, 644], [232, 646], [225, 626], [236, 618]], "#121d60");
  for (let i = 0; i < 13; i++) {
    const q = i / 12;
    dark(g, blob(lerp(227, 287, q), 648 + Math.sin(q * Math.PI) * 7 - q * 5, 6.4, 6, 9, 0.12, r), "#8ea9e8", i > 10 ? 1 : 0);
  }
  dark(g, blob(274, 619, 10.5, 11, 12, 0.04, r), "#9db6f0");
  g.strokeStyle = "#9db6f0";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(256, 612, 20, -1.5, -0.25);
  g.stroke();
  // Two of them sitting.
  dark(g, [[312, 730], [340, 726], [366, 734], [377, 762], [376, 800], [368, 822], [320, 816], [290, 806], [284, 778], [300, 750]], COAT);
  dark(g, [[352, 682], [368, 686], [370, 704], [364, 716], [350, 716]], skin);
  dark(g, [[316, 708], [314, 690], [324, 674], [344, 669], [362, 676], [368, 688], [358, 702], [336, 714], [320, 712]], "#1a2b78");
  dark(g, [[320, 704], [344, 700], [362, 682], [368, 690], [356, 706], [330, 716]], "#3a50a6");
  dark(g, blob(315, 675, 12, 11.5, 13, 0.09, r), "#3a50a6");
  dark(g, [[312, 716], [340, 716], [368, 720], [370, 732], [344, 738], [312, 734]], SCARF);
  dark(g, [[438, 806], [452, 800], [470, 806], [474, 818], [468, 834], [470, 840], [444, 838], [424, 834]], "#0a164e");
  dark(g, [[388, 750], [420, 746], [436, 752], [444, 776], [446, 800], [440, 826], [420, 834], [372, 824], [372, 792], [378, 764]], "#0e1b5e");
  dark(g, [[430, 756], [440, 764], [450, 782], [466, 788], [469, 797], [452, 803], [434, 796], [426, 776]], "#13226c");
  dark(g, [[424, 712], [436, 716], [438, 728], [432, 738], [418, 740]], skin);
  dark(g, [[390, 726], [390, 710], [400, 700], [416, 697], [432, 702], [436, 714], [426, 722], [424, 736], [400, 738], [388, 730, 1]], "#101a5a");
  dark(g, [[392, 742], [416, 738], [438, 742], [438, 752], [412, 758], [390, 752]], "#4a61b6");
  dark(g, [[394, 752], [410, 756], [386, 776], [366, 792, 1], [355, 782, 1], [380, 768]], "#4a61b6");
  dark(g, [[404, 756], [420, 754], [412, 780], [404, 806, 1], [385, 800, 1], [396, 778]], "#4a61b6");
  // Sleeves and seams.
  g.strokeStyle = "rgba(4,10,52,.75)";
  g.lineWidth = 1.7;
  g.lineCap = "round";
  g.beginPath();
  for (const p of [
    [[203, 634], [196, 656], [203, 694]], [[164, 648], [166, 668], [157, 684]], [[153, 694], [180, 700], [204, 697]],
    [[270, 664], [272, 690], [282, 712]], [[238, 666], [232, 690], [226, 712]], [[214, 738], [250, 749], [290, 743]],
    [[352, 742], [354, 770], [366, 800]], [[302, 756], [304, 776], [294, 796]], [[290, 796], [330, 808], [372, 802]],
    [[380, 792], [396, 812], [432, 822]],
  ])
    through(g, p);
  g.stroke();
}

/** The hill with the children, for the telescope to stand on, under the sky. */
export function paintYard(g, x0, x1) {
  const r = dice(11);
  g.save();
  g.translate(0, 60);
  paintSky(g, x0, x1);
  g.restore();
  paintValley(g, x0, x1);
  // At the right, going out of the picture.
  fir(g, 1290, 960, 100, r);
  fir(g, 1366, 960, 122, r, 1);
  fir(g, 1444, 965, 176, r, 1);
  fir(g, 1540, 1000, 350, r, 1);
  fir(g, 1690, 1080, 620, r, 1);
  if (x1 > 1720) fir(g, x1 + 10, 1090, 760, r, 1);
  // At the left, behind the hill.
  fir(g, 40, 850, 440, r, 1);
  if (x0 < -60) fir(g, x0 + 10, 900, 600, r, 1);
  const top = [[x0 - 20, 736], [-60, 744], [60, 756], [160, 778], [280, 804], [400, 830], [540, 848], [760, 858], [980, 860], [1220, 850], [1460, 826], [x1 + 20, 800]];
  hill(g, top, lin(g, 100, 740, 0, 960, [[0, "#a9c8fc"], [0.25, "#6f9ce9"], [1, "#2a56b4"]]));
  g.save();
  g.beginPath();
  through(g, top);
  g.lineTo(x1 + 20, 1000);
  g.lineTo(x0 - 20, 1000);
  g.clip();
  // Its shadows, the shine along the top, and glints.
  g.fillStyle = "rgba(28,72,176,.4)";
  for (const [x, y, w, h] of [[330, 868, 210, 15], [120, 852, 150, 11], [480, 918, 170, 13], [60, 905, 170, 17], [260, 922, 150, 11], [-200, 850, 170, 16]]) {
    g.beginPath();
    through(g, [[x - w, y - h * 1.4], [x - w * 0.3, y - h], [x + w, y + h * 1.6], [x + w * 0.2, y + h], [x - w * 0.6, y + h * 0.4]], true);
    g.fill();
  }
  g.strokeStyle = "rgba(236,245,255,.95)";
  g.shadowColor = "rgba(190,220,255,1)";
  g.shadowBlur = 12;
  g.lineWidth = 6;
  g.beginPath();
  through(g, top);
  g.stroke();
  g.shadowBlur = 0;
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,255,255,${r(0.3, 0.95)})`;
    g.beginPath();
    g.arc(r(x0, x1), r(770, 941), r(0.5, 1.5), 0, TAU);
    g.fill();
  }
  // Long shadows of the children, away from the whale.
  g.fillStyle = "rgba(16,44,140,.42)";
  for (const [x, y, w] of [[160, 792, 74], [240, 806, 70], [325, 822, 76], [415, 840, 76]]) {
    g.beginPath();
    through(g, [[x + 22, y], [x - 8, y - 4], [x - w, y + 8], [x - w * 1.5, y + 17], [x - w * 0.6, y + 14], [x + 14, y + 8]], true);
    g.fill();
  }
  g.restore();
  paintChildren(g);
  paintTwigs(g, 44, 900, 1.05);
}

/** Bare twigs with snow on them, in the corner; they stand before everything. */
function paintTwigs(g, x, y, s) {
  const r = dice(17);
  const twig = (a, b, ang, len, w, deep) => {
    const X = a + Math.cos(ang) * len,
      Y = b + Math.sin(ang) * len;
    g.strokeStyle = "#0b1a5a";
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo((a + X) / 2 + r(-6, 6), (b + Y) / 2, X, Y);
    g.stroke();
    // Snow along the upper side, not on the stems.
    g.strokeStyle = deep > 1 ? "rgba(219,232,255,0)" : "#dbe8ff";
    g.lineWidth = w * 0.5;
    g.beginPath();
    g.moveTo(lerp(a, X, 0.25), lerp(b, Y, 0.25) - w * 0.4);
    g.lineTo(lerp(a, X, 0.95), lerp(b, Y, 0.95) - w * 0.4);
    g.stroke();
    if (deep) {
      for (const m of [-0.55, 0.5]) twig(lerp(a, X, r(0.5, 0.95)), lerp(b, Y, r(0.55, 0.95)), ang + m * r(0.7, 1.3), len * r(0.5, 0.75), w * 0.66, deep - 1);
      return;
    }
    dark(g, blob(X, Y - 2, 7, 6, 9, 0.16, r), "#cfe0ff", 0);
  };
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  twig(0, 40, -1.45, 92, 8, 3);
  twig(60, 50, -1.05, 74, 6, 2);
  twig(-50, 40, -1.9, 70, 6, 2);
  g.restore();
}
