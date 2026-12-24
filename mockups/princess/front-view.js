// Kept for reference, not used by the app: the princess facing us, in green. To use her again,
// put this in place of src/drawShow/lanternPrincess.js.
// The princess of the sky-lantern scene (lanternNight.js): a character of our own, the
// Princess of the North Star. A chestnut braid with a wine-red bow, an eight-pointed star on
// a gold band, a pine-green velvet gown and a cream capelet edged with fur.
//
// She is drawn as layers of curves, { d, fill } or { d, line, w }, in units of her own: the
// middle of the lantern she holds is at x = MID, the boat's rail at y = RAIL. She looks up to
// the right. mockups/princess/ has the same layers as SVG.
import { clamp, easeInOut, rgba, sheet } from "./paintKit.js";

export const MID = 440,
  RAIL = 738,
  /** Where the foot of the lantern rests between her hands. */
  FOOT = 62;

const SKIN = "#eaa873",
  SKIN_LOW = "#cf8658",
  HAIR = "#533022",
  HAIR_LIT = "#774a30",
  HAIR_LOW = "#36201a",
  GREEN = "#1d4a38",
  GREEN_LIT = "#2f6a50",
  GREEN_LOW = "#123226",
  WINE = "#8b2832",
  WINE_LIT = "#ab3c42",
  WINE_LOW = "#5e1820",
  CREAM = "#f0dcb8",
  CREAM_LOW = "#cdb087",
  FUR = "#fbecd0",
  GOLD = "#e2b558",
  GOLD_LIT = "#fbdf95";

const n = (v) => Math.round(v * 10) / 10;
const fill = (color, d) => ({ d, fill: color });
const line = (color, w, d) => ({ d, line: color, w });

/* ---------- shapes that are easier to work out than to draw ---------- */

// A smooth line through points, sampled.
function through(pts, step = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i],
      b = pts[i],
      c = pts[i + 1],
      d = pts[i + 2] ?? c;
    for (let j = 0; j < step; j++) {
      const t = j / step,
        f = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts.at(-1));
  return out;
}
const normals = (p) =>
  p.map((_, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  });
// A closed smooth outline through points.
function round(p) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    s = m(p.at(-1), p[0]);
  let d = `M${n(s[0])},${n(s[1])}`;
  p.forEach((q, i) => {
    const e = m(q, p[(i + 1) % p.length]);
    d += `Q${n(q[0])},${n(q[1])} ${n(e[0])},${n(e[1])}`;
  });
  return d + "Z";
}
// A band along a line: from is its near edge and to its far edge, as shares of the width.
function band(pts, width, from = -0.5, to = 0.5) {
  const p = through(pts),
    q = normals(p),
    at = (i, s) => {
      const w = width(i / (p.length - 1));
      return [p[i][0] + q[i][0] * w * s, p[i][1] + q[i][1] * w * s];
    };
  const a = p.map((_, i) => at(i, from)),
    b = p.map((_, i) => at(i, to)).reverse();
  return round([...a, ...b]);
}
// Fur: a band whose edges are made of soft tufts, all combed one way.
function fur(pts, w, seed = 1) {
  const p = through(pts, 40),
    q = normals(p);
  let len = 0;
  const run = p.map((a, i) => (len += i ? Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0));
  const count = Math.max(4, Math.round(len / 13)),
    edge = (side) => {
      const out = [];
      for (let k = 0; k <= count; k++) {
        const put = (share, r) => {
          const at = clamp((k + share) / count, 0, 1) * len,
            i = Math.max(0, run.findIndex((v) => v >= at - 0.01));
          return [p[i][0] + q[i][0] * r * side, p[i][1] + q[i][1] * r * side];
        };
        const wild = Math.sin(k * 2.4 + seed * 5 + side) * 0.5 + 0.5,
          taper = Math.min(1, 0.55 + Math.min(k, count - k) * 0.25);
        out.push([put(0, w * 0.43 * taper), put(0.72, w * (0.53 + 0.09 * wild) * taper)]);
      }
      return out;
    };
  const right = edge(1),
    left = edge(-1);
  let d = `M${n(right[0][0][0])},${n(right[0][0][1])}`;
  const tuft = (tip, next) =>
    (d += `Q${n(tip[0])},${n(tip[1])} ${n(next[0])},${n(next[1])}`);
  for (let k = 0; k < count; k++) tuft(right[k][1], right[k + 1][0]);
  d += `L${n(left[count][0][0])},${n(left[count][0][1])}`;
  for (let k = count; k > 0; k--) tuft(left[k - 1][1], left[k - 1][0]);
  return d + "Z";
}

