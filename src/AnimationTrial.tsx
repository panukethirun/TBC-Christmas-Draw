import { useEffect, useRef, useState } from "react";
import { ListChecks, Play, RotateCcw, Star, X } from "lucide-react";
import {
  beginDraw,
  drawDurationFor,
  finishDraw,
  latestRound,
  GROUP_DRAW_MS,
  MAX_GROUP_SIZE,
  setDrawDuration,
} from "./domain";
import type { DrawState, SceneSet, ScenesOff } from "./domain";
import { ANIMATIONS, DRAWN, SPECIALS } from "./drawShow/engine";
import { GROUP_ANIMATIONS } from "./drawShow/groupEngine";
import { withCardScene } from "./cardScenes";
import {
  MAX_DRAW_MS,
  withOpening,
  withOwnLength,
} from "./drawShow/useDrawShow";

/* Choosing the draw animations: a tick at the right of each row says whether real draws
   may play it. Pressing the row itself tries it out: the Admin preview plays the one picked from the list
   with made-up winners. The trial lives in this window only. It is never saved, so the
   Presentation, the awards and the animation cycle do not see it. */
/** How many winners the round has, or the special prize with its own scenes. */
export type TrialSize = number | "special";
export interface Trial {
  index: number;
  size: TrialSize;
  name: string;
  /** What the stage shows instead of the real draw state. */
  state: DrawState;
}

const isGroup = (size: TrialSize) => size !== "special" && size > 1;
/** What a round of that size can play, each with its index in its own register. */
const animationsFor = (size: TrialSize) =>
  isGroup(size)
    ? GROUP_ANIMATIONS.map(({ id, name }, index) => ({ id, name, index }))
    : size === "special"
      ? SPECIALS.map((index, i) => ({
          id: ANIMATIONS[index].id,
          name: `รางวัลพิเศษ ${i + 1} · ${ANIMATIONS[index].name}`,
          index,
        }))
      : DRAWN.map((index) => ({ ...ANIMATIONS[index], index }));

export function useAnimationTrial(state: DrawState) {
  const [open, setOpen] = useState(false);
  const [trial, setTrial] = useState<Trial | null>(null);
  // Changes when a trial is dropped, so the stage starts afresh from the real state
  // instead of playing the rest of the trial without its label.
  const [stageKey, setStageKey] = useState(0);

  const start = (index: number, picked: TrialSize) => {
    if (state.pending) return;
    const special = picked === "special",
      size = special ? 1 : picked;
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
      special: special ? SPECIALS.indexOf(index) + 1 : 0,
      performance: null,
      // Only the first trial goes in through the gate; the next follow on the stage.
      atGate: state.atGate && !trial,
      awards: [],
    });
    setTrial((last) => ({
      index,
      size: picked,
      name: (size > 1 ? GROUP_ANIMATIONS : ANIMATIONS)[index].name,
      state: withOpening(
        withCardScene(
          withOwnLength({
            ...drawn,
            // Earlier trials count as rounds, so the group colour effects take turns. The
            // first follows the real round on the stage: some scenes open on its result.
            awards: last?.state.awards ?? latestRound(state),
            pending: { ...drawn.pending!, animation: index },
          }),
        ),
      ),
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
  scenesOff,
  onStart,
  onTick,
  onClose,
}: {
  trial: Trial | null;
  defaultSize: TrialSize;
  scenesOff: ScenesOff;
  onStart: (index: number, size: TrialSize) => void;
  /** Ticks scenes on or off for real draws. all: every scene of that set. */
  onTick: (set: SceneSet, ids: string[], on: boolean, all: string[]) => void;
  onClose: () => void;
}) {
  const [size, setSize] = useState<TrialSize>(trial?.size ?? defaultSize);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => closeButton.current?.focus({ preventScroll: true }), []);
  const list = animationsFor(size);
  // Which special prize a real draw is gets picked with the number of winners.
  const set =
    size === "special" ? null : isGroup(size) ? "group" : ("single" as const);
  const all = list.map((a) => a.id);
  const ticked = set ? all.filter((id) => !scenesOff[set].includes(id)) : all;
  // Trying a group scene with another number of winners keeps the scene marked.
  const current =
    trial && isGroup(trial.size) === isGroup(size) ? trial.index : undefined;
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
          <ListChecks size={16} aria-hidden="true" />
          กำหนดแอนิเมชัน
        </h2>
        <button
          ref={closeButton}
          type="button"
          className="icon-button"
          aria-label="ปิดหน้ากำหนดแอนิเมชัน"
          title="ปิด (Esc)"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <p className="field-hint">
        กดชื่อเพื่อทดลองเล่นบนจอนี้ ไม่บันทึกผลและไม่ขึ้นจอ Presentation
        ติ๊กด้านขวาเพื่อเลือกแบบที่ใช้จับรางวัลจริง
      </p>
      {reducedMotion && (
        <p className="field-hint field-error" role="note">
          เครื่องนี้ปิด Animation effects อยู่ จึงแสดงเฉพาะหมายเลข เปิดได้ในการตั้งค่าของระบบ
        </p>
      )}
      <div
        className="mode-selector group-size-selector"
        role="group"
        aria-label="จำนวนรางวัลต่อรอบของแอนิเมชัน"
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
        <button
          type="button"
          className={`special-size ${size === "special" ? "selected" : ""}`}
          aria-pressed={size === "special"}
          onClick={() => setSize("special")}
        >
          <Star size={14} aria-hidden="true" />
          รางวัลพิเศษ
        </button>
      </div>
      <div className="trial-count">
        <span>
          {!set
            ? "ตอนจับจริง เลือกรางวัลพิเศษที่ปุ่มจำนวนรางวัลต่อรอบ"
            : `${set === "group" ? `กลุ่ม 2–${MAX_GROUP_SIZE} เบอร์` : "แบบเดี่ยว"} · ใช้จับจริง ${ticked.length} จาก ${all.length} แบบ`}
        </span>
        {set && ticked.length < all.length && (
          <button type="button" onClick={() => onTick(set, all, true, all)}>
            เลือกทั้งหมด
          </button>
        )}
      </div>
      <ul className="trial-list">
        {list.map((a) => (
          <li
            key={a.id}
            className={ticked.includes(a.id) ? undefined : "is-off"}
          >
            <button
              type="button"
              className={current === a.index ? "selected" : ""}
              aria-current={current === a.index || undefined}
              onClick={() => onStart(a.index, size)}
            >
              {current === a.index ? (
                <RotateCcw size={13} aria-hidden="true" />
              ) : (
                <Play size={13} aria-hidden="true" />
              )}
              {a.name}
            </button>
            {set && (
              <label
                title={
                  ticked.length === 1 && ticked[0] === a.id
                    ? "ต้องเลือกไว้อย่างน้อย 1 แบบ"
                    : "ใช้ในการจับรางวัลจริง"
                }
              >
                <input
                  type="checkbox"
                  aria-label={`ใช้ ${a.name} ในการจับรางวัลจริง`}
                  checked={ticked.includes(a.id)}
                  disabled={ticked.length === 1 && ticked[0] === a.id}
                  onChange={(e) => onTick(set, [a.id], e.target.checked, all)}
                />
              </label>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
