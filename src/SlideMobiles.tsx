import type { ReactNode } from "react";
import { WINE, WOOL } from "./SlideFriends";
import { n1, Part } from "./SlideScene";

/* What hangs over the first page (SlideWelcome.tsx): a few ornaments on short threads (the user's wish), longer at
   the sides and shorter towards the middle, all of them above the words. Each is drawn from
   the end of its thread, at 0,0, and swings slowly about the thread's top. */

const GOLD = "#e2b452";
const LIGHT = "#f8dc92";
const SHADE = "#b98a35";

/** The cap a bauble hangs by. */
const Cap = () => (
  <>
    <path d="M-7 0H7V9H-7Z" fill={GOLD} />
    <path d="M2 0H7V9H2Z" fill={SHADE} />
  </>
);
/** Snow on the top of a bauble. */
const Cover = () => (
  <>
    <path
      d="M-23 24C-19 13-10 8 0 8S19 13 23 24C18 28 14 22 9 25 4 29-1 22-6 25-12 29-17 22-23 24Z"
      className="sc-roof is-heap"
    />
    <path
      d="M-17 16C-12 10-6 8 0 8S12 10 17 16C12 19 8 14 3 16-3 19-10 14-17 16Z"
      className="sc-roof"
    />
  </>
);

/** Five points, each half in the light and half in the shade. */
const points = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 14.5 : 33;
  const a = (i * Math.PI) / 5;
  return `${n1(r * Math.sin(a))} ${n1(33 - r * Math.cos(a))}`;
});
const Star = () => (
  <>
    <path
      d={`M${points.join("L")}Z`}
      fill={LIGHT}
      stroke={LIGHT}
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path
      d={points
        .filter((_, i) => i % 2 === 0)
        .map((tip, i) => `M0 33L${tip}L${points[i * 2 + 1]}Z`)
        .join("")}
      fill={GOLD}
    />
    <path
      d="M-10 21C-6 12-3 1 0-2 3 1 6 12 10 21 4 25-4 25-10 21Z"
      className="sc-roof is-heap"
    />
    <path
      d="M-33 22Q-22 18-12 20-16 26-24 26-30 26-33 22ZM33 22Q22 18 12 20 16 26 24 26 30 26 33 22Z"
      className="sc-roof"
    />
  </>
);

const Bauble = ({
  ball,
  dark,
  band,
}: {
  ball: string;
  dark: string;
  band: string;
}) => (
  <>
    <Cap />
    <circle cy="34" r="27" fill={ball} />
    <path
      d="M12 9.800A27 27 0 1 1-12 58.200 30 30 0 0 0 12 9.800Z"
      fill={dark}
    />
    <path
      d="M-26.500 29Q0 39 26.500 29V40Q0 50-26.500 40Z"
      fill={band}
      opacity=".9"
    />
    <g fill={ball}>
      <circle cx="-16" cy="37.500" r="2.600" />
      <circle cy="40" r="2.600" />
      <circle cx="16" cy="37.500" r="2.600" />
    </g>
    <path
      d="M-17 25Q-14 18-8 16"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".45"
    />
    <Cover />
  </>
);

const CANE = "M10 74V20A11 11 0 0 0-12 20V30";
const Cane = () => (
  <g transform="translate(1 -3) rotate(8)">
    <path
      d={CANE}
      fill="none"
      stroke={WOOL}
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d={CANE}
      fill="none"
      stroke={WINE}
      strokeWidth="12"
      strokeDasharray="8 9"
      strokeDashoffset="-5"
    />
    <path
      d="M-19 20A18 18 0 0 1 17 18Q12 20 9 14 4 10-1 12-8 12-11 18-14 22-19 20Z"
      className="sc-roof"
    />
  </g>
);

const Flake = () => (
  <g fill="none" stroke="#f3ead6" strokeWidth="4" strokeLinecap="round">
    {[0, 60, 120, 180, 240, 300].map((turn) => (
      <path
        key={turn}
        d="M0 28V1M0 10-7 3M0 10 7 3M0 18-5 13M0 18 5 13"
        transform={`rotate(${turn} 0 28)`}
      />
    ))}
  </g>
);

