import { useEffect, useRef } from "react";
import "./performance-aurora.css";

/* The northern lights behind the fireworks of "Celebration", so the sky is never empty
   between two of them. Curtains of light, bright at the hem and fading upwards, that fold
   and drift. They hang low at the sides and high in the middle, clear of the song's name.
   Painted small and enlarged, as light has no edges to lose. The colours come from the
   theme (--aurora-hem, --aurora-top) and pass into each other with the sky. */

const W = 480;
const H = 200;
const STEP = 1.5;
const curtains = [
  { hem: 0.66, arch: 0.12, tall: 0.62, speed: 0.1, seed: 0, light: 0.75 },
  { hem: 0.86, arch: 0.28, tall: 0.7, speed: -0.075, seed: 4.1, light: 1 },
];

/** One ray of a curtain, from its top (0) to its hem (64). */
function paintRay(ray: HTMLCanvasElement, hem: string, top: string) {
  const g = ray.getContext("2d");
  if (!g) return;
  g.globalCompositeOperation = "copy";
  const q = g.createLinearGradient(0, 0, 0, 64);
  // Clear, but of the same colour: plain "transparent" is black and leaves a dark rim.
  q.addColorStop(0, `color-mix(in srgb, ${top} 1%, transparent)`);
  q.addColorStop(0.34, top);
  q.addColorStop(0.56, hem);
  // A soft hem: a hard one looks like hills against the light.
  q.addColorStop(0.74, `color-mix(in srgb, ${hem} 48%, transparent)`);
  q.addColorStop(0.89, `color-mix(in srgb, ${hem} 11%, transparent)`);
  q.addColorStop(1, `color-mix(in srgb, ${hem} 1%, transparent)`);
  g.fillStyle = q;
  g.fillRect(0, 0, 1, 64);
}

export function PerformanceAurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const stage = canvas.closest<HTMLElement>(".performance-stage");
    const ray = document.createElement("canvas");
    ray.width = 1;
    ray.height = 64;
    let colours = "";
    let loud = 0.3;
    const draw = (t: number) => {
      const style = getComputedStyle(canvas);
      const hem = style.getPropertyValue("--aurora-hem").trim() || "#f3d690";
      const top = style.getPropertyValue("--aurora-top").trim() || "#4f9c7c";
      if (colours !== hem + top) {
        colours = hem + top;
        paintRay(ray, hem, top);
      }
      const level = Number(stage?.style.getPropertyValue("--level") || 0.3);
      loud += (level - loud) * 0.05;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      for (const c of curtains) {
        const p = t * c.speed + c.seed;
        for (let x = -30; x < W + 30; x += STEP) {
          const u = x / W;
          // Where the curtain folds back on itself, its light gathers.
          const at =
            x + 9 * Math.sin(u * 13 + p * 5) + 7 * Math.sin(u * 31 - p * 8);
          const middle = Math.exp(-(((u - 0.5) / 0.27) ** 2));
          const hem =
            c.hem -
            c.arch * middle +
            0.085 * Math.sin(u * 8 + p * 4) +
            0.045 * Math.sin(u * 21 - p * 7);
          const folds =
            0.5 +
            0.3 * Math.sin(u * 23 + p * 6) +
            0.2 * Math.sin(u * 57 - p * 11);
          // Broken into lengths that come and go, never one line across the sky.
          const patches =
            Math.max(0, 0.5 + 0.62 * Math.sin(u * 8.5 - p * 3 + c.seed)) **
              1.4 *
            (1 - 0.45 * middle);
          const tall = c.tall * (0.72 + 0.28 * folds) * (1 - 0.35 * middle);
          g.globalAlpha =
            c.light * (0.07 + 0.27 * folds) * patches * (0.7 + loud * 0.6);
          g.drawImage(ray, at, (hem - tall) * H, STEP * 2, tall * H);
        }
      }
    };
    draw(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // Slow light: thirty pictures a second are plenty.
      if (now - last > 30) {
        last = now;
        draw(now / 1000);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <canvas
      ref={ref}
      className="perf-aurora"
      width={W}
      height={H}
      aria-hidden="true"
    />
  );
}
