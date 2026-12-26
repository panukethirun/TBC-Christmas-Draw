import type { PresentationData, SlideHandle } from "@aiden0z/pptx-renderer";
import slidesUrl from "./assets/christmas-slides.pptx?url";
import type { PerformanceId } from "./domain";
import { liftOf, stepFrom } from "./slideDeck";
import type { Deck, DeckPage, SlidesUpload } from "./slideDeck";
import { readUpload, saveUpload } from "./slideStore";
import { blankSlide, readText, writeText } from "./slideText";
import { loadSlideFonts, setLines, themeSlides } from "./slideTheme";

/* The PowerPoint file that comes with the app (src/assets/christmas-slides.pptx), or the one
   uploaded in its place (slideStore.ts), drawn as HTML by pptx-renderer. DrawState holds the page it is on, and what was changed about
   the slides in the app (slideDeck.ts). To change the bundled file, put the new one in its
   place and set SLIDE_COUNT and SLIDES_VERSION in slideDeck.ts.

   The renderer is loaded when the slides are first shown. It draws text, pictures, tables,
   charts and videos, but plays no PowerPoint animations or transitions. */

const loadRenderer = () => import("@aiden0z/pptx-renderer");

interface SlideFile {
  presentation: PresentationData;
  /** Whether it is the file that comes with the app. */
  bundled: boolean;
  /** Slide XML by path. */
  xml: Map<string, string>;
  /** The paths of the slides that stand in our scene (SlideBackdrop.tsx). */
  themed: Set<string>;
  /** The slides shown, in order: those hidden in PowerPoint are left out. */
  slides: PresentationData["slides"];
}
async function readBundled() {
  const response = await fetch(slidesUrl);
  if (!response.ok) throw new Error("Unable to load the bundled slides");
  return response.arrayBuffer();
}
async function readFile(
  data: Promise<ArrayBuffer>,
  bundled = false,
): Promise<SlideFile> {
  const [{ parseZipLazyMedia, buildPresentation }, zip] = await Promise.all([
    loadRenderer(),
    data,
  ]);
  const files = await parseZipLazyMedia(zip);
  const themed = themeSlides(files);
  const presentation = buildPresentation(files, { lazySlides: true });
  return {
    presentation,
    bundled,
    xml: files.slides,
    themed,
    slides: presentation.slides.filter((slide) => !slide.hidden),
  };
}

/** The id of an uploaded file, or undefined for the bundled one. */
export type SlidesId = string | undefined;
let last: { id: SlidesId; file: Promise<SlideFile> } | undefined;
/** The file is read once, for the slide and the pictures of all pages beside it. */
function loadFile(id: SlidesId) {
  if (last && last.id === id) return last.file;
  const file = id ? readFile(readUpload(id)) : readFile(readBundled(), true);
  last = { id, file };
  file.catch(() => {
    if (last?.file === file) last = undefined;
  });
  return file;
}

const UPLOAD_LIMIT_MB = 200;
/** Checks a PowerPoint file and keeps it on this computer, for DrawState to name. */
export async function uploadSlides(picked: File): Promise<SlidesUpload> {
  if (picked.size > UPLOAD_LIMIT_MB * 1024 * 1024)
    throw new Error(`ไฟล์ใหญ่เกินไป รองรับไม่เกิน ${UPLOAD_LIMIT_MB} MB`);
  const data = await picked.arrayBuffer();
  const [a, b] = new Uint8Array(data, 0, Math.min(2, data.byteLength));
  // The older .ppt, and any file locked with a password.
  if (a === 0xd0 && b === 0xcf)
    throw new Error(
      "ไฟล์นี้เป็น .ppt รุ่นเก่าหรือมีรหัสผ่าน กรุณาบันทึกเป็น .pptx แบบไม่มีรหัสผ่านแล้วลองใหม่",
    );
  const file = await readFile(Promise.resolve(data)).catch((error) => {
    console.error(error);
    throw new Error("เปิดไฟล์นี้ไม่ได้ กรุณาเลือกไฟล์ PowerPoint (.pptx)");
  });
  if (!file.slides.length) throw new Error("ไฟล์นี้ไม่มีสไลด์ที่แสดงได้");
  const id = crypto.randomUUID();
  await saveUpload(id, data).catch((error) => {
    console.error(error);
    throw new Error("บันทึกไฟล์ไม่ได้ พื้นที่ในเครื่องอาจเต็ม");
  });
  last = { id, file: Promise.resolve(file) };
  const xml = file.slides.map(({ slidePath }) => file.xml.get(slidePath) ?? "");
  // The renderer measures in pixels, the file in EMU.
  const { width, height } = file.presentation;
  const blank = blankSlide(xml, { width: width * 9525, height: height * 9525 });
  return { id, name: picked.name, count: file.slides.length, blank };
}

