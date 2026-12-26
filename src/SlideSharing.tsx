import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Lantern, Still } from "./SlideFigure";
import type { Who } from "./SlideFigure";
import { dice, n1, place, SlideScene, SnowField } from "./SlideScene";
import "./slide-sharing.css";

/* The page that says who shares God's word: a Bible lies open on a lectern, light rises from
   it and a page turns now and then, while the friends sit on logs at both sides and listen.
   Nobody stands at the lectern: that is the speaker, in the room.

   Drawn on the ground of SlideScene.tsx. The words reach down to 528, so all of it stays
   below 560. They move slowly: everyone is listening. */

const Lectern = () => (
  <Still>
    <ellipse cx="800" cy="880" rx="118" ry="11" fill="#0b1c2a" opacity=".22" />
    <path d="M716 880Q716 862 734 860H866Q884 862 884 880Z" fill="#6a4a37" />
    <path d="M716 880Q716 862 734 860H748Q730 864 730 880Z" fill="#8a6244" />
    <path d="M758 862 766 720H834L842 862Z" fill="#7a5640" />
    <path d="M812 720H834L842 862H818Z" fill="#3a251d" opacity=".32" />
    <path d="M776 730 770 856" stroke="#93694a" strokeWidth="5" />
    <path d="M700 712 716 746H884L900 712Z" fill="#6a4a37" />
    <path d="M684 696H916V714H684Z" fill="#a97e59" />
    <path d="M684 710H916V716H684Z" fill="#3a251d" opacity=".35" />
    {/* the cloth */}
    <path
      d="M748 706H852V806L826 794 800 812 774 794 748 806Z"
      fill="#8f2f3a"
    />
    <path d="M832 706H852V806L832 797Z" fill="#3d1016" opacity=".32" />
    <path
      d="M748 798 774 786 800 804 826 786 852 798"
      fill="none"
      stroke="#d2ad62"
      strokeWidth="4"
    />
    <path
      d="M800 728V778M784 744H816"
      stroke="#e3c581"
      strokeWidth="7"
      strokeLinecap="round"
    />
    {/* the Bible */}
    <path
      d="M692 690 800 706 908 690 896 640 800 658 704 640Z"
      fill="#5b2630"
    />
    <path
      d="M700 684Q752 664 800 696 848 664 900 684L889 634Q842 620 800 648 758 620 711 634Z"
      fill="#f8efdb"
    />
    <path
      d="M800 648V696Q848 664 900 684L889 634Q842 620 800 648Z"
      fill="#eddfc2"
    />
    <path d="M800 648V696" stroke="#cbb793" strokeWidth="3" />
    <path
      d="M722 644Q760 634 790 653M719 655Q758 645 790 664M716 666Q756 656 790 675M878 644Q840 634 810 653M881 655Q842 645 810 664M884 666Q844 656 810 675"
      fill="none"
      stroke="#b7a27e"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M814 690 818 738 826 730 834 736 828 684Z" fill="#b0893f" />
  </Still>
);
/** The page that turns, about the back of the book. */
const Leaf = () => (
  <svg
    className="sh-leaf"
    viewBox="800 610 100 90"
    style={place(800, 610, 100, 90)}
  >
    <path
      d="M800 648V696Q846 660 896 676L886 628Q842 614 800 648Z"
      fill="#fffaf0"
    />
    <path
      d="M874 640Q838 632 810 653M877 651Q840 643 810 664M880 662Q842 654 810 675"
      fill="none"
      stroke="#c4b08d"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/** A log to sit on. */
const Log = ({ x, w }: { x: number; w: number }) => (
  <>
    <ellipse
      cx={x + w / 2}
      cy="882"
      rx={w / 2 + 16}
      ry="8"
      fill="#0b1c2a"
      opacity=".22"
    />
    <path
      d={`M${x} 838H${x + w}Q${x + w + 14} 859 ${x + w} 880H${x}Q${x - 14} 859 ${x} 838Z`}
      fill="#6a4a37"
    />
    <path
      d={`M${x + 24} 852H${x + w * 0.4}M${x + w * 0.5} 856H${x + w - 40}M${x + 40} 868H${x + w * 0.62}M${x + w * 0.72} 870H${x + w - 24}`}
      stroke="#4d3427"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d={`M${x - 4} 846Q${x} 832 ${x + 14} 834H${x + w - 12}Q${x + w + 2} 832 ${x + w + 5} 846 ${x + w - 18} 850 ${x + w - 40} 842 ${x + w - 70} 852 ${x + w - 100} 842H${x + 90}Q${x + 64} 852 ${x + 40} 842 ${x + 16} 850 ${x - 4} 846Z`}
      className="sc-roof is-heap"
    />
  </>
);

/** Who listens, and where; those at the left look right. */
const LISTENING: readonly {
  who: Who;
  x: number;
  size: number;
  hold?: "book";
  joy?: boolean;
}[] = [
  { who: "penguin", x: 218, size: 1.2 },
  { who: "bear", x: 348, size: 1.3, hold: "book" },
  { who: "rabbit", x: 478, size: 1.2 },
  { who: "hedgehog", x: 588, size: 1.05 },
  { who: "rabbit", x: 1006, size: 0.86, joy: true },
  { who: "fawn", x: 1110, size: 1.2 },
  { who: "fox", x: 1238, size: 1.2, hold: "book" },
  { who: "penguin", x: 1372, size: 1.12, joy: true },
];

/** Small lights that rise from the page and go out below the words. */
const lights = (() => {
  const roll = dice(4177);
  return Array.from({ length: 14 }, (_, i) => {
    const size = 6 + roll() * 5;
    return {
      ...place(720 + roll() * 160, 640, size, size),
      "--late": `${n1((-i * 8) / 14)}s`,
      "--x": n1((roll() - 0.5) * 150),
      "--y": n1(-(44 + roll() * 40)),
    } as CSSProperties;
  });
})();

export const SlideSharing = memo(function SlideSharing({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-sharing" theme={theme} shown={shown}>
      <SnowField>
        <i className="sc-glow" style={place(540, 540, 520, 420)} />
        <i className="sc-glow" style={place(596, 772, 160, 160)} />
        <i className="sc-glow" style={place(844, 772, 160, 160)} />
      </SnowField>
      <Still>
        <Log x={166} w={470} />
        <Log x={964} w={470} />
      </Still>
      {LISTENING.map(({ who, x, size, hold, joy }, i) => (
        <Figure
          key={x}
          who={who}
          x={x}
          y={852}
          size={size}
          hold={hold}
          joy={joy}
          look={x < 800 ? 1 : -1}
          move={`sh-listen ${i % 2 ? "is-other" : ""} ${x < 800 ? "" : "is-right"}`}
        />
      ))}
      <Still>
        {[676, 924].map((x) => (
          <g key={x} transform={`translate(${x} 846) scale(1.5)`}>
            <Lantern bare />
          </g>
        ))}
      </Still>
      <Lectern />
      <Leaf />
      {lights.map((style, i) => (
        <i key={i} className="sh-light" style={style} />
      ))}
    </SlideScene>
  );
});
