import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import "./slide-backdrop.css";

/* The scene behind slides that have no background of their own: the night at Bethlehem.
   The star stands over the town on the right, the wise men ride towards it from the left,
   and shepherds watch their sheep between them. All of it keeps to the bottom and right
   edges, as the words need the rest, and it stays put from page to page: nothing hangs from
   the top, and nothing steps aside for the words (the user's wish).

   It is drawn once and only its colours change with the show's theme (slide-backdrop.css),
   in the standby's palette. Everything is in a 1600 × 900 picture. */

/** The same picture on every screen: no Math.random. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}
const at = (n: number) => n.toFixed(1);

/* ----- the sky ----- */

const stars = (() => {
  const roll = dice(4021);
  return Array.from({ length: 110 }, (_, i) => ({
    x: roll() * 1600,
    y: 16 + roll() ** 1.2 * 630,
    r: i % 9 === 0 ? 1.9 : 0.6 + roll() * 0.8,
    twinkle: i % 9 === 0 ? i % 4 : -1,
    o: 0.35 + roll() * 0.5,
  }));
})();
/** Above and beside the longest line of the deck, which ends near 1510. */
const STAR = { x: 1540, y: 96 };

function Sky() {
  return (
    <svg
      className="bl-sky"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <radialGradient id="bl-halo">
          <stop offset="0" stopColor="#fff3cf" stopOpacity=".6" />
          <stop offset=".22" stopColor="#f6dc9c" stopOpacity=".24" />
          <stop offset="1" stopColor="#f3d690" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bl-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffeebd" stopOpacity=".34" />
          <stop offset=".5" stopColor="#f6dc9c" stopOpacity=".12" />
          <stop offset=".84" stopColor="#f3d690" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="bl-stars">
        {stars.map((s, i) => (
          <circle
            key={i}
            className={s.twinkle < 0 ? undefined : `bl-blink-${s.twinkle}`}
            cx={at(s.x)}
            cy={at(s.y)}
            r={at(s.r)}
            opacity={s.twinkle < 0 ? at(s.o) : undefined}
          />
        ))}
      </g>
      <g transform={`translate(${STAR.x} ${STAR.y})`}>
        <path d="M-3 0H3L46 720H-46Z" fill="url(#bl-beam)" />
        <circle className="bl-breathe" r="150" fill="url(#bl-halo)" />
        <path
          className="bl-star-ray"
          d="M0-34 4-4 34 0 4 4 0 34-4 4-34 0-4-4Z"
          transform="rotate(45)"
        />
        <path
          className="bl-star"
          d="M0-62 6.5-6.5 46 0 6.5 6.5 0 118-6.5 6.5-46 0-6.5-6.5Z"
        />
        <circle r="6" fill="#fffbea" />
      </g>
    </svg>
  );
}

/* ----- the land ----- */

