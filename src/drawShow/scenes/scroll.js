// The proclamation of glad tidings: a parchment on two turned rods, tied with a wine ribbon
// and sealed. The seal breaks, the ribbon slides off, and the parchment rolls open both ways
// from the middle, where the number is inked.
import { clamp, easeInOut, easeOut, rnd, TAU } from "../paintKit.js";
import {
  BRASS,
  disc,
  grain,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
  WOOD,
} from "./kit.js";
import { fonts, paper, twig, waxSeal } from "./paperArt.js";

const SCRIPT = '"Dancing Script", cursive';
const TITLE = "Glad Tidings";

/** The outline of a hand-made sheet: its long sides worn and nicked. */
function deckle(g, w, h) {
  const side = (s) => {
    const pts = [];
    for (let y = -h / 2; y < h / 2; y += rnd(7, 16)) {
      const nick = Math.random() < 0.06 ? rnd(3, 8) : 0;
      pts.push([s * (w / 2 - rnd(0, 2.4) - nick), y]);
    }
    return pts;
  };
  poly(g, [
    [-w / 2, -h / 2 - 2],
    [w / 2, -h / 2 - 2],
    ...side(1),
    [w / 2, h / 2 + 2],
    [-w / 2, h / 2 + 2],
    ...side(-1).reverse(),
  ]);
}

/** Age: brown creeping in from the sides, and a few old stains. */
function aged(g, w, h) {
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [
    [0, "rgba(98,60,20,.5)"],
    [0.035, "rgba(120,80,34,.2)"],
    [0.13, "rgba(120,80,34,0)"],
    [0.87, "rgba(120,80,34,0)"],
    [0.965, "rgba(120,80,34,.24)"],
    [1, "rgba(98,60,20,.55)"],
  ]);
  g.fillRect(-w / 2, -h / 2 - 2, w, h + 4);
  for (let i = 0; i < 9; i++) {
    const x = rnd(-w / 2, w / 2),
      y = rnd(-h / 2, h / 2),
      r = rnd(0.05, 0.16) * w;
    g.fillStyle = rad(g, x, y, 0, x, y, r, [
      [0, "rgba(140,100,48,.12)"],
      [0.5, "rgba(140,100,48,.08)"],
      [1, "rgba(140,100,48,0)"],
    ]);
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = "source-over";
}

/** A pen rule that swells in the middle, round a small star. */
function rule(g, y, w) {
  g.fillStyle = "#a5834a";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(s * w * 0.045, y);
    g.quadraticCurveTo(s * w * 0.2, y - w * 0.007, s * w * 0.5, y);
    g.quadraticCurveTo(s * w * 0.2, y + w * 0.004, s * w * 0.045, y);
    g.fill();
  }
  star(g, 0, y, w * 0.022);
}
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      q = i % 2 ? r * 0.32 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fill();
}

/** The open sheet, w x h about its middle, written and bordered. */
const paintSheet = (w, h, k) =>
  pic(w + 8, h + 8, w / 2 + 4, h / 2 + 4, k, (g) => {
    deckle(g, w, h);
    paper(g, -w / 2, -h / 2 - 2, w, h + 4, "#f7ebce", "#e6d2a4");
    aged(g, w, h);
    // The border: a double pen line, with a sprig in every corner.
    const bx = w * 0.45,
      by = h * 0.43,
      c = w * 0.07;
    g.strokeStyle = "#a5834acc";
    for (const [d, lw] of [
      [0, 2],
      [w * 0.011, 0.9],
    ]) {
      g.lineWidth = lw;
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(s * (bx - c), -by + d);
        g.lineTo(-s * 4, -by + d);
        g.moveTo(s * (bx - c), by - d);
        g.lineTo(-s * 4, by - d);
        g.moveTo(s * (bx - d), -by + c);
        g.lineTo(s * (bx - d), by - c);
      }
      g.stroke();
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        g.save();
        g.translate(sx * bx, sy * by);
        g.scale(-sx, -sy);
        twig(g, w * 0.012, w * 0.012, c * 0.95, 0.12);
        twig(g, w * 0.012, w * 0.012, c * 0.95, TAU / 4 - 0.12);
        g.fillStyle = "#7c2f38";
        disc(g, w * 0.014, w * 0.014, w * 0.0085);
        g.fill();
        g.restore();
      }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `600 ${h * 0.125}px ${SCRIPT}`;
    g.fillStyle = "#7c2f38";
    g.fillText(TITLE, 0, -h * 0.29);
    rule(g, -h * 0.195, w * 0.6);
    rule(g, h * 0.235, w * 0.6);
    g.fillStyle = "#a5834a";
    for (const i of [-1, 0, 1]) star(g, i * w * 0.05, h * 0.315, w * 0.012);
  });

