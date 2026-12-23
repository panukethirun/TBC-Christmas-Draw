import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Sun, SunDim } from "lucide-react";
import { BRIGHTNESS_STEP, MIN_BRIGHTNESS } from "./domain";
import "./brightness.css";

const presets = [100, 80, 60, 40];

/* The Live Draw header's brightness button: dims the Presentation and this
   Admin page together for a dark room. Both follow each change as it is made. */
export function BrightnessControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (brightness: number) => void;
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

  const dimmed = value < 100;
  const Icon = dimmed ? SunDim : Sun;
  return (
    <div className="brightness-control" ref={root}>
      <button
        ref={toggle}
        type="button"
        className={`button live-brightness-toggle ${dimmed ? "is-dimmed" : ""}`}
        aria-label={`ความสว่าง Presentation ${value}%`}
        aria-expanded={open}
        aria-controls="presentation-brightness"
        title={`ความสว่าง Presentation ${value}%`}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon size={16} aria-hidden="true" />
        {dimmed && <span>{value}%</span>}
      </button>
      {open && (
        <div className="brightness-panel" id="presentation-brightness">
          <div className="brightness-head">
            <label htmlFor="presentation-brightness-range">
              ความสว่างจอ Presentation
            </label>
            <output htmlFor="presentation-brightness-range">{value}%</output>
          </div>
          <input
            id="presentation-brightness-range"
            className="brightness-range"
            type="range"
            min={MIN_BRIGHTNESS}
            max={100}
            step={BRIGHTNESS_STEP}
            value={value}
            style={
              {
                "--pct": `${((value - MIN_BRIGHTNESS) / (100 - MIN_BRIGHTNESS)) * 100}%`,
              } as CSSProperties
            }
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <div className="brightness-presets">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={value === p}
                className={value === p ? "selected" : ""}
                onClick={() => onChange(p)}
              >
                {p === 100 ? "ปกติ" : `${p}%`}
              </button>
            ))}
          </div>
          <p className="brightness-hint">
            หรี่ทั้งจอ รวมถึงการจับรางวัลและการแสดง · หน้านี้หรี่ตามด้วย
          </p>
        </div>
      )}
    </div>
  );
}