type Render = Awaited<ReturnType<typeof loadRenderer>>["renderSlide"];
/** All that drawing a page takes. The words are laid out in their fonts from the start. */
const loadAll = (id: SlidesId) =>
  Promise.all([
    loadFile(id),
    loadRenderer().then(({ renderSlide }) => renderSlide as Render),
    loadSlideFonts(),
  ]);

/** The same for two pages that look alike, so nothing is drawn again when pages only move. */
export const pageKey = ({ from, text, song }: DeckPage) =>
  song
    ? `song ${song}`
    : text
      ? `${from} ${JSON.stringify(text)}`
      : String(from);

/** Draws a page into an element at the slide's own size (.slide-layer scales it). */
function drawPage(
  host: HTMLElement,
  { presentation, bundled, slides, xml, themed }: SlideFile,
  { from, text }: DeckPage,
  render: Render,
  mediaUrlCache: Map<string, string>,
) {
  const inFile = slides[from];
  const { slidePath } = inFile;
  const slide = text
    ? {
        ...inFile,
        // Read afresh from the XML with the new words in it.
        nodes: [],
        sourceXml: writeText(xml.get(slidePath) ?? "", text),
        nodesMaterialized: false,
        placeholderInheritanceResolved: false,
      }
    : inFile;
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
  const inScene = themed.has(slidePath);
  if (inScene) {
    layer.classList.add("is-themed");
    handle.element.style.background = "none";
    setLines(handle.element);
  }
  if (bundled) handle.element.style.translate = `0 ${-liftOf(from)}%`;
  layer.append(handle.element);
  host.append(layer);
  const loop = /repeatCount="indefinite"/.test(xml.get(slidePath) ?? "");
  return { layer, handle, inScene, loop };
}

/** Whether words of a page run off the slide. */
function spillsOver(layer: HTMLElement) {
  const box = layer.getBoundingClientRect();
  const words = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (words.nextNode()) {
    // The renderer holds empty lines open with zero-width spaces.
    if (!words.currentNode.nodeValue?.replace(/[\s\u200b]/g, "")) continue;
    range.selectNodeContents(words.currentNode);
    for (const line of range.getClientRects()) {
      // A line's box is taller than its letters.
      const spare = line.height * 0.14;
      if (
        line.top + spare < box.top ||
        line.bottom - spare > box.bottom ||
        line.left < box.left - 1 ||
        line.right > box.right + 1
      )
        return true;
    }
  }
  return false;
}

/** Draws still pictures of the pages, for the list beside the slide, and knows what the
    pages say. */
