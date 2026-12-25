/* Card pictures of the scenes made of paper, ink and what lies on a desk. Each scene has
   two, [Members, Guests]. */
import {
  at,
  beam,
  box,
  church,
  circle,
  dice,
  DIM,
  dots,
  FAINT,
  fill,
  fir,
  flake,
  FULL,
  HIGH,
  house,
  LIGHT,
  line,
  MID,
  n1,
  oval,
  quiet,
  ring,
  SOFT,
  spark,
  star,
  times,
  written,
} from "./kit";
import type { Pair } from "./toys";

/* ---------- book: the storybook, its pages turning ---------- */

const openBook =
  fill("M-66 -8Q-34 -22 0 -6Q34 -22 66 -8V8Q34 -4 0 10Q-34 -4 -66 8Z", SOFT) +
  fill("M-62 -70Q-30 -84 0 -66V-4Q-30 -20 -62 -8Z", HIGH) +
  fill("M62 -70Q30 -84 0 -66V-4Q30 -20 62 -8Z", LIGHT) +
  line("M0 -66V-4", SOFT, 3) +
  line(
    "M12 -56Q34 -66 52 -60M12 -44Q34 -54 52 -48M12 -32Q34 -42 52 -36M12 -20Q26 -28 40 -27",
    SOFT,
    2.6,
  ) +
  star(-31, -50, 13, SOFT) +
  line("M-52 -22Q-32 -32 -12 -22", SOFT, 3);
const book: Pair = [
  quiet(
    at(72, 298, 1.02, openBook),
    line("M40 206C10 176 70 150 34 112S44 60 26 30", DIM, 2.4),
    star(26, 34, 12),
    star(54, 92, 7, HIGH, 12),
    spark(18, 134, 9),
    spark(60, 162, 8),
    spark(30, 190, 6),
    line("M150 300H600", DIM, 2.4),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    // The pages seen from the side as they turn, one after another.
    times(7, (i) => {
      const x = 640 - i * 17;
      const top = 96 + i * i * 3.4;
      return fill(
        `M640 300L${x - 26} ${n1(top + 14)}Q${x - 6} ${n1(top - 14)} ${x + 26} ${n1(top)}L660 300Z`,
        [0.3, 0.36, 0.42, 0.5, 0.58, 0.68, 0.8][i],
      );
    }),
    fill("M430 300Q520 262 640 284V314H430Z", HIGH),
    line("M452 303Q530 274 620 290M470 309Q540 286 620 300", SOFT, 2.6),
    star(596, 62, 13),
    star(548, 40, 7, HIGH, 14),
    spark(604, 28, 7),
    spark(530, 220, 8),
    spark(496, 252, 6),
    line("M20 300H410", DIM, 2.4),
  ) + dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]),
];

/* ---------- typewriter: the machine, and what it has typed ---------- */

const key = (x: number, y: number, r: number, mark = "") =>
  circle(x, y, r, HIGH) +
  ring(x, y, r * 0.74, SOFT, r * 0.13) +
  at(x, y, r / 14, mark);
const typewriterArt =
  fill("M-26 -142H30V-86H-26Z", HIGH) +
  at(-17, -130, 1, written(38, 4, 10, SOFT)) +
  box(-54, -94, 108, 15, LIGHT, 7) +
  box(-62, -92, 9, 11, FULL, 3) +
  box(53, -92, 9, 11, FULL, 3) +
  line("M60 -96L68 -108", FULL, 4) +
  fill("M-46 -80H46L52 -46H-52Z", MID) +
  fill("M-28 -76H28L20 -58H-20Z", DIM) +
  fill("M-52 -46H52L64 0H-64Z", SOFT) +
  line("M-64 0H64", HIGH, 5) +
  times(3, (r) =>
    times(8 - (r === 2 ? 1 : 0), (i) =>
      circle(-42 + i * 12 + (r === 2 ? 6 : 0), -37 + r * 13, 4.4, FULL),
    ),
  );
