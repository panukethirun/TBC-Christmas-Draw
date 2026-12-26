// The light of the stage lights (stageLights.js). A picture is drawn in full light and then
// multiplied with a small picture of where light falls (newDark); the beams themselves, in the haze
// of the hall, and the glow of the lamps are added on top. And the paper that comes down.
import { clamp, rnd, sheet, TAU } from "../paintKit.js";
import { smooth } from "./kit.js";

export const WARM = "255,240,218";

/* ---------- beams ---------- */

const LONG = 640,
  WIDE = 256;
let ray = null;
const tinted = new Map();
/** A cone of light in haze: from the left edge, widening to the full height at the right. */
function cone() {
  if (ray) return ray;
  ray = sheet(LONG, WIDE, 1);
  const d = ray.g.createImageData(LONG, WIDE),
    // Streaks along it, where the haze is thicker.
    streaks = Array.from({ length: 9 }, () => [rnd(-1, 1), rnd(0.03, 0.12), rnd(-0.16, 0.22)]);
  for (let x = 0; x < LONG; x++) {
    const u = x / LONG,
      half = 0.055 + 0.945 * u;
    for (let y = 0; y < WIDE; y++) {
      const v = ((y + 0.5) / WIDE) * 2 - 1,
        q = v / half;
      if (Math.abs(q) >= 1) continue;
      let a = smooth(clamp((1 - Math.abs(q)) / 0.5, 0, 1));
      let more = 1;
      for (const [at, w, o] of streaks) more += o * Math.exp(-(((q - at) / w) ** 2));
      a *= more * (0.1 + 0.9 * (1 - u) ** 1.7) * (1 - smooth(clamp((u - 0.78) / 0.22, 0, 1)));
      const i = (y * LONG + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      d.data[i + 3] = clamp(a, 0, 1) * 255;
    }
  }
  ray.g.putImageData(d, 0, 0);
  return ray;
}
function coneOf(rgb) {
  let s = tinted.get(rgb);
  if (s) return s;
  if (tinted.size > 12) tinted.clear();
  s = sheet(LONG, WIDE, 1);
  s.g.drawImage(cone().cv, 0, 0);
  s.g.globalCompositeOperation = "source-in";
  s.g.fillStyle = `rgb(${rgb})`;
  s.g.fillRect(0, 0, LONG, WIDE);
  tinted.set(rgb, s);
  return s;
}
/** A beam from x0, y0 to x1, y1, where it is 2r wide. */
export function beam(g, x0, y0, x1, y1, r, o = 1, rgb = WARM) {
  if (o <= 0.004) return;
  const l = Math.hypot(x1 - x0, y1 - y0) * 1.12;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = Math.min(1, o);
  g.translate(x0, y0);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  g.drawImage(coneOf(rgb).cv, 0, -r, l, r * 2);
  g.restore();
}

const glows = new Map(),
  GLOW = 512;
/** The glow of a lamp and the rays of its glare as one picture: lines drawn on the stage itself
    every frame would cost far more than all of its pictures. */
function glowOf(rgb, rays) {
  const key = `${rgb}|${rays}`;
  let s = glows.get(key);
  if (s) return s;
  if (glows.size > 24) glows.clear();
  s = sheet(GLOW, GLOW, 1);
  const { g } = s,
    m = GLOW / 2,
    r = m / Math.max(1, rays);
  g.translate(m, m);
  g.globalCompositeOperation = "lighter";
  const c = g.createRadialGradient(0, 0, 0, 0, 0, r);
  c.addColorStop(0, "rgba(255,255,255,1)");
  c.addColorStop(0.1, `rgba(${rgb},.9)`);
  c.addColorStop(0.28, `rgba(${rgb},.32)`);
  c.addColorStop(0.6, `rgba(${rgb},.08)`);
  c.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = c;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.fillStyle = `rgba(${rgb},.55)`;
  for (let i = 0; rays && i < 6; i++) {
    g.rotate(TAU / 6);
    const l = r * rays * (i % 3 ? 0.62 : 1);
    g.beginPath();
    g.moveTo(0, -l);
    g.quadraticCurveTo(r * 0.02, -r * 0.05, r * 0.05, 0);
    g.quadraticCurveTo(r * 0.02, r * 0.05, 0, l);
    g.quadraticCurveTo(-r * 0.02, r * 0.05, -r * 0.05, 0);
    g.quadraticCurveTo(-r * 0.02, -r * 0.05, 0, -l);
    g.fill();
  }
  glows.set(key, s);
  return s;
}
/** A lamp seen from the front. rays: how long the rays of its glare are, in r. */
export function glare(g, x, y, r, o = 1, rgb = WARM, rays = 0) {
  if (o <= 0.004 || r <= 0) return;
  const R = r * Math.max(1, rays);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = Math.min(1, o);
  g.drawImage(glowOf(rgb, rays).cv, x - R, y - R, R * 2, R * 2);
  g.restore();
}

/** A browser puts off painting a canvas until it is first shown: these are to be ready before. */
export function ready(...pics) {
  const { g } = sheet(4, 4, 1);
  for (const { cv } of pics) g.drawImage(cv, 0, 0, 4, 4);
  g.getImageData(0, 0, 1, 1);
}
/** Paints the light the scene begins with, so that nothing halts when the first lamp goes on. */
export function warmUp() {
  const { g } = sheet(8, 8, 1);
  for (const rgb of [WARM, "255,214,176"]) {
    beam(g, 0, 0, 8, 8, 4, 1, rgb);
    for (const rays of [0, 1, 1.1, 1.3, 1.5, 1.7]) glare(g, 4, 4, 4, 1, rgb, rays);
  }
  for (const c of PAPER) g.drawImage(curlsOf(c).cv, 0, 0, 8, 8);
}

/* ---------- where light falls ---------- */

/**
 * The dark over a picture. begin(rgb, place) fills it with the light there is everywhere; pool()
 * adds light at x, y; over(g) lays it on the picture.
 */
export function newDark(W, H) {
  const q = Math.min(1, 420 / W),
    { cv, g } = sheet(W, H, q);
  return {
    cv,
    /** place(g, q): puts the canvas into the space of the picture. */
    begin(rgb, place) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.fillStyle = `rgb(${rgb.map((v) => Math.round(clamp(v, 0, 255))).join()})`;
      g.fillRect(0, 0, cv.width, cv.height);
      place(g, q);
      g.globalCompositeOperation = "lighter";
    },
    pool(x, y, rx, ry, o = 1, rgb = WARM, hard = 0.62) {
      if (o <= 0.004 || rx <= 0) return;
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      const c = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      c.addColorStop(0, `rgba(${rgb},${o})`);
      c.addColorStop(hard, `rgba(${rgb},${o * 0.82})`);
      c.addColorStop((1 + hard) / 2, `rgba(${rgb},${o * 0.28})`);
      c.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = c;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    },
    over(to) {
      to.save();
      to.setTransform(1, 0, 0, 1, 0, 0);
      to.globalCompositeOperation = "multiply";
      to.imageSmoothingEnabled = true;
      to.imageSmoothingQuality = "high";
      to.drawImage(cv, 0, 0, to.canvas.width, to.canvas.height);
      to.restore();
    },
  };
}

