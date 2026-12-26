import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import {
  BEAR_FUR,
  BearBody,
  BearHead,
  Beanie,
  Eyes,
  FAWN_FUR,
  FawnBody,
  FawnHead,
  FEATHER,
  HedgehogBody,
  INK,
  Joy,
  PenguinBody,
  PenguinHead,
  RABBIT_FUR,
  RABBIT_KNIT,
  RabbitBody,
  RabbitEars,
  RabbitFace,
  WINE,
  WOOL,
} from "./SlideFriends";
import { Mobiles } from "./SlideMobiles";
import { dice, n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import type { Spot } from "./SlideScene";
import "./slide-welcome.css";

/* The first page's scene: a timber church in the snow whose doors swing open as the page
   comes up, with a carpet out to the audience and the animals beside it, waving everyone
   in. All of it but the ground and the two trees is drawn larger and made smaller together
   (`wl-small`), so that the lit cross stays clear of the words, which stand a little higher
   here than in the file (`liftOf` in slideDeck.ts). A few ornaments hang above the words
   (SlideMobiles.tsx). */

/* ----- the church ----- */

/** Bulbs along the eaves of the long roof and up the gable. */
const bulbs = (() => {
  const at: [number, number][] = [];
  for (let x = 502; x <= 690; x += 23.5) at.push([x, 747], [1600 - x, 747]);
  for (let i = 0; i < 5; i++) {
    const t = i / 4.6;
    at.push([702 + 94 * t, 742 - 82 * t], [898 - 94 * t, 742 - 82 * t]);
  }
  return at;
})();
const BULB = ["#ffdf9a", "#c9545c", "#fff3d6", "#79b08c"];

const Window = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 794)`}>
    <rect x="-25" y="-28" width="50" height="52" rx="3" fill="#efe3cb" />
    <rect x="-20" y="-23" width="40" height="42" fill="#ffd98a" />
    <path d="M-20 19V-2Q-6 8 0-4 8 10 20-2V19Z" fill="#f2b765" opacity=".6" />
    <path d="M0-23V19M-20-3H20" stroke="#efe3cb" strokeWidth="4" />
    <path d="M-30 24H30V31H-30Z" fill="#5b3a2c" />
    <path
      d="M-31 25Q-30 17-20 19-10 14 0 18 12 14 20 18 31 17 31 25Z"
      className="sc-roof"
    />
  </g>
);

/** The cross on the gable, alight: its glow swells and sinks slowly. */
const CROSS = "M795 640V604H782V595H795V580H805V595H818V604H805V640Z";
export const Cross = () => (
  <>
    <i className="wl-halo" style={place(705, 505, 190, 190)} />
    <svg
      className="wl-shine"
      viewBox="740 540 120 120"
      style={place(740, 540, 120, 120)}
    >
      <g fill="none" stroke="#ffdf9a" strokeLinejoin="round">
        <path d={CROSS} strokeWidth="20" opacity=".16" />
        <path d={CROSS} strokeWidth="11" opacity=".3" />
      </g>
    </svg>
    <svg
      className="sc-still"
      viewBox="740 540 120 120"
      style={place(740, 540, 120, 120)}
    >
      <path
        d={CROSS}
        fill="#fff3d0"
        stroke="#ffd98a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  </>
);

export const Church = () => (
  <svg
    className="sc-still"
    viewBox="440 600 720 270"
    style={place(440, 600, 720, 270)}
  >
    <ellipse cx="800" cy="850" rx="316" ry="12" fill="#0b1c2a" opacity=".22" />
    {/* the timber walls */}
    <path d="M514 730H1086V850H514Z" fill="#7a5139" />
    <path
      d="M514 752H1086M514 772H1086M514 792H1086M514 812H1086M514 832H1086"
      stroke="#5f3d2b"
      strokeWidth="3"
    />
    <path d="M514 730H1086V756H514Z" fill="#33201a" opacity=".35" />
    {[506, 1080].map((x) => (
      <g key={x}>
        <path d={`M${x} 730h14v120h-14Z`} fill="#6a4431" />
        {[744, 764, 784, 804, 824, 842].map((y) => (
          <circle key={y} cx={x + 7} cy={y} r="8.500" fill="#94694a" />
        ))}
      </g>
    ))}
    {[566, 646, 954, 1034].map((x) => (
      <Window key={x} x={x} />
    ))}
    {/* the long roof under its snow */}
    <path d="M474 734 584 652H1016L1126 734 1112 744H488Z" fill="#4b3026" />
    <path
      d="M480 730 578 653Q588 644 602 644H998Q1012 644 1022 653L1120 730Q1112 740 1098 734 1082 726 1066 735 1046 742 1028 733 1006 727 988 736 966 742 944 734 920 727 900 735H700Q680 727 656 734 634 742 612 736 594 727 572 733 554 742 534 735 518 726 502 734 488 740 480 730Z"
      className="sc-roof is-heap"
    />
    <path
      d="M566 662 578 653Q588 644 602 644H998Q1012 644 1022 653L1034 662Q1018 668 1000 661 976 655 950 662 920 669 890 660 850 653 800 661 750 668 706 660 676 654 648 662 620 669 598 661 582 666 566 662Z"
      className="sc-roof"
    />
    <path
      d="M497 717Q506 724 520 718 540 712 556 720 574 726 592 716 612 712 634 719 656 725 690 716L720 702 700 735Q680 727 656 734 634 742 612 736 594 727 572 733 554 742 534 735 518 726 502 734 488 740 480 730ZM1103 717 1120 730Q1112 740 1098 734 1082 726 1066 735 1046 742 1028 733 1006 727 988 736 966 742 944 734 920 727 900 735L880 700 910 716Q944 725 966 719 988 712 1008 716 1026 726 1044 720 1060 712 1080 718 1094 724 1103 717Z"
      className="sc-roof-shade"
      fill="#33507a"
    />
    {/* the gable over the doors */}
    <path d="M704 742 800 652 896 742V850H704Z" fill="#8f6447" />
    <path
      d="M704 762H896M704 782H896M704 802H896M704 822H896M704 840H896M726 722H874M748 702H852"
      stroke="#6f4a34"
      strokeWidth="3"
    />
    <path
      d="M676 748 800 634 924 748 906 756 800 660 694 756Z"
      fill="#4b3026"
    />
    <path
      d="M674 742 790 635Q800 627 810 635L926 742Q922 752 910 747L800 648 690 747Q678 752 674 742Z"
      className="sc-roof is-heap"
    />
    <path
      d="M716 703 790 635Q800 627 810 635L884 703Q876 706 868 698L806 642Q800 638 794 642L732 698Q724 706 716 703Z"
      className="sc-roof"
    />
    {/* the doorway: a warm room with a tree in it */}
    <path d="M742 850V734H858V850Z" fill="#efe3cb" />
    <path d="M752 850V744H848V850Z" fill="#ffd27a" />
    <path d="M752 850V826H848V850Z" fill="#e0a052" />
    <path
      d="M752 744H848V760Q824 774 800 760 776 774 752 760Z"
      fill="#f6b95e"
    />
    <path
      d="M800 762 816 786H809L824 808H815L832 832H768L785 808H776L791 786H784Z"
      fill="#3f7a5f"
    />
    <path d="M795 832H805V842H795Z" fill="#6a4431" />
    <path
      d="M800 752 803 759 811 760 805 765 807 773 800 769 793 773 795 765 789 760 797 759Z"
      fill="#fff3c9"
    />
    <g fill="#fff3d6">
      <circle cx="798" cy="784" r="2.500" />
      <circle cx="806" cy="800" r="2.500" />
      <circle cx="791" cy="812" r="2.500" />
      <circle cx="814" cy="822" r="2.500" />
      <circle cx="783" cy="826" r="2.500" />
    </g>
    <path d="M768 850V838H784V850ZM818 850V834H836V850Z" fill={WINE} />
    <path d="M774 850V838H778V850ZM825 850V834H829V850Z" fill={WOOL} />
    {/* a wreath over them */}
    <circle
      cx="800"
      cy="700"
      r="16"
      fill="none"
      stroke="#2f6b4c"
      strokeWidth="11"
    />
    <circle
      cx="800"
      cy="700"
      r="16"
      fill="none"
      stroke="#5a9470"
      strokeWidth="6"
      strokeDasharray="3 4"
    />
    <path
      d="M800 716C790 706 780 708 780 716 782 724 794 722 800 717 806 722 818 724 820 716 820 708 810 706 800 716ZM798 718 790 732 800 728 810 732 802 718Z"
      fill="#a13a45"
    />
    {/* bulbs on a string */}
    {bulbs.map(([x, y], i) => (
      <circle
        key={i}
        cx={n1(x)}
        cy={n1(y)}
        r="3.600"
        fill={BULB[(i >> 1) % BULB.length]}
      />
    ))}
  </svg>
);
/** The bulbs' light, half of them at a time. */
export const Lights = () =>
  [0, 1].map((group) => (
    <svg
      key={group}
      className="wl-lights"
      viewBox="440 600 720 270"
      style={
        {
          ...place(440, 600, 720, 270),
          "--at": `${-group * 1.5}s`,
        } as CSSProperties
      }
    >
      {bulbs
        .filter((_, i) => (i >> 1) % 2 === group)
        .map(([x, y], i) => (
          <g key={i} transform={`translate(${n1(x)} ${n1(y)})`}>
            <circle r="11" fill="#ffd27a" opacity=".2" />
            <circle r="6.500" fill="#ffdf9a" opacity=".4" />
          </g>
        ))}
    </svg>
  ));

/** One leaf of the doors, 48 × 106, hung at its outer side. */
export const Door = ({ side }: { side: "left" | "right" }) => (
  <svg
    className={`wl-door is-${side}`}
    viewBox="0 0 48 106"
    style={place(side === "left" ? 752 : 800, 744, 48, 106)}
  >
    <g transform={side === "left" ? undefined : "matrix(-1 0 0 1 48 0)"}>
      <path d="M0 0H48V106H0Z" fill={WINE} />
      <path d="M7 8H41V46H7ZM7 56H41V98H7Z" fill="#74232d" />
      <path d="M10 11H38V43H10ZM10 59H38V95H10Z" fill="#a13a45" />
      <circle cx="42" cy="52" r="3" fill="#d2ad62" />
    </g>
  </svg>
);

/** From the doors to the audience. */
const Carpet = () => (
  <svg
    className="sc-still"
    viewBox="560 840 480 60"
    style={place(560, 840, 480, 60)}
  >
    <path d="M746 852H854L1012 962H588Z" fill="#0b1c2a" opacity=".12" />
    <path d="M752 850H848L992 960H608Z" fill={WINE} />
    <path
      d="M758 850H763L636 960H626ZM842 850H837L964 960H974Z"
      fill="#d2ad62"
    />
    <path d="M752 850H848L858 858H742Z" fill="#33201a" opacity=".3" />
  </svg>
);

/** A lantern on a post, one at each side of the carpet. */
const Lantern = ({ x }: { x: number }) => (
  <>
    <i className="sc-glow" style={place(x - 75, 722, 150, 150)} />
    <svg
      className="sc-still"
      viewBox="-30 -112 60 124"
      style={place(x - 30, 770, 60, 124)}
    >
      <ellipse cy="4" rx="24" ry="5" fill="#0b1c2a" opacity=".22" />
      <path d="M-4 4V-56H4V4Z" fill="#4b3026" />
      <path d="M-13-56H13V-51H-13Z" fill="#8b6a3b" />
      <path d="M-11-90H11V-56H-11Z" fill="#ffdf9a" />
      <path d="M0-82C6-74 7-68 0-63-7-68-6-74 0-82Z" fill="#fff7dc" />
      <path d="M-11-90V-56M11-90V-56" stroke="#8b6a3b" strokeWidth="3.500" />
      <path d="M-16-89-7-102H7L16-89Z" fill="#6d4c2c" />
      <path
        d="M-15-92Q-12-101-6-104 0-108 6-104 12-101 15-92 8-96 0-94-8-96-15-92Z"
        className="sc-roof"
      />
      <path d="M-9 4Q-10-4 0-5 10-4 9 4Z" className="sc-roof" />
    </svg>
  </>
);

/* ----- the friends ----- */

/** An arm up, waving; each starts at its own moment. */
const Wave = ({
  on,
  box,
  pin,
  slow,
  children,
}: {
  on: Spot;
  box: readonly [number, number, number, number];
  pin: readonly [number, number];
  slow?: boolean;
  children: ReactNode;
}) => (
  <Part
    on={on}
    box={box}
    pin={pin}
    className={`wl-wave ${slow ? "is-slow" : ""}`}
  >
    {children}
  </Part>
);

const BEAR: Spot = { x: 226, y: 882, s: 0.69 };
const Bear = () => (
  <>
    <Part on={BEAR} box={[-170, -250, 340, 275]} className="sc-breath">
      <BearBody />
      <path
        d="M108-168C136-128 118-84 70-76"
        fill="none"
        stroke="#d8d0c3"
        strokeWidth="46"
        strokeLinecap="round"
      />
      <circle cx="66" cy="-76" r="24" fill={BEAR_FUR} />
      <path
        d="M54-85h-8M52-75h-9M54-65h-8"
        stroke="#b9ab9d"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Part>
    <Wave on={BEAR} box={[-220, -300, 170, 180]} pin={[-92, -168]} slow>
      <path
        d="M-92-168C-124-156-146-180-156-222"
        fill="none"
        stroke="#e9e1d4"
        strokeWidth="46"
        strokeLinecap="round"
      />
      <ellipse cx="-158" cy="-234" rx="28" ry="26" fill={BEAR_FUR} />
      <ellipse cx="-158" cy="-227" rx="13" ry="10" fill="#c2a79b" />
      <g fill="#c2a79b">
        <circle cx="-173" cy="-242" r="5" />
        <circle cx="-160" cy="-248" r="5" />
        <circle cx="-146" cy="-243" r="5" />
      </g>
    </Wave>
    <Part
      on={BEAR}
      box={[-120, -400, 240, 300]}
      pin={[0, -220]}
      className="sc-head"
    >
      <BearHead
        eyes={
          <Eyes
            at={[
              [-40, -286],
              [45, -286],
            ]}
            r={9}
          />
        }
      />
    </Part>
  </>
);

const PENGUIN: Spot = { x: 398, y: 886, s: 0.88 };
const Penguin = () => (
  <>
    <Wave on={PENGUIN} box={[-110, -170, 90, 120]} pin={[-42, -88]}>
      <path
        d="M-34-104C-62-108-80-128-86-152-102-122-86-78-40-68Z"
        fill={FEATHER}
      />
    </Wave>
    <Part on={PENGUIN} box={[-80, -120, 170, 140]} className="sc-breath">
      <PenguinBody />
    </Part>
    <Part
      on={PENGUIN}
      box={[-70, -220, 140, 150]}
      pin={[0, -106]}
      className="sc-head"
    >
      <PenguinHead
        eyes={
          <Joy
            at={[
              [-22, -138],
              [15, -138],
            ]}
            w={7.5}
          />
        }
      />
    </Part>
  </>
);

const HEDGEHOG: Spot = { x: 540, y: 885, s: 0.84 };
const Hedgehog = () => (
  <>
    <Part on={HEDGEHOG} box={[-85, -155, 170, 175]} className="sc-breath">
      <HedgehogBody
        eyes={
          <Joy
            at={[
              [-18, -61],
              [20, -61],
            ]}
            w={6.5}
          />
        }
      />
      <path
        d="M-35-38C-47-33-50-20-41-11"
        fill="none"
        stroke="#e2c79f"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <Beanie />
      <g fill="#c9a985">
        <ellipse cx="-19" cy="3" rx="16" ry="8" />
        <ellipse cx="19" cy="3" rx="16" ry="8" />
      </g>
    </Part>
    <Wave on={HEDGEHOG} box={[20, -110, 80, 95]} pin={[35, -34]}>
      <path
        d="M35-34C54-42 64-60 66-80"
        fill="none"
        stroke="#e2c79f"
        strokeWidth="13"
        strokeLinecap="round"
      />
    </Wave>
  </>
);

const RABBIT: Spot = { x: 1062, y: 888, s: 0.9 };
const Rabbit = () => (
  <>
    <Wave on={RABBIT} box={[10, -200, 100, 140]} pin={[34, -94]}>
      <path
        d="M32-94C52-104 62-122 66-146"
        fill="none"
        stroke="#3f6470"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path d="M55-152 77-147" stroke="#eadfc8" strokeWidth="7" />
      <path
        d="M67-158 69-170"
        stroke={RABBIT_FUR}
        strokeWidth="18"
        strokeLinecap="round"
      />
    </Wave>
    <Part on={RABBIT} box={[-70, -130, 140, 150]} className="sc-breath">
      <RabbitBody />
      <path
        d="M-36-92C-54-72-48-48-24-46"
        fill="none"
        stroke={RABBIT_KNIT}
        strokeWidth="19"
        strokeLinecap="round"
      />
      <circle cx="-20" cy="-46" r="10" fill={RABBIT_FUR} />
      <g fill={RABBIT_FUR}>
        <ellipse cx="-22" cy="-2" rx="23" ry="12" />
        <ellipse cx="22" cy="-2" rx="23" ry="12" />
      </g>
    </Part>
    <Part
      on={RABBIT}
      box={[-90, -285, 180, 190]}
      pin={[0, -112]}
      className="sc-head"
    >
      <RabbitEars />
      <RabbitFace
        eyes={
          <Eyes
            at={[
              [-24, -149],
              [19, -149],
            ]}
            r={6}
          />
        }
      />
    </Part>
  </>
);

const FAWN: Spot = { x: 1206, y: 884, s: 0.9 };
const Fawn = () => (
  <>
    <Part on={FAWN} box={[-80, -160, 160, 185]} className="sc-breath">
      <FawnBody />
      <path
        d="M-30-108C-38-76-34-40-30-8M22-60C28-40 30-24 30-8"
        fill="none"
        stroke="#b27e57"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M-30-4v7M30-4v7"
        stroke="#4b3226"
        strokeWidth="15"
        strokeLinecap="round"
      />
    </Part>
    <Wave on={FAWN} box={[10, -190, 100, 130]} pin={[32, -106]} slow>
      <path
        d="M32-106C50-108 64-122 70-144"
        fill="none"
        stroke={FAWN_FUR}
        strokeWidth="17"
        strokeLinecap="round"
      />
      <path
        d="M71-150 74-162"
        stroke="#4b3226"
        strokeWidth="17"
        strokeLinecap="round"
      />
    </Wave>
    <Part
      on={FAWN}
      box={[-100, -280, 200, 205]}
      pin={[0, -136]}
      className="sc-head"
    >
      <FawnHead
        eyes={
          <Eyes
            at={[
              [-23, -184],
              [21, -184],
            ]}
            r={6.5}
          />
        }
      />
    </Part>
  </>
);

/** A snowman at the end of the row, lifting its hat. */
const SNOWMAN: Spot = { x: 1398, y: 884, s: 0.96 };
const Snowman = () => (
  <>
    <Part on={SNOWMAN} box={[-130, -260, 260, 280]}>
      <ellipse cy="4" rx="82" ry="10" fill="#0b1c2a" opacity=".2" />
      <path
        d="M-48-96C-66-98-78-86-86-64M-76-84-90-86"
        fill="none"
        stroke="#5b3f2f"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M-74-44C-74-76-46-92 0-92S74-76 74-44 46 6 0 6-74-14-74-44Z"
        fill="#eef2f3"
      />
      <path
        d="M34-86C60-78 74-66 74-44 74-14 46 6 0 6-6 6-10 6-14 5 44-6 62-48 34-86Z"
        fill="#8fa3b5"
        opacity=".35"
      />
      <path
        d="M-54-108C-54-134-32-150 0-150S54-134 54-108 34-68 0-68-54-82-54-108Z"
        fill="#f6f8f8"
      />
      <path
        d="M26-146C44-138 54-126 54-108 54-82 34-68 0-68-4-68-8-68-10-69 34-78 48-112 26-146Z"
        fill="#8fa3b5"
        opacity=".32"
      />
      <g fill={INK}>
        <circle cy="-104" r="4.500" />
        <circle cy="-86" r="4.500" />
        <circle cy="-50" r="5" />
        <circle cy="-28" r="5" />
      </g>
    </Part>
    <Part
      on={SNOWMAN}
      box={[-70, -240, 140, 130]}
      pin={[0, -140]}
      className="sc-head"
    >
      <path
        d="M-42-180C-42-206-24-222 0-222S42-206 42-180 24-138 0-138-42-154-42-180Z"
        fill="#fbfcfc"
      />
      <path
        d="M20-219C34-211 42-198 42-180 42-154 24-138 0-138 28-150 38-190 20-219Z"
        fill="#8fa3b5"
        opacity=".3"
      />
      <Eyes
        at={[
          [-17, -188],
          [15, -188],
        ]}
        r={5.5}
      />
      <path
        d="M-3-182C-14-182-32-174-42-168-28-168-10-168-1-172Z"
        fill="#c9763c"
      />
      <path
        d="M-14-160Q2-148 18-162"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g fill="#d98f83" opacity=".5">
        <circle cx="-27" cy="-164" r="6.500" />
        <circle cx="28" cy="-170" r="6.500" />
      </g>
      <path
        d="M-40-152C-18-138 18-138 40-152L44-134C20-118-20-118-44-134Z"
        fill="#3f7a5f"
      />
      <path d="M-34-130-22-124-28-92-46-98Z" fill="#2d6049" />
      <path
        d="M-28-145-30-127M-10-141-11-122M9-141 10-122M27-145 30-127M-42-108-27-103"
        stroke={WOOL}
        strokeWidth="3.500"
      />
    </Part>
    <Wave on={SNOWMAN} box={[30, -270, 130, 190]} pin={[46, -108]} slow>
      <path
        d="M46-108C74-116 88-142 92-176M90-158 104-168M91-166 80-178"
        fill="none"
        stroke="#5b3f2f"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <g transform="translate(94 -184) rotate(20)">
        <path d="M-24-4-20-46H20L24-4Z" fill="#33363d" />
        <path d="M-24.500-4-23.200-17H23.200L24.500-4Z" fill={WINE} />
        <path d="M-37-5H37Q40 3 32 4H-32Q-40 3-37-5Z" fill="#3f434b" />
      </g>
    </Wave>
  </>
);

/** Glints that drift out of the open doors, short of the words. */
const glints = (() => {
  const roll = dice(2612);
  return Array.from({ length: 14 }, (_, i) => {
    const size = 9 + roll() * 9;
    const way = i % 2 ? 1 : -1;
    return {
      ...place(
        800 + way * roll() * 34 - size / 2,
        800 + roll() * 30,
        size,
        size,
      ),
      "--x": n1(way * (60 + roll() * 210)),
      "--y": n1(-40 - roll() * 95),
      "--at": `${n1((-i * 7) / 14)}s`,
    } as CSSProperties;
  });
})();

const Scene = () => (
  <>
    <SnowField>
      <div className="wl-small">
        <Cross />
        <Church />
        <Lights />
        <i className="wl-light" style={place(610, 690, 380, 240)} />
        <Door side="left" />
        <Door side="right" />
      </div>
    </SnowField>
    <div className="wl-small">
      <Carpet />
      <Lantern x={652} />
      <Lantern x={948} />
      {glints.map((style, i) => (
        <svg key={i} className="wl-glint" style={style} viewBox="-10 -10 20 20">
          <path
            d="M0-10Q1.200-1.200 10 0 1.200 1.200 0 10-1.200 1.200-10 0-1.200-1.200 0-10Z"
            fill="#fff0c4"
          />
        </svg>
      ))}
      <Bear />
      <Penguin />
      <Hedgehog />
      <Snowman />
      <Fawn />
      <Rabbit />
    </div>
  </>
);

export const SlideWelcome = memo(function SlideWelcome({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene
      className="slide-welcome"
      theme={theme}
      shown={shown}
      top={<Mobiles />}
    >
      <Scene />
    </SlideScene>
  );
});
