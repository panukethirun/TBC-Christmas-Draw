import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import sleighRideUrl from "./assets/performances/sleigh-ride.m4a";
import celebrationUrl from "./assets/performances/celebration.m4a";
import liftUpUrl from "./assets/performances/lift-up-your-voice.m4a";
import iAmACUrl from "./assets/performances/i-am-a-c.m4a";
import Snowfall from "./Snowfall";
import { Lyrics, songTime } from "./Lyrics";
import type { SongClock } from "./Lyrics";
import { iAmACLyrics } from "./lyrics/iAmAC";
import { IAmACDecor } from "./IAmACDecor";
import { Standby } from "./Standby";
import type { PerformanceId, StandbyStyle } from "./domain";
import "./performance.css";

type Theme = "lyrics" | "sleigh" | "fireworks" | "candles" | "standby";
export const performances: Record<
  PerformanceId,
  // The standby screen has no track: it is shown without music of its own.
  { id: PerformanceId; song: string; theme: Theme; track: string | null }
> = {
  1: { id: 1, song: "I am a C", theme: "lyrics", track: iAmACUrl },
  2: {
    id: 2,
    song: "Lift Up Your Voice",
    theme: "candles",
    track: liftUpUrl,
  },
  3: { id: 3, song: "Sleigh Ride", theme: "sleigh", track: sleighRideUrl },
  4: { id: 4, song: "Celebration", theme: "fireworks", track: celebrationUrl },
  5: { id: 5, song: "Happy Christmas", theme: "standby", track: null },
};
export const hasTrack = (id: PerformanceId) => performances[id].track !== null;

/* The Admin window plays the song and sends its loudness to every screen, so the
   Presentation (which plays no sound of its own) can move with the music. */
const CHANNEL = "noel-performance-audio";
const BANDS = 16;
type AudioFrame = {
  id: PerformanceId;
  playing: boolean;
  /** Seconds into the song. */
  time: number;
  level: number;
  beat: number;
  bands: number[];
};
const openChannel = () =>
  typeof BroadcastChannel === "undefined"
    ? null
    : new BroadcastChannel(CHANNEL);

export type PerformancePlayer = ReturnType<typeof usePerformancePlayer>;

