// The people of the stage lights (stageLights.js): the congregation in the pews, seen from the
// stage, the host, and the winner. All are made up. A head and a body are painted once as pictures;
// the face, which looks about, and the arms are drawn every frame.
// Someone in a pew is drawn round 0, 0 at the foot of the neck, the head about 60 high.
import { rgba, TAU } from "../paintKit.js";
import { disc, lerp, lin, pic, putAt } from "./kit.js";
import { newDeer } from "./stageLightsDeer.js";

const SKIN = [
    ["#f3cda8", "#d9a479", "#e88f7d"],
    ["#e9bb91", "#c98f64", "#dd7f6c"],
    ["#d9a577", "#b37c50", "#cd6f5b"],
    ["#c58d60", "#9a673f", "#b95f4c"],
  ],
  HAIR = ["#231a1d", "#2f2220", "#1b1a22", "#43302a", "#2a2024"],
  GREY = "#b9b4b6",
  // Nothing here in the colours of the wristbands: orange or bright yellow would be a hint.
  WOOL = ["#7c2937", "#2b5a4a", "#e6dac4", "#344a72", "#8c5f6b", "#4b6b63", "#5b4a73", "#a8928a", "#963b45", "#3c6f7c", "#cfc3b4", "#54616f"];

export const INKY = "#33232a";

/** A row of dice that always falls the same, so every screen sees the same people. */
export function dice(seed) {
  let s = seed >>> 0;
  return (a = 1, b) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return b === undefined ? v * a : a + v * (b - a);
  };
}
const of = (d, list) => list[Math.floor(d() * list.length)];

/** Someone made up from the dice. */
export function anyone(d) {
  const v = d(),
    cut = of(d, ["short", "short", "swept", "bob", "long", "long", "pony", "bun", "curls"]),
    old = d() < 0.13;
  return {
    skin: of(d, SKIN),
    hair: old ? GREY : of(d, HAIR),
    cut,
    wool: of(d, WOOL),
    knit: of(d, ["plain", "yoke", "yoke", "deer", "deer", "trees", "trees", "stripes", "shirt"]),
    collar: d() < 0.45,
    hat: v < 0.17 ? "santa" : v < 0.26 ? "antlers" : v < 0.33 ? "beanie" : null,
    glasses: d() < 0.2,
    scarf: d() < 0.16 ? of(d, WOOL) : null,
    child: d() < 0.16,
    ph: d(TAU),
    keen: d(),
  };
}
export const WINNER = {
  skin: SKIN[0],
  hair: HAIR[0],
  cut: "wave",
  wool: "#efe4d0",
  knit: "yoke",
  trim: "#8c2f3c",
  hat: "santa",
  tall: true,
  // The bobble of the hat hangs on the side away from the raised arm.
  flip: true,
  scarf: null,
  ph: 1,
  keen: 1,
};
/** The host: short black hair that stands up, a black moustache and beard, glasses with an angular
    black frame, and the shirt of the team, black, white and red. */
const HOST = { skin: SKIN[1], hair: HAIR[2], cut: "spiky", beard: "#17131a", frame: "#121016" };

const mix = (hex, to, q) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    [a, b] = [p(hex), p(to)];
  return `#${a.map((v, i) => Math.round(lerp(v, b[i], q)).toString(16).padStart(2, "0")).join("")}`;
};
export const darker = (c, q) => mix(c, "#1a1426", q);
export const lighter = (c, q) => mix(c, "#fff6e6", q);

const path = (g, d) => g.fill(new Path2D(d));
const line = (g, d, w) => {
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.stroke(new Path2D(d));
};

/* ---------- a head, its middle at 0, -44 ---------- */

