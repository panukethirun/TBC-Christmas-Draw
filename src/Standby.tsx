import type { CSSProperties, ReactNode } from "react";
import "./standby.css";
import { StandbyHeading } from "./StandbyVariants";
import type { StandbyVariant } from "./StandbyVariants";

/* The standby screen, shown between parts of the evening. Its pieces come from
   the event card (hanging ornaments, the nativity stable, the tree with presents,
   a lamb, the dated ribbon), drawn again in the app's green and gold. */

/* Every ornament can carry snow, each in its own way: where it would settle
   on that shape, thicker on one side than the other. */
type Snowy = { snow?: boolean };

function Bell({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <linearGradient id="sb-bell" x1="0" x2="1">
          <stop offset="0" stopColor="#d9c7a2" />
          <stop offset=".45" stopColor="#fbf3dc" />
          <stop offset="1" stopColor="#c9b48a" />
        </linearGradient>
      </defs>
      <circle
        cx="30"
        cy="5"
        r="4"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="2.5"
      />
      <path
        d="M30 9C18 9 15 20 15 33c0 12-4 17-9 22h48c-5-5-9-10-9-22 0-13-3-24-15-24Z"
        fill="url(#sb-bell)"
      />
      <path d="M8.5 50h43l2.5 5h-48Z" fill="#a83a50" />
      <circle cx="30" cy="60" r="5" fill="#c9a24f" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M16.6 22.5C17.6 13.4 22.8 8.4 30 8.4 37.2 8.4 42.4 13.4 43.4 22Q41.4 24.2 39.6 21.6 37 23.6 34.4 21.2 31.4 24.4 28.4 22 25.4 24.6 22.4 21.4 20.6 23 20.2 27.6 18.6 28.2 18.2 24.2 17.4 24.8 16.6 22.5Z"
          />
          <path
            className="sb-snow"
            d="M8.6 50.4C10.4 48.6 14 48.4 18 48.8 21 48.6 23 49.4 23.4 50.6Q21.4 51.8 19.6 50.8 17.4 51.8 15 50.6 12.6 51.8 10.6 50.8 9.4 51.6 8.6 50.4Z"
          />
        </>
      )}
    </svg>
  );
}

function SnowBauble({ snow = false }: Snowy) {
  const arm = (a: number) => (
    <g key={a} transform={`rotate(${a} 30 38)`}>
      <path d="M30 38V22M30 26l-4-4M30 26l4-4" />
    </g>
  );
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <radialGradient id="sb-ball" cx=".38" cy=".34" r=".75">
          <stop offset="0" stopColor="#e0727f" />
          <stop offset=".55" stopColor="#a83a50" />
          <stop offset="1" stopColor="#5a1626" />
        </radialGradient>
      </defs>
      <rect x="24" y="4" width="12" height="7" rx="1.5" fill="#c9a24f" />
      <circle cx="30" cy="38" r="26" fill="url(#sb-ball)" />
      <g stroke="#fbf3dc" strokeWidth="2.2" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map(arm)}
      </g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={a}
          cx={30 + Math.sin((a + 30) * (Math.PI / 180)) * 21}
          cy={38 - Math.cos((a + 30) * (Math.PI / 180)) * 21}
          r="1.6"
          fill="#fbf3dc"
        />
      ))}
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M9.6 27.2C13.4 17.4 20.6 12.2 24 11.6 24.6 13.4 35.4 13.4 36 11.6 42 12.4 48.6 18 51.2 26.6 49.4 28.8 47.4 26.4 45.4 28.4 43.4 25.8 40.8 28.6 38 25.6 35.6 27.8 33 25.4 30 27.2 27.4 25.2 24.6 26.6 22 24.6 19.4 26.4 17 24.8 14.2 26.8 12.2 25.6 11 28 9.6 27.2Z"
          />
          <path
            className="sb-snow"
            d="M47.4 26.6C48.6 28.8 48.8 31.4 47.8 33 46.8 31.6 46.4 29.4 46.6 27.6Z"
          />
        </>
      )}
    </svg>
  );
}

/* A reindeer's face with gold antlers and a red nose, to pull the sleigh
   hanging beside it. */
function Reindeer({ snow = false }: Snowy) {
  const antler = "M25 24C21 17 17 12 12 5M18.5 15 10 14M15.5 10.5 17.5 3.5";
  return (
    <svg viewBox="0 0 60 72">
      <Ring cx={30} cy={3.5} />
      <path d="M30 6V22" stroke="#c9a24f" strokeWidth="1.4" />
      <g
        fill="none"
        stroke="#c9a24f"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={antler} />
        <path d={antler} transform="matrix(-1 0 0 1 60 0)" />
      </g>
      <g fill="#8a5a30">
        <ellipse
          cx="16"
          cy="31"
          rx="7"
          ry="3.2"
          transform="rotate(-25 16 31)"
        />
        <ellipse cx="44" cy="31" rx="7" ry="3.2" transform="rotate(25 44 31)" />
      </g>
      <g fill="#d9b48a">
        <ellipse
          cx="16.5"
          cy="31"
          rx="4"
          ry="1.4"
          transform="rotate(-25 16.5 31)"
        />
        <ellipse
          cx="43.5"
          cy="31"
          rx="4"
          ry="1.4"
          transform="rotate(25 43.5 31)"
        />
      </g>
      <path
        d="M30 22C40 22 44 30 43 40 42 50 38 60 30 62 22 60 18 50 17 40 16 30 20 22 30 22Z"
        fill="#9c6a3e"
      />
      <ellipse cx="30" cy="53" rx="9.5" ry="8.5" fill="#d9b48a" />
      <g fill="#1d130c">
        <circle cx="24" cy="38" r="2.3" />
        <circle cx="36" cy="38" r="2.3" />
      </g>
      <g fill="#fbf3dc">
        <circle cx="24.8" cy="37.2" r=".8" />
        <circle cx="36.8" cy="37.2" r=".8" />
      </g>
      <circle
        className="sb-deer-nose"
        cx="30"
        cy="49.5"
        r="4.4"
        fill="#c8505f"
      />
      <circle cx="28.6" cy="48.2" r="1.3" fill="#fff" opacity=".55" />
      <path
        d="M26.5 56Q30 58.8 33.5 56"
        fill="none"
        stroke="#6b4524"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M19 60Q30 66 41 60L42 64Q30 71 18 64Z" fill="#327452" />
      <circle cx="30" cy="67.5" r="2.9" fill="#c9a24f" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M20.8 25.4C22.6 22.4 26 21 30 21 34 21 37.4 22.2 39.2 25Q37.8 26.6 36.2 25.2 34.2 26.8 31.8 25 29.2 27 26.8 25.2 24.4 26.8 22.6 25.6 21.8 26.4 20.8 25.4Z"
          />
          <path
            className="sb-snow"
            d="M9.4 13.4Q13.6 10.8 18.8 13.6 17.2 14.8 15.2 14.2 12.8 15 10.8 14.2 9.8 14.6 9.4 13.4Z"
          />
          <path
            className="sb-snow"
            d="M10.4 4.6Q12 2.4 14.2 4 13.6 5.6 12.6 5.4 11.4 6 10.4 4.6Z"
          />
        </>
      )}
    </svg>
  );
}

