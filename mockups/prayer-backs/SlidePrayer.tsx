import { memo, useId } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { Fir } from "./SlideFir";
import {
  Beanie,
  BEAR_FUR,
  BearBody,
  BearHead,
  DEEP_WINE,
  FAWN_FUR,
  FawnBody,
  FawnHead,
  HedgehogBody,
  Paws,
  RABBIT_FUR,
  RabbitBackBody,
  RabbitBackHead,
  RabbitBody,
  RabbitEars,
  RabbitFace,
  Shut,
  SnowySpines,
  SPINES,
  WINE,
  WOOL,
} from "./SlideFriends";
import {
  dice,
  n1,
  Part,
  place,
  SlideScene,
  SnowField,
  Wood,
} from "./SlideScene";
import type { Spot } from "./SlideScene";
import { lying, Settled } from "./SlideSnow";
import "./slide-prayer.css";

/* The two prayer pages' own scenes, with the animals of the Q&A page and the band.

   Opening: they pray in the snow round a Bible and a lit candle on a stump, and small
   lights rise from the flame. Closing, the prayer for a blessing: they sit close together
   with their backs to us, over the village, while a soft light comes down on them.

   Drawn on the ground of SlideScene.tsx, with the animals of SlideFriends.tsx. The words
   reach from 266 to 1334 and down to 582 on the opening page, and to 449 on the closing
   one. They move slowly and calmly. */

/* ----- the opening prayer, from the front ----- */

const BearPrays = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-170, -250, 340, 275]} className="sc-breath">
      <BearBody />
      <path
        d="M-106-168C-128-116-84-84-22-100M106-168C128-116 84-84 22-100"
        fill="none"
        stroke="#e2dacd"
        strokeWidth="46"
        strokeLinecap="round"
      />
      <Paws y={-156} s={1.5} fill={BEAR_FUR} line="#c9bdae" />
    </Part>
    <Part
      on={on}
      box={[-130, -410, 260, 290]}
      pin={[0, -226]}
      className="sc-head"
    >
      <BearHead
        eyes={
          <>
            <Shut x={-40} y={-289} w={13} />
            <Shut x={45} y={-289} w={13} />
          </>
        }
      />
    </Part>
  </>
);

const RabbitPrays = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-70, -130, 140, 160]} className="sc-breath">
      <RabbitBody />
      <path
        d="M-36-94C-48-68-34-58-12-66M36-94C48-68 34-58 12-66"
        fill="none"
        stroke="#3f6470"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <Paws y={-98} s={0.78} fill={RABBIT_FUR} line="#b79d7e" />
      <g fill={RABBIT_FUR}>
        <ellipse cx="-22" cy="-2" rx="23" ry="12" />
        <ellipse cx="22" cy="-2" rx="23" ry="12" />
      </g>
      <path
        d="M-27 5v-6M-17 5v-6M17 5v-6M27 5v-6"
        stroke="#b79d7e"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={on}
      box={[-80, -285, 160, 190]}
      pin={[0, -112]}
      className="sc-head"
    >
      <RabbitEars />
      <RabbitFace
        eyes={
          <>
            <Shut x={-25} y={-149} />
            <Shut x={20} y={-149} />
          </>
        }
      />
    </Part>
  </>
);

const FawnPrays = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-80, -160, 160, 185]} className="sc-breath">
      <FawnBody />
      <path
        d="M-36-108C-50-78-34-66-11-76M36-108C50-78 34-66 11-76"
        fill="none"
        stroke="#96643f"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M-1-104C-10-104-14-92-14-78-14-70-7-66-1-67ZM1-104C10-104 14-92 14-78 14-70 7-66 1-67Z"
        fill="#4b3226"
      />
      <path
        d="M-30-6h-10M30-6h10"
        stroke="#96643f"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M-28 1h-8M28 1h8"
        stroke="#4b3226"
        strokeWidth="13"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={on}
      box={[-100, -280, 200, 190]}
      pin={[0, -136]}
      className="sc-head"
    >
      <FawnHead
        eyes={
          <>
            <Shut x={-24} y={-184} />
            <Shut x={20} y={-184} />
          </>
        }
      />
    </Part>
  </>
);

