import type { CSSProperties, ReactNode } from "react";
import "./standby-manger.css";
import { heap, Lit, snowEdge, SnowPieces } from "./StandbyPieces";

/* The nativity again, told whole: the stable stands in the middle under the
   star of Bethlehem, whose light falls past the greeting onto the child. The
   ornaments hang along the top as in the first, the wise men and their camel come from the
   left, and the shepherds watch their flock on the right. Drawn in the same
   plain shapes as the first stable, and lit the same three ways (see Lit).

   In each picture `sb-lamp` marks what gives light, so it is not dimmed after
   dark, and `sb-snow` what is only there under snow. Both have to be direct
   children of their svg. */

const n1 = (v: number) => Math.round(v * 10) / 10;

const SKIN = "#f2d2b3";

/* ----- the stable ----- */

/* The thatch: straw laid down each slope, its lower edge cut ragged. */
const RIDGE = [310, 24] as const;
const EAVE = [44, 206] as const;
const thatch = (() => {
  const [rx, ry] = RIDGE;
  const [ex, ey] = EAVE;
  const len = Math.hypot(ex - rx, ey - ry);
  const [dx, dy] = [(ex - rx) / len, (ey - ry) / len];
  // Straight down into the straw, square to the slope.
  const [ix, iy] = [-dy, dx].map((v) => -v) as [number, number];
  const at = (along: number, deep: number) =>
    `${n1(rx + dx * along + -ix * -deep)} ${n1(ry + dy * along + -iy * -deep)}`;
  const steps = 34;
  let edge = "";
  for (let i = steps; i >= 0; i--)
    edge += `L${at((len * i) / steps, 34 + (i % 2 ? 7 : 0) + ((i * 5) % 3) * 2)}`;
  let straw = "";
  for (let i = 1; i < 44; i++) {
    const a = (len * i) / 44;
    const d = 4 + ((i * 7) % 5) * 5;
    straw += `M${at(a, d)}L${at(a + 11, d + 11)}`;
  }
  const row = (deep: number) => `M${at(4, deep)}L${at(len - 3, deep)}`;
  return {
    slope: `M${at(-2, 0)}L${at(len, 0)}Q${at(len + 7, 16)} ${at(len, 34)}${edge}Z`,
    straw,
    rows: row(13) + row(25),
  };
})();

