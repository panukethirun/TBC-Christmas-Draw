import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import type { DrawState } from "./domain";
import "./preview-frame.css";

/* The Admin's preview is the Presentation itself: the same page, in a frame laid out at
   the size of the projector's window and scaled down. Whatever changes on the
   Presentation changes here too, with nothing to keep in step by hand. It is drawn at
   the Presentation's full resolution: drawn any smaller, its animations looked soft.

   The frame reads the saved state like any other window. Messages carry the rest: a
   trial goes in (it is never saved), and the show still running comes out.

   Loading that page takes a second or more, so it is loaded once: while the Admin shows
   something else the frame is parked out of sight, at rest, and comes back as it was. */

const FRAME_URL = "/presentation?preview";
/** This page is that frame. */
export const inPreviewFrame =
  window.location.pathname.startsWith("/presentation") &&
  new URLSearchParams(window.location.search).has("preview");

interface FrameTrial {
  name: string;
  state: DrawState;
}
type ToFrame = {
  type: "noel-preview-trial";
  trial: FrameTrial | null;
  stageKey: number;
  /** Out of sight: no show is to start. */
  parked: boolean;
};
type FromFrame =
  | { type: "noel-preview-ready" }
  | { type: "noel-preview-show"; awardId: string | null };

/* The open Presentation notes its window's size, so that the preview has its shape. */
const SIZE_KEY = "noel-presentation-size";
interface ScreenSize {
  width: number;
  height: number;
}
/** A full HD projector, until a Presentation is open. */
const DEFAULT_SIZE: ScreenSize = { width: 1920, height: 1080 };

export function parseScreenSize(raw: string | null): ScreenSize {
  const [width, height] = (raw ?? "").split("x").map(Number);
  // A minimized window can report next to nothing.
  return width >= 320 && height >= 240 ? { width, height } : DEFAULT_SIZE;
}
function readScreenSize() {
  try {
    return parseScreenSize(localStorage.getItem(SIZE_KEY));
  } catch {
    return DEFAULT_SIZE;
  }
}

/** On the Presentation: keeps its window's size noted while it is open. */
export function useShareScreenSize(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const store = (size: string | null) => {
      try {
        if (size) localStorage.setItem(SIZE_KEY, size);
        else localStorage.removeItem(SIZE_KEY);
      } catch {
        // The preview keeps its usual shape.
      }
    };
    const share = () => store(`${window.innerWidth}x${window.innerHeight}`);
    const leave = () => store(null);
    share();
    window.addEventListener("resize", share);
    window.addEventListener("pageshow", share);
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("resize", share);
      window.removeEventListener("pageshow", share);
      window.removeEventListener("pagehide", leave);
    };
  }, [active]);
}

function useScreenSize() {
  const [size, setSize] = useState(readScreenSize);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === SIZE_KEY || e.key === null) setSize(readScreenSize());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return size;
}

const tellAdmin = (message: FromFrame) =>
  window.parent.postMessage(message, window.location.origin);
/** Inside the frame: tells the Admin which award's show is still running. */
export const reportShow = (awardId: string | null) =>
  tellAdmin({ type: "noel-preview-show", awardId });

/** Inside the frame: the trial the Admin is playing, if any, and whether it is parked. */
export function useFrameTrial() {
  const [shown, setShown] = useState<Omit<ToFrame, "type">>({
    trial: null,
    stageKey: 0,
    parked: false,
  });
  useEffect(() => {
    if (!inPreviewFrame) return;
    const receive = (e: MessageEvent<ToFrame>) => {
      if (e.source !== window.parent || e.origin !== window.location.origin)
        return;
      if (e.data?.type === "noel-preview-trial")
        setShown({
          trial: e.data.trial,
          stageKey: e.data.stageKey,
          parked: !!e.data.parked,
        });
    };
    window.addEventListener("message", receive);
    tellAdmin({ type: "noel-preview-ready" });
    return () => window.removeEventListener("message", receive);
  }, []);
  return shown;
}

/* The Admin's one frame. An iframe taken out of the page loads again when it is put back;
   moveBefore() moves it with its page still running (Chrome and Edge 133, Electron 35).
   A browser without it loads the frame each time. */
let kept: HTMLIFrameElement | null = null;
/** How many times the page in the frame has loaded. */
let loads = 0;
/** Counts the shows cut off by parking: each gives the stage a new key, so nothing of it
    is left on the stage. */
let cutOff = 0;
/** A show is on its way in the frame. */
let playing = false;
/** A stage put up anew comes in over this long. It does so before it rests, not when it
    is back in sight. */
const SETTLE_MS = 2500;
let restTimer = 0;
let told: ToFrame = {
  type: "noel-preview-trial",
  trial: null,
  stageKey: 0,
  parked: true,
};
const watchers = new Set<() => void>();
const watchLoads = (fn: () => void) => {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
};

function tellFrame(message: Omit<ToFrame, "type">) {
  told = { type: "noel-preview-trial", ...message };
  if (loads) kept?.contentWindow?.postMessage(told, window.location.origin);
}
const fromFrame = (e: MessageEvent) =>
  !!kept &&
  e.source === kept.contentWindow &&
  e.origin === window.location.origin;