const HedgehogPrays = ({ on }: { on: Spot }) => (
  <Part on={on} box={[-80, -155, 160, 175]} className="sc-breath">
    <HedgehogBody
      eyes={
        <>
          <Shut x={-18} y={-63} w={8} />
          <Shut x={20} y={-63} w={8} />
        </>
      }
    />
    <path
      d="M-34-28Q-24-10-10-14M34-28Q24-10 10-14"
      fill="none"
      stroke="#d9bd96"
      strokeWidth="11"
      strokeLinecap="round"
    />
    <Paws y={-33} s={0.55} fill="#e2c79f" line="#b8986c" />
    <g fill="#c9a985">
      <ellipse cx="-19" cy="3" rx="16" ry="8" />
      <ellipse cx="19" cy="3" rx="16" ry="8" />
    </g>
    <Beanie />
  </Part>
);

/** The stump with the Bible open on it, and the candle. */
const Altar = () => (
  <>
    <svg
      className="sc-still"
      viewBox="690 730 220 160"
      style={place(690, 730, 220, 160)}
    >
      <ellipse cx="800" cy="880" rx="98" ry="10" fill="#0b1c2a" opacity=".22" />
      <path
        d="M728 818C730 850 726 866 712 880 740 876 752 888 772 880 790 888 812 886 828 880 848 888 862 874 888 880 874 866 870 850 872 818Z"
        fill="#6a4a37"
      />
      <path
        d="M838 822C842 850 842 866 838 883 854 880 866 874 888 880 874 866 870 850 872 818Z"
        fill="#3a251d"
        opacity=".4"
      />
      <path
        d="M748 836V864M770 842V872M796 838V868M822 844V872M852 838V862"
        stroke="#4d3427"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="800" cy="818" rx="73" ry="17" fill="#c89f72" />
      <ellipse
        cx="800"
        cy="818"
        rx="52"
        ry="11"
        fill="none"
        stroke="#a37a51"
        strokeWidth="2.500"
      />
      {/* the candle, behind the book */}
      <path d="M770 806V752Q785 746 800 752V806Z" fill="#f6ecd6" />
      <path
        d="M790 750Q797 750 800 752V806H790ZM770 756q5 0 5 9 0 5 3 4V754Z"
        fill="#d9c7a2"
      />
      <path d="M785 751V743" stroke="#5b3b26" strokeWidth="2.500" />
      {/* the book */}
      <path
        d="M742 792 800 806 858 792 866 822 800 836 734 822Z"
        fill="#7d2a34"
      />
      <path
        d="M746 790Q776 780 800 798 824 780 854 790L861 816Q828 808 800 826 772 808 739 816Z"
        fill="#f8efdb"
      />
      <path d="M800 798V826" stroke="#cbb793" strokeWidth="2.500" />
      <path
        d="M756 794Q776 790 792 801M754 801Q775 797 791 808M752 808Q774 804 790 815M844 794Q824 790 808 801M846 801Q825 797 809 808"
        fill="none"
        stroke="#b7a27e"
        strokeWidth="2.200"
        strokeLinecap="round"
      />
      <path d="M812 802 816 838 821 832 827 836 822 800Z" fill="#b0893f" />
    </svg>
    <svg
      className="pr-flame"
      viewBox="0 0 24 44"
      style={place(773, 704, 24, 44)}
    >
      <path
        d="M12 0C21 14 24 24 21 33 19 40 16 44 12 44S5 40 3 33C0 24 5 14 12 0Z"
        fill="#ffc766"
      />
      <path
        d="M12 16C17 25 18 31 17 36 16 41 14 43 12 43S8 41 7 36C6 31 8 25 12 16Z"
        fill="#fff6d8"
      />
    </svg>
  </>
);

