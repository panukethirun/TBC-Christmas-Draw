import { useEffect, useRef, useState } from "react";
import type { SceneTheme } from "./domain";
import "./behind.css";

/* What the Presentation shows next is kept ready behind what it shows now. Putting up the
   draw's stage or the standby takes long enough to drop frames, and it used to be done
   just as the slides began to fade. Now it is laid out once, out of sight, and then rests:
   its page is kept as it is, and neither laid out nor drawn, until its turn comes. */

/** Out of sight, a stage first gets the time to be laid out and to come in (the waiting
    scene takes 1.6 s), so that it is all there when it is wanted. */
const SETTLE_MS = 1800;
/** After a change of theme it takes the new colours once the fade in front is over. */
const THEME_FADE_MS = 2200;
const RECOLOUR_MS = 150;

type Phase = "settling" | "resting" | "recolouring";

/** The class of a stage: none while it is up, or how it waits while it is covered. */
export function useBehind(covered: boolean, theme: SceneTheme): string {
  const [phase, setPhase] = useState<Phase>("settling");
  const seen = useRef<SceneTheme | null>(null);
  useEffect(() => {
    if (!covered) {
      seen.current = null;
      setPhase("settling");
      return;
    }
    const recolour = seen.current !== null && seen.current !== theme;
    seen.current = theme;
    const steps: [Phase, number][] = recolour
      ? [
          ["recolouring", THEME_FADE_MS],
          ["settling", THEME_FADE_MS + RECOLOUR_MS],
          ["resting", THEME_FADE_MS + RECOLOUR_MS * 2],
        ]
      : [["resting", SETTLE_MS]];
    const timers = steps.map(([next, ms]) =>
      window.setTimeout(() => setPhase(next), ms),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [covered, theme]);
  return covered ? `is-behind is-${phase}` : "";
}

/** Longer than the way from the slides to the draw takes on either screen. */
const LINGER_MS = 1500;
/** Whether something that was up is still to be kept: until the change to what follows it
    is over, so that taking it down is no part of that change. */
export function useLinger(up: boolean) {
  const [kept, setKept] = useState(up);
  if (up && !kept) setKept(true);
  useEffect(() => {
    if (up) return;
    const timer = window.setTimeout(() => setKept(false), LINGER_MS);
    return () => window.clearTimeout(timer);
  }, [up]);
  return up || kept;
}

interface Turn {
  covered: boolean;
  /** Shown at the waiting scene while the saved state still has a result on the stage. */
  posed: boolean;
  count: number;
}
/** The draw's stage under the standby and the slides.
    pose: leaving the slides always goes to the waiting scene, so the stage stands there
    already, although the last result is only taken off as they close.
    turn: a key for the stage. A new one gives it a fresh start: nothing of a show or its
    celebration plays on out of sight, and a draw begun from another window while the stage
    was posed does not open through a gate nobody saw. */
export function useStageBehind({
  covered,
  slides,
  result,
  atGate,
}: {
  covered: boolean;
  /** The slides cover it. */
  slides: boolean;
  /** There is a result to show. */
  result: boolean;
  atGate: boolean;
}) {
  const [last, setLast] = useState<Turn>({
    covered: false,
    posed: false,
    count: 0,
  });
  const pose = covered && slides && result && !atGate;
  let next = last;
  if (covered && !last.covered)
    next = {
      covered,
      posed: pose,
      count: last.count + (result && !atGate ? 1 : 0),
    };
  else if (!covered && last.covered)
    next = {
      covered,
      posed: false,
      count: last.count + (last.posed && !atGate ? 1 : 0),
    };
  else if (pose && !last.posed) next = { ...last, posed: true };
  if (next !== last) setLast(next);
  return { pose, turn: next.count };
}
