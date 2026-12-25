/* Card pictures of the scenes about light, sky and stage. Each scene has two,
   [Members, Guests]. */
import {
  at,
  beam,
  boards,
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
  H,
  HIGH,
  house,
  LIGHT,
  line,
  MID,
  mirrored,
  n1,
  oval,
  quiet,
  ring,
  shell,
  snow,
  SOFT,
  spark,
  star,
  times,
} from "./kit";
import type { Pair } from "./toys";

const TOP_LEFT = dots([40, 60], [132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]);
const TOP_RIGHT = dots(
  [300, 24, 3.4],
  [420, 42, 2.2],
  [512, 26],
  [586, 96, 2.6],
);

/* ---------- followspot: stage lights on a card ---------- */

const lamp =
  line("M-20 -18V-40H20V-18", MID, 5) +
  line("M0 -40V-58", MID, 5) +
  fill("M-17 -26H17L24 20H-24Z", LIGHT) +
  line("M-19 -14H19M-20 -4H20", SOFT, 3) +
  oval(0, 20, 24, 7, FULL) +
  fill("M-26 18L-38 30L-34 36L-20 24ZM26 18L38 30L34 36L20 24Z", MID);
const card = (w: number, h: number, a: number) =>
  line(`M${-w * 0.3} 0L${-w * 0.42} 12M${w * 0.3} 0L${w * 0.42} 12`, MID, 4) +
  box(-w / 2, -h, w, h, a, 5) +
  star(0, -h / 2, h * 0.24, a > 0.7 ? SOFT : HIGH);
const followspot: Pair = [
  beam("M36 62L300 300H596L72 40Z") +
    boards(280) +
    quiet(
      oval(446, 296, 156, 13, SOFT),
      line("M-4 12H620", MID, 5),
      at(48, 66, 0.96, lamp, -50),
      at(118, 58, 0.5, lamp, -24),
      at(34, 280, 1, card(50, 38, SOFT)),
      at(98, 290, 1, card(56, 40, MID)),
    ),
  beam("M590 66L250 290H24L556 44Z") +
    boards(280) +
    quiet(
      oval(150, 296, 136, 13, SOFT),
      line("M0 12H624", MID, 5),
      at(574, 66, 0.96, lamp, 54),
      at(504, 58, 0.5, lamp, 24),
      fir(604, 288, 112, DIM, MID),
      fir(560, 294, 82, SOFT, HIGH),
      fir(518, 298, 48, DIM, MID),
    ),
];

/* ---------- rain: small figures falling in lines ---------- */

const GLYPHS = [
  "M2 4Q5 -2 8 4V12Q5 18 2 12Z",
  "M3 3L6 0V16",
  "M2 4Q4 -2 8 3Q9 7 2 16H8",
  "M2 0H8L5 6Q9 8 8 12Q6 18 2 14",
  "M7 16V0L1 11H9",
  "M8 0H3L2 7Q8 4 8 11Q7 18 2 14",
  "M7 0Q2 6 2 12Q5 19 8 12Q7 6 2 11",
  "M1 0H8L4 16",
];
const rainLine = (
  seed: number,
  x: number,
  from: number,
  n: number,
  size = 1,
) => {
  const d = dice(seed);
  return (
    line(`M${n1(x + 5 * size)} -6V${n1(from - 6)}`, FAINT + 0.08, 2) +
    times(n, (i) =>
      at(
        x,
        from + i * 22 * size,
        size,
        line(
          GLYPHS[Math.floor(d(0, 8))],
          i === n - 1
            ? FULL
            : [FAINT + 0.1, DIM, SOFT, MID, LIGHT][
                Math.min(4, Math.floor((i / n) * 5))
              ],
          2.4,
        ),
      ),
    )
  );
};
const ripple = (x: number, y: number, r: number, a: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n1(r * 0.2)}" stroke="rgb(${Math.round(a * 255)},${Math.round(a * 255)},${Math.round(a * 255)})" stroke-width="2.6"/>`;
const rain: Pair = [
  quiet(
    rainLine(3, 8, 20, 12, 0.94),
    rainLine(17, 32, 66, 7, 1.08),
    rainLine(29, 58, 12, 11, 0.9),
    rainLine(41, 80, 40, 5, 0.84),
    rainLine(53, 584, 8, 5, 0.86),
    rainLine(77, 604, 22, 8, 0.8),
    ripple(16, 296, 26, HIGH),
    ripple(66, 286, 20, LIGHT),
    ripple(66, 286, 36, DIM),
    ripple(190, 298, 24, SOFT),
    ripple(420, 294, 30, DIM),
    ripple(420, 294, 14, MID),
    flake(120, 34, 10, HIGH, 2),
    flake(546, 280, 10, LIGHT, 2),
  ),
  quiet(
    rainLine(5, 602, 14, 11, 0.94),
    rainLine(19, 576, 44, 9, 1.08),
    rainLine(31, 552, 12, 8, 0.9),
    rainLine(43, 530, 30, 3, 0.84),
    rainLine(61, 8, 10, 6, 0.84),
    rainLine(83, 30, 26, 3, 0.8),
    line(
      "M530 268C530 214 616 214 616 268Q606 258 594 268Q584 258 573 268Q562 258 552 268Q541 258 530 268Z",
      MID,
      2,
    ),
    fill(
      "M530 268C530 214 616 214 616 268Q606 258 594 268Q584 258 573 268Q562 258 552 268Q541 258 530 268Z",
      LIGHT,
    ),
    line("M552 268Q556 232 573 226Q590 232 594 268M573 226V216", MID, 2.6),
    line("M573 266V298Q573 307 564 306T556 298", FULL, 4),
    ripple(480, 298, 24, SOFT),
    ripple(330, 296, 30, DIM),
    ripple(330, 296, 14, MID),
    ripple(150, 298, 24, SOFT),
    flake(476, 36, 10, HIGH, 2),
  ),
];

