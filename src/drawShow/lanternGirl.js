// The girl in the flowered boat of the sky-lantern scene (lanternNight.js). She holds a paper
// lantern, lifts it over her head, lets it go, and looks up after it with her hands in her lap.
//
// All of it is drawn here as flat shapes in a few colours, in units of its own: the picture is
// 1672 x 941, the boat's middle is at x = MID and the water reaches it at y = WATER. Her arms
// are jointed and follow the hands, her head leans back, and her hair stirs.
import {
  about,
  blossom,
  elbow,
  fill,
  leaf,
  lerp,
  line,
  mid,
  PINK,
  ribbon,
  ROSE,
  through,
  vine,
} from "./lanternKit.js";
import { sheet, TAU } from "./paintKit.js";

export const MID = 812,
  WATER = 872,
  // Where the middle of the lantern's foot is, across.
  HELD_X = 921;
// The part of the drawing that is used, [x0, y0, x1, y1].
const VIEW = [50, 60, 1590, 900];

const C = {
  skin: "#fcc49b",
  skinLow: "#ea9c76",
  skinDeep: "#cf7a5e",
  hair: "#d8933c",
  hairLit: "#efb75c",
  hairTip: "#fbd68b",
  hairLow: "#ad6826",
  hairDark: "#74401f",
  rose: "#c0506f",
  roseLit: "#d86f88",
  roseLow: "#9a3a5c",
  roseDark: "#6f2749",
  veil: "#d98397",
  veilLit: "#eaa5aa",
  veilLow: "#b9627c",
  gold: "#f4d08f",
  cream: "#fbe3c0",
  wood: "#a4643f",
  woodLit: "#cf9562",
  woodLow: "#74402f",
  woodDark: "#48283a",
  paint: "#cbb0a4",
  paintLow: "#a98a8e",
  blue: "#5c6688",
  leaf: "#6f7a3f",
  leafLow: "#4a5a3a",
  ink: "#3a1d1c",
  brow: "#80492c",
  cushion: "#8d3b62",
  cushionLit: "#a9517a",
};
const WHITE = ["#fdeee6", "#f3c9c4", "#f2b95a"];

/* ---------- the boat ---------- */

const RAIL =
  "M150,566C176,650 214,694 330,716C470,738 640,742 780,736C960,728 1120,694 1250,642C1340,606 1396,562 1420,486";
const FAR_RAIL = "M196,560C300,590 420,612 600,622L900,626C1080,618 1240,574 1340,528C1384,506 1408,494 1420,470";

function boatBack(g) {
  // Its inside, and the rail beyond.
  fill(g, C.woodDark, `${FAR_RAIL}L1420,486C1396,562 1340,606 1250,642C1120,694 960,728 780,736C640,742 470,738 330,716C214,694 176,650 150,566Z`);
  fill(g, "#5d3440", "M196,566C300,600 420,622 600,632L600,664C420,652 270,630 186,604ZM900,636C1080,628 1250,584 1350,536L1366,560C1250,620 1080,662 900,668Z");
  line(g, C.wood, 15, FAR_RAIL);
  line(g, C.woodLit, 4, "M196,554C300,584 420,606 600,616L900,620C1080,612 1240,568 1340,522C1384,500 1408,488 1418,466");
  // Two cushions.
  fill(g, C.cushion, "M214,598C280,590 360,600 418,612C436,640 452,676 466,706C390,712 300,708 246,694C232,664 220,630 214,598Z");
  fill(g, C.cushionLit, "M214,598C280,590 360,600 418,612C424,622 430,634 436,646C370,626 290,618 222,628Z");
  vine(g, [[244, 632], [300, 660], [352, 648], [420, 690]], C.gold, 2.4, 17, 5);
  fill(g, C.cushion, "M1058,694C1072,656 1098,622 1130,610C1180,606 1230,610 1272,618L1300,640L1180,700Z");
  fill(g, C.cushionLit, "M1130,610C1180,606 1230,610 1272,618L1288,630C1230,624 1160,626 1108,640Z");
  vine(g, [[1090, 680], [1130, 650], [1190, 650], [1250, 628]], C.gold, 2.4, 16, 5);
}

