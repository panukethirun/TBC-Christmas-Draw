import type { PresentationData, SlideHandle } from "@aiden0z/pptx-renderer";
import slidesUrl from "./assets/christmas-slides.pptx?url";
import { loadSlideFonts, setLines, themeSlides } from "./slideTheme";

/* The PowerPoint file that comes with the app (src/assets/christmas-slides.pptx), drawn as
   HTML by pptx-renderer. DrawState holds only the page it is on. To change the slides, put
   the new file in its place and set SLIDE_COUNT in domain.ts.

   The renderer is loaded when the slides are first shown. It draws text, pictures, tables,
   charts and videos, but plays no PowerPoint animations or transitions. */

const loadRenderer = () => import("@aiden0z/pptx-renderer");

interface Deck {
  presentation: PresentationData;
  /** Slide XML by path. */
  xml: Map<string, string>;
  /** The paths of the slides that stand in our scene (SlideBackdrop.tsx). */
  themed: Set<string>;
  /** The slides shown, in order: those hidden in PowerPoint are left out. */
  slides: PresentationData["slides"];
}
async function readDeck(): Promise<Deck> {
  const [{ parseZipLazyMedia, buildPresentation }, response] =
    await Promise.all([loadRenderer(), fetch(slidesUrl)]);
  if (!response.ok) throw new Error("Unable to load the bundled slides");
  const files = await parseZipLazyMedia(await response.arrayBuffer());
  const themed = themeSlides(files);
  const presentation = buildPresentation(files, { lazySlides: true });
  return {
    presentation,
    xml: files.slides,
    themed,
    slides: presentation.slides.filter((slide) => !slide.hidden),
  };
}

let deck: Promise<Deck> | undefined;
/** The file is read once, for the slide and the pictures of all pages beside it. */
const loadDeck = () =>
  (deck ??= readDeck().catch((error) => {
    deck = undefined;
    throw error;
  }));

type Render = Awaited<ReturnType<typeof loadRenderer>>["renderSlide"];
/** All that drawing a page takes. The words are laid out in their fonts from the start. */
const loadAll = () =>
  Promise.all([
    loadDeck(),
    loadRenderer().then(({ renderSlide }) => renderSlide as Render),
    loadSlideFonts(),
  ]);

/** Draws a page into an element at the slide's own size (.slide-layer scales it). */
function drawPage(
  host: HTMLElement,
  { presentation, themed }: Deck,
  slide: Deck["slides"][number],
  render: Render,
  mediaUrlCache: Map<string, string>,
) {
  const handle = render(presentation, slide, {
    mediaUrlCache,
    // Nothing may wait on the internet during the show.
    externalMedia: "block",
    pdfjs: false,
  });
  const layer = document.createElement("div");
  layer.className = "slide-layer";
  layer.style.width = `${presentation.width}px`;
  layer.style.height = `${presentation.height}px`;
  const inScene = themed.has(slide.slidePath);
  if (inScene) {
    layer.classList.add("is-themed");
    handle.element.style.background = "none";
    setLines(handle.element);
  }
  layer.append(handle.element);
  host.append(layer);
  return { layer, handle, themed: inScene };
}

/** Draws still pictures of the pages, for the list beside the slide. */
export interface SlidePictures {
  /** The slide's width over its height, and its width in the units it is drawn in. */
  shape: number;
  width: number;
  inScene: (page: number) => boolean;
  /** Draws a page into an element, and returns how to take it away. */
  draw: (host: HTMLElement, page: number) => () => void;
}
export async function openPictures(): Promise<SlidePictures> {
  const [deck, render] = await loadAll();
  const { width, height } = deck.presentation;
  return {
    shape: width / height,
    width,
    inScene: (page) => deck.themed.has(deck.slides[page]?.slidePath ?? ""),
    draw(host, page) {
      const slide = deck.slides[page];
      if (!slide) return () => undefined;
      const mediaUrls = new Map<string, string>();
      const { layer, handle } = drawPage(host, deck, slide, render, mediaUrls);
      layer.classList.add("is-shown");
      return () => {
        handle.dispose();
        layer.remove();
        mediaUrls.forEach((url) => URL.revokeObjectURL(url));
      };
    },
  };
}

