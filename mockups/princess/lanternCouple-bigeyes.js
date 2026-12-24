// The two in the rowing boat of the sky-lantern scene (lanternNight.js): she sits at the
// stern, he at the bow, and between them they lift a paper lantern and let it go.
//
// All of it is drawn here as flat shapes in a few colours, in units of its own: the lantern
// is held at x = MID, and the water reaches the boat at y = WATER. The arms are jointed and
// follow the hands, the heads lean back after the lantern, and her hair stirs.
import { clamp, easeInOut, sheet, TAU } from "./paintKit.js";

export const MID = 730,
  WATER = 742;
// The part of the drawing that is used, [x0, y0, x1, y1].
const VIEW = [70, 90, 1470, 800];

const C = {
  skin: "#f0ae7c",
  skinLow: "#d38d64",
  fair: "#f9c79c",
  fairLow: "#e39f78",
  blush: "#ee8f7f",
  iris: "#7a4534",
  hair: "#dca04a",
  hairLit: "#efc577",
  hairLow: "#b5783a",
  rose: "#d47f8b",
  roseLit: "#eaa6a6",
  roseLow: "#a9546a",
  roseDark: "#6f3350",
  gold: "#e3b765",
  goldLow: "#b98440",
  shirt: "#f0d9b0",
  shirtLow: "#c5a27c",
  vest: "#702a3a",
  vestLow: "#4f1c30",
  curl: "#33212f",
  curlLit: "#573a47",
  brown: "#473038",
  brownLow: "#33222e",
  brownLit: "#614450",
  wood: "#7a4636",
  woodLit: "#a4684a",
  woodLow: "#52303a",
  woodDark: "#38212f",
  carve: "#c58a50",
  ink: "#35202c",
  shawl: "#dcb98a",
  shawlLow: "#b08660",
};

/* ---------- drawing ---------- */

const paths = new Map();
const path = (d) => {
  if (typeof d !== "string") return d;
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
};
const fill = (g, c, d) => {
  g.fillStyle = c;
  g.fill(path(d));
};
const line = (g, c, w, d) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke(path(d));
};
const lerp = (a, b, q) => a + (b - a) * q;
const mid = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
const about = (g, x, y, a, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.translate(-x, -y);
  f();
  g.restore();
};

// A smooth line through points, sampled.
function through(pts, step = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i],
      b = pts[i],
      c = pts[i + 1],
      d = pts[i + 2] ?? c;
    for (let j = 0; j < step; j++) {
      const t = j / step;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3),
        ),
      );
    }
  }
  out.push(pts.at(-1));
  return out;
}

// A band along points, as wide at each of them as widths says: a lock of hair, an arm.
function ribbon(pts, widths, cap = true) {
  const s = through(pts),
    p = new Path2D(),
    L = [],
    R = [];
  s.forEach(([x, y], i) => {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(s.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      q = (i / (s.length - 1)) * (widths.length - 1),
      j = Math.min(widths.length - 2, Math.floor(q)),
      w = lerp(widths[j], widths[j + 1], q - j) / 2,
      nx = (-(b[1] - a[1]) / l) * w,
      ny = ((b[0] - a[0]) / l) * w;
    L.push([x + nx, y + ny]);
    R.push([x - nx, y - ny]);
  });
  [...L, ...R.reverse()].forEach(([x, y], i) =>
    i ? p.lineTo(x, y) : p.moveTo(x, y),
  );
  p.closePath();
  // The round ends go the same way round as the band, or they would cut holes in it.
  const o = [...L, ...R],
    ccw =
      o.reduce((q, [x, y], i) => {
        const [u, v] = o[(i + 1) % o.length];
        return q + x * v - u * y;
      }, 0) < 0;
  if (cap)
    for (const [i, w] of [
      [0, widths[0]],
      [s.length - 1, widths.at(-1)],
    ])
      if (w > 2) {
        p.moveTo(s[i][0] + w / 2, s[i][1]);
        p.arc(s[i][0], s[i][1], w / 2, 0, TAU, ccw);
      }
  return p;
}

// A leaf of length l at x, y, pointing along a.
function leaf(g, x, y, l, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0);
  g.quadraticCurveTo(l * 0.45, l * 0.34, 0, 0);
  g.fill();
  g.restore();
}

// Where the elbow goes between shoulder s and wrist h; side: which way it bends.
function elbow(s, h, a, b, side) {
  const dx = h[0] - s[0],
    dy = h[1] - s[1],
    d = Math.min(Math.hypot(dx, dy), (a + b) * 0.995),
    m = (a * a - b * b + d * d) / (2 * d),
    r = Math.sqrt(Math.max(0, a * a - m * m)) * side,
    l = Math.hypot(dx, dy);
  return [
    s[0] + (dx / l) * m - (dy / l) * r,
    s[1] + (dy / l) * m + (dx / l) * r,
  ];
}

/* ---------- the boat ---------- */

const RAIL =
  "M97,504C122,548 170,574 246,590C400,616 560,628 740,630C920,628 1080,610 1196,580C1262,562 1296,520 1318,472";