function boatFront(g) {
  const hull =
    "M150,566C176,650 214,694 330,716C470,738 640,742 780,736C960,728 1120,694 1250,642C1340,606 1396,562 1420,486L1462,520C1462,640 1420,752 1352,836C1200,872 960,888 700,886C520,884 340,872 236,852C182,780 156,670 150,566Z";
  fill(g, C.paint, hull);
  g.save();
  g.clip(new Path2D(hull));
  // Boards, darker towards the water, with a band of worn blue.
  fill(g, "#b89a97", "M140,690C300,790 560,812 800,806C1060,798 1290,740 1470,600L1470,900L140,900Z");
  fill(g, C.paintLow, "M140,744C320,826 560,842 800,836C1060,830 1290,784 1470,660L1470,900L140,900Z");
  fill(g, C.blue, "M140,776C320,850 560,862 800,858C1060,852 1290,814 1470,712L1470,900L140,900Z");
  line(g, "rgba(104,64,70,.5)", 3, "M160,640C250,756 520,776 790,770C1060,762 1290,700 1446,570M176,716C330,800 560,812 800,806C1060,798 1290,740 1452,622");
  line(g, "rgba(255,232,206,.35)", 2.4, "M164,646C250,760 520,780 790,774C1060,766 1290,704 1446,574");
  // The stern turns away from the light.
  fill(g, "rgba(58,32,66,.34)", "M140,560C176,660 206,720 300,770L330,900L140,900Z");
  g.restore();
  // The stern post, and the prow, which rises and curls over.
  fill(g, C.wood, "M136,556C146,556 160,560 166,570C178,662 212,772 262,856L232,852C176,776 142,664 136,556Z");
  fill(g, C.wood, "M1352,836C1410,764 1420,640 1412,520C1408,440 1430,376 1490,362C1540,354 1562,392 1548,420C1534,446 1494,444 1492,414C1492,398 1508,392 1518,402C1508,406 1508,418 1520,420C1534,420 1536,394 1516,386C1478,378 1458,424 1460,484C1470,620 1440,750 1372,832Z");
  fill(g, C.woodLit, "M1412,520C1408,440 1430,376 1490,362C1510,359 1526,362 1537,370C1490,366 1446,398 1440,470C1438,560 1436,680 1398,776C1420,690 1418,600 1412,520Z");
  line(g, C.woodLow, 3, "M1452,470C1466,600 1440,730 1382,820M1448,452C1450,412 1472,382 1504,380");
  // The rail, in front of her.
  line(g, C.woodLow, 25, RAIL);
  line(g, C.wood, 19, RAIL);
  line(g, C.woodLit, 6, "M153,560C180,642 216,686 330,708C470,730 640,734 780,728C960,720 1118,686 1247,635C1336,599 1390,556 1414,484");
  // Painted flowers along the side.
  const stem = "#a87a3c";
  vine(g, [[528, 838], [570, 812], [630, 806], [690, 820], [790, 832], [880, 806]], stem, 4, 0, 99);
  line(g, stem, 4, "M560,816C574,820 580,836 572,842C564,846 556,838 562,832M790,830C810,842 814,858 800,862C790,864 786,854 792,850");
  g.fillStyle = C.leaf;
  for (const [x, y, l, a] of [[640, 808, 34, -1.7], [622, 822, 34, 2.9], [628, 834, 32, 2.5], [770, 812, 34, -1.1], [800, 806, 36, -0.4], [812, 826, 34, 0.9], [850, 818, 34, 0.5], [700, 862, 36, 0.3]])
    leaf(g, x, y, l, a);
  blossom(g, 736, 816, 44, 0.2, ROSE);
  blossom(g, 671, 850, 30, 0.7, ROSE);
  blossom(g, 888, 803, 15, 0.1, WHITE);
  vine(g, [[1068, 780], [1130, 758], [1190, 762], [1240, 730], [1300, 700]], stem, 4, 0, 99);
  g.fillStyle = C.leaf;
  for (const [x, y, l, a] of [[1096, 770, 32, 2.7], [1120, 760, 34, 1.6], [1160, 756, 34, -2.4], [1204, 742, 38, -1.8], [1150, 780, 40, 2.1], [1230, 790, 44, 1.9], [1290, 720, 34, 1.9]])
    leaf(g, x, y, l, a);
  blossom(g, 1248, 752, 34, 0.3, ROSE);
  blossom(g, 1202, 778, 30, 0.9, ROSE);
  blossom(g, 1278, 717, 16, 0.2, PINK);
  // A shawl hung over the side.
  fill(g, C.roseLow, "M306,770C318,730 330,702 364,696C440,690 520,696 612,734L560,744C520,800 520,850 504,886C450,880 390,860 352,842L362,790C344,786 322,780 306,770Z");
  fill(g, C.rose, "M360,700C440,692 510,698 584,730C530,744 512,820 498,878C450,872 396,856 358,838C372,790 366,740 360,700Z");
  line(g, C.roseLow, 5, "M404,704C420,750 414,810 402,848M470,706C480,752 470,820 452,864");
  line(g, C.roseLit, 5, "M384,702C396,744 392,800 384,838");
  vine(g, [[410, 726], [418, 766], [446, 794], [470, 836]], C.gold, 2.8, 20, 5);
  line(g, C.cream, 9, "M606,732C548,734 530,770 520,812C514,846 508,866 503,884");
  g.strokeStyle = C.cream;
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i < 19; i++) {
    const x = 354 + i * 8,
      y = 840 + i * 2.5;
    g.moveTo(x, y);
    g.lineTo(x - 2, y + 17);
  }
  for (let i = 0; i < 7; i++) {
    g.moveTo(306 + i * 8, 768 + i * 3.4);
    g.lineTo(304 + i * 8, 784 + i * 3.4);
  }
  g.stroke();
  // Flowers tied at both ends.
  bunch(g, [[122, 566, 62, 2.9], [126, 580, 66, 2.3], [140, 588, 72, 1.9], [160, 584, 70, 1.4], [196, 574, 56, 0.9], [240, 548, 56, 0.35], [238, 520, 60, -0.1], [200, 526, 56, -1.2], [146, 530, 54, -2.1], [134, 546, 60, -2.8], [214, 512, 52, -0.8]], [[133, 574, 28], [146, 536, 23], [226, 511, 28], [190, 567, 22], [182, 528, 18], [260, 536, 20]]);
  bunch(g, [[1332, 610, 58, -2.8], [1326, 630, 56, 2.8], [1330, 656, 60, 2.1], [1342, 664, 66, 1.6], [1364, 668, 54, 1], [1352, 690, 56, 1.3], [1330, 592, 44, -1.9]], [[1340, 598, 28], [1334, 646, 27], [1368, 662, 18], [1366, 592, 17]]);
}

