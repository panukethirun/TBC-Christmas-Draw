import { Fragment, memo, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Maximize2,
  Minimize2,
  Music as MusicIcon,
  Pencil,
  Presentation,
  Upload,
} from "lucide-react";
import { deckOf } from "./domain";
import type { SceneTheme, SlidesOnShow, SlideTurn } from "./domain";
import {
  bandOn,
  CAROL_PAGES,
  CHILDREN_PAGES,
  CHOIR_PAGE,
  FAREWELL_PAGE,
  GIFT_PAGES,
  HYMN_PAGES,
  HYMNS,
  PAGE_LINKS,
  PRAYER_PAGES,
  PRAYERS,
  QNA_PAGE,
  SHARING_PAGE,
  snowyAt,
  stepFrom,
  WELCOME_PAGE,
} from "./slideDeck";
import type { Deck, DeckChange, DeckPage } from "./slideDeck";
import { newPageId, SlideEditor, SureButton } from "./SlideEditor";
import { openPictures, pageKey, SlideShow } from "./slideShow";
import { performances, PerformanceStage } from "./Performance";
import type { SlideLook, SlidePictures, SlidesId } from "./slideShow";
import { SlideBackdrop } from "./SlideBackdrop";
import { SlideBalloons } from "./SlideBalloons";
import { SlideCarol } from "./SlideCarol";
import { SlideChoir } from "./SlideChoir";
import { SlideFarewell } from "./SlideFarewell";
import { SlideLetters } from "./SlideLetters";
import { SlideMenu } from "./SlideMenu";
import { SlideGift } from "./SlideGift";
import { SlideHymn } from "./SlideHymn";
import { SlideParty } from "./SlideParty";
import { SlidePrayer } from "./SlidePrayer";
import { SlideQna } from "./SlideQna";
import { SlideSharing } from "./SlideSharing";
import { SlideSleigh } from "./SlideSleigh";
import { MoreSnow } from "./SlideSnow";
import { SlideTrain } from "./SlideTrain";
import { SlideWelcome } from "./SlideWelcome";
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
/** Turn pages from the keyboard, as in PowerPoint. The Admin's alone. */
function useSlideKeys(active: boolean, onTurn: (to: SlideTurn) => void) {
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

const PASTE_KEYS = /Mac/.test(navigator.platform) ? "⌘V" : "Ctrl+V";
/** Copy and paste pages with Ctrl or ⌘ and C or V, while the slides are being edited. In a
    text box, and over words that are selected, the keys keep their own meaning. */
function useCopyKeys(active: boolean, onCopy: () => void, onPaste: () => void) {
  const act = useRef({ onCopy, onPaste });
  act.current = { onCopy, onPaste };
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat)
        return;
      const target = e.target as Element | null;
      if (target?.closest?.("input, select, textarea, dialog")) return;
      // By the key's place: on a Thai keyboard it does not type a Latin letter.
      if (e.code === "KeyC") {
        const words = !!window.getSelection()?.toString();
        if (words && !target?.closest?.(".slide-thumb")) return;
        act.current.onCopy();
      } else if (e.code === "KeyV") act.current.onPaste();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}

/** Of the things wanted, the ones to draw so far: one more at a time, in their order,
    whenever the window has nothing else to do. A scene is 1,000 to 3,000 elements, and all
    that a page wants at once held the window up for the better part of a second.
    ready: false adds no more for now. */
function useOneByOne(wanted: string[], ready: boolean): ReadonlySet<string> {
  const [taken, setTaken] = useState<ReadonlySet<string>>(new Set());
  const list = wanted.join();
  useEffect(() => {
    if (!ready) return;
    const ids = list ? list.split(",") : [];
    const next = ids.find((id) => !taken.has(id));
    const kept = ids.filter((id) => taken.has(id));
    if (next === undefined && kept.length === taken.size) return;
    const take = () => setTaken(new Set(kept.concat(next ?? [])));
    if (typeof requestIdleCallback === "undefined") {
      const timer = window.setTimeout(take, 16);
      return () => window.clearTimeout(timer);
    }
    const idle = requestIdleCallback(take, { timeout: 200 });
    return () => cancelIdleCallback(idle);
  }, [list, taken, ready]);
  return taken;
}

