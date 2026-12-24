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
  skinLow: "#c98058",
  hair: "#dca04a",
  hairLit: "#efc577",
  hairLow: "#a96d35",
  rose: "#c4707a",
  roseLit: "#d98f92",
  roseLow: "#96495c",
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

/* ---------- her ---------- */

// Her long hair: locks from the crown down her back, [points, widths, colour].
const LOCKS = [
  [[[508, 330], [470, 396], [420, 436], [392, 490], [378, 540], [340, 566]], [20, 40, 46, 44, 30, 3], "hairLow"],
  [[[526, 300], [500, 380], [470, 452], [452, 520], [436, 606]], [50, 84, 100, 100, 66], "hairLow"],
  [[[512, 296], [476, 366], [446, 420], [414, 470], [396, 530], [366, 584]], [34, 58, 68, 68, 54, 4], "hair"],
  [[[526, 320], [506, 400], [470, 458], [456, 520], [420, 600]], [36, 52, 56, 52, 14], "hair"],
  [[[504, 300], [466, 362], [436, 408], [398, 456], [380, 512], [344, 540]], [12, 26, 32, 32, 24, 2], "hairLit"],
  [[[516, 340], [496, 410], [458, 470], [444, 530], [398, 592]], [8, 18, 20, 18, 2], "hairLit"],
  [[[530, 350], [522, 420], [490, 480], [484, 540], [452, 606]], [16, 26, 28, 26, 12], "hair"],
  [[[528, 370], [512, 430], [482, 486], [472, 560]], [3, 8, 8, 2], "hairLit"],
];

function herHair(g, t, lean) {
  for (const [i, [pts, widths, c]] of LOCKS.entries()) {
    const curve = through(pts, 5),
      wavy = curve.map(([x, y], j) => {
        const q = j / (curve.length - 1);
        return [
          x +
            // Long waves, and the air moving through them.
            Math.sin(y / 17 + i * 0.35) * 7.5 * Math.min(1, q * 1.6) +
            Math.sin(t / 520 - q * 2.4 - i * 0.5) * 7 * q -
            lean * 34 * (1 - q),
          y + lean * 8 * (1 - q),
        ];
      });
    fill(g, C[c], ribbon(wavy, widths));
  }
}

function herHead(g) {
  // The far side of her hair, the neck, and the face from the side.
  fill(g, C.hairLow, "M584,340C602,352 604,376 598,398C590,404 578,396 574,384Z");
  fill(g, C.skinLow, "M548,330C556,362 552,384 536,404L592,414C584,392 584,368 594,346Z");
  fill(
    g,
    C.skin,
    "M556,262C580,248 600,254 603,272C604,282 605,288 608,294C611,299 616,302 619,305C621,309 618,312 613,313C612,316 614,318 616,320C619,322 618,325 615,326C617,329 616,332 613,334C618,342 615,351 604,354C590,357 570,352 554,338L540,300Z",
  );
  g.save();
  g.globalAlpha = 0.34;
  g.fillStyle = "#d0605c";
  g.beginPath();
  g.ellipse(586, 317, 11, 8, -0.3, 0, TAU);
  g.fill();
  g.restore();
  fill(g, "#cd6f64", "M605,325C609,323 613,320 616,320C619,322 618,325 615,326C617,329 616,331 613,332C609,331 607,329 605,325Z");
  line(g, "#8f4440", 2, "M599,324C605,327 611,327 616,326");
  // Her eye, turned up to the light.
  fill(g, "#fff3e0", "M575,298C580,284 593,279 601,286C603,296 592,304 575,298Z");
  fill(g, C.ink, "M588,281C597,278 603,286 600,295C594,301 584,295 588,281Z");
  fill(g, "#fff3e0", "M595,283C598,283 599,287 597,289C594,289 593,285 595,283Z");
  line(g, C.ink, 3.2, "M569,297C577,283 591,276 602,284");
  line(g, C.hairLow, 3.2, "M572,274C579,264 590,262 598,267");
  // Her hair, swept back from the face, over the ear.
  fill(
    g,
    C.hair,
    "M606,272C604,238 576,222 546,228C502,234 472,272 470,318C468,352 456,372 442,402C434,420 436,436 428,456C452,450 474,436 486,414C496,428 494,444 490,460C512,440 524,416 526,392C540,376 550,356 551,336C553,306 566,282 586,268C594,263 602,264 606,272Z",
  );
  // Her ear, with a gold leaf hung from it.
  fill(g, C.skin, "M541,318C548,310 560,314 559,326C558,338 548,344 543,336C540,331 538,324 541,318Z");
  line(g, C.skinLow, 2.2, "M546,322C551,318 555,323 551,330");
  g.fillStyle = C.gold;
  leaf(g, 549, 342, 20, 1.6);
  g.lineCap = "round";
  line(g, C.hairLit, 7, "M588,250C556,240 520,260 504,300");
  line(g, C.hairLit, 4, "M592,262C558,268 528,298 512,340C508,362 502,378 494,392");
  line(g, C.hairLow, 2.6, "M574,238C538,240 502,268 490,318C486,352 472,380 462,410M574,274C546,290 530,318 524,352C520,378 512,396 500,412");
  line(g, C.hairLit, 6, "M482,322C480,352 464,384 452,416");
  // A sprig of gold leaves round the back of it.
  line(g, C.gold, 2.6, "M474,330C486,312 508,290 530,276");
  g.fillStyle = "#f6dfa4";
  for (let i = 0; i < 6; i++) {
    const q = i / 5,
      x = 478 + q * 50,
      y = 326 - q * 49;
    leaf(g, x, y, 13, -1.75);
    leaf(g, x, y, 13, 0.25);
  }
}