/** Flat-roofed houses: x, ground, width, height, and what stands on the roof. */
const houses: [number, number, number, number, ("dome" | "stair" | "")?][] = [
  [1092, 772, 60, 38],
  [1140, 768, 52, 62],
  [1182, 764, 70, 46, "stair"],
  [1240, 760, 56, 84, "dome"],
  [1386, 758, 62, 70],
  [1440, 760, 54, 96, "dome"],
  [1484, 764, 74, 58, "stair"],
  [1546, 768, 70, 78],
  [1118, 786, 66, 40],
  [1206, 784, 62, 44],
  [1418, 784, 72, 42],
  [1502, 786, 60, 46],
];
function House({
  house: [x, ground, w, h, top],
}: {
  house: (typeof houses)[number];
}) {
  const y = ground - h;
  const lit = (Math.round(x) / 2) % 3 !== 0;
  return (
    <g>
      {top === "dome" && (
        <path
          className="bl-wall"
          d={`M${x + 8} ${y + 1}a${w / 2 - 8} ${w / 2 - 6} 0 0 1 ${w - 16} 0Z`}
        />
      )}
      <rect className="bl-wall" x={x} y={y} width={w} height={h + 40} />
      <rect
        className="bl-wall-shade"
        x={x + w * 0.66}
        y={y}
        width={w * 0.34}
        height={h + 40}
      />
      <rect
        className="bl-roof"
        x={x - 2}
        y={y - 3}
        width={w + 4}
        height="6"
        rx="1"
      />
      {top === "stair" && (
        <path className="bl-roof" d={`M${x + 4} ${y - 3}v-14h16v14Z`} />
      )}
      <path
        className="bl-town-snow"
        d={`M${x - 3} ${y - 2}q${w / 4}-9 ${w / 2}-6t${w / 2 + 6} 5v2H${x - 3}Z`}
      />
      <path
        className={lit ? "bl-window" : "bl-window-dark"}
        d={`M${x + w * 0.2} ${y + 30}v-10a5.5 5.5 0 0 1 11 0v10Z`}
      />
      {h > 58 && (
        <path
          className="bl-window"
          d={`M${x + w * 0.5} ${y + 52}v-9a5 5 0 0 1 10 0v9Z`}
        />
      )}
    </g>
  );
}
function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className="bl-trunk"
        d="M-4 0C-1-24 0-44 5-66L10-65C6-44 5-22 5 0Z"
      />
      <path
        className="bl-palm"
        d="M7-66C-6-82-24-80-33-64-20-71-8-70 7-66ZM7-66C-8-70-24-58-25-42-16-54-6-60 7-66ZM7-66C2-86-12-94-24-92-12-86-2-78 7-66ZM7-66C20-84 38-80 47-64 34-71 22-70 7-66ZM7-66C22-68 36-56 37-42 28-54 18-61 7-66ZM7-66C10-86 24-94 36-91 24-86 15-78 7-66Z"
      />
    </g>
  );
}
const Cypress = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    className="bl-cypress"
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0-84C12-58 15-30 11-6 9 2-9 2-11-6-15-30-12-58 0-84Z"
  />
);

/** The stable under the star, small and far off, with the light of the manger. */
function FarStable() {
  return (
    <g transform="translate(1338 772)">
      <circle className="bl-breathe bl-manger-glow" cy="-22" r="74" />
      <path className="bl-stable-inside" d="M-30 12V-36L0-54 30-36V12Z" />
      <path className="bl-manger-light" d="M-22 12V-28L0-42 22-28V12Z" />
      <path className="bl-stable-wood" d="M-33 12v-46h7v46ZM26 12v-46h7v46Z" />
      <path className="bl-stable-roof" d="M0-66-46-34l5 8L0-54 41-26l5-8Z" />
      <path className="bl-town-snow" d="M0-67-46-35l2 3L0-61 44-32l2-3Z" />
      {/* Mary, Joseph and the manger between them */}
      <path className="bl-mary" d="M-17 12C-18-2-15-12-10-13-5-12-4-2-4 12Z" />
      <circle className="bl-skin" cx="-9.500" cy="-11" r="3.200" />
      <path className="bl-joseph" d="M6 12C5-6 8-17 13-18 18-17 19-4 18 12Z" />
      <circle className="bl-skin" cx="12" cy="-16" r="3.200" />
      <path className="bl-crib" d="M-5 4H6L4 10H-3Z" />
    </g>
  );
}