/* ---------- the parts that keep their shape ---------- */

/** Behind everything: the back of the capelet, open over its lining. */
const capeBack = () => {
  const hem = [
    [334, 372],
    [282, 440],
    [262, 508],
    [300, 556],
    [372, 572],
    [470, 574],
    [572, 562],
    [642, 520],
    [650, 458],
    [622, 392],
  ];
  return [
    fill(
      CREAM_LOW,
      "M400,345C340,362 276,440 262,508C262,548 320,570 400,574L560,566C630,556 662,506 650,458C636,404 600,352 560,340Z",
    ),
    fill(
      "#a98b66",
      "M392,372C342,400 306,462 296,520C330,546 372,552 410,552L560,546C606,536 628,500 620,464C608,420 588,386 566,370Z",
    ),
    fill("#927553", "M392,392C360,430 344,490 348,548L410,552L400,392ZM572,392C592,430 596,490 588,540L556,546L560,392Z"),
    fill(CREAM_LOW, fur(hem.map(([x, y]) => [x, y + 4]), 33, 3)),
    fill(FUR, fur(hem, 29, 1)),
  ];
};

const gown = () => [
  // The skirt, down to the boat.
  fill(GREEN, "M412,590C384,640 340,712 320,800L650,800C626,712 596,640 562,586Z"),
  fill(GREEN_LOW, "M418,596C398,650 372,720 362,800L398,800C404,720 424,650 446,600ZM524,598C538,660 548,730 550,800L584,800C578,724 562,650 542,594Z"),
  fill(GREEN_LIT, "M412,596C388,640 352,706 334,800L352,800C366,716 392,650 420,600ZM556,592C584,650 604,720 614,800L632,800C618,716 592,640 564,590Z"),
  // The bodice.
  fill(GREEN, "M398,372C386,424 382,478 394,520C402,542 410,552 410,564L560,556C562,522 572,482 582,442C588,410 584,384 570,366L482,350Z"),
  fill(GREEN_LOW, "M398,372C386,424 382,478 394,520C402,542 410,552 410,564L446,562C428,520 420,470 432,410ZM508,420C520,470 516,520 506,560L524,559C536,514 536,466 524,420Z"),
  fill(GREEN_LIT, "M560,400C566,440 552,500 546,556L560,555C562,522 572,482 582,442C586,420 584,400 576,384Z"),
  // Gold stitching down the front.
  line(GOLD, 2.4, "M486,384C492,440 488,506 480,552"),
  ...[410, 438, 466, 494, 522].map((y, i) =>
    fill(GOLD_LIT, star(489 - i * 0.8, y, 5.4, 2)),
  ),
  // The sash: two turns, a knot and its ends.
  fill(WINE, "M474,596C458,650 434,714 420,800L532,800C526,716 514,650 504,594Z"),
  fill(WINE_LOW, "M482,598C474,660 462,730 456,800L470,800C476,730 486,660 492,598ZM498,596C502,660 508,730 510,800L522,800C518,720 510,650 504,595Z"),
  fill(WINE, "M408,556C456,564 512,560 559,547C562,562 562,578 565,592C512,606 456,606 411,599C414,584 410,570 408,556Z"),
  fill(WINE_LIT, "M409,561C456,569 512,565 560,552L561,560C512,574 456,577 412,570Z"),
  fill(WINE_LOW, "M412,582C458,589 504,582 563,568L564,574C512,590 460,597 412,589Z"),
  fill(WINE_LIT, "M474,574C484,566 502,566 508,574C513,584 510,598 502,603C492,608 480,606 474,600C468,592 468,581 474,574Z"),
  fill(WINE_LOW, "M482,574C478,584 479,596 484,604L488,605C485,594 485,584 488,573Z"),
];

