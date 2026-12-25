import { memo, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Presentation,
} from "lucide-react";
import { SLIDE_COUNT } from "./domain";
import type { SceneTheme, SlideTurn } from "./domain";
import { openPictures, SlideShow } from "./slideShow";
import type { SlidePictures } from "./slideShow";
import { SlideBackdrop } from "./SlideBackdrop";
import "./slides.css";

const TURN_KEYS: Record<string, SlideTurn> = {
  ArrowRight: "next",
  ArrowDown: "next",
  // What presentation remotes send.
  PageDown: "next",
  ArrowLeft: "previous",
  ArrowUp: "previous",
  PageUp: "previous",
  Home: "first",
  End: "last",
};
/** Turn pages from the keyboard, as in PowerPoint. */
export function useSlideKeys(active: boolean, onTurn: (to: SlideTurn) => void) {
  const turn = useRef(onTurn);
  turn.current = onTurn;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as Element | null;
      if (target?.closest?.("input, select, textarea, dialog")) return;
      // Space still presses a button that has the focus, but goes on from a page that
      // was just picked from the list.
      const to =
        e.key === " " && !target?.closest?.("button:not(.slide-thumb)")
          ? "next"
          : TURN_KEYS[e.key];
      if (!to) return;
      e.preventDefault();
      turn.current(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}

/** The current slide, as large as its box allows. */
export function SlideStage({
  page,
  theme,
  sound = false,
  onTurn,
}: {
  page: number;
  /** The show's theme, for the scene behind slides that have no background. */
  theme: SceneTheme;
  /** Videos are heard from one window only: the Admin's, like the songs. */
  sound?: boolean;
  onTurn: (to: SlideTurn) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState<SlideShow | null>(null);
  const [inScene, setInScene] = useState(false);
  useEffect(() => {
    let closed = false;
    let opened: SlideShow | undefined;
    SlideShow.open(host.current!, sound, setInScene).then(
      (made) => {
        if (closed) return made.close();
        opened = made;
        setShow(made);
      },
      (error) => console.error(error),
    );
    return () => {
      closed = true;
      setShow(null);
      opened?.close();
    };
  }, [sound]);
  useEffect(() => {
    void show?.show(page);
  }, [show, page]);
  return (
    <div
      className="slide-stage"
      role="img"
      aria-label={`สไลด์ ${page + 1} จาก ${SLIDE_COUNT}`}
      onClick={() => onTurn("next")}
    >
      {/* Stays up from page to page, so only the words change. */}
      {inScene && <SlideBackdrop theme={theme} />}
      <div ref={host} className="slide-pages" />
    </div>
  );
}

const Thumb = memo(function Thumb({
  page,
  current,
  near,
  pictures,
  theme,
  onPick,
}: {
  page: number;
  current: boolean;
  /** In view, or about to be: only these are drawn. */
  near: boolean;
  pictures: SlidePictures | null;
  theme: SceneTheme;
  onPick: (page: number) => void;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const drawn = near && pictures;
  useEffect(
    () => (drawn ? drawn.draw(host.current!, page) : undefined),
    [drawn, page],
  );
  return (
    <button
      className="slide-thumb"
      type="button"
      data-page={page}
      aria-label={`ไปหน้า ${page + 1}`}
      aria-current={current ? "true" : undefined}
      onClick={() => onPick(page)}
    >
      <span className="slide-thumb-number">{page + 1}</span>
      <span className="slide-thumb-picture" aria-hidden="true">
        {drawn && drawn.inScene(page) && <SlideBackdrop theme={theme} />}
        <span ref={host} className="slide-pages" />
      </span>
    </button>
  );
});

/** Every page in small, down the left as in PowerPoint: scroll to one and press it. */
function SlideThumbs({
  page,
  theme,
  onTurn,
}: {
  page: number;
  theme: SceneTheme;
  onTurn: (to: SlideTurn) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [pictures, setPictures] = useState<SlidePictures | null>(null);
  const [near, setNear] = useState<ReadonlySet<number>>(new Set());
  const turn = useRef(onTurn);
  turn.current = onTurn;
  const [pick] = useState(() => (to: number) => turn.current(to));
  useEffect(() => {
    let closed = false;
    openPictures().then(
      (made) => !closed && setPictures(made),
      (error) => console.error(error),
    );
    return () => {
      closed = true;
    };
  }, []);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) =>
        setNear((last) => {
          const next = new Set(last);
          for (const { target, isIntersecting } of entries) {
            const at = Number((target as HTMLElement).dataset.page);
            if (isIntersecting) next.add(at);
            else next.delete(at);
          }
          return next;
        }),
      { root: list.current, rootMargin: "60% 0px" },
    );
    for (const thumb of list.current!.children) seen.observe(thumb);
    return () => seen.disconnect();
  }, []);
  // The current page stays in view, with one more beyond it, in a window of any height.
  const placed = useRef(false);
  useEffect(() => {
    const box = list.current!;
    const keepInView = () => {
      const thumb = box.children[page] as HTMLElement;
      const top = thumb.offsetTop - thumb.offsetHeight;
      const bottom =
        thumb.offsetTop + thumb.offsetHeight * 2 - box.clientHeight;
      const to =
        box.scrollTop > top ? top : box.scrollTop < bottom ? bottom : null;
      if (to !== null)
        box.scrollTo({
          top: to,
          behavior: placed.current ? "auto" : "instant",
        });
      placed.current = true;
    };
    // Called once at the start, and whenever the window changes.
    const resized = new ResizeObserver(keepInView);
    resized.observe(box);
    return () => resized.disconnect();
  }, [page]);
  return (
    <div
      ref={list}
      className="slide-thumbs"
      role="group"
      aria-label="ภาพย่อทุกหน้า"
      style={
        pictures
          ? ({
              "--slide-shape": pictures.shape,
              "--slide-width": pictures.width,
            } as CSSProperties)
          : undefined
      }
    >
      {Array.from({ length: SLIDE_COUNT }, (_, i) => (
        <Thumb
          key={i}
          page={i}
          current={i === page}
          near={near.has(i)}
          pictures={pictures}
          theme={theme}
          onPick={pick}
        />
      ))}
    </div>
  );
}

