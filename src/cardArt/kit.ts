/* What the pictures on the result cards are drawn with. A picture is 620 x 314, white alone
   on a clear ground, so that it goes with any wristband colour: everything is painted in
   greys into a mask, and the grey is how strong the white is. A nearer thing covers what is
   behind it. The number stands at about x 96-520, y 70-246: only the faintest shapes go
   behind it. */
export const W = 620;
export const H = 314;

/** How strong the white is, the same few steps in every picture. */
export const FULL = 1;
export const HIGH = 0.9;
export const LIGHT = 0.78;
export const MID = 0.62;
export const SOFT = 0.5;
export const DIM = 0.36;
export const FAINT = 0.13;

export const n1 = (v: number) => +v.toFixed(1);
export const grey = (a: number) => {
  const v = Math.round(a * 255);
  return `rgb(${v},${v},${v})`;
};

/** The same numbers every time, so a picture never changes from one screen to another. */
export function dice(seed: number) {
  let s = seed;
  return (from = 0, to = 1) => {
    s = (s * 16807) % 2147483647;
    return from + (s / 2147483647) * (to - from);
  };
}
export const times = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");

/* ---------- strokes and shapes ---------- */

export const fill = (d: string, a: number) =>
  `<path d="${d}" fill="${grey(a)}"/>`;
export const line = (d: string, a: number, w = 3) =>
  `<path d="${d}" stroke="${grey(a)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const circle = (x: number, y: number, r: number, a: number) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${grey(a)}"/>`;
export const ring = (x: number, y: number, r: number, a: number, w = 3) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" stroke="${grey(a)}" stroke-width="${w}"/>`;
export const oval = (x: number, y: number, rx: number, ry: number, a: number) =>
  `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${grey(a)}"/>`;
export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  a: number,
  r = 0,
) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${grey(a)}"/>`;
/** Light: it brightens what is behind it, where everything else covers it. */
export const glow = (x: number, y: number, r: number, a = 0.14) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="#fff" fill-opacity="${a}"/>`;
/** A beam, strongest at its source: that is at the foot of it (up) or at its head (down). */
export const beam = (d: string, a = 0.13, from: "up" | "down" = "down") =>
  `<path d="${d}" fill="url(#${from})" fill-opacity="${a * 1.5}"/>`;
/** Moves, leans and sizes what is drawn round 0, 0. A negative size mirrors it. */
export const at = (
  x: number,
  y: number,
  size: number,
  drawn: string,
  lean = 0,
) =>
  `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${lean}) scale(${size} ${Math.abs(size)})">${drawn}</g>`;
/** The things of a scene, held back so that they never outshine the number. */
export const quiet = (...drawn: string[]) =>
  `<g opacity=".66">${drawn.join("")}</g>`;
export const mirrored = (drawn: string) =>
  `<g transform="translate(${W} 0) scale(-1 1)">${drawn}</g>`;

/* ---------- grounds ---------- */

/** Snow along the foot of the card, with a far hill behind it. */
export const snow = (hill = true) =>
  (hill
    ? `<path d="M0 ${H}V246Q150 232 320 268T620 280V${H}Z" fill="url(#hill)"/>`
    : "") +
  `<path d="M0 ${H}V286Q170 272 350 292T620 288V${H}Z" fill="url(#snow)"/>`;
/** A table or a stage: a straight edge with boards under it. */
export const boards = (y = 284, n = 9) =>
  `<path d="M0 ${y}H${W}V${H}H0Z" fill="url(#wood)"/>` +
  line(`M0 ${y}H${W}`, LIGHT, 2.5) +
  times(n, (i) => {
    const x = ((i + 0.5) / n) * W;
    return line(
      `M${n1(x)} ${y + 4}L${n1(310 + (x - 310) * 1.22)} ${H}`,
      DIM,
      1.6,
    );
  });
export const dots = (...p: [x: number, y: number, r?: number][]) =>
  p.map(([x, y, r = 3]) => circle(x, y, r, SOFT)).join("");

/* ---------- things more than one picture has ---------- */

