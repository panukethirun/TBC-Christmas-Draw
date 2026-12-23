// The maths paper: a pencil works on it by itself. It underlines the question, strikes out
// two wrong answers, fills in the letter of the right one and rings it; that answer then
// comes off the paper and forward, since it is the winning number.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  grain,
  INK,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";
import { fonts, paper, twig } from "./paperArt.js";

const THAI = '"Noto Sans Thai", sans-serif';
const SCRIPT = '"Dancing Script", cursive';
const TITLE = "แบบทดสอบคณิตศาสตร์";
const QUIZ = "Christmas Quiz";
const TIP = "เลือกคำตอบที่ถูกต้องเพียงข้อเดียว";
const ri = (a, b) => Math.floor(rnd(a, b + 1));

/** A sum whose answer is n: mostly a × b ± r, so it reads like a real maths question. */
function examQuestion(n) {
  const forms = [];
  if (n >= 12) {
    const a = ri(3, 9),
      b = Math.floor(n / a),
      r = n - a * b,
      b2 = Math.ceil(n / a),
      r2 = a * b2 - n;
    if (b >= 2) forms.push(r ? `${a} × ${b} + ${r}` : `${a} × ${b}`);
    if (r2 && b2 >= 2) forms.push(`${a} × ${b2} − ${r2}`);
  }
  if (!forms.length && n >= 2) {
    const a = ri(1, n - 1);
    forms.push(`${a} + ${n - a}`);
  }
  if (!forms.length || Math.random() < 0.15) {
    const s = ri(2, 30);
    forms.push(`${n + s} − ${s}`);
  }
  return pick(forms);
}
/** The answer and three near misses, each a number that could be drawn where possible. */
function examChoices(n, max, len) {
  const rev = Number(String(n).split("").reverse().join("")),
    near = [1, -1, 10, -10, 9, -9, 2, -2, 11, -11].map((d) => n + d),
    cand = mixUp([rev, ...near]),
    out = new Set([n]);
  for (const lim of [Math.max(max, 1), 10 ** len - 1])
    for (const v of cand) if (out.size < 4 && v >= 1 && v <= lim) out.add(v);
  for (let v = 1; out.size < 4; v++) out.add(v);
  return mixUp([...out]);
}

/** A closed, torn-looking outline round 0, 0; the same each time for one set of nicks. */
const torn = (rx, ry, nicks, grow) =>
  nicks.map((q, i) => {
    const a = (i / nicks.length) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      e = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
    return [e(c) * (rx + grow + q), e(s) * (ry + grow + q)];
  });

/** The pencil, its point at 0, 0 and standing up from it; w across. */
const paintPencil = (w, len, k) =>
  pic(w * 3, len + w * 2, w * 1.5, len + w, k, (g) => {
    const cone = w * 2.1,
      top = -len;
    // Six sides: three of them seen, each with its own light.
    g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [
      [0, "#27594a"],
      [0.24, "#3f7d69"],
      [0.25, "#7fb09c"],
      [0.32, "#4a8a75"],
      [0.7, "#2c6552"],
      [0.72, "#1b4336"],
      [1, "#0f2b22"],
    ]);
    g.fillRect(-w / 2, top + w * 2, w, len - cone - w * 2 + 1);
    g.fillStyle = "#c9ab6bcc";
    g.fillRect(-w / 2, top + w * 2.5, w, w * 0.12);
    g.fillRect(-w / 2, top + w * 2.75, w, w * 0.06);
    // Bare wood, scalloped where the paint was cut away.
    g.beginPath();
    g.moveTo(-w / 2, -cone);
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + (w * i) / 3;
      g.quadraticCurveTo(x + w / 6, -cone - w * 0.42, x + w / 3, -cone);
    }
    g.lineTo(0, 0);
    g.closePath();
    g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [
      [0, "#d9b98a"],
      [0.35, "#f2dfbd"],
      [1, "#a07b4c"],
    ]);
    g.fill();
    poly(g, [
      [-w * 0.15, -cone * 0.3],
      [w * 0.15, -cone * 0.3],
      [w * 0.03, 0],
      [-w * 0.03, 0],
    ]);
    g.fillStyle = lin(g, -w * 0.15, 0, w * 0.15, 0, [
      [0, "#55595c"],
      [0.4, "#8d9296"],
      [1, "#1f2123"],
    ]);
    g.fill();
    // The ferrule and the rubber.
    g.fillStyle = lin(g, -w * 0.53, 0, w * 0.53, 0, BRASS);
    g.fillRect(-w * 0.53, top + w * 0.8, w * 1.06, w * 1.25);
    g.fillStyle = "#4b351266";
    for (const y of [1, 1.18, 1.62, 1.8])
      g.fillRect(-w * 0.53, top + w * y, w * 1.06, w * 0.07);
    box(g, -w * 0.47, top, w * 0.94, w * 0.86, [w * 0.3, w * 0.3, 0, 0]);
    g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [
      [0, "#a7777a"],
      [0.35, "#d3aaa9"],
      [1, "#6f4347"],
    ]);
    g.fill();
  });