/* ---------- spotlight: little plates on their hooks, one of them found ---------- */

const plate = (s: number, lit: boolean, turn = 0) =>
  at(
    0,
    0,
    s,
    circle(0, 0, 5, FULL) +
      line("M0 2L-20 20M0 2L20 20", MID, 2.6) +
      box(-34, 18, 68, 46, lit ? HIGH : DIM, 9) +
      `<rect x="-29" y="23" width="58" height="36" rx="6" stroke="${lit ? "rgb(128,128,128)" : "rgb(158,158,158)"}" stroke-width="2.4"/>` +
      star(0, 41, 11, lit ? SOFT : MID),
    turn,
  );
const spotlight: Pair = [
  beam("M150 -10L-30 236Q30 268 106 236L196 -10Z") +
    quiet(
      at(48, 34, 0.74, plate(1, false, 3)),
      at(50, 118, 1.1, plate(1, true, -3)),
      at(38, 236, 0.74, plate(1, false, 2)),
      at(112, 262, 0.66, plate(1, false, -2)),
      at(176, 268, 0.6, plate(1, false, 2)),
      spark(92, 128, 9, FULL),
      spark(12, 186, 8, FULL),
    ) +
    TOP_RIGHT,
  beam("M548 262L330 -10H620V170L600 240Z") +
    quiet(
      at(586, 26, 0.84, plate(1, true, 4)),
      at(500, 12, 0.6, plate(1, false, -3)),
      at(424, 10, 0.6, plate(1, false, 2)),
      at(592, 118, 0.66, plate(1, false, -3)),
      at(
        574,
        254,
        1,
        fill("M-32 -34H32L20 -4H-20Z", HIGH) +
          oval(0, -34, 32, 8, FULL) +
          box(-15, -6, 30, 78, MID, 5) +
          line("M-15 6H15M-15 58H15", LIGHT, 4) +
          box(-5, 18, 10, 20, FULL, 4),
        -18,
      ),
      spark(552, 60, 8, FULL),
    ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [240, 26, 3],
      [60, 286],
      [220, 294, 2.4],
      [400, 290],
    ),
];

/* ---------- fireworks: over the village roofs ---------- */

const roofs = (list: [x: number, w: number, h: number, a?: number][]) =>
  list.map(([x, w, h, a = SOFT]) => at(x, 304, 1, house(w, h, a))).join("");