/** The front of the capelet, over her shoulders and the tops of her sleeves. */
const capeFront = () => [
  fill(CREAM, "M484,356C452,330 412,314 386,326C358,342 352,398 368,440C382,474 418,484 442,466C470,442 488,404 484,356Z"),
  fill(CREAM_LOW, "M476,362C440,366 408,384 390,420C408,398 440,382 474,374ZM470,372C450,396 436,424 430,462C446,434 462,408 478,384Z"),
  fill(CREAM, "M484,356C504,332 544,318 568,332C594,350 600,398 584,428C568,452 540,448 522,428C502,404 490,382 484,356Z"),
  fill(CREAM_LOW, "M492,358C522,358 552,372 570,398C548,384 520,372 494,368ZM494,370C512,384 530,404 540,430C520,416 504,396 494,380Z"),
  fill(CREAM_LOW, fur([[366, 372], [364, 418], [382, 458], [418, 470], [452, 442], [474, 402], [485, 364]], 31, 2)),
  fill(FUR, fur([[362, 366], [361, 414], [380, 452], [416, 464], [449, 436], [471, 398], [483, 362]], 28, 5)),
  fill(CREAM_LOW, fur([[487, 364], [503, 398], [528, 428], [560, 440], [585, 418], [589, 388]], 27, 4)),
  fill(FUR, fur([[486, 362], [504, 394], [530, 423], [561, 434], [585, 412], [589, 382]], 25, 7)),
  // The collar.
  fill(CREAM_LOW, "M478,306C492,306 504,318 504,332C502,344 494,354 484,360C478,344 476,324 478,306Z"),
  fill(CREAM_LOW, fur([[404, 322], [432, 330], [462, 344], [482, 360]], 30, 3)),
  fill(FUR, fur([[404, 317], [432, 325], [462, 340], [482, 356]], 27, 6)),
  fill(FUR, fur([[484, 358], [497, 346], [504, 330], [498, 314], [484, 308]], 21, 8)),
  // The clasp.
  fill("#a87a30", star(484, 361, 14, 6)),
  fill(GOLD, star(484, 359.5, 13, 5.6)),
  fill(GOLD_LIT, "M484,354A5,5 0 1,1 483.9,354Z"),
];

function star(x, y, r, inner, points = 8, turn = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const long = i % 4 === 0 ? r : r * 0.72,
      q = i % 2 ? inner : long,
      a = turn + (i * Math.PI) / points;
    d += `${i ? "L" : "M"}${n(x + Math.cos(a) * q)},${n(y + Math.sin(a) * q)}`;
  }
  return d + "Z";
}

const headBack = () => [
  // The hair behind her neck.
  fill(HAIR_LOW, "M330,170C306,220 306,280 334,330C360,352 404,350 424,316L478,292C498,284 508,262 512,238L470,150Z"),
  // Neck.
  fill(SKIN, "M408,250C418,276 420,300 412,322C432,338 462,352 482,358C474,334 474,298 480,266Z"),
  fill(SKIN_LOW, "M406,250C424,282 452,299 478,300L484,262L430,256ZM474,300C474,324 476,344 482,358L476,355C468,336 468,316 470,299Z"),
];