/** A star with four points, drawn thin. */
export const spark = (x: number, y: number, r: number, a = HIGH) =>
  fill(
    `M${n1(x)} ${n1(y - r)}Q${x} ${y} ${n1(x + r)} ${y}Q${x} ${y} ${x} ${n1(y + r)}Q${x} ${y} ${n1(x - r)} ${y}Q${x} ${y} ${x} ${n1(y - r)}Z`,
    a,
  );
export const star = (
  x: number,
  y: number,
  r: number,
  a = FULL,
  lean = 0,
  waist = 0.45,
) =>
  fill(
    `M${Array.from({ length: 10 }, (_, i) => {
      const t = ((i * 36 - 90 + lean) * Math.PI) / 180;
      const R = i % 2 ? r * waist : r;
      return `${n1(x + Math.cos(t) * R)} ${n1(y + Math.sin(t) * R)}`;
    }).join("L")}Z`,
    a,
  );
/** A snowflake of lines. */
export const flake = (
  x: number,
  y: number,
  r: number,
  a = HIGH,
  w = 2.4,
  lean = 0,
) => {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const t = (i * Math.PI) / 3 + (lean * Math.PI) / 180;
    const p = (q: number, turn = 0, from = 0) =>
      `${n1(x + Math.cos(t) * r * from + Math.cos(t + turn) * r * q)} ${n1(y + Math.sin(t) * r * from + Math.sin(t + turn) * r * q)}`;
    d += `M${x} ${y}L${p(1)}`;
    for (const [from, q] of [
      [0.42, 0.3],
      [0.7, 0.22],
    ])
      d += `M${p(q, 0.95, from)}L${p(0, 0, from)}L${p(q, -0.95, from)}`;
  }
  return line(d, a, w);
};
/** A fir with snow on its three tiers, standing on 0, 0 and `h` high. */
export const fir = (x: number, y: number, h: number, a = SOFT, top = HIGH) => {
  const k = h / 100;
  const tier = (peak: number, foot: number, half: number) =>
    fill(
      `M0 ${peak}Q${half * 0.32} ${(peak + foot * 2) / 3 - 3} ${half} ${foot}Q0 ${foot + 5} ${-half} ${foot}Q${-half * 0.32} ${(peak + foot * 2) / 3 - 3} 0 ${peak}Z`,
      a,
    ) +
    fill(
      `M0 ${peak}Q${half * 0.2} ${peak + (foot - peak) * 0.5} ${half * 0.46} ${peak + (foot - peak) * 0.64}Q${half * 0.24} ${peak + (foot - peak) * 0.84} ${half * 0.1} ${peak + (foot - peak) * 0.6}Q${-half * 0.12} ${peak + (foot - peak) * 0.92} ${-half * 0.22} ${peak + (foot - peak) * 0.6}Q${-half * 0.36} ${peak + (foot - peak) * 0.76} ${-half * 0.46} ${peak + (foot - peak) * 0.64}Q${-half * 0.2} ${peak + (foot - peak) * 0.5} 0 ${peak}Z`,
      top,
    );
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${+k.toFixed(3)})">${box(-3, -8, 6, 9, a)}${tier(-52, -6, 29)}${tier(-78, -34, 23)}${tier(-100, -62, 16)}</g>`;
};
/** A house on 0, 0: snow on the roof and one lit window. */
export const house = (w: number, h: number, a = MID) =>
  fill(`M${-w / 2} 0V${-h}L0 ${-h - w * 0.52}L${w / 2} ${-h}V0Z`, a) +
  line(
    `M${-w / 2 - 6} ${-h + 4}L0 ${-h - w * 0.55}L${w / 2 + 6} ${-h + 4}`,
    HIGH,
    6,
  ) +
  box(-5, -h * 0.72, 10, 13, FULL, 1.5);
