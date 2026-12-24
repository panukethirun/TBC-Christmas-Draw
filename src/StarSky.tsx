import { useEffect, useRef } from "react";
import { randomFrom } from "./DrawScene";

/* The still part of the stage's night: a thousand stars and the Milky Way,
   painted once on a canvas and again only when the stage changes size. The
   canvas is see-through, so the theme's sky shows behind it and one painting
   serves day, night and snow. */

/* The Milky Way rises from the lower left to the upper right. All places are
   fractions of the stage; `across` is how far a point is off the band's
   middle, measured in the band's own width. */
const bandLine = (x: number) => 0.93 - 0.92 * x + 0.1 * Math.sin(x * 3.6);
const across = (x: number, y: number) =>
  (y - bandLine(x)) / (0.17 + 0.07 * Math.sin(x * 4.2 + 0.6));

/** Smooth noise, 0 to 1, summed over ever finer layers. */
function cloudNoise(seed: string) {
  const rnd = randomFrom(seed);
  const grid = Float32Array.from({ length: 4096 }, rnd);
  const at = (x: number, y: number) => grid[((y & 63) << 6) | (x & 63)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const one = (x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const u = ease(x - x0);
    const v = ease(y - y0);
    const top = at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u;
    const low = at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u;
    return top * (1 - v) + low * v;
  };
  return (x: number, y: number) => {
    let sum = 0;
    let size = 0.5;
    for (let i = 0; i < 5; i++) {
      sum += one(x, y) * size;
      x = x * 2.03 + 11.7;
      y = y * 2.03 + 5.3;
      size /= 2;
    }
    return sum / 0.97;
  };
}

/* Painted small and enlarged: a glow has no edges to lose. */
const CLOUD_W = 384;
const CLOUD_H = 173;
function paintClouds() {
  const small = document.createElement("canvas");
  small.width = CLOUD_W;
  small.height = CLOUD_H;
  const g = small.getContext("2d");
  if (!g) return null;
  const image = g.createImageData(CLOUD_W, CLOUD_H);
  const glow = cloudNoise("glow");
  const dust = cloudNoise("dust");
  const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  for (let py = 0, i = 0; py < CLOUD_H; py++)
    for (let px = 0; px < CLOUD_W; px++, i += 4) {
      const x = px / CLOUD_W;
      const y = py / CLOUD_H;
      const d = across(x, y);
      const body = Math.exp(-d * d * 1.5);
      const core = Math.exp(-d * d * 7);
      const n = glow(x * 9, y * 4);
      // Dark lanes of dust wander along the middle of the band.
      const lane =
        smooth(0.47, 0.66, dust(x * 11 + 3, y * 5.5)) *
        Math.exp(-((d + 0.12) ** 2) * 5);
      const light =
        body * (0.16 + 0.95 * smooth(0.3, 0.78, n)) * (1 - 0.8 * lane) +
        core * 0.16 * (1 - lane);
      // Cool at the rims, a little warm along the core.
      const warm = core * smooth(0.35, 0.7, n);
      image.data[i] = 168 + 66 * warm;
      image.data[i + 1] = 190 + 24 * warm;
      image.data[i + 2] = 224 - 26 * warm;
      // Fainter in the middle, where the number comes.
      const middle = Math.exp(-(((x - 0.5) / 0.24) ** 2) - ((y - 0.5) / 0.3) ** 2);
      image.data[i + 3] = Math.min(255, 122 * light * (1 - 0.42 * middle));
    }
  g.putImageData(image, 0, 0);
  return small;
}

const starTints = ["#ffffff", "#dfe8ff", "#c9d8ff", "#fff0d2", "#ffe2b4"];

function paintStars(g: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = randomFrom("stars");
  // A star keeps its place at any size; a small stage has fewer of them.
  const scale = Math.max(0.6, Math.min(1.7, Math.sqrt(w * h) / 1050));
  const count = Math.round(1900 * Math.min(1, scale));
  for (let i = 0; i < count; i++) {
    const x = rnd();
    let y = rnd();
    const pull = rnd();
    // Two stars in five are drawn in towards the Milky Way.
    if (pull < 0.42) y = bandLine(x) + (rnd() + rnd() - 1) * 0.3;
    const size = rnd() ** 7;
    const tint = starTints[Math.floor(rnd() * starTints.length)];
    const shine = 0.22 + rnd() * 0.4 + size * 0.5;
    const quiet = Math.hypot((x - 0.5) / 0.3, (y - 0.52) / 0.26);
    const r = (0.42 + size * 1.25) * scale;
    g.globalAlpha =
      Math.min(1, shine) * (quiet < 1 ? 0.5 + 0.5 * quiet ** 2 : 1);
    g.fillStyle = tint;
    g.beginPath();
    g.arc(x * w, y * h, r, 0, Math.PI * 2);
    g.fill();
    if (size > 0.35) {
      const halo = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * 6);
      halo.addColorStop(0, `${tint}66`);
      halo.addColorStop(0.35, `${tint}1c`);
      halo.addColorStop(1, `${tint}00`);
      g.fillStyle = halo;
      g.beginPath();
      g.arc(x * w, y * h, r * 6, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}

let clouds: HTMLCanvasElement | null = null;

export function StarSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    let timer = 0;
    const paint = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h || (canvas.width === w && canvas.height === h)) return;
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext("2d");
      if (!g) return;
      clouds ??= paintClouds();
      g.imageSmoothingQuality = "high";
      if (clouds) g.drawImage(clouds, 0, 0, w, h);
      g.scale(ratio, ratio);
      paintStars(g, w / ratio, h / ratio);
    };
    paint();
    // While a window is being dragged the old painting is stretched instead.
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(paint, 160);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
  return <canvas ref={ref} className="stage-sky" />;
}