function hairBehind(g, p) {
  g.fillStyle = darker(p.hair, 0.25);
  if (p.cut === "long") path(g, "M-33 -52C-36 -84 36 -84 33 -52C35 -20 40 2 36 20Q0 34 -36 20C-40 2 -35 -20 -33 -52Z");
  if (p.cut === "bob") path(g, "M-34 -50C-36 -84 36 -84 34 -50C36 -32 37 -20 33 -10Q0 4 -33 -10C-37 -20 -36 -32 -34 -50Z");
  if (p.cut === "wave") {
    g.fillStyle = lin(g, 0, -60, 0, 20, [
      [0, darker(p.hair, 0.3)],
      [1, lighter(p.hair, 0.13)],
    ]);
    path(g, "M-34 -58C-37 -84 37 -84 34 -58C36 -40 37 -24 41 -8C44 5 41 16 33 18C25 20 14 12 0 12C-14 12 -25 20 -33 18C-41 16 -44 5 -41 -8C-37 -24 -36 -40 -34 -58Z");
  }
  if (p.cut === "pony") {
    path(g, "M20 -70C46 -76 52 -46 43 -14Q38 -4 33 -14C38 -36 32 -52 18 -60Z");
    path(g, "M-30 -48C-32 -80 32 -80 30 -48Q0 -30 -30 -48Z");
  }
  if (p.cut === "bun") {
    path(g, "M-29 -48C-31 -80 31 -80 29 -48Q0 -20 -29 -48Z");
    disc(g, 0, -87, 13);
    g.fill();
  }
  if (p.cut === "curls")
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.9 + (i / 10) * 1.2);
      disc(g, Math.cos(a) * 31, -46 + Math.sin(a) * 29, 11);
      g.fill();
    }
}
function hairBefore(g, p) {
  if (p.cut === "wave") {
    // Parted under the hat, it falls round the face to both sides and turns in at the ends.
    const lock = lin(g, 0, -64, 0, 0, [
      [0, darker(p.hair, 0.15)],
      [0.45, lighter(p.hair, 0.1)],
      [1, lighter(p.hair, 0.16)],
    ]);
    g.fillStyle = lock;
    path(g, "M8 -64C2 -54 -12 -50 -21 -42C-26 -36 -25 -26 -27 -16C-29 -7 -35 -4 -39 -8C-40 -24 -37 -46 -34 -64Z");
    path(g, "M6 -64C11 -55 19 -51 23.500 -43C26.500 -36 25.500 -26 27 -16C29 -7 35 -4 39 -8C40 -24 37 -46 34 -64Z");
    g.strokeStyle = rgba(lighter(p.hair, 0.5), 0.35);
    line(g, "M-29 -52C-32 -38 -31 -26 -34 -13M30 -51C32 -38 31 -26 34 -13M-2 -57C-10 -51 -18 -49 -25 -42", 1.3);
    return;
  }
  const c = lin(g, 0, -80, 0, -40, [
    [0, lighter(p.hair, 0.16)],
    [0.5, p.hair],
    [1, darker(p.hair, 0.2)],
  ]);
  g.fillStyle = c;
  const top = {
    short: "M-31 -44C-37 -66 -32 -79 -19 -83C-16 -88 -9 -89 -4 -86C2 -91 12 -90 16 -85C30 -82 37 -66 31 -44C28 -53 27 -58 23 -61Q0 -54 -23 -61C-27 -58 -28 -53 -31 -44Z",
    swept: "M-31 -44C-38 -64 -34 -80 -20 -83C-20 -90 -8 -93 0 -89C12 -95 25 -89 24 -81C36 -76 37 -60 31 -44C28 -52 27 -57 24 -60C10 -56 -8 -60 -17 -67C-19 -60 -28 -56 -31 -45Z",
    spiky: "M-31 -44C-34 -56 -35 -64 -34 -71C-37 -76 -36 -80 -34 -84Q-31 -82 -29 -82Q-30 -88 -27 -93Q-23 -90 -20 -89Q-20 -95 -16 -100Q-12 -95 -9 -93Q-7 -99 -2 -103Q1 -97 4 -94Q8 -99 14 -101Q15 -94 17 -90Q22 -93 28 -93Q28 -87 28 -83Q32 -84 36 -82Q36 -76 34 -71C35 -64 34 -56 31 -44C29 -52 28.500 -58 26 -64C18 -69 9 -66 0 -69C-9 -66 -18 -69 -26 -64C-28.500 -58 -29 -52 -31 -44Z",
    bob: "M-33 -28C-40 -90 40 -90 33 -28C28 -40 28 -50 25 -55Q0 -49 -25 -55C-28 -50 -28 -40 -32 -32Z",
    long: "M-32 -30C-39 -90 39 -90 32 -30C30 -46 22 -60 2 -68C-20 -60 -29 -46 -32 -34Z",
    pony: "M-31 -44C-38 -89 38 -89 31 -44C27 -56 14 -64 -4 -66C-18 -62 -28 -54 -31 -44Z",
    bun: "M-31 -44C-38 -89 38 -89 31 -44C26 -58 12 -65 0 -65C-12 -65 -26 -58 -31 -44Z",
    curls: "M-31 -46C-36 -88 36 -88 31 -46C26 -56 20 -52 15 -60C8 -52 0 -60 -6 -55C-14 -62 -24 -52 -31 -46Z",
  }[p.cut];
  g.save();
  if (p.hat === "santa") {
    // No hair stands out beside the crown of the hat.
    g.beginPath();
    g.rect(-60, -64, 120, 90);
    g.clip();
  }
  if (p.cut === "spiky") {
    // The light along its edge keeps it apart from the dark hall.
    g.strokeStyle = "#e9c3b4a0";
    line(g, top, 2);
    g.fillStyle = lin(g, 0, -100, 0, -50, [
      [0, "#35343f"],
      [0.5, "#201f28"],
      [1, "#14131a"],
    ]);
  }
  path(g, top);
  g.strokeStyle = rgba(lighter(p.hair, 0.45).slice(0, 7), 0.4);
  if (p.cut === "spiky") line(g, "M-23 -74Q-26 -79 -27 -86M-13 -76Q-16 -84 -16 -92M-3 -77Q-4 -87 -2 -95M8 -76Q11 -85 13 -93M20 -74Q24 -80 26 -87", 1.5);
  else line(g, "M-19 -72Q-7 -80 8 -79", 2.4);
  g.restore();
}
function hatOn(g, p) {
  if (p.hat === "santa") {
    const c = lin(g, -30, 0, 34, 0, [
      [0, "#a53a45"],
      [0.5, "#8a2733"],
      [1, "#5f1822"],
    ]);
    g.fillStyle = c;
    const crown = "M-30 -62C-28 -92 -4 -112 20 -104C36 -98 45 -84 46 -70Q38 -80 28 -82C32 -76 32 -70 31 -62Z";
    path(g, crown);
    g.strokeStyle = "#4b121b66";
    line(g, "M28 -82Q18 -86 10 -80", 2);
    g.fillStyle = "#f6efe4";
    disc(g, 46, -66, 8.500);
    g.fill();
    g.beginPath();
    g.roundRect(-35, -71, 70, 15, 7.500);
    g.fill();
    g.fillStyle = "#cdbfc255";
    g.beginPath();
    g.roundRect(-33, -63, 66, 6, 3);
    g.fill();
  }
  if (p.hat === "beanie") {
    g.fillStyle = darker(p.wool, 0.1);
    path(g, "M-32 -58C-32 -92 32 -92 32 -58Z");
    g.strokeStyle = lighter(p.wool, 0.2);
    for (const x of [-18, -6, 6, 18]) line(g, `M${x} -62Q${x * 0.9} -76 ${x * 0.5} -82`, 1.6);
    g.fillStyle = lighter(p.wool, 0.16);
    g.beginPath();
    g.roundRect(-35, -66, 70, 13, 6);
    g.fill();
    disc(g, 0, -87, 9);
    g.fillStyle = "#efe6d8";
    g.fill();
  }
  if (p.hat === "antlers") {
    g.strokeStyle = "#7a5540";
    for (const m of [-1, 1]) line(g, `M${m * 14} -72Q${m * 18} -90 ${m * 30} -102M${m * 18} -86L${m * 32} -88M${m * 23} -95L${m * 20} -106`, 5);
    g.strokeStyle = "#8c2f3c";
    line(g, "M-30 -60C-26 -78 26 -78 30 -60", 5);
  }
}
/** The hair that falls behind the neck: it goes on before the body. */
export const paintHair = (p, k) => pic(124, 164, 62, 124, k, (g) => hairBehind(g, p));
/** The head without its face; the face goes on it with face(). */
export const paintHead = (p, k) =>
  pic(124, 164, 62, 124, k, (g) => {
    const [skin, shade] = p.skin;
    g.fillStyle = shade;
    // No ears where the hair falls over them.
    if (p.cut !== "wave")
      for (const m of [-1, 1]) {
        disc(g, m * 28.5, -42, 6, 7.5);
        g.fill();
      }
    g.fillStyle = lin(g, -24, -70, 26, -16, [
      [0, lighter(skin, 0.18)],
      [0.55, skin],
      [1, shade],
    ]);
    path(g, "M-28 -50C-29 -84 29 -84 28 -50C28 -30 17 -14 0 -13.500C-17 -14 -28 -30 -28 -50Z");
    if (p.beard) {
      // From one ear round the chin to the other, a little fuller than the jaw.
      g.fillStyle = lin(g, 0, -46, 0, -10, [
        [0, p.beard],
        [0.6, lighter(p.beard, 0.07)],
        [1, p.beard],
      ]);
      path(g, "M-28.600 -52C-29.500 -31 -19 -10.500 0 -9.500C19 -10.500 29.500 -31 28.600 -52C26.500 -47 25.500 -41 23 -36.500C20 -31.500 15 -30.500 10 -31.500H-10C-15 -30.500 -20 -31.500 -23 -36.500C-25.500 -41 -26.500 -47 -28.600 -52Z");
    }
    hairBefore(g, p);
    hatOn(g, p);
  });

/**
 * The face. x, y: where it looks, each -1 to 1. mood: 0 calm, 1 amazed, 2 glad. blink: 0 open.
 */
