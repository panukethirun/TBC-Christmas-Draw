import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { awardBand, bandPalette, numberLabel } from "../domain";
import type { Award, DrawState } from "../domain";
import {
  ANIMATIONS,
  celebrate,
  celebrationFor,
  colorEffectFor,
  colorize,
  playDraw,
  stopCelebration,
  stopColor,
  stopDraw,
  supportsDrawShow,
  takeHandoff,
} from "./engine";
import { animationForAward } from "./sequence";
import "./drawShow.css";

// Each phase stays within 2 s: the draw animation, then the colour change, then the celebration.
const MAX_DRAW_MS = 2000;
// Shorter draw settings still get a readable animation; the screen reveals slightly later.
const MIN_DRAW_MS = 1200;
// Long enough for the result card to finish gliding into place before the colour change.
const REVEAL_PAUSE_MS = 700;
// Colour effects take 0.5–1.3 s; past this the band colour is shown without waiting.
const COLOR_LIMIT_MS = 2500;
// The result card takes the animation's place, then glides to the centre.
const HANDOFF_MS = 650;

/**
 * wait: the draw setting is longer than 2 s, so the number ticker runs first.
 * draw: the draw animation. reveal: the number in a neutral card.
 * color: the card changes to the band colour. done: band colour and celebration.
 */
export type DrawShowPhase = "wait" | "draw" | "reveal" | "color" | "done";
export interface DrawShow {
  award: Award;
  index: number;
  phase: DrawShowPhase;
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
    card?.style.removeProperty("font-size");
    card?.style.removeProperty("border-radius");
  };

  const advance = (id: string, from: DrawShowPhase, phase: DrawShowPhase) =>
    setShow((s) =>
      s && s.award.id === id && s.phase === from ? { ...s, phase } : s,
    );

  // Start a show for each new pending award. It is not cancelled when the award is
  // finalized mid-animation, only by the next award or by leaving the screen.
  useEffect(() => {
    if (!enabled || !pending || active.current?.id === pending.award.id) return;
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
    setShow({ award, index, phase: startIn > 0 ? "wait" : "draw" });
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

  // The result card starts where the animation shows the final number, at its size, and
  // cross-fades with it before gliding to its place: one number, no jump or pop.
  useLayoutEffect(() => {
    if (phase !== "reveal") return;
    const card = cardRef.current;
    const host = fxRef.current;
    if (!card) return;
    const handoff = takeHandoff();
    // Replace the CSS pop-in, which would start the card from the centre again.
    card.style.animation = "none";
    // "Congratulations!" waits for the animation to clear rather than overlap it.
    card.previousElementSibling?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 300,
      delay: HANDOFF_MS * 0.5,
      fill: "backwards",
    });
    const to = card.getBoundingClientRect();
    const from = handoff?.exact ? handoff.rect : null;
    if (!handoff?.exact) {
      // The animation ran out of time and may still show rolling digits: hide it now.
      host?.firstElementChild?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 80,
        fill: "forwards",
      });
    }
    if (!from || !to.height) {
      card.animate(
        [
          { transform: "scale(.94)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
      return;
    }
    const scale = from.height / to.height;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const start = `translate(${dx}px, ${dy}px) scale(${scale})`;
    card.animate(
      [
        { transform: start, opacity: 0 },
        {
          transform: start,
          opacity: 1,
          offset: 0.22,
          easing: "cubic-bezier(.3,.7,.2,1)",
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: HANDOFF_MS },
    );
    for (const e of handoff!.fade)
      e.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: HANDOFF_MS * 0.22,
        fill: "forwards",
      });
  }, [phase, id]);

  // Fade the animation away, then show the number in a neutral card.
  useEffect(() => {
    if (phase !== "reveal" || !id) return;
    const host = fxRef.current;
    host?.classList.add("fade-out");
    const clear = window.setTimeout(() => {
      if (!host) return;
      host.innerHTML = "";
      host.classList.remove("fade-out");
    }, 400);
    const next = window.setTimeout(
      () => advance(id, "reveal", "color"),
      REVEAL_PAUSE_MS,
    );
    return () => {
      window.clearTimeout(clear);
      window.clearTimeout(next);
    };
  }, [phase, id]);

  // Change the neutral card to the band colour with the effect matched to the animation.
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
    // colour anyway rather than leave the number on the neutral card.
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
