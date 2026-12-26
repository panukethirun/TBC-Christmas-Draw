import {
  Beanie,
  BEAR_FUR,
  BearBody,
  BearHead,
  Eyes,
  FawnBody,
  FawnHead,
  FEATHER_DARK,
  HedgehogBody,
  INK,
  Joy,
  Paws,
  PenguinBody,
  PenguinHead,
  RABBIT_FUR,
  RabbitBody,
  RabbitEars,
  RabbitFace,
  Shut,
  WINE,
  WOOL,
} from "./SlideFriends";
import type { CSSProperties, ReactNode } from "react";
import { GOLD_BAND, Present } from "./SlidePresent";
import { n1, Part, place } from "./SlideScene";
import type { Spot } from "./SlideScene";
import { lying, Settled } from "./SlideSnow";
import "./slide-figure.css";

/* The animals of the slides' songs, standing, whatever they hold and however they move:
   for the pictures that go with a song's words (SlideCarol.tsx, SlideHymn.tsx). */

/* ----- the friends ----- */

export type Pair = readonly [number, number];
export interface Friend {
  s: number;
  /** Behind the body: ears, a tail. */
  back?: ReactNode;
  /** What is behind it are its ears, which go with the head. */
  ears?: boolean;
  /** Where the head meets the body. */
  neck?: number;
  body: ReactNode;
  head: (eyes: ReactNode) => ReactNode;
  eyes: readonly Pair[];
  r: number;
  /** The middle of the mouth, and how wide it opens. */
  mouth: readonly [number, number, number];
  /** The right shoulder, and where the paws meet on the chest. */
  shoulder: Pair;
  chest: number;
  sleeve: string;
  paw: string;
  /** The line between its paws when they are laid together. */
  crease: string;
  thick: number;
}

export const FOX_FUR = "#c4733f";
export const FoxTail = () => (
  <g transform="translate(-6 0)">
    <path
      d="M18-20C60-2 88-22 84-54 82-78 98-96 116-92 132-60 126-8 84 6 58 14 32 10 16 2Z"
      fill="#b9683a"
    />
    <path
      d="M85-62C84-80 98-96 116-92 122-80 124-64 122-50 112-60 106-50 100-58 94-50 90-54 85-62Z"
      fill="#f3e6d2"
    />
  </g>
);
export const FoxBody = () => (
  <>
    <ellipse cy="6" rx="58" ry="8" fill="#0b1c2a" opacity=".2" />
    <path
      d="M-42-2C-54-66-38-122 0-126 38-122 54-66 42-2Q0 10-42-2Z"
      fill={FOX_FUR}
    />
    <path
      d="M12-125C40-114 54-62 42-2 32 2 22 4 12 4 32-36 34-86 12-125Z"
      fill="#6b2f17"
      opacity=".24"
    />
    <path
      d="M0-112C-26-100-26-50-16-20-10-8 10-8 16-20 26-50 26-100 0-112Z"
      fill="#f3e6d2"
    />
    <g fill="#4a2c22">
      <ellipse cx="-20" cy="1" rx="17" ry="8" />
      <ellipse cx="20" cy="1" rx="17" ry="8" />
    </g>
  </>
);
const FOX_SNOW = lying([0, -150, 53, 50, -34, 30, 12]);
const FOX_MORE = lying(
  [-40, -219, 8, 11, -80, 70, 7],
  [40, -219, 8, 11, -70, 80, 7],
);
export const FoxHead = ({ eyes }: { eyes: ReactNode }) => (
  <>
    <path d="M-46-168-44-226Q-42-232-36-226L-6-194Z" fill={FOX_FUR} />
    <path d="M46-168 44-226Q42-232 36-226L6-194Z" fill="#ac6236" />
    <path d="M-39-182-38-212-18-190Z" fill="#4a2c22" />
    <path d="M39-182 38-212 18-190Z" fill="#4a2c22" />
    <path
      d="M-54-154C-52-186-28-200 0-200S52-186 54-154C48-128 26-112 0-112S-48-128-54-154Z"
      fill={FOX_FUR}
    />
    <path
      d="M20-197C40-190 53-176 54-154 48-128 26-112 0-112 30-128 38-166 20-197Z"
      fill="#6b2f17"
      opacity=".22"
    />
    <Settled d={FOX_SNOW} />
    <Settled d={FOX_MORE} />
    <path
      d="M-53-149C-36-158-12-154 0-139 12-154 36-158 53-149 46-126 24-112 0-112S-46-126-53-149Z"
      fill="#f6ead8"
    />
    <path d="M-7-141Q0-145 7-141 6-133 0-132-6-133-7-141Z" fill={INK} />
    <path
      d="M0-132v4M-10-128Q-5-121 0-128 5-121 10-128"
      fill="none"
      stroke={INK}
      strokeWidth="2.600"
      strokeLinecap="round"
    />
    {eyes}
    <g fill="#d98f83" opacity=".5">
      <circle cx="-36" cy="-138" r="7" />
      <circle cx="36" cy="-138" r="7" />
    </g>
    <path
      d="M-36-122C-16-108 16-108 36-122L40-102C20-88-20-88-40-102Z"
      fill="#c9a45c"
    />
    <path
      d="M-27-116-30-96M-12-111-13-91M4-111 4-91M20-114 22-94"
      stroke={WINE}
      strokeWidth="3.500"
    />
  </>
);

