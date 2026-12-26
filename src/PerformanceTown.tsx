import { House } from "./SlideBackdrop";
import { Wood } from "./SlideScene";
import "./performance-town.css";

/* The little town under the fireworks of "Celebration": two rows of hills, lit houses and
   a church, which the rockets climb from behind. Plain shapes in flat colours, so every
   edge is as sharp as the screen; a soft light enlarged over the sky came out in stripes.

   The crest keeps above the level meter (which reaches up to 747) and well below the
   song's name. A narrow screen cuts the sides, down to 200–1400. */

const houses = [
  { x: 264, y: 752, s: 1.5, wall: "#6d5a45" },
  { x: 330, y: 747, s: 1.8, wall: "#7d3a40" },
  { x: 396, y: 750, s: 1.35, wall: "#5c6b52" },
  { x: 556, y: 758, s: 1.6, wall: "#84604a" },
  { x: 618, y: 766, s: 1.25, wall: "#7d3a40" },
  { x: 968, y: 768, s: 1.2, wall: "#5c6b52" },
  { x: 1030, y: 761, s: 1.55, wall: "#7d3a40" },
  { x: 1096, y: 755, s: 1.35, wall: "#6d5a45" },
  { x: 1212, y: 747, s: 1.8, wall: "#84604a" },
  { x: 1282, y: 746, s: 1.45, wall: "#7d3a40" },
  { x: 1348, y: 748, s: 1.7, wall: "#6d5a45" },
];
const farTrees = [
  [40, 716, 50],
  [84, 710, 66],
  [450, 722, 46],
  [690, 746, 44],
  [728, 748, 58],
  [868, 748, 50],
  [906, 746, 40],
  [1150, 718, 52],
  [1500, 708, 64],
  [1548, 712, 48],
] as const;
const nearTrees = [
  [116, 770, 92],
  [168, 766, 70],
  [220, 762, 98],
  [434, 760, 78],
  [664, 776, 60],
  [1150, 760, 84],
  [1406, 760, 88],
  [1456, 764, 66],
  [1510, 770, 96],
] as const;

const Church = () => (
  <g transform="translate(494 757) scale(1.5)">
    <path d="M-16 0V-20L2-35 20-20V0Z" fill="#d9c9a8" />
    <path d="M-20-18 0.500-36.500Q2-37.500 3.500-36.500L24-18 19-17 2-31.500-15-17Z" className="xm-roof" />
    <path d="M-10 0V-48H14V0Z" fill="#eaddbf" />
    <path d="M-13-46 2-74 17-46Z" className="xm-roof" />
    <path d="M2-86V-73M-2.500-81.500H6.500" stroke="#f0d79a" strokeWidth="2.200" />
    <path d="M-3 0V-10Q-3-15 2-15T7-10V0Z" fill="#6b3a2c" />
    <path d="M-1.500-26V-35Q-1.500-39 2-39T5.500-35V-26Z" fill="#ffd98a" />
  </g>
);

export const PerformanceTown = () => (
  <svg
    className="perf-town"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <path
      className="perf-hill-far"
      d="M0 712C150 694 300 704 450 720S700 752 830 748 1110 726 1240 708 1480 696 1600 710V900H0Z"
    />
    <Wood trees={farTrees} />
    <Wood trees={nearTrees} />
    <Church />
    {houses.map((house) => (
      <House key={house.x} {...house} />
    ))}
    <path
      className="perf-hill-near"
      d="M0 768C130 750 300 738 440 746S690 778 810 778 1060 750 1210 740 1470 748 1600 768V900H0Z"
    />
  </svg>
);
