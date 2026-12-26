import type { CSSProperties } from "react";
import { dice, n1 } from "./SlideScene";
import "./piano-garland.css";

/* The garland on the piano of "I am a C": swags of fir with small lights and wine-red
   bows. */
const SWAGS = 8;
const SPAN = 1600 / SWAGS;
const sprigs = dice(1618);
/** Down the middle of a swag at t (0 to 1). */
const hang = (t: number) => 14 + 26 * 4 * t * (1 - t);
const needles = [0, 1].map((shade) =>
  Array.from({ length: SWAGS * 34 }, (_, i) => {
    const t = (i % 34) / 34;
    const x = (Math.floor(i / 34) + t) * SPAN;
    const y = hang(t);
    const a = (shade ? -0.5 : 0.5) + (sprigs() - 0.5) * 2.6;
    const l = 9 + sprigs() * 6;
    const [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l];
    return `M${n1(x - dx)} ${n1(y - dy)}L${n1(x + dx)} ${n1(y + dy)}`;
  }).join(""),
);
const bulbs = Array.from({ length: SWAGS * 5 }, (_, i) => {
  const t = ((i % 5) + 1) / 6;
  return {
    x: n1((Math.floor(i / 5) + t) * SPAN),
    y: n1(hang(t) + (i % 2 ? 3 : -2)),
    kind: i % 3,
  };
});
export const PianoGarland = () => (
  <svg
    className="iac-garland"
    viewBox="0 0 1600 64"
    preserveAspectRatio="xMidYMin meet"
  >
    <path className="iac-needles" d={needles[0]} />
    <path className="iac-needles is-light" d={needles[1]} />
    {[0, 1].map((turn) => (
      <g
        key={turn}
        className="iac-lights"
        style={{ "--late": `${-turn * 1.3}s` } as CSSProperties}
      >
        {bulbs
          .filter((_, i) => i % 2 === turn)
          .map(({ x, y, kind }) => (
            <g key={x} className={`is-${kind}`}>
              <circle className="iac-halo" cx={x} cy={y} r="10" />
              <circle cx={x} cy={y} r="3.4" />
            </g>
          ))}
      </g>
    ))}
    {Array.from({ length: SWAGS - 1 }, (_, i) => (
      <path
        key={i}
        className="iac-bow"
        transform={`translate(${(i + 1) * SPAN} 13)`}
        d="M0 0C-7-10-22-12-21-1S-7 7 0 2C7 7 20 10 21-1S7-10 0 0ZM-3 2-11 24-4 20 0 5 4 20 11 24 3 2Z"
      />
    ))}
  </svg>
);