export const FRIENDS = {
  penguin: {
    s: 0.68,
    neck: -100,
    body: <PenguinBody />,
    head: (eyes) => <PenguinHead eyes={eyes} />,
    eyes: [
      [-22, -139],
      [15, -139],
    ],
    r: 6,
    mouth: [-3, -121, 8],
    shoulder: [40, -84],
    chest: -56,
    sleeve: FEATHER_DARK,
    paw: FEATHER_DARK,
    crease: "#6b7688",
    thick: 19,
  },
  rabbit: {
    s: 0.6,
    back: <RabbitEars />,
    ears: true,
    neck: -112,
    body: <RabbitBody />,
    head: (eyes) => <RabbitFace eyes={eyes} />,
    eyes: [
      [-25, -149],
      [20, -149],
    ],
    r: 6.5,
    mouth: [-3, -120, 8],
    shoulder: [34, -92],
    chest: -68,
    sleeve: "#3f6470",
    paw: RABBIT_FUR,
    crease: "#b79d7e",
    thick: 19,
  },
  fox: {
    s: 0.66,
    back: <FoxTail />,
    neck: -114,
    body: <FoxBody />,
    head: (eyes) => <FoxHead eyes={eyes} />,
    eyes: [
      [-22, -160],
      [22, -160],
    ],
    r: 6,
    mouth: [0, -124, 8],
    shoulder: [34, -92],
    chest: -66,
    sleeve: "#ac6236",
    paw: "#4a2c22",
    crease: "#94664f",
    thick: 18,
  },
  fawn: {
    s: 0.6,
    neck: -134,
    body: <FawnBody />,
    head: (eyes) => <FawnHead eyes={eyes} />,
    eyes: [
      [-24, -184],
      [20, -184],
    ],
    r: 6.5,
    mouth: [-2, -146, 8],
    shoulder: [34, -106],
    chest: -80,
    sleeve: "#96643f",
    paw: "#4b3226",
    crease: "#94705a",
    thick: 16,
  },
  bear: {
    s: 0.4,
    neck: -205,
    body: <BearBody />,
    head: (eyes) => <BearHead eyes={eyes} />,
    eyes: [
      [-40, -286],
      [45, -286],
    ],
    r: 10,
    mouth: [3, -235, 13],
    shoulder: [100, -166],
    chest: -112,
    sleeve: "#e2dacd",
    paw: BEAR_FUR,
    crease: "#c9bdae",
    thick: 44,
  },
  /** The bear as a child. */
  cub: {
    s: 0.36,
    neck: -205,
    body: <BearBody />,
    head: (eyes) => <BearHead eyes={eyes} cub />,
    eyes: [
      [-40, -286],
      [45, -286],
    ],
    r: 12,
    mouth: [3, -235, 13],
    shoulder: [100, -166],
    chest: -112,
    sleeve: "#e2dacd",
    paw: BEAR_FUR,
    crease: "#c9bdae",
    thick: 44,
  },
  hedgehog: {
    s: 0.78,
    body: null,
    head: (eyes) => (
      <>
        <HedgehogBody eyes={eyes} />
        <g fill="#c9a985">
          <ellipse cx="-19" cy="3" rx="16" ry="8" />
          <ellipse cx="19" cy="3" rx="16" ry="8" />
        </g>
        <Beanie />
      </>
    ),
    eyes: [
      [-18, -62],
      [20, -62],
    ],
    r: 5.5,
    mouth: [1, -36, 7],
    shoulder: [36, -30],
    chest: -20,
    sleeve: "#e2c79f",
    paw: "#e2c79f",
    crease: "#b8986c",
    thick: 12,
  },
} satisfies Record<string, Friend>;
export type Who = keyof typeof FRIENDS;

