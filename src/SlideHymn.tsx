import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import type { Hymn } from "./slideDeck";
import { Figure, Notes, Still } from "./SlideFigure";
import type { Who } from "./SlideFigure";
import { INK, Joy } from "./SlideFriends";
import { JoyLand, JoySky } from "./SlideJoyLand";
import { GuidingStar, NightSky } from "./SlideNightSky";
import { dice, n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import "./slide-hymn.css";

/* The two songs everyone sings together: one scene for each, which stays from the page with
   its name to its last verse, so that only the words change (the user's wish).

   "ความสุขเปรมปรีดิ์มีแก่ชาวโลก": everyone sings from their books between glad firs, on
   a morning and a land of its own (SlideJoyLand.tsx). Its verses reach nearly to both sides,
   so all are at most 105 tall.

   "ยามราตรีศรีหรรษา": they sing by candlelight, with lambs, round a manger in a small stable,
   under a sky of its own (SlideNightSky.tsx).
   The child sleeps in the hay, as the words tell (the user's wish); no other people and no
   angels are drawn. Its verses are
   narrow, so there is room at both sides: below 500 left of 450 and right of 1110, and below
   745 between.

   Drawn on the ground of SlideScene.tsx. */

/* ----- "ความสุขเปรมปรีดิ์มีแก่ชาวโลก" ----- */

/** A small fir with a glad face. */
const GladFir = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <Part
    on={{ x, y, s: h / 200 }}
    box={[-90, -206, 180, 216]}
    className={`cr-sway ${x % 4 ? "is-other" : ""}`}
  >
    <ellipse cy="4" rx="66" ry="8" fill="#0b1c2a" opacity=".2" />
    <path d="M-12 4V-24H12V4Z" fill="#6a4a37" />
    <path
      d="M0-200C14-172 28-154 44-142 36-138 32-138 28-138 42-112 56-96 70-86 60-80 54-80 48-80 58-58 70-44 84-32 60-14-60-14-84-32-70-44-58-58-48-80-54-80-60-80-70-86-56-96-42-112-28-138-32-138-36-138-44-142-28-154-14-172 0-200Z"
      fill="#3c7a60"
    />
    <path
      d="M0-200C14-172 28-154 44-142 36-138 32-138 28-138 42-112 56-96 70-86 60-80 54-80 48-80 58-58 70-44 84-32 66-22 40-17 16-17 52-60 26-150 0-200Z"
      fill="#1f4c3b"
      opacity=".4"
    />
    <path
      d="M0-203C12-178 26-158 44-142 32-136 26-150 16-146 8-142 4-134-4-142-12-150-20-136-28-140-34-138-38-140-44-142-26-158-12-178 0-203Z"
      className="sc-roof"
    />
    <Joy
      at={[
        [-17, -78],
        [17, -78],
      ]}
      w={9}
    />
    <path
      d="M-10-62Q0-46 10-62Z"
      fill="#5d2328"
      stroke={INK}
      strokeWidth="2.500"
      strokeLinejoin="round"
    />
    <g fill="#d98f83" opacity=".65">
      <circle cx="-31" cy="-64" r="7" />
      <circle cx="31" cy="-64" r="7" />
    </g>
  </Part>
);
/** From left to right, 106 apart. */
const FRONT: Who[] = [
  "rabbit",
  "penguin",
  "fox",
  "hedgehog",
  "bear",
  "fawn",
  "rabbit",
  "penguin",
  "fox",
];
/** Between them, a step behind. */
const BACK: Who[] = [
  "hedgehog",
  "fawn",
  "rabbit",
  "penguin",
  "fox",
  "hedgehog",
  "fawn",
  "rabbit",
];
const Joyful = () => (
  <>
    <GladFir x={186} y={878} h={102} />
    <GladFir x={284} y={886} h={88} />
    <GladFir x={1318} y={886} h={88} />
    <GladFir x={1414} y={878} h={102} />
    {BACK.map((who, i) => (
      <Figure
        key={i}
        who={who}
        x={429 + i * 106}
        y={862}
        size={0.5}
        arms="down"
        joy={i % 3 === 0}
        move={`cr-sway is-singing ${i % 2 ? "is-other" : ""}`}
      />
    ))}
    {FRONT.map((who, i) => (
      <Figure
        key={i}
        who={who}
        x={376 + i * 106}
        y={885}
        size={0.62}
        hold="book"
        move={`cr-sway is-singing ${i % 2 ? "" : "is-other"}`}
      />
    ))}
    <Notes
      at={[
        [124, 730, 0, 0],
        [104, 700, 2.6, 1],
        [1462, 730, 1.3, 0],
        [1474, 700, 3.7, 1],
      ]}
    />
  </>
);