const face = () => [
  fill(SKIN, "M438,112C462,108 488,130 497,164C508,180 516,198 516.5,220C517,244 511,262 498,268C482,274 452,274 432,269C414,263 403,250 400,226C396,190 404,130 438,112Z"),
  // Shade along the jaw and under the hair.
  fill(SKIN_LOW, "M400,214C402,246 414,262 432,269C452,274 482,274 498,268C480,269 452,268 434,261C416,253 406,238 400,214Z"),
  fill(rgba(SKIN_LOW, 0.55), "M438,112C462,108 488,130 497,164C484,140 464,124 446,124C424,132 408,164 400,206C396,170 408,126 438,112Z"),
  { glow: [428, 214, 27, "226,110,84", 0.55] },
  { glow: [503, 198, 17, "226,110,84", 0.5] },
  // The light of the lantern on her brow and the bridge of her nose.
  fill("rgba(255,226,172,.38)", "M446,132C456,128 468,134 474,146C466,142 454,142 446,148ZM478,176C476,186 482,192 489,197C484,199 474,194 472,186Z"),
  // Ear.
  fill(SKIN, "M396,222C384,218 368,230 366,244C368,258 384,266 398,264C408,262 410,254 406,246Z"),
  fill(SKIN_LOW, "M390,232C380,232 374,240 376,248C382,240 390,240 398,250C402,244 398,234 390,232Z"),
  fill(GOLD, star(391, 268, 7.5, 3)),
  // Near eye.
  fill("#fdf1e2", "M412,198C418,188 424,182 434,181C443,182 447,188 449,193C444,198 438,199.5 432,200C424,201 417,201 412,198Z"),
  fill("#2f1a14", "M428,185C433,180 444,182 447,188C449,194 445,199 437,199.5C429,199 425,191 428,185Z"),
  fill("#7a4a2c", "M432,194C436,198 443,197 446,192C444,190 436,190 432,194Z"),
  fill("#fff", "M433,184.5A2.9,2.9 0 1,1 432.9,184.5ZM441.5,192.5A1.5,1.5 0 1,1 441.4,192.5Z"),
  fill("#1d100e", "M405,200C414,197 419,181 434,178.5C444,179 448,187 451,194C446,188 441,184 434,184C425,185 421,196 414,200C411,201 408,201 405,200Z"),
  line(rgba("#8c4f33", 0.75), 1.5, "M413,189C418,179 427,174 436,174.5C441,175 445,178 447,181"),
  line(rgba("#8c4f33", 0.55), 1.2, "M418,202.5C428,204 438,202.5 445,199"),
  // Far eye.
  fill("#fdf1e2", "M479,184C478,175 482,166 490,165C496,165 499,170 499,175C499,181 496,183.5 490,184C486,185 482,185 479,184Z"),
  fill("#2f1a14", "M482,171C484,165 493,164 497,170C499,176 496,182.5 490,182.5C484,182 480,177 482,171Z"),
  fill("#7a4a2c", "M485,178C488,182 494,181 496.5,176C494,174 488,174 485,178Z"),
  fill("#fff", "M486,169A2.6,2.6 0 1,1 485.9,169ZM493,176.5A1.3,1.3 0 1,1 492.9,176.5Z"),
  fill("#1d100e", "M477.5,185C475.5,173 481,162.5 490,162C495,162 498,165 499.5,168L504,165.5C503.5,169.5 502,172 499.5,173C497,168 494,166.5 490,166.5C483,167 479.5,175 479.8,184Z"),
  line(rgba("#8c4f33", 0.7), 1.4, "M477,170C479,161 485,157.5 491,158"),
  // Brows.
  fill(HAIR, "M406,180C413,167 427,158 443,157.5C445,160 444,163 441,163.5C427,164.5 416,170 406,180Z"),
  fill(HAIR, "M470,154C468,149 475,144.5 484,145C491,146.5 495,151 497,158C490,152 479,150 470,154Z"),
  // Nose.
  line("#c1764c", 2, "M480,190C485,195 492,198 492.5,205C493,210 489,213 484,213"),
  fill("#b9683f", "M474.5,214C476,208 481,207.5 482.5,210C480,210.5 477.5,212 474.5,214Z"),
  // A smile, a little open.
  fill("#6d2522", "M456,233C468,238 488,234 503,220C502,232 494,242 480,243C469,243 461,239 456,233Z"),
  fill("#fff6e8", "M462,235C474,238 490,233 501,224C499,231 492,235.5 480,237.5C472,238.3 466,237.5 462,235Z"),
  fill("#c4564a", "M454,232C464,232 474,222.5 485,221C488,222.5 491,220.5 495,219C499,218.5 502,219.5 505,218.5C499,228 480,236 454,232Z"),
  fill("#d86e5e", "M459,236C468,241 488,240.5 501,227C500,238 492,245.5 480,246C470,245.5 463,241 459,236Z"),
  fill("rgba(255,226,200,.5)", "M478,243C485,243 491,240 494,236C492,242 486,245 478,243Z"),
  line(rgba("#b9683f", 0.7), 1.6, "M452,229C451,232 452,235 454,236.5"),
];

