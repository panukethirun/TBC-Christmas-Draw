// The toy train: painted wood, tin and brass. It steams in, brakes, the wagons close up
// behind it, and the gift crates give a hop one after another as each settles on its digit.
import {
  berry,
  clamp,
  easeOut,
  fir,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  grain,
  INK,
  layer,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
  wood,
} from "./kit.js";

const P = (d) => new Path2D(d);
// All props are drawn in units of a hundredth of a wagon, standing on the rail at y = 0.
export const WINE = ["#a4505a", "#7c2f3b", "#451720"];
export const PINE = ["#5e967e", "#2f6551", "#12382c"];
export const DUSK = ["#8fabbd", "#577a92", "#2b4557"];
export const IVORY = ["#fffaf0", "#e8dabb", "#a8946c"];

/** Lacquer over wood: lit along the top, turning dark below. */
const lacquer = (g, y0, y1, c) =>
  lin(g, 0, y0, 0, y1, [
    [0, c[0]],
    [0.3, c[1]],
    [1, c[2]],
  ]);
const brassLine = (g, path, w, x0, x1) => {
  g.strokeStyle = "#4b3512";
  g.lineWidth = w * 1.7;
  g.stroke(path);
  g.strokeStyle = lin(g, x0, 0, x1, 0, BRASS);
  g.lineWidth = w;
  g.stroke(path);
};
export const ball = (g, x, y, r) => {
  g.fillStyle = rad(g, x - r * 0.4, y - r * 0.4, 0, x, y, r, [
    [0, "#fff3cf"],
    [0.5, "#c0994f"],
    [1, "#5d4419"],
  ]);
  disc(g, x, y, r);
  g.fill();
};

export const paintWheel = (r, u, k, n, c) =>
  pic(r * 2.2 * u, r * 2.2 * u, r * 1.1 * u, r * 1.1 * u, k, (g) => {
    g.scale(u, u);
    g.fillStyle = "#1a100a";
    disc(g, 0, 0, r);
    g.fill();
    g.lineWidth = r * 0.17;
    g.strokeStyle = lin(g, -r, -r, r, r, [
      [0, "#f0dfae"],
      [0.5, "#a88445"],
      [1, "#5d4419"],
    ]);
    disc(g, 0, 0, r * 0.9);
    g.stroke();
    g.lineWidth = r * 0.13;
    g.strokeStyle = c[1];
    disc(g, 0, 0, r * 0.75);
    g.stroke();
    // Turned spokes.
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate((i / n) * TAU);
      g.fillStyle = lin(g, 0, -r * 0.09, 0, r * 0.09, [
        [0, c[0]],
        [0.5, c[1]],
        [1, c[2]],
      ]);
      box(g, r * 0.1, -r * 0.085, r * 0.62, r * 0.17, r * 0.06);
      g.fill();
      g.restore();
    }
    ball(g, 0, 0, r * 0.24);
  });

export function bow(g, x, y, s, c) {
  g.save();
  g.translate(x, y);
  for (const q of [-1, 1]) {
    g.save();
    g.scale(q, 1);
    g.fillStyle = c[2];
    g.fill(
      P(
        `M0 0L${s * 0.62} ${s * 0.72}L${s * 0.72} ${s * 0.42}L${s * 0.3} ${s * 0.1}Z`,
      ),
    );
    g.fillStyle = lin(g, 0, -s * 0.7, s * 0.4, s * 0.3, [
      [0, c[0]],
      [0.6, c[1]],
      [1, c[2]],
    ]);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(s * 0.2, -s * 0.8, s * 1.12, -s * 0.95, s * 1.04, -s * 0.2);
    g.bezierCurveTo(s, s * 0.32, s * 0.36, s * 0.2, 0, 0);
    g.fill();
    g.fillStyle = `${c[2]}cc`;
    g.beginPath();
    g.moveTo(s * 0.2, -s * 0.06);
    g.quadraticCurveTo(s * 0.62, -s * 0.66, s * 0.84, -s * 0.24);
    g.quadraticCurveTo(s * 0.74, s * 0.08, s * 0.2, -s * 0.06);
    g.fill();
    g.restore();
  }
  g.fillStyle = lin(g, -s * 0.2, -s * 0.2, s * 0.2, s * 0.2, [
    [0, c[0]],
    [1, c[1]],
  ]);
  box(g, -s * 0.17, -s * 0.24, s * 0.34, s * 0.42, s * 0.12);
  g.fill();
  g.restore();
}