/** The Admin's PowerPoint page. */
export function SlidesPage({
  page,
  theme,
  full,
  actions,
  onTurn,
  onFull,
}: {
  page: number;
  theme: SceneTheme;
  full: boolean;
  /** Buttons shared with the Live Draw header. */
  actions: ReactNode;
  onTurn: (to: SlideTurn) => void;
  onFull: (full: boolean) => void;
}) {
  return (
    <section className="slides-page card" aria-labelledby="slides-title">
      <div className="draw-card-header">
        <h2 className="draw-card-label" id="slides-title">
          <Presentation size={15} aria-hidden="true" />
          POWERPOINT
        </h2>
        <div className="live-draw-actions">{actions}</div>
      </div>
      <div className="slides-desk">
        <SlideThumbs page={page} theme={theme} onTurn={onTurn} />
        <div className="slides-view">
          <div className={`slides-screen ${full ? "is-full" : ""}`}>
            <SlideStage page={page} theme={theme} sound onTurn={onTurn} />
            {full && (
              <button
                className="icon-button light slides-leave"
                type="button"
                aria-label="ย่อจากเต็มจอ"
                title="ย่อจากเต็มจอ"
                onClick={() => onFull(false)}
              >
                <Minimize2 size={21} />
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="slides-controls">
        <button
          className="button button-outline"
          type="button"
          disabled={page === 0}
          onClick={() => onTurn("previous")}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          ก่อนหน้า
        </button>
        <output className="slides-count" aria-label="หน้าที่แสดง">
          {page + 1} / {SLIDE_COUNT}
        </output>
        <button
          className="button button-green"
          type="button"
          disabled={page === SLIDE_COUNT - 1}
          onClick={() => onTurn("next")}
        >
          ถัดไป
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <button
          className="button button-outline slides-full"
          type="button"
          onClick={() => onFull(true)}
        >
          <Maximize2 size={16} aria-hidden="true" />
          เต็มจอนี้
        </button>
      </div>
    </section>
  );
}
