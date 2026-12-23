import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties, FormEvent, Ref } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  FlaskConical,
  Gift,
  History,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Monitor,
  Music as MusicIcon,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import presentationStar from "./assets/presentation-christmas-star.png";
import presentationRecent from "./assets/presentation-recent.png";
import Snowfall from "./Snowfall";
import { CardSnow, NightBackdrop, sceneClass, StageNight } from "./DrawScene";
import { StandbyCollections } from "./StandbyCollections";
import { BrightnessControl } from "./BrightnessControl";
import { AnimationTrialPanel, useAnimationTrial } from "./AnimationTrial";
import { useAdminMusic } from "./Music";
import {
  hasTrack,
  performanceClock,
  performances,
  PerformanceStage,
  usePerformancePlayer,
} from "./Performance";
import {
  activeAwards,
  awardBand,
  awardRounds,
  bandPalette,
  beginDraw,
  cancelAward,
  DEFAULT_PRIZE,
  DRAW_SECONDS_STEP,
  exportCSV,
  finishDraw,
  randomIndex,
  groups,
  initialState,
  isAllGuestWeight,
  isDrawDuration,
  latestAward,
  latestRound,
  MAX_DRAW_SECONDS,
  MAX_GROUP_SIZE,
  drawDurationFor,
  setDrawDuration,
  MAX_PARTICIPANTS,
  MIN_DRAW_SECONDS,
  modes,
  numberLabel,
  PERFORMANCE_IDS,
  remaining,
  ribbonAwards,
  roundCount,
  setBandColors,
  setCounts,
  setGroupSize,
  setPerformance,
  setStandbyStyle,
  setDrawTheme,
  setBrightness,
  STORAGE_KEY,
} from "./domain";
import type {
  AllSplit,
  Award,
  BandColor,
  Color,
  DrawState,
  Mode,
  PerformanceId,
  StandbyStyle,
} from "./domain";
import { transact, useDrawState } from "./store";
import { useDrawShow, withOwnLength } from "./drawShow/useDrawShow";
import { ANIMATIONS, supportsDrawShow } from "./drawShow/engine";
import { animationForAward } from "./drawShow/sequence";
import { groupAnimationFor, useGroupShow } from "./drawShow/useGroupShow";

// Pick the draw animation once, with the draw, so every screen plays the same one.
// A group draw picks from the group animations.
function withAnimation(s: DrawState): DrawState {
  if (!s.pending) return s;
  const id = s.pending.award.id;
  const animation = s.pending.group
    ? groupAnimationFor(id)
    : animationForAward(id, ANIMATIONS.length);
  return withOwnLength({ ...s, pending: { ...s.pending, animation } });
}

type Page = "draw" | "participants" | "history";
// The standby screen: the one stage entry with no song.
const STANDBY_ID = PERFORMANCE_IDS.find((id) => !hasTrack(id))!;
const pageFromHash = (): Page =>
  window.location.hash === "#participants"
    ? "participants"
    : window.location.hash === "#history"
      ? "history"
      : "draw";
// round: every winner of the latest group, cancelled and drawn again together.
type Confirmation =
  | { type: "reset" }
  | { type: "cancel"; award: Award; redraw: boolean; round?: Award[] };
const dateTime = (date: string) =>
  new Intl.DateTimeFormat("th-TH", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
const bandStyle = (band: BandColor) =>
  ({
    "--band-color": bandPalette[band].hex,
    "--band-ink": bandPalette[band].ink,
  }) as CSSProperties;

function ChristmasStar({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m32 0 7.5 24.5L64 32l-24.5 7.5L32 64l-7.5-24.5L0 32l24.5-7.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
/* An evergreen sprig for the logo's top corners: a curved stem with needles drawn along it. */
const brandSprig = (() => {
  const stem = { x0: -4, y0: 4, cx: 26, cy: 8, x1: 52, y1: 34 };
  const at = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * stem.x0 + 2 * u * t * stem.cx + t * t * stem.x1,
      y: u * u * stem.y0 + 2 * u * t * stem.cy + t * t * stem.y1,
      dx: 2 * u * (stem.cx - stem.x0) + 2 * t * (stem.x1 - stem.cx),
      dy: 2 * u * (stem.cy - stem.y0) + 2 * t * (stem.y1 - stem.cy),
    };
  };
  const needles: string[] = [];
  for (let i = 1; i <= 15; i += 1) {
    const t = i / 16;
    const p = at(t);
    const len = Math.hypot(p.dx, p.dy);
    const [tx, ty] = [p.dx / len, p.dy / len];
    const size = 9 - t * 5;
    for (const side of [1, -1]) {
      // Needles sweep forward along the stem, out to each side.
      const nx = p.x + (tx * 0.55 - ty * side) * size;
      const ny = p.y + (ty * 0.55 + tx * side) * size;
      needles.push(
        `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}`,
      );
    }
  }
  return {
    stem: `M${stem.x0} ${stem.y0}Q${stem.cx} ${stem.cy} ${stem.x1} ${stem.y1}`,
    needles: needles.join(""),
  };
})();

/* The Admin sidebar logo, drawn straight onto the sidebar with no card behind it: the star of
   Bethlehem with an evergreen sprig to each side, the words under it, the year on a gold rule. */
function BrandLogo() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sprig = (
    <g>
      <path
        d={brandSprig.needles}
        stroke="#2f6e55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d={brandSprig.stem}
        stroke="#4f8a6b"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="40" cy="30" r="2.4" fill="#b84c4b" />
      <circle cx="44.5" cy="27.5" r="2.1" fill="#c95a55" />
    </g>
  );
  return (
    <svg
      className="brand-logo"
      viewBox="0 0 200 150"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e4ae" />
          <stop offset="1" stopColor="#d6ae66" />
        </linearGradient>
      </defs>
      <g transform="translate(94 18) scale(-0.8 0.8)">{sprig}</g>
      <g transform="translate(106 18) scale(0.8 0.8)">{sprig}</g>
      <g fill="#f3dfae">
        <circle cx="28" cy="70" r="0.9" opacity="0.45" />
        <circle cx="176" cy="62" r="1" opacity="0.5" />
        <path
          d="m168 86 1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z"
          opacity="0.4"
        />
      </g>
      <circle cx="100" cy="20" r="20" fill={`url(#${id}-glow)`} />
      <path
        d="M100 1 102.3 17.7 113 20 102.3 22.3 100 40 97.7 22.3 87 20 97.7 17.7Z"
        fill={`url(#${id}-gold)`}
      />
      <circle cx="100" cy="20" r="2" fill="#fff8e4" />
      <text
        x="74"
        y="74"
        textAnchor="middle"
        fill={`url(#${id}-gold)`}
        fontFamily="'Dancing Script', cursive"
        fontWeight="600"
        fontSize="25"
      >
        Happy
      </text>
      <text
        x="104"
        y="105"
        textAnchor="middle"
        fill={`url(#${id}-gold)`}
        fontFamily="'Dancing Script', cursive"
        fontWeight="600"
        fontSize="35"
      >
        Christmas
      </text>
      <text
        x="100"
        y="126"
        textAnchor="middle"
        fill="#f4ecd6"
        fontFamily="Manrope, sans-serif"
        fontWeight="700"
        fontSize="9"
        textLength="156"
        lengthAdjust="spacing"
      >
        THONBURI BAPTIST CHURCH
      </text>
      <path
        d="M50 141.5H82M118 141.5H150"
        stroke="#d8bc83"
        strokeOpacity="0.5"
        strokeWidth="0.8"
      />
      <text
        x="100"
        y="144.6"
        textAnchor="middle"
        fill="#d8bc83"
        fontFamily="Manrope, sans-serif"
        fontWeight="700"
        fontSize="9"
        letterSpacing="3"
      >
        2026
      </text>
    </svg>
  );
}

/* The logo's narrow-sidebar form: the star over a holly sprig. */
function BrandMark() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 40 46"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e4ae" />
          <stop offset="1" stopColor="#d6ae66" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="18" r="12" fill={`url(#${id}-glow)`} />
      <path
        d="M20 5 21.4 16.6 28 18 21.4 19.4 20 31 18.6 19.4 12 18 18.6 16.6Z"
        fill={`url(#${id}-gold)`}
      />
      <path
        d="M19 37C15 34 11 35 8.5 37.5 12 39.5 16 39.5 19 37Z"
        fill="#3a7a5c"
      />
      <path
        d="M21 37C25 34 29 35 31.5 37.5 28 39.5 24 39.5 21 37Z"
        fill="#2f6b50"
      />
      <circle cx="18.6" cy="38.4" r="1.8" fill="#c0504d" />
      <circle cx="21.6" cy="38.6" r="1.6" fill="#b84c4b" />
    </svg>
  );
}

/* A hanging glass bauble: a ruby one with gold bands, or a ribbed gold one with a ruby band.
   Gradient ids come from useId, so the Admin preview and the stage never share them. */