function bunch(g, leaves, flowers) {
  leaves.forEach(([x, y, l, a], i) => {
    g.fillStyle = [C.leaf, C.leafLow, "#8f8a45"][i % 3];
    leaf(g, x, y, l, a);
    g.fillStyle = [C.leafLow, C.leaf][i % 2];
    leaf(g, x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l * 0.4, l * 0.8, a + 0.7);
  });
  flowers.forEach(([x, y, r], i) => blossom(g, x, y, r, i * 0.8, i % 3 === 1 ? ROSE : PINK, 0.94));
}

// The lantern hung from the prow: its hook is at 1518, 420.
function lamp(g, flick) {
  const y = 474;
  g.save();
  const q = g.createRadialGradient(1518, y + 54, 0, 1518, y + 54, 88);
  q.addColorStop(0, `rgba(255,214,130,${0.55 * flick})`);
  q.addColorStop(1, "rgba(255,190,110,0)");
  g.fillStyle = q;
  g.fillRect(1420, y - 50, 180, 200);
  g.restore();
  line(g, "#7d4a30", 4, "M1518,430L1518,462");
  fill(g, "#7d4a30", "M1478,494L1500,472L1506,460L1530,460L1536,472L1558,494L1566,502L1470,502Z");
  fill(g, "#ffd88a", "M1480,502L1556,502L1546,566L1490,566Z");
  fill(g, "#fff1c4", "M1506,506L1530,506L1528,562L1508,562Z");
  line(g, "#7d4a30", 4.5, "M1480,502L1490,566M1556,502L1546,566M1504,502L1507,566M1532,502L1529,566");
  line(g, "#7d4a30", 3, "M1482,520C1492,508 1498,508 1505,520C1511,506 1525,506 1531,520C1538,508 1546,508 1554,520");
  fill(g, "#7d4a30", "M1484,564L1552,564L1546,576L1526,580L1518,586L1510,580L1490,576Z");
}

/* ---------- her hair ---------- */

// Long locks down her back: [points, widths, colour, light]. They stir as she moves.
const LOCKS = [
  [[[630, 300], [604, 400], [600, 500], [598, 590], [576, 650]], [120, 170, 165, 120, 60], "hairDark"],
  [[[600, 330], [560, 410], [554, 490], [522, 560], [512, 640]], [90, 120, 124, 116, 50], "hairLow"],
  [[[560, 330], [528, 396], [520, 460], [492, 516], [484, 580], [476, 636]], [50, 62, 62, 58, 48, 8], "hair", 1],
  [[[586, 336], [556, 410], [552, 480], [524, 550], [518, 610], [520, 668]], [54, 60, 60, 56, 50, 8], "hair", 1],
  [[[614, 346], [588, 420], [586, 490], [562, 560], [558, 620], [566, 676]], [56, 58, 56, 54, 46, 8], "hair", 1],
  [[[648, 350], [626, 410], [622, 470], [600, 530], [604, 590], [596, 620]], [48, 50, 46, 42, 30, 5], "hair", 1],
];

function wavy([pts], i, t, lean) {
  const s = through(pts, 9);
  return s.map(([x, y], j) => {
    const q = j / (s.length - 1);
    return [
      x +
        // Big soft curls, and the air moving through them.
        Math.sin(y / 16 + i * 0.75) * (12 + 7 * q) * Math.min(1, q * 2.4) +
        Math.sin(t / 560 - q * 2.2 - i * 0.4) * 6 * q -
        lean * 26 * (1 - q) ** 1.5,
      y + lean * 6 * (1 - q),
    ];
  });
}

