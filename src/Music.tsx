import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import trackUrl from "./assets/jingle-bell-rock.mp3";

const preferenceKey = "noel-music-enabled";
const preferenceListeners = new Set<() => void>();
const notifyPreference = () =>
  preferenceListeners.forEach((listener) => listener());
let memoryPreference = true;

window.addEventListener("storage", (event) => {
  if (event.key === preferenceKey || event.key === null) notifyPreference();
});

function readPreference() {
  try {
    return localStorage.getItem(preferenceKey) !== "off";
  } catch {
    return memoryPreference;
  }
}

function setMusicEnabled(enabled: boolean) {
  memoryPreference = enabled;
  try {
    localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {
    // Keep the control usable in the current window if storage is unavailable.
  }
  notifyPreference();
}

function subscribePreference(listener: () => void) {
  preferenceListeners.add(listener);
  return () => {
    preferenceListeners.delete(listener);
  };
}

const useMusicEnabled = () =>
  useSyncExternalStore(subscribePreference, readPreference);

type PlayerStatus = "loading" | "ready" | "playing" | "blocked" | "error";

function useLoopingPlayer(load: boolean, playAutomatically: boolean) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<PlayerStatus>("loading");

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // The launch click must reach play() synchronously, even before preloading finishes.
    if (!audio.getAttribute("src")) audio.src = trackUrl;
    audio.volume = 0.35;
    void audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "blocked"
          : "error",
      );
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!load || !audio) return;
    setStatus("loading");
    const controller = new AbortController();
    let objectUrl: string | undefined;

    // Blobs let the player seek and loop using the cached complete file offline.
    void fetch(trackUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load bundled music");
        return response.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted || audio.getAttribute("src")) return;
        objectUrl = URL.createObjectURL(blob);
        audio.src = objectUrl;
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted && !audio.getAttribute("src"))
          setStatus("error");
      });

    return () => {
      controller.abort();
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [load]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!load || !audio) return;
    if (!playAutomatically) {
      audio.pause();
      if (status === "blocked") setStatus("ready");
    } else if (status === "ready" && audio.paused) play();
  }, [load, playAutomatically, play, status]);

  const element = load ? (
    <audio
      ref={audioRef}
      hidden
      loop
      aria-label="Jingle Bell Rock"
      onPlaying={() => setStatus("playing")}
      onPause={() => {
        if (audioRef.current?.getAttribute("src"))
          setStatus((previous) =>
            previous === "playing" ? "ready" : previous,
          );
      }}
      onError={() => {
        if (audioRef.current?.getAttribute("src")) setStatus("error");
      }}
    />
  ) : null;

  return { element, status, play };
}

/** suspended: a performance song is playing, so the background music waits. */
export function useAdminMusic(admin: boolean, suspended = false) {
  const enabled = useMusicEnabled();
  const [started, setStarted] = useState(false);
  const player = useLoopingPlayer(admin, started && enabled && !suspended);
  const playing = enabled && player.status === "playing";

  function start() {
    setStarted(true);
    if (!playing && !suspended) player.play();
  }

  return {
    enabled,
    startPresentation: () => {
      if (enabled) start();
    },
    toggle: () => {
      setMusicEnabled(!enabled);
      if (!enabled) start();
    },
    audio: player.element,
    warning:
      player.status === "error"
        ? "เปิดไฟล์เพลงไม่ได้"
        : player.status === "blocked"
          ? "ปิดแล้วเปิดเพลงอีกครั้งเพื่อเริ่มเสียง"
          : null,
  };
}