export function face(g, p, x = 0, y = 0, mood = 0, blink = 0, say = 0) {
  if (p.cut === "wave") return winnersFace(g, p, x, y, mood, blink);
  const X = x * 6,
    Y = -40 + y * 4,
    near = 1 - Math.abs(x) * 0.12;
  g.fillStyle = rgba(p.skin[2], 0.42);
  // Red cheeks, where no beard is.
  if (!p.beard) for (const m of [-1, 1]) {
    disc(g, X + m * 16.5 * near, Y + 10, 5.2, 3.6);
    g.fill();
  }
  g.strokeStyle = INKY;
  g.fillStyle = INKY;
  if (mood === 2 || blink > 0.5) {
    const up = mood === 2 ? -4 : 2.5;
    for (const m of [-1, 1]) {
      const ex = X + m * 11 * near;
      line(g, `M${ex - 4.6} ${Y + 1}Q${ex} ${Y + 1 + up * 1.4} ${ex + 4.6} ${Y + 1}`, 2.5);
    }
  } else {
    const r = mood ? 4.1 : 3.5;
    for (const m of [-1, 1]) {
      disc(g, X + m * 11 * near, Y, r, r * 1.25);
      g.fill();
    }
    g.fillStyle = "#fff";
    for (const m of [-1, 1]) {
      disc(g, X + m * 11 * near + 1.2, Y - 1.8, 1.3);
      g.fill();
    }
  }
  g.strokeStyle = rgba(darker(p.hair === GREY ? "#8d888a" : p.hair, 0.1), 0.8);
  const brow = mood ? -11.5 : -8.8;
  for (const m of [-1, 1]) line(g, `M${X + m * 7 * near} ${Y + brow}Q${X + m * 11.5} ${Y + brow - 2} ${X + m * 15.5 * near} ${Y + brow + 1}`, 1.9);
  g.strokeStyle = rgba(p.skin[1], 0.9);
  line(g, `M${X + x * 2 - 1.5} ${Y + 7.5}q1.800 1.400 3.400 0`, 1.7);
  if (p.beard) {
    // The beard leaves the lips free.
    g.fillStyle = p.skin[0];
    if (mood) path(g, `M${X - 10} ${Y + 11}H${X + 10}Q${X + 8} ${Y + 23} ${X} ${Y + 23.2}Q${X - 8} ${Y + 23} ${X - 10} ${Y + 11}Z`);
    else {
      disc(g, X, Y + 15.5, 8.6, 5 + 3.4 * say);
      g.fill();
    }
  }
  if (mood) {
    g.fillStyle = "#6e2630";
    path(g, `M${X - 8} ${Y + 11.5}Q${X} ${Y + 14} ${X + 8} ${Y + 11.5}Q${X + 6.5} ${Y + 21} ${X} ${Y + 21}Q${X - 6.5} ${Y + 21} ${X - 8} ${Y + 11.5}Z`);
    g.fillStyle = "#fff8ee";
    path(g, `M${X - 7} ${Y + 12}Q${X} ${Y + 14.4} ${X + 7} ${Y + 12}L${X + 6} ${Y + 14.6}Q${X} ${Y + 16.4} ${X - 6} ${Y + 14.6}Z`);
  } else if (say > 0.05) {
    // Open as they speak: wide, then round.
    const w = 6.6 - 1.6 * say,
      h = 1.6 + 5.6 * say;
    g.fillStyle = "#6e2630";
    disc(g, X, Y + 16, w, h);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#c9616a";
    disc(g, X, Y + 17 + h, w * 0.8, h * 0.75);
    g.fill();
    g.restore();
  } else {
    g.strokeStyle = "#8d4038";
    line(g, `M${X - 5.5} ${Y + 14}Q${X} ${Y + 17.5} ${X + 5.5} ${Y + 14}`, 2);
  }
  if (p.beard) {
    // In two halves from under the nose, their ends turned up a little.
    g.fillStyle = p.beard;
    for (const m of [-1, 1]) {
      const at = (dx, dy) => `${X + m * dx * near} ${Y + dy - 1.6}`;
      path(g, `M${at(-0.6, 10)}C${at(3.5, 8.6)} ${at(7.5, 10.2)} ${at(9.5, 12.6)}C${at(11, 14)} ${at(13, 13.4)} ${at(13.8, 11.4)}C${at(14.4, 15.6)} ${at(11, 17.6)} ${at(7.6, 16.6)}C${at(4.6, 15.8)} ${at(2.2, 14.6)} ${at(-0.6, 14)}Z`);
    }
  }
  if (p.frame) {
    // Straight on top, narrower at the foot, the corners just taken off.
    g.strokeStyle = p.frame;
    const top = Y - 7,
      foot = Y + 6.5;
    for (const m of [-1, 1]) {
      const at = (dx, y) => `${X + m * dx * near} ${y}`;
      const glass = `M${at(3.4, top)}L${at(18.6, top - 0.6)}Q${at(20.4, top - 0.6)} ${at(20.2, top + 1.4)}L${at(18.6, foot - 1.6)}Q${at(18.2, foot)} ${at(16.4, foot)}L${at(6.4, foot)}Q${at(4.6, foot)} ${at(4.2, foot - 1.6)}L${at(2.6, top + 1.2)}Q${at(2.4, top)} ${at(3.4, top)}Z`;
      g.fillStyle = "rgba(255,255,255,.14)";
      path(g, glass);
      line(g, glass, 2.3);
      line(g, `M${at(20, top + 2)}L${m * 28} ${-44}`, 1.9);
    }
    line(g, `M${X - 3} ${top + 2.6}Q${X} ${top + 1.2} ${X + 3} ${top + 2.6}`, 2.3);
  }
  if (p.glasses) {
    g.strokeStyle = "#3b3038";
    g.lineWidth = 1.8;
    for (const m of [-1, 1]) {
      g.beginPath();
      g.roundRect(X + m * 11 * near - 8, Y - 7, 16, 14, 6);
      g.stroke();
    }
    line(g, `M${X - 3} ${Y - 1}h6`, 1.8);
  }
}

/** The face of the winner, who is seen from near by: with lashes, soft cheeks and a small mouth. */
function winnersFace(g, p, x, y, mood, blink) {
  const X = x * 5,
    Y = -39 + y * 3.5,
    near = 1 - Math.abs(x) * 0.1,
    lash = "#2b1a1c";
  for (const m of [-1, 1]) {
    const [cx, cy] = [X + m * 15.5 * near, Y + 10.5],
      c = g.createRadialGradient(cx, cy, 0, cx, cy, 7.5);
    c.addColorStop(0, "rgba(236,120,118,.46)");
    c.addColorStop(0.45, "rgba(236,120,118,.3)");
    c.addColorStop(1, "rgba(236,120,118,0)");
    g.fillStyle = c;
    g.fillRect(cx - 8, cy - 8, 16, 16);
  }
  for (const m of [-1, 1]) {
    const ex = X + m * 10.8 * near;
    g.strokeStyle = lash;
    if (mood === 2 || blink > 0.5) {
      const up = mood === 2 ? -6.4 : 3;
      line(g, `M${ex - 5} ${Y + 2}Q${ex} ${Y + 2 + up} ${ex + 5} ${Y + 2}`, 1.9);
      line(g, `M${ex + m * 5} ${Y + 2}l${m * 2.3} ${mood === 2 ? 0.5 : -0.4}M${ex + m * 4} ${Y + 0.6}l${m * 2.3} -1.2`, 1.1);
      continue;
    }
    const h = mood ? 5.7 : 5.1;
    g.fillStyle = lin(g, 0, Y - h, 0, Y + h, [
      [0, "#241517"],
      [0.5, "#3d2422"],
      [1, "#8a5540"],
    ]);
    disc(g, ex, Y, 4.1, h);
    g.fill();
    g.fillStyle = "#ffffff";
    disc(g, ex + 1.3, Y - 2.1, 1.55);
    g.fill();
    disc(g, ex - 1.4, Y + 2.3, 0.75);
    g.fill();
    // The upper lid with its lashes.
    line(g, `M${ex - m * 4.6} ${Y - h * 0.62}Q${ex - m * 0.4} ${Y - h - 1.7} ${ex + m * 4.8} ${Y - h * 0.5}l${m * 2.2} -1.9`, 1.7);
  }
  g.strokeStyle = rgba(p.hair, 0.72);
  const brow = mood ? -11.6 : -10;
  for (const m of [-1, 1]) line(g, `M${X + m * 6.6 * near} ${Y + brow + 0.8}Q${X + m * 11.5 * near} ${Y + brow - 2.2} ${X + m * 15.8 * near} ${Y + brow + 1.1}`, 1.35);
  g.strokeStyle = rgba(p.skin[1], 0.95);
  line(g, `M${X + x * 2 - 1.2} ${Y + 7.6}q1.200 1.100 2.400 0`, 1.3);
  if (mood) {
    const mouth = new Path2D(`M${X - 6.6} ${Y + 12.6}Q${X} ${Y + 14.8} ${X + 6.6} ${Y + 12.6}C${X + 6} ${Y + 18} ${X + 3} ${Y + 20.6} ${X} ${Y + 20.6}C${X - 3} ${Y + 20.6} ${X - 6} ${Y + 18} ${X - 6.6} ${Y + 12.6}Z`);
    g.fillStyle = "#8c2c3b";
    g.fill(mouth);
    g.save();
    g.clip(mouth);
    g.fillStyle = "#fffaf4";
    path(g, `M${X - 7} ${Y + 12}H${X + 7}L${X + 5} ${Y + 15}Q${X} ${Y + 16.6} ${X - 5} ${Y + 15}Z`);
    g.fillStyle = "#e5808a";
    disc(g, X, Y + 21, 4.2, 2.8);
    g.fill();
    g.restore();
    g.strokeStyle = "#c4566a";
    g.lineWidth = 0.9;
    g.stroke(mouth);
  } else {
    g.strokeStyle = "#bf5565";
    line(g, `M${X - 4.6} ${Y + 14}Q${X} ${Y + 17.4} ${X + 4.6} ${Y + 14}`, 1.7);
  }
}

