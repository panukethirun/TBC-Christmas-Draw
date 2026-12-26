import {
  Fragment,
  memo,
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
  ChevronDown,
  CircleHelp,
  Clock3,
  DoorOpen,
  ListChecks,
  Gift,
  History,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  Presentation as PresentationIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import presentationRecent from "./assets/presentation-recent.png";
import Snowfall from "./Snowfall";
import { CardSnow, cardSnowKind } from "./CardSnow";
import { SpecialCard } from "./SpecialCard";
import { sceneClass } from "./DrawScene";
import { CornerBough, StageBackdrop } from "./StageBackdrop";
import { RoundLabel } from "./RoundLabel";
import { WaitingGate } from "./WaitingGate";
import { BrightnessControl } from "./BrightnessControl";
import { ThemeControl } from "./ThemeControl";
import {
  inPreviewFrame,
  PresentationPreview,
  reportShow,
  useFrameTrial,
  usePreviewAhead,
  useShareScreenSize,
} from "./PreviewFrame";
import { AnimationTrialPanel, useAnimationTrial } from "./AnimationTrial";
import { useAdminMusic } from "./Music";
import { SlidesPage, useSlidesLayer } from "./Slides";
import { useBehind, useLinger, useStageBehind } from "./behind";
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
  deckOf,
  DEFAULT_PRIZE,
  DRAW_SECONDS_STEP,
  exportCSV,
  finishDraw,
  skipShow,
  randomIndex,
  groups,
  initialState,
  isAllGuestWeight,
  isDrawDuration,
  latestAward,
  latestRound,
  likeRoundOf,
  pendingAwards,
  MAX_DRAW_SECONDS,
  MAX_GROUP_SIZE,
  drawDurationFor,
  setDrawDuration,
  MAX_PARTICIPANTS,
  MIN_DRAW_SECONDS,
  editSlides,
  modes,
  numberLabel,
  openGate,
  openSlides,
  STANDBY_ID,
  swapSlidesFile,
  remaining,
  ribbonAwards,
  roundCount,
  setBandColors,
  setCounts,
  setGroupSize,
  setPerformance,
  setShowAwards,
  setScenesOn,
  setMode,
  setSpecial,
  setTheme,
  setBrightness,
  STORAGE_KEY,
  turnSlide,
} from "./domain";
import type {
  AllSplit,
  Award,
  BandColor,
  Color,
  DimmedScreen,
  DrawState,
  Mode,
  PerformanceId,
  SceneTheme,
  SlideTurn,
} from "./domain";
import type { DeckChange } from "./slideDeck";
import { uploadSlides } from "./slideShow";
import { keepUpload, LostSlides } from "./slideStore";
import { transact, useDrawState } from "./store";
import {
  opensOnLastRound,
  singleAnimationFor,
  useDrawShow,
  withOpening,
  withOwnLength,
} from "./drawShow/useDrawShow";
import {
  ANIMATIONS,
  ownDrawMs,
  SPECIALS,
  specialScene,
  supportsDrawShow,
} from "./drawShow/engine";
import { groupAnimationFor, useGroupShow } from "./drawShow/useGroupShow";
import {
  cardSceneImage,
  cardSceneStyle,
  preloadCardScenes,
  withCardScene,
} from "./cardScenes";

// Pick the draw animation and the card pictures once, with the draw, so every screen
// shows the same ones. A group draw picks from the group animations.
function withAnimation(s: DrawState): DrawState {
  if (!s.pending) return s;
  const id = s.pending.award.id;
  const animation = s.pending.group
    ? groupAnimationFor(id, s.scenesOff.group)
    : singleAnimationFor(s.pending.award, s.scenesOff.single);
  return withCardScene(
    withOwnLength({ ...s, pending: { ...s.pending, animation } }),
  );
}

type Page = "draw" | "participants" | "history" | "powerpoint";
const pageFromHash = (): Page =>
  window.location.hash === "#participants"
    ? "participants"
    : window.location.hash === "#history"
      ? "history"
      : window.location.hash === "#powerpoint"
        ? "powerpoint"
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
/** The picked group in the Admin is filled with its wristband colour: the two bright
    ones need dark words to stay readable. */