/** A golden willow: long trails that arch over and hang down, breaking up as they fall. */
const willow = (seed: number, x: number, y: number, r: number) => {
  const d = dice(seed);
  return times(17, (i) => {
    const t = Math.PI * (0.9 + (i / 16) * 1.2);
    const out = r * d(0.72, 1.06);
    const c = Math.cos(t) * out;
    const up = Math.sin(t) * out * 0.7;
    const fall = r * d(0.7, 1.35);
    const a = i % 3 ? MID : HIGH;
    const X = x + c * 1.12;
    const Y = y + up + fall;
    return (
      line(
        `M${n1(x + c * 0.16)} ${n1(y + up * 0.2)}Q${n1(x + c * 0.92)} ${n1(y + up * 1.15)} ${n1(x + c * 1.06)} ${n1(Y - fall * 0.42)}`,
        a,
        2.2,
      ) +
      line(
        `M${n1(x + c * 1.08)} ${n1(Y - fall * 0.3)}V${n1(Y - fall * 0.2)}M${n1(x + c * 1.1)} ${n1(Y - fall * 0.1)}V${n1(Y - fall * 0.05)}`,
        a,
        2.2,
      ) +
      circle(X, Y + 3, 2, FULL)
    );
  });
};
const fireworks: Pair = [
  quiet(
    shell(56, 74, 56, 26),
    circle(56, 74, 6, FULL),
    shell(142, 30, 20, 12, { w: 2, dot: 1.8 }),
    shell(556, 286, 16, 10, { w: 2, dot: 1.6 }),
    line("M40 238C44 204 50 180 54 156", DIM, 2.6),
    roofs([
      [20, 44, 22],
      [76, 52, 28, MID],
      [128, 40, 18],
      [184, 46, 14, DIM],
    ]),
  ) +
    `<path d="M0 ${H}V292Q170 280 350 296T620 292V${H}Z" fill="url(#snow)"/>` +
    dots([300, 24, 3.4], [420, 42, 2.2], [512, 26], [586, 96, 2.6]),
  quiet(
    willow(11, 568, 58, 54),
    circle(568, 56, 5, FULL),
    shell(478, 32, 22, 12, { w: 2, dot: 1.8 }),
    shell(604, 176, 15, 10, { w: 2, dot: 1.6 }),
    at(566, 302, 0.96, church()),
    roofs([
      [492, 44, 18],
      [440, 38, 12, DIM],
    ]),
  ) +
    mirrored(
      `<path d="M0 ${H}V292Q170 280 350 296T620 292V${H}Z" fill="url(#snow)"/>`,
    ) +
    TOP_LEFT,
];

/* ---------- warp: racing through the stars ---------- */

const streaks = (seed: number, n: number, rx: number, ry: number) => {
  const d = dice(seed);
  return times(n, (i) => {
    const t = ((i + d(0.1, 0.9)) / n) * Math.PI * 2;
    const from = d(1, 1.16);
    const to = from + d(0.1, 0.5);
    const c = Math.cos(t);
    const s = Math.sin(t);
    const p = (q: number) => `${n1(310 + c * rx * q)} ${n1(157 + s * ry * q)}`;
    return (
      line(
        `M${p(from)}L${p(to)}`,
        [DIM, SOFT, MID, HIGH][i % 4],
        1.6 + (i % 4) * 0.8,
      ) +
      (i % 4 === 3
        ? circle(310 + c * rx * to, 157 + s * ry * to, 3.4, FULL)
        : "")
    );
  });
};
const hoop = (q: number, a: number, w: number) =>
  `<ellipse cx="310" cy="157" rx="${n1(262 * q)}" ry="${n1(132 * q)}" stroke="rgb(${[a, a, a].map((v) => Math.round(v * 255)).join()})" stroke-width="${w}"/>`;
const warp: Pair = [
  quiet(
    streaks(23, 76, 262, 124),
    spark(46, 44, 14, FULL),
    spark(584, 266, 11, FULL),
  ),
  quiet(
    hoop(1, FAINT + 0.08, 2),
    hoop(1.1, DIM, 2.6),
    hoop(1.22, SOFT, 3.4),
    hoop(1.37, MID, 4.4),
    streaks(71, 22, 270, 136),
    star(574, 44, 13),
    star(44, 262, 10, HIGH, 12),
    spark(592, 252, 13, FULL),
    spark(34, 56, 10),
  ),
];

/* ---------- snowball: it hits the glass ---------- */