const typewriter: Pair = [
  quiet(
    at(68, 292, 1, typewriterArt),
    line("M0 294H620", LIGHT, 2.6),
    line("M0 304H620", DIM, 2),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    fill("M540 -6H640V196C630 220 596 214 590 194Q580 170 540 178Z", MID),
    fill("M590 194Q580 170 540 178Q534 196 552 204Q574 212 590 194Z", HIGH),
    at(554, 22, 1, written(90, 9, 16, HIGH)),
    key(470, 290, 17, line("M-6 6L0 -7L6 6M-4 2H4", MID, 2.4)),
    key(
      510,
      290,
      17,
      line("M-4 -6V6M-4 -6H1Q6 -3 1 0H-4M1 0Q7 3 1 6H-4", MID, 2.4),
    ),
    key(550, 290, 17, line("M5 -5Q-6 -9 -6 0T5 5", MID, 2.4)),
    key(590, 290, 17, star(0, 0, 8, MID)),
    key(490, 252, 15, line("M-5 -5L5 5M5 -5L-5 5", MID, 2.4)),
    key(528, 252, 15, line("M0 -6V6M-6 0H6", MID, 2.4)),
    key(566, 252, 15, line("M-5 -5H5V5H-5Z", MID, 2.4)),
    key(604, 252, 15, ring(0, 0, 5, MID, 2.4)),
    key(430, 296, 14, line("M-5 0H5", MID, 2.4)),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [120, 292],
      [260, 298, 2.4],
    ),
];

/* ---------- popup: paper that stands up ---------- */

const cutTree = (h: number, a: number) =>
  fill(
    `M0 ${-h}L${h * 0.17} ${-h * 0.66}H${h * 0.09}L${h * 0.25} ${-h * 0.34}H${h * 0.13}L${h * 0.33} 0H${-h * 0.33}L${-h * 0.13} ${-h * 0.34}H${-h * 0.25}L${-h * 0.09} ${-h * 0.66}H${-h * 0.17}Z`,
    a,
  ) +
  line(`M0 ${-h}V0`, FAINT, 2) +
  fill(`M-7 0H7L11 9H-3Z`, HIGH);
const sheetEdge = (y: number, a: number) =>
  fill(
    `M0 314V${y}L70 ${y - 12}L140 ${y}L210 ${y - 12}L280 ${y}L350 ${y - 12}L420 ${y}L490 ${y - 12}L560 ${y}L620 ${y - 12}V314Z`,
    a,
  );
const deer =
  fill(
    "M-32 -60C-30 -74 -14 -74 0 -72C10 -71 17 -77 21 -88L27 -106C29 -114 35 -119 42 -117L57 -109C61 -106 60 -101 54 -101L42 -98C39 -86 37 -72 31 -58C28 -50 22 -45 16 -45C4 -42 -8 -42 -20 -46C-30 -48 -34 -52 -32 -60Z",
    HIGH,
  ) +
  fill(
    "M29 -56C27 -40 27 -26 25 0h-7C18 -20 17 -34 12 -50ZM14 -52C12 -36 10 -26 9 0H2C3 -20 2 -34 2 -50ZM-32 -62C-33 -46 -24 -38 -31 -24L-28 0h-7L-39 -24C-35 -34 -39 -44 -36 -54ZM-22 -52C-20 -42 -14 -34 -20 -22L-17 0h-7L-28 -22C-24 -32 -28 -40 -28 -50ZM-32 -66q-9 2 -8 12q6 -2 10 -6ZM30 -112q-11 -5 -14 -1q5 8 13 8Z",
    HIGH,
  ) +
  line(
    "M35 -116C24 -126 16 -136 20 -156M19 -140L6 -148M22 -130L10 -132M38 -117C38 -130 48 -138 46 -156M43 -137L56 -146M39 -128L50 -130",
    HIGH,
    3.4,
  );
const popup: Pair = [
  sheetEdge(272, FAINT + 0.03) +
    quiet(
      at(92, 276, 1, cutTree(92, DIM)),
      at(24, 284, 1, cutTree(150, SOFT)),
      at(66, 294, 1, cutTree(96, LIGHT)),
      at(150, 294, 1, cutTree(46, SOFT)),
      line("M30 -4V44", MID, 2),
      star(30, 60, 17),
      line("M80 -4V20", MID, 2),
      star(80, 31, 10, HIGH, 10),
    ) +
    sheetEdge(298, LIGHT - 0.1) +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  sheetEdge(272, FAINT + 0.03) +
    quiet(
      at(588, 280, 1.02, church(SOFT)),
      at(500, 290, 0.92, house(44, 28, SOFT)),
      at(556, 298, 0.56, deer),
      line("M596 -4V32", MID, 2),
      fill("M602 34A21 21 0 1 0 612 66A17 17 0 0 1 602 34Z", FULL),
      line("M548 -4V18", MID, 2),
      star(548, 29, 10, HIGH, 10),
    ) +
    sheetEdge(298, LIGHT - 0.1) +
    dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]),
];