/** Admin only: one audio element for the performance songs. */
export function usePerformancePlayer(load: boolean) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const blobs = useRef(new Map<PerformanceId, string>());
  const graph = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(
    null,
  );
  const fade = useRef<number | undefined>(undefined);
  const [current, setCurrent] = useState<PerformanceId | null>(null);
  const currentRef = useRef<PerformanceId | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState({ at: 0, duration: 0 });
  const [error, setError] = useState(false);
  const [seekTick, setSeekTick] = useState(0);

  // Keep whole files in memory so the songs start at once and work offline.
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const urls = blobs.current;
    for (const p of Object.values(performances)) {
      if (!p.track) continue;
      void fetch(p.track, { signal: controller.signal })
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error())))
        .then((blob) => {
          if (!controller.signal.aborted)
            urls.set(p.id, URL.createObjectURL(blob));
        })
        .catch(() => undefined);
    }
    return () => {
      controller.abort();
      for (const url of urls.values()) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, [load]);

  // Route the song through an analyser once, inside the click that starts it.
  const connect = (audio: HTMLAudioElement) => {
    if (graph.current) {
      void graph.current.ctx.resume().catch(() => undefined);
      return;
    }
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.72;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      graph.current = { ctx, analyser };
      void ctx.resume().catch(() => undefined);
    } catch {
      // Without Web Audio the song still plays; the screens use their own motion.
    }
  };

  const clearFade = () => window.clearInterval(fade.current);

  const play = useCallback((id: PerformanceId, fromStart: boolean) => {
    const audio = audioRef.current;
    const track = performances[id].track;
    if (!audio || !track) return;
    clearFade();
    if (fromStart || currentRef.current !== id) {
      audio.src = blobs.current.get(id) ?? track;
      audio.currentTime = 0;
    }
    currentRef.current = id;
    setCurrent(id);
    setEnded(false);
    setError(false);
    audio.volume = 1;
    connect(audio);
    void audio.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(true);
    });
  }, []);

  const pause = useCallback(() => audioRef.current?.pause(), []);

  /** Jump within the loaded song; playing or paused stays as it was. */
  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || currentRef.current === null || !audio.getAttribute("src"))
      return;
    const duration = audio.duration || 0;
    const at = Math.max(0, duration ? Math.min(seconds, duration) : seconds);
    audio.currentTime = at;
    setTime({ at, duration });
    setSeekTick((n) => n + 1);
    if (!duration || at < duration - 0.25) setEnded(false);
  }, []);

  /** Fade the song out, then forget it. */
  const stop = useCallback((fadeMs = 900) => {
    const audio = audioRef.current;
    clearFade();
    const finish = () => {
      clearFade();
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
      currentRef.current = null;
      setCurrent(null);
      setPlaying(false);
      setEnded(false);
      setTime({ at: 0, duration: 0 });
    };
    if (!audio || audio.paused || fadeMs <= 0) return finish();
    const start = audio.volume;
    const began = performance.now();
    fade.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - began) / fadeMs);
      audio.volume = Math.max(0, start * (1 - t));
      if (t >= 1) finish();
    }, 40);
  }, []);

  useEffect(() => () => clearFade(), []);

  // Send the song's position and loudness to the screens, also while it is paused,
  // so they keep the lyrics where the song is and know it is still there.
  useEffect(() => {
    const channel = openChannel();
    if (!channel || current === null) return;
    const id = current;
    const analyser = graph.current?.analyser;
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const smooth = Array(BANDS).fill(0) as number[];
    let average = 0;
    let beat = 0;
    let quiet = 0;
    const send = () => {
      const audio = audioRef.current;
      const time = audio?.currentTime ?? 0;
      if (!audio || audio.paused) {
        // Paused: a slower heartbeat is enough.
        if (quiet++ % 12) return;
        channel.postMessage({
          id,
          playing: false,
          time,
          level: 0,
          beat: 0,
          bands: [],
        } satisfies AudioFrame);
        return;
      }
      quiet = 0;
      if (!analyser || !data) {
        channel.postMessage({
          id,
          playing: true,
          time,
          level: -1,
          beat: 0,
          bands: [],
        } satisfies AudioFrame);
        return;
      }
      analyser.getByteFrequencyData(data);
      // Log-spaced bands from ~40 Hz to ~14 kHz.
      const bins = data.length;
      const nyquist = (graph.current?.ctx.sampleRate ?? 44100) / 2;
      const bands = smooth.map((previous, i) => {
        const lo = Math.max(
          1,
          Math.floor(((40 * 350 ** (i / BANDS)) / nyquist) * bins),
        );
        const hi = Math.max(
          lo + 1,
          Math.floor(((40 * 350 ** ((i + 1) / BANDS)) / nyquist) * bins),
        );
        let sum = 0;
        for (let b = lo; b < Math.min(hi, bins); b++) sum += data[b];
        const value = Math.min(1, (sum / (hi - lo) / 255) ** 1.5 * 1.05);
        const next = value > previous ? value : previous * 0.82 + value * 0.18;
        smooth[i] = next;
        return Math.round(next * 1000) / 1000;
      });
      const bass = (bands[0] + bands[1] + bands[2] + bands[3]) / 4;
      const level = bands.reduce((a, b) => a + b, 0) / BANDS;
      average = average * 0.94 + bass * 0.06;
      beat = bass > average * 1.18 && bass > 0.18 ? 1 : beat * 0.86;
      channel.postMessage({
        id,
        playing: true,
        time,
        level: Math.round(level * 1000) / 1000,
        beat: Math.round(beat * 1000) / 1000,
        bands,
      } satisfies AudioFrame);
    };
    send();
    const timer = window.setInterval(send, 33);
    return () => {
      window.clearInterval(timer);
      channel.close();
    };
    // A seek or a pause sends a frame at once instead of waiting for the heartbeat.
  }, [current, playing, seekTick]);

  const element = load ? (
    <audio
      ref={audioRef}
      hidden
      preload="auto"
      aria-label="เพลงการแสดง"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => {
        setPlaying(false);
        setEnded(true);
      }}
      onLoadedMetadata={(e) =>
        setTime({ at: 0, duration: e.currentTarget.duration || 0 })
      }
      onTimeUpdate={(e) =>
        setTime({
          at: e.currentTarget.currentTime,
          duration: e.currentTarget.duration || 0,
        })
      }
      onError={() => {
        if (audioRef.current?.getAttribute("src")) setError(true);
      }}
    />
  ) : null;

  return {
    element,
    current,
    playing,
    ended,
    time,
    error,
    play,
    pause,
    seek,
    stop,
  };
}

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export { clock as performanceClock };