/** Snow that has hit the glass: thick in the middle, thrown out in uneven fingers. */
const splat = (seed: number, x: number, y: number, r: number, a = HIGH) => {
  const d = dice(seed);
  const n = Math.round(9 + r * 0.12);
  const at = (t: number, R: number) =>
    `${n1(x + Math.cos(t) * R)} ${n1(y + Math.sin(t) * R)}`;
  const turn = d(0, 6);
  let path = "";
  let drops = "";
  for (let i = 0; i < n; i++) {
    const t = ((i + d(-0.22, 0.22)) / n) * Math.PI * 2 + turn;
    const next = ((i + 0.5) / n) * Math.PI * 2 + turn;
    const out = r * (d() < 0.4 ? d(1.15, 1.5) : d(0.78, 0.98));
    const half = 0.1 + (0.1 * r) / out;
    const low = r * d(0.62, 0.74);
    path += `${i ? "" : `M${at(turn - Math.PI / n, low)}`}Q${at(t - half, low)} ${at(t - half * 0.5, out * 0.92)}Q${at(t, out * 1.08)} ${at(t + half * 0.5, out * 0.92)}Q${at(t + half, low)} ${at(next, low)}`;
    if (out > r) {
      drops += circle(
        x + Math.cos(t) * out * 1.22,
        y + Math.sin(t) * out * 1.22,
        r * d(0.07, 0.12),
        a,
      );
      drops += circle(
        x + Math.cos(t + 0.1) * out * 1.42,
        y + Math.sin(t + 0.1) * out * 1.42,
        r * 0.05,
        a,
      );
    }
  }
  return fill(`${path}Z`, a) + drops;
};
const snowBall = (x: number, y: number, r: number, a = LIGHT) =>
  circle(x, y, r, a) +
  fill(
    `M${n1(x + r * 0.6)} ${n1(y - r * 0.8)}A${r} ${r} 0 0 1 ${n1(x - r * 0.62)} ${n1(y + r * 0.78)}A${n1(r * 1.2)} ${n1(r * 1.2)} 0 0 0 ${n1(x + r * 0.6)} ${n1(y - r * 0.8)}Z`,
    a - 0.2,
  ) +
  circle(x - r * 0.38, y - r * 0.38, r * 0.14, FULL) +
  circle(x - r * 0.05, y - r * 0.12, r * 0.07, FULL);
const snowball: Pair = [
  quiet(
    line(
      "M44 74L150 40L214 52M44 74L124 -10M44 74L108 170L100 236M44 74L-10 190M108 170L70 214",
      DIM,
      2.4,
    ),
    line("M26 96V150M46 100V184M62 92V134", LIGHT, 7),
    splat(9, 42, 76, 44, LIGHT),
    splat(14, 40, 72, 25, FULL),
    splat(27, 118, 286, 19, MID),
    splat(33, 574, 282, 24, LIGHT),
    splat(51, 380, 24, 11, MID),
    snowBall(566, 44, 12, HIGH),
    line("M586 34L606 24M588 46L612 42", LIGHT, 3.4),
  ),
  mirrored(snow()) +
    quiet(
      snowBall(516, 274, 24, MID),
      snowBall(566, 276, 25),
      snowBall(614, 276, 24, MID),
      snowBall(542, 234, 23, HIGH),
      snowBall(590, 234, 24, LIGHT),
      snowBall(566, 194, 22, HIGH),
      snowBall(56, 96, 19, HIGH),
      line("M32 80L8 64M28 96L2 92M34 112L14 122", LIGHT, 4),
      flake(590, 60, 14, HIGH, 2.4),
      flake(540, 34, 9, LIGHT, 2),
    ) +
    dots([132, 34, 2.4], [300, 22, 3.4], [420, 42, 2.2]),
];

/* ---------- star: the guiding star ---------- */

const guide = (x: number, y: number, r: number) =>
  glow(x, y, r * 0.62) +
  fill(
    `M${x} ${y - r}L${n1(x + r * 0.1)} ${n1(y - r * 0.16)}L${n1(x + r * 0.36)} ${n1(y - r * 0.36)}L${n1(x + r * 0.16)} ${n1(y - r * 0.1)}L${n1(x + r * 0.74)} ${y}L${n1(x + r * 0.16)} ${n1(y + r * 0.1)}L${n1(x + r * 0.36)} ${n1(y + r * 0.36)}L${n1(x + r * 0.1)} ${n1(y + r * 0.16)}L${x} ${n1(y + r * 1.7)}L${n1(x - r * 0.1)} ${n1(y + r * 0.16)}L${n1(x - r * 0.36)} ${n1(y + r * 0.36)}L${n1(x - r * 0.16)} ${n1(y + r * 0.1)}L${n1(x - r * 0.74)} ${y}L${n1(x - r * 0.16)} ${n1(y - r * 0.1)}L${n1(x - r * 0.36)} ${n1(y - r * 0.36)}L${n1(x - r * 0.1)} ${n1(y - r * 0.16)}Z`,
    FULL,
  );
const dome = (x: number, w: number, h: number, a: number) =>
  fill(
    `M${x} 304V${304 - h}H${x + w * 0.14}A${n1(w * 0.36)} ${n1(w * 0.38)} 0 0 1 ${n1(x + w * 0.86)} ${304 - h}H${x + w}V304Z`,
    a,
  );
const flat = (x: number, w: number, h: number, a: number) =>
  fill(`M${x} 304V${304 - h}H${x + w}V304Z`, a) +
  line(`M${x - 2} ${304 - h}H${x + w + 2}`, LIGHT, 4);