/** Small lights that rise from the flame, one after another. */
const sparks = (() => {
  const roll = dice(1207);
  return Array.from({ length: 16 }, (_, i) => ({
    ...place(785 + (roll() - 0.5) * 50, 706, 7, 7),
    "--x": n1((roll() - 0.5) * 520),
    "--y": n1(-(190 + roll() * 330)),
    "--s": n1(0.6 + roll() * 0.8),
    "--at": `${n1(-i * 0.72)}s`,
  })) as CSSProperties[];
})();

const Opening = () => (
  <>
    <SnowField>
      <i className="sc-glow" style={place(420, 470, 760, 540)} />
    </SnowField>
    <BearPrays on={{ x: 432, y: 868, s: 0.72 }} />
    <HedgehogPrays on={{ x: 612, y: 878, s: 0.98 }} />
    <FawnPrays on={{ x: 1150, y: 866, s: 0.98 }} />
    <RabbitPrays on={{ x: 990, y: 878, s: 0.92 }} />
    <Altar />
    {sparks.map((style, i) => (
      <i key={i} className="pr-spark" style={style} />
    ))}
  </>
);

/* ----- the prayer for a blessing, from behind ----- */

/** The snow on those of them drawn here. */
const SNOW = {
  bear: lying([0, -292, 98, 84, -34, 32, 17], [-72, -352, 27, 27, -58, 40, 10]),
  bearMore: lying([72, -352, 27, 27, -40, 58, 10]),
  fawn: lying([0, -188, 42, 44, -44, 36, 11]),
  fawnMore: lying(
    [-60, -210, 26, 13, -52, 48, 7],
    [60, -210, 26, 13, -48, 52, 7],
  ),
  fox: lying([0, -150, 52, 50, -34, 30, 12]),
  foxMore: lying([-38, -216, 8, 11, -80, 70, 7], [38, -216, 8, 11, -70, 80, 7]),
  penguin: lying([0, -114, 39, 46, -62, -18, 10]),
  penguinMore: lying([0, -114, 39, 46, 18, 58, 9]),
  bobble: lying([0, -167, 12, 12, -70, 62, 8]),
};
const BearBack = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-150, -250, 300, 275]} className="sc-breath">
      <path
        d="M-126-4C-150-104-134-196-78-228-40-246 40-246 78-228 134-196 150-104 126-4Q0 18-126-4Z"
        fill={BEAR_FUR}
      />
      <path
        d="M40-236C134-212 150-104 126-4 100 3 74 6 48 8 104-60 104-170 40-236Z"
        fill="#8f9fae"
        opacity=".3"
      />
      <circle cy="-26" r="25" fill="#fffcf5" />
      <path
        d="M-16-8Q0 6 18-10 6 2-16-8Z"
        stroke="#d9d0c2"
        strokeWidth="4"
        fill="none"
      />
    </Part>
    <Part
      on={on}
      box={[-130, -400, 260, 280]}
      pin={[0, -226]}
      className="sc-head"
    >
      <circle cx="-72" cy="-352" r="27" fill="#e9e1d4" />
      <circle cx="72" cy="-352" r="27" fill="#d9d2c9" />
      <path
        d="M-98-288C-98-342-54-376 0-376S98-342 98-288C98-236 54-210 0-210S-98-236-98-288Z"
        fill={BEAR_FUR}
      />
      <path
        d="M38-370C78-356 98-330 98-288 98-236 54-210 0-210 56-236 78-306 38-370Z"
        fill="#8f9fae"
        opacity=".24"
      />
      <Settled d={SNOW.bear} />
      <Settled d={SNOW.bearMore} />
      <path
        d="M-92-230C-54-202 54-202 92-230 102-216 102-198 92-188 46-164-46-164-92-188-102-198-102-216-92-230Z"
        fill={WINE}
      />
      <path d="M22-182 56-190 74-104 40-96Z" fill={DEEP_WINE} />
      <path
        d="M-68-216-72-184M-40-208-43-174M-10-206-10-171M20-207 21-173M50-212 54-179M76-221 82-190M30-138 62-146"
        stroke={WOOL}
        strokeWidth="5"
      />
      <path
        d="M44-96 46-87M55-98 57-90M66-101 69-93"
        stroke={WOOL}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Part>
  </>
);
/** The bear's arms, round those beside it. */
const BearArms = ({ on }: { on: Spot }) => (
  <Part on={on} box={[-240, -220, 480, 160]} className="sc-breath">
    <path
      d="M-96-168C-126-164-150-150-176-126"
      fill="none"
      stroke="#ece4d7"
      strokeWidth="44"
      strokeLinecap="round"
    />
    <path
      d="M96-168C126-164 150-150 176-126"
      fill="none"
      stroke="#dcd5cb"
      strokeWidth="44"
      strokeLinecap="round"
    />
    <path
      d="M-190-118l-6 9M-180-111l-4 10M190-118l6 9M180-111l4 10"
      stroke="#b9ab9d"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </Part>
);