/* ---------- exam: the sum, and the right answer ---------- */

const ruled = (margin: number) =>
  times(9, (i) => line(`M0 ${38 + i * 32}H620`, FAINT, 1.8)) +
  line(`M${margin} 0V314`, DIM, 2.4);
const pencil =
  fill("M-10 -78H10V38H-10Z", MID) +
  line("M-3 -78V38M4 -78V38", LIGHT, 2.4) +
  fill("M-10 38H10L0 66Z", HIGH) +
  fill("M-3.600 56H3.600L0 66Z", FULL) +
  box(-11, -90, 22, 14, FULL, 2) +
  box(-10, -106, 20, 18, LIGHT, 6);
const exam: Pair = [
  ruled(90) +
    quiet(
      at(48, 190, 1, pencil, 24),
      line("M20 268Q60 258 100 268T190 264T250 268", FULL, 4.6),
      line("M26 282Q70 274 120 280", LIGHT, 3.4),
      line("M18 42H40M29 31V53", HIGH, 4.4),
      line("M54 34L72 52M72 34L54 52", HIGH, 4.4),
      line("M300 288H322M300 297H322", MID, 3.4),
    ),
  ruled(528) +
    quiet(
      ring(574, 60, 19, LIGHT, 3.4),
      line("M566 69L574 50L582 69M569 63H579", LIGHT, 3.4),
      ring(574, 206, 19, LIGHT, 3.4),
      line("M582 199Q566 192 566 206T582 213", LIGHT, 3.4),
      circle(574, 133, 19, HIGH),
      line(
        "M569 124V143M569 124H576Q582 128 576 133H569M576 133Q584 138 576 143H569",
        SOFT,
        3.6,
      ),
      line(
        "M540 138C538 104 566 98 590 102C616 108 616 152 588 164C560 172 540 160 542 128",
        FULL,
        4.4,
      ),
      line("M598 124L606 134L622 108", FULL, 5),
      at(
        470,
        296,
        1,
        box(-110, -15, 250, 32, MID, 3) +
          times(17, (i) =>
            line(`M${-98 + i * 14} -14V${i % 5 ? -5 : 2}`, FULL, 2.2),
          ),
        -2,
      ),
    ),
];

/* ---------- snowflake: folded, cut, and opened ---------- */

const scissors =
  line("M2 0L-26 62", HIGH, 9) +
  line("M-2 0L26 62", LIGHT, 9) +
  ring(-20, -34, 17, HIGH, 7) +
  ring(20, -34, 17, LIGHT, 7) +
  line("M-11 -19L2 0M11 -19L-2 0", HIGH, 8) +
  circle(0, 2, 4.4, FULL);
const petal =
  "M0 0L-15 -26L-7 -38L-22 -50L-10 -60L-19 -78L0 -104L19 -78L10 -60L22 -50L7 -38L15 -26Z";
const cutFlake = (a: number) =>
  times(6, (i) => at(0, 0, 1, fill(petal, a), i * 60)) +
  times(6, (i) =>
    at(
      0,
      0,
      1,
      fill("M0 -68L6 -80L0 -91L-6 -80Z", DIM) +
        fill("M0 -30L5 -42L0 -52L-5 -42Z", DIM),
      i * 60,
    ),
  ) +
  times(6, (i) => at(0, 0, 1, line("M0 -8V-104", SOFT, 1.6), i * 60)) +
  star(0, 0, 13, DIM, 0, 0.5);
const scrap = (x: number, y: number, turn: number, a = LIGHT) =>
  at(x, y, 1, fill("M-8 5L0 -9L9 6Z", a), turn);
