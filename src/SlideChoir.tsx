import { memo } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Lamp, Notes, Still } from "./SlideFigure";
import type { Who } from "./SlideFigure";
import { RABBIT_FUR, RabbitBackBody, RabbitBackHead } from "./SlideFriends";
import { n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import "./slide-choir.css";

/* The page that announces the church's own choir: the friends in gowns, in two rows on
   wooden steps before the arches of a choir stall, singing round a grand piano that a rabbit plays.

   Drawn on the ground of SlideScene.tsx. The words reach down to 528, so all of it stays
   below 560. */

const BACK: readonly Who[] = [
  "fawn",
  "rabbit",
  "fox",
  "bear",
  "penguin",
  "fox",
  "fawn",
];
const FRONT: readonly (readonly [Who, number])[] = [
  ["rabbit", 366],
  ["fox", 490],
  ["penguin", 614],
  ["fawn", 986],
  ["rabbit", 1110],
  ["penguin", 1234],
];

/** One arch of the stall, 124 wide: its middle, and how far down its top is. */
const Arch = ({ x, top }: { x: number; top: number }) => (
  <>
    <path
      d={`M${x - 62} 800V${top + 74}Q${x - 58} ${top + 26} ${x} ${top}Q${x + 58} ${top + 26} ${x + 62} ${top + 74}V800Z`}
      fill="#6d4a36"
    />
    <path
      d={`M${x - 46} 800V${top + 80}Q${x - 42} ${top + 42} ${x} ${top + 20}Q${x + 42} ${top + 42} ${x + 46} ${top + 80}V800Z`}
      fill="#4a3226"
    />
    <path
      d={`M${x} ${top + 22}V800M${x - 44} ${top + 92}H${x + 44}`}
      stroke="#6d4a36"
      strokeWidth="6"
    />
    <path
      d={`M${x - 62} ${top + 74}Q${x - 58} ${top + 26} ${x} ${top}`}
      fill="none"
      stroke="#8f6749"
      strokeWidth="4"
    />
    <path
      d={`M${x - 66} ${top + 76}C${x - 66} ${top + 36} ${x - 34} ${top + 2} ${x} ${top - 12}C${x + 34} ${top + 2} ${x + 66} ${top + 36} ${x + 66} ${top + 76}Q${x + 60} ${top + 82} ${x + 55} ${top + 70}C${x + 46} ${top + 36} ${x + 26} ${top + 18} ${x} ${top + 9}C${x - 26} ${top + 18} ${x - 46} ${top + 36} ${x - 55} ${top + 70}Q${x - 60} ${top + 82} ${x - 66} ${top + 76}Z`}
      className="sc-roof is-heap"
    />
  </>
);

/** A step of the stand, from its left to its right end, with a rail of fir twigs. */
const Step = ({
  left,
  right,
  top,
  foot,
}: {
  left: number;
  right: number;
  top: number;
  foot: number;
}) => (
  <>
    <path d={`M${left} ${top}H${right}V${foot}H${left}Z`} fill="#7a5640" />
    <path
      d={`M${left} ${(top + foot) / 2 + 5}H${right}`}
      stroke="#5b3f2f"
      strokeWidth="3"
    />
    <path
      d={`M${left - 8} ${top}H${right + 8}V${top + 9}H${left - 8}Z`}
      fill="#a97e59"
    />
    <path
      d={`M${left - 8} ${top + 9}H${right + 8}V${top + 14}H${left - 8}Z`}
      fill="#3a251d"
      opacity=".35"
    />
  </>
);
const Stand = () => (
  <Still>
    <ellipse cx="800" cy="884" rx="560" ry="10" fill="#0b1c2a" opacity=".2" />
    {[428, 552, 676, 800, 924, 1048, 1172].map((x) => (
      <Arch key={x} x={x} top={588 + Math.abs(x - 800) * 0.1} />
    ))}
    <Step left={330} right={1270} top={786} foot={864} />
    <Step left={290} right={1310} top={852} foot={884} />
  </Still>
);

/** A grand piano seen from its keys, in dark lacquer against the wood of the steps. Its lid
    is low, so that the bear behind keeps its book in sight. */
const LACQUER = "#39323c";
const LACQUER_DARK = "#231e27";
const LACQUER_LIGHT = "#6a5e6e";
const BRASS = "#d3a95c";
const KEYS = { white: 21, width: 178 / 21 };
const Piano = () => {
  /** The keys fan out a little towards us. */
  const key = (i: number, to: number) => {
    const at = 28 + i * KEYS.width;
    return `M${n1(at)} 116L${n1(117 + (at - 117) * (1 + (to - 116) * 0.005))} ${to}`;
  };
  return (
    <svg viewBox="0 0 234 200" style={place(695, 708, 210.6, 180)}>
      <ellipse cx="117" cy="194" rx="112" ry="7" fill="#0b1c2a" opacity=".28" />
      <path
        d="M24 94C24 66 50 46 98 44C138 43 146 58 176 60C202 62 212 74 210 94Z"
        fill={LACQUER_DARK}
      />
      <path
        d="M33 94C34 70 58 52 99 50C133 49 142 64 173 66C194 68 201 77 201 94Z"
        fill={LACQUER}
      />
      <path
        d="M44 82C51 66 69 57 94 55"
        fill="none"
        stroke={LACQUER_LIGHT}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M184 96 168 67" stroke={BRASS} strokeWidth="4" />
      <path d="M24 90H210L218 102H16Z" fill={BRASS} />
      <path
        d="M36 92 30 101M56 92 52 101M76 92 74 101M158 92 160 101M178 92 182 101M198 92 204 101"
        stroke="#9d7a3c"
        strokeWidth="2"
      />
      <path d="M86 66 117 70 148 66V97H86Z" fill={LACQUER_DARK} />
      <path
        d="M90 60Q105 59 117 65Q129 59 144 60V92Q129 91 117 97Q105 91 90 92Z"
        fill="#f6ead0"
      />
      <path
        d="M117 65V96M96 69 111 72M96 77 111 80M96 85 111 88M123 72 138 69M123 80 138 77M123 88 138 85"
        stroke="#a8926a"
        strokeWidth="1.800"
        strokeLinecap="round"
      />
      <path d="M112 142V180M122 142V180" stroke={BRASS} strokeWidth="3" />
      <path
        d="M22 140H42L37 190H27ZM192 140H212L207 190H197Z"
        fill={LACQUER_DARK}
      />
      <path
        d="M32 193h.01M202 193h.01"
        stroke={BRASS}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M14 99H220C223 99 224 101 224 103V117H10V103C10 101 11 99 14 99Z"
        fill={LACQUER}
      />
      <path d="M20 104H214" stroke={LACQUER_LIGHT} strokeWidth="3" />
      <path d="M28 116H206L213 131H21Z" fill="#f8f3e6" />
      <path
        d={Array.from({ length: KEYS.white - 1 }, (_, i) =>
          key(i + 1, 131),
        ).join("")}
        stroke="#b9b0a6"
        strokeWidth="1.100"
      />
      <path
        d={[1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20]
          .map((i) => key(i, 125))
          .join("")}
        stroke={LACQUER_DARK}
        strokeWidth="4.400"
      />
      <path d="M10 112H28L22 133H8ZM224 112H206L212 133H226Z" fill={LACQUER} />
      <path
        d="M8 131H226V139C226 142 224 144 221 144H13C10 144 8 142 8 139Z"
        fill={LACQUER_DARK}
      />
      <path d="M18 136H216" stroke={LACQUER} strokeWidth="2.400" />
      <path
        d="M86 168 80 196M148 168 154 196"
        stroke={LACQUER_DARK}
        strokeWidth="6"
      />
      <path
        d="M76 158C76 153 80 152 84 152H150C154 152 158 153 158 158V163H76Z"
        fill="#a13a45"
      />
      <path
        d="M84 156H132"
        stroke="#c4636a"
        strokeWidth="2.400"
        strokeLinecap="round"
      />
      <path d="M75 163H159V170H75Z" fill={LACQUER} />
    </svg>
  );
};

/** The rabbit on the stool, its back to us, whose paws press the keys in turn. Its ears stay
    below the mouth of the bear behind. */
const PIANIST = { x: 800, y: 853, s: 0.55 };
const Pianist = () => (
  <>
    {[-1, 1].map((way) => (
      <Part
        key={way}
        on={PIANIST}
        box={[-125, -110, 250, 80]}
        pin={[way * 36, -84]}
        className={`ch-arm ${way < 0 ? "is-left" : ""}`}
      >
        <path
          d={`M${way * 34}-84Q${way * 74}-88 ${way * 88}-62`}
          fill="none"
          stroke="#3f6470"
          strokeWidth="21"
          strokeLinecap="round"
        />
        <path
          d={`M${way * 80}-73 ${way * 95}-64`}
          stroke="#eadfc8"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx={way * 91} cy="-56" rx="13" ry="11" fill={RABBIT_FUR} />
      </Part>
    ))}
    <Part on={PIANIST} box={[-60, -130, 120, 150]} className="sc-breath">
      <RabbitBackBody />
    </Part>
    <Part
      on={PIANIST}
      box={[-80, -285, 160, 190]}
      pin={[0, -112]}
      className="ch-nod"
    >
      <RabbitBackHead />
    </Part>
  </>
);

export const SlideChoir = memo(function SlideChoir({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-choir" theme={theme} shown={shown}>
      <SnowField>
        <i className="sc-glow" style={place(330, 560, 940, 420)} />
      </SnowField>
      <Lamp x={206} />
      <Lamp x={1394} />
      <Stand />
      {BACK.map((who, i) => (
        <Figure
          key={i}
          who={who}
          x={428 + i * 124}
          y={790}
          size={1.08}
          robe
          hold="book"
          move={`cr-sway is-singing ${i % 2 ? "is-other" : ""}`}
        />
      ))}
      {FRONT.map(([who, x], i) => (
        <Figure
          key={x}
          who={who}
          x={x}
          y={858}
          size={1.16}
          robe
          hold="book"
          move={`cr-sway is-singing ${i % 2 ? "" : "is-other"}`}
        />
      ))}
      <Piano />
      <Pianist />
      <Notes
        at={[
          [268, 716, 0, 0],
          [236, 744, 1.7, 1],
          [284, 690, 3.4, 0],
          [1310, 716, 0.8, 1],
          [1342, 748, 2.5, 0],
          [1294, 690, 4.2, 1],
        ]}
      />
    </SlideScene>
  );
});