const RabbitBack = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-60, -130, 120, 150]} className="sc-breath">
      <RabbitBackBody />
    </Part>
    <Part
      on={on}
      box={[-80, -285, 160, 190]}
      pin={[0, -112]}
      className="sc-head"
    >
      <RabbitBackHead />
    </Part>
  </>
);
const FawnBack = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-70, -160, 140, 180]} className="sc-breath">
      <path
        d="M-48-2C-62-66-42-140 0-146 42-140 62-66 48-2Q0 12-48-2Z"
        fill={FAWN_FUR}
      />
      <path
        d="M14-145C46-132 62-66 48-2 36 2 26 4 14 5 36-40 38-100 14-145Z"
        fill="#5c3822"
        opacity=".24"
      />
      <g fill="#ead3af">
        <circle cx="-26" cy="-98" r="4.500" />
        <circle cx="-34" cy="-78" r="4" />
        <circle cx="-20" cy="-76" r="4" />
        <circle cx="-34" cy="-56" r="4" />
        <circle cx="24" cy="-98" r="4.500" />
        <circle cx="34" cy="-78" r="4" />
        <circle cx="20" cy="-76" r="4" />
        <circle cx="34" cy="-56" r="4" />
      </g>
      <path d="M0-46C14-36 17-18 0 0-17-18-14-36 0-46Z" fill="#f6ecdc" />
      <path d="M0-46C8-38 10-28 0-22-10-28-8-38 0-46Z" fill="#8a5a3a" />
    </Part>
    <Part
      on={on}
      box={[-100, -280, 200, 190]}
      pin={[0, -136]}
      className="sc-head"
    >
      <g stroke="#6d4a33" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M-17-222Q-30-240-27-262M-28-244Q-39-250-41-258" />
        <path d="M17-222Q30-240 27-262M28-244Q39-250 41-258" />
      </g>
      <path
        d="M-30-206C-50-228-76-226-88-214-80-194-52-184-30-192Z"
        fill={FAWN_FUR}
      />
      <path
        d="M30-206C50-228 76-226 88-214 80-194 52-184 30-192Z"
        fill="#96643f"
      />
      <path
        d="M-42-188C-42-218-24-232 0-232S42-218 42-188C42-160 26-136 0-136S-42-160-42-188Z"
        fill={FAWN_FUR}
      />
      <path
        d="M16-229C32-224 42-210 42-188 42-160 26-136 0-136 28-158 34-200 16-229Z"
        fill="#5c3822"
        opacity=".22"
      />
      <Settled d={SNOW.fawn} />
      <Settled d={SNOW.fawnMore} />
      <path
        d="M-38-146C-16-130 16-130 38-146L42-124C20-108-20-108-42-124Z"
        fill={WINE}
      />
      <path d="M-36-122-46-82-24-78-14-114Z" fill={DEEP_WINE} />
      <path
        d="M-28-139-31-117M-12-134-13-112M6-134 7-112M24-138 27-116M-42-97-21-92"
        stroke={WOOL}
        strokeWidth="3.500"
      />
    </Part>
  </>
);

