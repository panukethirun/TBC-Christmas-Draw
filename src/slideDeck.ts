/* The order of the slides, and what was changed about them in the app. The PowerPoint file
   itself is never written: DrawState keeps this list beside it. Pure functions, no UI. */

import type { PerformanceId } from "./domain";

/** How many slides src/assets/christmas-slides.pptx shows, and which file it is: the start
    of its sha256. slideShow.test.ts checks both. Changes made to another file's slides are
    dropped, as they would land on the wrong pages. */
export const SLIDE_COUNT = 41;
export const SLIDES_VERSION = "d0aad336";
/** A page added blank borrows page 5: one box in the middle of the slide. */
export const BLANK_FROM = 4;
/** The pages that announce the draw or a song, by their place in the bundled file, from 0.
    On these the Admin has a button to it, and a song's own page comes right after its
    announcement. slideShow.test.ts checks what they say. */
export const PAGE_LINKS: Readonly<Record<number, PerformanceId | "draw">> = {
  13: 1,
  14: "draw",
  30: 2,
  31: 3,
  32: 4,
  33: "draw",
};

export interface DeckPage {
  id: string;
  /** The slide of the file it is drawn from, from 0. */
  from: number;
  /** Shows this performance instead of the slide, which is the one that announces it. */
  song?: PerformanceId;
  /** What its text boxes say, a line of the slide to a line, once changed. */
  text?: string[];
  /** Skipped when the pages are turned. */
  hidden?: boolean;
  /** Made in the app: these can be deleted, the file's own only hidden. */
  added?: boolean;
}
export type Deck = readonly DeckPage[];

const fileDecks = new Map<number, Deck>();
/** The pages of a file as they come: always the same list for the same count. */
export function fileDeck(count: number): Deck {
  let deck = fileDecks.get(count);
  if (!deck) {
    deck = Array.from({ length: count }, (_, from) => ({
      id: `file-${from + 1}`,
      from,
    }));
    fileDecks.set(count, deck);
  }
  return deck;
}

/** The bundled file's pages with each song's page after the one that announces it. Songs
    already in the deck stay where they are. */
export const withSongs = (deck: Deck): Deck =>
  deck.flatMap((page) => {
    const song = PAGE_LINKS[page.from];
    const id = `song-${song}`;
    return typeof song === "number" &&
      page.id === `file-${page.from + 1}` &&
      !deck.some((other) => other.id === id)
      ? [page, { id, from: page.from, song }]
      : page;
  });
/** The bundled file's deck as it comes. */
export const BUNDLED_DECK = withSongs(fileDeck(SLIDE_COUNT));

/** A PowerPoint file uploaded in the app (slideStore.ts), shown in place of the bundled one. */
export interface SlidesUpload {
  id: string;
  name: string;
  /** How many slides it shows. */
  count: number;
  /** The slide a page added blank borrows, or null where none will do. */
  blank: number | null;
}
export function savedUpload(value: unknown): SlidesUpload | null {
  const { id, name, count, blank } = (value ?? {}) as Partial<SlidesUpload>;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !Number.isSafeInteger(count) ||
    count! < 1
  )
    return null;
  const usable = Number.isSafeInteger(blank) && blank! >= 0 && blank! < count!;
  return { id, name, count: count!, blank: usable ? blank! : null };
}

export type DeckChange =
  | { type: "move"; id: string; to: number }
  | { type: "hide"; id: string; hidden: boolean }
  /** null: as in the file again. */
  | { type: "write"; id: string; text: string[] | null }
  /** A blank page, or a copy of the one it comes after. */
  | { type: "add"; id: string; after: string; copy: boolean }
  | { type: "remove"; id: string };

/** The deck with the page at that place replaced by these. */
const putAt = (deck: Deck, at: number, ...pages: DeckPage[]): Deck => [
  ...deck.slice(0, at),
  ...pages,
  ...deck.slice(at + 1),
];

export function changeDeck(
  deck: Deck,
  change: DeckChange,
  /** The slide a blank page is drawn from. */
  blank: number | null = BLANK_FROM,
): Deck {
  if (change.type === "add") {
    const at = deck.findIndex((page) => page.id === change.after);
    if (at < 0 || deck.some((page) => page.id === change.id)) return deck;
    const { hidden: _, ...copied } = deck[at];
    if (!change.copy && blank === null) return deck;
    const made = change.copy ? copied : { from: blank!, text: [""] };
    return putAt(deck, at, deck[at], { ...made, id: change.id, added: true });
  }
  const at = deck.findIndex((page) => page.id === change.id);
  const page = deck[at];
  if (!page) return deck;
  let next: Deck = deck;
  if (change.type === "move") {
    const to = Math.min(Math.max(change.to, 0), deck.length - 1);
    if (to === at) return deck;
    const others = putAt(deck, at);
    next = [...others.slice(0, to), page, ...others.slice(to)];
  } else if (change.type === "remove") {
    if (page.added) next = putAt(deck, at);
  } else if (change.type === "hide") {
    const { hidden: _, ...shown } = page;
    next = putAt(deck, at, change.hidden ? { ...page, hidden: true } : shown);
  } else {
    const { text: _, ...asInFile } = page;
    next = putAt(
      deck,
      at,
      change.text ? { ...page, text: change.text } : asInFile,
    );
  }
  if (next.every((left) => left.hidden))
    throw new Error("ต้องมีสไลด์ที่แสดงอย่างน้อย 1 หน้า");
  return next;
}

export type DeckStep = "next" | "previous" | "first" | "last";
/** The page a step leads to, past the hidden ones; the same page where there is none. */
export function stepFrom(deck: Deck, page: number, step: DeckStep): number {
  const shown = deck.flatMap(({ hidden }, at) => (hidden ? [] : at));
  const to = {
    next: () => shown.find((at) => at > page),
    previous: () => shown.filter((at) => at < page).at(-1),
    first: () => shown[0],
    last: () => shown.at(-1),
  }[step]();
  return to ?? page;
}

/** A saved deck of a file with so many slides, or null where there is none to use. */
export function savedDeck(value: unknown, count: number): Deck | null {
  if (!Array.isArray(value) || !value.length) return null;
  const ids = new Set<string>();
  for (const page of value as Partial<DeckPage>[]) {
    if (
      !page ||
      typeof page.id !== "string" ||
      ids.has(page.id) ||
      !Number.isSafeInteger(page.from) ||
      page.from! < 0 ||
      page.from! >= count ||
      (page.song !== undefined &&
        !Object.values(PAGE_LINKS).includes(page.song)) ||
      (page.text !== undefined &&
        !(
          Array.isArray(page.text) &&
          page.text.every((box) => typeof box === "string")
        ))
    )
      return null;
    ids.add(page.id);
  }
  return value.every((page) => page.hidden) ? null : (value as Deck);
}