const FAR_RAIL = "M160,520C300,560 520,578 740,580C960,578 1150,556 1290,504";

function boatBack(g) {
  fill(
    g,
    C.woodDark,
    "M150,516C300,558 520,576 740,578C960,576 1150,554 1300,496L1300,560L1100,640L380,640L150,575Z",
  );
  g.lineCap = "butt";
  for (const x of [196, 300, 404, 1118, 1206])
    line(g, C.woodLow, 9, `M${x},530L${x + (x < 700 ? 10 : -10)},640`);
  g.lineCap = "round";
  line(g, C.wood, 13, FAR_RAIL);
  line(g, C.woodLit, 3.5, "M160,515C300,555 520,573 740,575C960,573 1150,551 1288,500");
}

function boatFront(g) {
  // The hull, one plank below another.
  const hull =
    "M97,504C122,548 170,574 246,590C400,616 560,628 740,630C920,628 1080,610 1196,580C1262,562 1296,520 1318,472L1352,470C1344,560 1300,664 1212,732C1186,752 1150,762 1108,766C880,782 560,782 372,770C300,764 250,750 212,718C150,664 110,580 97,504Z";
  fill(g, C.wood, hull);
  g.save();
  g.clip(path(hull));
  fill(
    g,
    C.woodLow,
    "M80,560C200,668 420,702 740,706C1040,702 1240,650 1360,520L1400,820L80,820Z",
  );
  fill(
    g,
    C.woodDark,
    "M80,640C220,722 460,744 740,746C1020,744 1220,712 1360,600L1400,820L80,820Z",
  );
  line(g, C.woodDark, 3, "M100,545C200,632 430,664 740,668C1040,664 1240,618 1350,500");
  line(g, C.wood, 2.5, "M130,634C240,706 470,724 740,726C1010,724 1200,696 1320,616");
  g.restore();
  // The bow, curling over, and the stern post.
  g.lineCap = "round";
  line(
    g,
    C.wood,
    30,
    "M1322,520C1330,470 1346,434 1378,430C1402,428 1410,446 1398,454",
  );
  line(
    g,
    C.woodLit,
    5,
    "M1310,508C1318,462 1336,420 1376,416C1408,414 1424,440 1406,460",
  );
  fill(g, C.wood, "M92,506C90,494 104,490 122,492C150,494 158,512 166,540C172,560 180,570 190,578C150,572 104,548 92,506Z");
  line(g, C.woodLit, 5, "M96,500C112,490 140,492 150,508C158,524 160,548 178,568");
  // The rail with the light along it.
  line(g, C.woodLit, 13, RAIL);
  line(g, C.gold, 3.5, "M250,587C400,611 560,623 740,625C920,623 1080,605 1190,577");

  // A vine carved along the side.
  line(
    g,
    C.carve,
    4,
    "M410,652C470,690 520,688 566,664C612,642 660,668 706,682M1050,652C990,690 940,688 894,664C848,642 800,668 754,682",
  );
  g.fillStyle = C.carve;
  for (const [x, y, a] of [
    [436, 667, -0.7],
    [476, 681, 0.5],
    [516, 682, -0.9],
    [560, 667, 0.7],
    [604, 653, -0.6],
    [648, 664, 0.8],
  ])
    for (const s of [1, -1]) leaf(g, MID + s * (x - MID), y, s * 24, s * a);
  for (let i = 0; i < 6; i++) leaf(g, MID, 682, 23, (i * TAU) / 6 + 0.52);
  g.fillStyle = C.gold;
  g.beginPath();
  g.arc(MID, 682, 5.5, 0, TAU);
  g.fill();

  // Her shawl, thrown over the side.
  g.lineCap = "butt";
  for (let i = 0; i < 17; i++) {
    const q = i / 16,
      x = 214 + q * 132,
      y = q < 0.55 ? lerp(604, 688, q / 0.55) : lerp(688, 622, (q - 0.55) / 0.45);
    line(g, i % 2 ? C.shawl : C.shawlLow, 4.5, `M${x},${y - 4}l${i % 3 ? -1 : 2},34`);
  }
  g.lineCap = "round";
  fill(
    g,
    C.shawl,
    "M212,606C208,576 232,554 270,546C316,540 356,556 398,602C370,596 352,604 346,624L286,692C262,662 236,632 212,606Z",
  );
  fill(g, C.shawlLow, "M286,692C288,650 296,606 334,584C360,582 382,592 398,602C370,596 352,604 346,624Z");
  line(g, C.shawlLow, 4, "M232,588C262,566 300,560 334,584M222,618L286,680L340,616");
}

function hangingLamp(g, flick) {
  line(g, C.goldLow, 3, "M1402,460V484");
  g.save();
  g.globalAlpha = 0.42 * flick;
  const q = g.createRadialGradient(1402, 536, 0, 1402, 536, 66);
  q.addColorStop(0, "rgba(255,206,120,1)");
  q.addColorStop(1, "rgba(255,206,120,0)");
  g.fillStyle = q;
  g.fillRect(1312, 446, 180, 180);
  g.restore();
  fill(g, "#ffdf9a", "M1378,506H1426L1421,570H1383Z");
  fill(g, "#fff6d8", "M1402,522C1412,538 1411,552 1402,556C1393,552 1392,538 1402,522Z");
  line(g, C.woodDark, 4.5, "M1378,506L1383,570M1426,506L1421,570M1394,506L1396,570M1410,506L1408,570");
  fill(g, C.woodLow, "M1370,506C1380,500 1390,494 1394,484H1410C1414,494 1424,500 1434,506Z");
  fill(g, C.woodLow, "M1376,568H1428L1418,582H1386Z");
}

