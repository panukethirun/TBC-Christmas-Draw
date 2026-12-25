/* Card pictures of the scenes about toys, treats and Christmas things. Each scene has two,
   [Members, Guests]: both come from that scene, and they stand on different sides. */
import {
  at,
  bauble,
  beam,
  boards,
  bow,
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
  glow,
  HIGH,
  house,
  LIGHT,
  line,
  MID,
  mirrored,
  n1,
  oval,
  present,
  quiet,
  ring,
  snow,
  SOFT,
  spark,
  star,
  times,
} from "./kit";

export type Pair = [members: string, guests: string];

/* ---------- gift: the box springs open ---------- */

const openBox =
  beam("M-40 -58L-84 -190H64L40 -58Z", 0.18, "up") +
  beam("M-26 -58L-44 -172H30L26 -58Z", 0.14, "up") +
  box(-44, -60, 88, 60, MID, 3) +
  box(-8, -60, 16, 60, FULL) +
  oval(0, -60, 44, 6, DIM) +
  at(
    26,
    -112,
    1,
    box(-50, -8, 100, 18, LIGHT, 3) +
      box(-9, -8, 18, 18, FULL) +
      at(0, -9, 1, bow()),
    22,
  );
const gift: Pair = [
  snow() +
    dots([300, 24, 3.4], [430, 40, 2.2], [540, 26], [592, 92, 2.6]) +
    quiet(
      at(52, 292, 0.92, openBox),
      flake(24, 108, 13, HIGH, 2.2),
      flake(118, 44, 11, HIGH, 2),
      flake(66, 40, 8, LIGHT, 1.8, 20),
      spark(22, 52, 9),
      spark(94, 82, 7),
    ),
  mirrored(snow()) +
    dots([40, 60], [132, 30, 2.4], [286, 22, 3.4], [420, 40, 2.2]) +
    quiet(
      at(566, 294, 1, present(92, 58)),
      at(574, 223, 0.86, present(66, 44, SOFT), 5),
      at(486, 298, 0.6, present(74, 46, SOFT), -5),
      spark(604, 96, 10),
      spark(566, 60, 7),
    ),
];

/* ---------- bauble: the glass ball, and the moment it breaks ---------- */

const branch =
  line("M-10 8Q60 22 138 6", MID, 4) +
  times(15, (i) => {
    const x = i * 9.4;
    const y = 11 + 7 * Math.sin((i / 14) * Math.PI) - i * 0.3;
    return line(
      `M${n1(x)} ${n1(y)}l13 -15M${n1(x)} ${n1(y)}l15 13`,
      i % 2 ? SOFT : LIGHT,
      2.8,
    );
  });
const shard = (x: number, y: number, r: number, turn: number, a = HIGH) =>
  at(
    x,
    y,
    r / 20,
    fill("M-14 -12L16 -6L-2 17Z", a) + line("M-8 -8L-1 9", FULL, 2.4),
    turn,
  );
const baubles: Pair = [
  quiet(
    branch,
    bauble(46, 142, 40),
    flake(46, 142, 24, FULL, 3),
    bauble(112, 48, 17, SOFT),
    spark(20, 88, 8),
    spark(98, 232, 9),
  ) +
    dots(
      [300, 24, 3.4],
      [420, 42, 2.2],
      [512, 26],
      [586, 96, 2.6],
      [40, 262, 2.6],
    ),
  quiet(
    mirrored(branch),
    line("M574 -4Q570 30 578 62", MID, 2),
    at(
      578,
      62,
      1,
      box(-10, 0, 20, 13, HIGH, 2) +
        fill(
          "M-14 13Q-36 20 -42 48L-28 42L-22 58L-8 40L4 54L14 38L26 50L28 34L42 40Q36 20 14 13Z",
          MID,
        ) +
        line("M-31 36Q-26 24 -15 20", FULL, 3.4),
      -7,
    ),
    shard(594, 152, 19, 20),
    shard(560, 178, 12, 130, LIGHT),
    shard(600, 212, 13, 250, LIGHT),
    shard(560, 238, 20, 80),
    shard(596, 272, 23, 190),
    shard(520, 276, 15, 310, LIGHT),
    shard(470, 296, 18, 40, MID),
    shard(546, 298, 12, 160),
    spark(578, 130, 11, FULL),
    spark(536, 258, 9),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 290, 2.6],
      [360, 300, 2],
    ),
];

/* ---------- globe: the snow globe, and the village inside it ---------- */