/** A wise man on his camel, going right. */
function WiseMan({
  x,
  y,
  s = 1,
  robe,
  cloth,
  crown,
}: {
  x: number;
  y: number;
  s?: number;
  robe: string;
  cloth: string;
  crown: "crown" | "turban" | "cap";
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        className="bl-camel-leg bl-far"
        d="M-26-52-19-29-27-2h6M27-50 21-27 26-2h6"
      />
      <path
        className="bl-camel"
        d="M-45-55C-48-70-37-77-26-77-18-79-14-95-3-96 7-96 11-81 19-77 27-73 33-73 39-79 45-87 46-101 50-110 52-117 57-120 63-119L65-124 68-118C75-117 83-112 84-108 84-104 78-103 72-104 64-105 61-102 60-96 58-81 54-65 43-55 36-46 20-43 4-43-12-43-26-44-34-46-41-48-44-51-45-55Z"
      />
      <path
        className="bl-camel-leg"
        d="M-36-52-41-28-34-2h6M34-54 39-28 35-2h6"
      />
      <path className="bl-tail" d="M-45-60C-52-52-51-44-50-36" />
      <path
        className={`bl-${cloth}`}
        d="M-17-92C-6-99 8-98 16-88L21-58C8-54-8-54-20-57Z"
      />
      <path
        className="bl-gold"
        d="M-20.500-61C-8-57 8-57 20.500-62L21-58C8-54-8-54-20-57Z"
      />
      <path className="bl-rein" d="M72-107C62-92 38-96 18-104" />
      {/* the rider */}
      <path
        className={`bl-${robe}`}
        d="M-15-84C-17-108-11-126 0-128 11-126 15-112 16-98L12-80C4-76-8-77-15-84Z"
      />
      <path
        className="bl-robe-fold"
        d="M-4-126C-10-112-10-96-6-79-10-80-13-82-15-84-17-108-12-123-4-126Z"
      />
      <path
        className={`bl-${robe}`}
        d="M3-118C12-116 19-110 24-105L20-99C12-102 5-106 1-109Z"
      />
      <circle className="bl-skin" cx="23" cy="-103" r="3" />
      <path className="bl-gold" d="M20-117h12v9H20ZM24-121h4v4h-4Z" />
      <circle className="bl-skin" cx="2" cy="-134" r="7" />
      <path
        className="bl-beard"
        d="M1-132C3-128 7-129 9-132 9-124 5-121 2-124Z"
      />
      {crown === "crown" && (
        <path
          className="bl-gold"
          d="M-6-137-8-149-3-144 1-151 5-144 10-149 9-137Z"
        />
      )}
      {crown === "turban" && (
        <>
          <path
            className="bl-cream"
            d="M-7-136C-9-147 11-149 11-137 5-140-1-139-7-136Z"
          />
          <circle className="bl-wine" cx="4" cy="-143" r="2" />
        </>
      )}
      {crown === "cap" && (
        <path
          className="bl-wine"
          d="M-6-137C-5-148 8-149 9-138ZM-7-137.500H11V-135H-7Z"
        />
      )}
    </g>
  );
}