const HEART =
  "M0 60C-34 36-32 8-14 8-5 8 0 15 0 20 0 15 5 8 14 8 32 8 34 36 0 60Z";
const Heart = () => (
  <>
    {/* the thread goes on down to the dip */}
    <path d="M0-1V19" stroke="#d9c08a" strokeWidth="2" opacity=".75" />
    <path
      d={HEART}
      fill="#a13a45"
      stroke="#a13a45"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M0 51C-25 33-23 15-13 15-6 15-1 21 0 28 1 21 6 15 13 15 23 15 25 33 0 51Z"
      fill="none"
      stroke={WOOL}
      strokeWidth="2.600"
      strokeDasharray="5 4.500"
      strokeLinecap="round"
    />
    <path
      d="M-27 17C-24 8-18 5-13 5-6 5-1 10 0 16 1 10 6 5 13 5 18 5 24 8 27 17 21 20 17 13 12 15 7 18 4 20 0 20-5 20-8 14-13 15-18 16-22 20-27 17Z"
      className="sc-roof"
    />
  </>
);

const Bell = () => (
  <>
    <circle cy="63" r="7" fill={SHADE} />
    <path
      d="M0 6C-17 6-20 21-21 35-22 46-26 51-32 57H32C26 51 22 46 21 35 20 21 17 6 0 6Z"
      fill={GOLD}
    />
    <path
      d="M7 7C18 11 20 23 21 35 22 46 26 51 32 57H10C16 40 16 20 7 7Z"
      fill={SHADE}
      opacity=".6"
    />
    <path
      d="M-12 20Q-14 28-14.500 38"
      fill="none"
      stroke="#fff3cf"
      strokeWidth="4"
      strokeLinecap="round"
      opacity=".7"
    />
    <path d="M-34 55H34Q37 62 32 62H-32Q-37 62-34 55Z" fill={LIGHT} />
    <path
      d="M-20 27C-19 13-12 5 0 5S19 13 20 27C15 31 12 24 7 26 2 30-3 23-8 26-13 30-16 24-20 27Z"
      className="sc-roof is-heap"
    />
    <path
      d="M-15 15C-11 8-6 5 0 5S11 8 15 15C10 18 7 13 2 15-4 18-9 13-15 15Z"
      className="sc-roof"
    />
    <path
      d="M0 4C-8-8-22-8-21 2-20 11-8 9 0 4 8 9 20 11 21 2 22-8 8-8 0 4Z"
      fill={WINE}
    />
    <path d="M-2 4-11 20-3 17 0 6 3 17 11 20 2 4Z" fill="#a13a45" />
    <circle cy="3" r="4.500" fill="#a13a45" />
  </>
);

/** An ornament at the end of a thread `long`, with two beads on the way down. */
const Hang = ({
  x,
  long,
  size = 1,
  children,
}: {
  x: number;
  long: number;
  size?: number;
  children: ReactNode;
}) => (
  <Part
    on={{ x, y: 0, s: 1 }}
    box={[-45, -12, 90, long + 100]}
    pin={[0, -12]}
    className="wl-hang"
  >
    <path d={`M0-12V${long}`} stroke="#d9c08a" strokeWidth="2" opacity=".75" />
    <circle cy={n1(long * 0.4)} r="5" fill="#c9545c" />
    <circle cy={n1(long * 0.4 + 13)} r="3.600" fill={LIGHT} />
    <g transform={`translate(0 ${long}) scale(${size})`}>{children}</g>
  </Part>
);

export const Mobiles = () => (
  <>
    <Hang x={112} long={92} size={1.1}>
      <Flake />
    </Hang>
    <Hang x={252} long={42}>
      <Bauble ball="#a13a45" dark="#7c2933" band={GOLD} />
    </Hang>
    <Hang x={404} long={64} size={0.92}>
      <Cane />
    </Hang>
    <Hang x={800} long={34}>
      <Star />
    </Hang>
    <Hang x={1190} long={58} size={0.95}>
      <Heart />
    </Hang>
    <Hang x={1346} long={38}>
      <Bauble ball="#efe3cb" dark="#cdbb98" band={WINE} />
    </Hang>
    <Hang x={1488} long={86}>
      <Bell />
    </Hang>
  </>
);
