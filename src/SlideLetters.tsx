import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Lamp, Lashes, Notes, Still, Worn } from "./SlideFigure";
import type { Age, Outfit, Who } from "./SlideFigure";
import { CAP, WINE, WOOL } from "./SlideFriends";
import { Bow, GOLD, TEAL } from "./SlidePresent";
import { place, SlideScene, SnowField } from "./SlideScene";
import "./slide-letters.css";

/* The page that announces the first of the children's songs, I'm a C: nine of them, small
   and older ones side by side, girls and boys, each with a letter on a stick. They spell
   CHRISTIAN as the song does, and hop one after another, a letter at a time.

   The words reach down to 515; all of this stays below 560. */

/** The letters, drawn as one line each round 0,0, 24 wide and 32 tall. */
const LETTERS = {
  C: "M11-10C5-20-12-18-12 0S5 20 11 10",
  H: "M-10-16V16M10-16V16M-10 0H10",
  R: "M-9 16V-16H1A9 9 0 0 1 1 2H-9M1 2 11 16",
  I: "M0-16V16M-7-16H7M-7 16H7",
  S: "M10-10C6-19-10-18-10-8-10 1 11-1 11 8 11 18-7 19-11 10",
  T: "M-12-16H12M0-16V16",
  A: "M-12 16 0-16 12 16M-7 5H7",
  N: "M-10 16V-16L10 16V-16",
} as const;
type Letter = keyof typeof LETTERS;

/** A letter on a stick held at 0,0, its middle so far up and so far to the right. */
const Sign = ({
  letter,
  up,
  lean = 0,
  paint,
}: {
  letter: Letter;
  up: number;
  lean?: number;
  paint: string;
}) => (
  <>
    <path
      d={`M${-lean * 0.15} 14L${lean} ${-up + 14}`}
      stroke="#a97e59"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <g transform={`translate(${lean} ${-up}) rotate(${lean ? -7 : -4})`}>
      <rect
        x="-28"
        y="-29"
        width="58"
        height="62"
        rx="11"
        fill="#0b1c2a"
        opacity=".22"
      />
      <rect x="-29" y="-31" width="58" height="62" rx="11" fill={paint} />
      <rect
        x="-24"
        y="-26"
        width="48"
        height="52"
        rx="7"
        fill="none"
        stroke={WOOL}
        strokeWidth="2"
        strokeDasharray="5 4"
        opacity=".7"
      />
      <path
        d={LETTERS[letter]}
        fill="none"
        stroke="#fbf3df"
        strokeWidth="7.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </>
);

const DRESS = (paint: string): Outfit => ({ kind: "dress", paint, trim: WOOL });
const DUNGAREES = (paint: string): Outfit => ({
  kind: "dungarees",
  paint,
  trim: GOLD,
});
/** Who holds which letter. `up`: how far above the paw the letter is, so that the older
    ones' stand in one line and the small ones' in another. `lean`: a small one's leans in
    over its own head, clear of the older one beside it. A bow makes one a girl. */
