import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import {
  BEAR_FUR,
  BearBody,
  BearHead,
  CAP,
  Eyes,
  FEATHER_DARK,
  FawnBody,
  FawnHead,
  HedgehogBody,
  Joy,
  PenguinBody,
  PenguinHead,
  RABBIT_FUR,
  RABBIT_KNIT,
  RabbitFace,
  WINE,
  WOOL,
} from "./SlideFriends";
import {
  Bow,
  Chest,
  CREAM_BAND,
  GOLD,
  GOLD_BAND,
  Lid,
  Present,
  TEAL,
  WINE_BAND,
} from "./SlidePresent";
import { dice, n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import type { Spot } from "./SlideScene";
import "./slide-gift.css";

/* The scene of the pages that say TBC Christmas Gift: the animals bring one another
   presents in the snow. The large one in the middle shakes, and the rabbit springs out of
   it with the lid on its head, in a burst of small stars; everyone hops for joy.

   Drawn on the ground of SlideScene.tsx, with the animals of SlideFriends.tsx. The words
   reach down to 480. One round of the large present is --round in slide-gift.css, and what
   answers it runs on the same clock. Left still, the present is open. */

/* ----- the friends ----- */

/** The bear, with a present on its lap. */
const BEAR: Spot = { x: 436, y: 868, s: 0.72 };
const Bear = () => (
  <>
    <Part on={BEAR} box={[-170, -250, 340, 275]} className="sc-breath gf-hop">
      <BearBody />
    </Part>
    <Part
      on={BEAR}
      box={[-130, -410, 260, 290]}
      pin={[0, -226]}
      className="sc-head gf-hop"
    >
      <BearHead
        eyes={
          <Eyes
            at={[
              [-40, -286],
              [45, -286],
            ]}
            r={9}
            look={4}
          />
        }
      />
    </Part>
    <Part
      on={BEAR}
      box={[-150, -220, 300, 210]}
      pin={[0, -60]}
      className="gf-hug gf-hop"
    >
      <Present
        y={-44}
        w={138}
        h={104}
        paper={CAP}
        print="stars"
        {...GOLD_BAND}
      />
      <path
        d="M-112-166C-134-128-112-88-66-86"
        fill="none"
        stroke="#e2dacd"
        strokeWidth="44"
        strokeLinecap="round"
      />
      <path
        d="M112-166C134-128 112-88 66-86"
        fill="none"
        stroke="#d8d0c3"
        strokeWidth="44"
        strokeLinecap="round"
      />
      <g fill={BEAR_FUR}>
        <circle cx="-64" cy="-86" r="23" />
        <circle cx="64" cy="-86" r="23" />
      </g>
      <path
        d="M-52-94h7M-50-85h8M-52-76h7M52-94h-7M50-85h-8M52-76h-7"
        stroke="#b9ab9d"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Part>
  </>
);

/** The hedgehog carries three at once, on its head. */
const HEDGEHOG: Spot = { x: 616, y: 878, s: 0.98 };
const Hedgehog = () => (
  <>
    <Part
      on={HEDGEHOG}
      box={[-60, -220, 120, 140]}
      pin={[0, -92]}
      className="gf-sway gf-hop is-late"
    >
      <Present
        y={-91}
        w={88}
        h={42}
        paper={TEAL}
        print="stripes"
        bow={false}
        {...CREAM_BAND}
      />
      <Present
        x={-4}
        y={-133}
        lean={-2}
        w={64}
        h={32}
        paper={WINE}
        print="dots"
        bow={false}
        {...GOLD_BAND}
      />
      <Present
        x={2}
        y={-165}
        lean={3}
        w={44}
        h={28}
        paper={WOOL}
        {...WINE_BAND}
      />
    </Part>
    <Part
      on={HEDGEHOG}
      box={[-80, -155, 160, 175]}
      className="sc-breath gf-hop is-late"
    >
      <HedgehogBody
        eyes={
          <Eyes
            at={[
              [-18, -61],
              [20, -61],
            ]}
            r={5.5}
          />
        }
      />
      <path
        d="M-36-34C-54-48-56-72-46-88M36-34C54-48 56-72 46-88"
        fill="none"
        stroke="#e2c79f"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <g fill="#c9a985">
        <ellipse cx="-19" cy="3" rx="16" ry="8" />
        <ellipse cx="19" cy="3" rx="16" ry="8" />
      </g>
    </Part>
  </>
);

/** The fawn gives the penguin one. */
const FAWN: Spot = { x: 1010, y: 868, s: 0.96 };
const Fawn = () => (
  <>
    <Part
      on={FAWN}
      box={[-80, -160, 160, 185]}
      className="sc-breath gf-hop is-late"
    >
      <FawnBody />
    </Part>
    <Part
      on={FAWN}
      box={[-100, -280, 200, 190]}
      pin={[0, -136]}
      className="sc-head gf-hop is-late"
    >
      <FawnHead
        eyes={
          <Eyes
            at={[
              [-23, -184],
              [21, -184],
            ]}
            r={6.5}
            look={2}
          />
        }
      />
    </Part>
  </>
);

const PENGUIN: Spot = { x: 1240, y: 872, s: 0.98 };
const Penguin = () => (
  <>
    <Part on={PENGUIN} box={[-80, -120, 160, 140]} className="sc-breath gf-hop">
      <PenguinBody />
    </Part>
    <Part
      on={PENGUIN}
      box={[-70, -220, 140, 140]}
      pin={[0, -106]}
      className="sc-head gf-hop"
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

/** What passes between the two: the fawn's arms, the present and the penguin's wing. */
const HANDS: Spot = { x: 1126, y: 868, s: 0.96 };
const Giving = () => (
  <>
    <Part
      on={HANDS}
      box={[-160, -200, 250, 180]}
      pin={[-90, -100]}
      className="gf-give"
    >
      <path
        d="M-86-108C-72-80-54-70-26-74"
        fill="none"
        stroke="#96643f"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <Present
        y={-76}
        w={74}
        h={60}
        paper={WOOL}
        print="stripes"
        {...WINE_BAND}
      />
      <path
        d="M-146-104C-120-66-70-52-24-66"
        fill="none"
        stroke="#a6724d"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path d="M-32-76C-18-84-4-82-2-74S-14-58-28-59Z" fill="#4b3226" />
    </Part>
    <Part
      on={HANDS}
      box={[20, -130, 80, 80]}
      pin={[86, -92]}
      className="gf-reach"
    >
      <path
        d="M94-102C66-104 40-96 28-80 24-70 34-64 44-66 64-62 86-66 98-76Z"
        fill={FEATHER_DARK}
      />
    </Part>
    <Part on={HANDS} box={[-18, -212, 36, 34]} className="gf-heart">
      <path
        d="M0-184C-24-200-14-212-6-210-2-209 0-206 0-203 0-206 2-209 6-210 14-212 24-200 0-184Z"
        fill="#c4606a"
      />
    </Part>
  </>
);

/* ----- the large present and who is in it ----- */

const BOX: Spot = { x: 800, y: 878, s: 0.94 };
const BIG = { paper: WINE, ...CREAM_BAND } as const;
const Surprise = () => (
  <>
    <i className="gf-light" style={place(560, 520, 480, 420)} />
    <Part on={BOX} box={[-130, -270, 260, 280]} className="gf-pop">
      <path
        d="M-60-150C-60-190-44-206 0-206S60-190 60-150V-136H-60Z"
        fill={RABBIT_KNIT}
        transform="translate(0 40)"
      />
      <path
        d="M-48-128C-74-138-86-176-84-222M48-128C74-138 86-176 84-222"
        fill="none"
        stroke="#3f6470"
        strokeWidth="21"
        strokeLinecap="round"
      />
      {/* the ears, pressed down by the lid */}
      <path
        d="M-26-226C-52-240-72-224-71-196-71-172-66-156-59-155-50-156-48-178-42-196Z"
        fill={RABBIT_FUR}
      />
      <path
        d="M-38-220C-54-226-64-214-64-194-64-178-62-168-59-166-55-170-53-186-47-200Z"
        fill="#e3aca1"
      />
      <path
        d="M26-226C52-240 72-224 71-196 71-172 66-156 59-155 50-156 48-178 42-196Z"
        fill="#cbb393"
      />
      <path
        d="M38-220C54-226 64-214 64-194 64-178 62-168 59-166 55-170 53-186 47-200Z"
        fill="#d99f95"
      />
      <g transform="translate(0 -38)">
        <RabbitFace
          eyes={
            <Eyes
              at={[
                [-24, -149],
                [19, -149],
              ]}
              r={6.5}
            />
          }
        />
      </g>
      <g fill={RABBIT_FUR}>
        <circle cx="-84" cy="-224" r="14" />
        <circle cx="84" cy="-224" r="14" />
      </g>
    </Part>
    <Part on={BOX} box={[-120, -150, 240, 165]} className="gf-shake">
      <ellipse cy="4" rx="116" ry="9" fill="#0b1c2a" opacity=".22" />
      <Chest {...BIG} w={196} h={142} print="stars" />
      <path d="M-98-140H98" stroke="#ffe0a0" strokeWidth="3" opacity=".7" />
    </Part>
    <Part on={BOX} box={[-125, -330, 250, 120]} className="gf-pop">
      <g transform="translate(0 -228)">
        <Lid {...BIG} paper="#a13a45" w={216} h={36} />
        <Bow y={-37} s={1.3} fill={BIG.band} dark={BIG.dark} />
      </g>
    </Part>
  </>
);

/** Small stars that fly out with the rabbit, to the sides and up, short of the words. */
const burst = (() => {
  const roll = dice(1412);
  const colours = ["#f6e3b4", "#e9c77a", "#fff6e2", "#d98f83"];
  return Array.from({ length: 22 }, (_, i) => {
    const a = Math.PI * (1.04 + 0.92 * ((i + 0.2 + roll() * 0.6) / 22));
    const far = 0.75 + roll() * 0.5;
    const size = 12 + roll() * 12;
    return {
      ...place(800 - size / 2, 716 - size / 2, size, size),
      color: colours[i % colours.length],
      "--x": n1(Math.cos(a) * 330 * far),
      "--y": n1(Math.sin(a) * 160 * far),
      "--turn": `${Math.round((roll() - 0.5) * 300)}deg`,
    } as CSSProperties;
  });
})();
/** Glints on the presents. */
const GLINTS = [
  [196, 742, 26],
  [300, 800, 20],
  [392, 772, 22],
  [650, 740, 20],
  [866, 790, 30],
  [738, 836, 22],
  [1152, 780, 20],
  [1352, 800, 24],
  [1424, 756, 22],
] as const;
const Star = ({
  className,
  style,
}: {
  className: string;
  style: CSSProperties;
}) => (
  <svg className={className} style={style} viewBox="-10 -10 20 20">
    <path
      d="M0-10Q1.200-1.200 10 0 1.200 1.200 0 10-1.200 1.200-10 0-1.200-1.200 0-10Z"
      fill="currentColor"
    />
  </svg>
);

const Still = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 600 1600 300"
    style={place(0, 600, 1600, 300)}
    className="sc-still"
  >
    {children}
  </svg>
);

/** A sledge that brought some of them. */
const Sledge = () => (
  <g transform="translate(232 876)">
    <ellipse cx="4" cy="4" rx="100" ry="8" fill="#0b1c2a" opacity=".2" />
    <Present
      x={-34}
      y={-32}
      w={86}
      h={74}
      paper={TEAL}
      print="dots"
      {...CREAM_BAND}
    />
    <Present
      x={48}
      y={-32}
      w={68}
      h={50}
      paper={GOLD}
      print="checks"
      {...WINE_BAND}
    />
    <path
      d="M-60-24V-4M0-24V-4M58-24V-4"
      stroke="#5b3f2f"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <rect x="-88" y="-34" width="180" height="11" rx="5" fill="#8a6244" />
    <path
      d="M-84-31H86"
      stroke="#a97e59"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M-90 0H84C112 0 118-22 108-36 102-44 92-40 95-32"
      fill="none"
      stroke="#6a4a37"
      strokeWidth="8"
      strokeLinecap="round"
    />
  </g>
);
const Heap = () => (
  <>
    <ellipse cx="1394" cy="880" rx="92" ry="8" fill="#0b1c2a" opacity=".2" />
    <Present
      x={1422}
      y={878}
      w={82}
      h={92}
      paper={CAP}
      print="stripes"
      {...GOLD_BAND}
    />
    <Present
      x={1352}
      y={880}
      w={74}
      h={56}
      paper={WINE}
      print="dots"
      {...CREAM_BAND}
    />
  </>
);

const Scene = () => (
  <>
    <SnowField />
    <Still>
      <Sledge />
      <Heap />
    </Still>
    {/* behind them all, clear of their faces */}
    {burst.map((style, i) => (
      <Star key={i} className="gf-star" style={style} />
    ))}
    <Bear />
    <Fawn />
    <Penguin />
    <Giving />
    <Surprise />
    <Hedgehog />
    {GLINTS.map(([x, y, size], i) => (
      <Star
        key={x}
        className="gf-glint"
        style={
          {
            ...place(x - size / 2, y - size / 2, size, size),
            "--at": `${-((i * 7) % 9) * 0.6}s`,
          } as CSSProperties
        }
      />
    ))}
  </>
);

export const SlideGift = memo(function SlideGift({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-gift" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