/* ---------- hands and arms ---------- */

// A hand held out palm up, from the wrist, towards the right.
const HAND =
  "M-4,-11C8,-15 16,-23 28,-26L42,-31C48,-32 49,-26 44,-23L32,-15C42,-14 50,-19 58,-25L72,-35C79,-38 82,-32 78,-26L63,-6C54,6 44,13 32,14L10,13L-4,12Z";
function hand(g, [x, y], a, side, k, c, low) {
  g.save();
  g.translate(x, y);
  g.scale(side * k, k);
  g.rotate(a);
  fill(g, c, HAND);
  if (low) line(g, low, 2.2, "M32,-15C27,-12 23,-10 17,-9M75,-31L57,-11C52,-6 46,-3 40,-2");
  g.restore();
}

/* ---------- faces ---------- */

// Both faces are drawn half turned, looking to the right, about their middle; his is mirrored.

// An eye at x, y, w wide and h high. out: how far the lashes reach. state: 0 looking ahead,
// 1 closed, 2 looking up.
function eye(g, x, y, w, h, out, state) {
  g.save();
  g.translate(x, y);
  if (state === 1) {
    line(g, C.ink, 3.4, `M${-w * 0.56},1Q0,${h * 0.42} ${w * 0.52},0`);
    if (out) line(g, C.ink, 2.6, `M${-w * 0.5},2l${-out},3`);
    g.restore();
    return;
  }
  const lid = `M${-w / 2},${h * 0.12}C${-w * 0.42},${-h * 0.42} ${w * 0.3},${-h * 0.66} ${w / 2},${-h * 0.1}`,
    ball = `${lid}C${w * 0.5},${h * 0.36} ${w * 0.18},${h * 0.5} ${-w * 0.02},${h * 0.48}C${-w * 0.28},${h * 0.46} ${-w * 0.46},${h * 0.34} ${-w / 2},${h * 0.12}Z`;
  fill(g, "#fffaf0", ball);
  g.save();
  g.clip(path(ball));
  const dot = (c, a, b, rx, ry) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(a, b, rx, ry, 0, 0, TAU);
    g.fill();
  };
  const a = w * (state ? 0.16 : 0.1),
    b = h * (state ? -0.13 : 0);
  dot(C.ink, a, b - h * 0.04, w * 0.35, h * 0.43);
  dot(C.iris, a, b + h * 0.12, w * 0.27, h * 0.25);
  dot("#fffaf0", a + w * 0.1, b - h * (state ? 0.1 : 0.2), w * 0.11, h * 0.12);
  dot("#ffe3ba", a - w * 0.1, b + h * 0.2, w * 0.065, h * 0.065);
  g.restore();
  line(g, C.ink, out ? 4.2 : 3.6, lid);
  if (out)
    line(g, C.ink, 2.8, `M${-w * 0.49},${h * 0.06}l${-out},${-out * 0.35}M${-w * 0.4},${-h * 0.16}l${-out * 0.8},${-out * 0.7}`);
  g.restore();
}

function cheek(g, x, y, rx, ry, a) {
  g.save();
  g.globalAlpha = a;
  g.fillStyle = C.blush;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
  g.restore();
}

/* ---------- her ---------- */

// Her long hair: locks from the crown down her back, [points, widths, colour].
const LOCKS = [
  [[[508, 330], [470, 390], [424, 436], [390, 486], [372, 536], [334, 560]], [30, 62, 66, 60, 42, 4], "hairLow"],
  [[[526, 300], [500, 380], [470, 452], [450, 520], [430, 606]], [60, 96, 112, 112, 76], "hairLow"],
  [[[506, 300], [470, 366], [440, 420], [408, 470], [390, 530], [352, 586]], [44, 70, 78, 76, 58, 5], "hair"],
  [[[526, 320], [506, 400], [470, 458], [454, 520], [414, 602]], [40, 58, 62, 58, 14], "hair"],
  [[[492, 306], [454, 364], [424, 412], [386, 458], [370, 512], [330, 534]], [14, 30, 36, 34, 24, 2], "hairLit"],
  [[[516, 340], [494, 410], [454, 470], [440, 530], [392, 596]], [8, 20, 24, 20, 2], "hairLit"],
  [[[530, 350], [522, 420], [490, 480], [484, 540], [448, 606]], [18, 32, 34, 30, 12], "hair"],
  [[[528, 370], [512, 430], [482, 486], [468, 566]], [3, 11, 11, 2], "hairLit"],
];