/* ---------- neck and arms ---------- */

/** The neck from behind the chin down into the round collar of a jersey, which goes all round it. */
function neckIn(g, p) {
  const [skin, shade] = p.skin;
  g.fillStyle = darker(p.wool, 0.42);
  disc(g, 0, -8, 16, 6);
  g.fill();
  g.fillStyle = lin(g, 0, -20, 0, 4, [
    [0, darker(shade, 0.16)],
    [0.5, shade],
    [1, skin],
  ]);
  path(g, "M-9.500 -24H9.500C9 -14 10 -9 14 -5Q0 8 -14 -5C-10 -9 -9 -14 -9.500 -24Z");
  g.fillStyle = lin(g, -18, 0, 18, 0, [
    [0, lighter(p.wool, 0.34)],
    [0.5, lighter(p.wool, 0.16)],
    [1, darker(p.wool, 0.16)],
  ]);
  path(g, "M-16 -10C-13.500 1.500 13.500 1.500 16 -10C19 -8 20.500 -2 19 2.500Q0 16 -19 2.500C-20.500 -2 -19 -8 -16 -10Z");
  g.strokeStyle = rgba(darker(p.wool, 0.45), 0.4);
  for (let i = -5; i <= 5; i++) {
    const y = 1.1 - i * i * 0.3;
    line(g, `M${i * 2.9} ${y - 1.2}L${i * 3.4} ${y + 5.6}`, 0.8);
  }
}

/** The line of an arm from a over the elbow b to c, bent round in the elbow: [x, y][]. */
function bent(a, b, c, r) {
  const to = (p, q) => {
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        k = Math.min(r, n * 0.49) / n;
      return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    },
    [p, q] = [to(b, a), to(b, c)],
    all = [];
  for (let i = 0; i < 4; i++) all.push([lerp(a[0], p[0], i / 4), lerp(a[1], p[1], i / 4)]);
  for (let i = 0; i <= 10; i++) {
    const u = i / 10,
      v = 1 - u;
    all.push([0, 1].map((j) => v * v * p[j] + 2 * u * v * b[j] + u * u * q[j]));
  }
  for (let i = 1; i <= 4; i++) all.push([lerp(q[0], c[0], i / 4), lerp(q[1], c[1], i / 4)]);
  return all;
}
/**
 * A sleeve along such a line, from w0 to w1 wide, in one piece from the shoulder to the wrist.
 * lit: 0 to 1, how much of its edge is left out for a shadow; none at the shoulder, so that it
 * goes over into the body there.
 */
function sleeveOf(g, pts, w0, w1, lit = 0) {
  const left = [],
    right = [],
    round = [],
    n = pts.length - 1;
  pts.forEach(([x, y], i) => {
    const [x0, y0] = pts[Math.max(0, i - 1)],
      [x1, y1] = pts[Math.min(n, i + 1)],
      l = Math.hypot(x1 - x0, y1 - y0) || 1,
      t = i / n,
      f = lit * Math.min(1, t / 0.4),
      h = (lerp(w0, w1, t) / 2) * (1 - 0.2 * f),
      X = x - w0 * 0.075 * f,
      Y = y - w0 * 0.04 * f;
    if (i > 3 && i < n - 3) round.push([X, Y, h]);
    left.push([X - ((y1 - y0) / l) * h, Y + ((x1 - x0) / l) * h]);
    right.unshift([X + ((y1 - y0) / l) * h, Y - ((x1 - x0) / l) * h]);
  });
  g.beginPath();
  for (const q of [...left, ...right]) g.lineTo(...q);
  g.closePath();
  g.fill();
  // However tight it is bent, the elbow is round.
  for (const [x, y, r] of round) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  // The round shoulder.
  g.beginPath();
  g.arc(pts[0][0], pts[0][1], w0 / 2, 0, TAU);
  g.fill();
}

/* ---------- a body in a pew ---------- */