/** One end of a rod, its inner end at 0, pointing right. */
const paintHandle = (R, k) =>
  pic(R * 4.6, R * 3.2, R * 0.6, R * 1.6, k, (g) => {
    const turned = (x0, x1, r0, r1, belly, tone) => {
      g.beginPath();
      g.moveTo(x0, -r0);
      g.quadraticCurveTo((x0 + x1) / 2, -belly, x1, -r1);
      g.lineTo(x1, r1);
      g.quadraticCurveTo((x0 + x1) / 2, belly, x0, r0);
      g.closePath();
      const m = Math.max(r0, r1, belly * 0.8);
      g.fillStyle = lin(g, 0, -m, 0, m, tone);
      g.fill();
    };
    const oak = [
      [0, WOOD[1]],
      [0.22, "#c59a69"],
      [0.42, WOOD[2]],
      [1, "#20120a"],
    ];
    turned(-R * 0.5, R * 0.5, R * 0.62, R * 0.62, R * 0.62, oak);
    turned(R * 0.9, R * 2.2, R * 0.5, R * 0.42, R * 1.15, oak);
    grain(g, -R, -R, R * 4, R * 2, 160, "#1c0f0755", "#e9c79a33");
    turned(R * 0.28, R * 0.55, R * 1.12, R * 1.12, R * 1.2, BRASS);
    turned(R * 0.55, R * 0.95, R * 0.72, R * 0.6, R * 0.5, BRASS);
    turned(R * 2.16, R * 2.36, R * 0.62, R * 0.62, R * 0.68, BRASS);
    turned(R * 2.36, R * 2.62, R * 0.34, R * 0.3, R * 0.24, BRASS);
    disc(g, R * 3.06, 0, R * 0.52, R * 0.5);
    g.fillStyle = rad(g, R * 2.9, -R * 0.2, 0, R * 3.06, 0, R * 0.56, [
      [0, "#fff6da"],
      [0.3, "#d9bd80"],
      [0.75, "#8c6a30"],
      [1, "#4b3512"],
    ]);
    g.fill();
    disc(g, R * 3.62, 0, R * 0.12);
    g.fillStyle = "#c9ab6b";
    g.fill();
  });

/** The end of what is wound round a rod: rings from the outside in, about 0, 0. */
export const paintWound = (tones, line) =>
  pic(28, 84, 6, 42, 2, (g) => {
    disc(g, 0, 0, 12, 40);
    g.fillStyle = lin(g, 0, -40, 0, 40, [
      [0, tones[0]],
      [0.35, tones[1]],
      [1, tones[2]],
    ]);
    g.fill();
    g.strokeStyle = line;
    for (let i = 1; i < 5; i++) {
      disc(g, 0.4 * i, 0, 12 - i * 1.5, 40 - i * 4.6);
      g.stroke();
    }
  });

/**
 * The scroll w wide on a stage part S high: its sheet, and roll(), which draws a rod with
 * what is wound round it. skin: { hide, wound }, the parchment unless told otherwise.
 */