function herDress(g) {
  // The skirt over her knees.
  fill(
    g,
    C.rose,
    "M484,516C462,548 428,584 402,612L402,640L752,640C742,606 724,578 700,562C676,550 620,556 584,560L560,510Z",
  );
  fill(g, C.roseLow, "M484,516C462,548 428,584 402,612L402,640L500,640C492,600 500,560 520,524Z");
  line(g, C.roseLit, 5, "M606,564C650,556 682,556 700,568C720,584 734,606 742,628");
  line(g, C.roseLow, 3.5, "M690,580C704,596 712,612 716,630M650,582C660,598 664,614 666,632");
  // The bodice, open at the neck.
  fill(g, C.skin, "M524,398L594,398L592,440L582,470Z");
  fill(
    g,
    C.roseLow,
    "M534,394C504,402 494,440 492,486L482,528L606,540C614,500 610,436 594,400L582,464Z",
  );
  line(g, C.gold, 8, "M536,397C552,420 570,444 582,466C590,444 594,420 594,404");
  line(g, C.goldLow, 2, "M543,404C556,424 572,446 582,461");
  line(g, C.gold, 15, "M486,520C516,532 546,538 578,538");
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
  fill(g, far ? C.skinLow : C.skin, ribbon([mid(e, w, 0.1), mid(e, w, 0.55), w], [38, 34, 23]));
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
  hand(g, w, turn, 1, 1, far ? C.skinLow : C.skin, far ? null : C.skinLow);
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

function hisHead(g) {
  fill(g, C.skinLow, "M892,322C898,346 908,362 922,378L968,324L954,280L910,290Z");
  fill(
    g,
    C.skin,
    "M858,236C846,244 844,262 849,280C846,289 838,297 840,305C843,310 850,310 855,310C852,313 851,316 855,318C853,321 854,324 858,326C857,336 862,344 874,343C894,341 912,326 922,306L934,262L900,232Z",
  );
  line(g, "#8f4440", 2.4, "M857,318C865,319 872,316 876,310");
  fill(g, "#fbeedb", "M856,277C862,270 872,269 880,274C874,282 864,284 856,277Z");
  fill(g, C.ink, "M859,271C866,268 870,273 868,280C862,283 857,278 859,271Z");
  line(g, C.ink, 2.8, "M854,276C860,269 872,267 882,273");
  line(g, C.curl, 6, "M850,262C858,256 870,256 882,262");
  g.save();
  g.globalAlpha = 0.25;
  g.fillStyle = "#d0605c";
  g.beginPath();
  g.ellipse(882, 299, 11, 8, 0.3, 0, TAU);
  g.fill();
  g.restore();
  // His hair, all curls.
  fill(
    g,
    C.curl,
    "M846,274C848,258 852,248 864,238C870,252 884,262 906,262L908,284C916,268 922,300 926,300C938,314 956,318 972,308C984,298 972,292 982,280C972,276 978,266 974,256C984,244 976,232 968,228C970,214 956,204 944,204C932,192 914,196 902,194C886,186 870,192 862,202C846,198 830,208 830,220C814,224 806,240 814,252C808,264 818,274 828,270C830,280 840,284 846,274Z",
  );
  fill(g, C.skin, "M914,268C920,254 936,256 937,272C938,288 928,298 920,292C914,286 912,276 914,268Z");
  line(g, C.skinLow, 2.6, "M920,272C924,264 932,268 930,276C929,282 926,284 924,286");
  line(
    g,
    C.curlLit,
    4,
    "M828,232C838,220 852,222 858,230M868,210C884,204 900,208 908,220M922,214C938,214 950,222 954,234M880,238C894,232 910,236 916,246M950,252C960,256 964,268 958,278M944,290C952,298 962,300 968,298",
  );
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
    far ? [50, 54, 54, 52] : [80, 72, 62, 56],
  );
  fill(g, far ? C.shirtLow : C.shirt, sleeve);
  if (!far) {
    g.save();
    g.clip(sleeve);
    // Its lower side is in shade.
    const d = Math.hypot(e[0] - s[0], e[1] - s[1]),
      nx = ((e[1] - s[1]) / d) * 32,
      ny = (-(e[0] - s[0]) / d) * 32;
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
    her = make(herHead),
    legs = make(hisLegs),
    body = make(hisBody),
    collar = make((g) => fill(g, C.shirt, COLLAR)),
    him = make(hisHead),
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
      about(g, 932, 340, look * 0.28, () => lay(g, him));
      lay(g, collar);
    });
    hisArm(g, b, up, turn, false, lean);
    /* her */
    herHair(g, t, look);
    herArm(g, [a[0] + 10, a[1] - 9], up, turn, true);
    lay(g, dress);
    g.save();
    g.translate(-17 * look, 3 * look);
    about(g, 546, 392, -look * 0.2, () => lay(g, her));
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