export interface SlidePictures {
  /** The file they are of. */
  id: SlidesId;
  /** The slide's width over its height, and its width in the units it is drawn in. */
  shape: number;
  width: number;
  inScene: (page: DeckPage) => boolean;
  /** What the text boxes of a slide say in the file. */
  textInFile: (from: number) => string[];
  /** Draws a page into an element, and returns how to take it away. */
  draw: (host: HTMLElement, page: DeckPage) => () => void;
}
export async function openPictures(id: SlidesId): Promise<SlidePictures> {
  const [file, render] = await loadAll(id);
  const { width, height } = file.presentation;
  return {
    id,
    shape: width / height,
    width,
    inScene: ({ from }) => file.themed.has(file.slides[from].slidePath),
    textInFile: (from) =>
      readText(file.xml.get(file.slides[from].slidePath) ?? ""),
    draw(host, page) {
      const mediaUrls = new Map<string, string>();
      const { layer, handle } = drawPage(host, file, page, render, mediaUrls);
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
  inScene: boolean;
}
export interface SlideLook {
  /** The page is this performance, not a slide. */
  song?: PerformanceId;
  /** The page now shown stands in the scene (SlideBackdrop.tsx). */
  inScene: boolean;
  /** Its words run off the slide. */
  spills: boolean;
}
/** Draws the pages of a deck into an element. The pages either side of the one shown are
    drawn ahead, hidden, so that turning the page is immediate. */
export class SlideShow {
  /** By pageKey. */
  private pages = new Map<string, DrawnPage>();
  private mediaUrls = new Map<string, string>();
  private wanted = "";
  private shown = "";
  private beside: DeckPage[] = [];
  private resize: ResizeObserver;
  private closed = false;

  constructor(
    private host: HTMLElement,
    private file: SlideFile,
    private render: Render,
    /** Whether this window is the one its videos are heard from. */
    private sound: boolean,
    private onLook: (look: SlideLook) => void,
  ) {
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(host);
    this.fit();
  }

  static async open(
    host: HTMLElement,
    sound: boolean,
    onLook: (look: SlideLook) => void,
    id: SlidesId,
  ) {
    const [file, render] = await loadAll(id);
    return new SlideShow(host, file, render, sound, onLook);
  }

  private fit() {
    const { width, height } = this.file.presentation;
    const { clientWidth, clientHeight } = this.host;
    const scale = Math.min(clientWidth / width, clientHeight / height);
    this.host.style.setProperty("--slide-scale", String(scale));
  }

  private draw(page: DeckPage): DrawnPage {
    const key = pageKey(page);
    const drawn = this.pages.get(key);
    if (drawn) return drawn;
    const { layer, handle, inScene, loop } = drawPage(
      this.host,
      this.file,
      page,
      this.render,
      this.mediaUrls,
    );
    const made: DrawnPage = {
      layer,
      handle,
      inScene,
      videos: [],
      ready: handle.ready,
    };
    made.ready = handle.ready
      .catch(() => undefined)
      .then(() => {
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
    this.pages.set(key, made);
    return made;
  }

  /** Keeps the page shown and the ones beside it, and draws those that are missing. */
  private prepare() {
    const kept = new Set([this.shown, ...this.beside.map(pageKey)]);
    for (const [key, drawn] of this.pages)
      if (!kept.has(key)) {
        drawn.handle.dispose();
        drawn.layer.remove();
        this.pages.delete(key);
      }
    this.beside.forEach((page) => this.draw(page));
  }

  async show(deck: Deck, at: number) {
    const page = deck[at];
    if (!page || this.closed) return;
    const key = pageKey(page);
    this.beside = (["next", "previous"] as const)
      .map((step) => deck[stepFrom(deck, at, step)])
      .filter(({ song }) => !song);
    if (key === this.wanted) {
      if (key === this.shown) this.prepare();
      return;
    }
    this.wanted = key;
    if (page.song) {
      this.hide(this.pages.get(this.shown));
      this.shown = key;
      this.onLook({ song: page.song, inScene: false, spills: false });
      return this.prepare();
    }
    const next = this.draw(page);
    await Promise.race([
      next.ready,
      new Promise((done) => window.setTimeout(done, READY_LIMIT_MS)),
    ]);
    // Turned again, or closed, while this page was getting ready.
    if (this.closed || this.wanted !== key) return;
    const last = this.pages.get(this.shown);
    this.shown = key;
    next.layer.classList.add("is-shown");
    this.onLook({ inScene: next.inScene, spills: spillsOver(next.layer) });
    for (const video of next.videos) {
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    }
    if (last !== next) this.hide(last);
    this.prepare();
  }

  /** Whoever watches has left, or come back: the videos stop meanwhile. */
  rest(resting: boolean) {
    for (const video of this.pages.get(this.shown)?.videos ?? [])
      if (resting) video.pause();
      else void video.play().catch(() => undefined);
  }

  private hide(page: DrawnPage | undefined) {
    page?.layer.classList.remove("is-shown");
    page?.videos.forEach((video) => video.pause());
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
