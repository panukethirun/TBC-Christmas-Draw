// @ts-nocheck -- ported verbatim from mockups/draw-animations.html; typed through engine.d.ts.
import { sparkPortal } from "./sparkPortal.js";
import { GIFT_WRAP, lantern, PL_SCENES, scatterBalloons } from "./sharedArt.js";
/* Presentation draw animations: the draw animations, the zoom of the bare number, the card forming in the band colour and
   the celebration. Rules: no casino imagery, number first then colour, each phase <= 2 s. */
let fx = null;
let runId = 0;
// What the last draw ended on: its run, whether it finished in time, and the element
// (or canvas area) showing the final number, so the result card can take its place.
let lastRun = null;
let handoff = null;
let maxNumber = 999;
const rand = (a, b) => a + Math.random() * (b - a),
  ri = (a, b) => Math.floor(rand(a, b + 1));
const pad = (n) => String(n).padStart(3, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3),
  easeInOut = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= animation context ================= */
function makeCtx(text, band, D) {
  const my = ++runId;
  // Each run draws into its own stage, so code from a cancelled run that is still
  // finishing (after an await) cannot add pieces to the next draw.
  const root = fx;
  const W = root.clientWidth,
    H = root.clientHeight;
  const digits = [...text],
    len = digits.length;
  const fs = clamp(0.2 * W, 64, 230) * Math.min(1, 3 / len),
    SH = H * 0.76;
  const alive = () => my === runId;
  const c = {
    root,
    W,
    H,
    SH,
    D,
    text,
    digits,
    len,
    fs,
    band,
    alive,
    // A rolling digit for slot i: digit i of a number that could really be drawn, so no
    // 357 when the last wristband is 120. Not tied to the real number, which would hint at it.
    rd: (i) => (i == null ? String(ri(0, 9)) : c.label()[i]),
    label: () =>
      String(ri(1, Math.max(1, maxNumber)))
        .padStart(3, "0")
        .slice(-len)
        .padStart(len, "0"),
    fit: (maxW) => Math.min(fs, maxW / (len * 0.66 + 0.72)),
    // Names what shows the final number at the end: an element, a list of elements
    // (one per digit), or { rect: {x, y, w, h} in the stage, el } for a canvas drawing.
    final(target) {
      if (alive()) handoff = { run: my, target };
      return target;
    },
    wait: (ms) =>
      new Promise((res, rej) =>
        setTimeout(() => (alive() ? res() : rej("abort")), ms),
      ),
    at: (ms, fn) => setTimeout(() => alive() && fn(), ms),
    stops: (a, b) => digits.map((_, i) => D * (a + ((b - a) * (i + 1)) / len)),
    el(tag, cls, parent, html) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      (parent || root).append(e);
      return e;
    },
    center() {
      return c.el("div", "fx-c");
    },
    card(parent, size) {
      // The number on its own, as part of the scene: no card frame, so nothing looks
      // like the result card before the card forms around the number.
      const e = c.el("div", "card bare", parent, text);
      e.style.fontSize = size + "px";
      return e;
    },
    canvas(parent, w = W, h = H) {
      const cv = c.el("canvas", "", parent);
      const dpr = devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.cssText += `position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
      const g = cv.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cv, g };
    },
    loop(fn) {
      return new Promise((res, rej) => {
        const t0 = performance.now();
        let last = t0;
        const step = (now) => {
          if (!alive()) return rej("abort");
          const r = fn(now - t0, Math.min(50, now - last));
          last = now;
          if (r === false) return res();
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    rel(e) {
      const a = e.getBoundingClientRect(),
        b = root.getBoundingClientRect();
      return {
        x: a.left - b.left + a.width / 2,
        y: a.top - b.top + a.height / 2,
        w: a.width,
        h: a.height,
      };
    },
  };
  return c;
}
const A = [];
const def = (id, name, desc, run) => A.push({ id, name, desc, run });

/* ===== 2. Split-flap board ===== */
function makeFlap(parent) {
  const el = document.createElement("div");
  el.className = "flap";
  el.innerHTML =
    '<div class="h t s"><span></span></div><div class="h b s"><span></span></div><div class="h t f"><span></span></div><div class="h b f"><span></span></div>';
  parent.append(el);
  const [ts, bs, tf, bf] = el.querySelectorAll("span");
  let cur = "";
  return {
    el,
    async flip(to, dur) {
      ts.textContent = to;
      bs.textContent = cur;
      tf.textContent = cur;
      bf.textContent = to;
      const a = tf.parentNode.animate(
        [{ transform: "rotateX(0)" }, { transform: "rotateX(-90deg)" }],
        { duration: dur / 2, easing: "ease-in", fill: "forwards" },
      );
      await a.finished;
      const b = bf.parentNode.animate(
        [{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }],
        { duration: dur / 2, easing: "ease-out", fill: "forwards" },
      );
      await b.finished;
      bs.textContent = to;
      tf.textContent = to;
      a.cancel();
      b.cancel();
      cur = to;
    },
  };
}
def(
  "flap",
  "ป้ายสนามบิน",
  "ตัวเลขพลิกแผ่นแบบป้ายบอกเที่ยวบิน (split-flap) แล้วล็อกทีละหลัก",
  async (c) => {
    const b = c.el("div", "flap-board", c.center());
    b.style.fontSize = c.fit(c.W * 0.62) + "px";
    c.el(
      "div",
      "flap-head",
      b,
      "<span>CHRISTMAS GIFT</span><span>✦ NEXT ✦</span>",
    );
    const row = c.el("div", "flap-row", b);
    c.final(row);
    const tiles = c.digits.map(() => makeFlap(row));
    const stops = c.stops(0.35, 0.97);
    await Promise.all(
      tiles.map(async (t, i) => {
        const t0 = performance.now();
        while (performance.now() - t0 < stops[i] - 150) {
          if (!c.alive()) throw "abort";
          await t.flip(c.rd(i), 70);
        }
        await t.flip(c.digits[i], 150);
        t.el.classList.add("locked");
        t.el.classList.add("locked-flash");
      }),
    );
  },
);

/* ===== 3. Odometer ===== */
def(
  "odometer",
  "มิเตอร์หมุน",
  "ตัวเลขหมุนต่อเนื่องแบบมิเตอร์เครื่องกล หลักขวาหมุนเร็วสุด แล้วหยุดพร้อมกัน",
  async (c) => {
    const o = c.el("div", "odo", c.center());
    o.style.fontSize = c.fit(c.W * 0.6) + "px";
    c.digits.forEach((d, i) => {
      const col = c.el("div", "odo-col", o),
        s = c.el("div", "odo-strip", col);
      const loops = 2 + (c.len - 1 - i) * 2 + Math.round(c.D / 1500);
      let h = "";
      for (let k = 0; k < loops * 10 + 10; k++) h += `<b>${k % 10}</b>`;
      s.innerHTML = h;
      s.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(${-(loops * 10 + +d) * 1.2}em)` },
        ],
        {
          duration: c.D * 0.95,
          easing: "cubic-bezier(.55,0,.12,1)",
          fill: "forwards",
        },
      );
    });
    c.el("div", "odo-glass", o);
    // The digit windows, not the frame around them.
    c.final([...o.querySelectorAll(".odo-col")]);
    await c.wait(c.D * 0.95);
    o.classList.add("locked-flash");
    await c.wait(c.D * 0.05);
  },
);

/* ===== 4. Gift box ===== */
def(
  "gift",
  "กล่องของขวัญ",
  "กล่องตกลงมา สั่นแรงขึ้นเรื่อยๆ ฝาเด้งออก แล้วตัวเลขลอยขึ้นจากกล่อง",
  async (c) => {
    const S = Math.min(c.W * 0.3, c.SH * 0.5),
      wrap = c.center();
    const g = c.el("div", "gift", wrap);
    g.style.setProperty("--s", S + "px");
    g.style.marginTop = S * 0.4 + "px";
    const rays = c.el("div", "gift-rays", g);
    const card = c.card(g, c.fit(c.W * 0.5) * 0.8);
    card.classList.add("gift-card");
    card.style.opacity = 0;
    const body = c.el("div", "gift-body", g);
    // One of the group scene's five plain wrapping papers, picked at random.
    const [bx, lx] = GIFT_WRAP[ri(0, GIFT_WRAP.length - 1)];
    c.el("div", "gift-box", body, '<i class="rib"></i>').style.background = bx;
    const lid = c.el(
      "div",
      "gift-lid",
      body,
      '<i class="rib"></i><div class="bow"><b></b><b></b></div>',
    );
    lid.style.background = lx;
    g.animate(
      [
        { transform: `translateY(${-c.H}px)` },
        { transform: "translateY(0)", offset: 0.65 },
        { transform: "translateY(-7%)", offset: 0.82 },
        { transform: "none" },
      ],
      { duration: Math.min(900, c.D * 0.15), easing: "ease-in" },
    );
    await c.wait(Math.min(900, c.D * 0.15));
    const T = c.D * 0.62;
    await c.loop((t) => {
      const p = t / T;
      if (p >= 1) {
        body.style.transform = "";
        return false;
      }
      const amp = 1.5 + p * p * 11,
        r = Math.sin(t / (70 - 40 * p)) * amp,
        hop = Math.max(0, Math.sin(t / (110 - 60 * p))) * p * S * 0.07;
      body.style.transform = `translateY(${-hop}px) rotate(${r}deg)`;
      rays.style.opacity = p * 0.8;
      rays.style.transform = `rotate(${t / 30}deg)`;
    });
    lid.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(-35%,${-S * 1.6}px) rotate(-38deg)`,
          opacity: 0,
        },
      ],
      { duration: 700, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" },
    );
    card.animate(
      [
        { opacity: 0, transform: "translateY(10%) scale(.3)" },
        {
          opacity: 1,
          transform: `translateY(${-S * 0.66}px) scale(1.05)`,
          offset: 0.75,
        },
        { opacity: 1, transform: `translateY(${-S * 0.62}px) scale(1)` },
      ],
      {
        duration: c.D * 0.2,
        easing: "cubic-bezier(.2,.9,.3,1)",
        fill: "forwards",
      },
    );
    rays.animate([{ opacity: 0.8 }, { opacity: 1, transform: "scale(1.3)" }], {
      duration: c.D * 0.2,
      fill: "forwards",
    });
    await c.wait(c.D * 0.22);
  },
);

/* ===== 5. Shattering bauble ===== */
def(
  "bauble",
  "ลูกบอลคริสต์มาสแตก",
  "ลูกบอลแขวนแกว่งไปมา เริ่มมีรอยร้าว แล้วแตกกระจายเผยตัวเลข",
  async (c) => {
    const S = Math.min(c.W * 0.26, c.H * 0.46),
      L = c.H * 0.52 + S / 2;
    const pend = c.el("div", "pend");
    pend.style.cssText += `width:${S}px;height:${L}px;margin-left:${-S / 2}px`;
    const str = c.el("div", "str", pend);
    str.style.height = L - S * 0.95 + "px";
    const ball = c.el("div", "ball", pend);
    ball.style.width = ball.style.height = S + "px";
    c.el("div", "band", ball);
    const bn = c.el("div", "bnum", ball, c.text);
    bn.style.fontSize = S * 0.28 + "px";
    const svg = c.el(
      "div",
      "",
      ball,
      `<svg viewBox="0 0 100 100"><path pathLength="1" d="M50 8 L44 30 L55 42 L46 60 L58 78 L52 96"/><path pathLength="1" d="M44 30 L22 38 L12 55"/><path pathLength="1" d="M55 42 L78 36 L90 52"/><path pathLength="1" d="M46 60 L26 70 L18 84"/><path pathLength="1" d="M58 78 L80 70"/></svg>`,
    );
    const cracks = svg.querySelectorAll("path");
    const T = c.D * 0.74;
    await c.loop((t) => {
      const p = t / T;
      if (p >= 1) return false;
      const ang = Math.sin(t / 420) * 13 * (1 - p * 0.75);
      pend.style.transform = `rotate(${ang}deg)`;
      if (t % 90 < 20) bn.textContent = c.label();
      if (p > 0.55) {
        const q = (p - 0.55) / 0.45;
        cracks.forEach(
          (pa, i) =>
            (pa.style.strokeDashoffset = clamp(1 - (q * 1.6 - i * 0.12), 0, 1)),
        );
        ball.style.transform = `translate(${rand(-1, 1) * q * 4}px,${rand(-1, 1) * q * 4}px)`;
      }
    });
    const cpos = c.rel(ball);
    pend.remove();
    const fl = c.el("div", "flash");
    fl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], {
      duration: 600,
    });
    for (let i = 0; i < 42; i++) {
      const sh = c.el("div", "shard"),
        s = rand(S * 0.08, S * 0.24);
      sh.style.cssText += `left:${cpos.x - s / 2}px;top:${cpos.y - s / 2}px;width:${s}px;height:${s}px;clip-path:polygon(${rand(0, 40)}% ${rand(0, 30)}%,${rand(60, 100)}% ${rand(0, 50)}%,${rand(20, 80)}% ${rand(70, 100)}%)`;
      const a = rand(0, Math.PI * 2),
        v = rand(S * 0.6, S * 1.9),
        dx = Math.cos(a) * v,
        dy = Math.sin(a) * v;
      sh.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          {
            transform: `translate(${dx * 0.6}px,${dy * 0.6}px) rotate(${rand(-200, 200)}deg)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(${dx}px,${dy + c.H * 0.5}px) rotate(${rand(-500, 500)}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: rand(900, 1400),
          easing: "cubic-bezier(.15,.6,.5,1)",
          fill: "forwards",
        },
      );
    }
    const card = c.card(c.el("div", "fx-c full"), c.fit(c.W * 0.6));
    card.animate(
      [
        { transform: "scale(.25)", opacity: 0, filter: "brightness(3)" },
        { transform: "scale(1.08)", opacity: 1, offset: 0.6 },
        { transform: "none", opacity: 1, filter: "none" },
      ],
      {
        duration: Math.min(650, c.D - T),
        easing: "ease-out",
        fill: "forwards",
      },
    );
    await c.wait(c.D - T);
  },
);

/* ===== 6. Snow globe ===== */
// A snowflake sprite: six arms with side branches, drawn once and stamped many times.
let flakeSprite = null;
function snowflakeSprite() {
  if (flakeSprite) return flakeSprite;
  const S = 64,
    cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.translate(S / 2, S / 2);
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.shadowColor = "#cfe8ff";
  g.shadowBlur = 3;
  for (let k = 0; k < 6; k++) {
    g.save();
    g.rotate((k * Math.PI) / 3);
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -27);
    g.stroke();
    g.lineWidth = 2.4;
    for (const [y, l] of [
      [-10, 8],
      [-18, 7],
      [-24, 4],
    ]) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(-l, y - l);
      g.moveTo(0, y);
      g.lineTo(l, y - l);
      g.stroke();
    }
    g.restore();
  }
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(0, 0, 3.4, 0, 6.29);
  g.fill();
  return (flakeSprite = cv);
}
// Inside the globe: snowy pines and a little lit cottage on the far hill.
const GLOBE_SCENE = `<svg viewBox="0 0 200 70" preserveAspectRatio="xMidYMax slice"><path d="M0 46 Q40 30 80 40 T160 34 T200 40 V70 H0Z" fill="#cfdcd6"/><g fill="#1d4d3b"><path d="M22 44 l9-24 9 24z"/><path d="M26 32 l5-14 5 14z"/><path d="M150 40 l10-28 10 28z"/><path d="M154 27 l6-16 6 16z"/><path d="M172 42 l7-18 7 18z"/><path d="M44 46 l6-15 6 15z"/></g><g fill="#f4f8f6"><path d="M27 33 l4-11 4 11-4-2z"/><path d="M155 28 l5-13 5 13-5-2z"/><path d="M174 31 l5-7 5 7-5-1z"/></g><path d="M92 40 h22 v-12 l-11-9 -11 9z" fill="#8a3b2e"/><path d="M89 29 l14-12 14 12" fill="none" stroke="#f4f8f6" stroke-width="3" stroke-linecap="round"/><rect x="99" y="31" width="6" height="6" fill="#ffd98a"/><circle cx="102" cy="34" r="9" fill="#ffd98a" opacity=".25"/></svg>`;
// The glass: a bright rim and curved window reflections.
const GLOBE_GLASS = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="none" stroke="#ffffff59" stroke-width="1.2"/><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff1f" stroke-width="2.5"/><path d="M17 36 A36 36 0 0 1 44 13" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="M14 47 A37 37 0 0 1 15 41" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M60 92 A42 42 0 0 0 88 70" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="22" r="2.2" fill="#fff" opacity=".35"/></svg>`;
// The base: a gold collar, a turned wooden plinth with gold bands, a plaque and holly.
const GLOBE_BASE = `<svg viewBox="0 0 200 80"><defs><linearGradient id="gbw" x1="0" x2="1"><stop offset="0" stop-color="#4a2c14"/><stop offset=".42" stop-color="#8f5c2e"/><stop offset=".6" stop-color="#7a4b24"/><stop offset="1" stop-color="#3e240f"/></linearGradient><linearGradient id="gbg" x1="0" x2="1"><stop offset="0" stop-color="#9c7a34"/><stop offset=".45" stop-color="#f3d98e"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient></defs><path d="M44 2 Q100 14 156 2 L160 12 Q100 24 40 12Z" fill="url(#gbg)"/><path d="M40 12 Q100 24 160 12 L184 64 Q100 76 16 64Z" fill="url(#gbw)"/><path d="M33 26 Q100 38 167 26" fill="none" stroke="url(#gbg)" stroke-width="2.4"/><path d="M21 56 Q100 68 179 56" fill="none" stroke="url(#gbg)" stroke-width="2.4"/><path d="M16 64 Q100 76 184 64 L186 72 Q100 84 14 72Z" fill="#2e1a0b"/><rect x="57" y="35" width="86" height="17" rx="3.5" fill="url(#gbg)" stroke="#6e5220" stroke-width="1"/><text x="100" y="46.6" text-anchor="middle" font-size="7.2" font-weight="800" letter-spacing=".6" fill="#4a3212" font-family="inherit">MERRY CHRISTMAS</text><g transform="translate(45 44)"><path d="M0 0 C-6 -6 -14 -4 -16 2 C-12 1 -10 4 -12 6 C-6 6 -2 4 0 0Z" fill="#2f7a4f"/><path d="M0 0 C-2 -8 -10 -12 -14 -8 C-10 -6 -11 -3 -9 -1 C-5 -2 -2 -1 0 0Z" fill="#256644"/><circle cx="2" cy="-2" r="2.6" fill="#d2333a"/><circle cx="-1" cy="2" r="2.4" fill="#e04048"/></g><g transform="translate(155 44) scale(-1 1)"><path d="M0 0 C-6 -6 -14 -4 -16 2 C-12 1 -10 4 -12 6 C-6 6 -2 4 0 0Z" fill="#2f7a4f"/><path d="M0 0 C-2 -8 -10 -12 -14 -8 C-10 -6 -11 -3 -9 -1 C-5 -2 -2 -1 0 0Z" fill="#256644"/><circle cx="2" cy="-2" r="2.6" fill="#d2333a"/><circle cx="-1" cy="2" r="2.4" fill="#e04048"/></g></svg>`;
def(
  "globe",
  "ลูกแก้วหิมะ",
  "เขย่าลูกแก้วหิมะบนฐานไม้ เกล็ดหิมะหมุนวนจนมองไม่เห็น แล้วค่อยๆ ปลิวหมุนตกลงจนเห็นตัวเลขชัด",
  async (c) => {
    const R = Math.min(c.W * 0.22, c.SH * 0.37),
      wrap = c.el("div", "globe-wrap", c.center());
    const gl = c.el("div", "globe", wrap);
    gl.style.width = gl.style.height = 2 * R + "px";
    c.el("div", "globe-stars", gl);
    c.el("div", "globe-scene", gl, GLOBE_SCENE);
    c.el("div", "hill", gl);
    const card = c.card(gl, c.fit(R * 1.5));
    card.style.filter = "blur(16px)";
    card.style.opacity = 0.2;
    card.style.position = "relative";
    const { g } = c.canvas(gl, 2 * R, 2 * R);
    c.el("div", "gloss", gl, GLOBE_GLASS);
    const base = c.el("div", "globe-base", wrap, GLOBE_BASE);
    base.style.width = R * 1.75 + "px";
    base.style.height = R * 0.7 + "px";
    const sprite = snowflakeSprite(),
      dpr = devicePixelRatio || 1;
    // Most of the snow is fine powder; one in four is a big flake that tumbles as it falls.
    const P = [];
    for (let i = 0; i < 300; i++) {
      const a = rand(0, 6.28),
        r = Math.sqrt(Math.random()) * (R - 4),
        big = i % 4 === 0;
      P.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        vx: 0,
        vy: 0,
        s: big ? rand(R * 0.035, R * 0.07) : rand(1, 2.6),
        big,
        rot: rand(0, 6.28),
        spin: rand(-0.004, 0.004) * (big ? 1 : 0),
        ph: rand(0, 6.28),
        stuck: false,
      });
    }
    const T1 = c.D * 0.48;
    await c.loop((t, dt) => {
      const p = t / c.D;
      if (p >= 1) return false;
      const k = dt / 16;
      if (t < T1) {
        const env = Math.sin((Math.PI * t) / T1);
        wrap.style.transform = `rotate(${Math.sin(t / 70) * 9 * env}deg) translateX(${Math.sin(t / 55) * R * 0.05 * env}px)`;
      } else wrap.style.transform = "";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, 2 * R, 2 * R);
      g.fillStyle = "#fff";
      for (const q of P) {
        if (q.stuck) {
        } else if (t < T1) {
          const d = Math.hypot(q.x, q.y) + 1;
          q.vx += ((-q.y / d) * 0.9 + rand(-0.5, 0.5)) * k;
          q.vy += ((q.x / d) * 0.9 + rand(-0.5, 0.5)) * k;
          q.vx *= 0.96;
          q.vy *= 0.96;
          q.spin += (q.big ? rand(-0.002, 0.002) : 0) * k;
        } else {
          // Settling: big flakes drift slower and flutter side to side as they spin.
          q.vy += (q.big ? 0.03 : 0.05) * k;
          q.vx *= 0.97;
          q.vy *= q.big ? 0.975 : 0.985;
          q.vx +=
            rand(-0.04, 0.04) + (q.big ? Math.sin(t / 260 + q.ph) * 0.03 : 0);
          q.spin *= 0.995;
        }
        if (!q.stuck) {
          q.x += q.vx * k * 2;
          q.y += q.vy * k * 2;
          q.rot += q.spin * dt + (q.big ? q.vx * 0.02 * k : 0);
          const lim = R - 4 - (q.big ? q.s * 0.5 : 0),
            d = Math.hypot(q.x, q.y);
          if (d > lim) {
            q.x *= lim / d;
            q.y *= lim / d;
            if (t > T1 && q.y > R * 0.35) {
              q.stuck = true;
            } else {
              q.vx *= -0.5;
              q.vy *= -0.5;
            }
          }
        }
        if (q.big) {
          const sz = q.s * 2;
          g.globalAlpha = 0.92;
          g.setTransform(
            dpr * Math.cos(q.rot),
            dpr * Math.sin(q.rot),
            -dpr * Math.sin(q.rot),
            dpr * Math.cos(q.rot),
            dpr * (R + q.x),
            dpr * (R + q.y),
          );
          g.drawImage(sprite, -sz / 2, -sz / 2, sz, sz);
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
        } else {
          g.globalAlpha = 0.8;
          g.beginPath();
          g.arc(R + q.x, R + q.y, q.s, 0, 6.28);
          g.fill();
        }
      }
      if (t > T1) {
        const q = clamp((t - T1) / (c.D * 0.42), 0, 1);
        card.style.filter = `blur(${16 * (1 - q)}px)`;
        card.style.opacity = 0.2 + 0.8 * q;
      }
    });
  },
);

/* ===== 8. Flashlight on cards ===== */
// A torch pointing up; its lens is at the top of the drawing, where it pivots.
const TORCH = `<svg viewBox="0 0 40 130"><path d="M4 2 H36 L31 30 H9 Z" fill="#c9a24f" stroke="#7a5a2a" stroke-width="2"/><ellipse cx="20" cy="3" rx="16" ry="3" fill="#fff3cf"/><rect x="9" y="30" width="22" height="96" rx="5" fill="#5b4128" stroke="#3b2a18" stroke-width="2"/><rect x="9" y="44" width="22" height="5" fill="#c9a24f"/><rect x="9" y="108" width="22" height="5" fill="#c9a24f"/><rect x="15" y="60" width="10" height="14" rx="3" fill="#d8bc83"/></svg>`;
def(
  "torch",
  "ไฟฉายส่องการ์ด",
  "ห้องมืดลง ไฟฉายเปิดแล้วส่องไล่ดูการ์ดหมายเลขทีละใบ จนแสงหยุดที่การ์ดของผู้ได้รับรางวัล",
  async (c) => {
    const n = c.W / c.H > 1.25 ? 5 : 3,
      mid = (n - 1) / 2;
    const cw = Math.min(c.W * (n === 5 ? 0.13 : 0.2), c.H * 0.3),
      ch = cw * 1.3,
      gap = cw * 0.5,
      cy = c.H * 0.36,
      px = c.W / 2,
      py = c.H * 0.86;
    const fsz = c.fit(cw * 0.95);
    const deg = (r) => (r * 180) / Math.PI;
    const cards = Array.from({ length: n }, (_, i) => {
      const x = px + (i - mid) * (cw + gap);
      const e = c.el("div", "torch-card", c.root, c.label());
      Object.assign(e.style, {
        left: x - cw / 2 + "px",
        top: cy - ch / 2 + "px",
        width: cw + "px",
        height: ch + "px",
        fontSize: fsz + "px",
      });
      return {
        e,
        a: deg(Math.atan2(x - px, py - cy)),
        half: deg(Math.atan2(cw / 2, Math.hypot(x - px, py - cy))),
        rolled: 0,
      };
    });
    const win = cards[mid];
    c.final(win.e);
    // The beam is just wide enough to light one card.
    const h = win.half * 1.05;
    const dark = c.el("div", "torch-dark"),
      glow = c.el("div", "torch-beam"),
      torch = c.el("div", "torch", c.root, TORCH);
    const fade = `radial-gradient(circle at ${px}px ${py}px, #000 ${py * 0.25}px, transparent ${py * 1.05}px)`;
    glow.style.maskImage = glow.style.webkitMaskImage = fade;
    const tw = c.H * 0.07;
    Object.assign(torch.style, {
      left: px - tw / 2 + "px",
      top: py + "px",
      width: tw + "px",
    });
    dark.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.1,
      fill: "forwards",
    });
    // Look at a few of the other cards, then settle on the middle one.
    const others = cards
      .filter((o) => o !== win)
      .sort(() => Math.random() - 0.5);
    const visit = (
      n === 5 ? others.slice(0, 3) : [others[0], others[1], others[0]]
    ).map((o) => o.a);
    const way = [visit[0] + Math.sign(visit[0]) * 10, ...visit, win.a],
      seg = way.slice(1).map((_, i) => (i === way.length - 2 ? 1.5 : 1)),
      tot = seg.reduce((x, y) => x + y, 0);
    const T0 = c.D * 0.14,
      T1 = c.D * 0.8;
    const beam = (th, w) => {
      if (w <= 0.5) {
        dark.style.maskImage = dark.style.webkitMaskImage = "none";
        glow.style.background = "none";
      } else {
        const at = `from ${th - w - 3}deg at ${px}px ${py}px`;
        dark.style.maskImage =
          dark.style.webkitMaskImage = `conic-gradient(${at}, #000 0deg, transparent 3deg, transparent ${2 * w + 3}deg, #000 ${2 * w + 6}deg)`;
        glow.style.background = `conic-gradient(${at}, transparent 0deg, #ffe8aa38 3deg, #ffe8aa38 ${2 * w + 3}deg, transparent ${2 * w + 6}deg)`;
      }
      torch.style.transform = `rotate(${th}deg)`;
    };
    await c.loop((t) => {
      const on =
        t < c.D * 0.08 ? 0 : t < c.D * 0.1 ? 1 : t < c.D * 0.115 ? 0.3 : 1;
      const sv = clamp((t - T0) / (T1 - T0), 0, 1) * tot;
      let k = 0,
        acc = 0;
      while (k < seg.length - 1 && sv > acc + seg[k]) acc += seg[k++];
      const th =
        way[k] +
        (way[k + 1] - way[k]) * easeInOut(clamp((sv - acc) / seg[k], 0, 1));
      beam(th, h * on);
      // Cards change number only while in the dark, so a lit card never changes in view.
      // The winner goes on the middle card in the dark, during the last move towards it.
      const last = k === seg.length - 1;
      for (const o of cards) {
        if (Math.abs(th - o.a) < h + o.half + 2 && on) continue;
        if (o === win && last) o.e.textContent = c.text;
        else if (t - o.rolled > 110) {
          o.e.textContent = c.label();
          o.rolled = t;
        }
      }
      return t < T1 + c.D * 0.04;
    });
    win.e.textContent = c.text;
    win.e.classList.add("win");
    cards.forEach((o) => {
      if (o !== win)
        o.e.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 300,
          fill: "forwards",
        });
    });
    for (const e of [dark, glow])
      e.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: c.D * 0.14,
        fill: "forwards",
      });
    torch.animate(
      [
        { opacity: 1, translate: "0 0" },
        { opacity: 0, translate: `0 ${c.H * 0.1}px` },
      ],
      { duration: c.D * 0.12, fill: "forwards", easing: "ease-in" },
    );
    await c.wait(c.D * 0.16);
  },
);

/* ===== 10. Digit rain ===== */
def(
  "rain",
  "ฝนตัวเลข",
  "ตัวเลขและเกล็ดหิมะตกลงมาเป็นสาย หลักกลางจอสุ่มรัวแล้วล็อกทีละหลัก",
  async (c) => {
    const { cv, g } = c.canvas();
    const cs = Math.max(14, c.W / 42),
      cols = Math.ceil(c.W / cs);
    const drops = Array.from({ length: cols }, () => ({
      y: rand(-c.H, 0),
      v: rand(0.6, 1.4),
    }));
    const glyph = "0123456789✦❄";
    const row = c.el("div", "rain-row", c.center());
    c.final(row);
    row.style.fontSize = c.fit(c.W * 0.5) + "px";
    const sp = c.digits.map(() => c.el("span", "", row, "0"));
    const stops = c.stops(0.32, 0.94);
    stops.forEach((s, i) =>
      c.at(s, () => {
        sp[i].textContent = c.digits[i];
        sp[i].classList.add("locked", "locked-flash");
      }),
    );
    cv.style.opacity = 0;
    cv.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.15,
      fill: "forwards",
    });
    await c.loop((t, dt) => {
      const p = t / c.D;
      if (p >= 1) return false;
      const speed = (p > 0.85 ? 1 - ((p - 0.85) / 0.15) * 0.8 : 1) * dt * 0.32;
      g.fillStyle = "rgba(14,38,31,.2)";
      g.fillRect(0, 0, c.W, c.H);
      g.font = `700 ${cs * 0.9}px Manrope`;
      g.textAlign = "center";
      drops.forEach((d, i) => {
        d.y += (d.v * speed * cs) / 6;
        const ch = glyph[ri(0, glyph.length - 1)];
        g.fillStyle = "#fff6dd";
        g.fillText(ch, i * cs + cs / 2, d.y);
        g.fillStyle = "rgba(216,188,131,.55)";
        g.fillText(glyph[ri(0, 9)], i * cs + cs / 2, d.y - cs);
        if (d.y > c.H + cs * 4) {
          d.y = rand(-c.H * 0.3, 0);
          d.v = rand(0.6, 1.4);
        }
      });
      if (t % 3 < 1)
        sp.forEach((s, i) => {
          if (!s.classList.contains("locked")) s.textContent = c.rd(i);
        });
    });
    cv.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 300,
      fill: "forwards",
    });
  },
);

/* ===== 12. Spotlight ===== */
def(
  "spotlight",
  "สปอตไลต์ค้นหา",
  "ไฟดับทั้งเวที สปอตไลต์ไล่ส่องหมายเลขผู้เข้าร่วมจนหยุดที่ผู้ได้รับรางวัล",
  async (c) => {
    const f = c.el("div", "spot-field"),
      fsz = Math.max(18, c.H * 0.065) * Math.min(1, 3 / c.len);
    const cells = [];
    const C = 7,
      Rw = 4;
    for (let y = 0; y < Rw; y++)
      for (let x = 0; x < C; x++)
        cells.push({
          x: c.W * (0.08 + (0.84 * (x + rand(0.2, 0.8))) / C),
          y: c.H * (0.22 + (0.66 * (y + rand(0.2, 0.8))) / Rw),
        });
    const ti = ri(0, cells.length - 1);
    let tgt;
    cells.forEach((p, i) => {
      const e = c.el("span", "spot-num", f, i === ti ? c.text : c.label());
      e.style.left = p.x + "px";
      e.style.top = p.y + "px";
      e.style.fontSize = fsz + "px";
      if (i === ti) {
        tgt = e;
        c.final(e);
        e.style.setProperty("--band", c.band);
        e.style.setProperty("--band-ink", inkFor(c.band));
      }
    });
    const beam = c.el("div", "beam"),
      ov = c.el("div", "spot-ov");
    const r0 = fsz * 2.6;
    ov.style.setProperty("--r", r0 + "px");
    ov.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.12,
      fill: "forwards",
    });
    const way = [{ x: c.W * 0.5, y: c.H * 0.35 }];
    for (let i = 0; i < 6; i++) way.push(cells[ri(0, cells.length - 1)]);
    way.push(cells[ti], cells[ti]);
    const cr = (p0, p1, p2, p3, t) =>
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    const path = (u) => {
      const n = way.length - 1,
        s = Math.min(n - 1e-6, u * n),
        i = Math.floor(s),
        t = s - i,
        P = (k) => way[clamp(k, 0, n)];
      return {
        x: cr(P(i - 1).x, P(i).x, P(i + 1).x, P(i + 2).x, t),
        y: cr(P(i - 1).y, P(i).y, P(i + 1).y, P(i + 2).y, t),
      };
    };
    const T = c.D * 0.78;
    await c.loop((t) => {
      const p = Math.min(1, t / T),
        q = path((easeInOut(p) * (way.length - 2)) / (way.length - 1));
      ov.style.setProperty("--x", q.x + "px");
      ov.style.setProperty("--y", q.y + "px");
      beam.style.clipPath = `polygon(${c.W * 0.5 - 8}px -10px,${c.W * 0.5 + 8}px -10px,${q.x + r0}px ${q.y}px,${q.x - r0}px ${q.y}px)`;
      return p < 1;
    });
    tgt.classList.add("win");
    const sc = c.fit(c.W * 0.6) / fsz;
    // Grow by font size and start scaled down, rather than scaling small text up, so the
    // number ends sharp instead of an enlarged blur.
    tgt.style.fontSize = fsz * sc + "px";
    tgt.animate(
      [
        { transform: `scale(${1 / sc})` },
        {
          transform: `translate(${c.W / 2 - cells[ti].x}px,${c.H / 2 - cells[ti].y}px)`,
        },
      ],
      {
        duration: c.D * 0.18,
        easing: "cubic-bezier(.3,.9,.3,1)",
        fill: "forwards",
      },
    );
    [...f.children].forEach((e) => {
      if (e !== tgt)
        e.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 400,
          fill: "forwards",
        });
    });
    ov.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: c.D * 0.15,
      fill: "forwards",
      delay: c.D * 0.04,
    });
    beam.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 400,
      fill: "forwards",
    });
    await c.wait(c.D * 0.2);
  },
);

/* ===== 13. Fireworks ===== */
def(
  "fireworks",
  "พลุฉลอง",
  "พลุยิงขึ้นฟ้าทีละลูก แต่ละลูกพุ่งขึ้นคนละแบบและระเบิดเป็นดอกไม้ไฟคนละทรง ทั้งทรงกลม ทรงหลิว วงแหวน ดาว ประกายแตก และเปลี่ยนสี ลูกสุดท้ายระเบิดกลางจอแล้วเผยตัวเลข",
  async (c) => {
    const { g } = c.canvas(),
      { W, H, D } = c,
      F = Math.min(W, H) * 0.05;
    const COLS = [
      "#ffe7a8",
      "#ffffff",
      "#ff6b6b",
      "#7ee0a8",
      "#8fc2ff",
      "#ff9ecb",
    ];
    // As in the group scene: every rocket climbs its own way and bursts in its own shape.
    const TYPES = shuffle([
        "peony",
        "willow",
        "ring",
        "star",
        "crackle",
        "chrys",
      ]),
      LAUNCH = {
        straight: 1,
        arc: 1.1,
        spiral: 1.05,
        comet: 1.2,
        glitter: 0.85,
      },
      LS = shuffle(Object.keys(LAUNCH));
    const P = [],
      R = [];
    const END = D + 150;
    const spark = (o, vx, vy, x = {}) => {
      const q = {
        x: o.x,
        y: o.y,
        vx,
        vy,
        life: 0,
        max: rand(1000, 1600),
        col: o.c1,
        r: o.F * rand(0.035, 0.06),
        drag: 2.2,
        grav: 1,
        ...x,
      };
      q.max = Math.min(q.max, Math.max(250, END - o.at) * rand(0.8, 1));
      P.push(q);
    };
    const starR = (a) => {
      const u = (((((a + Math.PI / 2) / (Math.PI * 2)) * 10) % 10) + 10) % 10,
        k = Math.floor(u),
        f = u - k,
        r0 = k % 2 ? 0.45 : 1,
        r1 = k % 2 ? 1 : 0.45,
        a0 = (k / 10) * Math.PI * 2,
        a1 = ((k + 1) / 10) * Math.PI * 2,
        x = r0 * Math.cos(a0) + (r1 * Math.cos(a1) - r0 * Math.cos(a0)) * f,
        y = r0 * Math.sin(a0) + (r1 * Math.sin(a1) - r0 * Math.sin(a0)) * f;
      return Math.hypot(x, y);
    };
    const burst = (o) => {
      o.burst = true;
      const F = o.F,
        sp = F * rand(6.2, 7.4),
        k = o.big ? 140 : 70;
      if (o.type === "peony") {
        for (let j = 0; j < k; j++) {
          const a = (j / k) * 6.283 + rand(-0.05, 0.05),
            v = sp * rand(0.55, 1);
          spark(o, Math.cos(a) * v, Math.sin(a) * v, {
            tw: Math.random() < 0.3,
          });
        }
        for (let j = 0; j < k * 0.35; j++) {
          const a = rand(0, 6.283),
            v = sp * rand(0.2, 0.4);
          spark(o, Math.cos(a) * v, Math.sin(a) * v, { col: o.c2 });
        }
      } else if (o.type === "willow") {
        for (let j = 0; j < k; j++) {
          const a = rand(0, 6.283),
            v = sp * rand(0.35, 0.75);
          spark(o, Math.cos(a) * v, Math.sin(a) * v - sp * 0.1, {
            col: j % 5 ? "#ffd27a" : "#fff3cf",
            max: rand(2000, 2700),
            drag: 1.5,
            grav: 0.8,
            streak: true,
            r: F * rand(0.025, 0.04),
          });
        }
      } else if (o.type === "ring") {
        const tilt = rand(-0.6, 0.6),
          ct = Math.cos(tilt),
          st = Math.sin(tilt);
        for (let j = 0; j < k; j++) {
          const a = (j / k) * 6.283,
            v = sp * rand(0.82, 0.9),
            x = Math.cos(a) * v,
            y = Math.sin(a) * v * 0.42;
          spark(o, x * ct - y * st, x * st + y * ct, { r: F * 0.05 });
        }
      } else if (o.type === "star") {
        const rot = rand(-0.3, 0.3);
        for (let j = 0; j < k * 1.2; j++) {
          const a = (j / (k * 1.2)) * 6.283,
            v = sp * 0.95 * starR(a);
          spark(o, Math.cos(a + rot) * v, Math.sin(a + rot) * v, {
            r: F * 0.05,
            drag: 2.6,
            grav: 0.6,
          });
        }
      } else if (o.type === "crackle") {
        for (let j = 0; j < k * 1.3; j++) {
          const a = rand(0, 6.283),
            v = sp * rand(0.3, 1);
          spark(o, Math.cos(a) * v, Math.sin(a) * v, {
            col: j % 3 ? "#fff6dd" : "#ffe7a8",
            r: F * rand(0.02, 0.035),
            tw: true,
            crackle: true,
            max: rand(1000, 1400),
          });
        }
      } else {
        for (let j = 0; j < k; j++) {
          const a = (j / k) * 6.283 + rand(-0.04, 0.04),
            v = sp * rand(0.6, 1);
          spark(o, Math.cos(a) * v, Math.sin(a) * v, {
            col2: o.c2,
            streak: true,
            r: F * 0.04,
          });
        }
      }
      for (let j = 0; j < 16; j++) {
        const a = rand(0, 6.283),
          v = F * rand(0.6, 1.6);
        spark(o, Math.cos(a) * v, Math.sin(a) * v, {
          max: rand(500, 800),
          col: "#fff6dd",
          r: F * 0.05,
          drag: 3,
        });
      }
      if (o.big) showNum();
    };
    // Small rockets around the sky, then the big one in the middle with the number.
    const n = 4,
      RISE = Math.min(650, D * 0.3);
    const plan = Array.from({ length: n + 1 }, (_, i) => {
      const big = i === n,
        at = big ? D * 0.55 : D * (0.16 + (0.34 * i) / (n - 1)),
        x = big ? W / 2 : W * (i % 2 ? rand(0.62, 0.86) : rand(0.14, 0.38)),
        y = big ? H * 0.48 : H * rand(0.18, 0.4),
        cs = shuffle([...COLS]),
        launch = LS[i % LS.length],
        rise = Math.min(RISE * LAUNCH[launch], at * 0.95);
      return {
        big,
        at,
        x,
        y,
        F: big ? F * 1.5 : F,
        type: TYPES[i % TYPES.length],
        launch,
        rise,
        go: at - rise,
        c1: cs[0],
        c2: cs[1],
        wob: rand(0, 6),
        burst: false,
        x0:
          launch === "arc" ? x + (x < W / 2 ? -1 : 1) * rand(0.12, 0.2) * W : x,
      };
    });
    plan.forEach((o) => {
      R.push(o);
      c.at(o.at, () => burst(o));
    });
    await c.loop((t, dt) => {
      if (t > END) return false;
      const s = dt / 1000;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      R.forEach((o) => {
        if (o.burst || t < o.go) return;
        const q = clamp((t - o.go) / o.rise, 0, 1),
          e = 1 - (1 - q) ** 2.2,
          L = o.launch,
          y = H + o.F * 0.5 + (o.y - H - o.F * 0.5) * e;
        let x = o.x0 + (o.x - o.x0) * e;
        if (L === "arc") x = o.x0 + (o.x - o.x0) * (1 - (1 - q) ** 1.1);
        else if (L === "spiral")
          x = o.x + Math.sin(q * 17 + o.wob) * o.F * 0.4 * (1 - q * 0.85);
        const tr = (k, col, r, mx, sp, tw) => {
          for (let j = 0; j < k; j++)
            P.push({
              x: x + rand(-1, 1) * o.F * 0.03,
              y: y + rand(0, 1) * o.F * 0.1,
              vx: rand(-sp, sp) * o.F,
              vy: rand(0.3, 1.2) * o.F,
              life: 0,
              max: rand(mx * 0.6, mx),
              col,
              r,
              tw,
              drag: 1,
              grav: 1,
            });
        };
        if (L === "comet") tr(4, o.c1, o.F * 0.05, 650, 0.25, false);
        else if (L === "glitter") tr(3, "#ffffff", o.F * 0.025, 500, 0.9, true);
        else if (L === "spiral") tr(2, "#cfe6ff", o.F * 0.032, 420, 0.2, false);
        else tr(2, "#ffd9a0", o.F * 0.03, L === "arc" ? 520 : 420, 0.3, false);
        const hr = o.F * (L === "comet" ? 0.34 : L === "glitter" ? 0.16 : 0.22),
          gr = g.createRadialGradient(x, y, 0, x, y, hr);
        gr.addColorStop(0, "rgba(255,250,235,1)");
        gr.addColorStop(0.4, "rgba(255,214,140,.6)");
        gr.addColorStop(1, "rgba(255,180,90,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, hr, 0, 7);
        g.fill();
        if (L === "comet") {
          g.globalAlpha = 0.55;
          g.fillStyle = o.c1;
          g.beginPath();
          g.arc(x, y, hr * 0.6, 0, 7);
          g.fill();
          g.globalAlpha = 1;
        }
      });
      g.lineCap = "round";
      for (let j = P.length - 1; j >= 0; j--) {
        const q = P[j];
        q.life += dt;
        if (q.life > q.max) {
          P.splice(j, 1);
          continue;
        }
        const f = q.life / q.max,
          dr = Math.exp(-q.drag * s);
        q.vx *= dr;
        q.vy = q.vy * dr + F * 1.1 * (q.grav ?? 1) * s;
        q.x += q.vx * s;
        q.y += q.vy * s;
        if (q.crackle && f > 0.55) {
          q.crackle = false;
          for (let m = 0; m < 3; m++) {
            const a = rand(0, 6.283),
              v = F * rand(0.6, 1.4);
            P.push({
              x: q.x,
              y: q.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              life: 0,
              max: rand(220, 380),
              col: "#ffffff",
              r: F * 0.022,
              drag: 3,
              grav: 0.3,
            });
          }
        }
        let al = 1 - f * f;
        if (q.tw && f > 0.4)
          al *= 0.4 + 0.6 * Math.abs(Math.sin(q.life / 45 + j));
        const col = q.col2 && f > 0.5 ? q.col2 : q.col;
        g.globalAlpha = al;
        if (q.streak) {
          g.strokeStyle = col;
          g.lineWidth = q.r * 1.6 * (1 - f * 0.4);
          g.beginPath();
          g.moveTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05);
          g.lineTo(q.x, q.y);
          g.stroke();
        } else {
          g.fillStyle = col;
          g.beginPath();
          g.arc(q.x, q.y, q.r * (1 - f * 0.5), 0, 7);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    });
    function showNum() {
      const card = c.card(c.el("div", "fx-c full"), c.fit(c.W * 0.6));
      card.animate(
        [
          {
            transform: "scale(.3)",
            opacity: 0,
            filter: "brightness(3) blur(6px)",
          },
          { transform: "scale(1.06)", opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 1, filter: "none" },
        ],
        { duration: 450, easing: "ease-out", fill: "forwards" },
      );
    }
  },
);

/* ===== 14. Decode ===== */
def(
  "decode",
  "ถอดรหัสผู้ได้รับรางวัล",
  "สัญลักษณ์สุ่มรัวแบบถอดรหัส มีเส้นสแกนวิ่ง ล็อกตัวเลขทีละหลักพร้อมแถบความคืบหน้า",
  async (c) => {
    const wrap = c.center(),
      d = c.el("div", "dec", wrap);
    d.style.fontSize = c.fit(c.W * 0.55) + "px";
    c.el("div", "dec-label", d, "DECODING THE NEXT WINNER");
    const row = c.el("div", "dec-row", d);
    c.final(row);
    const sp = c.digits.map(() => c.el("span", "", row, "#"));
    c.el("div", "dec-scan", row);
    const bar = c.el("div", "dec-bar", d, "<i></i>").firstChild;
    const sides = [
      c.el("div", "dec-side", wrap),
      c.el("div", "dec-side", wrap),
    ];
    sides[0].style.left = "4%";
    sides[1].style.right = "4%";
    sides[1].style.textAlign = "right";
    const glyph = "0123456789✦❄★#%&@?";
    const stops = c.stops(0.3, 0.95);
    stops.forEach((s, i) =>
      c.at(s, () => {
        sp[i].textContent = c.digits[i];
        sp[i].classList.add("locked", "locked-flash");
      }),
    );
    let lt = 0;
    await c.loop((t) => {
      const p = t / c.D;
      bar.style.width = Math.min(100, p * 100) + "%";
      if (p >= 1) return false;
      sp.forEach((s, i) => {
        if (!s.classList.contains("locked")) {
          const g = glyph[ri(0, glyph.length - 1)];
          s.textContent = /\d/.test(g) ? c.rd(i) : g;
          s.style.opacity = rand(0.5, 1);
        }
      });
      if (t - lt > 110) {
        lt = t;
        sides.forEach((s) => {
          const lines = s.textContent.split("\n").slice(-14);
          lines.push(
            `${c.label()} ${Math.random().toString(16).slice(2, 6).toUpperCase()} ${Math.random() < 0.3 ? "✦" : "·"}`,
          );
          s.textContent = lines.join("\n");
        });
      }
    });
    row.animate(
      [
        { boxShadow: "inset 0 0 0 .015em #ffd76e, 0 0 .5em #ffd76e88" },
        { boxShadow: "inset 0 0 0 .015em #d8bc8355" },
      ],
      { duration: 600 },
    );
  },
);

/* ===== 15. Santa's sleigh ===== */
const SLEIGH = `<svg viewBox="0 0 380 90" width="100%" fill="#e6c98c">
 <g><path d="M8 22 C2 46 16 58 36 58 L96 58 C108 58 116 46 120 34 L108 34 C104 42 98 46 88 46 L40 46 C28 46 24 36 28 22Z"/>
 <path d="M4 70 L104 70 C118 70 124 60 114 52" fill="none" stroke="#e6c98c" stroke-width="4" stroke-linecap="round"/>
 <path d="M30 58 L26 70 M90 58 L94 70" stroke="#e6c98c" stroke-width="4"/>
 <circle cx="60" cy="22" r="9" fill="#8a6a3e"/><path d="M48 46 L50 28 Q60 20 70 28 L74 46Z" fill="#8a6a3e"/><circle cx="60" cy="14" r="5" fill="#f4e7d0"/></g>
 <path d="M118 36 L160 40 M118 36 L270 40" stroke="#e6c98c" stroke-width="1.5" opacity=".8"/>
 <g id="rd"><ellipse cx="190" cy="44" rx="24" ry="10"/><path d="M208 40 L218 26 L226 24 L230 28 L222 32 L214 44Z"/><path d="M222 24 L218 12 M220 17 L212 12 M222 24 L228 12 M226 17 L232 10" stroke="#e6c98c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
 <path d="M174 50 L164 64 M180 52 L186 66 M200 52 L192 66 M206 50 L216 62" stroke="#e6c98c" stroke-width="3.4" stroke-linecap="round"/><path d="M167 40 L160 36" stroke="#e6c98c" stroke-width="3"/></g>
 <use href="#rd" x="110" y="-6"/>
</svg>`;
def(
  "sleigh",
  "เลื่อนซานต้า",
  "เลื่อนซานต้าลากป้ายตัวเลขบินผ่าน แล้วบินกลับมาหย่อนกล่องของขวัญที่กลายเป็นตัวเลข",
  async (c) => {
    const sw = Math.min(c.W * 0.42, 520),
      fl = c.el("div", "flyer"),
      ban = c.el("div", "banner", fl, c.text);
    ban.style.fontSize = sw * 0.11 + "px";
    c.el("div", "rope", fl);
    const sl = c.el("div", "", fl, SLEIGH);
    sl.style.width = sw + "px";
    await c.wait(20);
    const fw = fl.offsetWidth,
      fh = fl.offsetHeight;
    const spark = (x, y) => {
      const s = c.el("span", "spark", c.root, Math.random() < 0.5 ? "✦" : "·");
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.animate(
        [
          { opacity: 1, transform: "none" },
          {
            opacity: 0,
            transform: `translate(${rand(-20, 0)}px,${rand(20, 50)}px) scale(.4)`,
          },
        ],
        { duration: 900 },
      ).finished.then(() => s.remove());
    };
    const T1 = c.D * 0.42;
    let last = 0;
    await c.loop((t) => {
      const p = Math.min(1, t / T1),
        x = -fw + (c.W + fw) * p,
        y = c.H * 0.42 + Math.sin(p * Math.PI * 2) * c.H * 0.07 - fh / 2,
        r = Math.cos(p * Math.PI * 2) * -6;
      fl.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`;
      if (t - last > 40) {
        last = t;
        spark(x + fw - sw * 0.98, y + fh * 0.6);
      }
      if (t % 80 < 18) ban.textContent = c.label();
      return p < 1;
    });
    fl.remove();
    const s2 = c.el("div", "flyer", c.root, SLEIGH);
    const sw2 = sw * 0.55;
    s2.firstElementChild.setAttribute("width", sw2);
    s2.style.width = sw2 + "px";
    const T2 = c.D * 0.3,
      dropAt = 0.5;
    let dropped = false;
    const gs = c.fs * 0.45;
    await c.loop((t) => {
      const p = Math.min(1, t / T2),
        x = c.W - (c.W + sw2) * p,
        y = c.H * 0.2 + Math.sin(p * Math.PI) * -c.H * 0.04;
      s2.style.transform = `translate(${x}px,${y}px) scaleX(-1)`;
      if (t - last > 40) {
        last = t;
        spark(x + sw2 * 0.1, y + sw2 * 0.12);
      }
      if (!dropped && x + sw2 * 0.17 < c.W / 2) {
        dropped = true;
        drop(x + sw2 * 0.17, y + sw2 * 0.12);
      }
      return p < 1;
    });
    async function drop(x, y) {
      const gb = c.el("div", "gbox", c.root, "<i></i>");
      gb.style.width = gb.style.height = gs + "px";
      await gb.animate(
        [
          { transform: `translate(${x - gs / 2}px,${y}px) rotate(0)` },
          {
            transform: `translate(${c.W / 2 - gs / 2}px,${c.H / 2 - gs / 2}px) rotate(540deg)`,
          },
        ],
        {
          duration: c.D * 0.16,
          easing: "cubic-bezier(.5,0,.9,.6)",
          fill: "forwards",
        },
      ).finished;
      gb.animate(
        [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 2.2 },
        ],
        { duration: 300, fill: "forwards" },
      );
      const card = c.card(c.el("div", "fx-c full"), c.fit(c.W * 0.6));
      card.animate(
        [
          { transform: "scale(.3)", opacity: 0 },
          { transform: "scale(1.08)", opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 1 },
        ],
        { duration: c.D * 0.12, easing: "ease-out", fill: "forwards" },
      );
    }
    await c.wait(c.D * 0.2);
  },
);

/* ===== 16. Christmas tree lights ===== */
def(
  "tree",
  "ไฟต้นคริสต์มาส",
  "ไฟบนต้นคริสต์มาสกะพริบไล่จังหวะเร็วขึ้น ลูกบอลบนต้นล็อกตัวเลขทีละลูก แล้วดาวยอดต้นสว่างวาบ",
  async (c) => {
    const w = c.el("div", "tree-wrap");
    let lights = "";
    const tiers = [
      [150, 40, 70, 140, 230, 140],
      [150, 95, 45, 222, 255, 222],
      [150, 170, 22, 305, 278, 305],
    ];
    // Warm white lights with a few red and green bulbs among them.
    const cols = [
      "#ffe9b8",
      "#fff4d6",
      "#ff6b6b",
      "#ffffff",
      "#7be0a0",
      "#ffd9a0",
    ];
    let li = 0;
    tiers.forEach(([ax, ay, lx, ly, rx, ry], j) => {
      for (let k = 0; k < 3; k++) {
        const yy = ay + (ly - ay) * (0.35 + k * 0.25),
          half = (((yy - ay) / (ly - ay)) * (rx - lx)) / 2;
        const n = 6 + j * 3 + k;
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n,
            x = ax - half + 2 * half * u,
            y = yy + Math.sin(u * Math.PI) * 9;
          lights += `<circle class="lt" data-i="${li++}" cx="${x}" cy="${y}" r="3.4" fill="${cols[li % cols.length]}"/>`;
        }
      }
    });
    // Each tier: a fir shape with a scalloped hem of branch tips, needle strokes, a
    // gold bead garland.
    const tier = ([ax, ay, lx, ly, rx, ry], j) => {
      const n = 7 + j * 2;
      let hem = "";
      for (let i = n - 1; i >= 0; i--) {
        const x0 = lx + ((rx - lx) * (i + 1)) / n,
          x1 = lx + ((rx - lx) * i) / n,
          sag = Math.sin(((i + 0.5) / n) * Math.PI) * 10;
        hem += `Q${(x0 + x1) / 2} ${ly + sag + 9} ${x1} ${ly + Math.sin((i / n) * Math.PI) * 10}`;
      }
      const d = `M${ax} ${ay} L${rx} ${ry} ${hem} Z`;
      let needles = "";
      for (let i = 0; i < 9 + j * 3; i++) {
        const q = rand(0.25, 0.95),
          y = ay + (ly - ay) * q,
          half = ((rx - lx) / 2) * q * 0.9,
          x = ax + rand(-half, half),
          side = x < ax ? -1 : 1;
        needles += `M${x} ${y}q${side * 6} 3 ${side * 11} 9`;
      }
      const gy = ay + (ly - ay) * 0.72,
        gh = ((rx - lx) / 2) * 0.72;
      return `<path d="${d}" fill="url(#tgf)" stroke="#2f7a5c" stroke-width="1.5"/>
      <path d="${needles}" fill="none" stroke="#5fb085" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M${ax - gh} ${gy - 6} Q${ax} ${gy + 22} ${ax + gh} ${gy - 10}" fill="none" stroke="#ecd08a" stroke-width="3.2" stroke-dasharray="0.1 6.5" stroke-linecap="round"/>`;
    };
    // Small ornaments in red, green and gold, kept clear of the band where the big
    // number baubles hang.
    const ORN = ["#d2333a", "#2f9a5c", "#e6c36a", "#e04a5a", "#1f7a48"];
    let orns = "";
    [
      [128, 92],
      [176, 104],
      [150, 128],
      [96, 168],
      [206, 160],
      [78, 262],
      [224, 272],
      [120, 284],
      [182, 290],
      [56, 290],
      [246, 294],
      [150, 150],
    ].forEach(([x, y], k) => {
      const col = ORN[k % ORN.length];
      orns += `<g><line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y - 5}" stroke="#d8bc83" stroke-width="1.2"/><rect x="${x - 2.2}" y="${y - 7.5}" width="4.4" height="3" rx="1" fill="#d8bc83"/><circle cx="${x}" cy="${y}" r="5.6" fill="${col}"/><circle cx="${x - 1.8}" cy="${y - 1.9}" r="1.6" fill="#fff" opacity=".6"/></g>`;
    });
    const cane = (x, y, flip) =>
      `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M0 18V4a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M0 18V4a5 5 0 0 1 10 0" fill="none" stroke="#d2333a" stroke-width="3.4" stroke-dasharray="2.6 2.6" stroke-linecap="round"/></g>`;
    w.innerHTML = `<svg viewBox="0 0 300 360"><defs><filter id="gl"><feGaussianBlur stdDeviation="2.2"/></filter>
    <linearGradient id="tgf" x1="0" x2="1"><stop offset="0" stop-color="#0f3f2f"/><stop offset=".45" stop-color="#22694d"/><stop offset=".62" stop-color="#2a7656"/><stop offset="1" stop-color="#113f30"/></linearGradient>
    <linearGradient id="tsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d2"/><stop offset=".5" stop-color="#f0cd6e"/><stop offset="1" stop-color="#b98a2e"/></linearGradient>
    <radialGradient id="tsh"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
    <rect x="137" y="312" width="26" height="30" fill="#6a4321"/><rect x="137" y="312" width="9" height="30" fill="#4e2f15"/>
    <g><rect x="92" y="318" width="40" height="30" rx="2" fill="#c8323a"/><rect x="108" y="318" width="8" height="30" fill="#ecd08a"/><rect x="92" y="329" width="40" height="7" fill="#ecd08a"/><path d="M112 318c-10-10-16-2-8 2M112 318c10-10 16-2 8 2" fill="none" stroke="#ecd08a" stroke-width="3"/></g>
    <g><rect x="168" y="324" width="36" height="24" rx="2" fill="#2f8a5a"/><rect x="182" y="324" width="8" height="24" fill="#f4f8f6"/><path d="M186 324c-8-9-14-2-7 2M186 324c8-9 14-2 7 2" fill="none" stroke="#f4f8f6" stroke-width="3"/></g>
    ${tiers.map(tier).join("")}
    ${orns}${cane(70, 240)}${cane(222, 236, true)}
    <g filter="url(#gl)" opacity=".9">${lights}</g>${lights}
    <circle cx="150" cy="32" r="34" fill="url(#tsh)"/>
    <path class="tstar" d="M150 8 L157 26 L176 27 L161 39 L166 58 L150 47 L134 58 L139 39 L124 27 L143 26Z" fill="url(#tsg)" stroke="#a8792a" stroke-width="1.2" style="transform-box:fill-box;transform-origin:center"/></svg>`;
    c.root.append(w);
    const lt = [...w.querySelectorAll(".lt")],
      star = w.querySelector(".tstar");
    const tb = c.el("div", "tbaubles", w);
    tb.style.fontSize =
      Math.min(c.H * 0.15, (c.W * 0.5) / (c.len * 1.12)) + "px";
    // The number baubles alternate red and green.
    const bs = c.digits.map((_, i) =>
      c.el("div", "tb " + (i % 2 ? "g" : "r"), tb, "<span>0</span>"),
    );
    c.final(bs);
    const stops = c.stops(0.3, 0.85);
    stops.forEach((s, i) =>
      c.at(s, () => {
        bs[i].firstChild.textContent = c.digits[i];
        bs[i].classList.add("locked", "locked-flash");
      }),
    );
    c.at(c.D * 0.86, () =>
      star.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(2.2)", filter: "drop-shadow(0 0 20px #fff)" },
          { transform: "scale(1.3)" },
        ],
        { duration: c.D * 0.14, fill: "forwards" },
      ),
    );
    await c.loop((t) => {
      const p = t / c.D;
      if (p >= 1) return false;
      const f = Math.floor(t / (160 - 120 * p));
      lt.forEach((l, i) => {
        let on;
        if (p < 0.33) on = Math.random() < 0.6;
        else if (p < 0.66) on = (i + f) % 4 === 0;
        else on = (i + f) % 2 === 0;
        l.setAttribute("opacity", on ? 1 : 0.18);
      });
      star.style.filter = `drop-shadow(0 0 ${2 + p * 10}px #ffd76e)`;
      bs.forEach((b, i) => {
        if (!b.classList.contains("locked") && t % 70 < 20)
          b.firstChild.textContent = c.rd(i);
      });
    });
    lt.forEach((l) => l.setAttribute("opacity", 1));
  },
);

/* ===== 18. Warp tunnel ===== */
def(
  "warp",
  "วาร์ปตัวเลข",
  "หมายเลขนับร้อยพุ่งเข้าหาผู้ชมแบบวาร์ปอวกาศ เร็วขึ้นแล้วช้าลง จนหมายเลขผู้ได้รับรางวัลลอยมาหยุดกลางจอ",
  async (c) => {
    const { cv, g } = c.canvas();
    const Z = 4,
      f = c.W * 0.35;
    const mk = () => ({
      x: rand(-1.4, 1.4),
      y: rand(-1, 1),
      z: rand(0.3, Z),
      l: Math.random() < 0.55 ? c.label() : null,
      px: null,
      py: null,
    });
    const S = Array.from({ length: 150 }, mk);
    const tW = c.fit(c.W * 0.6);
    await c.loop((t, dt) => {
      const p = t / c.D;
      if (p >= 1) return false;
      const v =
        (Math.pow(Math.sin(Math.PI * Math.min(1, p / 0.88)), 1.4) * 0.0032 +
          0.0002) *
        dt;
      g.clearRect(0, 0, c.W, c.H);
      g.textAlign = "center";
      g.textBaseline = "middle";
      const fade = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
      for (const s of S) {
        s.z -= v * Z;
        if (s.z < 0.08) {
          Object.assign(s, mk(), { z: Z });
          s.px = null;
        }
        const X = c.W / 2 + (s.x / s.z) * f,
          Y = c.H / 2 + (s.y / s.z) * f,
          a = clamp((1 - s.z / Z) * 1.3, 0, 1) * fade;
        if (s.l) {
          const sz = Math.min(160, (c.H * 0.035) / s.z);
          g.globalAlpha = a * 0.85;
          g.fillStyle = "#f4ecd6";
          g.font = `800 ${sz}px Manrope`;
          g.fillText(s.l, X, Y);
        } else {
          g.globalAlpha = a;
          g.strokeStyle = "#fff3d0";
          g.lineWidth = Math.max(1, 2 / s.z);
          g.beginPath();
          g.moveTo(s.px ?? X, s.py ?? Y);
          g.lineTo(X, Y);
          g.stroke();
        }
        s.px = X;
        s.py = Y;
      }
      if (p > 0.5) {
        const q = easeOutCubic(clamp((p - 0.5) / 0.45, 0, 1)),
          z = Z * (1 - q) + 1 * q,
          sz = tW / z;
        g.globalAlpha = clamp((p - 0.5) * 4, 0, 1);
        g.font = `800 ${sz}px Manrope`;
        // The number flies out of the warp on its own, glowing, with no card.
        const m = g.measureText(c.text),
          th = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent || sz * 1.37;
        g.shadowColor = "#ffd76e80";
        g.shadowBlur = sz * 0.16;
        g.fillStyle = "#fff6dd";
        g.fillText(c.text, c.W / 2, c.H / 2);
        g.shadowBlur = 0;
        c.final({
          rect: {
            x: c.W / 2 - m.width / 2,
            y: c.H / 2 - th / 2,
            w: m.width,
            h: th,
          },
          el: cv,
        });
      }
      g.globalAlpha = 1;
    });
  },
);

/* ===== 19. Advent calendar ===== */
def(
  "advent",
  "ปฏิทินแอดเวนต์",
  "ประตูปฏิทินแอดเวนต์ 24 บานเปิดปิดสุ่มอย่างรวดเร็ว แล้วประตูใหญ่กลางจอเปิดออกเผยตัวเลข",
  async (c) => {
    const gw = Math.min(c.W * 0.78, c.H * 0.68 * 1.6),
      cs = (gw - 8 * 5) / 6;
    const grid = c.el("div", "adv");
    const days = [...Array(24).keys()]
      .map((i) => i + 1)
      .sort(() => Math.random() - 0.5);
    const cells = days.map((d, i) => {
      const e = c.el("div", "acell", grid);
      e.style.width = cs + "px";
      e.style.height = cs * 0.66 + "px";
      e.style.fontSize = cs * 0.2 + "px";
      e.textContent = c.label();
      const dr = c.el("div", "adoor " + (i % 2 ? "g" : "r"), e, d);
      dr.style.fontSize = cs * 0.28 + "px";
      return dr;
    });
    const tEnd = performance.now() + c.D * 0.5;
    let n = 0;
    while (performance.now() < tEnd) {
      if (!c.alive()) throw "abort";
      const dr = cells[ri(0, 23)];
      dr.parentNode.firstChild.textContent = c.label();
      dr.animate(
        [
          { transform: "rotateY(0)" },
          { transform: "rotateY(-110deg)", offset: 0.3 },
          { transform: "rotateY(-110deg)", offset: 0.75 },
          { transform: "rotateY(0)" },
        ],
        { duration: Math.min(1100, c.D * 0.32), easing: "ease-in-out" },
      );
      await c.wait(Math.max(25, ((120 - n * 6) * c.D) / 2000));
      n++;
    }
    grid.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "scale(.9)" },
      ],
      { duration: c.D * 0.1, fill: "forwards" },
    );
    const bw = c.fit(c.W * 0.6) * (c.len * 0.66 + 0.72) * 1.15,
      bh = c.fit(c.W * 0.6) * 1.6,
      big = c.el("div", "abig");
    big.style.width = bw + "px";
    big.style.height = bh + "px";
    const glow = c.el("div", "glow", big);
    c.card(big, c.fit(c.W * 0.6));
    const L = c.el("div", "leaf l", big, "<i></i>"),
      Rr = c.el("div", "leaf r", big, "<i></i>");
    big.animate(
      [
        { opacity: 0, transform: "scale(.85)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: c.D * 0.1, fill: "forwards" },
    );
    await c.wait(c.D * 0.15);
    L.animate(
      [{ transform: "rotateY(0)" }, { transform: "rotateY(-118deg)" }],
      {
        duration: c.D * 0.2,
        easing: "cubic-bezier(.3,.7,.3,1)",
        fill: "forwards",
      },
    );
    Rr.animate(
      [{ transform: "rotateY(0)" }, { transform: "rotateY(118deg)" }],
      {
        duration: c.D * 0.2,
        easing: "cubic-bezier(.3,.7,.3,1)",
        fill: "forwards",
      },
    );
    glow.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.15,
      fill: "forwards",
    });
    await c.wait(c.D * 0.22);
  },
);

/* ===== 20. Snowballs at the screen ===== */
// A splat of snow on the glass: an uneven blob, a spray of droplets and a few streaks,
// all one colour so pieces drawn apart still read as one splat.
function splatPath(r, k = 18) {
  // A soft, lumpy outline: a smooth closed curve through points at uneven radii, with
  // a few bigger lobes where the snow spread further.
  const lobes = new Set(Array.from({ length: 4 }, () => ri(0, k - 1))),
    pts = [];
  for (let j = 0; j < k; j++) {
    const a = (j / k) * Math.PI * 2,
      rr = r * (lobes.has(j) ? rand(1.08, 1.2) : rand(0.86, 1));
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  const f = (v) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let j = 0; j < k; j++) {
    const p0 = pts[(j - 1 + k) % k],
      p1 = pts[j],
      p2 = pts[(j + 1) % k],
      p3 = pts[(j + 2) % k];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}
function splatSpray(r, n) {
  // Droplets thrown out from the impact, stretched along their flight; a few long
  // tapered splashes reach out from the edge with a bead at the tip.
  const f = (v) => v.toFixed(1);
  let out = "";
  for (let j = 0; j < n; j++) {
    const a = rand(0, 6.28),
      d = r * rand(1.12, 1.7),
      s = r * rand(0.03, 0.09);
    out += `<ellipse transform="translate(${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)}) rotate(${f((a * 180) / Math.PI)})" rx="${f(s * rand(1.2, 1.9))}" ry="${f(s)}"/>`;
  }
  for (let j = 0; j < Math.round(n / 4); j++) {
    const a = rand(0, 6.28),
      c = Math.cos(a),
      sn = Math.sin(a),
      w = r * rand(0.07, 0.11),
      r0 = r * 0.82,
      r1 = r * rand(1.25, 1.5);
    out += `<path d="M${f(c * r0 - sn * w)} ${f(sn * r0 + c * w)}Q${f(c * (r0 + r1) * 0.5 - sn * w * 0.25)} ${f(sn * (r0 + r1) * 0.5 + c * w * 0.25)} ${f(c * r1)} ${f(sn * r1)}Q${f(c * (r0 + r1) * 0.5 + sn * w * 0.25)} ${f(sn * (r0 + r1) * 0.5 - c * w * 0.25)} ${f(c * r0 + sn * w)} ${f(sn * r0 - c * w)}Z"/><circle cx="${f(c * (r1 + w * 0.5))}" cy="${f(sn * (r1 + w * 0.5))}" r="${f(w * 0.55)}"/>`;
  }
  return out;
}
let sbId = 0;
const splatDefs = (id, r) =>
  `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${-r * 0.3}" cy="${-r * 0.35}" r="${r * 1.7}"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1f6fa"/><stop offset="1" stop-color="#c9dbe8"/></radialGradient></defs>`;
const SNOWBALL = `<svg viewBox="-50 -50 100 100"><defs><radialGradient id="sbb" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eaf2f8"/><stop offset="1" stop-color="#b9cfdf"/></radialGradient></defs><path d="${splatPath(44, 12)}" fill="url(#sbb)"/><g fill="#d6e4ee"><circle cx="12" cy="10" r="4"/><circle cx="-14" cy="16" r="3"/><circle cx="20" cy="-12" r="2.5"/></g></svg>`;
def(
  "snowball",
  "ปาก้อนหิมะ",
  "ก้อนหิมะลอยโค้งเข้ามาปาใส่หน้าจอทีละก้อน แตกแปะเป็นรอยหิมะ ก้อนสุดท้ายแปะกลางจอ แล้วหิมะค่อยๆ ร่วงหลุดออก เผยหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { W, H, D } = c,
      cx = W / 2,
      cy = H * 0.55,
      R = Math.min(W * 0.27, c.SH * 0.36);
    // The number sits behind the snow, on the glass, until the splat falls away.
    const card = c.card(c.el("div", "fx-c"), c.fit(R * 1.75)),
      layer = c.el("div", "sb-layer");
    card.style.opacity = 0;
    c.final(card);
    // Where each ball lands: two or three off to the sides first, the last one dead centre.
    const misses = shuffle([
      [0.2, 0.36],
      [0.8, 0.32],
      [0.17, 0.74],
      [0.83, 0.72],
      [0.5, 0.24],
    ])
      .slice(0, 3)
      .map(([x, y]) => [
        x * W + rand(-0.03, 0.03) * W,
        y * H,
        R * rand(0.42, 0.58),
      ]);
    const hits = [...misses, [cx, cy, R]],
      HIT = [0.14, 0.27, 0.4, 0.55].map((f) => f * D),
      FLY = Math.min(420, D * 0.16);
    const splats = [];
    const splat = (x, y, r, main) => {
      const id = "SB" + ++sbId,
        el = c.el("div", "sb-splat" + (main ? " main" : ""), layer);
      el.style.cssText += `left:${x}px;top:${y}px;width:${r * 4}px;height:${r * 4}px`;
      // The main splat is drawn as overlapping chunks, so it can break apart later.
      const chunks = main
        ? [
            [0, 0, 0.62],
            ...Array.from({ length: 7 }, (_, j) => {
              const a = (j / 7) * Math.PI * 2 + rand(-0.2, 0.2);
              return [
                Math.cos(a) * r * 0.5,
                Math.sin(a) * r * 0.5,
                rand(0.48, 0.6),
              ];
            }),
          ]
        : [[0, 0, 1]];
      el.innerHTML = `<svg viewBox="${-r * 2} ${-r * 2} ${r * 4} ${r * 4}">${splatDefs(id, r)}<g class="spray" fill="url(#${id})">${splatSpray(r, main ? 24 : 12)}</g>${chunks
        .map(
          ([x0, y0, s]) =>
            `<g class="chunk"><path transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)})" d="${splatPath(r * s, 14)}" fill="url(#${id})"/></g>`,
        )
        .join(
          "",
        )}<g fill="#d3e2ec" opacity=".8">${Array.from({ length: main ? 14 : 6 }, () => `<circle cx="${rand(-0.7, 0.7) * r}" cy="${rand(-0.7, 0.7) * r}" r="${rand(0.02, 0.05) * r}"/>`).join("")}</g></svg>`;
      el.animate(
        [
          { transform: "translate(-50%,-50%) scale(.25)", opacity: 0.6 },
          {
            transform: "translate(-50%,-50%) scale(1.08,.94)",
            opacity: 1,
            offset: 0.55,
          },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        ],
        { duration: 170, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" },
      );
      // Ice glints burst out from the impact.
      for (let j = 0; j < (main ? 10 : 6); j++) {
        const s = c.el("i", "sb-glint", layer),
          a = rand(0, 6.28),
          d = r * rand(0.9, 1.8);
        s.style.cssText += `left:${x}px;top:${y}px`;
        s.animate(
          [
            { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(${rand(0.6, 1.2)}) rotate(90deg)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(380, 620),
            easing: "cubic-bezier(.2,.7,.3,1)",
            fill: "forwards",
          },
        );
      }
      splats.push({ el, x, y, r, main, t: 0 });
      return el;
    };
    let shake = -1e9;
    hits.forEach(([x, y, r], k) => {
      const main = k === hits.length - 1,
        from = [k % 2 ? W * 1.05 : -W * 0.05, H * rand(0.85, 1.05)],
        ball = c.el("div", "sb-ball", layer, SNOWBALL);
      ball.style.opacity = 0;
      c.at(Math.max(0, HIT[k] - FLY), () => {
        ball.style.opacity = 1;
        // A lob toward the viewer: it arcs up and swells as it comes closer.
        const N = 8,
          frames = Array.from({ length: N + 1 }, (_, j) => {
            const q = j / N,
              px = from[0] + (x - from[0]) * q,
              py =
                from[1] + (y - from[1]) * q - Math.sin(q * Math.PI) * H * 0.22,
              sc = 0.12 + 0.9 * q * q;
            return {
              transform: `translate(${px}px,${py}px) translate(-50%,-50%) scale(${sc * (r / R)}) rotate(${q * 260}deg)`,
            };
          });
        ball.animate(frames, {
          duration: FLY,
          easing: "linear",
          fill: "forwards",
        });
      });
      c.at(HIT[k], () => {
        ball.remove();
        splat(x, y, r, main);
        shake = performance.now();
      });
    });
    // The centre splat crumbles: its chunks slide and drop away, the number shows through.
    const OPEN = D * 0.68;
    c.at(OPEN, () => {
      const m = splats.find((s) => s.main);
      if (!m) return;
      m.el.querySelectorAll(".chunk").forEach((g, j) => {
        const p = g.firstElementChild
            .getAttribute("transform")
            .match(/-?[\d.]+/g)
            .map(Number),
          dx = p[0] * 0.6 + rand(-0.15, 0.15) * R,
          drop = R * rand(1.6, 2.6);
        g.style.transformBox = "fill-box";
        g.style.transformOrigin = "center";
        g.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${dx * 0.3}px,${R * 0.12}px) rotate(${rand(-8, 8)}deg)`,
              opacity: 1,
              offset: 0.3,
            },
            {
              transform: `translate(${dx}px,${drop}px) rotate(${rand(-60, 60)}deg) scale(.7)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(520, 760),
            delay: j * 30,
            easing: "cubic-bezier(.5,0,.8,.6)",
            fill: "forwards",
          },
        );
      });
      m.el.querySelector(".spray").animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 500,
        delay: 200,
        fill: "forwards",
      });
      card.animate(
        [
          {
            opacity: 0,
            transform: "scale(.7)",
            filter: "brightness(1.8) blur(4px)",
          },
          {
            opacity: 1,
            transform: "scale(1.06)",
            filter: "brightness(1.2)",
            offset: 0.6,
          },
          { opacity: 1, transform: "none", filter: "none" },
        ],
        {
          duration: Math.min(700, D * 0.24),
          delay: 120,
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      );
      // The side splats slide down the glass and melt away.
      splats
        .filter((s) => !s.main)
        .forEach((s) =>
          s.el.animate(
            [
              { transform: "translate(-50%,-50%)", opacity: 1 },
              {
                transform: `translate(-50%,calc(-50% + ${s.r * 0.9}px)) scale(.92,1.1)`,
                opacity: 0,
              },
            ],
            { duration: 900, easing: "ease-in", fill: "forwards" },
          ),
        );
    });
    await c.loop((t) => {
      if (t > D) return false;
      const k = Math.max(0, 1 - (performance.now() - shake) / 180);
      layer.style.transform = k
        ? `translate(${Math.sin(t / 9) * 6 * k}px,${Math.cos(t / 11) * 4 * k}px)`
        : "";
    });
  },
);

/* ===== N1. Guiding star ===== */
const STAR4 = `<svg viewBox="0 0 24 24"><path fill="#ffe7a8" d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z"/></svg>`;
def(
  "star",
  "ดาวนำทาง",
  "ท้องฟ้ามืดลง ดาวดวงใหญ่เคลื่อนผ่านฟ้าทิ้งประกาย แล้วหยุดส่องแสงลงมาเผยตัวเลขทีละหลัก",
  async (c) => {
    const sky = c.el("div", "sky");
    sky.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.2,
      fill: "forwards",
    });
    const { g } = c.canvas();
    const stars = Array.from({ length: 120 }, () => ({
      x: rand(0, c.W),
      y: rand(0, c.H * 0.85),
      r: rand(0.4, 1.6),
      p: rand(0, 6),
    }));
    const S = Math.min(c.H * 0.16, c.W * 0.1),
      st = c.el("div", "bstar", c.root, STAR4);
    st.style.width = st.style.height = S + "px";
    const beam = c.el("div", "sbeam");
    const row = c.el("div", "srow", c.center());
    c.final(row);
    row.style.fontSize = c.fit(c.W * 0.5) * 0.9 + "px";
    row.style.marginTop = c.H * 0.16 + "px";
    const sp = c.digits.map(() => c.el("span", "", row, "✦"));
    const end = { x: c.W / 2, y: c.H * 0.27 },
      P = [
        { x: -S, y: c.H * 0.5 },
        { x: c.W * 0.25, y: -c.H * 0.05 },
        { x: c.W * 0.85, y: c.H * 0.02 },
        end,
      ];
    const bz = (t, k) =>
      (1 - t) ** 3 * P[0][k] +
      3 * (1 - t) ** 2 * t * P[1][k] +
      3 * (1 - t) * t * t * P[2][k] +
      t ** 3 * P[3][k];
    const trail = [],
      T1 = c.D * 0.55;
    c.stops(0.62, 0.95).forEach((s, i) =>
      c.at(s, () => {
        sp[i].textContent = c.digits[i];
        sp[i].classList.add("on");
      }),
    );
    c.at(T1, () =>
      beam.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: c.D * 0.15,
        fill: "forwards",
      }),
    );
    beam.style.clipPath = `polygon(${end.x - S * 0.15}px ${end.y}px,${end.x + S * 0.15}px ${end.y}px,${c.W * 0.8}px ${c.H * 0.92}px,${c.W * 0.2}px ${c.H * 0.92}px)`;
    await c.loop((t) => {
      if (t > c.D) return false;
      g.clearRect(0, 0, c.W, c.H);
      g.fillStyle = "#fff";
      for (const s of stars) {
        g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 300 + s.p));
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, 6.29);
        g.fill();
      }
      const u = easeInOut(Math.min(1, t / T1)),
        x = bz(u, "x"),
        y = bz(u, "y");
      st.style.transform = `translate(${x - S / 2}px,${y - S / 2}px) rotate(${t / 6}deg)`;
      if (t < T1 + 100)
        for (let k = 0; k < 4; k++)
          trail.push({
            x: x + rand(-4, 4),
            y: y + rand(-4, 4),
            vx: rand(-0.5, 0.5),
            vy: rand(0.2, 1),
            l: 0,
            m: rand(25, 50),
            r: rand(1, 2.6),
          });
      g.fillStyle = "#ffe7a8";
      for (const p of trail) {
        p.x += p.vx;
        p.y += p.vy;
        p.l++;
        g.globalAlpha = clamp(1 - p.l / p.m, 0, 1);
        g.beginPath();
        g.arc(p.x, p.y, p.r, 0, 6.29);
        g.fill();
      }
      for (let i = trail.length - 1; i >= 0; i--)
        if (trail[i].l > trail[i].m) trail.splice(i, 1);
      g.globalAlpha = 1;
      if (t > T1)
        sp.forEach((s, i) => {
          if (!s.classList.contains("on") && Math.random() < 0.4)
            s.textContent = c.rd(i);
        });
    });
  },
);

/* ===== N2. Candles ===== */
def(
  "candles",
  "เทียนแห่งความหวัง",
  "ไฟบนเวทีหรี่ลง ตัวเลขเหนือเทียนเห็นรางๆ ในความมืด ประกายไฟเดินไปจุดเทียนทีละเล่ม แสงเทียนทำให้ตัวเลขสว่างชัดทีละหลัก",
  async (c) => {
    const dim = c.el("div", "dimmer");
    dim.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: c.D * 0.15,
      fill: "forwards",
    });
    const row = c.el("div", "candles", c.center());
    row.style.fontSize =
      Math.min(c.SH * 0.13, (c.W * 0.5) / c.len / 1.6) + "px";
    const cs = c.digits.map((d, i) => {
      const col = c.el("div", "cand", row),
        // The digit is there from the start, faint in the dark until its candle lights.
        dg = c.el("div", "cdig", col, d),
        fl = c.el("div", "cflame", col, "<i></i>");
      const body = c.el("div", "cbody", col);
      c.el("div", "cbase", col);
      body.style.height = 2.2 + (i % 2) * 0.4 + "em";
      return { dg, fl, col };
    });
    c.final(cs.map((o) => o.dg));
    const spark = c.el("div", "cspark"),
      stops = c.stops(0.18, 0.9);
    let prev = { x: -20, y: c.H * 0.7 },
      t0 = performance.now();
    for (let i = 0; i < c.len; i++) {
      const w = c.rel(cs[i].fl),
        to = { x: w.x, y: w.y + w.h * 0.3 },
        mv = Math.min(450, (stops[i] - (i ? stops[i - 1] : 0)) * 0.7);
      const lead = stops[i] - mv - (performance.now() - t0);
      if (lead > 0) await c.wait(lead);
      await spark.animate(
        [
          { transform: `translate(${prev.x}px,${prev.y}px)`, opacity: 1 },
          {
            transform: `translate(${(prev.x + to.x) / 2}px,${Math.min(prev.y, to.y) - c.H * 0.08}px)`,
            opacity: 1,
            offset: 0.5,
          },
          { transform: `translate(${to.x}px,${to.y}px)`, opacity: 1 },
        ],
        { duration: mv, easing: "ease-in-out", fill: "forwards" },
      ).finished;
      if (!c.alive()) throw "abort";
      prev = to;
      cs[i].col.classList.add("lit");
      cs[i].dg.textContent = c.digits[i];
      cs[i].dg.classList.add("locked-flash");
    }
    spark.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
      fill: "forwards",
    });
    await c.wait(Math.max(0, c.D - (performance.now() - t0)));
  },
);

/* ===== N3. Bells ===== */
const BELL = `<svg viewBox="0 0 100 110"><defs><linearGradient id="bg1" x1="0" x2="1"><stop offset="0" stop-color="#9c7a3b"/><stop offset=".45" stop-color="#f6dea0"/><stop offset="1" stop-color="#8e6a2b"/></linearGradient></defs><circle cx="50" cy="99" r="8" fill="#b89048"/><path d="M50 8 C30 8 24 28 24 50 C24 70 16 78 8 88 L92 88 C84 78 76 70 76 50 C76 28 70 8 50 8Z" fill="url(#bg1)"/><rect x="6" y="86" width="88" height="7" rx="3.5" fill="#c9a24f"/><circle cx="50" cy="7" r="6" fill="none" stroke="#c9a24f" stroke-width="3"/></svg>`;
def(
  "bells",
  "ระฆังคริสต์มาส",
  "ระฆังทองคู่แกว่งแรงขึ้น ทุกครั้งที่ระฆังดังมีคลื่นเสียงและโน้ตเพลงลอยออกมา แล้วล็อกตัวเลขทีละหลัก",
  async (c) => {
    const B = Math.min(c.SH * 0.4, c.W * 0.16),
      grp = c.el("div", "bells");
    grp.style.cssText += `left:${c.W / 2}px;top:${c.H * 0.22}px;font-size:${B / 5}px`;
    c.el("div", "bbow", grp, "<b></b><b></b><i></i>");
    const L = c.el("div", "bell", grp, BELL),
      R = c.el("div", "bell", grp, BELL);
    [L, R].forEach((b) => {
      b.style.width = B + "px";
      b.style.height = B * 1.1 + "px";
    });
    L.style.left = -B * 0.95 + "px";
    R.style.left = -B * 0.05 + "px";
    const ban = c.el("div", "bban", c.center());
    ban.style.fontSize = c.fit(c.W * 0.42) * 0.7 + "px";
    ban.style.marginTop = c.SH * 0.55 + "px";
    const sp = c.digits.map(() => c.el("span", "", ban, "0"));
    c.final(ban);
    const ding = (b) => {
      const r = c.rel(b);
      for (let k = 0; k < 2; k++) {
        const w = c.el("div", "wave");
        w.style.cssText += `left:${r.x}px;top:${r.y + r.h * 0.25}px;width:${B * 0.8}px;height:${B * 0.8}px`;
        w.animate(
          [
            { transform: "translate(-50%,-50%) scale(.3)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 },
          ],
          { duration: 700, delay: k * 120, fill: "both" },
        ).finished.then(() => w.remove());
      }
      for (let k = 0; k < 3; k++) {
        const n = c.el("span", "note", c.root, "♪♫♬"[k]);
        n.style.left = r.x + "px";
        n.style.top = r.y + "px";
        n.style.fontSize = B * 0.22 + "px";
        n.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${rand(-1, 1) * B}px,${-rand(0.4, 0.9) * B}px) rotate(${rand(-30, 30)}deg)`,
              opacity: 0,
            },
          ],
          { duration: 900, fill: "forwards" },
        ).finished.then(() => n.remove());
      }
    };
    c.stops(0.3, 0.92).forEach((s, i) =>
      c.at(s, () => {
        sp[i].textContent = c.digits[i];
        sp[i].classList.add("locked", "locked-flash");
        ding(i % 2 ? R : L);
      }),
    );
    let last = 0;
    await c.loop((t) => {
      const p = t / c.D;
      if (p >= 1) return false;
      const per = 150 - 50 * p,
        a = Math.sin(t / per) * (10 + p * 22);
      L.style.transform = `rotate(${a}deg)`;
      R.style.transform = `rotate(${-a}deg)`;
      sp.forEach((s, i) => {
        if (!s.classList.contains("locked") && Math.random() < 0.3)
          s.textContent = c.rd(i);
      });
      const side = Math.sign(Math.cos(t / per));
      if (side !== last) {
        last = side;
        if (Math.random() < 0.35) ding(side > 0 ? L : R);
      }
    });
  },
);

// Envelope dress: address lines, a Christmas stamp with a North Pole postmark, and
// holly on the flap by the seal.
const ENV_DECO = `<i class="env-addr"></i><i class="env-stamp"><b>✦</b><small>24</small></i><i class="env-pm"><svg viewBox="0 0 130 60"><circle cx="30" cy="30" r="24" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="30" cy="30" r="17" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="30" y="28" text-anchor="middle" font-size="8.5" font-weight="800" fill="currentColor" font-family="Manrope,sans-serif">N·POLE</text><text x="30" y="38.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" font-family="Manrope,sans-serif">24 DEC</text><path d="M60 18q8-5 16 0t16 0t16 0t16 0M60 30q8-5 16 0t16 0t16 0t16 0M60 42q8-5 16 0t16 0t16 0t16 0" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></i>`;
const ENV_HOLLY = `<i class="env-holly"><svg viewBox="0 0 60 30"><path d="M30 18C22 8 10 10 3 6c5 6 3 10 7 12-4 2-2 6-7 10 9-4 19-2 27-10Z" fill="#2f6b52"/><path d="M30 18c8-10 20-8 27-12-5 6-3 10-7 12 4 2 2 6 7 10-9-4-19-2-27-10Z" fill="#3a7d60"/><path d="M30 18 8 9M30 18l22-9" stroke="#1f4d3a" stroke-width="1"/><circle cx="25.5" cy="16" r="4" fill="#c8312f"/><circle cx="34.5" cy="16" r="4" fill="#a82325"/><circle cx="30" cy="11" r="4" fill="#d8403a"/><circle cx="29" cy="9.6" r="1.2" fill="#fff" opacity=".6"/></svg></i>`;
/* ===== N4. Letter from the North Pole ===== */
def(
  "letter",
  "จดหมายจากขั้วโลกเหนือ",
  "ซองจดหมายบินเข้ามา ตราประทับแตก ฝาซองเปิด จดหมายเลื่อนออกมาพร้อมหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const E = Math.min(c.W * 0.4, c.SH * 0.95),
      EH = E * 0.62,
      wrap = c.el("div", "envw", c.center());
    wrap.style.width = E + "px";
    wrap.style.height = EH + "px";
    wrap.style.marginTop = EH * 0.75 + "px";
    c.el("div", "env-back", wrap);
    const letter = c.el(
      "div",
      "letter",
      wrap,
      `<small>NORTH POLE · CHRISTMAS POST</small><div class="lnum"></div><em>ถึง ผู้ได้รับรางวัล ✦</em>`,
    );
    const ln = letter.querySelector(".lnum");
    c.final(ln);
    ln.style.fontSize = c.fit(E * 0.75) * 0.8 + "px";
    ln.style.color = "#163e33";
    ln.textContent = c.label();
    c.el("div", "env-front", wrap).style.fontSize = E / 10 + "px";
    c.el("div", "env-deco", wrap, ENV_DECO).style.fontSize = E / 10 + "px";
    const flap = c.el("div", "env-flap", wrap, ENV_HOLLY),
      seal = c.el("div", "seal", wrap, "✦");
    flap.style.fontSize = E / 10 + "px";
    seal.style.width = seal.style.height = E * 0.14 + "px";
    seal.style.fontSize = E * 0.06 + "px";
    await wrap.animate(
      [
        {
          transform: `translate(${c.W * 0.7}px,${-c.H * 0.3}px) rotate(25deg) scale(.6)`,
        },
        { transform: "rotate(-4deg)", offset: 0.8 },
        { transform: "none" },
      ],
      { duration: c.D * 0.2, easing: "cubic-bezier(.2,.7,.3,1)" },
    ).finished;
    await wrap.animate(
      [
        { transform: "rotate(0)" },
        { transform: "rotate(-3deg)" },
        { transform: "rotate(3deg)" },
        { transform: "rotate(0)" },
      ],
      { duration: c.D * 0.1 },
    ).finished;
    seal.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: "translate(-50%,-50%) scale(1.7)", opacity: 0 },
      ],
      { duration: c.D * 0.08, fill: "forwards" },
    );
    flap.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: c.D * 0.07,
      fill: "forwards",
    });
    const fa = flap.animate(
      [{ transform: "rotateX(0)" }, { transform: "rotateX(180deg)" }],
      { duration: c.D * 0.15, easing: "ease-in-out", fill: "forwards" },
    );
    c.at(c.D * 0.075, () => (flap.style.zIndex = 0));
    await fa.finished;
    letter.animate(
      [{ transform: "none" }, { transform: `translateY(${-EH * 0.7}px)` }],
      {
        duration: c.D * 0.2,
        easing: "cubic-bezier(.3,.8,.3,1)",
        fill: "forwards",
      },
    );
    await c.loop((t) => {
      if (t > c.D * 0.27) return false;
      if (Math.random() < 0.35) ln.textContent = c.label();
    });
    ln.textContent = c.text;
    ln.classList.add("locked-flash");
  },
);

/* ===== N5. Frosted window ===== */
def(
  "frost",
  "หน้าต่างฝ้าน้ำแข็ง",
  "ไอเย็นเกาะหน้าต่างจนเป็นฝ้า แล้วฝ้าค่อยๆ ละลายจากกลางกระจกเผยหมายเลขด้านใน",
  async (c) => {
    const Wd = Math.min(c.W * 0.5, c.SH * 0.95 * 1.2),
      win = c.el("div", "fwin", c.center());
    win.style.width = Wd + "px";
    win.style.height = Wd * 0.8 + "px";
    const glass = c.el("div", "fglass", win),
      card = c.card(glass, c.fit(Wd * 0.8));
    card.textContent = c.label();
    await c.wait(16);
    const gw = glass.clientWidth,
      gh = glass.clientHeight,
      { g } = c.canvas(glass, gw, gh);
    // The frost texture at screen resolution, so it is not soft on high-DPI screens.
    const dpr = devicePixelRatio || 1;
    const fr = document.createElement("canvas");
    fr.width = gw * dpr;
    fr.height = gh * dpr;
    const f = fr.getContext("2d");
    f.scale(dpr, dpr);
    const grd = f.createRadialGradient(
      gw / 2,
      gh / 2,
      Math.min(gw, gh) * 0.1,
      gw / 2,
      gh / 2,
      Math.max(gw, gh) * 0.7,
    );
    grd.addColorStop(0, "rgba(214,231,240,.86)");
    grd.addColorStop(1, "rgba(238,246,250,.97)");
    f.fillStyle = grd;
    f.fillRect(0, 0, gw, gh);
    f.strokeStyle = "rgba(255,255,255,.6)";
    f.lineCap = "round";
    const br = (x, y, a, len, w, d) => {
      if (d > 4 || len < 3) return;
      const x2 = x + Math.cos(a) * len,
        y2 = y + Math.sin(a) * len;
      f.lineWidth = w;
      f.beginPath();
      f.moveTo(x, y);
      f.lineTo(x2, y2);
      f.stroke();
      br(x2, y2, a + rand(-0.3, 0.3), len * 0.75, w * 0.7, d + 1);
      if (Math.random() < 0.7)
        br(
          (x + x2) / 2,
          (y + y2) / 2,
          a + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 1.1),
          len * 0.5,
          w * 0.6,
          d + 1,
        );
    };
    for (let i = 0; i < 90; i++)
      br(
        rand(0, gw),
        rand(0, gh),
        rand(0, 6.28),
        rand(gh * 0.05, gh * 0.16),
        rand(1, 2.2),
        0,
      );
    for (let i = 0; i < 1400; i++) {
      f.fillStyle = `rgba(255,255,255,${rand(0.1, 0.5)})`;
      f.fillRect(rand(0, gw), rand(0, gh), 1.4, 1.4);
    }
    const maxR = (Math.hypot(gw, gh) / 2) * 1.25,
      nz = Array.from({ length: 36 }, () => rand(0.8, 1.2));
    const draw = (r, soft) => {
      g.clearRect(0, 0, gw, gh);
      g.globalCompositeOperation = "source-over";
      g.drawImage(fr, 0, 0, gw, gh);
      if (r <= 0) return;
      g.globalCompositeOperation = "destination-out";
      g.filter = `blur(${soft}px)`;
      g.beginPath();
      for (let k = 0; k <= 36; k++) {
        const a = (k / 36) * 6.283,
          rr = r * nz[k % 36],
          x = gw / 2 + Math.cos(a) * rr,
          y = gh / 2 + Math.sin(a) * rr * 0.85;
        k ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.fill();
      g.filter = "none";
    };
    const T1 = c.D * 0.38,
      T2 = c.D * 0.48,
      T3 = c.D;
    await c.loop((t) => {
      if (t > T3) return false;
      if (t < T1) {
        draw(maxR * (1 - easeOutCubic(t / T1)), 6);
        if (Math.random() < 0.3) card.textContent = c.label();
      } else if (t < T2) {
        draw(0, 0);
        card.textContent = c.text;
      } else {
        nz.forEach(
          (n, i) => (nz[i] = clamp(n + rand(-0.04, 0.04), 0.75, 1.25)),
        );
        draw(maxR * easeInOut((t - T2) / (T3 - T2)), 10);
      }
    });
  },
);

/* ===== N6. Storybook ===== */
// The pages tell the first Christmas in order, one small picture and a line each.
// People: feet at (0,0), 30 units tall, a robe, a head cloth and a face.
const NV_SKIN = "#e2b48c";
const nvFig = (
  x,
  y,
  s,
  robe,
  hood,
  { kneel = false, crown = false, staff = false } = {},
) => {
  const k = kneel ? 8 : 0;
  return `<g transform="translate(${x} ${y}) scale(${s})">${staff ? `<path d="M7 0V-31" stroke="#6b4a2b" stroke-width="1.4"/><path d="M7 -31q4 0 3 4" stroke="#6b4a2b" stroke-width="1.4" fill="none"/>` : ""}<path d="M-3 ${-23 + k}L3 ${-23 + k}L${kneel ? 8 : 6} 0L${kneel ? -7 : -6} 0Z" fill="${robe}"/><path d="M-4.6 ${-21 + k}Q-5.4 ${-31.5 + k} 0 ${-31.5 + k}Q5.4 ${-31.5 + k} 4.6 ${-21 + k}L3.2 ${-23 + k}L-3.2 ${-23 + k}Z" fill="${hood}"/><circle cx="0" cy="${-26 + k}" r="3.3" fill="${NV_SKIN}"/>${crown ? `<path d="M-3.4 ${-30.5 + k}l1.1-3 1.2 2 1.1-2.8 1.1 2.8 1.2-2 1.1 3Z" fill="#f4ecd6" stroke="#b8a77f" stroke-width=".4"/>` : ""}</g>`;
};
const nvAngel = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 -20Q-16 -30 -15 -12Q-10 -14 -3 -12Z" fill="#eef3ff"/><path d="M2 -20Q16 -30 15 -12Q10 -14 3 -12Z" fill="#eef3ff"/><path d="M-3 -23L3 -23L7 0L-7 0Z" fill="#fff"/><circle cx="0" cy="-26" r="3.4" fill="${NV_SKIN}"/><path d="M-3.4 -27q.4-3.6 3.4-3.6t3.4 3.6q-1.6-1.6-3.4-1.6t-3.4 1.6Z" fill="#e9d9b0"/><ellipse cx="0" cy="-32" rx="4" ry="1.2" fill="none" stroke="#fff6d6" stroke-width="1"/></g>`;
// A soft halo of light: rings fading out, no hard edge.
const nvGlow = (x, y, r) =>
  [1, 0.72, 0.48, 0.28]
    .map(
      (f) =>
        `<circle cx="${x}" cy="${y}" r="${r * f}" fill="#fff8de" opacity=".07"/>`,
    )
    .join("");
const nvStar = (x, y, r) =>
  `${nvGlow(x, y, r * 2.6)}<path d="M${x} ${y - r * 1.8}L${x + r * 0.32} ${y - r * 0.32}L${x + r * 1.8} ${y}L${x + r * 0.32} ${y + r * 0.32}L${x} ${y + r * 1.8}L${x - r * 0.32} ${y + r * 0.32}L${x - r * 1.8} ${y}L${x - r * 0.32} ${y - r * 0.32}Z" fill="#fffdf2"/>`;
const nvBaby = (x, y) =>
  `<path d="M${x - 9} ${y - 5}H${x + 9}L${x + 7} ${y + 1}H${x - 7}Z" fill="#8a6038"/><path d="M${x - 6} ${y + 1}l-2 5M${x + 6} ${y + 1}l2 5" stroke="#6b4a2b" stroke-width="1.3"/><path d="M${x - 9} ${y - 5}q4-2.4 9-1.6q5-.8 9 1.6" fill="#d9c58f"/><ellipse cx="${x + 1}" cy="${y - 6.2}" rx="5" ry="2.2" fill="#fbf6e9"/><circle cx="${x - 4}" cy="${y - 6.6}" r="1.9" fill="${NV_SKIN}"/>`;
const nvSheep = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0v3M3 0v3" stroke="#3a3a3a" stroke-width="1"/><g fill="#f6f3ea"><circle cx="-3" cy="-2" r="3"/><circle cx="1" cy="-3" r="3.2"/><circle cx="4" cy="-1" r="2.6"/><circle cx="-1" cy="0" r="2.8"/></g><ellipse cx="-6.4" cy="-2.6" rx="1.8" ry="1.4" fill="#3a3a3a"/></g>`;
const nvSky = (id, a, b) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="70" fill="url(#${id})"/>`;
const nvDots = (pts) =>
  pts
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r=".6" fill="#fff" opacity=".8"/>`,
    )
    .join("");
let nvN = 0;
const NATIVITY = [
  [
    "ทูตสวรรค์แจ้งข่าวดีแก่มารีย์",
    (u) =>
      `${nvSky(u, "#f3ead8", "#e7dcc4")}<path d="M62 8h22v34H62Z" fill="#c9d8ea"/><path d="M62 8a11 11 0 0 1 22 0" fill="#c9d8ea"/><path d="M73 -3V42M62 22H84" stroke="#a7906a" stroke-width="1.2"/><path d="M0 56H100V70H0Z" fill="#cdb894"/><path d="M14 4L40 56H-6Z" fill="#fff8de" opacity=".35"/>${nvAngel(22, 50, 1.25)}${nvFig(64, 58, 1.2, "#3f6fb0", "#f4f1ea", { kneel: true })}`,
  ],
  [
    "โยเซฟกับมารีย์ไปเบธเลเฮม",
    (u) =>
      `${nvSky(u, "#1c2a4a", "#34507a")}${nvDots([
        [10, 8],
        [26, 14],
        [44, 6],
        [70, 10],
        [88, 18],
        [58, 20],
      ])}<path d="M0 50Q30 38 60 46T100 42V70H0Z" fill="#4f6b53"/><path d="M0 58Q40 52 100 58V70H0Z" fill="#c2ae86"/><g transform="translate(60 58)"><ellipse cx="0" cy="-9" rx="10" ry="5" fill="#9a958e"/><path d="M-7 -6v8M-3 -5v7M4 -5v7M8 -6v8" stroke="#7d7870" stroke-width="1.6"/><path d="M8 -11l6-5 2 3-6 4Z" fill="#9a958e"/><path d="M13 -16l-1-4M15 -15l1-4" stroke="#7d7870" stroke-width="1.2"/></g>${nvFig(60, 48, 0.75, "#3f6fb0", "#f4f1ea", { kneel: true })}${nvFig(34, 58, 1.15, "#7a5638", "#3f7a5a", { staff: true })}`,
  ],
  [
    "ในเมืองไม่มีห้องว่างเลย",
    (u) =>
      `${nvSky(u, "#1c2a4a", "#2c4268")}${nvDots([
        [8, 10],
        [30, 6],
        [92, 8],
        [78, 16],
      ])}<path d="M48 22H96V60H48Z" fill="#a98b66"/><path d="M44 24L72 8L100 24Z" fill="#6b4a2b"/><path d="M64 36h12v24H64Z" fill="#fff1c9"/><path d="M84 32h7v7h-7Z" fill="#fff1c9"/><path d="M0 60H100V70H0Z" fill="#b9a47c"/>${nvFig(70, 60, 0.95, "#8a6a4a", "#d8c9a6")}${nvFig(22, 61, 1.15, "#7a5638", "#3f7a5a", { staff: true })}${nvFig(38, 61, 1.05, "#3f6fb0", "#f4f1ea")}`,
  ],
  [
    "พระเยซูประสูติในรางหญ้า",
    (u) =>
      `${nvSky(u, "#1a2546", "#2e3f68")}${nvStar(50, 8, 3)}<path d="M50 9V22" stroke="#fffdf2" stroke-width=".6" opacity=".5"/><path d="M14 30L50 16L86 30Z" fill="#6b4a2b"/><path d="M20 30V62M80 30V62" stroke="#5a3d22" stroke-width="3"/><path d="M22 30H78V62H22Z" fill="#3a2a1c" opacity=".55"/><path d="M0 62H100V70H0Z" fill="#c9b47e"/>${nvBaby(50, 56)}${nvFig(34, 62, 1.05, "#3f6fb0", "#f4f1ea", { kneel: true })}${nvFig(68, 62, 1.15, "#7a5638", "#3f7a5a", { staff: true })}`,
  ],
  [
    "คนเลี้ยงแกะได้รับข่าวดี",
    (u) =>
      `${nvSky(u, "#16213f", "#2b3d63")}${nvGlow(70, 20, 22)}${nvAngel(70, 32, 0.95)}<path d="M0 48Q40 40 100 50V70H0Z" fill="#3f5e47"/>${nvSheep(40, 60)}${nvSheep(54, 63, 0.9)}${nvSheep(84, 62, 1.05)}${nvFig(16, 64, 1.1, "#8a6a4a", "#c9b48a", { staff: true })}${nvFig(28, 64, 0.95, "#5f6b4a", "#d8c9a6")}`,
  ],
  [
    "ดาวนำทางนักปราชญ์มา",
    (u) =>
      `${nvSky(u, "#121a36", "#2c2a52")}${nvDots([
        [10, 22],
        [24, 8],
        [40, 16],
        [56, 6],
        [92, 26],
      ])}${nvStar(80, 12, 4)}<path d="M80 16L30 52" stroke="#fffdf2" stroke-width="4" opacity=".06"/><path d="M0 54Q30 46 60 52T100 50V70H0Z" fill="#8f7a5c"/>${nvFig(26, 62, 1.05, "#b23a48", "#e9dcc0", { crown: true })}${nvFig(42, 61, 1.05, "#6b4a9a", "#e9dcc0", { crown: true })}${nvFig(58, 60, 1.05, "#2f7a5a", "#e9dcc0", { crown: true })}`,
  ],
  [
    "นักปราชญ์ถวายของขวัญ",
    (u) =>
      `${nvSky(u, "#1a2546", "#2e3f68")}${nvStar(76, 8, 2.6)}<path d="M54 28L78 18L102 28Z" fill="#6b4a2b"/><path d="M58 28V62M98 28V62" stroke="#5a3d22" stroke-width="2.6"/><path d="M0 62H100V70H0Z" fill="#c9b47e"/>${nvBaby(80, 58)}${nvFig(66, 62, 0.95, "#3f6fb0", "#f4f1ea", { kneel: true })}${nvFig(14, 62, 1, "#b23a48", "#e9dcc0", { crown: true, kneel: true })}${nvFig(30, 62, 1, "#6b4a9a", "#e9dcc0", { crown: true, kneel: true })}${nvFig(46, 62, 1, "#2f7a5a", "#e9dcc0", { crown: true, kneel: true })}<rect x="18" y="55" width="5" height="4" fill="#8a6038"/><path d="M33.5 59l1.5-5 1.5 5Z" fill="#c9c2d6"/><rect x="49.5" y="55" width="4" height="4" rx="1" fill="#a7b8c9"/>`,
  ],
];
const nvPage = ([cap, art], n, P) =>
  `<div class="st"><svg viewBox="0 0 100 70">${art("nv" + ++nvN)}</svg><p class="st-cap">${cap}</p></div><em>${n}</em>`;
def(
  "book",
  "หนังสือนิทานคริสต์มาส",
  "หนังสือนิทานเปิดออก แต่ละหน้าเล่าเรื่องคริสต์มาสแรกตามลำดับ ตั้งแต่ทูตสวรรค์แจ้งข่าวแก่มารีย์ จนนักปราชญ์ถวายของขวัญ แล้วหน้าสุดท้ายเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const P = Math.min(c.W * 0.28, (c.SH * 0.92) / 1.3),
      book = c.el("div", "book", c.center());
    book.style.cssText += `width:${2 * P}px;height:${P * 1.3}px;font-size:${P * 0.08}px`;
    c.el(
      "div",
      "pg left",
      book,
      `<div class="pg-in"><span class="pg-deco">✦</span><p>Merry Christmas</p></div>`,
    );
    const rb = c.el(
      "div",
      "pg right",
      book,
      `<small class="pg-cap">ขอแสดงความยินดีกับ</small>`,
    );
    c.card(rb, c.fit(P * 0.8));
    // Four leaves: the story runs front, back, front, back… from the angel's news to
    // the wise men's gifts, and the last back page faces the winner's number.
    const K = 4,
      leaves = [];
    for (let i = 0; i <= K; i++) {
      const lf = c.el("div", "leaf", book);
      lf.style.zIndex = K + 10 - i;
      const fr = c.el("div", "lf front" + (i ? "" : " cover"), lf),
        bk = c.el("div", "lf back" + (i ? "" : " endpaper"), lf);
      if (!i)
        fr.innerHTML = `<div class="cov"><span>The First</span><span>Christmas</span><i>✦</i></div>`;
      else {
        fr.innerHTML = nvPage(NATIVITY[2 * i - 2], 2 * i - 1, P);
        bk.innerHTML =
          i === K
            ? `<div class="pg-in"><span class="pg-deco">✦</span><p>Merry Christmas</p><small class="pg-cap">พระผู้ช่วยให้รอดบังเกิดแล้ว</small></div>`
            : nvPage(NATIVITY[2 * i - 1], 2 * i, P);
      }
      leaves.push(lf);
    }
    const flip = (lf, dur, i) => {
      const a = lf.animate(
        [{ transform: "rotateY(0)" }, { transform: "rotateY(-180deg)" }],
        { duration: dur, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" },
      );
      setTimeout(() => (lf.style.zIndex = 20 + i), dur / 2);
      return a.finished;
    };
    book.animate(
      [
        { opacity: 0, transform: `translateX(${-P / 2}px) scale(.85)` },
        { opacity: 1, transform: `translateX(${-P / 2}px)` },
        { transform: "none" },
      ],
      { duration: c.D * 0.3, easing: "ease-in-out", fill: "forwards" },
    );
    await c.wait(c.D * 0.1);
    await flip(leaves[0], c.D * 0.2, 0);
    const w = Array.from(
        { length: K },
        (_, j) => 0.6 + 2 * Math.pow(j / (K - 1), 3),
      ),
      ws = w.reduce((a, b) => a + b, 0),
      budget = c.D * 0.62;
    for (let j = 1; j <= K; j++) {
      const d = (budget * w[j - 1]) / ws,
        fp = flip(leaves[j], d * 1.5, j);
      await c.wait(d * (j === K ? 1.5 : 1));
      if (j === K) await fp;
    }
  },
);

/* ===== N9. Toy train ===== */
def(
  "train",
  "รถไฟของเล่น",
  "รถไฟของเล่นแล่นเข้ามาบนราง ตู้สินค้าบรรทุกกล่องตัวเลขที่สลับไปมา พอรถไฟจอด กล่องล็อกตัวเลขทีละตู้",
  async (c) => {
    const U = Math.min(c.SH * 0.42, (c.W * 0.8) / (c.len * 1.06 + 1.5)),
      wrap = c.el("div", "trainw", c.center());
    wrap.style.fontSize = U + "px";
    wrap.style.marginTop = c.SH * 0.1 + "px";
    c.el("i", "rail", wrap);
    const tr = c.el("div", "train", wrap);
    // Red and green wagons in turn, each carrying a box tied with a bow.
    const crates = c.digits.map((_, i) => {
      const w = c.el(
        "div",
        "wag " + ((c.digits.length - i) % 2 ? "red" : "grn"),
        tr,
      );
      c.el("i", "whl l", w);
      c.el("i", "whl r", w);
      const k = c.el("div", "crate", w);
      c.el("i", "bow", k, "<i></i>");
      return c.el("b", "", k, c.rd(i));
    });
    c.final(crates);
    const eng = c.el(
      "div",
      "eng",
      tr,
      '<i class="cab"><b></b><i class="snow"></i></i><i class="boil"><i class="wreath"></i></i><i class="chim"></i><i class="lamp"></i><i class="cbow"><i></i></i><i class="whl l"></i><i class="whl m"></i><i class="whl r"></i>',
    );
    const wheels = [...tr.querySelectorAll(".whl")],
      chim = eng.querySelector(".chim"),
      T1 = c.D * 0.48;
    c.stops(0.56, 0.96).forEach((s, i) =>
      c.at(s, () => {
        const b = crates[i];
        b.textContent = c.digits[i];
        b.classList.add("on");
        const k = b.parentNode;
        k.classList.add("locked-flash");
        k.animate(
          [
            { transform: "none" },
            { transform: "translateY(-.15em)" },
            { transform: "none" },
          ],
          { duration: 220, easing: "ease-out" },
        );
      }),
    );
    const puff = (sz, dx) => {
      const r = c.rel(chim),
        p = c.el("i", "puff");
      p.style.width = p.style.height = sz + "px";
      const x = r.x - sz / 2,
        y = r.y - r.h / 2 - sz / 2;
      p.animate(
        [
          { transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0.95 },
          {
            transform: `translate(${x + dx}px,${y - U * 0.9}px) scale(1.7)`,
            opacity: 0,
          },
        ],
        { duration: 800, easing: "ease-out", fill: "forwards" },
      ).finished.then(() => p.remove());
    };
    let ang = 0,
      px = -c.W;
    tr.style.transform = `translateX(${px}px)`;
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = Math.min(1, t / T1),
        x = -c.W * (1 - easeOutCubic(p));
      tr.style.transform = `translate(${x}px,${p < 1 ? Math.abs(Math.sin(t / 45)) * -U * 0.02 : 0}px)`;
      ang += ((x - px) / (U * 0.12)) * 57.3;
      px = x;
      wheels.forEach((w) => (w.style.transform = `rotate(${ang}deg)`));
      if (Math.random() < (p < 1 ? 0.35 : 0.08))
        puff(U * rand(0.16, 0.26), p < 1 ? -U * rand(0.6, 1.2) : -U * 0.1);
      crates.forEach((b, i) => {
        if (!b.classList.contains("on") && Math.random() < 0.35)
          b.textContent = c.rd(i);
      });
    });
  },
);

/* ===== N10. Knitted sweater ===== */
const FONT5 = [
  ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
];
def(
  "knit",
  "ไหมพรมถักลาย",
  "เข็มถักไหมพรมถักทีละแถวจากล่างขึ้นบน ลายเกล็ดหิมะและตัวเลขค่อยๆ ปรากฏบนผืนไหมพรม",
  async (c) => {
    const cols = c.len * 6 + 5,
      rows = 17,
      s = Math.floor(Math.min((c.W * 0.58) / cols, (c.SH * 0.88) / rows)),
      w = cols * s,
      h = rows * s;
    const box = c.el("div", "knit", c.center());
    c.final(box);
    box.style.width = w + "px";
    box.style.height = h + "px";
    const { g } = c.canvas(box, w, h),
      needle = c.el("i", "kneedle", box),
      yarn = c.el("i", "kyarn", box);
    yarn.style.width = yarn.style.height = s * 2.6 + "px";
    yarn.style.right = -s * 3.4 + "px";
    const BG = "#1f5a44",
      CR = "#f4ecd6",
      GD = "#d8bc83";
    const col = (x, y) => {
      if (y === 0 || y === rows - 1) return GD;
      if (y === 1 || y === 3 || y === rows - 2 || y === rows - 4)
        return x % 4 === 2 ? CR : BG;
      if (y === 2 || y === rows - 3)
        return x % 4 === 1 || x % 4 === 3 ? CR : BG;
      if (y >= 5 && y <= 11) {
        const xx = x - 3,
          i = Math.floor(xx / 6),
          k = xx % 6;
        if (
          xx >= 0 &&
          i < c.len &&
          k < 5 &&
          FONT5[+c.digits[i]][y - 5][k] === "1"
        )
          return CR;
      }
      return BG;
    };
    const stitch = (x, y) => {
      const cx = x * s + s / 2,
        cy = y * s + s / 2;
      g.fillStyle = col(x, y);
      g.strokeStyle = "rgba(0,0,0,.22)";
      g.lineWidth = Math.max(0.6, s * 0.06);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(cx + d * s * 0.2, cy, s * 0.24, s * 0.46, d * 0.55, 0, 6.29);
        g.fill();
        g.stroke();
      }
    };
    const N = rows * cols,
      T = c.D * 0.9,
      at = (k) => {
        const r = Math.floor(k / cols),
          y = rows - 1 - r,
          j = k % cols;
        return { x: r % 2 ? cols - 1 - j : j, y };
      };
    let k0 = 0;
    await c.loop((t) => {
      if (t > c.D) return false;
      const k = Math.min(N, Math.floor(N * Math.min(1, t / T)));
      for (; k0 < k; k0++) {
        const p = at(k0);
        stitch(p.x, p.y);
      }
      if (k < N) {
        const p = at(k);
        needle.style.transform = `translateY(${p.y * s + s * 0.5}px)`;
        yarn.style.transform = `rotate(${t / 2}deg)`;
      } else if (!box.classList.contains("locked-flash")) {
        needle.style.opacity = 0;
        box.classList.add("locked-flash");
      }
    });
  },
);

/* ===== N11. Jigsaw ===== */
def(
  "puzzle",
  "จิ๊กซอว์คริสต์มาส",
  "ชิ้นจิ๊กซอว์ปลิวเข้ามาจากรอบเวที หมุนเข้าที่ทีละคอลัมน์จนต่อเป็นการ์ดหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const holder = c.el("div", "pz", c.center()),
      base = c.card(holder, c.fit(c.W * 0.6));
    // Jigsaw pieces are paper: the pieces are cut from this, so they show.
    base.classList.add("pz-ghost", "paper");
    await c.wait(16);
    const w = base.offsetWidth,
      h = base.offsetHeight,
      C = Math.max(4, c.len * 2),
      R = 3,
      pw = w / C,
      ph = h / R,
      b = Math.min(pw, ph) * 0.3;
    const sg = () => (Math.random() < 0.5 ? 1 : -1);
    const hs = [...Array(R + 1)].map((_, r) =>
      [...Array(C)].map(() => (r === 0 || r === R ? 0 : sg())),
    );
    const vs = [...Array(R)].map(() =>
      [...Array(C + 1)].map((_, k) => (k === 0 || k === C ? 0 : sg())),
    );
    const Hd = (x0, x1, y, s) => {
      const p = (t) => x0 + (x1 - x0) * t;
      return s
        ? `L${p(0.36)} ${y} C${p(0.26)} ${y + s * b * 1.4} ${p(0.74)} ${y + s * b * 1.4} ${p(0.64)} ${y} L${x1} ${y}`
        : `L${x1} ${y}`;
    };
    const Vd = (y0, y1, x, s) => {
      const p = (t) => y0 + (y1 - y0) * t;
      return s
        ? `L${x} ${p(0.36)} C${x + s * b * 1.4} ${p(0.26)} ${x + s * b * 1.4} ${p(0.74)} ${x} ${p(0.64)} L${x} ${y1}`
        : `L${x} ${y1}`;
    };
    const pieces = [];
    for (let r = 0; r < R; r++)
      for (let k = 0; k < C; k++) {
        const x0 = k * pw,
          x1 = x0 + pw,
          y0 = r * ph,
          y1 = y0 + ph;
        const d = `M${x0} ${y0} ${Hd(x0, x1, y0, hs[r][k])} ${Vd(y0, y1, x1, vs[r][k + 1])} ${Hd(x1, x0, y1, hs[r + 1][k])} ${Vd(y1, y0, x0, vs[r][k])} Z`;
        const wrap = c.el("div", "pz-p", holder),
          cl = base.cloneNode(true);
        cl.classList.remove("pz-ghost");
        cl.style.clipPath = `path('${d}')`;
        wrap.append(cl);
        pieces.push({ wrap, r, k });
      }
    pieces.forEach((p) => {
      const order = (p.k + (p.r === 1 ? 0 : 0.35)) / C,
        delay = c.D * 0.03 + order * c.D * 0.58,
        a = rand(0, 6.28),
        dist = Math.max(c.W, c.H) * 0.7;
      p.wrap.animate(
        [
          {
            transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) rotate(${rand(-200, 200)}deg) scale(1.2)`,
            opacity: 0,
          },
          { opacity: 1, offset: 0.25 },
          {
            transform: "translate(0,-4px) rotate(0) scale(1.04)",
            opacity: 1,
            offset: 0.85,
          },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: c.D * 0.26,
          delay,
          easing: "cubic-bezier(.2,.65,.3,1)",
          fill: "both",
        },
      );
    });
    await c.wait(c.D * 0.88);
    holder.classList.add("locked-flash");
    await c.wait(c.D * 0.1);
  },
);

/* ===== N12. Elf typewriter ===== */
def(
  "typewriter",
  "เครื่องพิมพ์ดีดของเอลฟ์",
  "เครื่องพิมพ์ดีดรัวแป้นพิมพ์ แล้วตอกตัวเลขลงใบประกาศทีละหลัก ปิดท้ายด้วยเสียงกระดิ่ง ติ๊ง!",
  async (c) => {
    const Bw = Math.min(c.W * 0.5, c.SH),
      tw = c.el("div", "tw", c.center());
    tw.style.fontSize = Bw / 10 + "px";
    const paper = c.el(
        "div",
        "tw-paper",
        tw,
        `<small>CHRISTMAS GIFT · ผู้ได้รับรางวัล</small>`,
      ),
      num = c.el("div", "tw-num", paper);
    num.style.fontSize = c.fit(Bw * 0.62) * 0.85 + "px";
    c.final(num);
    const sl = c.digits.map(() => c.el("span", "", num, "&nbsp;"));
    const body = c.el("div", "tw-body", tw);
    c.el("i", "tw-roller", body);
    const keys = c.el("div", "tw-keys", body),
      K = [...Array(30)].map(() => c.el("i", "", keys));
    const ding = c.el("div", "tw-ding", tw, "ติ๊ง!");
    paper.animate(
      [
        { transform: "translateY(2.5em)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: c.D * 0.2, easing: "ease-out", fill: "both" },
    );
    let locked = 0;
    c.stops(0.3, 0.93).forEach((s, i) =>
      c.at(s, () => {
        const e = sl[i];
        e.textContent = c.digits[i];
        e.className = "on";
        locked = i + 1;
        e.animate(
          [
            { transform: "translateY(-.15em) scale(1.35)", opacity: 0.3 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 110, easing: "ease-in" },
        );
        body.animate(
          [{ transform: "translateY(.04em)" }, { transform: "none" }],
          { duration: 90 },
        );
        if (i === c.len - 1)
          ding.animate(
            [
              { opacity: 0, transform: "scale(.5) rotate(-10deg)" },
              {
                opacity: 1,
                transform: "scale(1.15) rotate(6deg)",
                offset: 0.5,
              },
              { opacity: 1, transform: "none" },
            ],
            { duration: 300, fill: "forwards" },
          );
      }),
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      if (t < c.D * 0.2) return;
      if (Math.random() < 0.45) {
        const k = K[ri(0, 29)];
        k.classList.add("dn");
        setTimeout(() => k.classList.remove("dn"), 60);
      }
      if (locked < c.len && Math.random() < 0.5) {
        sl[locked].textContent = c.rd(locked);
        sl[locked].className = "ghost";
      }
    });
  },
);

/* ===== N13. Stockings ===== */
const STK_SHAPE =
  "M12 20 H46 V60 Q46 66 52 70 L58 74 Q66 84 58 93 Q50 100 38 96 L16 86 Q6 80 8 66 Q10 58 12 50Z";
const stkFlake = (x, y) =>
  `<path transform="translate(${x} ${y})" d="M0 -6V6M-5.2 -3L5.2 3M-5.2 3L5.2 -3" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round"/>`;
const STK_LOOKS = {
  santa: [
    "#c8312f",
    `<path d="M40 70 Q52 66 60 78 Q64 90 54 96 Q44 100 36 95 Q46 86 40 70Z" fill="#fffaf0"/><path d="M6 64 Q14 60 22 62 Q18 76 24 90 L12 84 Q4 76 6 64Z" fill="#fffaf0"/>`,
  ],
  stripes: [
    "#2f6b52",
    [28, 40, 52, 64, 76, 88]
      .map((y) => `<rect x="0" y="${y}" width="70" height="5" fill="#efe2c2"/>`)
      .join(""),
  ],
  plaid: [
    "#a8322e",
    `<g fill="#173f30" opacity=".55"><rect x="18" y="0" width="8" height="100"/><rect x="36" y="0" width="8" height="100"/><rect x="0" y="40" width="70" height="8"/><rect x="0" y="70" width="70" height="8"/></g><path d="M31 0V100M0 59H70M0 88H70" stroke="#e7c77a" stroke-width="1" opacity=".7"/>`,
  ],
  snow: [
    "#c9a24f",
    stkFlake(24, 40) + stkFlake(38, 60) + stkFlake(20, 74) + stkFlake(50, 84),
  ],
  dots: [
    "#24406b",
    [
      [18, 32],
      [34, 38],
      [24, 52],
      [40, 58],
      [16, 68],
      [32, 76],
      [48, 82],
      [26, 90],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fffaf0"/>`)
      .join(""),
  ],
  zigzag: [
    "#efe2c2",
    [
      [36, "#c8312f"],
      [54, "#2f6b52"],
      [72, "#c8312f"],
      [88, "#2f6b52"],
    ]
      .map(
        ([y, col]) =>
          `<path d="M0 ${y} l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6" stroke="${col}" stroke-width="3.5" fill="none"/>`,
      )
      .join(""),
  ],
  berry: [
    "#7a2232",
    `<path d="M22 34l4 5-4 5-4-5zM38 48l4 5-4 5-4-5zM24 64l4 5-4 5-4-5zM44 78l4 5-4 5-4-5zM28 86l3 4-3 4-3-4z" fill="#e7c77a"/>`,
  ],
};
let stkId = 0;
function stocking(kind) {
  const id = "stk" + ++stkId,
    [fill, art] = STK_LOOKS[kind];
  // Santa's stocking has a fluffy white cuff and a little gold bell; the others a knitted cuff.
  const cuff =
    kind === "santa"
      ? `<rect x="5" y="5" width="48" height="18" rx="9" fill="#fffaf0"/>${[10, 18, 26, 34, 42, 50].map((x) => `<circle cx="${x}" cy="22" r="4" fill="#fffaf0"/>`).join("")}<circle cx="11" cy="27" r="3.4" fill="#e7c77a" stroke="#8e6a2b" stroke-width="1"/>`
      : `<rect x="6" y="4" width="46" height="20" rx="8" fill="#f4ecd6"/><path d="M9 14 H49" stroke="#d8bc83" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  return `<svg viewBox="0 0 64 100"><defs><clipPath id="${id}"><path d="${STK_SHAPE}"/></clipPath></defs><path d="${STK_SHAPE}" fill="${fill}"/><g clip-path="url(#${id})">${art}<path d="M40 20 H46 V60 Q46 66 52 70 L58 74 Q66 84 58 93 Q50 100 38 96 Q50 88 44 74 Q40 66 40 56Z" fill="#000" opacity=".13"/></g>${cuff}<path d="M29 5 Q29 -2 35 -1" stroke="#d8bc83" stroke-width="2" fill="none"/></svg>`;
}
let stkLast = "";
def(
  "stockings",
  "ถุงเท้าคริสต์มาส",
  "ถุงเท้าหลายสีหลายลาย รวมถุงเท้าแดงขอบขาวแบบซานตาคลอส แขวนเรียงบนเตาผิงแกว่งดุ๊กดิ๊ก แล้วป้ายตัวเลขเด้งออกมาจากถุงเท้าที่สุ่มไว้ทีละใบ ไม่ซ้ำตำแหน่งเดิม",
  async (c) => {
    const T = Math.max(7, c.len + 4),
      Sw = Math.min((c.W * 0.86) / (T * 1.15 + 0.9), c.SH * 0.38),
      wrap = c.el("div", "stk", c.center());
    wrap.style.fontSize = Sw + "px";
    c.el("div", "mantel", wrap);
    const row = c.el("div", "stk-row", wrap);
    // Santa's red stocking always hangs among them, beside stockings of mixed colours and patterns.
    const kinds = shuffle([
      "santa",
      ...shuffle([
        "stripes",
        "plaid",
        "snow",
        "dots",
        "zigzag",
        "berry",
        "santa",
        "stripes",
        "snow",
        "dots",
      ]).slice(0, T - 1),
    ]);
    // The digits come out of stockings picked at random (still in order, left to right),
    // never the same set as last time, as in the group scene.
    let at;
    do
      at = shuffle([...Array(T).keys()])
        .slice(0, c.len)
        .sort((a, b) => a - b);
    while (at.join() === stkLast && T > c.len);
    stkLast = at.join();
    const S = kinds.map((k, j) => {
      const col = c.el("div", "stc", row),
        i = at.indexOf(j);
      c.el("i", "hook", col);
      return {
        sv: c.el("div", "sock", col, stocking(k)),
        tag: i >= 0 ? c.el("div", "stag", col, c.digits[i]) : null,
        i,
        ph: rand(0, 6.3),
        done: false,
      };
    });
    const N = S.filter((o) => o.tag).sort((a, b) => a.i - b.i);
    c.final(N.map((o) => o.tag));
    c.stops(0.35, 0.93).forEach((s, i) =>
      c.at(s, () => {
        const o = N[i];
        o.done = true;
        o.sv.style.transform = "";
        o.sv.animate(
          [
            { transform: "none" },
            { transform: "scale(1.08,.86)" },
            { transform: "scale(.95,1.07)" },
            { transform: "none" },
          ],
          { duration: 260 },
        );
        o.tag.animate(
          [
            { transform: "translate(-50%,40%) scale(.3)", opacity: 0 },
            {
              transform: "translate(-50%,-80%) scale(1.15)",
              opacity: 1,
              offset: 0.6,
            },
            { transform: "translate(-50%,-55%) scale(1)", opacity: 1 },
          ],
          {
            duration: 300,
            easing: "cubic-bezier(.2,.8,.3,1.2)",
            fill: "forwards",
          },
        );
      }),
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      // The stockings with a number shake harder as the draw goes on; the rest sway gently.
      S.forEach((o) => {
        if (o.done) return;
        const a = o.tag
          ? Math.sin(t / (70 - p * 25) + o.ph) * (4 + p * 14)
          : Math.sin(t / 240 + o.ph) * 3;
        o.sv.style.transform = `rotate(${a}deg)`;
      });
    });
  },
);

/* ===== N14. Pop-up greeting card ===== */
def(
  "popup",
  "การ์ดอวยพรป๊อปอัพ",
  "การ์ดอวยพรเปิดออก ฉากกระดาษป๊อปอัพตั้งขึ้นทีละชั้น ทั้งเนินหิมะ ต้นสน และป้ายหมายเลขตรงกลาง",
  async (c) => {
    const P = Math.min(c.W * 0.3, (c.SH * 0.92) / 1.15),
      Ph = P * 1.15,
      wrap = c.el("div", "pop", c.center());
    wrap.style.cssText += `width:${2 * P}px;height:${Ph}px;font-size:${P / 10}px`;
    const inner = c.el("div", "pop-in", wrap);
    const hills = c.el("div", "pop-l hills", inner),
      trees = c.el("div", "pop-l trees", inner, "<i></i><i></i><i></i><i></i>"),
      sign = c.el("div", "pop-l psign", inner);
    const card = c.card(sign, c.fit(P * 1.05));
    card.classList.add("paper");
    card.innerHTML = c.digits.map(() => "<span>0</span>").join("");
    const sp = [...card.children];
    const cov = c.el(
      "div",
      "pop-cover",
      wrap,
      '<div class="pc-f"><span>Merry</span><span>Christmas</span><i>✦</i></div><div class="pc-b"></div>',
    );
    inner.style.clipPath = "inset(-30% -30% -30% 50%)";
    wrap.animate(
      [{ transform: `translateX(${-P / 2}px)` }, { transform: "none" }],
      { duration: c.D * 0.28, easing: "ease-in-out", fill: "both" },
    );
    cov.animate(
      [{ transform: "rotateY(0)" }, { transform: "rotateY(-180deg)" }],
      { duration: c.D * 0.28, easing: "ease-in-out", fill: "forwards" },
    );
    c.at(c.D * 0.14, () => (inner.style.clipPath = "none"));
    c.at(c.D * 0.28, () => (cov.style.visibility = "hidden"));
    [
      [hills, 0.27],
      [trees, 0.33],
      [sign, 0.39],
    ].forEach(([l, t]) =>
      l.animate(
        [
          { transform: "rotateX(88deg)" },
          { transform: "rotateX(-12deg)", offset: 0.7 },
          { transform: "rotateX(0)" },
        ],
        {
          duration: c.D * 0.17,
          delay: c.D * t,
          easing: "cubic-bezier(.3,.7,.4,1)",
          fill: "both",
        },
      ),
    );
    const stops = c.stops(0.62, 0.95);
    let locked = 0;
    stops.forEach((s, i) =>
      c.at(s, () => {
        sp[i].textContent = c.digits[i];
        locked = i + 1;
        sp[i].classList.add("locked-flash");
      }),
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      sp.forEach((e, i) => {
        if (i >= locked && Math.random() < 0.35) e.textContent = c.rd(i);
      });
    });
  },
);

/* ===== N15. Chimney smoke ===== */
const HOUSE = `<svg viewBox="0 0 200 120"><rect x="128" y="8" width="26" height="52" fill="#7a3f2a"/><rect x="124" y="2" width="34" height="10" rx="3" fill="#f4f7f6"/><path d="M0 70 L100 18 L200 70Z" fill="#5e3b1f"/><path d="M0 70 L100 18 L200 70 L188 74 Q170 64 150 72 Q128 62 104 70 Q80 60 58 72 Q36 62 14 74Z" fill="#f4f7f6"/><rect x="22" y="70" width="156" height="50" fill="#2f6b52"/><rect x="84" y="82" width="32" height="38" rx="3" fill="#163e33"/><rect x="38" y="82" width="28" height="22" rx="2" fill="#ffe7a8"/><rect x="134" y="82" width="28" height="22" rx="2" fill="#ffe7a8"/><path d="M52 82v22M38 93h28M148 82v22M134 93h28" stroke="#c9a24f" stroke-width="2"/></svg>`;
def(
  "chimney",
  "ควันปล่องไฟ",
  "บ้านหลังคาหิมะ ปล่องไฟพ่นควันเป็นก้อนลอยขึ้นฟ้า ก้อนควันลอยไปเรียงกันเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const CW = Math.min((c.W * 0.56) / c.len, c.SH * 0.3),
      Hw = Math.min(c.W * 0.36, c.SH * 0.72),
      wrap = c.el("div", "chw", c.center());
    const row = c.el("div", "chrow", wrap);
    row.style.gap = CW * 0.08 + "px";
    row.style.marginBottom = c.SH * 0.07 + "px";
    const cl = c.digits.map((_, i) => {
      const e = c.el("div", "cloud", row);
      e.style.fontSize = CW * 0.5 + "px";
      return { e, b: c.el("b", "", e, c.rd(i)), done: false };
    });
    c.final(cl.map((o) => o.b));
    const house = c.el("div", "house", wrap, HOUSE);
    house.style.width = Hw + "px";
    house.style.height = Hw * 0.6 + "px";
    await c.wait(16);
    const hr = c.rel(house),
      src = {
        x: hr.x - hr.w / 2 + (hr.w * 141) / 200,
        y: hr.y - hr.h / 2 + (hr.h * 2) / 120,
      };
    const arr = c.stops(0.45, 0.95).map((v) => v - 16),
      tt = Math.min(650, c.D * 0.33);
    cl.forEach((o, i) => {
      const r = c.rel(o.e),
        dx = src.x - r.x,
        dy = src.y - r.y;
      o.e.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(.15)`, opacity: 0 },
          {
            transform: `translate(${dx * 0.6 + CW * 0.25}px,${dy * 0.55}px) scale(.55)`,
            opacity: 1,
            offset: 0.4,
          },
          {
            transform: `translate(${dx * 0.2 - CW * 0.15}px,${dy * 0.2}px) scale(.85)`,
            opacity: 1,
            offset: 0.75,
          },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: tt,
          delay: Math.max(0, arr[i] - tt),
          easing: "ease-out",
          fill: "both",
        },
      );
      c.at(arr[i], () => {
        o.done = true;
        o.b.textContent = c.digits[i];
        o.b.classList.add("on");
        o.e.classList.add("locked-flash");
      });
    });
    const puff = () => {
      const sz = CW * rand(0.15, 0.28),
        p = c.el("i", "puff");
      p.style.width = p.style.height = sz + "px";
      const x = src.x - sz / 2,
        y = src.y - sz / 2;
      p.animate(
        [
          { transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0.9 },
          {
            transform: `translate(${x + rand(-0.3, 0.5) * CW}px,${y - CW * rand(0.6, 1)}px) scale(1.8)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: "ease-out", fill: "forwards" },
      ).finished.then(() => p.remove());
    };
    await c.loop((t) => {
      if (t > c.D - 16) return false;
      if (Math.random() < 0.3) puff();
      cl.forEach((o, i) => {
        if (!o.done && Math.random() < 0.35) o.b.textContent = c.rd(i);
      });
    });
  },
);

/* ===== shared: a scene laid out in em, as large as the safe area allows ===== */
function emScene(c, cls, wEm, hEm, fw) {
  const u = Math.min((c.W * fw) / wEm, (c.SH * 0.95) / hEm),
    wrap = c.el("div", cls, c.center());
  wrap.style.cssText += `width:${wEm}em;height:${hEm}em;font-size:${u}px`;
  return { wrap, u };
}
const easeOutBack = (q) => 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2;
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ===== N16. Hand in a glass jar ===== */
const JAR_OUTLINE =
  "M34 12 Q34 30 20 40 Q6 52 6 82 L6 158 Q6 176 26 176 L134 176 Q154 176 154 158 L154 82 Q154 52 140 40 Q126 30 126 12";
const JAR_BACK = `<svg viewBox="0 0 160 180"><path d="${JAR_OUTLINE} Z" fill="#d6eef52e" stroke="#ffffff59" stroke-width="2.5"/><ellipse cx="80" cy="12" rx="46" ry="6" fill="#0d1c1733" stroke="#ffffff59" stroke-width="2.5"/></svg>`;
const JAR_FRONT = `<svg viewBox="0 0 160 180"><path d="${JAR_OUTLINE}" fill="none" stroke="#ffffffa6" stroke-width="3"/><path d="M34 12 Q80 22 126 12" fill="none" stroke="#ffffffcc" stroke-width="3"/><path d="M33 24 Q80 34 127 24 L128 31 Q80 41 32 31Z" fill="#c9a24f"/><path d="M19 74 Q12 110 17 150" fill="none" stroke="#ffffffb3" stroke-width="6" stroke-linecap="round"/><path d="M138 66 Q145 80 146 96" fill="none" stroke="#ffffff66" stroke-width="4" stroke-linecap="round"/><path d="M26 172 Q80 180 134 172" fill="none" stroke="#ffffff59" stroke-width="3"/></svg>`;
const HAND = `<svg viewBox="0 0 60 84"><path d="M48 22 Q60 31 56 48 Q54 55 49 51 L45 36Z" fill="#b97c52" stroke="#93593a"/><path d="M12 12 H48 V44 Q48 54 44 58 L16 58 Q12 54 12 44Z" fill="#c68a5e"/><rect x="13" y="38" width="8.5" height="36" rx="4.25" fill="#c68a5e" stroke="#93593a"/><rect x="22" y="38" width="8.5" height="41" rx="4.25" fill="#c68a5e" stroke="#93593a"/><rect x="31" y="38" width="8.5" height="40" rx="4.25" fill="#c68a5e" stroke="#93593a"/><rect x="40" y="38" width="8" height="33" rx="4" fill="#c68a5e" stroke="#93593a"/><rect x="6" y="0" width="48" height="14" rx="4" fill="#f1e3c0"/><path d="M6 4h48M6 8h48" stroke="#d8c59a" stroke-width="1.2"/></svg>`;
def(
  "jar",
  "มือล้วงโหลใส",
  "มือคนกระดาษเบอร์ในโหลแก้วใบใหญ่ กระดาษหลายใบหมุนกระจายไปตามมือ แล้วหยิบใบหนึ่งขึ้นมาคลี่ออกเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { wrap, u } = emScene(c, "jarw", 16, 13.6, 0.66);
    c.el("div", "jar-glass back", wrap, JAR_BACK);
    // Numbered slips fill the lower half of the jar; each one has a home it drifts back to.
    const IN_L = 3.7,
      IN_R = 12.3,
      FLOOR = 12.55,
      max = Math.max(9, maxNumber);
    const slips = Array.from({ length: 26 }, (_, k) => {
      const row = Math.floor(k / 6),
        cls = ["", " g", " m"][k % 3],
        e = c.el(
          "i",
          "jar-slip" + cls,
          wrap,
          `<b>${String(ri(1, max)).padStart(3, "0")}</b>`,
        ),
        hx = IN_L + 0.9 + (k % 6) * 1.5 + (row % 2) * 0.55 + rand(-0.2, 0.2),
        hy = FLOOR - 0.35 - row * 0.72 + rand(-0.1, 0.1);
      return { e, hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: rand(-40, 40), vr: 0 };
    });
    const arm = c.el(
        "div",
        "jar-arm",
        wrap,
        `<div class="sleeve"></div><i class="cuff"></i>${HAND}`,
      ),
      held = c.el("i", "jar-slip held", arm, "<b></b>");
    c.el("div", "jar-glass front", wrap, JAR_FRONT);
    const hold = c.el("div", "jar-hold", wrap),
      note = c.el("div", "jar-note", hold),
      card = c.card(note, c.fit(u * 10));
    note.style.opacity = 0;
    c.final(card);
    // The arm turns about the jar's neck, so it stays inside the opening as it stirs.
    const ARM = 10,
      PX = 8,
      PY = 2.5,
      HOLD_Y = 1;
    const place = (x, y) => {
      const depth = y - PY,
        a =
          depth > 0.2
            ? (-Math.asin(clamp((x - PX) / depth, -0.6, 0.6)) * 180) / Math.PI
            : 0;
      arm.style.transformOrigin = `50% ${ARM - Math.max(0, depth)}em`;
      arm.style.transform = `translate(${PX - 1.4}em,${y - ARM}em) rotate(${a}deg)`;
    };
    const DEEP = 11.7,
      UP = 1.2;
    let picked = false,
      shown = false,
      last = 0;
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D,
        dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      let x = PX,
        y;
      // The hand is already down among the slips, stirring, when the show opens.
      if (p < 0.5) {
        const q = p / 0.5,
          w = Math.min(1, q * 6) * Math.min(1, (1 - q) * 5);
        x = PX + Math.sin(q * Math.PI * 5) * 2.7 * w;
        y = DEEP - 0.5 + Math.cos(q * Math.PI * 10) * 0.45;
      } else if (p < 0.6) {
        const q = (p - 0.5) / 0.1;
        y = DEEP - 0.5 + 0.7 * Math.sin(Math.PI * q);
        if (q > 0.5 && !picked) {
          picked = true;
          const pick = slips.reduce((a, b) =>
            Math.hypot(b.x - PX, b.y - DEEP) < Math.hypot(a.x - PX, a.y - DEEP)
              ? b
              : a,
          );
          held.firstChild.textContent = pick.e.textContent;
          pick.e.style.opacity = 0;
          held.style.opacity = 1;
        }
      } else if (p < 0.78)
        y = DEEP - 0.5 + (UP - DEEP + 0.5) * easeInOut((p - 0.6) / 0.18);
      else y = UP + (-9 - UP) * Math.pow((p - 0.78) / 0.22, 2);
      place(x, y);
      if (p >= 0.78 && !shown) {
        shown = true;
        held.style.opacity = 0;
        const dy = (y - 0.2 - HOLD_Y) * u;
        note.animate(
          [
            {
              opacity: 1,
              transform: `translateY(${dy}px) scale(.13,.11) rotate(-14deg)`,
            },
            {
              opacity: 1,
              transform: `translateY(${dy * 0.35}px) scale(1,.13)`,
              offset: 0.45,
            },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: c.D * 0.19,
            easing: "cubic-bezier(.3,.7,.3,1)",
            fill: "forwards",
          },
        );
      }
      // Slips near the hand are pushed aside and swirled round it, spinning as they go,
      // then settle back toward the pile once the hand leaves.
      const stir = p < 0.6 ? 1 : 0,
        hx = x,
        hy = y - 0.9;
      for (const s of slips) {
        const dx = s.x - hx,
          dy = s.y - hy,
          d = Math.hypot(dx, dy) || 1,
          k = stir * Math.max(0, 1 - d / 3.4);
        s.vx += ((dx / d) * 9 * k - (dy / d) * 16 * k + (s.hx - s.x) * 3) * dt;
        s.vy += ((dy / d) * 9 * k + (dx / d) * 16 * k + (s.hy - s.y) * 3) * dt;
        s.vr += (k * 900 * Math.sign(dx || 1) - s.vr * 2) * dt;
        s.vx *= 1 - 3.2 * dt;
        s.vy *= 1 - 3.2 * dt;
        s.x = clamp(s.x + s.vx * dt, IN_L, IN_R);
        s.y = clamp(s.y + s.vy * dt, 7.2, FLOOR);
        s.r += s.vr * dt;
        s.e.style.transform = `translate(${s.x}em,${s.y}em) rotate(${s.r}deg)`;
      }
    });
  },
);

/* ===== N17. Balloon shooting ===== */
const BALLOON = `<svg viewBox="0 0 60 110"><path d="M30 3C12 3 3 19 3 36c0 20 15 34 25 38l-3 6h10l-3-6c10-4 25-18 25-38C57 19 48 3 30 3Z" fill="var(--c)"/><path d="M44 11c12 12 14 34 2 50-6 6-12 10-16 12 14-13 20-37 14-62Z" fill="#000" opacity=".13"/><ellipse cx="19" cy="23" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(-22 19 23)"/><circle cx="25" cy="40" r="2.2" fill="#fff" opacity=".45"/><path d="M30 80q-5 7 0 14t0 14" stroke="#e8dcbc" stroke-width="1.4" fill="none"/></svg>`;
const POPGUN = `<svg viewBox="0 0 40 120"><rect x="14" y="6" width="12" height="60" rx="3" fill="#c9a24f"/><rect x="12" y="6" width="16" height="7" rx="2" fill="#f1d79a"/><rect x="13" y="38" width="14" height="4" fill="#8e6a2b"/><rect class="cork" x="15" y="0" width="10" height="8" rx="2.5" fill="#e8dcbc"/><path d="M7 62h26v22H7z" fill="#5b4128"/><path d="M33 70q8 0 8 11" stroke="#c9a24f" stroke-width="3" fill="none"/><path d="M10 82h20l5 36H5z" fill="#7a5530"/><path d="M10 82h20l1 6H9z" fill="#c9a24f"/></svg>`;
const CROSS = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="#ffe7a8" stroke-width="2.5"/><path d="M20 1v11M20 28v11M1 20h11M28 20h11" stroke="#ffe7a8" stroke-width="2.5"/><circle cx="20" cy="20" r="2" fill="#ffe7a8"/></svg>`;
def(
  "balloons",
  "ยิงลูกโป่ง",
  "ลูกโป่งหลายลูกลอยกระจายเต็มจอ ปืนจุกก๊อกเล็งแล้วยิงลูกโป่งแตกทีละลูก ลูกสุดท้ายตรงกลางแตกออกเผยหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    // The balloons fill the whole stage, with the big one in the middle.
    const Hem = 13,
      Wem = Math.max(20, (Hem * c.W * 0.98) / (c.SH * 0.95)),
      CW = 3.6;
    const { wrap, u } = emScene(c, "blw", Wem, Hem, 0.98);
    // Bright party colours, none of them the wristband orange or yellow.
    const cols = shuffle([
      "#ff3d6e",
      "#2f9bff",
      "#22c55e",
      "#a855f7",
      "#ff6ec7",
      "#06c3d8",
      "#e8304a",
      "#5b6cff",
      "#14b88a",
      "#f472d0",
      "#38bdf8",
    ]);
    // The two balloons nearest the centre one come first in the list (see the order below).
    const cy0 = 0.9 + ((CW * 110) / 60) * 0.345,
      around = scatterBalloons({
        W: Wem,
        H: Hem,
        wMin: 2.5,
        wMax: 3.3,
        max: 30,
        avoid: [
          { x: Wem / 2, y: cy0, r: CW * 0.6 },
          { x: Wem / 2, y: Hem - 2.4, r: 2.6 },
        ],
      }).sort(
        (p, q) =>
          Math.hypot(p.x - Wem / 2, p.cy - cy0) -
          Math.hypot(q.x - Wem / 2, q.cy - cy0),
      );
    const spots = [
      [Wem / 2, 0.9, CW / 2.6],
      ...around.map((d) => [d.x, d.top, d.w / 2.6]),
    ];
    const bl = spots.map(([x, y, s], i) => {
      const w = 2.6 * s,
        h = (w * 110) / 60,
        e = c.el("div", "bln", wrap, BALLOON);
      e.style.cssText += `left:${x - w / 2}em;top:${y}em;width:${w}em;height:${h}em;--c:${cols[i % cols.length]}`;
      return {
        e,
        x,
        y: y + h * 0.345,
        w,
        col: cols[i % cols.length],
        ph: rand(0, 6.3),
      };
    });
    const bob = (b, t) => Math.sin(t / 380 + b.ph) * 0.16;
    const GX = Wem / 2,
      GY = 12.9,
      GL = 4.59;
    const gun = c.el("div", "bl-gun", wrap, POPGUN),
      cork = gun.querySelector(".cork");
    gun.style.left = GX - 0.9 + "em";
    gun.style.top = GY - GL + "em";
    const aim = c.el("div", "bl-aim", wrap, CROSS),
      hold = c.el("div", "bl-hold", wrap),
      card = c.card(hold, c.fit(u * 10.5));
    hold.style.top = bl[0].y + "em";
    card.style.opacity = 0;
    c.final(card);
    // The two balloons beside the centre one always go, so the number has room.
    const order = Math.random() < 0.5 ? [1, 2] : [2, 1];
    order.splice(ri(0, 2), 0, ri(3, spots.length - 1));
    order.push(0);
    const AIM = (k) => 0.05 + 0.2 * k,
      FIRE = (k) => AIM(k) + 0.12,
      FLY = 0.05;
    let theta = 0,
      fired = -1e9,
      now = 0;
    const pop = (b, last) => {
      b.e.animate(
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(1.25)", opacity: 0 },
        ],
        { duration: 90, fill: "forwards" },
      );
      const y = b.y + bob(b, now),
        fl = c.el("i", "bl-flash", wrap);
      fl.style.left = b.x + "em";
      fl.style.top = y + "em";
      fl.animate(
        [
          { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
          {
            transform: "translate(-50%,-50%) scale(1.4) rotate(20deg)",
            opacity: 0,
          },
        ],
        { duration: 260, fill: "forwards" },
      );
      for (let i = 0; i < 12; i++) {
        const s = c.el("i", "bl-shred", wrap),
          a = rand(0, 6.28),
          d = (rand(1, 2.2) * b.w) / 2.6;
        s.style.background = b.col;
        s.animate(
          [
            { transform: `translate(${b.x}em,${y}em)`, opacity: 1 },
            {
              transform: `translate(${b.x + Math.cos(a) * d}em,${y + Math.sin(a) * d + 0.8}em) rotate(${rand(-300, 300)}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(420, 620),
            easing: "cubic-bezier(.2,.7,.4,1)",
            fill: "forwards",
          },
        );
      }
      if (!last) return;
      aim.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 150,
        fill: "forwards",
      });
      card.animate(
        [
          { opacity: 0, transform: "scale(.35)" },
          { opacity: 1, transform: "scale(1.07)", offset: 0.65 },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: c.D * 0.16,
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      );
    };
    order.forEach((i, k) =>
      c.at(c.D * FIRE(k), () => {
        const b = bl[i],
          mx = GX + Math.sin(theta) * GL,
          my = GY - Math.cos(theta) * GL;
        fired = now;
        cork.style.opacity = 0;
        const f = c.el("i", "bl-cork", wrap);
        f.animate(
          [
            { transform: `translate(${mx}em,${my}em)` },
            { transform: `translate(${b.x}em,${b.y + bob(b, now)}em)` },
          ],
          { duration: c.D * FLY, fill: "forwards" },
        );
        c.at(c.D * FLY, () => {
          f.remove();
          pop(b, k === order.length - 1);
        });
        c.at(c.D * FLY + 80, () => (cork.style.opacity = 1));
      }),
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      now = t;
      const p = t / c.D;
      bl.forEach((b) => {
        b.e.style.transform = `translateY(${bob(b, t)}em) rotate(${Math.sin(t / 520 + b.ph) * 3}deg)`;
      });
      // The sight glides from balloon to balloon and steadies before each shot.
      let ax = GX,
        ay = 6.2;
      order.forEach((i, k) => {
        if (p < AIM(k)) return;
        const prev = k ? bl[order[k - 1]] : null,
          px = prev ? prev.x : GX,
          py = prev ? prev.y + bob(prev, t) : 6.2,
          q = easeInOut(clamp((p - AIM(k)) / 0.1, 0, 1)),
          b = bl[i];
        ax = px + (b.x - px) * q;
        ay = py + (b.y + bob(b, t) - py) * q;
      });
      aim.style.transform = `translate(${ax - 1}em,${ay - 1}em)`;
      theta = Math.atan2(ax - GX, GY - ay);
      const kick = Math.max(0, 1 - (t - fired) / 140) * 0.35;
      gun.style.transform = `rotate(${(theta * 180) / Math.PI}deg) translateY(${kick}em)`;
    });
  },
);

/* ===== N18. Claw machine ===== */
const CLAW = `<svg viewBox="0 0 60 64"><g class="pl"><path d="M22 12 L8 30 Q6 44 16 56 L21 52 Q15 42 17 33 L28 18Z" fill="#eef2f6" stroke="#7d8a96" stroke-width="1.5"/></g><g class="pr"><path d="M38 12 L52 30 Q54 44 44 56 L39 52 Q45 42 43 33 L32 18Z" fill="#eef2f6" stroke="#7d8a96" stroke-width="1.5"/></g><rect x="18" y="0" width="24" height="15" rx="4" fill="#e02434" stroke="#8a0f1b" stroke-width="1.5"/></svg>`;
def(
  "crane",
  "ตู้คีบลูกบอล",
  "ก้ามคีบในตู้กระจกเลื่อนไปเหนือกองลูกบอล ลงไปคีบลูกหนึ่งขึ้นมา แล้วลูกบอลแยกออกเผยหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { wrap, u } = emScene(c, "crw", 12, 15, 0.42);
    c.el("div", "cr-top", wrap, "<span>Merry Christmas</span>");
    const glass = c.el("div", "cr-glass", wrap);
    c.el("i", "cr-rail", glass);
    // Bright toy-ball colours, none of them the wristband orange or yellow.
    const COLS = [
      "#ff3d6e",
      "#2f9bff",
      "#22c55e",
      "#a855f7",
      "#ff6ec7",
      "#06c3d8",
      "#f4f7fb",
    ];
    const balls = [];
    [
      [9.9, 0.8, 8],
      [8.8, 1.45, 7],
      [7.7, 0.8, 8],
      [6.6, 1.45, 7],
    ].forEach(([y0, x0, n], r) => {
      for (let i = 0; i < n; i++) {
        if (r === 3 && Math.random() < 0.4) continue;
        const x = x0 + i * 1.3 + rand(-0.08, 0.08),
          y = y0 + rand(-0.06, 0.06),
          col = COLS[ri(0, COLS.length - 1)],
          e = c.el("i", "cr-ball", glass);
        e.style.cssText += `left:${x - 0.65}em;top:${y - 0.65}em;--c:${col}`;
        balls.push({ e, x, y, col });
      }
    });
    const mid = balls.filter((b) => b.x > 2.8 && b.x < 8.6),
      topY = Math.min(...mid.map((b) => b.y)),
      cand = mid.filter((b) => b.y < topY + 0.5),
      tg = cand[ri(0, cand.length - 1)];
    const claw = c.el(
        "div",
        "cr-claw",
        glass,
        `<i class="cable"></i><i class="cr-ball held"></i>${CLAW}`,
      ),
      cable = claw.querySelector(".cable"),
      held = claw.querySelector(".held"),
      pl = claw.querySelector(".pl"),
      pr = claw.querySelector(".pr");
    c.el("i", "cr-shine", glass);
    const base = c.el(
        "div",
        "cr-base",
        wrap,
        '<i class="slot"></i><i class="cr-btn"></i>',
      ),
      stick = c.el("i", "cr-stick", base, "<b></b>");
    const hold = c.el("div", "cr-hold", wrap),
      card = c.card(hold, c.fit(u * 10));
    card.style.opacity = 0;
    c.final(card);
    const RAIL = 0.45,
      Y0 = 0.7,
      X0 = 1.6,
      XC = 5.5,
      BY = 1.68,
      yDown = tg.y - BY;
    hold.style.top = Y0 + BY + 2 + "em";
    const setClaw = (x, y, open) => {
      claw.style.transform = `translate(${x - 1.2}em,${y}em)`;
      cable.style.height = y - RAIL + "em";
      pl.setAttribute("transform", `rotate(${-3 + 23 * open} 22 12)`);
      pr.setAttribute("transform", `rotate(${3 - 23 * open} 38 12)`);
    };
    const open = () => {
      held.style.opacity = 0;
      const px = XC + 0.5,
        py = Y0 + BY + 2,
        glow = c.el("i", "cr-glow");
      wrap.insertBefore(glow, hold);
      glow.style.left = px + "em";
      glow.style.top = py + "em";
      glow.animate(
        [
          { transform: "scale(.2)", opacity: 0 },
          { transform: "scale(1.3)", opacity: 1, offset: 0.5 },
          { transform: "scale(1.6)", opacity: 0.6 },
        ],
        { duration: c.D * 0.24, fill: "forwards" },
      );
      [
        ["t", -1],
        ["b", 1],
      ].forEach(([k, s]) => {
        const h = c.el("i", "cr-half " + k, wrap);
        h.style.cssText += `left:${px}em;top:${py}em;--c:${tg.col}`;
        h.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${s * 1.4}em,${s * 1.5}em) rotate(${s * 50}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: c.D * 0.22,
            easing: "cubic-bezier(.2,.7,.4,1)",
            fill: "forwards",
          },
        );
      });
      card.animate(
        [
          { opacity: 0, transform: "scale(.3)" },
          { opacity: 1, transform: "scale(1.06)", offset: 0.65 },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: c.D * 0.2,
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      );
    };
    let grabbed = false,
      opened = false;
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      let x = tg.x,
        y = Y0,
        o = 0,
        tilt = 0;
      if (p < 0.26) {
        const q = p / 0.26;
        x = X0 + (tg.x - X0) * easeOutBack(q);
        o = 1;
        tilt = 18 * Math.sin(Math.PI * q) * Math.sign(tg.x - X0);
      } else if (p < 0.4) {
        y = Y0 + (yDown - Y0) * easeInOut((p - 0.26) / 0.14);
        o = 1;
      } else if (p < 0.47) {
        const q = (p - 0.4) / 0.07;
        y = yDown;
        o = 1 - easeInOut(q);
        if (q > 0.6 && !grabbed) {
          grabbed = true;
          tg.e.style.opacity = 0;
          held.style.setProperty("--c", tg.col);
          held.style.opacity = 1;
        }
      } else if (p < 0.63)
        y = yDown + (Y0 - yDown) * easeInOut((p - 0.47) / 0.16);
      else if (p < 0.73) {
        const q = (p - 0.63) / 0.1;
        x = tg.x + (XC - tg.x) * easeInOut(q);
        tilt = 18 * Math.sin(Math.PI * q) * Math.sign(XC - tg.x);
      } else {
        // The claw goes home, out from behind the number.
        const q = easeInOut(clamp((p - 0.76) / 0.18, 0, 1));
        x = XC + (X0 - XC) * q;
        tilt = 18 * Math.sin(Math.PI * q) * Math.sign(X0 - XC);
      }
      if (p >= 0.74 && !opened) {
        opened = true;
        open();
      }
      setClaw(x, y, o);
      stick.style.transform = `rotate(${tilt}deg)`;
    });
  },
);

/* ===== N19. Maths quiz ===== */
// A sum whose answer is n: mostly a × b ± r, so it reads like a real maths question.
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
  return forms[ri(0, forms.length - 1)];
}
// The answer and three near misses, each a number that could be drawn where possible.
function examChoices(n, max, len) {
  const rev = Number(String(n).split("").reverse().join("")),
    cand = shuffle([
      n + 1,
      n - 1,
      n + 10,
      n - 10,
      rev,
      n + 9,
      n - 9,
      n + 2,
      n - 2,
      n + 11,
      n - 11,
    ]),
    pick = new Set([n]);
  for (const lim of [Math.max(max, 1), 10 ** len - 1])
    for (const v of cand) if (pick.size < 4 && v >= 1 && v <= lim) pick.add(v);
  for (let v = 1; pick.size < 4; v++) pick.add(v);
  return shuffle([...pick]);
}
const PENCIL = `<svg viewBox="0 0 24 150"><rect x="3" y="0" width="18" height="14" rx="3" fill="#e8dcbc"/><rect x="2" y="12" width="20" height="14" fill="#cfd6d4"/><path d="M2 16h20M2 21h20" stroke="#9aa5a2" stroke-width="1.2"/><rect x="2" y="26" width="20" height="92" fill="#e2b84f"/><rect x="9" y="26" width="6" height="92" fill="#f1d07a"/><path d="M2 118 L22 118 L12 146Z" fill="#ecd3a6"/><path d="M8.6 136 L15.4 136 L12 146Z" fill="#3b3b3b"/></svg>`;
def(
  "exam",
  "ข้อสอบคณิตศาสตร์",
  "กระดาษข้อสอบมีโจทย์คณิตศาสตร์และตัวเลือก A B C D ดินสอลังเลไปมา แล้ววงคำตอบที่ถูกข้อเดียว ซึ่งคือหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const n = Number(c.text),
      u = Math.min((c.W * 0.56) / 20, (c.SH * 0.95) / 14.5),
      choices = examChoices(n, maxNumber, c.len),
      ans = choices.indexOf(n);
    const paper = c.el(
      "div",
      "exw",
      c.center(),
      `<div class="ex-head"><b>แบบทดสอบคณิตศาสตร์</b><i>Christmas Quiz</i></div><div class="ex-q"><small>ข้อ 1.</small>${examQuestion(n)} = ?</div><div class="ex-tip">เลือกคำตอบที่ถูกต้องเพียงข้อเดียว</div><div class="ex-opts">${choices
        .map(
          (v, i) =>
            `<div class="ex-o"><b>${"ABCD"[i]}</b><span>${String(v).padStart(c.len, "0")}</span></div>`,
        )
        .join("")}</div>`,
    );
    paper.style.fontSize = u + "px";
    const opts = [...paper.querySelectorAll(".ex-o")],
      num = opts[ans].querySelector("span");
    c.final(num);
    const NS = "http://www.w3.org/2000/svg",
      ink = document.createElementNS(NS, "svg"),
      line = document.createElementNS(NS, "path");
    ink.classList.add("ex-ink");
    ink.append(line);
    paper.append(ink);
    const pencil = c.el("div", "ex-pencil", paper, PENCIL);
    pencil.style.opacity = 0;
    paper.animate(
      [
        { transform: `translateY(${c.H * 0.5}px) rotate(6deg)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: c.D * 0.14, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
    await c.wait(16);
    // Positions in the paper's own frame, unaffected by its slide-in.
    const off = (e) => {
      let x = 0,
        y = 0;
      for (let k = e; k && k !== paper; k = k.offsetParent) {
        x += k.offsetLeft;
        y += k.offsetTop;
      }
      return { x, y, w: e.offsetWidth, h: e.offsetHeight };
    };
    const PW = paper.offsetWidth,
      PH = paper.offsetHeight;
    ink.setAttribute("width", PW);
    ink.setAttribute("height", PH);
    ink.setAttribute("viewBox", `0 0 ${PW} ${PH}`);
    const bub = opts.map((o) => {
      const r = off(o.querySelector("b"));
      return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    });
    const box = off(opts[ans]),
      cx = box.x + box.w / 2,
      cy = box.y + box.h / 2,
      rx = box.w / 2 + u * 0.45,
      ry = box.h / 2 + u * 0.3,
      ring = [];
    for (let i = 0; i <= 64; i++) {
      const a = -2.5 + (i / 64) * Math.PI * 2.15,
        g = 1 + (i / 64) * 0.07;
      ring.push([cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g]);
    }
    line.setAttribute("d", "M" + ring.map((q) => q.join(" ")).join(" L"));
    line.setAttribute("pathLength", "1");
    line.style.strokeWidth = u * 0.13 + "px";
    line.style.strokeDasharray = "1 2";
    line.style.strokeDashoffset = 1;
    const HOVER = u * 0.9;
    const wrong = shuffle([0, 1, 2, 3].filter((i) => i !== ans)).slice(0, 2);
    const at = (i, l) => ({ x: bub[i].x + (l ? u * 0.25 : 0), y: bub[i].y, l });
    const K = [
      { p: 0.06, x: PW * 1.25, y: PH * 1.3, l: HOVER },
      { p: 0.2, ...at(wrong[0], HOVER) },
      { p: 0.25, ...at(wrong[0], HOVER) },
      { p: 0.32, ...at(wrong[1], HOVER) },
      { p: 0.37, ...at(wrong[1], HOVER) },
      { p: 0.46, ...at(ans, HOVER) },
      { p: 0.5, ...at(ans, 0) },
      { p: 0.53, ...at(ans, HOVER * 0.5) },
      { p: 0.57, x: ring[0][0], y: ring[0][1], l: 0 },
    ];
    const C0 = 0.57,
      C1 = 0.8;
    const put = (x, y, l) => {
      pencil.style.transform = `translate(${x - u * 0.5}px,${y - u * 6.08 - l}px) rotate(28deg)`;
    };
    let filled = false,
      marked = false;
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      pencil.style.opacity = p > K[0].p ? 1 : 0;
      if (p < C0) {
        let j = K.findIndex((k) => k.p > p);
        if (j < 1) j = 1;
        const a = K[j - 1],
          b = K[j],
          q = easeInOut(clamp((p - a.p) / (b.p - a.p), 0, 1)),
          l = a.l + (b.l - a.l) * q,
          w = (l / HOVER) * u * 0.12;
        put(
          a.x + (b.x - a.x) * q + Math.sin(t / 60) * w,
          a.y + (b.y - a.y) * q + Math.cos(t / 75) * w,
          l,
        );
      } else if (p < C1) {
        const q = (p - C0) / (C1 - C0),
          pt =
            ring[Math.min(ring.length - 1, Math.round(q * (ring.length - 1)))];
        line.style.strokeDashoffset = 1 - q;
        put(pt[0], pt[1], 0);
      } else {
        line.style.strokeDashoffset = 0;
        const q = easeInOut(clamp((p - C1) / 0.18, 0, 1)),
          end = ring[ring.length - 1];
        put(end[0] + q * PW * 0.5, end[1] + q * PH * 0.4, q * HOVER * 2);
        pencil.style.opacity = 1 - q;
      }
      if (p >= 0.5 && !filled) {
        filled = true;
        const b = opts[ans].querySelector("b");
        b.classList.add("on");
        b.classList.add("locked-flash");
      }
      if (p >= C1 && !marked) {
        marked = true;
        opts.forEach(
          (o, i) =>
            i !== ans &&
            o.animate([{ opacity: 1 }, { opacity: 0.35 }], {
              duration: c.D * 0.12,
              fill: "forwards",
            }),
        );
      }
    });
  },
);

/* ===== N22. Paper snowflake ===== */
// One folded wedge of a paper snowflake (apex at the centre, pointing up), with the cuts
// made so far: notches in its edges, then a V at its tip.
function flakeWedge(level) {
  const L = (r, d = 0) => [-0.5 * r + 0.866 * d, -0.866 * r - 0.5 * d],
    Rt = (r, d = 0) => [0.5 * r - 0.866 * d, -0.866 * r - 0.5 * d],
    mirror = (list) => [...list].reverse().map(([x, y]) => [-x, y]),
    notch = level >= 1 ? [L(46), L(52, 7), L(58)] : [];
  // The outer edge: straight, then carved into an arm along the fold, then with branches.
  let tip = [L(100)];
  if (level === 2) tip = [L(62), [-7, -72], [-6, -100], [0, -118]];
  if (level >= 3)
    tip = [
      L(62),
      [-7, -72],
      [-22, -80],
      [-23, -85],
      [-7, -84],
      [-5, -100],
      [-14, -104],
      [-13, -108],
      [-4, -108],
      [0, -120],
    ];
  const left = [[0, 0], ...notch, ...tip],
    right = mirror(left.slice(1, level >= 2 ? -1 : undefined));
  const pts = [...left, ...right];
  return (
    "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join(" L") + "Z"
  );
}
const SCISSORS = `<svg viewBox="0 0 60 40"><g class="b1"><circle cx="9" cy="9" r="6.5" fill="none" stroke="#c9a24f" stroke-width="3.5"/><path d="M14 12 L24 19" stroke="#c9a24f" stroke-width="3.5"/><path d="M22 18 L58 19 L56 22 L22 21Z" fill="#dfe7ea" stroke="#9aa5a2"/></g><g class="b2"><circle cx="9" cy="31" r="6.5" fill="none" stroke="#c9a24f" stroke-width="3.5"/><path d="M14 28 L24 21" stroke="#c9a24f" stroke-width="3.5"/><path d="M22 22 L58 21 L56 18 L22 19Z" fill="#cfd6d4" stroke="#9aa5a2"/></g><circle cx="23" cy="20" r="2" fill="#8e6a2b"/></svg>`;
def(
  "snowflake",
  "ตัดกระดาษเกล็ดหิมะ",
  "กรรไกรตัดกระดาษที่พับเป็นสามเหลี่ยมทีละรอย แล้วกระดาษคลี่ออกเป็นเกล็ดหิมะ มีหมายเลขผู้ได้รับรางวัลอยู่ตรงกลาง",
  async (c) => {
    const { wrap, u } = emScene(c, "sfw", 16, 16, 0.5);
    const flake = c.el("div", "sf-flake", wrap),
      wedges = Array.from({ length: 6 }, () =>
        c.el(
          "div",
          "sf-w",
          flake,
          `<svg viewBox="-120 -120 240 240"><path d="${flakeWedge(0)}"/></svg>`,
        ),
      ),
      paths = wedges.map((w) => w.querySelector("path"));
    const hold = c.el("div", "sf-hold", wrap),
      card = c.card(hold, c.fit(u * 6.2));
    card.classList.add("ink");
    card.style.opacity = 0;
    c.final(card);
    const sc = c.el("div", "sf-sc", wrap, SCISSORS),
      b1 = sc.querySelector(".b1"),
      b2 = sc.querySelector(".b2");
    const K = 0.07,
      P = (x, y) => ({ x: 8 + x * K, y: 8 + y * K }),
      cutsAt = [
        { p: 0.16, ...P(-20, -48), a: -30 },
        { p: 0.27, ...P(-20, -66), a: -30 },
        { p: 0.38, ...P(-16, -92), a: -50 },
      ],
      start = { p: 0.06, x: -2, y: 4, a: -30 },
      leave = { p: 0.48, x: -3, y: 2, a: -30 },
      way = [start, ...cutsAt, leave];
    let level = 0;
    cutsAt.forEach((k, i) =>
      c.at(c.D * k.p, () => {
        level = i + 1;
        paths.forEach((pa) => pa.setAttribute("d", flakeWedge(level)));
        const chip = c.el("i", "sf-chip", wrap);
        chip.animate(
          [
            { transform: `translate(${k.x}em,${k.y}em) rotate(0)`, opacity: 1 },
            {
              transform: `translate(${k.x - 1}em,${k.y + 4}em) rotate(${rand(-200, 200)}deg)`,
              opacity: 0,
            },
          ],
          { duration: 600, easing: "ease-in", fill: "forwards" },
        );
      }),
    );
    const U0 = 0.48,
      UD = 0.26;
    wedges.forEach((w, k) =>
      w.animate(
        [{ transform: "rotate(0deg)" }, { transform: `rotate(${k * 60}deg)` }],
        {
          duration: c.D * UD,
          delay: c.D * U0,
          easing: "cubic-bezier(.2,.8,.3,1)",
          fill: "both",
        },
      ),
    );
    flake.animate(
      [
        { transform: "rotate(0deg) scale(.92)" },
        { transform: "rotate(-60deg) scale(.92)", offset: U0 },
        { transform: "rotate(-20deg) scale(1)" },
      ],
      { duration: c.D, easing: "ease-out", fill: "forwards" },
    );
    card.animate(
      [
        { opacity: 0, transform: "scale(.6)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: c.D * 0.16,
        delay: c.D * 0.72,
        easing: "cubic-bezier(.2,.9,.3,1)",
        fill: "forwards",
      },
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      let j = way.findIndex((k) => k.p > p);
      if (j < 1) j = j === 0 ? 1 : way.length - 1;
      const a = way[j - 1],
        b = way[j],
        q = easeInOut(clamp((p - a.p) / (b.p - a.p), 0, 1));
      const x = a.x + (b.x - a.x) * q,
        y = a.y + (b.y - a.y) * q,
        ang = a.a + (b.a - a.a) * q,
        near = cutsAt.some((k) => Math.abs(p - k.p) < 0.03),
        open = near ? 2 : 14;
      sc.style.opacity = p < 0.05 || p > 0.5 ? 0 : 1;
      sc.style.transform = `translate(${x - 2.2}em,${y - 1}em) rotate(${ang}deg)`;
      b1.setAttribute("transform", `rotate(${-open} 23 20)`);
      b2.setAttribute("transform", `rotate(${open} 23 20)`);
    });
  },
);

/* ===== N23. Carol sheet music ===== */
def(
  "carol",
  "โน้ตเพลงคริสต์มาส",
  "แผ่นโน้ตเพลงคลี่ออก ตัวโน้ตกระโดดตามจังหวะเพลง แล้วโน้ตบางตัวลอยขึ้นพลิกตัวกลายเป็นหมายเลขผู้ได้รับรางวัลทีละหลัก",
  async (c) => {
    const { wrap, u } = emScene(c, "crlw", 22, 8, 0.86);
    const sheet = c.el("div", "crl-sheet", wrap);
    const row = c.el("div", "crl-row", sheet);
    const spans = c.digits.map((d) => {
      const s = c.el("span", "", row, d);
      s.style.fontSize = c.fit(u * 11) + "px";
      return s;
    });
    c.final(spans);
    const notes = Array.from({ length: 11 }, (_, i) => {
      const e = c.el("b", "crl-note", sheet, ["♪", "♫", "♩"][ri(0, 2)]),
        x = 1.3 + i * 1.85,
        y = 0.1 + ri(0, 6) * 0.35;
      e.style.left = x * u + "px";
      e.style.top = y * u + "px";
      return { e, x, y, used: false };
    });
    const head = c.el("i", "crl-head", sheet);
    sheet.animate([{ transform: "scaleX(0)" }, { transform: "none" }], {
      duration: c.D * 0.14,
      easing: "cubic-bezier(.2,.8,.3,1)",
    });
    await c.wait(16);
    // Where each digit sits on the sheet, in the sheet's own frame (it is still unrolling).
    const spot = (s) => ({
      x: row.offsetLeft + s.offsetLeft + s.offsetWidth / 2,
      y: row.offsetTop + s.offsetTop + s.offsetHeight / 2,
    });
    // A note nearest each digit flies up, turns over and lands as that digit.
    const land = c.stops(0.62, 0.92),
      FLY = c.D * 0.2;
    spans.forEach((s, i) => {
      const at = spot(s),
        n = notes
          .filter((o) => !o.used)
          .reduce((a, b) =>
            Math.abs(b.x * u - at.x) < Math.abs(a.x * u - at.x) ? b : a,
          );
      n.used = true;
      c.at(Math.max(0, land[i] - FLY), () => {
        const nr = c.rel(n.e),
          r = c.rel(s),
          dx = r.x - nr.x,
          dy = r.y - nr.y;
        n.e.classList.add("fly");
        n.e.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${dx * 0.5}px,${dy * 0.5 - u * 2.2}px) rotateY(360deg) scale(1.3)`,
              opacity: 1,
              offset: 0.55,
            },
            {
              transform: `translate(${dx}px,${dy}px) rotateY(720deg) scale(1.6)`,
              opacity: 0,
            },
          ],
          { duration: FLY, easing: "ease-in-out", fill: "forwards" },
        );
      });
      c.at(land[i], () => {
        s.classList.add("on");
        const ring = c.el("i", "crl-ring", sheet);
        ring.style.left = at.x + "px";
        ring.style.top = at.y + "px";
        ring.animate(
          [
            { transform: "translate(-50%,-50%) scale(.3)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 },
          ],
          { duration: 450, fill: "forwards" },
        );
      });
    });
    c.at(c.D * 0.58, () =>
      notes.forEach(
        (n) =>
          !n.used &&
          n.e.animate([{ opacity: 1 }, { opacity: 0.25 }], {
            duration: c.D * 0.2,
            fill: "forwards",
          }),
      ),
    );
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D,
        hx = clamp((p - 0.1) / 0.46, 0, 1) * 21.5;
      head.style.transform = `translateX(${hx}em)`;
      head.style.opacity = p > 0.1 && p < 0.58 ? 1 : 0;
      notes.forEach((n) => {
        if (n.e.classList.contains("fly")) return;
        const k =
          p < 0.58 ? Math.max(0, 1 - Math.abs(n.x + 0.4 - hx) / 1.2) : 0;
        if (k > 0.3) n.e.classList.add("lit");
        n.e.style.transform = `translateY(${-k * 0.7}em) rotate(${-k * 14}deg) scale(${1 + k * 0.25})`;
      });
    });
  },
);

/* ===== N24. Hot cocoa ===== */
def(
  "cocoa",
  "โกโก้ร้อนโรยผง",
  "แก้วโกโก้ร้อนฟองนมหมุนวน วางแผ่นฉลุลงบนแก้ว ร่อนผงโกโก้ลงมา แล้วยกแผ่นฉลุออกเผยหมายเลขผู้ได้รับรางวัลบนฟองนม",
  async (c) => {
    const { wrap, u } = emScene(c, "cow", 18, 13, 0.6);
    c.el("i", "co-handle", wrap);
    const mug = c.el("div", "co-mug", wrap),
      foam = c.el("div", "co-foam", mug),
      swirl = c.el("i", "co-swirl", foam),
      hold = c.el("div", "co-hold", foam),
      card = c.card(hold, c.fit(u * 8.2));
    card.classList.add("cocoa");
    card.style.opacity = 0;
    c.final(card);
    const sten = c.el("div", "co-sten", wrap),
      dust = c.el("i", "co-dust", sten);
    for (let i = 0; i < 8; i++) {
      const s = c.el("i", "co-cut", sten, "✻"),
        a = (i / 8) * 6.283;
      s.style.left = (6.4 + Math.cos(a) * 5) * u + "px";
      s.style.top = (6.4 + Math.sin(a) * 5) * u + "px";
    }
    const sift = c.el("div", "co-sift", wrap);
    const { g } = c.canvas(wrap, 18 * u, 13 * u);
    wrap.animate(
      [
        { transform: "scale(.85)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: c.D * 0.12, easing: "ease-out" },
    );
    sten.animate(
      [
        { transform: "translate(11em,-7em) rotate(30deg)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: c.D * 0.16,
        delay: c.D * 0.1,
        easing: "cubic-bezier(.2,.8,.3,1)",
        fill: "both",
      },
    );
    c.at(c.D * 0.26, () => (card.style.opacity = 1));
    sten.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: "translate(9em,-8em) rotate(24deg) scale(1.08)",
          opacity: 0,
        },
      ],
      {
        duration: c.D * 0.18,
        delay: c.D * 0.74,
        easing: "cubic-bezier(.5,0,.6,1)",
        fill: "forwards",
      },
    );
    const dustK = [];
    await c.loop((t, dt) => {
      if (t > c.D) return false;
      const p = t / c.D;
      swirl.style.transform = `rotate(${t / 6}deg)`;
      let sx = 20,
        sy = -6;
      if (p > 0.24 && p < 0.78) {
        const q = (p - 0.24) / 0.54,
          inn = Math.min(1, q * 5, (1 - q) * 5);
        sx = 8 + Math.sin(q * Math.PI * 3) * 2.4 + (1 - inn) * 10;
        sy = 4.6 + Math.cos(q * Math.PI * 2) * 1.4 - (1 - inn) * 8;
        if (p > 0.3 && p < 0.72)
          for (let k = 0; k < 4; k++)
            dustK.push({
              x: sx + rand(-1.6, 1.6),
              y: sy + rand(-0.4, 0.8),
              vy: rand(0.03, 0.06),
              l: 0,
              m: rand(250, 420),
            });
      }
      sift.style.transform = `translate(${sx - 2.5}em,${sy - 2.5}em) rotate(${Math.sin(t / 50) * 4}deg)`;
      dust.style.opacity = clamp((p - 0.3) / 0.42, 0, 1) * 0.55;
      g.clearRect(0, 0, 18 * u, 13 * u);
      g.fillStyle = "#6b4423";
      for (const d of dustK) {
        d.y += d.vy * (dt / 16);
        d.l += dt;
        g.globalAlpha = clamp(1 - d.l / d.m, 0, 1) * 0.8;
        g.fillRect(d.x * u, d.y * u, u * 0.07, u * 0.07);
      }
      g.globalAlpha = 1;
      for (let i = dustK.length - 1; i >= 0; i--)
        if (dustK[i].l > dustK[i].m) dustK.splice(i, 1);
    });
  },
);

/* ===== N25. Dart into a balloon ===== */
const DZ_DART = `<svg viewBox="0 0 120 30"><path d="M2 4 L30 13 L30 17 L2 26 L10 15Z" fill="#3f7d5f"/><path d="M2 4 L30 13 L16 15Z" fill="#6aa585"/><rect x="28" y="13.2" width="24" height="3.6" rx="1.2" fill="#e8dcbc"/><path d="M50 10 Q54 8 60 9 L90 10.5 Q94 15 90 19.5 L60 21 Q54 22 50 20Z" fill="#c9a24f"/><path d="M60 9.5 L90 11 Q91 12.5 90.5 13 L60 12.5Z" fill="#f1d79a"/><path d="M62 10v10M68 10v10M74 10.3v9.4" stroke="#8e6a2b" stroke-width="1.6"/><path d="M90 13 L118 15 L90 17Z" fill="#dfe7ea" stroke="#9aa5a2" stroke-width=".8"/></svg>`;
const DZ_BALLOON = `<svg viewBox="0 0 60 80"><path d="M30 3C12 3 3 19 3 36c0 20 15 34 25 38l-3 6h10l-3-6c10-4 25-18 25-38C57 19 48 3 30 3Z" fill="var(--c)"/><path d="M44 11c12 12 14 34 2 50-6 6-12 10-16 12 14-13 20-37 14-62Z" fill="#000" opacity=".14"/><ellipse cx="19" cy="23" rx="5.5" ry="10" fill="#fff" opacity=".45" transform="rotate(-22 19 23)"/></svg>`;
const DZ_STRING = `<svg viewBox="0 0 10 60"><path d="M5 0q-5 8 0 16t0 16t0 16t0 12" stroke="#e8dcbc" stroke-width="1.4" fill="none"/></svg>`;
// The thrower's right arm, seen from behind the shoulder: a knitted sleeve and the hand
// pinching the dart at its top left.
const DZ_ARM = `<svg viewBox="0 0 100 100"><path d="M100 50 L48 27 L29 47 L76 100 L100 100Z" fill="#24543f"/><path d="M100 62 L60 44M100 76 L52 54M92 92 L44 62" stroke="#1b4433" stroke-width="2.4" stroke-linecap="round"/><path d="M52 30 L43 22 L24 43 L33 51Z" fill="#efe2c2"/><path d="M44 26 L30 41" stroke="#d8c79f" stroke-width="2"/><path d="M40 22 Q30 10 18 14 Q10 18 14 28 Q18 38 28 40Z" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M18 15 Q14 9 19 7 Q24 7 26 13" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M20 22 Q24 25 28 24M22 29 Q26 31 31 29" stroke="#c9976b" stroke-width="1" fill="none"/></svg>`;
// The thrower from behind: the back of a head in a knitted hat and the shoulders.
const DZ_BODY = `<svg viewBox="0 0 120 100"><path d="M0 100 Q4 62 34 54 Q60 48 84 56 Q112 66 120 100Z" fill="#183c2f"/><path d="M38 57 Q60 66 82 58" stroke="#efe2c2" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="38" rx="4" ry="6" fill="#d9a87e"/><ellipse cx="80" cy="38" rx="4" ry="6" fill="#d9a87e"/><ellipse cx="58" cy="36" rx="22" ry="24" fill="#3a2a1e"/><path d="M36 28 Q38 3 60 3 Q82 3 82 28 Q60 20 36 28Z" fill="#2f6b52"/><rect x="34" y="23" width="50" height="9" rx="4.5" fill="#efe2c2"/><circle cx="59" cy="3" r="5" fill="#efe2c2"/></svg>`;
const DZ_SHREDS = [
  "polygon(0 20%,40% 0,100% 30%,80% 100%,20% 80%)",
  "polygon(10% 0,100% 10%,70% 60%,90% 100%,0 70%)",
  "polygon(0 0,60% 20%,100% 0,80% 100%,30% 70%)",
];
const DZ_BRIGHT = [
  "#ff3d6e",
  "#2f9bff",
  "#22c55e",
  "#a855f7",
  "#ff6ec7",
  "#06c3d8",
  "#e8304a",
  "#5b6cff",
];
let dzLast = -1;
def(
  "darts",
  "ปาลูกดอกใส่ลูกโป่ง",
  "มองจากด้านหลังคนปา ลูกโป่งสีสดหลายลูกลอยอยู่ มือง้างแล้วปาลูกดอกใส่ลูกโป่งที่สุ่มไว้ ลูกโป่งแตกโพละ เศษยางกระจาย แล้วหมายเลขผู้ได้รับรางวัลเด้งออกมาจากกลางลูกโป่ง",
  async (c) => {
    const { wrap, u } = emScene(c, "dzw", 20, 14, 0.8);
    // A field of bright balloons floats in front; the dart hits one picked at random,
    // never the same spot as last time (no yellow or orange: the bands' colours).
    const SPOTS = [
        [3.6, 5.5],
        [7, 3.5],
        [10.3, 5.3],
        [13.6, 3.4],
        [16.6, 5.4],
      ],
      cols = shuffle([...DZ_BRIGHT]);
    let hit;
    do hit = ri(0, SPOTS.length - 1);
    while (hit === dzLast);
    dzLast = hit;
    const [TX, TY] = SPOTS[hit],
      COL = cols[0],
      BW = 3.8,
      BH = BW * 1.333;
    // Everything sits in a camera that moves in behind the dart as it flies.
    const cam = c.el("div", "dz-cam", wrap);
    cam.style.transformOrigin = `${TX}em ${TY}em`;
    c.el("i", "dz-spot", cam);
    const balloonAt = (x, y, col) => {
      const st = c.el("div", "dz-str", cam, DZ_STRING),
        b = c.el("div", "dz-bal", cam, DZ_BALLOON);
      b.style.cssText += `left:${x - BW / 2}em;top:${y - BH * 0.476}em;width:${BW}em;height:${BH}em`;
      st.style.cssText += `left:${x - 0.25}em;top:${y + BH * 0.512}em;height:${BH * 0.49}em`;
      b.style.setProperty("--c", col);
      return { b, st, ph: rand(0, 6.3) };
    };
    const decoys = SPOTS.flatMap(([x, y], k) =>
      k === hit ? [] : [balloonAt(x, y, cols[1 + (k % (cols.length - 1))])],
    );
    const { b: bal, st: str } = balloonAt(TX, TY, COL);
    const hold = c.el("div", "dz-hold", cam);
    hold.style.left = TX + "em";
    hold.style.top = TY + "em";
    const card = c.card(hold, c.fit(u * 8.5));
    card.style.opacity = 0;
    c.final(card);
    const body = c.el("div", "dz-body", cam, DZ_BODY),
      arm = c.el("div", "dz-arm", cam, DZ_ARM);
    const ghosts = [0.32, 0.18, 0.09].map((o) => {
      const e = c.el("div", "dz-dart ghost", cam, DZ_DART);
      e.style.opacity = 0;
      return { e, o };
    });
    const dart = c.el("div", "dz-dart", cam, DZ_DART);
    // The arm turns about its bottom right corner O; P0 is where the fingers pinch the dart.
    const O = [20, 14.4],
      P0 = [14.33, 8.24],
      REL = 0.36,
      HIT = 0.66;
    const place = (e, x, y, a, sx, sy) => {
      e.style.transform = `translate(${x - 3.93}em,${y - 0.5}em) rotate(${a}rad) scale(${sx},${sy})`;
    };
    let R0 = [0, 0],
      popAt = -1;
    // The flight: a curve up and into the distance, the dart shrinking and foreshortening.
    const fly = (q, ty) => {
      const C = [(R0[0] + TX) / 2 + 0.4, Math.min(R0[1], ty) - 1.3],
        B = [TX, ty],
        m = 1 - q;
      return {
        x: m * m * R0[0] + 2 * m * q * C[0] + q * q * B[0],
        y: m * m * R0[1] + 2 * m * q * C[1] + q * q * B[1],
        a: Math.atan2(
          2 * m * (C[1] - R0[1]) + 2 * q * (B[1] - C[1]),
          2 * m * (C[0] - R0[0]) + 2 * q * (B[0] - C[0]),
        ),
        s: 1 - 0.7 * q,
        q,
      };
    };
    const placeFly = (e, f) =>
      place(e, f.x, f.y, f.a, f.s * (1 - 0.3 * f.q), f.s);
    const pop = () => {
      const cur = bal.style.transform;
      bal.animate(
        [
          { transform: cur, opacity: 1 },
          { transform: cur + " scale(1.08,.93)", opacity: 1, offset: 0.4 },
          { transform: cur + " scale(1.3)", opacity: 0 },
        ],
        { duration: 120, easing: "ease-out", fill: "forwards" },
      );
      // The other balloons step back so the number stands out.
      decoys.forEach((d) =>
        [d.b, d.st].forEach((e) =>
          e.animate([{ opacity: 1 }, { opacity: 0.3 }], {
            duration: 400,
            delay: 150,
            fill: "forwards",
          }),
        ),
      );
      c.el("i", "dz-flash", cam).animate(
        [
          { transform: "scale(.2)", opacity: 1 },
          { transform: "scale(1.5)", opacity: 0 },
        ],
        { duration: 300, easing: "ease-out", fill: "forwards" },
      );
      c.el("i", "dz-ring", cam).animate(
        [
          { transform: "scale(.3)", opacity: 0.9 },
          { transform: "scale(2.8)", opacity: 0 },
        ],
        { duration: 420, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" },
      );
      for (let i = 0; i < 18; i++) {
        const s = c.el("i", "dz-shred", cam),
          a = rand(0, 6.283),
          r0 = rand(0.6, 2.3),
          d = rand(2.4, 5),
          w = rand(0.45, 1.1);
        s.style.cssText += `width:${w}em;height:${w * rand(0.6, 1.1)}em;background:${COL};clip-path:${DZ_SHREDS[i % 3]}`;
        const x0 = TX + Math.cos(a) * r0,
          y0 = TY + Math.sin(a) * r0 * 1.2,
          x1 = TX + Math.cos(a) * (r0 + d),
          y1 = TY + Math.sin(a) * (r0 + d) * 1.1,
          rot = rand(-540, 540);
        s.animate(
          [
            {
              transform: `translate(${x0}em,${y0}em) rotate(0deg)`,
              opacity: 1,
            },
            {
              transform: `translate(${(x0 + x1) / 2}em,${(y0 + y1) / 2 - 0.4}em) rotate(${rot / 2}deg) scale(.9)`,
              opacity: 1,
              offset: 0.45,
            },
            {
              transform: `translate(${x1}em,${y1 + 1.8}em) rotate(${rot}deg) scale(.7)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(520, 820),
            easing: "cubic-bezier(.15,.7,.4,1)",
            fill: "forwards",
          },
        );
      }
      str.animate(
        [
          { transform: str.style.transform, opacity: 1 },
          { transform: "translateY(3.5em) rotate(25deg)", opacity: 0 },
        ],
        { duration: 520, easing: "ease-in", fill: "forwards" },
      );
      const dc = dart.style.transform;
      dart.animate(
        [
          { transform: dc, opacity: 1 },
          { transform: dc, opacity: 1, offset: 0.2 },
          {
            transform: `translate(0.4em,3.2em) ${dc} rotate(70deg)`,
            opacity: 0,
          },
        ],
        {
          duration: Math.max(300, c.D * 0.32),
          easing: "ease-in",
          fill: "forwards",
        },
      );
      card.animate(
        [
          { opacity: 0, transform: "scale(.2)" },
          { opacity: 1, transform: "scale(1.12)", offset: 0.6 },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: Math.max(220, c.D * 0.2),
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      );
    };
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D,
        bob = Math.sin(t / 300) * 0.12,
        sway = Math.sin(t / 430) * 2.5;
      if (popAt < 0) {
        bal.style.transform = `translateY(${bob}em) rotate(${sway}deg)`;
        str.style.transform = `translateY(${bob}em) rotate(${-sway * 1.5}deg)`;
      }
      decoys.forEach((d) => {
        const b2 = Math.sin(t / 340 + d.ph) * 0.14,
          s2 = Math.sin(t / 470 + d.ph) * 3;
        d.b.style.transform = `translateY(${b2}em) rotate(${s2}deg)`;
        d.st.style.transform = `translateY(${b2}em) rotate(${-s2 * 1.5}deg)`;
      });
      // Wind up, throw, follow through and drop out of the frame.
      let dx, dy, r;
      if (p < 0.3) {
        const q = easeInOut(p / 0.3);
        dx = 0.5 * q;
        dy = 0.7 * q;
        r = 8 * q;
      } else if (p < 0.4) {
        const q = easeOutCubic((p - 0.3) / 0.1);
        dx = 0.5 - 1.4 * q;
        dy = 0.7 - 1.8 * q;
        r = 8 - 22 * q;
      } else {
        const q = easeInOut(clamp((p - 0.4) / 0.25, 0, 1));
        dx = -0.9 + 0.8 * q;
        dy = -1.1 + 9 * q;
        r = -14 + 10 * q;
      }
      arm.style.transform = `translate(${dx}em,${dy}em) rotate(${r}deg)`;
      // The thrower turns into the throw, then sinks out of the frame as the camera follows the dart.
      const turn = easeInOut(clamp((p - 0.28) / 0.14, 0, 1)),
        sink = easeInOut(clamp((p - 0.42) / 0.3, 0, 1));
      body.style.transform = `translate(${-0.4 * turn}em,${0.3 * (1 - turn) * easeInOut(clamp(p / 0.3, 0, 1)) + 5 * sink}em) rotate(${-4 * turn}deg)`;
      if (p < REL) {
        const rr = (r * Math.PI) / 180,
          vx = P0[0] - O[0],
          vy = P0[1] - O[1],
          P = [
            O[0] + vx * Math.cos(rr) - vy * Math.sin(rr) + dx,
            O[1] + vx * Math.sin(rr) + vy * Math.cos(rr) + dy,
          ],
          ux = TX - P[0],
          uy = TY - 0.8 - P[1],
          L = Math.hypot(ux, uy);
        R0 = [P[0] + (ux / L) * 3.1, P[1] + (uy / L) * 3.1];
        place(dart, R0[0], R0[1], Math.atan2(uy, ux), 1, 1);
      } else if (popAt < 0) {
        const k = clamp((p - REL) / (HIT - REL), 0, 1),
          q = 1 - (1 - k) ** 1.5,
          ty = TY + bob;
        placeFly(dart, fly(q, ty));
        ghosts.forEach((g, i) => {
          const qq = q - 0.05 * (i + 1);
          if (qq <= 0) return (g.e.style.opacity = 0);
          placeFly(g.e, fly(qq, ty));
          g.e.style.opacity = g.o;
        });
        if (k >= 1) {
          popAt = t;
          ghosts.forEach((g) => (g.e.style.opacity = 0));
          pop();
        }
      }
      const z =
          1 + 0.13 * easeInOut(clamp((p - REL) / (HIT - REL + 0.04), 0, 1)),
        sh = popAt < 0 ? 0 : Math.max(0, 1 - (t - popAt) / 180);
      cam.style.transform = `translate(${Math.sin(t * 0.11) * 0.14 * sh}em,${Math.cos(t * 0.13) * 0.12 * sh}em) scale(${z})`;
    });
  },
);

/* ===== N26. Whack-a-mole ===== */
const WM_MOLE = `<svg viewBox="0 0 60 64"><path d="M8 66 V36 Q8 13 30 13 Q52 13 52 36 V66Z" fill="#7a5530"/><path d="M14 66 V40 Q14 24 30 24 Q46 24 46 40 V66Z" fill="#8c6440"/><ellipse cx="30" cy="42" rx="13" ry="10" fill="#c49a6c"/><g class="wm-eyes"><circle cx="22" cy="32" r="3.2" fill="#1d130b"/><circle cx="38" cy="32" r="3.2" fill="#1d130b"/><circle cx="23" cy="31" r="1.1" fill="#fff"/><circle cx="39" cy="31" r="1.1" fill="#fff"/></g><g class="wm-x" stroke="#1d130b" stroke-width="2.2" stroke-linecap="round"><path d="M19 29l6 6M25 29l-6 6M35 29l6 6M41 29l-6 6"/></g><ellipse cx="30" cy="39" rx="4.6" ry="3.4" fill="#e59a8e"/><path d="M27 45h6v4.5h-6z" fill="#fff8e8"/><path d="M12 22 Q20 3 44 3 Q35 9 47 20Z" fill="#2f6b52"/><rect x="10" y="18" width="40" height="6" rx="3" fill="#efe2c2"/><circle cx="45" cy="4" r="4" fill="#efe2c2"/></svg>`;
const WM_MALLET = `<svg viewBox="0 0 40 90"><rect x="17" y="24" width="6" height="66" rx="3" fill="#a87a4a"/><rect x="17" y="78" width="6" height="12" rx="2" fill="#5b4128"/><rect x="1" y="4" width="38" height="24" rx="6" fill="#b8865a"/><rect x="1" y="4" width="38" height="8" rx="4" fill="#d6a874"/><rect x="5" y="4" width="4" height="24" fill="#c9a24f"/><rect x="31" y="4" width="4" height="24" fill="#c9a24f"/></svg>`;
def(
  "whack",
  "ทุบตัวตุ่น",
  "ตัวตุ่นใส่หมวกเอลฟ์โผล่ขึ้นลงตามหลุมบนลานหิมะ ค้อนไม้ไล่ทุบ ทุบโดนตัวไหนตัวเลขก็เด้งขึ้นจากหลุมนั้นทีละหลัก",
  async (c) => {
    const { wrap, u } = emScene(c, "wmw", 20, 12, 0.82);
    c.el("div", "wm-board", wrap);
    const n = c.len,
      gapX = Math.min(5, 16 / n);
    const hole = (x, y, s) => {
      const h = c.el("div", "wm-hole", wrap);
      h.style.cssText += `left:${x}em;top:${y}em;transform:scale(${s})`;
      c.el("i", "wm-pit", h);
      const clip = c.el("div", "wm-clip", h),
        mole = c.el("div", "wm-mole", clip, WM_MOLE);
      c.el("i", "wm-rim", h);
      return { x, y, s, mole };
    };
    const back = [hole(7.5, 6.3, 0.8), hole(12.5, 6.3, 0.8)];
    const front = c.digits.map((_, i) =>
      hole(10 + (i - (n - 1) / 2) * gapX, 9.3, 1),
    );
    const size = Math.min(u * 3.3, c.fit(u * 15));
    const digs = front.map((h, i) => {
      const d = c.el("div", "card bare ink wm-dg", wrap, c.digits[i]);
      d.style.cssText += `font-size:${size}px;left:${h.x * u}px;top:${(h.y - 0.25) * u}px;opacity:0`;
      return d;
    });
    c.final(digs);
    const mal = c.el("div", "wm-mallet", wrap, WM_MALLET);
    // The mallet turns about the end of its handle; L is from there to the middle of its head.
    const L = 4.81;
    const pivot = (h, hy) => [h.x + 0.883 * L, h.y - hy * h.s + 0.469 * L];
    const gap = Math.min(0.54 / n, 0.18),
      st = c.stops(0.3, 0.84);
    const decoy = back[ri(0, 1)],
      other = back[0] === decoy ? back[1] : back[0];
    const strikes = [
      { t: st[0] - gap * c.D, h: decoy, p: pivot(decoy, 0.5), hit: false },
      ...front.map((h, i) => ({
        t: st[i],
        h,
        i,
        p: pivot(h, 2.4),
        hit: true,
      })),
    ];
    const APP = Math.max(0.05, Math.min(0.12, gap - 0.065)) * c.D,
      SLAM = 0.045 * c.D,
      HOLD = 0.025 * c.D,
      REC = 0.035 * c.D;
    const up = (h, at) =>
      c.at(at, () =>
        h.mole.animate(
          [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }],
          {
            duration: Math.max(70, c.D * 0.06),
            easing: "cubic-bezier(.2,1.3,.4,1)",
            fill: "forwards",
          },
        ),
      );
    const down = (h, at) =>
      c.at(at, () =>
        h.mole.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(110%)" }],
          {
            duration: Math.max(60, c.D * 0.05),
            easing: "ease-in",
            fill: "forwards",
          },
        ),
      );
    const puff = (h, y) => {
      for (let k = 0; k < 6; k++) {
        const e = c.el("i", "wm-puff", wrap),
          a = rand(3.4, 6.0),
          d = rand(0.6, 1.4) * h.s;
        e.style.left = h.x + "em";
        e.style.top = y + "em";
        e.animate(
          [
            { transform: "translate(-50%,-50%) scale(.4)", opacity: 0.9 },
            {
              transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.6}em),calc(-50% + ${Math.sin(a) * d}em)) scale(1.3)`,
              opacity: 0,
            },
          ],
          { duration: rand(260, 380), easing: "ease-out", fill: "forwards" },
        );
      }
    };
    const stars = (h) => {
      for (let k = 0; k < 6; k++) {
        const e = c.el("i", "wm-star", wrap, "✦"),
          a = -Math.PI * (0.1 + (0.8 * k) / 5),
          d = rand(1.3, 2);
        e.style.left = h.x + "em";
        e.style.top = h.y - 2.4 * h.s + "em";
        e.animate(
          [
            {
              transform: "translate(-50%,-50%) scale(.3) rotate(0deg)",
              opacity: 1,
            },
            {
              transform: `translate(calc(-50% + ${Math.cos(a) * d}em),calc(-50% + ${Math.sin(a) * d}em)) scale(1) rotate(180deg)`,
              opacity: 0,
            },
          ],
          {
            duration: 420,
            easing: "cubic-bezier(.2,.8,.3,1)",
            fill: "forwards",
          },
        );
      }
    };
    // A mole peeks out of a front hole first, then the decoy taunts from the back row.
    const early = front[ri(0, n - 1)];
    up(early, c.D * 0.03);
    down(early, c.D * 0.14);
    up(decoy, strikes[0].t - c.D * 0.17);
    down(decoy, strikes[0].t - c.D * 0.035);
    up(other, strikes[0].t + c.D * 0.03);
    down(other, strikes[0].t + c.D * 0.15);
    c.at(strikes[0].t, () => puff(decoy, decoy.y));
    strikes.slice(1).forEach((s) => {
      up(s.h, s.t - Math.min(0.14, gap * 0.9) * c.D);
      c.at(s.t, () => {
        s.h.mole.classList.add("hit");
        s.h.mole.animate(
          [
            { transform: "translateY(0) scale(1,1)" },
            { transform: "translateY(12%) scale(1.15,.72)", offset: 0.25 },
            { transform: "translateY(18%) scale(1.1,.8)", offset: 0.5 },
            { transform: "translateY(110%) scale(1,1)" },
          ],
          {
            duration: Math.max(200, c.D * 0.16),
            easing: "ease-in",
            fill: "forwards",
          },
        );
        stars(s.h);
        puff(s.h, s.h.y);
      });
      c.at(s.t + c.D * 0.03, () =>
        digs[s.i].animate(
          [
            {
              transform: "translate(-50%,-100%) translateY(.5em) scale(.4)",
              opacity: 0,
            },
            {
              transform: "translate(-50%,-100%) translateY(-.08em) scale(1.12)",
              opacity: 1,
              offset: 0.6,
            },
            { transform: "translate(-50%,-100%)", opacity: 1 },
          ],
          {
            duration: Math.max(120, c.D * 0.12),
            easing: "cubic-bezier(.2,.9,.3,1)",
            fill: "forwards",
          },
        ),
      );
    });
    const START = [24, 8],
      HOVER = [17.5, 9],
      EXIT = [23, 12.5],
      last = strikes[strikes.length - 1];
    await c.loop((t) => {
      if (t > c.D) return false;
      let k = -1;
      strikes.forEach((s, j) => t >= s.t - APP && (k = j));
      let px, py, th;
      if (k < 0) {
        const q = easeOutCubic(clamp(t / (c.D * 0.18), 0, 1));
        px = START[0] + (HOVER[0] - START[0]) * q;
        py = START[1] + (HOVER[1] - START[1]) * q;
        th = -15 + Math.sin(t / 90) * 3;
      } else {
        const s = strikes[k],
          prev = k ? strikes[k - 1].p : HOVER;
        [px, py] = s.p;
        if (t < s.t - SLAM) {
          const q = easeInOut(clamp((t - (s.t - APP)) / (APP - SLAM), 0, 1));
          px = prev[0] + (s.p[0] - prev[0]) * q;
          py = prev[1] + (s.p[1] - prev[1]) * q;
          th = -15 + 25 * q;
        } else if (t < s.t) {
          const q = (t - (s.t - SLAM)) / SLAM;
          th = 10 - 72 * q * q;
        } else if (t < s.t + HOLD) {
          th = -62 + 3 * Math.sin(((t - s.t) / HOLD) * Math.PI);
        } else {
          th = -62 + 47 * easeOutCubic(clamp((t - s.t - HOLD) / REC, 0, 1));
          if (s === last) {
            const e = easeInOut(
              clamp((t - s.t - HOLD - REC) / (c.D * 0.1), 0, 1),
            );
            px += (EXIT[0] - px) * e;
            py += (EXIT[1] - py) * e;
          }
        }
      }
      mal.style.transform = `translate(${px - 1.3}em,${py - 5.85}em) rotate(${th}deg)`;
    });
  },
);

/* ===== N27. Rubber stamp ===== */
def(
  "stamp",
  "ตรายางปั๊มหมายเลข",
  "ตรายางไม้จุ่มแท่นหมึก ยกข้ามมากดลงบนกระดาษอวยพรแรงๆ แล้วยกออก เห็นหมายเลขผู้ได้รับรางวัลประทับเป็นหมึกบนกระดาษ ปิดท้ายด้วยตราวงกลมสีแดง Approve! ที่มุมขวาล่าง",
  async (c) => {
    const { wrap, u } = emScene(c, "spw", 20, 13, 0.8);
    const paper = c.el("div", "sp-paper", wrap);
    c.el("div", "sp-title", paper, "Merry Christmas");
    const CX = 10,
      CY = 7.7;
    const frame = c.el("div", "sp-frame", wrap);
    frame.style.left = CX + "em";
    frame.style.top = CY + "em";
    c.el("i", "sp-star", frame, "✦");
    const card = c.card(frame, c.fit(u * 7));
    card.classList.add("ink", "sp-ink");
    c.el("i", "sp-star", frame, "✦");
    c.final(card);
    const fw = frame.offsetWidth / u,
      fh = frame.offsetHeight / u;
    const W = fw + 0.3,
      H = fh + 0.15,
      PW = W * 0.95 + 0.6;
    const pad = c.el("div", "sp-pad", wrap);
    pad.style.cssText += `left:0.4em;top:10.9em;width:${PW}em;height:1.3em`;
    const stp = c.el("div", "sp-stamp", wrap);
    stp.innerHTML = `<i class="sp-knob"></i><i class="sp-neck"></i><i class="sp-block"><b>✦ NOEL ✦</b></i><i class="sp-rubber"></i>`;
    stp.style.setProperty("--w", W + "em");
    stp.style.setProperty("--h", H + "em");
    const rubber = stp.querySelector(".sp-rubber");
    // The rubber's bottom edge, where it meets the pad and then the paper.
    const PAD = [0.4 + PW / 2, 11.35],
      LIFT = [PAD[0], PAD[1] - 1.6],
      PRESS = [CX, CY + fh / 2 + 0.05],
      ABOVE = [PRESS[0], PRESS[1] - 2.4],
      EXIT = [21, 0.5];
    // The last press, as in the group scene: a round red Approve! seal in the paper's
    // bottom right corner.
    const ok = c.el(
        "div",
        "sp-ok",
        wrap,
        "<i>★ ★ ★</i><span>Approve!</span><i>★ ★ ★</i>",
      ),
      OKX = 2.4 + 15.2 - 2.45,
      OKY = 2.6 + 9.4 - 2.25;
    ok.style.left = OKX + "em";
    ok.style.top = OKY + "em";
    const OKP = [OKX + 0.2, OKY + ok.offsetHeight / u / 2 + 0.05],
      OKA = [OKP[0], OKP[1] - 1.7];
    let printed = false,
      okDone = false;
    const print = () => {
      // The print shows only as the stamp lifts away: the wooden block hides it till then.
      frame.style.opacity = 1;
      frame.animate(
        [{ filter: "brightness(1.7) saturate(1.3)" }, { filter: "none" }],
        { duration: c.D * 0.35, easing: "ease-out", fill: "forwards" },
      );
      paper.animate(
        [
          { transform: "none" },
          { transform: "translateY(.07em) scale(.997)" },
          { transform: "none" },
        ],
        { duration: 160 },
      );
    };
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      let x,
        y,
        r = 0,
        sq = 0;
      if (p < 0.06) {
        [x, y] = LIFT;
      } else if (p < 0.11) {
        const q = ((p - 0.06) / 0.05) ** 2;
        x = LIFT[0];
        y = LIFT[1] + (PAD[1] - LIFT[1]) * q;
      } else if (p < 0.15) {
        [x, y] = PAD;
        sq = Math.sin(((p - 0.11) / 0.04) * Math.PI);
        rubber.classList.add("inked");
      } else if (p < 0.36) {
        const q = easeInOut((p - 0.15) / 0.21);
        x = PAD[0] + (ABOVE[0] - PAD[0]) * q;
        y = PAD[1] + (ABOVE[1] - PAD[1]) * q - 2.2 * Math.sin(q * Math.PI);
        r = -3 * q + 7 * Math.sin(q * Math.PI);
      } else if (p < 0.42) {
        const q = ((p - 0.36) / 0.06) ** 2;
        x = ABOVE[0];
        y = ABOVE[1] + (PRESS[1] - ABOVE[1]) * q;
        r = -3;
      } else if (p < 0.5) {
        const q = (p - 0.42) / 0.08;
        [x, y] = PRESS;
        r = -3 + Math.sin(q * Math.PI * 2) * 1.2;
        sq = 1 - 0.4 * q;
        if (!printed) {
          printed = true;
          print();
        }
      } else if (p < 0.6) {
        // Over to the corner for the seal.
        const q = easeInOut((p - 0.5) / 0.1);
        x = PRESS[0] + (OKA[0] - PRESS[0]) * q;
        y = PRESS[1] + (OKA[1] - PRESS[1]) * q - 1.3 * Math.sin(q * Math.PI);
        r = -3 - 9 * q;
      } else if (p < 0.64) {
        const q = ((p - 0.6) / 0.04) ** 2;
        x = OKA[0];
        y = OKA[1] + (OKP[1] - OKA[1]) * q;
        r = -12;
      } else if (p < 0.7) {
        [x, y] = OKP;
        r = -12;
        sq = 1 - 0.4 * ((p - 0.64) / 0.06);
        if (!okDone) {
          okDone = true;
          ok.style.opacity = 1;
          ok.animate(
            [
              {
                transform: "translate(-50%,-50%) rotate(-12deg) scale(1.15)",
                filter: "brightness(1.7)",
              },
              {
                transform: "translate(-50%,-50%) rotate(-12deg)",
                filter: "none",
              },
            ],
            { duration: 280, easing: "ease-out" },
          );
          paper.animate(
            [
              { transform: "none" },
              { transform: "translateY(.1em) scale(.996)" },
              { transform: "none" },
            ],
            { duration: 180 },
          );
        }
      } else {
        const a = easeOutCubic(clamp((p - 0.7) / 0.08, 0, 1)),
          b = easeInOut(clamp((p - 0.74) / 0.2, 0, 1));
        x = OKP[0] + (EXIT[0] - OKP[0]) * b;
        y = OKP[1] - 2.6 * a + (EXIT[1] - OKP[1] + 2.6) * b;
        r = -12 + 27 * b;
      }
      stp.style.setProperty("--sq", sq);
      stp.style.transform = `translate(${x}em,${y}em) rotate(${r}deg)`;
    });
  },
);

/* ===== N28. Sand brushed into the number ===== */
const SD_HAND = `<svg viewBox="0 0 60 90"><rect x="16" y="74" width="34" height="18" rx="3" fill="#24543f"/><rect x="15" y="72" width="36" height="6" rx="3" fill="#efe2c2"/><path d="M12 40 Q12 31 19 31 L50 31 Q56 33 56 43 L54 64 Q52 76 34 77 Q17 77 13 65Z" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><rect x="15" y="7" width="8.5" height="31" rx="4.25" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><rect x="25" y="3" width="8.5" height="34" rx="4.25" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><rect x="35" y="4" width="8.5" height="33" rx="4.25" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><rect x="45" y="10" width="8" height="28" rx="4" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M13 49 Q3 41 4 31 Q5 25 10 28 Q15 35 19 43Z" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M53 40 Q56 52 53 66" stroke="#d9a476" stroke-width="2" fill="none"/></svg>`;
def(
  "sand",
  "ปัดทรายเป็นตัวเลข",
  "ผงทรายสีทองโปรยลงมาจนเต็มกระดาษ มือปัดทรายจากซ้ายไปขวา ทรายที่เหลือบนกระดาษกลายเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const born = performance.now();
    const { wrap, u } = emScene(c, "sdw", 20, 12, 0.82);
    c.el("div", "sd-paper", wrap);
    const Wp = 20 * u,
      Hp = 12 * u,
      px = 1.5 * u,
      py = 1.6 * u,
      pw = 17 * u,
      ph = 9.6 * u,
      d = devicePixelRatio || 1;
    const { cv, g } = c.canvas(wrap, Wp, Hp);
    const hand = c.el("div", "sd-hand", wrap, SD_HAND);
    const off = () => {
      const e = document.createElement("canvas");
      e.width = Wp * d;
      e.height = Hp * d;
      const x = e.getContext("2d");
      x.setTransform(d, 0, 0, d, 0, 0);
      return [e, x];
    };
    // The sand: a tile of grains in golds, repeated over the paper.
    const tile = document.createElement("canvas");
    tile.width = tile.height = 160;
    const tg = tile.getContext("2d"),
      img = tg.createImageData(160, 160);
    for (let k = 0; k < img.data.length; k += 4) {
      const r = Math.random(),
        f = r > 0.985 ? 1.45 : r < 0.05 ? 0.6 : 0.8 + Math.random() * 0.32;
      img.data[k] = Math.min(255, 201 * f);
      img.data[k + 1] = Math.min(255, 160 * f);
      img.data[k + 2] = Math.min(255, 79 * f);
      img.data[k + 3] = 255;
    }
    tg.putImageData(img, 0, 0);
    const [S, sg] = off();
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.fillStyle = sg.createPattern(tile, "repeat");
    sg.fillRect(px * d, py * d, pw * d, ph * d);
    // N: the paper with the number cut out, the sand the hand brushes away.
    const F = Math.min(c.fit(pw * 0.86), ph * 0.78),
      GX = px + pw / 2,
      GY = py + ph * 0.53;
    const font = `800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
    // The canvas draws in Manrope only once the face is loaded.
    await Promise.race([document.fonts.load(font, c.text), sleep(250)]);
    if (!c.alive()) throw "abort";
    const [N, ng] = off();
    ng.fillRect(px, py, pw, ph);
    ng.globalCompositeOperation = "destination-out";
    ng.font = font;
    ng.textAlign = "center";
    ng.textBaseline = "middle";
    ng.fillText(c.text, GX, GY);
    const nd = ng.getImageData(0, 0, N.width, N.height).data,
      sweepable = (x, y) =>
        nd[(Math.round(y * d) * N.width + Math.round(x * d)) * 4 + 3] > 128;
    const m = ng.measureText(c.text),
      asc = m.actualBoundingBoxAscent,
      desc = m.actualBoundingBoxDescent,
      wr = c.rel(wrap);
    c.final({
      rect: {
        x: wr.x - wr.w / 2 + GX - m.width / 2,
        y: wr.y - wr.h / 2 + GY - asc,
        w: m.width,
        h: asc + desc,
      },
      el: cv,
    });
    // M: where sand has landed so far.
    const [M, mg] = off();
    const blob = document.createElement("canvas");
    blob.width = blob.height = 64;
    const bg = blob.getContext("2d"),
      grad = bg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "#000");
    grad.addColorStop(0.6, "#000a");
    grad.addColorStop(1, "#0000");
    bg.fillStyle = grad;
    bg.fillRect(0, 0, 64, 64);
    const NP = 2400,
      G = Array.from({ length: NP }, () => {
        const t0 = rand(0, 0.3) * c.D;
        return {
          x: px + Math.random() * pw,
          y: py + Math.random() * ph,
          t0,
          dur: rand(0.1, 0.18) * c.D,
          r: rand(0.22, 0.45) * u,
          col: ["#f1d79a", "#e7c77a", "#fff1c4", "#c9a24f"][ri(0, 3)],
          done: false,
        };
      });
    const fly = [];
    const SW0 = 0.42,
      SW1 = 0.82;
    let prevEx = px - 0.5 * u;
    // Setting up (the font, the sand, the cut-out) takes a moment: the pour starts that much in.
    const lag = performance.now() - born;
    await c.loop((t0, dt) => {
      const t = t0 + lag;
      if (t > c.D) return false;
      const p = t / c.D;
      // Sand lands: each grain leaves a soft patch, and the last of the pour fills the gaps.
      G.forEach((s) => {
        if (!s.done && t >= s.t0 + s.dur) {
          s.done = true;
          mg.drawImage(blob, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
        }
      });
      if (p > 0.16) {
        mg.globalAlpha = p > 0.4 ? 1 : 0.07;
        mg.fillRect(px, py, pw, ph);
        mg.globalAlpha = 1;
      }
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, Wp, Hp);
      g.drawImage(M, 0, 0, Wp, Hp);
      g.globalCompositeOperation = "source-in";
      g.drawImage(S, 0, 0, Wp, Hp);
      g.globalCompositeOperation = "source-over";
      const sq = easeInOut(clamp((p - SW0) / (SW1 - SW0), 0, 1)),
        ex = px - 0.5 * u + (pw + 1.2 * u) * sq,
        edge = (y) => ex + Math.sin(y / (1.1 * u) + 1.3) * 0.35 * u;
      if (p > SW0) {
        g.save();
        g.beginPath();
        g.moveTo(0, 0);
        for (let y = 0; y <= Hp; y += Hp / 24) g.lineTo(edge(y), y);
        g.lineTo(0, Hp);
        g.closePath();
        g.clip();
        g.globalCompositeOperation = "destination-out";
        g.drawImage(N, 0, 0, Wp, Hp);
        g.restore();
        if (sq < 1) {
          // The sand piles up in a ridge ahead of the hand.
          g.save();
          g.beginPath();
          g.rect(px, py, pw, ph);
          g.clip();
          const rg = g.createLinearGradient(ex - 0.2 * u, 0, ex + 0.9 * u, 0);
          rg.addColorStop(0, "#fff1c400");
          rg.addColorStop(0.3, "#fff1c470");
          rg.addColorStop(1, "#fff1c400");
          g.fillStyle = rg;
          g.fillRect(ex - 0.2 * u, py, 1.1 * u, ph);
          g.restore();
          const speed = (ex - prevEx) / Math.max(1, dt);
          for (let k = 0; k < 28 && fly.length < 700; k++) {
            const y = py + Math.random() * ph,
              x = edge(y) + rand(-0.1, 0.3) * u;
            if (x < px || x > px + pw || !sweepable(x, y)) continue;
            fly.push({
              x,
              y,
              vx: speed * rand(0.9, 1.8),
              vy: rand(-0.25, 0.25) * speed,
              life: rand(260, 460),
              age: 0,
              col: ["#f1d79a", "#e7c77a", "#fff1c4"][ri(0, 2)],
            });
          }
        }
      }
      prevEx = ex;
      // Falling grains, with a short streak.
      G.forEach((s) => {
        if (t < s.t0 || s.done) return;
        const q = (t - s.t0) / s.dur,
          y = -0.4 * u + (s.y + 0.4 * u) * q * q;
        g.fillStyle = s.col;
        g.fillRect(s.x, y - 3, 1.6, 4);
      });
      for (let k = fly.length - 1; k >= 0; k--) {
        const f = fly[k];
        f.age += dt;
        if (f.age > f.life) {
          fly.splice(k, 1);
          continue;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vx *= 0.94;
        f.vy *= 0.94;
        g.globalAlpha = 1 - f.age / f.life;
        g.fillStyle = f.col;
        g.fillRect(f.x, f.y, 2, 2);
      }
      g.globalAlpha = 1;
      const ho =
        clamp((p - (SW0 - 0.06)) / 0.06, 0, 1) *
        (1 - clamp((p - SW1) / 0.08, 0, 1));
      hand.style.opacity = ho;
      hand.style.transform = `translate(${ex / u - 4.4 + (p > SW1 ? (p - SW1) * 30 : 0)}em,${2.6 + Math.sin(t / 110) * 0.12}em) rotate(-8deg)`;
    });
  },
);

/* ===== N29. Cracking an egg ===== */
const EG_PATH =
  "M50 4 C80 4 96 46 96 80 C96 110 76 128 50 128 C24 128 4 110 4 80 C4 46 20 4 50 4Z";
const EG_ZIG = [
  [0, 40],
  [2, 39],
  [12, 44],
  [22, 37],
  [32, 45],
  [42, 36],
  [52, 45],
  [62, 36],
  [72, 44],
  [80, 34],
  [86, 42],
  [94, 37],
  [100, 41],
];
const EG_LEFT =
    "M80 34 L72 44 L62 36 L52 45 L42 36 L32 45 L22 37 L12 44 L2 39 L0 40",
  EG_RIGHT = "M80 34 L86 42 L94 37 L100 41";
const EG_SPOON = `<svg viewBox="0 0 140 32"><path d="M30 14 Q80 10 136 8 Q140 10 136 14 Q80 18 30 19Z" fill="#cfd6d4" stroke="#8f9a97" stroke-width="1"/><ellipse cx="17" cy="16" rx="16" ry="11" fill="#dfe7ea" stroke="#8f9a97" stroke-width="1.2"/><ellipse cx="13" cy="12" rx="7" ry="3.5" fill="#fff" opacity=".7"/></svg>`;
const EG_CUP = `<svg viewBox="0 0 100 76"><defs><linearGradient id="egcup" x1="0" x2="1"><stop offset="0" stop-color="#8e6a2b"/><stop offset=".35" stop-color="#f1d79a"/><stop offset=".6" stop-color="#c9a24f"/><stop offset="1" stop-color="#7a5a24"/></linearGradient></defs><path d="M6 0 H94 Q92 40 60 52 L60 62 Q80 64 84 76 H16 Q20 64 40 62 L40 52 Q8 40 6 0Z" fill="url(#egcup)"/><path d="M6 0 H94 Q93 6 90 10 H10 Q7 6 6 0Z" fill="#fff1c4" opacity=".55"/></svg>`;
let egId = 0;
function eggPart(kind) {
  const id = "eg" + ++egId,
    zig = EG_ZIG.map((q) => q.join(" ")).join(" L"),
    rev = [...EG_ZIG]
      .reverse()
      .map((q) => q.join(" "))
      .join(" L"),
    egg = `<clipPath id="${id}e"><path d="${EG_PATH}"/></clipPath>`;
  if (kind === "crack")
    return `<svg viewBox="0 0 100 132"><defs>${egg}</defs><g clip-path="url(#${id}e)" fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="eg-glow" stroke="#ffe7a8" stroke-width="5" opacity="0"><path d="${EG_LEFT}"/><path d="${EG_RIGHT}"/></g><path class="eg-star" d="M80 34l-5-7M80 34l7-4M80 34l-1 8M80 34l-8 1" stroke="#6b5232" stroke-width="1.6" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/><path class="eg-l" d="${EG_LEFT}" stroke="#6b5232" stroke-width="1.8" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/><path class="eg-r" d="${EG_RIGHT}" stroke="#6b5232" stroke-width="1.8" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></g></svg>`;
  if (kind === "rim")
    return `<svg viewBox="0 0 100 132"><defs>${egg}</defs><polyline clip-path="url(#${id}e)" points="${EG_ZIG.map((q) => q.join(",")).join(" ")}" fill="none" stroke="#fffdf6" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const top = kind === "top",
    clip = top ? `M0 0 L100 0 L${rev} Z` : `M${zig} L100 132 L0 132 Z`;
  return `<svg viewBox="0 0 100 132"><defs><clipPath id="${id}c"><path d="${clip}"/></clipPath><radialGradient id="${id}g" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f3e8cf"/><stop offset="1" stop-color="#d2bf95"/></radialGradient></defs><g clip-path="url(#${id}c)"><path d="${EG_PATH}" fill="url(#${id}g)"/>${top ? '<ellipse cx="34" cy="24" rx="9" ry="13" fill="#fff" opacity=".6" transform="rotate(-18 34 24)"/>' : ""}</g></svg>`;
}
def(
  "egg",
  "ตอกไข่",
  "ช้อนเคาะหัวไข่ในถ้วยไข่ เปลือกร้าวเพิ่มขึ้นทุกครั้งที่เคาะ จนแสงลอดรอยร้าว ฝาเปลือกหลุดกระเด็น แล้วหมายเลขผู้ได้รับรางวัลเด้งออกมาจากในไข่",
  async (c) => {
    const { wrap, u } = emScene(c, "egw", 14, 13, 0.6);
    c.el("i", "eg-spot", wrap);
    const box = c.el("div", "eg-box", wrap);
    c.el("i", "eg-hollow", box);
    const glow = c.el("i", "eg-burst", box);
    const hold = c.el("div", "eg-hold", box);
    const card = c.card(hold, c.fit(u * 7.5));
    card.style.opacity = 0;
    c.final(card);
    c.el("div", "eg-part", box, eggPart("bottom"));
    const rim = c.el("div", "eg-part eg-rim", box, eggPart("rim"));
    const cap = c.el("div", "eg-part eg-cap", box, eggPart("top"));
    const crack = c.el("div", "eg-part", box, eggPart("crack"));
    c.el("div", "eg-cup", wrap, EG_CUP);
    const spoon = c.el("div", "eg-spoon", wrap, EG_SPOON);
    const cs = (q) => crack.querySelector(q);
    // The spoon turns about the end of its handle: its bowl meets the shell at the tap point.
    const T = [9.19, 3.81],
      V = [0.85 - 6.8, 0.8 - 0.55],
      Lv = Math.hypot(V[0], V[1]),
      P = [T[0] + Lv * Math.cos(-0.44), T[1] + Lv * Math.sin(-0.44)],
      HITA = Math.atan2(T[1] - P[1], T[0] - P[0]) - Math.atan2(V[1], V[0]),
      UPA = HITA + 0.42;
    spoon.style.left = P[0] - 6.8 + "em";
    spoon.style.top = P[1] - 0.55 + "em";
    const taps = [0.17, 0.31, 0.45].map((f) => f * c.D),
      SW = 0.05 * c.D,
      BACK = 0.06 * c.D,
      SPLIT = taps[2] + 0.06 * c.D;
    const reveal = (e, to, ms) =>
      e.animate(
        [
          { strokeDashoffset: getComputedStyle(e).strokeDashoffset },
          { strokeDashoffset: to },
        ],
        { duration: ms, easing: "ease-out", fill: "forwards" },
      );
    const flakes = (x, y, n, spread) => {
      for (let k = 0; k < n; k++) {
        const e = c.el("i", "eg-flake", wrap),
          a = -Math.PI / 2 + rand(-spread, spread),
          d = rand(1.2, 2.8),
          s = rand(0.18, 0.42);
        e.style.cssText += `width:${s}em;height:${s * rand(0.6, 1)}em`;
        e.animate(
          [
            { transform: `translate(${x}em,${y}em) rotate(0deg)`, opacity: 1 },
            {
              transform: `translate(${x + Math.cos(a) * d}em,${y + Math.sin(a) * d}em) rotate(${rand(-200, 200)}deg)`,
              opacity: 1,
              offset: 0.55,
            },
            {
              transform: `translate(${x + Math.cos(a) * d * 1.3}em,${y + Math.sin(a) * d + 2.2}em) rotate(${rand(-400, 400)}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(420, 640),
            easing: "cubic-bezier(.2,.7,.4,1)",
            fill: "forwards",
          },
        );
      }
    };
    taps.forEach((tp, k) =>
      c.at(tp, () => {
        box.animate(
          [
            { transform: "none" },
            { transform: "rotate(-3deg)" },
            { transform: "rotate(1.6deg)" },
            { transform: "none" },
          ],
          { duration: 220, easing: "ease-out" },
        );
        if (k === 0) reveal(cs(".eg-star"), 0, 90);
        reveal(cs(".eg-l"), [0.85, 0.45, 0][k], 110);
        reveal(cs(".eg-r"), [0.7, 0.3, 0][k], 110);
        if (k === 2)
          cs(".eg-glow").animate([{ opacity: 0 }, { opacity: 0.75 }], {
            duration: 120,
            fill: "forwards",
          });
        flakes(T[0] - 0.2, T[1] + 0.3, 2 + k, 0.9);
      }),
    );
    c.at(SPLIT, () => {
      cap.animate(
        [
          { transform: "none", opacity: 1 },
          {
            transform: "translate(1.6em,-3.6em) rotate(38deg)",
            opacity: 1,
            offset: 0.7,
          },
          { transform: "translate(2em,-3.9em) rotate(46deg)", opacity: 0 },
        ],
        {
          duration: c.D * 0.3,
          easing: "cubic-bezier(.2,.7,.4,1)",
          fill: "forwards",
        },
      );
      crack.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 90,
        fill: "forwards",
      });
      rim.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 90,
        fill: "forwards",
      });
      glow.animate(
        [
          { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            offset: 0.4,
          },
          { transform: "translate(-50%,-50%) scale(1.25)", opacity: 0.55 },
        ],
        { duration: c.D * 0.4, easing: "ease-out", fill: "forwards" },
      );
      flakes(7, 4.9, 8, 1.3);
      card.animate(
        [
          { opacity: 1, transform: `translateY(${u * 2.8}px) scale(.4)` },
          {
            opacity: 1,
            transform: `translateY(${-u * 0.3}px) scale(1.1)`,
            offset: 0.7,
          },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: c.D * 0.26,
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      );
    });
    await c.loop((t) => {
      if (t > c.D) return false;
      const p = t / c.D;
      let a = UPA + Math.sin(t / 120) * 0.03;
      taps.forEach((tp) => {
        if (t >= tp - SW && t < tp)
          a = UPA + (HITA - UPA) * ((t - (tp - SW)) / SW) ** 2;
        else if (t >= tp && t < tp + BACK)
          a = HITA + (UPA - HITA) * easeOutCubic((t - tp) / BACK);
      });
      const ox =
        7 * (1 - easeOutCubic(clamp(t / (c.D * 0.12), 0, 1))) +
        13 * easeInOut(clamp((p - 0.52) / 0.18, 0, 1));
      spoon.style.transform = `translate(${ox}em,0) rotate(${a}rad)`;
    });
  },
);

/* ===== N30. Sparkler writing ===== */
// One-stroke digits in a 60 x 100 box, written the way a hand writes them.
const PEN = {
  0: "M30 4 C50 4 56 28 56 50 C56 74 48 96 30 96 C12 96 4 74 4 50 C4 28 10 4 30 4",
  1: "M13 23 L37 5 L37 96",
  2: "M7 25 C9 11 19 4 31 4 C45 4 54 13 54 26 C54 44 34 60 7 95 L57 95",
  3: "M8 17 C13 8 21 4 30 4 C44 4 52 13 52 25 C52 38 42 46 26 47 C44 47 56 57 56 71 C56 87 44 96 29 96 C19 96 10 92 5 83",
  4: "M43 96 L43 5 L4 67 L58 67",
  5: "M52 6 L15 6 L10 46 C16 40 23 38 31 38 C47 38 56 51 56 66 C56 84 44 96 28 96 C18 96 10 92 5 84",
  6: "M49 11 C44 6 37 4 31 4 C14 4 6 26 6 54 C6 82 16 96 31 96 C46 96 55 84 55 69 C55 54 45 44 31 44 C18 44 8 53 6 64",
  7: "M4 6 L56 6 L23 96",
  8: "M30 48 C17 48 9 40 9 27 C9 14 18 4 30 4 C42 4 51 14 51 27 C51 40 43 48 30 48 C15 48 5 58 5 72 C5 86 16 96 30 96 C44 96 55 86 55 72 C55 58 45 48 30 48",
  9: "M54 36 C52 47 42 56 29 56 C15 56 6 46 6 31 C6 15 16 4 30 4 C46 4 54 18 54 40 C54 70 45 96 28 96 C20 96 13 93 9 87",
};
def(
  "sparkler",
  "ไฟเย็นเขียนตัวเลข",
  "ไฟรอบตัวหรี่ลง ไฟเย็นที่จุดอยู่ลากเส้นแสงเขียนหมายเลขทีละหลัก สะเก็ดไฟแตกเป็นประกายดาว แล้วเส้นแสงค่อยๆ เย็นลงกลายเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const F = Math.min(c.fit(c.W * 0.72), (c.SH * 0.6) / 0.74),
      font = `800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
    await Promise.race([document.fonts.load(font, c.text), sleep(200)]);
    if (!c.alive()) throw "abort";
    const D = c.D,
      dim = c.el("i", "spk-dim"),
      card = c.card(c.center(), F);
    card.classList.add("spk-card");
    card.style.opacity = 0;
    c.final(card);
    // Each stroke lies over its digit in the final number, so the light settles into the glyphs.
    const mg = document.createElement("canvas").getContext("2d");
    mg.font = font;
    const m = mg.measureText("0123456789"),
      cap = m.actualBoundingBoxAscent,
      sp = 0.015 * F,
      adv = mg.measureText(c.text).width / c.len + sp,
      R = c.rel(card),
      top =
        R.y -
        R.h / 2 +
        0.1 * F +
        (1.1 * F - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
        m.fontBoundingBoxAscent -
        cap,
      left = R.x - R.w / 2 + 0.36 * F,
      sy = cap / 100,
      sx = Math.min(sy * 1.3, ((adv - sp) * 0.8) / 60),
      sw = (sx + sy) / 2,
      // Centre each stroke on its glyph as the card sets it.
      ox = (i) =>
        left +
        mg.measureText(c.text.slice(0, i)).width +
        i * sp +
        (mg.measureText(c.digits[i]).width - 60 * sx) / 2;
    const lines = c.el(
      "div",
      "spk-lines",
      c.root,
      `<svg width="${c.W}" height="${c.H}">${c.digits
        .map(
          (d, i) =>
            `<g transform="matrix(${sx} 0 0 ${sy} ${ox(i)} ${top})"><path d="${PEN[d]}" stroke="#ff9d2e" stroke-opacity=".16" stroke-width="${(0.17 * F) / sw}"/><path d="${PEN[d]}" stroke="#ffc46b" stroke-opacity=".42" stroke-width="${(0.075 * F) / sw}"/><path d="${PEN[d]}" stroke="#fffaf0" stroke-width="${(0.03 * F) / sw}"/></g>`,
        )
        .join("")}</svg>`,
    );
    const P = [...lines.querySelectorAll("g")].map((gr, i) => {
      const ps = [...gr.querySelectorAll("path")],
        L = ps[0].getTotalLength();
      ps.forEach((e) => {
        e.style.strokeDasharray = `${L} ${L}`;
        e.style.strokeDashoffset = L;
      });
      const at = (f) => {
        const q = ps[0].getPointAtLength(f * L);
        return [ox(i) + sx * q.x, top + sy * q.y];
      };
      return { ps, L, at, done: false };
    });
    // The pen's path: each digit, with a quick lift between digits.
    const seq = [];
    P.forEach((o, i) => {
      seq.push({ o, w: o.L * sw });
      if (i < c.len - 1) seq.push({ from: o, to: P[i + 1], w: 0.4 * F });
    });
    const total = seq.reduce((a, s) => a + s.w, 0);
    const { g } = c.canvas(c.root),
      k = F / 200,
      sparks = [],
      W0 = 0.08 * D,
      W1 = 0.66 * D,
      OUT = W1 + 0.22 * D,
      S0 = [c.W * 0.8, c.H * 1.08],
      S1 = [c.W * 0.92, c.H * 1.18];
    let prev = S0;
    const pen = (t) => {
      if (t < W0) {
        const q = easeOutCubic(t / W0),
          a = P[0].at(0);
        return [S0[0] + (a[0] - S0[0]) * q, S0[1] + (a[1] - S0[1]) * q];
      }
      if (t >= W1) {
        P.forEach((o) => o.ps.forEach((e) => (e.style.strokeDashoffset = 0)));
        const q = clamp((t - W1) / (OUT - W1), 0, 1) ** 2,
          a = P[c.len - 1].at(1);
        return [a[0] + (S1[0] - a[0]) * q, a[1] + (S1[1] - a[1]) * q];
      }
      let d = ((t - W0) / (W1 - W0)) * total;
      for (const s of seq) {
        if (d > s.w) {
          d -= s.w;
          if (s.o && !s.o.done) {
            s.o.done = true;
            s.o.ps.forEach((e) => (e.style.strokeDashoffset = 0));
          }
          continue;
        }
        const f = d / s.w;
        if (s.o) {
          s.o.ps.forEach((e) => (e.style.strokeDashoffset = s.o.L * (1 - f)));
          return s.o.at(f);
        }
        const a = s.from.at(1),
          b = s.to.at(0),
          e = easeInOut(f);
        return [
          a[0] + (b[0] - a[0]) * e,
          a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * f) * 0.16 * F,
        ];
      }
      return P[c.len - 1].at(1);
    };
    const COLS = ["#fffaf0", "#ffe7a8", "#ffc46b"];
    await c.loop((t, dt) => {
      if (t > D) return false;
      const [x, y] = pen(t);
      g.clearRect(0, 0, c.W, c.H);
      // The stick: a burnt tip, the grey coating, then bare wire to the hand.
      const a = 0.98 + Math.sin(t / 260) * 0.05,
        L = 1.3 * F,
        cx = Math.cos(a),
        cy = Math.sin(a);
      g.lineCap = "round";
      g.strokeStyle = "#c9ccc8";
      g.lineWidth = Math.max(1.2, 0.012 * F);
      g.beginPath();
      g.moveTo(x + cx * L * 0.5, y + cy * L * 0.5);
      g.lineTo(x + cx * L, y + cy * L);
      g.stroke();
      g.strokeStyle = "#7f7b74";
      g.lineWidth = Math.max(2.4, 0.03 * F);
      g.beginPath();
      g.moveTo(x + cx * 0.07 * F, y + cy * 0.07 * F);
      g.lineTo(x + cx * L * 0.5, y + cy * L * 0.5);
      g.stroke();
      g.strokeStyle = "#2a2420";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + cx * 0.07 * F, y + cy * 0.07 * F);
      g.stroke();
      g.globalCompositeOperation = "lighter";
      if (t < OUT) {
        const n = dt * (t > OUT - 0.08 * D ? 0.4 : 0.85);
        for (let j = 0; j < n; j++) {
          const f = Math.random(),
            an = rand(0, Math.PI * 2),
            v = rand(0.04, 0.4) * k;
          sparks.push({
            x: prev[0] + (x - prev[0]) * f,
            y: prev[1] + (y - prev[1]) * f,
            vx: Math.cos(an) * v,
            vy: Math.sin(an) * v,
            age: 0,
            life: rand(90, 320),
            br: Math.random() < 0.2,
          });
        }
        const gl = g.createRadialGradient(x, y, 0, x, y, 0.26 * F);
        gl.addColorStop(0, "rgba(255,236,190,.75)");
        gl.addColorStop(0.25, "rgba(255,190,90,.3)");
        gl.addColorStop(1, "rgba(255,150,40,0)");
        g.fillStyle = gl;
        g.fillRect(x - 0.26 * F, y - 0.26 * F, 0.52 * F, 0.52 * F);
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(x, y, Math.max(2, 0.022 * F), 0, Math.PI * 2);
        g.fill();
      }
      prev = [x, y];
      g.lineWidth = Math.max(1, 0.008 * F);
      for (let j = sparks.length - 1; j >= 0; j--) {
        const s = sparks[j];
        s.age += dt;
        if (s.age > s.life) {
          sparks.splice(j, 1);
          continue;
        }
        s.vy += 0.0007 * k * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const q = s.age / s.life;
        // Some sparks burst into tiny stars halfway, as a real sparkler does.
        if (s.br && q > 0.5) {
          s.br = false;
          for (let b = 0; b < 4; b++) {
            const an = rand(0, Math.PI * 2),
              v = rand(0.05, 0.14) * k;
            sparks.push({
              x: s.x,
              y: s.y,
              vx: Math.cos(an) * v,
              vy: Math.sin(an) * v,
              age: 0,
              life: rand(50, 110),
              br: false,
            });
          }
        }
        g.globalAlpha = 1 - q;
        g.strokeStyle = COLS[q < 0.3 ? 0 : q < 0.6 ? 1 : 2];
        g.beginPath();
        g.moveTo(s.x - s.vx * 16, s.y - s.vy * 16);
        g.lineTo(s.x, s.y);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      card.style.opacity = easeInOut(clamp((t - 0.7 * D) / (0.18 * D), 0, 1));
      lines.style.opacity =
        1 - easeInOut(clamp((t - 0.74 * D) / (0.2 * D), 0, 1));
      dim.style.opacity = Math.min(
        clamp(t / (0.1 * D), 0, 1),
        1 - clamp((t - 0.84 * D) / (0.16 * D), 0, 1),
      );
    });
  },
);

/* ===== N31. Instant camera ===== */
let plN = 0,
  plLast = -1;
const plCam = (id) =>
  `<svg viewBox="0 0 160 120"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1e3"/><stop offset="1" stop-color="#d6c9ae"/></linearGradient><radialGradient id="${id}l" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#7593a3"/><stop offset=".45" stop-color="#1f2e37"/><stop offset="1" stop-color="#070b0e"/></radialGradient></defs><rect x="4" y="12" width="152" height="104" rx="16" fill="url(#${id}b)"/><path d="M4 46 V28 Q4 12 20 12 H140 Q156 12 156 28 V46Z" fill="#2c2a27"/><path d="M20 14 H140" stroke="#5a5650" stroke-width="2" stroke-linecap="round"/><rect x="4" y="46" width="152" height="5" fill="#c8312f"/><rect x="4" y="51" width="152" height="3" fill="#c9a24f"/><rect x="18" y="20" width="24" height="17" rx="4" fill="#0f1518" stroke="#4a4844" stroke-width="2"/><rect x="22" y="23" width="9" height="5" rx="2" fill="#5d7480" opacity=".6"/><rect x="110" y="19" width="34" height="19" rx="3" fill="#cfd8db" stroke="#4a4844" stroke-width="2"/><path d="M114 24H140M114 28.5H140M114 33H140" stroke="#9aa6aa" stroke-width="1.2"/><rect class="pl-flw" x="110" y="19" width="34" height="19" rx="3" fill="#fffef5" opacity="0"/><circle cx="80" cy="78" r="31" fill="#1b1a18"/><circle cx="80" cy="78" r="26" fill="#3d3b37" stroke="#57544e" stroke-width="1.5"/><circle cx="80" cy="78" r="19" fill="url(#${id}l)"/><circle cx="80" cy="78" r="7" fill="#05080a" opacity=".65"/><ellipse cx="72.5" cy="70.5" rx="6.5" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 72.5 70.5)"/><circle class="pl-btn" cx="135" cy="78" r="7.5" fill="#c8312f" stroke="#8e1f1d" stroke-width="2"/><rect x="26" y="105" width="108" height="6" rx="3" fill="#121110"/><radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fffdf4" stop-opacity=".9"/><stop offset=".45" stop-color="#eaf4ff" stop-opacity=".35"/><stop offset="1" stop-color="#eaf4ff" stop-opacity="0"/></radialGradient><g class="pl-glint" opacity="0"><circle cx="127" cy="28.5" r="58" fill="url(#${id}g)"/><path d="M127 -14 L129.5 26 L170 28.5 L129.5 31 L127 71 L124.5 31 L84 28.5 L124.5 26Z" fill="#fff" opacity=".85"/><rect x="110" y="19" width="34" height="19" rx="3" fill="#fff"/></g></svg>`;
def(
  "polaroid",
  "กล้องโพลารอยด์",
  "กล้องโพลารอยด์กดชัตเตอร์ ไฟแฟลชที่ตัวกล้องวาบ รูปถ่ายค่อยๆ เลื่อนออกจากช่องใต้กล้อง ลอยมาตรงกลาง แล้วภาพค่อยๆ ชัดขึ้นจนเห็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { wrap, u } = emScene(c, "plw", 16, 13, 0.7),
      D = c.D,
      id = "pl" + ++plN;
    const clip = c.el("div", "pl-clip", wrap),
      photo = c.el("div", "pl-photo", clip),
      img = c.el("div", "pl-img", photo);
    // A Christmas scene behind the number, a different one from last time.
    let sc;
    do sc = ri(0, PL_SCENES.length - 1);
    while (sc === plLast && PL_SCENES.length > 1);
    plLast = sc;
    c.el(
      "div",
      "pl-scene",
      img,
      PL_SCENES[sc].replace(/id="pls|url\(#pls/g, (m) => m + id + "_"),
    );
    const card = c.card(img, c.fit(u * 7.4 * 0.88));
    c.final(card);
    const dev = c.el("i", "pl-dev", img),
      sheen = c.el("i", "pl-sheen", photo);
    c.el("div", "pl-cap", photo, "Christmas " + new Date().getFullYear());
    const cam = c.el("div", "pl-cam", wrap, plCam(id)),
      body = cam.firstChild;
    cam.animate(
      [
        { transform: "translateY(1.4em)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 0.12 * D, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
    c.at(0.12 * D, () =>
      cam
        .querySelector(".pl-btn")
        .animate(
          [
            { transform: "none" },
            { transform: "scale(.72)" },
            { transform: "none" },
          ],
          { duration: 0.08 * D },
        ),
    );
    c.at(0.16 * D, () => {
      // No full-stage flash (too harsh for the audience): a burst from the flash window.
      cam
        .querySelector(".pl-glint")
        .animate(
          [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }],
          { duration: 380, easing: "ease-out" },
        );
      cam
        .querySelector(".pl-flw")
        .animate(
          [{ opacity: 0 }, { opacity: 0.7, offset: 0.15 }, { opacity: 0 }],
          {
            duration: 0.2 * D,
          },
        );
      body.animate(
        [
          { transform: "none" },
          { transform: "translateY(.12em) scale(.985)" },
          { transform: "none" },
        ],
        { duration: 0.12 * D, easing: "ease-out" },
      );
    });
    // The print feeds out of the slot with the small judder of the motor.
    photo.animate(
      [
        { transform: "translate(0,-100%)" },
        { transform: "translate(.015em,-72%)", offset: 0.28 },
        { transform: "translate(-.015em,-44%)", offset: 0.55 },
        { transform: "translate(.01em,-16%)", offset: 0.8 },
        { transform: "translate(0,0)" },
      ],
      {
        delay: 0.22 * D,
        duration: 0.26 * D,
        easing: "cubic-bezier(.35,.1,.35,1)",
        fill: "both",
      },
    );
    c.at(0.48 * D, () => (clip.style.overflow = "visible"));
    cam.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "translateY(-3.4em) scale(.9)", opacity: 0 },
      ],
      {
        delay: 0.45 * D,
        duration: 0.11 * D,
        easing: "cubic-bezier(.5,0,.75,.4)",
        fill: "forwards",
      },
    );
    // It comes up to the middle and is given a little shake while it develops.
    clip.animate(
      [
        { transform: "translateY(4.45em) scale(.6)" },
        {
          transform: "translateY(-.3em) scale(1.03) rotate(-4deg)",
          offset: 0.48,
        },
        { transform: "rotate(2.4deg)", offset: 0.66 },
        { transform: "rotate(-1.1deg)", offset: 0.82 },
        { transform: "none" },
      ],
      {
        delay: 0.5 * D,
        duration: 0.4 * D,
        easing: "cubic-bezier(.3,.6,.35,1)",
        fill: "both",
      },
    );
    dev.animate(
      [
        { opacity: 1, backgroundColor: "#3f4d56" },
        { opacity: 0.86, backgroundColor: "#4a4840", offset: 0.35 },
        { opacity: 0, backgroundColor: "#6b5134" },
      ],
      {
        delay: 0.4 * D,
        duration: 0.46 * D,
        easing: "cubic-bezier(.4,0,.6,1)",
        fill: "both",
      },
    );
    sheen.animate(
      [
        { transform: "translateX(-130%) skewX(-18deg)", opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: "translateX(130%) skewX(-18deg)", opacity: 0 },
      ],
      { delay: 0.74 * D, duration: 0.22 * D, easing: "ease-in-out" },
    );
    await c.wait(D);
  },
);

/* ===== N32. Paper plane ===== */
// The plane's three faces and the parts of the sheet each one unfolds into (160 x 110).
const PP_FROM = [
  [
    [152, 50],
    [6, 44],
    [62, 58],
    [62, 58],
  ],
  [
    [152, 50],
    [62, 58],
    [44, 86],
    [44, 86],
  ],
  [
    [152, 50],
    [14, 14],
    [62, 58],
    [62, 58],
  ],
];
const PP_TO = [
  [
    [80, 55],
    [10, 55],
    [10, 105],
    [80, 105],
  ],
  [
    [150, 55],
    [80, 55],
    [80, 105],
    [150, 105],
  ],
  [
    [150, 5],
    [10, 5],
    [10, 55],
    [150, 55],
  ],
];
const PP_COL = [
  ["#e4d9bf", "#f7f0e0"],
  ["#cdbf99", "#f3ebd8"],
  ["#fffdf6", "#fbf6ea"],
];
const mixHex = (a, b, f) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * (1 - f) +
          parseInt(b.slice(i, i + 2), 16) * f,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
def(
  "plane",
  "เครื่องบินกระดาษ",
  "เครื่องบินกระดาษร่อนเข้ามา ตีลังกาหนึ่งรอบกลางอากาศ แล้วร่อนลงตรงกลาง จากนั้นค่อยๆ คลี่ออกเป็นแผ่นกระดาษโน้ตที่เขียนหมายเลขผู้ได้รับรางวัลไว้",
  async (c) => {
    const { wrap, u } = emScene(c, "ppw", 20, 12, 0.9),
      D = c.D,
      // The plane and its sheet are drawn at K times the scene's em.
      K = 1.25;
    const { g } = c.canvas(wrap, 20 * u, 12 * u);
    const plane = c.el(
        "div",
        "pp-plane",
        wrap,
        `<svg viewBox="0 0 160 110">${PP_FROM.map(() => '<polygon stroke-linejoin="round"/>').join("")}</svg>`,
      ),
      polys = [...plane.querySelectorAll("polygon")];
    const note = c.el("div", "pp-note", plane);
    c.el("p", "pp-hi", note, "Merry Christmas");
    const card = c.card(note, c.fit(7.875 * K * u * 0.8));
    card.classList.add("ink");
    c.final(card);
    // The keel opens first, then the far wing, then the near wing: a fold at a time.
    const LAG = [0.22, 0, 0.42];
    const shape = (f0) =>
      polys.forEach((p, i) => {
        const f = easeInOut(clamp((f0 - LAG[i]) / 0.58, 0, 1));
        p.setAttribute(
          "points",
          PP_FROM[i]
            .map((a, j) => {
              const b = PP_TO[i][j];
              return `${a[0] + (b[0] - a[0]) * f},${a[1] + (b[1] - a[1]) * f}`;
            })
            .join(" "),
        );
        p.setAttribute("fill", mixHex(PP_COL[i][0], PP_COL[i][1], f));
        p.setAttribute("stroke", mixHex("#c7b68c", "#e6dcc4", f));
        p.setAttribute("stroke-width", 1.2 - 0.6 * f);
      });
    shape(0);
    // The flight: a Catmull-Rom curve through these points (em), with a loop on the way.
    const PTS = [
      [-3.5, 9.4],
      [0.8, 7.6],
      [4.4, 6.2],
      [7.6, 4.7],
      [8.6, 2.5],
      [7.2, 0.9],
      [4.9, 0.9],
      [3.7, 2.7],
      [4.6, 4.9],
      [6.8, 6.1],
      [9, 6.55],
      [10, 6.6],
    ];
    const curve = [];
    for (let i = 0; i < PTS.length - 1; i++) {
      const p0 = PTS[Math.max(0, i - 1)],
        p1 = PTS[i],
        p2 = PTS[i + 1],
        p3 = PTS[Math.min(PTS.length - 1, i + 2)];
      for (let s = 0; s < 24; s++) {
        const t = s / 24,
          t2 = t * t,
          t3 = t2 * t;
        curve.push(
          [0, 1].map(
            (k) =>
              0.5 *
              (2 * p1[k] +
                (-p0[k] + p2[k]) * t +
                (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
                (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3),
          ),
        );
      }
    }
    curve.push(PTS[PTS.length - 1]);
    const acc = [0];
    for (let i = 1; i < curve.length; i++)
      acc.push(
        acc[i - 1] +
          Math.hypot(
            curve[i][0] - curve[i - 1][0],
            curve[i][1] - curve[i - 1][1],
          ),
      );
    const len = acc[acc.length - 1];
    const along = (d) => {
      let i = 1;
      while (i < acc.length - 1 && acc[i] < d) i++;
      const f = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1),
        a = curve[i - 1],
        b = curve[i];
      return [
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        Math.atan2(b[1] - a[1], b[0] - a[0]),
      ];
    };
    const FL = 0.5 * D,
      U0 = 0.53 * D,
      U1 = 0.76 * D;
    let ang = null,
      dist = 0;
    await c.loop((t) => {
      if (t > D) return false;
      let x, y, sc, rot;
      if (t < FL) {
        const q = t / FL;
        dist = len * (1 - (1 - q) ** 1.7);
        const [px, py, a] = along(dist);
        // Unwrap the heading so the loop turns smoothly through a full circle.
        if (ang == null) ang = a;
        ang += Math.atan2(Math.sin(a - ang), Math.cos(a - ang));
        x = px;
        y = py;
        rot = ang;
        sc = (0.3 + 0.35 * q * q) / K;
      } else {
        const q = easeInOut(clamp((t - FL) / (U1 - FL), 0, 1));
        x = 10;
        y = 6.6;
        rot = ang * (1 - easeOutCubic(clamp((t - FL) / (0.07 * D), 0, 1)));
        sc = (0.65 + (K - 0.65) * q) / K;
      }
      const f = clamp((t - U0) / (U1 - U0), 0, 1);
      shape(f);
      plane.style.transform = `translate(${(x - 4.5 * K) * u}px,${(y - 3.09 * K) * u}px) rotate(${rot}rad) scale(${sc}) scaleY(${1 - Math.sin(Math.PI * f) * 0.12})`;
      const nf = clamp((t - 0.7 * D) / (0.1 * D), 0, 1);
      note.style.opacity = nf;
      plane.firstChild.style.opacity =
        1 - clamp((t - 0.76 * D) / (0.05 * D), 0, 1);
      // A faint vapour line along the path behind the plane, fading towards its start.
      g.clearRect(0, 0, 20 * u, 12 * u);
      const fade = 1 - clamp((t - FL) / (0.12 * D), 0, 1);
      if (fade > 0) {
        const head = Math.max(0, dist - 2.2 * sc * K),
          span = 0.38 * len;
        g.lineCap = "round";
        g.lineWidth = 0.05 * u;
        let pr = null;
        for (let k = 0; k <= 40; k++) {
          const dd = head - span + (span * k) / 40;
          if (dd < 0) continue;
          const [px, py] = along(dd);
          if (pr) {
            g.strokeStyle = `rgba(255,246,221,${0.4 * fade * (k / 40) ** 1.5})`;
            g.beginPath();
            g.moveTo(pr[0] * u, pr[1] * u);
            g.lineTo(px * u, py * u);
            g.stroke();
          }
          pr = [px, py];
        }
      }
    });
  },
);

/* ===== N33. Proclamation scroll ===== */
const SC_SEAL = `<svg viewBox="0 0 60 60"><path d="M30 3 C38 2 41 7 47 9 C54 12 53 19 56 25 C59 32 54 37 53 43 C51 51 44 51 38 55 C32 59 26 56 20 55 C12 53 11 46 7 41 C3 35 5 28 5 22 C6 14 13 12 18 8 C22 5 25 3 30 3Z" fill="#a3201d"/><circle cx="30" cy="30" r="17" fill="none" stroke="#7a1512" stroke-width="2.5"/><circle cx="30" cy="30" r="17" fill="none" stroke="#d0463f" stroke-width="1" transform="translate(-.8 -.8)"/><path d="M30 18 L32.6 27.4 L42 30 L32.6 32.6 L30 42 L27.4 32.6 L18 30 L27.4 27.4Z" fill="#7a1512"/><path d="M30 19 L32 28 L41 30 L32 32 L30 41 L28 32 L19 30 L28 28Z" fill="#e7c77a" opacity=".85"/><ellipse cx="20" cy="15" rx="7" ry="3.5" fill="#fff" opacity=".22" transform="rotate(-30 20 15)"/></svg>`;
def(
  "scroll",
  "ม้วนประกาศข่าวดี",
  "ม้วนกระดาษประกาศผูกริบบิ้นแดงและตราครั่ง ตราครั่งแตกออก ริบบิ้นหลุด แล้วกระดาษคลี่ม้วนลงมาจนเห็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { wrap, u } = emScene(c, "scw", 20, 13, 0.82),
      D = c.D,
      H = 9.6;
    const all = c.el("div", "sc-all", wrap);
    c.el("i", "sc-rod", all);
    const paper = c.el("div", "sc-paper", all),
      inner = c.el("div", "sc-in", paper);
    c.el("p", "sc-t", inner, "Glad Tidings");
    c.el("i", "sc-rule", inner);
    const card = c.card(inner, c.fit(11 * u * 0.8));
    card.classList.add("ink");
    c.final(card);
    c.el("i", "sc-rule", inner);
    c.el("p", "sc-s", inner, "✦ ✦ ✦");
    const shade = c.el("i", "sc-shade", all),
      roll = c.el("div", "sc-roll", all),
      rib = c.el("i", "sc-rib", all),
      seal = c.el("div", "sc-seal", all),
      halves = ["l", "r"].map((s) =>
        c.el("div", "sc-half " + s, seal, SC_SEAL),
      );
    const CRACK = 0.17 * D,
      U0 = 0.25 * D,
      U1 = 0.62 * D;
    c.at(CRACK, () => {
      halves.forEach((e, i) => {
        const s = i ? 1 : -1;
        e.animate(
          [
            { transform: "none", opacity: 1 },
            {
              transform: `translate(${s * 0.35}em,-.15em) rotate(${s * 14}deg)`,
              opacity: 1,
              offset: 0.25,
            },
            {
              transform: `translate(${s * 1.5}em,5.5em) rotate(${s * 80}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: 0.27 * D,
            easing: "cubic-bezier(.3,.1,.7,.6)",
            fill: "forwards",
          },
        );
      });
      for (let k = 0; k < 7; k++) {
        const e = c.el("i", "sc-crumb", all),
          a = rand(-2.6, -0.5);
        e.animate(
          [
            { transform: "translate(10em,1.45em)", opacity: 1 },
            {
              transform: `translate(${10 + Math.cos(a) * rand(0.6, 1.4)}em,${1.45 + Math.sin(a) * 0.8 + rand(2, 3.5)}em) rotate(${rand(-200, 200)}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(0.3, 0.45) * D,
            easing: "cubic-bezier(.3,.2,.6,1)",
            fill: "forwards",
          },
        );
      }
      rib.animate(
        [
          { transform: "translateX(-50%)", opacity: 1 },
          {
            transform: "translate(-50%,3.2em) rotate(8deg) scaleY(.85)",
            opacity: 0,
          },
        ],
        {
          duration: 0.26 * D,
          delay: 0.03 * D,
          easing: "cubic-bezier(.5,0,.8,.5)",
          fill: "forwards",
        },
      );
    });
    // The closed scroll waits in the middle, then rises as it opens.
    all.animate(
      [
        { transform: "translateY(3.4em)", opacity: 0 },
        { transform: "translateY(4.4em)", opacity: 1 },
      ],
      { duration: 0.12 * D, easing: "cubic-bezier(.2,.8,.3,1.2)" },
    );
    await c.loop((t) => {
      if (t > D) return false;
      let h = 0;
      if (t >= U0 && t < U1) h = H * easeOutCubic((t - U0) / (U1 - U0));
      else if (t >= U1) {
        const b = clamp((t - U1) / (0.12 * D), 0, 1);
        h = H - 0.3 * Math.sin(Math.PI * b) * (1 - b);
      }
      const rise = easeInOut(clamp((t - 0.2 * D) / (0.3 * D), 0, 1)),
        rh = 1.5 - 0.45 * (h / H);
      if (t > 0.12 * D)
        all.style.transform = `translateY(${4.4 * (1 - rise)}em)`;
      paper.style.clipPath = `inset(0 0 ${Math.max(0, H - h)}em 0)`;
      roll.style.cssText = `top:${1.35 + h - rh / 2}em;height:${rh}em;background-position:0 ${-h * 1.6}em`;
      shade.style.cssText = `top:${1.35 + h - rh / 2 - 0.7}em;opacity:${clamp(h / 1.2, 0, 1)}`;
    });
  },
);

/* ===== N34. Jack-in-the-box ===== */
const JB_BOW = `<svg viewBox="0 0 60 30"><path d="M30 15 C20 2 4 2 6 13 C8 22 22 20 30 15Z M30 15 C40 2 56 2 54 13 C52 22 38 20 30 15Z" fill="#c8312f" stroke="#8e1f1d" stroke-width="1.5"/><path d="M27 16 L20 29 L25 27 L28 30Z M33 16 L40 29 L35 27 L32 30Z" fill="#a3201d"/><circle cx="30" cy="15" r="4.5" fill="#e04640" stroke="#8e1f1d" stroke-width="1.2"/></svg>`;
let jbN = 0;
const starPts = (cx, cy, R, r) =>
  Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5,
      d = k % 2 ? r : R;
    return `${(cx + Math.cos(a) * d).toFixed(3)},${(cy + Math.sin(a) * d).toFixed(3)}`;
  }).join(" ");
def(
  "jackbox",
  "แจ็คอินเดอะบ็อกซ์",
  "หมุนมือหมุนกล่องของเล่นแจ็คอินเดอะบ็อกซ์ มีโน้ตดนตรีลอยออกมา กล่องเริ่มสั่น ฝาขยับลุ้นสองที แล้วฝาเด้งเปิด สปริงดีดป้ายหมายเลขผู้ได้รับรางวัลขึ้นมาเด้งดึ๋งๆ",
  async (c) => {
    const { wrap, u } = emScene(c, "jbw", 16, 13, 0.7),
      D = c.D,
      id = "jb" + ++jbN;
    const all = c.el("div", "jb-all", wrap);
    // The box in an oblique view: front face 6 x 4.2 em, depth drawn as (1.3, -0.8).
    const box = c.el(
      "div",
      "jb-box",
      all,
      `<svg viewBox="0 0 16 13"><defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d83a35"/><stop offset="1" stop-color="#a3201d"/></linearGradient><linearGradient id="${id}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a1110"/><stop offset="1" stop-color="#120403"/></linearGradient></defs><polygon points="5,8.4 11,8.4 12.3,7.6 6.3,7.6" fill="url(#${id}h)"/><polygon class="jb-lid" stroke-linejoin="round"/><polygon class="jb-lip"/><polygon points="5,8.4 11,8.4 11,12.6 5,12.6" fill="url(#${id}f)"/><rect x="5.35" y="8.75" width="5.3" height="3.5" rx=".15" fill="none" stroke="#e7c77a" stroke-width=".09"/><polygon points="${starPts(8, 10.55, 1.15, 0.47)}" fill="#f4ecd6" stroke="#c9a24f" stroke-width=".06"/><path d="M5 8.42 H11" stroke="#f1d79a" stroke-width=".08"/><polygon points="11,8.4 12.3,7.6 12.3,11.8 11,12.6" fill="#8a1d1b"/><polygon points="11.18,8.62 12.12,8.04 12.12,11.58 11.18,12.18" fill="none" stroke="#c9a24f" stroke-width=".07"/><path d="M11 8.4 V12.6" stroke="#5e1110" stroke-width=".06"/><line class="jb-shaft" x1="11.65" y1="10.1" x2="12.15" y2="10.1" stroke="#8e6a2b" stroke-width=".16" stroke-linecap="round"/><line class="jb-arm" stroke="#c9a24f" stroke-width=".16" stroke-linecap="round"/><line class="jb-knob" stroke="#7a4a24" stroke-width=".3" stroke-linecap="round"/><circle cx="12.15" cy="10.1" r=".14" fill="#e7c77a"/></svg>`,
    );
    const q = (s) => box.querySelector(s),
      lid = q(".jb-lid"),
      lip = q(".jb-lip"),
      arm = q(".jb-arm"),
      knob = q(".jb-knob");
    // Above the front rim: the spring and the sign. Below it, inside the box, they are hidden.
    const clip = c.el("div", "jb-clip", all),
      spr = c.el(
        "div",
        "jb-spr",
        clip,
        `<svg viewBox="0 0 16 8.4"><path class="b" fill="none" stroke="#8d969a" stroke-width=".17" stroke-linecap="round"/><path class="h" fill="none" stroke="#f2f5f6" stroke-width=".05" stroke-linecap="round"/></svg>`,
      ),
      sprB = spr.querySelector(".b"),
      sprH = spr.querySelector(".h"),
      sign = c.el("div", "jb-sign", clip);
    c.el("i", "jb-bow", sign, JB_BOW);
    const card = c.card(sign, c.fit(u * 7));
    card.classList.add("ink");
    c.final(card);
    const SH = sign.offsetHeight / u,
      REST = 6.55,
      Y0 = 8.4 + SH + 1.2,
      BX = 8.65,
      BY = 8.0,
      POP = 0.44 * D;
    const setLid = (deg) => {
      const th = (deg * Math.PI) / 180,
        ox = -1.3 * Math.cos(th),
        oy = 0.8 * Math.cos(th) - 4.2 * Math.sin(th);
      lid.setAttribute(
        "points",
        `6.3,7.6 12.3,7.6 ${12.3 + ox},${7.6 + oy} ${6.3 + ox},${7.6 + oy}`,
      );
      // Outside green with a gold edge while it faces up; the darker inside once it stands open.
      const out = deg < 48;
      lid.setAttribute("fill", out ? "#2f6b52" : "#1f4a39");
      lid.setAttribute("stroke", out ? "#e7c77a" : "#c9a24f");
      lid.setAttribute("stroke-width", ".08");
      const lt = 0.24 * Math.max(0, Math.cos(th));
      lip.setAttribute(
        "points",
        `${6.3 + ox},${7.6 + oy} ${12.3 + ox},${7.6 + oy} ${12.3 + ox},${7.6 + oy + lt} ${6.3 + ox},${7.6 + oy + lt}`,
      );
      lip.setAttribute("fill", "#245a44");
    };
    const setSpring = (top) => {
      const N = 7,
        n = N * 18;
      let d = "";
      for (let k = 0; k <= n; k++) {
        const f = k / n,
          a = f * N * Math.PI * 2;
        d += `${k ? "L" : "M"}${(BX + 0.72 * Math.sin(a)).toFixed(3)} ${(BY + (top - BY) * f + 0.2 * Math.cos(a)).toFixed(3)}`;
      }
      sprB.setAttribute("d", d);
      sprH.setAttribute("d", d);
    };
    setLid(0);
    // A few notes drift up while the handle turns.
    [0.05, 0.17, 0.29].forEach((f, k) =>
      c.at(f * D, () => {
        const e = c.el("i", "jb-note", all, k % 2 ? "♫" : "♪"),
          dx = rand(0.6, 1.6);
        e.animate(
          [
            { transform: "translate(12.7em,8.6em) scale(.6)", opacity: 0 },
            { opacity: 1, offset: 0.25 },
            {
              transform: `translate(${12.7 + dx}em,5.6em) scale(1) rotate(${rand(-15, 15)}deg)`,
              opacity: 0,
            },
          ],
          { duration: 0.36 * D, easing: "ease-out", fill: "forwards" },
        );
      }),
    );
    c.at(POP, () => {
      const cols = ["#c8312f", "#2f6b52", "#e7c77a", "#f4ecd6"];
      for (let k = 0; k < 18; k++) {
        const e = c.el("i", "jb-bit", all),
          dx = rand(-4.2, 4.2),
          up = rand(3, 6);
        e.style.background = cols[k % 4];
        e.animate(
          [
            { transform: `translate(${BX}em,7.9em) rotate(0)`, opacity: 1 },
            {
              transform: `translate(${BX + dx * 0.8}em,${7.9 - up}em) rotate(${rand(-300, 300)}deg)`,
              opacity: 1,
              offset: 0.45,
            },
            {
              transform: `translate(${BX + dx}em,${7.9 - up + 3}em) rotate(${rand(-600, 600)}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: rand(0.4, 0.5) * D,
            easing: "cubic-bezier(.2,.6,.4,1)",
            fill: "forwards",
          },
        );
      }
    });
    let prevY = Y0;
    const frame = (t) => {
      const p = t / D;
      // The handle turns faster and faster until the lid gives.
      const ph = Math.PI * 2 * 3.2 * Math.min(1, t / POP) ** 1.25,
        ex = 12.15 + 0.95 * Math.sin(ph) * 0.3,
        ey = 10.1 - 0.95 * Math.cos(ph) - 0.95 * Math.sin(ph) * 0.18;
      arm.setAttribute("x1", 12.15);
      arm.setAttribute("y1", 10.1);
      arm.setAttribute("x2", ex);
      arm.setAttribute("y2", ey);
      knob.setAttribute("x1", ex);
      knob.setAttribute("y1", ey);
      knob.setAttribute("x2", ex + 0.5);
      knob.setAttribute("y2", ey);
      let deg = 0,
        jx = 0,
        jy = 0;
      if (t < POP) {
        const a = 0.07 * clamp((t - 0.12 * D) / (POP - 0.12 * D), 0, 1) ** 2;
        jx = a * Math.sin(t / 17);
        jy = a * 0.6 * Math.sin(t / 13);
        // Two small lifts of the lid before it flies open.
        [
          [0.26, 6],
          [0.355, 11],
        ].forEach(([b, pk]) => {
          const f = (p - b) / 0.055;
          if (f > 0 && f < 1) deg = pk * Math.sin(Math.PI * f);
        });
        setSpring(BY);
        spr.style.opacity = 0;
        sign.style.top = Y0 + "em";
      } else {
        const tau = (t - POP) / D,
          e = Math.exp(-7 * tau),
          y = REST + (Y0 - REST) * e * Math.cos(Math.PI * 2 * 3.2 * tau),
          v = Math.abs(y - prevY);
        prevY = y;
        deg =
          108 - 108 * Math.exp(-16 * tau) * Math.cos(Math.PI * 2 * 2.2 * tau);
        jy = 0.16 * Math.exp(-12 * tau) * Math.cos(Math.PI * 2 * 4 * tau);
        const st = 1 + Math.min(0.14, v * 0.6);
        spr.style.opacity = 1;
        setSpring(y + 0.05);
        sign.style.top = y + "em";
        sign.style.transform = `translate(-50%,-100%) rotate(${5 * e * Math.sin(Math.PI * 2 * 2.4 * tau)}deg) scale(${1 / Math.sqrt(st)},${st})`;
      }
      setLid(deg);
      all.style.transform = `translate(${jx}em,${jy}em)`;
    };
    await c.loop((t) => {
      if (t > D) {
        sign.style.top = REST + "em";
        sign.style.transform = "translate(-50%,-100%)";
        setSpring(REST + 0.05);
        all.style.transform = "none";
        return false;
      }
      frame(t);
    });
  },
);

/* ===== N35. Watercolour ===== */
const IK_BRUSH = `<svg viewBox="0 0 40 170"><path d="M15.5 0 H24.5 L23.5 92 H16.5Z" fill="#a8322e"/><path d="M17 2 L17.6 90" stroke="#fff" stroke-width="1.2" opacity=".3"/><rect x="14" y="90" width="12" height="21" rx="2" fill="#c9a24f"/><path d="M14 96 H26 M14 104 H26" stroke="#8e6a2b" stroke-width="1"/><path d="M14 110 Q11 131 20 168 Q29 131 26 110Z" fill="#4a3826"/><path d="M15.6 136 Q16.5 152 20 168 Q23.5 152 24.4 136Z" fill="#1d5643"/></svg>`;
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
def(
  "ink",
  "พู่กันสีน้ำ",
  "พู่กันจุ่มสีน้ำแตะลงบนกระดาษทีละจุด สีค่อยๆ ซึมบานออกเป็นวงอย่างสีน้ำจริง แล้วรวมกันเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { wrap, u } = emScene(c, "ikw", 20, 12, 0.84),
      D = c.D,
      Wp = 20 * u,
      Hp = 12 * u,
      d = devicePixelRatio || 1;
    c.el("div", "ik-paper", wrap);
    const { cv, g } = c.canvas(wrap, Wp, Hp);
    const brush = c.el("div", "ik-brush", wrap, IK_BRUSH);
    const F = Math.min(c.fit(16 * u * 0.84), (9.6 * u * 0.64) / 0.74),
      font = `800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
    await Promise.race([document.fonts.load(font, c.text), sleep(250)]);
    if (!c.alive()) throw "abort";
    const off = () => {
      const e = document.createElement("canvas");
      e.width = Wp * d;
      e.height = Hp * d;
      const x = e.getContext("2d");
      x.setTransform(d, 0, 0, d, 0, 0);
      return [e, x];
    };
    const [M, mg] = off(),
      [I, ig] = off();
    mg.font = font;
    const m = mg.measureText(c.text),
      cap = mg.measureText("0123456789").actualBoundingBoxAscent,
      GX = 10 * u,
      GY = 6 * u,
      x0 = GX - m.width / 2;
    mg.textAlign = "center";
    mg.fillText(c.text, GX, GY + cap / 2);
    const md = mg.getImageData(0, 0, M.width, M.height).data,
      inside = (x, y) =>
        md[(Math.round(y * d) * M.width + Math.round(x * d)) * 4 + 3] > 200;
    const wr = c.rel(wrap);
    c.final({
      rect: {
        x: wr.x - wr.w / 2 + x0,
        y: wr.y - wr.h / 2 + GY - cap / 2,
        w: m.width,
        h: cap,
      },
      el: cv,
    });
    // Where the brush touches: inside each digit, from its top to its bottom.
    const per = c.len === 1 ? 3 : 2,
      dabs = [];
    c.digits.forEach((dg, i) => {
      const lx = x0 + mg.measureText(c.text.slice(0, i)).width,
        w = mg.measureText(dg).width;
      for (let k = 0; k < per; k++) {
        const y0 = GY - cap / 2 + (cap * k) / per,
          y1 = y0 + cap / per;
        let pt = null;
        for (let n = 0; n < 300 && !pt; n++) {
          const x = rand(lx + w * 0.1, lx + w * 0.9),
            y = rand(y0 + cap * 0.06, y1 - cap * 0.06);
          if (inside(x, y)) pt = [x, y];
        }
        dabs.push(pt || [lx + w / 2, (y0 + y1) / 2]);
      }
    });
    const N = dabs.length,
      SHADES = ["#1d5643", "#22634c", "#174a39", "#2a6e55"],
      B = dabs.map(([x, y], k) => ({
        x,
        y,
        t0: D * (0.1 + (0.42 * k) / Math.max(1, N - 1)),
        R: F * rand(0.4, 0.5),
        rgb: hexRgb(SHADES[k % 4]),
        ph: [rand(0, 6.3), rand(0, 6.3), rand(0, 6.3)],
      })),
      FILL = hexRgb("#1d5643"),
      rgba = (c3, a) => `rgba(${c3[0]},${c3[1]},${c3[2]},${a})`;
    const blobPath = (x, b, r, t) => {
      x.beginPath();
      for (let k = 0; k <= 40; k++) {
        const a = (k / 40) * Math.PI * 2,
          rr =
            r *
            (1 +
              0.13 * Math.sin(3 * a + b.ph[0]) +
              0.08 * Math.sin(5 * a + b.ph[1]) +
              0.05 * Math.sin(9 * a + b.ph[2] + t * 0.002));
        x[k ? "lineTo" : "moveTo"](
          b.x + Math.cos(a) * rr,
          b.y + Math.sin(a) * rr,
        );
      }
      x.closePath();
    };
    const out = [Wp + 3 * u, -5 * u],
      last = B[N - 1].t0;
    await c.loop((t) => {
      if (t > D) return false;
      g.clearRect(0, 0, Wp, Hp);
      ig.clearRect(0, 0, Wp, Hp);
      const fa = clamp((t - 0.5 * D) / (0.3 * D), 0, 1);
      if (fa > 0) {
        ig.fillStyle = rgba(FILL, 0.72 * easeInOut(fa));
        ig.fillRect(0, 0, Wp, Hp);
      }
      B.forEach((b) => {
        if (t < b.t0) return;
        const r = b.R * (1 - (1 - clamp((t - b.t0) / (0.36 * D), 0, 1)) ** 3);
        if (r < 1) return;
        // A faint wet halo on the paper outside the digit.
        blobPath(g, b, r * 1.08, t);
        g.fillStyle = rgba(b.rgb, 0.022);
        g.fill();
        // The pigment: paler inside, darker where it dries at the edge.
        const gr = ig.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 1.15);
        gr.addColorStop(0, rgba(b.rgb, 0.55));
        gr.addColorStop(0.7, rgba(b.rgb, 0.78));
        gr.addColorStop(0.84, rgba(b.rgb, 0.96));
        gr.addColorStop(1, rgba(b.rgb, 0.7));
        blobPath(ig, b, r, t);
        ig.fillStyle = gr;
        ig.fill();
      });
      ig.globalCompositeOperation = "destination-in";
      ig.drawImage(M, 0, 0, Wp, Hp);
      ig.globalCompositeOperation = "source-over";
      g.drawImage(I, 0, 0, Wp, Hp);
      // The brush darts from dab to dab, pressing down at each one.
      let bx, by;
      const k = B.findIndex((b) => b.t0 > t);
      if (k === 0) {
        const f = easeOutCubic(t / B[0].t0);
        bx = out[0] + (B[0].x - out[0]) * f;
        by = out[1] + (B[0].y - out[1]) * f;
      } else if (k > 0) {
        const a = B[k - 1],
          b = B[k],
          f = easeInOut((t - a.t0) / (b.t0 - a.t0));
        bx = a.x + (b.x - a.x) * f;
        by = a.y + (b.y - a.y) * f - Math.sin(Math.PI * f) * 0.6 * u;
      } else {
        const f = clamp((t - last) / (0.14 * D), 0, 1) ** 2,
          a = B[N - 1];
        bx = a.x + (out[0] - a.x) * f;
        by = a.y + (out[1] - a.y) * f;
      }
      let pr = 0;
      B.forEach((b) => {
        const f = Math.abs(t - b.t0) / (0.035 * D);
        if (f < 1) pr = Math.max(pr, 1 - f * f);
      });
      const sh = 0.38 - 0.3 * pr;
      brush.style.transform = `translate(${bx / u}em,${by / u}em) translate(-50%,-98.8%) rotate(24deg) scale(${1.04 - 0.07 * pr})`;
      brush.style.filter = `drop-shadow(${sh}em ${sh * 0.8}em ${0.1 + sh * 0.3}em #0006)`;
    });
  },
);

/* ===== N36. Sky lanterns ===== */
// Yi Peng lanterns, drawn as in the group scene (sharedArt.js).
def(
  "lantern",
  "โคมลอยแห่งความหวัง",
  "ท้องฟ้ามืดลง โคมกระดาษหลายดวงลอยขึ้นมาอย่างช้าๆ โคมที่มีตัวเลขลอยขึ้นมาเรียงกันกลางจอทีละดวง แสงไฟในโคมสว่างขึ้นจนเห็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const D = c.D,
      dim = c.el("i", "lan-dim"),
      sky = c.el("div", "lan-sky"),
      w = Math.min((c.W * 0.62) / (c.len * 1.22), (c.SH * 0.5) / 1.4),
      h = w * 1.4;
    const make = (size, cls) => {
      const e = c.el("div", "lan " + cls, sky);
      e.style.cssText = `width:${size}px;height:${size * 1.4}px`;
      const glow = c.el("i", "lan-glow", e);
      c.el("div", "lan-body", e, lantern());
      return { e, glow };
    };
    // Lanterns further away: smaller, dimmer, already on their way up.
    const far = Array.from({ length: 11 }, () => {
      const s = w * rand(0.28, 0.55),
        o = make(s, "far");
      o.e.style.opacity = rand(0.35, 0.7);
      return Object.assign(o, {
        s,
        x: rand(0.04, 0.96) * c.W,
        y0: rand(0.35, 1.25) * c.H,
        v: rand(0.18, 0.32) * c.H,
        ph: rand(0, 6.3),
      });
    });
    const Yc = c.H * 0.52,
      st = c.stops(0.16, 0.62);
    const near = c.digits.map((dg, i) => {
      const o = make(w, "near"),
        dEl = c.el("div", "card bare lan-dg", o.e, dg);
      dEl.style.fontSize = w * 0.58 + "px";
      const s0 = Math.max(0, st[i] - 0.5 * D);
      return Object.assign(o, {
        dEl,
        x: c.W / 2 + (i - (c.len - 1) / 2) * w * 1.22,
        s0,
        a: st[i],
        ph: rand(0, 6.3),
        ph2: rand(0, 6.3),
        lit: false,
      });
    });
    c.final(near.map((o) => o.dEl));
    const place = (o, x, y, r, s) =>
      (o.e.style.transform = `translate(${x - s / 2}px,${y - s * 0.7}px) rotate(${r}deg)`);
    await c.loop((t) => {
      if (t > D) return false;
      dim.style.opacity = Math.min(
        clamp(t / (0.15 * D), 0, 1),
        1 - clamp((t - 0.9 * D) / (0.1 * D), 0, 1),
      );
      far.forEach((o) => {
        const y = o.y0 - (o.v * t) / D;
        place(
          o,
          o.x + Math.sin(t / 700 + o.ph) * o.s * 0.15,
          y,
          Math.sin(t / 800 + o.ph) * 3,
          o.s,
        );
        o.glow.style.opacity = 0.7 + 0.2 * Math.sin(t / 110 + o.ph);
      });
      near.forEach((o) => {
        const q = clamp((t - o.s0) / (o.a - o.s0), 0, 1),
          e = easeOutCubic(q),
          y0 = c.H + h * 0.75,
          after = Math.max(0, t - o.a),
          bob =
            Math.sin(after / 320 + o.ph) * h * 0.025 * clamp(after / 300, 0, 1),
          y = y0 + (Yc - y0) * e + bob,
          sway = (1 - 0.75 * e) * w * 0.12 * Math.sin(t / 520 + o.ph),
          r = (1 - 0.8 * e) * 5 * Math.sin(t / 600 + o.ph2);
        place(o, o.x + sway, y, r, w);
        if (q >= 1 && !o.lit) {
          o.lit = true;
          o.glow.animate(
            [
              { transform: "translate(-50%,-50%) scale(1)" },
              { transform: "translate(-50%,-50%) scale(1.35)", offset: 0.3 },
              { transform: "translate(-50%,-50%) scale(1.12)" },
            ],
            { duration: 0.3 * D, easing: "ease-out", fill: "forwards" },
          );
        }
        o.glow.style.opacity =
          0.78 +
          0.12 * Math.sin(t / 90 + o.ph) +
          0.08 * Math.sin(t / 37 + o.ph2);
      });
    });
  },
);

/* ===== N37. Christmas play curtain ===== */
const CU_VAL = (() => {
  let d = "M0 0 H200 V8";
  for (let k = 6; k > 0; k--) {
    const x1 = (k * 200) / 6,
      x0 = ((k - 1) * 200) / 6;
    d += ` Q${(x0 + x1) / 2} 26 ${x0} 8`;
  }
  return `<svg viewBox="0 0 200 22" preserveAspectRatio="none"><defs><linearGradient id="cuv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e0f10"/><stop offset=".6" stop-color="#b3221f"/><stop offset="1" stop-color="#8a1615"/></linearGradient></defs><path d="${d}Z" fill="url(#cuv)"/><path d="${d.replace("M0 0 H200 V8", "M200 8")}" fill="none" stroke="#e7c77a" stroke-width="1.4"/></svg>`;
})();
def(
  "curtain",
  "ม่านเวทีละครคริสต์มาส",
  "ไฟสปอตไลต์ส่องม่านกำมะหยี่แดงบนเวทีละครคริสต์มาส ม่านค่อยๆ แหวกออกสองข้าง เผยหมายเลขผู้ได้รับรางวัลกลางแสงไฟ แล้วไฟหน้าเวทีติดทีละดวง",
  async (c) => {
    const { wrap, u } = emScene(c, "cuw", 20, 12, 0.92),
      D = c.D;
    const stage = c.el("div", "cu-stage", wrap);
    [
      [4.2, 3.2, 0.9],
      [15.6, 2.8, 0.75],
      [7, 2.3, 0.55],
      [13, 2.1, 0.6],
    ].forEach(([x, len, s]) => {
      const e = c.el("i", "cu-star", stage, "✦");
      e.style.cssText = `left:${x}em;--len:${len}em;font-size:${s}em`;
    });
    const beam = c.el("i", "cu-beam", stage),
      pool = c.el("i", "cu-pool", stage),
      hold = c.el("div", "cu-hold", stage),
      card = c.card(hold, c.fit(u * 11));
    card.classList.add("cu-card");
    c.final(card);
    const foot = Array.from({ length: 9 }, (_, k) => {
      const e = c.el("i", "cu-fl", stage);
      e.style.left = 2.2 + k * 1.95 + "em";
      return e;
    });
    const L = c.el("div", "cu-cur l", wrap),
      R = c.el("div", "cu-cur r", wrap),
      cspot = c.el("i", "cu-cspot", wrap);
    c.el("div", "cu-val", wrap, CU_VAL);
    c.el("i", "cu-frame", wrap);
    const O0 = 0.17 * D,
      O1 = 0.6 * D;
    const drape = (o, sway) => {
      // Gathered towards the side: the folds bunch up and the hem lifts into a swag.
      const pts = [];
      for (let k = 1; k <= 12; k++) {
        const f = k / 12,
          y = f * 100 - (k === 12 ? 7 * o : 0),
          x = 100 - 44 * o * f ** 1.8 + sway * f * f;
        pts.push([x, y]);
      }
      return pts;
    };
    const clipOf = (pts, mirror) => {
      const X = (x) => (mirror ? 100 - x : x);
      return `polygon(${X(0)}% 0%, ${X(100)}% 0%, ${pts.map(([x, y]) => `${X(x)}% ${y}%`).join(", ")}, ${X(0)}% 100%)`;
    };
    await c.loop((t) => {
      if (t > D) return false;
      const q = clamp((t - O0) / (O1 - O0), 0, 1),
        o = easeInOut(q),
        after = Math.max(0, t - O1),
        sway =
          (q < 1 ? Math.sin(t / 140) * 1.2 * Math.sin(Math.PI * q) : 0) +
          Math.exp(-after / (0.06 * D)) *
            Math.sin(after / 70) *
            2 *
            (q >= 1 ? 1 : 0),
        sx =
          1 -
          0.72 * o +
          (q >= 1
            ? 0.015 * Math.exp(-after / (0.07 * D)) * Math.sin(after / 60)
            : 0),
        pts = drape(o, sway);
      L.style.transform = `scaleX(${sx})`;
      R.style.transform = `scaleX(${sx})`;
      L.style.clipPath = clipOf(pts, false);
      R.style.clipPath = clipOf(pts, true);
      L.style.backgroundPositionX = o * 0.5 + "em";
      R.style.backgroundPositionX = -o * 0.5 + "em";
      cspot.style.opacity = Math.min(
        clamp(t / (0.12 * D), 0, 1),
        1 - clamp((t - 0.24 * D) / (0.14 * D), 0, 1),
      );
      const lit = easeInOut(clamp((t - 0.24 * D) / (0.18 * D), 0, 1));
      beam.style.opacity =
        lit * (0.85 + 0.15 * clamp((t - 0.6 * D) / (0.15 * D), 0, 1));
      pool.style.opacity = lit;
      card.style.setProperty("--glow", clamp((t - 0.5 * D) / (0.25 * D), 0, 1));
      foot.forEach((e, k) => {
        e.style.opacity = clamp(
          (t - (0.52 + k * 0.022) * D) / (0.05 * D),
          0,
          1,
        );
      });
    });
  },
);

/* ===== N50. Ring of sparks =====
   A portal of fire opens in the dark: a small circle of sparks grows to full size,
   streaks racing round it and flying off, then the number shows in its dark middle. */
def(
  "spellring",
  "วงแหวนประกายไฟ",
  "จุดประกายไฟเล็กๆ กลางความมืดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งหมุนรอบวงและกระเด็นร่วงลงมา แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง",
  async (c) => {
    const D = c.D,
      R = Math.min(c.W * 0.3, c.SH * 0.42),
      cx = c.W / 2,
      cy = c.H * 0.55,
      OPEN = D * 0.06,
      GROW = D * 0.46,
      REVEAL = OPEN + GROW * 0.88;
    const dim = c.el("i", "mr-dim");
    dim.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: D * 0.12,
      fill: "forwards",
    });
    // The dark inside of the portal, grown with the ring, under the number.
    const hole = c.el("i", "mr-hole");
    hole.style.cssText += `left:${cx}px;top:${cy}px;width:${2 * R}px;height:${2 * R}px`;
    const hold = c.el("div", "mr-hold"),
      card = c.card(hold, c.fit(R * 1.3));
    hold.style.cssText += `left:${cx}px;top:${cy}px`;
    card.style.opacity = 0;
    c.final(card);
    const { g } = c.canvas(),
      ring = sparkPortal({ x: cx, y: cy, R, at: OPEN, dur: GROW });
    c.at(REVEAL, () =>
      card.animate(
        [
          {
            opacity: 0,
            transform: "scale(.55)",
            filter: "blur(6px) brightness(2)",
          },
          {
            opacity: 1,
            transform: "scale(1.06)",
            filter: "brightness(1.3)",
            offset: 0.6,
          },
          { opacity: 1, transform: "none", filter: "none" },
        ],
        {
          duration: Math.min(700, D * 0.28),
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      ),
    );
    await c.loop((t, dt) => {
      if (t > D) return false;
      hole.style.transform = `translate(-50%,-50%) scale(${ring.radius(t) / R})`;
      g.clearRect(0, 0, c.W, c.H);
      g.globalCompositeOperation = "lighter";
      ring.step(g, t, dt);
      g.globalCompositeOperation = "source-over";
    });
  },
);

/* ================= colour change: the card forms around the bare number in the Members / Guests colour ================= */
const FX_NAMES = {
  shutter: "ม่านสีเลื่อนลง",
  burst: "สีระเบิดออกจากกลาง",
  dissolve: "เกล็ดหิมะละลายเป็นสี",
  drip: "สีหยดไหลลงมา",
  scan: "เส้นสแกนเติมสี",
  sparkle: "ดาวลากเส้นสี",
  paint: "พู่กันมาระบายสี",
  ripple: "คลื่นวงสีแผ่ออก",
  stamp: "ประทับตราสี",
  fade: "ค่อยๆ เฟดเป็นสี",
  paintcan: "ถังสีหล่นลงมาเทสี",
  witch: "แม่มดขี่ไม้กวาดเสกสี",
  wind: "ลมหมุนพัดสีมา",
  raindrops: "ฝนตกแล้วสีซึม",
};
const EFFECT = {
  spellring: "sparkle",
  flap: "shutter",
  odometer: "shutter",
  gift: "burst",
  bauble: "burst",
  globe: "dissolve",
  torch: "sparkle",
  rain: "raindrops",
  spotlight: "fade",
  fireworks: "burst",
  decode: "scan",
  sleigh: "sparkle",
  tree: "sparkle",
  warp: "ripple",
  advent: "paint",
  snowball: "burst",
  star: "sparkle",
  candles: "fade",
  bells: "ripple",
  letter: "stamp",
  frost: "raindrops",
  book: "paint",
  train: "scan",
  knit: "shutter",
  puzzle: "burst",
  typewriter: "stamp",
  stockings: "burst",
  popup: "witch",
  chimney: "dissolve",
  jar: "paintcan",
  balloons: "burst",
  crane: "burst",
  exam: "stamp",
  snowflake: "dissolve",
  carol: "ripple",
  cocoa: "drip",
  darts: "burst",
  whack: "ripple",
  stamp: "stamp",
  sand: "sparkle",
  egg: "burst",
  sparkler: "sparkle",
  polaroid: "fade",
  plane: "wind",
  scroll: "paint",
  jackbox: "burst",
  ink: "drip",
  lantern: "wind",
  curtain: "shutter",
};
// A tin of paint in the band colour, drawn upright; it lands upside down.
const CAN = `<svg viewBox="0 0 60 64"><path d="M9 19 C9 1 51 1 51 19" fill="none" stroke="#7d848c" stroke-width="2.4"/><ellipse cx="30" cy="59" rx="24" ry="4.5" fill="#8d949c"/><rect x="6" y="16" width="48" height="43" fill="#c3c9cf"/><rect x="6" y="16" width="9" height="43" fill="#dde2e6"/><rect x="45" y="16" width="9" height="43" fill="#a5acb3"/><rect x="6" y="27" width="48" height="21" fill="#f4ecd6"/><circle cx="30" cy="37.5" r="6.5" fill="var(--band)"/><path d="M26.5 35.2 A4.2 4.2 0 0 1 32.5 33" stroke="#fff9" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="6" y="27" width="48" height="1.6" fill="var(--band)"/><rect x="6" y="46.4" width="48" height="1.6" fill="var(--band)"/><ellipse cx="30" cy="16" rx="24" ry="5" fill="#9aa1a8"/><ellipse cx="30" cy="16" rx="21" ry="3.6" fill="var(--band)"/><ellipse cx="25" cy="15.2" rx="7" ry="1.1" fill="#fff4"/></svg>`;
// A friendly witch on a broom, flying right; her wand's star is at (95, 28).
const WITCH = `<svg viewBox="0 0 110 80"><path d="M40 52 C30 50 21 44 16 35 C27 40 34 40 43 44Z" fill="#432763"/><path d="M19 56 L3 49 L0 60 L3 71 L21 63Z" fill="#d9a441" stroke="#a8761f" stroke-width="1.2"/><path d="M5 54 L18 58 M4 60 L19 60 M5 66 L18 62" stroke="#b8862c" stroke-width="1"/><line x1="12" y1="59" x2="100" y2="47" stroke="#7a4a22" stroke-width="3.6" stroke-linecap="round"/><rect x="18" y="55.5" width="4" height="7" rx="1" fill="#a33b2f" transform="rotate(-8 20 59)"/><path d="M58 51 L61 62 L68 62.5 L66 57 L63 51Z" fill="#2b1a3d"/><path d="M38 54 C34 40 41 26 52 24 C61 26 65 38 67 52Z" fill="#5a3480"/><path d="M45 52 C44 42 48 32 53 28" stroke="#6d4597" stroke-width="2" fill="none"/><path d="M60 32 L80 31.5" stroke="#5a3480" stroke-width="5" stroke-linecap="round"/><circle cx="81.5" cy="31" r="2.6" fill="#f2c7a1"/><line x1="81" y1="31" x2="94" y2="28.3" stroke="#3a2615" stroke-width="1.7" stroke-linecap="round"/><path d="M95 23 L96.3 26.5 L100 26.6 L97 28.9 L98.1 32.5 L95 30.4 L91.9 32.5 L93 28.9 L90 26.6 L93.7 26.5Z" fill="#ffe58a" stroke="#f6c645" stroke-width=".6"/><circle cx="95" cy="28" r="7" fill="#ffe58a" opacity=".25"/><path d="M50 16 C43 18 38 25 35 30 C42 28 47 25 52 22Z" fill="#c9733a"/><circle cx="56" cy="20" r="7" fill="#f2c7a1"/><circle cx="59.6" cy="19.2" r=".95" fill="#2b1a3d"/><circle cx="60" cy="22.6" r="1.6" fill="#ec9a8a" opacity=".7"/><path d="M62.5 19.5 Q65 21 62.6 22" fill="#e8b48e"/><path d="M52 28 C46 30 42 34 37 34.5 C41 31 46 28.5 51 26.8Z" fill="#c0392b"/><path d="M50.5 26.5 L61.5 26.5 L60.5 30 L51.5 30Z" fill="#d64535"/><ellipse cx="55.5" cy="14" rx="12.5" ry="2.7" fill="#2c1c40"/><path d="M48 13.6 L63 13.6 C60 8 56 4 45 2 C50 6 50 9.5 48 13.6Z" fill="#2c1c40"/><path d="M48.6 11 L61.8 11 L62.6 13.4 L48.2 13.4Z" fill="#e3b341"/></svg>`;
// Gusts of wind curling into a whirl; each stroke is drawn on as a moving streak.
const SWIRL = `<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-linecap="round"><path pathLength="1" stroke-dasharray=".55 2" stroke-dashoffset=".55" stroke-width="3.2" opacity=".85" d="M0 70 C40 70 70 60 90 48 C110 36 140 40 140 60 C140 80 110 86 96 74 C86 64 96 52 108 56"/><path pathLength="1" stroke-dasharray=".55 2" stroke-dashoffset=".55" stroke-width="2.4" opacity=".7" d="M10 40 C50 30 80 30 110 34 C150 40 170 70 150 90 C130 106 90 100 80 80"/><path pathLength="1" stroke-dasharray=".55 2" stroke-dashoffset=".55" stroke-width="2.6" opacity=".7" d="M0 96 C40 100 70 96 100 90 C130 84 160 70 164 50 C168 30 140 18 120 26"/><path pathLength="1" stroke-dasharray=".55 2" stroke-dashoffset=".55" stroke-width="1.8" opacity=".55" d="M30 20 C70 12 120 10 150 24 C170 32 176 50 166 62"/><path pathLength="1" stroke-dasharray=".55 2" stroke-dashoffset=".55" stroke-width="1.6" opacity=".5" d="M20 110 C60 116 120 112 170 96"/></svg>`;
const BRUSH = `<svg viewBox="0 0 40 120"><rect x="16" y="46" width="8" height="70" rx="4" fill="#7a5530"/><rect x="14" y="34" width="12" height="16" rx="2" fill="#c9a24f"/><path d="M14 36 C12 20 16 6 20 0 C24 6 28 20 26 36Z" fill="var(--band)" stroke="#3b2a10" stroke-width="1.5"/></svg>`;
let colorId = 0;
// How much faster than first designed the card forms in its colour: every colour
// effect's timings are divided by this.
const COLOR_PACE = 1.3;
/* The digits on every band colour: one soft warm white (as CARD_INK in domain.ts). Set
   only together with --band, so nothing before the colour step can hint at the group. */
export function inkFor() {
  return "#fff4dc";
}
async function colorize(card, text, band, kind) {
  const my = ++colorId;
  const ms = (t) => t / COLOR_PACE;
  // A stopped colour change keeps running to its end but adds nothing more to the card.
  const add = (e) => {
    if (my === colorId) card.append(e);
    return e;
  };
  card.style.setProperty("--band", band);
  card.style.setProperty("--band-ink", inkFor(band));
  const layer = () => {
    const l = document.createElement("div");
    l.className = "cl";
    l.textContent = text;
    return add(l);
  };
  const cx = (cls, html = "") => {
    const e = document.createElement("div");
    e.className = "cx " + cls;
    e.innerHTML = html;
    return add(e);
  };
  const finish = () => {};
  const run = (ms, fn) =>
    new Promise((res) => {
      const t0 = performance.now();
      const st = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        fn(p);
        p < 1 ? requestAnimationFrame(st) : res();
      };
      requestAnimationFrame(st);
    });
  const maskFrom = (l, cv) => {
    const u = `url(${cv.toDataURL()})`;
    l.style.maskImage = l.style.webkitMaskImage = u;
    l.style.maskSize = l.style.webkitMaskSize = "100% 100%";
  };
  const sparks = (n, col) => {
    for (let i = 0; i < n; i++) {
      const s = cx("spk");
      s.style.background = col || "#ffe7a8";
      const a = rand(0, 6.28),
        d = rand(0.5, 1.1);
      s.animate(
        [
          { transform: "translate(-50%,-50%)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(a) * d * 100}%),calc(-50% + ${Math.sin(a) * d * 160}%)) scale(.3)`,
            opacity: 0,
          },
        ],
        { duration: ms(rand(500, 800)), easing: "ease-out", fill: "forwards" },
      );
    }
  };
  switch (kind) {
    case "fade": {
      const l = layer();
      card.animate(
        [
          { transform: "none" },
          { transform: "scale(1.04)" },
          { transform: "none" },
        ],
        { duration: ms(800) },
      );
      await l.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: ms(800),
        easing: "ease-in-out",
        fill: "forwards",
      }).finished;
      break;
    }
    case "shutter": {
      const l = layer();
      await l.animate(
        [
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 -2% 0)", offset: 0.85 },
          { clipPath: "inset(0 0 0 0)" },
        ],
        {
          duration: ms(650),
          easing: "cubic-bezier(.5,0,.2,1)",
          fill: "forwards",
        },
      ).finished;
      card.animate(
        [{ transform: "translateY(.03em)" }, { transform: "none" }],
        { duration: ms(160) },
      );
      break;
    }
    case "scan": {
      const l = layer(),
        ln = cx("scanline");
      l.animate(
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: ms(750), easing: "linear", fill: "forwards" },
      );
      await ln.animate(
        [
          { top: "0%" },
          { top: "100%", opacity: 1 },
          { top: "100%", opacity: 0 },
        ],
        { duration: ms(900), easing: "linear", fill: "forwards" },
      ).finished;
      break;
    }
    case "sparkle": {
      const l = layer(),
        st = cx("cstar", "✦");
      l.animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: ms(850), easing: "ease-in-out", fill: "forwards" },
      );
      const iv = setInterval(() => {
        const s = cx("spk");
        s.style.left = st.style.left || getComputedStyle(st).left;
        s.style.top = rand(20, 80) + "%";
        s.animate(
          [
            { opacity: 1 },
            {
              opacity: 0,
              transform: `translate(-50%,${rand(20, 60)}%) scale(.2)`,
            },
          ],
          { duration: ms(500), fill: "forwards" },
        );
      }, 40);
      await st.animate(
        [
          { left: "-5%", transform: "translate(-50%,-50%) rotate(0)" },
          { left: "105%", transform: "translate(-50%,-50%) rotate(360deg)" },
        ],
        { duration: ms(850), easing: "ease-in-out", fill: "forwards" },
      ).finished;
      clearInterval(iv);
      await st.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ms(200),
        fill: "forwards",
      }).finished;
      break;
    }
    case "burst": {
      const l = layer();
      sparks(16);
      card.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.08)" },
          { transform: "none" },
        ],
        { duration: ms(500) },
      );
      await l.animate(
        [
          { clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(80% at 50% 50%)" },
        ],
        {
          duration: ms(600),
          easing: "cubic-bezier(.2,.8,.3,1)",
          fill: "forwards",
        },
      ).finished;
      break;
    }
    case "ripple": {
      const l = layer();
      for (let i = 0; i < 3; i++) {
        const r = cx("cring");
        r.animate(
          [
            { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 },
          ],
          {
            duration: ms(800),
            delay: ms(i * 180),
            fill: "both",
            easing: "ease-out",
          },
        );
      }
      await l.animate(
        [
          { clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(30% at 50% 50%)", offset: 0.3 },
          { clipPath: "circle(28% at 50% 50%)", offset: 0.4 },
          { clipPath: "circle(56% at 50% 50%)", offset: 0.7 },
          { clipPath: "circle(80% at 50% 50%)" },
        ],
        { duration: ms(1000), easing: "ease-out", fill: "forwards" },
      ).finished;
      break;
    }
    case "drip": {
      const l = layer(),
        n = 16,
        d = Array.from({ length: n + 1 }, () => rand(0, 0.5));
      await run(ms(800), (p) => {
        const q = p * p,
          pts = [];
        for (let i = n; i >= 0; i--)
          pts.push(`${(i / n) * 100}% ${clamp(q * 1.55 - d[i], 0, 1) * 100}%`);
        l.style.clipPath = `polygon(0 0,100% 0,${pts.join(",")})`;
      });
      break;
    }
    case "dissolve": {
      const l = layer(),
        cv = document.createElement("canvas");
      cv.width = 26;
      cv.height = 10;
      const g = cv.getContext("2d");
      g.fillStyle = "#fff";
      const cells = [];
      for (let y = 0; y < 10; y++)
        for (let x = 0; x < 26; x++) cells.push([x, y]);
      cells.sort(() => Math.random() - 0.5);
      let k = 0;
      maskFrom(l, cv);
      await run(ms(850), (p) => {
        const target = Math.floor(easeInOut(p) * cells.length);
        while (k < target) {
          g.fillRect(cells[k][0], cells[k][1], 1, 1);
          k++;
        }
        maskFrom(l, cv);
      });
      break;
    }
    case "paint": {
      const l = layer(),
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d");
      g.strokeStyle = "#fff";
      g.lineCap = g.lineJoin = "round";
      g.lineWidth = 36;
      const br = cx("brush", BRUSH),
        pts = [
          [-10, 14],
          [210, 14],
          [-10, 40],
          [210, 40],
          [-10, 66],
          [210, 66],
        ],
        seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) {
        const s = Math.hypot(
          pts[i][0] - pts[i - 1][0],
          pts[i][1] - pts[i - 1][1],
        );
        seg.push(s);
        tot += s;
      }
      const at = (d) => {
        for (let i = 0; i < seg.length; i++) {
          if (d <= seg[i]) {
            const q = d / seg[i];
            return [
              pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q,
              pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q,
            ];
          }
          d -= seg[i];
        }
        return pts.at(-1);
      };
      let prev = at(0);
      maskFrom(l, cv);
      await run(ms(1050), (p) => {
        const cur = at(tot * easeInOut(p));
        g.beginPath();
        g.moveTo(...prev);
        g.lineTo(...cur);
        g.stroke();
        prev = cur;
        maskFrom(l, cv);
        br.style.left = cur[0] / 2 + "%";
        br.style.top = cur[1] / 0.8 + "%";
        br.style.transform = `translate(-50%,-6%) rotate(${-28 + Math.sin(p * 30) * 8}deg)`;
      });
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 200, 80);
      maskFrom(l, cv);
      await br.animate(
        [
          { opacity: 1 },
          { opacity: 0, transform: "translate(30%,-60%) rotate(-10deg)" },
        ],
        { duration: ms(220), fill: "forwards" },
      ).finished;
      break;
    }
    case "stamp": {
      const st = cx("cstamp", "<i>✦</i>");
      const a = st.animate(
        [
          { transform: "translate(-50%,-160%) scale(2.2)", opacity: 0 },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: "translate(-50%,-50%) scale(.96)",
            opacity: 1,
            offset: 0.55,
          },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            offset: 0.7,
          },
          { transform: "translate(-50%,-140%) scale(1.3)", opacity: 0 },
        ],
        { duration: ms(1000), easing: "ease-out", fill: "forwards" },
      );
      setTimeout(() => {
        const l = layer();
        l.style.zIndex = 0;
        card.animate(
          [
            { transform: "translate(0,0)" },
            { transform: "translate(.02em,.03em)" },
            { transform: "translate(-.02em,0)" },
            { transform: "none" },
          ],
          { duration: ms(180) },
        );
        sparks(10, band);
      }, ms(450));
      await a.finished;
      break;
    }
    case "paintcan": {
      // A tin of paint tumbles down, lands upside down on the card and pours over it.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth / fs,
        can = cx("ccan", CAN),
        pour = cx("cpour");
      l.style.clipPath = "inset(0 0 100% 0)";
      const T = (v) => ms(v);
      await can.animate(
        [
          {
            transform: `translate(-50%,-3.2em) rotate(-40deg)`,
            opacity: 0,
          },
          { opacity: 1, offset: 0.15 },
          {
            transform: `translate(-50%,-.7em) rotate(180deg)`,
            opacity: 1,
          },
        ],
        {
          duration: T(380),
          easing: "cubic-bezier(.5,0,.9,.6)",
          fill: "forwards",
        },
      ).finished;
      card.animate(
        [
          { transform: "none" },
          { transform: "scale(1.02,.97) translateY(.02em)" },
          { transform: "none" },
        ],
        { duration: T(220), easing: "ease-out" },
      );
      // Splashes off the top edge as it lands.
      for (let i = 0; i < 14; i++) {
        const s = cx("csplash"),
          side = i % 2 ? 1 : -1,
          dx = side * rand(0.15, 0.9),
          up = rand(0.25, 0.7);
        s.style.width = s.style.height = rand(0.05, 0.11) + "em";
        s.animate(
          [
            { transform: "translate(-50%,-50%)", opacity: 1 },
            {
              transform: `translate(calc(-50% + ${dx}em),calc(-50% - ${up}em))`,
              opacity: 1,
              offset: 0.45,
            },
            {
              transform: `translate(calc(-50% + ${dx * 1.4}em),calc(-50% + ${0.3}em))`,
              opacity: 0,
            },
          ],
          {
            duration: T(rand(420, 600)),
            easing: "cubic-bezier(.2,.6,.5,1)",
            fill: "forwards",
          },
        );
      }
      pour.animate(
        [
          { transform: "translateX(-50%) scaleY(0)", opacity: 1 },
          { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.35 },
          { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.7 },
          { transform: "translateX(-50%) scaleY(.2)", opacity: 0 },
        ],
        { duration: T(520), fill: "forwards" },
      );
      // Once poured, the empty tin rolls off to the side.
      can.animate(
        [
          { transform: `translate(-50%,-.7em) rotate(180deg)`, opacity: 1 },
          {
            transform: `translate(calc(-50% + ${0.25 * cw}em),-1em) rotate(200deg)`,
            opacity: 1,
            offset: 0.4,
          },
          {
            transform: `translate(calc(-50% + ${0.5 * cw + 0.6}em),.4em) rotate(290deg)`,
            opacity: 0,
          },
        ],
        {
          delay: T(380),
          duration: T(520),
          easing: "cubic-bezier(.3,.3,.6,1)",
          fill: "forwards",
        },
      );
      // The paint runs down from the middle, where it was poured, in drips.
      const n = 24,
        d = Array.from({ length: n + 1 }, () => rand(0, 0.22));
      await run(T(820), (p) => {
        const q = easeInOut(p),
          pts = [];
        for (let i = n; i >= 0; i--) {
          const x = i / n,
            lead = 0.38 * Math.exp(-(((x - 0.5) / 0.26) ** 2));
          pts.push(
            `${x * 100}% ${clamp(q * 1.6 - 0.6 + lead * (1 - q) - d[i] * (1 - q), 0, 1) * 100}%`,
          );
        }
        l.style.clipPath = `polygon(0 0,100% 0,${pts.join(",")})`;
      });
      l.style.clipPath = "none";
      // A wet sheen slides across the fresh paint.
      const sh = cx("cgloss");
      await sh.animate(
        [
          { backgroundPosition: "160% 0", opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { backgroundPosition: "-60% 0", opacity: 0 },
        ],
        { duration: T(380), easing: "ease-in-out", fill: "forwards" },
      ).finished;
      break;
    }
    case "witch": {
      // A friendly witch on a broom flies over the card; sparkles from her wand
      // land on it and spread the colour where they fall.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth,
        ch = card.offsetHeight,
        w = cx("cwitch", WITCH),
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d"),
        blobs = [];
      maskFrom(l, cv);
      const FLY = ms(1150),
        t0 = performance.now();
      let lastSpark = 0;
      await run(FLY + ms(260), (p) => {
        const now = performance.now() - t0,
          f = clamp(now / FLY, 0, 1),
          e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2,
          x = -1.9 * fs + (cw + 3.8 * fs) * (0.5 * f + 0.5 * e),
          y =
            -0.72 * fs -
            Math.sin(Math.PI * f) * 0.12 * fs +
            Math.sin(f * 14) * 0.035 * fs,
          rot = -4 + Math.cos(f * 14) * 3;
        w.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rot}deg)`;
        w.style.opacity = Math.min(
          clamp(f / 0.08, 0, 1),
          1 - clamp((f - 0.92) / 0.08, 0, 1),
        );
        // The wand tip, relative to the card.
        const wx = x + 0.55 * fs,
          wy = y - 0.16 * fs;
        if (
          f < 0.97 &&
          wx > -0.1 * cw &&
          wx < cw * 1.05 &&
          now - lastSpark > ms(20)
        ) {
          lastSpark = now;
          for (let k = 0; k < 2; k++) {
            const s = cx(k ? "wspk" : "wspk s", k ? "" : "✦"),
              tx = clamp(wx + rand(-0.25, 0.35) * fs, 0.02 * cw, 0.98 * cw),
              ty = rand(0.12, 0.92) * ch,
              dur = rand(150, 250);
            s.style.left = wx + "px";
            s.style.top = wy + "px";
            s.animate(
              [
                { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
                {
                  transform: `translate(calc(-50% + ${tx - wx}px),calc(-50% + ${ty - wy}px)) scale(.5)`,
                  opacity: 0.9,
                },
              ],
              {
                duration: ms(dur),
                easing: "cubic-bezier(.4,0,.8,.6)",
                fill: "forwards",
              },
            ).finished.then(() => {
              s.remove();
              blobs.push({
                x: (tx / cw) * 200,
                y: (ty / ch) * 80,
                t: performance.now() - t0,
              });
            });
          }
        }
        g.clearRect(0, 0, 200, 80);
        blobs.forEach((b) => {
          const r = 40 * easeOutCubic(clamp((now - b.t) / ms(380), 0, 1)),
            gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r || 1);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.7, "#fffe");
          gr.addColorStop(1, "#fff0");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(b.x, b.y, r, 0, Math.PI * 2);
          g.fill();
        });
        const all = clamp((now - FLY * 0.7) / ms(460), 0, 1);
        if (all > 0) {
          g.globalAlpha = easeInOut(all);
          g.fillStyle = "#fff";
          g.fillRect(0, 0, 200, 80);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
      });
      l.style.maskImage = l.style.webkitMaskImage = "none";
      sparks(10);
      break;
    }
    case "wind": {
      // A gust blows in from the side, curls into a whirl over the card and swirls the colour in.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        sw = cx("cswirl", SWIRL),
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d"),
        paths = [...sw.querySelectorAll("path")];
      g.fillStyle = "#fff";
      maskFrom(l, cv);
      const flakes = Array.from({ length: 10 }, (_, k) => {
        const e = cx(k % 3 ? "cflake" : "cflake big");
        return { e, a: rand(0, 6.3), r0: rand(1.1, 1.6), s: rand(0.8, 1.3) };
      });
      card.animate(
        [
          { transform: "none" },
          { transform: "rotate(-1.6deg)", offset: 0.35 },
          { transform: "rotate(1.1deg)", offset: 0.65 },
          { transform: "none" },
        ],
        { duration: ms(1200), easing: "ease-in-out" },
      );
      let prevA = 0;
      await run(ms(1300), (p) => {
        sw.style.opacity = Math.min(
          clamp(p / 0.1, 0, 1),
          1 - clamp((p - 0.8) / 0.2, 0, 1),
        );
        sw.style.transform = `translate(-50%,-50%) rotate(${-110 * easeInOut(p)}deg) scale(${1.2 - 0.3 * p})`;
        paths.forEach((e, i) => {
          const q = clamp(p * 1.25 - i * 0.07, 0, 1);
          e.style.strokeDashoffset = 0.55 - q * 1.55;
        });
        flakes.forEach((f) => {
          const r = f.r0 * (1 - 0.8 * p),
            a = f.a - p * 7 * f.s;
          f.e.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * r * 1.5 * fs}px,${Math.sin(a) * r * 0.75 * fs}px)`;
          f.e.style.opacity = Math.min(
            clamp(p / 0.12, 0, 1),
            1 - clamp((p - 0.75) / 0.2, 0, 1),
          );
        });
        // The colour swirls in from the middle, a widening spiral arm.
        const q = clamp((p - 0.12) / 0.7, 0, 1),
          A = q * Math.PI * 4.4,
          R = 12 + q * 120;
        if (A > prevA) {
          g.beginPath();
          g.moveTo(100, 40);
          g.arc(100, 40, R, prevA - 0.25, A, false);
          g.closePath();
          g.fill();
          prevA = A;
        }
        if (p > 0.78) {
          g.globalAlpha = clamp((p - 0.78) / 0.15, 0, 1);
          g.fillRect(0, 0, 200, 80);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
      });
      l.style.maskImage = l.style.webkitMaskImage = "none";
      break;
    }
    case "raindrops": {
      // Rain falls on the card; each drop that lands spreads the colour around it,
      // and the drops run a little before the colour settles.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth,
        ch = card.offsetHeight,
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d"),
        blobs = [],
        beads = [],
        t0 = performance.now(),
        TOTAL = ms(1450);
      maskFrom(l, cv);
      // Streaks of rain across the card.
      for (let i = 0; i < 34; i++) {
        const s = cx("crain"),
          x = rand(-0.05, 1.05) * cw;
        s.style.left = x + "px";
        s.animate(
          [
            {
              transform: `translate(0,${-1.1 * fs}px) rotate(10deg)`,
              opacity: 0,
            },
            { opacity: 0.85, offset: 0.2 },
            {
              transform: `translate(${-0.18 * fs}px,${ch + 0.1 * fs}px) rotate(10deg)`,
              opacity: 0,
            },
          ],
          {
            delay: ms(rand(0, 900)),
            duration: ms(rand(240, 320)),
            easing: "linear",
            fill: "both",
          },
        );
      }
      // Drops that land and stay as beads of water.
      const land = Array.from({ length: 13 }, (_, k) => ({
        t: ms(120 + (k / 12) * 760 + rand(-40, 40)),
        x: rand(0.06, 0.94),
        y: rand(0.12, 0.85),
        done: false,
      }));
      await run(TOTAL, () => {
        const now = performance.now() - t0;
        land.forEach((d) => {
          if (d.done || now < d.t) return;
          d.done = true;
          const b = cx("cbead"),
            s = rand(0.08, 0.15);
          b.style.cssText += `left:${d.x * cw}px;top:${d.y * ch}px;width:${s}em;height:${s * 1.08}em;transform:translate(-50%,-50%)`;
          b.animate(
            [
              { transform: "translate(-50%,-50%) scale(1.6,.3)", opacity: 0 },
              {
                transform: "translate(-50%,-50%) scale(.85,1.15)",
                opacity: 1,
                offset: 0.5,
              },
              { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
            ],
            // No fill: the beads' own opacity dries them off at the end.
            { duration: ms(200), easing: "ease-out" },
          );
          const ring = cx("cdroplet");
          ring.style.cssText += `left:${d.x * cw}px;top:${d.y * ch}px`;
          ring.animate(
            [
              { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.8 },
              { transform: "translate(-50%,-50%) scale(1.4)", opacity: 0 },
            ],
            { duration: ms(380), easing: "ease-out", fill: "forwards" },
          );
          beads.push({
            e: b,
            x: d.x,
            y: d.y,
            run: Math.random() < 0.4,
            t: now,
          });
          blobs.push({ x: d.x * 200, y: d.y * 80, t: now });
        });
        // A few beads run down the card.
        beads.forEach((b) => {
          if (!b.run) return;
          const k = clamp((now - b.t - ms(180)) / ms(600), 0, 1);
          b.e.style.top = (b.y + 0.22 * easeInOut(k)) * ch + "px";
        });
        g.clearRect(0, 0, 200, 80);
        blobs.forEach((b) => {
          const r = 34 * easeOutCubic(clamp((now - b.t) / ms(650), 0, 1)),
            gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r || 1);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.75, "#fffd");
          gr.addColorStop(1, "#fff0");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(b.x, b.y, r, 0, Math.PI * 2);
          g.fill();
        });
        const all = clamp((now - ms(900)) / ms(450), 0, 1);
        if (all > 0) {
          g.globalAlpha = easeInOut(all);
          g.fillStyle = "#fff";
          g.fillRect(0, 0, 200, 80);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
        // The beads dry off as the colour settles.
        const fade = 1 - clamp((now - ms(1150)) / ms(300), 0, 1);
        beads.forEach((b) => (b.e.style.opacity = fade));
      });
      l.style.maskImage = l.style.webkitMaskImage = "none";
      break;
    }
  }
  finish();
}

/* ================= celebration after the colour change (each ≤ 2 s) ================= */
let celebId = 0;
// The canvas the latest celebration draws on, so stopping it can wipe its last frame.
let celebCanvas = null;
const CELEB_NAMES = {
  confetti: "กระดาษสีโปรย",
  snow: "เกล็ดหิมะฟุ้ง",
  stars: "ดาวทองโปรย",
  fireworks: "พลุดอกเล็กรอบการ์ด",
  streamers: "ริบบิ้นสายรุ้งพุ่ง",
  glitter: "กากเพชรระยิบระยับ",
  notes: "โน้ตเพลงลอย",
  goldrain: "ฝนประกายทอง",
  lights: "ไฟประดับรอบการ์ด",
};
const CELEB = {
  spellring: "glitter",
  flap: "confetti",
  odometer: "confetti",
  gift: "streamers",
  bauble: "glitter",
  globe: "snow",
  torch: "glitter",
  rain: "goldrain",
  spotlight: "stars",
  fireworks: "fireworks",
  decode: "glitter",
  sleigh: "stars",
  tree: "lights",
  warp: "fireworks",
  advent: "streamers",
  snowball: "snow",
  star: "stars",
  candles: "goldrain",
  bells: "notes",
  letter: "streamers",
  frost: "snow",
  book: "glitter",
  train: "streamers",
  knit: "snow",
  puzzle: "confetti",
  typewriter: "confetti",
  stockings: "stars",
  popup: "streamers",
  chimney: "snow",
  jar: "confetti",
  balloons: "streamers",
  crane: "lights",
  exam: "stars",
  snowflake: "snow",
  carol: "notes",
  cocoa: "snow",
  darts: "confetti",
  whack: "stars",
  stamp: "confetti",
  sand: "glitter",
  egg: "streamers",
  sparkler: "goldrain",
  polaroid: "confetti",
  plane: "streamers",
  scroll: "glitter",
  jackbox: "confetti",
  ink: "glitter",
  lantern: "goldrain",
  curtain: "confetti",
};
const CELEB_MS = 2000;
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = (v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}
function celebrate(cf, card, kind, band) {
  const cg = cf.getContext("2d");
  celebCanvas = cf;
  const my = ++celebId,
    R = cf.getBoundingClientRect(),
    dpr = devicePixelRatio || 1,
    W = R.width,
    H = R.height;
  cf.width = W * dpr;
  cf.height = H * dpr;
  const g = cg;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const C = card
    ? card.getBoundingClientRect()
    : {
        left: R.left + W * 0.35,
        top: R.top + H * 0.4,
        width: W * 0.3,
        height: H * 0.2,
      };
  const cx = C.left - R.left + C.width / 2,
    cy = C.top - R.top + C.height / 2,
    cw = C.width,
    ch = C.height;
  const bandL = shade(band, 0.45),
    gold = "#f1d79a",
    cream = "#fff6dd";
  const P = [],
    add = (o) =>
      P.push({
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        g: 0,
        drag: 1,
        t0: 0,
        life: 1200,
        rot: 0,
        vr: 0,
        s: 6,
        c: "#fff",
        shape: "rect",
        trail: null,
        blend: false,
        tw: 0,
        ...o,
      });
  const onEdge = () => {
    const side = ri(0, 3);
    return side < 2
      ? { x: cx + rand(-cw / 2, cw / 2), y: cy + (side ? ch / 2 : -ch / 2) }
      : {
          x: cx + (side === 2 ? -cw / 2 : cw / 2),
          y: cy + rand(-ch / 2, ch / 2),
        };
  };
  let under = null; // optional per-frame background layer
  switch (kind) {
    case "confetti": {
      const cols = [gold, cream, band, bandL, "#3f9a72", "#fff"];
      for (let i = 0; i < 170; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05),
          s = rand(5, 14);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 2,
          g: 0.3,
          drag: 0.985,
          s: rand(6, 11),
          rot: rand(0, 6),
          vr: rand(-0.3, 0.3),
          c: cols[i % 6],
          life: rand(1500, 2000),
        });
      }
      break;
    }
    case "snow": {
      for (let i = 0; i < 130; i++) {
        const a = rand(0, 6.28),
          s = rand(3, 10),
          e = onEdge();
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.94,
          g: 0.035,
          s: rand(5, 13),
          vr: rand(-0.05, 0.05),
          c: i % 5 ? "#ffffff" : bandL,
          shape: "flake",
          life: rand(1400, 2000),
          tw: rand(0, 6),
        });
      }
      break;
    }
    case "stars": {
      for (let i = 0; i < 60; i++)
        add({
          x: rand(0, W),
          y: rand(-H * 0.3, -10),
          vy: rand(3, 7),
          vx: rand(-0.6, 0.6),
          s: rand(5, 11),
          vr: rand(-0.12, 0.12),
          c: i % 3 ? gold : bandL,
          shape: "star",
          life: 2000,
          t0: rand(0, 500),
        });
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * 6.28,
          s = rand(6, 10);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s * 0.7,
          drag: 0.93,
          s: rand(6, 10),
          vr: 0.1,
          c: i % 2 ? gold : cream,
          shape: "star",
          life: 1400,
          blend: true,
        });
      }
      break;
    }
    case "fireworks":
      {
        [
          [-0.75, -0.9, 0],
          [0.8, -0.8, 180],
          [0, -1.25, 360],
          [-0.95, 0.3, 520],
          [0.95, 0.35, 640],
        ].forEach(([fx_, fy, t0], k) => {
          const x = cx + fx_ * cw * 0.9,
            y = cy + fy * ch * 1.1,
            cols = k % 2 ? [band, bandL, "#fff"] : [gold, cream, bandL];
          for (let i = 0; i < 70; i++) {
            const a = rand(0, 6.28),
              s = rand(2, 6.5);
            add({
              x,
              y,
              vx: Math.cos(a) * s,
              vy: Math.sin(a) * s,
              g: 0.06,
              drag: 0.975,
              s: 2.2,
              c: cols[i % 3],
              shape: "streak",
              blend: true,
              t0,
              life: rand(900, 1300),
            });
          }
        });
      }
      break;
    case "streamers": {
      const cols = [band, gold, "#e6c98c", "#3f9a72", cream, bandL];
      for (let i = 0; i < 16; i++) {
        const left = i % 2 === 0,
          x = left ? 0 : W,
          a = left ? rand(-1.25, -0.75) : Math.PI - rand(-1.25, -0.75) * -1;
        const ang = left ? rand(-1.3, -0.8) : rand(-2.35, -1.85),
          s = rand(15, 22);
        add({
          x,
          y: H,
          vx: Math.cos(ang) * s,
          vy: Math.sin(ang) * s,
          g: 0.32,
          drag: 0.975,
          s: rand(4, 7),
          c: cols[i % 6],
          shape: "ribbon",
          trail: [],
          life: 2000,
          t0: rand(0, 250),
          tw: rand(0, 6),
        });
      }
      for (let i = 0; i < 60; i++) {
        const left = i % 2 === 0,
          ang = left ? rand(-1.3, -0.7) : rand(-2.45, -1.85),
          s = rand(10, 18);
        add({
          x: left ? 0 : W,
          y: H,
          vx: Math.cos(ang) * s,
          vy: Math.sin(ang) * s,
          g: 0.3,
          drag: 0.98,
          s: rand(5, 9),
          rot: rand(0, 6),
          vr: rand(-0.3, 0.3),
          c: cols[i % 6],
          life: 2000,
          t0: rand(0, 300),
        });
      }
      break;
    }
    case "glitter": {
      for (let i = 0; i < 220; i++) {
        const e = onEdge(),
          a = Math.atan2(e.y - cy, e.x - cx) + rand(-0.6, 0.6),
          s = rand(0.6, 4);
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.96,
          g: 0.01,
          s: rand(1.2, 3.2),
          c: [gold, "#fff", bandL, cream][i % 4],
          shape: "spark",
          blend: true,
          life: rand(1100, 2000),
          t0: rand(0, 400),
          tw: rand(0, 6),
        });
      }
      break;
    }
    case "notes": {
      for (let i = 0; i < 26; i++) {
        const e = onEdge();
        add({
          x: e.x,
          y: e.y,
          vx: rand(-1, 1),
          vy: rand(-3.2, -1.6),
          drag: 0.995,
          s: rand(18, 34),
          c: [gold, cream, bandL][i % 3],
          shape: "note",
          ch: "♪♫♬♩"[i % 4],
          life: rand(1500, 2000),
          t0: rand(0, 600),
          tw: rand(0, 6),
        });
      }
      for (let k = 0; k < 3; k++)
        add({ s: 0, c: gold, shape: "ring", t0: k * 220, life: 900 });
      break;
    }
    case "goldrain": {
      for (let i = 0; i < 190; i++)
        add({
          x: rand(0, W),
          y: rand(-H * 0.5, -5),
          vx: 0,
          vy: rand(7, 13),
          s: rand(1.4, 2.6),
          c: i % 3 ? gold : bandL,
          shape: "streak",
          blend: true,
          life: 2000,
          t0: rand(0, 900),
        });
      for (let i = 0; i < 40; i++) {
        const a = rand(-Math.PI, 0),
          s = rand(3, 7);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          g: 0.12,
          drag: 0.97,
          s: 2.4,
          c: "#fff",
          shape: "spark",
          blend: true,
          life: 1200,
        });
      }
      break;
    }
    case "lights": {
      const pad = Math.max(16, ch * 0.2),
        x0 = cx - cw / 2 - pad,
        y0 = cy - ch / 2 - pad,
        w = cw + 2 * pad,
        h = ch + 2 * pad,
        per = 2 * (w + h),
        n = Math.round(per / 30),
        cols = ["#fff3d6", "#ffd36e", "#7fe0b0", "#9cc6ff", bandL];
      for (let i = 0; i < n; i++) {
        let d = (i / n) * per,
          x,
          y;
        if (d < w) {
          x = x0 + d;
          y = y0;
        } else if ((d -= w) < h) {
          x = x0 + w;
          y = y0 + d;
        } else if ((d -= h) < w) {
          x = x0 + w - d;
          y = y0 + h;
        } else {
          d -= w;
          x = x0;
          y = y0 + h - d;
        }
        add({
          x,
          y,
          s: 5,
          c: cols[i % 5],
          shape: "bulb",
          idx: i,
          life: 2000,
          t0: i * 8,
        });
      }
      under = (t) => {
        const a = clamp(Math.min(t / 200, (2000 - t) / 300), 0, 1);
        g.globalAlpha = a * 0.7;
        g.strokeStyle = "#2f5a45";
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x0, y0, w, h, 14);
        g.stroke();
        g.globalAlpha = 1;
      };
      for (let i = 0; i < 40; i++) {
        const e = onEdge(),
          a = rand(0, 6.28),
          s = rand(1, 4);
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.95,
          s: 2,
          c: "#fff",
          shape: "spark",
          blend: true,
          life: 1000,
          t0: rand(300, 900),
        });
      }
      break;
    }
  }
  const star = (s) => {
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? s * 0.45 : s,
        a = (k * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  };
  const flake = (s) => {
    g.lineWidth = Math.max(1, s / 7);
    g.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -s);
      g.moveTo(0, -s * 0.55);
      g.lineTo(-s * 0.25, -s * 0.78);
      g.moveTo(0, -s * 0.55);
      g.lineTo(s * 0.25, -s * 0.78);
      g.stroke();
    }
  };
  const t0 = performance.now();
  let last = t0;
  const step = (now) => {
    if (my !== celebId) return;
    const t = now - t0,
      k = Math.min(3, (now - last) / 16.7);
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= CELEB_MS) {
      return;
    }
    if (under) under(t);
    for (const p of P) {
      const age = t - p.t0;
      if (age < 0) continue;
      if (age > p.life) continue;
      p.vx *= Math.pow(p.drag, k);
      p.vy *= Math.pow(p.drag, k);
      p.vy += p.g * k;
      if (p.shape === "flake" || p.shape === "note")
        p.vx += Math.sin(t / 300 + p.tw) * 0.05 * k;
      if (p.shape !== "bulb" && p.shape !== "ring") {
        p.x += p.vx * k;
        p.y += p.vy * k;
      }
      p.rot += p.vr * k;
      const fade = clamp(Math.min(age / 120, (p.life - age) / 350), 0, 1);
      g.save();
      g.globalAlpha = fade;
      g.globalCompositeOperation = p.blend ? "lighter" : "source-over";
      g.fillStyle = g.strokeStyle = p.c;
      g.translate(p.x, p.y);
      switch (p.shape) {
        case "rect":
          g.rotate(p.rot);
          g.scale(1, Math.cos(t / 90 + p.tw));
          g.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6);
          break;
        case "star":
          g.rotate(p.rot);
          star(p.s);
          break;
        case "flake":
          g.rotate(p.rot);
          flake(p.s);
          break;
        case "spark": {
          g.globalAlpha =
            fade * (0.45 + 0.55 * Math.abs(Math.sin(t / 90 + p.tw)));
          g.beginPath();
          g.arc(0, 0, p.s, 0, 6.29);
          g.fill();
          g.fillRect(-p.s * 2.2, -0.5, p.s * 4.4, 1);
          g.fillRect(-0.5, -p.s * 2.2, 1, p.s * 4.4);
          break;
        }
        case "streak": {
          const l = Math.hypot(p.vx, p.vy) * 2.2 + 2;
          g.rotate(Math.atan2(p.vy, p.vx));
          g.fillRect(-l, -p.s / 2, l, p.s);
          break;
        }
        case "note":
          g.rotate(Math.sin(t / 250 + p.tw) * 0.3);
          g.font = `700 ${p.s}px Manrope,serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.shadowColor = gold;
          g.shadowBlur = 8;
          g.fillText(p.ch, 0, 0);
          break;
        case "ring": {
          const q = age / p.life;
          g.globalAlpha = (1 - q) * 0.8;
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(
            0,
            0,
            cw * (0.5 + q * 0.8),
            ch * (0.5 + q * 1.1),
            0,
            0,
            6.29,
          );
          g.stroke();
          break;
        }
        case "bulb": {
          const on = (Math.floor(t / 140) + p.idx) % 3 !== 0;
          g.globalAlpha = fade * (on ? 1 : 0.25);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.s * 3);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.25, p.c);
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(0, 0, p.s * 3, 0, 6.29);
          g.fill();
          break;
        }
        case "ribbon": {
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          p.trail.push([p.x + Math.sin(t / 70 + p.tw) * 6, p.y]);
          if (p.trail.length > 16) p.trail.shift();
          g.lineWidth = p.s;
          g.lineCap = g.lineJoin = "round";
          g.beginPath();
          p.trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
          break;
        }
      }
      g.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* How each animation hands its number to the centre as the draw ends, matched to its scene:
   push    the camera moves in on the object showing the number (a board, a sign, a row);
   through the camera moves in through glass, a window or a door, which blurs away;
   lift    the number rises out of the scene, which sinks away behind it. */
const ENDING = {
  spellring: "push",
  flap: "push",
  odometer: "push",
  gift: "lift",
  bauble: "lift",
  globe: "through",
  torch: "push",
  rain: "lift",
  spotlight: "push",
  fireworks: "lift",
  decode: "push",
  sleigh: "lift",
  tree: "push",
  warp: "push",
  advent: "through",
  snowball: "push",
  star: "lift",
  candles: "push",
  bells: "lift",
  letter: "push",
  frost: "through",
  book: "push",
  train: "push",
  knit: "push",
  puzzle: "push",
  typewriter: "push",
  stockings: "lift",
  popup: "through",
  chimney: "lift",
  jar: "lift",
  balloons: "lift",
  crane: "through",
  exam: "push",
  snowflake: "push",
  carol: "lift",
  cocoa: "push",
  darts: "lift",
  whack: "push",
  stamp: "push",
  sand: "push",
  egg: "lift",
  sparkler: "lift",
  polaroid: "push",
  plane: "lift",
  scroll: "push",
  jackbox: "lift",
  ink: "through",
  lantern: "lift",
  curtain: "push",
};
export const endingFor = (id) => ENDING[id] ?? "push";
export const ANIMATIONS = A.map(({ id, name }) => ({ id, name }));
export const colorEffectFor = (id) => EFFECT[id] ?? "fade";
export const celebrationFor = (id) => CELEB[id] ?? "confetti";
export const supportsDrawShow = () =>
  typeof Element !== "undefined" &&
  typeof Element.prototype.animate === "function" &&
  typeof HTMLCanvasElement !== "undefined" &&
  typeof requestAnimationFrame === "function";

/** Plays one draw animation inside host; resolves after at most durationMs. */
export async function playDraw(
  host,
  { index, text, durationMs, maxNumber: max },
) {
  host.classList.remove("fade-out");
  fx = document.createElement("div");
  fx.className = "fx-run";
  host.replaceChildren(fx);
  maxNumber = max;
  const c = makeCtx(text, "#305f9c", durationMs);
  const my = runId;
  const run = { my, finished: false };
  lastRun = run;
  await Promise.race([
    A[index]
      .run(c)
      .then(() => {
        run.finished = true;
      })
      .catch((e) => {
        if (e !== "abort") console.error(e);
      }),
    // Animations end on their last frame, a moment after durationMs: allow for that,
    // so only one that really falls behind is cut short.
    sleep(durationMs + 300),
  ]);
  if (my === runId) runId++;
}
/**
 * Where the last draw shows its final number, in viewport pixels, and the pieces to fade
 * as the result card takes over. exact is false when the animation ran out of time and
 * may still show rolling digits. Null when there is nothing to hand over from.
 */
export function takeHandoff() {
  const run = lastRun;
  const root = fx;
  if (!run || !root || !root.isConnected) return null;
  let target = handoff && handoff.run === run.my ? handoff.target : null;
  // Animations that end on a number card need not name it: the last one made.
  if (!target) target = [...root.querySelectorAll(".card")].pop() ?? null;
  if (!target) return { rect: null, fade: [], exact: run.finished, look: null };
  let rect = null;
  let fade = [];
  if (target.rect) {
    const b = root.getBoundingClientRect(),
      r = target.rect;
    rect = { left: b.left + r.x, top: b.top + r.y, width: r.w, height: r.h };
    fade = target.el ? [target.el] : [];
  } else {
    fade = Array.isArray(target) ? target : [target];
    const rs = fade.map(digitsRect).filter((r) => r.width > 0 && r.height > 0);
    if (rs.length) {
      const left = Math.min(...rs.map((r) => r.left)),
        top = Math.min(...rs.map((r) => r.top)),
        right = Math.max(...rs.map((r) => r.right)),
        bottom = Math.max(...rs.map((r) => r.bottom));
      rect = { left, top, width: right - left, height: bottom - top };
    }
  }
  return {
    rect,
    fade,
    exact: run.finished,
    look: target.rect ? null : lookOf(fade[0], root),
  };
}
const alphaOf = (col) => {
  const m = col.match(/rgba?\(([^)]+)\)/);
  if (!m) return col === "transparent" ? 0 : 1;
  const v = m[1].split(/[ ,/]+/).filter(Boolean);
  return v.length > 3 ? parseFloat(v[3]) : 1;
};
const lumaOf = (col) => {
  const m = col.match(/rgba?\(([^)]+)\)/);
  if (!m) return 1;
  const [r, g, b] = m[1].split(/[ ,/]+/).map(parseFloat);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
/**
 * How the number looks in the scene, so the zoomed number keeps that look rather than a
 * look of its own: the ink colour and shadow of the digits, and the paper, tile or sign
 * they sit on (the nearest backing behind them), drawn as the card's background.
 */
function lookOf(el, root) {
  if (!(el instanceof Element)) return null;
  const cs = getComputedStyle(el),
    look = { color: cs.color, textShadow: cs.textShadow };
  for (let e = el; e && e !== root; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (alphaOf(s.backgroundColor) < 0.5 && s.backgroundImage === "none")
      continue;
    look.bgColor = s.backgroundColor;
    look.bgImage = s.backgroundImage;
    look.bgSize = s.backgroundSize;
    look.bgPosition = s.backgroundPosition;
    look.bgRepeat = s.backgroundRepeat;
    break;
  }
  // Dark ink with nothing behind it would vanish on the dark stage: give it a paper.
  if (!look.bgImage && !look.bgColor && lumaOf(look.color) < 0.4)
    look.bgColor = "#f4ecd6";
  return look;
}
/**
 * The box of the digits an element shows, not of its frame (a tag, a tile with padding), so
 * the camera can bring the digits to the result card's digits. Only for an element whose
 * text lies in it directly or in spans; other markup (split-flap halves) keeps its own box.
 */
export function digitsRect(e) {
  const box = e.getBoundingClientRect();
  if (!e.textContent.trim() || e.querySelector(":not(span)")) return box;
  const range = document.createRange();
  range.selectNodeContents(e);
  const rs = [...range.getClientRects()].filter((r) => r.width && r.height);
  if (!rs.length) return box;
  const left = Math.min(...rs.map((r) => r.left)),
    top = Math.min(...rs.map((r) => r.top)),
    right = Math.max(...rs.map((r) => r.right)),
    bottom = Math.max(...rs.map((r) => r.bottom));
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}
export function stopDraw() {
  runId++;
}
export function stopColor() {
  colorId++;
}
export { colorize, celebrate };
export function stopCelebration() {
  celebId++;
  // A stopped celebration leaves its last frame behind: clear it before the next draw.
  celebCanvas
    ?.getContext("2d")
    .clearRect(0, 0, celebCanvas.width, celebCanvas.height);
}