function hearReady(e: MessageEvent<FromFrame>) {
  if (!fromFrame(e)) return;
  if (e.data?.type === "noel-preview-show") playing = !!e.data.awardId;
  if (e.data?.type !== "noel-preview-ready") return;
  loads++;
  playing = false;
  kept!.classList.add("is-ready");
  tellFrame(told);
  if (told.parked) restIn(SETTLE_MS);
  watchers.forEach((fn) => fn());
}

function parkingPlace(): HTMLElement {
  const place = document.querySelector<HTMLElement>("body > .preview-parked");
  if (place) return place;
  const made = document.createElement("div");
  made.className = "preview-parked";
  made.setAttribute("aria-hidden", "true");
  made.inert = true;
  document.body.append(made);
  return made;
}
/** Still loading, the frame rests once it has loaded (hearReady). */
function restIn(ms: number) {
  window.clearTimeout(restTimer);
  const { classList } = parkingPlace();
  classList.remove("is-resting");
  if (!loads) return;
  if (ms)
    restTimer = window.setTimeout(() => classList.add("is-resting"), ms);
  else classList.add("is-resting");
}
function sizeFrame({ width, height }: ScreenSize, scale: number) {
  if (!kept) return;
  kept.style.width = `${width}px`;
  kept.style.height = `${height}px`;
  kept.style.transform = `scale(${scale})`;
}
function newFrame(host: HTMLElement) {
  loads = 0;
  kept = document.createElement("iframe");
  kept.className = "preview-frame";
  kept.title = "ตัวอย่างจอ Presentation";
  kept.tabIndex = -1;
  kept.src = FRAME_URL;
  window.addEventListener("message", hearReady);
  sizeFrame(readScreenSize(), 1);
  host.append(kept);
}
/** Moves the frame with its page running; false where it cannot be. */
function moveFrame(host: HTMLElement) {
  if (!kept?.isConnected || !("moveBefore" in host)) return false;
  try {
    host.moveBefore(kept, null);
    return true;
  } catch {
    return false;
  }
}
function bringFrame(host: HTMLElement) {
  if (moveFrame(host)) return;
  kept?.remove();
  newFrame(host);
}
function parkFrame() {
  const cut = playing || !!told.trial;
  if (cut) cutOff++;
  tellFrame({
    trial: null,
    stageKey: told.stageKey + (cut ? 1 : 0),
    parked: true,
  });
  restIn(cut ? SETTLE_MS : 0);
  if (moveFrame(parkingPlace())) return;
  kept?.remove();
  kept = null;
  loads = 0;
  playing = false;
}

/** On the Admin: loads the frame ahead of its first use, once the page itself is up. */
export function usePreviewAhead(active: boolean) {
  useEffect(() => {
    if (!active || typeof requestIdleCallback === "undefined") return;
    const idle = requestIdleCallback(() => {
      const place = parkingPlace();
      if (!kept && "moveBefore" in place) newFrame(place);
    });
    return () => cancelIdleCallback(idle);
  }, [active]);
}

/** A frame that has not answered by now does not hold the draw back. */
const READY_LIMIT_MS = 5000;

/** On the Admin: the Presentation, small. */
export function PresentationPreview({
  trial,
  stageKey,
  onReady,
  onShow,
  children,
}: {
  trial: FrameTrial | null;
  /** Changes when a trial is dropped, so the stage starts afresh. */
  stageKey: number;
  /** Told when the frame can play a show: a draw begun before that would go unseen. */
  onReady: (ready: boolean) => void;
  /** Told the award whose show is still on its way to the final card; null when none is. */
  onShow: (awardId: string | null) => void;
  /** The Admin's own controls over the picture. */
  children?: ReactNode;
}) {
  const screen = useScreenSize();
  const screenRef = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const ready = useSyncExternalStore(watchLoads, () => loads);
  const [scale, setScale] = useState(0);

  // First of the effects: the rest find the frame in its place.
  useLayoutEffect(() => {
    bringFrame(place.current!);
    return parkFrame;
  }, []);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setScale(el.clientWidth / screen.width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [screen.width]);
  useLayoutEffect(() => sizeFrame(screen, scale), [screen, scale]);

  useEffect(() => {
    const receive = (e: MessageEvent<FromFrame>) => {
      if (!fromFrame(e)) return;
      if (e.data?.type === "noel-preview-show") onShow(e.data.awardId);
    };
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      onShow(null);
    };
  }, [onShow]);

  const loaded = ready > 0;
  useEffect(() => {
    if (loaded) onReady(true);
    const timer = window.setTimeout(() => onReady(true), READY_LIMIT_MS);
    return () => {
      window.clearTimeout(timer);
      onReady(false);
    };
  }, [loaded, onReady]);

  const name = trial?.name;
  const state = trial?.state;
  // Before the paint, so that it does not come back with what it was parked with.
  useLayoutEffect(() => {
    tellFrame({
      trial: name !== undefined && state ? { name, state } : null,
      stageKey: stageKey + cutOff,
      parked: false,
    });
  }, [name, state, stageKey]);

  return (
    <div className="admin-preview">
      <div
        ref={screenRef}
        className="preview-screen"
        style={
          { "--screen-ratio": screen.width / screen.height } as CSSProperties
        }
      >
        <div ref={place} />
        {children}
      </div>
    </div>
  );
}