export const paintWagon = (u, k, c) =>
  pic(120 * u, 56 * u, 60 * u, 50 * u, k, (g) => {
    g.scale(u, u);
    // The frame under it.
    g.fillStyle = lin(g, 0, -22, 0, -12, [
      [0, "#4a3020"],
      [1, "#1d110a"],
    ]);
    box(g, -46, -22, 92, 9, 2);
    g.fill();
    const tub = P(
      "M-54 -46L54 -46C54 -30 50 -20 42 -19L-42 -19C-50 -20 -54 -30 -54 -46Z",
    );
    g.fillStyle = lacquer(g, -46, -17, c);
    g.fill(tub);
    g.save();
    g.clip(tub);
    grain(g, -54, -46, 108, 30, 260, "#00000026", "#ffffff24");
    g.fillStyle = lin(g, -54, 0, 54, 0, [
      [0, "rgba(255,255,255,.16)"],
      [0.25, "rgba(255,255,255,0)"],
      [0.7, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,.35)"],
    ]);
    g.fillRect(-54, -46, 108, 30);
    // Painted swags with a snowflake in the middle.
    g.strokeStyle = "#f1e4c2";
    g.lineCap = "round";
    g.lineWidth = 1.7;
    g.setLineDash([0.1, 3.8]);
    g.stroke(P("M-48 -37Q-30 -24 -12 -34M12 -34Q30 -24 48 -37"));
    g.setLineDash([]);
    snowflake(g, 0, -32, 7);
    g.restore();
    brassLine(g, tub, 1.5, -54, 54);
    // The brass-bound rim the crate stands behind.
    g.fillStyle = lin(g, 0, -50, 0, -43, [
      [0, "#f3e6bd"],
      [0.4, "#b8975a"],
      [1, "#5d4419"],
    ]);
    box(g, -56, -49, 112, 6, 3);
    g.fill();
  });

