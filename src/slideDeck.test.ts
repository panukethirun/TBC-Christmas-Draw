import { describe, expect, it } from "vitest";
import {
  beginDraw,
  deckOf,
  editSlides,
  initialState,
  parseState,
  setTheme,
  swapSlidesFile,
  turnSlide,
} from "./domain";
import type { DrawState } from "./domain";
import {
  BUNDLED_DECK,
  EARLIER_VERSIONS,
  QNA_PAGE,
  PAGE_THEMES,
  SLIDE_COUNT,
  snowyAt,
} from "./slideDeck";

const s = initialState();
const ids = (state: DrawState) => deckOf(state.slides).map(({ id }) => id);
const saved = (state: DrawState) => parseState(JSON.stringify(state));

describe("arranging the slides", () => {
  it("moves a page and stays on the one being shown", () => {
    const on3 = turnSlide(s, 2);
    const moved = editSlides(on3, { type: "move", id: "file-3", to: 9 });
    expect(moved.slides.page).toBe(9);
    expect(ids(moved).slice(0, 3)).toEqual(["file-1", "file-2", "file-4"]);
    const other = editSlides(on3, { type: "move", id: "file-10", to: 0 });
    expect(other.slides.page).toBe(3);
    expect(ids(other)).toHaveLength(BUNDLED_DECK.length);
  });
  it("has each song right after the page that announces it", () => {
    const songs = deckOf(s.slides).flatMap(({ song }, at) =>
      song ? [[song, ids(s)[at - 1]]] : [],
    );
    expect(songs).toEqual([
      [1, "file-14"],
      [2, "file-31"],
      [3, "file-32"],
      [4, "file-33"],
    ]);
    // Like the file's own pages, a song's can be moved and hidden, not deleted.
    const moved = editSlides(s, { type: "move", id: "song-2", to: 0 });
    expect(saved(moved).slides).toEqual(moved.slides);
    expect(editSlides(s, { type: "remove", id: "song-2" })).toBe(s);
    // A deck saved before the songs were in it keeps its changes, and gets them.
    const deck = deckOf(moved.slides).filter(({ song }) => !song);
    const older = { ...s, slides: { ...s.slides, deck: deck.slice(1) } };
    expect(ids(saved(older))).toEqual(ids(s).slice(1));
    const wrong = [{ id: "a", from: 0, song: 5 }];
    const broken = { ...s, slides: { ...s.slides, deck: wrong } };
    expect(saved(broken as unknown as DrawState).slides.deck).toBeNull();
  });
  it("skips hidden pages when turning, and keeps at least one to show", () => {
    let t = editSlides(s, { type: "hide", id: "file-2", hidden: true });
    expect(turnSlide(t, "next").slides.page).toBe(2);
    expect(turnSlide(turnSlide(t, 2), "previous").slides.page).toBe(0);
    t = editSlides(t, { type: "hide", id: "file-1", hidden: true });
    expect(turnSlide(turnSlide(t, "last"), "first").slides.page).toBe(2);
    expect(() =>
      ids(s).reduce(
        (all, id) => editSlides(all, { type: "hide", id, hidden: true }),
        s,
      ),
    ).toThrow("อย่างน้อย 1 หน้า");
  });
  it("adds pages, blank or copied, and deletes only those", () => {
    const change = { type: "add", after: "file-1" } as const;
    let t = editSlides(turnSlide(s, 1), { ...change, id: "a", copy: false });
    expect(t.slides.page).toBe(2);
    expect(deckOf(t.slides)[1]).toMatchObject({ id: "a", text: [""] });
    t = editSlides(t, { ...change, id: "b", copy: true });
    expect(deckOf(t.slides)[1]).toEqual({ id: "b", from: 0, added: true });
    expect(ids(t)).toHaveLength(BUNDLED_DECK.length + 2);
    expect(editSlides(t, { type: "remove", id: "file-1" }).slides).toEqual(
      t.slides,
    );
    expect(ids(editSlides(t, { type: "remove", id: "b" }))).not.toContain("b");
  });
  it("pastes a page as it was when it was copied, after another", () => {
    let t = editSlides(s, { type: "write", id: "file-9", text: ["ใหม่"] });
    t = editSlides(t, { type: "hide", id: "file-9", hidden: true });
    const copy = deckOf(t.slides)[8];
    t = editSlides(t, { type: "write", id: "file-9", text: null });
    t = editSlides(t, { type: "add", id: "a", after: "file-2", copy });
    expect(deckOf(t.slides)[2]).toEqual({
      id: "a",
      from: 8,
      text: ["ใหม่"],
      added: true,
    });
  });
  it("changes the words of a page and takes them back", () => {
    const t = editSlides(s, { type: "write", id: "file-9", text: ["ใหม่"] });
    expect(deckOf(t.slides)[8].text).toEqual(["ใหม่"]);
    const back = editSlides(t, { type: "write", id: "file-9", text: null });
    expect(deckOf(back.slides)).toEqual(deckOf(s.slides));
  });
  it("survives a save, and is dropped where it is broken or of another file", () => {
    const t = editSlides(
      editSlides(s, {
        type: "add",
        id: "a",
        after: `file-${SLIDE_COUNT}`,
        copy: false,
      }),
      { type: "write", id: "a", text: ["ขอบคุณ"] },
    );
    const on41 = turnSlide(t, "last");
    expect(saved(on41).slides).toEqual(on41.slides);
    const { slides } = on41;
    const other = { ...on41, slides: { ...slides, version: "x" } };
    expect(saved(other).slides).toEqual(s.slides);
    const twice = [deckOf(s.slides)[0], deckOf(s.slides)[0]];
    const broken = { ...s, slides: { ...slides, deck: twice } };
    expect(saved(broken).slides.deck).toBeNull();
    expect(editSlides(on41, "restore").slides).toEqual({
      ...s.slides,
      page: BUNDLED_DECK.length - 1,
    });
  });
  it("keeps what was changed before the farewell was added, with it at the end", () => {
    const t = editSlides(
      editSlides(s, { type: "write", id: "file-9", text: ["ใหม่"] }),
      { type: "move", id: "file-1", to: 3 },
    );
    const older = {
      ...t,
      slides: {
        ...t.slides,
        deck: deckOf(t.slides).slice(0, -1),
        version: EARLIER_VERSIONS[0] as string,
      },
    };
    expect(saved(older).slides).toEqual(t.slides);
    // The next file had it already.
    const version = EARLIER_VERSIONS[1] as string;
    const later = { ...t, slides: { ...t.slides, version } };
    expect(saved(later).slides).toEqual(t.slides);
  });
  it("snows hard from the Q&A page on, wherever it stands", () => {
    const qna = BUNDLED_DECK.findIndex(({ from }) => from === QNA_PAGE);
    expect(snowyAt(BUNDLED_DECK, qna - 1)).toBe(false);
    expect(snowyAt(BUNDLED_DECK, qna)).toBe(true);
    expect(snowyAt(BUNDLED_DECK, BUNDLED_DECK.length - 1)).toBe(true);
    const id = BUNDLED_DECK[qna].id;
    const moved = deckOf(editSlides(s, { type: "move", id, to: 2 }).slides);
    expect([1, 2, 3].map((at) => snowyAt(moved, at))).toEqual([
      false,
      true,
      true,
    ]);
  });
  it("leaves a draw under way alone", () => {
    const drawing = beginDraw({ ...s, counts: { red: 5, blue: 5 } });
    const t = editSlides(drawing, { type: "move", id: "file-1", to: 1 });
    expect(t.pending).toBe(drawing.pending);
  });
  it("shows an uploaded file in place of the bundled one, and back", () => {
    const upload = { id: "u", name: "งาน.pptx", count: 3, blank: 1 };
    const edited = editSlides(s, { type: "move", id: "file-1", to: 5 });
    let t = swapSlidesFile(edited, upload);
    expect(t.slides).toMatchObject({ page: 0, deck: null });
    expect(ids(t)).toEqual(["file-1", "file-2", "file-3"]);
    expect(turnSlide(t, "last").slides.page).toBe(2);
    t = editSlides(t, { type: "add", id: "a", after: "file-3", copy: false });
    expect(deckOf(t.slides)[3]).toMatchObject({ from: 1, text: [""] });
    expect(saved(t).slides).toEqual(t.slides);
    expect(ids(editSlides(t, "restore"))).toHaveLength(3);
    // A page of the bundled file that the uploaded one does not have.
    const wrong = { ...t.slides, deck: [{ id: "x", from: 20 }] };
    expect(saved({ ...t, slides: wrong }).slides.deck).toBeNull();
    const plain = swapSlidesFile(s, { ...upload, blank: null });
    const add = { type: "add", id: "a", after: "file-1", copy: false } as const;
    expect(editSlides(plain, add)).toBe(plain);
    expect(ids(swapSlidesFile(t, null))).toHaveLength(BUNDLED_DECK.length);
  });
});

