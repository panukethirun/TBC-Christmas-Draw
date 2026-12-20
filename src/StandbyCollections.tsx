import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, LayoutGrid } from "lucide-react";
import { STANDBY_STYLES } from "./domain";
import type { StandbyStyle } from "./domain";
import { Standby } from "./Standby";
import { standbyVariants } from "./StandbyVariants";
import "./standby-collections.css";

/* Wraps the Admin preview of the standby screen with a Collections button in its
   bottom right corner, which opens the pictures to choose from. Both screens
   switch as soon as one is picked. */
export function StandbyCollections({
  value,
  onPick,
  children,
}: {
  value: StandbyStyle;
  onPick: (style: StandbyStyle) => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="standby-collections" ref={root}>
      {children}
      {open && (
        <div
          className="sc-panel"
          role="radiogroup"
          aria-label="เลือกแบบหน้าพัก"
          id="standby-collections"
        >
          {STANDBY_STYLES.map((style) => {
            const selected = style === value;
            return (
              <button
                key={style}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={standbyVariants[style].label}
                className={`sc-option ${selected ? "is-selected" : ""}`}
                onClick={() => {
                  setOpen(false);
                  if (!selected) onPick(style);
                }}
              >
                <span className="sc-thumb" aria-hidden="true">
                  <span className="performance-stage theme-standby sc-stage">
                    <span className="perf-sky" />
                    <Standby variant={style} />
                  </span>
                  {selected && (
                    <span className="sc-check">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="sc-label">{standbyVariants[style].label}</span>
              </button>
            );
          })}
        </div>
      )}
      <button
        ref={toggle}
        type="button"
        className={`sc-toggle ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-controls="standby-collections"
        onClick={() => setOpen((o) => !o)}
      >
        <LayoutGrid size={14} aria-hidden="true" />
        <span lang="en">Collections</span>
        <span className="sc-current">· {standbyVariants[value].label}</span>
      </button>
    </div>
  );
}