/* The little tree's snow: deeper on its left side than its right. */
const treeOrnamentSnow = [
  snowEdge(13, 26, 24, 9.6, 25, 2.6, 3),
  snowEdge(37, 26, 27, 11.4, 25, 1.8, 2),
  snowEdge(8, 44, 17.5, 28.5, 25, 2.6, 3),
  snowEdge(42, 44, 33.6, 30.2, 25, 1.8, 2),
  snowEdge(3, 64, 13.5, 46.5, 25, 2.8, 3),
].join("");

function TreeOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 50 72">
      <rect x="20" y="2" width="10" height="6" rx="1.5" fill="#c9a24f" />
      <path
        d="M25 8 37 26H31L42 44H35L47 64H3L15 44H8L19 26H13Z"
        fill="#2f6b48"
      />
      <path d="M25 8 37 26H31L42 44H35L47 64H25Z" fill="#245a3b" />
      {[
        [25, 20],
        [19, 34],
        [31, 37],
        [15, 54],
        [26, 50],
        [37, 56],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="#fbf3dc" />
      ))}
      {snow && <path className="sb-snow" d={treeOrnamentSnow} />}
      <rect x="21" y="64" width="8" height="6" fill="#7a5530" />
    </svg>
  );
}

/* A small gold ring at the top, where the thread is tied. */
function Ring({ cx, cy = 4 }: { cx: number; cy?: number }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r="2.6"
      fill="none"
      stroke="#c9a24f"
      strokeWidth="2"
    />
  );
}

/* The star that stands over the stable, hung as a gold ornament. */
function StarOrnament({ snow = false }: Snowy) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const a = ((k * 36 - 90) * Math.PI) / 180;
    const r = k % 2 ? 11.5 : 27;
    return `${(30 + Math.cos(a) * r).toFixed(2)} ${(34 + Math.sin(a) * r).toFixed(2)}`;
  });
  return (
    <svg viewBox="0 0 60 62">
      <defs>
        <linearGradient id="sb-star-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe3a0" />
          <stop offset=".5" stopColor="#f3cf73" />
          <stop offset="1" stopColor="#c9a24f" />
        </linearGradient>
      </defs>
      <Ring cx={30} cy={3.5} />
      <path d={`M${points.join("L")}Z`} fill="url(#sb-star-g)" />
      {/* one lit half on each point, like folded gold foil */}
      <path
        d={points
          .filter((_, k) => k % 2 === 0)
          .map((p) => `M30 34L${p}`)
          .join("")}
        stroke="#b88f3e"
        strokeWidth="1"
        strokeOpacity=".6"
      />
      <circle cx="30" cy="34" r="3" fill="#fff6d8" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M4.6 25.4C8 22.2 14 21.6 18.6 22.2 21 22.4 22.8 23.4 23.4 24.8 21.6 26.6 19.6 25.6 17.6 27.2 15 25.8 12.6 27.4 10.2 26 7.8 27.2 6 26.2 4.6 25.4Z"
          />
          <path
            className="sb-snow"
            d="M38.6 24.4Q45 22.6 53.6 24.6 52.4 25.8 50.4 25.4 48 26.4 45.6 25.6 43 26.4 40.6 25.6 39.4 26 38.6 24.4Z"
          />
        </>
      )}
    </svg>
  );
}

/* Santa's sleigh in wine and gold, hung from both ends, a present on the seat. */
function SleighOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 72 50">
      <defs>
        <linearGradient id="sb-sleigh-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c04a5c" />
          <stop offset="1" stopColor="#7e2a3c" />
        </linearGradient>
      </defs>
      <Ring cx={36} cy={3.5} />
      <path
        d="M36 6L13 15M36 6L61 15"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="1.2"
      />
      <rect x="27" y="12" width="12" height="10" fill="#327452" />
      <rect x="31.5" y="12" width="3" height="10" fill="#f3cf73" />
      <path
        d="M33 12C29 7 25 8 27 11.5ZM33 12C37 7 41 8 39 11.5Z"
        fill="#f3cf73"
      />
      <path
        d="M8 18C8 12 14 10 18 14L20 22H50C54 22 56 16 60 14 66 12 69 18 64 22 60 28 56 36 46 36H18C12 36 8 30 8 18Z"
        fill="url(#sb-sleigh-g)"
      />
      <path
        d="M8.5 17C9 12 14 11 17.5 14.5M50 22C54 22 56 16 60 14 65 12 68 17 64.5 21"
        fill="none"
        stroke="#fbf3dc"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26 30C27 25 33 25 33 29 33 31.5 30 32 29.5 30M40 30C39 25 33 25 33 29"
        fill="none"
        stroke="#f3cf73"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M14 33H50" stroke="#c9a24f" strokeWidth="1.6" />
      <g fill="none" stroke="#c9a24f" strokeLinecap="round">
        <path d="M18 36V42M44 36V42" strokeWidth="2.4" />
        <path d="M5 38C2 38 2 42 6 42H56C62 42 66 38 64 33" strokeWidth="2.6" />
      </g>
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M26.4 12.6Q26.8 9.4 30 9.8 33 8.6 36.2 9.8 39.6 9.8 39.8 12.6 37.4 14.2 35 13 32.4 14.4 30 13 28 14.4 26.4 12.6Z"
          />
          <path
            className="sb-snow"
            d="M39.4 22.4Q40.4 19.6 44.2 20.2 48.2 19.4 50.4 21.6 50.6 22.8 49 23.4 46.4 24.4 44.2 23.2 41.4 24.2 39.4 22.4Z"
          />
          <path
            className="sb-snow"
            d="M7.2 17.4C7.4 11.2 13.4 8.6 18.8 13.2 17.6 15 16 13.6 14 14.6Q12.4 13.2 10.6 15.4 9.4 14.8 8.8 17.6Z"
          />
          <path
            className="sb-snow"
            d="M56.8 15.8Q59.8 12.4 64.2 12 68 12.2 68.6 15 66.4 15.6 65 14.6 62.6 16.2 60.6 15 58.6 17 56.8 15.8Z"
          />
        </>
      )}
    </svg>
  );
}

