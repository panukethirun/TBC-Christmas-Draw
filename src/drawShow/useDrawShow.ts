import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { awardBand, bandPalette, numberLabel } from "../domain";
import type { Award, DrawState } from "../domain";
import {
  ANIMATIONS,
  celebrate,
  celebrationFor,
  colorEffectFor,
  colorize,
  digitsRect,
  endingFor,
  playDraw,
  stopCelebration,
  stopColor,
  stopDraw,
  supportsDrawShow,
  takeHandoff,
} from "./engine";
import type { NumberLook } from "./engine";
import { carryRing, dropRing } from "./sparkCard";
import { animationForAward } from "./sequence";
import "./drawShow.css";

// Each phase stays within 2 s: the draw animation, then the colour change, then the celebration.
export const MAX_DRAW_MS = 2000;
// Shorter draw settings still get a readable animation; the screen reveals slightly later.
const MIN_DRAW_MS = 1200;
// Colour effects take 0.5–1.3 s; past this the band colour is shown without waiting.
const COLOR_LIMIT_MS = 2500;
// The number zooms to the centre, past its size (PEAK) and back, then holds a moment
// on its own before the colour effect forms the card around it.
const ZOOM_MS = 1000;
const PEAK = 1.22;
// With a ring round it the number has less room to grow past its size.
const CARRY_PEAK = 1.08;
const REVEAL_MS = 1400;

/**
 * wait: the draw setting is longer than 2 s, so the number ticker runs first.
 * draw: the draw animation. reveal: the number zooms to the centre, bare, with no card.
 * color: the card forms around the number in the band colour. done: band colour and celebration.
 */
export type DrawShowPhase = "wait" | "draw" | "reveal" | "color" | "done";
export interface DrawShow {
  award: Award;
  index: number;
  phase: DrawShowPhase;
}

// The zoomed number keeps the look it had in the scene (ink, shadow, the paper or tile
// behind it) until the colour effect forms the card; see .winning-number.is-bare.
const LOOK_VARS: [keyof NumberLook, string][] = [
  ["color", "--look-color"],
  ["textShadow", "--look-text-shadow"],
  ["bgColor", "--look-bg-color"],
  ["bgImage", "--look-bg-image"],
  ["bgSize", "--look-bg-size"],
  ["bgPosition", "--look-bg-position"],
  ["bgRepeat", "--look-bg-repeat"],
];
function applyLook(number: HTMLElement, look: NumberLook | null | undefined) {
  for (const [key, name] of LOOK_VARS) {
    const value = look?.[key];
    if (value) number.style.setProperty(name, value);
    else number.style.removeProperty(name);
  }
  // A number on a backing is a piece of that paper or tile: it casts the card's shadow.
  if (look?.bgColor || look?.bgImage)
    number.style.setProperty("--look-box-shadow", "0 12px 28px #061f1a4d");
  else number.style.removeProperty("--look-box-shadow");
}

const reducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useDrawShow(state: DrawState, enabled: boolean) {
  const fxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [show, setShow] = useState<DrawShow | null>(null);
  const active = useRef<{ id: string; cancel: () => void } | null>(null);
  const pending = state.pending;
  const maxNumber = Math.max(state.counts.red, state.counts.blue, 1);

  // Wipe everything the previous show left: its animation, colour layers and
  // celebration. Draws started in quick succession must not stack up on screen.
  const clearStage = () => {
    stopDraw();
    stopColor();
    stopCelebration();
    const host = fxRef.current;
    host?.replaceChildren();
    host?.classList.remove("fade-out");
    const card = cardRef.current;
    card?.querySelectorAll(".cl, .cx").forEach((e) => e.remove());
    if (card) dropRing(card);
    card?.style.removeProperty("font-size");
    card?.style.removeProperty("border-radius");
    card?.style.removeProperty("transform-origin");
  };

  const advance = (id: string, from: DrawShowPhase, phase: DrawShowPhase) =>
    setShow((s) =>
      s && s.award.id === id && s.phase === from ? { ...s, phase } : s,
    );

  // Start a show for each new pending award. It is not cancelled when the award is
  // finalized mid-animation, only by the next award or by leaving the screen.
  useEffect(() => {
    if (!enabled || !pending || active.current?.id === pending.award.id) return;
    // A group draw plays its own show (useGroupShow): end this one and leave the stage.
    if (pending.group) {
      active.current?.cancel();
      active.current = null;
      clearStage();
      setShow(null);
      return;
    }
    if (reducedMotion() || !supportsDrawShow()) return;
    const { award, revealAt } = pending;
    const remainingMs = revealAt - Date.now();
    if (remainingMs < -MAX_DRAW_MS) return;
    active.current?.cancel();
    const durationMs = Math.min(
      MAX_DRAW_MS,
      Math.max(MIN_DRAW_MS, remainingMs),
    );
    const startIn = Math.max(0, remainingMs - durationMs);
    // Admin picks the animation when the draw starts, so the preview and the
    // Presentation play the same one; an older save without it picks its own.
    const index =
      pending.animation !== undefined && pending.animation < ANIMATIONS.length
        ? pending.animation
        : animationForAward(award.id, ANIMATIONS.length);
    let cancelled = false;
    clearStage();
    setShow({
      award,
      index,
      phase: startIn > 0 ? "wait" : "draw",
    });
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      advance(award.id, "wait", "draw");
      const host = fxRef.current;
      if (!host) return advance(award.id, "draw", "reveal");
      void playDraw(host, {
        index,
        text: numberLabel(award.number),
        durationMs,
        maxNumber,
      }).then(() => {
        if (!cancelled) advance(award.id, "draw", "reveal");
      });
    }, startIn);
    active.current = {
      id: award.id,
      cancel: () => {
        cancelled = true;
        window.clearTimeout(timer);
        stopDraw();
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, pending?.award.id]);

  useEffect(
    () => () => {
      active.current?.cancel();
      active.current = null;
      stopCelebration();
    },
    [],
  );

  const phase = show?.phase;
  const id = show?.award.id;
  const ending = show ? endingFor(ANIMATIONS[show.index].id) : "push";

  // The draw ends by bringing its number to the centre, large and on its own, the way its
  // scene suggests (see ENDING in engine.js). The result card shows the bare number and
  // moves in step with the number in the scene, so the two stay one number throughout.
  useLayoutEffect(() => {
    if (phase !== "reveal") return;
    const card = cardRef.current;
    const scene = fxRef.current?.firstElementChild as HTMLElement | null;
    if (!card) return;
    const handoff = takeHandoff();
    // Replace the CSS pop-in, which would start the card from the centre again.
    card.style.animation = "none";
    // Digits to digits: the result card's number lines up with the number in the scene.
    const number = card.querySelector<HTMLElement>(".winning-number");
    if (number) applyLook(number, handoff?.look);
    const to = number ? digitsRect(number) : card.getBoundingClientRect();
    const cb = card.getBoundingClientRect();
    card.style.transformOrigin = `${to.left + to.width / 2 - cb.left}px ${to.top + to.height / 2 - cb.top}px`;
    const from = handoff?.exact ? handoff.rect : null;
    if (!from || !from.height || !to.height || !scene) {
      // The animation ran out of time and may still show rolling digits: hide it now.
      scene?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 120,
        fill: "forwards",
      });
      card.animate(
        [
          { transform: "scale(.5)", opacity: 0 },
          { transform: `scale(${PEAK})`, opacity: 1, offset: 0.6 },
          { transform: "none", opacity: 1 },
        ],
        { duration: ZOOM_MS, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
      return;
    }
    // Width and height match separately, so digits spread across tiles, candles or
    // stockings land on the bare number's digits rather than doubling beside them. A
    // scene far from the number's shape scales evenly instead of being squashed.
    const sy = to.height / from.height;
    const fit = to.width / from.width / sy;
    const sx = fit > 0.55 && fit < 1.8 ? sy * fit : sy;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const fade = (e: Element, at: number, until: number, fadeIn: boolean) =>
      e.animate(
        [
          { opacity: fadeIn ? 0 : 1 },
          { opacity: fadeIn ? 0 : 1, offset: at },
          { opacity: fadeIn ? 1 : 0, offset: until },
          { opacity: fadeIn ? 1 : 0 },
        ],
        { duration: ZOOM_MS, fill: "forwards" },
      );
    const timing = { duration: ZOOM_MS, fill: "forwards" as const };
    const ease = { offset: 0.62, easing: "cubic-bezier(.4,0,.3,1)" };

    if (ending === "carry" && number) {
      // The number comes to the centre with its ring of sparks still burning round it:
      // one lit on the card, where the scene's was, takes over as the dark lifts.
      const stage = scene.getBoundingClientRect();
      const y = to.top + to.height / 2;
      carryRing(card, number, {
        from: handoff!.ring * sy,
        maxRy: Math.min(y - stage.top, stage.bottom - y) * 0.92,
      });
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy})`,
            easing: "cubic-bezier(.4,0,.2,1)",
          },
          { transform: `scale(${CARRY_PEAK})`, ...ease },
          { transform: "none" },
        ],
        { duration: ZOOM_MS },
      );
      for (const e of [...handoff!.fade, ...scene.querySelectorAll("canvas")])
        e.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 140,
          fill: "forwards",
        });
      scene.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ZOOM_MS * 0.9,
        easing: "ease-in",
        fill: "forwards",
      });
      return;
    }

    if (ending === "lift") {
      // The number rises out of the scene and comes to the centre; the scene sinks away.
      const start = `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy})`;
      card.animate(
        [
          { transform: start, opacity: 0 },
          {
            transform: start,
            opacity: 1,
            offset: 0.1,
            easing: "cubic-bezier(.3,.7,.2,1)",
          },
          { transform: `translateY(-6%) scale(${PEAK})`, opacity: 1, ...ease },
          { transform: "none", opacity: 1 },
        ],
        { duration: ZOOM_MS },
      );
      for (const e of handoff!.fade)
        e.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: ZOOM_MS * 0.1,
          fill: "forwards",
        });
      scene.animate(
        [
          { transform: "none", opacity: 1, filter: "none" },
          {
            transform: "translateY(7%) scale(.9)",
            opacity: 0,
            filter: "blur(4px)",
          },
        ],
        { duration: ZOOM_MS * 0.7, easing: "ease-in", fill: "forwards" },
      );
      return;
    }

    // The camera moves in on the number: the scene grows around it while the result
    // card follows the same path, then the scene gives way to the bare number.
    const sb = scene.getBoundingClientRect();
    scene.style.transformOrigin = `${from.left + from.width / 2 - sb.left}px ${from.top + from.height / 2 - sb.top}px`;
    // Every keyframe lists the same functions in the same order, so scene and card
    // interpolate alike and stay on top of each other. The camera moves straight in,
    // never turning.
    const move = (x: number, y: number, kx: number, ky: number) =>
      `translate(${x}px, ${y}px) scale(${kx}, ${ky})`;
    scene.animate(
      [
        { transform: move(0, 0, 1, 1) },
        { transform: move(dx, dy, sx * PEAK, sy * PEAK), ...ease },
        { transform: move(dx, dy, sx, sy) },
      ],
      timing,
    );
    card.animate(
      [
        { transform: move(-dx, -dy, 1 / sx, 1 / sy) },
        { transform: move(0, 0, PEAK, PEAK), ...ease },
        { transform: move(0, 0, 1, 1) },
      ],
      { duration: ZOOM_MS },
    );
    // The scene blurs as the camera moves, so where its digits are spaced differently
    // from the bare number (tiles, candles, stockings) they melt away rather than doubling.
    // Through glass or a doorway it also brightens, as if passing through.
    const through = ending === "through";
    scene.animate(
      [
        { filter: "none" },
        {
          filter: through ? "blur(10px) brightness(1.5)" : "blur(7px)",
          offset: through ? 0.55 : 0.5,
        },
        { filter: through ? "blur(10px) brightness(1.5)" : "blur(7px)" },
      ],
      timing,
    );
    fade(scene, through ? 0.2 : 0.25, through ? 0.55 : 0.6, false);
    fade(card, through ? 0.22 : 0.3, through ? 0.5 : 0.58, true);
  }, [phase, id, ending]);

  // Clear the animation once its number has reached the centre, then form the card.
  useEffect(() => {
    if (phase !== "reveal" || !id) return;
    const host = fxRef.current;
    const clear = window.setTimeout(() => {
      if (host) host.innerHTML = "";
    }, ZOOM_MS + 50);
    const next = window.setTimeout(
      () => advance(id, "reveal", "color"),
      REVEAL_MS,
    );
    return () => {
      window.clearTimeout(clear);
      window.clearTimeout(next);
    };
  }, [phase, id]);
  // Form the card around the bare number in the band colour with the effect matched to the animation.
  useEffect(() => {
    if (phase !== "color" || !show) return;
    const card = cardRef.current;
    const number = card?.querySelector<HTMLElement>(".winning-number");
    if (!card || !number) return advance(show.award.id, "color", "done");
    const cs = getComputedStyle(number);
    card.style.fontSize = cs.fontSize;
    card.style.borderRadius = cs.borderRadius;
    card.style.setProperty("--card-pad", cs.padding);
    let live = true;
    let limit = 0;
    // The colour change always ends: if an effect fails or overruns, show the band
    // colour anyway rather than leave the number without its card.
    void Promise.race([
      colorize(
        card,
        numberLabel(show.award.number),
        bandPalette[awardBand(show.award)].hex,
        colorEffectFor(ANIMATIONS[show.index].id),
      ).catch((e: unknown) => console.error(e)),
      new Promise((done) => {
        limit = window.setTimeout(done, COLOR_LIMIT_MS);
      }),
    ]).then(() => {
      window.clearTimeout(limit);
      if (!live) return;
      stopColor();
      advance(show.award.id, "color", "done");
    });
    return () => {
      live = false;
      window.clearTimeout(limit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, id]);

  // The card now carries the band colour itself: drop the colour layers and celebrate.
  useLayoutEffect(() => {
    if (phase !== "done" || !show) return;
    const card = cardRef.current;
    card?.querySelectorAll(".cl, .cx").forEach((e) => e.remove());
    const canvas = canvasRef.current;
    if (canvas)
      celebrate(
        canvas,
        card,
        celebrationFor(ANIMATIONS[show.index].id),
        bandPalette[awardBand(show.award)].hex,
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, id]);

  return { show, fxRef, cardRef, canvasRef };
}