const snowflake: Pair = [
  quiet(
    at(50, 90, 1, scissors, 4),
    fill("M10 314L52 178L98 314Z", LIGHT),
    fill("M52 178L98 314H62Z", HIGH),
    fill(
      "M33 240L48 247L28 256ZM74 243L58 252L80 261ZM22 276L38 281L18 290Z",
      DIM,
    ),
    line("M52 178V314", SOFT, 1.8),
    scrap(118, 262, 20),
    scrap(140, 296, 80, MID),
    scrap(196, 300, 140),
    scrap(22, 208, 50, MID),
    scrap(112, 214, 200, MID),
    scrap(270, 294, 10, MID),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    at(586, 232, 1, cutFlake(LIGHT), 12),
    at(590, 50, 0.4, cutFlake(HIGH), 24),
    scrap(470, 292, 20, MID),
    scrap(436, 300, 110),
    scrap(504, 268, 200, MID),
    scrap(380, 296, 60, MID),
    scrap(530, 108, 30, MID),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [130, 292],
      [260, 298, 2.4],
    ),
];

/* ---------- carol: the staff ripples like harp strings ---------- */

const staff = (y: (x: number) => number, gap: number, from = 0, to = 620) =>
  times(5, (i) => {
    let d = "";
    for (let x = from; x <= to; x += 20)
      d += `${d ? "L" : "M"}${x} ${n1(y(x) + (i - 2) * gap)}`;
    return line(d, i === 2 ? LIGHT : MID, 2);
  });
const clef = line(
  "M4 44C-8 48 -14 36 -5 32M4 44C16 40 8 16 2 -20C-2 -48 14 -62 15 -46C16 -26 -20 -12 -19 10C-18 30 19 30 19 9C19 -8 -7 -9 -7 8C-7 15 0 18 5 17",
  FULL,
  4.6,
);
const quaver = (a = HIGH, down = false) =>
  oval(0, 0, 8.4, 6.2, a) +
  (down ? line("M-7 1V36", a, 3.4) : line("M7 -1V-36Q19 -28 16 -14", a, 3.4));
const beamed = (a = HIGH) =>
  oval(-15, 3, 8.4, 6.2, a) +
  oval(17, -4, 8.4, 6.2, a) +
  line("M-8 2V-32M24 -5V-39", a, 3.4) +
  line("M-8 -32L24 -39", a, 6.4);
const low = (x: number) => 276 + 9 * Math.sin(x / 74);
const falling = (x: number) =>
  26 + 2 * Math.sin(x / 60) + Math.max(0, x - 430) ** 2 / 190;
const carol: Pair = [
  quiet(
    staff(low, 11),
    at(42, 268, 1.3, clef),
    at(112, low(112) + 6, 0.92, quaver()),
    at(172, low(172) + 2, 0.92, beamed()),
    at(250, low(250) + 11, 0.92, quaver(LIGHT)),
    at(330, low(330) + 6, 0.92, beamed(LIGHT)),
    at(420, low(420), 0.92, quaver()),
    at(500, low(500) + 6, 0.92, quaver(LIGHT)),
    at(568, low(568) + 4, 0.92, beamed()),
    at(30, 150, 0.8, quaver(MID)),
    at(66, 98, 0.8, beamed(MID), -8),
    at(28, 52, 0.7, quaver(DIM), 10),
  ),
  quiet(
    staff(falling, 9, 0, 640),
    at(70, falling(70) + 6, 0.8, quaver(HIGH, true)),
    at(150, falling(150) - 2, 0.8, quaver(LIGHT, true)),
    at(330, falling(330) + 6, 0.8, quaver(HIGH, true)),
    at(420, falling(420) - 4, 0.8, quaver(LIGHT, true)),
    at(546, falling(546) + 2, 0.9, beamed(), 20),
    at(592, 214, 1, beamed(LIGHT), 6),
    at(556, 268, 0.9, quaver(MID), -8),
    at(604, 284, 0.9, quaver(MID)),
    spark(604, 160, 9, FULL),
  ) + dots([40, 272, 2.6], [160, 292], [300, 284, 2.4], [430, 296]),
];

/* ---------- stamp: the tool, and what it leaves ---------- */

const stampTool =
  circle(0, -124, 22, LIGHT) +
  line("M-12 -130A14 14 0 0 1 -2 -139", FULL, 5) +
  fill("M-9 -106H9L14 -64Q24 -52 32 -48H-32Q-24 -52 -14 -64Z", MID) +
  box(-46, -50, 92, 28, SOFT, 5) +
  line("M-44 -48H44", HIGH, 4) +
  box(-42, -22, 84, 12, HIGH, 2);