const hair = () => [
  // The far side, with the wisps beside her cheek.
  fill(HAIR, "M432,92C456,86 474,100 482,108C498,112 510,126 512,143C524,156 527,174 516,190C520,204 533,214 529,234C527,240 524,244 521,246C526,230 524,216 514,204C510,196 509,186 500,176C499,156 486,130 462,116C452,112 444,112 438,116Z"),
  fill(HAIR_LOW, "M462,116C482,124 498,148 500,176C503,180 506,184 508,188C516,170 514,146 502,130C492,118 476,112 462,116Z"),
  fill(HAIR_LIT, "M470,100C488,108 504,122 508,142C500,126 486,114 466,106Z"),
  fill(HAIR, "M514,238C514,254 527,264 528,278C528,290 519,300 507,302C518,294 523,284 520,272C517,262 511,254 512,244Z"),
  // The near side: from the parting back over her ear into the braid.
  fill(HAIR, "M440,90C384,84 332,118 316,176C312,190 313,200 312,206C296,220 293,248 309,262C294,284 294,314 326,324C350,334 386,334 404,318C396,300 384,284 386,262C382,250 388,236 396,224C398,206 399,192 404,182C420,168 432,140 438,116Z"),
  fill(HAIR_LOW, "M310,262C308,280 316,304 340,322C366,330 392,328 404,318C396,300 384,284 385,262C378,260 370,252 366,244C346,252 326,254 310,262Z"),
  fill(HAIR_LOW, "M399,196C372,214 340,222 318,252C326,226 352,212 376,200C388,194 396,186 402,180ZM322,186C346,166 372,150 392,118C376,132 340,150 322,186Z"),
  fill(HAIR_LIT, "M334,150C350,122 378,102 410,98C384,110 358,130 346,158C334,170 326,180 320,194C320,176 326,162 334,150ZM410,140C396,166 362,184 330,202C356,196 388,184 404,162C414,146 422,132 426,118C420,126 414,132 410,140ZM392,212C368,232 332,242 314,268C334,254 372,248 390,226Z"),
  line(HAIR_LOW, 1.8, "M428,112C414,140 384,172 338,190M396,200C370,222 334,232 318,246M352,300C340,292 330,280 328,268M432,120C426,146 414,166 402,178"),
  line(HAIR_LIT, 1.6, "M368,256C346,262 330,274 326,290M378,264C360,272 348,284 346,300"),
  // The fringe.
  fill(HAIR, "M438,96C432,122 422,146 402,182C418,170 432,152 437,128C443,138 443,152 438,162C450,152 453,134 446,116C462,114 474,128 474,142C472,152 466,156 460,157C480,152 486,132 474,116C464,102 450,96 438,96Z"),
  fill(HAIR_LIT, "M442,104C458,102 472,112 476,126C468,116 456,110 444,112ZM434,112C430,132 422,150 412,166C420,146 426,130 428,112Z"),
  // A lock before the ear.
  fill(HAIR, "M400,180C392,206 396,240 420,252C408,232 404,206 408,184ZM396,214C384,234 378,262 392,284C388,262 392,240 402,222Z"),
  // The gold band and its star.
  fill("#b07d30", "M352,166C362,128 392,104 424,99C446,96 462,99 474,107C460,103 444,103 428,107C398,112 372,134 352,166Z"),
  fill(GOLD, "M352,164C361,126 391,101 424,96C446,93 462,97 473,105C458,100 442,100 427,103C397,108 371,130 352,164Z"),
  line(GOLD_LIT, 1.6, "M360,142C372,120 394,104 420,99"),
  fill("#b07d30", star(424, 90, 25, 8.5, 8, -1.75)),
  fill(GOLD, star(424, 88, 25, 8.5, 8, -1.75)),
  fill(GOLD_LIT, star(424, 88, 15, 5.5, 8, -1.75)),
];