/** A church on 0, 0 with its tower on the left. */
export const church = (a = MID) =>
  fill("M-8 0V-38L20 -62L48 -38V0Z", a) +
  line("M-10 -37L20 -63L52 -36", HIGH, 5) +
  fill("M-34 0V-70H-8V0Z", a) +
  fill("M-37 -68L-21 -112L-5 -68Z", HIGH) +
  line("M-21 -112V-126M-26 -120H-16", FULL, 3) +
  fill("M-26 -40V-50a5 5 0 0 1 10 0V-40Z", FULL) +
  fill("M13 0V-18a7 7 0 0 1 14 0V0Z", FULL);
/** A bow, its knot at 0, 0. */
export const bow = (a = FULL, w = 6) =>
  line(
    "M0 0C-10 -20 -34 -22 -31 -9C-29 -1 -12 0 0 0C10 -20 34 -22 31 -9C29 -1 12 0 0 0Z",
    a,
    w,
  );
/** A wrapped present on 0, 0. */
export const present = (w: number, h: number, a = MID) =>
  box(-w / 2, -h, w, h, a, 3) +
  box(-w / 2 - 4, -h - 10, w + 8, 14, LIGHT, 3) +
  box(-w * 0.09, -h - 10, w * 0.18, h + 10, FULL) +
  at(0, -h - 11, w / 74, bow());
/** A glass ball on a thread from the top of the card. */
export const bauble = (x: number, y: number, r: number, a = MID) =>
  line(`M${x} -4V${n1(y - r - 8)}`, MID, 2) +
  box(x - r * 0.22, y - r - 7, r * 0.44, 9, HIGH, 2) +
  circle(x, y, r, a) +
  line(
    `M${n1(x - r * 0.68)} ${n1(y + r * 0.1)}A${n1(r * 0.7)} ${n1(r * 0.7)} 0 0 1 ${n1(x - r * 0.12)} ${n1(y - r * 0.68)}`,
    FULL,
    r * 0.11,
  );
/** A sheet of paper with typed or written lines on it, its corner at 0, 0. */
export const written = (w: number, rows: number, gap: number, a = DIM) =>
  times(rows, (i) =>
    line(`M0 ${n1(i * gap)}H${n1(w * [1, 0.86, 0.94, 0.6][i % 4])}`, a, 2.6),
  );
/** Lines out of one point, each with a spark at its end: a shell in the sky. */
export const shell = (
  x: number,
  y: number,
  r: number,
  n: number,
  { from = 0.3, a = HIGH, w = 2.2, dot = 2.4, lean = 0 } = {},
) =>
  times(n, (i) => {
    const t = (i / n) * Math.PI * 2 + lean;
    const R = r * (i % 2 ? 0.76 : 1);
    const c = Math.cos(t);
    const s = Math.sin(t);
    return (
      line(
        `M${n1(x + c * r * from)} ${n1(y + s * r * from)}L${n1(x + c * R)} ${n1(y + s * R)}`,
        i % 2 ? MID : a,
        w,
      ) + circle(x + c * (R + dot * 2.4), y + s * (R + dot * 2.4), dot, FULL)
    );
  });

/* ---------- the finished picture ---------- */

const GRADIENTS =
  `<linearGradient id="hill" gradientUnits="userSpaceOnUse" x1="0" y1="236" x2="0" y2="314"><stop stop-color="${grey(0.34)}"/><stop offset="1" stop-color="${grey(0.12)}"/></linearGradient>` +
  `<linearGradient id="snow" gradientUnits="userSpaceOnUse" x1="0" y1="264" x2="0" y2="314"><stop stop-color="${grey(0.88)}"/><stop offset="1" stop-color="${grey(0.56)}"/></linearGradient>` +
  `<linearGradient id="wood" gradientUnits="userSpaceOnUse" x1="0" y1="280" x2="0" y2="314"><stop stop-color="${grey(0.5)}"/><stop offset="1" stop-color="${grey(0.2)}"/></linearGradient>` +
  `<linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>` +
  `<linearGradient id="up" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

/** The picture as an SVG. strength: of all of it. */
export const picture = (drawn: string, strength = 0.8) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" fill="none"><defs>${GRADIENTS}<mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><g opacity="${strength}">${drawn}</g></mask></defs><rect width="${W}" height="${H}" fill="#fff" mask="url(#mk)"/></svg>`;