const postage = (w: number, h: number, drawing: string) => {
  const nx = Math.round(w / 9);
  const ny = Math.round(h / 9);
  let holes = "";
  for (let i = 0; i <= nx; i++)
    for (const y of [-h / 2, h / 2])
      holes += `<circle cx="${n1(-w / 2 + (i * w) / nx)}" cy="${y}" r="2.9" fill="#000"/>`;
  for (let i = 1; i < ny; i++)
    for (const x of [-w / 2, w / 2])
      holes += `<circle cx="${x}" cy="${n1(-h / 2 + (i * h) / ny)}" r="2.9" fill="#000"/>`;
  return (
    box(-w / 2, -h / 2, w, h, HIGH) +
    box(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, DIM) +
    drawing +
    holes
  );
};
const postmark = (r: number, a = HIGH) =>
  ring(0, 0, r, a, 3.4) +
  ring(0, 0, r * 0.66, a, 2.2) +
  star(0, 0, r * 0.42, a) +
  times(4, (i) => {
    const y = -r * 0.6 + i * r * 0.4;
    return line(`M${n1(r + 5)} ${n1(y)}q11 -9 22 0t22 0t22 0`, a, 3);
  });
const stamp: Pair = [
  quiet(
    fill("M-4 262H102L122 296H-4Z", DIM),
    line("M-4 262H102L122 296H-4", LIGHT, 3),
    at(50, 276, 1.06, stampTool, 0),
    at(222, 294, 0.42, postmark(40, MID)),
    line("M0 302H620", DIM, 2.4),
    line("M16 98L6 88M50 84V70M86 98L96 88", FULL, 4),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    at(
      572,
      234,
      1,
      postage(84, 104, fir(0, 38, 74) + circle(24, -34, 6, FULL)),
      7,
    ),
    at(488, 292, 1, postage(66, 60, star(0, 0, 18)), -8),
    at(548, 54, 1, postmark(35), -12),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [150, 294],
      [300, 290, 2.4],
    ),
];

/* ---------- polaroid: the camera, and its pictures ---------- */

const camera =
  box(-46, -74, 92, 60, MID, 9) +
  box(-46, -74, 92, 14, LIGHT, 7) +
  fill("M-50 -14H50L56 0H-56Z", SOFT) +
  box(-34, -8, 68, 5, FULL, 2) +
  circle(2, -38, 21, HIGH) +
  circle(2, -38, 14, DIM) +
  line("M-5 -41A8 8 0 0 1 1 -46", FULL, 3.4) +
  box(24, -72, 16, 11, FULL, 2) +
  circle(-33, -52, 5, FULL) +
  box(-40, -84, 14, 10, HIGH, 3);
const photo = (w: number, drawing: string) =>
  box(-w / 2, -w * 0.58, w, w * 1.2, HIGH, 3) +
  box(-w * 0.41, -w * 0.49, w * 0.82, w * 0.8, DIM) +
  at(0, 0, w / 80, drawing);
const polaroid: Pair = [
  quiet(
    at(54, 262, 1.02, camera),
    beam("M34 178L-10 10H110L62 178Z", 0.2, "up"),
    line("M72 158L66 132M86 164L94 142M58 164L44 146", FULL, 4),
    at(54, 298, 1, box(-31, -36, 62, 60, HIGH, 2) + box(-25, -30, 50, 60, DIM)),
    spark(30, 90, 10, FULL),
    spark(74, 62, 8),
  ) +
    dots(
      [300, 24, 3.4],
      [420, 42, 2.2],
      [512, 26],
      [586, 96, 2.6],
      [180, 294],
      [330, 288, 2.4],
    ),
  quiet(
    line("M508 6Q560 24 640 8", MID, 2.6),
    at(
      584,
      66,
      1,
      photo(
        62,
        star(0, -8, 19) +
          circle(-24, 14, 2.4, FULL) +
          circle(22, -28, 2.4, FULL),
      ),
      6,
    ),
    box(578, 14, 9, 20, FULL, 2),
    at(
      566,
      208,
      1,
      photo(82, fir(-4, 24, 52) + fill("M-33 25V15Q0 6 33 18V25Z", FULL)),
      -9,
    ),
    at(490, 300, 1, photo(70, at(0, 18, 0.9, house(34, 22, MID))), 12),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [120, 294],
      [280, 296, 2.4],
    ),
];

/* ---------- plane: it flies in, and opens into a letter ---------- */

