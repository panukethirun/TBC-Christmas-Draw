/* The order of the slides, and what was changed about them in the app. The PowerPoint file
   itself is never written: DrawState keeps this list beside it. Pure functions, no UI. */

import type { PerformanceId, SceneTheme } from "./domain";

/** How many slides src/assets/christmas-slides.pptx shows, and which file it is: the start
    of its sha256. slideShow.test.ts checks both. Changes made to another file's slides are
    dropped, as they would land on the wrong pages. */
export const SLIDE_COUNT = 42;
export const SLIDES_VERSION = "4a905eef";
/** The files before it whose pages all have the same places in it: the first had no
    farewell, the second one line less on it, the third no name for the choir's song, the
    fourth and fifth other words over the songs with everyone, the sixth another farewell,
    the seventh one line more on the last page of the band's second song. Changes made to
    their slides are kept. */
export const EARLIER_VERSIONS: readonly unknown[] = [
  "0f05f84a",
  "bc3eccb5",
  "60118e21",
  "9bab7060",
  "5b83bead",
  "37e370ed",
  "f0511433",
];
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

/** Where the band plays behind the words: The Blessing Chord's two songs, from the page that
    announces each to its last verse, by their place in the bundled file, from 0, both ends
    included. Nowhere else (the user's wish). slideShow.test.ts checks what they say. */
export const BAND_PAGES = [
  [7, 12],
  [22, 28],
] as const;

/** The page that welcomes everyone, which has a scene of its own (SlideWelcome.tsx). */
export const WELCOME_PAGE = 0;
/** The page for questions, which has a scene of its own (SlideQna.tsx). */
export const QNA_PAGE = 29;
/** Whether it snows hard on the page at that place of the bundled file's deck: from the
    Q&A page on, wherever that one stands (the user's wish; SlideSnow.tsx). */
export const snowyAt = (deck: Deck, at: number) => {
  const from = deck.findIndex((page) => page.from === QNA_PAGE);
  return from >= 0 && at >= from;
};
/** The two prayers, which have scenes of their own too (SlidePrayer.tsx). */
export const PRAYER_PAGES = { opening: 1, closing: 34 } as const;
export const PRAYERS = ["opening", "closing"] as const;
/** The pages before a draw, each with a scene of its own: the large present (SlideGift.tsx),
    then the train (SlideTrain.tsx). */
export const GIFT_PAGES: readonly number[] = [14, 33];
/** The two songs everyone sings together, from the page with its name to its last verse: a
    scene for each, the same on all its pages (SlideHymn.tsx). */
export const HYMN_PAGES = {
  joy: [2, 3, 4, 5, 6] as readonly number[],
  night: [15, 16, 17, 18, 19] as readonly number[],
};
export type Hymn = keyof typeof HYMN_PAGES;
export const HYMNS = ["joy", "night"] as const;
/** The page that announces the church's choir (SlideChoir.tsx), and the one that says who
    shares God's word (SlideSharing.tsx): a scene for each. */
export const CHOIR_PAGE = 20;
export const SHARING_PAGE = 21;
/** The pages that announce the children's songs, with a scene for each and friends as old as
    those who perform it, boys or girls as they are (the user's wish): the letters, for small
    and older ones together (SlideLetters.tsx), the balloons, for the little ones
    (SlideBalloons.tsx), the sleigh, for the girls (SlideSleigh.tsx), and the cake, for the
    boys (SlideParty.tsx). */
export const CHILDREN_PAGES = {
  letters: 13,
  lift: 30,
  sleigh: 31,
  celebration: 32,
} as const;
/** We Wish You a Merry Christmas, from its name to its last words: a picture for each
    (SlideCarol.tsx). */
export const CAROL_PAGES: readonly number[] = [35, 36, 37, 38, 39, 40];
/** The last page: see you next year, and God bless (SlideFarewell.tsx). */
export const FAREWELL_PAGE = 41;

/** The pages that bring a theme with them when the slides are turned to them, by their place
    in the bundled file, from 0 (the user's wish): night from the first Christmas Gift page,
    snow from the page that announces the band's second song. The theme then stays until
    another such page, or until it is picked by hand. slideShow.test.ts checks what they
    say. */
export const PAGE_THEMES: Readonly<Record<number, SceneTheme>> = {
  [GIFT_PAGES[0]]: "night",
  [BAND_PAGES[1][0]]: "snow",
};
/** The theme a page of the bundled file's deck brings. Copies of it, and the song's own page
    after it, bring none. */
export const themeOn = ({ id, from }: DeckPage): SceneTheme | undefined =>
  id === `file-${from + 1}` ? PAGE_THEMES[from] : undefined;

/** How far the words of a page of the bundled file stand above their place in it, in percent
    of the slide's height, so that the scene at the foot does not compete with them (the
    user's wish). The verses of one song move alike. */
export function liftOf(from: number) {
  // Its word is inside the wreath.
  if (from === QNA_PAGE) return 0;
  // Four lines low on the page, over the tallest friends. Any higher and the last verse
  // meets the fireworks.
  if (CAROL_PAGES.includes(from) && from !== CAROL_PAGES[0]) return 6;
  // Three lines, the last of which would meet the arches behind the choir.
  if (from === CHOIR_PAGE) return 12;
  // Full pages with less room above them.
  if (from === 12 || from === 23) return 3;
  return 5;
}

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

/** How the band stands on a page of the bundled file: large in the middle on the page that
    announces a song, then small at the side, clear of the song's words (the user's wish). */
export type BandPlace = "middle" | "side";
export const bandOn = ({ from }: DeckPage): BandPlace | null => {
  const song = BAND_PAGES.find(
    ([first, last]) => from >= first && from <= last,
  );
  return song ? (from === song[0] ? "middle" : "side") : null;
};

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
/** A deck arranged before the file had its last page, with that page at its end. */
export const withFarewell = (deck: Deck): Deck => {
  const last = fileDeck(SLIDE_COUNT)[FAREWELL_PAGE];
  return deck.some(({ id }) => id === last.id) ? deck : [...deck, last];
};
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
  /** A blank page, a copy of the one it comes after, or a copy of the page given. */
  | { type: "add"; id: string; after: string; copy: boolean | DeckPage }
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
    const { hidden: _, ...copied } =
      typeof change.copy === "object" ? change.copy : deck[at];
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
