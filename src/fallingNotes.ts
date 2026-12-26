import type { IntroNote } from "./lyrics/iAmACIntro";

/* The intro's notes coming down towards the keyboard, as in a rhythm game: every
   note is a bar in the lane of its own key, as long as the note is held, and it
   reaches the key at the moment the song plays it. The lanes run away from the
   viewer, closer together at the top, and only the lower part of them is seen.
   They go in behind the front of the piano, and are faint behind the song's name. */

/** Seconds a note is on its way from the top of the stage to its key. */
const LEAD = 4.5;
/** How large a bar at the top of the stage is, against one at the keys. */
const FAR = 0.55;
/** The notes come into sight here, down the stage, and are clear from NEAR on. */
const SIGHT = 0.4;
const NEAR = 0.74;
/** Notes from here up are the right hand. */
const MIDDLE = 60;
const LEFT = "240, 184, 84";
const RIGHT = "255, 224, 146";

const DEPTH = 1 / FAR - 1;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function fallingNotes(
  canvas: HTMLCanvasElement,
  front: HTMLElement,
  board: HTMLElement,
  keys: Map<number, HTMLElement>,
  notes: readonly IntroNote[],
) {
  // Tests have no canvas to draw on.
  const ctx = canvas.getContext?.("2d") ?? null;
  let W = 0;
  let H = 0;
  // The middle and half the width of each key, taken from the keys themselves.
  const lanes = new Map<number, { x: number; half: number }>();
  // Where the front of the piano begins, and where the lanes would meet, down the stage.
  let rail = 1;
  let horizon = 0;
  let empty = true;

  /* Where an element lies on the canvas before any tilt: the
     lanes end at the far edge of the keys, which the tilt leaves in place. */
  const place = (el: HTMLElement) => {
    let left = 0;
    let top = 0;
    for (
      let e: HTMLElement | null = el;
      e && e !== canvas.offsetParent;
      e = e.offsetParent as HTMLElement | null
    ) {
      left += e.offsetLeft;
      top += e.offsetTop;
    }
    return { left, top, width: el.offsetWidth };
  };

  const measure = () => {
    const wide = canvas.offsetWidth;
    const tall = canvas.offsetHeight;
    if (!wide || !tall) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1920 / wide, 2);
    W = canvas.width = Math.round(wide * ratio);
    H = canvas.height = Math.round(tall * ratio);
    rail = place(front).top / tall;
    horizon = -(rail * FAR) / (1 - FAR);
    // The keys begin a little lower, where the lanes are already wider apart.
    const narrow = (rail - horizon) / (place(board).top / tall - horizon);
    empty = true;
    for (const [, midi] of notes) {
      const el = keys.get(midi);
      if (!el) continue;
      const key = place(el);
      lanes.set(midi, {
        x: W / 2 + ((key.left + key.width / 2) / wide - 0.5) * W * narrow,
        half: (key.width / 2 / wide) * W * 0.8,
      });
    }
  };
  const observer =
    ctx && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(measure)
      : null;
  observer?.observe(canvas);

  /** How far a point `ahead` seconds from its key has shrunk, 1 at the key. */
  const scaleAt = (ahead: number) => 1 / (1 + (DEPTH * ahead) / LEAD);
  const yAt = (s: number) => (horizon + (rail - horizon) * s) * H;

  const draw = (t: number) => {
    if (!ctx || !W) return;
    if (!empty) ctx.clearRect(0, 0, W, H);
    empty = true;
    // The song starts with notes already close to the keys: let them come up softly.
    const enter = clamp(t / 0.35);
    if (!enter) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, rail * H);
    ctx.clip();
    for (const [at, midi, hold] of notes) {
      const from = at - t;
      const to = from + Math.max(0.09, hold - 0.03);
      const lane = lanes.get(midi);
      if (!lane || from > LEAD || to < 0) continue;
      const near = scaleAt(Math.max(0, from));
      const far = scaleAt(Math.min(LEAD, to));
      const y0 = yAt(near);
      if (y0 < SIGHT * H) continue;
      const y1 = yAt(far);
      empty = false;
      const x0 = W / 2 + (lane.x - W / 2) * near;
      const x1 = W / 2 + (lane.x - W / 2) * far;
      const bar = (grow: number, alpha: number) => {
        const a = (lane.half + grow) * near;
        const b = (lane.half + grow) * far;
        const low = y0 + grow;
        const high = y1 - grow;
        const r = Math.min((low - high) / 2, a * 0.35);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(x0, low);
        ctx.arcTo(x0 - a, low, x1 - b, high, r);
        ctx.arcTo(x1 - b, high, x1 + b, high, r);
        ctx.arcTo(x1 + b, high, x0 + a, low, r);
        ctx.arcTo(x0 + a, low, x0, low, r);
        ctx.fill();
      };
      const color = midi < MIDDLE ? LEFT : RIGHT;
      const ringing = from <= 0;
      ctx.fillStyle = `rgb(${color})`;
      for (const grow of [0.012, 0.008, 0.004]) bar(H * grow, enter * 0.05);
      // Brightest at the end that meets the key.
      const body = ctx.createLinearGradient(0, y0, 0, y1);
      body.addColorStop(0, `rgb(${color})`);
      body.addColorStop(1, `rgba(${color}, 0.4)`);
      ctx.fillStyle = body;
      bar(0, enter * (ringing ? 0.85 : 0.6));
      if (!ringing) continue;
      // The key answers with a small light where the bar runs into it.
      const r = H * 0.075;
      const y = rail * H;
      const light = ctx.createRadialGradient(lane.x, y, 0, lane.x, y, r);
      light.addColorStop(0, `rgba(${color}, 0.6)`);
      light.addColorStop(0.4, `rgba(${color}, 0.2)`);
      light.addColorStop(1, `rgba(${color}, 0)`);
      ctx.globalAlpha = enter * clamp(to / 0.12);
      ctx.fillStyle = light;
      ctx.fillRect(lane.x - r, y - r, r * 2, r);
    }
    // The further from the keys, the fainter, down to nothing.
    if (!empty) {
      const sight = ctx.createLinearGradient(0, SIGHT * H, 0, NEAR * H);
      sight.addColorStop(0, "rgba(0, 0, 0, 0)");
      sight.addColorStop(0.5, "rgba(0, 0, 0, 0.32)");
      sight.addColorStop(1, "rgb(0, 0, 0)");
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = sight;
      ctx.fillRect(0, 0, W, rail * H);
    }
    ctx.restore();
  };

  return { draw, stop: () => observer?.disconnect() };
}