/* What they hold: each round 0,0 between the paws, in units of the picture. */

export const Songbook = () => (
  <>
    <path d="M-31-19 0-13 31-19V17L0 23-31 17Z" fill="#7d2a34" />
    <path
      d="M-28-22Q-13-24 0-15 13-24 28-22V12Q13 10 0 18-13 10-28 12Z"
      fill="#f8efdb"
    />
    <path
      d="M0-15V18M-22-13Q-13-14-6-9M-22-5Q-13-6-6-1M-22 3Q-13 2-6 7M22-13Q13-14 6-9M22-5Q13-6 6-1M22 3Q13 2 6 7"
      stroke="#b7a27e"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  </>
);
/** `bare` leaves out its glow. */
export const Lantern = ({ bare }: { bare?: boolean }) => (
  <g transform="translate(0 6)">
    {!bare && (
      <>
        <circle r="46" fill="#ffd98a" opacity=".14" />
        <circle r="28" fill="#ffd98a" opacity=".2" />
      </>
    )}
    <path
      d="M-9-22Q0-36 9-22"
      fill="none"
      stroke="#6a4a2c"
      strokeWidth="3.500"
    />
    <path d="M-15-14-7-23H7L15-14Z" fill="#8a6a35" />
    <rect x="-13" y="-14" width="26" height="29" rx="3" fill="#ffe2a0" />
    <path d="M0-8C6 0 6 8 0 11-6 8-6 0 0-8Z" fill="#f0a94e" />
    <path d="M-13-14V15M13-14V15M-13 0H13" stroke="#8a6a35" strokeWidth="3" />
    <rect x="-16" y="14" width="32" height="6" rx="3" fill="#8a6a35" />
  </g>
);
/** A Christmas pudding, as in the song's next verse. */
export const Pudding = () => (
  <g transform="translate(0 10)">
    <ellipse cy="8" rx="38" ry="7" fill="#efe3cb" />
    <path d="M-28 5C-34-32-16-42 0-42S34-32 28 5Q0 12-28 5Z" fill="#5a352a" />
    <path
      d="M-29-16C-26-36-14-43 0-43S26-36 29-16C26-8 20-20 14-14 9-6 4-18-3-13-9-6-14-20-20-13-24-10-27-10-29-16Z"
      fill="#f8f1e2"
    />
    <path
      d="M-14-1h.01M4-3h.01M17 1h.01M-4 5h.01"
      stroke="#8d5a40"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M-2-44C-12-54-20-50-22-46-14-42-8-41-2-44ZM2-44C12-54 20-50 22-46 14-42 8-41 2-44Z"
      fill="#3f7a5f"
    />
    <g fill="#b23a45">
      <circle cx="-4" cy="-46" r="4.500" />
      <circle cx="5" cy="-47" r="4.500" />
    </g>
  </g>
);
export const Letter = () => (
  <>
    <rect x="-24" y="-17" width="48" height="33" rx="3" fill="#f6ead0" />
    <path
      d="M-23-15 0 4 23-15M-22 15-6 0M22 15 6 0"
      fill="none"
      stroke="#cbb488"
      strokeWidth="2.400"
      strokeLinejoin="round"
    />
    <path
      d="M0 11C-13 2-8-6-3-5-1-4 0-3 0-1 0-3 1-4 3-5 8-6 13 2 0 11Z"
      fill="#b23a45"
    />
  </>
);
export const Gift = () => (
  <Present y={22} w={48} h={38} paper="#3f7a5f" print="dots" {...GOLD_BAND} />
);
export const Candle = () => (
  <g transform="translate(0 4)">
    <circle cy="-30" r="44" fill="#ffd98a" opacity=".13" />
    <circle cy="-30" r="24" fill="#ffd98a" opacity=".22" />
    <path d="M-8-18H8V16H-8Z" fill="#f8efdb" />
    <path d="M2-18H8V16H2Z" fill="#d9c7a2" />
    <path d="M-19 4Q0-4 19 4L12 15Q0 9-12 15Z" fill="#a13a45" />
    <path
      d="M0-42C8-31 9-26 6-21 3-17-3-17-6-21-9-26-8-31 0-42Z"
      fill="#ffc766"
    />
    <path
      d="M0-32C4-26 4-23 2-20 1-19-1-19-2-20-4-23-4-26 0-32Z"
      fill="#fff6d8"
    />
  </g>
);
const HELD = {
  candle: Candle,
  book: Songbook,
  lantern: Lantern,
  pudding: Pudding,
  letter: Letter,
  gift: Gift,
};
export type Held = keyof typeof HELD;