function herHair(g, t, lean) {
  LOCKS.forEach((l, i) => {
    const s = wavy(l, i, t, lean);
    fill(g, C[l[2]], ribbon(s, l[1]));
    if (!l[3]) return;
    // Two strands of light along it and one of shade.
    const strand = (off, w, c) =>
      fill(g, c, ribbon(s.map(([x, y]) => [x + off, y]).slice(2, -4), [w * 0.4, w, w, w * 0.8, 1]));
    strand(17, 9, C.hairLow);
    strand(-9, 15, C.hairLit);
    strand(-15, 4, C.hairTip);
    strand(6, 4, C.hairLit);
  });
  // The two lowest flowers sit in it.
  for (const [i, q, r] of [
    [3, 0.24, 17],
    [3, 0.5, 21],
  ]) {
    const s = wavy(LOCKS[i], i, t, lean),
      [x, y] = s[Math.round(q * (s.length - 1))];
    g.fillStyle = C.leaf;
    leaf(g, x - 4, y + 6, r * 1.7, 2);
    blossom(g, x, y, r, q * 3, PINK);
  }
}

/* ---------- her head ---------- */

function headBack(g) {
  // The hair behind her face, on both sides.
  fill(g, C.hairLow, "M770,316C798,322 814,348 802,374C792,392 784,394 788,404C768,410 752,404 742,408L736,340Z");
  fill(g, C.hair, "M782,330C802,344 806,362 794,378C782,392 776,396 780,404C766,404 756,398 760,388C766,372 784,362 776,342Z");
  line(g, C.hairTip, 3, "M790,342C800,356 794,370 784,380");
  fill(
    g,
    C.hairLow,
    "M634,188C600,194 572,220 562,244C546,262 544,284 552,300C528,316 528,350 548,362C540,392 580,410 640,408L704,404C712,380 700,360 690,350L700,260Z",
  );
}

const FACE =
  "M664,232C668,204 700,194 730,206C752,216 764,240 770,262C782,272 790,286 791,302C793,324 784,346 766,356C744,368 706,370 686,360C670,350 662,320 662,292Z";

const neck = (g) =>
  fill(g, C.skinLow, "M686,340C702,372 700,392 684,414L748,446L756,418C750,402 746,376 750,340Z");