const paperPlane =
  fill("M-50 6L58 -34L-6 18Z", HIGH) +
  fill("M58 -34L-6 18L4 44Z", MID) +
  fill("M58 -34L-14 14L-18 40L-6 18Z", LIGHT) +
  fill("M-18 40L-6 18L4 26Z", SOFT);
const dashes = (d: string, a = HIGH) =>
  `<path d="${d}" stroke="rgb(${[a, a, a].map((v) => Math.round(v * 255)).join()})" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 9"/>`;
const plane: Pair = [
  quiet(
    dashes(
      "M-6 292C90 306 176 284 128 262C92 248 70 292 26 262C-10 232 20 170 34 130",
      LIGHT,
    ),
    at(50, 84, 0.86, paperPlane, -34),
    fill(
      "M178 300a10 10 0 0 1 12 -10a14 14 0 0 1 26 0a10 10 0 0 1 12 10Z",
      MID,
    ),
    fill(
      "M392 40a10 10 0 0 1 12 -10a14 14 0 0 1 26 0a10 10 0 0 1 12 10Z",
      SOFT,
    ),
  ) +
    dots(
      [300, 24, 3.4],
      [512, 26],
      [586, 96, 2.6],
      [330, 292, 2.4],
      [470, 298],
    ),
  quiet(
    at(
      572,
      232,
      1,
      box(-54, -66, 108, 140, HIGH, 3) +
        times(
          9,
          (i) =>
            fill(`M${-52 + i * 12} -64h6l-4 8h-6Z`, SOFT) +
            fill(`M${-52 + i * 12} 72h6l4 -8h-6Z`, SOFT),
        ) +
        times(9, (i) => fill(`M-52 ${-50 + i * 13}l7 3v6l-7 -3Z`, SOFT)) +
        at(-36, -38, 1, written(70, 6, 15, SOFT)) +
        line("M-54 4L54 -8M0 -66L6 74", MID, 1.8) +
        box(24, 44, 18, 20, MID, 1),
      9,
    ),
    dashes("M620 96C560 128 512 66 566 46", LIGHT),
    at(540, 36, 0.4, paperPlane, -8),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [440, 292],
      [280, 296, 2.4],
    ),
];

/* ---------- scroll: tied and sealed, then unrolled ---------- */

const curl = (x: number, y: number, r: number) =>
  circle(x, y, r, LIGHT) +
  line(
    `M${n1(x - r * 0.62)} ${y}A${n1(r * 0.62)} ${n1(r * 0.62)} 0 1 1 ${n1(x + r * 0.3)} ${n1(y + r * 0.5)}M${n1(x - r * 0.2)} ${n1(y + r * 0.12)}A${n1(r * 0.24)} ${n1(r * 0.24)} 0 1 1 ${n1(x + r * 0.1)} ${n1(y + r * 0.2)}`,
    SOFT,
    2.6,
  );
const seal = (r: number) =>
  fill(
    `M${Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * Math.PI * 2;
      const R = r * (i % 2 ? 0.88 : 1.04);
      return `${n1(Math.cos(t) * R)} ${n1(Math.sin(t) * R)}`;
    }).join("L")}Z`,
    FULL,
  ) +
  ring(0, 0, r * 0.68, SOFT, 2.4) +
  star(0, 0, r * 0.42, SOFT);
const scroll: Pair = [
  quiet(
    at(
      52,
      182,
      1,
      box(-20, -104, 40, 196, MID, 5) +
        line("M-9 -100V88M8 -100V88", LIGHT, 3) +
        oval(0, -104, 20, 9, HIGH) +
        line("M-9 -104A9 4 0 1 1 7 -102", SOFT, 2.4) +
        oval(0, 92, 20, 9, HIGH) +
        box(-23, -14, 46, 17, HIGH, 2) +
        fill(
          "M-6 2L-26 52L-14 48L-8 60L6 6ZM4 2L22 50L10 48L6 60L-4 6Z",
          LIGHT,
        ) +
        at(0, -5, 1, seal(18)),
      17,
    ),
    flake(94, 40, 11, HIGH, 2),
    line("M120 298H600", DIM, 2.4),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    fill("M20 18H590V38H20Z", FAINT + 0.06),
    fill("M20 278H590V298H20Z", FAINT + 0.06),
    line("M20 18H590M20 298H590", MID, 2.6),
    line("M30 26H586M30 290H586", DIM, 1.6),
    box(574, 6, 34, 302, MID, 8),
    line("M584 12V302M597 12V302", LIGHT, 3),
    curl(591, 14, 17),
    curl(591, 300, 17),
    fill("M536 222L522 284L534 278L540 290L550 226Z", LIGHT),
    fill("M552 222L566 282L554 278L546 290L540 226Z", HIGH),
    at(544, 214, 1, seal(19)),
  ),
];

