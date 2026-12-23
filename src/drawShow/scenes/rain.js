// Numbers and snowflakes falling in the dark at three depths. The middle of the stage holds
// a flickering number made of small digits; then the rain bends in from above and pours each
// digit full from the bottom up, until it is solid.
import { clamp, flying, pick, rnd, snowflake, TAU } from "../paintKit.js";
import {
  CREAM,
  easeBack,
  layer,
  lerp,
  lin,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const VEIL = "#0e261f";
const GLYPHS = "0123456789*0123456789*+";
const FONT = (s, w = 800) => `${w} ${s}px Manrope, sans-serif`;

/** One falling sign about x, y: a digit, a snowflake (*) or a star (+). */
export function glyph(g, ch, x, y, s, ink) {
  g.fillStyle = g.strokeStyle = ink;
  if (ch === "*") {
    g.lineCap = "round";
    snowflake(g, x, y, s * 0.46);
  } else if (ch === "+") {
    const r = s * 0.44;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4,
        b = a + TAU / 8;
      g.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r);
      g.lineTo(x + Math.sin(b) * r * 0.3, y - Math.cos(b) * r * 0.3);
    }
    g.fill();
  } else {
    g.font = FONT(s);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillText(ch, x, y + s * 0.36);
  }
}

/** The tail of a falling column, its foot at 0, 0, fading upwards. */
const tail = (s, n, k, near, far, strength, blur = 0) =>
  pic(s * 1.4, s * (n + 0.6), s * 0.7, s * (n + 0.1), k, (g) => {
    // Out of focus: only the shadows of signs drawn far off the picture.
    const off = blur ? s * 20 : 0;
    g.shadowColor = near;
    g.shadowBlur = blur * k;
    g.shadowOffsetX = off * k;
    for (let i = 0; i < n; i++) {
      const q = 1 - i / n;
      g.globalAlpha = strength * q ** 1.5;
      glyph(g, pick([...GLYPHS]), -off, -s * (i + 0.5), s * 0.92, near);
    }
    g.shadowColor = "transparent";
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = lin(g, 0, 0, 0, -s * n, [
      [0, "rgba(0,0,0,0)"],
      [0.7, far],
    ]);
    g.fillRect(-s, -s * (n + 1), s * 2, s * (n + 1.5));
  });

/** Places all over the ink of a digit F high, about its middle, from the foot up. */
function inkPoints(ch, F, step) {
  const n = 72,
    cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.font = FONT(n);
  g.textAlign = "center";
  g.fillText(ch, n / 2, n * 0.86);
  const { data } = g.getImageData(0, 0, n, n),
    ink = (x, y) =>
      data[(Math.floor(y * n) * n + Math.floor(x * n)) * 4 + 3] > 150,
    e = 0.028,
    out = [];
  for (let y = 0; y < 1; y += step)
    for (let x = (Math.round(y / step) % 2) * step * 0.5; x < 1; x += step)
      if (ink(x - e, y) && ink(x + e, y) && ink(x, y - e) && ink(x, y + e))
        out.push({
          x: (x - 0.5 + rnd(-0.1, 0.1) * step) * F,
          y: (y - 0.86 + rnd(-0.1, 0.1) * step) * F,
        });
  return out;
}