/* A candy cane in cream and wine stripes, hung by its crook, with a holly bow. */
function CandyCane({ snow = false }: Snowy) {
  const cane = "M33 72V24A11 11 0 0 0 11 24V31";
  return (
    <svg viewBox="0 0 44 76">
      <Ring cx={22} cy={4} />
      <path d="M22 6.6V10" stroke="#c9a24f" strokeWidth="1.6" />
      <path
        d={cane}
        fill="none"
        stroke="#fbf3dc"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <path
        d={cane}
        fill="none"
        stroke="#a83a50"
        strokeWidth="9.5"
        strokeDasharray="4.5 5.5"
      />
      {/* a soft shine down the left edge of the stick */}
      <path
        d="M30.6 70V25A8.6 8.6 0 0 0 13.4 25"
        fill="none"
        stroke="#fff"
        strokeOpacity=".3"
        strokeWidth="1.4"
      />
      <g fill="#327452">
        <path d="M33 42C27 36 22 38 24 43 26 46 31 45 33 42Z" />
        <path d="M33 42C39 36 44 38 42 43 40 46 35 45 33 42Z" />
      </g>
      <circle cx="31" cy="45" r="2" fill="#a83a50" />
      <circle cx="35" cy="45.4" r="2" fill="#a83a50" />
      <circle cx="33" cy="42" r="2.2" fill="#c9a24f" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M7.8 21.4C8.6 12.4 14.8 7.4 22 7.4 29.4 7.4 35.4 12.2 36.4 19.4Q34.6 20.6 33.2 17.8 31.2 19 29.4 15.4 26.8 16.8 24 13.6 21 15.6 18.4 13.4 15.6 16.4 13 15.2 10.4 19.4 9.2 18.6Z"
          />
          <path
            className="sb-snow"
            d="M24.4 39.6Q27.6 36.8 31.2 39.4 29.4 40.6 27.6 40 26 40.8 24.4 39.6Z"
          />
        </>
      )}
    </svg>
  );
}

/* A gingerbread man, iced in cream, with gumdrop buttons in the scene's colours. */
function Gingerbread({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 56 66">
      <Ring cx={28} cy={3.5} />
      <g stroke="#b06a3a" strokeLinecap="round">
        <path d="M11 30H45" strokeWidth="10" />
        <path d="M28 38 18 58M28 38 38 58" strokeWidth="11" />
      </g>
      <ellipse cx="28" cy="37" rx="11" ry="13" fill="#b06a3a" />
      <circle cx="28" cy="16" r="10" fill="#b06a3a" />
      <g
        fill="none"
        stroke="#fbf3dc"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 25.5l1.5 2-1.5 2 1.5 2-1.5 2" />
        <path d="M45 25.5l-1.5 2 1.5 2-1.5 2 1.5 2" />
        <path d="M13.5 55.5l2 1.5 2-1.5 2 1.5 2-1.5" />
        <path d="M34.5 55.5l2 1.5 2-1.5 2 1.5 2-1.5" />
        <path d="M23.5 19.5Q28 23.5 32.5 19.5" />
      </g>
      <g fill="#3a2414">
        <circle cx="24.5" cy="14" r="1.6" />
        <circle cx="31.5" cy="14" r="1.6" />
      </g>
      <path d="M22 27.5l6 3 6-3v5l-6-3-6 3Z" fill="#a83a50" />
      <circle cx="28" cy="30" r="1.6" fill="#c9a24f" />
      <circle cx="28" cy="38" r="2.3" fill="#327452" />
      <circle cx="28" cy="45" r="2.3" fill="#f3cf73" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M19.2 11.6C20.6 7.4 24.2 5.4 28 5.4 32.2 5.4 35.6 7.6 36.8 11.4Q35.2 12.6 33.8 11 31.8 12.4 29.6 10.6 27.2 12.2 25 10.4 22.8 12.2 21 10.8 20.2 12.2 19.2 11.6Z"
          />
          <path
            className="sb-snow"
            d="M5.8 25.8Q6.4 22.6 10.8 23 15 22 18.4 24.2 17.4 26.2 15.2 25.4 12.6 26.8 10.2 25.6 8 27 5.8 25.8Z"
          />
          <path
            className="sb-snow"
            d="M40.2 24.8Q43.2 23 46.8 24.4Q47.6 26 46 26.4 44 25.4 42 26.6Z"
          />
        </>
      )}
    </svg>
  );
}

/* A little present, wrapped like the ones under the tree. */
function PresentOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 50 58">
      <Ring cx={25} cy={3.5} />
      <path d="M25 6v10" stroke="#c9a24f" strokeWidth="1.6" />
      <rect x="6" y="23" width="38" height="33" fill="#a83a50" />
      <rect x="6" y="23" width="38" height="4" fill="#7e2a3c" />
      <rect x="3" y="16" width="44" height="9" fill="#b8424f" />
      <rect x="22" y="16" width="6" height="40" fill="#f3cf73" />
      <rect x="6" y="36" width="38" height="5" fill="#f3cf73" />
      <path d="M25 16C17 6 8 8 12 15ZM25 16C33 6 42 8 38 15Z" fill="#f3cf73" />
      <circle cx="25" cy="16" r="2.6" fill="#e8b84a" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M2.4 17.2Q2.6 12.4 7 12.8 11 11 15 12.6 19.2 12.2 21.2 14.6 20.2 17.8 17.2 16.8 14.2 18.8 11.2 17.2 8 19.2 5.6 17.6 3.8 18.8 2.4 17.2Z"
          />
          <path
            className="sb-snow"
            d="M29.6 15.6Q33.2 13.6 37.2 14.4Q42.4 13.8 47.6 16.4 45.2 17.8 43.2 17.2 40.2 18.4 37.6 17.2 34.2 18.2 31.6 17Z"
          />
        </>
      )}
    </svg>
  );
}

