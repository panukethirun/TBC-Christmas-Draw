import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import sleighRideUrl from "./assets/performances/sleigh-ride.m4a";
import celebrationUrl from "./assets/performances/celebration.m4a";
import liftUpUrl from "./assets/performances/lift-up-your-voice.m4a";
import iAmACUrl from "./assets/performances/i-am-a-c.m4a";
import Snowfall from "./Snowfall";
import { MoreSnow } from "./SlideSnow";
import { Lyrics, songTime } from "./Lyrics";
import type { SongClock } from "./Lyrics";
import { iAmACLyrics } from "./lyrics/iAmAC";
import { IAmACDecor } from "./IAmACDecor";
import { PerformanceFireworks } from "./PerformanceFireworks";
import { PerformanceStars } from "./PerformanceStars";
import { PerformanceTown } from "./PerformanceTown";
import { Standby } from "./Standby";
import type { PerformanceId, SceneTheme } from "./domain";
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

const Line = ({ d, w }: { d: string; w: number }) => (
  <path className="perf-line" d={d} style={{ "--w": w } as CSSProperties} />
);

/* A reindeer at full gallop, facing right. */
function Reindeer() {
  return (
    <>
      <Line
        w={7.5}
        d="M72 90C58 104 46 112 30 121M130 86C146 92 158 89 171 96M60 84C48 100 36 107 14 107M122 88C136 104 152 105 161 118"
      />
      <Line
        w={4.8}
        d="M147 26C146 14 138 5 124 3M142 13C148 7 150 0 148-8M133 6C137 0 137-7 133-13M149 22C155 16 161 15 167 9"
      />
      <path d="M44 77C31 74 22 64 24 52C35 53 46 62 50 70Z" />
      <path d="M37 84C33 69 45 61 60 61C78 61 97 67 111 60C123 54 131 43 137 32C141 24 149 20 157 23C165 26 171 31 179 36C184 40 182 46 176 47C168 48 161 48 156 52C151 58 150 68 146 80C141 94 131 101 118 102C100 103 86 95 70 97C53 100 40 99 37 84Z" />
      <path d="M145 32C137 24 129 23 123 27C128 35 137 38 146 37Z" />
    </>
  );
}

/* A box with a lid wider than itself, standing at (x, y), the middle of its foot. */
type PresentBox = {
  x: number;
  y: number;
  w: number;
  h: number;
  turn?: number;
  bow?: boolean;
};
function Present({ x, y, w, h, turn = 0, bow }: PresentBox) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x={-w / 2} y={8 - h} width={w} height={h - 8} rx="1.2" />
      <rect x={-w / 2 - 2.4} y={-h} width={w + 4.8} height="8.6" rx="1.6" />
      {bow && (
        <path
          transform={`translate(0 ${-h})`}
          d="M0 1C-4-1-12-1-12-6C-12-12-3-10 0-2C3-10 12-12 12-6C12-1 4-1 0 1Z"
        />
      )}
    </g>
  );
}
// The gaps between the boxes are what tells them apart, as they are all one gold.
const presents: PresentBox[] = [
  { x: 55, y: 49, w: 18, h: 21, turn: -14 },
  { x: 78, y: 50, w: 17, h: 25, turn: 8, bow: true },
  { x: 111, y: 108, w: 31, h: 38 },
  { x: 146, y: 108, w: 25, h: 29 },
  { x: 175, y: 107, w: 19, h: 23, turn: 5, bow: true },
  { x: 110, y: 67, w: 23, h: 26, turn: -4 },
  { x: 143, y: 76, w: 21, h: 24, turn: 5, bow: true },
  { x: 112, y: 38, w: 18, h: 19, turn: 5, bow: true },
];