export const paintCrate = (u, k, c) =>
  pic(110 * u, 130 * u, 52 * u, 124 * u, k, (g) => {
    g.scale(u, u);
    // Side and top, seen a little from the right and above.
    g.fillStyle = "#4d3220";
    g.fill(P("M44 -91L51 -96L51 -4L44 0Z"));
    g.fillStyle = "#c79a68";
    g.fill(P("M-44 -91L-37 -96L51 -96L44 -91Z"));
    box(g, -44, -91, 88, 91, 3);
    wood(g, -44, -91, 88, 91, ["#4a2f1c", "#7d5636", "#a87c50", "#d0a877"]);
    // The face the digit is printed on, let into the frame.
    g.fillStyle = "#3a2413";
    box(g, -38.6, -85.6, 77.2, 80.2, 2.4);
    g.fill();
    g.fillStyle = lin(g, -38, -85, 30, -5, [
      [0, "#fbf4e2"],
      [0.5, "#f4ecd6"],
      [1, "#e6d9b9"],
    ]);
    box(g, -38, -84.4, 76.4, 79, 2);
    g.fill();
    g.save();
    g.clip();
    grain(g, -38, -85, 77, 80, 300, "#8a6a4018", "#ffffff26");
    g.fillStyle = lin(g, 0, -84, 0, -77, [
      [0, "rgba(58,36,19,.4)"],
      [1, "rgba(58,36,19,0)"],
    ]);
    g.fillRect(-38, -85, 77, 9);
    g.restore();
    // Brass corners.
    for (const [x, y, sx, sy] of [
      [-44, -91, 1, 1],
      [44, -91, -1, 1],
      [-44, 0, 1, -1],
      [44, 0, -1, -1],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(sx, sy);
      g.fillStyle = lin(g, 0, 0, 13, 13, [
        [0, "#f3e6bd"],
        [0.5, "#b08c49"],
        [1, "#6a4d1f"],
      ]);
      g.fill(P("M0 0H14Q14 5 9 5.6Q5.6 6 5.6 9Q5 14 0 14Z"));
      ball(g, 3.6, 3.6, 1.2);
      g.restore();
    }
    bow(g, 3, -97, 16, c);
  });

export function paintEngine(u, k) {
  return pic(200 * u, 150 * u, 96 * u, 142 * u, k, (g) => {
    g.scale(u, u);
    g.lineCap = "round";
    // Frame and buffer beam.
    g.fillStyle = lin(g, 0, -34, 0, -22, [
      [0, "#574033"],
      [1, "#1b110b"],
    ]);
    box(g, -86, -34, 160, 11, 2);
    g.fill();
    // The guard in front, its slats fanning out.
    g.fillStyle = "#2a1410";
    g.fill(P("M62 -30L74 -30L92 -4L62 -4Z"));
    g.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      g.strokeStyle = i < 3 ? "#a4505a" : "#7c2f3b";
      g.beginPath();
      g.moveTo(63 + i * 2.2, -29);
      g.lineTo(63 + i * 5.6, -5);
      g.stroke();
    }
    brassLine(g, P("M61 -4L93 -4"), 2, 60, 94);
    // The boiler, a turned cylinder in wine.
    const shell = P("M-34 -90L48 -90Q66 -88 67 -62Q66 -36 48 -33L-34 -33Z");
    g.fillStyle = lin(g, 0, -90, 0, -33, [
      [0, "#6e2834"],
      [0.12, "#a4505a"],
      [0.24, "#d59a98"],
      [0.36, "#9a424d"],
      [0.7, "#6d2633"],
      [0.93, "#38111a"],
      [1, "#5e2530"],
    ]);
    g.fill(shell);
    g.save();
    g.clip(shell);
    grain(g, -34, -90, 102, 58, 300, "#0000001c", "#ffffff1c");
    // The smokebox at the front is black iron.
    g.fillStyle = lin(g, 0, -90, 0, -33, [
      [0, "#23282a"],
      [0.24, "#7f8b8c"],
      [0.4, "#343b3d"],
      [1, "#0e1112"],
    ]);
    g.fillRect(44, -92, 30, 62);
    for (const x of [-30, -4, 40]) {
      g.fillStyle = lin(g, 0, -90, 0, -33, BRASS);
      g.fillRect(x, -92, 4.4, 62);
      g.fillStyle = "rgba(20,8,6,.35)";
      g.fillRect(x + 4.4, -92, 1.6, 62);
    }
    g.restore();
    for (let y = -84; y < -36; y += 8) ball(g, 50, y, 0.9);
    // Dome, whistle, chimney.
    g.fillStyle = lin(g, 4, 0, 26, 0, BRASS);
    g.fill(P("M4 -89C4 -106 26 -106 26 -89L29 -87L1 -87Z"));
    g.fillStyle = lin(g, -18, 0, -12, 0, BRASS);
    box(g, -18, -101, 5, 13, 1.6);
    g.fill();
    ball(g, -15.5, -103, 2.6);
    g.fillStyle = lin(g, 44, 0, 62, 0, [
      [0, "#2c3335"],
      [0.3, "#8a9697"],
      [0.5, "#3a4244"],
      [1, "#0c0f10"],
    ]);
    g.fill(
      P(
        "M46 -88L45 -112C42 -118 40 -122 39 -128L67 -128C66 -122 64 -118 61 -112L60 -88Z",
      ),
    );
    g.fillStyle = lin(g, 37, 0, 69, 0, BRASS);
    box(g, 37, -132, 32, 5, 2.4);
    g.fill();
    // The wreath on its side.
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU;
      fir(g, 20 + Math.cos(a) * 12.5, -61 + Math.sin(a) * 12.5, 9.5, a + 1.9);
    }
    for (const a of [-2.4, -0.7, 0.35, 2.7])
      berry(g, 20 + Math.cos(a) * 12.5, -61 + Math.sin(a) * 12.5, 2.1);
    bow(g, 20, -47, 7.5, IVORY);
    // The headlamp.
    g.fillStyle = lin(g, 0, -80, 0, -58, BRASS);
    g.fill(P("M64 -78L76 -81L76 -57L64 -60Z"));
    g.fillStyle = "#fff6dc";
    disc(g, 76.5, -69, 3.4, 12);
    g.fill();
    // The cab.
    box(g, -86, -120, 56, 88, [3, 3, 0, 0]);
    g.fillStyle = lacquer(g, -122, -32, PINE);
    g.fill();
    g.save();
    g.clip();
    grain(g, -86, -120, 56, 88, 340, "#00000022", "#ffffff20");
    g.fillStyle = lin(g, -86, 0, -30, 0, [
      [0, "rgba(255,255,255,.18)"],
      [0.3, "rgba(255,255,255,0)"],
      [1, "rgba(0,0,0,.32)"],
    ]);
    g.fillRect(-86, -120, 56, 88);
    g.restore();
    brassLine(g, P("M-82 -64H-34V-37H-82Z"), 1.1, -86, -30);
    g.fillStyle = "#f1e4c2";
    g.strokeStyle = "#f1e4c2";
    snowflake(g, -58, -50.5, 9);
    // Its window, lamplit inside.
    box(g, -75, -110, 34, 38, [12, 12, 3, 3]);
    g.fillStyle = rad(g, -60, -86, 2, -58, -90, 28, [
      [0, "#fff3cf"],
      [0.6, "#eec98a"],
      [1, "#a67a44"],
    ]);
    g.fill();
    g.fillStyle = "rgba(94,58,28,.55)";
    g.fill(
      P("M-75 -72L-75 -84C-66 -84 -64 -78 -58 -78S-48 -84 -41 -84L-41 -72Z"),
    );
    brassLine(
      g,
      P(
        "M-75 -72V-98Q-75 -110 -63 -110H-53Q-41 -110 -41 -98V-72ZM-58 -110V-72M-75 -92H-41",
      ),
      1.7,
      -76,
      -40,
    );
    // The roof under its snow.
    g.fillStyle = lin(g, 0, -128, 0, -117, [
      [0, "#574033"],
      [1, "#20130c"],
    ]);
    box(g, -94, -125, 72, 7, 3.4);
    g.fill();
    g.fillStyle = lin(g, -94, -142, -40, -112, [
      [0, "#ffffff"],
      [0.6, "#e6eef2"],
      [1, "#a9bac6"],
    ]);
    g.fill(
      P(
        "M-96 -123C-98 -132 -90 -136 -80 -136C-70 -141 -48 -141 -38 -136C-27 -137 -18 -131 -21 -122C-23 -115 -28 -115 -30 -120C-35 -124 -38 -119 -42 -121C-48 -124 -50 -112 -55 -113C-60 -114 -58 -122 -65 -121C-71 -119 -72 -123 -78 -120C-82 -115 -88 -116 -90 -120C-92 -122 -95 -119 -96 -123Z",
      ),
    );
    // The cylinder that drives it.
    g.fillStyle = lin(g, 0, -33, 0, -16, [
      [0, "#eef1ef"],
      [0.4, "#8b9695"],
      [1, "#2b3233"],
    ]);
    box(g, 30, -33, 24, 16, 3);
    g.fill();
    g.fillStyle = lin(g, 0, -33, 0, -16, BRASS);
    g.fillRect(29, -34, 3.4, 18);
    g.fillRect(51, -34, 3.4, 18);
  });
}

