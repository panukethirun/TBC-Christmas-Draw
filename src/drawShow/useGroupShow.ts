import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  awardBand,
  bandPalette,
  GROUP_DRAW_MS,
  numberLabel,
  roundCount,
} from "../domain";
import type { Award, DrawState } from "../domain";
import {
  GROUP_ANIMATIONS,
  celebrateGroup,
  colorizeGroup,
  groupCelebrationFor,
  groupColorPlanFor,
  handoffGroup,
  playGroupDraw,
  stopGroup,
  supportsGroupShow,
} from "./groupEngine";
import { animationForAward, GROUP_ANIMATION_BAG_KEY } from "./sequence";
import "./groupShow.css";

// A group scene runs as long as its size is set to, longer than a single draw's 2 s cap:
// up to MAX_DRAW_MS, with rolling numbers before it when the setting is longer. A screen
// that opens late plays what is left of it, but never less than MIN_DRAW_MS.
const MAX_DRAW_MS = GROUP_DRAW_MS;
const MIN_DRAW_MS = 1200;
const COLOR_LIMIT_MS = 3000;
// The numbers rest in the row a moment before the colour forms the cards.
const SETTLE_MS = 350;

/**
 * wait: the draw setting is longer than MAX_DRAW_MS, so the numbers roll first.
 * draw: the group animation. reveal: its numbers fly into the result row, bare.
 * color: each card forms in its band colour. done: band colours and celebration.
 */
export type GroupShowPhase = "wait" | "draw" | "reveal" | "color" | "done";
export interface GroupShow {
  awards: Award[];
  index: number;
  phase: GroupShowPhase;
}

/** Picks the group animation for a draw: a shuffled cycle of its own. */
export const groupAnimationFor = (id: string) =>
  animationForAward(
    id,
    GROUP_ANIMATIONS.length,
    undefined,
    undefined,
    GROUP_ANIMATION_BAG_KEY,
  );

const reducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
// Two frames: React has drawn the phase just set.
const painted = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// The scene's look that handoffGroup gives a bare number.
const LOOK_VARS = [
  "--look-color",
  "--look-text-shadow",
  "--look-bg-color",
  "--look-bg-image",
  "--look-box-shadow",
];
const bandOf = (a: Award) => bandPalette[awardBand(a)];

/** Plays the group draw show for each new pending group, on the Admin preview and the
    Presentation alike. The row of cards is the component's; this drives it. */
export function useGroupShow(state: DrawState) {
  const fxRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [show, setShow] = useState<GroupShow | null>(null);
  const active = useRef<{ id: string; cancel: () => void } | null>(null);
  const pending = state.pending;
  const maxNumber = Math.max(state.counts.red, state.counts.blue, 1);

  useEffect(() => {
    if (!pending || active.current?.id === pending.award.id) return;
    // Any new draw, a single one too, takes the stage from the last group show. Its
    // phase is dropped with it: a show stopped before "done" must not look unfinished
    // and pull the stage back to its row once this draw is revealed.
    active.current?.cancel();
    active.current = null;
    setShow(null);
    const group = pending.group;
    if (!group || reducedMotion() || !supportsGroupShow()) return;
    const id = pending.award.id;
    const remainingMs = pending.revealAt - Date.now();
    if (remainingMs < -MAX_DRAW_MS) return;
    const durationMs = Math.min(
      MAX_DRAW_MS,
      Math.max(MIN_DRAW_MS, remainingMs),
    );
    const startIn = Math.max(0, remainingMs - durationMs);
    // Admin picks the animation with the draw, so both screens play the same one.
    const index =
      pending.animation !== undefined &&
      pending.animation < GROUP_ANIMATIONS.length
        ? pending.animation
        : groupAnimationFor(id);
    // The colour step changes every round and flips between all at once and one by
    // one; both screens count the same rounds, so they play the same one.
    const colorPlan = groupColorPlanFor(roundCount(state), index);
    let cancelled = false;
    const set = (phase: GroupShowPhase) => {
      if (!cancelled) setShow({ awards: group, index, phase });
    };
    active.current = {
      id,
      cancel: () => {
        cancelled = true;
        stopGroup();
        fxRef.current?.getAnimations().forEach((a) => a.cancel());
        fxRef.current?.replaceChildren();
      },
    };
    stopGroup();
    fxRef.current?.replaceChildren();
    set(startIn > 0 ? "wait" : "draw");
    void (async () => {
      await sleep(startIn);
      if (cancelled) return;
      set("draw");
      const host = fxRef.current;
      const finals = host
        ? await playGroupDraw(host, {
            index,
            texts: group.map((a) => numberLabel(a.number)),
            durationMs,
            maxNumber,
          })
        : [];
      if (cancelled) return;
      // Shown and handed over in one frame: painted first, the row would stand for a
      // moment over the same numbers in the scene.
      flushSync(() => set("reveal"));
      const cards = [
        ...(rowRef.current?.querySelectorAll<HTMLElement>(".group-card") ?? []),
      ];
      const numbers = cards.map((c) =>
        c.querySelector<HTMLElement>(".winning-number")!,
      );
      if (host && cards.length)
        await handoffGroup(finals, cards, numbers, host);
      if (cancelled) return;
      host?.getAnimations().forEach((a) => a.cancel());
      host?.replaceChildren();
      await sleep(SETTLE_MS);
      if (cancelled) return;
      set("color");
      // The colour change always ends: if an effect fails or overruns, the cards
      // take their band colour anyway.
      if (cards.length)
        await Promise.race([
          colorizeGroup(
            cards,
            numbers,
            group.map((a) => ({ hex: bandOf(a).hex, ink: bandOf(a).ink })),
            colorPlan,
          ).catch((e: unknown) => console.error(e)),
          sleep(COLOR_LIMIT_MS),
        ]);
      if (cancelled) return;
      set("done");
      await painted();
      if (cancelled) return;
      // The cards now wear their band colours: drop the show's layers and styles.
      cards.forEach((c) => {
        c.querySelectorAll(".cl, .cx").forEach((e) => e.remove());
        c.removeAttribute("style");
      });
      numbers.forEach((n) =>
        LOOK_VARS.forEach((v) => n.style.removeProperty(v)),
      );
      if (canvasRef.current)
        celebrateGroup(
          canvasRef.current,
          cards,
          group.map((a) => bandOf(a).hex),
          groupCelebrationFor(index),
        );
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending?.award.id]);

  useEffect(
    () => () => {
      active.current?.cancel();
      active.current = null;
    },
    [],
  );

  return { show, fxRef, rowRef, canvasRef };
}