const TORSO = "M-13 -8C-20 6 -44 4 -50 26C-55 60 -54 110 -54 170H54C54 110 55 60 50 26C44 4 20 6 13 -8Z";
function wool(g, p) {
  const cut = new Path2D(TORSO);
  g.fillStyle = lin(g, -50, 0, 54, 60, [
    [0, lighter(p.wool, 0.14)],
    [0.45, p.wool],
    [1, darker(p.wool, 0.36)],
  ]);
  g.fill(cut);
  g.save();
  g.clip(cut);
  const pale = p.trim ?? (p.wool === "#e6dac4" || p.wool === "#cfc3b4" ? "#7c3a42" : "#eadfcb");
  g.fillStyle = g.strokeStyle = pale;
  if (p.knit === "deer" || p.knit === "trees") {
    // Zigzags above and below, and a row of deer or firs between.
    for (const y of [34, 104]) {
      g.beginPath();
      for (let i = -8; i <= 8; i++) g.lineTo(i * 7, y + 12 - i * i * 0.16 + (i % 2 ? 5 : 0));
      g.lineWidth = 2;
      g.stroke();
    }
    for (let i = -7; i <= 7; i++)
      for (const y of [30, 120]) {
        disc(g, i * 8, y + 8 - i * i * 0.2, 1.4);
        g.fill();
      }
    for (const m of [-1, 1]) {
      g.save();
      g.translate(m * 20, 78);
      g.scale(m * 0.92, 0.92);
      if (p.knit === "deer") {
        path(g, "M-13 -4Q-4 -8 6 -5L10 -14L17 -13L12 -8L10 2L9 14H6.500L5 4L-7 4L-9 14H-11.500L-12 3Z");
        line(g, "M11 -14L8 -22M9.600 -18L5 -19M12.500 -14L14 -22M13.400 -18L18 -20", 1.7);
      } else path(g, "M0 -20L8 -9H4L11 1H5L13 11H2V16H-2V11H-13L-5 1H-11L-4 -9H-8Z");
      g.restore();
    }
  }
  if (p.knit === "yoke") {
    line(g, "M-56 40Q0 62 56 40M-56 62Q0 84 56 62", 2.4);
    for (let i = -5; i <= 5; i++) {
      const y = 62 - (i * i) * 0.72;
      g.beginPath();
      g.moveTo(i * 10, y - 7);
      g.lineTo(i * 10 + 4.4, y);
      g.lineTo(i * 10, y + 7);
      g.lineTo(i * 10 - 4.4, y);
      g.fill();
    }
  }
  if (p.knit === "stripes") for (let i = 0; i < 6; i++) line(g, `M-60 ${28 + i * 22}Q0 ${46 + i * 22} 60 ${28 + i * 22}`, 7);
  if (p.knit === "flake")
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      line(g, `M${Math.cos(a) * 15} ${62 + Math.sin(a) * 15}L${-Math.cos(a) * 15} ${62 - Math.sin(a) * 15}`, 3.4);
    }
  // The fold down either side, where the arms lie.
  g.strokeStyle = rgba(darker(p.wool, 0.5), p.tall ? 0 : 0.55);
  line(g, "M-35 40Q-40 90 -36 170M35 40Q40 90 36 170", 2.4);
  g.restore();
}
export const paintBody = (p, k) =>
  pic(124, p.tall ? 338 : 198, 62, 26, k, (g) => {
    const [skin, shade] = p.skin;
    if (p.tall) {
      g.fillStyle = "#24493d";
      path(g, "M-46 160H46L58 312H-58Z");
    }
    wool(g, p);
    if (p.knit !== "shirt") neckIn(g, p);
    else {
      g.fillStyle = shade;
      path(g, "M-10 -22H10V-2Q0 12 -10 -2Z");
      g.fillStyle = skin;
      path(g, "M-12 -8L0 20L12 -8Z");
      g.fillStyle = lighter(p.wool, 0.3);
      path(g, "M-14 -10L0 20L-12 24L-23 0ZM14 -10L0 20L12 24L23 0Z");
    }
    if (p.collar && p.knit !== "shirt") {
      g.fillStyle = "#f4eee4";
      path(g, "M-15 -10L0 5L-9 16L-22 0ZM15 -10L0 5L9 16L22 0Z");
    }
    if (p.scarf) {
      g.fillStyle = p.scarf;
      path(g, "M-23 -10Q0 14 23 -10Q28 4 22 12Q0 28 -22 12Q-28 4 -23 -10Z");
      path(g, "M6 14L20 10L26 62L10 66Z");
      g.strokeStyle = lighter(p.scarf, 0.3);
      line(g, "M-20 2Q0 20 20 2M11 56L25 53", 2);
    }
  });

/** An arm from its shoulder over the elbow to the hand, each [x, y]. */
function arm(g, p, a, b, c, w = 23) {
  const [skin, shade] = p.skin,
    n = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1,
    ux = (c[0] - b[0]) / n,
    uy = (c[1] - b[1]) / n,
    at = (q) => [lerp(b[0], c[0], q), lerp(b[1], c[1], q)];
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = skin;
  g.lineWidth = w * 0.62;
  g.beginPath();
  g.moveTo(...at(0.5));
  g.lineTo(...at(0.95));
  g.stroke();
  const pts = bent(a, b, at(0.72), 17);
  g.fillStyle = darker(p.wool, 0.28);
  sleeveOf(g, pts, w, w * 0.84);
  g.fillStyle = p.wool;
  sleeveOf(g, pts, w, w * 0.84, 1);
  // The wristband, white: what colour it has is not told yet.
  g.strokeStyle = "#fbf7ef";
  g.lineCap = "butt";
  g.lineWidth = w * 0.72;
  g.beginPath();
  g.moveTo(...at(0.8));
  g.lineTo(...at(0.9));
  g.stroke();
  // An open hand.
  g.save();
  g.translate(c[0], c[1]);
  g.rotate(Math.atan2(uy, ux) + TAU / 4);
  g.lineCap = "round";
  g.strokeStyle = shade;
  const m = -1;
  line(g, `M${m * 5} 0L${m * 12} -7`, 5.4);
  g.strokeStyle = skin;
  line(g, "M-6 -8L-8.500 -17M-1.800 -9L-2.300 -20M2.400 -9L3.200 -19M6.200 -7L8.400 -15", 4.4);
  g.fillStyle = skin;
  disc(g, 0, -3, 9.6, 9.2);
  g.fill();
  g.restore();
}

/** How much larger a head in the pews is than it was painted. */
const HEAD = 1.13;
/** Someone with their pictures, k: how fine these are. */
export const seat = (p, k) => ({ ...p, hairPic: paintHair(p, k), headPic: paintHead(p, k), bodyPic: paintBody(p, k) });
/**
 * Draws them: x, y the foot of the neck, s the size. o: look [x, y], mood, blink, lean, up (how far
 * the arms are up, 0 to 1) and sway.
 */
export function person(g, p, x, y, s, { look = [0, 0], mood = 0, blink = 0, lean = 0, up = 0, sway = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(s * (p.flip ? -1 : 1), s);
  g.rotate(lean);
  const lx = p.flip ? -look[0] : look[0];
  putAt(g, p.hairPic, 0, 2, { a: lx * 0.03, sx: HEAD });
  putAt(g, p.bodyPic, 0, 0);
  if (up > 0.02)
    for (const m of [-1, 1]) {
      g.save();
      g.globalAlpha *= Math.min(1, up * 9);
      g.scale(m, 1);
      g.translate(42, 24);
      g.rotate(sway * m * 0.09 * up);
      putAt(g, armUp(p, up), 0, 0);
      g.restore();
    }
  putAt(g, faced(p, lx, look[1], mood, blink), 0, 2, { a: lx * 0.07 + lean * 0.4, sx: HEAD });
  g.restore();
}
/* What moves in a face or an arm is drawn on a small picture of each person's own, and only when it
   has changed enough to be seen: lines drawn straight on the stage slow down all of it. */
const fine = (p) => p.headPic.cv.width / p.headPic.w;
/* When a light passes, everyone turns at once. Drawn anew in the same frame they would make the
   picture halt, so they take turns: who is to wait for the next frames has p.waits. */
function faced(p, x, y, mood, blink) {
  const X = Math.round(x * 24) / 24,
    Y = Math.round(y * 16) / 16,
    shut = blink > 0.5,
    key = `${X},${Y},${mood},${shut}`;
  if (p.faceKey !== key && !(p.waits && p.facePic)) {
    p.faceKey = key;
    const own = (p.facePic ??= pic(124, 164, 62, 124, fine(p), () => {}));
    own.g.clearRect(-62, -124, 124, 164);
    putAt(own.g, p.headPic, 0, 0);
    face(own.g, p, X, Y, mood, shut ? 1 : 0);
  }
  return p.facePic;
}
/** The right arm, so far up, from the shoulder at 0, 0. */
function armUp(p, up) {
  const step = Math.round(up * 20);
  if (p.armStep !== step && !(p.waits && p.armPic)) {
    p.armStep = step;
    const own = (p.armPic ??= pic(100, 210, 46, 134, fine(p), () => {})),
      u = step / 20;
    own.g.clearRect(-46, -134, 100, 210);
    arm(own.g, p, [0, 0], [lerp(8, 20, u), lerp(42, -34, u)], [lerp(-12, 10, u), lerp(22, -102, u)]);
  }
  return p.armPic;
}

/* ---------- on the stage: from head to foot, round the feet ---------- */

/** The elbow of an arm from a to c whose parts are l1 and l2 long, bent to the side of m. */
export function elbow(a, c, l1, l2, m) {
  const dx = c[0] - a[0],
    dy = c[1] - a[1],
    d = Math.min(Math.hypot(dx, dy) || 1, (l1 + l2) * 0.999),
    q = (d * d + l1 * l1 - l2 * l2) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - q * q)),
    n = Math.hypot(dx, dy) || 1;
  return [a[0] + (dx / n) * q - (dy / n) * h * m, a[1] + (dy / n) * q + (dx / n) * h * m];
}
/** A point so far before the end of the line from b to c. */
const before = (b, c, d) => {
  const n = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
  return [c[0] - ((c[0] - b[0]) / n) * d, c[1] - ((c[1] - b[1]) / n) * d];
};
/**
 * An arm in its sleeve from the shoulder a over the elbow b to the hand c, slimmer towards the
 * hand; the cuff, and the wrist that goes on into the hand, so that nothing comes apart.
 */