/* ---------- ink: water colour spreading on wet paper ---------- */

/** A wash that has run: a wavering edge where the colour gathers, paler inside. */
const blot = (seed: number, x: number, y: number, r: number, a: number) => {
  const d = dice(seed);
  const waves = [2, 3, 5, 9, 14].map((n) => ({
    n,
    high: (0.2 / Math.sqrt(n)) * d(0.6, 1.2),
    from: d(0, 6.28),
  }));
  const edge = (q: number) => {
    const n = Math.round(24 + r * 0.7);
    const p = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      const R =
        r *
        q *
        (1 +
          waves.reduce((v, w) => v + w.high * Math.sin(w.n * t + w.from), 0));
      return [n1(x + Math.cos(t) * R), n1(y + Math.sin(t) * R * 0.86)];
    });
    return `M${p.map((c) => c.join(" ")).join("L")}Z`;
  };
  return (
    fill(edge(1), a) +
    line(edge(1), Math.min(1, a + 0.3), 2) +
    fill(edge(0.72), a - 0.1) +
    fill(edge(0.4), a - 0.18)
  );
};
const brush =
  fill("M-7 -110Q0 -118 7 -110L9 -6H-9Z", MID) +
  line("M-2 -104V-12", LIGHT, 3) +
  box(-11, -8, 22, 22, HIGH, 2) +
  line("M-11 -1H11M-11 7H11", SOFT, 2) +
  fill("M-11 14H11Q18 36 0 62Q-18 36 -11 14Z", LIGHT) +
  fill("M-13 34Q-8 52 0 62Q8 52 13 34Q0 42 -13 34Z", FULL);
const ink: Pair = [
  fill(
    "M-10 320V262Q30 244 80 258T190 262T300 276T420 270T520 284T630 278V320Z",
    FAINT + 0.03,
  ) +
    quiet(
      blot(3, 40, 274, 62, SOFT),
      blot(8, 132, 294, 38, DIM),
      blot(21, 204, 300, 15, DIM),
      blot(14, 32, 52, 24, DIM),
      at(56, 186, 1, brush, 22),
      circle(66, 44, 4, HIGH),
      circle(58, 78, 3, LIGHT),
      circle(230, 288, 5, HIGH),
      circle(258, 300, 3, LIGHT),
      circle(340, 296, 4, MID),
    ) +
    dots([420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    blot(5, 584, 240, 78, DIM),
    blot(12, 508, 292, 42, DIM),
    blot(17, 436, 302, 16, SOFT),
    blot(9, 594, 46, 30, DIM),
    blot(25, 540, 34, 11, DIM),
    fir(592, 282, 92, LIGHT, FULL),
    fir(552, 292, 54, LIGHT, FULL),
    circle(520, 232, 4, HIGH),
    circle(500, 260, 3, LIGHT),
    circle(396, 292, 5, HIGH),
    circle(566, 84, 4, HIGH),
    circle(606, 108, 3, LIGHT),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [150, 294],
      [280, 290, 2.4],
    ),
];

/* ---------- puzzle: the pieces lock together ---------- */

/** One side of a piece from x, y going (dx, dy), with a knob out (1), in (-1) or none. */
const side = (dx: number, dy: number, s: number, knob: number) => {
  const p = (t: number, n: number) =>
    `${n1((dx * t + dy * n * knob) * s)} ${n1((dy * t - dx * n * knob) * s)}`;
  if (!knob) return `l${p(1, 0)}`;
  return `l${p(0.37, 0)}c${p(0.08, 0)} ${p(0.03, 0.08)} ${p(0.01, 0.1)}c${p(-0.08, 0.16)} ${p(0.32, 0.16)} ${p(0.24, 0)}c${p(-0.02, -0.02)} ${p(-0.07, -0.1)} ${p(0.01, -0.1)}l${p(0.37, 0)}`;
};
const piece = (
  x: number,
  y: number,
  s: number,
  [t, r, b, l]: number[],
  a: number,
  turn = 0,
) => {
  const d = `M${-s / 2} ${-s / 2}${side(1, 0, s, t)}${side(0, 1, s, r)}${side(-1, 0, s, b)}${side(0, -1, s, l)}Z`;
  return at(x, y, 1, fill(d, a) + line(d, HIGH, 2.6), turn);
};
const puzzle: Pair = [
  quiet(
    piece(24, 172, 56, [0, 1, 1, 0], SOFT),
    piece(24, 228, 56, [-1, -1, 1, 0], DIM),
    piece(80, 228, 56, [0, 1, -1, 1], MID),
    piece(24, 284, 56, [-1, 1, 0, 0], MID),
    piece(80, 284, 56, [1, -1, 0, -1], SOFT),
    piece(136, 284, 56, [0, 1, 0, 1], DIM),
    piece(46, 84, 48, [1, 1, -1, 0], LIGHT, 24),
    flake(24, 228, 14, FULL, 2.4),
    flake(136, 284, 14, FULL, 2.4),
    piece(236, 300, 40, [1, 0, -1, 1], MID, -18),
  ) + dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    piece(596, 284, 56, [1, 0, 0, 1], MID),
    piece(540, 284, 56, [-1, -1, 0, 1], DIM),
    piece(484, 284, 56, [0, -1, 0, -1], SOFT),
    piece(596, 228, 56, [-1, 0, -1, -1], DIM),
    piece(540, 228, 56, [0, 1, 1, 0], SOFT),
    piece(570, 128, 48, [1, 1, -1, -1], LIGHT, -20),
    piece(586, 48, 40, [0, -1, 1, 1], MID, 14),
    star(596, 226, 14),
    star(484, 286, 13),
    piece(396, 302, 38, [1, -1, 0, 1], MID, 22),
  ) +
    dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2], [120, 292]),
];

