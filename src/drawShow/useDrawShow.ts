import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { awardBand, bandPalette, latestAward, numberLabel } from "../domain";
import type { Award, DrawState } from "../domain";
import { animationOf } from "../cardScenes";
import {
  ANIMATIONS,
  DRAWN,
  celebrate,
  celebrationFor,
  colorEffectFor,
  colorize,
  digitsRect,
  endingFor,
  ownDrawMs,
  playDraw,
  prepareSpecial,
  specialScene,
  staysOn,
  stopCelebration,
  stopColor,
  stopDraw,
  supportsDrawShow,
  takeHandoff,
} from "./engine";
import type { NumberLook } from "./engine";
import { GROUP_ANIMATIONS } from "./groupEngine";
import { carryFlames, dropRoom, holdRoom, roomHeld } from "./candleWax";
import { carryFire, lookUp } from "./fireworkCard";
import { carryLetter, leaveFlight } from "./paperMail";
import { carryRing, dropRing } from "./sparkCard";
import { carrySpot, dropSpot, spotLit } from "./spotCard";
import { leaveWood, shedSparks } from "./sparkTrace";
import { leaveDesk, tearLabel } from "./stampPress";
import { REVEALS } from "./scenes/reveals";
import { ANIMATION_BAG_KEY, animationForAward } from "./sequence";
import "./drawShow.css";

/** The animation of a single draw: the next of the cycle, or a special prize's own.
    off: the ids that are not to play. */
export const singleAnimationFor = (
  { id, special }: Award,
  off: readonly string[] = [],
) =>
  special
    ? specialScene(special)
    : DRAWN[
        animationForAward(
          id,
          DRAWN.length,
          undefined,
          undefined,
          ANIMATION_BAG_KEY,
          (i) => !off.includes(ANIMATIONS[DRAWN[i]].id),
        )
      ];

// Each phase stays within 2 s: the draw animation, then the colour change, then the celebration.
export const MAX_DRAW_MS = 2000;
/** A single draw whose scene has a length of its own is revealed when that is over. */
export function withOwnLength(s: DrawState): DrawState {
  const { pending } = s;
  if (!pending || pending.group || pending.animation === undefined) return s;
  const own = ownDrawMs(pending.animation);
  // A special prize is its scene and nothing else, however long single draws are set.
  if (pending.award.special && own)
    return {
      ...s,
      pending: {
        ...pending,
        revealAt: Date.parse(pending.award.drawnAt) + own,
      },
    };
  const longer = own - s.drawDurationMs;
  if (longer <= 0) return s;
  return {
    ...s,
    pending: { ...pending, revealAt: pending.revealAt + longer },
  };
}
/** How long the way in through the gate takes (WaitingGate.tsx; --opening in its CSS). */
export const OPENING_MS = 2800;
/** A draw from the waiting scene (the first, or one after openGate) waits for that before
    its show starts, and is revealed as much later. */
export function withOpening(s: DrawState): DrawState {
  if (!s.pending || (latestAward(s) && !s.atGate) || reducedMotion()) return s;
  return {
    ...s,
    pending: {
      ...s.pending,
      startAt: Date.parse(s.pending.award.drawnAt) + OPENING_MS,
      revealAt: s.pending.revealAt + OPENING_MS,
    },
  };
}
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
// Where the scene goes on into the colour step there is less to wait for.
const OWN_REVEAL_MS = 1120;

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
  /** Cut short: the result stands on a fresh card, clear of the effects left halfway. */
  skipped?: boolean;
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

// The ring of sparks darkens it with the stage (lastLight.js); in the grand scene of Lumi
// it turns to snow as the land comes up (lumiGrand.js), and before the
// grand fireworks the lights go down on it (grandFireworks.js). For the whale of stars it
// breaks up into the dust the whale is made of (starWhale.js).
const ON_LAST_ROUND = ["spellring", "lumiGrand", "grandFireworks", "starWhale"];
/** Whether the draw now under way opens on the last round's result and takes it away
    itself, where every other scene clears the stage first. */
