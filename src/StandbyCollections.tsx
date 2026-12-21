import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { STANDBY_STYLES } from "./domain";
import type { StandbyStyle } from "./domain";
import { Standby } from "./Standby";
import { standbyVariants } from "./StandbyVariants";
import "./standby-collections.css";

/* The Admin preview of the standby screen, with every picture laid out under it to
   choose from. Both screens switch as soon as one is picked. */
export function StandbyCollections({
  value,
  onPick,
  children,
}: {
  value: StandbyStyle;
  onPick: (style: StandbyStyle) => void;
  children: ReactNode;
}) {
  return (
    <div className="standby-collections">
      {children}
      <div className="sc-strip">
        <div className="sc-options" role="radiogroup" aria-label="เลือกภาพหน้าพัก">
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
                <span className="sc-label" title={standbyVariants[style].label}>
                  {standbyVariants[style].label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
