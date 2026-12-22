// Shared by the painted scenes (balloonRange.js, giftPile.js): small pictures painted once,
// the layers they are moved on, and the bits that fly when something bursts open.

export const TAU = Math.PI * 2;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const easeOut = (q) => 1 - (1 - q) ** 3;
export const easeInOut = (q) =>
  q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2;
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const mixUp = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(0, i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function sheet(w, h, k) {
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  const g = cv.getContext("2d");
  g.setTransform(k, 0, 0, k, 0, 0);
  return { cv, g, w, h };
}
export const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

export function snowflake(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.lineWidth = s * 0.13;
  for (let i = 0; i < 6; i++) {
    g.rotate(TAU / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -s);
    g.moveTo(-s * 0.27, -s * 0.88);
    g.lineTo(0, -s * 0.6);
    g.lineTo(s * 0.27, -s * 0.88);
    g.moveTo(-s * 0.2, -s * 0.52);
    g.lineTo(0, -s * 0.32);
    g.lineTo(s * 0.2, -s * 0.52);
    g.stroke();
  }
  g.restore();
}

// A sprig of fir: needles off a stem, darker below.
export function fir(g, x, y, len, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [c, dy, w] of [
    ["#0e3527", 0.05, 0.085],
    ["#285e47", 0, 0.06],
    ["#5f9278", -0.03, 0.026],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = len * w;
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const u = (i / 9) * len,
        s = len * 0.36 * (1 - (i / 9) * 0.6);
      for (const m of [-1, 1]) {
        g.moveTo(u, dy * len);
        g.lineTo(u + s * 0.8, m * s + dy * len);
      }
    }
    g.moveTo(0, dy * len);
    g.lineTo(len * 1.08, dy * len);
    g.stroke();
  }
  g.restore();
}
export function berry(g, x, y, r) {
  const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
  q.addColorStop(0, "#e6b3ac");
  q.addColorStop(0.35, "#a53a41");
  q.addColorStop(1, "#4f161c");
  g.fillStyle = q;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

export function paintGlow(r, rgb, k) {
  const s = sheet(r * 2, r * 2, k),
    q = s.g.createRadialGradient(r, r, 0, r, r, r);
  s.ox = s.oy = r;
  q.addColorStop(0, `rgba(${rgb},1)`);
  q.addColorStop(0.4, `rgba(${rgb},.42)`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  s.g.fillStyle = q;
  s.g.fillRect(0, 0, r * 2, r * 2);
  return s;
}

/** Draw a picture with its origin at x, y. */
export const put = (g, s, x, y) =>
  g.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h);

/**
 * The canvases of a scene. still(): a full layer painted once. live: the layer redrawn
 * every frame; begin(t, dt) clears it, and lowers its resolution once if the first frames
 * show a slow machine; home() undoes any move or turn.
 */
export function stage(root, W, H) {
  const k = Math.min(devicePixelRatio || 1, Math.max(1, 1920 / W));
  const still = () => {
    const s = sheet(W, H, k);
    s.cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
    root.append(s.cv);
    return s;
  };
  const live = () => {
    const { cv, g } = still();
    let K = k,
      seen = 0,
      spent = 0;
    const home = () => g.setTransform(K, 0, 0, K, 0, 0);
    return {
      cv,
      g,
      home,
      begin(t, dt) {
        if (seen < 12 && t > 60) {
          spent += dt;
          if (++seen === 12 && spent > 12 * 24) {
            K = k * 0.62;
            cv.width = Math.ceil(W * K);
            cv.height = Math.ceil(H * K);
          }
        }
        home();
        // Past the edges too: the last row of pixels is only partly inside W x H, and what
        // was drawn there would stay as a line.
        g.clearRect(0, 0, W + 4, H + 4);
      },
    };
  };
  return { k, still, live };
}

/** Everything thrown about: add({ k: kind, x, y, vx, vy, life, … }) and step(dt). */
export function flying(g, H) {
  const puff = paintGlow(H * 0.05, "240,248,255", 1),
    flash = paintGlow(H * 0.2, "255,255,255", 1);
  let bits = [];
  const DRAW = {
    flash(q, f) {
      g.globalAlpha = 1 - f;
      const s = q.r * (1.5 + 1.7 * f);
      g.drawImage(flash.cv, q.x - s, q.y - s, s * 2, s * 2);
    },
    ring(q, f) {
      g.globalAlpha = (1 - f) * 0.8;
      g.strokeStyle = q.c;
      g.lineWidth = q.r * 0.05 * (1 - f) + 0.5;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (0.9 + 1.5 * easeOut(f)), 0, TAU);
      g.stroke();
    },
    rag(q, f) {
      g.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1;
      const turn = Math.cos((q.age / 1000) * q.sp + q.a),
        s = q.s;
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.scale(1, 0.25 + 0.75 * Math.abs(turn));
      g.fillStyle = turn > 0 ? q.c : q.c3;
      g.beginPath();
      g.moveTo(-s, 0.25 * s);
      g.bezierCurveTo(-0.7 * s, -0.95 * s, 0.6 * s, -s, s, 0.1 * s);
      g.bezierCurveTo(0.6 * s, -0.2 * s, 0.25 * s, 0.5 * s, -0.1 * s, 0.2 * s);
      g.bezierCurveTo(-0.4 * s, -0.05 * s, -0.7 * s, 0.1 * s, -s, 0.25 * s);
      g.fill();
      g.strokeStyle = q.c2;
      g.lineWidth = s * 0.09;
      g.beginPath();
      g.moveTo(-0.75 * s, -0.2 * s);
      g.quadraticCurveTo(-0.1 * s, -0.95 * s, 0.7 * s, -0.28 * s);
      g.stroke();
    },
    paper(q, f) {
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      g.fillStyle = q.c;
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.scale(1, Math.cos((q.age / 1000) * q.sp + q.a));
      g.fillRect(-q.s, -q.s * 0.6, q.s * 2, q.s * 1.2);
    },
    flake(q, f) {
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      g.strokeStyle = "#ffffff";
      g.translate(q.x, q.y);
      g.rotate((q.age / 1000) * q.va * 0.4);
      snowflake(g, 0, 0, q.s * 1.9);
    },
    // A four-pointed glint that swells and goes.
    glint(q, f) {
      const r = q.s * Math.sin(Math.PI * Math.min(1, f * 1.15));
      if (r <= 0) return;
      g.translate(q.x, q.y);
      g.rotate(q.a);
      g.fillStyle = q.c;
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        g.rotate(TAU / 4);
        g.moveTo(0, -r);
        g.quadraticCurveTo(r * 0.09, -r * 0.09, r, 0);
        g.quadraticCurveTo(r * 0.09, r * 0.09, 0, 0);
        g.quadraticCurveTo(-r * 0.09, -r * 0.09, 0, -r);
      }
      g.fill();
    },
    puff(q, f) {
      g.globalAlpha = (1 - f) * 0.5;
      const s = q.s * (0.5 + 1.4 * easeOut(f));
      g.drawImage(puff.cv, q.x - s, q.y - s, s * 2, s * 2);
    },
  };
  return {
    add: (o) => bits.push({ age: 0, ...o }),
    step(dt) {
      const s = dt / 1000;
      bits = bits.filter((q) => (q.age += dt) < q.life);
      for (const q of bits) {
        if (q.vx !== undefined) {
          const e = Math.exp(-(q.drag ?? 3.4) * s);
          q.vx *= e;
          q.vy = q.vy * e + (q.fall ?? H * 0.95) * s;
          q.x += q.vx * s;
          q.y += q.vy * s;
        }
        g.save();
        DRAW[q.k](q, q.age / q.life);
        g.restore();
      }
    },
  };
}