// The braid hangs from behind her ear over the front of her shoulder; it swings as one piece.
const BRAID = [368, 300];
const braid = () => {
  const out = [],
    rows = 11;
  // One strand, from the outside down and across the middle, where the next one covers its end.
  const lobe = (cx, y, s, sd) => {
    const p = (x, dy) => `${n(cx + sd * x * s)},${n(y + dy * s)}`;
    return [
      fill(HAIR_LOW, `M${p(22, 74)}C${p(-8, 66)} ${p(-44, 44)} ${p(-46, 12)}C${p(-46, -8)} ${p(-30, -22)} ${p(-8, -30)}C${p(12, -10)} ${p(26, 30)} ${p(22, 74)}Z`),
      fill(HAIR, `M${p(18, 68)}C${p(-10, 60)} ${p(-41, 40)} ${p(-43, 12)}C${p(-42, -4)} ${p(-28, -17)} ${p(-9, -24)}C${p(8, -6)} ${p(21, 28)} ${p(18, 68)}Z`),
      fill(HAIR_LIT, `M${p(-41, 14)}C${p(-41, -2)} ${p(-28, -14)} ${p(-13, -20)}C${p(-26, -4)} ${p(-24, 20)} ${p(-4, 48)}C${p(-24, 40)} ${p(-39, 28)} ${p(-41, 14)}Z`),
      line(HAIR_LOW, 1.5 * s, `M${p(-11, -20)}C${p(-16, 4)} ${p(-6, 32)} ${p(13, 58)}M${p(-3, -14)}C${p(-2, 8)} ${p(6, 32)} ${p(16, 54)}`),
    ];
  };
  for (let i = 0; i < rows; i++) {
    const q = i / (rows - 1),
      y = 312 + q * 250,
      cx = 372 - 30 * Math.sin(q * 1.5) + 4 * Math.sin(q * 5);
    out.push(...lobe(cx, y, 0.96 - 0.36 * q, i % 2 ? -1 : 1));
  }
  const x = 340;
  // Below the bow it hangs loose.
  out.push(
    fill(HAIR_LOW, `M${x - 14},612C${x - 34},650 ${x - 30},700 ${x - 8},742C${x + 14},716 ${x + 26},660 ${x + 15},612Z`),
    fill(HAIR, `M${x - 11},612C${x - 28},650 ${x - 24},696 ${x - 6},732C${x + 10},704 ${x + 18},660 ${x + 9},612Z`),
    fill(HAIR_LIT, `M${x - 6},620C${x - 18},654 ${x - 15},690 ${x - 6},716C${x - 6},684 ${x - 4},650 ${x + 1},620Z`),
    // The bow.
    fill(WINE_LOW, `M${x - 4},614C${x - 16},650 ${x - 40},680 ${x - 52},720C${x - 34},704 ${x - 26},700 ${x - 18},704C${x - 4},680 ${x + 4},644 ${x + 4},614Z`),
    fill(WINE, `M${x - 6},614C${x - 20},648 ${x - 42},680 ${x - 52},720C${x - 38},706 ${x - 32},702 ${x - 26},702C${x - 12},676 ${x - 4},644 ${x},614Z`),
    fill(WINE, `M${x},614C${x + 10},646 ${x + 14},684 ${x + 12},726C${x + 20},714 ${x + 26},708 ${x + 36},706C${x + 34},670 ${x + 24},640 ${x + 8},612Z`),
    fill(WINE_LOW, `M${x + 2},616C${x + 14},650 ${x + 20},684 ${x + 20},714L${x + 27},709C${x + 26},676 ${x + 18},644 ${x + 7},614Z`),
    fill(WINE, `M${x},606C${x - 18},592 ${x - 48},592 ${x - 60},616C${x - 58},634 ${x - 50},646 ${x - 42},650C${x - 28},646 ${x - 12},630 ${x},612Z`),
    fill(WINE_LIT, `M${x - 6},603C${x - 24},594 ${x - 46},598 ${x - 56},616C${x - 42},604 ${x - 24},602 ${x - 6},608Z`),
    fill(WINE_LOW, `M${x - 4},611C${x - 20},614 ${x - 40},626 ${x - 46},648L${x - 42},650C${x - 28},646 ${x - 12},630 ${x - 2},614Z`),
    fill(WINE, `M${x},606C${x + 18},594 ${x + 46},602 ${x + 58},632C${x + 54},648 ${x + 46},656 ${x + 36},658C${x + 22},650 ${x + 10},632 ${x},612Z`),
    fill(WINE_LIT, `M${x + 6},604C${x + 24},598 ${x + 46},610 ${x + 55},632C${x + 42},616 ${x + 22},608 ${x + 6},610Z`),
    fill(WINE_LOW, `M${x + 4},612C${x + 20},618 ${x + 38},634 ${x + 41},657L${x + 36},658C${x + 22},650 ${x + 10},632 ${x + 2},615Z`),
    fill(WINE_LIT, `M${x - 11},604C${x - 6},596 ${x + 7},596 ${x + 12},604C${x + 14},612 ${x + 8},620 ${x},620C${x - 8},620 ${x - 14},612 ${x - 11},604Z`),
    fill(WINE_LOW, `M${x - 9},612C${x - 4},620 ${x + 6},620 ${x + 11},611C${x + 10},618 ${x + 5},622 ${x},622C${x - 5},622 ${x - 9},618 ${x - 9},612Z`),
  );
  return out;
};

/* ---------- her arms ---------- */

const mixPt = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
// Shoulder, elbow and wrist while she holds the lantern, and once she has let go.
const ARMS = {
  left: { hold: [[398, 418], [282, 306], [234, 142]], open: [[398, 422], [272, 344], [150, 236]] },
  right: { hold: [[560, 412], [672, 298], [646, 142]], open: [[560, 416], [688, 334], [808, 226]] },
};