/* A sleigh of presents and two reindeer: plain silhouettes, nothing drawn inside. */
function SleighShapes() {
  return (
    <>
      <g transform="translate(414 12) scale(0.84)">
        <Reindeer />
      </g>
      <g transform="translate(262 24) scale(0.84)">
        <Reindeer />
      </g>
      {/* The sack, and a pile of presents that fills the seat in front of it. */}
      <path d="M50 100C42 84 42 62 54 50H74C88 60 92 82 86 100Z" />
      {presents.map((box, i) => (
        <Present key={i} {...box} />
      ))}
      {/* The reins, from the front of the sleigh through both reindeer. */}
      <Line w={1.8} d="M214 76C256 98 310 108 366 88C420 104 470 92 518 76" />
      {/* The runners and the body. */}
      <Line w={4.4} d="M66 138 56 167M104 140V168M152 140 162 167" />
      <Line
        w={5.4}
        d="M10 166C60 170 140 170 190 167C226 164 246 144 240 124C235 111 220 114 223 125"
      />
      <path d="M22 72C26 102 32 135 62 140H168C198 139 218 122 221 94C223 77 216 65 204 65C195 65 191 73 195 79C200 87 199 97 187 103C172 110 144 105 124 105C99 105 88 100 82 82C77 66 60 52 41 53C27 54 20 62 22 72Z" />
    </>
  );
}
function Sleigh() {
  return (
    <svg className="perf-sleigh-art" viewBox="0 0 580 178" aria-hidden="true">
      {/* A dark rim behind it all, shown only while it passes the moon. */}
      <g className="perf-rim">
        <SleighShapes />
      </g>
      <SleighShapes />
    </svg>
  );
}