/** A picture still not decoded by now does not hold the page back. */
const READY_LIMIT_MS = 2500;

interface DrawnPage {
  layer: HTMLDivElement;
  handle: SlideHandle;
  ready: Promise<unknown>;
  videos: HTMLMediaElement[];
  themed: boolean;
}
/** Draws a deck into an element. The pages either side of the one shown are drawn ahead,
    hidden, so that turning the page is immediate. */
export class SlideShow {
  private pages = new Map<number, DrawnPage>();
  private mediaUrls = new Map<string, string>();
  private wanted = -1;
  private shown = -1;
  private resize: ResizeObserver;
  private closed = false;

  constructor(
    private host: HTMLElement,
    private deck: Deck,
    private render: Render,
    /** Whether this window is the one its videos are heard from. */
    private sound: boolean,
    /** Told whether the page now shown stands in the scene. */
    private onScene: (inScene: boolean) => void,
  ) {
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(host);
    this.fit();
  }

  static async open(
    host: HTMLElement,
    sound: boolean,
    onScene: (inScene: boolean) => void,
  ) {
    const [deck, render] = await loadAll();
    return new SlideShow(host, deck, render, sound, onScene);
  }

  private fit() {
    const { width, height } = this.deck.presentation;
    const { clientWidth, clientHeight } = this.host;
    const scale = Math.min(clientWidth / width, clientHeight / height);
    this.host.style.setProperty("--slide-scale", String(scale));
  }

  private draw(page: number): DrawnPage | undefined {
    const drawn = this.pages.get(page);
    const slide = this.deck.slides[page];
    if (drawn || !slide) return drawn;
    const picture = drawPage(
      this.host,
      this.deck,
      slide,
      this.render,
      this.mediaUrls,
    );
    const { layer, handle } = picture;
    const made: DrawnPage = { ...picture, videos: [], ready: handle.ready };
    made.ready = handle.ready
      .catch(() => undefined)
      .then(() => {
        const loop = /repeatCount="indefinite"/.test(
          this.deck.xml.get(slide.slidePath) ?? "",
        );
        made.videos = [
          ...layer.querySelectorAll<HTMLMediaElement>("video, audio"),
        ];
        for (const video of made.videos) {
          video.controls = false;
          video.loop = loop;
          video.muted = !this.sound;
          video.preload = "auto";
        }
        return Promise.all(
          [...layer.querySelectorAll("img")].map((img) =>
            img.decode().catch(() => undefined),
          ),
        );
      });
    this.pages.set(page, made);
    return made;
  }

  async show(page: number) {
    if (page === this.wanted) return;
    this.wanted = page;
    const next = this.draw(page);
    if (!next) return;
    await Promise.race([
      next.ready,
      new Promise((done) => window.setTimeout(done, READY_LIMIT_MS)),
    ]);
    // Turned again, or closed, while this page was getting ready.
    if (this.closed || this.wanted !== page) return;
    const last = this.pages.get(this.shown);
    this.shown = page;
    next.layer.classList.add("is-shown");
    this.onScene(next.themed);
    for (const video of next.videos) {
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    }
    if (last && last !== next) {
      last.layer.classList.remove("is-shown");
      last.videos.forEach((video) => video.pause());
    }
    for (const [at, drawn] of this.pages)
      if (Math.abs(at - page) > 1) {
        drawn.handle.dispose();
        drawn.layer.remove();
        this.pages.delete(at);
      }
    this.draw(page + 1);
    this.draw(page - 1);
  }

  close() {
    this.closed = true;
    this.resize.disconnect();
    for (const { layer, handle } of this.pages.values()) {
      handle.dispose();
      layer.remove();
    }
    this.pages.clear();
    this.mediaUrls.forEach((url) => URL.revokeObjectURL(url));
  }
}