const SPELLERS: readonly {
  letter: Letter;
  who: Who;
  age: Age;
  up: number;
  lean?: number;
  paint: string;
  outfit?: Outfit;
  bow?: readonly [x: number, y: number, s: number, fill: string, dark: string];
  joy?: boolean;
}[] = [
  {
    letter: "C",
    who: "fox",
    age: "child",
    up: 84,
    paint: WINE,
    outfit: DRESS("#3f6470"),
    bow: [-32, -198, 0.9, "#6f9aa5", "#3f6470"],
  },
  {
    letter: "H",
    who: "hedgehog",
    age: "little",
    up: 98,
    lean: -46,
    paint: TEAL,
  },
  {
    letter: "R",
    who: "rabbit",
    age: "child",
    up: 90,
    paint: CAP,
    outfit: DUNGAREES("#6d4a36"),
    joy: true,
  },
  {
    letter: "I",
    who: "penguin",
    age: "little",
    up: 97,
    lean: -30,
    paint: "#a9803c",
    outfit: DRESS("#b56a68"),
    bow: [-30, -174, 0.85, "#e0a59a", "#b0675f"],
  },
  {
    letter: "S",
    who: "cub",
    age: "child",
    up: 74,
    paint: WINE,
    outfit: { kind: "waistcoat", paint: CAP, trim: GOLD },
  },
  {
    letter: "T",
    who: "rabbit",
    age: "little",
    up: 98,
    lean: -24,
    paint: TEAL,
    outfit: DRESS("#a13a45"),
    bow: [0, -194, 0.95, "#a13a45", "#6d2530"],
  },
  {
    letter: "I",
    who: "fawn",
    age: "child",
    up: 84,
    paint: CAP,
    outfit: DUNGAREES("#3f6470"),
  },
  {
    letter: "A",
    who: "hedgehog",
    age: "little",
    up: 98,
    lean: -46,
    paint: "#a9803c",
    bow: [-24, -108, 0.75, "#a13a45", "#6d2530"],
    joy: true,
  },
  {
    letter: "N",
    who: "penguin",
    age: "child",
    up: 84,
    paint: WINE,
    outfit: { kind: "waistcoat", paint: "#3f6470", trim: GOLD },
  },
];
/** The small ones are drawn last, in front of the older ones. */
const IN_ORDER = SPELLERS.map((speller, i) => ({ ...speller, i })).sort(
  (a, b) => +(a.age === "little") - +(b.age === "little"),
);
const SIZE: Record<Age, number> = { little: 0.86, child: 1.14 };

/** A low fence behind them, with fir twigs along it. */
const Fence = () => (
  <Still>
    <path
      d={Array.from({ length: 29 }, (_, i) => {
        const x = 282 + i * 37;
        return `M${x - 9} 866V786L${x} 774 ${x + 9} 786V866Z`;
      }).join("")}
      fill="#7a5640"
    />
    <path d="M262 802H1338V812H262ZM262 838H1338V848H262Z" fill="#5b3f2f" />
    <path
      className="sc-roof is-heap"
      d={Array.from({ length: 29 }, (_, i) => {
        const x = 282 + i * 37;
        return `M${x - 11} 787Q${x - 8} 770 ${x} 769T${x + 11} 787Q${x + 5} 781 ${x} 785T${x - 11} 787Z`;
      }).join("")}
    />
  </Still>
);

const Scene = () => (
  <>
    <SnowField>
      <i className="sc-glow" style={place(330, 600, 940, 380)} />
    </SnowField>
    <Fence />
    <Lamp x={206} />
    <Lamp x={1394} />
    {IN_ORDER.map(
      ({ letter, who, age, up, lean, paint, outfit, bow, joy, i }) => {
        const at = {
          who,
          age,
          x: 316 + i * 117,
          y: age === "little" ? 882 : 870,
          size: SIZE[age],
        };
        return (
          <div
            key={i}
            className="lt-turn"
            style={{ "--turn": i } as CSSProperties}
          >
            <Figure
              {...at}
              arms="wave"
              move="is-singing"
              joy={joy}
              outfit={outfit}
              carry={<Sign letter={letter} up={up} lean={lean} paint={paint} />}
            />
            {bow && (
              <Worn {...at}>
                {!joy && <Lashes who={who} />}
                <g transform={`translate(${bow[0]} ${bow[1]})`}>
                  <Bow y={0} s={bow[2]} fill={bow[3]} dark={bow[4]} />
                </g>
              </Worn>
            )}
          </div>
        );
      },
    )}
    <Notes
      at={[
        [262, 700, 0, 0],
        [240, 740, 2.6, 1],
        [1324, 700, 1.3, 1],
        [1346, 740, 3.9, 0],
      ]}
    />
  </>
);

export const SlideLetters = memo(function SlideLetters({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-letters" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
