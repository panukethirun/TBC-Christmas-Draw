import { useEffect, useState } from "react";
import type { CSSProperties, RefObject } from "react";
import type { LyricScene } from "./lyrics/iAmAC";
import "./lyrics.css";

/** Where the song is, as last heard from the Admin window. */
export type SongClock = {
  time: number;
  /** performance.now() when `time` was heard. */
  at: number;
  playing: boolean;
  known: boolean;
};
export const songTime = (c: SongClock) =>
  c.playing ? c.time + (performance.now() - c.at) / 1000 : c.time;

const delay = (at: number, base: number) => `${(at - base).toFixed(3)}s`;

/* The lyrics are drawn as large as the widest line allows. Widths are in em of the
   line's font, measured roughly for Manrope Bold: words ~0.6em a character, a
   spelled letter with its dash ~1.3em, both spells drawn 1.14 times larger. */
const leadWidth = (words: string[]) =>
  words.join(" ").length * 0.6 + (words.length - 1) * 0.32;
const spellWidth = (word: string) => (word.length * 1.3 - 0.5) * 1.14;
function fitSize(scene: LyricScene, sameLine: boolean) {
  const [primary, second] = scene.spell;
  const lines = sameLine
    ? [leadWidth(scene.lead) + 0.32 + spellWidth(primary.word)]
    : [leadWidth(scene.lead), spellWidth(primary.word)];
  if (second) lines.push(spellWidth(second.word));
  const widest = Math.max(...lines);
  // Never taller than fits three lines and a crown on screen.
  return `min(${lines.length > 2 ? 13 : 16}cqh, ${(90 / widest).toFixed(2)}cqw)`;
}

function Heart() {
  return (
    <svg className="lyric-heart-art" viewBox="0 0 24 24" aria-hidden="true">
      <path
        pathLength={1}
        d="M12 21s-7.2-4.5-9.6-9.1C.6 8.3 2.7 4 6.7 4c2.3 0 3.9 1.3 5.3 3.2C13.4 5.3 15 4 17.3 4c4 0 6.1 4.3 4.3 7.9C19.2 16.5 12 21 12 21Z"
      />
    </svg>
  );
}
function Crown() {
  return (
    <svg className="lyric-crown-art" viewBox="0 0 48 34" aria-hidden="true">
      <path d="M4 27 2 8l11 9 11-15 11 15 11-9-2 19Z" />
      <rect x="4" y="27" width="40" height="5" rx="1.5" />
      <circle className="lyric-jewel" cx="24" cy="20" r="3" />
      <circle className="lyric-jewel is-green" cx="13" cy="22" r="2.2" />
      <circle className="lyric-jewel is-green" cx="35" cy="22" r="2.2" />
      <circle cx="2" cy="7" r="2.2" />
      <circle cx="24" cy="2.5" r="2.4" />
      <circle cx="46" cy="7" r="2.2" />
    </svg>
  );
}

function Spell({
  spell,
  base,
  icon,
}: {
  spell: LyricScene["spell"][number];
  base: number;
  icon?: LyricScene["icon"];
}) {
  const last = spell.at[spell.at.length - 1];
  return (
    <span
      className={`lyric-spell is-${spell.color}`}
      style={{ "--done": delay(last + 0.3, base) } as CSSProperties}
      aria-label={spell.word}
    >
      {icon === "heart" && (
        <span
          className="lyric-icon lyric-heart"
          style={{ "--d": delay(spell.at[0], base) } as CSSProperties}
        >
          <Heart />
        </span>
      )}
      {[...spell.word].map((letter, i) => (
        <span
          key={i}
          className="lyric-letter"
          aria-hidden="true"
          style={{ "--d": delay(spell.at[i], base) } as CSSProperties}
        >
          {i > 0 && (
            <span
              className="lyric-dash"
              // The dash comes between two letters, as it is sung.
              style={
                {
                  "--d": delay((spell.at[i - 1] + spell.at[i]) / 2, base),
                } as CSSProperties
              }
            >
              -
            </span>
          )}
          <b>{letter}</b>
        </span>
      ))}
    </span>
  );
}

function SceneView({
  scene,
  clock,
  first,
}: {
  scene: LyricScene;
  clock: RefObject<SongClock>;
  first: boolean;
}) {
  // Fixed when the scene is drawn: later renders must not move its timing.
  const [base] = useState(() => songTime(clock.current));
  const [primary, second] = scene.spell;
  // Short words stay beside the lead words; a long one gets its own line.
  const sameLine = !!second || primary.word.length <= 5;
  const lead = scene.lead.map((word, i) => (
    <span
      key={i}
      className="lyric-word"
      style={{ "--d": delay(scene.leadAt[i], base) } as CSSProperties}
    >
      {word}
    </span>
  ));
  return (
    <div
      className={`lyric-scene ${first ? "is-first" : ""}`}
      style={
        {
          "--exit": delay(scene.end - 0.32, base),
          "--fit": fitSize(scene, sameLine),
        } as CSSProperties
      }
    >
      {scene.icon === "crown" && (
        <span
          className="lyric-icon lyric-crown"
          style={
            {
              "--d": delay(scene.leadAt[scene.leadAt.length - 1], base),
            } as CSSProperties
          }
        >
          <Crown />
        </span>
      )}
      <div className="lyric-line">
        {lead}
        {sameLine && <Spell spell={primary} base={base} icon={scene.icon} />}
      </div>
      {!sameLine && (
        <div className="lyric-line">
          <Spell spell={primary} base={base} icon={scene.icon} />
        </div>
      )}
      {second && (
        <div className="lyric-line">
          <Spell spell={second} base={base} />
        </div>
      )}
    </div>
  );
}

function Title({
  clock,
  exitAt,
  song,
}: {
  clock: RefObject<SongClock>;
  exitAt: number;
  song: string;
}) {
  const [base] = useState(() => songTime(clock.current));
  return (
    <div
      className="lyric-title"
      style={{ "--exit": delay(exitAt, base) } as CSSProperties}
    >
      <strong lang="en">{song}</strong>
    </div>
  );
}

/** The lyrics, timed to the song the Admin window plays. Each scene is drawn once
    with CSS animation delays measured from the song's position, so it stays in
    step without redrawing every frame; a seek or a pause draws it again. */
export function Lyrics({
  scenes,
  clock,
  epoch,
  song,
}: {
  scenes: LyricScene[];
  clock: RefObject<SongClock>;
  epoch: number;
  song: string;
}) {
  // -1: before the first line (or the song's place is not known yet).
  const [index, setIndex] = useState(-1);
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const c = clock.current;
      const t = songTime(c);
      const next = !c.known
        ? -1
        : t < scenes[0].start - 0.05
          ? -1
          : scenes.findIndex((s) => t >= s.start - 0.05 && t < s.end);
      setIndex((previous) => (previous === next ? previous : next));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [clock, scenes]);

  const paused = clock.current.known && !clock.current.playing;
  return (
    <div className={`lyrics ${paused ? "is-paused" : ""}`}>
      {index === -1 && (
        <Title
          key={`title-${epoch}`}
          clock={clock}
          exitAt={scenes[0].start - 0.7}
          song={song}
        />
      )}
      {index >= 0 && (
        <SceneView
          key={`${index}-${epoch}`}
          scene={scenes[index]}
          clock={clock}
          first={index === 0}
        />
      )}
    </div>
  );
}