const pickedStyle = (band: BandColor) =>
  ({
    "--picked": bandPalette[band].hex,
    "--picked-ink":
      band === "orange" || band === "yellow" ? "#14231c" : "#ffffff",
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

function FestiveArt() {
  return (
    <div className="festive-art" aria-hidden="true">
      <CornerBough />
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
// After a show ends the draw button rests this long, counted from the last press, before
// it draws again.
const SETTLE_MS = 700;
// The stage's still decoration. One constant, so React skips it when the stage redraws:
// the rolling numbers change every 75 ms all through a draw.
const STAGE_DECOR = (
  <>
    <StageBackdrop />
    <Snowfall contained />
    <FestiveArt />
  </>
);
/** Drawn again only when its own theme changes, not at every step of a draw. */
const StandbyScreen = memo(function StandbyScreen({
  theme,
}: {
  theme: SceneTheme;
}) {
  return (
    <>
      <Snowfall />
      <PerformanceStage id={STANDBY_ID} startedAt={0} sceneTheme={theme} />
    </>
  );
});
/** The row of a group's cards: up to 3 stand on one line; 4 and 5 take two (2 + 2,
    3 + 2), set larger. */
function groupRowLayout(numbers: number[]) {
  const digits = Math.max(3, ...numbers.map((n) => numberLabel(n).length));
  const size = Math.max(1, numbers.length);
  const perLine = size > 3 ? Math.ceil(size / 2) : size;
  return {
    perLine,
    fontSize: `calc(min(${perLine < size ? 12 : 16}cqi, ${(88 / (perLine * (digits * 0.62 + 0.72) + (perLine - 1) * 0.3)).toFixed(3)}cqi))`,
  };
}
/** The number on a result card. A special prize's is set smaller on its plate, so it is in
    a box of its own (special-card.css). */
const CardNumber = ({ award, number }: { award?: Award; number: number }) =>
  award?.special ? (
    <span className="special-number">{numberLabel(number)}</span>
  ) : (
    numberLabel(number)
  );
/** The last round's result, still standing where it was as a scene that opens on it
    begins (opensOnLastRound). The scene fades it (lastLight.js). */
function LastRound({ state, awards }: { state: DrawState; awards: Award[] }) {
  const { perLine, fontSize } = groupRowLayout(awards.map((a) => a.number));
  const grouped = awards.length > 1;
  const cards = awards.map((a, i) => (
    <Fragment key={a.id}>
      {grouped && i === perLine && <i className="group-break" />}
      <div
        className={`result-card ${grouped ? "group-card" : ""} ${a.special ? "is-special" : ""}`}
        style={
          {
            "--digit-scale": Math.min(1, 3 / String(a.number).length),
            ...cardSceneStyle(a),
          } as CSSProperties
        }
      >
        <div
          className="winning-number award-number"
          data-band={awardBand(a)}
          style={bandStyle(awardBand(a))}
        >
          <CardNumber award={a} number={a.number} />
        </div>
        {a.special ? (
          <SpecialCard award={a} still />
        ) : (
          <CardSnow seed={a.id} kind={cardSnowKind(state, a.id)} />
        )}
      </div>
    </Fragment>
  ));
  return grouped ? (
    <div
      className="group-row"
      style={{ "--group-fs": fontSize } as CSSProperties}
      aria-hidden="true"
    >
      {cards}
    </div>
  ) : (
    <div aria-hidden="true">{cards}</div>
  );
}
function DrawDisplay({
  state,
  trialName,
  onShow,
}: {
  state: DrawState;
  /** Told the award whose show is still on its way to the final card; null when none is. */
  onShow?: (awardId: string | null) => void;
  /** Set while the Admin tries out an animation: the stage is labelled with it, so
      its made-up winners are never taken for real ones. */
  trialName?: string;
}) {
  // At the gate the last round is off the stage.
  const winner = state.atGate ? undefined : latestAward(state);
  const { show, fxRef, cardRef, canvasRef } = useDrawShow(state, true);
  const group = useGroupShow(state);
  const [rolling, setRolling] = useState({ color: "red" as Color, number: 1 });
  const [rollingGroup, setRollingGroup] = useState<number[]>([]);
  const spinning = Boolean(state.pending);
  useEffect(() => preloadCardScenes(pendingAwards(state)), [state.pending]);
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
  // The show plays until it ends in the band colour.
  const showing =
    show && (show.phase !== "done" || state.pending?.award.id === show.award.id)
      ? show
      : null;
  const animating = showing?.phase === "draw";
  const revealed =
    !!showing && showing.phase !== "wait" && showing.phase !== "draw";
  const drawing = (spinning && !revealed) || animating;
  const result = revealed ? showing.award : spinning ? rolling : winner;
  // Rolling numbers belong to nobody yet, so they have no picture.
  const pictured = revealed ? showing.award : spinning ? undefined : winner;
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
  const round = state.atGate ? [] : latestRound(state);
  const groupShowing =
    group.show &&
    (group.show.phase !== "done" ||
      state.pending?.award.id === group.show.awards[0].id)
      ? group.show
      : null;
  const groupMode = state.pending
    ? !!state.pending.group
    : !!groupShowing || round.length > 1;
  const running = groupShowing ? groupShowing.awards[0] : showing?.award;
  const unfinished =
    running && (groupShowing ?? showing)!.phase !== "done" ? running.id : null;
  useEffect(() => {
    onShow?.(unfinished);
    return () => onShow?.(null);
  }, [unfinished, onShow]);
  const groupAnimating = groupShowing?.phase === "draw";
  const groupRevealed =
    !!groupShowing &&
    groupShowing.phase !== "wait" &&
    groupShowing.phase !== "draw";
  const groupDrawing = (spinning && !groupRevealed) || groupAnimating;
  // What the row shows: the show's winners, rolling numbers, or the latest round.
  const groupRow: {
    key: string;
    number: number;
    color: Color;
    band?: BandColor;
    picture?: string;
  }[] = groupRevealed
    ? groupShowing.awards.map((a) => ({
        key: a.id,
        number: a.number,
        color: a.color,
        band: groupShowing.phase === "done" ? awardBand(a) : undefined,
        picture: cardSceneImage(a),
      }))
    : spinning
      ? (state.pending?.group ?? []).map((a, i) => ({
          key: a.id,
          number: rollingGroup[i] ?? a.number,
          color: a.color,
        }))
      : round.map((a) => ({
          key: a.id,
          number: a.number,
          color: a.color,
          band: awardBand(a),
          picture: cardSceneImage(a),
        }));
  const groupBare = groupRevealed && groupShowing.phase !== "done";
  const groupAnnounced = groupRevealed
    ? groupShowing.phase === "done"
      ? groupShowing.awards
      : null
    : !spinning
      ? round
      : null;
  const { perLine, fontSize: groupFontSize } = groupRowLayout(
    groupRow.map((r) => r.number),
  );
  // The last round stays on as the new draw begins, in place of rolling numbers too.
  const lastRound =
    round.length > 0 &&
    !revealed &&
    !groupRevealed &&
    opensOnLastRound(state) ? (
      <LastRound state={state} awards={round} />
    ) : null;
  // Before the first draw. As it begins the gate gives way to the stage, which stands
  // empty until the show starts (OPENING_MS).
  const waiting = !winner && !spinning && !showing && !groupShowing;
  const opening =
    !!state.pending?.startAt &&
    !animating &&
    !revealed &&
    !groupAnimating &&
    !groupRevealed;
  // Prizes drawn so far. A round counts from the moment its numbers are out, which can be
  // just before it is saved.
  const given =
    activeAwards(state).length +
    (revealed || groupRevealed ? pendingAwards(state).length : 0);
  const centre = `display-center ${lastRound ? "last-round" : ""}`;
  if (groupMode) {
    return (
      <div
        className={`draw-display presentation-display ${groupDrawing ? "is-spinning" : ""} ${groupAnimating ? "is-animating" : ""} ${groupRow.length && !opening ? "has-result" : ""} ${sceneClass(state)}`}
      >
        {STAGE_DECOR}
        <div ref={fxRef} className="draw-fx" aria-hidden="true" />
        <div ref={group.fxRef} className="group-fx" aria-hidden="true" />
        <canvas ref={canvasRef} className="draw-confetti" aria-hidden="true" />
        <canvas
          ref={group.canvasRef}
          className="draw-confetti"
          aria-hidden="true"
        />
        <WaitingGate waiting={waiting} again={roundCount(state) > 0} />
        <RoundLabel
          given={given}
          drawing={groupDrawing}
          trialName={trialName}
        />
        <div className="display-topline">
          {groupDrawing && (
            <span className="live-label">
              <i />
              SHARING A LITTLE CHRISTMAS JOY
            </span>
          )}
        </div>
        <div className={centre} aria-busy={groupDrawing}>
          {lastRound ? (
            lastRound
          ) : groupAnimating || opening ? null : (
            <>
              <div
                ref={group.rowRef}
                className="group-row"
                style={{ "--group-fs": groupFontSize } as CSSProperties}
              >
                {groupRow.map((r, i) => (
                  <Fragment
                    key={group.show?.skipped ? `${r.key}-final` : r.key}
                  >
                    {i === perLine && <i className="group-break" />}
                    <div
                      className={`result-card group-card ${groupBare ? "is-bare" : ""}`}
                      style={{ "--card-scene": r.picture } as CSSProperties}
                    >
                      <div
                        className={`winning-number award-number ${groupBare ? "is-bare" : ""}`}
                        data-testid="winning-number"
                        data-band={r.band}
                        style={r.band ? bandStyle(r.band) : undefined}
                      >
                        {numberLabel(r.number)}
                      </div>
                      {r.band && (
                        <CardSnow
                          seed={r.key}
                          kind={cardSnowKind(state, r.key)}
                        />
                      )}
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
      className={`draw-display presentation-display ${drawing ? "is-spinning" : ""} ${animating ? "is-animating" : ""} ${result && !opening ? "has-result" : ""} ${waiting ? "is-waiting" : ""} ${sceneClass(state)}`}
    >
      {STAGE_DECOR}
      <div ref={fxRef} className="draw-fx" aria-hidden="true" />
      <div ref={group.fxRef} className="group-fx" aria-hidden="true" />
      <canvas ref={canvasRef} className="draw-confetti" aria-hidden="true" />
      <canvas
        ref={group.canvasRef}
        className="draw-confetti"
        aria-hidden="true"
      />
      <WaitingGate waiting={waiting} again={roundCount(state) > 0} />
      <RoundLabel
        given={given}
        drawing={drawing}
        trialName={trialName}
      />
      <div className="display-topline">
        {drawing && (
          <span className="live-label">
            <i />
            SHARING A LITTLE CHRISTMAS JOY
          </span>
        )}
      </div>
      <div
        className={`${centre} ${announced?.special && !lastRound ? "has-special" : ""}`}
        aria-busy={drawing}
      >
        {lastRound ? (
          lastRound
        ) : animating || opening ? null : result ? (
          <>
            <div
              key={show?.skipped ? "final" : "live"}
              ref={cardRef}
              className={`result-card ${revealed ? "is-new" : ""} ${bare ? "is-bare" : ""} ${pictured?.special ? "is-special" : ""}`}
              style={
                {
                  "--digit-scale": Math.min(
                    1,
                    3 / String(result.number).length,
                  ),
                  ...(pictured && cardSceneStyle(pictured)),
                } as CSSProperties
              }
            >
              <div
                className={`winning-number award-number ${bare ? "is-bare" : ""}`}
                data-testid="winning-number"
                data-band={showNumberColor ? resultBand : undefined}
                style={showNumberColor ? bandStyle(resultBand) : undefined}
              >
                <CardNumber award={pictured} number={result.number} />
              </div>
              {/* A special prize has a frame of its own in place of the snow. */}
              {announced?.special ? (
                <SpecialCard key={announced.id} award={announced} />
              ) : (
                announced && (
                  <CardSnow
                    key={announced.id}
                    seed={announced.id}
                    kind={cardSnowKind(state, announced.id)}
                  />
                )
              )}
            </div>
          </>
        ) : null}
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
  open = false,
  onToggle,
  onShowAwards,
}: {
  state: DrawState;
  /** The Admin list folds down to its heading and the ribbon switch. */
  open?: boolean;
  onToggle?: () => void;
  /** The Admin list: turns the Presentation's ribbon on and off. */
  onShowAwards?: (show: boolean) => void;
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
        className={`presentation-history ${open ? "" : "collapsed"}`}
        aria-labelledby="recent-awards-title"
      >
        <div className="presentation-history-head">
          <h2>
            <button
              type="button"
              className="history-toggle"
              aria-expanded={open}
              aria-controls="recent-awards-list"
              onClick={onToggle}
            >
              <img
                className="presentation-recent-icon"
                src={presentationRecent}
                alt=""
                width={20}
                height={20}
              />
              <span id="recent-awards-title">รางวัลที่ประกาศแล้ว</span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
          </h2>
          {/* Changing it resizes the Presentation's stage, so not during a draw. */}
          <button
            type="button"
            role="switch"
            className="ribbon-switch"
            aria-checked={state.showAwards}
            disabled={!!state.pending}
            onClick={() => onShowAwards?.(!state.showAwards)}
          >
            แสดงบน Presentation
            <i aria-hidden="true" />
          </button>
        </div>
        <div id="recent-awards-list" className="history-body" hidden={!open}>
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
        </div>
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
    .map((r) => ({
      ...r,
      size: r.awards.length,
      awards: r.awards.filter(matches),
    }))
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
        บันทึกทุกผลอัตโนมัติ · ไฟล์ CSV มีหมายเลข สี Wristband ของรางวัล เวลา และผลที่ยกเลิก
        เปิดได้ใน Excel และ Google Sheets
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
  // A redraw is from the group its round was drawn from, not the one picked by now.
  const sameGroup = reset
    ? ""
    : `จาก ${{ all: "All", members: "Members", guests: "Guests" }[confirmation.award.special ? "guests" : confirmation.award.mode]} เหมือนรอบเดิม`;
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
                ? ` จากนั้นสุ่มใหม่ ${confirmation.round.length} เบอร์${sameGroup}`
                : ` จากนั้นสุ่มรอบใหม่${sameGroup} ซึ่งอาจได้หมายเลขเดิมอีกครั้ง`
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
/** The big button in the middle of the song's picture on the Admin: it starts the song,
    and the same place pauses it. While the song plays it shows only for a moment after
    the pointer moves, so the picture stays clear. */
function PerformancePlay({
  id,
  player,
}: {
  id: PerformanceId;
  player: ReturnType<typeof usePerformancePlayer>;
}) {
  const [near, setNear] = useState(false);
  const leave = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(leave.current), []);
  const mine = player.current === id;
  const playing = mine && player.playing;
  const fresh = !mine || player.ended;
  const label = playing
    ? "หยุดชั่วคราว"
    : !mine
      ? "เริ่มเพลง"
      : player.ended
        ? "เล่นอีกครั้ง"
        : "เล่นต่อ";
  const hide = () => {
    window.clearTimeout(leave.current);
    setNear(false);
  };
  return (
    <div
      className={`performance-play ${playing ? "is-playing" : ""} ${near ? "is-near" : ""}`}
      onPointerMove={() => {
        window.clearTimeout(leave.current);
        leave.current = window.setTimeout(() => setNear(false), 1800);
        setNear(true);
      }}
      onPointerLeave={hide}
    >
      <button
        type="button"
        onClick={() => {
          hide();
          if (playing) player.pause();
          else player.play(id, fresh);
        }}
      >
        <span className="performance-play-icon" aria-hidden="true">
          {playing ? (
            <Pause size={34} fill="currentColor" />
          ) : (
            <Play size={34} fill="currentColor" />
          )}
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
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("is-presentation", presentation);
  }, [presentation]);
  useShareScreenSize(presentation && !inPreviewFrame);
  const frameTrial = useFrameTrial();
  usePreviewAhead(!presentation);
  const setupRequired =
    state.counts.red === 0 &&
    state.counts.blue === 0 &&
    state.awards.length === 0;
  const [requestedPage, setPage] = useState<Page>(pageFromHash);
  // Slides can be shown before anyone is registered.
  const page =
    setupRequired && requestedPage !== "powerpoint" ? "draw" : requestedPage;
  const slidesPage = !presentation && page === "powerpoint";
  const slidesKept = useLinger(slidesPage);
  // Leaving the slides puts every screen on standby (openSlides). That takes a moment to be
  // saved, and until it is this window is on standby already: it would bring the draw's
  // preview out only to put it away again.
  const closingSlides =
    slidesKept && !slidesPage && state.slides.open && !state.pending;
  const onStage =
    state.performance ??
    (closingSlides ? { id: STANDBY_ID, startedAt: 0 } : null);
  // The PowerPoint page is on a song's own page.
  const slideSong =
    !presentation && page === "powerpoint" && !state.pending
      ? deckOf(state.slides)[state.slides.page].song
      : undefined;
  // Background music pauses for a song, but keeps playing behind the standby screen.
  const adminMusic = useAdminMusic(!presentation, !!slideSong);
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
  // The announced winners start folded away on every launch.
  const [showWinners, setShowWinners] = useState(false);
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
      if (setupRequired && nextPage !== "draw" && nextPage !== "powerpoint") {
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
  // The slides went on from the song's page, or were left: its song goes too.
  const { stop: stopSong, current: songId } = performer;
  const songRef = useRef(songId);
  songRef.current = songId;
  useEffect(() => {
    if (songRef.current !== null && songRef.current !== slideSong) stopSong();
  }, [slideSong, stopSong]);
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
    // The Admin around the preview frame saves the result.
    if (!state.pending || inPreviewFrame) return;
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
  // The show goes on after the winner is saved: the bare number, then its colour.
  // Until that is out, the draw button shows the result instead of drawing again.
  const [unfinishedShow, setUnfinishedShow] = useState<string | null>(null);
  // Presses meant for the show that land just after its end must not start a draw: the
  // button rests until they stop.
  const [settling, setSettling] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const settle = () => {
    window.clearTimeout(settleTimer.current);
    setSettling(true);
    settleTimer.current = window.setTimeout(
      () => setSettling(false),
      SETTLE_MS,
    );
  };
  const drawRunning = !!state.pending || !!unfinishedShow;
  const wasRunning = useRef(drawRunning);
  useLayoutEffect(() => {
    if (wasRunning.current === drawRunning) return;
    wasRunning.current = drawRunning;
    if (!drawRunning) return settle();
    window.clearTimeout(settleTimer.current);
    setSettling(false);
  }, [drawRunning]);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);
  const showResultNow = () => {
    if (state.pending || !unfinishedShow) return;
    void run(() => transact((s) => skipShow(s, unfinishedShow)));
  };
  const startDraw = async () => {
    if (
      busy ||
      drawRunning ||
      settling ||
      !previewReady ||
      !durationValid ||
      !canDrawWithWeight
    )
      return;
    setBusy(true);
    await run(() =>
      transact((s) =>
        withOpening(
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
      ),
    );
    setBusy(false);
  };
  const changeBrightness = (screen: DimmedScreen, brightness: number) =>
    void run(() => transact((s) => setBrightness(s, screen, brightness)));
  // Each screen is dimmed to a level of its own.
  const brightness = presentation ? state.brightness : state.adminBrightness;
  const dimElement = brightness < 100 && (
    <div
      className="screen-dim"
      style={{ opacity: 1 - brightness / 100 }}
      aria-hidden="true"
    />
  );
  const changeTheme = (theme: SceneTheme) =>
    void run(() => transact((s) => setTheme(s, theme)));
  const changeShowAwards = (show: boolean) =>
    void run(() => transact((s) => setShowAwards(s, show)));
  const showStandby = () =>
    void run(() => transact((s) => setPerformance(s, STANDBY_ID)));
  const backToDraw = () => run(() => transact((s) => setPerformance(s, null)));
  /** From the preview of the standby or a result: the draw, at its waiting scene. */
  const goToGate = () => {
    if (setupRequired) return openSetup();
    void run(() => transact(openGate));
  };
  // The PowerPoint page works like PowerPoint itself: while it is open, its slides are
  // what the Presentation shows, and leaving it puts every screen on standby.
  const slides = state.slides;
  const slidesUp =
    presentation && !inPreviewFrame && slides.open && !state.pending;
  // Only coming to that page or leaving it does so. A window left on it must not put the
  // slides over a result that was drawn from another one.
  const slidesFollowed = useRef<boolean | null>(null);
  useEffect(() => {
    if (presentation || storageError || slidesFollowed.current === slidesPage)
      return;
    // The slides wait for a draw under way.
    if (slidesPage && state.pending) return;
    slidesFollowed.current = slidesPage;
    if (slides.open !== slidesPage)
      void run(() => transact((s) => openSlides(s, slidesPage)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presentation, storageError, slidesPage, !!state.pending]);
  const turnSlides = (to: SlideTurn) =>
    // Turned from a window whose slides a draw has taken off: they are wanted again.
    void run(() => transact((s) => turnSlide(openSlides(s, true), to)));
  const changeSlides = (change: DeckChange | "restore") =>
    run(() => transact((s) => editSlides(s, change)));
  const changeSlidesFile = (picked: File | null) =>
    run(async () => {
      const upload = picked && (await uploadSlides(picked));
      await transact((s) => swapSlidesFile(s, upload));
      announce(
        upload
          ? `เปิด ${upload.name} แล้ว ${upload.count} หน้า`
          : "กลับมาใช้ไฟล์ที่มากับแอปแล้ว",
      );
      // The files that went before are of no more use.
      await keepUpload(upload?.id).catch(console.error);
    });
  const onSlidesError = (error: unknown) => {
    console.error(error);
    if (!(error instanceof LostSlides))
      return announce("เปิดสไลด์ไม่ได้ กรุณาลองเปิดแอปใหม่", true);
    void run(async () => {
      await transact((s) => swapSlidesFile(s, null));
      announce("ไม่พบไฟล์ที่อัปโหลดไว้ในเครื่องนี้ จึงใช้ไฟล์ที่มากับแอปแทน", true);
    });
  };
  // The one Presentation window is shared with the draw: it fades from one to the other.
  const slidesLayer = useSlidesLayer({
    up: slidesUp,
    cut: !presentation || !!state.pending,
    slides,
    theme: state.theme,
  });
  // What is not up on the Presentation waits behind what is, so that going from one to
  // the other drops no frames. The Admin draws the standby itself: its frame shows only
  // the draw.
  const standbyUp = presentation && !!onStage && !inPreviewFrame;
  const stageCovered = standbyUp || slidesLayer.covering;
  const stageBehind = useBehind(stageCovered, state.theme);
  const standbyBehind = useBehind(
    !standbyUp || slidesLayer.covering,
    state.theme,
  );
  const { pose, turn } = useStageBehind({
    covered: stageCovered,
    slides: slidesLayer.covering,
    result: !!winner,
    atGate: state.atGate,
  });
  // Made when it is first up, or while the slides are: not in the middle of a draw.
  const [standbyMade, setStandbyMade] = useState(false);
  if (stageCovered && !standbyMade) setStandbyMade(true);
  // The slide over the whole Admin window, for running the slides from this screen.
  const [slidesFull, setSlidesFull] = useState(false);
  useEffect(() => {
    if (!isFullscreen) setSlidesFull(false);
  }, [isFullscreen]);
  useEffect(() => {
    if (!slidesPage) setSlidesFull(false);
  }, [slidesPage]);
  const changeSlidesFull = (full: boolean) => {
    setSlidesFull(full);
    if (full !== isFullscreen) fullscreen();
  };
  /** From a slide that announces the draw: every screen goes to its waiting scene. */
  const leaveForDraw = () =>
    void run(async () => {
      if (setupRequired) announce("กรุณาตั้งจำนวนผู้เข้าร่วมก่อนจับรางวัล");
      // Before the page changes, which would put the screens on standby.
      else await transact((s) => openGate(openSlides(s, false)));
      if (slidesFull) changeSlidesFull(false);
      window.location.hash = "draw";
    });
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
    void run(() => transact((s) => setMode(s, mode)));
  };
  const changeGroupSize = (size: number) => {
    void run(() => transact((s) => setGroupSize(s, size)));
  };
  const changeSpecial = (prize: number) => {
    void run(() => transact((s) => setSpecial(s, prize)));
  };
  // What one press draws, as its button says it.
  const roundSize = state.special
    ? `รางวัลพิเศษ ${state.special}`
    : `${groupSize} เบอร์`;
  const pickRound = (pick: () => void) => {
    pick();
    setShowDrawSize(false);
    drawSizeButton.current?.focus();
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
        // Which scenes play is a choice for the show, not data of the round just run, and so
        // is what was changed about the slides.
        const freshState = setPerformance(
          {
            ...initialState(),
            scenesOff: state.scenesOff,
            slides: { ...state.slides, page: 0, open: false },
          },
          STANDBY_ID,
        );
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
          // The same kind of round again, from the group that kind is drawn from.
          const again = likeRoundOf(next, action.award, cancelled.length);
          const drawn = withAnimation(
            beginDraw(
              {
                ...again,
                prize: action.award.prize,
                allGuestWeight: pendingGuestWeight ?? next.allGuestWeight,
              },
              Date.now(),
              randomIndex,
              action.round ?? action.award,
            ),
          );
          return {
            // Screens standing at the gate go in through it first.
            ...(next.atGate ? withOpening(drawn) : drawn),
            groupSize: next.groupSize,
            special: next.special,
            mode: next.mode,
          };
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

  const fullscreenButton = (
    <button
      className="icon-button light"
      onClick={fullscreen}
      disabled={fullscreenBusy}
      title={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
      aria-label={isFullscreen ? "ย่อจากเต็มจอ" : "ขยายเต็มจอ"}
    >
      {isFullscreen ? <Minimize2 size={21} /> : <Maximize2 size={21} />}
    </button>
  );
  if (presentation) {
    // A trial brings its own round and winners; the look stays the show's.
    const shown = frameTrial.trial
      ? {
          ...frameTrial.trial.state,
          theme: state.theme,
          showAwards: state.showAwards,
        }
      : frameTrial.parked && state.pending
        ? // Out of sight no show starts: back in sight it is joined where it has got to.
          { ...state, pending: null }
        : pose
          ? { ...state, atGate: true }
          : state;
    const look = slidesLayer.covering
      ? "is-slides"
      : standbyUp
        ? "is-performance"
        : sceneClass(state);
    return (
      <div
        className={`presentation-shell ${look} ${slidesLayer.layer ? "has-slides" : ""}`}
      >
        {!inPreviewFrame && !slidesLayer.covering && errorBanner}
        {(slidesLayer.covering || standbyUp) && (
          <h1 className="sr-only">
            {slidesLayer.covering
              ? "สไลด์"
              : `หน้าพัก · ${performances[STANDBY_ID].song}`}
          </h1>
        )}
        <main
          className={`${sceneClass(state)} ${stageBehind}`}
          aria-hidden={stageCovered || undefined}
        >
          {/* The stage fills the screen; the page's name is for screen readers. */}
          <h1 className="sr-only" lang="en">
            Happy Christmas
          </h1>
          <div
            className={`presentation-layout ${state.showAwards ? "" : "no-ribbon"}`}
          >
            <DrawDisplay
              key={`${frameTrial.stageKey} ${turn}`}
              state={shown}
              trialName={frameTrial.trial?.name}
              onShow={
                inPreviewFrame && !frameTrial.trial ? reportShow : undefined
              }
            />
            {state.showAwards && <RecentAwards state={shown} strip />}
          </div>
        </main>
        {standbyMade && (
          <div
            className={`standby-screen ${standbyBehind}`}
            aria-hidden={!!standbyBehind || undefined}
          >
            <StandbyScreen theme={state.theme} />
          </div>
        )}
        {/* The Admin has its own controls and messages, and dims the frame itself. */}
        {!inPreviewFrame && (
          <>
            <footer className="presentation-footer">{fullscreenButton}</footer>
            {dimElement}
            {toastElement}
          </>
        )}
        {slidesLayer.layer}
      </div>
    );
  }

  const titles = {
    draw: "Draw console.",
    participants: "ผู้เข้าร่วมงาน",
    history: "ประวัติผู้ได้รับรางวัล",
    powerpoint: "Powerpoint",
  };
  // The Presentation can open on standby or a performance before anyone is registered.
  const presentationLocked = setupRequired && !onStage && !slides.open;
  const setupFull = setupView !== "closed";
  // In the header of the Live Draw and of the slides.
  const screenActions = (
    <>
      <a
        href={presentationLocked ? undefined : "/presentation"}
        onClick={presentationLocked ? undefined : adminMusic.startPresentation}
        target="_blank"
        rel="noopener"
        role="link"
        className="button live-presentation-link"
        aria-label={
          slidesPage ? "เปิด Presentation" : "เปิด Presentation จาก Live Draw"
        }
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
          (adminMusic.enabled ? "ปิดเพลงพื้นหลัง" : "เปิดเพลงพื้นหลัง")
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
        values={{
          admin: state.adminBrightness,
          presentation: state.brightness,
        }}
        onChange={changeBrightness}
      />
    </>
  );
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
                id: "powerpoint",
                icon: PresentationIcon,
                label: "Powerpoint",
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
      <div
        className={`main-shell ${slidesPage && slidesFull ? "has-full-slide" : ""}`}
      >
        <main className={`main-content on-${page}`}>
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
            {slidesKept && (
              <SlidesPage
                leaving={!slidesPage}
                slides={slides}
                theme={state.theme}
                full={slidesFull}
                actions={
                  <>
                    <ThemeControl value={state.theme} onChange={changeTheme} />
                    {screenActions}
                  </>
                }
                onTurn={turnSlides}
                onFull={changeSlidesFull}
                onEdit={changeSlides}
                onFile={changeSlidesFile}
                onFileError={onSlidesError}
                onDraw={leaveForDraw}
                songCover={
                  slideSong && (
                    <PerformancePlay id={slideSong} player={performer} />
                  )
                }
                songControls={
                  slideSong && (
                    <PerformanceControls id={slideSong} player={performer} />
                  )
                }
              />
            )}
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
                      <ThemeControl
                        value={state.theme}
                        onChange={changeTheme}
                      />
                      <div className="live-draw-actions">{screenActions}</div>
                    </div>
                    <div
                      className="mode-selector stage-tabs"
                      role="tablist"
                      aria-label="สิ่งที่แสดงบน Presentation"
                    >
                      {/* The standby screen comes first: it is up before anything else. */}
                      <button
                        role="tab"
                        type="button"
                        aria-selected={!!onStage}
                        className={onStage ? "selected" : ""}
                        disabled={!!state.pending}
                        onClick={() => {
                          if (!onStage) showStandby();
                        }}
                      >
                        <Sparkles size={15} aria-hidden="true" />
                        หน้าพัก{" "}
                        <span className="mode-count" lang="en">
                          Standby
                        </span>
                      </button>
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
                    </div>
                    {onStage ? (
                      <>
                        <div className="performance-preview">
                          <PerformanceStage
                            id={onStage.id}
                            startedAt={onStage.startedAt}
                            sceneTheme={state.theme}
                            preview
                          />
                          <button
                            className="button button-green preview-draw"
                            type="button"
                            title="ไปหน้ารอจับรางวัล"
                            aria-haspopup={setupRequired ? "dialog" : undefined}
                            onClick={goToGate}
                          >
                            <Gift size={16} aria-hidden="true" />
                            จับรางวัล
                          </button>
                        </div>
                        <PerformanceControls
                          id={onStage.id}
                          player={performer}
                        />
                      </>
                    ) : (
                      <PresentationPreview
                        trial={trial.trial}
                        stageKey={trial.stageKey}
                        onReady={setPreviewReady}
                        onShow={setUnfinishedShow}
                      >
                        {/* With a result on the stage: back to the waiting scene. */}
                        {winner &&
                          !state.atGate &&
                          !drawRunning &&
                          !trial.trial && (
                            <button
                              className={`button button-green preview-wait ${state.showAwards ? "over-ribbon" : ""}`}
                              type="button"
                              title="พาทุกจอกลับไปหน้ารอก่อนจับรางวัล"
                              onClick={goToGate}
                            >
                              <DoorOpen size={15} aria-hidden="true" />
                              หน้ารอ
                            </button>
                          )}
                      </PresentationPreview>
                    )}
                    <div className="draw-action-area" hidden={!!onStage}>
                      <div className="draw-mode-settings">
                        <p className="field-label" id="mode-label">
                          เลือกกลุ่มผู้ได้รับรางวัล
                        </p>
                        <div
                          className="mode-selector winner-group"
                          role="group"
                          aria-labelledby="mode-label"
                        >
                          {modes.map((m) => (
                            <button
                              key={m.id}
                              className={state.mode === m.id ? "selected" : ""}
                              style={
                                m.id === "all"
                                  ? undefined
                                  : pickedStyle(
                                      state.bandColors[
                                        m.id === "members" ? "red" : "blue"
                                      ],
                                    )
                              }
                              onClick={() => changeMode(m.id)}
                              aria-pressed={state.mode === m.id}
                              disabled={!!state.special && m.id !== "guests"}
                              title={
                                state.special && m.id !== "guests"
                                  ? "รางวัลพิเศษจับเฉพาะ Guests"
                                  : undefined
                              }
                            >
                              {state.mode === m.id ? (
                                <CheckCircle2 size={18} aria-hidden="true" />
                              ) : m.id === "all" ? (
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
                            {state.special
                              ? "รางวัลพิเศษจับเฉพาะ Guests เลือก 1–5 เบอร์เพื่อกลับไป All"
                              : currentMode.description}
                          </p>
                        )}
                      </div>
                      <div className="draw-submit-row">
                        <button
                          className="button draw-button"
                          // Still takes presses while it rests: each one starts the rest over.
                          aria-disabled={settling || undefined}
                          onClick={() => {
                            if (settling) settle();
                            else if (unfinishedShow) showResultNow();
                            else void startDraw();
                          }}
                          disabled={
                            !!state.pending ||
                            !!storageError ||
                            (!unfinishedShow &&
                              (busy ||
                                !previewReady ||
                                selectedLeft < groupSize ||
                                !durationValid ||
                                !canDrawWithWeight))
                          }
                        >
                          <Sparkles size={20} />
                          <span>
                            {state.pending
                              ? "กำลังส่งต่อความสุข..."
                              : unfinishedShow
                                ? "แสดงผลทันที"
                                : state.special
                                  ? `จับรางวัลพิเศษ ${state.special}`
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
                            aria-label={`จำนวนรางวัลต่อรอบ ${roundSize}`}
                            aria-expanded={showDrawSize}
                            aria-controls="draw-size-panel"
                            title="จำนวนรางวัลต่อรอบ"
                            disabled={!!state.pending}
                            onClick={() => {
                              closeDrawTiming();
                              setShowDrawSize(!showDrawSize);
                            }}
                          >
                            {state.special ? (
                              <Star size={16} aria-hidden="true" />
                            ) : (
                              <Users size={16} aria-hidden="true" />
                            )}
                            {roundSize}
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
                                    !state.special && groupSize === size
                                      ? "selected"
                                      : ""
                                  }
                                  aria-pressed={
                                    !state.special && groupSize === size
                                  }
                                  disabled={!!state.pending}
                                  onClick={() =>
                                    pickRound(() => changeGroupSize(size))
                                  }
                                >
                                  {size} เบอร์
                                </button>
                              ))}
                              {SPECIALS.map((scene, i) => (
                                <button
                                  key={scene}
                                  type="button"
                                  className={`special-size ${state.special === i + 1 ? "selected" : ""}`}
                                  aria-pressed={state.special === i + 1}
                                  disabled={!!state.pending}
                                  onClick={() =>
                                    pickRound(() => changeSpecial(i + 1))
                                  }
                                >
                                  <Star size={14} aria-hidden="true" />
                                  <span>
                                    รางวัลพิเศษ {i + 1}
                                    <small>{ANIMATIONS[scene].name}</small>
                                  </span>
                                </button>
                              ))}
                            </div>
                            <p className="field-hint">
                              {state.special
                                ? `รางวัลพิเศษจับ 1 เบอร์ แต่ละรางวัลมีฉากของตัวเอง ฉากนี้ยาว ${ownDrawMs(specialScene(state.special)) / 1000} วินาที`
                                : "มากกว่า 1 เบอร์ใช้แอนิเมชันกลุ่ม แต่ละจำนวนเบอร์ตั้งเวลาแยกกันที่ปุ่มนาฬิกา"}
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
                          // The scene of the special prize has a length of its own.
                          disabled={!!state.special}
                          title={
                            state.special
                              ? "รางวัลพิเศษใช้เวลาตามฉาก"
                              : "ตั้งเวลาแอนิเมชัน"
                          }
                          onClick={() => {
                            setShowDrawSize(false);
                            if (showDrawTiming) closeDrawTiming();
                            else setShowDrawTiming(true);
                          }}
                        >
                          <Clock3 size={16} aria-hidden="true" />
                          {(state.special
                            ? ownDrawMs(specialScene(state.special))
                            : durationValid
                              ? durationMs
                              : savedDurationMs) / 1000}{" "}
                          วิ
                        </button>
                        <button
                          ref={trialButton}
                          className="button draw-timing-toggle"
                          type="button"
                          aria-label="กำหนดแอนิเมชัน"
                          aria-expanded={trial.open}
                          aria-controls="trial-panel"
                          title="กำหนดและทดลองแอนิเมชัน"
                          disabled={!!state.pending}
                          onClick={() => {
                            setShowDrawSize(false);
                            closeDrawTiming();
                            if (trial.open) closeTrial();
                            else trial.setOpen(true);
                          }}
                        >
                          <ListChecks size={16} aria-hidden="true" />
                          แอนิเมชัน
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
                  <RecentAwards
                    state={state}
                    open={showWinners}
                    onToggle={() => setShowWinners((shown) => !shown)}
                    onShowAwards={changeShowAwards}
                  />
                  {/* Over setup and winners, so the stage stays in view while the
                      animations are tried one after another. */}
                  {trial.open && !setupFull && (
                    <AnimationTrialPanel
                      trial={trial.trial}
                      defaultSize={state.special ? "special" : groupSize}
                      onStart={(index, size) => {
                        trial.start(index, size);
                        // On a small screen the list can be below the stage.
                        document
                          .querySelector(".draw-card .admin-preview")
                          ?.scrollIntoView?.({ block: "nearest" });
                      }}
                      scenesOff={state.scenesOff}
                      onTick={(set, ids, on, all) =>
                        void run(() =>
                          transact((s) => setScenesOn(s, set, ids, on, all)),
                        )
                      }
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
          brightness={brightness}
        />
      )}
      {toastElement}
      {dimElement}
    </div>
  );
}