/** A handbell, held at 0,0 with its mouth up and away. */
export const Bell = () => (
  <>
    <path d="M0 6V-14" stroke="#6a4a37" strokeWidth="7" strokeLinecap="round" />
    <path
      d="M-6-14C-7-24-9-32-17-42H17C9-32 7-24 6-14Q0-10-6-14Z"
      fill="#c79a4b"
    />
    <path d="M3-12C6-24 9-32 17-42H7C4-32 3-24 3-12Z" fill="#8f6a2b" />
    <path d="M-8-30C-9-34-11-37-13-39" stroke="#f1d793" strokeWidth="2.500" />
    <ellipse cy="-42" rx="19" ry="4.500" fill="#7a5a26" />
    <circle cy="-46" r="5" fill="#c79a4b" />
  </>
);

/** A choir's gown with a stole, over the body and under the head. */
const Robe = ({ shoulder: [w, y] }: Friend) => {
  const top = n1(y * 1.28);
  const foot = n1(w * 1.62);
  const at = (x: number) => n1(x * w);
  return (
    <>
      <path
        d={`M${at(-0.4)} ${top}Q${at(-1.1)} ${top} ${at(-1.24)} ${n1(y * 0.94)}L${-foot}-5Q0 ${n1(w * 0.28)} ${foot}-5L${at(1.24)} ${n1(y * 0.94)}Q${at(1.1)} ${top} ${at(0.4)} ${top}Z`}
        fill="#8a2f3a"
      />
      <path
        d={`M${at(0.4)} ${top}Q${at(1.1)} ${top} ${at(1.24)} ${n1(y * 0.94)}L${foot}-5Q${at(1.1)} ${n1(w * 0.12)} ${at(0.6)} ${n1(w * 0.13)}Q${at(1.1)} ${n1(y * 0.6)} ${at(0.4)} ${top}Z`}
        fill="#3d1016"
        opacity=".34"
      />
      <path
        d={`M${at(-0.95)} ${n1(y * 0.36)}L${at(-1.08)} 0M${at(0.95)} ${n1(y * 0.36)}L${at(1.08)} 0M0 ${n1(y * 0.3)}V${n1(w * 0.12)}`}
        stroke="#5d1c25"
        strokeWidth={n1(w * 0.07)}
        strokeLinecap="round"
        opacity=".7"
      />
      {[-1, 1].map((way) => (
        <path
          key={way}
          d={`M${at(way * 0.62)} ${top}L${at(way * 0.2)} ${n1(y * 0.8)}L${at(way * 0.28)} ${n1(y * 0.2)}L${at(way * 0.62)} ${n1(y * 0.17)}L${at(way * 0.56)} ${n1(y * 0.8)}L${at(way * 0.98)} ${top}Z`}
          fill={way < 0 ? WOOL : "#d3c09c"}
        />
      ))}
    </>
  );
};

/* ----- how old they are, and what they wear ----- */

/** The smaller the child, the larger its head for its body: the head's size, then the
    body's width and height. Grown up without one. */
const AGES = {
  little: [1.24, 0.92, 0.68],
  child: [1.1, 0.96, 0.86],
} as const;
export type Age = keyof typeof AGES;
const bodyAt = (age?: Age) => age && `scale(${AGES[age][1]} ${AGES[age][2]})`;
const headAt = (who: Who, age?: Age) => {
  const { neck }: Friend = FRIENDS[who];
  if (!age) return undefined;
  // The hedgehog is all head.
  if (neck === undefined) return "scale(1.04 .96)";
  const [head, , high] = AGES[age];
  return `translate(0 ${n1(neck * high)}) scale(${head}) translate(0 ${-neck})`;
};