function Note({ kind }: { kind: number }) {
  return kind === 0 ? (
    <svg viewBox="0 0 24 32" aria-hidden="true">
      <ellipse cx="8" cy="25" rx="6.6" ry="4.9" transform="rotate(-22 8 25)" />
      <rect x="12.6" y="3" width="2.2" height="22" rx="1" />
      <path d="M14.8 3c.4 5.6 8.2 6.4 6.6 14.2-1.2-4.4-3.4-6.4-6.6-6.6Z" />
    </svg>
  ) : kind === 1 ? (
    <svg viewBox="0 0 36 32" aria-hidden="true">
      <ellipse cx="7" cy="26" rx="6.2" ry="4.6" transform="rotate(-22 7 26)" />
      <ellipse
        cx="27"
        cy="22"
        rx="6.2"
        ry="4.6"
        transform="rotate(-22 27 22)"
      />
      <rect x="11.4" y="5" width="2.1" height="21" rx="1" />
      <rect x="31.4" y="1" width="2.1" height="21" rx="1" />
      <path d="M11.4 5 33.5 1v5.2L11.4 10.2Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 32" aria-hidden="true">
      <ellipse cx="8" cy="25" rx="6.6" ry="4.9" transform="rotate(-22 8 25)" />
      <rect x="12.6" y="2" width="2.2" height="23" rx="1" />
    </svg>
  );
}

const notes = Array.from({ length: 12 }, (_, i) => ({
  kind: i % 3,
  left: `${(i * 23.7 + 6) % 92}%`,
  size: 2.6 + ((i * 5) % 7) * 0.45,
  duration: 9 + ((i * 7) % 8),
  delay: -((i * 2.3) % 16),
  drift: (i % 2 ? 1 : -1) * (3 + (i % 4)),
}));

function Sleigh() {
  return (
    <svg className="perf-sleigh-art" viewBox="0 0 380 120" aria-hidden="true">
      <g className="perf-reindeer">
        {[0, 1].map((n) => (
          <g key={n} transform={`translate(${214 + n * 82} ${n ? 2 : 8})`}>
            <ellipse cx="30" cy="34" rx="22" ry="9" />
            <path d="M44 30 55 13l6 2-10 19Z" />
            <ellipse
              cx="61"
              cy="14"
              rx="8"
              ry="4.2"
              transform="rotate(18 61 14)"
            />
            <path d="M8 31c-5-1-8 1-9 4 3-1 6 0 9 1Z" />
            <g className="perf-line">
              <path d="M57 10 53 1m1.5 4L49 3.5M59 9l2-9m-1 4 5-2.5" />
              <path d="M44 39 57 47M41 41 50 53M15 40 2 45M18 41 9 53" />
            </g>
          </g>
        ))}
        <path
          className="perf-line perf-harness"
          d="M140 58C175 50 200 46 224 42M296 38l12-4"
        />
      </g>
      <g className="perf-sleigh-body">
        <path d="M24 72C18 46 34 34 54 44l2 4h62c10 0 14-10 22-16l5 4c-6 10-8 30-24 36Z" />
        <circle cx="42" cy="40" r="11" />
        <rect x="50" y="26" width="17" height="17" rx="2" />
        <rect x="64" y="34" width="14" height="12" rx="2" />
        <path
          className="perf-line"
          d="M8 88h112c18 0 24-12 16-20M40 72v16M100 72v16"
        />
      </g>
    </svg>
  );
}

function Bell() {
  return (
    <svg viewBox="0 0 60 90" aria-hidden="true">
      <path className="perf-line" d="M30 0v18" />
      <path d="M30 16c-13 0-17 12-17 24 0 10-4 16-9 22h52c-5-6-9-12-9-22 0-12-4-24-17-24Z" />
      <circle cx="30" cy="66" r="6" />
      <path
        className="perf-bow"
        d="M30 20 16 11c-3 5-1 10 5 10Zm0 0 14-9c3 5 1 10-5 10Z"
      />
    </svg>
  );
}