function lock(g, [pts, widths, c], i, t, lean) {
  const curve = through(pts, 6);
  fill(
    g,
    C[c],
    ribbon(
      curve.map(([x, y], j) => {
        const q = j / (curve.length - 1);
        return [
          x +
            // Soft curls, and the air moving through them.
            Math.sin(y / 15.5 + i * 0.3) * 11 * Math.min(1, q * 1.5) +
            Math.sin(t / 520 - q * 2.4 - i * 0.5) * 7 * q -
            lean * 34 * (1 - q),
          y + lean * 8 * (1 - q),
        ];
      }),
      widths,
    ),
  );
}
const herHair = (g, t, lean) => LOCKS.forEach((l, i) => lock(g, l, i, t, lean));

// The middle of her face, and its size.
const HER = [570, 322, 0.83];

function herHead(g, state) {
  // The neck, slim, in the shade of her chin.
  fill(g, C.fairLow, "M552,336C558,366 554,386 534,402L596,406C582,394 578,372 582,346Z");
  g.save();
  g.translate(HER[0], HER[1]);
  g.scale(HER[2], HER[2]);
  // Her hair behind the face, full and round.
  fill(
    g,
    C.hair,
    "M-6,-100C-52,-104 -88,-70 -90,-26C-92,2 -100,18 -96,40C-92,66 -70,74 -56,70C-44,66 -36,50 -36,30L44,20C58,30 62,48 58,64C70,54 76,36 70,16C64,-2 72,-22 66,-46C60,-78 32,-98 -6,-100Z",
  );
  // A soft curl of it on the far side, down to her shoulder.
  fill(
    g,
    C.hair,
    "M58,-20C74,0 80,22 72,42C66,58 74,70 66,86C60,98 48,102 40,98C48,92 48,82 44,72C38,58 44,44 46,30Z",
  );
  fill(g, C.hairLow, "M48,-6C58,14 60,30 54,46C48,60 54,74 50,86C48,78 46,74 44,70C38,58 42,44 44,30Z");
  line(g, C.hairLit, 4.5, "M68,12C72,28 64,42 62,54C61,66 66,72 60,84");
  // The face: a round cheek and a small chin.
  fill(
    g,
    C.fair,
    "M-50,-8C-50,-50 -22,-76 10,-76C38,-76 51,-52 51,-28C51,-17 48,-11 50,-3C54,7 54,17 49,27C43,40 32,53 19,56C5,58 -26,46 -40,25C-47,14 -50,4 -50,-8Z",
  );
  cheek(g, -11, 24, 13, 8.5, 0.5);
  cheek(g, 42, 21, 7.5, 7.5, 0.5);
  eye(g, 1, -2, 29, 33, 8, state);
  eye(g, 36.5, -3, 18, 30, 0, state);
  line(g, C.hairLow, 3.4, "M-15,-27C-8,-35 4,-37 14,-33M31,-34C37,-37 43,-35 47,-30");
  line(g, C.fairLow, 2.8, "M26,14C30,15 31,18 27,19.5");
  // A small smile.
  fill(g, "#d8696b", "M13,33C19,35 26,35 32,31.5C31,38 26,42 21,41.5C17,41 14,38 13,33Z");
  line(g, "#9c4148", 2.4, "M10,31.5C18,35.5 27,35.5 34,30");
  // Her ear, half under the hair, with a pearl.
  fill(g, C.fair, "M-52,2C-44,-3 -38,6 -40,17C-42,27 -51,29 -55,20C-57,13 -57,6 -52,2Z");
  line(g, C.fairLow, 2.6, "M-50,8C-46,6 -44,12 -48,17");
  g.fillStyle = "#fff4dc";
  g.beginPath();
  g.arc(-48, 32, 5, 0, TAU);
  g.fill();
  // Her fringe, parted, falling in two soft waves round the face.
  fill(
    g,
    C.hair,
    "M16,-84C-10,-86 -50,-70 -64,-34C-72,-12 -66,8 -72,26C-58,20 -48,4 -46,-12C-44,-32 -28,-44 -8,-52C4,-57 12,-68 16,-84Z",
  );
  fill(
    g,
    C.hair,
    "M12,-86C40,-88 62,-66 64,-38C65,-22 56,-10 60,6C62,18 58,30 50,36C54,24 50,12 50,0C50,-20 46,-44 28,-56C18,-62 12,-72 12,-86Z",
  );
  line(g, C.hairLit, 7, "M4,-76C-24,-70 -46,-54 -54,-28M30,-76C46,-68 55,-54 56,-38");
  line(g, C.hairLit, 5, "M-24,-88C-52,-78 -74,-52 -76,-20C-78,4 -86,16 -84,34");
  line(g, C.hairLow, 2.8, "M-12,-84C-40,-74 -62,-52 -66,-22C-68,-4 -74,12 -72,28M8,-68C-10,-58 -34,-48 -42,-24M20,-70C34,-60 46,-46 50,-26");
  crown(g);
  g.restore();
}