/** A dress, dungarees or a waistcoat, over the body and under the head. */
export interface Outfit {
  kind: "dress" | "dungarees" | "waistcoat";
  paint: string;
  trim: string;
}
const Clothes = ({
  friend: {
    shoulder: [w, y],
  },
  kind,
  paint,
  trim,
}: { friend: Friend } & Outfit) => {
  const p = (x: number, down: number) => `${n1(x * w)} ${n1(y * down)}`;
  if (kind === "dress") {
    const hem = 6;
    const edge = Array.from({ length: hem }, (_, i) => {
      const x = 1.62 - ((i + 1) * 3.24) / hem;
      return `Q${p(x + 1.62 / hem, -0.02)} ${p(x, 0.16)}`;
    }).join("");
    return (
      <>
        <path
          d={`M${p(-0.7, 1.24)}Q${p(-1.24, 1.1)} ${p(-1.12, 0.7)}Q${p(-1.3, 0.4)} ${p(-1.62, 0.16)}L${p(1.62, 0.16)}Q${p(1.3, 0.4)} ${p(1.12, 0.7)}Q${p(1.24, 1.1)} ${p(0.7, 1.24)}Z`}
          fill={paint}
        />
        <path d={`M${p(1.62, 0.16)}${edge}Z`} fill={trim} />
        <path
          d={`M${p(0.5, 1.22)}Q${p(1.24, 1.1)} ${p(1.12, 0.7)}Q${p(1.3, 0.4)} ${p(1.62, 0.16)}H${n1(0.8 * w)}Q${p(1, 0.7)} ${p(0.5, 1.22)}Z`}
          fill="#0c1a1c"
          opacity=".16"
        />
        <path
          d={`M${p(-1.12, 0.66)}Q${p(0, 0.54)} ${p(1.12, 0.66)}`}
          fill="none"
          stroke={trim}
          strokeWidth={n1(w * 0.18)}
        />
      </>
    );
  }
  if (kind === "waistcoat")
    return (
      <>
        {[1, -1].map((way) => (
          <path
            key={way}
            d={`M${p(way * 0.3, 1.32)}Q${p(way * 1.1, 1.3)} ${p(way * 1.24, 0.94)}L${p(way * 1.32, 0.46)}Q${p(way * 0.8, 0.34)} ${p(way * 0.26, 0.42)}Q${p(way * 0.5, 0.9)} ${p(way * 0.3, 1.32)}Z`}
            fill={paint}
            stroke={trim}
            strokeWidth={n1(w * 0.06)}
          />
        ))}
        <path
          d={`M${p(0.42, 0.76)}h.01M${p(0.38, 0.56)}h.01`}
          stroke={trim}
          strokeWidth={n1(w * 0.15)}
          strokeLinecap="round"
        />
      </>
    );
  return (
    <>
      <path
        d={`M${p(-0.62, 1.2)}L${p(-0.5, 0.7)}M${p(0.62, 1.2)}L${p(0.5, 0.7)}`}
        stroke={paint}
        strokeWidth={n1(w * 0.24)}
      />
      <path
        d={`M${p(-0.62, 0.84)}H${n1(0.62 * w)}V${n1(y * 0.54)}Q${p(1, 0.52)} ${p(1.36, 0.54)}Q${p(1.42, 0.3)} ${p(1.26, 0.07)}Q${p(0.7, 0)} ${p(0.14, 0.05)}L${p(0, 0.24)} ${p(-0.14, 0.05)}Q${p(-0.7, 0)} ${p(-1.26, 0.07)}Q${p(-1.42, 0.3)} ${p(-1.36, 0.54)}Q${p(-1, 0.52)} ${p(-0.62, 0.54)}Z`}
        fill={paint}
      />
      <path
        d={`M${p(-0.3, 0.68)}H${n1(0.3 * w)}V${n1(y * 0.5)}H${n1(-0.3 * w)}Z`}
        fill="#0c1a1c"
        opacity=".18"
      />
      <path
        d={`M${p(-0.5, 0.76)}h.01M${p(0.5, 0.76)}h.01`}
        stroke={trim}
        strokeWidth={n1(w * 0.2)}
        strokeLinecap="round"
      />
    </>
  );
};
/** A girl's lashes, at the outer side of each eye; for Worn. */
export const Lashes = ({ who }: { who: Who }) => {
  const { eyes, r }: Friend = FRIENDS[who];
  const [[a], [b]] = eyes;
  return (
    <path
      d={eyes
        .map(([x, y]) => {
          const way = x < (a + b) / 2 ? -1 : 1;
          return [
            [0.86, -0.5, 0.62, -0.42],
            [1, 0, 0.66, -0.08],
          ]
            .map(
              ([ox, oy, dx, dy]) =>
                `M${n1(x + way * r * ox)} ${n1(y + r * oy)}l${n1(way * r * dx)} ${n1(r * dy)}`,
            )
            .join("");
        })
        .join("")}
      fill="none"
      stroke={INK}
      strokeWidth={n1(r * 0.38)}
      strokeLinecap="round"
    />
  );
};

