import { memo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { CAROL_PAGES } from "./slideDeck";
import { Beanie, SnowySpines, SPINES, WINE } from "./SlideFriends";
import { CREAM_BAND, Present, WINE_BAND } from "./SlidePresent";
import { dice, n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import type { Spot } from "./SlideScene";
import {
  Figure,
  Lamp,
  Letter,
  Notes,
  RobinBody,
  RobinWing,
  Still,
} from "./SlideFigure";
import type { Who } from "./SlideFigure";
import "./slide-carol.css";

/* The pictures of We Wish You a Merry Christmas, one after another as its words go on. The
   ground stays; who stands on it changes:

   - its name and "We wish you…": the friends in a choir, a hedgehog conducting. They only
     wait on the page with its name, and sing on the next
   - "Good tidings we bring to you and your kin": they carry them to a family's door
   - "We wish you…" again: all ring handbells
   - "Good tidings to you wherever you are": robins take letters from place to place
   - the last "And a Happy New Year": they jump for joy under fireworks

   Drawn on the ground of SlideScene.tsx, with the animals of SlideFriends.tsx. The words
   reach from 268 to 1332 down to 582, and from 408 to 1192 down to 690, so whoever stands
   between is at most 160 tall. */

/** Notes that rise beside the choir, clear of the words. */
const NOTES = [
  [352, 752, 0, 0],
  [316, 776, 1.7, 1],
  [362, 722, 3.4, 0],
  [1214, 742, 0.8, 1],
  [1252, 770, 2.5, 0],
  [1208, 712, 4.2, 1],
] as const;
/* ----- the pictures ----- */

/** Where the five of the choir stand; the hedgehog conducts in the gap. */
const ROW: readonly (readonly [Who, number])[] = [
  ["penguin", 452],
  ["rabbit", 562],
  ["fox", 676],
  ["fawn", 926],
  ["bear", 1052],
];
/** A hedgehog with its back to us, on a box, that conducts. */
const Conductor = ({ waiting }: { waiting?: boolean }) => {
  const [x, y] = [800, 858];
  const on: Spot = { x, y, s: 0.78 };
  return (
    <>
      <svg viewBox="-60 -30 120 40" style={place(x - 60, y - 4, 120, 40)}>
        <ellipse cy="4" rx="58" ry="6" fill="#0b1c2a" opacity=".2" />
        <rect x="-46" y="-26" width="92" height="30" rx="3" fill="#8a6244" />
        <path
          d="M-46-12H46M-20-26V-12M16-12V4"
          stroke="#5b3f2f"
          strokeWidth="3"
        />
        <path d="M-46-24H46" stroke="#a97e59" strokeWidth="4" />
      </svg>
      <Part on={on} box={[-80, -155, 160, 175]}>
        <path d={SPINES[0]} fill="#4d382e" />
        <path d={SPINES[1]} fill="#5d4537" />
        <path d={SPINES[2]} fill="#6f5443" />
        <SnowySpines />
        <g transform="translate(0 2)">
          <Beanie />
        </g>
      </Part>
      {[1, -1].map((way) => (
        <Part
          key={way}
          on={on}
          box={[-120, -130, 240, 140]}
          pin={[way * 42, -40]}
          className={`cr-beat ${way < 0 ? "is-left" : ""} ${waiting ? "is-waiting" : ""}`}
        >
          <path
            d={`M${way * 42}-40Q${way * 66}-44 ${way * 70}-66`}
            fill="none"
            stroke="#d9bd96"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {way > 0 && (
            <path
              d="M68-60 88-112"
              stroke="#f6ead0"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
        </Part>
      ))}
    </>
  );
};
const Choir = ({ singing }: { singing: boolean }) => (
  <>
    <Lamp x={270} />
    <Lamp x={1330} />
    {ROW.map(([who, x], i) => (
      <Figure
        key={who}
        who={who}
        x={x}
        hold="book"
        move={`cr-sway ${i % 2 ? "is-other" : ""} ${singing ? "is-singing" : ""}`}
      />
    ))}
    {/* a small one that sings along */}
    <Figure
      who="rabbit"
      x={1152}
      size={0.72}
      hold="book"
      move={`cr-sway ${singing ? "is-singing" : ""}`}
    />
    <Conductor waiting={!singing} />
    <div className={`cr-notes ${singing ? "is-singing" : ""}`}>
      <Notes at={NOTES} />
    </div>
  </>
);

const Bells = () => (
  <>
    <Lamp x={270} />
    <Lamp x={1330} />
    {(
      [
        ["penguin", 446],
        ["rabbit", 572],
        ["fox", 698],
        ["hedgehog", 822],
        ["fawn", 936],
        ["bear", 1068],
      ] as const
    ).map(([who, x], i) => (
      <Figure
        key={who}
        who={who}
        x={x}
        arms="bell"
        joy={i % 2 === 0}
        move={`cr-bob ${i % 2 ? "is-other" : ""}`}
      />
    ))}
    <div className="cr-notes is-singing">
      <Notes at={NOTES} />
    </div>
  </>
);

/** The house whose family gets the good tidings, its door open. */
const House = () => (
  <Still>
    <path d="M1130 884 1296 860H1366L1400 884Z" fill="#ffd98a" opacity=".5" />
    <path d="M1392 690V596H1424V720Z" fill="#6d4a40" />
    <path
      d="M1387 600Q1386 590 1396 590H1420Q1430 590 1429 600Z"
      className="sc-roof"
    />
    <path d="M1226 868V716L1336 618 1446 716V868Z" fill="#7d3a40" />
    <path
      d="M1226 748H1446M1226 780H1446M1226 812H1446M1226 844H1446"
      stroke="#662c33"
      strokeWidth="3"
    />
    <path d="M1392 868V667L1446 716V868Z" fill="#1a120f" opacity=".14" />
    <path d="M1286 868V772Q1286 742 1326 742T1366 772V868Z" fill="#e9d9bb" />
    <path d="M1294 868V774Q1294 750 1326 750T1358 774V868Z" fill="#ffd98a" />
    <path d="M1302 868V784Q1302 762 1326 762T1350 784V868Z" fill="#ffecbd" />
    <path d="M1358 868V772L1384 780V876Z" fill="#33664f" />
    <circle cx="1364" cy="826" r="3" fill="#d2ad62" />
    <circle cx="1336" cy="690" r="19" fill="#e9d9bb" />
    <circle cx="1336" cy="690" r="14" fill="#ffd98a" />
    <path d="M1336 676V704M1322 690H1350" stroke="#e9d9bb" strokeWidth="4" />
    <rect x="1396" y="776" width="36" height="42" rx="2" fill="#e9d9bb" />
    <rect x="1401" y="781" width="26" height="32" fill="#ffd98a" />
    <path d="M1414 781V813M1401 797H1427" stroke="#e9d9bb" strokeWidth="4" />
    <rect x="1392" y="816" width="44" height="7" rx="3" className="sc-roof" />
    <rect x="1240" y="776" width="34" height="42" rx="2" fill="#e9d9bb" />
    <rect x="1245" y="781" width="24" height="32" fill="#ffd98a" />
    <path d="M1257 781V813M1245 797H1269" stroke="#e9d9bb" strokeWidth="4" />
    <rect x="1236" y="816" width="42" height="7" rx="3" className="sc-roof" />
    {/* the roof, and the snow on it */}
    <path
      d="M1208 728 1330 608Q1336 604 1342 608L1464 728 1450 736 1336 638 1222 736Z"
      fill="#4b3026"
    />
    <path
      d="M1202 734Q1196 722 1208 712L1326 606Q1336 598 1346 606L1464 712Q1476 722 1470 734 1456 744 1444 732 1434 740 1424 722L1336 642 1250 722Q1240 740 1230 732 1216 744 1202 734Z"
      className="sc-roof is-heap"
    />
    <path
      d="M1240 683.300 1326 606Q1336 598 1346 606L1432 683.300Q1422 688 1412 677L1343 616Q1336 611 1329 616L1260 677Q1250 688 1240 683.300Z"
      className="sc-roof"
    />
    <path
      d="M1250 722 1336 642 1424 722"
      fill="none"
      stroke="#0b1c2a"
      strokeWidth="3"
      opacity=".16"
    />
  </Still>
);
const Visit = () => (
  <>
    <Lamp x={270} />
    <House />
    <i className="sc-glow" style={place(1190, 730, 270, 210)} />
    <Figure who="rabbit" x={1196} size={0.62} arms="up" joy move="cr-hop" />
    <Figure who="rabbit" x={1268} arms="up" move="cr-hop is-other" />
    <Figure who="rabbit" x={1332} size={0.52} arms="up" joy move="cr-hop" />
    <Still>
      <path
        d="M352 884h.01M380 878h.01M408 885h.01M436 879h.01M464 886h.01"
        stroke="#0b1c2a"
        strokeWidth="9"
        strokeLinecap="round"
        opacity=".14"
      />
    </Still>
    <Figure who="hedgehog" x={530} hold="gift" move="cr-walk" />
    <Figure who="fox" x={650} hold="letter" move="cr-walk is-other" />
    <Figure who="bear" x={790} hold="pudding" joy move="cr-walk" />
    <Figure who="fawn" x={930} hold="gift" move="cr-walk is-other" />
    <Figure who="penguin" x={1062} hold="lantern" joy move="cr-walk" />
  </>
);

/** An igloo, a tent by a fire and a cabin. */
const Places = () => (
  <Still>
    <g transform="translate(284 872)">
      <ellipse cy="4" rx="112" ry="9" fill="#0b1c2a" opacity=".16" />
      <path d="M-100 0C-100-66-54-112 0-112S100-66 100 0Z" fill="#dfe9f5" />
      <path
        d="M22-110C70-100 100-58 100 0H64C68-46 54-86 22-110Z"
        fill="#8ea4c6"
        opacity=".45"
      />
      <path
        d="M-91-40H91M-68-78H68M-60-40V0M-22-78V-40M30-78V-40M-46-78V-40M66-40V0M0-112V-78"
        stroke="#a9bcd8"
        strokeWidth="3"
        fill="none"
      />
      <path d="M-46 0V-26C-46-54-26-66-4-66S38-54 38-26V0Z" fill="#eef4fb" />
      <path d="M-30 0V-24C-30-42-18-50-4-50S22-42 22-24V0Z" fill="#ffd98a" />
      <path d="M-20 0V-20C-20-34-14-40-4-40S12-34 12-20V0Z" fill="#ffecbd" />
      <path d="M58-108V-150" stroke="#6a4a37" strokeWidth="4" />
      <path d="M58-150 92-141 58-130Z" fill={WINE} />
    </g>
    <g transform="translate(700 874)">
      <ellipse cx="6" cy="4" rx="96" ry="8" fill="#0b1c2a" opacity=".16" />
      <path d="M-82 0-4-116 84 0Z" fill="#c09a5a" />
      <path d="M-4-116 84 0H46Z" fill="#8f6c35" />
      <path d="M-30 0-4-80 24 0Z" fill="#ffd98a" />
      <path d="M-4-80 24 0H8Z" fill="#ffecbd" />
      <path
        d="M-10-126-4-112 6-128"
        stroke="#6a4a37"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-56-38-4-116 14-91C6-84 0-96-6-88-12-78-18-84-22-74-28-62-34-68-38-56-44-44-50-46-56-38Z"
        className="sc-roof is-heap"
      />
    </g>
    <g transform="translate(1322 872)">
      <ellipse cy="4" rx="118" ry="9" fill="#0b1c2a" opacity=".16" />
      <rect x="-88" y="-86" width="176" height="86" fill="#7a5640" />
      <path
        d="M-88-68H88M-88-50H88M-88-32H88M-88-14H88"
        stroke="#5b3f2f"
        strokeWidth="3.500"
      />
      <rect
        x="40"
        y="-86"
        width="48"
        height="86"
        fill="#1a120f"
        opacity=".14"
      />
      <path d="M44-146H70V-96H44Z" fill="#6d5a50" />
      <rect x="40" y="-153" width="34" height="10" rx="5" className="sc-roof" />
      <path d="M-108-77-98-96-70-134H70L98-96 108-77Z" fill="#4b3026" />
      <path
        d="M-112-76Q-116-88-104-96L-76-132Q-70-140-58-140H58Q70-140 76-132L104-96Q116-88 112-76 100-66 90-76 78-64 66-76 52-66 38-76 24-64 8-76-8-64-24-76-40-66-52-76-66-64-78-76-98-64-112-76Z"
        className="sc-roof is-heap"
      />
      <path
        d="M-84-121-76-132Q-70-140-58-140H58Q70-140 76-132L84-121Q72-118 58-125 36-132 16-125-8-118-30-126-50-131-66-123-76-118-84-121Z"
        className="sc-roof"
      />
      <path d="M-18 0V-54H18V0Z" fill="#ffd98a" />
      <path d="M-10 0V-46H10V0Z" fill="#ffecbd" />
      <rect x="-68" y="-56" width="34" height="28" fill="#ffd98a" />
      <path
        d="M-51-56V-28M-68-42H-34M-68-56H-34V-28H-68Z"
        stroke="#e9d9bb"
        strokeWidth="4"
        fill="none"
      />
    </g>
    {/* the fire's wood */}
    <path
      d="M904 880 950 868M904 868 950 880"
      stroke="#5b3f2f"
      strokeWidth="10"
      strokeLinecap="round"
    />
  </Still>
);
/** A robin with a letter in its feet; it flies `far` to the right and back out of sight. */
const Robin = ({
  x,
  y,
  far,
  late,
}: {
  x: number;
  y: number;
  far: number;
  late: number;
}) => (
  <div
    className="cr-robin"
    style={
      {
        ...place(x, y, 74, 74),
        "--far": far,
        "--late": `${-late}s`,
      } as CSSProperties
    }
  >
    <svg viewBox="0 0 74 74">
      <g transform="translate(38 60) scale(.62)">
        <Letter />
      </g>
      <RobinBody />
    </svg>
    <svg viewBox="0 0 74 74" className="cr-wing">
      <RobinWing />
    </svg>
  </div>
);
const Everywhere = () => (
  <>
    <i className="sc-glow" style={place(790, 740, 270, 220)} />
    <Places />
    <svg
      className="cr-fire"
      viewBox="0 0 40 50"
      style={place(907, 822, 40, 50)}
    >
      <path
        d="M20 0C34 16 40 28 36 40 33 48 27 50 20 50S7 48 4 40C0 28 10 22 12 12 16 16 20 10 20 0Z"
        fill="#e58b45"
      />
      <path
        d="M20 20C29 30 30 38 27 44 25 48 23 49 20 49S14 48 12 43C10 36 17 32 20 20Z"
        fill="#ffe09a"
      />
    </svg>
    <Figure who="penguin" x={436} hold="letter" joy move="cr-hop" />
    <Figure who="hedgehog" x={552} arms="up" move="cr-hop is-other" />
    <Figure who="bear" x={836} hold="letter" joy move="cr-sway" />
    <Figure who="fox" x={1010} arms="up" joy move="cr-hop is-other" />
    <Figure who="fawn" x={1144} hold="letter" move="cr-sway is-other" />
    <Robin x={196} y={646} far={110} late={0} />
    <Robin x={1214} y={670} far={150} late={3.2} />
    <Robin x={1222} y={590} far={190} late={6.4} />
  </>
);

const Joyful = () => (
  <>
    <Lamp x={270} />
    <Lamp x={1330} />
    <Still>
      <Present
        x={352}
        y={880}
        w={58}
        h={48}
        paper={WINE}
        print="stars"
        {...CREAM_BAND}
      />
      <Present
        x={1246}
        y={880}
        w={62}
        h={42}
        paper="#4c7480"
        print="dots"
        {...WINE_BAND}
      />
    </Still>
    {(
      [
        ["penguin", 446],
        ["rabbit", 570],
        ["fox", 696],
        ["hedgehog", 814],
        ["fawn", 928],
        ["bear", 1062],
      ] as const
    ).map(([who, x], i) => (
      <Figure
        key={who}
        who={who}
        x={x}
        arms="up"
        joy={i % 3 !== 1}
        move={`cr-hop is-high ${i % 2 ? "is-other" : ""}`}
      />
    ))}
    <Figure
      who="rabbit"
      x={1164}
      size={0.6}
      arms="up"
      joy
      move="cr-hop is-high"
    />
  </>
);

/** Fireworks of dashes and dots, above and beside the words: these keep to the screen's
    top, where the words are farther down on a taller screen. */
const FIREWORKS = [
  { x: 146, y: 236, r: 118, late: 0, ink: "#e9c77a" },
  { x: 1456, y: 206, r: 126, late: 1.3, ink: "#f3e6c9" },
  { x: 118, y: 470, r: 78, late: 2.5, ink: "#d08a80" },
  { x: 1484, y: 452, r: 82, late: 3.4, ink: "#9fc7ae" },
  { x: 480, y: 88, r: 78, late: 2, ink: "#9fc7ae" },
  { x: 800, y: 74, r: 68, late: 3, ink: "#e9c77a" },
  { x: 1120, y: 92, r: 80, late: 0.6, ink: "#d08a80" },
] as const;
const Fireworks = () =>
  FIREWORKS.map(({ x, y, r, late, ink }) => {
    const ring = (count: number, from: number, to: number, turn = 0) =>
      Array.from({ length: count }, (_, i) => {
        const a = ((i + turn) / count) * 2 * Math.PI;
        const at = (far: number) =>
          `${n1(Math.cos(a) * far)} ${n1(Math.sin(a) * far)}`;
        return `M${at(from)}L${at(to)}`;
      }).join("");
    return (
      <svg
        key={x}
        className="cr-firework"
        viewBox="-104 -104 208 208"
        style={
          {
            ...place(x - r, y - r, 2 * r, 2 * r),
            "--late": `${-late}s`,
          } as CSSProperties
        }
      >
        <g fill="none" stroke={ink} strokeLinecap="round">
          <path d={ring(14, 40, 74)} strokeWidth="4.500" />
          <path d={ring(14, 92, 92.1)} strokeWidth="7" />
          <path d={ring(14, 62, 62.1, 0.5)} strokeWidth="6" stroke="#fff6e2" />
          <path d={ring(8, 14, 26, 0.5)} strokeWidth="4" stroke="#fff6e2" />
        </g>
      </svg>
    );
  });

/** Bits of paper in the air on the last page. */
const paper = (() => {
  const roll = dice(4401);
  const colours = ["#e9c77a", "#d08a80", "#9fc7ae", "#f3e6c9"];
  return Array.from({ length: 26 }, (_, i) => ({
    ...place(330 + roll() * 940, 700, 6 + roll() * 5, 10 + roll() * 5),
    background: colours[i % 4],
    "--late": `${n1(-roll() * 6)}s`,
    "--turn": `${Math.round(200 + roll() * 500)}deg`,
    "--x": n1((roll() - 0.5) * 90),
  })) as CSSProperties[];
})();

/** Which picture each of the song's pages shows, from the one with its name. */
const ACTS = ["choir", "choir", "visit", "bells", "everywhere", "joy"] as const;
type Act = (typeof ACTS)[number];
const PICTURES: Record<Act, (props: { singing: boolean }) => ReactNode> = {
  choir: Choir,
  visit: Visit,
  bells: Bells,
  everywhere: Everywhere,
  joy: () => (
    <>
      <Joyful />
      {paper.map((style, i) => (
        <i key={i} className="cr-paper" style={style} />
      ))}
    </>
  ),
};

export const SlideCarol = memo(function SlideCarol({
  theme,
  from,
  alone,
}: {
  theme: SceneTheme;
  /** The page of the bundled file that is up. */
  from: number;
  /** A small picture of one page: only what it shows is made. */
  alone?: boolean;
}) {
  const at = CAROL_PAGES.indexOf(from);
  // The last picture stays while the scene fades out.
  const [last, setLast] = useState(Math.max(at, 0));
  if (at >= 0 && at !== last) setLast(at);
  const act = ACTS[last];
  const on = (it: Act) => (it === act ? "is-on" : "");
  return (
    <SlideScene
      className="slide-carol"
      theme={theme}
      shown={at >= 0}
      top={
        (!alone || act === "joy") && (
          <div className={`cr-act ${on("joy")}`}>
            <Fireworks />
          </div>
        )
      }
    >
      <SnowField />
      {(Object.keys(PICTURES) as Act[]).map((it) => {
        const Picture = PICTURES[it];
        return (
          (!alone || it === act) && (
            <div key={it} className={`cr-act ${on(it)}`}>
              <Picture singing={last > 0} />
            </div>
          )
        );
      })}
    </SlideScene>
  );
});