// A small gold crown, set a little back on her hair.
function crown(g) {
  g.save();
  g.translate(-8, -91);
  g.rotate(-0.13);
  fill(
    g,
    C.gold,
    "M-37,8L-42,-15C-34,-13 -28,-8 -24,-3L-18,-25C-11,-20 -7,-13 -5,-6L0,-36L5,-6C7,-13 11,-20 18,-25L24,-3C28,-8 34,-13 42,-15L37,8C14,-1 -14,-1 -37,8Z",
  );
  line(g, "#fbe2a0", 3.6, "M-35,5C-13,-4 13,-4 35,5");
  g.fillStyle = "#fff4dc";
  for (const [x, y, q] of [
    [-42, -17, 3.6],
    [-18, -28, 4],
    [0, -39, 5],
    [18, -28, 4],
    [42, -17, 3.6],
  ]) {
    g.beginPath();
    g.arc(x, y, q, 0, TAU);
    g.fill();
  }
  fill(g, "#a83a52", "M0,-19L5.5,-11L0,-3L-5.5,-11Z");
  g.restore();
}

function herDress(g) {
  // The skirt over her knees, with a scatter of gold.
  fill(
    g,
    C.rose,
    "M484,516C462,548 428,584 402,612L402,640L752,640C742,606 724,578 700,562C676,550 620,556 584,560L560,510Z",
  );
  fill(g, C.roseLow, "M484,516C462,548 428,584 402,612L402,640L500,640C492,600 500,560 520,524Z");
  line(g, C.roseLit, 6, "M606,564C650,556 682,556 700,568C720,584 734,606 742,628");
  line(g, C.roseLow, 3.5, "M690,580C704,596 712,612 716,630M650,582C660,598 664,614 666,632");
  g.fillStyle = "#f8dfa6";
  for (const [x, y] of [[628, 580], [644, 610], [676, 592], [690, 616], [614, 604], [726, 622]]) {
    g.beginPath();
    g.arc(x, y, 2.6, 0, TAU);
    g.fill();
  }
  // Her neck and shoulders, and the bodice with a cream frill along the top.
  fill(g, C.fair, "M536,398C520,402 508,410 504,424L560,452L606,424C604,412 600,406 594,402Z");
  fill(g, C.rose, "M540,404C520,402 506,410 501,424C494,446 494,466 492,486L482,528L596,540C608,500 612,460 607,420C592,436 574,442 556,442C546,434 540,420 540,404Z");
  fill(g, C.roseLow, "M520,405C508,408 503,416 501,424C494,446 494,466 492,486L482,528L540,536C526,500 520,450 520,405Z");
  fill(
    g,
    "#fbe9cd",
    "M537,402C538,418 544,432 556,438C576,438 594,430 609,416C612,424 610,430 604,434C600,440 594,440 590,440C586,447 578,447 574,446C568,452 560,451 556,448C548,450 543,444 542,438C536,434 533,426 535,420C531,414 532,406 537,402Z",
  );
  line(g, C.gold, 12, "M487,519C520,533 562,539 592,537");
  // A gold chain and its drop.
  line(g, C.gold, 2.4, "M538,404C548,418 562,424 570,424C580,422 588,414 592,406");
  fill(g, "#a83a52", "M570,422L575,430L570,438L565,430Z");
}