export function opensOnLastRound({ pending }: DrawState): boolean {
  const index = pending ? animationOf(pending) : undefined;
  if (!pending || index === undefined) return false;
  const list = pending.group ? GROUP_ANIMATIONS : ANIMATIONS;
  return (
    ON_LAST_ROUND.includes(list[index].id) &&
    supportsDrawShow() &&
    !reducedMotion()
  );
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
    stopCelebration(canvasRef.current, true);
    const host = fxRef.current;
    host?.replaceChildren();
    host?.classList.remove("fade-out");
    const card = cardRef.current;
    card
      ?.querySelectorAll(
        ".cl, .cx, .fw-burst, .fw-digits, .spot-glint, .wax-flame, .wax-run, .spark-fire",
      )
      .forEach((e) => e.remove());
    if (card) {
      dropRing(card);
      dropSpot(card);
      dropRoom(card);
    }
    card?.style.removeProperty("font-size");
    card?.style.removeProperty("border-radius");
    card?.style.removeProperty("transform-origin");
  };

  const advance = (id: string, from: DrawShowPhase, phase: DrawShowPhase) =>
    setShow((s) =>
      s && s.award.id === id && s.phase === from ? { ...s, phase } : s,
    );

  // The pictures of a special prize are loaded as soon as it is chosen.
  useEffect(() => {
    if (enabled && supportsDrawShow() && !reducedMotion())
      prepareSpecial(state.special);
  }, [enabled, state.special]);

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
    // Admin picks the animation when the draw starts, so the preview and the
    // Presentation play the same one; an older save without it picks its own.
    const index =
      animationOf(pending) ?? singleAnimationFor(award, state.scenesOff.single);
    const opensIn = Math.max(0, (pending.startAt ?? 0) - Date.now());
    const durationMs = Math.min(
      ownDrawMs(index) || MAX_DRAW_MS,
      Math.max(MIN_DRAW_MS, remainingMs - opensIn),
    );
    const startIn = Math.max(opensIn, remainingMs - durationMs);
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

  // Back to the waiting scene with a result on the stage: its show and celebration go.
  const waitsAtGate = state.atGate && !pending;
  useEffect(() => {
    if (!waitsAtGate) return;
    active.current?.cancel();
    active.current = null;
    clearStage();
    setShow(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitsAtGate]);

  useEffect(
    () => () => {
      active.current?.cancel();
      active.current = null;
      stopCelebration(canvasRef.current);
    },
    [],
  );

  // The draw button pressed again before the colour is out: straight to the result.
  useLayoutEffect(() => {
    if (!show || show.phase === "done" || show.award.id !== state.skippedShow)
      return;
    active.current?.cancel();
    clearStage();
    setShow({ ...show, phase: "done", skipped: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.skippedShow, show]);

  const phase = show?.phase;
  const id = show?.award.id;
  const ending = show ? endingFor(ANIMATIONS[show.index].id) : "lift";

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
    // train cars land on the bare number's digits rather than doubling beside them. A
    // scene far from the number's shape scales evenly instead of being squashed.
    const sy = to.height / from.height;
    const fit = to.width / from.width / sy;
    const sx = fit > 0.55 && fit < 1.8 ? sy * fit : sy;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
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

    const own = REVEALS[ANIMATIONS[show!.index].id];
    if (ending === "own" && own && number) {
      // A painted scene has a way of its own out (scenes/revealKit.js).
      const { look, fade: finals } = handoff!;
      applyLook(
        number,
        look && { color: look.color, textShadow: look.textShadow },
      );
      for (const e of finals) (e as HTMLElement).style.visibility = "hidden";
      own.carry({
        card,
        number,
        finals,
        scene,
        x: -dx,
        y: -dy,
        kx: 1 / sx,
        ky: 1 / sy,
        ms: ZOOM_MS,
      });
      own.exit(scene, ZOOM_MS);
      return;
    }

    if (ending === "lookup") {
      // The camera looks up from the village: the roofs sink away, sparks drop off the
      // figures, and the number comes on to the centre, still burning.
      if (number) carryFire(card, number, handoff!.fade[0]);
      for (const e of handoff!.fade)
        (e as HTMLElement).style.visibility = "hidden";
      lookUp(scene, ZOOM_MS);
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy})`,
            easing: "cubic-bezier(.35,0,.3,1)",
          },
          { transform: "translateY(-5%) scale(1.1)", ...ease },
          { transform: "none" },
        ],
        { duration: ZOOM_MS },
      );
      return;
    }

    if (ending === "follow" && number && handoff!.fade[0]) {
      // The card leaves its stand and comes to the centre with the stage lights on it. The
      // scene stays, dark behind it: its lamps go on to colour the card (spotCard.js).
      const { look, fade: held } = handoff!;
      const paper = held[0].getBoundingClientRect();
      const x = from.left + from.width / 2;
      const y = from.top + from.height / 2;
      applyLook(
        number,
        look && { color: look.color, textShadow: look.textShadow },
      );
      carrySpot(
        scene,
        card,
        number,
        {
          left: to.left + to.width / 2 - cb.left + (paper.left - x) * sx,
          top: to.top + to.height / 2 - cb.top + (paper.top - y) * sy,
          width: paper.width * sx,
          height: paper.height * sy,
          r: parseFloat(getComputedStyle(held[0]).borderRadius) * sy,
        },
        ZOOM_MS,
      );
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy})`,
            easing: "cubic-bezier(.45,0,.2,1)",
          },
          {
            transform: "translateY(-4%) scale(1.07)",
            offset: 0.7,
            easing: "ease-in-out",
          },
          { transform: "none" },
        ],
        { duration: ZOOM_MS },
      );
      return;
    }

    if (ending === "tear" && number && handoff!.fade[0]) {
      // The label the number is printed on is torn off its sheet and comes to the centre.
      // The colour step stamps over it (stampPress.js).
      const { look, fade: print } = handoff!;
      applyLook(number, look && { color: look.color, textShadow: "none" });
      tearLabel(card, number, print[0]);
      leaveDesk(scene, ZOOM_MS);
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy}) rotate(0deg)`,
            easing: "cubic-bezier(.5,0,.3,1)",
          },
          {
            transform: `translate(${-dx * 0.86}px, ${-dy - to.height * 0.12}px) scale(${1.08 / sx}, ${1.08 / sy}) rotate(-4deg)`,
            offset: 0.24,
            easing: "cubic-bezier(.45,0,.2,1)",
          },
          {
            transform: "translate(0px, -4%) scale(1.08, 1.08) rotate(1.4deg)",
            offset: 0.74,
            easing: "ease-in-out",
          },
          { transform: "translate(0px, 0px) scale(1, 1) rotate(0deg)" },
        ],
        { duration: ZOOM_MS },
      );
      return;
    }

    const letter = handoff!.fade[0]?.closest(".pv-letter");
    if (ending === "glide" && number && letter) {
      // The open letter swoops to the centre with the number on it and takes the shape of
      // the card, while the scene fades (paperMail.js).
      const { look } = handoff!;
      const paper = letter.getBoundingClientRect();
      const x = from.left + from.width / 2;
      const y = from.top + from.height / 2;
      applyLook(
        number,
        look && { color: look.color, textShadow: look.textShadow },
      );
      carryLetter(
        card,
        number,
        letter,
        {
          left: to.left + to.width / 2 - cb.left + (paper.left - x) * sy,
          top: to.top + to.height / 2 - cb.top + (paper.top - y) * sy,
          width: paper.width * sy,
          height: paper.height * sy,
        },
        ZOOM_MS,
      );
      leaveFlight(scene, ZOOM_MS);
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sy})`,
            easing: "cubic-bezier(.4,0,.4,1)",
          },
          {
            transform: "translateY(5%) scale(1.04) rotate(-1.6deg)",
            offset: 0.45,
            easing: "ease-in-out",
          },
          {
            transform: "translateY(-3%) scale(1.06) rotate(.8deg)",
            offset: 0.74,
            easing: "ease-in-out",
          },
          { transform: "none" },
        ],
        { duration: ZOOM_MS },
      );
      return;
    }

    if (ending === "flame" && number) {
      // The figures leave the wax one by one, each with its flame burning over it. The
      // chapel stays, dark behind them, until the wax has formed the card (candleWax.js).
      card.style.transformOrigin = "";
      applyLook(number, null);
      carryFlames(
        card,
        number,
        handoff!.fade,
        scene.getBoundingClientRect(),
        ZOOM_MS,
      );
      const room = scene.querySelector(".cn-stage");
      if (room) holdRoom(card, room, ZOOM_MS);
      return;
    }

    if (ending === "shed" && number) {
      // The number comes away from the light it was written in, still glowing, and drops
      // sparks on its way; the wood behind it goes dark (sparkTrace.js).
      shedSparks(card, number, ZOOM_MS);
      leaveWood(scene, ZOOM_MS);
      card.animate(
        [
          {
            transform: `translate(${-dx}px, ${-dy}px) scale(${1 / sx}, ${1 / sy})`,
            easing: "cubic-bezier(.4,0,.2,1)",
          },
          { transform: `scale(${PEAK})`, ...ease },
          { transform: "none" },
        ],
        { duration: ZOOM_MS },
      );
      return;
    }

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
  }, [phase, id, ending]);

  // Clear the animation once its number has reached the centre, then form the card.
  useEffect(() => {
    if (phase !== "reveal" || !id) return;
    const host = fxRef.current;
    const clear = window.setTimeout(() => {
      // The stage lights or the chapel stay for the colour step and clear themselves.
      const card = cardRef.current;
      if (card && (spotLit(card) || roomHeld(card))) return;
      // A scene that stays is taken over by its celebration.
      if (staysOn(celebrationFor(ANIMATIONS[show!.index].id))) return;
      if (host) host.innerHTML = "";
    }, ZOOM_MS + 50);
    const next = window.setTimeout(
      () => advance(id, "reveal", "color"),
      ending === "own" ? OWN_REVEAL_MS : REVEAL_MS,
    );
    return () => {
      window.clearTimeout(clear);
      window.clearTimeout(next);
    };
  }, [phase, id, ending]);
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
    // The celebration measures the card, so a fresh one does not pop in.
    if (card && show.skipped) card.style.animation = "none";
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

  // A celebration that stays is fitted to the stage and the card: painted anew when the
  // stage changes its size, and taken down with a result that is cancelled.
  const stays =
    phase === "done" && staysOn(celebrationFor(ANIMATIONS[show!.index].id));
  const cancelled =
    stays &&
    !pending &&
    !state.awards.some((a) => a.id === id && !a.voidedAt);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!stays || !canvas) return;
    if (cancelled) return stopCelebration(canvas, true);
    if (typeof ResizeObserver === "undefined") return;
    let size = `${canvas.clientWidth}x${canvas.clientHeight}`;
    let timer = 0;
    const watch = new ResizeObserver(() => {
      const now = `${canvas.clientWidth}x${canvas.clientHeight}`;
      if (now === size) return;
      size = now;
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () =>
          celebrate(
            canvas,
            cardRef.current,
            celebrationFor(ANIMATIONS[show!.index].id),
            bandPalette[awardBand(show!.award)].hex,
            true,
          ),
        150,
      );
    });
    watch.observe(canvas);
    return () => {
      window.clearTimeout(timer);
      watch.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stays, cancelled, id]);

  return { show, fxRef, cardRef, canvasRef };
}