function sleeve(g, p, colour, a, b, c, w, cuff) {
  const end = before(b, c, 12.5),
    out = before(b, c, 8.5),
    pts = bent(a, b, end, 15);
  g.lineCap = "round";
  for (const [colour, wide, d] of [[p.skin[1], 0.52, 0], [p.skin[0], 0.42, -0.04]]) {
    g.strokeStyle = colour;
    g.lineWidth = w * wide;
    g.beginPath();
    g.moveTo(end[0] + w * d, end[1]);
    g.lineTo(c[0] + w * d, c[1]);
    g.stroke();
  }
  g.fillStyle = darker(colour, 0.3);
  sleeveOf(g, pts, w, w * 0.8);
  g.fillStyle = colour;
  sleeveOf(g, pts, w, w * 0.8, 1);
  g.strokeStyle = cuff;
  g.lineCap = "butt";
  g.lineWidth = w * 0.74;
  g.beginPath();
  g.moveTo(...before(b, c, 13));
  g.lineTo(...out);
  g.stroke();
}
/**
 * An arm in the short sleeve of the team's shirt: bare from the elbow to the hand. over: it is bent
 * so far that the forearm lies before the sleeve.
 */
function shortSleeve(g, p, a, b, c, over = false) {
  const pts = bent(a, b, c, 15),
    cut = pts.slice(0, over ? 8 : 9),
    [[x0, y0], [x, y]] = cut.slice(-2),
    n = Math.hypot(x - x0, y - y0) || 1,
    [ux, uy] = [((y - y0) / n) * 10.6, ((x - x0) / n) * 10.6];
  const bare = () => {
    const all = over ? pts.slice(6) : pts,
      w = over ? 13.5 : 15.5;
    g.fillStyle = darker(p.skin[1], over ? 0.12 : 0);
    sleeveOf(g, all, w, 9);
    g.fillStyle = p.skin[0];
    sleeveOf(g, all, w, 9, 1);
  };
  if (!over) bare();
  // The light along its edge.
  g.fillStyle = "#8d7a7c";
  sleeveOf(g, cut, 22.6, 23);
  g.fillStyle = "#17151d";
  sleeveOf(g, cut, 21, 21.4);
  g.fillStyle = "#2a2832";
  sleeveOf(g, cut, 21, 21.4, 1);
  g.lineCap = "round";
  g.strokeStyle = "#cf3440";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x - ux, y + uy);
  g.lineTo(x + ux, y - uy);
  g.stroke();
  if (over) bare();
}
/** An open hand at x, y, its fingers to where the arm from b points. */
function palm(g, p, b, [x, y]) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.atan2(y - b[1], x - b[0]) + TAU / 4);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = p.skin[0];
  line(g, "M-4.600 -4L-7.200 -13M-1.500 -5L-2.200 -16M1.900 -5L2.800 -15.500M4.900 -3.500L7.400 -12", 3.9);
  line(g, "M-4.500 2.500L-10.500 -3.500", 4.1);
  g.fillStyle = p.skin[0];
  path(g, "M-6.900 -4Q0 -8 6.900 -4C7.600 2 5.400 7 3.900 9.500H-3.900C-5.400 7 -7.600 2 -6.900 -4Z");
  g.strokeStyle = rgba(p.skin[1], 0.75);
  line(g, "M-4.600 1.500Q-1.500 2 -1 6M-3 -2.500Q1 -1 5 -2.600", 0.9);
  g.restore();
}

/** The host, who rides on a reindeer: a costume that hides the legs. */
export function newHost(k) {
  const deer = newDeer(k),
    head = paintHead(HOST, k),
    body = pic(120, 256, 60, 240, k, (g) => {
      // The neck goes up behind the chin, in its shadow, and down into the shirt.
      g.fillStyle = lin(g, 0, -226, 0, -196, [
        [0, darker(HOST.skin[1], 0.22)],
        [0.45, HOST.skin[1]],
        [1, HOST.skin[0]],
      ]);
      path(g, "M-9 -236H9C8.500 -214 9 -208 12.500 -201Q0 -188 -12.500 -201C-9 -208 -8.500 -214 -9 -236Z");
      path(g, "M-13 -204H13L0 -182Z");
      // The shirt of the team; the reindeer hides the rest. A light along its edge keeps it apart
      // from the dark hall.
      const shirt = "M-12 -203C-20 -195 -34 -194 -37 -176C-36 -152 -31 -138 -31 -122L-28 -104H28L31 -122C31 -138 36 -152 37 -176C34 -194 20 -195 12 -203L0 -184Z";
      g.strokeStyle = "#e9c3b4";
      line(g, shirt, 2.2);
      g.fillStyle = lin(g, -38, 0, 40, 0, [
        [0, "#34323c"],
        [0.5, "#201e27"],
        [1, "#131119"],
      ]);
      path(g, shirt);
      g.save();
      g.clip(new Path2D(shirt));
      g.fillStyle = "#c22f3b";
      path(g, "M-40 -160L-26 -164L-22 -100H-40ZM40 -160L26 -164L22 -100H40Z");
      g.fillStyle = lin(g, -30, 0, 30, 0, [
        [0, "#fffaf0"],
        [1, "#d9d0cb"],
      ]);
      path(g, "M-31 -181.500H31L25 -100H-25Z");
      // What is on it: a fish, a cross in a crown, and the name.
      g.strokeStyle = "#f4ece2";
      line(g, "M-29 -187.500Q-24 -192.500 -17 -186M-29 -187.500Q-24 -183 -17 -189.500", 1.3);
      line(g, "M22 -192V-184.500M19.500 -189.500H24.500", 1.2);
      g.lineWidth = 1;
      g.setLineDash([1.6, 1]);
      g.beginPath();
      g.arc(22, -188.4, 5.6, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = "#1b1922";
      g.textAlign = "center";
      g.font = "800 8.6px Manrope, sans-serif";
      g.fillText("TEAM", 0, -172);
      g.fillText("JESUS", 0, -163.5);
      g.restore();
      // The collar runs to a point.
      g.strokeStyle = "#cf3440";
      line(g, "M-12.500 -202.500L0 -184L12.500 -202.500", 4.2);
      g.strokeStyle = "#ff8a86";
      line(g, "M-14 -202L-1 -182.500", 0.8);
    });
  /**
   * The host at x, y (the feet), s the size. hand: where the free hand is, seen from the feet;
   * mic: the same for the hand with the microphone; say: how far the mouth is open; voice: how far
   * each wave of it has come, 0 to 1; nod: how far the head of the reindeer turns.
   */
  return (g, x, y, s, { hand = [44, -110], mic = [-14, -190], look = [0, 0], say = 0, voice = [], glad = false, lean = 0, blink = 0, bob = 0, nod = 0 } = {}) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    // The voice.
    g.lineCap = "round";
    for (const q of voice) {
      g.strokeStyle = `rgba(255,244,228,${0.55 * (1 - q)})`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(34, -206, 14 + q * 46, -0.75, 0.45);
      g.stroke();
    }
    g.rotate(lean);
    // The feet of the reindeer stay on the floor.
    g.scale(1, 1 - bob / 200);
    deer.behind(g);
    putAt(g, body, 0, 0);
    deer.before(g, nod);
    g.save();
    g.translate(0, -199);
    g.scale(0.8, 0.8);
    g.rotate(look[0] * 0.05);
    putAt(g, head, 0, 0);
    face(g, HOST, look[0], look[1], glad ? 2 : 0, blink, say);
    g.restore();
    // The free arm: the elbow is outside while it hangs, and below when it is up.
    const a = [28, -180],
      b = elbow(a, hand, 36, 40, Math.max(-1, Math.min(1, (-hand[1] - 130) / 18)));
    shortSleeve(g, HOST, a, b, hand);
    palm(g, HOST, b, hand);
    // The other upper arm hangs down, and the forearm brings the microphone up to the mouth.
    const [mx, my] = mic,
      A = [-28, -180],
      B = [-46, -146];
    g.save();
    g.translate(mx, my);
    g.rotate(0.36);
    g.fillStyle = lin(g, -4, 0, 4, 0, [
      [0, "#77798a"],
      [0.4, "#2c2d3a"],
      [1, "#14141c"],
    ]);
    g.beginPath();
    g.roundRect(-3.6, -13, 7.2, 35, 3);
    g.fill();
    g.fillStyle = lin(g, -7, 0, 7, 0, [
      [0, "#f1f2f7"],
      [0.5, "#a9adbb"],
      [1, "#5b5f70"],
    ]);
    disc(g, 0, -16, 6.6, 7.2);
    g.fill();
    g.restore();
    shortSleeve(g, HOST, A, B, mic, true);
    // The hand is closed round it.
    g.translate(mx, my);
    g.rotate(0.36);
    g.fillStyle = HOST.skin[0];
    g.beginPath();
    g.roundRect(-7.6, -7, 14.8, 15.6, 5.6);
    g.fill();
    g.strokeStyle = rgba(HOST.skin[1], 0.95);
    line(g, "M0.500 -3.200H6.600M0 0.800H6.900M0.500 4.800H6.200", 1.1);
    g.strokeStyle = HOST.skin[1];
    line(g, "M-5 3.500Q-3.500 -6 2 -7.500", 4.6);
    g.strokeStyle = HOST.skin[0];
    line(g, "M-5.300 3Q-3.800 -6.300 1.700 -7.800", 3.7);
    g.restore();
  };
}