/* ---------- paper ---------- */

/** Pieces of paper and streamers, in the space of the picture. Nothing in the colours of the
    wristbands before they are told. */
export const PAPER = ["#fff8ec", "#e9dcc6", "#c23a4a", "#3f8a70", "#d79aa8", "#9fc3dc", "#ffffff"];
const curls = new Map(),
  CURLS = 20,
  [CURL_W, CURL_H, CURL_K] = [30, 94, 2];
/** A streamer in every stage of its wave, side by side. */
function curlsOf(c) {
  let s = curls.get(c);
  if (s) return s;
  if (curls.size > 24) curls.clear();
  s = sheet(CURL_W * CURLS, CURL_H, CURL_K);
  const { g } = s;
  g.strokeStyle = c;
  g.lineWidth = 4.4;
  g.lineCap = g.lineJoin = "round";
  for (let n = 0; n < CURLS; n++) {
    g.beginPath();
    for (let i = 0; i <= 14; i += 0.5) g.lineTo((n + 0.5) * CURL_W + Math.sin(i * 0.9 + (n / CURLS) * TAU) * 10.4, 5 + i * 6);
    g.stroke();
  }
  curls.set(c, s);
  return s;
}

export function newPaper() {
  let bits = [];
  return {
    get many() {
      return bits.length;
    },
    /** One of them falls from x, y, or is shot from there with vx, vy (in a second). */
    add(x, y, vx, vy, colours = PAPER, size = 1) {
      const long = Math.random() < 0.09;
      bits.push({
        x,
        y,
        vx,
        vy,
        long,
        c: colours[Math.floor(Math.random() * colours.length)],
        w: rnd(4.5, 8.5) * size,
        h: rnd(7, 13) * size,
        a: rnd(0, TAU),
        va: rnd(-3, 3),
        f: rnd(0, TAU),
        vf: rnd(5, 11),
        fall: rnd(62, 118) * (long ? 0.8 : 1),
        sway: rnd(14, 46),
        age: 0,
      });
    },
    step(g, sec, floor, o = 1) {
      bits = bits.filter((b) => b.y < floor + 60 && b.age < 16);
      for (const b of bits) {
        b.age += sec;
        const e = Math.exp(-2.3 * sec);
        b.vx *= e;
        b.vy = b.fall + (b.vy - b.fall) * e;
        b.f += b.vf * sec;
        b.a += b.va * sec;
        b.x += (b.vx + Math.sin(b.f * 0.45) * b.sway) * sec;
        b.y += b.vy * sec;
        if (o <= 0) continue;
        g.save();
        g.globalAlpha = o * Math.min(1, b.age * 8);
        g.translate(b.x, b.y);
        if (b.long) {
          g.rotate(Math.sin(b.f * 0.2) * 0.5);
          const q = b.w / 8,
            i = Math.floor((((b.f * 0.5) / TAU) % 1) * CURLS);
          g.drawImage(curlsOf(b.c).cv, i * CURL_W * CURL_K, 0, CURL_W * CURL_K, CURL_H * CURL_K, (-CURL_W / 2) * q, -4 * q, CURL_W * q, CURL_H * q);
        } else {
          g.rotate(b.a);
          const t = Math.cos(b.f);
          g.scale(1, t);
          g.fillStyle = b.c;
          g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
          // It catches the light as it turns.
          if (t > 0.72) {
            g.globalAlpha *= (t - 0.72) * 2.4;
            g.fillStyle = "#ffffff";
            g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
          }
        }
        g.restore();
      }
    },
  };
}