/* ----- "ยามราตรีศรีหรรษา" ----- */

/** Drawn at 1300, and set a little to the right and smaller, clear of the words. */
const STABLE = "translate(116 70.200) scale(.92)";
/** A small stable with a thatched roof, and hay in a manger that the light comes from. */
const Stable = () => (
  <>
    <Still>
      <g transform={STABLE}>
        <ellipse
          cx="1300"
          cy="878"
          rx="172"
          ry="10"
          fill="#0b1c2a"
          opacity=".2"
        />
        <path d="M1168 874V690H1432V874Z" fill="#4a3326" />
        <path
          d="M1200 690V874M1234 690V874M1268 690V874M1302 690V874M1336 690V874M1370 690V874M1402 690V874"
          stroke="#38261c"
          strokeWidth="4"
        />
      </g>
    </Still>
    <i className="sc-glow" style={place(1174, 704, 276, 222)} />
    <Still>
      <g transform={STABLE}>
        <path
          d="M1160 878V684H1180V878ZM1420 878V684H1440V878Z"
          fill="#8a6244"
        />
        <path
          d="M1174 878V684H1180V878ZM1434 878V684H1440V878Z"
          fill="#5b3f2f"
        />
        <path
          d="M1178 734 1214 694M1422 734 1386 694"
          stroke="#7a5640"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M1122 702 1300 566 1478 702 1462 716 1300 640 1138 716Z"
          fill="#a98a52"
        />
        <path
          d="M1122 702 1300 566 1478 702 1462 716 1446 700 1432 710 1412 690 1394 698 1376 676 1356 684 1338 662 1320 666 1300 646 1280 666 1262 662 1244 684 1224 676 1206 698 1188 690 1168 710 1154 700 1138 716Z"
          fill="#c2a366"
        />
        <path
          d="M1160 688 1178 668M1198 666 1218 640M1238 644 1258 614M1362 644 1342 614M1402 666 1382 640M1440 688 1422 668M1282 628 1290 598M1318 628 1310 598"
          stroke="#8f7340"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M1118 706Q1112 694 1124 686L1286 562Q1300 552 1314 562L1476 686Q1488 694 1482 706 1470 712 1460 698 1448 702 1438 684 1424 688 1412 668 1398 672 1386 652 1372 654 1360 634 1346 636 1336 616 1318 618 1300 600 1282 618 1264 616 1254 636 1240 634 1228 654 1214 652 1202 672 1188 668 1176 688 1162 684 1152 702 1140 698 1130 712 1118 706Z"
          className="sc-roof is-heap"
        />
        <path
          d="M1190 635 1286 562Q1300 552 1314 562L1410 635Q1398 642 1388 630L1308 570Q1300 565 1292 570L1212 630Q1202 642 1190 635Z"
          className="sc-roof"
        />
        {/* the manger */}
        <path
          d="M1252 878 1282 822M1348 878 1318 822M1252 822 1282 878M1348 822 1318 878"
          stroke="#6a4a37"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M1240 812C1246 786 1268 796 1278 784 1290 772 1312 772 1322 784 1332 796 1354 786 1360 812Z"
          fill="#e6c97e"
        />
        <path
          d="M1250 806 1236 792M1268 798 1262 778M1288 790 1286 770M1312 790 1316 770M1332 798 1340 778M1350 806 1364 792M1300 792 1302 776"
          stroke="#f3dfa6"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </Still>
  </>
);