const HedgehogBack = ({ on }: { on: Spot }) => (
  <Part on={on} box={[-80, -155, 160, 175]} className="sc-breath">
    <path d={SPINES[0]} fill="#4d382e" />
    <path d={SPINES[1]} fill="#5d4537" />
    <path d={SPINES[2]} fill="#6f5443" />
    <SnowySpines />
    <path
      d="M-26-52-20-62-14-52M-2-40 4-50 10-40M18-58 24-68 30-58M-30-24-24-34-18-24M16-20 22-30 28-20M-8-14-2-24 4-14"
      fill="none"
      stroke="#8c6d58"
      strokeWidth="3.500"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <g transform="translate(0 2)">
      <Beanie />
    </g>
  </Part>
);

const FoxBack = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[10, -110, 130, 130]} pin={[24, -8]} className="pr-tail">
      <path
        d="M18-20C60-2 88-22 84-54 82-78 98-96 116-92 132-60 126-8 84 6 58 14 32 10 16 2Z"
        fill="#b9683a"
      />
      <path
        d="M85-62C84-80 98-96 116-92 122-80 124-64 122-50 112-60 106-50 100-58 94-50 90-54 85-62Z"
        fill="#f3e6d2"
      />
    </Part>
    <Part on={on} box={[-60, -140, 120, 160]} className="sc-breath">
      <path
        d="M-42-2C-54-66-38-122 0-126 38-122 54-66 42-2Q0 10-42-2Z"
        fill="#c4733f"
      />
      <path
        d="M12-125C40-114 54-62 42-2 32 2 22 4 12 4 32-36 34-86 12-125Z"
        fill="#6b2f17"
        opacity=".24"
      />
    </Part>
    <Part
      on={on}
      box={[-80, -240, 160, 160]}
      pin={[0, -116]}
      className="sc-head"
    >
      <path d="M-44-168-42-222Q-40-228-34-222L-6-194Z" fill="#c4733f" />
      <path d="M44-168 42-222Q40-228 34-222L6-194Z" fill="#ac6236" />
      <path d="M-43-198-42-222Q-40-228-34-222L-22-210Z" fill="#4a2c22" />
      <path d="M43-198 42-222Q40-228 34-222L22-210Z" fill="#4a2c22" />
      <path
        d="M-52-156C-50-186-28-200 0-200S50-186 52-156C48-128 26-114 0-114S-48-128-52-156Z"
        fill="#c4733f"
      />
      <path
        d="M20-197C40-190 51-176 52-156 48-128 26-114 0-114 30-130 38-166 20-197Z"
        fill="#6b2f17"
        opacity=".22"
      />
      <Settled d={SNOW.fox} />
      <Settled d={SNOW.foxMore} />
      <path
        d="M-36-126C-16-112 16-112 36-126L40-106C20-90-20-90-40-106Z"
        fill="#c9a45c"
      />
      <path d="M-8-98 12-98 14-62-8-62Z" fill="#b48f4a" />
      <path
        d="M-27-120-30-100M-12-115-13-95M4-115 4-95M20-118 22-98"
        stroke="#8f2f3a"
        strokeWidth="3.500"
      />
    </Part>
  </>
);