// One of her arms, in a wide sleeve that hangs down to her lap. w: the wrist.
function herArm(g, w, lift, turn, far) {
  const s = [(far ? 556 : 526) + lift * 20, 424 - lift * 22],
    e = elbow(s, w, 122, 122, 1),
    c = mid(e, w, 0.52),
    dx = w[0] - e[0],
    dy = w[1] - e[1],
    l = Math.hypot(dx, dy) || 1,
    // The upper corner of the opening, and where the lower one rests.
    top = [c[0] + (dy / l) * 21, c[1] - (dx / l) * 21],
    hem = [lerp(c[0] - 46, c[0] - 54, lift), 632];
  // The inside of the sleeve, behind the arm.
  const inside = new Path2D(),
    out = [c[0] - (dy / l) * 30, c[1] + (dx / l) * 30],
    far1 = Math.max(e[0] + 26, hem[0] + 26);
  inside.moveTo(top[0], top[1]);
  inside.lineTo(out[0], out[1]);
  inside.quadraticCurveTo(far1 + 6, lerp(out[1], hem[1], 0.4), hem[0] + 24, 636);
  inside.lineTo(hem[0] - 10, 636);
  fill(g, C.roseDark, inside);
  fill(g, far ? C.fairLow : C.fair, ribbon([mid(e, w, 0.1), mid(e, w, 0.55), w], [38, 34, 23]));
  // It goes into the dark of the sleeve.
  const gone = mid(e, w, 0.36),
    lip = new Path2D();
  g.save();
  g.clip(inside);
  lip.moveTo(gone[0] + (dy / l) * 60, gone[1] - (dx / l) * 60);
  lip.quadraticCurveTo(gone[0] - (dx / l) * 16, gone[1] - (dy / l) * 16, gone[0] - (dy / l) * 60, gone[1] + (dx / l) * 60);
  lip.lineTo(gone[0] - (dy / l) * 60 - dx * 4, gone[1] + (dx / l) * 60 - dy * 4);
  lip.lineTo(gone[0] + (dy / l) * 60 - dx * 4, gone[1] - (dx / l) * 60 - dy * 4);
  fill(g, C.roseDark, lip);
  g.restore();
  hand(g, w, turn, 1, 1, far ? C.fairLow : C.fair, far ? null : C.fairLow);
  const p = new Path2D(),
    under = [lerp(506, 548, lift), lerp(500, 470, lift)],
    // Along the top of the arm, bent at the elbow.
    bend = [
      e[0] + lerp(6, -14, lift),
      e[1] - lerp(34, 14, lift),
    ],
    bow = [top[0] + lerp(6, 12, lift), lerp(top[1], hem[1], 0.55)];
  p.moveTo(s[0] - 22, s[1] + 14);
  p.quadraticCurveTo(s[0] - 12, s[1] - 24, s[0] + 14, s[1] - 14);
  p.quadraticCurveTo(bend[0], bend[1], top[0], top[1]);
  p.quadraticCurveTo(bow[0], bow[1], hem[0], hem[1]);
  p.lineTo(lerp(496, 520, lift), 632);
  p.quadraticCurveTo(under[0], lerp(560, 540, lift), under[0], under[1]);
  p.quadraticCurveTo(lerp(500, 512, lift), 456, s[0] - 22, s[1] + 14);
  fill(g, far ? C.roseLow : C.rose, p);
  if (!far) {
    g.save();
    g.clip(p);
    // Folds, falling from the arm.
    for (const [q, a, k] of [
      [0.2, C.roseLow, 9],
      [0.45, C.roseLit, 6],
      [0.68, C.roseLow, 6],
    ]) {
      const x = lerp(s[0] + 6, top[0], q),
        y = lerp(s[1], top[1], q) + 26;
      g.strokeStyle = a;
      g.lineWidth = k;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 8, lerp(y, 632, 0.5), lerp(506, hem[0], q), 640);
      g.stroke();
    }
    g.restore();
  }
  // The gold border of the opening.
  g.strokeStyle = far ? C.goldLow : C.gold;
  g.lineWidth = far ? 7 : 12;
  g.beginPath();
  g.moveTo(top[0] - 3, top[1] + 3);
  g.quadraticCurveTo(bow[0] - 6, bow[1], hem[0] - 5, hem[1]);
  g.stroke();
  if (far) return;
  puff(g, s, e);
  g.fillStyle = C.roseLow;
  const len = Math.hypot(hem[0] - top[0], hem[1] - top[1]),
    m = Math.round(len / 19);
  for (let i = 1; i < m; i++) {
    const q = i / m,
      f = (k) =>
        (1 - q) ** 2 * (top[k] - (k ? -3 : 3)) +
        2 * q * (1 - q) * (bow[k] - (k ? 0 : 6)) +
        q * q * (hem[k] - (k ? 0 : 5));
    leaf(g, f(0), f(1) + 4, 11, i % 2 ? -1.1 : -2.1);
  }
}

// The puffed top of the sleeve, tied with a gold band.
function puff(g, s, e) {
  const a = Math.atan2(e[1] - s[1], e[0] - s[0]);
  g.save();
  g.translate(s[0], s[1]);
  g.rotate(a);
  fill(g, C.rose, "M-22,-12C-20,-32 6,-38 24,-28C36,-22 38,-14 36,-12L36,16C38,20 32,28 20,30C2,34 -20,28 -22,12Z");
  line(g, C.roseLit, 5, "M-10,-18C0,-26 12,-26 22,-20");
  line(g, C.roseLow, 3, "M34,-6C20,-8 8,-8 -4,-4M34,8C22,10 12,12 2,14");
  g.restore();
}

/* ---------- him ---------- */

function hisLegs(g) {
  fill(g, C.brownLow, "M772,640C766,592 776,556 806,544C850,536 910,544 950,566L980,640Z");
  fill(
    g,
    C.brown,
    "M816,640C812,592 830,564 866,560C930,556 1000,560 1098,540C1112,560 1118,590 1116,640Z",
  );
  line(g, C.brownLit, 4.5, "M818,622C818,590 832,568 866,563C890,561 910,561 930,562");
  line(g, C.brownLow, 4, "M880,596C930,600 980,610 1010,626M1000,574C1040,584 1070,592 1108,594");
}

function hisBody(g) {
  // The shirt in front, then the waistcoat, open.
  fill(g, C.shirtLow, "M904,352C880,384 876,440 880,500L884,556L1000,566L960,372Z");
  fill(g, C.skinLow, "M906,356L962,330L936,384L922,428Z");
  fill(g, C.vestLow, "M900,366C884,378 880,404 886,440L908,560L934,560L922,470C914,430 908,398 900,366Z");
  fill(
    g,
    C.vest,
    "M974,322C1014,338 1044,372 1060,416C1076,462 1084,506 1104,540C1070,560 1030,574 990,574L940,566C944,520 926,480 932,436C936,392 950,350 974,322Z",
  );
  fill(g, C.vestLow, "M1020,346C1044,372 1060,416 1066,440C1078,474 1086,508 1104,540C1088,550 1070,558 1052,564C1052,500 1044,430 1020,346Z");
  line(g, C.gold, 3.5, "M976,332C954,358 942,396 940,438C936,482 952,520 950,562M901,378C906,410 914,440 920,472L931,552");
  line(g, C.goldLow, 3, "M1000,556C1010,530 1012,512 1006,490M1004,534C1024,540 1050,536 1076,524");
  g.fillStyle = C.goldLow;
  for (const [x, y, a] of [
    [1008, 516, -2.4],
    [1010, 520, -0.7],
    [1006, 492, -1.8],
    [1030, 538, -1],
    [1052, 535, 0.7],
    [1076, 524, -0.5],
    [1004, 540, -2.7],
  ])
    leaf(g, x, y, 17, a);
}