const flurry = (seed: number, n: number, x: number, y: number, r: number) => {
  const d = dice(seed);
  return times(n, () => {
    const t = d(0, 6.28);
    const q = Math.sqrt(d()) * r;
    return circle(x + Math.cos(t) * q, y + Math.sin(t) * q, d(1.4, 3.4), HIGH);
  });
};
const globe: Pair = [
  boards() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      circle(54, 200, 53, FAINT + 0.09),
      at(60, 240, 0.52, church(SOFT)),
      fir(28, 242, 40),
      fill("M6 224Q34 236 58 236T103 222Q92 250 54 253Q18 250 6 224Z", HIGH),
      flurry(5, 17, 54, 184, 40),
      ring(54, 200, 53, HIGH, 3.4),
      line("M18 184A40 40 0 0 1 40 162", FULL, 4.6),
      fill("M14 250H94L102 284Q104 290 96 290H12Q4 290 6 284Z", MID),
      line("M12 254H96M7 280H101", FULL, 3),
    ),
  dots([40, 60], [132, 34, 2.4], [286, 22, 3.4], [404, 36, 2.2]) +
    quiet(
      circle(560, 268, 118, FAINT),
      ring(560, 268, 118, LIGHT, 4),
      line("M462 226A106 106 0 0 1 500 178", FULL, 5),
      at(574, 286, 0.72, church(SOFT)),
      at(518, 290, 0.8, house(38, 26, SOFT)),
      fir(480, 292, 46),
      fir(606, 292, 70),
      flurry(11, 34, 560, 244, 104),
    ) +
    `<path d="M446 ${314}Q500 272 560 284T620 280V314Z" fill="url(#snow)"/>` +
    quiet(line("M0 300H444", DIM, 2.4), line("M40 308H400", FAINT, 2)),
];

/* ---------- decode: brass dials, and the columns of signs ---------- */

const sign = (kind: number, a: number, w = 2.6) =>
  [
    line("M-6 -6L6 6M6 -6L-6 6", a, w),
    ring(0, 0, 6, a, w),
    line("M0 -7L7 6H-7Z", a, w),
    line("M0 -7V7M-7 0H7", a, w),
    line("M-6 -6H6V6H-6Z", a, w),
    line("M-7 -4H7M-7 4H7", a, w),
  ][kind % 6];
const dial = (r: number, ticks: number) =>
  circle(0, 0, r, FAINT) +
  ring(0, 0, r, HIGH, 4) +
  ring(0, 0, r * 0.7, MID, 2) +
  times(ticks, (i) => {
    const t = (i / ticks) * Math.PI * 2;
    const from = i % 4 ? 0.86 : 0.78;
    return line(
      `M${n1(Math.cos(t) * r * from)} ${n1(Math.sin(t) * r * from)}L${n1(Math.cos(t) * r * 0.94)} ${n1(Math.sin(t) * r * 0.94)}`,
      i % 4 ? MID : FULL,
      2.2,
    );
  });
const pipe = (y: number) =>
  line(`M0 ${y}H620`, DIM, 9) + line(`M0 ${y - 2}H620`, MID, 2);
const signs = (x: number, seed: number, from: number, n: number) =>
  times(n, (i) =>
    at(
      x,
      from + i * 23,
      1,
      sign(seed + i * (1 + (seed % 3)), [DIM, MID, HIGH, MID][(i + seed) % 4]),
    ),
  );
const decode: Pair = [
  quiet(
    pipe(292),
    at(
      30,
      250,
      1,
      dial(76, 40) +
        times(6, (i) => {
          const t = (i / 6) * Math.PI * 2 - 1.2;
          return at(Math.cos(t) * 38, Math.sin(t) * 38, 0.95, sign(i, HIGH));
        }) +
        line("M0 0L48 -42", FULL, 4.6) +
        circle(0, 0, 8, FULL),
    ),
    at(158, 292, 0.32, dial(64, 16)),
    circle(330, 292, 8, HIGH),
    circle(560, 292, 8, HIGH),
    signs(26, 1, 34, 5),
    signs(58, 3, 22, 4),
  ),
  quiet(
    pipe(22),
    circle(60, 22, 8, HIGH),
    circle(300, 22, 8, HIGH),
    box(536, 40, 76, 262, FAINT + 0.05, 14),
    `<rect x="536" y="40" width="76" height="262" rx="14" stroke="rgb(230,230,230)" stroke-width="4"/>`,
    signs(556, 2, 64, 10),
    signs(576, 4, 64, 10),
    signs(596, 5, 64, 10),
    box(540, 186, 68, 7, FULL, 3),
    line("M20 300H500", DIM, 2.4),
    times(9, (i) => circle(30 + i * 58, 300, i % 3 ? 3 : 5, HIGH)),
  ),
];

/* ---------- tree: the lights run round it ---------- */

const bulb = (x: number, y: number, r = 5) =>
  glow(x, y, r * 2.6, 0.16) + circle(x, y, r, FULL);
