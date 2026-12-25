import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { DrawState } from "./domain";
import "./preview-frame.css";

/* The Admin's preview is the Presentation itself: the same page, in a frame laid out at
   the size of the projector's window and scaled down. Whatever changes on the
   Presentation changes here too, with nothing to keep in step by hand. It is drawn at
   the Presentation's full resolution: drawn any smaller, its animations looked soft.

   The frame reads the saved state like any other window. Messages carry the rest: a
   trial goes in (it is never saved), and the show still running comes out. */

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

/** Inside the frame: the trial the Admin is playing, if any. */
export function useFrameTrial() {
  const [shown, setShown] = useState<Omit<ToFrame, "type">>({
    trial: null,
    stageKey: 0,
  });
  useEffect(() => {
    if (!inPreviewFrame) return;
    const receive = (e: MessageEvent<ToFrame>) => {
      if (e.source !== window.parent || e.origin !== window.location.origin)
        return;
      if (e.data?.type === "noel-preview-trial")
        setShown({ trial: e.data.trial, stageKey: e.data.stageKey });
    };
    window.addEventListener("message", receive);
    tellAdmin({ type: "noel-preview-ready" });
    return () => window.removeEventListener("message", receive);
  }, []);
  return shown;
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
  const frame = useRef<HTMLIFrameElement>(null);
  // How many times the page in the frame has loaded.
  const [ready, setReady] = useState(0);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setScale(el.clientWidth / screen.width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [screen.width]);

  useEffect(() => {
    const receive = (e: MessageEvent<FromFrame>) => {
      if (
        !frame.current ||
        e.source !== frame.current.contentWindow ||
        e.origin !== window.location.origin
      )
        return;
      if (e.data?.type === "noel-preview-ready") setReady((n) => n + 1);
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
  useEffect(() => {
    if (!ready) return;
    const message: ToFrame = {
      type: "noel-preview-trial",
      trial: name !== undefined && state ? { name, state } : null,
      stageKey,
    };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [ready, name, state, stageKey]);

  return (
    <div className="admin-preview">
      <div
        ref={screenRef}
        className="preview-screen"
        style={
          { "--screen-ratio": screen.width / screen.height } as CSSProperties
        }
      >
        <iframe
          ref={frame}
          className={ready ? "is-ready" : undefined}
          src={FRAME_URL}
          title="ตัวอย่างจอ Presentation"
          tabIndex={-1}
          style={{
            width: screen.width,
            height: screen.height,
            transform: `scale(${scale})`,
          }}
        />
        {children}
      </div>
    </div>
  );
}