function Bauble({ variant }: { variant: "ruby" | "gold" }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ruby = variant === "ruby";
  return (
    <svg viewBox="0 0 100 118" fill="none">
      <defs>
        <radialGradient id={`${id}b`} cx="0.36" cy="0.32" r="0.75">
          {ruby ? (
            <>
              <stop offset="0" stopColor="#f29a9b" />
              <stop offset="0.32" stopColor="#c94858" />
              <stop offset="0.72" stopColor="#8c283d" />
              <stop offset="1" stopColor="#521727" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#fdf2d0" />
              <stop offset="0.3" stopColor="#ebc670" />
              <stop offset="0.7" stopColor="#b5893a" />
              <stop offset="1" stopColor="#664a1b" />
            </>
          )}
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8e8b8" />
          <stop offset="0.45" stopColor="#e0bb64" />
          <stop offset="1" stopColor="#987234" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx="50" cy="68" r="46" />
        </clipPath>
      </defs>
      <circle cx="50" cy="6" r="4" stroke={`url(#${id}g)`} strokeWidth="2" />
      <rect
        x="40"
        y="10"
        width="20"
        height="13"
        rx="2.5"
        fill={`url(#${id}g)`}
      />
      <path
        d="M43 12v9M47 12v9M51 12v9M55 12v9"
        stroke="#8a6527"
        strokeOpacity="0.45"
      />
      <circle cx="50" cy="68" r="46" fill={`url(#${id}b)`} />
      <g clipPath={`url(#${id}c)`}>
        {ruby ? (
          <>
            <path
              d="M0 58Q50 72 100 58"
              stroke={`url(#${id}g)`}
              strokeWidth="3"
            />
            <path
              d="M0 80Q50 94 100 80"
              stroke={`url(#${id}g)`}
              strokeWidth="3"
            />
            <path
              d="M2 69Q50 83 98 69"
              stroke="#f0d28c"
              strokeOpacity="0.9"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="0.1 7.4"
            />
            <g
              stroke="#fff"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M50 92v16M43 96l14 8M43 104l14-8" />
            </g>
          </>
        ) : (
          <>
            <g stroke="#fff8e0" strokeOpacity="0.28" strokeWidth="1.2">
              <ellipse cx="50" cy="68" rx="14" ry="46" />
              <ellipse cx="50" cy="68" rx="30" ry="46" />
              <ellipse cx="50" cy="68" rx="42" ry="46" />
            </g>
            <path d="M0 72Q50 88 100 72" stroke="#b03f55" strokeWidth="10" />
            <path
              d="M0 66Q50 82 100 66M0 78Q50 94 100 78"
              stroke="#f3e6c4"
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
          </>
        )}
      </g>
      <circle
        cx="50"
        cy="68"
        r="45.3"
        stroke="#fff"
        strokeOpacity="0.18"
        strokeWidth="1.4"
      />
      <ellipse
        cx="33"
        cy="46"
        rx="14"
        ry="8"
        transform="rotate(-38 33 46)"
        fill={`url(#${id}h)`}
      />
      <circle cx="44" cy="35" r="2.2" fill="#fff" fillOpacity="0.55" />
      <g className="bauble-snow">
        {ruby ? (
          <>
            <path
              className="bauble-snow-shade"
              d="M10 47C9 37 18 27 28 24C34 17 44 16 50 18C58 15 68 19 72 24C80 25 88 33 88 42Q84 34 76 31Q72 38 69 31Q60 25 50 26Q40 25 30 30Q26 36 22 34Q15 39 12 49Q10 49 10 47Z"
              transform="translate(0 1.6)"
            />
            <path d="M10 47C9 37 18 27 28 24C34 17 44 16 50 18C58 15 68 19 72 24C80 25 88 33 88 42Q84 34 76 31Q72 38 69 31Q60 25 50 26Q40 25 30 30Q26 36 22 34Q15 39 12 49Q10 49 10 47Z" />
            <path d="M39 11Q39.5 7 44 7.5Q50 5.5 56 7Q61 7.5 61 11Q58 12.5 55 11.5Q50 13 45 11.5Q41 13 39 11Z" />
          </>
        ) : (
          <>
            <path
              className="bauble-snow-shade"
              d="M20 34C24 26 34 20 44 20C52 16 62 17 70 22C80 22 90 30 93 44C94 50 90 52 88 48Q86 40 80 36Q70 30 60 28Q50 27 42 29Q36 30 32 31Q30 40 27 39Q25 34 22 36Q19 38 20 34Z"
              transform="translate(0 1.6)"
            />
            <path d="M20 34C24 26 34 20 44 20C52 16 62 17 70 22C80 22 90 30 93 44C94 50 90 52 88 48Q86 40 80 36Q70 30 60 28Q50 27 42 29Q36 30 32 31Q30 40 27 39Q25 34 22 36Q19 38 20 34Z" />
            <path d="M48 11Q50 7 55 7.5Q60 7 61.5 11Q61 13 58 12Q53 13 48 11Z" />
          </>
        )}
      </g>
      <path
        className="bauble-glint"
        d="M30 30l1.6 6.4L38 38l-6.4 1.6L30 46l-1.6-6.4L22 38l6.4-1.6Z"
        fill="#fff"
      />
    </svg>
  );
}
function FestiveArt() {
  return (
    <div className="festive-art" aria-hidden="true">
      <div className="bauble bauble-one">
        <Bauble variant="ruby" />
      </div>
      <div className="bauble bauble-two">
        <Bauble variant="gold" />
      </div>
      <ChristmasStar className="art-star star-one" />
      <ChristmasStar className="art-star star-two" />
      <ChristmasStar className="art-star star-three" />
      <div className="art-snow snow-one">✧</div>
      <div className="art-snow snow-two">✧</div>
      <div className="pine-branch">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
function download(content: string, name: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function PoolCard({ color, state }: { color: Color; state: DrawState }) {
  const left = remaining(state)[color];
  const total = state.counts[color];
  const band = state.bandColors[color];
  return (
    <div className="pool-card" style={bandStyle(band)}>
      <div className="pool-icon">
        <Users size={18} />
      </div>
      <div className="pool-heading">
        <strong>{groups[color].en}</strong>
        <span>{groups[color].name}</span>
      </div>
      <div className="pool-numbers">
        <strong>{left.toLocaleString()}</strong>
        <span>/ {total.toLocaleString()}</span>
      </div>
      <div className="pool-meter">
        <span style={{ width: `${total ? (left / total) * 100 : 0}%` }} />
      </div>
      <div className="pool-caption">
        <span>
          <i className="color-dot" />
          Wristband {bandPalette[band].label}
        </span>
        <span>สิทธิ์คงเหลือ</span>
      </div>
    </div>
  );
}
// The stage's still decoration. One constant, so React skips it when the stage redraws:
// the rolling numbers change every 75 ms all through a draw.
const STAGE_DECOR = (
  <>
    <StageNight />
    <Snowfall contained />
    <FestiveArt />
  </>
);
function DrawDisplay({
  state,
  presentation = false,
  trialName,
}: {
  state: DrawState;
  presentation?: boolean;
  /** Set while the Admin tries out an animation: the stage is labelled with it, so
      its made-up winners are never taken for real ones. */
  trialName?: string;
}) {
  const winner = latestAward(state);
  const { show, fxRef, cardRef, canvasRef } = useDrawShow(state, true);
  const group = useGroupShow(state);
  const [rolling, setRolling] = useState({ color: "red" as Color, number: 1 });
  const [rollingGroup, setRollingGroup] = useState<number[]>([]);
  const spinning = Boolean(state.pending);
  useEffect(() => {
    if (!state.pending) return;
    const mode = state.pending.award.mode;
    const colors: Color[] =
      mode === "members"
        ? ["red"]
        : mode === "guests"
          ? ["blue"]
          : (["red", "blue"] as Color[]).filter((c) => state.counts[c] > 0);
    const roll = () => {
      const color = colors[Math.floor(Math.random() * colors.length)] ?? "red";
      return {
        color,
        number:
          1 + Math.floor(Math.random() * Math.max(1, state.counts[color])),
      };
    };
    const size = state.pending.group?.length ?? 0;
    const tick = () => {
      setRolling(roll());
      if (size)
        setRollingGroup(Array.from({ length: size }, () => roll().number));
    };
    tick();
    const timer = window.setInterval(tick, 75);
    return () => window.clearInterval(timer);
  }, [state.pending, state.counts]);
  // Admin preview and Presentation play the same draw show until it ends in the band colour.
  const showing =
    show && (show.phase !== "done" || state.pending?.award.id === show.award.id)
      ? show
      : null;
  const animating = showing?.phase === "draw";
  const revealed =
    !!showing && showing.phase !== "wait" && showing.phase !== "draw";
  const drawing = (spinning && !revealed) || animating;
  const result = revealed ? showing.award : spinning ? rolling : winner;
  const resultBand = revealed
    ? awardBand(showing.award)
    : !spinning && winner
      ? awardBand(winner)
      : state.bandColors[rolling.color];
  const showNumberColor = revealed
    ? showing.phase === "done"
    : !spinning && !!winner;
  // The draw hands over a bare number, which zooms to the centre and glows on its own;
  // the colour effect then forms the card around it.
  const bare = revealed && !showNumberColor;
  const announced = revealed
    ? showing.phase === "done"
      ? showing.award
      : null
    : !spinning
      ? winner
      : null;

  // A group draw: its own show, ending in a row of cards. The latest round stays on
  // the stage as that row until the next draw.
  const round = latestRound(state);
  const groupShowing =
    group.show &&
    (group.show.phase !== "done" ||
      state.pending?.award.id === group.show.awards[0].id)
      ? group.show
      : null;
  const groupMode = state.pending
    ? !!state.pending.group
    : !!groupShowing || round.length > 1;
  const groupAnimating = groupShowing?.phase === "draw";
  const groupRevealed =
    !!groupShowing &&
    groupShowing.phase !== "wait" &&
    groupShowing.phase !== "draw";
  const groupDrawing = (spinning && !groupRevealed) || groupAnimating;
  // What the row shows: the show's winners, rolling numbers, or the latest round.
  const groupRow: { key: string; number: number; band?: BandColor }[] =
    groupRevealed
      ? groupShowing.awards.map((a) => ({
          key: a.id,
          number: a.number,
          band: groupShowing.phase === "done" ? awardBand(a) : undefined,
        }))
      : spinning
        ? (state.pending?.group ?? []).map((a, i) => ({
            key: a.id,
            number: rollingGroup[i] ?? a.number,
          }))
        : round.map((a) => ({
            key: a.id,
            number: a.number,
            band: awardBand(a),
          }));
  const groupBare = groupRevealed && groupShowing.phase !== "done";
  const groupAnnounced = groupRevealed
    ? groupShowing.phase === "done"
      ? groupShowing.awards
      : null
    : !spinning
      ? round
      : null;
  const digits = Math.max(
    3,
    ...groupRow.map((r) => numberLabel(r.number).length),
  );
  const groupSize = Math.max(1, groupRow.length);
  // Up to 3 cards stand on one line; 4 and 5 take two (2 + 2, 3 + 2), set larger.
  const perLine = groupSize > 3 ? Math.ceil(groupSize / 2) : groupSize;
  // The Admin preview can be wider than 16:9, so its cards are also held to its height.
  const groupHeightCap = presentation
    ? ""
    : `, ${perLine < groupSize ? 15 : 26}cqh`;
  const groupFontSize = `calc(min(${perLine < groupSize ? 12 : 16}cqi, ${(88 / (perLine * (digits * 0.62 + 0.72) + (perLine - 1) * 0.3)).toFixed(3)}cqi${groupHeightCap}))`;
  if (groupMode) {
    return (
      <div
        className={`draw-display ${presentation ? "presentation-display" : "admin-preview"} ${groupDrawing ? "is-spinning" : ""} ${groupAnimating ? "is-animating" : ""} ${groupRow.length ? "has-result" : ""} ${sceneClass(state)}`}
      >
        <div className="display-grain" />
        {STAGE_DECOR}
        <div ref={fxRef} className="draw-fx" aria-hidden="true" />
        <div ref={group.fxRef} className="group-fx" aria-hidden="true" />
        <canvas ref={canvasRef} className="draw-confetti" aria-hidden="true" />
        <canvas
          ref={group.canvasRef}
          className="draw-confetti"
          aria-hidden="true"
        />
        <div className="display-topline">
          {groupDrawing && (
            <span className="live-label">
              <i />
              SHARING A LITTLE CHRISTMAS JOY
            </span>
          )}
          <span className={`round-label ${trialName ? "is-trial" : ""}`}>
            {trialName
              ? `ทดลอง · ${trialName}`
              : groupDrawing
                ? "กำลังสุ่ม"
                : `รอบที่ ${roundCount(state)}`}
          </span>
        </div>
        <div className="display-center" aria-busy={groupDrawing}>
          {groupAnimating ? null : (
            <>
              <div
                ref={group.rowRef}
                className="group-row"
                style={{ "--group-fs": groupFontSize } as CSSProperties}
              >
                {groupRow.map((r, i) => (
                  <Fragment key={r.key}>
                    {i === perLine && <i className="group-break" />}
                    <div
                      className={`result-card group-card ${groupBare ? "is-bare" : ""}`}
                    >
                      <div
                        className={`winning-number award-number ${groupBare ? "is-bare" : ""}`}
                        data-testid="winning-number"
                        data-band={r.band}
                        style={r.band ? bandStyle(r.band) : undefined}
                      >
                        {numberLabel(r.number)}
                      </div>
                      {r.band && <CardSnow seed={r.key} />}
                    </div>
                  </Fragment>
                ))}
              </div>
            </>
          )}
        </div>
        <span className="sr-only" role="status">
          {trialName
            ? `ทดลองแอนิเมชัน ${trialName}`
            : groupAnnounced?.length
              ? `ผู้ได้รับรางวัล ${groupAnnounced
                  .map(
                    (a) =>
                      `${groups[a.color].name} ${bandPalette[awardBand(a)].label} หมายเลข ${a.number}`,
                  )
                  .join(", ")} ได้รับ ${groupAnnounced[0].prize}`
              : "กำลังจับรางวัล"}
        </span>
      </div>
    );
  }
  return (
    <div
      className={`draw-display ${presentation ? "presentation-display" : "admin-preview"} ${drawing ? "is-spinning" : ""} ${animating ? "is-animating" : ""} ${result ? "has-result" : ""} ${sceneClass(state)}`}
    >
      <div className="display-grain" />
      {STAGE_DECOR}
      <div ref={fxRef} className="draw-fx" aria-hidden="true" />
      <div ref={group.fxRef} className="group-fx" aria-hidden="true" />
      <canvas ref={canvasRef} className="draw-confetti" aria-hidden="true" />
      <canvas
        ref={group.canvasRef}
        className="draw-confetti"
        aria-hidden="true"
      />
      <div className="display-topline">
        {(drawing || !winner) && (
          <span className="live-label">
            <i />
            {drawing ? "SHARING A LITTLE CHRISTMAS JOY" : "LET THE JOY BEGIN"}
          </span>
        )}
        <span className={`round-label ${trialName ? "is-trial" : ""}`}>
          {trialName
            ? `ทดลอง · ${trialName}`
            : drawing
              ? "กำลังสุ่ม"
              : `รอบที่ ${roundCount(state) + (winner ? 0 : 1)}`}
        </span>
      </div>
      {animating && (
        <span className="winner-eyebrow draw-ask">
          ใครจะเป็นผู้ได้รับรางวัลคนต่อไป?
        </span>
      )}
      <div className="display-center" aria-busy={drawing}>
        {animating ? null : result ? (
          <>
            {drawing && (
              <span className="winner-eyebrow">ใครจะเป็นผู้ได้รับรางวัลคนต่อไป?</span>
            )}
            <div
              ref={cardRef}
              className={`result-card ${revealed ? "is-new" : ""} ${bare ? "is-bare" : ""}`}
              style={
                {
                  "--digit-scale": Math.min(
                    1,
                    3 / String(result.number).length,
                  ),
                } as CSSProperties
              }
            >
              <div
                className={`winning-number award-number ${bare ? "is-bare" : ""}`}
                data-testid="winning-number"
                data-band={showNumberColor ? resultBand : undefined}
                style={showNumberColor ? bandStyle(resultBand) : undefined}
              >
                {numberLabel(result.number)}
              </div>
              {announced && <CardSnow seed={announced.id} />}
            </div>
          </>
        ) : (
          <>
            <p className="waiting-quote">
              <span>A season of giving.</span> <span>A moment of joy.</span>
            </p>
            <div className="tiny-stars">
              ✧ <span>✦</span> ✧
            </div>
          </>
        )}
      </div>
      <span className="sr-only" role="status">
        {trialName
          ? `ทดลองแอนิเมชัน ${trialName}`
          : announced
            ? `ผู้ได้รับรางวัล ${groups[announced.color].name} ${bandPalette[awardBand(announced)].label} หมายเลข ${announced.number} ได้รับ ${announced.prize}`
            : drawing || revealed
              ? "กำลังจับรางวัล"
              : "พร้อมเริ่มจับรางวัล"}
      </span>
    </div>
  );
}
function RecentAwards({
  state,
  strip = false,
}: {
  state: DrawState;
  /** Presentation: one row under the stage of the five awards before the one on the
      stage, newest on the left; the fifth is half in shadow when more follow. */
  strip?: boolean;
}) {
  const ribbon = ribbonAwards(state);
  // Each award's round: the winners of one group draw share theirs.
  const roundOf = new Map<string, number>();
  let rounds = 0;
  let lastGroup: string | undefined;
  // The Admin list shows one entry per round, newest first: a group draw's winners
  // sit together under their round, in the order they were drawn.
  const roundGroups: { round: number; awards: Award[] }[] = [];
  for (const award of activeAwards(state)) {
    if (!award.groupId || award.groupId !== lastGroup) {
      rounds += 1;
      roundGroups.push({ round: rounds, awards: [] });
    }
    lastGroup = award.groupId;
    roundOf.set(award.id, rounds);
    roundGroups[roundGroups.length - 1].awards.push(award);
  }
  roundGroups.reverse();
  const chip = (award: Award) => {
    const band = awardBand(award);
    return (
      <span
        key={award.id}
        className="presentation-history-number award-number"
        style={bandStyle(band)}
        data-band={band}
      >
        <span className="sr-only">{bandPalette[band].label} </span>
        {numberLabel(award.number)}
      </span>
    );
  };
  if (!strip) {
    return (
      <aside
        className="presentation-history"
        aria-labelledby="recent-awards-title"
      >
        <div className="presentation-history-head">
          <h2 id="recent-awards-title">
            <img
              className="presentation-recent-icon"
              src={presentationRecent}
              alt=""
              width={20}
              height={20}
            />
            รางวัลที่ประกาศแล้ว
          </h2>
        </div>
        {roundGroups.length ? (
          <ol
            className="presentation-history-list"
            tabIndex={0}
            aria-label="รางวัลที่ประกาศแล้ว ล่าสุดก่อน"
          >
            {roundGroups.map(({ round: n, awards: group }) =>
              group.length > 1 ? (
                <li key={group[0].id} className="history-group">
                  <span className="presentation-history-round">
                    รอบที่ {n}
                    <span className="history-group-count">
                      {group.length} ใบ
                    </span>
                  </span>
                  <span className="history-group-numbers">
                    {group.map(chip)}
                  </span>
                </li>
              ) : (
                <li key={group[0].id}>
                  <span className="presentation-history-round">รอบที่ {n}</span>
                  {chip(group[0])}
                </li>
              ),
            )}
          </ol>
        ) : (
          <p>ยังไม่มีรางวัลที่ประกาศ</p>
        )}
      </aside>
    );
  }
  // The Presentation ribbon: numbers only, newest on the left; the round is still read
  // out to screen readers.
  const shown = ribbon.awards;
  return (
    <aside
      className="presentation-history winners-strip"
      aria-labelledby="recent-awards-title"
    >
      <div className="presentation-history-head">
        <h2 id="recent-awards-title">
          <img
            className="presentation-recent-icon"
            src={presentationRecent}
            alt=""
            width={20}
            height={20}
          />
          รางวัลที่ประกาศแล้ว
        </h2>
      </div>
      {shown.length ? (
        <ol
          className="presentation-history-list"
          aria-label="รางวัลก่อนหน้า ล่าสุดก่อน"
        >
          {shown.map((award, index) => (
            <li
              key={award.id}
              className={
                ribbon.more && index === shown.length - 1
                  ? "is-more"
                  : undefined
              }
            >
              <span className="presentation-history-round sr-only">
                รอบที่ {roundOf.get(award.id)}
              </span>
              {chip(award)}
            </li>
          ))}
        </ol>
      ) : (
        <p>
          {activeAwards(state).length
            ? "ยังไม่มีรางวัลก่อนหน้า"
            : "ยังไม่มีรางวัลที่ประกาศ"}
        </p>
      )}
    </aside>
  );
}

function Participants({
  state,
  run,
  onReset,
  firstCountInput,
  compact = false,
}: {
  state: DrawState;
  run: (fn: () => Promise<void>, message?: string) => Promise<void>;
  onReset: () => void;
  firstCountInput: Ref<HTMLInputElement>;
  compact?: boolean;
}) {
  const { red: redCount, blue: blueCount } = state.counts;
  const { red: redBand, blue: blueBand } = state.bandColors;
  const [counts, setDraftCounts] = useState({
    red: String(redCount),
    blue: String(blueCount),
  });
  const [bands, setDraftBands] = useState({ red: redBand, blue: blueBand });
  useEffect(() => {
    setDraftCounts({ red: String(redCount), blue: String(blueCount) });
  }, [redCount, blueCount]);
  useEffect(() => {
    setDraftBands({ red: redBand, blue: blueBand });
  }, [redBand, blueBand]);
  // Both groups at 0 is not an event: saving waits for at least one person.
  const [zeroError, setZeroError] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (
      /^\d+$/.test(counts.red) &&
      /^\d+$/.test(counts.blue) &&
      Number(counts.red) + Number(counts.blue) === 0
    ) {
      setZeroError(true);
      form.current?.querySelector<HTMLInputElement>("input")?.focus();
      return;
    }
    void run(async () => {
      if (!/^\d+$/.test(counts.red) || !/^\d+$/.test(counts.blue))
        throw new Error("กรุณาระบุจำนวนเต็มตั้งแต่ 0 ขึ้นไปทั้งสองกลุ่ม");
      await transact((s) =>
        setCounts(setBandColors(s, bands), {
          red: Number(counts.red),
          blue: Number(counts.blue),
        }),
      );
    }, "บันทึกจำนวนผู้เข้าร่วมและสีเรียบร้อยแล้ว");
  };
  return (
    <section className="participants-card" id="participant-settings">
      <div className="section-heading">
        <div>
          <span className="eyebrow">THE MORE, THE MERRIER</span>
          <h2>
            จัดการผู้เข้าร่วม <Users size={18} />
          </h2>
        </div>
        <button
          className="button button-sm reset-button"
          type="button"
          onClick={onReset}
        >
          <RotateCcw size={14} />
          เริ่มใหม่ทั้งหมด
        </button>
      </div>
      <form onSubmit={save} ref={form}>
        <div className="participant-inputs">
          {(["red", "blue"] as const).map((color) => (
            <div
              className="participant-field"
              key={color}
              style={bandStyle(bands[color])}
            >
              <label className="participant-group" htmlFor={`count-${color}`}>
                <i className="color-dot" />
                {groups[color].name}
                <small>{groups[color].en}</small>
              </label>
              <div className="participant-controls">
                <div
                  className={`number-input-wrap${zeroError ? " is-invalid" : ""}`}
                >
                  <input
                    id={`count-${color}`}
                    aria-invalid={zeroError || undefined}
                    aria-describedby={
                      zeroError ? "participant-zero-error" : undefined
                    }
                    ref={color === "red" ? firstCountInput : undefined}
                    aria-label={`จำนวน${groups[color].name}`}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max={MAX_PARTICIPANTS}
                    step="1"
                    required
                    value={counts[color]}
                    onChange={(e) => {
                      setZeroError(false);
                      setDraftCounts({ ...counts, [color]: e.target.value });
                    }}
                    // A 0 clears on focus, so the count can be typed straight
                    // in; left empty, it goes back to 0.
                    onFocus={() =>
                      setDraftCounts((c) =>
                        /^0+$/.test(c[color]) ? { ...c, [color]: "" } : c,
                      )
                    }
                    onBlur={() =>
                      setDraftCounts((c) =>
                        c[color].trim() === "" ? { ...c, [color]: "0" } : c,
                      )
                    }
                  />
                  <span>คน</span>
                </div>
                <div className="participant-band">
                  <span
                    className="participant-color-preview"
                    aria-hidden="true"
                    title="ตัวอย่างสีบนจอประกาศ"
                  >
                    <span className="award-number">001</span>
                  </span>
                  <select
                    aria-label={`สี Wristband ${groups[color].name}`}
                    value={bands[color]}
                    onChange={(e) =>
                      setDraftBands({
                        ...bands,
                        [color]: e.target.value as BandColor,
                      })
                    }
                  >
                    {Object.entries(bandPalette).map(([key, band]) => (
                      <option value={key} key={key}>
                        {band.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <small>
                หมายเลข{" "}
                {Number(counts[color]) > 0
                  ? `001 – ${numberLabel(Number(counts[color]))}`
                  : "เริ่มจาก 001"}
              </small>
            </div>
          ))}
        </div>
        {zeroError && (
          <p
            className="participant-error"
            id="participant-zero-error"
            role="alert"
          >
            ใส่จำนวนผู้เข้าร่วมอย่างน้อย 1 คน ในกลุ่มใดกลุ่มหนึ่ง
          </p>
        )}
        <div className="participants-footer">
          <span>
            <ShieldCheck size={15} />
            แต่ละกลุ่มเริ่มที่ 001 · สีใหม่ใช้กับรอบถัดไป
          </span>
          <button className="button button-green button-sm" type="submit">
            <Check size={15} />
            บันทึกจำนวนและสี
          </button>
        </div>
      </form>
      {!compact && (
        <div className="participant-guide">
          <CircleHelp size={19} />
          <div>
            <strong>เพิ่มผู้ร่วมงานระหว่างงานได้เลย</strong>
            <p>
              ใส่จำนวนรวมใหม่ของแต่ละกลุ่ม เช่น จาก 50 เป็น 60 ระบบจะเพิ่มหมายเลข 051–060
              ให้อัตโนมัติ ผู้ได้รับรางวัลแล้วจะไม่กลับเข้ากลุ่มสุ่ม
              และลดจำนวนได้เฉพาะเมื่อไม่กระทบหมายเลขที่ได้รับรางวัล
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
const historyFilters = [
  ["all", "ทั้งหมด"],
  ["red", "Members"],
  ["blue", "Guests"],
  ["voided", "ยกเลิกแล้ว"],
] as const;
function AwardHistory({
  state,
  onCancel,
  onExport,
}: {
  state: DrawState;
  onCancel: (award: Award) => void;
  onExport: () => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] =
    useState<(typeof historyFilters)[number][0]>("all");
  const left = remaining(state);
  const winners = activeAwards(state);
  const query = search.trim().toLowerCase();
  const matches = (a: Award) =>
    (filter === "all" ||
      filter === a.color ||
      (filter === "voided" && !!a.voidedAt)) &&
    `${a.number} ${numberLabel(a.number)} ${groups[a.color].name} ${groups[a.color].en} ${a.prize}`
      .toLowerCase()
      .includes(query);
  // Newest round first; a group's winners stay together, in the order they were drawn.
  const rounds = awardRounds(state)
    .reverse()
    .map((r) => ({ ...r, size: r.awards.length, awards: r.awards.filter(matches) }))
    .filter((r) => r.awards.length);
  const shown = rounds.reduce((sum, r) => sum + r.awards.length, 0);
  return (
    <div className="history-page">
      <header className="history-head">
        <h2>ประวัติผู้ได้รับรางวัล</h2>
        <button
          className="button button-quiet"
          disabled={!state.awards.length}
          onClick={onExport}
        >
          <ArrowDownToLine size={16} />
          Export CSV
        </button>
      </header>
      <dl className="history-summary">
        <div className="history-total">
          <dt>ผู้ได้รับรางวัล</dt>
          <dd>{winners.length.toLocaleString()}</dd>
          <dd>
            {roundCount(state).toLocaleString()} รอบ · เหลือ{" "}
            {(left.red + left.blue).toLocaleString()} สิทธิ์
          </dd>
        </div>
        {(["red", "blue"] as const).map((color) => (
          <div key={color}>
            <dt>
              <span
                className="history-swatch"
                style={bandStyle(state.bandColors[color])}
              />
              {groups[color].en}
            </dt>
            <dd>
              {winners.filter((a) => a.color === color).length.toLocaleString()}
            </dd>
            <dd>เหลือ {left[color].toLocaleString()} สิทธิ์</dd>
          </div>
        ))}
        <div>
          <dt>ผลที่ยกเลิก</dt>
          <dd>{(state.awards.length - winners.length).toLocaleString()}</dd>
          <dd>คืนสิทธิ์ให้แล้ว</dd>
        </div>
      </dl>
      <section className="card history-card" aria-label="รายการรางวัล">
        <div className="history-filters">
          <label className="search-input">
            <Search size={17} />
            <input
              type="search"
              aria-label="ค้นหาประวัติ"
              placeholder="ค้นหาหมายเลขหรือรางวัล"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="history-tabs" role="group" aria-label="กรองประวัติ">
            {historyFilters.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="history-shown" role="status">
            {state.awards.length > 0 && `${shown.toLocaleString()} รายการ`}
          </span>
        </div>
        {rounds.length ? (
          <table className="history-table">
            <thead>
              <tr>
                <th>รอบ</th>
                <th>หมายเลข</th>
                <th>กลุ่ม</th>
                <th>ของรางวัล</th>
                <th>
                  <span className="sr-only">จัดการ</span>
                </th>
              </tr>
            </thead>
            {rounds.map((r) => (
              <tbody key={r.id}>
                {r.awards.map((a, i) => (
                  <tr key={a.id} className={a.voidedAt ? "voided-row" : ""}>
                    {i === 0 && (
                      <th
                        scope="rowgroup"
                        rowSpan={r.awards.length}
                        className="history-round"
                      >
                        <strong>
                          {r.round === null ? "ไม่นับรอบ" : `รอบที่ ${r.round}`}
                        </strong>
                        <time dateTime={a.drawnAt}>{dateTime(a.drawnAt)}</time>
                        {r.size > 1 && <span>จับพร้อมกัน {r.size} รางวัล</span>}
                      </th>
                    )}
                    <td>
                      <span
                        className="history-number award-number"
                        style={bandStyle(awardBand(a))}
                      >
                        {numberLabel(a.number)}
                      </span>
                    </td>
                    <td className="history-group-name">
                      <strong>{groups[a.color].en}</strong>
                      <small>{bandPalette[awardBand(a)].label}</small>
                    </td>
                    <td className="history-prize">{a.prize}</td>
                    <td className="history-action">
                      {a.voidedAt ? (
                        <span className="history-voided">
                          ยกเลิกแล้ว
                          <time dateTime={a.voidedAt}>
                            {dateTime(a.voidedAt)}
                          </time>
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="history-cancel"
                          disabled={!!state.pending}
                          onClick={() => onCancel(a)}
                          aria-label={`ยกเลิกผล ${groups[a.color].en} ${numberLabel(a.number)}`}
                        >
                          <RotateCcw size={14} />
                          ยกเลิกผล
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        ) : (
          <div className="empty-history">
            <Gift size={28} strokeWidth={1.3} />
            <strong>
              {state.awards.length ? "ไม่พบประวัติที่ค้นหา" : "ยังไม่มีผู้ได้รับรางวัล"}
            </strong>
            <p>
              {state.awards.length
                ? "ลองเปลี่ยนคำค้นหาหรือเลือกกลุ่มอื่น"
                : "เมื่อจับรางวัล หมายเลขจะปรากฏที่นี่โดยอัตโนมัติ"}
            </p>
            {state.awards.length > 0 && (
              <button
                type="button"
                className="button button-quiet"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                ล้างตัวกรอง
              </button>
            )}
          </div>
        )}
      </section>
      <p className="history-footnote">
        บันทึกทุกผลอัตโนมัติ · ไฟล์ CSV มีหมายเลข สี Wristband ของรางวัล เวลา
        และผลที่ยกเลิก เปิดได้ใน Excel และ Google Sheets
      </p>
    </div>
  );
}
function ConfirmDialog({
  confirmation,
  close,
  confirm,
  busy,
  brightness,
}: {
  confirmation: Confirmation;
  close: () => void;
  confirm: () => void;
  busy: boolean;
  brightness: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const reset = confirmation.type === "reset";
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      // A modal opens above the dimming veil, so it dims itself.
      style={
        brightness < 100 ? { filter: `brightness(${brightness}%)` } : undefined
      }
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      aria-labelledby="dialog-title"
    >
      <div className="dialog-top">
        <div className={`dialog-icon ${reset ? "danger" : ""}`}>
          <RotateCcw size={25} />
        </div>
        <button
          className="icon-button"
          onClick={close}
          disabled={busy}
          aria-label="ปิดหน้าต่าง"
        >
          <X size={20} />
        </button>
      </div>
      <h2 id="dialog-title">
        {reset
          ? "เริ่มต้นงานใหม่?"
          : confirmation.redraw
            ? "ยกเลิกผลและสุ่มใหม่?"
            : "ยกเลิกผลรางวัลนี้?"}
      </h2>
      <p>
        {reset ? (
          "ระบบจะล้างจำนวนผู้เข้าร่วม ผลรางวัล และประวัติทั้งหมด แล้วคืนสี Wristband โหมดจับรางวัล และระยะเวลาแอนิเมชันเป็นค่าเริ่มต้น"
        ) : (
          <>
            {confirmation.round ? (
              <>
                ผู้ได้รับรางวัลทั้ง {confirmation.round.length} คนของรอบนี้ หมายเลข{" "}
                <strong>
                  {confirmation.round
                    .map((a) => numberLabel(a.number))
                    .join(", ")}
                </strong>{" "}
              </>
            ) : (
              <>
                {groups[confirmation.award.color].name} หมายเลข{" "}
                <strong>{numberLabel(confirmation.award.number)}</strong>{" "}
              </>
            )}
            จะได้รับสิทธิ์กลับเข้าสู่การสุ่ม และผลเดิมจะเก็บไว้ในประวัติพร้อมสถานะยกเลิก
            {confirmation.redraw
              ? confirmation.round
                ? ` จากนั้นสุ่มใหม่ ${confirmation.round.length} เบอร์ด้วยโหมดที่เลือกอยู่`
                : " จากนั้นสุ่มรอบใหม่ด้วยโหมดที่เลือกอยู่ ซึ่งอาจได้หมายเลขเดิมอีกครั้ง"
              : ""}
          </>
        )}
      </p>
      <div className="dialog-actions">
        <button
          className="button button-outline"
          disabled={busy}
          onClick={close}
          autoFocus={reset}
        >
          กลับไป
        </button>
        <button
          className={`button ${reset ? "button-danger" : "button-green"}`}
          disabled={busy}
          onClick={confirm}
        >
          {busy
            ? "กำลังบันทึก..."
            : reset
              ? "ยืนยันรีเซ็ตทั้งหมด"
              : confirmation.redraw
                ? "ยกเลิกและสุ่มใหม่"
                : "ยืนยันยกเลิกผล"}
        </button>
      </div>
    </dialog>
  );
}
/** The big Play button over the Admin preview, shown while the song is not
    playing: a performance waits for the Admin to start its song. */
function PerformancePlay({
  id,
  player,
}: {
  id: PerformanceId;
  player: ReturnType<typeof usePerformancePlayer>;
}) {
  const mine = player.current === id;
  if (mine && player.playing) return null;
  const fresh = !mine || player.ended;
  const label = !mine ? "เริ่มเพลง" : player.ended ? "เล่นอีกครั้ง" : "เล่นต่อ";
  return (
    <div className="performance-play">
      <button type="button" onClick={() => player.play(id, fresh)}>
        <span className="performance-play-icon" aria-hidden="true">
          <Play size={34} fill="currentColor" />
        </span>
        <span className="performance-play-label">
          {label} · <span lang="en">{performances[id].song}</span>
        </span>
      </button>
    </div>
  );
}
function PerformanceControls({
  id,
  player,
}: {
  id: PerformanceId;
  player: ReturnType<typeof usePerformancePlayer>;
}) {
  if (!hasTrack(id))
    return (
      <div className="performance-controls">
        <div className="performance-now">
          <span className="performance-status is-playing">
            <i aria-hidden="true" />
            กำลังแสดงหน้าพัก
          </span>
          <strong>
            หน้าพัก · <span lang="en">{performances[id].song}</span>
          </strong>
        </div>
        <p className="performance-hint">
          เปิดค้างไว้ช่วงที่ยังไม่มีกิจกรรม · เพลงพื้นหลังยังเล่นตามปกติ
        </p>
      </div>
    );
  const mine = player.current === id;
  const { at, duration } = mine ? player.time : { at: 0, duration: 0 };
  const status = player.error
    ? "เปิดไฟล์เพลงไม่ได้"
    : !mine
      ? "ยังไม่ได้เล่นเพลง"
      : player.playing
        ? "กำลังเล่นเพลง"
        : player.ended
          ? "เพลงจบแล้ว"
          : "หยุดชั่วคราว";
  return (
    <div className="performance-controls">
      <div className="performance-now">
        <span
          className={`performance-status ${player.playing && mine ? "is-playing" : ""}`}
        >
          <i aria-hidden="true" />
          {status}
        </span>
        <strong>
          การแสดง {id} · <span lang="en">{performances[id].song}</span>
        </strong>
      </div>
      <div className="performance-progress">
        <span>{performanceClock(at)}</span>
        <input
          className="performance-seek"
          type="range"
          aria-label="ตำแหน่งในเพลง"
          aria-valuetext={`${performanceClock(at)} จาก ${performanceClock(duration)}`}
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(at, duration || 1)}
          disabled={!mine || !duration}
          style={
            {
              "--pct": `${duration ? (at / duration) * 100 : 0}%`,
            } as CSSProperties
          }
          onChange={(e) => player.seek(Number(e.target.value))}
        />
        <span>{performanceClock(duration)}</span>
      </div>
      <div className="performance-buttons">
        {mine && player.playing ? (
          <button
            className="button button-outline"
            type="button"
            onClick={player.pause}
          >
            <Pause size={16} aria-hidden="true" />
            หยุดชั่วคราว
          </button>
        ) : (
          <button
            className="button button-green"
            type="button"
            onClick={() => player.play(id, !mine || player.ended)}
          >
            <Play size={16} aria-hidden="true" />
            {mine && !player.ended ? "เล่นต่อ" : "เล่นเพลง"}
          </button>
        )}
      </div>
      <p className="performance-hint">
        Presentation แสดงเฉพาะพื้นหลังที่ขยับตามเพลง · เพลงเล่นจากเครื่องนี้
      </p>
    </div>
  );
}
export default function App() {
  const { state, storageError } = useDrawState();
  const presentation =
    window.location.pathname.replace(/\/$/, "") === "/presentation";
  const performer = usePerformancePlayer(!presentation);
  const onStage = state.performance;
  // Background music pauses for a song, but keeps playing behind the standby screen.
  const adminMusic = useAdminMusic(
    !presentation,
    !!onStage && hasTrack(onStage.id),
  );
  const setupRequired =
    state.counts.red === 0 &&
    state.counts.blue === 0 &&
    state.awards.length === 0;
  const [requestedPage, setPage] = useState<Page>(pageFromHash);
  const page = setupRequired ? "draw" : requestedPage;
  const [resetCount, setResetCount] = useState(0);
  // Setup taken full screen when the draw is asked for before anyone is registered.
  const [setupView, setSetupView] = useState<"closed" | "open" | "closing">(
    "closed",
  );
  const [setupSlotHeight, setSetupSlotHeight] = useState(0);
  const setupSlot = useRef<HTMLDivElement>(null);
  const setupSpacer = useRef<HTMLDivElement>(null);
  const setupFrom = useRef<DOMRect | null>(null);
  const firstCountInput = useRef<HTMLInputElement>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [busy, setBusy] = useState(false);
  const [fullscreenBusy, setFullscreenBusy] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    () =>
      typeof document !== "undefined" && Boolean(document.fullscreenElement),
  );
  useEffect(() => {
    const desktop = window.churchDesktop;
    if (desktop?.onFullscreenChange) {
      let live = true;
      void desktop
        .isFullscreen?.()
        .then((value) => live && setIsFullscreen(value));
      const stop = desktop.onFullscreenChange(setIsFullscreen);
      return () => {
        live = false;
        stop();
      };
    }
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const [toast, setToast] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  // The duration setting follows the winners per round: each size has its own.
  const groupSize = state.groupSize;
  const savedDurationMs = drawDurationFor(state);
  const [drawSeconds, setDrawSeconds] = useState(
    String(savedDurationMs / 1000),
  );
  const [showDrawTiming, setShowDrawTiming] = useState(false);
  const drawTimingButton = useRef<HTMLButtonElement>(null);
  const [showDrawSize, setShowDrawSize] = useState(false);
  const drawSizeWrap = useRef<HTMLDivElement>(null);
  // The winners-per-round popover closes on a click anywhere outside it.
  useEffect(() => {
    if (!showDrawSize) return;
    const away = (e: PointerEvent) => {
      if (!drawSizeWrap.current?.contains(e.target as Node))
        setShowDrawSize(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [showDrawSize]);
  const drawSizeButton = useRef<HTMLButtonElement>(null);
  const [guestWeightDraft, setGuestWeightDraft] = useState<string | null>(null);
  const guestWeightText = guestWeightDraft ?? String(state.allGuestWeight);
  const guestWeight = Number(guestWeightText);
  const guestWeightValid =
    guestWeightText.trim() !== "" && isAllGuestWeight(guestWeight);
  const ratioSplit = state.mode === "all" && state.allSplit === "ratio";
  const canDrawWithWeight = !ratioSplit || guestWeightValid;
  const pendingGuestWeight =
    ratioSplit && guestWeightDraft !== null && guestWeightValid
      ? guestWeight
      : undefined;
  const durationMs = Math.round(Number(drawSeconds) * 1000);
  const durationValid =
    isDrawDuration(durationMs) && Number(drawSeconds) === durationMs / 1000;
  const lastCelebrated = useRef(latestAward(state)?.id);
  const previousAwardCount = useRef(state.awards.length);
  const toastTimer = useRef<number | undefined>(undefined);
  const left = remaining(state);
  const totalLeft = left.red + left.blue;
  // Remaining / total for each group button, e.g. Members (25/50).
  const modeCount = (mode: Mode) =>
    mode === "all"
      ? { left: totalLeft, total: state.counts.red + state.counts.blue }
      : mode === "members"
        ? { left: left.red, total: state.counts.red }
        : { left: left.blue, total: state.counts.blue };
  const selectedLeft =
    state.mode === "members"
      ? left.red
      : state.mode === "guests"
        ? left.blue
        : totalLeft;
  const winner = latestAward(state);
  const effectiveMode =
    state.mode === "all" && totalLeft > 0 && (!left.red || !left.blue)
      ? left.blue > 0
        ? "guests"
        : "members"
      : state.mode;
  const currentMode = modes.find((m) => m.id === effectiveMode)!;

  useEffect(() => {
    if (presentation) return;
    const syncPage = () => {
      const nextPage = pageFromHash();
      if (setupRequired && nextPage !== "draw") {
        window.history.replaceState(null, "", "#draw");
        setPage("draw");
        return;
      }
      setPage(nextPage);
    };
    syncPage();
    window.addEventListener("hashchange", syncPage);
    return () => window.removeEventListener("hashchange", syncPage);
  }, [presentation, setupRequired]);
  // Nothing set up yet (a first run or a reset): the screens start on standby.
  useEffect(() => {
    if (
      presentation ||
      storageError ||
      !setupRequired ||
      onStage ||
      state.pending
    )
      return;
    void run(() =>
      transact((s) =>
        s.performance || s.counts.red || s.counts.blue || s.awards.length
          ? s
          : setPerformance(s, STANDBY_ID),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presentation, storageError, setupRequired, onStage, state.pending]);
  useEffect(() => {
    setDrawSeconds(String(savedDurationMs / 1000));
  }, [savedDurationMs, groupSize]);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  // Another window or a reset ended the performance: let its song go too.
  const { stop: stopSong, current: songId } = performer;
  const songRef = useRef(songId);
  songRef.current = songId;
  useEffect(() => {
    if (songRef.current !== null && songRef.current !== onStage?.id) stopSong();
  }, [onStage?.id, stopSong]);
  const announce = (text: string, error = false) => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, error });
    toastTimer.current = window.setTimeout(
      () => setToast(null),
      error ? 8000 : 4000,
    );
  };
  const run = async (fn: () => Promise<void>, message?: string) => {
    try {
      await fn();
      if (message) announce(message);
    } catch (e) {
      announce(
        e instanceof Error ? e.message : "เกิดข้อผิดพลาด กรุณาลองอีกครั้ง",
        true,
      );
    }
  };
  useEffect(() => {
    if (!state.pending) return;
    const { revealAt, award } = state.pending;
    let timer: number;
    let finishing = false;
    // A suspended tab may resume long after its original timer was due.
    const checkReveal = () => {
      if (finishing) return;
      window.clearTimeout(timer);
      const remainingMs = revealAt - Date.now();
      if (remainingMs > 0) {
        timer = window.setTimeout(checkReveal, remainingMs);
        return;
      }
      finishing = true;
      void run(() =>
        transact((s) => (s.pending?.award.id === award.id ? finishDraw(s) : s)),
      ).finally(() => {
        finishing = false;
      });
    };
    timer = window.setTimeout(checkReveal, Math.max(0, revealAt - Date.now()));
    document.addEventListener("visibilitychange", checkReveal);
    window.addEventListener("pageshow", checkReveal);
    window.addEventListener("focus", checkReveal);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkReveal);
      window.removeEventListener("pageshow", checkReveal);
      window.removeEventListener("focus", checkReveal);
    };
    // A pending draw is persisted before animation; reopening either screen resumes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pending]);
  useEffect(() => {
    const newAward = state.awards.length > previousAwardCount.current;
    previousAwardCount.current = state.awards.length;
    if (!newAward || !winner || winner.id === lastCelebrated.current) return;
    lastCelebrated.current = winner.id;
    // Both screens celebrate at the end of their draw show; this confetti is only the
    // fallback where that show cannot run.
    if (presentation || supportsDrawShow()) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void confetti({
        particleCount: 95,
        spread: 90,
        origin: { x: 0.47, y: 0.48 },
        colors: ["#b74945", "#e3c58c", "#f9f5e9", "#4c8370"],
        disableForReducedMotion: true,
      });
    }
  }, [winner, presentation, state.awards.length]);
  const startDraw = async () => {
    if (busy || state.pending || !durationValid || !canDrawWithWeight) return;
    setBusy(true);
    await run(() =>
      transact((s) =>
        withAnimation(
          beginDraw({
            ...(durationMs === savedDurationMs
              ? s
              : setDrawDuration(s, groupSize, durationMs)),
            prize: DEFAULT_PRIZE,
            allGuestWeight: pendingGuestWeight ?? s.allGuestWeight,
          }),
        ),
      ),
    );
    setBusy(false);
  };
  const startPerformance = (id: PerformanceId) => {
    if (state.pending) return;
    // The song waits for the Admin to press Play; only one that is already
    // playing for another performance stops.
    performer.stop();
    void run(() => transact((s) => setPerformance(s, id)));
  };
  const changeBrightness = (brightness: number) =>
    void run(() => transact((s) => setBrightness(s, brightness)));
  // Presentation and Admin dim together, to the same level.
  const dimElement = state.brightness < 100 && (
    <div
      className="screen-dim"
      style={{ opacity: 1 - state.brightness / 100 }}
      aria-hidden="true"
    />
  );
  const pickStandby = (style: StandbyStyle) =>
    void run(() => transact((s) => setStandbyStyle(s, style)));
  const toggleDrawTheme = () =>
    void run(() => transact((s) => setDrawTheme(s, !s.drawTheme)));
  const backToDraw = () => {
    performer.stop();
    return run(() => transact((s) => setPerformance(s, null)));
  };
  const trial = useAnimationTrial(state);
  const trialButton = useRef<HTMLButtonElement>(null);
  const closeTrial = () => {
    trial.close();
    trialButton.current?.focus({ preventScroll: true });
  };
  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Moves and scales a box from `at` onto `to` (both viewport rects), for FLIP. */
  const placeAt = (at: DOMRect, to: DOMRect) =>
    `translate(${to.left - at.left}px, ${to.top - at.top}px) scale(${
      to.width / at.width
    }, ${to.height / at.height})`;
  const setupParts = () =>
    Array.from(setupSlot.current?.children ?? []) as HTMLElement[];
  const setupBackdrop = () =>
    document.querySelector<HTMLElement>(".setup-backdrop");
  /** The draw is asked for before anyone is registered: setup comes out as a dialog. */
  const openSetup = () => {
    if (setupView !== "closed" || !setupSlot.current) return;
    const from = setupSlot.current.getBoundingClientRect();
    setupFrom.current = from;
    setSetupSlotHeight(from.height);
    setSetupView("open");
  };
  useLayoutEffect(() => {
    if (setupView !== "open") return;
    const el = setupSlot.current;
    const from = setupFrom.current;
    setupFrom.current = null;
    firstCountInput.current?.focus({ preventScroll: true });
    if (!el || !from || reducedMotion()) return;
    // The card lifts out of its place and grows into the larger dialog.
    el.animate(
      [
        { transform: placeAt(el.getBoundingClientRect(), from) },
        { transform: "none" },
      ],
      { duration: 440, easing: "cubic-bezier(0.2, 0.85, 0.25, 1)" },
    );
    setupParts().forEach((part) =>
      part.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 240,
        delay: 220,
        easing: "ease-out",
        fill: "backwards",
      }),
    );
    setupBackdrop()?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 320,
      easing: "ease-out",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupView]);
  /** The dialog shrinks back into its place beside the draw; once saved, the draw comes on. */
  const closeSetup = async (saved: boolean) => {
    if (setupView !== "open") return;
    setSetupView("closing");
    if (saved && onStage) {
      await backToDraw();
      // Let the draw card take its place before measuring where setup goes back to.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    const el = setupSlot.current;
    const spacer = setupSpacer.current;
    if (!el || !spacer || reducedMotion()) {
      setSetupView("closed");
      return;
    }
    const to = spacer.getBoundingClientRect();
    const parts = setupParts();
    parts.forEach((part) =>
      part.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 160,
        easing: "ease-in",
        fill: "forwards",
      }),
    );
    setupBackdrop()?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 460,
      easing: "ease-in",
      fill: "forwards",
    });
    const shrink = el.animate(
      [
        { transform: "none" },
        { transform: placeAt(el.getBoundingClientRect(), to) },
      ],
      {
        duration: 460,
        easing: "cubic-bezier(0.5, 0, 0.2, 1)",
        fill: "forwards",
      },
    );
    // A hidden or minimised window pauses animations: never leave the dialog up.
    await Promise.race([
      shrink.finished.catch(() => undefined),
      new Promise((r) => window.setTimeout(r, 800)),
    ]);
    setSetupView("closed");
    requestAnimationFrame(() => {
      shrink.cancel();
      parts.forEach((part) => {
        part.getAnimations().forEach((a) => a.cancel());
        part.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: "ease-out",
        });
      });
    });
  };
  // Saved with someone registered: setup goes back and the draw opens.
  useEffect(() => {
    if (setupView === "open" && !setupRequired) void closeSetup(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupView, setupRequired]);
  useEffect(() => {
    if (page !== "draw") trial.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
  useEffect(() => {
    if (setupView !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirmation) void closeSetup(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupView, confirmation]);
  const changeMode = (mode: Mode) => {
    void run(() => transact((s) => ({ ...s, mode })));
  };
  const changeGroupSize = (size: number) => {
    void run(() => transact((s) => setGroupSize(s, size)));
  };
  const round = latestRound(state);
  const saveDuration = () => {
    if (durationValid && durationMs !== savedDurationMs) {
      void run(
        () => transact((s) => setDrawDuration(s, groupSize, durationMs)),
        `บันทึกระยะเวลา${groupSize > 1 ? `แบบ ${groupSize} เบอร์` : ""} ${durationMs / 1000} วินาทีแล้ว`,
      );
    }
  };
  const closeDrawTiming = () => {
    if (!durationValid) setDrawSeconds(String(savedDurationMs / 1000));
    setShowDrawTiming(false);
  };
  const changeSplit = (allSplit: AllSplit) => {
    if (allSplit === state.allSplit) return;
    void run(
      () => transact((s) => ({ ...s, allSplit })),
      allSplit === "standard"
        ? "ใช้แบบมาตรฐานแล้ว · ทุกสิทธิ์มีโอกาสเท่ากัน"
        : "ใช้แบบปัน Ratio แล้ว",
    );
  };
  const saveGuestWeight = () => {
    if (guestWeightDraft === null || !guestWeightValid) return;
    if (guestWeight === state.allGuestWeight) {
      setGuestWeightDraft(null);
      return;
    }
    void run(
      async () => {
        await transact((s) => ({ ...s, allGuestWeight: guestWeight }));
        setGuestWeightDraft((draft) =>
          draft === guestWeightDraft ? null : draft,
        );
      },
      `บันทึกสัดส่วนแล้ว · Guests ${guestWeight}% / Members ${100 - guestWeight}%`,
    );
  };
  const fullscreen = () => {
    if (fullscreenBusy) return;
    setFullscreenBusy(true);
    void run(async () => {
      if (window.churchDesktop) await window.churchDesktop.toggleFullscreen();
      else if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen();
      else
        throw new Error(
          "เบราว์เซอร์นี้ไม่รองรับ Fullscreen กรุณาใช้โหมดเต็มจอของเบราว์เซอร์",
        );
    }).finally(() => setFullscreenBusy(false));
  };
  const onExport = () =>
    download(
      exportCSV(state),
      `noel-winners-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8;",
    );
  const confirm = async () => {
    if (!confirmation || busy) return;
    setBusy(true);
    try {
      if (confirmation.type === "reset") {
        const freshState = setPerformance(initialState(), STANDBY_ID);
        await transact(() => freshState, true);
        setSetupView("closed");
        setDrawSeconds(String(freshState.drawDurationMs / 1000));
        setShowDrawTiming(false);
        setGuestWeightDraft(null);
        setResetCount((count) => count + 1);
        lastCelebrated.current = undefined;
      } else {
        const action = confirmation;
        await transact((s) => {
          // A group round is cancelled and drawn again as a whole, with as many winners.
          const cancelled = action.round ?? [action.award];
          const next = cancelled.reduce((t, a) => cancelAward(t, a.id), s);
          if (!action.redraw) return next;
          const drawn = withAnimation(
            beginDraw(
              {
                ...next,
                prize: action.award.prize,
                allGuestWeight: pendingGuestWeight ?? next.allGuestWeight,
                groupSize: cancelled.length,
              },
              Date.now(),
              randomIndex,
              action.round ?? action.award,
            ),
          );
          return { ...drawn, groupSize: next.groupSize };
        });
      }
      announce(
        confirmation.type === "reset"
          ? "รีเซ็ตข้อมูลเรียบร้อยแล้ว"
          : "ยกเลิกผลแล้ว คืนสิทธิ์ให้ผู้เข้าร่วมเรียบร้อย",
      );
      setConfirmation(null);
    } catch (e) {
      announce(e instanceof Error ? e.message : "ไม่สามารถบันทึกข้อมูลได้", true);
    }
    setBusy(false);
  };

  /** A Presentation tab for a performance or the standby screen. */
  const stageTab = (id: PerformanceId) => (
    <button
      key={id}
      role="tab"
      type="button"
      aria-selected={onStage?.id === id}
      className={onStage?.id === id ? "selected" : ""}
      disabled={!!state.pending}
      onClick={() => {
        if (onStage?.id !== id) startPerformance(id);
      }}
    >
      {hasTrack(id) ? (
        <>
          <MusicIcon size={15} aria-hidden="true" />
          การแสดง {id}{" "}
          <span className="mode-count" lang="en">
            {performances[id].song}
          </span>
        </>
      ) : (
        <>
          <Sparkles size={15} aria-hidden="true" />
          หน้าพัก{" "}
          <span className="mode-count" lang="en">
            Standby
          </span>
        </>
      )}
    </button>
  );

  const errorBanner = storageError && (
    <div className="storage-error" role="alert">
      <strong>{storageError}</strong>
      <button
        className="button button-outline button-sm"
        onClick={() => {
          try {
            download(
              localStorage.getItem(STORAGE_KEY) ?? "",
              "noel-backup.json",
              "application/json",
            );
          } catch {
            announce("ไม่สามารถเข้าถึงพื้นที่จัดเก็บได้", true);
          }
        }}
      >
        สำรองข้อมูลเดิม
      </button>
      {!presentation && (
        <button
          className="button button-danger button-sm"
          onClick={() => setConfirmation({ type: "reset" })}
        >
          รีเซ็ตข้อมูล
        </button>
      )}
    </div>
  );
  const toastElement = toast && (
    <div
      className={`toast ${toast.error ? "toast-error" : ""}`}
      role={toast.error ? "alert" : "status"}
    >
      {toast.error ? <CircleHelp size={19} /> : <CheckCircle2 size={19} />}
      <span>{toast.text}</span>
      <button aria-label="ปิดการแจ้งเตือน" onClick={() => setToast(null)}>
        <X size={17} />
      </button>
    </div>
  );

  if (presentation && onStage)
    return (
      <div className="presentation-shell is-performance">
        {errorBanner}
        <h1 className="sr-only">
          {hasTrack(onStage.id) ? `การแสดงที่ ${onStage.id}` : "หน้าพัก"} ·{" "}
          {performances[onStage.id].song}
        </h1>
        <Snowfall />
        <PerformanceStage
          id={onStage.id}
          startedAt={onStage.startedAt}
          standbyStyle={state.standby}
        />
        <footer className="presentation-footer">
          <button
            className="icon-button light"
            onClick={fullscreen}
            disabled={fullscreenBusy}
            title={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
            aria-label={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
          >
            {isFullscreen ? <Minimize2 size={21} /> : <Maximize2 size={21} />}
          </button>
        </footer>
        {dimElement}
        {toastElement}
      </div>
    );
  if (presentation)
    return (
      <div className={`presentation-shell ${sceneClass(state)}`}>
        <NightBackdrop />
        <Snowfall />
        {errorBanner}
        <main>
          <div className="presentation-heading">
            <h1 lang="en">
              {/* Snow settled on the tops of the letters: a copy of the title
                  through the filter below, which keeps only its upward edges. */}
              <span className="title-snowy" data-text="Happy Christmas">
                Happy Christmas
              </span>
              <svg className="title-snow-defs" aria-hidden="true">
                <filter
                  id="title-snow"
                  x="-5%"
                  y="-30%"
                  width="110%"
                  height="160%"
                >
                  <feOffset in="SourceAlpha" dy="2.4" result="down" />
                  <feComposite
                    in="SourceAlpha"
                    in2="down"
                    operator="out"
                    result="edge"
                  />
                  {/* Keep only scattered patches: a light dusting, not a coat. */}
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.04"
                    numOctaves="2"
                    seed="11"
                    result="noise"
                  />
                  <feComponentTransfer in="noise" result="patches">
                    <feFuncA
                      type="discrete"
                      tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1"
                    />
                  </feComponentTransfer>
                  <feComposite
                    in="edge"
                    in2="patches"
                    operator="in"
                    result="dusted"
                  />
                  <feMorphology
                    in="dusted"
                    operator="dilate"
                    radius="0.6"
                    result="cap"
                  />
                  <feGaussianBlur in="cap" stdDeviation="0.35" result="soft" />
                  <feFlood floodColor="#ffffff" />
                  <feComposite in2="soft" operator="in" result="snow" />
                  <feOffset in="soft" dy="0.9" result="under" />
                  <feFlood floodColor="#7f9cc0" floodOpacity="0.6" />
                  <feComposite in2="under" operator="in" result="shade" />
                  <feMerge>
                    <feMergeNode in="shade" />
                    <feMergeNode in="snow" />
                  </feMerge>
                </filter>
              </svg>
              <img
                className="presentation-star"
                src={presentationStar}
                alt=""
                width={192}
                height={192}
              />
            </h1>
          </div>
          <div className="presentation-layout">
            <DrawDisplay state={state} presentation />
            <RecentAwards state={state} strip />
          </div>
        </main>
        <footer className="presentation-footer">
          <button
            className="icon-button light"
            onClick={fullscreen}
            disabled={fullscreenBusy}
            title={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
            aria-label={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
          >
            {isFullscreen ? <Minimize2 size={21} /> : <Maximize2 size={21} />}
          </button>
        </footer>
        {dimElement}
        {toastElement}
      </div>
    );

  const titles = {
    draw: "Draw console.",
    participants: "ผู้เข้าร่วมงาน",
    history: "ประวัติผู้ได้รับรางวัล",
  };
  // The Presentation can open on standby or a performance before anyone is registered.
  const presentationLocked = setupRequired && !onStage;
  const setupFull = setupView !== "closed";
  const participantsCard = (
    <Participants
      key={resetCount}
      state={state}
      run={run}
      onReset={() => setConfirmation({ type: "reset" })}
      firstCountInput={firstCountInput}
      compact={page === "draw"}
    />
  );
  return (
    <div
      className="app-shell"
      data-theme="dark"
      // Kept while setup shrinks back, so it lands where it came from.
      data-setup-required={setupRequired || setupView === "closing"}
      data-setup-open={setupFull || undefined}
    >
      <Snowfall />
      <aside className="sidebar" inert={setupFull || undefined}>
        <a
          className="sidebar-brand"
          href="#draw"
          aria-label="Thonburi Baptist Church · หน้าจับรางวัล"
        >
          <BrandLogo />
          <BrandMark />
        </a>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="เมนูหลัก">
          {(
            [
              {
                id: "draw",
                icon: LayoutDashboard,
                label: "จับรางวัล",
              },
              {
                id: "history",
                icon: History,
                label: "ประวัติผู้ได้รับรางวัล",
              },
            ] as const
          ).map((item) => {
            const disabled = setupRequired && item.id === "history";
            return (
              <a
                key={item.id}
                href={disabled ? undefined : `#${item.id}`}
                role="link"
                className={`nav-item ${page === item.id ? "active" : ""}`}
                aria-label={item.label}
                aria-disabled={disabled || undefined}
                aria-current={page === item.id ? "page" : undefined}
              >
                <item.icon size={19} />
                <span>{item.label}</span>
                {item.id === "history" && (
                  <span className="nav-count">
                    {activeAwards(state).length}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-christmas">
            <ChristmasStar />
            <span>
              Powered by
              <br />
              <strong>TBC Youth</strong>
            </span>
            <span className="side-spark">✧</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <main className="main-content">
          {errorBanner}
          <h1 className="sr-only">{titles[page]}</h1>
          {adminMusic.audio}
          {performer.element}
          {adminMusic.warning && (
            <span className="sr-only" role="status">
              {adminMusic.warning}
            </span>
          )}
          {page === "participants" && (
            <div className="event-setup card">{participantsCard}</div>
          )}
          <div className="workspace-body">
            {page === "draw" && (
              <div className="live-draw-layout">
                <section
                  className="draw-card card"
                  aria-labelledby="live-draw-title"
                  inert={setupFull || undefined}
                >
                  <fieldset
                    className="draw-controls"
                    disabled={setupRequired && !onStage}
                  >
                    <div className="draw-card-header">
                      <h2 className="draw-card-label" id="live-draw-title">
                        <span className="live-dot" aria-hidden="true" />
                        LIVE DRAW
                      </h2>
                      <button
                        type="button"
                        role="switch"
                        className="theme-switch"
                        aria-checked={state.drawTheme}
                        onClick={toggleDrawTheme}
                        title="หน้าจับรางวัลเปลี่ยนเป็นค่ำหรือหิมะตามภาพหน้าพักที่เลือก"
                      >
                        <span className="theme-switch-track" aria-hidden="true">
                          <i />
                        </span>
                        ธีมตามหน้าพัก
                      </button>
                      <div className="live-draw-actions">
                        <a
                          href={
                            presentationLocked ? undefined : "/presentation"
                          }
                          onClick={
                            presentationLocked
                              ? undefined
                              : adminMusic.startPresentation
                          }
                          target="_blank"
                          rel="noopener"
                          role="link"
                          className="button live-presentation-link"
                          aria-label="เปิด Presentation จาก Live Draw"
                          aria-disabled={presentationLocked || undefined}
                        >
                          <Monitor size={16} />
                          เปิด Presentation
                          <ArrowUpRight size={13} />
                        </a>
                        <button
                          className="button live-music-toggle"
                          type="button"
                          aria-label="เพลงพื้นหลัง"
                          aria-pressed={adminMusic.enabled}
                          title={
                            adminMusic.warning ??
                            (adminMusic.enabled
                              ? "ปิดเพลงพื้นหลัง"
                              : "เปิดเพลงพื้นหลัง")
                          }
                          onClick={adminMusic.toggle}
                        >
                          {adminMusic.enabled ? (
                            <Volume2 size={16} aria-hidden="true" />
                          ) : (
                            <VolumeX size={16} aria-hidden="true" />
                          )}
                        </button>
                        <BrightnessControl
                          value={state.brightness}
                          onChange={changeBrightness}
                        />
                      </div>
                    </div>
                    <div
                      className="mode-selector stage-tabs"
                      role="tablist"
                      aria-label="สิ่งที่แสดงบน Presentation"
                    >
                      {/* The standby screen comes first: it is up before anything else. */}
                      {PERFORMANCE_IDS.filter((id) => !hasTrack(id)).map(
                        stageTab,
                      )}
                      <button
                        role="tab"
                        type="button"
                        aria-selected={!onStage}
                        aria-haspopup={setupRequired ? "dialog" : undefined}
                        className={!onStage ? "selected" : ""}
                        onClick={() => {
                          if (setupRequired) openSetup();
                          else if (onStage) void backToDraw();
                        }}
                      >
                        <Gift size={15} aria-hidden="true" />
                        จับรางวัล
                      </button>
                      {PERFORMANCE_IDS.filter(hasTrack).map(stageTab)}
                    </div>
                    {onStage ? (
                      <>
                        {hasTrack(onStage.id) ? (
                          <div className="performance-preview">
                            <PerformanceStage
                              id={onStage.id}
                              startedAt={onStage.startedAt}
                              preview
                            />
                            <PerformancePlay
                              id={onStage.id}
                              player={performer}
                            />
                          </div>
                        ) : (
                          <StandbyCollections
                            value={state.standby}
                            onPick={pickStandby}
                          >
                            <PerformanceStage
                              id={onStage.id}
                              startedAt={onStage.startedAt}
                              standbyStyle={state.standby}
                              preview
                            />
                          </StandbyCollections>
                        )}
                        <PerformanceControls
                          id={onStage.id}
                          player={performer}
                        />
                      </>
                    ) : (
                      <DrawDisplay
                        key={trial.stageKey}
                        state={trial.trial?.state ?? state}
                        trialName={trial.trial?.name}
                      />
                    )}
                    <div className="draw-action-area" hidden={!!onStage}>
                      <div className="draw-mode-settings">
                        <p className="field-label" id="mode-label">
                          เลือกกลุ่มผู้ได้รับรางวัล
                        </p>
                        <div
                          className="mode-selector"
                          role="group"
                          aria-labelledby="mode-label"
                        >
                          {modes.map((m) => (
                            <button
                              key={m.id}
                              className={state.mode === m.id ? "selected" : ""}
                              onClick={() => changeMode(m.id)}
                              aria-pressed={state.mode === m.id}
                            >
                              {m.id === "all" ? (
                                <Users size={15} />
                              ) : (
                                <i
                                  className="color-dot"
                                  style={bandStyle(
                                    state.bandColors[
                                      m.id === "members" ? "red" : "blue"
                                    ],
                                  )}
                                />
                              )}
                              {m.id === "all" ? "All" : m.name}{" "}
                              <span className="mode-count">
                                ({modeCount(m.id).left.toLocaleString()}/
                                {modeCount(m.id).total.toLocaleString()})
                              </span>
                            </button>
                          ))}
                        </div>
                        {state.mode === "all" && (
                          <>
                            <div
                              className="split-selector"
                              role="group"
                              aria-label="วิธีสุ่ม All"
                            >
                              {(
                                [
                                  ["ratio", "ปัน Ratio"],
                                  ["standard", "มาตรฐาน"],
                                ] as const
                              ).map(([id, name]) => (
                                <button
                                  key={id}
                                  className={
                                    state.allSplit === id ? "selected" : ""
                                  }
                                  aria-pressed={state.allSplit === id}
                                  onClick={() => changeSplit(id)}
                                >
                                  {name}
                                </button>
                              ))}
                            </div>
                            {state.allSplit === "standard" ? (
                              <p className="field-hint split-hint">
                                ทุกสิทธิ์มีโอกาสเท่ากัน
                                {totalLeft > 0 &&
                                  ` · ตอนนี้ Guests ${Math.round(
                                    (left.blue / totalLeft) * 100,
                                  )}% / Members ${
                                    100 -
                                    Math.round((left.blue / totalLeft) * 100)
                                  }% ตามจำนวนคงเหลือ`}
                              </p>
                            ) : (
                              <>
                                <div className="draw-rate-settings">
                                  <label htmlFor="all-guest-weight">
                                    โอกาสออก Guests
                                  </label>
                                  <div className="draw-value-input draw-rate-input">
                                    <input
                                      id="all-guest-weight"
                                      type="number"
                                      inputMode="numeric"
                                      min={0}
                                      max={100}
                                      step={1}
                                      value={guestWeightText}
                                      aria-invalid={!guestWeightValid}
                                      aria-describedby={
                                        guestWeightValid
                                          ? undefined
                                          : "all-guest-weight-error"
                                      }
                                      onChange={(e) =>
                                        setGuestWeightDraft(e.target.value)
                                      }
                                      onBlur={saveGuestWeight}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter")
                                          e.currentTarget.blur();
                                      }}
                                    />
                                    <span>%</span>
                                  </div>
                                  <output htmlFor="all-guest-weight">
                                    Members{" "}
                                    {guestWeightValid
                                      ? `${100 - guestWeight}%`
                                      : "–"}
                                  </output>
                                </div>
                                {!guestWeightValid && (
                                  <p
                                    className="field-hint field-error"
                                    id="all-guest-weight-error"
                                  >
                                    กรอกเปอร์เซ็นต์ Guests เป็นจำนวนเต็ม 0–100
                                  </p>
                                )}
                              </>
                            )}
                          </>
                        )}
                        {effectiveMode !== "all" && (
                          <p className="mode-description">
                            <CheckCircle2 size={13} />
                            {currentMode.description}
                          </p>
                        )}
                      </div>
                      <div className="draw-submit-row">
                        <button
                          className="button draw-button"
                          onClick={() => {
                            void startDraw();
                          }}
                          disabled={
                            busy ||
                            !!state.pending ||
                            selectedLeft < groupSize ||
                            !durationValid ||
                            !canDrawWithWeight ||
                            !!storageError
                          }
                        >
                          <Sparkles size={20} />
                          <span>
                            {state.pending
                              ? "กำลังส่งต่อความสุข..."
                              : groupSize > 1
                                ? `จับรางวัล ${groupSize} เบอร์`
                                : "จับรางวัล"}
                          </span>
                          {!state.pending && <ArrowRight size={21} />}
                        </button>
                        {/* The winners-per-round menu floats above its button. */}
                        <div className="draw-size-wrap" ref={drawSizeWrap}>
                          <button
                            ref={drawSizeButton}
                            className="button draw-timing-toggle draw-size-toggle"
                            type="button"
                            aria-label={`จำนวนรางวัลต่อรอบ ${groupSize} เบอร์`}
                            aria-expanded={showDrawSize}
                            aria-controls="draw-size-panel"
                            title="จำนวนรางวัลต่อรอบ"
                            disabled={!!state.pending}
                            onClick={() => {
                              closeDrawTiming();
                              setShowDrawSize(!showDrawSize);
                            }}
                          >
                            <Users size={16} aria-hidden="true" />
                            {groupSize} เบอร์
                          </button>
                          <div
                            className="draw-timing-panel draw-size-panel"
                            id="draw-size-panel"
                            role="dialog"
                            aria-labelledby="group-size-label"
                            hidden={!showDrawSize}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                drawSizeButton.current?.focus();
                                setShowDrawSize(false);
                              }
                            }}
                          >
                            <p className="field-label" id="group-size-label">
                              จำนวนรางวัลต่อรอบ
                            </p>
                            <div
                              className="mode-selector group-size-selector"
                              role="group"
                              aria-labelledby="group-size-label"
                            >
                              {Array.from(
                                { length: MAX_GROUP_SIZE },
                                (_, i) => i + 1,
                              ).map((size) => (
                                <button
                                  key={size}
                                  type="button"
                                  className={
                                    groupSize === size ? "selected" : ""
                                  }
                                  aria-pressed={groupSize === size}
                                  disabled={!!state.pending}
                                  onClick={() => {
                                    changeGroupSize(size);
                                    setShowDrawSize(false);
                                    drawSizeButton.current?.focus();
                                  }}
                                >
                                  {size} เบอร์
                                </button>
                              ))}
                            </div>
                            <p className="field-hint">
                              มากกว่า 1 เบอร์ใช้แอนิเมชันกลุ่ม
                              แต่ละจำนวนเบอร์ตั้งเวลาแยกกันที่ปุ่มนาฬิกา
                            </p>
                          </div>
                        </div>
                        <button
                          ref={drawTimingButton}
                          className="button draw-timing-toggle"
                          type="button"
                          aria-label="ตั้งเวลาแอนิเมชัน"
                          aria-expanded={showDrawTiming}
                          aria-controls="draw-timing-panel"
                          title="ตั้งเวลาแอนิเมชัน"
                          onClick={() => {
                            setShowDrawSize(false);
                            if (showDrawTiming) closeDrawTiming();
                            else setShowDrawTiming(true);
                          }}
                        >
                          <Clock3 size={16} aria-hidden="true" />
                          {(durationValid ? durationMs : savedDurationMs) /
                            1000}{" "}
                          วิ
                        </button>
                        <button
                          ref={trialButton}
                          className="button draw-timing-toggle"
                          type="button"
                          aria-label="ทดลอง Animation"
                          aria-expanded={trial.open}
                          aria-controls="trial-panel"
                          title="ทดลอง Animation"
                          disabled={!!state.pending}
                          onClick={() => {
                            setShowDrawSize(false);
                            closeDrawTiming();
                            if (trial.open) closeTrial();
                            else trial.setOpen(true);
                          }}
                        >
                          <FlaskConical size={16} aria-hidden="true" />
                          ทดลอง
                        </button>
                        <div
                          className="draw-timing-panel"
                          id="draw-timing-panel"
                          hidden={!showDrawTiming}
                        >
                          <label
                            className="field-label"
                            htmlFor="draw-duration"
                          >
                            ระยะเวลาแอนิเมชัน
                            <span>{groupSize} เบอร์ · รอบถัดไป</span>
                          </label>
                          <div className="draw-value-input">
                            <input
                              id="draw-duration"
                              type="number"
                              inputMode="decimal"
                              required
                              min={MIN_DRAW_SECONDS}
                              max={MAX_DRAW_SECONDS}
                              step={DRAW_SECONDS_STEP}
                              value={drawSeconds}
                              aria-invalid={!durationValid}
                              aria-describedby="draw-duration-hint"
                              onChange={(e) => setDrawSeconds(e.target.value)}
                              onBlur={saveDuration}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                                if (e.key === "Escape") {
                                  drawTimingButton.current?.focus();
                                  closeDrawTiming();
                                }
                              }}
                            />
                            <span>วินาที</span>
                          </div>
                          <p
                            className={`field-hint${durationValid ? "" : " field-error"}`}
                            id="draw-duration-hint"
                          >
                            {durationValid
                              ? `ตั้งได้ ${MIN_DRAW_SECONDS}–${MAX_DRAW_SECONDS} วินาที · ทศนิยมได้ 3 ตำแหน่ง`
                              : `กรอกเวลา ${MIN_DRAW_SECONDS}–${MAX_DRAW_SECONDS} วินาที ทศนิยมได้ไม่เกิน 3 ตำแหน่ง`}
                          </p>
                        </div>
                      </div>
                      {/* One fixed-height line under the button, so the card
                          does not grow or shrink while a draw runs. */}
                      <div className="draw-footnote">
                        {!setupRequired &&
                          selectedLeft === 0 &&
                          !state.pending && (
                            <div className="draw-helper">
                              <CheckCircle2 size={13} />
                              กลุ่มนี้ได้รับรางวัลครบแล้ว เปลี่ยนโหมดหรือเพิ่มผู้เข้าร่วม
                            </div>
                          )}
                        {selectedLeft > 0 &&
                          selectedLeft < groupSize &&
                          !state.pending && (
                            <div className="draw-helper">
                              <CheckCircle2 size={13} />
                              สิทธิ์คงเหลือ {selectedLeft} ไม่พอสำหรับ {groupSize}{" "}
                              เบอร์ ลดจำนวนรางวัลต่อรอบหรือเปลี่ยนโหมด
                            </div>
                          )}
                        {winner && (
                          <button
                            className="redraw-link"
                            hidden={!!state.pending}
                            disabled={!durationValid || !canDrawWithWeight}
                            onClick={() =>
                              setConfirmation({
                                type: "cancel",
                                award: winner,
                                redraw: true,
                                round: round.length > 1 ? round : undefined,
                              })
                            }
                          >
                            <RotateCcw size={13} />
                            ยกเลิกผลล่าสุดและสุ่มใหม่
                          </button>
                        )}
                      </div>
                    </div>
                  </fieldset>
                </section>
                {/* Setup and winners sit beside the draw, so the draw button
                    stays on screen without scrolling. */}
                <div className="draw-side">
                  {setupFull && (
                    <div
                      className="setup-backdrop"
                      aria-hidden="true"
                      onClick={() => void closeSetup(false)}
                    />
                  )}
                  {setupFull && (
                    <div
                      ref={setupSpacer}
                      className="setup-spacer"
                      style={{ height: setupSlotHeight }}
                      aria-hidden="true"
                    />
                  )}
                  <div
                    ref={setupSlot}
                    className={`event-setup card${setupFull ? " is-dialog" : ""}`}
                    role={setupFull ? "dialog" : undefined}
                    aria-modal={setupFull || undefined}
                    aria-label={
                      setupFull ? "ตั้งค่าผู้เข้าร่วมก่อนเริ่มจับรางวัล" : undefined
                    }
                  >
                    {setupFull && (
                      <button
                        type="button"
                        className="icon-button setup-close"
                        aria-label="ปิดหน้าตั้งค่า"
                        title="ปิด (Esc)"
                        onClick={() => void closeSetup(false)}
                      >
                        <X size={19} />
                      </button>
                    )}
                    {participantsCard}
                  </div>
                  <RecentAwards state={state} />
                  {/* Over setup and winners, so the stage stays in view while the
                      animations are tried one after another. */}
                  {trial.open && !setupFull && (
                    <AnimationTrialPanel
                      trial={trial.trial}
                      defaultSize={groupSize}
                      onStart={(index, size) => {
                        trial.start(index, size);
                        // On a small screen the list can be below the stage.
                        document
                          .querySelector(".draw-card .admin-preview")
                          ?.scrollIntoView?.({ block: "nearest" });
                      }}
                      onClose={closeTrial}
                    />
                  )}
                </div>
              </div>
            )}
            {page === "participants" && (
              <>
                <div className="stats-grid">
                  <div className="card total-participants">
                    <span className="eyebrow">EVERYONE IS WELCOME</span>
                    <Users size={27} />
                    <strong>
                      {(state.counts.red + state.counts.blue).toLocaleString()}
                    </strong>
                    <span>ผู้เข้าร่วมงานทั้งหมด</span>
                  </div>
                  <PoolCard color="red" state={state} />
                  <PoolCard color="blue" state={state} />
                </div>
                <div className="info-card">
                  <ShieldCheck size={22} />
                  <div>
                    <h3>คนละสี หมายเลขเดียวกัน ถือเป็นคนละสิทธิ์</h3>
                    <p>
                      สมาชิกหมายเลข 001 และแขกหมายเลข 001 สามารถได้รับรางวัลทั้งคู่ได้
                      แต่แต่ละคนจะรับรางวัลได้เพียงครั้งเดียวในทุกโหมด เว้นแต่มีการยกเลิกผล
                    </p>
                  </div>
                </div>
              </>
            )}
            {page === "history" && (
              <AwardHistory
                state={state}
                onCancel={(award) =>
                  setConfirmation({
                    type: "cancel",
                    award,
                    redraw: false,
                  })
                }
                onExport={onExport}
              />
            )}
          </div>
          <footer className="app-footer">
            <span>Made for moments of joy.</span>
            <span>
              <ChristmasStar />
              MERRY CHRISTMAS, EVERYONE
            </span>
            <span>
              <WifiOff size={12} />
              ข้อมูลอยู่บนเบราว์เซอร์เครื่องนี้
            </span>
          </footer>
        </main>
      </div>
      {confirmation && (
        <ConfirmDialog
          confirmation={confirmation}
          close={() => setConfirmation(null)}
          confirm={() => {
            void confirm();
          }}
          busy={busy}
          brightness={state.brightness}
        />
      )}
      {toastElement}
      {dimElement}
    </div>
  );
}