const Sheep = ({
  x,
  y,
  s = 1,
  flip = false,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path className="bl-sheep-dark" d="M-9-6h3V2h-3ZM5-6h3V2H5Z" />
    <path
      className="bl-sheep"
      d="M-14-9C-18-14-13-20-8-19-6-24 2-24 4-20 10-22 15-17 13-12 15-7 10-4 6-5 2-2-4-2-7-5-12-4-15-6-14-9Z"
    />
    <path
      className="bl-sheep-dark"
      d="M11-19C15-21 21-17 21-13 20-10 15-10 12-13Z"
    />
  </g>
);
function Shepherd({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="bl-crook" d="M17 2V-50C17-60 28-60 28-52" />
      <path
        className="bl-robe-brown"
        d="M-12 2C-12-20-9-38 1-41 11-38 13-20 13 2Z"
      />
      <path
        className="bl-robe-fold"
        d="M-12 2C-12-20-9-36-2-40-5-26-5-12-4 2Z"
      />
      <path className="bl-robe-brown" d="M4-34 18-27 17-22 3-26Z" />
      <circle className="bl-skin" cx="2" cy="-46" r="6" />
      <path className="bl-cream" d="M-6-38C-8-52 1-55 7-50 2-50 0-46 0-38Z" />
    </g>
  );
}

function Land() {
  return (
    <svg
      className="bl-land"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <radialGradient id="bl-manger">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffc864" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* far mountains */}
      <path
        className="bl-hill-3"
        d="M0 752C90 716 170 728 270 746S470 712 590 736 800 770 920 742 1110 706 1230 730 1460 704 1600 738V900H0Z"
      />
      {/* the town on its hill, under the star */}
      <g
        transform={`translate(${STAR.x} 838) scale(0.7) translate(-1338 -786)`}
      >
        <path
          className="bl-hill-2"
          d="M620 900C760 842 900 812 1040 782 1140 760 1240 752 1350 754S1530 758 1600 768V900Z"
        />
        <Cypress x={1080} y={784} s={0.7} />
        <Cypress x={1060} y={790} s={0.5} />
        <Palm x={1304} y={764} s={0.86} />
        {houses.slice(0, 8).map((house) => (
          <House key={house[0]} house={house} />
        ))}
        <Palm x={1376} y={770} s={0.7} />
        <path
          className="bl-hill-2"
          d="M880 900C1000 826 1120 796 1300 784H1380C1460 784 1540 786 1600 794V900Z"
        />
        <FarStable />
        {houses.slice(8).map((house) => (
          <House key={house[0]} house={house} />
        ))}
        <path
          className="bl-hill-2 bl-hill-2-front"
          d="M800 900C960 846 1100 818 1240 806S1500 808 1600 822V900Z"
        />
        <path
          className="bl-snow-line"
          d="M860 880C1000 838 1120 816 1240 806S1500 808 1600 822"
        />
        <Cypress x={1572} y={826} s={0.95} />
        <Cypress x={1544} y={824} s={0.66} />
      </g>
      {/* the wise men's ridge */}
      <path
        className="bl-hill-1"
        d="M0 852C120 840 250 842 380 850S640 868 800 872 1200 866 1600 874V900H0Z"
      />
      <path
        className="bl-snow-line"
        d="M0 852C120 840 250 842 380 850S640 868 800 872 1200 866 1600 874"
      />
      <WiseMan
        x={76}
        y={850}
        s={0.5}
        robe="robe-blue"
        cloth="wine"
        crown="cap"
      />
      <WiseMan
        x={166}
        y={849}
        s={0.55}
        robe="robe-green"
        cloth="wine-dark"
        crown="turban"
      />
      <WiseMan
        x={264}
        y={850}
        s={0.6}
        robe="wine"
        cloth="robe-blue"
        crown="crown"
      />
      {/* shepherds in the field */}
      <g transform="translate(700 870) scale(0.8)">
        <Shepherd x={0} y={0} />
        <Sheep x={52} y={5} />
        <Sheep x={96} y={8} s={0.9} flip />
        <Sheep x={-44} y={6} s={0.95} />
      </g>
      <path
        className="bl-hill-0"
        d="M0 886C200 880 420 889 640 892S1200 885 1600 890V900H0Z"
      />
    </svg>
  );
}

const flakes = (() => {
  const roll = dice(913);
  return Array.from({ length: 46 }, () => ({
    left: `${at(roll() * 100)}%`,
    "--s": at(0.35 + roll() * 0.55),
    "--o": at(0.35 + roll() * 0.4),
    "--duration": `${at(13 + roll() * 10)}s`,
    "--delay": `${at(-roll() * 23)}s`,
  }));
})();

export const SlideBackdrop = memo(function SlideBackdrop({
  theme,
}: {
  theme: SceneTheme;
}) {
  return (
    <div className={`slide-backdrop bl-${theme}`} aria-hidden="true">
      <div className="bl-air" />
      <div className="bl-air bl-air-night" />
      <Sky />
      <Land />
      <div className="bl-snowfall">
        {flakes.map((style, i) => (
          <i key={i} style={style as CSSProperties} />
        ))}
      </div>
    </div>
  );
});