const PenguinBack = ({ on }: { on: Spot }) => (
  <>
    <Part on={on} box={[-80, -150, 160, 170]} className="sc-breath">
      <path
        d="M-42-90C-62-74-70-46-66-26-54-30-44-44-40-58ZM42-90C62-74 70-46 66-26 54-30 44-44 40-58Z"
        fill="#262c38"
      />
      <path
        d="M-50-4C-60-76-40-142 0-142S60-76 50-4Q0 12-50-4Z"
        fill="#39414f"
      />
      <path
        d="M14-140C46-128 60-70 50-4 40 0 28 3 16 4 38-40 40-100 14-140Z"
        fill="#141924"
        opacity=".35"
      />
      <path d="M-14 0 0-20 14 0 0 10Z" fill="#262c38" />
      <path
        d="M-44-86C-20-72 20-72 44-86L48-68C22-54-22-54-48-68Z"
        fill="#4c7480"
      />
      <path d="M12-62 30-66 34-30 16-26Z" fill="#3f6470" />
      <path
        d="M-28-79-30-60M-10-75-11-56M8-75 9-56M26-79 28-60M14-44 32-48"
        stroke={WOOL}
        strokeWidth="3.500"
      />
      <path
        d="M-38-112C-40-146-18-160 0-160S40-146 38-112C18-122-18-122-38-112Z"
        fill={WINE}
      />
      <path
        d="M-30-132l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6"
        fill="none"
        stroke={WOOL}
        strokeWidth="3"
      />
      <path
        d="M-40-110Q0-126 40-110"
        fill="none"
        stroke="#efe3cb"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <Settled d={SNOW.penguin} />
      <Settled d={SNOW.penguinMore} />
    </Part>
    <Part on={on} box={[-16, -184, 32, 32]}>
      <circle cy="-167" r="12" fill="#efe3cb" />
      <Settled d={SNOW.bobble} />
    </Part>
  </>
);

/** The village down in the valley. */
const houses = [
  { x: 300, y: 742, s: 1, wall: "#6d5a45" },
  { x: 356, y: 752, s: 1.25, wall: "#7d3a40" },
  { x: 1180, y: 752, s: 1.2, wall: "#5c6b52" },
  { x: 1236, y: 744, s: 0.95, wall: "#84604a" },
  { x: 1290, y: 750, s: 1.15, wall: "#7d3a40" },
  { x: 176, y: 746, s: 0.85, wall: "#5c6b52" },
  { x: 1410, y: 748, s: 0.85, wall: "#6d5a45" },
];
const House = ({ x, y, s, wall }: (typeof houses)[number]) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M6-34h6v12h-6Z" fill="#4c3a34" />
    <path d="M-15 0V-18L0-31 15-18V0Z" fill={wall} />
    <path d="M-3 0v-10h7V0Z" fill="#3b2a24" />
    <path
      d="M-19-16-1.500-33Q0-34.500 1.500-33L19-16Q17-13 13.500-15L0-27.500-13.500-15Q-17-13-19-16ZM5-36h8v3H5Z"
      className="sc-tiles"
    />
    <path d="M-12-13h6v7h-6ZM7.500-13h5v7h-5ZM-2-21h4v4h-4Z" fill="#ffd98a" />
  </g>
);

/** Curtains of light over the sky, in strips from left to right that are never alike. */
const curtains = (() => {
  const roll = dice(641);
  return [0, 1].map((i) => {
    let bright = 0.5;
    return Array.from({ length: 200 }, (_, k) => {
      const x = -900 + k * 17;
      bright = Math.min(1, Math.max(0.12, bright + (roll() - 0.5) * 0.42));
      const foot =
        (i ? 170 : 250) +
        70 * Math.sin(x / 260 + i * 2.2) +
        24 * Math.sin(x / 97 + i);
      const tall = 190 + 70 * Math.sin(x / 170 + i * 3) + roll() * 46;
      return {
        x,
        y: n1(foot - tall),
        tall: n1(tall),
        o: n1(bright * 10) / 10,
      };
    });
  });
})();
const Aurora = () => {
  const id = useId();
  return curtains.map((strips, i) => (
    <svg
      key={i}
      className={`pr-aurora is-${i}`}
      viewBox="0 0 1600 420"
      style={place(0, 0, 1600, 420)}
    >
      <linearGradient id={`${id}${i}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" className="pr-light" stopOpacity="0" />
        <stop offset=".5" className="pr-light" stopOpacity=".32" />
        <stop offset=".86" className="pr-light" stopOpacity=".9" />
        <stop offset="1" className="pr-light" stopOpacity="0" />
      </linearGradient>
      {strips.map(({ x, y, tall, o }) => (
        <rect
          key={x}
          x={x}
          y={y}
          width="19"
          height={tall}
          opacity={o}
          fill={`url(#${id}${i})`}
        />
      ))}
    </svg>
  ));
};

