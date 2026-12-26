import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { dice, n1 } from "./SlideScene";
import "./slide-snow.css";

/* From the Q&A page on it snows harder than before it, and in the snow theme a little snow
   settles on the animals (the user's wish; snowyAt in slideDeck.ts). Both are drawn in code. */

/* ----- what settles on the animals ----- */

/** A place snow lies on: part of an ellipse, `from` and `to` in degrees from its top,
    clockwise, and how thick the snow is in the middle. */
type Lies = readonly [
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  thick: number,
];
/** Snow along them: a soft top, a lower edge that hangs unevenly, thin at both ends. */
export const lying = (...places: readonly Lies[]) =>
  places
    .map(([cx, cy, rx, ry, from, to, thick], k) => {
      const roll = dice(97 + k * 31 + Math.round(thick * 7));
      roll();
      const steps = 8;
      const at = (i: number, out: number) => {
        const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
        return [
          cx + Math.sin(a) * (rx + out),
          cy - Math.cos(a) * (ry + out),
        ] as const;
      };
      const deep = (i: number) =>
        thick * Math.sin((Math.PI * i) / steps) ** 0.6;
      const line = [at(0, 0)];
      for (let i = 1; i < steps; i++)
        line.push(at(i, deep(i) * (0.4 + roll() * 0.16)));
      line.push(at(steps, 0));
      for (let i = steps - 1; i > 0; i--)
        line.push(at(i, -deep(i) * ((i % 2 ? 0.75 : 0.3) + roll() * 0.25)));
      // Through the middles of its sides, so that it has no corners.
      const middle = (i: number) => {
        const [ax, ay] = line[i % line.length];
        const [bx, by] = line[(i + 1) % line.length];
        return `${n1((ax + bx) / 2)} ${n1((ay + by) / 2)}`;
      };
      return `M${middle(0)}${line
        .map((_, i) => {
          const [x, y] = line[(i + 1) % line.length];
          return `Q${n1(x)} ${n1(y)} ${middle(i + 1)}`;
        })
        .join("")}Z`;
    })
    .join("");

/** Snow on an animal, over its fur and its hat: in the snow theme alone (the user's wish),
    and only on pages where it snows hard. */
export const Settled = ({ d }: { d: string }) => (
  <g className="sn-settled">
    {/* its shade, which parts it from white fur */}
    <path d={d} fill="#5f739b" opacity=".34" transform="translate(0 3.500)" />
    <path d={d} fill="#f8fbff" />
  </g>
);

/* ----- what is in the air ----- */

/** Over what each scene has itself. The first ones fall in every theme; the rest only in
    the snow. */
const flakes = (() => {
  const roll = dice(2711);
  return Array.from({ length: 60 }, (_, i) => ({
    className: i < 28 ? "" : "is-heavy",
    style: {
      left: `${n1(roll() * 100)}%`,
      "--s": n1(0.4 + roll() * 0.8),
      "--o": n1(0.4 + roll() * 0.4),
      "--x": n1((roll() - 0.5) * 7),
      "--duration": `${n1(11 + roll() * 10)}s`,
      "--delay": `${n1(-roll() * 21)}s`,
    } as CSSProperties,
  }));
})();
/** The snow falls on from page to page: only its first and last page fade it. */
export const MoreSnow = memo(function MoreSnow({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <div
      className={`more-snow ${shown ? "is-shown" : ""}`}
      data-theme={theme}
      aria-hidden="true"
    >
      {flakes.map(({ className, style }, i) => (
        <i key={i} className={className} style={style} />
      ))}
    </div>
  );
});
