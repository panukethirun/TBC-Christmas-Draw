import { describe, expect, it } from "vitest";
import {
  beginDraw,
  deckOf,
  editSlides,
  initialState,
  parseState,
  turnSlide,
} from "./domain";
import type { DrawState } from "./domain";
import { SLIDE_COUNT } from "./slideDeck";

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
    expect(ids(other)).toHaveLength(SLIDE_COUNT);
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
    expect(ids(t)).toHaveLength(SLIDE_COUNT + 2);
    expect(editSlides(t, { type: "remove", id: "file-1" }).slides).toEqual(
      t.slides,
    );
    expect(ids(editSlides(t, { type: "remove", id: "b" }))).not.toContain("b");
  });
  it("changes the words of a page and takes them back", () => {
    const t = editSlides(s, { type: "write", id: "file-9", text: ["ใหม่"] });
    expect(deckOf(t.slides)[8].text).toEqual(["ใหม่"]);
    const back = editSlides(t, { type: "write", id: "file-9", text: null });
    expect(deckOf(back.slides)).toEqual(deckOf(s.slides));
  });
  it("survives a save, and is dropped where it is broken or of another file", () => {
    const t = editSlides(
      editSlides(s, { type: "add", id: "a", after: "file-40", copy: false }),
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
      page: SLIDE_COUNT - 1,
    });
  });
  it("leaves a draw under way alone", () => {
    const drawing = beginDraw({ ...s, counts: { red: 5, blue: 5 } });
    const t = editSlides(drawing, { type: "move", id: "file-1", to: 1 });
    expect(t.pending).toBe(drawing.pending);
  });
});
