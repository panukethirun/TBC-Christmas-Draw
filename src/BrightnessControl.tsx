import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Sun, SunDim } from "lucide-react";
import { BRIGHTNESS_STEP, MIN_BRIGHTNESS } from "./domain";
import type { DimmedScreen } from "./domain";
import "./brightness.css";

const presets = [100, 80, 60, 40];
const screens: Record<DimmedScreen, { label: string; hint: string }> = {
  admin: { label: "Admin", hint: "หรี่เฉพาะหน้า Admin นี้ จอ Presentation ไม่เปลี่ยน" },
  presentation: {
    label: "Presentation",
    hint: "หรี่ทั้งจอ Presentation รวมถึงการจับรางวัลและสไลด์ หน้า Admin ไม่เปลี่ยน",
  },
};

/* The Live Draw header's brightness button: dims the Presentation or this Admin
   page for a dark room, whichever is picked in its panel. The screen follows each
   change as it is made. */
export function BrightnessControl({
  values,
  onChange,
}: {
  values: Record<DimmedScreen, number>;
  onChange: (screen: DimmedScreen, brightness: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<DimmedScreen>("presentation");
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

  const value = values[screen];
  const dimmed = values.admin < 100 || values.presentation < 100;
  const name = `ความสว่าง Admin ${values.admin}% · Presentation ${values.presentation}%`;
  const Icon = dimmed ? SunDim : Sun;
  return (
    <div className="brightness-control" ref={root}>
      <button
        ref={toggle}
        type="button"
        className={`button live-brightness-toggle ${dimmed ? "is-dimmed" : ""}`}
        aria-label={name}
        aria-expanded={open}
        aria-controls="screen-brightness"
        title={name}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon size={16} aria-hidden="true" />
        {/* The operator sees the Admin's own level; the projector's is told here. */}
        {values.presentation < 100 && <span>{values.presentation}%</span>}
      </button>
      {open && (
        <div className="brightness-panel" id="screen-brightness">
          <div
            className="brightness-screens"
            role="group"
            aria-label="จอที่จะปรับความสว่าง"
          >
            {(["admin", "presentation"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === screen}
                onClick={() => setScreen(s)}
              >
                {screens[s].label}
              </button>
            ))}
          </div>
          <div className="brightness-head">
            <label htmlFor="screen-brightness-range">
              ความสว่างจอ {screens[screen].label}
            </label>
            <output htmlFor="screen-brightness-range">{value}%</output>
          </div>
          <input
            id="screen-brightness-range"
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
            onChange={(e) => onChange(screen, Number(e.target.value))}
          />
          <div className="brightness-presets">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={value === p}
                className={value === p ? "selected" : ""}
                onClick={() => onChange(screen, p)}
              >
                {p === 100 ? "ปกติ" : `${p}%`}
              </button>
            ))}
          </div>
          <p className="brightness-hint">{screens[screen].hint}</p>
        </div>
      )}
    </div>
  );
}