function sleeve([s, e, w], sd) {
  // Round at the elbow: the line passes just inside it.
  const a = mixPt(s, e, 0.72),
    b = mixPt(e, w, 0.28),
    m = mixPt(mixPt(a, b, 0.5), e, 0.5),
    pts = [s, a, m, b, w],
    width = (q) => 66 - 20 * q - 14 * q ** 3,
    cuff = [mixPt(b, w, 0.9), mixPt(b, w, 1.02)];
  return [
    fill(GREEN, band(pts, width)),
    fill(GREEN_LOW, band(pts, width, sd < 0 ? -0.5 : 0.2, sd < 0 ? -0.2 : 0.5)),
    fill(GREEN_LIT, band(pts, (q) => width(q) * (0.4 + 0.6 * Math.sin(Math.PI * q)), sd < 0 ? 0.24 : -0.44, sd < 0 ? 0.44 : -0.24)),
    line(GREEN_LOW, 2.2, `M${n(m[0] - sd * 16)},${n(m[1] - 4)}Q${n(m[0])},${n(m[1] + 5)} ${n(m[0] + sd * 12)},${n(m[1] - 6)}M${n(m[0] - sd * 14)},${n(m[1] + 12)}Q${n(m[0])},${n(m[1] + 17)} ${n(m[0] + sd * 10)},${n(m[1] + 8)}`),
    fill(FUR, fur(cuffLine(cuff), 17, 2 + sd)),
    line(GOLD, 2.4, `M${cuffLine([mixPt(b, w, 0.78), mixPt(b, w, 0.9)]).map((p) => p.map(n).join()).join("L")}`),
  ];
}
// A line across the wrist.
function cuffLine([a, b]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    x = (-(b[1] - a[1]) / l) * 17,
    y = ((b[0] - a[0]) / l) * 17;
  return [[b[0] - x, b[1] - y], [b[0] + (b[0] - a[0]) * 0.2, b[1] + (b[1] - a[1]) * 0.2], [b[0] + x, b[1] + y]];
}

// Her hand from the wrist up; the lantern is on its sd side. The fingers follow the paper
// while she holds it and open one after another as it leaves.
function hand([, e, w], sd, free) {
  const turn = Math.atan2(w[0] - e[0], e[1] - w[1]) * 0.6,
    c = Math.cos(turn),
    s = Math.sin(turn),
    at = (x, y) => `${n(w[0] + sd * x * c - y * s)},${n(w[1] + sd * x * s + y * c)}`,
    out = [];
  const finger = (x, y, len, a, bend, wide) => {
    const kx = x + Math.sin(a) * len * 0.55,
      ky = y - Math.cos(a) * len * 0.55,
      tx = kx + Math.sin(a + bend) * len * 0.5,
      ty = ky - Math.cos(a + bend) * len * 0.5,
      d = `M${at(x, y)}Q${at(kx, ky)} ${at(tx, ty)}`;
    out.push(line(SKIN_LOW, wide + 2.4, d), line(SKIN, wide, d));
  };
  // Thumb first: it lies behind the palm.
  finger(10, -26, 43, 0.62 + 0.2 * free, -0.3 + 0.5 * free, 10.5);
  const palm = `M${at(-13, 8)}C${at(-14, -10)} ${at(-22, -26)} ${at(-19, -50)}C${at(-12, -60)} ${at(10, -61)} ${at(16, -52)}C${at(20, -36)} ${at(16, -14)} ${at(12, 8)}Z`;
  [
    [-13.5, -47, 42, -0.1, 8.6],
    [-4.8, -52, 53, -0.03, 9.4],
    [4.6, -53, 56, 0.03, 9.6],
    [13, -48, 49, 0.09, 9.4],
  ].forEach(([x, y, len, a, wide], i) => {
    const q = easeInOut(clamp(free * 1.45 - i * 0.15, 0, 1));
    finger(x, y, len, a * (1 + 1.5 * q) + 0.06 - 0.1 * q, 0.24 - 0.62 * q + 0.07 * i * q, wide);
  });
  out.push(
    fill(SKIN, palm),
    fill(rgba(SKIN_LOW, 0.7), `M${at(-13, 8)}C${at(-14, -10)} ${at(-22, -26)} ${at(-19, -50)}C${at(-15, -34)} ${at(-9, -14)} ${at(-7, 8)}Z`),
    line(rgba(SKIN_LOW, 0.8), 1.8, `M${at(14, -30)}C${at(6, -28)} ${at(1, -20)} ${at(1, -10)}`),
  );
  return out;
}