const wire = (x0: number, x1: number, y: number, sag: number, n: number) => {
  const pt = (t: number): [number, number] => [
    x0 + (x1 - x0) * t,
    y + sag * 4 * t * (1 - t),
  ];
  return (
    line(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`, MID, 2.2) +
    times(n, (i) => bulb(...pt((i + 0.5) / n), 4.6))
  );
};
const tree: Pair = [
  snow() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      box(42, 270, 14, 22, MID),
      fill(
        "M49 84Q60 124 82 144L66 149Q80 184 102 204L82 210Q98 246 124 268Q50 288 -28 268Q0 246 16 210L-4 204Q18 184 32 149L16 144Q38 124 49 84Z",
        DIM,
      ),
      line(
        "M22 140Q52 152 74 134M4 200Q56 218 94 188M-12 262Q62 280 114 250",
        MID,
        2.2,
      ),
      bulb(34, 145),
      bulb(60, 143),
      bulb(20, 206),
      bulb(48, 209),
      bulb(78, 200),
      bulb(6, 266),
      bulb(38, 271),
      bulb(70, 268),
      bulb(99, 257),
      glow(49, 70, 32),
      star(49, 70, 20),
    ),
  quiet(
    wire(-10, 210, 10, 20, 7),
    wire(210, 430, 10, 20, 7),
    wire(430, 640, 10, 20, 7),
    at(640, 262, 1.25, branch, 172),
    at(640, 312, 1.3, branch, 184),
    bauble(576, 190, 38),
    bulb(530, 292),
    bulb(590, 262),
    bulb(480, 304, 4),
  ) + dots([36, 280, 2.6], [150, 296], [290, 286, 2.2]),
];

/* ---------- train: the engine, and the wagons of presents ---------- */

const rails =
  times(26, (i) => box(i * 25 - 6, 296, 13, 7, DIM, 1.5)) +
  line("M0 294H620", HIGH, 3.4) +
  line("M0 306H620", SOFT, 2.4);
const wheel = (x: number, r: number) =>
  circle(x, -r, r, LIGHT) +
  circle(x, -r, r * 0.62, DIM) +
  circle(x, -r, r * 0.24, FULL);
const engine =
  box(-54, -72, 40, 58, MID, 3) +
  box(-60, -80, 52, 9, HIGH, 4) +
  box(-46, -62, 22, 20, FULL, 3) +
  box(-16, -52, 62, 38, SOFT, 10) +
  line("M4 -52V-15M24 -52V-15", HIGH, 3) +
  fill("M24 -50V-72L18 -84H42L36 -72V-50Z", MID) +
  circle(4, -54, 8, HIGH) +
  circle(48, -34, 7, FULL) +
  fill("M44 -14H56L68 0H44Z", LIGHT) +
  box(-58, -18, 108, 8, HIGH, 2) +
  wheel(-38, 15) +
  wheel(-2, 11) +
  wheel(26, 11) +
  line("M-38 -13L26 -10", FULL, 4);
const wagon = (load: string) =>
  load +
  fill("M-40 -34H40L35 -12H-35Z", MID) +
  line("M-44 -35H44", HIGH, 5) +
  wheel(-22, 10) +
  wheel(22, 10) +
  line("M40 -14H56", LIGHT, 4);
const puff = (x: number, y: number, r: number, a: number) =>
  circle(x, y, r, a) +
  circle(x + r * 0.9, y + r * 0.3, r * 0.7, a) +
  circle(x - r * 0.85, y + r * 0.35, r * 0.6, a);
const train: Pair = [
  quiet(
    puff(84, 190, 13, DIM),
    puff(60, 154, 17, DIM - 0.06),
    puff(34, 110, 21, DIM - 0.12),
    puff(22, 56, 25, FAINT + 0.05),
    rails,
    at(66, 294, 1, engine),
  ) +
    dots(
      [300, 24, 3.4],
      [420, 42, 2.2],
      [512, 26],
      [586, 96, 2.6],
      [150, 40, 2.4],
    ),
  quiet(
    rails,
    at(
      566,
      294,
      1.02,
      wagon(
        at(-10, -34, 0.72, present(66, 50, SOFT)) +
          at(26, -34, 0.44, present(60, 44)),
      ),
    ),
    at(
      462,
      294,
      0.94,
      wagon(
        times(5, (i) =>
          circle(-26 + i * 13, -38 - (i % 2) * 4, 8, i % 2 ? MID : HIGH),
        ),
      ),
    ),
    at(596, 104, 1, flake(0, 0, 14, HIGH, 2.4)),
    flake(560, 56, 9, LIGHT, 2),
  ) + dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]),
];

/* ---------- jar: the slips in the glass, and the hand that takes one ---------- */

const slip = (x: number, y: number, turn: number, a = HIGH) =>
  at(
    x,
    y,
    1,
    fill("M-12 -8L10 -10L13 6L-10 9Z", a) + line("M0 -9L2 7", MID, 1.6),
    turn,
  );
const mitten =
  fill("M-26 -96H30L26 -34H-24Z", SOFT) +
  line("M-18 -92L-16 -40M-4 -92V-40M12 -92L10 -40", MID, 3) +
  box(-31, -42, 64, 17, HIGH, 8) +
  fill(
    "M-24 -28H24C32 0 30 26 16 42C6 52 -12 50 -18 36C-26 20 -28 0 -24 -28Z",
    LIGHT,
  ) +
  fill("M-20 -12C-40 -10 -50 8 -42 22C-34 32 -22 24 -16 10Z", LIGHT) +
  line("M-19 -6C-22 6 -20 14 -14 20", SOFT, 2.6) +
  flake(4, 6, 13, FULL, 2.4);
const jar: Pair = [
  boards() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      fill(
        "M18 152H82Q100 164 100 188V270Q100 290 80 290H20Q0 290 0 270V188Q0 164 18 152Z",
        FAINT + 0.05,
      ),
      slip(24, 272, 12),
      slip(52, 276, -14, LIGHT),
      slip(80, 270, 24),
      slip(36, 252, -30, LIGHT),
      slip(66, 252, 8),
      slip(24, 232, 40, LIGHT),
      slip(54, 230, -8),
      slip(80, 240, 60, LIGHT),
      slip(44, 206, 24),
      slip(74, 212, -36, LIGHT),
      line(
        "M18 152Q0 164 0 188V270Q0 290 20 290H80Q100 290 100 270V188Q100 164 82 152Z",
        HIGH,
        3.6,
      ),
      line("M10 192V250", FULL, 4.6),
      box(12, 138, 76, 15, HIGH, 5),
      slip(60, 104, -20),
      slip(28, 78, 34, LIGHT),
    ),
  quiet(
    at(572, 86, 1, mitten, 8),
    at(
      528,
      142,
      1,
      fill("M-30 -18L8 -26L34 -14L30 22L-4 30L-32 20Z", LIGHT) +
        line("M8 -26L2 29M-31 1L32 4", MID, 2) +
        star(4, 2, 11),
      -10,
    ),
    slip(592, 214, 30, LIGHT),
    slip(560, 252, -20),
    slip(600, 282, 12),
    slip(520, 288, 44, LIGHT),
    slip(464, 296, -12, MID),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [380, 298, 2.4],
      [250, 292],
    ),
];

/* ---------- crane: the claw, and the heap of balls ---------- */

const ball = (x: number, y: number, r: number, turn: number, a = MID) =>
  at(
    x,
    y,
    r / 24,
    circle(0, 0, 24, a) +
      line("M-23 4Q0 13 23 4", HIGH, 3) +
      line("M-15 -9A18 18 0 0 1 -3 -17", FULL, 3.6),
    turn,
  );
const claw =
  line("M0 -200V-34", MID, 5) +
  box(-13, -44, 26, 18, HIGH, 4) +
  circle(0, -20, 11, LIGHT) +
  line("M-7 -16L-34 6L-26 42L-14 48", HIGH, 6.4) +
  line("M7 -16L34 6L26 42L14 48", HIGH, 6.4) +
  line("M0 -10V16", LIGHT, 6);
const crane: Pair = [
  quiet(
    line("M0 14H620", DIM, 10),
    line("M0 11H620", MID, 2),
    box(24, 4, 50, 22, LIGHT, 5),
    at(49, 164, 1, ball(0, 34, 25, -14) + claw),
    ball(16, 298, 24, 20, SOFT),
    ball(66, 304, 24, -20),
    ball(116, 310, 22, 30, SOFT),
    spark(90, 246, 9),
  ) + dots([300, 44, 3.4], [420, 52, 2.2], [512, 40], [586, 96, 2.6]),
  quiet(
    ball(606, 176, 23, -10, SOFT),
    ball(588, 218, 24, 24),
    ball(546, 246, 24, -30, SOFT),
    ball(612, 258, 24, 12, SOFT),
    ball(500, 270, 23, 20),
    ball(570, 284, 25, -8),
    ball(526, 300, 24, 40, SOFT),
    ball(454, 288, 22, -24, SOFT),
    ball(480, 310, 22, 6),
    ball(618, 304, 24, -30),
    ball(412, 306, 20, 14, SOFT),
    line("M20 -4L-4 66M60 -4L-4 150", FAINT + 0.08, 9),
    spark(594, 116, 12, FULL),
    spark(560, 172, 8),
  ) +
    dots(
      [110, 40],
      [230, 24, 2.4],
      [330, 36, 3],
      [450, 24, 2.2],
      [40, 270, 2.6],
    ),
];

/* ---------- cocoa: a warm mug, and the foam seen from above ---------- */

const steam = (x: number, y: number, h: number, a: number) =>
  line(
    `M${x} ${y}C${x - 16} ${n1(y - h * 0.25)} ${x + 16} ${n1(y - h * 0.45)} ${x} ${n1(y - h * 0.65)}S${x + 8} ${n1(y - h * 0.92)} ${x + 2} ${y - h}`,
    a,
    5,
  );
const cocoa: Pair = [
  boards() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      steam(32, 196, 110, DIM),
      steam(56, 190, 150, SOFT),
      steam(80, 196, 100, DIM),
      oval(58, 288, 66, 7, LIGHT),
      line("M94 224C126 216 126 264 90 262", LIGHT, 9),
      fill("M14 206H98V252Q98 284 72 286H40Q14 284 14 252Z", MID),
      box(26, 194, 22, 18, FULL, 5),
      at(66, 202, 1, box(-11, -9, 22, 18, HIGH, 5), 18),
      box(9, 204, 94, 11, HIGH, 5),
      flake(56, 250, 20, FULL, 3),
    ),
  quiet(
    circle(588, 238, 112, FAINT + 0.05),
    ring(588, 238, 112, SOFT, 3),
    circle(588, 238, 86, DIM),
    ring(588, 238, 86, HIGH, 6),
    line(
      "M588 238C596 226 612 236 604 252C592 272 556 260 560 230C566 194 620 190 640 222M534 262C520 220 548 176 596 172",
      LIGHT,
      5,
    ),
    star(546, 268, 19),
    spark(606, 292, 12, FULL),
    circle(520, 204, 3, FULL),
    circle(532, 188, 2.4, FULL),
    circle(576, 300, 3, FULL),
    at(
      440,
      296,
      1,
      fill(
        "M-30 -6Q-30 -15 -16 -15Q2 -14 6 -5L74 -5V2L6 2Q0 10 -16 10Q-30 8 -30 -6Z",
        LIGHT,
      ),
      -3,
    ),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [180, 294, 2.6],
    ),
];

/* ---------- whack: the mole in his elf's hat, and the mallet ---------- */

const mound = (half: number) =>
  fill(`M${-half} 8Q${-half * 0.7} -22 0 -22T${half} 8Z`, LIGHT) +
  oval(0, -14, half * 0.62, 8, FAINT + 0.05);
const elfHat =
  fill("M-26 0Q-24 -40 14 -52Q28 -54 34 -40Q22 -42 18 -34Q26 -18 26 0Z", SOFT) +
  box(-30, -8, 60, 14, HIGH, 7) +
  circle(35, -38, 7, FULL);
const mole = (up: number) =>
  mound(56) +
  fill(
    `M-30 -14V${-up + 26}Q-30 ${-up} 0 ${-up}T30 ${-up + 26}V-14Q0 -4 -30 -14Z`,
    MID,
  ) +
  (up > 40
    ? line(`M-17 ${-up + 34}q5 6 10 0M7 ${-up + 34}q5 6 10 0`, FULL, 3) +
      oval(0, -up + 43, 7, 5, FULL) +
      line(`M-7 ${-up + 53}q7 6 14 0`, HIGH, 2.6) +
      oval(-22, -18, 9, 6, HIGH) +
      oval(22, -18, 9, 6, HIGH)
    : "") +
  at(0, -up + 14, 0.94, elfHat);
const whack: Pair = [
  snow() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      at(56, 294, 1.06, mole(82)),
      at(166, 300, 0.74, mound(56)),
      spark(24, 140, 9),
      spark(92, 156, 7),
    ),
  mirrored(snow()) +
    dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]) +
    quiet(
      at(
        576,
        150,
        1,
        box(-6, 0, 12, 92, MID, 5) +
          box(-42, -34, 84, 46, LIGHT, 8) +
          line("M-28 -34V12M28 -34V12", FULL, 4) +
          line("M-10 -22H12", MID, 3),
        28,
      ),
      at(478, 300, 0.7, mole(38)),
      at(572, 300, 0.9, mound(56)),
      line("M518 178L500 184M524 200L510 212M516 156L498 152", FULL, 4),
    ),
];

/* ---------- egg: in its cup, and cracked open ---------- */

const eggCup =
  fill(
    "M-32 -52H32Q32 -22 8 -18V-8H22Q26 -8 26 0H-26Q-26 -8 -22 -8H-8V-18Q-32 -22 -32 -52Z",
    MID,
  ) + line("M-34 -52H34", HIGH, 6);
const speckles = (...p: [number, number, number][]) =>
  p.map(([x, y, r]) => oval(x, y, r, r * 0.8, SOFT)).join("");
const egg: Pair = [
  boards() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      fill(
        "M52 128C78 128 88 172 86 200C84 226 70 238 52 238S20 226 18 200C16 172 26 128 52 128Z",
        HIGH,
      ),
      speckles(
        [38, 160, 5],
        [62, 150, 3.6],
        [70, 182, 5.4],
        [44, 190, 4],
        [30, 206, 4.6],
        [58, 212, 3.6],
      ),
      line("M52 128L58 143L48 152L56 164", MID, 3.4),
      at(52, 290, 1.08, eggCup),
      at(
        104,
        106,
        0.94,
        fill(
          "M-14 -20C-2 -26 14 -14 14 2C14 14 6 20 -2 16C-14 12 -22 -12 -14 -20Z",
          LIGHT,
        ) + line("M4 16L34 86", LIGHT, 7),
        38,
      ),
      line("M44 112L40 98M64 114L72 102", FULL, 3.6),
    ),
  mirrored(snow(false)) +
    dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]) +
    quiet(
      beam("M530 236L494 84H640L612 236Z", 0.18, "up"),
      beam("M544 236L528 110H622L604 236Z", 0.14, "up"),
      fill(
        "M526 238L540 226L552 242L566 224L580 242L592 226L606 240L618 230C620 268 602 296 572 296S522 270 526 238Z",
        HIGH,
      ),
      speckles([546, 260, 5], [574, 268, 4], [596, 258, 5], [560, 282, 4]),
      at(
        596,
        150,
        1,
        fill(
          "M-24 14C-26 -18 -8 -36 10 -34C26 -30 30 -8 28 10L16 0L4 14L-8 0Z",
          HIGH,
        ) + speckles([4, -16, 5], [-10, -6, 3.6]),
        24,
      ),
      shard(520, 284, 13, 20, LIGHT),
      shard(488, 298, 10, 140),
      star(560, 188, 12),
      spark(604, 96, 11, FULL),
      spark(552, 112, 8),
    ),
];

/* ---------- jackbox: the spring lets go ---------- */

const coil = (n: number, w: number, gap: number, a = HIGH) =>
  line(
    `M${-w} 0` +
      Array.from({ length: n }, (_, i) => {
        const y = -i * gap;
        return `C${-w} ${n1(y - gap * 0.7)} ${w} ${n1(y + gap * 0.1)} ${w} ${n1(y - gap * 0.45)}S${-w} ${n1(y - gap * 0.4)} ${-w} ${n1(y - gap)}`;
      }).join(""),
    a,
    5,
  );
const note = (a = HIGH) =>
  oval(-6, 0, 7, 5.4, a) + line("M0 -2V-32Q12 -26 10 -14", a, 3.4);
const twoNotes = (a = HIGH) =>
  oval(-16, 2, 7, 5.4, a) +
  oval(12, -4, 7, 5.4, a) +
  line("M-10 0V-30L18 -36V-6M-10 -24L18 -30", a, 3.6);
const jackbox: Pair = [
  boards() +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]) +
    quiet(
      at(-2, 216, 1, box(-6, -46, 12, 50, SOFT, 3), -14),
      at(50, 216, 1, coil(5, 19, 17)),
      at(
        56,
        104,
        1,
        box(-37, -28, 74, 56, HIGH, 8) +
          box(-30, -21, 60, 42, DIM, 5) +
          star(0, 1, 18),
        7,
      ),
      box(2, 216, 96, 74, MID, 4),
      fill(
        "M26 253L38 236L50 253L38 270ZM50 253L62 236L74 253L62 270ZM2 253L14 236L26 253L14 270ZM74 253L86 236L98 253L86 270Z",
        DIM,
      ),
      line("M2 219H98M2 287H98", HIGH, 5),
      line("M98 254H112V238", LIGHT, 5),
      circle(112, 234, 6, FULL),
      at(118, 176, 0.8, note()),
    ),
  boards() +
    dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]) +
    quiet(
      at(574, 290, 1.3, coil(7, 22, 17), 6),
      at(596, 114, 1.15, star(0, 0, 30) + circle(0, 0, 10, SOFT), 12),
      at(500, 288, 1, twoNotes()),
      at(440, 40, 0.9, note(LIGHT)),
      at(540, 48, 0.95, twoNotes(LIGHT), -8),
      at(446, 280, 0.8, note(MID)),
      line("M540 160L526 152M544 134L534 120", FULL, 4),
    ),
];

/* ---------- blocks: the jumping course ---------- */

const brick = (x: number, y: number, studs: number, a = MID) =>
  times(studs, (i) => box(x + 6 + i * 20, y - 6, 12, 8, HIGH, 2)) +
  box(x, y, studs * 20 + 4, 20, a, 2) +
  box(x, y, studs * 20 + 4, 5, LIGHT, 2);
const blockElf =
  fill("M-13 -66L4 -92L15 -66Z", MID) +
  circle(5, -92, 4.6, FULL) +
  box(-15, -70, 31, 7, FULL, 3) +
  box(-12, -64, 25, 22, HIGH, 5) +
  line("M-5 -56V-54M6 -56V-54M-4 -49Q0 -46 5 -49", DIM, 2.6) +
  box(-15, -42, 31, 26, MID, 2) +
  at(-18, -36, 1, box(-5, -22, 10, 26, LIGHT, 3), -28) +
  at(20, -36, 1, box(-5, -22, 10, 26, LIGHT, 3), 28) +
  at(-8, -15, 1, box(-6, 0, 12, 16, SOFT, 2), 22) +
  at(9, -15, 1, box(-6, 0, 12, 16, SOFT, 2), -12);
const pennant = (h: number) =>
  line(`M0 0V${-h}`, HIGH, 3.4) +
  fill(`M0 ${-h}L26 ${-h + 9}L0 ${-h + 19}Z`, FULL);
const blocks: Pair = [
  quiet(
    brick(-8, 284, 4),
    brick(98, 290, 3, SOFT),
    brick(186, 282, 2),
    at(52, 236, 1.08, blockElf),
    line("M34 262V272M52 258V270M70 262V272", LIGHT, 3.4),
    brick(-12, 98, 3, SOFT),
    at(22, 92, 0.8, pennant(48)),
    box(110, 30, 13, 13, MID, 2),
    box(84, 60, 9, 9, HIGH, 2),
  ) +
    dots(
      [300, 24, 3.4],
      [420, 42, 2.2],
      [512, 26],
      [586, 96, 2.6],
      [330, 296, 2.6],
    ),
  quiet(
    brick(560, 142, 3),
    at(584, 136, 0.92, pennant(62)),
    brick(536, 214, 2, SOFT),
    brick(574, 268, 3),
    brick(470, 286, 3, SOFT),
    brick(388, 294, 2),
    box(588, 254, 30, 9, FULL, 4),
    box(544, 184, 14, 14, HIGH, 2),
    box(514, 256, 11, 11, MID, 2),
    box(550, 42, 12, 12, LIGHT, 2),
    box(520, 66, 8, 8, MID, 2),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [120, 290],
      [270, 298, 2.4],
    ),
];

/* ---------- tonkla: his crayon and his doodles; the team with its boards ---------- */

// The lines of his doodles (DOODLES in drawShow/scenes/tonklaPuppet.js), in a box 100 wide.
const doodle = {
  star: "M0 -44L12 -15L43 -13L19 7L28 38L0 21L-27 39L-19 7L-43 -12L-12 -15Z",
  heart:
    "M0 38C-22 20 -43 4 -41 -16C-39 -36 -12 -40 0 -18C11 -41 40 -36 41 -15C42 5 20 22 0 38Z",
  tree: "M0 -34L20 -10L11 -11L28 12L16 11L35 34L-35 34L-16 11L-29 12L-11 -11L-20 -10ZM-7 34L-7 47L7 47L7 34M0 -48L0 -36M-6 -42L6 -42M-8 2L-5 5M9 -3L12 0M-14 24L-10 27M10 21L14 24",
  snowman:
    "M0 47C-33 47 -42 20 -20 4C-34 -12 -20 -34 0 -34C20 -34 34 -12 20 4C42 20 33 47 0 47ZM-20 4C-8 10 8 10 20 4M0 -34C-2 -42 -8 -46 -14 -45M0 -34C1 -43 7 -47 14 -45M0 -34C-5 -40 -12 -40 -17 -37M0 -34C5 -40 12 -40 17 -37M-2 -14A8 8 0 1 0 -18 -14A8 8 0 1 0 -2 -14M18 -14A8 8 0 1 0 2 -14A8 8 0 1 0 18 -14M-2 -14L2 -14M-7 -2C-3 2 3 2 7 -2M0 17L0 18M0 28L0 29M-30 16L-46 4M30 16L46 2",
  bell: "M-36 24C-24 14 -28 -10 -20 -24C-12 -38 12 -38 20 -24C28 -10 24 14 36 24ZM-8 25C-8 38 9 38 9 25M-5 -35C-7 -46 7 -46 5 -35",
};
const drawn = (
  kind: keyof typeof doodle,
  x: number,
  y: number,
  size: number,
  lean = 0,
  a = HIGH,
) => at(x, y, size, line(doodle[kind], a, 4.4), lean);
const scribble = (
  x: number,
  y: number,
  n: number,
  w: number,
  h: number,
  a: number,
) =>
  line(
    `M${x} ${y}` +
      Array.from({ length: n }, (_, i) => `l${w} ${i % 2 ? h : -h}`).join(""),
    a,
    5,
  );
const crayon =
  fill("M-13 -58H13V44H-13Z", MID) +
  fill("M-13 44H13L6 64H-6Z", HIGH) +
  fill("M-6 64H6L2 76Q0 78 -2 76Z", FULL) +
  box(-13, -40, 26, 66, LIGHT) +
  line("M-13 -34H13M-13 20H13", FULL, 3) +
  line("M-5 -20Q0 -28 5 -20T-5 -4T5 10", MID, 3) +
  box(-13, -62, 26, 8, HIGH, 3);
const tonkla: Pair = [
  quiet(
    scribble(-6, 296, 30, 8, 14, DIM),
    line("M4 300C70 282 130 306 236 292", HIGH, 6),
    at(46, 214, 1.02, crayon, -24),
    drawn("star", 40, 62, 0.62, -10),
    drawn("heart", 104, 36, 0.36, 12, LIGHT),
    drawn("bell", 300, 288, 0.42, -6, MID),
    drawn("star", 372, 290, 0.32, 14, MID),
  ) + dots([420, 30, 2.4], [512, 26], [586, 96, 2.6]),
  quiet(
    scribble(384, 304, 32, 8, 12, DIM),
    drawn("snowman", 570, 238, 1.02),
    drawn("tree", 484, 278, 0.62, -3, LIGHT),
    drawn("star", 588, 52, 0.52, 12),
    drawn("heart", 534, 34, 0.34, -10, LIGHT),
    line("M596 104q-9 8 0 16t0 16M572 116q-6 6 0 12", MID, 4),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [120, 296],
      [250, 290, 2.4],
    ),
];

const board = (x: number, y: number, a: number, up = 0) =>
  line(`M${x + 11} ${y + 26}V${y + 40 + up}`, MID, 3) + box(x, y, 23, 27, a, 2);
const stand = (y: number) =>
  line(`M0 ${y}H620`, LIGHT, 3) +
  `<path d="M0 ${y}H620V${y + 9}H0Z" fill="${"rgb(56,56,56)"}"/>`;
const bunting = (x0: number, x1: number, n: number, sag: number) => {
  const y = (t: number) => 6 + sag * 4 * t * (1 - t);
  return (
    line(`M${x0} 6Q${(x0 + x1) / 2} ${6 + sag * 2} ${x1} 6`, MID, 2.4) +
    times(n, (i) => {
      const t = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * t;
      return fill(
        `M${n1(x - 8)} ${n1(y(t - 0.3 / n))}L${n1(x + 8)} ${n1(y(t + 0.3 / n))}L${n1(x)} ${n1(y(t) + 20)}Z`,
        i % 2 ? HIGH : MID,
      );
    })
  );
};
const flagOf = (lean: number, a: number) =>
  at(
    0,
    0,
    1,
    line("M0 0V-84", HIGH, 4) +
      fill("M0 -84Q20 -94 34 -84T62 -86V-48Q46 -40 34 -48T0 -46Z", a),
    lean,
  );
const tonklaTeam: Pair = [
  quiet(
    bunting(-20, 200, 9, 12),
    bunting(200, 420, 9, 12),
    bunting(420, 640, 9, 12),
    stand(302),
    times(23, (i) => board(6 + i * 27, 262, [MID, HIGH, SOFT][(i * 2) % 3])),
    times(3, (i) => board(6 + i * 27, 214, [HIGH, SOFT, MID][i])),
    times(3, (i) => board(6 + i * 27, 166, [SOFT, MID, HIGH][i])),
    times(3, (i) => board(6 + i * 27, 118, [MID, HIGH, SOFT][i])),
  ),
  quiet(
    stand(296),
    bunting(-20, 200, 9, 12),
    bunting(200, 420, 9, 12),
    at(566, 296, 1.3, flagOf(-20, LIGHT)),
    at(566, 296, 1.3, at(0, 0, -1, flagOf(-14, MID))),
    circle(566, 292, 10, FULL),
    times(9, (i) => board(18 + i * 48, 258, [SOFT, MID, HIGH][i % 3], -2)),
    star(600, 100, 10),
  ),
];

export const TOYS = {
  gift,
  bauble: baubles,
  globe,
  decode,
  tree,
  train,
  jar,
  crane,
  cocoa,
  whack,
  egg,
  jackbox,
  blocks,
  tonkla,
  tonklaTeam,
} satisfies Record<string, Pair>;