/** The child asleep in the hay, wrapped in cloth, head to the left. In the stable's own
    measure; it breathes about its back. */
const Child = () => (
  <>
    <i className="hy-child-light" style={place(1212, 700, 200, 170)} />
    <Part on={{ x: 1312, y: 812.6, s: 0.92 }} box={[-66, -62, 132, 64]}>
      {/* a soft light round the head */}
      <circle cx="-34" cy="-31" r="26" fill="#ffe9ae" opacity=".5" />
      <circle
        cx="-34"
        cy="-31"
        r="26"
        fill="none"
        stroke="#fff3cf"
        strokeWidth="2.500"
      />
    </Part>
    <Part
      on={{ x: 1312, y: 812.6, s: 0.92 }}
      box={[-66, -62, 132, 64]}
      className="hy-child"
    >
      {/* the pillow of cloth */}
      <path
        d="M-62-10C-64-24-52-30-40-28-22-26-14-18-14-6L-20 0H-56Z"
        fill="#d9cdb8"
      />
      {/* the wrapped body */}
      <path
        d="M-26-12C-24-30-8-38 12-36 34-34 54-24 58-12 60-4 54 0 44 0H-14C-22 0-27-4-26-12Z"
        fill="#f7f0e0"
      />
      <path
        d="M-25-8C-8-14 34-12 58-10 60-4 54 0 44 0H-14C-21 0-25-3-25-8Z"
        fill="#cdbfa8"
        opacity=".55"
      />
      <path
        d="M-6-34Q8-20 4-1M14-36Q28-20 24-1M34-31Q46-18 42-1"
        fill="none"
        stroke="#cbbb9f"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
      {/* the head, asleep */}
      <circle cx="-34" cy="-29" r="17" fill="#eec4a0" />
      <path
        d="M-51-29C-52-42-42-48-32-46.500-22-45-17-38-17-31-23-34-27-38-29-41-34-35-44-34-51-29Z"
        fill="#6b4630"
      />
      <path
        d="M-43-27Q-40-23.500-37-27M-31-27Q-28-23.500-25-27"
        fill="none"
        stroke="#4a2f25"
        strokeWidth="2.200"
        strokeLinecap="round"
      />
      <path
        d="M-37-19.500Q-34-17-31-19.500"
        fill="none"
        stroke="#a35a48"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g fill="#dd8f78" opacity=".55">
        <circle cx="-44" cy="-21.500" r="3.600" />
        <circle cx="-24" cy="-21.500" r="3.600" />
      </g>
      {/* the cloth under the chin */}
      <path
        d="M-46-15C-38-10-28-10-20-16-15-14-14-7-18-2-28 2-42 1-48-4-51-8-50-13-46-15Z"
        fill="#fbf6ea"
      />
    </Part>
    {/* the manger's front board and some hay, before the child */}
    <Still>
      <g transform={STABLE}>
        <path d="M1236 808H1364L1350 846H1250Z" fill="#8a6244" />
        <path d="M1330 808H1364L1350 846H1322Z" fill="#5b3f2f" opacity=".5" />
        <path d="M1241 822H1359" stroke="#6a4a37" strokeWidth="3.500" />
        <path
          d="M1246 811 1238 798M1262 812 1256 801M1282 812 1278 803M1304 812 1308 802M1326 812 1332 801M1346 811 1356 797"
          stroke="#f3dfa6"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </Still>
  </>
);