export function scrollParts(w, S, k) {
  // The rolls are fat while the sheet is on them, and thin once it is out.
  const R0 = S * 0.062,
    R1 = S * 0.034,
    OPEN = S / 2 - R1 * 1.4;
  const sheet = paintSheet(w, OPEN * 2, k),
    handle = paintHandle(S * 0.036, k),
    wrap = S * 0.5;
  // The back of the parchment, for the outside of the rolls.
  const hide = pic(w + 8, wrap, w / 2 + 4, wrap / 2, k, (g) => {
    deckle(g, w * 1.006, wrap);
    paper(
      g,
      -w * 0.51,
      -wrap / 2 - 2,
      w * 1.02,
      wrap + 4,
      "#ead8ae",
      "#d6bd88",
    );
    aged(g, w, wrap);
  });
  // How a cylinder takes the light, drawn over the turning parchment.
  const round = pic(w, 100, w / 2, 50, 1, (g) => {
    g.fillStyle = lin(g, 0, -50, 0, 50, [
      [0, "rgba(60,36,10,.62)"],
      [0.13, "rgba(90,58,20,.2)"],
      [0.3, "rgba(255,250,232,.5)"],
      [0.48, "rgba(255,250,232,.08)"],
      [0.72, "rgba(74,46,14,.32)"],
      [0.94, "rgba(40,22,6,.72)"],
      [1, "rgba(30,16,4,.8)"],
    ]);
    g.fillRect(-w / 2, -50, w, 100);
  });
  const wound = paintWound(["#9c7c48", "#d8bf8b", "#5a4120"], "#4d351799");
  const soft = (bw, bh, blur, a) =>
    pic(
      bw + blur * 4,
      bh + blur * 4,
      bw / 2 + blur * 2,
      bh / 2 + blur * 2,
      0.6,
      (g) => {
        g.shadowColor = `rgba(2,16,12,${a})`;
        g.shadowBlur = blur * 1.2;
        g.shadowOffsetY = 3000;
        g.fillRect(-bw / 2, -bh / 2 - 5000, bw, bh);
      },
    );
  const cast = soft(w * 0.99, 200, S * 0.04, 0.7);
  const curl = pic(w, 100, w / 2, 0, 1, (g) => {
    g.fillStyle = lin(g, 0, 0, 0, 100, [
      [0, "rgba(70,42,12,.6)"],
      [0.3, "rgba(90,58,20,.26)"],
      [1, "rgba(90,58,20,0)"],
    ]);
    g.fillRect(-w / 2 + 3, 0, w - 6, 100);
  });
  const roll = (g, x, y, r, turn, skin = { hide, wound }) => {
    // The rod, and the edges of the parchment wound round it, seen a little from the end.
    for (const s of [-1, 1]) {
      putAt(g, handle, x + (s * w) / 2, y, { sx: s, sy: 1 });
      putAt(g, skin.wound, x + s * (w / 2 - r * 0.02), y, {
        sx: (s * r) / 40,
        sy: r / 40,
      });
    }
    // Rows of the parchment laid round the cylinder; they go by as it turns.
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n - 0.5) * Math.PI,
        a1 = ((i + 1) / n - 0.5) * Math.PI,
        y0 = Math.round((y + r * Math.sin(a0)) * k) / k,
        y1 = Math.round((y + r * Math.sin(a1)) * k) / k,
        len = r * (a1 - a0),
        u = (((turn + r * a0) % (wrap - len)) + wrap - len) % (wrap - len);
      g.drawImage(
        skin.hide.cv,
        0,
        u * k,
        skin.hide.cv.width,
        len * k,
        x - skin.hide.ox,
        y0,
        skin.hide.w,
        y1 - y0,
      );
    }
    putAt(g, round, x, y, { sx: 0.994, sy: (r * 2) / 100 });
  };
  return { sheet, curl, cast, wrap, R0, R1, OPEN, roll };
}