function Bell() {
  return (
    <svg viewBox="0 0 60 90" aria-hidden="true">
      <path className="perf-line" d="M30 0v18" />
      <path d="M30 16c-13 0-17 12-17 24 0 10-4 16-9 22h52c-5-6-9-12-9-22 0-12-4-24-17-24Z" />
      <circle cx="30" cy="66" r="6" />
      {/* Snow on its shoulders, under the bow; in the snow theme more of it, and on the rim. */}
      <path
        className="perf-snow"
        d="M15.4 27C15.6 19 22 13.6 30 13.6S44.4 19 44.6 27C43.6 30.4 40.6 30 39.6 27.4C38.4 24.8 35.6 25 34.8 28C33.8 32 29.6 32 28.8 28.4C28 25.4 25 25 23.8 27.6C22.2 31.4 16.6 31.6 15.4 27Z"
      />
      <g className="perf-snow is-heap">
        <path d="M13.6 33C13 20 20 11.6 30 11.6S47 20 46.4 33C45.4 37 41.8 36.6 40.8 33C39.8 29.6 36.6 29.8 35.8 33.6C34.8 39.4 29.2 39.4 28.2 34C27.4 30 24 29.6 22.8 33C21.4 37.6 14.8 38 13.6 33Z" />
        <path d="M2.6 62.4C2.4 58.6 6 57.4 7.6 54.4C9 51.6 12.4 52 12.8 55C13.2 57.4 17 57 18.4 59.4C19.4 61.2 18.4 62.6 16.8 62.6H4C3.2 62.6 2.6 62.6 2.6 62.4Z" />
        <path d="M57.4 62.4C57.6 58.6 54 57.4 52.4 54.4C51 51.6 47.6 52 47.2 55C46.8 57.4 42 57.4 40.4 59.6C39.4 61.2 40.4 62.6 42 62.6H56C56.8 62.6 57.4 62.6 57.4 62.4Z" />
      </g>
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

// Every candle is a voice of its own: the band its flame follows, and how loud that band
// is in the quiet and in the loud parts of the song.
const SINGS = [
  [3, 0.78, 0.94],
  [4, 0.76, 0.9],
  [5, 0.66, 0.84],
  [6, 0.56, 0.79],
  [7, 0.43, 0.69],
  [8, 0.37, 0.61],
  [9, 0.33, 0.53],
  [10, 0.32, 0.52],
  [11, 0.3, 0.5],
  [12, 0.28, 0.49],
] as const;
// Candles stand close together in a group at each side, so the song's name stays clear.
// x is the middle of the candle from its own side; those at the back come first.
const candles = [
  { side: "left", x: 6, h: 28, w: 4.6 },
  { side: "left", x: 12.4, h: 37, w: 5 },
  { side: "left", x: 18.6, h: 24, w: 4.6 },
  { side: "left", x: 9.2, h: 15, w: 4.8 },
  { side: "left", x: 24.2, h: 13, w: 4.4 },
  // The gap after this one leaves the fullscreen button in the corner readable.
  { side: "right", x: 4.2, h: 24, w: 4.6 },
  { side: "right", x: 12.8, h: 34, w: 5 },
  { side: "right", x: 19, h: 27, w: 4.6 },
  { side: "right", x: 15.8, h: 14, w: 4.8 },
  { side: "right", x: 24.8, h: 17, w: 4.4 },
].map((c, i) => ({ ...c, delay: -i * 0.37, sings: SINGS[(i * 3) % 10] }));
// Small lights that rise from the candles and gather at the star, more of them when the
// singing is loud. `left` is where one starts, `way` how far it is from there to the star.
const sparks = Array.from({ length: 32 }, (_, i) => {
  const left = i % 2 ? 78 + ((i * 7) % 19) : 3 + ((i * 7) % 17);
  return {
    left,
    way: 50 - left + ((i % 5) - 2) * 0.7,
    duration: 7 + ((i * 5) % 7),
    delay: -((i * 1.9) % 13),
    loud: i >= 16,
  };
});

/** Falling only in the snow theme. The same on every screen: no Math.random. */
const flakes = Array.from({ length: 40 }, (_, i) => {
  const part = (by: number) => (i * by) % 1;
  return {
    left: `${(part(0.618) * 100).toFixed(1)}%`,
    "--s": (0.4 + part(0.377) * 0.7).toFixed(2),
    "--o": (0.35 + part(0.731) * 0.4).toFixed(2),
    "--duration": `${(12 + part(0.459) * 10).toFixed(1)}s`,
    "--delay": `${(-part(0.283) * 22).toFixed(1)}s`,
  } as CSSProperties;
});

/** The backdrop the Presentation shows during a performance, also used as the
    Admin preview. It moves with the music the Admin window is playing. */
export function PerformanceStage({
  id,
  startedAt,
  preview = false,
  snowy = false,
  sceneTheme = "day",
}: {
  id: PerformanceId;
  startedAt: number;
  preview?: boolean;
  /** Among the slides on which it snows hard (snowyAt in slideDeck.ts). */
  snowy?: boolean;
  sceneTheme?: SceneTheme;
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
      data-scene={sceneTheme}
      data-audio="idle"
      data-testid="performance-stage"
      aria-label={
        standby ? `หน้าพัก · ${info.song}` : `การแสดงที่ ${id} · ${info.song}`
      }
      role="img"
    >
      <div className="perf-sky" />
      {!standby && <PerformanceStars />}
      <div className="perf-glow" />
      {!standby && (
        <div className="perf-flakes">
          {flakes.map((style, i) => (
            <i key={i} style={style} />
          ))}
        </div>
      )}
      {preview && <Snowfall contained />}
      {snowy && <MoreSnow theme={sceneTheme} shown />}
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
          <PerformanceFireworks />
          <PerformanceTown />
        </div>
      )}
      {info.theme === "candles" && (
        <div className="perf-theme">
          <div className="perf-rays" />
          <div className="perf-star-light" />
          <div className="perf-star">
            <Star />
          </div>
          {[false, true].map((loud) => (
            <div
              key={String(loud)}
              className={`perf-sparks ${loud ? "is-loud" : ""}`}
            >
              {sparks
                .filter((p) => p.loud === loud)
                .map((p, i) => (
                  <span
                    key={i}
                    className="perf-spark"
                    style={
                      {
                        left: `${p.left}%`,
                        "--way": p.way,
                        "--duration": `${p.duration}s`,
                        "--delay": `${p.delay}s`,
                      } as CSSProperties
                    }
                  />
                ))}
            </div>
          ))}
          <div className="perf-candles">
            {candles.map((c, i) => (
              <div
                key={i}
                className="perf-candle"
                style={
                  {
                    [c.side]: `calc(${c.x - c.w / 2} * var(--u))`,
                    "--h": `calc(${c.h} * var(--u))`,
                    "--w": `calc(${c.w} * var(--u))`,
                    "--delay": `${c.delay}s`,
                    "--band": `var(--b${c.sings[0]}, 0)`,
                    "--from": c.sings[1],
                    "--to": c.sings[2],
                  } as CSSProperties
                }
              >
                <span className="perf-flame" />
              </div>
            ))}
          </div>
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
      {standby && <Standby theme={sceneTheme} />}
      {/* "Celebration" has its fireworks alone. */}
      {!standby && info.theme !== "fireworks" && (
        <div className="perf-notes">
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
      )}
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