/** Flecks of light that come down on them. */
const flecks = (() => {
  const roll = dice(2027);
  return Array.from({ length: 34 }, () => {
    const x = 800 + (roll() - 0.5) * 860;
    return {
      ...place(x, 440, 6, 6),
      "--x": n1((roll() - 0.5) * 70),
      "--s": n1(0.6 + roll() * 0.9),
      "--long": `${n1(9 + roll() * 6)}s`,
      "--at": `${n1(-roll() * 15)}s`,
    } as CSSProperties;
  });
})();

const BEAR: Spot = { x: 800, y: 868, s: 0.72 };
const Closing = () => (
  <>
    <svg
      className="sc-still"
      viewBox="0 600 1600 300"
      style={place(0, 600, 1600, 300)}
    >
      <path
        className="sc-hill-far"
        d="M-1700 720C-1200 640-500 660-160 700 60 640 240 640 420 686 560 716 700 690 820 696 980 704 1080 660 1240 656 1420 652 1560 690 1760 700 2200 650 2800 660 3300 720V960H-1700Z"
      />
      <Wood
        trees={[
          [176, 700, 60],
          [214, 694, 84],
          [470, 716, 46],
          [510, 720, 60],
          [560, 722, 40],
          [986, 720, 44],
          [1030, 718, 62],
          [1072, 716, 42],
          [1372, 704, 80],
          [1416, 708, 56],
        ]}
      />
      <path
        className="sc-hill-near"
        d="M-1700 740C-900 700-200 720 120 724 420 744 620 716 820 720 1040 726 1220 748 1480 726 1900 700 2700 720 3300 740V960H-1700Z"
      />
      {houses.map((house) => (
        <House key={house.x} {...house} />
      ))}
      <Wood
        trees={[
          [252, 762, 54],
          [462, 770, 48],
          [1158, 768, 40],
          [1346, 768, 60],
        ]}
      />
      <path
        className="sc-snow"
        d="M-1700 850C-900 840-200 850 100 846 340 838 540 806 800 802 1060 806 1260 838 1500 846 1900 850 2600 842 3300 850V960H-1700Z"
      />
    </svg>
    <i className="pr-beam" style={place(260, 420, 1080, 760)} />
    <Fir style={place(-94, 566, 214, 330)} />
    <Fir style={place(1480, 566, 214, 330)} flip />
    <PenguinBack on={{ x: 456, y: 868, s: 0.96 }} />
    <HedgehogBack on={{ x: 566, y: 872, s: 0.94 }} />
    <RabbitBack on={{ x: 668, y: 870, s: 0.9 }} />
    <FoxBack on={{ x: 1058, y: 870, s: 0.98 }} />
    <FawnBack on={{ x: 938, y: 870, s: 0.92 }} />
    <BearBack on={BEAR} />
    <BearArms on={BEAR} />
    <svg
      className="sc-still"
      viewBox="0 840 1600 60"
      style={place(0, 840, 1600, 60)}
    >
      <path
        className="sc-drift"
        d="M-1700 886C-900 876-200 884 160 884 340 882 400 868 500 868 600 864 700 870 800 868 920 866 1020 872 1120 868 1240 872 1300 882 1460 884 1900 886 2700 878 3300 886V960H-1700Z"
      />
    </svg>
    {flecks.map((style, i) => (
      <i key={i} className="pr-fleck" style={style} />
    ))}
  </>
);

export const SlidePrayer = memo(function SlidePrayer({
  theme,
  prayer,
  shown,
}: {
  theme: SceneTheme;
  prayer: "opening" | "closing";
  shown: boolean;
}) {
  return (
    <SlideScene
      className="slide-prayer"
      theme={theme}
      shown={shown}
      top={prayer === "closing" && <Aurora />}
    >
      {prayer === "opening" ? <Opening /> : <Closing />}
    </SlideScene>
  );
});