describe("the theme a page brings", () => {
  const at = (id: string, state = s) => ids(state).indexOf(id);
  const gift = at("file-15");
  const child = at("file-23");

  it("turns to night at the first gift page, and to snow at the band's second song", () => {
    let t = turnSlide(s, gift - 1);
    expect(t.theme).toBe("day");
    t = turnSlide(t, "next");
    expect(t).toMatchObject({ theme: "night", slides: { page: gift } });
    // It stays on the pages after it.
    t = turnSlide(t, child - 1);
    expect(t.theme).toBe("night");
    t = turnSlide(t, "next");
    expect(t.theme).toBe("snow");
    // The second gift page brings none.
    expect(turnSlide(t, at("file-34")).theme).toBe("snow");
  });
  it("leaves a theme picked by hand until another such page", () => {
    const picked = setTheme(turnSlide(s, gift), "day");
    // At the page already, nothing is turned.
    expect(turnSlide(picked, gift)).toBe(picked);
    expect(turnSlide(picked, "next").theme).toBe("day");
    expect(turnSlide(picked, child).theme).toBe("snow");
  });
  it("goes with the page when it is moved, and not with a copy or an uploaded file", () => {
    const moved = editSlides(s, { type: "move", id: "file-15", to: 3 });
    expect(turnSlide(moved, 3).theme).toBe("night");
    expect(turnSlide(moved, gift).theme).toBe("day");
    const after = "file-15";
    const copied = editSlides(s, { type: "add", id: "a", after, copy: true });
    expect(turnSlide(copied, at("a", copied)).theme).toBe("day");
    const upload = { id: "u", name: "x.pptx", count: 40, blank: null };
    for (const page of Object.keys(PAGE_THEMES))
      expect(turnSlide(swapSlidesFile(s, upload), +page).theme).toBe("day");
  });
});