/* A king's crown, for the wise men's gifts. */
function CrownOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 56 50">
      <defs>
        <linearGradient id="sb-crown-g" x1="0" x2="1">
          <stop offset="0" stopColor="#c9a24f" />
          <stop offset=".45" stopColor="#f3cf73" />
          <stop offset="1" stopColor="#b88f3e" />
        </linearGradient>
      </defs>
      <Ring cx={28} cy={3} />
      <path d="M9 38 9 24 17 32 28 18 39 32 47 24 47 38Z" fill="#7e2a3c" />
      <path
        d="M6 46 4 17 17 29 28 11 39 29 52 17 50 46Z"
        fill="url(#sb-crown-g)"
      />
      <path
        d="M8 23 9 38 17 32 28 18 39 32 47 38 48 23 39 32 28 16 17 32Z"
        fill="#a83a50"
        opacity=".85"
      />
      <rect x="6" y="37" width="44" height="9" fill="#c9a24f" />
      <circle cx="28" cy="41.5" r="3.2" fill="#a83a50" />
      <circle cx="16" cy="41.5" r="2.3" fill="#327452" />
      <circle cx="40" cy="41.5" r="2.3" fill="#327452" />
      <g fill="#fbf3dc">
        <circle cx="4" cy="16" r="2.6" />
        <circle cx="28" cy="9" r="3" />
        <circle cx="52" cy="16" r="2.6" />
      </g>
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M11.2 23.2Q16.4 27.2 21.8 21.4 21.6 25 19.4 28.2 17.4 31.6 15 29.4 12.6 26.8 11.2 23.2Z"
          />
          <path
            className="sb-snow"
            d="M24.6 8.4Q25.6 5.2 28.2 5.4 31 5.4 31.6 8.6 30 7.8 28.4 8.6 26.4 7.6 24.6 8.4Z"
          />
        </>
      )}
    </svg>
  );
}

/* A lantern with a candle burning, the same warm light as the manger's. */
function LanternOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 44 76">
      <defs>
        <radialGradient id="sb-lantern-glow" cx=".5" cy=".6" r=".65">
          <stop offset="0" stopColor="#ffe4a0" />
          <stop offset=".6" stopColor="#e8a24a" stopOpacity=".7" />
          <stop offset="1" stopColor="#7a4f2a" stopOpacity=".5" />
        </radialGradient>
      </defs>
      <Ring cx={22} cy={4} />
      <path d="M22 6.5v4" stroke="#c9a24f" strokeWidth="1.6" />
      <path d="M7 23 22 10 37 23Z" fill="#c9a24f" />
      <rect x="9" y="22" width="26" height="3" fill="#b88f3e" />
      <rect
        className="sb-lantern-light"
        x="11"
        y="25"
        width="22"
        height="33"
        fill="url(#sb-lantern-glow)"
      />
      <rect x="19" y="44" width="6" height="12" rx="1" fill="#fbf3dc" />
      <path
        className="sb-lantern-flame"
        d="M22 34C25 38 26 41 22 44 18 41 19 38 22 34Z"
        fill="#fff6d8"
      />
      <g fill="#c9a24f">
        <rect x="9" y="25" width="2.5" height="33" />
        <rect x="32.5" y="25" width="2.5" height="33" />
        <rect x="20.8" y="25" width="2.4" height="8" opacity=".9" />
      </g>
      <path d="M7 58H37L33 66H11Z" fill="#c9a24f" />
      <circle cx="22" cy="70" r="3.4" fill="#b88f3e" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M5.2 23.6Q5.6 20.8 8.8 20L20.8 9.6Q22 8.6 23.2 9.6L35.2 20Q38.4 20.8 38.8 23.6 37 25.2 35.4 24.2 33.4 25.8 31.4 24.2 29.4 25.6 27.4 24.4 25.2 26.2 22.6 24.4 20 25.8 17.6 24.2 15 25.6 13 24.2 11 25.8 9 24.4 7 25.4 5.2 23.6Z"
          />
          <path
            className="sb-snow"
            d="M31.6 24.8 32.5 29.4 33.4 24.8ZM35.2 24.2 35.8 27.2 36.5 24.2Z"
          />
        </>
      )}
    </svg>
  );
}

/* Santa's hat in red velvet, its tip flopped over to a cream pompom. */
function SantaHat({ snow = false }: Snowy) {
  const brim = [11, 17, 23, 29, 35, 41, 47];
  return (
    <svg viewBox="0 0 60 58">
      <defs>
        <linearGradient id="sb-hat-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#c8505f" />
          <stop offset=".55" stopColor="#a83a50" />
          <stop offset="1" stopColor="#6e2034" />
        </linearGradient>
      </defs>
      <Ring cx={31} cy={3.5} />
      <path
        d="M11 46C13 30 19 14 30 9 39 5 47 12 50 26 46 21 42 19 38 21 40 29 44 38 49 46Z"
        fill="url(#sb-hat-g)"
      />
      <path
        d="M30 9C35 16 37 32 38 46M38 21C40 17 44 18 47 22"
        fill="none"
        stroke="#6e2034"
        strokeWidth="1.3"
        strokeOpacity=".7"
        strokeLinecap="round"
      />
      <g fill="#fbf3dc">
        <rect x="7" y="42" width="46" height="12" rx="6" />
        {brim.map((x, i) => (
          <circle key={i} cx={x} cy={i % 2 ? 42.5 : 53.5} r="3" />
        ))}
        <circle cx="50" cy="28" r="6" />
        <circle cx="46" cy="26" r="2.6" />
        <circle cx="54" cy="31" r="2.6" />
        <circle cx="51" cy="33" r="2.6" />
      </g>
      <path
        d="M10 47.5C20 45.5 40 45.5 50 47.5"
        fill="none"
        stroke="#e6d7b6"
        strokeWidth="1.2"
      />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M21.6 15.6C24.6 10.6 27.6 8.4 30.6 7.8 34.8 6.8 39.4 8 42.4 10.8Q40.6 12.4 38.6 11 36.6 12.8 34 11.2 31.6 13.8 29 12.2 26.6 15.4 24.4 14 22.8 16.6 21.6 15.6Z"
          />
        </>
      )}
    </svg>
  );
}

