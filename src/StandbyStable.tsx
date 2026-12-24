import "./standby-stable.css";
import { heap, snowEdge, SnowPieces } from "./StandbyPieces";

/* The nativity on the standby screen: the thatched stable with the holy family,
   the ox and the donkey, and the smaller animals about them.

   In the stable `sb-lamp` marks what gives light, so it is not dimmed after
   dark, `sm-near` what stands in that light, and `sb-snow` what is only there
   under snow. All have to be direct children of their svg. */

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
function Mary() {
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
function Joseph() {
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

function Manger() {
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

function Baby() {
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

function Halo({ cx, cy, r }: { cx: number; cy: number; r: number }) {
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

/* ----- the animals ----- */

/* A lamb lying down with its legs folded under it. It breathes, nods, flicks
   an ear and blinks (standby-stable.css). */
function Lamb() {
  return (
    <>
      <g fill="#54463c">
        <path d="M24 47Q24 43 32 43H46Q50 47 46 51H30Q24 51 24 47ZM60 46H80Q86 47 85 51H60Z" />
      </g>
      <g className="sb-lamb-body">
        <path
          d="M30 40C24 33 28 23 36 23 37 15 48 12 53 17 58 10 70 11 73 18 81 16 88 21 87 28 95 30 97 39 91 43 89 49 80 50 76 48 70 51 62 51 58 48 52 51 44 51 41 48 35 49 30 46 30 40Z"
          fill="#f7efdd"
        />
        <path
          d="M32 43Q42 45 48 40 56 46 64 41 74 45 80 39 88 41 92 34 95 40 91 43 89 49 80 50 76 48 70 51 62 51 58 48 52 51 44 51 41 48 35 49L32 43Z"
          fill="#d9cbad"
        />
        <path
          d="M41 29q4-5 8 0M56 25q4-5 8 0M71 28q4-5 8 0M48 37q4-5 8 0M64 35q4-5 8 0"
          fill="none"
          stroke="#d9cbad"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <g className="sb-lamb-head">
        <path
          className="sb-lamb-ear"
          d="M27 17C33 11 41 12 42 16 40 21 32 22 27 20Z"
          fill="#5d4d42"
        />
        <path
          d="M14 15C20 11 29 14 30 21 31 28 25 36 17 36 11 36 8 31 9 26 10 21 11 17 14 15Z"
          fill="#6f5d50"
        />
        <path
          d="M9 27C8 32 11 36 17 36 21 36 24 34 26.5 31 20 33 13 32 9 27Z"
          fill="#8a7667"
        />
        <path
          d="M15 15C13 10 18 6 22 8 25 4 32 7 31 12 34 15 31 20 28 18 25 20 21 19 20 16 18 18 15 17 15 15Z"
          fill="#f7efdd"
        />
        <ellipse
          className="sb-lamb-eye"
          cx="18"
          cy="24"
          rx="2"
          ry="2.5"
          fill="#140c07"
        />
        <circle cx="17.3" cy="23" r=".7" fill="#fff" />
        <path
          d="M10 28.500Q11 27.5 12.3 28.300M12 32Q14 33.5 16.5 32.5"
          fill="none"
          stroke="#3a2c23"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="19" cy="29" r="2.2" fill="#d9808a" opacity=".35" />
      </g>
    </>
  );
}

/* A cockerel, to stand on the wall outside. */
function Cockerel() {
  return (
    <g transform="translate(38 331)">
      <path
        d="M32 47V60M41 47V60M27 61H36M37 61H46"
        stroke="#c9a24f"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 36C8 38-2 24 4 8 8 16 12 14 11 5 18 10 28 20 30 32Z"
        fill="#5b9279"
      />
      <path
        d="M24 37C14 34 6 26 7 14 12 20 16 20 17 13 22 18 29 26 30 34Z"
        fill="#3a6b57"
      />
      <path
        d="M18 31C18 46 30 52 42 49 53 45 55 32 53 18 50 10 42 8 38 14 36 24 28 29 18 31Z"
        fill="#9a5a34"
      />
      <path
        d="M39 11C34 22 32 30 35 38 40 36 41 40 45 37 48 40 52 35 54 30 54 20 53 14 50 10 46 6 42 7 39 11Z"
        fill="#d9b06a"
      />
      <path d="M22 33C28 28 38 32 41 39 37 46 26 45 22 33Z" fill="#6f3d22" />
      <path
        d="M27 35Q32 41 38 40M25 33"
        fill="none"
        stroke="#9a5a34"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M53 9L61 13 53 16Z" fill="#c9a24f" />
      <circle cx="47" cy="11" r="7.5" fill="#d9b06a" />
      <path
        d="M40 7C37 0 42-1 44 3 44-3 49-3 50 3 53 0 56 3 53 8Z"
        fill="#a83a50"
      />
      <path d="M50 15C55 15 55 24 52 24 49 24 48 18 50 15Z" fill="#a83a50" />
      <circle cx="49.5" cy="10" r="1.5" fill="#1d130c" />
    </g>
  );
}

/* A white dove, facing left. */
function Dove({
  x,
  y,
  flip = false,
}: {
  x: number;
  y: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path
        d="M15 21V27M20 21V27"
        stroke="#c98a56"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M4 7L-1 9.500 4.500 11Z" fill="#c98a56" />
      <path
        d="M4 9C2 3 9 0 13 5 16 10 24 13 38 22 28 24 14 27 8 20 5 16 5 13 4 9Z"
        fill="#f7efdd"
      />
      <path d="M14 11C22 11 28 16 33 21 24 22 15 20 14 11Z" fill="#d3c6a8" />
      <circle cx="7.500" cy="6.500" r="1.3" fill="#1d130c" />
    </g>
  );
}

/* ----- the whole stable ----- */

export function Stable() {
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
      {/* a pair of doves on the beam */}
      <Dove x={356} y={160} flip />
      <Dove x={360} y={160} />
      <Halo cx={238} cy={296} r={29} />
      <Halo cx={404} cy={268} r={29} />
      <g className="sm-near">
        <Mary />
      </g>
      <g className="sm-near">
        <Joseph />
      </g>
      {/* a lamb in the straw, in front of the donkey */}
      <g className="sm-near">
        <svg x="424" y="389" width="80" height="41.6" viewBox="0 0 100 52">
          <Lamb />
        </svg>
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
      <Cockerel />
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

/* The star that twinkles over the ridge. */
export function StableStar() {
  return (
    <svg className="sb-stable-star" viewBox="0 0 40 40">
      <path
        d="M20 9 21.7 16.3 28 12 23.7 18.3 31 20 23.7 21.7 28 28 21.7 23.7 20 31 18.3 23.7 12 28 16.3 21.7 9 20 16.3 18.3 12 12 18.3 16.300Z"
        fill="#e2b452"
      />
      <path
        d="M20-3 22.5 17.5 40 20 22.5 22.5 20 45 17.5 22.5 0 20 17.5 17.500Z"
        fill="#fbe3a0"
      />
      <path
        d="M20-3 22.5 17.5 20 20ZM40 20 22.5 22.5 20 20ZM20 45 17.5 22.5 20 20ZM0 20 17.5 17.5 20 20Z"
        fill="#e2b452"
      />
      <circle cx="20" cy="20" r="2.6" fill="#fffbe9" />
    </svg>
  );
}