const FIGURE_BOX = [-190, -420, 380, 450] as const;
/** Something one of them wears on its head, drawn over it in its own units and moving as it
    does: give it the same place, size, age and move. */
export const Worn = ({
  who,
  x,
  y = 878,
  size = 1,
  move = "",
  age,
  children,
}: {
  who: Who;
  x: number;
  y?: number;
  size?: number;
  move?: string;
  age?: Age;
  children: ReactNode;
}) => (
  <Part
    on={{ x, y, s: FRIENDS[who].s * size }}
    box={FIGURE_BOX}
    className={move}
  >
    <g transform={headAt(who, age)}>{children}</g>
  </Part>
);

/** One of them. All of it moves as one drawing; only a singing mouth and a bell's arm lie
    over it by themselves. */
export const Figure = ({
  who,
  x,
  y = 878,
  size = 1,
  hold,
  arms = hold ? "hold" : "down",
  move = "",
  joy,
  robe,
  outfit,
  age,
  carry,
  look = 0,
}: {
  who: Who;
  x: number;
  y?: number;
  size?: number;
  hold?: Held;
  /** `pray`: the paws laid together on the chest, the eyes shut. */
  arms?: "hold" | "down" | "up" | "bell" | "wave" | "pray";
  /** The class that says how it moves (slide-figure.css); it stands still without one. */
  move?: string;
  /** Its eyes are shut with joy. */
  joy?: boolean;
  /** Wears a choir's gown. */
  robe?: boolean;
  outfit?: Outfit;
  /** In the paw it waves with, drawn round 0,0 there in units of the picture. */
  carry?: ReactNode;
  /** A child, with its larger head; grown up without it. */
  age?: Age;
  /** Looks to the right, or below 0 to the left: at most 1. */
  look?: number;
}) => {
  const friend: Friend = FRIENDS[who];
  const { s, shoulder, chest, paw, thick, mouth, r } = friend;
  const sleeve = robe ? "#74242f" : friend.sleeve;
  const on: Spot = { x, y, s: s * size };
  const [sx, sy] = shoulder;
  const Held = hold && HELD[hold];
  const arm = (d: string, key: string, end: Pair) => (
    <g key={key}>
      <path
        d={d}
        fill="none"
        stroke={sleeve}
        strokeWidth={thick}
        strokeLinecap="round"
      />
      <circle cx={n1(end[0])} cy={n1(end[1])} r={n1(thick * 0.58)} fill={paw} />
    </g>
  );
  /** The paws' distance from the middle of what they hold. */
  const grip = 22 / s;
  const long = 58 / s;
  const down = [1, -1].map((way) => {
    const end = [way * (sx + thick * 0.45), sy * 0.42] as const;
    return arm(
      `M${way * sx} ${sy}Q${n1(way * (sx + thick * 0.8))} ${n1(sy * 0.7)} ${n1(end[0])} ${n1(end[1])}`,
      `${way}`,
      end,
    );
  });
  /** Raised arms reach clear of a child's large head. */
  const reach = long * (age ? (age === "little" ? 0.78 : 0.6) : 0.42);
  const [, wide, high] = age ? AGES[age] : [1, 1, 1];
  const up = [1, -1].map((way) => {
    const end = [way * (sx + reach), sy - long * 0.86] as const;
    return arm(
      `M${way * sx * 0.9} ${sy}Q${n1(way * (sx + reach))} ${n1(sy - long * 0.2)} ${n1(end[0])} ${n1(end[1])}`,
      `${way}`,
      end,
    );
  });
  const top = FIGURE_BOX;
  /** The size of the paws laid together. */
  const laid = n1(thick * 0.5) / 10;
  const eyes =
    arms === "pray" ? (
      friend.eyes.map(([ex, ey]) => (
        <Shut key={ex} x={ex} y={ey} w={r * 1.35} />
      ))
    ) : joy ? (
      <Joy at={friend.eyes} w={r * 1.3} />
    ) : (
      <Eyes at={friend.eyes} r={r} look={look * r * 0.6} />
    );
  return (
    <>
      <Part on={on} box={top} className={move}>
        {friend.ears && <g transform={headAt(who, age)}>{friend.back}</g>}
        <g transform={bodyAt(age)}>
          {!friend.ears && friend.back}
          {arms === "up" && up}
          {friend.body}
          {robe && <Robe {...friend} />}
          {outfit && <Clothes friend={friend} {...outfit} />}
          {arms === "down" && down}
          {(arms === "bell" || arms === "wave") && down[1]}
        </g>
        <g transform={headAt(who, age)}>{friend.head(eyes)}</g>
        {arms === "pray" && (
          <>
            {[1, -1].map((way) => (
              <path
                key={way}
                d={`M${way * sx} ${sy}Q${n1(way * (sx + thick * 0.7))} ${n1(chest + 24 * laid)} ${n1(way * 11 * laid)} ${n1(chest + 14 * laid)}`}
                fill="none"
                stroke={sleeve}
                strokeWidth={thick}
                strokeLinecap="round"
              />
            ))}
            {/* their shade, which parts them from fur of the same colour */}
            <g opacity=".3">
              <Paws
                y={n1(chest - 29.5 * laid)}
                s={n1(laid * 11.8) / 10}
                fill="#5b4031"
                line="none"
              />
            </g>
            <Paws
              y={n1(chest - 26 * laid)}
              s={laid}
              fill={paw}
              line={friend.crease}
            />
          </>
        )}
        {Held && (
          <>
            {[1, -1].map((way) => {
              const end = [way * grip, chest + 5 / s] as const;
              return arm(
                `M${way * sx} ${sy}Q${n1(way * (sx + thick * 0.6))} ${n1(chest + 8 / s)} ${n1(end[0])} ${n1(end[1])}`,
                `${way}`,
                end,
              );
            })}
            <g transform={`translate(0 ${chest}) scale(${n1(10 / s) / 10})`}>
              <Held />
            </g>
          </>
        )}
      </Part>
      {move.includes("is-singing") && (
        <Part on={on} box={top} className={`${move} cr-mouth`}>
          <g transform={headAt(who, age)}>
            <ellipse
              cx={mouth[0]}
              cy={mouth[1]}
              rx={mouth[2]}
              ry={mouth[2] * 1.15}
              fill="#5d2328"
            />
            <ellipse
              cx={mouth[0]}
              cy={n1(mouth[1] + mouth[2] * 0.6)}
              rx={n1(mouth[2] * 0.62)}
              ry={n1(mouth[2] * 0.42)}
              fill="#cf7b77"
            />
          </g>
        </Part>
      )}
      {arms === "wave" && (
        <Part
          on={on}
          box={top}
          pin={[sx * wide, sy * high]}
          className={`${move} cr-ring`}
        >
          {carry && (
            <g
              transform={`translate(${n1((sx + reach) * wide)} ${n1((sy - long * 0.86) * high)}) scale(${1 / on.s})`}
            >
              {carry}
            </g>
          )}
          <g transform={bodyAt(age)}>{up[0]}</g>
        </Part>
      )}
      {arms === "bell" && (
        <Part
          on={on}
          box={[-190, -420, 380, 450]}
          pin={[sx, sy]}
          className={`${move} cr-ring`}
        >
          {arm(
            `M${sx * 0.92} ${sy}Q${n1(sx + long * 0.5)} ${n1(sy + 2)} ${n1(sx + long * 0.5)} ${n1(sy - long * 0.36)}`,
            "bell",
            [sx + long * 0.5, sy - long * 0.36],
          )}
          <g
            transform={`translate(${n1(sx + long * 0.5)} ${n1(sy - long * 0.4)}) rotate(14) scale(${n1(10 / s) / 10})`}
          >
            <Bell />
          </g>
        </Part>
      )}
    </>
  );
};