/* Santa's sack: red velvet with a cream fur cuff, presents piled at the top
   and its cord hanging loose. */
function SantaSack({ snow = false }: Snowy) {
  const fluff = [9, 14, 19.5, 25, 30.5, 36, 41, 45];
  return (
    <svg viewBox="0 0 54 68">
      <defs>
        <radialGradient id="sb-sack-g" cx=".35" cy=".3" r=".85">
          <stop offset="0" stopColor="#c8505f" />
          <stop offset=".6" stopColor="#a83a50" />
          <stop offset="1" stopColor="#6e2034" />
        </radialGradient>
      </defs>
      <Ring cx={27} cy={3.5} />
      <path d="M27 6V14" stroke="#c9a24f" strokeWidth="1.4" />
      {/* presents piled in the mouth of the sack */}
      <g transform="rotate(-14 18 17)">
        <rect x="11" y="11" width="14" height="13" fill="#327452" />
        <rect x="16.5" y="11" width="3" height="13" fill="#f3cf73" />
        <rect x="11" y="16" width="14" height="3" fill="#f3cf73" />
      </g>
      <g transform="rotate(10 34 15)">
        <rect x="27" y="9" width="14" height="14" fill="#fbf3dc" />
        <rect x="32.5" y="9" width="3" height="14" fill="#a83a50" />
        <rect x="27" y="14.5" width="14" height="3" fill="#a83a50" />
        <path
          d="M34 9C30 4 26 5 28 8.5ZM34 9C38 4 42 5 40 8.5Z"
          fill="#a83a50"
        />
      </g>
      <rect
        x="22"
        y="13"
        width="9"
        height="9"
        transform="rotate(-4 26 17)"
        fill="#a83a50"
      />
      <rect x="25.5" y="13" width="2" height="9" fill="#fbf3dc" />
      {/* the sack */}
      <path
        d="M11 28C2 36 1 52 6 59 10 64 18 66 27 66 36 66 44 64 48 59 53 52 52 36 43 28Z"
        fill="url(#sb-sack-g)"
      />
      <path
        d="M20 31C17 40 17 52 20 63M33 31C36 42 35 54 31 64M42 33C47 42 47 52 44 60"
        fill="none"
        stroke="#6e2034"
        strokeWidth="1.3"
        strokeOpacity=".7"
        strokeLinecap="round"
      />
      {/* the fur cuff */}
      <g fill="#fbf3dc">
        <path d="M7 26C7 20 17 18.5 27 19 37 18.5 47 20 47 26 47 31 37 32 27 31.5 17 32 7 31 7 26Z" />
        {fluff.map((x, i) => (
          <circle key={i} cx={x} cy={i % 2 ? 30.5 : 31} r="3" />
        ))}
      </g>
      <path
        d="M10 24C16 21.5 38 21.5 44 24"
        fill="none"
        stroke="#e6d7b6"
        strokeWidth="1.2"
      />
      {/* the cord, hanging loose on the left */}
      <path
        d="M9 30C5 34 4 41 6 47"
        fill="none"
        stroke="#fbf3dc"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M4.5 46.5h3l1 5h-5Z" fill="#fbf3dc" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M10.4 11.6Q10.6 8.4 14 8.8 17.6 7 21.2 8.8 24.8 8.2 25.6 11.4 23.4 13 21 12 18.6 13.6 16 12.2 13.4 13.6 10.4 11.6Z"
            transform="rotate(-14 18 17)"
          />
          <path
            className="sb-snow"
            d="M21.4 13.8Q21.8 10.8 25 11.4 28.4 10.2 31.6 12.8 29.6 14.6 27.4 13.6 25 15 23 13.8 22.2 14.6 21.4 13.8Z"
            transform="rotate(-4 26 17)"
          />
        </>
      )}
    </svg>
  );
}

/* Thirteen ornaments, no two alike, from the stable's star, the wise men's
   gifts, the tree with its presents, and Santa's hat, sleigh, reindeer and
   sack. */
const ornaments = [
  { x: 4, len: 6, size: 10, kind: Bell },
  { x: 12, len: 13, size: 9, kind: SantaSack },
  { x: 20, len: 4, size: 11, kind: SnowBauble },
  { x: 28.5, len: 11, size: 8.5, kind: CandyCane },
  { x: 37, len: 2, size: 8.5, kind: TreeOrnament },
  { x: 44, len: 10, size: 11, kind: SantaHat },
  { x: 52, len: 3, size: 10, kind: StarOrnament },
  { x: 59, len: 11, size: 10.5, kind: Reindeer },
  { x: 66.5, len: 5, size: 12.5, kind: SleighOrnament },
  { x: 74, len: 12, size: 8.5, kind: PresentOrnament },
  { x: 82, len: 3, size: 9.5, kind: Gingerbread },
  { x: 89, len: 12, size: 9.5, kind: CrownOrnament },
  { x: 96, len: 5, size: 7.5, kind: LanternOrnament },
].map((o, i) => ({ ...o, delay: -i * 0.61 }));

/* Snow lying along one slanted edge of a tree, from its tip (ax, ay) up
   towards (bx, by): a clean outer line, and lumps on the inner side where it
   sags between the needles. `cx` is the tree's middle, so the lumps fall
   inwards whichever side the edge is on. */