function Thatch() {
  const side = (
    <>
      <path d={thatch.slope} fill="#c79d55" />
      <path d={thatch.rows} stroke="#a67d3c" strokeWidth="2.4" />
      <path
        d={thatch.straw}
        stroke="#e3c07a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  );
  return (
    <>
      <g>{side}</g>
      <g transform="matrix(-1 0 0 1 620 0)">
        {side}
        <path d={thatch.slope} fill="#4a2f10" opacity=".16" />
      </g>
      {/* the ridge, bound with cord */}
      <path
        d="M270 44Q310-2 350 44L340 58Q310 26 280 58Z"
        fill="#d9b26a"
        stroke="#a67d3c"
        strokeWidth="2"
      />
      <path
        d="M288 27L294 42M310 16V33M332 27L326 42"
        stroke="#8a5a30"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

function Ox() {
  return (
    <>
      <path d="M116 430V346C126 318 176 312 196 340L206 430Z" fill="#6f4a31" />
      <path
        d="M146 312C130 310 124 296 130 284 134 296 142 300 156 302ZM182 312C198 310 204 296 198 284 194 296 186 300 172 302Z"
        fill="#efe0bd"
      />
      <ellipse
        cx="139"
        cy="322"
        rx="12"
        ry="5.5"
        transform="rotate(16 139 322)"
        fill="#5d3c27"
      />
      <ellipse
        cx="189"
        cy="322"
        rx="12"
        ry="5.5"
        transform="rotate(-16 189 322)"
        fill="#5d3c27"
      />
      <path
        d="M164 298C182 298 186 312 184 328 182 346 180 366 164 366 148 366 146 346 144 328 142 312 146 298 164 298Z"
        fill="#85583a"
      />
      <path d="M156 298H172L168 322 164 328 160 322Z" fill="#a87950" />
      <ellipse cx="164" cy="357" rx="17" ry="11.5" fill="#d9b48a" />
      <g fill="#2a1a10">
        <circle cx="154" cy="328" r="2.6" />
        <circle cx="174" cy="328" r="2.6" />
        <ellipse cx="158" cy="355" rx="2" ry="2.8" />
        <ellipse cx="170" cy="355" rx="2" ry="2.8" />
      </g>
    </>
  );
}

function Donkey() {
  return (
    <>
      <path d="M430 430L436 344C450 318 496 324 502 350V430Z" fill="#7b7166" />
      <g fill="#8f8478">
        <ellipse
          cx="455"
          cy="284"
          rx="7"
          ry="23"
          transform="rotate(-13 455 284)"
        />
        <ellipse
          cx="483"
          cy="284"
          rx="7"
          ry="23"
          transform="rotate(13 483 284)"
        />
      </g>
      <g fill="#d3ab9a">
        <ellipse
          cx="455"
          cy="286"
          rx="3.2"
          ry="16"
          transform="rotate(-13 455 286)"
        />
        <ellipse
          cx="483"
          cy="286"
          rx="3.2"
          ry="16"
          transform="rotate(13 483 286)"
        />
      </g>
      <path
        d="M469 300C486 300 490 314 488 330 486 350 484 372 469 372 454 372 452 350 450 330 448 314 452 300 469 300Z"
        fill="#9a8f82"
      />
      <path
        d="M461 300Q469 286 477 300L473 322 469 328 465 322Z"
        fill="#5f564d"
      />
      <ellipse cx="469" cy="362" rx="14" ry="11" fill="#e2d8c6" />
      <g fill="#2a1a10">
        <circle cx="459" cy="332" r="2.5" />
        <circle cx="479" cy="332" r="2.5" />
        <ellipse cx="464" cy="360" rx="1.8" ry="2.6" />
        <ellipse cx="474" cy="360" rx="1.8" ry="2.6" />
      </g>
    </>
  );
}

/* Mary kneels by the manger with her hands together. */
export function Mary() {
  return (
    <>
      <path
        d="M222 330C242 322 256 334 264 356 276 384 288 404 292 430H214Z"
        fill="#c98f86"
      />
      <path
        d="M264 356C276 384 288 404 292 430H262C264 404 258 376 250 350Z"
        fill="#b67a72"
      />
      <path
        d="M224 284Q238 276 247 286L233 308 230 322Q226 322 224 314Z"
        fill="#5a3a24"
      />
      <circle cx="240" cy="299" r="15.5" fill={SKIN} />
      <path d="M232 312L246 314 248 328Q238 334 230 328Z" fill="#e6c09e" />
      {/* the mantle, from her head to the ground */}
      <path
        d="M254 288C250 270 222 264 211 286 204 302 204 318 194 336 178 364 168 400 166 430H246C240 402 240 372 246 346 234 336 226 320 226 304 228 294 238 286 254 288Z"
        fill="#416fa9"
      />
      <path
        d="M211 286C204 302 204 318 194 336 178 364 168 400 166 430H204C202 396 212 362 222 338 214 320 210 304 211 286Z"
        fill="#335a8c"
      />
      <path
        d="M254 288C238 286 228 294 226 304 226 320 234 336 246 346 240 372 240 402 246 430"
        fill="none"
        stroke="#e8cd8e"
        strokeWidth="2.4"
      />
      {/* a quiet face, looking down at the child */}
      <path
        d="M243 300Q246.5 303 250 300M247 309Q250 311 252.5 308.5"
        fill="none"
        stroke="#6b4030"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="243" cy="306.5" r="2.8" fill="#d9808a" opacity=".5" />
      <path
        d="M238 356Q254 372 272 352"
        fill="none"
        stroke="#d9a197"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M270 356L282 338Q287 335 287 341L280 358Q275 363 270 356Z"
        fill={SKIN}
      />
    </>
  );
}

/* Joseph stands over them, leaning on his staff. */
export function Joseph() {
  return (
    <>
      <path
        d="M374 240C366 232 354 238 358 248M366 240V430"
        fill="none"
        stroke="#7a5230"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M376 430C376 384 378 330 392 300 400 288 420 288 428 300 444 330 452 384 452 430Z"
        fill="#8a5a38"
      />
      <path
        d="M394 298C414 284 432 294 440 320 454 354 460 398 460 430H420C424 392 414 348 392 322Z"
        fill="#c8a064"
      />
      <path
        d="M428 302C446 330 456 384 460 430H440C440 388 436 340 428 302Z"
        fill="#ad864c"
      />
      <path d="M378 384L420 380V388L377 392Z" fill="#e8cd8e" />
      <circle cx="404" cy="270" r="16" fill="#e8c4a0" />
      <path
        d="M388 270C386 296 398 304 406 300 420 298 424 284 421 268 416 280 404 280 396 276 392 276 390 274 388 270Z"
        fill="#5a3a22"
      />
      <path
        d="M389 262C388 242 414 238 424 256 430 272 428 290 438 306 426 310 416 300 416 284 416 270 408 262 389 262Z"
        fill="#f1e6cb"
      />
      <path
        d="M388.5 261C404 257 414 262 418 272"
        fill="none"
        stroke="#a83a50"
        strokeWidth="4"
      />
      <path
        d="M391 270Q394.5 273 398 270"
        fill="none"
        stroke="#4a2c1a"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M392 283Q396 285.5 400 283"
        fill="none"
        stroke="#c98a78"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M404 322Q394 350 370 338"
        fill="none"
        stroke="#b89158"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <circle cx="366" cy="336" r="6.5" fill="#e8c4a0" />
    </>
  );
}

export function Manger() {
  return (
    <>
      <path
        d="M288 384L268 430M344 384L364 430M300 430L336 396M332 430L296 396"
        stroke="#6f4526"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M262 366H370L356 402H276Z" fill="#94623a" />
      <path d="M266 378H366M271 390H361" stroke="#754a29" strokeWidth="2.4" />
      <path
        d="M254 370C262 350 288 352 316 352S370 350 378 370C360 378 272 378 254 370Z"
        fill="#e8b84a"
      />
      <path
        d="M258 368L244 376M264 372L252 386M278 374L272 390M304 376L302 389M334 376L338 390M356 374L364 388M370 370L386 380M366 364L382 362M264 362L250 358"
        stroke="#e8b84a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M270 364L286 358M330 366L346 358M352 366L364 360M284 370L300 368"
        stroke="#c2932f"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  );
}

export function Baby() {
  return (
    <>
      <path
        d="M304 344C322 330 354 334 362 350 364 362 330 368 306 364 298 358 298 350 304 344Z"
        fill="#fbf3dc"
      />
      <path
        d="M318 338Q312 352 320 365M334 337Q328 352 336 365M349 341Q344 352 350 361"
        fill="none"
        stroke="#dcc99c"
        strokeWidth="2.2"
      />
      <path
        d="M288 352C284 334 304 326 311 338 316 350 308 364 298 363Z"
        fill="#fbf3dc"
      />
      <circle cx="299" cy="349" r="10.5" fill={SKIN} />
      <path
        d="M293 349Q295.5 351.5 298 349M302 349Q304.5 351.5 307 349M297.5 354.500Q300 356.5 302.5 354.5"
        fill="none"
        stroke="#6b4030"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  );
}

export function Halo({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <circle
      className="sb-lamp"
      cx={cx}
      cy={cy}
      r={r}
      fill="#ffe7a8"
      fillOpacity=".2"
      stroke="#f3cf73"
      strokeWidth="2.2"
    />
  );
}

function BigStable() {
  return (
    <svg viewBox="0 0 620 440">
      <defs>
        <radialGradient id="sm-inside" cx=".5" cy=".74" r=".62">
          <stop offset="0" stopColor="#ffe9b0" />
          <stop offset=".35" stopColor="#e2a44e" stopOpacity=".75" />
          <stop offset="1" stopColor="#4a2f19" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sm-child">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset=".4" stopColor="#ffe7a0" stopOpacity=".65" />
          <stop offset="1" stopColor="#ffd87a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sm-post" x1="0" x2="1">
          <stop offset="0" stopColor="#8f6038" />
          <stop offset="1" stopColor="#6b4526" />
        </linearGradient>
      </defs>
      {/* the back wall in planks, and the light that fills it */}
      <path d="M96 190 310 44 524 190V430H96Z" fill="#4a2f19" />
      <path
        d="M150 154V430M204 118V430M258 82V430M362 82V430M416 118V430M470 154V430M310 48V430"
        stroke="#3a2413"
        strokeWidth="3"
      />
      <path
        className="sb-lamp sm-inside"
        d="M96 190 310 44 524 190V430H96Z"
        fill="url(#sm-inside)"
      />
      <g className="sm-near">
        <Ox />
      </g>
      <g className="sm-near">
        <Donkey />
      </g>
      {/* the frame */}
      <path
        d="M304 40H316V190H304ZM206 190L302 108 308 116 220 190ZM414 190L318 108 312 116 400 190Z"
        fill="#7a5030"
      />
      <path d="M84 186H536V203H84Z" fill="#8f6038" />
      <path d="M84 199H536V203H84Z" fill="#6b4526" />
      <path
        d="M130 250L172 203H188L130 268ZM490 250L448 203H432L490 268Z"
        fill="#7a5030"
      />
      <path
        d="M110 203H132V430H110ZM488 203H510V430H488Z"
        fill="url(#sm-post)"
      />
      <Thatch />
      <Halo cx={238} cy={296} r={29} />
      <Halo cx={404} cy={268} r={29} />
      <g className="sm-near">
        <Mary />
      </g>
      <g className="sm-near">
        <Joseph />
      </g>
      <circle
        className="sb-lamp sm-breathe"
        cx="306"
        cy="346"
        r="66"
        fill="url(#sm-child)"
      />
      <g className="sm-near">
        <Manger />
      </g>
      <g className="sb-lamp">
        <circle
          cx="299"
          cy="348"
          r="18"
          fill="#fff3c8"
          fillOpacity=".55"
          stroke="#f3cf73"
          strokeWidth="2"
        />
        <Baby />
      </g>
      {/* a lantern on the beam */}
      <path d="M150 203V222" stroke="#c9a24f" strokeWidth="2" />
      <path d="M138 232L150 221 162 232ZM139 259H161V264H139Z" fill="#c9a24f" />
      <path
        className="sb-lamp sm-breathe"
        d="M141 232H159V259H141Z"
        fill="#ffdf94"
      />
      <path
        className="sb-lamp"
        d="M150 239C154 245 155 250 150 254 145 250 146 245 150 239Z"
        fill="#fffbe9"
      />
      <path d="M141 232V259M159 232V259" stroke="#c9a24f" strokeWidth="2.4" />
      {/* straw over the floor, a stone wall and a hay bale outside */}
      <path
        d="M104 430Q130 418 170 425 210 416 250 425 310 417 370 425 420 416 460 425 496 418 516 430 512 438 310 438 108 438 104 430Z"
        fill="#d8a944"
      />
      <path
        d="M140 424L126 416M190 422L200 412M236 424L228 414M390 424L402 414M440 422L430 412M478 424L490 415"
        stroke="#e8c469"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g>
        <path d="M28 436V400Q28 392 36 392H106V436Z" fill="#7d8374" />
        <g fill="#989d8b">
          <rect x="32" y="396" width="30" height="17" rx="5" />
          <rect x="66" y="396" width="38" height="17" rx="5" />
          <rect x="30" y="416" width="22" height="17" rx="5" />
          <rect x="56" y="416" width="28" height="17" rx="5" />
          <rect x="88" y="416" width="18" height="17" rx="5" />
        </g>
      </g>
      <g>
        <rect x="514" y="384" width="78" height="52" rx="7" fill="#d8a944" />
        <path
          d="M518 396H588M518 408H588M518 421H588"
          stroke="#bb8c30"
          strokeWidth="2.6"
          strokeDasharray="15 6"
        />
        <path d="M534 384V436M572 384V436" stroke="#8a5a30" strokeWidth="3.5" />
      </g>
      {/* snow */}
      <SnowPieces
        d={
          snowEdge(37, 203, 304, 15, 310, 13, 9) +
          snowEdge(583, 203, 316, 15, 310, 11, 9) +
          "M260 47Q310-32 360 47 353 57 342 47 326 24 310 24 294 24 278 47 267 57 260 47Z" +
          heap(26, 394, 80, 9) +
          heap(512, 386, 82, 10)
        }
      />
      <path
        className="sb-snow sb-snow-drift"
        d="M6 444Q14 426 44 429 74 420 100 430 124 428 134 444ZM484 444Q494 427 524 430 556 420 586 429 610 428 616 444Z"
      />
    </svg>
  );
}

/* ----- those who come to see him ----- */

type Dress = {
  robe: string;
  robeShade: string;
  cloak: string;
  cloakShade: string;
  trim: string;
  skin: string;
  beard?: string;
};

/* A face turned to the right: an eye, a nose, a cheek and a beard. */
function Face({ x, y, dress }: { x: number; y: number; dress: Dress }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="13" cy="3" r="3" fill={dress.skin} />
      <circle r="14" fill={dress.skin} />
      {dress.beard && (
        <path
          d="M-11 4C-9 22 6 30 13 22 15 17 14 11 13 8 8 12 3 10 0 6-4 7-8 6-11 4Z"
          fill={dress.beard}
        />
      )}
      <circle cx="7" cy="-1" r="1.7" fill="#2a1a10" />
      <circle cx="3" cy="5" r="2.5" fill="#d9808a" opacity=".45" />
    </g>
  );
}

/* Someone standing, turned to the right, holding out what they bring. */
function Standing({
  dress,
  hat,
  gift,
}: {
  dress: Dress;
  hat: ReactNode;
  gift?: ReactNode;
}) {
  return (
    <svg viewBox="0 0 110 196">
      <path d="M44 184H60V194H42ZM60 184H76Q82 188 82 194H60Z" fill="#4a3020" />
      <path
        d="M28 188C28 140 32 92 40 66 48 56 58 56 63 66 72 94 78 140 80 188Z"
        fill={dress.robe}
      />
      <path
        d="M58 58C64 60 72 94 80 188H64C66 140 64 92 58 58Z"
        fill={dress.robeShade}
      />
      <path d="M28.5 178H79.500L80 188H28Z" fill={dress.trim} />
      <path d="M46 112L71 108 72.5 116 46 121Z" fill={dress.trim} />
      <path
        d="M38 64C48 52 60 56 62 64 52 78 50 100 50 126 50 152 52 172 52 190H12C12 148 20 92 38 64Z"
        fill={dress.cloak}
      />
      <path
        d="M38 64C20 92 12 148 12 190H28C26 148 30 104 38 64Z"
        fill={dress.cloakShade}
      />
      <path
        d="M62 64C52 78 50 100 50 126 50 152 52 172 52 190"
        fill="none"
        stroke={dress.trim}
        strokeWidth="2.6"
      />
      <Face x={52} y={40} dress={dress} />
      {hat}
      {gift}
      <path
        d="M44 80Q50 106 76 97"
        fill="none"
        stroke={dress.cloakShade}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path d="M72 90L80 88 83 102 75 104Z" fill={dress.trim} />
      <circle cx="84" cy="95" r="6" fill={dress.skin} />
    </svg>
  );
}

/* The first of the wise men, down on one knee. */
function Kneeling({
  dress,
  hat,
  gift,
}: {
  dress: Dress;
  hat: ReactNode;
  gift: ReactNode;
}) {
  return (
    <svg viewBox="0 0 124 140">
      <path
        d="M56 58C68 62 72 86 92 96 108 104 110 124 110 138H54Z"
        fill={dress.robe}
      />
      <path
        d="M92 96C108 104 110 124 110 138H90C92 122 88 108 76 98Z"
        fill={dress.robeShade}
      />
      <path d="M56 129H109.500L110 138H56Z" fill={dress.trim} />
      <path
        d="M42 58C54 48 64 54 66 62 60 78 66 94 70 108 74 120 74 130 74 138H2C6 104 20 74 42 58Z"
        fill={dress.cloak}
      />
      <path
        d="M42 58C20 74 6 104 2 138H26C24 108 32 80 42 58Z"
        fill={dress.cloakShade}
      />
      <path
        d="M66 62C60 78 66 94 70 108 74 120 74 130 74 138"
        fill="none"
        stroke={dress.trim}
        strokeWidth="2.6"
      />
      <Face x={57} y={37} dress={dress} />
      {hat}
      {gift}
      <path
        d="M50 76Q60 98 86 86"
        fill="none"
        stroke={dress.cloakShade}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path d="M82 79L90 77 93 91 85 93Z" fill={dress.trim} />
      <circle cx="94" cy="84" r="6" fill={dress.skin} />
    </svg>
  );
}

function Crown({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-14 0-17-19-7.5-9 0-24 7.5-9 17-19 14 0Z" fill="#e8b84a" />
      <path d="M-14-5H14V1.500H-14Z" fill="#c9912f" />
      <circle cy="-2" r="2.6" fill="#a83a50" />
      <g fill="#fbf3dc">
        <circle cx="-17" cy="-20" r="2.4" />
        <circle cy="-25" r="2.6" />
        <circle cx="17" cy="-20" r="2.4" />
      </g>
    </g>
  );
}

const goldChest = (
  <g transform="translate(94 74)">
    <rect x="-9" width="26" height="17" fill="#c9912f" />
    <path d="M-10 0Q-10-10 4-10T18 0Z" fill="#e8b84a" />
    <path d="M-10-1H18V3H-10Z" fill="#a3701f" />
    <rect x="1" y="-2" width="6" height="8" rx="1" fill="#fbe3a0" />
  </g>
);
const jar = (
  <g transform="translate(88 66)">
    <path d="M-5-6H9L7 0C16 4 17 18 9 25H-5C-13 18-12 4-3 0Z" fill="#4f8f86" />
    <path d="M-11 10H15V14H-11Z" fill="#f3cf73" />
    <path d="M-6-9H10V-5H-6Z" fill="#f3cf73" />
    <circle cx="2" cy="-12" r="3.6" fill="#f3cf73" />
  </g>
);
const censer = (
  <g transform="translate(88 70)">
    <path
      d="M-10 6H14Q13 19 5 20V24H10V27H-6V24H-1V20Q-9 19-10 6Z"
      fill="#d9a440"
    />
    <path d="M-8 4Q2-14 12 4Z" fill="#f3cf73" />
    <path d="M-11 3H15V7.500H-11Z" fill="#b07f2c" />
    <circle cx="2" cy="-7" r="2.6" fill="#a83a50" />
  </g>
);

const dresses = {
  gold: {
    robe: "#d9b26a",
    robeShade: "#bd944c",
    cloak: "#9c3449",
    cloakShade: "#7a2438",
    trim: "#f3dfae",
    skin: "#f2d2b3",
    beard: "#e9e2d2",
  },
  frankincense: {
    robe: "#efe2c2",
    robeShade: "#d3c29a",
    cloak: "#3f7d73",
    cloakShade: "#2f625b",
    trim: "#e8b84a",
    skin: "#7d5238",
  },
  myrrh: {
    robe: "#7e5a86",
    robeShade: "#684870",
    cloak: "#d09a45",
    cloakShade: "#b07d30",
    trim: "#f3dfae",
    skin: "#dcae86",
    beard: "#4a3020",
  },
  shepherd: {
    robe: "#d8c7a2",
    robeShade: "#bba883",
    cloak: "#8a6242",
    cloakShade: "#6e4c32",
    trim: "#a8896a",
    skin: "#e8c4a0",
    beard: "#6b4a30",
  },
  boy: {
    robe: "#8fa07c",
    robeShade: "#778865",
    cloak: "#b5805a",
    cloakShade: "#976646",
    trim: "#e0cfa8",
    skin: "#f2d2b3",
  },
} satisfies Record<string, Dress>;

const Turban = (
  <>
    <path
      d="M36 36C30 18 44 6 56 9 72 11 76 28 68 34 58 28 46 28 36 36Z"
      fill="#f1e6cb"
    />
    <path
      d="M36 30Q50 16 70 24M40 20Q54 10 70 18"
      fill="none"
      stroke="#d3c29a"
      strokeWidth="2.4"
    />
    <path d="M60 12C58 0 66-6 72-4 72 4 68 10 64 14Z" fill="#a83a50" />
    <circle cx="61" cy="16" r="3.6" fill="#f3cf73" />
  </>
);

/* A shepherd's headcloth, held by a cord. */
const headcloth = (cloth: string, shade: string, x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d="M12-9C6-20-14-20-17-4-19 10-20 20-26 30-14 34-6 26-6 12-6 0 0-8 12-9Z"
      fill={cloth}
    />
    <path
      d="M-17-4C-19 10-20 20-26 30-20 32-15 30-12 26-12 14-13 4-17-4Z"
      fill={shade}
    />
    <path
      d="M12-9C2-10-8-6-16-3"
      fill="none"
      stroke="#a83a50"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  </g>
);

const crook = (
  <path
    d="M90 192V44C90 26 110 28 107 42 106 48 100 48 99 44"
    fill="none"
    stroke="#8a5f38"
    strokeWidth="4.6"
    strokeLinecap="round"
  />
);

function Camel() {
  return (
    <svg viewBox="0 0 240 216">
      <g stroke="#a67c48" fill="none" strokeLinecap="round" strokeWidth="13">
        <path d="M76 128L82 166 78 204M158 126L160 166 164 204" />
      </g>
      <path
        d="M38 98C26 108 28 122 32 136"
        fill="none"
        stroke="#b88c55"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M28 132L37 132 35 150Z" fill="#7a5230" />
      <path
        d="M36 100C40 82 60 80 74 68 84 44 106 42 118 64 128 78 146 82 158 82 174 82 178 66 176 50 176 34 186 24 200 24 212 24 222 32 228 40 230 48 224 53 214 52 206 52 200 54 198 62 198 92 190 122 162 132 132 142 72 142 50 134 34 126 32 112 36 100Z"
        fill="#cfa268"
      />
      <path
        d="M34 112C60 128 130 130 172 112 184 104 194 86 198 66 198 92 190 122 162 132 132 142 72 142 50 134 38 128 34 120 34 112Z"
        fill="#b88c55"
      />
      <g stroke="#cfa268" fill="none" strokeLinecap="round" strokeWidth="14">
        <path d="M56 124L50 164 56 204M144 128L142 166 140 204" />
      </g>
      <g fill="#8a6238">
        <path d="M46 200H64Q70 206 68 211H46ZM70 200H86Q92 206 90 211H70ZM131 200H148Q154 206 152 211H131ZM156 200H172Q178 206 176 211H156Z" />
      </g>
      <path d="M178 30Q174 14 184 16 192 18 190 28Z" fill="#b88c55" />
      <path d="M184 26Q196 14 208 24 196 24 188 32Z" fill="#8a6238" />
      <path
        d="M226 45Q218 48 212 45"
        fill="none"
        stroke="#7a5230"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M203 35Q207 32 211 35"
        fill="none"
        stroke="#2a1a10"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* saddle cloth, fringe and pack */}
      <path
        d="M72 72C84 40 108 40 120 68L134 112Q98 124 62 112Z"
        fill="#9c3449"
      />
      <path d="M65 102Q98 113 131 102L134 112Q98 124 62 112Z" fill="#e8b84a" />
      <path
        d="M66 114V122M76 116V125M87 118V126M98 118.500V127M109 118V126M120 116V125M130 114V122"
        stroke="#e8b84a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M96 74L104 84 96 94 88 84Z" fill="#f3cf73" />
      <path d="M78 58Q96 34 116 56L112 64Q96 48 82 66Z" fill="#7a4a2c" />
      {/* bridle */}
      <path
        d="M216 28L213 52M200 26L199 58M213 44Q204 46 199 42M199 56Q196 100 150 88"
        fill="none"
        stroke="#a83a50"
        strokeWidth="3"
      />
      <path
        d="M178 92L174 106M190 84L191 98M164 94L160 106"
        stroke="#e8b84a"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Sheep({ grazing = false }: { grazing?: boolean }) {
  return (
    <svg viewBox="0 0 104 82">
      <g fill="#54463c">
        <path d="M36 54H43V79H35ZM48 56H55V80H47ZM74 54H81V79H73ZM84 54H90V78H83Z" />
      </g>
      <g fill="#f1e8d4">
        <circle cx="96" cy="38" r="6" />
        <ellipse cx="62" cy="42" rx="33" ry="19" />
        <circle cx="36" cy="38" r="12" />
        <circle cx="46" cy="28" r="12" />
        <circle cx="62" cy="24" r="13" />
        <circle cx="78" cy="28" r="12" />
        <circle cx="87" cy="38" r="11" />
        <circle cx="44" cy="52" r="10" />
        <circle cx="60" cy="55" r="10" />
        <circle cx="77" cy="52" r="10" />
      </g>
      <path
        d="M34 50Q48 66 62 62 80 64 94 46 92 60 78 61 70 67 60 64 48 66 42 60 34 58 34 50Z"
        fill="#d5c8ab"
      />
      <path
        d="M52 34Q58 28 64 34M68 42Q74 36 80 42M48 46Q53 41 58 46"
        fill="none"
        stroke="#d5c8ab"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <g transform={grazing ? "translate(-4 26) rotate(-34 28 34)" : undefined}>
        <ellipse
          cx="20"
          cy="33"
          rx="9.5"
          ry="13"
          transform="rotate(28 20 33)"
          fill="#66564a"
        />
        <ellipse
          cx="32"
          cy="25"
          rx="8.5"
          ry="3.8"
          transform="rotate(14 32 25)"
          fill="#54463c"
        />
        <circle cx="26" cy="20" r="6.5" fill="#f1e8d4" />
        <circle cx="19" cy="17.5" r="4" fill="#f1e8d4" />
        <circle cx="17.5" cy="30" r="2" fill="#171009" />
      </g>
    </svg>
  );
}

/* The shepherds' fire. */
function Fire() {
  return (
    <svg viewBox="0 0 80 70">
      <path
        className="sb-lamp sm-flame"
        d="M40 4C46 18 62 26 60 44 58 58 48 62 40 62S22 58 20 44C19 32 28 30 30 18 34 22 36 26 36 30 40 24 42 14 40 4Z"
        fill="#e08a3c"
      />
      <path
        className="sb-lamp sm-flame sm-flame-2"
        d="M41 24C44 34 53 38 51 48 50 57 45 61 40 61S30 57 29 48C29 40 35 40 36 33 39 36 41 32 41 24Z"
        fill="#ffd577"
      />
      <path
        d="M14 66L62 54M66 66L18 54"
        stroke="#6b4526"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ----- the sky ----- */

function BethlehemStar() {
  return (
    <svg viewBox="0 0 120 200">
      <defs>
        <linearGradient id="sm-star" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff3cc" />
          <stop offset="1" stopColor="#f0c661" />
        </linearGradient>
      </defs>
      <path
        d="M60 32 64.5 55.5 82 38 64.5 60 60 64 55.5 60 38 38 55.5 55.500ZM60 88 64.5 64.5 82 82 64.5 60 60 56 55.5 60 38 82 55.5 64.500Z"
        fill="#e8b84a"
      />
      <path
        d="M60 0 66 50 114 60 66 70 60 160 54 70 6 60 54 50Z"
        fill="url(#sm-star)"
      />
      <circle cx="60" cy="60" r="8" fill="#fffbe9" />
    </svg>
  );
}

/* ----- the land ----- */

/* Bethlehem along the ridge: flat roofs, a few domes and small lit windows. */
function Town() {
  const windows = [
    [24, 74],
    [62, 58],
    [76, 76],
    [118, 70],
    [146, 46],
    [160, 64],
    [206, 72],
    [238, 58],
    [270, 78],
  ];
  return (
    <svg viewBox="0 0 300 100">
      <g fill="#4b7f69">
        <path d="M10 100V60H46V100ZM100 100V54H134V100ZM190 100V56H226V100ZM254 100V64H290V100Z" />
        <path d="M106 54A11 11 0 0 1 128 54Z" />
      </g>
      <g fill="#3d6d5a">
        <path d="M46 100V46H92V100ZM134 100V34H176V100ZM226 100V46H256V100Z" />
        <path d="M54 46A15 15 0 0 1 84 46ZM229 46A12 12 0 0 1 253 46Z" />
      </g>
      <path
        d="M8 58H48V62H8ZM44 44H94V48H44ZM98 52H136V56H98ZM132 32H178V36H132ZM188 54H228V58H188ZM224 44H258V48H224ZM252 62H292V66H252Z"
        fill="#639880"
      />
      {windows.map(([x, y], i) => (
        <path
          key={i}
          className="sb-lamp sm-window"
          d={`M${x} ${y! + 12}V${y! + 3}A3.5 3.5 0 0 1 ${x! + 7} ${y! + 3}V${y! + 12}Z`}
        />
      ))}
      <SnowPieces
        d={
          heap(8, 60, 40, 5) +
          heap(44, 46, 12, 5) +
          heap(82, 46, 12, 5) +
          "M54 46A15 15 0 0 1 84 46Q76 38 69 42 60 38 54 46Z" +
          heap(98, 54, 38, 5) +
          heap(132, 34, 46, 6) +
          heap(188, 56, 40, 5) +
          "M229 46A12 12 0 0 1 253 46Q247 39 241 43 234 39 229 46Z" +
          heap(252, 64, 40, 5)
        }
      />
    </svg>
  );
}

/* A date palm. Its fronds are drawn once each way from the crown. */
const fronds = [
  [-168, 74],
  [-142, 80],
  [-112, 70],
  [-78, 68],
  [-46, 78],
  [-16, 76],
  [18, 58],
  [162, 58],
] as const;
function Palm() {
  const [cx, cy] = [100, 92];
  const leaf = (deg: number, len: number) => {
    const a = (deg * Math.PI) / 180;
    const [ex, ey] = [
      cx + Math.cos(a) * len * 1.05,
      cy + Math.sin(a) * len * 0.72 + len * 0.42,
    ];
    const [mx, my] = [
      cx + Math.cos(a) * len * 0.62,
      cy + Math.sin(a) * len * 0.95 - 8,
    ];
    return { ex, ey, mx, my };
  };
  return (
    <svg viewBox="0 0 200 290">
      <path
        d="M94 92C98 150 92 220 78 288H104C112 220 112 150 106 92Z"
        fill="#8a6238"
      />
      <path
        d="M95 120L108 116M96 142L110 138M95 164L110 160M93 186L109 182M91 208L108 204M88 230L107 226M85 252L105 248M82 272L104 268"
        stroke="#6b4a2a"
        strokeWidth="3"
      />
      {fronds.map(([deg, len], i) => {
        const { ex, ey, mx, my } = leaf(deg, len);
        return (
          <path
            key={deg}
            d={`M${cx} ${cy}Q${n1(mx)} ${n1(my - 9)} ${n1(ex)} ${n1(ey)}Q${n1(mx + (cx - mx) * 0.1)} ${n1(my + 13)} ${cx} ${cy + 5}Z`}
            fill={i % 2 ? "#3a7a58" : "#2b6348"}
          />
        );
      })}
      <g fill="#b06a3a">
        <circle cx="94" cy="102" r="5" />
        <circle cx="103" cy="105" r="5" />
        <circle cx="110" cy="99" r="4.5" />
      </g>
      <SnowPieces
        d={fronds
          .filter(([deg]) => deg < 0)
          .map(([deg, len]) => {
            const { ex, ey, mx, my } = leaf(deg, len);
            const near = (t: number, lift: number) => {
              const u = 1 - t;
              return `${n1(u * u * cx + 2 * u * t * mx + t * t * ex)} ${n1(u * u * cy + 2 * u * t * (my - 9) + t * t * ey + lift)}`;
            };
            return `M${near(0.12, 1)}Q${near(0.45, -7)} ${near(0.86, 0)}Q${near(0.66, 7)} ${near(0.5, 3)}Q${near(0.32, 8)} ${near(0.12, 1)}Z`;
          })
          .join("")}
      />
    </svg>
  );
}

const farHill =
  "M0 60C150 30 330 40 500 74S720 110 800 110 940 104 1100 74 1420 26 1600 56V200H0Z";
const nearHill =
  "M0 104C170 88 380 98 560 112S1040 114 1180 106 1450 86 1600 102V200H0Z";
const track =
  "M0 150C160 132 380 130 560 128 640 126 960 126 1040 130 980 146 700 150 560 158 340 166 140 172 0 192Z";

function Land() {
  return (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sm-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c6653" />
          <stop offset="1" stopColor="#1d4d3f" />
        </linearGradient>
        <linearGradient id="sm-hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c7d58" />
          <stop offset="1" stopColor="#2c5a45" />
        </linearGradient>
        <linearGradient id="sm-snow-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7785a6" />
          <stop offset="1" stopColor="#5d6b8d" />
        </linearGradient>
        <linearGradient id="sm-snow-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4cfe6" />
          <stop offset=".6" stopColor="#9eabc8" />
          <stop offset="1" stopColor="#7c89a8" />
        </linearGradient>
      </defs>
      <path d={farHill} fill="url(#sm-hill-far)" />
      <path d={nearHill} fill="url(#sm-hill-near)" />
      <path d={track} fill="#c2a670" opacity=".7" />
      <path className="sb-snow sm-snow-far" d={farHill} />
      <path className="sb-snow sm-snow-near" d={nearHill} />
      <path className="sb-snow sm-snow-track" d={track} />
    </svg>
  );
}

/* Places a picture by its distance from the middle of the screen (in hundredths
   of its height), so the group keeps together on a narrower screen. */
function Place({
  x,
  y,
  w,
  flip = false,
  className = "",
  snow = true,
  children,
}: {
  x: number;
  y: number;
  w: number;
  flip?: boolean;
  className?: string;
  snow?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`sm-piece ${className}`}
      style={
        {
          left: `calc(50cqw + ${x}cqh)`,
          bottom: `${y}cqh`,
          width: `${w}cqh`,
        } as CSSProperties
      }
    >
      <div className={flip ? "sm-flip" : undefined}>
        <Lit snow={snow}>{children}</Lit>
      </div>
    </div>
  );
}

/** `children` hang along the top edge, either side of the star. */
export function StandbyManger({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span className="sm-beam" />
      <span className="sb-glow sm-beam sm-beam-night" />
      <span className="sm-star-halo" />
      <div className="sm-star">
        <BethlehemStar />
      </div>
      <Place className="sm-town" x={-76} y={13.4} w={30}>
        <Town />
      </Place>
      <Place className="sm-town" x={42} y={13.2} w={30} flip>
        <Town />
      </Place>
      <div className="sm-piece sm-land">
        <Lit>
          <Land />
        </Lit>
      </div>
      <Place className="sm-palm" x={-92} y={8.6} w={19}>
        <Palm />
      </Place>
      <Place className="sm-palm" x={68} y={8.6} w={21} flip>
        <Palm />
      </Place>
      <Place className="sm-palm" x={81} y={8} w={15}>
        <Palm />
      </Place>

      <span className="sb-halo-day sm-stable-halo" />
      <span className="sb-glow sm-stable-halo sm-stable-halo-night" />
      <Place className="sm-stable" x={-29} y={5} w={58}>
        <BigStable />
      </Place>
      <span className="sb-glow sm-manger-glow">
        <i />
      </span>
      <span className="sb-glow sm-manger-pool" />

      <Place className="sm-camel" x={-86} y={4.6} w={27} snow={false}>
        <Camel />
      </Place>
      <Place x={-61.5} y={4.4} w={11} snow={false}>
        <Standing
          dress={dresses.myrrh}
          hat={<Crown x={51} y={30} />}
          gift={censer}
        />
      </Place>
      <Place x={-51.5} y={3.8} w={11.2} snow={false}>
        <Standing dress={dresses.frankincense} hat={Turban} gift={jar} />
      </Place>
      <Place x={-41.5} y={3} w={12.6} snow={false}>
        <Kneeling
          dress={dresses.gold}
          hat={<Crown x={56} y={27} />}
          gift={goldChest}
        />
      </Place>

      <Place x={30} y={4} w={11.2} flip snow={false}>
        <Standing
          dress={dresses.shepherd}
          hat={headcloth("#efe2c2", "#d3c29a", 52, 38)}
          gift={crook}
        />
      </Place>
      <Place x={40.5} y={3.2} w={8.8} flip snow={false}>
        <Standing
          dress={dresses.boy}
          hat={headcloth("#8fa9b3", "#728c97", 52, 38)}
        />
      </Place>
      <Place className="sm-sheep" x={57} y={8} w={9} snow={false}>
        <Sheep grazing />
      </Place>
      <Place className="sm-sheep" x={69.5} y={8.6} w={8.4} flip snow={false}>
        <Sheep />
      </Place>
      <Place className="sm-sheep" x={49} y={2.6} w={11.5} snow={false}>
        <Sheep />
      </Place>
      <span className="sb-glow sm-fire-glow">
        <i />
      </span>
      <Place className="sm-fire" x={63} y={3} w={7.5} snow={false}>
        <Fire />
      </Place>
      <Place className="sm-sheep" x={74} y={1.6} w={12.2} snow={false}>
        <Sheep grazing />
      </Place>
    </>
  );
}