/** The winner on the stage, from head to foot; up: how far the arms are up. */
export function newGuest(k) {
  const p = WINNER,
    head = paintHead(p, k),
    hair = paintHair(p, k),
    body = pic(120, 230, 60, 214, k, (g) => {
      g.fillStyle = "#4a2a2c";
      disc(g, -13, -4, 12, 6.500);
      g.fill();
      disc(g, 13, -4, 12, 6.500);
      g.fill();
      g.fillStyle = "#33323f";
      path(g, "M-20 -80H20L17 -5H5L1 -70L-1 -70L-5 -5H-17Z");
      g.fillStyle = lin(g, -32, 0, 34, 0, [
        [0, "#3f6d5f"],
        [0.5, "#2b5a4a"],
        [1, "#173a2f"],
      ]);
      path(g, "M-24 -112H24L37 -58Q0 -44 -37 -58Z");
      g.save();
      g.translate(0, -190);
      g.scale(0.66, 0.66);
      g.beginPath();
      g.rect(-80, -40, 160, 167);
      g.clip();
      wool(g, p);
      neckIn(g, p);
      // The ribbed hem.
      g.fillStyle = darker(p.wool, 0.12);
      g.beginPath();
      g.roundRect(-55, 108, 110, 18, 7);
      g.fill();
      g.strokeStyle = rgba(darker(p.wool, 0.4), 0.45);
      for (let i = -6; i <= 6; i++) line(g, `M${i * 8} 111V123`, 1.4);
      g.restore();
    });
  return (g, x, y, s, { up = 1, sway = 0, look = [0, 0], bob = 0, band = "#fbf7ef" } = {}) => {
    g.save();
    g.translate(x, y - bob);
    g.scale(s, s);
    g.save();
    g.translate(0, -193);
    g.scale(0.8, 0.8);
    putAt(g, hair, 0, 0);
    g.restore();
    // The arms are behind the shoulders, their elbows on the outer side.
    for (const m of [-1, 1]) {
      const a = [m * 25, -172],
        c = [m * lerp(74, 62, up) + sway * 6, lerp(-196, -246, up)],
        b = elbow(a, c, 38, 42, m);
      sleeve(g, p, p.wool, a, b, c, 20, band);
      palm(g, p, b, c);
    }
    putAt(g, body, 0, 0);
    g.translate(0, -193);
    g.scale(0.8, 0.8);
    g.rotate(sway * 0.05);
    putAt(g, head, 0, 0);
    face(g, p, look[0], look[1], 2);
    g.restore();
  };
}

/* ---------- the raised arm of the winner, near enough to read the band ---------- */

/** The band round the wrist, seen from the elbow: how far up its middle is, its size. */
export const BAND = { up: 57, w: 25.4, h: 11.5 };
const [HALF, TALL] = [BAND.w / 2, BAND.h / 2];
/** Its outline, round 0, 0. */
export const BAND_SHAPE = `M${-HALF} ${-TALL + 0.9}Q0 ${-TALL - 0.9} ${HALF} ${-TALL + 0.9}Q${HALF + 0.7} 0 ${HALF} ${TALL + 0.5}Q0 ${TALL - 1.3} ${-HALF} ${TALL + 0.5}Q${-HALF - 0.7} 0 ${-HALF} ${-TALL + 0.9}Z`;
/**
 * The raised arm: the forearm from the elbow at 0, 0 straight up, and the upper arm from the shoulder
 * there; in the measure of someone in a pew. ink(g) puts
 * the number on the band, round 0, 0. near: 0 to 1, how much of the detail is worth drawing.
 */