/** A puff of steam: lobes lit from the upper left. */
export const paintPuff = (r, k) =>
  pic(r * 2.6, r * 2.6, r * 1.3, r * 1.3, k, (g) => {
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, TAU),
        q = i ? r * rnd(0.3, 0.62) : 0,
        s = r * (i ? rnd(0.4, 0.75) : 0.95),
        x = Math.cos(a) * q,
        y = Math.sin(a) * q * 0.8;
      g.fillStyle = rad(g, x - s * 0.3, y - s * 0.35, 0, x, y, s, [
        [0, "rgba(255,253,246,.6)"],
        [0.45, "rgba(228,238,234,.34)"],
        [1, "rgba(190,212,206,0)"],
      ]);
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, still, live } = layer(c);
  const n = c.len,
    PITCH = 121,
    LONG = n * PITCH + 188;
  const u = Math.min((W * 0.88) / LONG, (H * 0.6) / 152),
    Y = H * 0.81,
    // Where the engine and each wagon stand in the end.
    left = (W - LONG * u) / 2,
    EX = left + (n * PITCH + 92) * u,
    at = c.digits.map((_, i) => left + (i * PITCH + 57) * u);

  // The track: rails on sleepers right across the stage, a little snow caught on them.
  const bed = still().g;
  for (let x = -20 * u; x < W + 20 * u; x += 31 * u) {
    const w = 15 * u;
    bed.fillStyle = "rgba(3,18,14,.35)";
    box(bed, x + 2 * u, Y + 7 * u, w + 3 * u, 9.5 * u, 2);
    bed.fill();
    box(bed, x, Y + 4.6 * u, w, 9 * u, 1.5);
    wood(bed, x, Y + 4.6 * u, w, 9 * u, [
      "#2b1a10",
      "#553822",
      "#7f5a3a",
      "#a57d55",
    ]);
  }
  bed.fillStyle = lin(bed, 0, Y, 0, Y + 5 * u, [
    [0, "#f6eed6"],
    [0.3, "#b8a57c"],
    [0.6, "#6c5a3a"],
    [1, "#2c2214"],
  ]);
  bed.fillRect(0, Y, W, 5 * u);
  for (let x = rnd(0, 20) * u; x < W; x += rnd(34, 130) * u) {
    const w = rnd(8, 22) * u,
      h = rnd(2.4, 4.6) * u;
    bed.fillStyle = lin(bed, 0, Y + 6 * u - h, 0, Y + 6 * u, [
      [0, "#ffffff"],
      [1, "#a9c0c4"],
    ]);
    bed.beginPath();
    bed.moveTo(x - w, Y + 6 * u);
    bed.bezierCurveTo(
      x - w * 0.5,
      Y + 6 * u - h * 0.4,
      x - w * 0.4,
      Y + 6 * u - h,
      x,
      Y + 6 * u - h,
    );
    bed.bezierCurveTo(
      x + w * 0.5,
      Y + 6 * u - h,
      x + w * 0.5,
      Y + 6 * u - h * 0.3,
      x + w,
      Y + 6 * u,
    );
    bed.fill();
  }

  const engine = paintEngine(u, k),
    wheel = paintWheel(20, u, k, 8, WINE),
    small = paintWheel(12.5, u, k, 6, WINE),
    truck = paintWheel(15, u, k, 6, WINE),
    tubs = [WINE, PINE, DUSK].map((q) => paintWagon(u, k, q)),
    crates = [DUSK, IVORY, PINE].map((q) => paintCrate(u, k, q)),
    puffs = [0, 1, 2].map(() => paintPuff(20 * u, k)),
    shade = pic(130 * u, 14 * u, 65 * u, 7 * u, 1, (g) => {
      g.scale(1, 7 / 65);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 65 * u, [
        [0, "rgba(3,16,12,.6)"],
        [1, "rgba(3,16,12,0)"],
      ]);
      g.fillRect(-65 * u, -65 * u, 130 * u, 130 * u);
    }),
    beam = pic(330 * u, 150 * u, 4 * u, 62 * u, 1, (g) => {
      g.scale(u, u);
      g.filter = `blur(${5 * u}px)`;
      g.beginPath();
      g.moveTo(0, -9);
      g.lineTo(326, -58);
      g.lineTo(326, 84);
      g.lineTo(0, 9);
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, 320, [
        [0, "rgba(255,238,196,.62)"],
        [0.25, "rgba(255,238,196,.22)"],
        [1, "rgba(255,238,196,0)"],
      ]);
      g.fill();
      g.filter = "none";
      // The edges of the beam are soft.
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = lin(g, 0, -62, 0, 88, [
        [0, "rgba(0,0,0,0)"],
        [0.42, "#000"],
        [0.6, "rgba(0,0,0,.6)"],
        [1, "rgba(0,0,0,0)"],
      ]);
      g.fillRect(-4, -62, 330, 150);
    });

  const mid = live();
  const FACE = -49 - 41;
  const digits = c.digits.map((_, i) => {
    const e = number(
      c,
      root,
      at[i] + 0.2 * u,
      Y + FACE * u + 1.5 * u,
      84 * u,
      `color:${INK};text-shadow:none;padding:0;letter-spacing:0`,
    );
    e.textContent = c.rd(i);
    return e;
  });
  c.final(digits);
  // For the reveal: once it sets `out`, the crates are its own to draw, from the wagons they
  // stand in; the engine steams off and the wagons, let go, roll out after it.
  const rv = (digits[0].rv = {
    u,
    out: 0,
    crates: digits.map((_, i) => crates[(n - 1 - i) % 3]),
    roll: (since) => W * 1.12 * Math.max(0, since / 900) ** 2.2,
  });
  const air = live();

  // The engine's run: fast in, then the brakes. Wagons follow on sprung couplings.
  const STOP = D * 0.5,
    start = -EX - 100 * u + W * 0.05;
  const run = (t) => {
    const q = clamp(t / STOP, 0, 1);
    return start * (1 - q) ** 2.3 * (1 + 0.55 * q);
  };
  const cars = at.map(() => ({ x: start, v: 0 }));
  let clock = 0,
    lastX = start,
    chuff = 0,
    rolled = 0;
  const locks = c.stops(0.47, 0.82);
  const steam = [];
  const puff = (x, y, vx, vy, s, life, o = 0.9) =>
    steam.push({
      x,
      y,
      vx,
      vy,
      s,
      life,
      o,
      age: 0,
      a: rnd(0, TAU),
      i: Math.floor(rnd(0, 3)),
    });
  // Sparks of light round a crate as its digit settles.
  const glints = [];
  const done = c.digits.map(() => false);

  /** The knock of the wheels on the rail joints, dying away between them. */
  const joint = (x, speed) => {
    const f = (((x / u / 62) % 1) + 1) % 1;
    return Math.exp(-f * 5) * Math.sin(f * 16) * clamp(speed / (W * 0.9), 0, 1);
  };

  await play(
    c,
    (t, dt, sec) => {
      mid.begin(t, dt);
      air.begin(t, dt);
      const g = mid.g,
        f = air.g;
      const since = rv.out ? performance.now() - rv.out : 0,
        ex = run(t) + W * 1.2 * (since / 760) ** 2,
        speed = Math.abs(ex - lastX) / Math.max(sec, 0.001);
      // The couplings, in even steps of time.
      for (; clock < t; clock += 2) {
        let ahead = run(clock),
          av = (run(clock + 2) - ahead) / 0.002;
        for (let i = n - 1; i >= 0; i--) {
          const q = cars[i];
          q.v += ((ahead - q.x) * 1500 + (av - q.v) * 24) * 0.002;
          q.x += q.v * 0.002;
          ahead = q.x;
          av = q.v;
        }
      }
      const still = 1 - smooth(span(t, D * 0.72, D * 0.84));
      const place = cars.map((q) =>
        rv.out ? rv.roll(since) : ex + clamp(q.x - ex, -40 * u, 14 * u) * still,
      );

      // Wagons, the crates standing in them.
      for (let i = 0; i < n; i++) {
        const x = at[i] + place[i],
          j = joint(x, speed),
          tilt = j * 0.022,
          front =
            i === n - 1 ? EX + ex - 88 * u : at[i + 1] + place[i + 1] - 54 * u;
        // The coupling: hook, link, hook.
        g.lineCap = "round";
        for (const [col, w] of rv.out && i === n - 1
          ? []
          : [
              ["#4b3512", 5],
              ["#cdae6c", 2.4],
            ]) {
          g.strokeStyle = col;
          g.lineWidth = w * u;
          g.beginPath();
          g.moveTo(x + 44 * u, Y - 18 * u);
          g.quadraticCurveTo(
            (x + 54 * u + front) / 2,
            Y - (13 + clamp((front - x) / u - 66, 0, 30) * 0.4) * u,
            front + 6 * u,
            Y - 18 * u,
          );
          g.stroke();
        }
        put(g, shade, x, Y + 3 * u);

        // The hop of the crate as its digit settles: down, up, and home.
        const h = span(t, locks[i] - D * 0.035, locks[i] + D * 0.07),
          up =
            h <= 0.22
              ? -3 * Math.sin((h / 0.22) * Math.PI * 0.5)
              : h < 1
                ? -3 +
                  3 * span(h, 0.22, 0.34) +
                  24 * Math.sin(Math.PI * span(h, 0.24, 1))
                : 0,
          lean =
            h > 0.24 && h < 1
              ? Math.sin(TAU * span(h, 0.24, 1)) * 0.05 * (i % 2 ? 1 : -1)
              : 0,
          cy = -49 * u - Math.max(0, up) * u + j * 2 * u,
          squash =
            h > 0 && h <= 0.22 ? 1 - 0.05 * Math.sin((h / 0.22) * Math.PI) : 1;
        g.save();
        g.translate(x, Y);
        g.rotate(tilt);
        if (!rv.out)
          putAt(g, crates[(n - 1 - i) % 3], 0, cy + 5 * u, {
            a: lean,
            sx: 2 - squash,
            sy: squash,
          });
        put(g, tubs[(n - 1 - i) % 3], 0, j * u);
        g.restore();
        for (const wx of [-31, 31])
          putAt(g, truck, x + wx * u, Y - 15 * u, { a: x / (15 * u) + wx });

        const e = digits[i];
        if (t >= locks[i] && !done[i]) {
          done[i] = true;
          e.textContent = c.digits[i];
          for (let s = 0; s < 7; s++) {
            const a = -Math.PI * rnd(0.05, 0.95);
            glints.push({
              x: at[i] + Math.cos(a) * 50 * u,
              y: Y - 95 * u + Math.sin(a) * 52 * u,
              a,
              s: rnd(3, 7) * u,
              age: -rnd(0, 90),
            });
          }
          // The engine answers with a toot.
          for (let s = 0; s < 5; s++)
            puff(
              EX - 15 * u,
              Y - 107 * u,
              rnd(-8, 26) * u,
              -rnd(90, 170) * u,
              rnd(0.22, 0.4),
              rnd(320, 520),
            );
        }
        // Until then the digits run on, paler.
        const moved = h > 0 && h < 1,
          dx = place[i],
          dy = cy + 49 * u;
        e.style.opacity = done[i] ? 1 : 0.5;
        e.style.transform =
          dx || dy || moved || tilt
            ? `translate(${dx - tilt * FACE * u * 0.9}px,${dy}px) rotate(${tilt + lean}rad)`
            : "none";
      }
      if (t - rolled > 70) {
        rolled = t;
        const roll = c.label();
        digits.forEach((e, i) => done[i] || (e.textContent = roll[i]));
      }

      // The engine: it noses down under the brakes and sits back.
      const X = EX + ex,
        j = joint(X, speed),
        dive =
          0.017 * Math.sin(Math.PI * span(t, STOP * 0.62, STOP * 1.12)) -
          0.008 * Math.sin(Math.PI * span(t, STOP * 1.12, STOP * 1.4));
      put(g, shade, X - 40 * u, Y + 3 * u);
      put(g, shade, X + 30 * u, Y + 3 * u);
      putAt(f, beam, X + 77 * u, Y - 69 * u, { a: dive, o: 0.85 });
      putAt(g, engine, X, Y + j * u, { a: dive + j * 0.008 });
      const turn = X / (20 * u),
        px = Math.cos(turn) * 10 * u,
        py = Math.sin(turn) * 10 * u,
        wy = Y - 20 * u;
      putAt(g, small, X + 58 * u, Y - 12.5 * u, { a: X / (12.5 * u) });
      for (const wx of [-60, -8]) putAt(g, wheel, X + wx * u, wy, { a: turn });
      // The rods: one joins the wheels, the other comes from the cylinder.
      const rod = (x0, y0, x1, y1, w) => {
        for (const [col, q, o] of [
          ["#20160c", 1.7, 0.4],
          ["#8d8574", 1, 0],
          ["#f3efe2", 0.36, -0.28],
        ]) {
          g.strokeStyle = col;
          g.lineWidth = w * q * u;
          g.beginPath();
          g.moveTo(x0, y0 + o * w * u);
          g.lineTo(x1, y1 + o * w * u);
          g.stroke();
        }
      };
      rod(X - 60 * u + px, wy + py, X - 8 * u + px, wy + py, 3.6);
      rod(X - 8 * u + px, wy + py, X + 26 * u + px, Y - 24 * u, 3);
      rod(X + 26 * u + px, Y - 24 * u, X + 34 * u, Y - 24 * u, 2.4);
      for (const wx of [-60, -8]) ball(g, X + wx * u + px, wy + py, 2.8 * u);
      ball(g, X + 26 * u + px, Y - 24 * u, 2.2 * u);

      // Steam: a chuff for every quarter turn, a sigh from the cylinder at the stop.
      for (chuff += Math.abs(ex - lastX); chuff > 34 * u; chuff -= 34 * u) {
        puff(
          X + 53 * u,
          Y - 136 * u,
          rnd(-40, 60) * u,
          -rnd(70, 150) * u,
          rnd(0.8, 1.35),
          rnd(680, 1150),
          0.8,
        );
        puff(
          X + 53 * u,
          Y - 134 * u,
          rnd(-10, 60) * u,
          -rnd(50, 90) * u,
          rnd(0.45, 0.75),
          rnd(450, 800),
          0.8,
        );
      }
      if (t > STOP * 0.8 && t < STOP * 1.25)
        puff(
          X + 44 * u,
          Y - 12 * u,
          rnd(-160, 140) * u,
          -rnd(5, 40) * u,
          rnd(0.3, 0.6),
          rnd(350, 650),
          0.6,
        );
      else if (t > STOP && Math.random() < sec * 14)
        puff(
          EX + 53 * u,
          Y - 136 * u,
          rnd(-14, 8) * u,
          -rnd(40, 70) * u,
          rnd(0.5, 0.8),
          rnd(700, 1000),
          0.8,
        );
      lastX = ex;
      for (let i = steam.length - 1; i >= 0; i--) {
        const q = steam[i];
        if ((q.age += dt) > q.life) {
          steam.splice(i, 1);
          continue;
        }
        const v = q.age / q.life,
          drag = Math.exp(-2.4 * sec);
        q.vx = (q.vx + 22 * u * sec) * drag;
        q.vy = q.vy * drag - 14 * u * sec;
        q.x += q.vx * sec;
        q.y += q.vy * sec;
        putAt(f, puffs[q.i], q.x, q.y, {
          a: q.a + v * 0.8,
          sx: q.s * (0.35 + 1.15 * easeOut(v)),
          o: q.o * Math.min(1, v * 9) * (1 - v) ** 1.2,
        });
      }
      f.fillStyle = "#fff8e2";
      for (const q of glints) {
        q.age += dt;
        const v = span(q.age, 0, 420);
        if (v <= 0 || v >= 1) continue;
        const r = q.s * Math.sin(Math.PI * v);
        f.save();
        f.translate(
          q.x + Math.cos(q.a) * 14 * u * easeOut(v),
          q.y + Math.sin(q.a) * 14 * u * easeOut(v),
        );
        f.beginPath();
        for (let i = 0; i < 4; i++) {
          f.rotate(TAU / 4);
          f.moveTo(0, -r);
          f.quadraticCurveTo(r * 0.1, -r * 0.1, r, 0);
          f.quadraticCurveTo(r * 0.1, r * 0.1, 0, 0);
        }
        f.fill();
        f.restore();
      }
    },
    1100,
  );
}