/** The scenes that stand on pages of their own, over the backdrop, and whether they are on
    this one. */
const scenesOn = (
  from: number | undefined,
  theme: SceneTheme,
): [name: string, shown: boolean, scene: ReactNode][] => {
  const on = (page: number) => from === page;
  const carol = from !== undefined && CAROL_PAGES.includes(from);
  return [
    [
      "welcome",
      on(WELCOME_PAGE),
      <SlideWelcome theme={theme} shown={on(WELCOME_PAGE)} />,
    ],
    ["qna", on(QNA_PAGE), <SlideQna theme={theme} shown={on(QNA_PAGE)} />],
    [
      "gift",
      on(GIFT_PAGES[0]),
      <SlideGift theme={theme} shown={on(GIFT_PAGES[0])} />,
    ],
    [
      "train",
      on(GIFT_PAGES[1]),
      <SlideTrain theme={theme} shown={on(GIFT_PAGES[1])} />,
    ],
    ["carol", carol, <SlideCarol theme={theme} from={from ?? -1} />],
    [
      "choir",
      on(CHOIR_PAGE),
      <SlideChoir theme={theme} shown={on(CHOIR_PAGE)} />,
    ],
    [
      "sharing",
      on(SHARING_PAGE),
      <SlideSharing theme={theme} shown={on(SHARING_PAGE)} />,
    ],
    [
      "letters",
      on(CHILDREN_PAGES.letters),
      <SlideLetters theme={theme} shown={on(CHILDREN_PAGES.letters)} />,
    ],
    [
      "balloons",
      on(CHILDREN_PAGES.lift),
      <SlideBalloons theme={theme} shown={on(CHILDREN_PAGES.lift)} />,
    ],
    [
      "sleigh",
      on(CHILDREN_PAGES.sleigh),
      <SlideSleigh theme={theme} shown={on(CHILDREN_PAGES.sleigh)} />,
    ],
    [
      "party",
      on(CHILDREN_PAGES.celebration),
      <SlideParty theme={theme} shown={on(CHILDREN_PAGES.celebration)} />,
    ],
    [
      "farewell",
      on(FAREWELL_PAGE),
      <SlideFarewell theme={theme} shown={on(FAREWELL_PAGE)} />,
    ],
    ...HYMNS.map((hymn): [string, boolean, ReactNode] => {
      const shown = from !== undefined && HYMN_PAGES[hymn].includes(from);
      return [
        hymn,
        shown,
        <SlideHymn theme={theme} hymn={hymn} shown={shown} />,
      ];
    }),
    ...PRAYERS.map((prayer): [string, boolean, ReactNode] => {
      const shown = on(PRAYER_PAGES[prayer]);
      return [
        prayer,
        shown,
        <SlidePrayer theme={theme} prayer={prayer} shown={shown} />,
      ];
    }),
  ];
};