const pose = (arm, free) => arm.hold.map((p, i) => mixPt(p, arm.open[i], free));

/** Everything in order, for the SVG files. */
export const princess = (free = 0) => {
  const l = pose(ARMS.left, free),
    r = pose(ARMS.right, free);
  return [
    ...capeBack(), ...gown(),
    ...hand(l, 1, free), ...sleeve(l, -1), ...hand(r, -1, free), ...sleeve(r, 1),
    ...headBack(), ...capeFront(), ...face(), ...hair(), ...braid(),
  ];
};

/* ---------- painting ---------- */

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// A colour in the dark, and under the lantern.
const toned = (color, light) => {
  if (color[0] !== "#" || color.length !== 7) return color;
  const night = [13, 14, 40],
    warm = [255, 196, 120];
  return `rgb(${rgb(color).map((v, i) => {
    const dark = v * 0.3 + night[i] * 0.7,
      lit = v * 0.9 + (v / 255) * warm[i] * 0.16;
    return Math.round(Math.min(255, dark + (lit - dark) * light));
  })})`;
};

function paint(g, layers, light) {
  g.lineCap = g.lineJoin = "round";
  for (const o of layers) {
    if (o.glow) {
      const [x, y, r, c, a] = o.glow,
        q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      continue;
    }
    const p = new Path2D(o.d);
    if (o.fill) {
      g.fillStyle = light === undefined ? o.fill : toned(o.fill, light);
      g.fill(p);
    } else {
      g.strokeStyle = light === undefined ? o.line : toned(o.line, light);
      g.lineWidth = o.w;
      g.stroke(p);
    }
  }
}

/**
 * Paints her once, u stage pixels to one of her units, k canvas pixels to one of the stage.
 * The result draws her into g with the middle of the boat's rail at the origin: face, 1 or -1,
 * is the way she looks; free, 0 to 1, how far her arms have opened; light, how much of the
 * lantern's light reaches her.
 */
export function paintPrincess(u, k) {
  const X = 230,
    Y = 40;
  // Each part twice, in the dark and lit from above, laid over one another as the light changes.
  const part = (layers) =>
    [0, 1].map((lit) => {
      const s = sheet(450 * u, (RAIL + 44 - Y) * u, k),
        { g } = s;
      g.scale(u, u);
      g.translate(-X, -Y);
      paint(g, layers);
      g.globalCompositeOperation = "source-atop";
      if (lit) {
        const q = g.createLinearGradient(0, 70, 0, RAIL);
        q.addColorStop(0, "rgba(255,206,132,.2)");
        q.addColorStop(0.45, "rgba(255,176,104,.08)");
        q.addColorStop(1, "rgba(14,12,38,.5)");
        g.fillStyle = q;
      } else g.fillStyle = "rgba(13,14,40,.7)";
      g.fillRect(X, Y, 450, RAIL + 44 - Y);
      return s;
    });
  const back = part([...capeBack(), ...gown()]),
    neck = part(headBack()),
    front = part(capeFront()),
    head = part([...face(), ...hair()]),
    plait = part(braid());
  return (g, face, free, light, t) => {
    const show = ([dark, lit]) => {
      g.drawImage(dark.cv, X, Y, dark.w / u, dark.h / u);
      if (light <= 0) return;
      const was = g.globalAlpha;
      g.globalAlpha = was * light;
      g.drawImage(lit.cv, X, Y, lit.w / u, lit.h / u);
      g.globalAlpha = was;
    };
    const about = (x, y, a, f) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.translate(-x, -y);
      f();
      g.restore();
    };
    const breath = Math.sin(t / 640),
      air = Math.sin(t / 420);
    g.save();
    g.scale(u * face, u);
    g.translate(-MID, -RAIL);
    show(back);
    // Her arms float a little once they are open.
    for (const [arm, sd] of [[ARMS.left, -1], [ARMS.right, 1]]) {
      const p = pose(arm, free);
      p[2][1] += free * breath * 5;
      p[1][1] += free * breath * 2;
      paint(g, [...hand(p, -sd, free), ...sleeve(p, sd)], light);
    }
    const nod = -0.045 * free + 0.006 * breath;
    about(446, 300, nod, () => show(neck));
    show(front);
    about(446, 300, nod, () => show(head));
    about(...BRAID, 0.012 * air + 0.025 * free, () => show(plait));
    g.restore();
  };
}