function headFront(g, blink) {
  // The hair her fringe is swept up from.
  fill(g, C.hairLow, "M640,262C630,204 660,176 700,178C740,178 764,206 768,250L700,236Z");
  // Her face, turned up to the light.
  fill(g, C.skin, FACE);
  // Shade under the jaw and beside the hair.
  fill(g, C.skinLow, "M686,360C706,370 744,368 766,356C776,350 783,341 787,331C772,346 742,356 716,354C694,352 676,340 666,322C669,340 676,354 686,360Z");
  g.save();
  g.clip(new Path2D(FACE));
  g.fillStyle = "#ee6f62";
  for (const [x, y, rx, ry, a] of [
    [706, 328, 21, 14, 0.34],
    [778, 287, 11, 12, 0.26],
  ]) {
    g.globalAlpha = a;
    g.beginPath();
    g.ellipse(x, y, rx, ry, -0.35, 0, TAU);
    g.fill();
  }
  g.restore();
  g.fillStyle = "rgba(190,92,66,.5)";
  for (const [x, y] of [[704, 316], [713, 312], [721, 317], [710, 322], [727, 308], [718, 325], [733, 314]]) {
    g.beginPath();
    g.arc(x, y, 1.1, 0, TAU);
    g.fill();
  }
  // Brows, raised.
  fill(g, C.brow, "M666,286C668,262 682,248 697,240C701,242 701,248 697,252C684,258 674,270 670,284Z");
  fill(g, C.brow, "M724,227C734,221 746,223 755,230C748,230 736,230 728,232C725,232 723,229 724,227Z");
  if (blink) {
    line(g, C.ink, 4.4, "M683,299C696,310 712,308 723,296M747,268C754,274 762,273 768,266");
    line(g, C.ink, 2.4, "M684,301L678,305M690,306L686,311");
  } else {
    // The near eye, then the far one.
    const near = "M682,303C682,284 694,275 706,276C716,278 722,287 724,297C714,306 700,311 690,309C686,308 683,306 682,303Z",
      far = "M746,251C748,246 756,246 761,252C766,258 768,265 767,270C762,276 756,277 752,272C748,266 746,258 746,251Z";
    for (const [d, x, y, rx, ry, a] of [
      [near, 711, 290, 11.5, 13, 0.1],
      [far, 759, 261, 7.5, 11, -0.2],
    ]) {
      fill(g, "#fff8ee", d);
      g.save();
      g.clip(new Path2D(d));
      for (const [c, q, dx, dy] of [
        ["#5a2d18", 1, 0, 0],
        ["#a8622c", 0.82, 0, 1.5],
        ["#2a1412", 0.56, 0.5, -0.5],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(x + dx, y + dy, rx * q, ry * q, a, 0, TAU);
        g.fill();
      }
      g.fillStyle = "#fffdf6";
      g.beginPath();
      g.arc(x + rx * 0.22, y - ry * 0.36, rx * 0.27, 0, TAU);
      g.arc(x - rx * 0.4, y + ry * 0.24, rx * 0.12, 0, TAU);
      g.fill();
      g.restore();
    }
    line(g, C.ink, 4.4, "M681,304C681,284 693,274 706,275C716,277 722,286 725,297");
    line(g, C.ink, 3.6, "M745,252C748,245 757,245 762,252C766,257 768,264 768,269");
    line(g, C.ink, 2.6, "M682,297L675,297M684,289L677,286M689,282L683,277M748,248L744,243M754,246L752,240");
  }
  // Nose and smile.
  line(g, C.skinDeep, 2.8, "M750,303C755,308 762,303 768,300");
  line(g, "rgba(255,240,214,.75)", 4, "M756,288C761,286 765,289 767,293");
  fill(g, "#a8403f", "M736,325C750,326 768,318 777,304C780,316 772,328 758,331C748,332 740,329 736,325Z");
  fill(g, "#fff6ea", "M741,326C754,325 768,318 775,308C776,315 768,323 757,326C750,328 745,328 741,326Z");
  line(g, "#a8403f", 2.4, "M734,324C750,327 769,318 778,303");
  // The front of her hair: swept up from the forehead and down past the cheek.
  const lock = (pts, w, c) => fill(g, C[c], ribbon(pts, w));
  lock([[650, 206], [606, 214], [578, 248], [566, 286], [574, 322], [556, 352]], [34, 56, 58, 52, 46, 18], "hair");
  lock([[636, 210], [596, 228], [574, 262], [568, 300], [566, 330]], [8, 16, 18, 14, 3], "hairLit");
  lock([[640, 232], [612, 262], [604, 300], [590, 336], [600, 372], [590, 402]], [40, 52, 52, 50, 46, 22], "hair");
  lock([[634, 240], [604, 272], [596, 306], [582, 340], [590, 372]], [4, 10, 12, 10, 3], "hairLit");
  lock([[668, 256], [640, 296], [628, 336], [632, 372], [616, 404]], [30, 48, 50, 46, 14], "hair");
  lock([[656, 276], [634, 312], [628, 342], [630, 370]], [3, 9, 9, 2], "hairLit");
  lock([[712, 194], [734, 188], [752, 202], [762, 226], [780, 246], [784, 270]], [14, 26, 28, 24, 20, 3], "hair");
  lock([[718, 188], [738, 184], [756, 200], [768, 226], [782, 246]], [3, 8, 9, 7, 2], "hairTip");
  lock([[706, 202], [692, 176], [660, 174], [644, 204], [652, 240], [648, 270], [618, 296], [606, 326]], [12, 36, 46, 44, 42, 42, 38, 10], "hair");
  lock([[698, 184], [676, 162], [648, 172], [634, 204], [640, 240], [632, 268], [606, 292]], [4, 12, 15, 14, 12, 10, 3], "hairLit");
  lock([[690, 166], [668, 158], [644, 172], [630, 200], [634, 230]], [2, 5, 6, 5, 2], "hairTip");
  lock([[702, 198], [686, 186], [668, 194], [664, 220], [666, 248], [654, 280]], [3, 9, 10, 9, 8, 2], "hairLow");
  // Loose strands beside the ear.
  lock([[660, 262], [662, 296], [652, 326], [656, 356], [640, 386], [648, 410]], [22, 24, 24, 24, 22, 4], "hair");
  lock([[664, 270], [667, 300], [658, 328], [661, 352]], [3, 6, 6, 2], "hairLit");
  // Flowers down the side of it.
  g.fillStyle = C.leaf;
  for (const [x, y, l, a] of [[606, 272, 24, 2.6], [622, 280, 24, 0.6], [584, 300, 24, 2.9], [600, 304, 26, 0.7], [566, 330, 22, 1.4], [560, 318, 24, 3.1]])
    leaf(g, x, y, l, a);
  blossom(g, 617, 258, 17, 0.1, PINK);
  blossom(g, 597, 288, 20, 0.6, PINK);
  blossom(g, 574, 318, 15, 0.2, PINK);
  blossom(g, 556, 344, 15, 0.8, ROSE);
}

/* ---------- her dress ---------- */

function skirt(g) {
  fill(
    g,
    C.rose,
    "M650,596C606,640 556,676 470,704L470,742L1084,742L1078,706C1052,672 1030,632 1006,606C978,578 930,578 880,592C826,606 780,628 768,622L764,590Z",
  );
  // Folds, from the waist and over her knees.
  fill(g, C.roseLow, "M650,600C606,642 556,678 470,704L470,742L560,742C592,700 640,664 668,614ZM676,616C650,660 624,700 610,742L650,742C660,700 680,650 700,620Z");
  fill(g, C.roseLow, "M742,632C708,664 690,690 652,742L720,742C790,700 850,680 880,650C830,660 770,660 742,632Z");
  fill(g, C.roseLow, "M962,592C966,640 958,700 940,742L1084,742L1078,706C1052,672 1030,632 1006,606C994,594 978,590 962,592Z");
  fill(g, C.rose, "M984,594C1002,640 1010,700 1004,742L1084,742L1078,706C1052,672 1030,632 1006,606C1000,600 992,596 984,594Z");
  fill(g, C.roseLit, "M762,642C830,622 880,598 930,593C956,592 936,606 900,616C860,628 810,646 762,642ZM1004,612C1030,644 1046,676 1066,704C1040,686 1016,650 1004,612Z");
  fill(g, C.roseLit, "M640,622C600,656 560,684 512,704C560,696 610,668 650,628Z");
  // Gold sprigs worked into it.
  vine(g, [[780, 736], [812, 700], [842, 668], [862, 628], [930, 604]], C.gold, 3, 20, 6);
  vine(g, [[930, 604], [922, 640], [906, 676], [900, 712]], C.gold, 3, 19, 6);
  vine(g, [[990, 660], [1006, 684], [1022, 712]], C.gold, 3, 20, 6);
  blossom(g, 883, 692, 19, 0.3, WHITE);
}

function bodice(g) {
  // Neck and shoulders, then the bodice with its cream edge.
  fill(g, C.skin, "M684,404C664,410 660,430 690,440L760,478L790,456C784,426 774,410 758,402C740,420 708,418 684,404Z");
  fill(g, C.skinLow, "M684,404C708,424 742,424 758,402C752,398 750,394 748,388L694,388C694,394 690,400 684,404Z");
  fill(g, C.rose, "M664,408C650,470 652,530 660,594C690,606 724,610 750,604C762,566 790,520 800,470C800,440 786,410 766,402C782,424 790,440 790,458C778,462 768,470 764,478C750,466 728,466 712,458C700,444 688,424 664,408Z");
  fill(g, C.roseLow, "M664,408C650,470 652,530 660,594C672,599 686,603 700,605C684,540 684,470 690,428C682,420 674,413 664,408Z");
  fill(g, C.roseLit, "M770,480C784,474 794,474 799,476C792,512 774,546 762,574C760,540 764,508 770,480Z");
  line(g, C.cream, 7, "M688,424C700,444 706,456 720,460C738,466 754,468 764,478C770,466 780,460 790,458C790,436 780,418 766,404");
  vine(g, [[766, 492], [764, 530], [754, 572]], C.gold, 2.4, 15, 5);
  // A thin gold chain with a flower.
  line(g, "#b9793a", 2.4, "M690,398C704,418 730,428 750,434C756,424 754,414 750,404");
  blossom(g, 753, 438, 8, 0.2, PINK);
}

function sash(g) {
  fill(g, C.veil, "M654,574C690,590 726,598 758,594L754,620C722,622 684,612 652,598Z");
  line(g, C.veilLit, 4, "M662,582C694,596 726,602 754,600");
  // Its bow, at the back.
  fill(g, C.veilLow, "M650,590C640,620 630,640 612,654L636,658C656,640 664,616 662,594Z");
  fill(g, C.veil, "M650,586C620,584 590,594 580,610C578,626 588,640 600,640C620,626 640,606 652,596Z");
  fill(g, C.veil, "M648,582C630,570 632,556 644,554C660,558 664,572 660,582Z");
  line(g, C.veilLow, 3, "M642,592C620,600 604,612 594,626M650,578C646,570 644,566 645,560");
  fill(g, C.veilLit, "M640,584C642,576 658,576 662,584C664,594 658,602 650,602C642,600 638,592 640,584Z");
}

/* ---------- her arms ---------- */

// Her palm turned up under the lantern, fingers along +x; the wrist is at 0, 0.
const UNDER = "M-13,-12C-2,-22 8,-26 18,-30C28,-36 40,-34 38,-27C34,-20 26,-16 24,-10C50,-2 82,-6 108,-20C118,-24 122,-16 114,-9C94,8 62,20 30,18C12,18 -4,16 -12,12Z",
  // The hand laid down, fingers relaxed.
  DOWN = "M-13,-12C10,-20 34,-24 54,-18C74,-10 90,2 100,14C104,22 96,26 88,22C92,28 84,32 76,26C78,32 68,34 60,28C40,20 14,16 -12,12Z";

function hand(g, [x, y], turn, rest, skin, low) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  // It turns over halfway through.
  const q = Math.abs(1 - 2 * rest);
  g.scale(1, 0.45 + 0.55 * q);
  if (rest < 0.5) {
    fill(g, skin, UNDER);
    if (low) line(g, low, 2.4, "M44,8C68,8 90,0 108,-12M34,13C56,14 74,10 90,4");
  } else {
    fill(g, skin, DOWN);
    if (low) line(g, low, 2.4, "M56,-6C70,0 80,10 88,20M46,2C58,8 68,16 76,24");
  }
  g.restore();
}

