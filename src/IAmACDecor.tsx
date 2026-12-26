import { useEffect, useRef } from "react";
import type { CSSProperties, RefObject } from "react";
import { fallingNotes } from "./fallingNotes";
import { songTime } from "./Lyrics";
import type { SongClock } from "./Lyrics";
import { iAmACIntro, pianoIntroEnd } from "./lyrics/iAmACIntro";
import { IAmACSky } from "./IAmACSky";
import { PianoGarland } from "./PianoGarland";
import "./i-am-a-c.css";

/* Decoration for "I am a C": a piano along the bottom, dressed with a garland, under a
   sky of its own. Through the intro its keys play the notes heard in the song, which come
   down into it from the top of the stage; then the piano gives way to the lyrics and
   the stage's level meter, with a little of the sky left behind them. */

const BANDS = 16;

// Five octaves from C2 (MIDI 36), low notes on the left. A black key follows C, D,
// F, G and A.
const WHITE = 35;
const LOWEST = 36;
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const band = (k: number) => Math.floor((k * BANDS) / WHITE);
const midiOf = (k: number) => LOWEST + 12 * Math.floor(k / 7) + SCALE[k % 7];
const whites = Array.from({ length: WHITE }, (_, k) => k);
const blacks = whites.filter(
  (k) => [0, 1, 3, 4, 5].includes(k % 7) && k < WHITE - 1,
);

export function IAmACDecor({ clock }: { clock: RefObject<SongClock> }) {
  const keyboard = useRef<HTMLDivElement>(null);
  const fall = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLDivElement>(null);

  // Follow the song: press the intro's notes, then hand over to the level meter.
  useEffect(() => {
    const board = keyboard.current;
    const stage = board?.closest<HTMLElement>(".performance-stage");
    if (!board || !stage || !fall.current || !front.current) return;
    const keys = new Map<number, HTMLElement>();
    board
      .querySelectorAll<HTMLElement>("[data-midi]")
      .forEach((el) => keys.set(Number(el.dataset.midi), el));
    const down = new Set<number>();
    const falling = fallingNotes(
      fall.current,
      front.current,
      board,
      keys,
      iAmACIntro,
    );
    // The song's place comes in small uneven steps; the notes glide over them.
    let glide = 0;
    let last = performance.now();
    let frame = 0;
    const tick = () => {
      const c = clock.current;
      const t = songTime(c);
      const past = c.known && t >= pianoIntroEnd;
      stage.dataset.piano = past ? "done" : "on";
      const playing = c.known && c.playing && !past;
      board.classList.toggle("is-playing", playing);
      const now = new Set<number>();
      if (playing)
        for (const [at, midi, hold] of iAmACIntro)
          if (t >= at && t < at + hold) now.add(midi);
      for (const midi of down)
        if (!now.has(midi)) keys.get(midi)?.classList.remove("is-down");
      for (const midi of now)
        if (!down.has(midi)) keys.get(midi)?.classList.add("is-down");
      down.clear();
      now.forEach((midi) => down.add(midi));
      const at = performance.now();
      if (c.playing) glide += (at - last) / 1000;
      last = at;
      const off = t - glide;
      glide = Math.abs(off) > 0.15 || !c.playing ? t : glide + off * 0.08;
      falling.draw(c.known ? glide : 0);
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      falling.stop();
      delete stage.dataset.piano;
    };
  }, [clock]);

  return (
    <div className="iac-decor" aria-hidden="true">
      <IAmACSky />
      <canvas className="iac-fall" ref={fall} />
      <div className="iac-piano">
        <div className="iac-keys" ref={keyboard}>
          <div className="iac-whites">
            {whites.map((k) => (
              <span
                key={k}
                className="iac-key"
                data-midi={midiOf(k)}
                style={
                  {
                    "--b": `var(--b${band(k)}, 0)`,
                    "--k": k,
                  } as CSSProperties
                }
              />
            ))}
          </div>
          {/* The black keys lie over the white ones, so each row can move freely. */}
          {blacks.map((k) => (
            <span
              key={k}
              className="iac-key is-black"
              data-midi={midiOf(k) + 1}
              style={
                {
                  left: `${((k + 1) * 100) / WHITE}%`,
                  "--b": `var(--b${band(k)}, 0)`,
                  "--k": k + 0.5,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="iac-front" ref={front}>
          <PianoGarland />
        </div>
      </div>
    </div>
  );
}
