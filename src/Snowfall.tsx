import type { CSSProperties } from "react";
import { Snowflake } from "lucide-react";

// Fixed variation keeps rerenders from restarting the snowfall or moving flakes.
const flakes = Array.from({ length: 32 }, (_, index) => {
  const crystal = index % 3 === 0;
  return {
    left: `${(index * 37.7 + 3) % 100}%`,
    size: crystal ? `${24 + ((index * 7) % 23)}px` : "3px",
    duration: `${14 + (index % 13)}s`,
    delay: `${-(index * 3.7) % 26}s`,
    drift: `${(index % 2 === 0 ? 1 : -1) * (20 + (index % 45))}px`,
    opacity: (crystal ? 0.25 : 0.18) + (index % 5) * 0.06,
    crystal,
  };
});

export default function Snowfall({
  contained = false,
}: {
  contained?: boolean;
}) {
  return (
    <div
      className={`snow-layer ${contained ? "snow-contained" : ""}`}
      aria-hidden="true"
    >
      {flakes.slice(0, contained ? 20 : 32).map((flake, index) => (
        <span
          key={index}
          className={`snowflake ${flake.crystal ? "snow-crystal" : "snow-dot"}`}
          style={
            {
              left: flake.left,
              "--snow-size": flake.size,
              "--snow-duration": flake.duration,
              "--snow-delay": flake.delay,
              "--snow-drift": flake.drift,
              "--snow-opacity": flake.opacity,
            } as CSSProperties
          }
        >
          {flake.crystal && <Snowflake strokeWidth={1.1} />}
        </span>
      ))}
    </div>
  );
}