function snowEdge(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  depth: number,
  lumps = 4,
) {
  const len = Math.hypot(bx - ax, by - ay);
  const dx = (bx - ax) / len;
  const dy = (by - ay) / len;
  let nx = -dy;
  let ny = dx;
  if (nx * (cx - ax) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const r = (v: number) => Math.round(v * 10) / 10;
  const out = depth * 0.3;
  const at = (t: number, k: number) =>
    `${r(ax + dx * len * t + nx * k)} ${r(ay + dy * len * t + ny * k)}`;
  // Round over the tip, run up the outer edge, round off at the top end.
  let d =
    `M${at(0, depth)}` +
    ` Q${r(ax - dx * depth * 0.7 - nx * out)} ${r(ay - dy * depth * 0.7 - ny * out)} ${at(0, -out)}` +
    ` L${at(1, -out)}` +
    ` Q${r(bx + dx * depth * 0.5)} ${r(by + dy * depth * 0.5)} ${at(1, depth * 0.6)}`;
  // Back down the inner side in lumps.
  for (let i = lumps; i > 0; i--) {
    const t0 = i / lumps;
    const t1 = (i - 1) / lumps;
    d += ` Q${at((t0 + t1) / 2, depth * 1.55)} ${at(t1, depth)}`;
  }
  return `${d}Z`;
}

function Stable({ snow = false }: { snow?: boolean }) {
  return (
    <svg viewBox="0 0 220 170">
      <defs>
        <radialGradient id="sb-hay-glow" cx=".5" cy=".75" r=".6">
          <stop offset="0" stopColor="#ffe4a0" stopOpacity=".95" />
          <stop offset=".6" stopColor="#c98a3c" stopOpacity=".35" />
          <stop offset="1" stopColor="#5a3a1c" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* back wall and the light from the manger */}
      <path d="M30 70 110 30 190 70V168H30Z" fill="#4a2f19" />
      <rect
        className="sb-manger-light"
        x="30"
        y="60"
        width="160"
        height="108"
        fill="url(#sb-hay-glow)"
      />
      {/* posts and roof */}
      <rect x="34" y="64" width="9" height="104" fill="#7a4f2a" />
      <rect x="177" y="64" width="9" height="104" fill="#7a4f2a" />
      <path d="M4 82 110 22 216 82 206 90 110 36 14 90Z" fill="#9c5a33" />
      <path
        d="M8 80 110 24 212 80"
        fill="none"
        stroke="#c47a45"
        strokeWidth="3"
      />
      <path
        d="M40 66 110 28M180 66 110 28"
        stroke="#6b3f20"
        strokeWidth="2.5"
      />
      {/* snow lying thick along the roof, sagging in lumps under its eaves */}
      {snow && (
        <path
          className="sb-snow"
          d="M1 84Q2 80 6 79L108 20Q110 18.5 112 20L214 79Q218 80 219 84Q217 87.5 214 86Q202 83 193.2 74Q181 71 172.4 62Q160.5 59 151.6 50Q139.5 47 130.8 38Q119 35 110 26Q101 35 89.2 38Q80.5 47 68.4 50Q59.5 59 47.6 62Q39 71 26.8 74Q18 83 6 86Q3 87.5 1 84Z"
        />
      )}
      {/* Mary, kneeling in blue */}
      <path d="M58 168c0-30 8-54 26-58 14 3 20 22 18 58Z" fill="#3d6aa8" />
      <path
        d="M70 108c2-16 24-16 26 0 2 10-4 22-13 24-9-2-15-14-13-24Z"
        fill="#4f7fc0"
      />
      <circle cx="83" cy="112" r="8.5" fill="#f2d2b3" />
      <path d="M74 110c2-10 16-10 18 0-4-4-14-4-18 0Z" fill="#fbf3dc" />
      {/* Joseph, standing with a staff */}
      <path d="M140 168c-2-34 2-62 18-66 16 4 20 32 18 66Z" fill="#7a4f2a" />
      <path d="M146 112h24l-2 56h-20Z" fill="#a0683a" />
      <circle cx="158" cy="94" r="9" fill="#e8c4a0" />
      <path
        d="M148 94c0-14 20-14 20 0l2 10c-3-6-6-8-12-8s-9 2-12 8Z"
        fill="#f4ead6"
      />
      <path d="M151 99c2 9 12 9 14 0-2 6-12 6-14 0Z" fill="#5a3a1c" />
      <path
        d="M184 84v84"
        stroke="#5a3a1c"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* the manger, the hay and the child */}
      <path d="M92 168l12-26M128 168l-12-26" stroke="#7a4f2a" strokeWidth="5" />
      <path d="M94 140h32l-4 12H98Z" fill="#8a5a30" />
      <path d="M90 142c6-10 34-10 40 0-8 3-32 3-40 0Z" fill="#e8b84a" />
      <ellipse
        className="sb-halo"
        cx="110"
        cy="132"
        rx="15"
        ry="11"
        fill="#ffe7a8"
        opacity=".45"
      />
      <ellipse cx="112" cy="136" rx="13" ry="6.5" fill="#fbf3dc" />
      <circle cx="101" cy="133" r="5.5" fill="#f2d2b3" />
      <path
        d="M78 168h64"
        stroke="#e8b84a"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* drifts banked against the posts */}
      {snow && (
        <path
          className="sb-snow sb-snow-drift"
          d="M22 170Q25 160 36 161Q44 155.5 53 162Q59 163 61 170ZM164 170Q169 162 180 162Q188 156.5 197 163Q203 164 205 170Z"
        />
      )}
    </svg>
  );
}

/* Snow on the big tree: along the upper edge of each tier's branches. */
const treeSnow = [
  snowEdge(60, 70, 97.2, 21.6, 100, 6.5, 5),
  snowEdge(140, 70, 102.8, 21.6, 100, 6.5, 5),
  snowEdge(44, 108, 72.9, 75.7, 100, 6.5),
  snowEdge(156, 108, 127.1, 75.7, 100, 6.5),
  snowEdge(24, 160, 58, 115.8, 100, 6.5, 5),
  snowEdge(176, 160, 142, 115.8, 100, 6.5, 5),
].join("");

