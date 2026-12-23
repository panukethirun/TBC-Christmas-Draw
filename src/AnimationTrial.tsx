import { useEffect, useRef, useState } from "react";
import { FlaskConical, Play, RotateCcw, X } from "lucide-react";
import {
  beginDraw,
  drawDurationFor,
  finishDraw,
  GROUP_DRAW_MS,
  MAX_GROUP_SIZE,
  setDrawDuration,
} from "./domain";
import type { DrawState } from "./domain";
import { ANIMATIONS } from "./drawShow/engine";
import { GROUP_ANIMATIONS } from "./drawShow/groupEngine";
import { MAX_DRAW_MS, withOwnLength } from "./drawShow/useDrawShow";

/* Trying out a draw animation: the Admin preview plays the one picked from the list
   with made-up winners. The trial lives in this window only. It is never saved, so the
   Presentation, the awards and the animation cycle do not see it. */
export interface Trial {
  index: number;
  size: number;
  name: string;
  /** What the stage shows instead of the real draw state. */
  state: DrawState;
}

const animationsFor = (size: number) =>
  size > 1 ? GROUP_ANIMATIONS : ANIMATIONS;

export function useAnimationTrial(state: DrawState) {
  const [open, setOpen] = useState(false);
  const [trial, setTrial] = useState<Trial | null>(null);
  // Changes when a trial is dropped, so the stage starts afresh from the real state
  // instead of playing the rest of the trial without its label.
  const [stageKey, setStageKey] = useState(0);

  const start = (index: number, size: number) => {
    if (state.pending) return;
    // Enough people for the round, whoever is registered or has already won.
    const counts =
      state.counts.red + state.counts.blue >= size
        ? state.counts
        : { red: 50, blue: 50 };
    // A longer setting only adds rolling numbers before the animation.
    const longest = size > 1 ? GROUP_DRAW_MS : MAX_DRAW_MS;
    const drawn = beginDraw({
      ...setDrawDuration(
        state,
        size,
        Math.min(drawDurationFor(state, size), longest),
      ),
      counts,
      mode: "all",
      allSplit: "standard",
      groupSize: size,
      performance: null,
      awards: [],
    });
    setTrial((last) => ({
      index,
      size,
      name: animationsFor(size)[index].name,
      state: withOwnLength({
        ...drawn,
        // Earlier trials count as rounds, so the group colour effects take turns.
        awards: last?.state.awards ?? [],
        pending: { ...drawn.pending!, animation: index },
      }),
    }));
  };
  const close = () => {
    setOpen(false);
    if (!trial) return;
    setTrial(null);
    setStageKey((key) => key + 1);
  };

  const pending = trial?.state.pending;
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(
      () =>
        setTrial((t) =>
          t?.state.pending?.award.id === pending.award.id
            ? { ...t, state: finishDraw(t.state, pending.revealAt) }
            : t,
        ),
      Math.max(0, pending.revealAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [pending]);

  // A real draw or a performance takes the stage; the draw show itself ends the trial.
  const interrupted = !!state.pending || !!state.performance;
  useEffect(() => {
    if (!interrupted) return;
    setOpen(false);
    setTrial(null);
  }, [interrupted]);

  return {
    open: open && !interrupted,
    setOpen,
    trial: interrupted ? null : trial,
    stageKey,
    start,
    close,
  };
}

export function AnimationTrialPanel({
  trial,
  defaultSize,
  onStart,
  onClose,
}: {
  trial: Trial | null;
  defaultSize: number;
  onStart: (index: number, size: number) => void;
  onClose: () => void;
}) {
  const [size, setSize] = useState(trial?.size ?? defaultSize);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => closeButton.current?.focus({ preventScroll: true }), []);
  const list = animationsFor(size);
  // Trying a group scene with another number of winners keeps the scene marked.
  const current =
    trial && trial.size > 1 === size > 1 ? trial.index : undefined;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  return (
    <section
      id="trial-panel"
      className="trial-panel card"
      aria-labelledby="trial-title"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="trial-heading">
        <h2 id="trial-title">
          <FlaskConical size={16} aria-hidden="true" />
          ทดลอง Animation
        </h2>
        <button
          ref={closeButton}
          type="button"
          className="icon-button"
          aria-label="ปิดการทดลอง"
          title="ปิด (Esc)"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <p className="field-hint">
        เล่นเฉพาะจอนี้ ใช้หมายเลขสมมติ ไม่บันทึกผลและไม่ขึ้นจอ Presentation
      </p>
      {reducedMotion && (
        <p className="field-hint field-error" role="note">
          เครื่องนี้ปิด Animation effects อยู่ จึงแสดงเฉพาะหมายเลข เปิดได้ในการตั้งค่าของระบบ
        </p>
      )}
      <div
        className="mode-selector group-size-selector"
        role="group"
        aria-label="จำนวนเบอร์ที่ทดลอง"
      >
        {Array.from({ length: MAX_GROUP_SIZE }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={size === n ? "selected" : ""}
            aria-pressed={size === n}
            onClick={() => setSize(n)}
          >
            {n} เบอร์
          </button>
        ))}
      </div>
      <p className="trial-count">
        {size > 1 ? "แอนิเมชันกลุ่ม" : "แอนิเมชันเดี่ยว"} {list.length} แบบ
      </p>
      <ul className="trial-list">
        {list.map((a, i) => (
          <li key={a.id}>
            <button
              type="button"
              className={current === i ? "selected" : ""}
              aria-current={current === i || undefined}
              onClick={() => onStart(i, size)}
            >
              {current === i ? (
                <RotateCcw size={13} aria-hidden="true" />
              ) : (
                <Play size={13} aria-hidden="true" />
              )}
              {a.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