const lit = (...p: [number, number][]) =>
  p.map(([x, y]) => fill(`M${x} ${y}v-8a4 4 0 0 1 8 0v8Z`, FULL)).join("");
const starScene: Pair = [
  quiet(
    fill("M58 74Q220 8 470 14Q240 24 66 92Z", DIM),
    fill("M60 78Q180 34 330 30Q190 48 64 88Z", SOFT),
    guide(56, 82, 60),
    spark(150, 62, 7),
    spark(250, 24, 8),
    spark(350, 44, 6, LIGHT),
    spark(24, 204, 8),
    spark(84, 236, 6, LIGHT),
  ) +
    snow() +
    dots([512, 40], [586, 96, 2.6], [560, 20, 2.2]),
  beam("M556 66L500 300H640L578 66Z") +
    quiet(
      guide(568, 66, 44),
      dome(590, 46, 56, SOFT),
      flat(548, 46, 40, MID),
      dome(508, 42, 28, DIM),
      flat(470, 36, 18, SOFT),
      dome(20, 40, 14, DIM),
      flat(60, 40, 10, FAINT + 0.1),
      lit([562, 292], [578, 292], [606, 280], [520, 294]),
    ) +
    mirrored(
      `<path d="M0 ${H}V294Q170 284 350 298T620 294V${H}Z" fill="url(#snow)"/>`,
    ) +
    TOP_LEFT,
];

/* ---------- candles: the light goes from one to the next ---------- */

const candle = (x: number, y: number, w: number, h: number) =>
  glow(x, y - h - w * 0.9, w * 1.7) +
  box(x - w / 2, y - h, w, h, MID, 3) +
  fill(
    `M${x - w / 2} ${n1(y - h + 3)}Q${x} ${n1(y - h - 6)} ${x + w / 2} ${n1(y - h + 3)}V${n1(y - h + 14)}Q${n1(x + w * 0.34)} ${n1(y - h + 28)} ${n1(x + w * 0.2)} ${n1(y - h + 12)}Q${n1(x)} ${n1(y - h + 20)} ${n1(x - w * 0.18)} ${n1(y - h + 12)}Q${n1(x - w * 0.34)} ${n1(y - h + 36)} ${x - w / 2} ${n1(y - h + 14)}Z`,
    HIGH,
  ) +
  line(`M${x} ${y - h - 2}v-7`, SOFT, 2.6) +
  fill(
    `M${x} ${n1(y - h - w * 1.7)}C${n1(x + w * 0.5)} ${n1(y - h - w * 1.05)} ${n1(x + w * 0.42)} ${n1(y - h - 6)} ${x} ${y - h - 6}S${n1(x - w * 0.5)} ${n1(y - h - w * 1.05)} ${x} ${n1(y - h - w * 1.7)}Z`,
    FULL,
  );
const needles = (x: number, y: number, len: number, n: number, turn: number) =>
  at(
    x,
    y,
    1,
    line(`M0 0H${len}`, MID, 3) +
      line(
        Array.from({ length: n }, (_, i) => {
          const X = n1((i / n) * len);
          return `M${X} 0l12 -11M${X} 0l12 11`;
        }).join(""),
        LIGHT,
        2.8,
      ),
    turn,
  );
const candles: Pair = [
  boards(286) +
    quiet(
      candle(26, 288, 24, 124),
      candle(60, 288, 24, 78),
      candle(92, 288, 22, 40),
      needles(104, 288, 92, 10, 3),
      needles(110, 282, 60, 7, -9),
      circle(126, 282, 6, FULL),
      circle(136, 289, 5, HIGH),
    ) +
    TOP_RIGHT,
  boards(286) +
    quiet(
      fill("M530 268V128Q532 70 572 40Q612 70 614 128V268Z", DIM),
      line("M530 268V128Q532 70 572 40Q612 70 614 128V268Z", HIGH, 5),
      line("M572 128V266M532 130H612M532 198H612", LIGHT, 3.4),
      guide(572, 92, 27),
      line("M518 271H626", FULL, 7),
      candle(590, 266, 15, 34),
      candle(554, 266, 15, 20),
      flake(548, 162, 9, LIGHT, 2),
      flake(596, 164, 7, MID, 2),
      needles(516, 288, 96, 11, 177),
      circle(500, 284, 6, FULL),
      circle(490, 291, 5, HIGH),
    ) +
    TOP_LEFT,
];

/* ---------- sparkler: the number itself catches fire (no stick) ---------- */