function Tree({ snow = false }: { snow?: boolean }) {
  const lights = [
    [94, 52, "#fbf3dc"],
    [78, 78, "#f3d690"],
    [112, 84, "#e0727f"],
    [66, 112, "#fbf3dc"],
    [98, 108, "#f3d690"],
    [130, 116, "#fbf3dc"],
    [52, 146, "#f3d690"],
    [84, 140, "#e0727f"],
    [116, 148, "#f3d690"],
    [146, 150, "#fbf3dc"],
  ] as const;
  return (
    <svg viewBox="0 0 200 210">
      {/* The trunk runs from under the branches down to the ground. */}
      <rect x="89" y="150" width="22" height="60" fill="#6b4524" />
      <rect x="89" y="150" width="8" height="60" fill="#7f5430" />
      <path
        d="M100 18 140 70H122L156 108H136L176 160H24L64 108H44L78 70H60Z"
        fill="#2f6b48"
      />
      <path d="M100 18 140 70H122L156 108H136L176 160H100Z" fill="#265c3d" />
      {snow && (
        <>
          <path className="sb-snow" d={treeSnow} />
          <path
            className="sb-snow sb-snow-drift"
            d="M58 210Q64 198 82 199Q100 193 118 199Q136 198 142 210Z"
          />
        </>
      )}
      <path
        d="M68 74Q100 92 132 70M48 112Q100 138 152 106M32 158Q100 180 170 150"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="2.5"
      />
      {lights.map(([x, y, c], i) => (
        <circle
          key={i}
          className="sb-light"
          cx={x}
          cy={y}
          r="3.6"
          fill={c}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      <path
        className="sb-tree-star"
        d="M100 2 104.5 13.5 117 14 107 21.5 111 34 100 26.5 89 34 93 21.5 83 14 95.5 13.5Z"
        fill="#f3cf73"
      />
    </svg>
  );
}

/* The trees behind are decorated too, but drawn quieter the further back they
   stand: a thinner garland, fewer and dimmer lights, a small star. */
const smallTreeLights = [
  [40, 27, "#fbf3dc"],
  [31, 41, "#f3d690"],
  [50, 45, "#e0727f"],
  [23, 75, "#f3d690"],
  [41, 82, "#fbf3dc"],
  [57, 73, "#f3d690"],
  [17, 115, "#fbf3dc"],
  [35, 120, "#e0727f"],
  [53, 121, "#f3d690"],
  [64, 111, "#fbf3dc"],
] as const;

const smallTreeSnow = [
  snowEdge(16, 52, 36.4, 11.2, 40, 4),
  snowEdge(64, 52, 43.6, 11.2, 40, 4),
  snowEdge(4, 100, 22.7, 59.2, 40, 4),
  snowEdge(76, 100, 57.3, 59.2, 40, 4),
  snowEdge(2, 136, 15.6, 105.4, 40, 4, 3),
  snowEdge(78, 136, 64.4, 105.4, 40, 4, 3),
].join("");

function SmallTree({ tone, snow = false }: { tone: string; snow?: boolean }) {
  return (
    <svg viewBox="0 0 80 150">
      <rect x="35" y="136" width="10" height="14" fill="#5a3a1c" />
      <path
        d="M40 4 64 52H54L76 100H62L78 136H2L18 100H4L26 52H16Z"
        fill={tone}
      />
      <path d="M40 4 64 52H54L76 100H62L78 136H40Z" fill="#000" opacity=".1" />
      {snow && <path className="sb-snow" d={smallTreeSnow} />}
      <g className="sb-far-decor">
        <path
          d="M27 40Q40 48 55 38M14 86Q40 98 68 84M8 130Q40 140 74 126"
          fill="none"
          stroke="#c9a24f"
          strokeWidth="1.6"
        />
        {smallTreeLights.map(([x, y, c], i) => (
          <circle
            key={i}
            className="sb-far-light"
            cx={x}
            cy={y}
            r="2.4"
            fill={c}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
        <path
          d="M40 0 41.8 4.6 46.7 4.8 42.9 7.9 44.2 12.6 40 9.9 35.8 12.6 37.1 7.9 33.3 4.8 38.2 4.6Z"
          fill="#f3cf73"
        />
      </g>
    </svg>
  );
}

function Present({
  box,
  ribbon,
  snow = false,
}: {
  box: string;
  ribbon: string;
  snow?: boolean;
}) {
  return (
    <svg viewBox="0 0 60 56">
      <rect x="4" y="18" width="52" height="38" fill={box} />
      <rect
        x="1"
        y="10"
        width="58"
        height="11"
        fill={box}
        className="sb-present-lid"
      />
      <rect x="26" y="10" width="8" height="46" fill={ribbon} />
      {snow && (
        <path
          className="sb-snow"
          d="M0 12Q0 7.5 5 7.5H55Q60 7.5 60 12Q57 14.5 53 13Q48 15.5 42 13Q36 15 30 13.5Q23 15.5 17 13Q11 15 6 13Q2 14.5 0 12Z"
        />
      )}
      <path d="M30 10C22 0 12 2 16 9ZM30 10C38 0 48 2 44 9Z" fill={ribbon} />
    </svg>
  );
}

/* A lamb lying by the stable to keep watch, its legs folded under it, drawn as
   plainly as the figures inside. */
function Lamb() {
  return (
    <svg viewBox="0 0 100 52">
      <g fill="#5a4a40">
        <ellipse cx="38" cy="49" rx="9" ry="3" />
        <ellipse cx="70" cy="49" rx="9" ry="3" />
      </g>
      <g className="sb-lamb-body" fill="#f4ead6">
        <ellipse cx="58" cy="36" rx="32" ry="14" />
        <circle cx="42" cy="27" r="10" />
        <circle cx="58" cy="24" r="11" />
        <circle cx="74" cy="27" r="10" />
        <circle cx="88" cy="35" r="7" />
      </g>
      <g className="sb-lamb-head">
        <ellipse
          cx="20"
          cy="24"
          rx="9"
          ry="11.5"
          transform="rotate(32 20 24)"
          fill="#6b5a4e"
        />
        <ellipse
          className="sb-lamb-ear"
          cx="29"
          cy="15"
          rx="8"
          ry="3.5"
          transform="rotate(-18 29 15)"
          fill="#6b5a4e"
        />
        <circle cx="26" cy="11" r="5.5" fill="#f4ead6" />
        <ellipse
          className="sb-lamb-eye"
          cx="17.5"
          cy="21"
          rx="1.9"
          ry="2.2"
          fill="#1d130c"
        />
      </g>
    </svg>
  );
}

const sparkles = [
  { x: 14, y: 46, s: 2.2 },
  { x: 24, y: 30, s: 1.4 },
  { x: 78, y: 34, s: 1.8 },
  { x: 88, y: 50, s: 1.3 },
  { x: 33, y: 72, s: 1.2 },
  { x: 68, y: 74, s: 1.6 },
  { x: 50, y: 25, s: 1.1 },
].map((p, i) => ({ ...p, delay: -i * 0.9 }));

/* The same screen after dark: only the sky changes, with stars in it. */
const nightStars = Array.from({ length: 64 }, (_, i) => ({
  x: (i * 41.9 + 13) % 100,
  y: (i * 27.1 + 4) % 64,
  s: 0.18 + ((i * 5) % 6) * 0.08,
  delay: -((i * 1.21) % 6),
}));

/* The night picture again, under snow: falling flakes, far ones small and
   slow, a few near ones larger and softer. Each has a resting place so the
   still thumbnail and reduced motion still show snow in the air. */
const snowflakes = Array.from({ length: 72 }, (_, i) => {
  const near = i % 7 === 0;
  return {
    x: (i * 37.3 + 11) % 100,
    y: (i * 53.7 + 7) % 96,
    s: near ? 0.9 + ((i * 3) % 4) * 0.12 : 0.34 + ((i * 5) % 6) * 0.08,
    o: near ? 0.75 : 0.42 + ((i * 7) % 5) * 0.09,
    duration: near ? 9 + (i % 4) : 15 + ((i * 3) % 9),
    sway: 1 + (i % 3),
    delay: -((i * 2.37) % 24),
    near,
  };
});

/* Snow lying on the ground, in soft drifts across the whole width. */
function SnowGround() {
  return (
    <svg
      className="sb-snow-ground"
      viewBox="0 0 1600 100"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sb-snow-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4cfe6" />
          <stop offset=".45" stopColor="#9eabc8" />
          <stop offset="1" stopColor="#7c89a8" />
        </linearGradient>
      </defs>
      <path
        d="M0 46C90 30 170 34 260 44S430 60 520 50 700 26 800 34 960 58 1060 52 1240 30 1340 36 1520 52 1600 42V100H0Z"
        fill="url(#sb-snow-ground)"
      />
      <path
        d="M0 46C90 30 170 34 260 44S430 60 520 50 700 26 800 34 960 58 1060 52 1240 30 1340 36 1520 52 1600 42"
        fill="none"
        stroke="#e4ebfa"
        strokeOpacity=".55"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* One scene through the evening. Every piece of every time of day is always
   drawn (the night sky and its stars, the snow lying and falling), and the
   picture only says how far into the night and the snow the scene is. So
   picking another picture does not cut: the scene passes into it, the sky
   darkening and the stars coming out, or the snow starting to fall and then
   settling, and back again the same way. */
/* A piece of the scene in each light it can be seen in, stacked: by day,
   after dark (dimmer, cooler, its own lights brighter), and the snow lying on
   it. Changing the time of day only fades the after-dark copy and the snow in
   or out, which the graphics card does on its own, instead of working the
   light out again on every part at every frame. */
function Lit({
  children,
  snow = true,
}: {
  children: ReactNode;
  snow?: boolean;
}) {
  return (
    <div className="sb-lit">
      <div className="sb-day">{children}</div>
      <div className="sb-dark">{children}</div>
      {snow && <div className="sb-snowed">{children}</div>}
    </div>
  );
}

export function Standby({ variant = "stable" }: { variant?: StandbyVariant }) {
  const snowy = variant === "stableSnow";
  const starry = variant === "stableStarry" || snowy;
  return (
    <div
      className={`perf-theme standby ${starry ? "standby-starry" : ""} ${snowy ? "standby-snowy" : ""}`}
      aria-hidden="true"
    >
      <div className="sb-night">
        <div className="sb-night-sky" />
        {nightStars.map((s, i) => (
          <span
            key={i}
            className="sb-night-dot"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                "--s": s.s,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        <span className="sb-night-shoot" />
      </div>
      {sparkles.map((p, i) => (
        <span
          key={i}
          className="sb-sparkle"
          style={
            {
              left: `${p.x}%`,
              top: `${p.y}%`,
              "--s": p.s,
              "--delay": `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {ornaments.map(({ kind: Kind, ...o }, i) => (
        <div
          key={i}
          className="sb-ornament"
          style={
            {
              left: `${o.x}%`,
              "--len": `${o.len}cqh`,
              "--size": `${o.size}cqh`,
              "--delay": `${o.delay}s`,
            } as CSSProperties
          }
        >
          <i />
          <Lit>
            <Kind snow />
          </Lit>
        </div>
      ))}
      <StandbyHeading />
      <SnowGround />
      <div className="sb-stable">
        {/* a soft light round the stable, warmer after dark; drawn once, not
            worked out from the picture at every frame */}
        <span className="sb-halo-day sb-stable-halo" />
        <span className="sb-glow sb-stable-halo sb-stable-halo-night" />
        <Lit>
          <Stable snow />
        </Lit>
        {/* the manger's light over the figures, and the pool it throws in front */}
        <span className="sb-glow sb-stable-glow">
          <i />
        </span>
        <span className="sb-glow sb-stable-pool" />
        <svg className="sb-stable-star" viewBox="0 0 40 40">
          <path
            d="M20 0 23 15 40 20 23 25 20 40 17 25 0 20 17 15Z"
            fill="#f3cf73"
          />
        </svg>
      </div>
      <div className="sb-lamb">
        <Lit snow={false}>
          <Lamb />
        </Lit>
      </div>
      <div className="sb-forest">
        {/* the trees' shadow on the ground */}
        <span className="sb-glow sb-forest-shade" />
        <div className="sb-small-tree sb-back-1">
          <Lit>
            <SmallTree tone="#3c7f66" snow />
          </Lit>
        </div>
        <div className="sb-small-tree sb-back-2">
          <Lit>
            <SmallTree tone="#2c6656" snow />
          </Lit>
        </div>
        <span className="sb-halo-day sb-tree-halo" />
        <div className="sb-tree">
          <Lit>
            <Tree snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-1">
          <Lit>
            <Present box="#a83a50" ribbon="#f3cf73" snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-2">
          <Lit>
            <Present box="#327452" ribbon="#fbf3dc" snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-3">
          <Lit>
            <Present box="#fbf3dc" ribbon="#a83a50" snow />
          </Lit>
        </div>
        {/* the glow of the trees' lights over them */}
        <span className="sb-glow sb-forest-glow">
          <i />
        </span>
      </div>
      <div className="sb-snowfall">
        {snowflakes.map((f, i) => (
          <span
            key={i}
            className={`sb-flake sway-${f.sway} ${f.near ? "is-near" : ""}`}
            style={
              {
                left: `${f.x}%`,
                "--y": `${f.y}cqh`,
                "--s": f.s,
                "--o": f.o,
                "--duration": `${f.duration}s`,
                "--delay": `${f.delay}s`,
              } as CSSProperties
            }
          >
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