export function forearm(g, near, ink, shoulder) {
  const [skin, shade] = WINNER.skin,
    wool = WINNER.wool;
  g.lineCap = g.lineJoin = "round";
  // The hand, open: four fingers, the thumb, the palm and its lines.
  g.save();
  g.translate(0, -58);
  g.scale(1.24, 1.1);
  g.translate(0, 58);
  const finger = (x0, x1, y1, w) => {
    g.strokeStyle = shade;
    line(g, `M${x0} -86L${x1} ${y1}`, w + 0.7);
    g.strokeStyle = skin;
    line(g, `M${x0 - 0.3} -86L${x1 - 0.3} ${y1}`, w - 0.3);
  };
  finger(-6.5, -9.8, -103, 5);
  finger(-2.2, -3, -108, 5.2);
  finger(2.4, 3.6, -107, 5.200);
  finger(6.8, 10.2, -101, 4.700);
  g.fillStyle = lin(g, -12, 0, 12, 0, [
    [0, lighter(skin, 0.3)],
    [0.25, skin],
    [0.72, skin],
    [1, shade],
  ]);
  path(g, "M-9.500 -40L-9.300 -62C-9.600 -67 -13.500 -72 -17 -77.500C-20 -82 -21.500 -86 -19.600 -87.600C-17.600 -89 -15 -85.500 -12.400 -82C-11.400 -84 -10.600 -87 -9.600 -90C-5 -93.500 6 -93.500 9.600 -89C11.500 -83 11.700 -76 9.800 -70C9.200 -67 9.200 -64 9.300 -60L9.500 -40Z");
  if (near > 0) {
    g.globalAlpha = near;
    g.fillStyle = rgba(shade, 0.5);
    path(g, "M-12.400 -82C-9 -78 -4.500 -73 -2.500 -67C-5.500 -67.500 -8.200 -66 -9.300 -63C-9.700 -67.500 -13.600 -72.200 -16.400 -76.500Q-13 -77 -12.400 -82Z");
    path(g, "M9.800 -70C6.500 -68.500 4.200 -66.500 3 -64.500Q7 -64 9.300 -61Z");
    g.strokeStyle = rgba("#b0694f", 0.75);
    line(g, "M-9.800 -83.500C-5 -84 -0.500 -79 -0.200 -70.500M-9.400 -85C-3 -86 3 -81.500 6.500 -78M-3 -88.500C1 -84.500 6 -84 10.200 -85.500", 0.32);
    line(g, "M-7 -61.500Q0 -62.600 7 -61.500", 0.22);
    // The light behind it along its edge.
    g.strokeStyle = "#fff6e6";
    line(g, "M-9.300 -62C-9.600 -67 -13.500 -72 -17 -77.500M9.800 -70C11.700 -76 11.500 -83 9.600 -89", 0.45);
    g.globalAlpha = 1;
  }
  g.restore();
  // The sleeve, and its ribbed cuff.
  g.fillStyle = lin(g, -14, 0, 15, 0, [
    [0, lighter(wool, 0.4)],
    [0.3, wool],
    [0.7, darker(wool, 0.12)],
    [1, darker(wool, 0.42)],
  ]);
  sleeveOf(g, bent(shoulder, [0, 0], [0, -40], 20), 30, 24.4);
  if (near > 0) {
    g.globalAlpha = near;
    for (const x of [-8, 0, 8])
      for (let i = 0; i < 8; i++) {
        const y = -37 + i * 4.6;
        for (const m of [-1, 1]) {
          g.strokeStyle = rgba(darker(wool, 0.4), 0.5);
          line(g, `M${x - m * 1.7} ${y + 2.6}Q${x} ${y + 1.6} ${x + m * 1.700} ${y - 1.6}`, 1.9);
          g.strokeStyle = lighter(wool, 0.25);
          line(g, `M${x - m * 1.7} ${y + 2.300}Q${x} ${y + 1.300} ${x + m * 1.700} ${y - 1.900}`, 1.4);
        }
      }
    g.globalAlpha = 1;
  }
  g.fillStyle = lin(g, -13, 0, 13, 0, [
    [0, lighter(wool, 0.5)],
    [0.3, lighter(wool, 0.1)],
    [0.7, darker(wool, 0.08)],
    [1, darker(wool, 0.38)],
  ]);
  path(g, "M-12.600 -38C-13.400 -42 -13 -46.500 -12 -48.500Q0 -50.300 12 -48.500C13 -46.500 13.400 -42 12.600 -38Q0 -40 -12.600 -38Z");
  if (near > 0) {
    g.globalAlpha = near;
    for (let i = -8; i <= 8; i++) {
      const x = i * 1.42;
      g.strokeStyle = rgba(darker(wool, 0.45), 0.55);
      line(g, `M${x * 1.03} ${-39.6 + Math.abs(i) * 0.12}L${x * 0.98} ${-48.9 + Math.abs(i) * 0.05}`, 0.36);
      g.strokeStyle = rgba("#fffaf0", 0.6);
      line(g, `M${x * 1.03 + 0.45} ${-39.8 + Math.abs(i) * 0.12}L${x * 0.98 + 0.45} ${-48.800 + Math.abs(i) * 0.05}`, 0.26);
    }
    g.globalAlpha = 1;
  }
  // The band: white, for what colour it has is not told yet.
  const { up, w, h } = BAND;
  g.save();
  g.translate(0, -up);
  const a = w / 2,
    b = h / 2,
    round = BAND_SHAPE;
  g.fillStyle = rgba("#5a2f2a", 0.4);
  g.save();
  g.translate(0, 0.9);
  path(g, round);
  g.restore();
  g.fillStyle = lin(g, -a, 0, a, 0, [
    [0, "#c9c3d6"],
    [0.1, "#ffffff"],
    [0.62, "#ffffff"],
    [0.9, "#dcd7e6"],
    [1, "#a9a2bc"],
  ]);
  path(g, round);
  if (near > 0) {
    g.globalAlpha = near;
    g.strokeStyle = "#b9b2c8";
    line(g, `M${-a + 0.4} ${-b + 1.9}Q0 ${-b + 0.2} ${a - 0.4} ${-b + 1.9}M${-a + 0.4} ${b - 0.5}Q0 ${b - 2.300} ${a - 0.4} ${b - 0.5}`, 0.11);
    g.strokeStyle = "#a9a4c0";
    for (const m of [-1, 1])
      for (const [x, y, r] of [
        [11, 0.200, 1.15],
        [11.700, -2.700, 0.6],
        [11.500, 2.900, 0.7],
      ]) {
        g.save();
        g.translate(m * x, y);
        for (let i = 0; i < 6; i++) {
          g.rotate(TAU / 6);
          line(g, `M0 0V${-r}M${-r * 0.3} ${-r * 0.85}L0 ${-r * 0.55}L${r * 0.3} ${-r * 0.85}`, r * 0.13);
        }
        g.restore();
      }
    g.globalAlpha = 1;
  }
  ink?.(g);
  g.restore();
}
/** A head and shoulders seen from behind, dark, with light on its rim; arms: up in the air. */
export const paintBack = (d, k, arms) =>
  pic(190, 300, 95, 150, k, (g) => {
    const cut = d(),
      dark = lin(g, 0, -90, 0, 120, [
        [0, "#231c33"],
        [1, "#0b0914"],
      ]),
      shape = () => {
        disc(g, 0, -44, 29, 33);
        g.fill();
        if (cut < 0.35) path(g, "M-32 -52C-34 -84 34 -84 32 -52C36 -20 38 4 34 18Q0 30 -34 18C-38 4 -36 -20 -32 -52Z");
        else if (cut < 0.55) path(g, "M-30 -62C-28 -92 -4 -112 20 -104C36 -98 45 -84 46 -70Q38 -80 28 -82C32 -76 32 -70 31 -62Z");
        else if (cut < 0.7) {
          disc(g, 0, -86, 13);
          g.fill();
        }
        path(g, "M-12 -20H12V-8C22 6 48 4 54 28C60 60 60 110 60 150H-60C-60 110 -60 60 -54 28C-48 4 -22 6 -12 -8Z");
        if (arms) {
          line(g, `M-46 34L-66 -18L${-50 - d(16)} -86`, 21);
          line(g, `M46 34L66 -18L${50 + d(16)} -86`, 21);
          for (const m of [-1, 1]) {
            disc(g, m * 57, -92, 12);
            g.fill();
            line(g, `M${m * 52} -98L${m * 49} -116M${m * 57} -100L${m * 57} -120M${m * 62} -98L${m * 66} -115`, 5);
          }
        }
      };
    // Light from the stage round its edge, then the dark shape a little lower and smaller.
    g.fillStyle = g.strokeStyle = "#c78a7c";
    shape();
    g.fillStyle = g.strokeStyle = dark;
    g.translate(0, 3.4);
    g.scale(0.972, 0.985);
    shape();
  });