export async function scene(c) {
  const { W, H, D } = c;
  await fonts(c, [[`600 20px ${SCRIPT}`, TITLE]]);
  const { root, k, live } = layer(c);
  const top = Math.max(H * 0.155, 104),
    room = H * 0.945 - top,
    w = Math.min(room * 1.06, W * 0.6),
    S = Math.min(room, w / 0.95),
    CX = W / 2,
    CY = top + room / 2;
  const parts = scrollParts(w, S, k),
    { sheet, curl, cast, R0, R1, OPEN, roll } = parts;
  const sealR = S * 0.066,
    halves = [-1, 1].map((s) =>
      pic(sealR * 3.4, sealR * 3.4, sealR * 1.7, sealR * 1.7, k, (g) =>
        waxSeal(g, sealR, -s, TAU / 4),
      ),
    );

  const back = live();
  const numY = CY + S * 0.012;
  // A backing of no size: the zoomed number takes its paper from here.
  const leaf = c.el("div", "", root);
  leaf.style.cssText =
    "position:absolute;left:0;top:0;width:0;height:0;background:linear-gradient(120deg,#f6ead0,#e9d7ac)";
  const num = number(
    c,
    leaf,
    CX,
    numY,
    Math.min(c.fit(w * 0.9), S * 0.32),
    "color:#2a1f16;text-shadow:none;visibility:hidden",
  );
  // For the way out: carry() sets gone, and the number here is left hidden.
  num.rv = { gone: false, parts, w, S, dy: CY - numY };
  c.final(num);
  const front = live();

  /** A length of ribbon from x, y, curling as it goes; slack is how much it has let go. */
  const ribbon = (g, x, y, len, ang, slack, ph, wide) => {
    const n = 16,
      pts = [];
    let px = x,
      py = y;
    for (let i = 0; i <= n; i++) {
      const s = i / n,
        a = ang + slack * (1.1 * Math.sin(s * 5.2 + ph) + 0.5 * s),
        twist = Math.cos(slack * (s * 4.4 + ph * 0.8));
      pts.push([px, py, Math.cos(a), Math.sin(a), twist]);
      px += (Math.cos(a) * len) / n;
      py += (Math.sin(a) * len) / n;
    }
    for (let i = 0; i < n; i++) {
      const [x0, y0, c0, s0, t0] = pts[i],
        [x1, y1, c1, s1, t1] = pts[i + 1],
        h0 = (wide / 2) * (0.25 + 0.75 * Math.abs(t0)),
        h1 = (wide / 2) * (0.25 + 0.75 * Math.abs(t1)),
        lit = t0 > 0 ? 0.5 + 0.5 * t0 : 0.16;
      g.fillStyle = `rgb(${lerp(74, 142, lit)},${lerp(24, 58, lit)},${lerp(32, 68, lit)})`;
      poly(g, [
        [x0 - s0 * h0, y0 + c0 * h0],
        [x1 - s1 * h1 + c1, y1 + c1 * h1 + s1],
        // The end is cut to a swallowtail.
        ...(i === n - 1 ? [[x1 - c1 * wide * 0.4, y1 - s1 * wide * 0.4]] : []),
        [x1 + s1 * h1 + c1, y1 - c1 * h1 + s1],
        [x0 + s0 * h0, y0 - c0 * h0],
      ]);
      g.fill();
    }
    // The woven edges.
    g.strokeStyle = "#d8a9a566";
    g.lineWidth = 1;
    g.beginPath();
    for (const m of [-0.8, 0.8])
      pts.forEach(([a, b, cs, sn, t], i) => {
        const h = (wide / 2) * (0.25 + 0.75 * Math.abs(t)) * m;
        i ? g.lineTo(a - sn * h, b + cs * h) : g.moveTo(a - sn * h, b + cs * h);
      });
    g.stroke();
  };

  const BREAK = D * 0.27,
    shards = Array.from({ length: 22 }, () => ({
      x: rnd(-0.3, 0.3) * sealR,
      y: rnd(-1, 1) * sealR,
      vx: rnd(-0.7, 0.7) * S,
      vy: rnd(-0.8, 0.1) * S,
      a: rnd(0, TAU),
      va: rnd(-12, 12),
      s: sealR * rnd(0.03, 0.1),
    }));
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    // It comes down, dips under its own weight, and shivers as the seal takes the strain.
    const come = span(t, 0, D * 0.2),
      drop =
        (1 - easeOut(come)) * -H * 0.22 + Math.sin(come * Math.PI) * S * 0.03,
      strain = t < BREAK ? smooth(span(t, D * 0.2, BREAK)) : 0,
      shiver = strain * Math.sin(t / 9) * S * 0.0022,
      y = CY + drop,
      go = easeInOut(span(t, D * 0.33, D * 0.79)),
      after = span(t, D * 0.79, D * 0.9),
      give = strain * 0.05 + (t >= BREAK && !go ? 0.05 : 0);
    const h =
        lerp(R0 * (1 + give), OPEN, go) -
        Math.sin(after * TAU) * (1 - after) * S * 0.008,
      left = clamp((h - R0) / (OPEN - R0), 0, 1),
      r = Math.sqrt(R1 ** 2 + (R0 ** 2 - R1 ** 2) * (1 - left)),
      shown = h - r * 0.35;

    putAt(g, cast, CX + S * 0.012, y + S * 0.022, { sx: 1, sy: (h + r) / 100 });
    if (go) {
      const a = Math.round((y - shown) * k) / k;
      g.drawImage(
        sheet.cv,
        0,
        (sheet.oy - shown) * k,
        sheet.cv.width,
        shown * 2 * k,
        CX - sheet.ox,
        a,
        sheet.w,
        shown * 2,
      );
      if (!num.rv.gone) num.style.visibility = "visible";
      const half = num.offsetHeight / 2,
        cut = Math.max(0, half + numY - (y + shown)),
        cutTop = Math.max(0, half - numY + (y - shown));
      num.style.clipPath =
        cut || cutTop ? `inset(${cutTop}px -20px ${cut}px)` : "none";
      // Where the sheet lifts to the rolls it goes into shade: more under the upper one.
      const deep = S * 0.03 + r * 1.3;
      putAt(f, curl, CX, y - shown, { sx: 1, sy: (deep * 1.25) / 100 });
      putAt(f, curl, CX, y + shown, { sx: 1, sy: -deep / 100, o: 0.8 });
    }
    roll(f, CX, y - h, r, -left * OPEN);
    roll(f, CX, y + h, r, left * OPEN);

    // The ribbon round it lets go at the seal, and both ends fall away.
    const free = Math.max(0, t - BREAK) / 1000,
      gone = clamp(1 - (free * 1000) / (D * 0.34), 0, 1);
    if (gone) {
      f.save();
      f.globalAlpha = Math.min(1, gone * 3);
      const slack = Math.min(1, free * 5),
        fall = S * (free * 0.1 + 2.3 * free * free),
        wide = S * 0.062;
      for (const s of [-1, 1]) {
        // The band over the rolls, then the loose tail below the seal.
        const reach = R0 * 2.02 + slack * S * 0.12;
        ribbon(
          f,
          CX + shiver + s * free * S * 0.62,
          y + fall,
          reach,
          (s * TAU) / 4 + free * 1.6,
          slack,
          free * 7 + (s > 0 ? 0 : 2),
          wide,
        );
        ribbon(
          f,
          CX + shiver + s * (sealR * 0.2 + free * S * 0.3),
          y + sealR * 0.5 + fall * 1.12,
          S * 0.2,
          TAU / 4 - s * 0.24,
          0.22 + slack * 0.8,
          s * 1.4 + t / 260,
          wide * 0.7,
        );
      }
      if (!slack) {
        // The rolls round the band they are tied with.
        for (const s of [-1, 1]) {
          const yy = y + s * R0;
          f.fillStyle = lin(f, 0, yy - R0, 0, yy + R0, [
            [0, "rgba(30,6,10,.55)"],
            [0.3, "rgba(255,226,220,.2)"],
            [0.6, "rgba(30,6,10,.05)"],
            [1, "rgba(30,6,10,.6)"],
          ]);
          f.fillRect(CX - wide / 2 + shiver, yy - R0, wide, R0 * 2);
        }
      }
      f.restore();
    }
    for (const [i, s] of [-1, 1].entries()) {
      const vy = free * -0.35 + 2.6 * free * free;
      putAt(f, halves[i], CX + shiver + s * free * S * 0.34, y + vy * S, {
        a: s * free * 3.4,
        sx: 1 + strain * 0.03,
        o: clamp((gone - 0.02) * 4, 0, 1),
      });
    }
    if (t >= BREAK)
      for (const p of shards) {
        p.vy += S * 2.6 * sec;
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        p.a += p.va * sec;
        f.save();
        f.translate(CX + p.x, CY + p.y);
        f.rotate(p.a);
        f.fillStyle = p.va > 0 ? "#8a3a42" : "#5c1f27";
        poly(f, [
          [-p.s, p.s * 0.2],
          [-p.s * 0.2, -p.s * 0.6],
          [p.s, 0],
          [p.s * 0.1, p.s * 0.6],
        ]);
        f.fill();
        f.restore();
      }
  });
}