const fizz = (
  seed: number,
  pts: [number, number][],
  reach: number,
  each: number,
) => {
  const d = dice(seed);
  let near = "";
  let far = "";
  let ends = "";
  for (const [x, y] of pts)
    for (let i = 0; i < each; i++) {
      const t = d(0, 6.28);
      const r = reach * d(0.3, 1);
      const X = x + Math.cos(t) * r;
      const Y = y + Math.sin(t) * r;
      const s = `M${n1(x + Math.cos(t) * 3)} ${n1(y + Math.sin(t) * 3)}L${n1(X)} ${n1(Y)}`;
      if (i % 2) near += s;
      else far += s;
      if (i % 3 === 0) ends += spark(n1(X), n1(Y), d(2.6, 5), FULL);
    }
  return line(far, SOFT, 1.6) + line(near, HIGH, 2) + ends;
};
const arc = (n: number, p: (t: number) => [number, number]) =>
  Array.from({ length: n }, (_, i) => p(i / (n - 1)));
const wood = (list: [number, number, number][]) =>
  list.map(([x, y, h]) => fir(x, y, h, DIM, SOFT)).join("");
const burning = Array.from({ length: 10 }, (_, i): [number, number] => {
  const t = ((i * 36 - 90) * Math.PI) / 180;
  const r = i % 2 ? 15 : 33;
  return [50 + Math.cos(t) * r, 92 + Math.sin(t) * r];
});
const sparkler: Pair = [
  quiet(
    wood([
      [22, 296, 92],
      [70, 300, 66],
      [112, 304, 44],
      [600, 302, 54],
      [560, 306, 34],
    ]),
    glow(50, 90, 46),
    line(`M${burning.map((p) => p.map(n1).join(" ")).join("L")}Z`, FULL, 5),
    fizz(7, burning, 20, 9),
  ) +
    `<path d="M0 ${H}V294Q170 282 350 298T620 294V${H}Z" fill="url(#snow)"/>` +
    TOP_RIGHT,
  quiet(
    wood([
      [600, 298, 84],
      [556, 302, 56],
      [20, 302, 50],
      [58, 306, 32],
    ]),
    line("M440 26C500 8 560 20 588 62S600 150 574 186", FULL, 5),
    fizz(
      19,
      arc(15, (t) => {
        const u = 1 - t;
        return [
          u ** 3 * 440 +
            3 * u * u * t * 540 +
            3 * u * t * t * 640 +
            t ** 3 * 574,
          u ** 3 * 26 + 3 * u * u * t * -14 + 3 * u * t * t * 70 + t ** 3 * 186,
        ];
      }),
      20,
      7,
    ),
  ) +
    mirrored(
      `<path d="M0 ${H}V294Q170 282 350 298T620 294V${H}Z" fill="url(#snow)"/>`,
    ) +
    dots([40, 60], [132, 34, 2.4], [286, 24, 3]),
];

/* ---------- curtain: a little theatre ---------- */

const drape = (w: number) =>
  fill(
    `M-6 -6H${w}C${w - 4} 90 ${w - 34} 130 22 172C10 180 0 186 -6 190Z`,
    MID,
  ) +
  line(
    `M${n1(w * 0.8)} 0C${n1(w * 0.74)} 84 ${n1(w * 0.44)} 128 16 170M${n1(w * 0.56)} 0C${n1(w * 0.52)} 76 ${n1(w * 0.3)} 124 8 166M${n1(w * 0.3)} 0C${n1(w * 0.28)} 70 ${n1(w * 0.14)} 116 0 156`,
    LIGHT,
    3.4,
  ) +
  fill("M-6 186L28 178Q40 236 44 290H-6Z", MID) +
  line("M20 184Q30 240 32 288M8 188Q16 240 16 288", LIGHT, 3.4) +
  line("M-6 192Q20 188 32 170", FULL, 6) +
  circle(33, 176, 6, FULL) +
  fill("M28 180H39L43 208H24Z", HIGH) +
  line("M27 206V214M33 208V217M40 206V214", HIGH, 2.6);
const footlights = (from: number) =>
  times(
    9,
    (i) =>
      fill(`M${from + i * 58} 294a12 12 0 0 1 24 0Z`, HIGH) +
      fill(
        `M${from + 2 + i * 58} 282L${from - 7 + i * 58} 262H${from + 31 + i * 58}L${from + 22 + i * 58} 282Z`,
        FAINT,
      ),
  );