const COLLAR = "M902,350C908,356 914,364 920,374L964,320L978,326C966,344 950,364 934,392L922,378L910,392C904,380 900,364 902,350Z";

// The middle of his face, and its size.
const HIS = [890, 284, 0.86];

function hisHead(g, state) {
  fill(g, C.skinLow, "M888,322C898,346 908,362 922,378L968,324L954,280L910,290Z");
  g.save();
  g.translate(HIS[0], HIS[1]);
  g.scale(-HIS[2], HIS[2]);
  // Hair at the back of his head and neck.
  fill(
    g,
    C.curl,
    "M-40,30C-50,42 -66,42 -72,34C-66,32 -66,28 -68,24C-80,22 -84,8 -78,0C-90,-8 -90,-28 -80,-36C-88,-52 -74,-72 -62,-74C-58,-92 -36,-98 -24,-94C-8,-108 20,-106 30,-96L20,-40L-30,-30Z",
  );
  fill(
    g,
    C.skin,
    "M-48,-10C-48,-50 -22,-76 10,-76C38,-76 51,-52 51,-28C51,-17 48,-12 50,-3C53,8 53,20 50,32C46,48 36,63 21,66C6,68 -24,54 -38,30C-46,16 -48,4 -48,-10Z",
  );
  cheek(g, -9, 25, 12, 8, 0.34);
  cheek(g, 43, 23, 6.5, 7, 0.34);
  eye(g, 3, -1, 25, 26, 0, state);
  eye(g, 37, -2, 16, 24, 0, state);
  line(g, C.curl, 6, "M-14,-22C-6,-30 6,-31 16,-26M31,-27C37,-31 43,-29 47,-25");
  line(g, C.skinLow, 3.4, "M27,8C34,13 36,19 28,21");
  line(g, "#8f4440", 3, "M6,36C15,43 27,43 36,34");
  fill(g, C.skin, "M-52,-2C-43,-8 -35,2 -37,15C-39,28 -49,31 -55,21C-59,13 -59,3 -52,-2Z");
  line(g, C.skinLow, 3, "M-50,5C-45,3 -42,10 -47,17");
  // His fringe, in loose locks that fall to one side.
  fill(
    g,
    C.curl,
    "M-50,0C-54,-14 -56,-26 -50,-38C-62,-60 -44,-86 -20,-86C-8,-104 22,-106 34,-94C54,-98 70,-82 66,-66C78,-60 76,-42 66,-38C64,-30 58,-26 52,-26C56,-36 52,-44 44,-48C46,-40 40,-32 32,-32C36,-40 32,-48 24,-52C18,-40 0,-32 -14,-34C-6,-38 -2,-44 -2,-50C-14,-38 -30,-36 -36,-30C-38,-18 -40,-8 -42,0Z",
  );
  line(
    g,
    C.curlLit,
    4.6,
    "M-40,-52C-36,-70 -18,-78 -4,-72M4,-86C18,-92 32,-86 36,-74M44,-82C56,-80 60,-68 54,-58M-66,-54C-72,-42 -70,-32 -62,-26M-72,-12C-72,-2 -68,6 -60,8M-24,-52C-14,-54 -4,-60 0,-68",
  );
  g.restore();
}

// One of his arms, the shirt sleeve rolled up to the elbow.
function hisArm(g, w, lift, turn, far, lean) {
  const s = [(far ? 912 : 1004) + lean * 170, 404 - lift * 16],
    e = elbow(s, w, far ? 128 : 156, far ? 134 : 152, -1),
    skin = far ? C.skinLow : C.skin;
  fill(g, skin, ribbon([mid(e, w, 0.1), mid(e, w, 0.45), w], [47, 43, 27]));
  hand(g, w, turn, -1, 1.12, skin, far ? null : C.skinLow);
  const sleeve = ribbon(
    [s, mid(s, e, 0.55), e, mid(e, w, 0.16)],
    far ? [50, 54, 54, 52] : [58, 66, 60, 54],
  );
  fill(g, far ? C.shirtLow : C.shirt, sleeve);
  // Close the fold at the inside of the elbow.
  line(g, far ? C.shirtLow : C.shirt, 1.6, sleeve);
  if (!far) {
    g.save();
    g.clip(sleeve);
    // Its lower side is in shade.
    const d = Math.hypot(e[0] - s[0], e[1] - s[1]),
      nx = ((e[1] - s[1]) / d) * 34,
      ny = (-(e[0] - s[0]) / d) * 34;
    g.strokeStyle = C.shirtLow;
    g.lineWidth = 24;
    g.beginPath();
    g.moveTo(s[0] + nx * 1.3 - (e[0] - s[0]) * 0.2, s[1] + ny * 1.3 - (e[1] - s[1]) * 0.2);
    g.lineTo(e[0] + nx + (e[0] - s[0]) * 0.25, e[1] + ny + (e[1] - s[1]) * 0.25);
    g.stroke();
    g.restore();
  }
  // The rolled cuff.
  fill(
    g,
    far ? C.shirtLow : "#f6e4c3",
    ribbon([mid(e, w, 0.14), mid(e, w, 0.29)], [60, 56], false),
  );
}