// One arm. w: the wrist; the sleeve is gathered at the elbow end and hangs open below it.
function arm(g, w, up, rest, turn, far) {
  const s = far ? [782, 452] : [680, 452],
    e = elbow(s, w, far ? 112 : 128, far ? 148 : 172, 1),
    skin = far ? C.skinLow : C.skin,
    dx = w[0] - e[0],
    dy = w[1] - e[1],
    l = Math.hypot(dx, dy) || 1,
    // Across the arm, to its upper side.
    n = [dy / l, -dx / l],
    // Where the sleeve ends on the arm, and how far it hangs.
    c = mid(e, w, lerp(0.3, 0.22, rest)),
    top = [c[0] + n[0] * 23, c[1] + n[1] * 23],
    hang = [
      lerp(e[0] + 2, e[0] - (far ? 22 : 44), up) + rest * 8,
      lerp(e[1] + 84, e[1] + (far ? 128 : 156), up) - rest * 4,
    ];
  // The inside of the sleeve, the forearm out of it, and the hand.
  const under = [c[0] - n[0] * 34, c[1] - n[1] * 34],
    inside = new Path2D();
  inside.moveTo(...top);
  inside.quadraticCurveTo(under[0] + 14, under[1] + 4, under[0] + 6, under[1] + 30);
  inside.quadraticCurveTo(hang[0] + 34, hang[1] - 10, ...hang);
  inside.lineTo(...e);
  inside.closePath();
  fill(g, far ? C.roseLow : C.veilLow, inside);
  fill(g, skin, ribbon([mid(e, w, 0.02), mid(e, w, 0.5), w], [40, 36, 25]));
  if (!far) {
    // Its lower side is in shade.
    const a = (q, k) => [lerp(e[0], w[0], q) - n[0] * k, lerp(e[1], w[1], q) - n[1] * k];
    fill(g, C.skinLow, ribbon([a(0.1, 15), a(0.5, 14), a(0.95, 9)], [8, 8, 3]));
  }
  hand(g, w, turn, rest, skin, far ? C.skinDeep : C.skinLow);
  // The sleeve: thin cloth from the shoulder over the elbow, longest behind it.
  const sleeve = new Path2D(),
    u = Math.atan2(e[1] - s[1], e[0] - s[0]),
    at = (q, k) => [
      lerp(s[0], e[0], q) + Math.sin(u) * k,
      lerp(s[1], e[1], q) - Math.cos(u) * k,
    ];
  sleeve.moveTo(...at(0.12, 24));
  sleeve.quadraticCurveTo(...at(0.86, 34), ...top);
  // The open edge, down to the lowest point and back up to the arm.
  const edge = [lerp(top[0], hang[0], 0.5) + 34 - rest * 6, lerp(top[1], hang[1], 0.5) + 10];
  sleeve.quadraticCurveTo(...edge, ...hang);
  sleeve.quadraticCurveTo(
    hang[0] - 50,
    hang[1] + lerp(4, -26, up),
    ...mid(at(0.86, -46), at(0.42, -42), up),
  );
  sleeve.quadraticCurveTo(...at(lerp(0.5, 0.28, up), -36), ...at(0.12, -26));
  sleeve.closePath();
  fill(g, far ? C.veilLow : C.veil, sleeve);
  g.save();
  g.clip(sleeve);
  const fold = (q, k, c, w) => {
    const a = at(0.15, k),
      b = [lerp(top[0], hang[0], q), lerp(top[1], hang[1], q)];
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...a);
    g.quadraticCurveTo(...at(0.75, k * 0.9), ...b);
    g.stroke();
  };
  if (!far) {
    fold(0.35, 6, C.veilLit, 9);
    fold(0.62, -8, C.veilLow, 5);
    fold(0.9, -18, C.veilLit, 7);
  }
  // Gold leaves along the edge.
  g.fillStyle = g.strokeStyle = far ? "#d9a878" : C.gold;
  const along = (q) =>
    [0, 1].map((i) => (1 - q) ** 2 * top[i] + 2 * q * (1 - q) * edge[i] + q * q * hang[i]);
  for (let i = 1; i < 8; i++) {
    const [x, y] = along(i / 8),
      [x2, y2] = along((i + 0.5) / 8),
      a = Math.atan2(y2 - y, x2 - x);
    leaf(g, x - 13, y - 2, 13, a - 0.7);
    leaf(g, x - 13, y - 2, 13, a + 0.8);
  }
  g.restore();
  g.lineWidth = 4.5;
  g.strokeStyle = far ? C.veil : C.cream;
  g.beginPath();
  g.moveTo(...top);
  g.quadraticCurveTo(...edge, ...hang);
  g.stroke();
  // The puff at the shoulder, with a gold band.
  g.save();
  g.translate(...s);
  g.rotate((u - 1.1) * 0.75);
  if (far) fill(g, C.roseLow, "M-24,-46C8,-52 28,-26 26,4C24,22 6,30 -12,24C-28,14 -34,-20 -24,-46Z");
  else {
    fill(g, C.rose, "M-22,-46C-50,-34 -58,2 -50,40C-38,62 -4,64 26,46C46,24 40,-10 24,-32C12,-46 -6,-50 -22,-46Z");
    fill(g, C.roseLow, "M-50,40C-58,2 -50,-34 -22,-46C-42,-20 -40,20 -24,56C-36,54 -46,48 -50,40Z");
    line(g, C.roseLit, 7, "M-2,-34C14,-24 24,-6 24,14");
    line(g, C.roseLow, 3, "M8,46C10,30 8,16 2,4M-10,52C-12,38 -14,26 -20,16");
    vine(g, [[-26, 30], [-10, 8], [6, -14]], C.gold, 2.6, 17, 5);
    line(g, C.gold, 7, "M-42,50C-16,62 10,58 32,42");
  }
  g.restore();
}

