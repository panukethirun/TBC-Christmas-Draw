// A decoding machine of brass and dark glass: signs flicker on the display, codes run by on
// two side glasses, and a line of light sweeps down the display. On every sweep it leaves
// one digit standing, and the light in the groove of the frame runs a part further round.
import { flying, pick, rnd, snowflake, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  CREAM,
  disc,
  easeBack,
  grain,
  layer,
  lerp,
  lin,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const GLOW = "#8fc7aa";
const FONT = (s) => `800 ${s}px Manrope, sans-serif`;

/** The signs between the digits, s high about 0, 0: a flake, a star, a fir and a few marks. */
export const SIGNS = {
  flake(g, s) {
    g.lineCap = "round";
    snowflake(g, 0, 0, s * 0.42);
  },
  star(g, s) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = s * (i % 2 ? 0.12 : 0.43),
        a = (i * TAU) / 8;
      g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    g.fill();
  },
  fir(g, s) {
    for (let i = 0; i < 3; i++) {
      const y = s * (-0.4 + i * 0.21),
        w = s * (0.17 + i * 0.075);
      poly(g, [
        [0, y],
        [w, y + s * 0.27],
        [-w, y + s * 0.27],
      ]);
      g.fill();
    }
    g.fillRect(-s * 0.05, s * 0.26, s * 0.1, s * 0.13);
  },
  ...Object.fromEntries(
    [..."#%&?"].map((ch) => [ch, (g, s) => letter(g, ch, s * 0.86)]),
  ),
};
function letter(g, ch, s) {
  g.font = FONT(s);
  g.textAlign = "center";
  const m = g.measureText("0");
  g.fillText(ch, 0, (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
}

/** A brass frame T wide round a dark glass w x h, about 0, 0, with a groove for the light. */
function framed(g, w, h, T, r, k, groove) {
  const W = w + T * 2,
    H = h + T * 2,
    ring = (inset, q) =>
      box(g, -W / 2 + inset, -H / 2 + inset, W - inset * 2, H - inset * 2, q);
  g.save();
  g.shadowColor = "rgba(2,16,12,.6)";
  g.shadowBlur = T * 1.6 * k;
  g.shadowOffsetX = T * 0.3 * k;
  g.shadowOffsetY = T * 0.9 * k;
  g.fillStyle = "#4a3410";
  ring(0, r + T);
  g.fill();
  g.restore();
  g.save();
  ring(0, r + T);
  g.clip();
  g.fillStyle = lin(g, -W / 2, -H / 2, W / 2, H / 2, [
    [0, "#d9bf80"],
    [0.14, "#f0e2b8"],
    [0.3, "#a98548"],
    [0.52, "#b99d62"],
    [0.68, "#8a6a32"],
    [0.86, "#b8975a"],
    [1, "#5d4419"],
  ]);
  g.fillRect(-W / 2, -H / 2, W, H);
  grain(g, -W / 2, -H / 2, W, H, W * 2, "#3a270a2e", "#fff6d828");
  g.restore();
  // Rounded over at the outer edge, stepped down to the glass.
  g.lineWidth = T * 0.09;
  g.strokeStyle = lin(g, 0, -H / 2, 0, H / 2, [
    [0, "rgba(255,250,226,.9)"],
    [0.5, "rgba(255,250,226,.15)"],
    [1, "rgba(40,24,4,.7)"],
  ]);
  ring(T * 0.05, r + T * 0.95);
  g.stroke();
  if (groove) {
    g.lineWidth = T * 0.24;
    g.strokeStyle = "#1c1406";
    ring(T * 0.46, r + T * 0.54);
    g.stroke();
    g.lineWidth = T * 0.05;
    g.strokeStyle = "rgba(255,244,208,.55)";
    ring(T * 0.6, r + T * 0.4);
    g.stroke();
  }
  g.lineWidth = T * 0.16;
  g.strokeStyle = lin(g, 0, -h / 2, 0, h / 2, [
    [0, "#4a3410"],
    [1, "#e9d6a4"],
  ]);
  ring(T * 0.94, r);
  g.stroke();
  g.save();
  box(g, -w / 2, -h / 2, w, h, r);
  g.clip();
  g.fillStyle = rad(g, 0, -h * 0.1, 0, 0, 0, w * 0.62, [
    [0, "#17392f"],
    [0.55, "#0d261f"],
    [1, "#06130f"],
  ]);
  g.fillRect(-w / 2, -h / 2, w, h);
  // The shade of the frame on the glass.
  g.strokeStyle = "rgba(0,8,5,.13)";
  for (let i = 1; i < 17; i++) {
    g.lineWidth = i * T * 0.1;
    box(g, -w / 2, -h / 2, w, h, r);
    g.stroke();
  }
  g.restore();
}
/** The fine lines of a display, and the room mirrored on its upper left. */
function glaze(g, w, h, r, fine) {
  g.save();
  box(g, -w / 2, -h / 2, w, h, r);
  g.clip();
  g.fillStyle = "rgba(3,16,12,.2)";
  for (let y = -h / 2; y < h / 2; y += fine)
    g.fillRect(-w / 2, y, w, fine * 0.36);
  g.fillStyle = lin(g, -w / 2, -h / 2, w * 0.1, h * 0.5, [
    [0, "rgba(255,255,255,.15)"],
    [1, "rgba(255,255,255,0)"],
  ]);
  poly(g, [
    [-w / 2, -h / 2],
    [w * 0.16, -h / 2],
    [-w * 0.2, h / 2],
    [-w / 2, h / 2],
  ]);
  g.fill();
  g.restore();
}
/** A boss for the corners of the frame, with a snowflake cut in it. */
const paintBoss = (r, k) =>
  pic(r * 2.6, r * 2.6, r * 1.3, r * 1.3, k, (g) => {
    g.fillStyle = "rgba(28,16,2,.55)";
    disc(g, r * 0.12, r * 0.2, r * 1.04);
    g.fill();
    g.fillStyle = rad(g, -r * 0.4, -r * 0.5, 0, 0, 0, r, [
      [0, "#fbf1d0"],
      [0.5, "#c0a05f"],
      [1, "#664b1c"],
    ]);
    disc(g, 0, 0, r);
    g.fill();
    g.strokeStyle = "#4a3410";
    g.lineCap = "round";
    snowflake(g, 0, 0, r * 0.72);
  });

export async function scene(c) {
  const { W, H, D, len } = c;
  const { root, k, live } = layer(c);
  const F = Math.min(c.fit(W * 0.55), H * 0.3),
    pitch = F * 0.76,
    gw = Math.max(len * pitch, F * 1.5) + F * 0.36,
    gh = F * 1.42,
    T = F * 0.135,
    R = F * 0.1,
    CX = W / 2,
    CY = H * 0.545,
    sw = H * 0.225,
    sh = gh * 0.92,
    sT = T * 0.62,
    side = Math.min(W * 0.5 - sw / 2 - sT - W * 0.035, gw / 2 + T + W * 0.17),
    tubeY = gh / 2 + T + F * 0.2;

  const machine = pic(W, H, CX, CY, k, (g) => {
    // Pipes to the side glasses.
    for (const s of [-1, 1])
      for (const y of [-gh * 0.24, gh * 0.24]) {
        const x0 = s > 0 ? gw / 2 : -side + sw / 2,
          l = side - sw / 2 - gw / 2;
        g.fillStyle = "rgba(2,16,12,.35)";
        g.fillRect(x0, y + F * 0.05, l, F * 0.07);
        g.fillStyle = lin(g, 0, y - F * 0.035, 0, y + F * 0.035, BRASS);
        g.fillRect(x0, y - F * 0.035, l, F * 0.07);
        for (const x of [
          gw / 2 + T + F * 0.03,
          side - sw / 2 - sT - F * 0.03,
        ]) {
          g.fillStyle = lin(g, 0, y - F * 0.06, 0, y + F * 0.06, BRASS);
          box(
            g,
            s * x - F * 0.035,
            y - F * 0.06,
            F * 0.07,
            F * 0.12,
            F * 0.015,
          );
          g.fill();
        }
      }
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * side, 0);
      framed(g, sw, sh, sT, R * 0.7, k, false);
      g.restore();
    }
    // The glass tube below, held in brass caps.
    g.save();
    g.translate(0, tubeY);
    g.fillStyle = "rgba(2,16,12,.4)";
    box(g, -gw / 2, F * 0.03, gw, F * 0.1, F * 0.05);
    g.fill();
    g.fillStyle = lin(g, 0, -F * 0.045, 0, F * 0.045, [
      [0, "#06130f"],
      [0.6, "#143229"],
      [1, "#2c5546"],
    ]);
    box(g, -gw / 2, -F * 0.045, gw, F * 0.09, F * 0.045);
    g.fill();
    for (const x of [-gw / 2, gw / 2]) {
      g.fillStyle = lin(g, 0, -F * 0.075, 0, F * 0.075, BRASS);
      box(g, x - F * 0.05, -F * 0.075, F * 0.1, F * 0.15, F * 0.025);
      g.fill();
      g.fillRect(x - F * 0.022, -F * 0.22, F * 0.044, F * 0.16);
    }
    g.restore();
    framed(g, gw, gh, T, R, k, true);
    // The name plate over the frame.
    const pw = Math.min(gw * 0.94, F * 2.35),
      ph = F * 0.21,
      py = -gh / 2 - T - F * 0.075;
    g.save();
    g.shadowColor = "rgba(20,12,2,.6)";
    g.shadowBlur = F * 0.05 * k;
    g.shadowOffsetY = F * 0.02 * k;
    g.fillStyle = lin(g, -pw / 2, py - ph / 2, pw / 2, py + ph / 2, BRASS);
    box(g, -pw / 2, py - ph / 2, pw, ph, ph * 0.22);
    g.fill();
    g.restore();
    g.fillStyle = lin(g, 0, py - ph / 2, 0, py + ph / 2, [
      [0, "#1d4a3a"],
      [1, "#0c2a21"],
    ]);
    box(
      g,
      -pw / 2 + ph * 0.12,
      py - ph * 0.38,
      pw - ph * 0.24,
      ph * 0.76,
      ph * 0.14,
    );
    g.fill();
    const words = "DECODING THE NEXT WINNER";
    let fs = ph * 0.46;
    g.letterSpacing = `${fs * 0.24}px`;
    g.font = FONT(fs);
    fs *= Math.min(1, (pw * 0.9) / g.measureText(words).width);
    g.letterSpacing = `${fs * 0.24}px`;
    g.font = FONT(fs);
    g.textAlign = "center";
    g.fillStyle = "#ecd9a8";
    g.fillText(words, fs * 0.12, py + fs * 0.36);
  });
  const boss = paintBoss(T * 0.62, k);
  const cover = pic(W, H, CX, CY, k, (g) => {
    glaze(g, gw, gh, R, F * 0.026);
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * side, 0);
      glaze(g, sw, sh, R * 0.7, F * 0.022);
      // The codes come out of the dark and go back into it.
      g.fillStyle = lin(g, 0, -sh / 2, 0, sh / 2, [
        [0, "rgba(6,19,15,1)"],
        [0.3, "rgba(6,19,15,0)"],
        [0.7, "rgba(6,19,15,0)"],
        [1, "rgba(6,19,15,1)"],
      ]);
      box(g, -sw / 2, -sh / 2, sw, sh, R * 0.7);
      g.fill();
      g.restore();
    }
  });
  const shine = (draw, ink) =>
    pic(F * 1.2, F * 1.2, F * 0.6, F * 0.6, k, (g) => {
      g.shadowColor = ink;
      g.shadowBlur = F * 0.09 * k;
      g.fillStyle = g.strokeStyle = ink;
      draw(g, F);
    });
  const digits = [..."0123456789"].map((ch) =>
      shine((g, s) => letter(g, ch, s), GLOW),
    ),
    signs = Object.values(SIGNS).map((draw) => shine(draw, GLOW));
  // The codes on the side glasses, once round.
  const LINE = H * 0.036,
    ROWS = Math.ceil(sh / LINE) + 7;
  const tapes = [0, 1].map(() =>
    pic(sw, LINE * ROWS, sw / 2, 0, k, (g) => {
      g.font = `600 ${LINE * 0.68}px ui-monospace, Consolas, Menlo, monospace`;
      g.textAlign = "center";
      for (let i = 0; i < ROWS; i++) {
        const y = LINE * (i + 0.5),
          code = Math.floor(rnd(4096, 65535)).toString(16).toUpperCase();
        g.globalAlpha = rnd(0.45, 0.95);
        g.fillStyle = g.strokeStyle = i % 5 === 2 ? "#e6ebc8" : GLOW;
        g.fillText(`${c.label()} ${code}`, sw * 0.07, y + LINE * 0.24);
        g.lineCap = "round";
        if (i % 3 === 0) snowflake(g, -sw * 0.38, y, LINE * 0.25);
        else {
          disc(g, -sw * 0.38, y, LINE * 0.06);
          g.fill();
        }
      }
    }),
  );
  const line = pic(gw, F * 0.62, gw / 2, F * 0.54, 1, (g) => {
    g.fillStyle = lin(g, 0, -F * 0.54, 0, 0, [
      [0, "rgba(190,240,212,0)"],
      [1, "rgba(190,240,212,.24)"],
    ]);
    g.fillRect(-gw / 2, -F * 0.54, gw, F * 0.54);
    g.fillStyle = lin(g, 0, -F * 0.03, 0, F * 0.05, [
      [0, "rgba(220,255,236,0)"],
      [0.38, "rgba(240,255,246,1)"],
      [1, "rgba(200,246,222,0)"],
    ]);
    g.fillRect(-gw / 2, -F * 0.03, gw, F * 0.08);
  });
  const spark = pic(40, 40, 20, 20, 1.5, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 20, [
      [0, "rgba(255,255,248,1)"],
      [0.25, "rgba(232,250,226,.7)"],
      [1, "rgba(190,236,206,0)"],
    ]);
    g.fillRect(-20, -20, 40, 40);
  });

  // The groove, from the middle of the top round to it again, as points a step apart.
  const track = [];
  {
    const a = gw / 2 + T * 0.54,
      b = gh / 2 + T * 0.54,
      r = R + T * 0.54,
      side4 = [
        [0, -b, a - r, -b],
        [a, -b + r, a, b - r],
        [a - r, b, -a + r, b],
        [-a, b - r, -a, -b + r],
        [-a + r, -b, 0, -b],
      ],
      arcs = [
        [a - r, -b + r, -TAU / 4],
        [a - r, b - r, 0],
        [-a + r, b - r, TAU / 4],
        [-a + r, -b + r, TAU / 2],
      ],
      gap = F * 0.03;
    side4.forEach(([x0, y0, x1, y1], i) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / gap);
      for (let j = 0; j < n; j++)
        track.push([lerp(x0, x1, j / n), lerp(y0, y1, j / n)]);
      const q = arcs[i];
      if (q)
        for (let j = 0, m = Math.ceil((r * TAU) / 4 / gap); j < m; j++) {
          const v = q[2] + ((j / m) * TAU) / 4;
          track.push([q[0] + Math.cos(v) * r, q[1] + Math.sin(v) * r]);
        }
    });
  }

  // One sweep of the line to warm up, then one for every digit.
  const FIRST = D * 0.27,
    EACH = (D * 0.56) / len,
    slots = c.digits.map((ch, i) => ({
      x: (i - (len - 1) / 2) * pitch,
      from: FIRST + EACH * i,
      lock: FIRST + EACH * (i + 0.72),
      now: pick(signs),
      old: pick(digits),
      since: 0,
      next: 0,
      done: false,
    }));
  const view = live();
  const nums = slots.map((q, i) => {
    const e = c.el("div", "", root, c.digits[i]);
    e.style.cssText = `position:absolute;left:${CX + q.x}px;top:${CY}px;translate:-50% -50%;font:${FONT(F)};line-height:1;color:${CREAM};text-shadow:0 0 .14em #a9dcc077,0 .03em .06em #020c08cc;visibility:hidden`;
    return e;
  });
  c.final(nums);
  // The reveal takes the digits out of the display, and says so with `gone`.
  const rv = (nums[0].rv = { F, pitch, high: gh, gone: false });
  const front = live(),
    sparks = flying(front.g, H);
  let ring = 0;

  await play(c, (t, dt, sec) => {
    view.begin(t, dt);
    front.begin(t, dt);
    const g = view.g;
    const come = easeBack(span(t, 0, D * 0.15)),
      y0 = CY + (1 - come) * H * 0.05,
      power =
        smooth(span(t, D * 0.05, D * 0.14)) *
        (t < D * 0.11 && t % 50 < 18 ? 0.4 : 1);
    putAt(g, machine, CX, y0);

    // The side glasses.
    const run =
      (t / 1000) * LINE * 9 * (1 - 0.8 * smooth(span(t, D * 0.8, D * 1.1)));
    tapes.forEach((s, i) => {
      g.save();
      g.translate(CX + (i ? side : -side), y0);
      box(g, -sw / 2, -sh / 2, sw, sh, R * 0.7);
      g.clip();
      const v = (run * (i ? 1.18 : 1)) % s.h;
      for (const o of [-v, s.h - v]) putAt(g, s, 0, -sh / 2 + o, { o: power });
      g.restore();
    });

    // The display: signs changing, each leaving its glow behind for a moment.
    g.save();
    g.translate(CX, y0);
    box(g, -gw / 2, -gh / 2, gw, gh, R);
    g.clip();
    const n = Math.floor((t - FIRST) / EACH),
      sweep =
        t < FIRST
          ? span(t, D * 0.09, FIRST - D * 0.02)
          : n < len
            ? span(t, FIRST + n * EACH, FIRST + (n + 0.94) * EACH)
            : 1,
      ly = lerp(-gh / 2 - F * 0.06, gh / 2 + F * 0.6, sweep);
    slots.forEach((q, i) => {
      if (rv.gone) return;
      const e = nums[i].style,
        // How far down the digit the line has got on the sweep that settles it.
        cut = t < q.from ? 0 : i < n ? 1 : (ly + F / 2) / F;
      if (cut < 1) {
        if (t >= q.next) {
          q.old = q.now;
          for (let j = 0; j < 5 && q.now === q.old; j++)
            q.now = Math.random() < 0.5 ? digits[c.rd(i)] : pick(signs);
          q.since = t;
          q.next = t + D * rnd(0.036, 0.06);
        }
        g.save();
        if (cut > 0) {
          g.beginPath();
          g.rect(q.x - pitch, ly, pitch * 2, gh);
          g.clip();
        }
        const u = span(t, q.since, q.since + D * 0.05);
        putAt(g, q.old, q.x, 0, { o: 0.28 * (1 - u) * power });
        putAt(g, q.now, q.x, 0, { o: (0.72 + 0.28 * (1 - u)) * power });
        g.restore();
      }
      e.visibility = cut > 0 ? "visible" : "hidden";
      e.clipPath =
        cut < 1 ? `inset(-30% -30% ${100 - Math.max(0, cut) * 100}%)` : "none";
      if (cut >= 1 && !q.done) {
        q.done = true;
        for (let j = 0; j < 7; j++)
          sparks.add({
            k: "glint",
            c: "#f2fff2",
            x: CX + q.x + rnd(-0.42, 0.42) * F,
            y: CY + rnd(-0.46, 0.46) * F,
            s: H * rnd(0.01, 0.026),
            a: rnd(0, 0.6),
            life: rnd(220, 480),
          });
      }
    });
    if (sweep < 1 && n < len) putAt(g, line, 0, ly, { o: power });
    g.restore();
    putAt(g, cover, CX, y0);

    // The tube fills, and the groove lights up a part for every digit.
    const done = slots.filter((q) => q.done).length / len,
      fill = span(t, D * 0.1, D * 0.86);
    ring += (done - ring) * (1 - Math.exp(-sec * 13));
    g.save();
    g.translate(CX, y0);
    g.globalCompositeOperation = "screen";
    g.fillStyle = lin(g, 0, tubeY - F * 0.03, 0, tubeY + F * 0.03, [
      [0, "#f6fff0"],
      [0.5, "#a9d9bd"],
      [1, "#4f8a72"],
    ]);
    box(
      g,
      -gw / 2 + F * 0.05,
      tubeY - F * 0.028,
      (gw - F * 0.1) * fill,
      F * 0.056,
      F * 0.028,
    );
    g.fill();
    if (fill > 0 && fill < 1)
      putAt(g, spark, -gw / 2 + F * 0.05 + (gw - F * 0.1) * fill, tubeY, {
        sx: F / 190,
      });
    const N = track.length,
      lit = Math.round(ring * N);
    if (lit > 1) {
      g.beginPath();
      for (let i = 0; i < lit; i++) g.lineTo(...track[i]);
      if (ring > 0.99) g.closePath();
      g.lineCap = g.lineJoin = "round";
      for (const [w, ink] of [
        [T * 0.9, "rgba(170,226,192,.16)"],
        [T * 0.46, "rgba(196,238,208,.3)"],
        [T * 0.15, "rgba(246,255,238,.95)"],
      ]) {
        g.lineWidth = w;
        g.strokeStyle = ink;
        g.stroke();
      }
    }
    // The light that runs round in it, with its tail.
    const head = ((t / D) * 2.5 + ring * 0.6) * N,
      still = 1 - smooth(span(t, D * 0.84, D * 0.94));
    if (still > 0)
      for (let i = 0; i < 34; i++) {
        const [x, y] = track[Math.floor(head - i * 0.9 + N) % N],
          q = 1 - i / 34;
        putAt(g, spark, x, y, {
          sx: (F / 300) * (0.35 + q),
          o: q ** 2 * power * still * (i ? 0.55 : 1),
        });
      }
    g.globalCompositeOperation = "source-over";
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        putAt(g, boss, x * (gw / 2 + T * 0.42), y * (gh / 2 + T * 0.42));
    g.restore();
    sparks.step(dt);
  });
}