/* ----- what stands about ----- */

export const Still = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 560 1600 340" style={place(0, 560, 1600, 340)}>
    {children}
  </svg>
);
/** A street lamp with a wreath, 280 tall. */
export const Lamp = ({ x }: { x: number }) => (
  <>
    <i className="sc-glow cr-lamplight" style={place(x - 130, 494, 260, 260)} />
    <svg viewBox="-50 -290 100 300" style={place(x - 50, 588, 100, 300)}>
      <ellipse cy="0" rx="40" ry="7" fill="#0b1c2a" opacity=".2" />
      <path d="M-15 0-10-22H10L15 0Z" fill="#2b2a2e" />
      <path d="M-5-20-4-206H4L5-20Z" fill="#3a3940" />
      <path d="M-10-22H10M-8-104H8M-9-206H9" stroke="#55545d" strokeWidth="6" />
      <path d="M-20-258-13-210H13L20-258Z" fill="#ffe2a0" />
      <path d="M-9-254-6-214H2L4-254Z" fill="#fff6dc" />
      <path
        d="M-20-258-13-210H13L20-258M0-258V-210"
        fill="none"
        stroke="#3a3940"
        strokeWidth="3.500"
      />
      <path d="M-26-256-10-276H10L26-256Z" fill="#3a3940" />
      <path
        d="M-28-257Q-24-266-12-277-6-284 0-283 8-284 13-277 24-266 28-257 18-252 10-258 0-252-9-258-18-252-28-257Z"
        className="sc-roof"
      />
      <circle cy="-164" r="21" fill="none" stroke="#2f6a50" strokeWidth="12" />
      <circle
        cy="-164"
        r="21"
        fill="none"
        stroke="#4d8b6d"
        strokeWidth="6"
        strokeDasharray="5 6"
      />
      <path
        d="M-17-176h.01M16-177h.01M-20-157h.01M21-155h.01M0-186h.01"
        stroke="#b23a45"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M0-143C-8-154-22-152-20-143-19-134-6-136 0-143 6-136 19-134 20-143 22-152 8-154 0-143ZM0-143-9-126M0-143 9-126"
        fill={WINE}
        stroke={WINE}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  </>
);