const swags = (n: number) =>
  times(n, (i) => {
    const w = 620 / n;
    const x = i * w;
    const sag = (y: number) =>
      `M${n1(x)} ${n1(y * 0.2)}Q${n1(x + w / 2)} ${n1(y * 1.7)} ${n1(x + w)} ${n1(y * 0.2)}`;
    return (
      fill(`M${n1(x)} -4V8Q${n1(x + w / 2)} 74 ${n1(x + w)} 8V-4Z`, MID) +
      line(sag(24), LIGHT, 2.6) +
      line(sag(12), LIGHT, 2.6) +
      line(`M${n1(x)} 8Q${n1(x + w / 2)} 74 ${n1(x + w)} 8`, FULL, 4)
    );
  }) + times(n + 1, (i) => circle((i * 620) / n, 8, 6, FULL));
const curtain: Pair = [
  quiet(at(0, 0, 1, drape(92)), footlights(64)) +
    `<path d="M0 294H620V314H0Z" fill="url(#wood)"/>` +
    quiet(line("M0 294H620", FULL, 3)) +
    dots([300, 30, 3.4], [420, 42, 2.2], [512, 30], [586, 96, 2.6]),
  quiet(swags(6), at(620, 30, -0.92, drape(62)), line("M0 297H620", FULL, 3)) +
    `<path d="M0 297H620V314H0Z" fill="url(#wood)"/>` +
    quiet(
      line("M36 40V84", MID, 2),
      star(36, 96, 13),
      line("M72 44V112", MID, 2),
      star(72, 120, 8, HIGH, 10),
      times(8, (i) => fill(`M${24 + i * 62} 297a11 11 0 0 1 22 0Z`, HIGH)),
    ),
];

/* ---------- spellring: the ring of sparks ---------- */

const sparkRing = (
  seed: number,
  x: number,
  y: number,
  r: number,
  n: number,
) => {
  const d = dice(seed);
  let dim = "";
  let bright = "";
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + d(-0.03, 0.03);
    const R = r * d(0.96, 1.05);
    const long = r * d(0.1, 0.46);
    // Thrown off along the way the ring turns, and a little outwards.
    const a = t + Math.PI / 2 - d(0.12, 0.62);
    const s = `M${n1(x + Math.cos(t) * R)} ${n1(y + Math.sin(t) * R)}l${n1(Math.cos(a) * long)} ${n1(Math.sin(a) * long)}`;
    if (i % 3) dim += s;
    else bright += s;
  }
  return (
    ring(x, y, r, HIGH, 4) +
    ring(x, y, r * 0.95, DIM, 2) +
    line(dim, SOFT, 1.8) +
    line(bright, HIGH, 2.4)
  );
};
const embers = (
  seed: number,
  n: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
) => {
  const d = dice(seed);
  return times(n, () =>
    circle(d(x0, x1), d(y0, y1), d(1.2, 3), d() < 0.4 ? FULL : MID),
  );
};
const spellring: Pair = [
  quiet(
    sparkRing(15, 22, 218, 70, 110),
    embers(6, 30, 60, 330, 262, 308),
    embers(12, 12, 6, 88, 30, 124),
    spark(118, 282, 9, FULL),
    spark(70, 98, 8, FULL),
  ) + TOP_RIGHT,
  quiet(
    sparkRing(33, 604, 84, 70, 110),
    sparkRing(47, 560, 278, 27, 50),
    embers(8, 26, 300, 520, 266, 308),
    embers(16, 16, 552, 616, 170, 240),
    spark(500, 38, 9, FULL),
    spark(478, 290, 8, FULL),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [286, 22, 3.4],
      [400, 42, 2.2],
      [120, 292, 2.6],
    ),
];

/* ---------- lanterns: a sky full of them over the lake ---------- */

const lantern = (a = LIGHT) =>
  fill("M-22 -46Q0 -60 22 -46Q30 -18 17 14H-17Q-30 -18 -22 -46Z", a) +
  line("M-9 -51Q-14 -20 -7 12M9 -51Q14 -20 7 12", SOFT, 1.8) +
  oval(0, 14, 17, 5, FULL) +
  fill("M0 -6C8 4 6 13 0 13S-8 4 0 -6Z", FULL);
const water = (y: number) =>
  times(4, (i) =>
    line(
      `M${-10 + i * 30} ${y + i * 11}h${110 - i * 10}m40 0h${180 - i * 20}m30 0h${70 + i * 10}m44 0h200`,
      [MID, SOFT, DIM, DIM][i],
      2.6,
    ),
  );
const blossom = (x: number, y: number, r: number, a = FULL) =>
  times(5, (i) => {
    const t = (i / 5) * Math.PI * 2;
    return circle(
      x + Math.cos(t) * r * 0.62,
      y + Math.sin(t) * r * 0.62,
      r * 0.5,
      a,
    );
  }) + circle(x, y, r * 0.34, SOFT);