export async function scene(c) {
  const { W, H, D, len } = c;
  const { root, k, live } = layer(c);
  const F = Math.min(c.fit(W * 0.6), H * 0.31),
    CX = W / 2,
    CY = H * 0.54,
    pitch = F * 0.7;
  const veil = c.el("div", "", root);
  veil.style.cssText = `position:absolute;inset:0;background:${VEIL};opacity:0`;

  // Where a digit's foot stands: DOM and canvas text share the baseline.
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = FONT(F);
  const m = probe.measureText("0"),
    foot = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;

  const sFar = H * 0.02,
    sMid = H * 0.034,
    sNear = H * 0.13;
  const tails = {
    far: Array.from({ length: 6 }, () =>
      tail(sFar, 16, k, "#6fa58c", "rgba(30,82,66,.75)", 0.5),
    ),
    mid: Array.from({ length: 9 }, () =>
      tail(sMid, 15, k, "#dfe3c0", "rgba(74,140,113,.95)", 0.75),
    ),
    near: Array.from({ length: 4 }, () =>
      tail(sNear, 5, 0.3, "#cfe0cc", "rgba(66,124,101,.8)", 0.4, sNear * 0.13),
    ),
  };
  const lit = [..."0123456789*+"].map((ch) =>
    pic(sMid * 1.8, sMid * 1.8, sMid * 0.9, sMid * 0.9, k, (g) => {
      g.shadowColor = "#cdeeda";
      g.shadowBlur = sMid * 0.35 * k;
      glyph(g, ch, 0, 0, sMid * 0.96, "#fffaea");
    }),
  );
  // The small digits that fill the number: cream while they fall and lie, green as a ghost.
  const sBit = F * 0.098,
    bits = [..."0123456789*"].map((ch) =>
      pic(sBit * 1.3, sBit * 1.3, sBit * 0.65, sBit * 0.65, k * 1.2, (g) =>
        glyph(g, ch, 0, 0, sBit, CREAM),
      ),
    );
  const step = 0.066;
  const ghost = [..."0123456789"].map((ch) =>
    pic(F * 0.9, F, F * 0.45, F * 0.86, k, (g) => {
      for (const p of inkPoints(ch, F, step)) {
        g.globalAlpha = rnd(0.45, 1);
        glyph(g, pick([..."0123456789*"]), p.x, p.y, sBit * 0.9, "#86b99f");
      }
    }),
  );
  const flakes = [0.35, 1].map((q) =>
    pic(H * 0.05, H * 0.05, H * 0.025, H * 0.025, k * q, (g) => {
      g.strokeStyle = "#e4f1ea";
      g.lineCap = "round";
      snowflake(g, 0, 0, H * 0.02);
    }),
  );
  // Quiet behind the number, so that the rain passes it by.
  const RW = pitch * len * 0.5 + F * 0.75,
    RH = F * 0.95;
  const calm = pic(RW * 2, RH * 2, RW, RH, 0.4, (g) => {
    g.scale(1, RH / RW);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, RW, [
      [0, "rgba(9,27,21,.96)"],
      [0.55, "rgba(10,29,23,.86)"],
      [1, "rgba(14,38,31,0)"],
    ]);
    g.fillRect(-RW, -RW, RW * 2, RW * 2);
  });
  const crest = pic(F, F * 0.2, F * 0.5, F * 0.1, 1, (g) => {
    g.scale(1, 0.2);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, F * 0.5, [
      [0, "rgba(236,255,242,.75)"],
      [0.5, "rgba(190,232,208,.25)"],
      [1, "rgba(190,232,208,0)"],
    ]);
    g.fillRect(-F, -F, F * 2, F * 2);
  });

  const column = (kind, s, x, v, wide) => ({
    kind,
    s,
    x,
    v: H * v,
    pic: pick(tails[kind]),
    long: wide * s,
    id: Math.floor(rnd(0, 99)),
  });
  const farN = Math.round(W / (sFar * 1.7)),
    midN = Math.round(W / (sMid * 1.28));
  const drops = [
    ...Array.from({ length: farN }, (_, i) => ({
      ...column("far", sFar, ((i + 0.5) * W) / farN, rnd(0.35, 0.6), 16),
      y: rnd(-0.2, 1.3) * H,
    })),
    ...Array.from({ length: midN }, (_, i) => ({
      ...column("mid", sMid, ((i + 0.5) * W) / midN, rnd(0.75, 1.5), 15),
      y: rnd(-0.75, 0.3) * H,
    })),
  ];
  const nears = Array.from({ length: 5 }, (_, i) => ({
    ...column(
      "near",
      sNear,
      W * (i % 2 ? rnd(0.82, 1) : rnd(0, 0.18)),
      rnd(1.7, 2.3),
      5,
    ),
    y: rnd(-1.6, 0.2) * H - i * H * 0.4,
  }));
  const snow = Array.from({ length: 46 }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    z: rnd(0.25, 1),
    a: rnd(0, TAU),
    va: rnd(-1.4, 1.4),
  }));

  const slots = c.digits.map((ch, i) => {
    const lock = D * (0.45 + (0.37 * (i + 1)) / len),
      x = CX + (i - (len - 1) / 2) * pitch,
      pts = inkPoints(ch, F, step),
      top = Math.min(...pts.map((p) => p.y));
    return {
      ch,
      lock,
      x,
      // Every small digit has its own time to land: the foot first, the top last.
      pour: pts.map((p) => {
        const up = p.y / top;
        return {
          up,
          x: x + p.x,
          y: CY + foot + p.y,
          from: x + (p.x / F) * pitch * 2.6 + rnd(-0.5, 0.5) * pitch,
          at: lock - D * (0.045 + 0.13 * (1 - up)) + rnd(-0.012, 0.012) * D,
          fly: D * rnd(0.17, 0.24),
          bit: pick(bits),
          a: rnd(-0.5, 0.5),
        };
      }),
      show: +c.rd(i),
      was: 0,
      next: D * (0.1 + 0.02 * i),
      since: 0,
      burst: false,
    };
  });
  const back = live();
  const nums = slots.map((q) => {
    const e = c.el("div", "", root, q.ch);
    e.style.cssText = `position:absolute;left:${q.x}px;top:${CY}px;translate:-50% -50%;font:${FONT(F)};line-height:1;color:${CREAM};text-shadow:0 0 .16em #a9dcc066,0 .03em .07em #04100cdd;visibility:hidden`;
    return e;
  });
  c.final(nums);
  // Once the reveal has the number the rain goes on a while round it.
  const rv = (nums[0].rv = { gone: false });
  const front = live(),
    // What splashes off a digit as it fills stays behind it.
    sparks = flying(back.g, H);

  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    const out = 1 - smooth(span(t, D, D + (rv.gone ? 820 : 300)));
    veil.style.opacity = smooth(span(t, 0, D * 0.15)) * out;
    const pace = lerp(1, 0.28, smooth(span(t, D * 0.78, D))),
      wet = smooth(span(t, 0, D * 0.14)) * out;
    g.globalAlpha = wet;
    for (const p of snow) {
      p.y += H * (0.08 + 0.3 * p.z) * pace * sec;
      p.a += p.va * sec;
      if (p.y > H * 1.04) p.y = -H * 0.04;
      putAt(g, flakes[p.z > 0.6 ? 1 : 0], p.x + Math.sin(p.a) * H * 0.02, p.y, {
        a: p.a,
        sx: 0.3 + 0.7 * p.z,
        o: 0.16 + 0.36 * p.z,
      });
    }
    const fallOn = (q, h) => {
      q.y += q.v * pace * sec;
      if (q.y - q.long > H) {
        q.y = -rnd(0, 0.35) * H;
        q.pic = pick(tails[q.kind]);
      }
      putAt(h, q.pic, q.x, q.y);
    };
    for (const q of drops) {
      fallOn(q, g);
      // The head of a column is lit, and never the same sign for long.
      if (q.kind === "mid")
        putAt(
          g,
          lit[(q.id * 7 + Math.floor(t / 95 + q.id / 9) * 5) % lit.length],
          q.x,
          q.y + sMid * 0.42,
        );
    }
    putAt(g, calm, CX, CY + F * 0.02, { o: smooth(span(t, 0, D * 0.2)) });

    for (const [i, q] of slots.entries()) {
      const start = q.lock - D * 0.2,
        gone = 1 - smooth(span(t, start, start + D * 0.09));
      if (t > q.next && t < start) {
        q.was = q.show;
        for (let n = 0; n < 6 && q.show === q.was; n++) q.show = +c.rd(i);
        q.since = t;
        q.next = t + D * rnd(0.05, 0.075);
      }
      if (gone > 0) {
        const s = clamp((t - q.since) / (D * 0.035), 0, 1);
        putAt(g, ghost[q.was], q.x, CY + foot, { o: gone * (1 - s) * 0.75 });
        putAt(g, ghost[q.show], q.x, CY + foot, {
          sx: 0.96 + 0.04 * s,
          o: gone * s * 0.75,
        });
      }
      // Solid from the foot up, close behind the small digits that lie there.
      const full = span(t, q.lock - D * 0.13, q.lock);
      if (t < q.lock)
        for (const p of q.pour) {
          const u = (t - p.at + p.fly) / p.fly;
          if (u < 0 || p.up < full - 0.08) continue;
          if (u >= 1) {
            const land = easeBack(clamp((t - p.at) / (D * 0.04), 0, 1));
            putAt(g, p.bit, p.x, p.y, { a: p.a * (1 - land), o: 1 });
            continue;
          }
          for (let j = 3; j >= 0; j--) {
            const v = Math.max(0, u - j * 0.045),
              fall = v ** 1.5;
            const y = lerp(-H * 0.08, p.y, fall);
            putAt(g, p.bit, lerp(p.from, p.x, smooth(v)), y, {
              a: p.a,
              sx: lerp(1.5, 1, v),
              // Dim until past the question at the top.
              o:
                [1, 0.4, 0.2, 0.09][j] *
                lerp(0.2, 1, span(y, H * 0.1, H * 0.24)),
            });
          }
        }
      if (rv.gone) continue;
      const e = nums[i].style;
      e.visibility = full > 0 ? "visible" : "hidden";
      // The ink of a digit lies between .15 and .87 of its box.
      e.clipPath = full < 1 ? `inset(${87 - 74 * full}% -20% -20%)` : "none";
      if (full > 0 && full < 1)
        putAt(f, crest, q.x, CY + F * (0.37 - 0.74 * full), {
          o: Math.sin(Math.PI * full) * 0.8,
        });
      if (full === 1 && !q.burst) {
        q.burst = true;
        for (let j = 0; j < 14; j++) {
          const a = rnd(-Math.PI, 0),
            v = H * rnd(0.5, 1.15);
          sparks.add({
            k: j % 3 ? "flake" : "glint",
            c: "#f3fbf2",
            x: q.x + rnd(-0.3, 0.3) * F,
            y: CY + rnd(-0.38, 0.1) * F,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            s: H * rnd(0.005, 0.011),
            va: rnd(-3, 3),
            a: rnd(0, 1),
            fall: H * 0.5,
            life: rnd(380, 720),
          });
        }
      }
    }
    sparks.step(dt);
    f.globalAlpha = wet;
    for (const q of nears) fallOn(q, f);
  });
}