/** A robin that looks to the right, in a box of 74; its wing lies over it. */
export const RobinBody = () => (
  <>
    <path d="M40 40 38 50M46 40 44 50" stroke="#6a4a37" strokeWidth="2.400" />
    <path d="M22 28 2 20 8 34Z" fill="#5b4336" />
    <path
      d="M16 28C20 14 38 8 52 10 64 12 68 22 64 30 58 42 40 46 28 40 20 36 15 34 16 28Z"
      fill="#7a5a45"
    />
    <path
      d="M66 21C66 34 54 43 40 43 40 32 48 20 58 16Q66 14 66 21Z"
      fill="#b5533f"
    />
    <path d="M65 19 74 23 65 26Z" fill="#c98a45" />
    <circle cx="57" cy="18.500" r="2.800" fill={INK} />
  </>
);
export const RobinWing = () => (
  <>
    <path d="M40 26C32 12 18 2 6 2 8 18 20 32 36 32Z" fill="#5b4336" />
    <path
      d="M14 7C16 16 24 24 34 27"
      stroke="#8a6a52"
      strokeWidth="2.400"
      fill="none"
    />
  </>
);
/** Notes that rise: where from, how many seconds in, and whether two are joined. Past
    the middle they drift to the right, else to the left. */
export const Notes = ({
  at,
}: {
  at: readonly (readonly [number, number, number, number])[];
}) =>
  at.map(([x, y, late, two]) => (
    <svg
      key={x}
      className="cr-note"
      viewBox="0 0 40 44"
      style={
        {
          ...place(x, y, 34, 37),
          "--late": `${-late}s`,
          "--away": x < 800 ? -1 : 1,
        } as CSSProperties
      }
    >
      {two ? (
        <path
          d="M12 36V8L34 3V31M12 14 34 9"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
      ) : (
        <path
          d="M20 36V5C22 13 33 13 30 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      <ellipse
        cx={two ? 7.5 : 14.5}
        cy="37"
        rx="7"
        ry="5.200"
        transform={two ? "rotate(-18 7.500 37)" : "rotate(-18 14.500 37)"}
        fill="currentColor"
      />
      {two ? (
        <ellipse
          cx="29.500"
          cy="32"
          rx="7"
          ry="5.200"
          transform="rotate(-18 29.500 32)"
          fill="currentColor"
        />
      ) : null}
    </svg>
  ));