/** The current slide, as large as its box allows. */
export function SlideStage({
  file,
  deck,
  page,
  theme,
  sound = false,
  leaving = false,
  onTurn,
  onLook,
}: {
  /** The uploaded file the pages are of, or undefined for the bundled one. */
  file: SlidesId;
  deck: Deck;
  page: number;
  /** The show's theme, for the scene behind the slides. */
  theme: SceneTheme;
  /** Videos are heard from one window only: the Admin's, like the songs. */
  sound?: boolean;
  /** Out of sight, about to be taken down. */
  leaving?: boolean;
  /** Without it, pressing the slide does nothing. */
  onTurn?: (to: SlideTurn) => void;
  /** Told of each page once it is up. */
  onLook?: (look: SlideLook) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState<SlideShow | null>(null);
  const [{ inScene, song }, setLook] = useState<Partial<SlideLook>>({});
  const tell = useRef(onLook);
  tell.current = onLook;
  useEffect(() => {
    let closed = false;
    let opened: SlideShow | undefined;
    SlideShow.open(
      host.current!,
      sound,
      (look) => {
        setLook(look);
        tell.current?.(look);
      },
      file,
    ).then(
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
  }, [sound, file]);
  useEffect(() => {
    void show?.show(deck, page);
  }, [show, deck, page]);
  useEffect(() => {
    if (!leaving) return;
    show?.rest(true);
    return () => show?.rest(false);
  }, [show, leaving]);
  const snowy = !file && snowyAt(deck, page);
  // The page's own scene at once; those of the other pages follow, to be there when the
  // page is turned.
  const scenes = inScene && !file ? scenesOn(deck[page]?.from, theme) : [];
  const made = useOneByOne(
    scenes.map(([name]) => name),
    !!inScene && !leaving,
  );
  return (
    <div
      className={`slide-stage ${snowy ? "is-snowy" : ""}`}
      role="img"
      aria-label={`สไลด์ ${page + 1} จาก ${deck.length}`}
      onClick={() => onTurn?.("next")}
    >
      {/* Stays up from page to page, so only the words change. */}
      {inScene && (
        <SlideBackdrop theme={theme} band={file ? null : bandOn(deck[page])} />
      )}
      {scenes.map(
        ([name, shown, scene]) =>
          (shown || made.has(name)) && <Fragment key={name}>{scene}</Fragment>,
      )}
      {inScene && !file && <MoreSnow theme={theme} shown={snowy && !song} />}
      <div ref={host} className="slide-pages" />
      {song && (
        <PerformanceStage
          key={song}
          id={song}
          startedAt={0}
          sceneTheme={theme}
          preview
          snowy={snowy}
        />
      )}
    </div>
  );
}

/** How long the Presentation takes from what it showed to the slides, and back (slides.css). */
const FADE_MS = 900;
/** The slides over the Presentation. They fade in over whatever is on it once the first page
    is drawn, and fade out to show it again; a draw under way takes the screen at once.
    covering: nothing else needs to be drawn.
    Nothing pressed here turns the page: only the Admin does. */
export function useSlidesLayer({
  up,
  cut,
  slides,
  theme,
}: {
  up: boolean;
  cut: boolean;
  slides: SlidesOnShow;
  theme: SceneTheme;
}) {
  const [phase, setPhase] = useState<
    "off" | "drawing" | "fading in" | "on" | "fading out"
  >(up ? "on" : "off");
  const drawn = useRef(false);
  const now = cut ? "off" : phase;
  useEffect(() => {
    if (cut) setPhase("off");
    else if (up)
      setPhase((p) =>
        p === "off" ? "drawing" : p === "fading out" ? "fading in" : p,
      );
    else
      setPhase((p) => (p === "off" || p === "drawing" ? "off" : "fading out"));
  }, [up, cut]);
  useEffect(() => {
    if (phase === "off") drawn.current = false;
    if (phase !== "fading in" && phase !== "fading out") return;
    // Turned round just as a fade ends, the new fade stands: the slides would stay up.
    const timer = window.setTimeout(
      () =>
        setPhase((p) => (p !== phase ? p : p === "fading in" ? "on" : "off")),
      FADE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);
  return {
    covering: now === "on",
    layer: now !== "off" && (
      <div
        key="slides"
        className={`slides-layer ${now === "on" || now === "fading in" ? "is-up" : ""}`}
        // Not inert, which every element of the slides would have to be told of just as
        // the fade begins. Nothing on them can be pressed (slides.css).
        aria-hidden={!up || undefined}
      >
        <SlideStage
          file={slides.upload?.id}
          deck={deckOf(slides)}
          page={slides.page}
          theme={theme}
          onLook={() => {
            if (drawn.current) return;
            drawn.current = true;
            setPhase((p) => (p === "drawing" ? "fading in" : p));
          }}
        />
      </div>
    ),
  };
}

const Thumb = memo(function Thumb({
  page,
  at,
  current,
  live,
  near,
  editing,
  mark,
  pictures,
  theme,
  snowy,
  onPick,
}: {
  page: DeckPage;
  at: number;
  current: boolean;
  /** On the Presentation, while another page is being edited. */
  live: boolean;
  /** In view, or about to be: only these are drawn. */
  near: boolean;
  /** Pressing it picks it for editing, not for the Presentation. */
  editing: boolean;
  /** Where a page being dragged would land. */
  mark: "before" | "after" | "";
  pictures: SlidePictures | null;
  theme: SceneTheme;
  /** The animals on it have snow on them. */
  snowy: boolean;
  onPick: (at: number) => void;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const drawn = near && !page.song && pictures;
  const key = pageKey(page);
  useEffect(
    () => (drawn ? drawn.draw(host.current!, page) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawn, key],
  );
  return (
    <button
      className={`slide-thumb ${page.hidden ? "is-hidden" : ""} ${snowy ? "is-snowy" : ""} ${mark && `drop-${mark}`}`}
      type="button"
      data-id={page.id}
      draggable
      aria-label={`${editing ? "เลือกหน้า" : "ไปหน้า"} ${at + 1}${page.hidden ? " (ซ่อนอยู่)" : ""}`}
      aria-current={current ? "true" : undefined}
      onClick={() => onPick(at)}
    >
      <span className="slide-thumb-number">{at + 1}</span>
      <span className="slide-thumb-picture" aria-hidden="true">
        {drawn && drawn.inScene(page) && (
          <SlideBackdrop theme={theme} band={drawn.id ? null : bandOn(page)} />
        )}
        {drawn && !drawn.id && page.from === WELCOME_PAGE && (
          <SlideWelcome theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === QNA_PAGE && (
          <SlideQna theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === GIFT_PAGES[0] && (
          <SlideGift theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === GIFT_PAGES[1] && (
          <SlideTrain theme={theme} shown />
        )}
        {drawn && !drawn.id && CAROL_PAGES.includes(page.from) && (
          <SlideCarol theme={theme} from={page.from} alone />
        )}
        {drawn && !drawn.id && page.from === CHOIR_PAGE && (
          <SlideChoir theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === SHARING_PAGE && (
          <SlideSharing theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === CHILDREN_PAGES.letters && (
          <SlideLetters theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === CHILDREN_PAGES.lift && (
          <SlideBalloons theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === CHILDREN_PAGES.sleigh && (
          <SlideSleigh theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === CHILDREN_PAGES.celebration && (
          <SlideParty theme={theme} shown />
        )}
        {drawn && !drawn.id && page.from === FAREWELL_PAGE && (
          <SlideFarewell theme={theme} shown />
        )}
        {drawn &&
          !drawn.id &&
          HYMNS.map(
            (hymn) =>
              HYMN_PAGES[hymn].includes(page.from) && (
                <SlideHymn key={hymn} theme={theme} hymn={hymn} shown />
              ),
          )}
        {drawn &&
          !drawn.id &&
          PRAYERS.map(
            (prayer) =>
              page.from === PRAYER_PAGES[prayer] && (
                <SlidePrayer key={prayer} theme={theme} prayer={prayer} shown />
              ),
          )}
        <span ref={host} className="slide-pages" />
        {page.song && (
          <span className="slide-thumb-song" data-scene={theme}>
            <MusicIcon size={18} />
            การแสดง {page.song}
            <b lang="en">{performances[page.song].song}</b>
          </span>
        )}
        {live && <span className="slide-thumb-tag">บนจอ</span>}
        {page.hidden && <span className="slide-thumb-tag">ซ่อน</span>}
      </span>
    </button>
  );
});

/** Every page in small, down the left as in PowerPoint: scroll to one and press it, or drag
    it to another place. */
function SlideThumbs({
  deck,
  page,
  live,
  leaving,
  theme,
  pictures,
  editing,
  onPick,
  onMove,
  onMenu,
}: {
  deck: Deck;
  page: number;
  live: number | null;
  /** The page is on its way out, and nothing more is drawn. */
  leaving: boolean;
  theme: SceneTheme;
  pictures: SlidePictures | null;
  onPick: (at: number) => void;
  editing: boolean;
  onMove: (id: string, to: number) => void;
  /** A right click on a page, and where in the window. */
  onMenu: (id: string, x: number, y: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<ReadonlySet<string>>(new Set());
  // From the current page outwards.
  const drawn = useOneByOne(
    deck
      .map(({ id }, at) => ({ id, away: Math.abs(at - page) }))
      .filter(({ id }) => near.has(id))
      .sort((a, b) => a.away - b.away)
      .map(({ id }) => id),
    !!pictures && !leaving,
  );
  const pickNow = useRef(onPick);
  pickNow.current = onPick;
  const [pick] = useState(() => (at: number) => pickNow.current(at));
  const order = deck.map(({ id }) => id).join();
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        setNear((last) => {
          const next = new Set(last);
          for (const { target, isIntersecting } of entries) {
            const id = (target as HTMLElement).dataset.id!;
            if (isIntersecting) next.add(id);
            else next.delete(id);
          }
          return next;
        });
      },
      { root: list.current, rootMargin: "60% 0px" },
    );
    for (const thumb of list.current!.children) seen.observe(thumb);
    return () => seen.disconnect();
  }, [order]);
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
  }, [page, order]);

  const dragged = useRef<string | null>(null);
  /** The page would land before this one. */
  const [drop, setDrop] = useState<number | null>(null);
  const endDrag = () => {
    dragged.current = null;
    setDrop(null);
  };
  const dropAt = (y: number) => {
    const after = [...list.current!.children].findIndex((thumb) => {
      const { top, height } = thumb.getBoundingClientRect();
      return y < top + height / 2;
    });
    return after < 0 ? deck.length : after;
  };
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
      onDragStart={(e) => {
        const thumb = (e.target as Element).closest<HTMLElement>("[data-id]");
        if (!thumb) return;
        dragged.current = thumb.dataset.id!;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", "");
      }}
      onDragOver={(e) => {
        if (!dragged.current) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setDrop(dropAt(e.clientY));
      }}
      onDrop={(e) => {
        const id = dragged.current;
        if (!id) return;
        e.preventDefault();
        const from = deck.findIndex((p) => p.id === id);
        const to = dropAt(e.clientY);
        endDrag();
        onMove(id, to > from ? to - 1 : to);
      }}
      onDragEnd={endDrag}
      onContextMenu={(e) => {
        const thumb = (e.target as Element).closest<HTMLElement>("[data-id]");
        if (!thumb) return;
        e.preventDefault();
        onMenu(thumb.dataset.id!, e.clientX, e.clientY);
      }}
    >
      {deck.map((p, at) => (
        <Thumb
          key={p.id}
          page={p}
          at={at}
          current={at === page}
          live={at === live}
          near={drawn.has(p.id)}
          editing={editing}
          mark={
            drop === at
              ? "before"
              : drop === deck.length && at === deck.length - 1
                ? "after"
                : ""
          }
          pictures={pictures}
          theme={theme}
          snowy={snowyAt(deck, at)}
          onPick={pick}
        />
      ))}
    </div>
  );
}

/** The Admin's PowerPoint page. */
export function SlidesPage({
  slides,
  theme,
  full,
  leaving,
  actions,
  onTurn,
  onFull,
  onEdit,
  onFile,
  onFileError,
  onDraw,
  songCover,
  songControls,
}: {
  slides: SlidesOnShow;
  theme: SceneTheme;
  full: boolean;
  /** Another page is up: this one stays out of sight until it is taken down. */
  leaving: boolean;
  /** Buttons shared with the Live Draw header. */
  actions: ReactNode;
  onTurn: (to: SlideTurn) => void;
  onFull: (full: boolean) => void;
  onEdit: (change: DeckChange | "restore") => Promise<void>;
  /** Show this PowerPoint file, or null for the bundled one. */
  onFile: (picked: File | null) => Promise<void>;
  onFileError: (error: unknown) => void;
  /** Go on to the draw, from the pages that announce it. */
  onDraw: () => void;
  /** The Play button over a song's page, and the player under it, while one is on show. */
  songCover: ReactNode;
  songControls: ReactNode;
}) {
  const saved = deckOf(slides);
  const file = slides.upload?.id;
  // While the slides are being edited, this is the page being worked on. The Presentation
  // stays on its own page, and the keys and presses here do not turn it.
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ id: string; text: string[] } | null>(
    null,
  );
  const [spills, setSpills] = useState(false);
  const [opened, setPictures] = useState<SlidePictures | null>(null);
  // Those of the last file would not match these pages.
  const pictures = opened?.id === file ? opened : null;
  const failed = useRef(onFileError);
  failed.current = onFileError;
  useEffect(() => {
    let closed = false;
    openPictures(file).then(
      (made) => !closed && setPictures(made),
      (error) => !closed && failed.current(error),
    );
    return () => {
      closed = true;
    };
  }, [file]);
  const [loading, setLoading] = useState(false);
  const uploadLabel = loading ? "กำลังเปิดไฟล์…" : "อัปโหลดไฟล์";
  const chooser = useRef<HTMLInputElement>(null);
  const changeFile = async (picked: File | null) => {
    setLoading(true);
    await onFile(picked);
    setLoading(false);
  };
  useSlideKeys(editing === null && !leaving, onTurn);
  const found = saved.findIndex(({ id }) => id === editing);
  const at = found < 0 ? slides.page : found;
  // Shows what is being typed before it is saved.
  const deck = useMemo(
    () =>
      draft
        ? saved.map((p) => (p.id === draft.id ? { ...p, text: draft.text } : p))
        : saved,
    [saved, draft],
  );
  const { from, song } = deck[at];
  const link =
    editing === null && !slides.upload && !song ? PAGE_LINKS[from] : undefined;
  const songAt = deck.findIndex((p) => p.song && p.song === link);
  const work = (id: string | null) => {
    setDraft(null);
    setEditing(id);
  };
  // The page as it was when it was copied. Those of another file would not match.
  const [copied, setCopied] = useState<{
    page: DeckPage;
    at: number;
    file: SlidesId;
  } | null>(null);
  /** A copy of a page after another, picked if the slides are being edited. */
  const addCopy = async (after: string, copy: true | DeckPage) => {
    const id = newPageId();
    await onEdit({ type: "add", id, after, copy });
    if (editing !== null) work(id);
  };
  const remove = (id: string) => {
    if (editing !== null && saved[at].id === id)
      work((saved[at - 1] ?? saved[at + 1]).id);
    void onEdit({ type: "remove", id });
  };
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(
    null,
  );
  const menuAt = saved.findIndex(({ id }) => id === menu?.id);
  const toPaste = copied?.file === file ? copied : null;
  useCopyKeys(
    editing !== null && !leaving,
    () => setCopied({ page: deck[at], at, file }),
    () => {
      if (toPaste) void addCopy(saved[at].id, toPaste.page);
    },
  );
  return (
    <section
      className={`slides-page card ${editing === null ? "" : "is-editing"} ${songControls ? "has-song" : ""} ${leaving ? "is-leaving" : ""}`}
      aria-hidden={leaving || undefined}
      aria-labelledby="slides-title"
    >
      <div className="draw-card-header">
        <h2 className="draw-card-label" id="slides-title">
          <Presentation size={15} aria-hidden="true" />
          POWERPOINT
          {slides.upload && (
            <span className="slides-file" title={slides.upload.name}>
              {slides.upload.name}
            </span>
          )}
        </h2>
        <div className="live-draw-actions">{actions}</div>
      </div>
      <div className="slides-desk">
        <SlideThumbs
          deck={deck}
          page={at}
          live={editing === null ? null : slides.page}
          leaving={leaving}
          theme={theme}
          pictures={pictures}
          onPick={(to) => (editing === null ? onTurn(to) : work(saved[to].id))}
          editing={editing !== null}
          onMove={(id, to) => void onEdit({ type: "move", id, to })}
          onMenu={(id, x, y) => setMenu({ id, x, y })}
        />
        {menu && menuAt >= 0 && (
          <SlideMenu
            key={menu.id}
            page={saved[menuAt]}
            at={menuAt}
            x={menu.x}
            y={menu.y}
            onCopy={() => void addCopy(menu.id, true)}
            onHide={() =>
              void onEdit({
                type: "hide",
                id: menu.id,
                hidden: !saved[menuAt].hidden,
              })
            }
            onRemove={() => remove(menu.id)}
            onClose={() => setMenu(null)}
          />
        )}
        <div className={`slides-view ${full ? "has-full" : ""}`}>
          <div className={`slides-screen ${full ? "is-full" : ""}`}>
            <SlideStage
              file={file}
              deck={deck}
              page={at}
              theme={theme}
              sound
              leaving={leaving}
              // A stray press must not end a song.
              onTurn={editing === null && !song ? onTurn : undefined}
              onLook={(look) => setSpills(look.spills)}
            />
            {editing === null && songCover}
            {link && (link === "draw" || songAt >= 0) && (
              <button
                className={`button button-green slides-link ${link === "draw" ? "to-draw" : ""}`}
                type="button"
                title={
                  link === "draw"
                    ? "พาทุกจอไปหน้ารอจับรางวัล"
                    : `ไปหน้า ${songAt + 1} การแสดง ${link}`
                }
                onClick={() => (link === "draw" ? onDraw() : onTurn(songAt))}
              >
                {link === "draw" ? (
                  <Gift size={18} aria-hidden="true" />
                ) : (
                  <MusicIcon size={18} aria-hidden="true" />
                )}
                {link === "draw" ? "ไปหน้าจับรางวัล" : "ไปหน้าการแสดง"}
              </button>
            )}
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
        {editing !== null && pictures && (
          <SlideEditor
            key={saved[at].id}
            page={saved[at]}
            at={at}
            count={saved.length}
            live={slides.page}
            inFile={song ? [] : pictures.textInFile(from)}
            spills={spills}
            changed={!!slides.deck}
            canAdd={slides.upload?.blank !== null}
            onDraft={(text) => setDraft({ id: saved[at].id, text })}
            onPick={work}
            onEdit={onEdit}
            onRemove={() => remove(saved[at].id)}
            onBundled={
              slides.upload
                ? () => {
                    work(null);
                    void changeFile(null);
                  }
                : undefined
            }
          />
        )}
      </div>
      {songControls && <div className="slides-song">{songControls}</div>}
      <div
        className={`slides-controls ${editing === null ? "is-showing" : ""}`}
      >
        {editing === null ? (
          <>
            <div className="slides-tools">
              <button
                className="button button-outline"
                type="button"
                disabled={loading}
                onClick={() => work(saved[slides.page].id)}
              >
                <Pencil size={15} aria-hidden="true" />
                แก้ไขสไลด์
              </button>
              {slides.deck ? (
                <SureButton
                  icon={<Upload size={15} aria-hidden="true" />}
                  label={uploadLabel}
                  sure="กดอีกครั้ง สิ่งที่แก้ในแอปจะหาย"
                  small={false}
                  disabled={loading}
                  onSure={() => chooser.current!.click()}
                />
              ) : (
                <button
                  className="button button-outline"
                  type="button"
                  disabled={loading}
                  onClick={() => chooser.current!.click()}
                >
                  <Upload size={15} aria-hidden="true" />
                  {uploadLabel}
                </button>
              )}
              <input
                ref={chooser}
                type="file"
                hidden
                aria-label="ไฟล์ PowerPoint"
                accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  // The same file can be picked again after it was saved anew.
                  e.target.value = "";
                  if (picked) void changeFile(picked);
                }}
              />
            </div>
            <div className="slides-turn">
              <button
                className="button button-outline"
                type="button"
                disabled={stepFrom(saved, at, "previous") === at}
                onClick={() => onTurn("previous")}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                ก่อนหน้า
              </button>
              <output className="slides-count" aria-label="หน้าที่แสดง">
                {at + 1} / {saved.length}
              </output>
              <button
                className="button button-green"
                type="button"
                disabled={stepFrom(saved, at, "next") === at}
                onClick={() => onTurn("next")}
              >
                ถัดไป
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <button
              className="button button-outline slides-full"
              type="button"
              onClick={() => onFull(true)}
            >
              <Maximize2 size={16} aria-hidden="true" />
              เต็มจอนี้
            </button>
          </>
        ) : (
          <>
            <p className="slides-hint" role="status">
              {toPaste
                ? `คัดลอกหน้า ${toPaste.at + 1} แล้ว เลือกหน้าแล้วกด ${PASTE_KEYS} เพื่อวางต่อจากหน้านั้น`
                : "ลากภาพย่อเพื่อสลับลำดับ"}{" "}
              · จอ Presentation ยังอยู่หน้า {slides.page + 1}
            </p>
            <button
              className="button button-green"
              type="button"
              onClick={() => work(null)}
            >
              <Check size={16} aria-hidden="true" />
              แก้ไขเสร็จแล้ว
            </button>
          </>
        )}
      </div>
    </section>
  );
}