/** A clip of brass wire over the top edge. */
function clip(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.rotate(0.05);
  const wire = () => {
    g.beginPath();
    g.moveTo(-s * 0.16, s * 0.62);
    g.lineTo(-s * 0.16, -s * 0.3);
    g.arc(0.02 * s, -s * 0.3, s * 0.18, Math.PI, 0);
    g.lineTo(s * 0.2, s * 0.86);
    g.arc(-s * 0.03, s * 0.86, s * 0.23, 0, Math.PI);
    g.lineTo(-s * 0.26, -s * 0.05);
  };
  g.lineCap = "round";
  g.save();
  g.translate(s * 0.04, s * 0.05);
  g.strokeStyle = "#3a2a1455";
  g.lineWidth = s * 0.08;
  wire();
  g.stroke();
  g.restore();
  g.strokeStyle = "#7a5a26";
  g.lineWidth = s * 0.075;
  wire();
  g.stroke();
  g.strokeStyle = "#ecd9a6";
  g.lineWidth = s * 0.025;
  wire();
  g.stroke();
  g.restore();
}

export async function scene(c) {
  const { W, H, D } = c;
  await fonts(c, [
    [`600 20px ${THAI}`, TITLE + TIP],
    [`600 20px ${SCRIPT}`, QUIZ],
    ["800 20px Manrope", "0123456789"],
  ]);
  const { root, k, live } = layer(c);
  const top = Math.max(H * 0.155, 104),
    PH = Math.min(H * 0.95 - top, (W * 0.64) / 1.42),
    PW = PH * 1.42,
    u = PH / 100,
    CX = W / 2,
    CY = top + (H * 0.95 - top) / 2,
    X0 = CX - PW / 2,
    Y0 = CY - PH / 2;

  const n = Number(c.text),
    // The highest number there is, near enough: the biggest of many that could be drawn.
    max = Math.max(n, ...Array.from({ length: 60 }, () => Number(c.label()))),
    choices = examChoices(n, max, c.len),
    ans = choices.indexOf(n),
    size = Math.min(u * 18.5, c.fit(PW * 0.38)),
    em = c.len * 0.62 * size,
    rx = em / 2 + u * 4.6,
    ry = u * 10.6,
    cells = choices.map((v, i) => {
      const x = i % 2 ? PW * 0.535 : PW * 0.085,
        y = i < 2 ? u * 56 : u * 82;
      return { bx: x + u * 4.6, x: x + u * 11 + rx, y };
    });

  const pad = u * 8;
  const leaf = (light, dark, shade, print) =>
    pic(PW + pad * 2, PH + pad * 2, pad, pad, k, (g) => {
      g.save();
      g.shadowColor = `rgba(2,16,12,${shade})`;
      g.shadowBlur = u * 3.4 * k;
      g.shadowOffsetY = u * 1.2 * k;
      g.fillStyle = dark;
      box(g, 0, 0, PW, PH, u * 0.6);
      g.fill();
      g.restore();
      box(g, 0, 0, PW, PH, u * 0.6);
      paper(g, 0, 0, PW, PH, light, dark);
      print?.(g);
    });
  const under = leaf("#ede3ca", "#d3c6a4", 0.6);
  // The paper with its print. The pencil's marks go straight onto it.
  let asked = 0;
  const page = leaf("#fdf9ee", "#f0e6cf", 0.4, (g) => {
    g.strokeStyle = "#7f9fa830";
    g.lineWidth = 1;
    g.beginPath();
    for (let y = u * 20; y < PH - u * 3; y += u * 6.2) {
      g.moveTo(u * 2, y);
      g.lineTo(PW - u * 2, y);
    }
    g.stroke();
    g.fillStyle = "#8c3b4345";
    g.fillRect(PW * 0.055, u * 2, 1.4, PH - u * 4);
    // The heading.
    g.textBaseline = "alphabetic";
    g.fillStyle = INK;
    g.font = `600 ${u * 6}px ${THAI}`;
    g.fillText(TITLE, PW * 0.085, u * 11);
    g.textAlign = "right";
    g.fillStyle = "#8a6a30";
    g.font = `600 ${u * 7.6}px ${SCRIPT}`;
    g.fillText(QUIZ, PW * 0.915, u * 11.2);
    g.textAlign = "left";
    g.fillStyle = "#b08c49";
    g.fillRect(PW * 0.085, u * 15, PW * 0.83, u * 0.35);
    g.fillRect(PW * 0.085, u * 15.9, PW * 0.83, u * 0.15);
    for (const s of [-1, 1]) twig(g, PW / 2, u * 15.5, u * 6 * s, 0);
    berry(g, PW / 2, u * 15.4, u * 0.9);
    berry(g, PW / 2 + u * 1.3, u * 16.3, u * 0.75);
    g.fillStyle = "#7a5f33";
    g.font = `600 ${u * 4.6}px ${THAI}`;
    g.fillText("ข้อ 1.", PW * 0.085, u * 32);
    g.fillText(TIP, PW * 0.085, u * 42.5);
    g.fillStyle = INK;
    const ask = `${examQuestion(n)} = ?`,
      room = PW * 0.72;
    g.font = `800 ${u * 14}px Manrope`;
    const fit = Math.min(1, room / g.measureText(ask).width);
    g.font = `800 ${u * 14 * fit}px Manrope`;
    g.fillText(ask, PW * 0.185, u * 33);
    asked = g.measureText(ask).width;
    // The answers.
    g.textAlign = "center";
    choices.forEach((v, i) => {
      const q = cells[i];
      g.strokeStyle = "#5a4326";
      g.lineWidth = u * 0.36;
      disc(g, q.bx, q.y, u * 4.1);
      g.stroke();
      g.fillStyle = "#5a4326";
      g.font = `800 ${u * 4.4}px Manrope`;
      g.fillText("ABCD"[i], q.bx, q.y + u * 1.65);
      if (i === ans) return;
      g.fillStyle = INK;
      g.font = `800 ${size}px Manrope`;
      g.letterSpacing = `${size * 0.015}px`;
      g.fillText(String(v).padStart(c.len, "0"), q.x, q.y + size * 0.36);
      g.letterSpacing = "0px";
    });
    clip(g, PW * 0.2, -u * 0.4, u * 7);
    grain(g, 0, 0, PW, PH, 500, "#6a543022", "#ffffff30");
  });

  const len = u * 60,
    wide = u * 4.2,
    pencil = paintPencil(wide, len, k),
    shade = pic(
      wide * 3,
      len + wide * 2,
      wide * 1.5,
      len + wide,
      k * 0.5,
      (g) => {
        put(g, pencil, 0, 0);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = "rgba(38,28,12,.34)";
        g.fillRect(-wide * 1.5, -len - wide, wide * 3, len + wide * 2);
      },
    );

  // The answer comes off the paper as a torn slip with the ring on it.
  const Z = Math.min(1.7, c.fit(PW * 0.86) / size),
    nicks = Array.from({ length: 90 }, () => rnd(0, u * 0.55)),
    fibre = nicks.map((q) => q + rnd(u * 0.25, u * 0.75));
  const from = cells[ans],
    toX = PW / 2,
    toY = PH * 0.6;
  let slip = null;
  const slipShade = pic(rx * 3, ry * 3.4, rx * 1.5, ry * 1.7, k * 0.5, (g) => {
    g.shadowColor = "rgba(40,28,8,.6)";
    g.shadowBlur = u * 3 * k * 0.5;
    g.shadowOffsetY = 3000;
    g.translate(0, -3000 / (k * 0.5));
    poly(g, torn(rx, ry, nicks, 0));
    g.fill();
  });
  const tearOut = () => {
    slip = pic(
      rx * 2 + u * 6,
      ry * 2 + u * 6,
      rx + u * 3,
      ry + u * 3,
      k,
      (g) => {
        poly(g, torn(rx, ry, fibre, 0));
        g.fillStyle = "#fffdf6";
        g.fill();
        poly(g, torn(rx, ry, nicks, 0));
        g.clip();
        put(g, page, -from.x, -from.y);
      },
    );
    rv.slip = slip;
    const g = page.g;
    g.save();
    g.translate(from.x, from.y);
    poly(g, torn(rx, ry, fibre, 0));
    g.strokeStyle = "#fffdf6";
    g.lineWidth = u * 0.7;
    g.stroke();
    g.globalCompositeOperation = "destination-out";
    g.fill();
    // Behind the edge of the hole, its shadow on the sheet below.
    g.globalCompositeOperation = "destination-over";
    g.shadowColor = "rgba(50,34,10,.75)";
    g.shadowBlur = u * 1.8 * k;
    g.shadowOffsetX = u * 0.6 * k;
    g.shadowOffsetY = u * 0.9 * k;
    g.strokeStyle = "rgba(90,66,28,.5)";
    g.stroke();
    g.restore();
  };

  const back = live(),
    num = number(
      c,
      root,
      X0 + toX,
      Y0 + toY,
      size * Z,
      `color:${INK};text-shadow:none`,
    );
  c.final(num);
  // What examReveal.js goes on with: the slip, drawn about its middle at Z times its size.
  // Once it has that (gone) the two sheets swing off their clip and fall.
  const rv = { Z, fs: size * Z, u, rx, ry, slipShade, gone: false };
  num.rv = rv;
  let left = 0;
  const front = live();

  // What the pencil does: [start, end, where its point is at q].
  const wrong = mixUp([0, 1, 2, 3].filter((i) => i !== ans)).slice(0, 2),
    strike = (i) => {
      const q = cells[i],
        up = rnd(-1, 1) * u * 2;
      return (s) => [
        q.x + (s - 0.5) * (em + u * 5),
        q.y + up * (1 - 2 * s) + Math.sin(s * 7) * u * 0.5,
      ];
    };
  const acts = [
    [
      0.2,
      0.27,
      (s) => [
        PW * 0.185 + s * asked,
        u * 36.6 + Math.sin(s * 9) * u * 0.35 - s * u * 0.5,
      ],
    ],
    [0.33, 0.38, strike(wrong[0])],
    [0.43, 0.48, strike(wrong[1])],
    [
      0.54,
      0.61,
      // To and fro inside the circle until it is full.
      (s) => {
        const y = (s * 2 - 1) * 0.86,
          x = Math.sqrt(1 - y * y) * 0.9 * Math.sin(s * 44);
        return [from.bx + (x + y * 0.12) * u * 3.8, from.y + y * u * 3.8];
      },
    ],
    [
      0.65,
      0.74,
      (s) => {
        const a = -2.3 + s * TAU * 1.08,
          e = 0.99 - 0.05 * Math.sin(s * Math.PI) - 0.03 * s,
          // Fuller than an ellipse, so it clears the figures.
          full = (v) => Math.sign(v) * Math.abs(v) ** 0.8;
        return [
          from.x + full(Math.cos(a)) * rx * e,
          from.y + full(Math.sin(a)) * ry * e * 0.95,
        ];
      },
    ],
  ];
  const way = [
    { p: 0.08, x: PW * 1.3, y: PH * 1.2, lift: 1 },
    ...acts.flatMap(([a, b, at]) => [
      { p: a, x: at(0)[0], y: at(0)[1], lift: 0 },
      { p: b, x: at(1)[0], y: at(1)[1], lift: 0 },
    ]),
    { p: 0.9, x: PW * 1.32, y: PH * 1.1, lift: 1 },
  ];
  /** Graphite along act i from s0 to s1: a few grainy lines side by side. */
  const draw = (at, s0, s1) => {
    const g = page.g,
      n = 150;
    g.save();
    g.lineCap = "round";
    for (let i = Math.round(s0 * n); i < Math.round(s1 * n); i++) {
      const [x0, y0] = at(i / n),
        [x1, y1] = at((i + 1) / n);
      for (let j = 0; j < 3; j++) {
        const dx = rnd(-0.16, 0.16) * u,
          dy = rnd(-0.16, 0.16) * u;
        g.strokeStyle = `rgba(52,54,58,${rnd(0.3, 0.72)})`;
        g.lineWidth = u * rnd(0.14, 0.42);
        g.beginPath();
        g.moveTo(x0 + dx, y0 + dy);
        g.lineTo(x1 + dx, y1 + dy);
        g.stroke();
      }
    }
    g.restore();
  };
  const done = acts.map(() => 0);

  await play(c, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g,
      p = t / D;
    acts.forEach(([a, b, at], i) => {
      const s = easeInOut(span(p, a, b));
      if (s > done[i]) draw(at, done[i], s);
      done[i] = s;
    });
    if (p >= 0.75 && !slip) tearOut();

    // The paper slides up and swings straight; the sheet under it a little later.
    const come = easeBack(span(p, 0, 0.17)),
      late = easeOut(span(p, 0.02, 0.2)),
      lean = (1 - come) * 0.13,
      dy = (1 - come) * H * 0.55;
    if (rv.gone) {
      const since = t - (left ||= t);
      // They hang from the upper left corner a moment, then drop.
      [under, page].forEach((s, i) => {
        const q = span(since, i ? 0 : 90, i ? 690 : 800),
          hang = Math.sin(Math.min(1, q * 2.2) * 1.5) * 0.16,
          drop = Math.max(0, q - 0.12) ** 2 * 1.3;
        g.save();
        g.translate(
          X0 + PW * 0.18 + drop * H * (i ? -0.5 : 0.35),
          Y0 + drop * H * 1.75,
        );
        g.rotate(
          hang * (i ? 1 : 0.55) + drop * (i ? 0.55 : -0.3) + (i ? 0 : 0.02),
        );
        put(g, s, -PW * 0.18, 0);
        if (i) {
          g.fillStyle = `rgba(52,42,20,${0.16 * (1 - q)})`;
          box(g, -PW * 0.18, 0, PW, PH, u * 0.6);
          g.fill();
        }
        g.restore();
      });
      return;
    }
    const lay = (s, x, y, a) => {
      g.save();
      g.translate(CX + x, CY + y);
      g.rotate(a);
      put(g, s, -PW / 2, -PH / 2);
      g.restore();
    };
    lay(under, 0, (1 - late) * H * 0.7, 0.02 + (1 - late) * 0.2);
    lay(page, 0, dy, lean);

    // Off with the slip: up, a little turn, and forward over the page.
    const go = span(p, 0.75, 0.885),
      q = go < 1 ? easeInOut(go) : 1,
      z = lerp(1, Z, go < 1 ? q + 0.16 * Math.sin(Math.PI * go) * go : 1),
      x = lerp(from.x, toX, q),
      y = lerp(from.y, toY, q) - Math.sin(Math.PI * q) * u * 9,
      turn = Math.sin(Math.PI * q) * (from.x < toX ? 0.07 : -0.07);
    if (slip) {
      const veil = smooth(go);
      g.fillStyle = `rgba(52,42,20,${0.16 * veil})`;
      box(g, X0, Y0, PW, PH, u * 0.6);
      g.fill();
      putAt(g, slipShade, X0 + x + u * 2.4 * q, Y0 + y + u * 3.4 * q, {
        a: turn,
        sx: z * (1 + 0.02 * q),
        o: 0.9 * veil,
      });
      putAt(g, slip, X0 + x, Y0 + y, { a: turn, sx: z });
    }
    // The number keeps to its place on the paper, then to the slip.
    const cos = Math.cos(lean),
      sin = Math.sin(lean),
      rxx = x - PW / 2,
      ryy = y - PH / 2,
      nx = slip ? x : PW / 2 + rxx * cos - ryy * sin,
      ny = slip ? y : PH / 2 + rxx * sin + ryy * cos + dy;
    num.style.transform =
      go === 1
        ? "none"
        : `translate(${nx - toX}px,${ny - toY}px) rotate(${slip ? turn : lean}rad) scale(${z / Z})`;

    // The pencil goes from one thing to the next in low arcs.
    let i = way.findIndex((v) => v.p > p);
    if (i < 0) return;
    i = Math.max(1, i);
    const a = way[i - 1],
      b = way[i],
      s = easeInOut(span(p, a.p, b.p)),
      act = acts.find(([m, n]) => p >= m && p <= n);
    let px = lerp(a.x, b.x, s),
      py = lerp(a.y, b.y, s),
      up = lerp(a.lift, b.lift, s) + (act ? 0 : 0.3 * Math.sin(Math.PI * s));
    if (act) [px, py] = act[2](easeInOut(span(p, act[0], act[1])));
    const tilt =
        0.6 + (px / PW - 0.5) * 0.22 + (act ? Math.sin(t / 22) * 0.012 : 0),
      show = clamp(p < 0.5 ? (p - 0.08) / 0.05 : (0.9 - p) / 0.05, 0, 1);
    putAt(f, shade, X0 + px + up * u * 5, Y0 + py + up * u * 9 + u * 0.3, {
      a: tilt + 0.16,
      sx: 1,
      o: show,
    });
    putAt(f, pencil, X0 + px, Y0 + py - up * u * 7, {
      a: tilt,
      sx: 1 + up * 0.08,
      o: show,
    });
  });
}