/* The star over Bethlehem: long vertical rays, a smaller cross behind. */
function Star() {
  return (
    <svg viewBox="0 0 100 140" aria-hidden="true">
      <path
        className="perf-star-back"
        d="M50 30 58 42 70 50 58 58 50 70 42 58 30 50 42 42Z"
        transform="rotate(45 50 50)"
      />
      <path d="M50 0 55.5 44.5 92 50 55.5 55.5 50 140 44.5 55.5 8 50 44.5 44.5Z" />
      <circle cx="50" cy="50" r="5" fill="#fffbea" />
    </svg>
  );
}

const bursts = [
  { x: 22, y: 30, delay: 0, hue: "#f3d690" },
  { x: 76, y: 24, delay: 1.3, hue: "#fbf3dc" },
  { x: 50, y: 18, delay: 2.4, hue: "#9fd8b2" },
  { x: 36, y: 48, delay: 3.1, hue: "#f0a2a9" },
  { x: 86, y: 52, delay: 0.7, hue: "#f3d690" },
  { x: 12, y: 58, delay: 2, hue: "#fbf3dc" },
];
// Candles stand in two groups at the sides, so the song's name stays clear.
const candles = [
  { x: 4, h: 22, w: 4.2 },
  { x: 9.5, h: 30, w: 4.8 },
  { x: 15.5, h: 17, w: 4 },
  { x: 81, h: 19, w: 4 },
  { x: 86.5, h: 28, w: 4.8 },
  { x: 92.5, h: 21, w: 4.2 },
].map((c, i) => ({ ...c, delay: -i * 0.37 }));
// Small lights that rise from the candles.
const sparks = Array.from({ length: 16 }, (_, i) => ({
  left: `${i % 2 ? 78 + ((i * 7) % 19) : 3 + ((i * 7) % 17)}%`,
  duration: 7 + ((i * 5) % 7),
  delay: -((i * 1.9) % 12),
  drift: (i % 3) - 1,
}));
// Christmas baubles hanging from the top on strings of different lengths.
const baubles = [
  { x: 6, len: 12, size: 7, tone: "ruby" },
  { x: 15, len: 24, size: 9, tone: "gold" },
  { x: 26, len: 8, size: 6, tone: "green" },
  { x: 38, len: 17, size: 7.5, tone: "silver" },
  { x: 61, len: 10, size: 6.5, tone: "ruby" },
  { x: 72, len: 22, size: 9, tone: "green" },
  { x: 83, len: 9, size: 7, tone: "gold" },
  { x: 93, len: 18, size: 8, tone: "silver" },
].map((b, i) => ({ ...b, delay: -i * 0.53 }));

/** The backdrop the Presentation shows during a performance, also used as the
    Admin preview. It moves with the music the Admin window is playing. */