/* ---------- together ---------- */

// Her wrists, near and far. lift: from her lap to over her head. rest: hands back down on her
// knees once it has gone.
function wrists(lift, rest) {
  const x = lerp(850, 862, lift) + Math.sin(Math.PI * lift) * 8,
    y = lerp(436, 268, lift);
  return [
    [lerp(x, 846, rest), lerp(y, 588, rest)],
    [lerp(x + 44, 880, rest), lerp(y + 6, 572, rest)],
  ];
}
/** Where the foot of the lantern rests on her hands when they are lift high. */
export const footAt = (lift) => wrists(lift, 0)[0][1] - 8;

// Which face to show: she blinks now and then.
const blinks = (t) => (t % 2600 > 2470 ? 1 : 0);

/**
 * The girl in her boat, u stage pixels to a unit, k device pixels to a stage pixel. The picture
 * that is returned is called every frame as draw(g, { lift, free, light }, t), with the middle
 * of the boat at the waterline at the origin of g. free: 0 while she holds it, 1 with her hands
 * down again. light: how brightly the lantern shines on her, 0 to 1.
 */
export function paintGirl(u, k) {
  const [X, Y, X1, Y1] = VIEW,
    make = (f) => {
      const s = sheet((X1 - X) * u, (Y1 - Y) * u, k);
      if (f) {
        frame(s.g);
        f(s.g);
      }
      return s;
    },
    frame = (g) => {
      g.setTransform(k * u, 0, 0, k * u, -X * k * u, -Y * k * u);
      g.lineCap = "round";
      g.lineJoin = "round";
    },
    lay = (g, s) => g.drawImage(s.cv, X, Y, s.cv.width / (k * u), s.cv.height / (k * u)),
    back = make(boatBack),
    behind = make(headBack),
    throat = make(neck),
    dress = make((g) => {
      skirt(g);
      bodice(g);
      sash(g);
    }),
    face = [0, 1].map((q) => make((g) => headFront(g, q))),
    front = make(boatFront),
    all = make();
  return (out, { lift, free, light }, t) => {
    const { g, cv } = all,
      up = lift * (1 - free),
      look = Math.max(lift, free),
      [a, b] = wrists(lift, free),
      turn = lerp(-0.02, -0.12, lift) * (1 - free) + free * 0.02,
      head = (f) => {
        g.save();
        g.translate(-20 * look, 5 * look);
        about(g, 706, 396, -0.13 * look + Math.sin(t / 900) * 0.008, f);
        g.restore();
      };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, cv.width, cv.height);
    frame(g);
    lay(g, back);
    head(() => lay(g, behind));
    arm(g, b, up, free, turn, true);
    herHair(g, t, look);
    head(() => lay(g, throat));
    lay(g, dress);
    head(() => lay(g, face[blinks(t)]));
    arm(g, a, up, free, turn, false);
    lay(g, front);

    /* the light: warm from the lantern, night on the side turned away */
    g.globalCompositeOperation = "source-atop";
    const dusk = g.createRadialGradient(HELD_X, 420, 120, HELD_X, 420, 820);
    dusk.addColorStop(0, `rgba(58,34,104,${0.2 * (1 - light)})`);
    dusk.addColorStop(1, "rgba(48,28,96,.36)");
    g.fillStyle = dusk;
    g.fillRect(X, Y, X1 - X, Y1 - Y);
    if (light > 0) {
      const y = footAt(lift) - 60,
        warm = g.createRadialGradient(HELD_X, y, 20, HELD_X, y, 380);
      warm.addColorStop(0, `rgba(255,206,120,${0.4 * light})`);
      warm.addColorStop(1, "rgba(255,170,100,0)");
      g.fillStyle = warm;
      g.fillRect(X, Y, X1 - X, Y1 - Y);
    }
    g.globalCompositeOperation = "source-over";
    about(g, 1518, 424, Math.sin(t / 540) * 0.05, () => lamp(g, 1 + 0.06 * Math.sin(t / 90)));
    out.drawImage(cv, (X - MID) * u, (Y - WATER) * u, cv.width / k, cv.height / k);
  };
}
