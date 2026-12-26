import { memo, useId } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { House } from "./SlideBackdrop";
import { Figure, FRIENDS, Lamp, Still } from "./SlideFigure";
import type { Friend, Who } from "./SlideFigure";
import { Eyes, Joy, WINE, WOOL } from "./SlideFriends";
import { n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import { Church, Cross, Door, Lights } from "./SlideWelcome";
import "./slide-farewell.css";

/* The last page's scene, which says see you next year and God bless: the church
   of the first page with its doors still open, and the friends in front of it waving
   goodbye, while a bus, a car and a truck take the others home along a snowy road, one
   after another.

   Drawn on the ground of SlideScene.tsx. The words reach down to 510, so all of it stays
   below 540. */

/* ----- the ones who drive home ----- */

/** The middle of each one's head, and how tall it is. */
const HEADS: Record<Who, readonly [number, number]> = {
  cub: [-295, 190],
  penguin: [-150, 120],
  rabbit: [-156, 104],
  fox: [-165, 122],
  fawn: [-188, 118],
  bear: [-295, 190],
  hedgehog: [-78, 156],
};
/** A head at a window. */
const Rider = ({
  who,
  x,
  y,
  h,
  joy,
}: {
  who: Who;
  x: number;
  y: number;
  h: number;
  joy?: boolean;
}) => {
  const { back, head, eyes, r }: Friend = FRIENDS[who];
  const [middle, tall] = HEADS[who];
  return (
    <g
      transform={`translate(${x} ${y}) scale(${h / tall}) translate(0 ${-middle})`}
    >
      {back}
      {head(
        joy ? (
          <Joy at={eyes} w={r * 1.3} />
        ) : (
          <Eyes at={eyes} r={r} look={r * 0.5} />
        ),
      )}
    </g>
  );
};
interface Glass {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A lit window with someone in it. */
const Pane = ({ x, y, w, h, children }: Glass & { children: ReactNode }) => {
  const id = useId();
  return (
    <>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx="6" />
      </clipPath>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#ffd98a" />
      <g clipPath={`url(#${id})`} className="fw-inside">
        {children}
        <path
          d={`M${x} ${y + h}L${x + w * 0.4} ${y}H${x + w * 0.62}L${x + w * 0.22} ${y + h}Z`}
          fill="#fff"
          opacity=".14"
        />
      </g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill="none"
        stroke={WOOL}
        strokeWidth="3.500"
      />
    </>
  );
};
const Wreath = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="9" fill="none" stroke="#2f6b4c" strokeWidth="7" />
    <circle
      r="9"
      fill="none"
      stroke="#5a9470"
      strokeWidth="3.500"
      strokeDasharray="2.500 3"
    />
    <path d="M0 9-8 4V14ZM0 9 8 4V14Z" fill="#b23a45" />
  </g>
);

/** The road, where the wheels stand. */
const ROAD = 866;
const TALL = 190;
/** One of them on its way: drawn from its left end at 0, its wheels standing on 0. */
const Ride = ({
  at,
  w,
  wheels,
  lamp,
  children,
  over,
}: {
  /** Where it is when the page comes up; it goes round from there. */
  at: number;
  w: number;
  wheels: readonly number[];
  /** How high its headlight is. */
  lamp: number;
  children: ReactNode;
  over?: ReactNode;
}) => (
  <div
    className="fw-ride"
    style={
      { ...place(at, ROAD - TALL, w, TALL), "--from": at } as CSSProperties
    }
  >
    <i className="fw-beam" style={place(w - 8, TALL - lamp - 22, 210, 66)} />
    <svg viewBox={`0 ${-TALL} ${w} ${TALL}`} style={place(0, 0, w, TALL)}>
      <ellipse
        cx={w / 2}
        cy="1"
        rx={w / 2 + 6}
        ry="6"
        fill="#0b1c2a"
        opacity=".28"
      />
    </svg>
    <div className="fw-body" style={place(0, 0, w, TALL)}>
      <svg viewBox={`0 ${-TALL} ${w} ${TALL}`} style={place(0, 0, w, TALL)}>
        {children}
        {wheels.map((x) => (
          <path
            key={x}
            d={`M${x - 27}-24A27 27 0 0 1 ${x + 27}-24Z`}
            fill="#2b1d1c"
          />
        ))}
        <circle
          cx={w - 8}
          cy={-lamp}
          r="7"
          fill="#fff6d8"
          stroke="#8b6a3b"
          strokeWidth="2.500"
        />
      </svg>
      {over}
    </div>
    {wheels.map((x) => (
      <svg
        key={x}
        className="fw-wheel"
        viewBox="-22 -22 44 44"
        style={place(x - 22, TALL - 44, 44, 44)}
      >
        <circle r="21" fill="#2a2a30" />
        <circle r="13" fill="#d9cdb4" />
        <path d="M-12 0H12M0-12V12" stroke="#8b7a5c" strokeWidth="3" />
        <circle r="4.500" fill="#8f2f3a" />
      </svg>
    ))}
  </div>
);
/** An arm out of a window. */
const Goodbye = ({
  x,
  y,
  sleeve,
  paw,
}: {
  x: number;
  y: number;
  sleeve: string;
  paw: string;
}) => (
  <Part
    on={{ x, y: TALL + y, s: 1 }}
    box={[-30, -40, 60, 50]}
    className="fw-goodbye"
  >
    <path
      d="M0 0Q-10-8-12-22"
      fill="none"
      stroke={sleeve}
      strokeWidth="9"
      strokeLinecap="round"
    />
    <circle cx="-12" cy="-26" r="6" fill={paw} />
  </Part>
);

const SEATS = [
  { who: "penguin", joy: true },
  { who: "rabbit", joy: false },
  { who: "hedgehog", joy: true },
  { who: "fawn", joy: false },
] as const;
const Bus = ({ at }: { at: number }) => (
  <Ride
    at={at}
    w={350}
    wheels={[78, 270]}
    lamp={48}
    over={<Goodbye x={26} y={-88} sleeve="#384156" paw="#384156" />}
  >
    {/* what is tied to the roof */}
    <path d="M52-150H112V-172H52Z" fill="#6a4a37" />
    <path
      d="M52-164H112M66-172V-150M98-172V-150"
      stroke="#4d3427"
      strokeWidth="3"
    />
    <path d="M122-150H162V-180H122Z" fill="#3f7a5f" />
    <path d="M138-150H146V-180H138Z" fill="#e3c581" />
    <path
      d="M142-180C132-192 124-186 128-180ZM142-180C152-192 160-186 156-180Z"
      fill="#e3c581"
    />
    <path d="M172-150H222V-168H172Z" fill="#a13a45" />
    <path d="M193-150H201V-168H193Z" fill={WOOL} />
    <path
      d="M8-22V-126Q8-148 32-148H296Q320-148 326-124L336-80Q344-76 344-62V-22Z"
      fill={WINE}
    />
    <path d="M8-70H340Q344-68 344-62V-54H8Z" fill="#e9d9bb" />
    <path d="M8-22V-34H344V-22Z" fill="#5d1c25" />
    {SEATS.map(({ who, joy }, i) => (
      <Pane key={who} x={24 + i * 60} y={-132} w={50} h={52}>
        <Rider who={who} x={49 + i * 60} y={-100} h={52} joy={joy} />
      </Pane>
    ))}
    <Pane x={268} y={-132} w={48} h={56}>
      <Rider who="fox" x={292} y={-100} h={54} />
    </Pane>
    <Wreath x={174} y={-46} />
    <path
      d="M4-138Q8-156 30-155H52Q80-162 112-155 142-160 174-155 206-162 236-155H296Q322-154 327-134 316-140 304-137 288-132 272-139 250-145 228-138 204-133 182-140 156-146 132-138 108-133 84-140 58-146 38-138 18-132 4-138Z"
      className="sc-roof is-heap"
    />
  </Ride>
);

const Car = ({ at }: { at: number }) => (
  <Ride at={at} w={220} wheels={[52, 168]} lamp={44}>
    {/* a Christmas tree on the roof */}
    <path d="M10-133H34V-125H10Z" fill="#6a4a37" />
    <path
      d="M204-130 158-148 162-142 116-158 122-149 72-164 78-152 24-160 32-130 24-116 78-120 72-112 122-120 116-114 162-122 158-118Z"
      fill="#3b7d5f"
    />
    <path
      d="M204-130 158-118 162-122 116-114 122-120 72-112 78-120 24-116 32-130Z"
      fill="#234f40"
      opacity=".6"
    />
    <path d="M70-164V-112M140-152V-116" stroke="#d2ad62" strokeWidth="3.500" />
    <path
      d="M6-20V-58Q8-72 26-74L46-106Q50-114 60-114H140Q150-114 156-106L176-74 200-68Q216-64 216-48V-20Z"
      fill="#d8c7a2"
    />
    <path d="M6-46H216V-38H6Z" fill={WINE} />
    <path d="M6-20V-28H216V-20Z" fill="#8b7a5c" />
    <Pane x={54} y={-108} w={44} h={40}>
      <Rider who="hedgehog" x={76} y={-82} h={50} joy />
    </Pane>
    <Pane x={106} y={-108} w={44} h={40}>
      <Rider who="bear" x={128} y={-84} h={50} />
    </Pane>
    <path
      d="M102-66V-30M112-58H122"
      stroke="#8b7a5c"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </Ride>
);

const Truck = ({ at }: { at: number }) => (
  <Ride
    at={at}
    w={270}
    wheels={[62, 214]}
    lamp={48}
    over={<Goodbye x={42} y={-92} sleeve="#3f6470" paw="#dcc7ab" />}
  >
    {/* who rides in the back, among the gifts */}
    <Rider who="rabbit" x={62} y={-102} h={50} joy />
    <path d="M46-84H78V-60H46Z" fill="#4c7480" />
    <path d="M92-62V-106H128V-62Z" fill="#a13a45" />
    <path d="M106-62V-106H114V-62ZM92-90H128V-83H92Z" fill="#e3c581" />
    <path
      d="M110-106C98-120 90-112 95-106ZM110-106C122-120 130-112 125-106Z"
      fill="#e3c581"
    />
    <path d="M20-62V-88H42V-62Z" fill="#d8c7a2" />
    <path d="M28-62V-88H34V-62Z" fill={WINE} />
    <path
      d="M150-22V-118Q150-130 162-130H206Q216-130 220-121L236-78 256-73Q266-70 266-56V-22Z"
      fill="#3f7a5f"
    />
    <path d="M6-22V-70H150V-22Z" fill="#356a52" />
    <path
      d="M6-70H150V-62H6ZM6-48H150M6-36H150"
      fill="#7a5a45"
      stroke="#2a5743"
      strokeWidth="2.500"
    />
    <path d="M6-22V-30H266V-22Z" fill="#234f40" />
    <Pane x={164} y={-120} w={48} h={44}>
      <Rider who="penguin" x={187} y={-94} h={52} />
    </Pane>
    <Wreath x={196} y={-54} />
    <path
      d="M146-126Q148-138 162-138H206Q220-138 224-124 212-130 200-125 184-120 172-127 158-132 146-126Z"
      className="sc-roof is-heap"
    />
  </Ride>
);

/* ----- the ones who wave ----- */

const WAVING: readonly { who: Who; x: number; size: number; joy?: boolean }[] =
  [
    { who: "bear", x: 326, size: 1 },
    { who: "penguin", x: 446, size: 0.92, joy: true },
    { who: "hedgehog", x: 526, size: 0.84 },
    { who: "rabbit", x: 1082, size: 0.92, joy: true },
    { who: "fawn", x: 1172, size: 0.98 },
    { who: "fox", x: 1268, size: 0.94, joy: true },
  ];

/** The snow the church stands on, and the road before it. */
const Ground = () => (
  <Still>
    <path
      className="sc-snow"
      d="M-1700 836C-900 826-200 838 60 834 300 826 520 814 800 812 1080 814 1300 826 1540 834 1900 838 2600 826 3300 836V960H-1700Z"
    />
    <path
      className="fw-road"
      d="M762 820H838Q842 836 884 850H716Q758 836 762 820Z"
    />
    <path
      className="fw-road"
      d="M-1700 850Q-800 843 0 846T800 844 1600 846 3300 850V920H-1700Z"
    />
    <path
      className="fw-track"
      d="M-1700 858Q-800 852 0 854T800 852 1600 854 3300 858M-1700 872Q-800 868 0 870T800 868 1600 870 3300 872"
    />
  </Still>
);

const Scene = () => (
  <>
    <SnowField>
      <Ground />
      <Still>
        {[
          { x: 176, y: 834, s: 1.7, wall: "#7d3a40" },
          { x: 258, y: 828, s: 1.35, wall: "#5c6b52" },
          { x: 1344, y: 828, s: 1.4, wall: "#84604a" },
          { x: 1430, y: 834, s: 1.7, wall: "#6d5a45" },
        ].map((house) => (
          <House key={house.x} {...house} />
        ))}
      </Still>
      <div className="fw-church">
        <Cross />
        <Church />
        <Lights />
        <i className="wl-light" style={place(640, 700, 320, 220)} />
        <Door side="left" />
        <Door side="right" />
      </div>
      {WAVING.map(({ who, x, size, joy }, i) => (
        <Figure
          key={who}
          who={who}
          x={x}
          y={n1(840 - (i % 3 === 1 ? 4 : 0))}
          size={size}
          joy={joy}
          arms="wave"
          move={`cr-bob ${i % 2 ? "is-other" : ""}`}
        />
      ))}
      <Bus at={625} />
      <Car at={1492} />
      <Truck at={-242} />
    </SnowField>
    <Lamp x={232} />
    <Lamp x={1368} />
  </>
);

export const SlideFarewell = memo(function SlideFarewell({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-farewell" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