export function PerformanceStage({
  id,
  startedAt,
  preview = false,
  standbyStyle = "stable",
}: {
  id: PerformanceId;
  startedAt: number;
  preview?: boolean;
  standbyStyle?: StandbyStyle;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const info = performances[id];
  const lyrics = info.theme === "lyrics";
  const standby = info.theme === "standby";
  const clock = useRef<SongClock>({
    time: 0,
    at: 0,
    playing: false,
    known: false,
  });
  // Counts seeks, pauses and resumes, so the lyrics redraw where the song is.
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    const el = stage.current;
    const channel = openChannel();
    if (!el || !channel) return;
    let stale: number | undefined;
    const idle = () => {
      el.dataset.audio = "idle";
    };
    channel.onmessage = (event: MessageEvent<AudioFrame>) => {
      const frame = event.data;
      if (!frame || frame.id !== id) return;
      window.clearTimeout(stale);
      const c = clock.current;
      const jumped =
        !c.known ||
        c.playing !== frame.playing ||
        Math.abs(songTime(c) - frame.time) > 0.35;
      clock.current = {
        time: frame.time,
        at: performance.now(),
        playing: frame.playing,
        known: true,
      };
      if (jumped && lyrics) setEpoch((n) => n + 1);
      if (!frame.playing) {
        el.dataset.audio = "paused";
        el.style.setProperty("--level", "0");
        el.style.setProperty("--beat", "0");
        return;
      }
      // No analyser in the Admin window: keep the screen's own motion.
      if (frame.level < 0) {
        el.dataset.audio = "idle";
      } else {
        el.dataset.audio = "live";
        el.style.setProperty("--level", String(frame.level));
        el.style.setProperty("--beat", String(frame.beat));
        frame.bands.forEach((v, i) =>
          el.style.setProperty(`--b${i}`, String(v)),
        );
      }
      stale = window.setTimeout(idle, 1200);
    };
    return () => {
      window.clearTimeout(stale);
      channel.close();
    };
  }, [id, lyrics]);

  return (
    <div
      ref={stage}
      className={`performance-stage theme-${info.theme} ${preview ? "is-preview" : ""}`}
      data-audio="idle"
      data-testid="performance-stage"
      aria-label={
        standby ? `หน้าพัก · ${info.song}` : `การแสดงที่ ${id} · ${info.song}`
      }
      role="img"
    >
      <div className="perf-sky" />
      <div className="perf-glow" />
      {preview && <Snowfall contained />}
      {info.theme === "sleigh" && (
        <div className="perf-theme">
          <div className="perf-moon" />
          <div className="perf-bell perf-bell-left">
            <Bell />
          </div>
          <div className="perf-bell perf-bell-right">
            <Bell />
          </div>
          <div className="perf-sleigh">
            <div className="perf-trail">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} style={{ "--i": i } as CSSProperties} />
              ))}
            </div>
            <Sleigh />
          </div>
        </div>
      )}
      {info.theme === "fireworks" && (
        <div className="perf-theme">
          {baubles.map((b, i) => (
            <div
              key={i}
              className={`perf-bauble tone-${b.tone}`}
              style={
                {
                  left: `${b.x}%`,
                  "--len": `${b.len}cqh`,
                  "--size": `${b.size}cqh`,
                  "--delay": `${b.delay}s`,
                } as CSSProperties
              }
            >
              <i />
              <b />
            </div>
          ))}
          {bursts.map((b, i) => (
            <div
              key={i}
              className="perf-burst"
              style={
                {
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  "--delay": `${b.delay}s`,
                  "--hue": b.hue,
                } as CSSProperties
              }
            >
              {Array.from({ length: 14 }, (_, r) => (
                <i
                  key={r}
                  style={{ "--a": `${(r * 360) / 14}deg` } as CSSProperties}
                />
              ))}
            </div>
          ))}
        </div>
      )}
      {info.theme === "candles" && (
        <div className="perf-theme">
          <div className="perf-rays" />
          <div className="perf-star">
            <Star />
          </div>
          {sparks.map((p, i) => (
            <span
              key={i}
              className="perf-spark"
              style={
                {
                  left: p.left,
                  "--duration": `${p.duration}s`,
                  "--delay": `${p.delay}s`,
                  "--drift": p.drift,
                } as CSSProperties
              }
            />
          ))}
          {candles.map((c, i) => (
            <div
              key={i}
              className="perf-candle"
              style={
                {
                  left: `${c.x}%`,
                  "--h": `${c.h}cqh`,
                  "--w": `${c.w}cqh`,
                  "--delay": `${c.delay}s`,
                } as CSSProperties
              }
            >
              <span className="perf-flame" />
            </div>
          ))}
        </div>
      )}
      {lyrics && <IAmACDecor clock={clock} />}
      {lyrics && (
        <Lyrics
          scenes={iAmACLyrics}
          clock={clock}
          epoch={epoch}
          song={info.song}
        />
      )}
      {standby && <Standby key={standbyStyle} variant={standbyStyle} />}
      <div className="perf-notes" hidden={standby}>
        {notes.map((n, i) => (
          <span
            key={i}
            className="perf-note"
            style={
              {
                left: n.left,
                "--size": n.size,
                "--duration": `${n.duration}s`,
                "--delay": `${n.delay}s`,
                "--drift": n.drift,
              } as CSSProperties
            }
          >
            <Note kind={n.kind} />
          </span>
        ))}
      </div>
      <div className="perf-eq" aria-hidden="true" hidden={standby}>
        {Array.from({ length: BANDS * 2 }, (_, i) => {
          // Low notes in the middle, high notes towards both edges.
          const band = i < BANDS ? BANDS - 1 - i : i - BANDS;
          return (
            <i
              key={i}
              style={
                {
                  "--b": `var(--b${band}, 0)`,
                  "--n": band,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      {/* Songs without lyrics keep their name on screen for the whole performance. */}
      <div className="perf-title" key={startedAt} hidden={lyrics || standby}>
        <strong lang="en">{info.song}</strong>
      </div>
    </div>
  );
}