/** A lamb that looks to the right, 78 tall. */
const Lamb = ({
  x,
  y = 882,
  size = 1,
  move,
}: {
  x: number;
  y?: number;
  size?: number;
  move: string;
}) => (
  <Part on={{ x, y, s: size }} box={[-64, -86, 128, 96]} className={move}>
    <g>
      <ellipse cy="2" rx="46" ry="6" fill="#0b1c2a" opacity=".2" />
      <path
        d="M-24 0V-20M-8 0V-18M12 0V-18M26 0V-20"
        stroke="#6b5348"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <g fill="#f1e8d8">
        <circle cx="-34" cy="-34" r="16" />
        <circle cx="-20" cy="-48" r="17" />
        <circle cx="2" cy="-52" r="18" />
        <circle cx="22" cy="-44" r="16" />
        <circle cx="-22" cy="-24" r="15" />
        <circle cx="0" cy="-22" r="16" />
        <circle cx="20" cy="-26" r="15" />
        <circle cx="-2" cy="-38" r="20" />
      </g>
      <path
        d="M-48-30C-46-14-30-8-20-10-8-4 10-4 20-10 30-12 36-20 36-30 20-18-20-16-48-30Z"
        fill="#a99a94"
        opacity=".4"
      />
      <path d="M26-62C16-66 10-58 12-52 20-50 26-54 30-58Z" fill="#cdb59c" />
      <path
        d="M24-60C26-72 48-74 54-62 60-50 56-36 46-34 32-32 22-46 24-60Z"
        fill="#dcc6ad"
      />
      <g fill="#f1e8d8">
        <circle cx="28" cy="-68" r="8" />
        <circle cx="38" cy="-73" r="9" />
        <circle cx="48" cy="-68" r="7" />
      </g>
      <circle cx="42" cy="-54" r="3.400" fill={INK} />
      <circle cx="43.200" cy="-55.300" r="1.200" fill="#fff" />
      <path
        d="M48-43Q52-41 54-45"
        fill="none"
        stroke={INK}
        strokeWidth="2.200"
        strokeLinecap="round"
      />
      <circle cx="37" cy="-46" r="4" fill="#d98f83" opacity=".6" />
    </g>
  </Part>
);
/** Small lights that rise from the candles, at both sides of the words. */
const lights = (() => {
  const roll = dice(909);
  return Array.from({ length: 16 }, (_, i) => ({
    ...place(i % 4 ? 140 + roll() * 320 : 1150 + roll() * 300, 780, 7, 7),
    "--late": `${n1(-roll() * 10)}s`,
    "--x": n1((roll() - 0.5) * 70),
    "--y": n1(-(130 + roll() * 170)),
  })) as CSSProperties[];
})();
const Silent = () => (
  <>
    <GuidingStar x={1312} y={500} />
    <Stable />
    <Child />
    {(
      [
        ["fox", 178, 1.12, "book"],
        ["bear", 302, 1.34, "book"],
        ["rabbit", 428, 1.12, "book"],
        ["penguin", 546, 0.84, "candle"],
        ["hedgehog", 656, 0.86, "candle"],
        ["fawn", 876, 0.82, "candle"],
        ["rabbit", 980, 0.82, "candle"],
      ] as const
    ).map(([who, x, size, hold], i) => (
      <Figure
        key={x}
        who={who}
        x={x}
        y={883}
        size={size}
        hold={hold}
        move={`cr-sway is-singing ${i % 2 ? "is-other" : ""}`}
      />
    ))}
    <Lamb x={768} size={0.96} move="sc-breath" />
    <Lamb x={1092} size={0.86} move="sc-breath" />
    {lights.map((style, i) => (
      <i key={i} className="hy-light" style={style} />
    ))}
    <Notes
      at={[
        [150, 640, 0, 0],
        [250, 610, 1.6, 1],
        [390, 640, 3.1, 0],
      ]}
    />
  </>
);

/* ----- the scene ----- */

const SONGS = { joy: Joyful, night: Silent } satisfies Record<Hymn, unknown>;

export const SlideHymn = memo(function SlideHymn({
  theme,
  hymn,
  shown,
}: {
  theme: SceneTheme;
  hymn: Hymn;
  shown: boolean;
}) {
  const Song = SONGS[hymn];
  return (
    <SlideScene
      className={`slide-hymn is-${hymn}`}
      theme={theme}
      shown={shown}
      top={hymn === "night" ? <NightSky /> : <JoySky />}
    >
      {hymn === "night" ? <SnowField /> : <JoyLand />}
      <Song />
    </SlideScene>
  );
});