/* ---------- sand: brushed aside, and poured ---------- */

const grains = (
  seed: number,
  n: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
) => {
  const d = dice(seed);
  return times(n, () =>
    circle(d(x0, x1), d(y0, y1), d(1, 2.6), d() < 0.4 ? HIGH : MID),
  );
};
const wideBrush =
  fill("M-8 -96Q0 -104 8 -96L11 -34H-11Z", MID) +
  line("M-1 -90V-40", LIGHT, 3) +
  fill("M-11 -36H11L38 -20V-4H-38V-20Z", LIGHT) +
  box(-40, -8, 80, 13, HIGH, 2) +
  times(13, (i) =>
    line(`M${-36 + i * 6} 5L${n1(-39 + i * 6.5)} 34`, i % 2 ? MID : LIGHT, 5),
  );
const raked = (y: number, a: number, w = 3) =>
  line(
    `M-10 ${y}C80 ${y - 18} 150 ${y + 14} 250 ${y}S430 ${y - 14} 520 ${y + 2}S600 ${y - 4} 640 ${y - 6}`,
    a,
    w,
  );
const sand: Pair = [
  `<path d="M-10 314V268C80 250 150 282 250 268S430 254 520 270S600 264 640 262V314Z" fill="url(#hill)"/>` +
    quiet(
      raked(268, LIGHT),
      raked(281, MID),
      raked(294, SOFT),
      raked(307, DIM),
      at(58, 214, 1.02, wideBrush, -16),
      grains(4, 46, 96, 330, 236, 266),
      grains(9, 16, 10, 90, 60, 104),
    ) +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    fill("M596 -6H606L604 176H598Z", LIGHT),
    grains(13, 60, 584, 618, 0, 176),
    fill("M470 314Q560 268 600 168Q612 190 640 214V314Z", MID),
    line("M600 172Q566 266 486 306", HIGH, 3.4),
    line("M604 200Q592 262 546 310M612 220Q608 266 592 312", LIGHT, 2.6),
    grains(6, 60, 400, 560, 272, 310),
    grains(7, 40, 552, 616, 214, 300),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [120, 296],
      [260, 292, 2.4],
    ),
];

export const DESK = {
  book,
  typewriter,
  popup,
  exam,
  snowflake,
  carol,
  stamp,
  polaroid,
  plane,
  scroll,
  ink,
  puzzle,
  sand,
} satisfies Record<string, Pair>;
