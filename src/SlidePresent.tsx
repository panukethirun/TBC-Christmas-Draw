import { n1 } from "./SlideScene";

/* Wrapped presents for the slides' scenes. Each stands on 0,0, its foot's middle. */

export const TEAL = "#4c7480";
export const GOLD = "#c09a4e";

/** Two loops, a knot and two ends. */
export const Bow = ({
  y,
  s = 1,
  fill,
  dark,
}: {
  y: number;
  s?: number;
  fill: string;
  dark: string;
}) => (
  <g transform={`translate(0 ${n1(y)}) scale(${n1(s * 10) / 10})`}>
    {[1, -1].map((way) => (
      <g key={way} transform={`scale(${way} 1)`}>
        <path d="M2 2C10 8 18 14 24 25L14 23 8 30C5 20 1 12-2 4Z" fill={dark} />
        <path d="M0 0C8-20 34-33 44-21 52-10 28 5 0 2Z" fill={fill} />
        <path d="M9-4C16-15 31-22 36-16 39-9 24-2 9-4Z" fill={dark} />
      </g>
    ))}
    <rect x="-8" y="-8" width="16" height="14" rx="6" fill={fill} />
    <path d="M-3-5v8M3-5v8" stroke={dark} strokeWidth="2" />
  </g>
);

interface Wrap {
  w: number;
  h: number;
  paper: string;
  /** The ribbon and its shaded side. */
  band: string;
  dark: string;
  print?: "dots" | "stripes" | "stars" | "checks";
}
/** What is printed on the paper, from side to side and h tall. */
const Print = ({ w, h, print }: Pick<Wrap, "w" | "h" | "print">) => {
  if (!print) return null;
  const step = print === "stripes" ? 14 : 22;
  const across = Math.max(2, Math.round(w / step));
  const down = Math.max(1, Math.round(h / 20));
  const x = (i: number) => n1(-w / 2 + (w * (i + 0.5)) / across);
  const y = (k: number) => n1(-h + (h * (k + 0.5)) / down);
  let d = "";
  if (print === "stripes")
    for (let i = 0; i < across; i++) d += `M${x(i)} 0V${-h}`;
  else if (print === "checks") {
    for (let i = 0; i < across; i++) d += `M${x(i)} 0V${-h}`;
    for (let k = 0; k < down; k++) d += `M${-w / 2} ${y(k)}H${w / 2}`;
  } else
    for (let k = 0; k < down; k++)
      for (let i = k % 2; i < across; i += 2)
        d +=
          print === "dots"
            ? `M${x(i)} ${y(k)}h.01`
            : `M${n1(x(i) - 5)} ${y(k)}h10M${n1(x(i) - 2.5)} ${n1(y(k) - 4.3)}l5 8.600M${n1(x(i) + 2.5)} ${n1(y(k) - 4.3)}l-5 8.600`;
  const wide = { dots: 5.5, stripes: 4, stars: 1.8, checks: 3 }[print];
  return (
    <path
      d={d}
      stroke="#f3e6cc"
      strokeWidth={wide}
      strokeLinecap={print === "dots" || print === "stars" ? "round" : "butt"}
      opacity={print === "checks" ? 0.22 : 0.42}
    />
  );
};
export const Chest = ({ w, h, paper, band, dark, print }: Wrap) => {
  const b = Math.max(9, w * 0.14);
  return (
    <>
      <rect x={-w / 2} y={-h} width={w} height={h} rx="4" fill={paper} />
      <Print w={w} h={h} print={print} />
      <rect x={n1(-b / 2)} y={-h} width={n1(b)} height={h} fill={band} />
      <rect
        x={n1(b / 2 - b * 0.3)}
        y={-h}
        width={n1(b * 0.3)}
        height={h}
        fill={dark}
      />
      <path
        d={`M${n1(w * 0.3)} 0V${-h}H${w / 2 - 4}Q${w / 2} ${-h} ${w / 2} ${-h + 4}V-4Q${w / 2} 0 ${w / 2 - 4} 0Z`}
        fill="#1a120f"
        opacity=".2"
      />
    </>
  );
};
export const Lid = ({ w, h, paper, band, dark }: Wrap) => {
  const b = Math.max(9, w * 0.13);
  return (
    <>
      <rect x={-w / 2} y={-h} width={w} height={h} rx="4" fill={paper} />
      <rect
        x={-w / 2}
        y={-h}
        width={w}
        height={n1(h * 0.34)}
        rx="4"
        fill="#fff"
        opacity=".14"
      />
      <rect x={n1(-b / 2)} y={-h} width={n1(b)} height={h} fill={band} />
      <rect
        x={n1(b / 2 - b * 0.3)}
        y={-h}
        width={n1(b * 0.3)}
        height={h}
        fill={dark}
      />
      <path
        d={`M${n1(w * 0.3)} 0V${-h}H${w / 2 - 4}Q${w / 2} ${-h} ${w / 2} ${-h + 4}V-4Q${w / 2} 0 ${w / 2 - 4} 0Z`}
        fill="#1a120f"
        opacity=".2"
      />
    </>
  );
};
export const Present = ({
  x = 0,
  y = 0,
  lean = 0,
  bow = true,
  ...wrap
}: Wrap & { x?: number; y?: number; lean?: number; bow?: boolean }) => {
  const { w, h, band, dark } = wrap;
  const lid = Math.max(9, h * 0.22);
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`}>
      <Chest {...wrap} h={h - lid} />
      <rect
        x={-w / 2}
        y={n1(-h + lid)}
        width={w}
        height="4"
        fill="#1a120f"
        opacity=".25"
      />
      <g transform={`translate(0 ${n1(-h + lid)})`}>
        <Lid {...wrap} w={w + 8} h={n1(lid)} />
      </g>
      {bow && (
        <Bow y={-h - 1} s={Math.min(1, w / 105)} fill={band} dark={dark} />
      )}
    </g>
  );
};
export const CREAM_BAND = { band: "#efe3cb", dark: "#cdb994" };
export const GOLD_BAND = { band: "#d2ad62", dark: "#a47f3c" };
export const WINE_BAND = { band: "#a13a45", dark: "#74232d" };
