import { CloudSun, MoonStar, Snowflake } from "lucide-react";
import { SCENE_THEMES } from "./domain";
import type { SceneTheme } from "./domain";
import "./theme-control.css";

const themes: Record<SceneTheme, { label: string; icon: typeof CloudSun }> = {
  day: { label: "กลางวัน", icon: CloudSun },
  night: { label: "ยามค่ำ", icon: MoonStar },
  snow: { label: "หิมะ", icon: Snowflake },
};

/* The Live Draw header's theme picker: one theme for the whole show, the
   standby and the draw screen together, on every screen at once. */
export function ThemeControl({
  value,
  onChange,
}: {
  value: SceneTheme;
  onChange: (theme: SceneTheme) => void;
}) {
  return (
    <div className="theme-control" role="group" aria-label="ธีมหน้าจอ">
      {SCENE_THEMES.map((theme) => {
        const { label, icon: Icon } = themes[theme];
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={theme === value}
            aria-label={`ธีม${label}`}
            title={`ธีม${label} · ใช้กับหน้าพักและหน้าจับรางวัล`}
            onClick={() => onChange(theme)}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