const lanterns: Pair = [
  quiet(
    at(46, 226, 1.18, lantern(LIGHT), -5),
    at(76, 114, 0.7, lantern(MID), 6),
    at(28, 86, 0.54, lantern(MID), -4),
    at(118, 40, 0.42, lantern(MID), 5),
    at(62, 34, 0.34, lantern(SOFT)),
    at(196, 26, 0.3, lantern(SOFT), -5),
    at(286, 40, 0.22, lantern(SOFT)),
    at(582, 40, 0.3, lantern(SOFT), 4),
    at(602, 112, 0.24, lantern(DIM)),
    water(278),
  ),
  quiet(
    at(588, 74, 0.86, lantern(LIGHT), 5),
    at(544, 40, 0.42, lantern(MID), -5),
    at(596, 156, 0.4, lantern(MID), 4),
    at(470, 32, 0.3, lantern(SOFT)),
    at(380, 40, 0.22, lantern(SOFT)),
    at(40, 50, 0.3, lantern(SOFT), -4),
    at(26, 120, 0.22, lantern(DIM)),
    water(278),
    fill("M470 262Q548 286 632 254Q622 296 590 300H514Q482 294 470 262Z", MID),
    line("M468 260Q548 286 634 252", HIGH, 5),
    blossom(486, 262, 9),
    blossom(508, 270, 11, HIGH),
    blossom(534, 274, 9),
    blossom(560, 273, 11, HIGH),
    blossom(586, 268, 9),
    blossom(608, 260, 11, HIGH),
    at(566, 262, 0.62, lantern(HIGH)),
  ),
];

/* ---------- darts: balloons in the wind ---------- */

const balloon = (a: number, band = "") =>
  line("M0 44C-12 66 12 84 -2 112", MID, 2.4) +
  fill(
    "M0 -38C28 -38 36 -10 28 10C22 28 8 40 0 40S-22 28 -28 10C-36 -10 -28 -38 0 -38Z",
    a,
  ) +
  fill("M0 38L-6 47H6Z", HIGH) +
  band +
  line("M-18 -8A20 20 0 0 1 -6 -26", FULL, 4.6);
const zig = line("M-29 4L-18 12L-8 3L2 12L12 3L22 12L30 3", FULL, 3);
const dart =
  fill("M-44 0L-62 -13H-40L-26 0L-40 13H-62Z", LIGHT) +
  line("M-30 0H16", HIGH, 6) +
  box(-8, -6, 26, 12, FULL, 5) +
  line("M18 0H42", FULL, 2.8);
const darts: Pair = [
  quiet(
    at(38, 232, 1.06, balloon(MID, zig), 6),
    at(74, 142, 0.8, balloon(SOFT, star(2, 4, 12)), -8),
    at(26, 88, 0.74, balloon(LIGHT, flake(0, 2, 13, SOFT, 2.4)), 5),
    at(98, 40, 0.5, balloon(SOFT), -6),
    at(576, 36, 0.42, balloon(DIM), 6),
    at(180, 300, 0.4, balloon(DIM), 4),
  ) +
    dots(
      [286, 24, 3.4],
      [420, 42, 2.2],
      [512, 26],
      [330, 294, 2.6],
      [470, 288],
    ),
  quiet(
    // It bursts, and the paper inside comes down on its own parachute.
    line(
      "M600 40L614 26M574 28L570 8M552 44L536 32M604 66L622 70M556 74L540 84",
      FULL,
      4,
    ),
    fill("M566 44Q580 34 592 46Q588 60 578 58Q566 60 566 44Z", LIGHT),
    fill(
      "M534 160C536 112 620 112 622 160Q611 151 600 160Q589 151 578 160Q567 151 556 160Q545 151 534 160Z",
      LIGHT,
    ),
    line("M534 160L570 206M622 160L588 206M578 160V204", MID, 2.4),
    at(579, 222, 1, box(-22, -17, 44, 34, HIGH, 3) + star(0, 0, 11, SOFT), -5),
    at(504, 288, 1, dart, -28),
    line("M440 308L424 314M452 296L430 304", LIGHT, 3.4),
    at(604, 292, 0.5, balloon(SOFT, zig), 8),
  ) +
    dots(
      [40, 60],
      [132, 34, 2.4],
      [300, 22, 3.4],
      [420, 42, 2.2],
      [150, 292],
      [280, 298, 2.4],
    ),
];

export const NIGHT = {
  followspot,
  rain,
  spotlight,
  fireworks,
  warp,
  snowball,
  star: starScene,
  candles,
  sparkler,
  curtain,
  spellring,
  lanterns,
  darts,
} satisfies Record<string, Pair>;