/* ---------- together ---------- */

/** Where the foot of the lantern rests on their fingers when their hands are lift high. */
export const footAt = (lift) => wrists(lift, 0)[0][1] - 33 - 6 * lift;

// Her wrist and his. lift: from their laps (0) to over their heads (1). free: from holding the
// lantern (0) to hands open and lowered, once it has gone (1).
function wrists(lift, free) {
  const y = lerp(lerp(488, 206, lift), 402, free),
    // Outwards on the way up, clear of their faces.
    x = lerp(641, 654, lift) + Math.sin(Math.PI * lift) * 4 - free * 32;
  return [
    [x, y],
    [2 * MID - x - 2, y + 2],
  ];
}

// Which of the three faces to show: their eyes follow the lantern up, and they blink now and
// then, not together.
const gaze = (t, ph, look) => ((t + ph) % 2300 > 2180 ? 1 : look > 0.35 ? 2 : 0);

/**
 * The couple in their boat, u stage pixels to a unit, k device pixels to a stage pixel. The
 * picture that is returned is called every frame as draw(g, { lift, free, light }, t), with the
 * middle of the boat at the waterline at the origin of g. light: how brightly the lantern
 * shines on them, 0 to 1.
 */
export function paintCouple(u, k) {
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
    dress = make(herDress),
    her = [0, 1, 2].map((q) => make((g) => herHead(g, q))),
    legs = make(hisLegs),
    body = make(hisBody),
    collar = make((g) => fill(g, C.shirt, COLLAR)),
    him = [0, 1, 2].map((q) => make((g) => hisHead(g, q))),
    front = make(boatFront),
    all = make();
  return (out, { lift, free, light }, t) => {
    const { g, cv } = all,
      [a, b] = wrists(lift, free),
      up = Math.max(lift * (1 - free * 0.62), free * 0.5),
      // Their eyes follow it up and stay there.
      look = Math.max(lift, free),
      turn = lerp(0, -0.3, lift * (1 - free)) + free * 0.06,
      // He leans back a little to see it.
      lean = look * 0.09,
      breath = Math.sin(t / 700) * 1.2;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, cv.width, cv.height);
    frame(g);
    lay(g, back);
    /* him */
    lay(g, legs);
    hisArm(g, [b[0] - 10, b[1] - 9], up, turn, true, lean);
    about(g, 1040, 570, lean, () => {
      lay(g, body);
      about(g, 932, 340, look * 0.28, () => lay(g, him[gaze(t, 700, look)]));
      lay(g, collar);
    });
    hisArm(g, b, up, turn, false, lean);
    /* her */
    herHair(g, t, look);
    herArm(g, [a[0] + 10, a[1] - 9], up, turn, true);
    lay(g, dress);
    g.save();
    g.translate(-17 * look, 3 * look);
    about(g, 546, 392, -look * 0.2, () => lay(g, her[gaze(t, 0, look)]));
    g.restore();
    herArm(g, [a[0], a[1] + breath * free], up, turn, false);
    lay(g, front);

    /* the light: warm from the lantern between them, night on the side turned away */
    g.globalCompositeOperation = "source-atop";
    const dusk = g.createRadialGradient(MID, 470, 60, MID, 470, 640);
    dusk.addColorStop(0, `rgba(42,30,84,${0.42 * (1 - light)})`);
    dusk.addColorStop(0.45, `rgba(46,28,80,${0.1 + 0.36 * (1 - light)})`);
    dusk.addColorStop(1, "rgba(40,26,76,.4)");
    g.fillStyle = dusk;
    g.fillRect(X, Y, X1 - X, Y1 - Y);
    if (light > 0) {
      const y = footAt(lift) - 60,
        warm = g.createRadialGradient(MID, y, 20, MID, y, 340);
      warm.addColorStop(0, `rgba(255,196,110,${0.42 * light})`);
      warm.addColorStop(1, "rgba(255,170,90,0)");
      g.fillStyle = warm;
      g.fillRect(X, Y, X1 - X, Y1 - Y);
    }
    g.globalCompositeOperation = "source-over";
    about(g, 1402, 460, Math.sin(t / 540) * 0.05, () =>
      hangingLamp(g, 1 + 0.06 * Math.sin(t / 90)),
    );
    out.drawImage(cv, (X - MID) * u, (Y - WATER) * u, cv.width / k, cv.height / k);
  };
}
