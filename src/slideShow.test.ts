import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { buildPresentation, parseZip } from "@aiden0z/pptx-renderer";
import { expect, it } from "vitest";
import {
  BAND_PAGES,
  bandOn,
  CAROL_PAGES,
  CHILDREN_PAGES,
  CHOIR_PAGE,
  FAREWELL_PAGE,
  GIFT_PAGES,
  HYMN_PAGES,
  PAGE_LINKS,
  PAGE_THEMES,
  PRAYER_PAGES,
  QNA_PAGE,
  SHARING_PAGE,
  WELCOME_PAGE,
  liftOf,
  SLIDE_COUNT,
  SLIDES_VERSION,
} from "./slideDeck";
import { readText } from "./slideText";
import { themeSlides } from "./slideTheme";

it("knows the bundled file and how many slides it shows, all of them in the scene", async () => {
  const file = readFileSync("src/assets/christmas-slides.pptx");
  const hash = createHash("sha256").update(file).digest("hex");
  expect(hash.slice(0, 8)).toBe(SLIDES_VERSION);
  const files = await parseZip(new Uint8Array(file).buffer);
  expect(themeSlides(files).size).toBe(SLIDE_COUNT);
  const { slides } = buildPresentation(files);
  expect(slides.filter((slide) => !slide.hidden)).toHaveLength(SLIDE_COUNT);
  // The pages with a button say what it leads to.
  const says = { 1: /I’m a C/, 2: /Lift up your voice/, 3: /Sleigh Ride/ };
  for (const [at, to] of Object.entries(PAGE_LINKS)) {
    const words = readText(files.slides.get(slides[+at].slidePath)!).join();
    expect(words).toMatch(
      { ...says, 4: /Celebration/, 5: /-/, draw: /TBC Christmas Gift/ }[to],
    );
  }
  // The pages with a scene of their own.
  const saying = (words: RegExp) =>
    slides.flatMap(({ slidePath }, at) =>
      words.test(readText(files.slides.get(slidePath)!).join()) ? at : [],
    );
  expect(saying(/TBC Christmas Gift/)).toEqual(GIFT_PAGES);
  expect(saying(/We Wish you|Good tidings/i)).toEqual(CAROL_PAGES);
  expect(saying(/คณะนักร้อง.*“REPEAT THE SOUNDING JOY”$/s)).toEqual([CHOIR_PAGE]);
  expect(saying(/แบ่งปันโดย/)).toEqual([SHARING_PAGE]);
  expect(saying(/ไว้พบกันใหม่ปีหน้า.*ขอพระเจ้าอวยพรครับ :\)/s)).toEqual([
    FAREWELL_PAGE,
  ]);
  expect(saying(/การแสดงของเด็กรวี.*I’m a C/s)).toEqual([CHILDREN_PAGES.letters]);
  expect(saying(/การแสดงของเด็กรวี.*Lift up your voice/s)).toEqual([
    CHILDREN_PAGES.lift,
  ]);
  expect(saying(/การแสดงของเด็กรวี.*Sleigh Ride/s)).toEqual([
    CHILDREN_PAGES.sleigh,
  ]);
  expect(saying(/การแสดงของเด็กรวี.*Celebration/s)).toEqual([
    CHILDREN_PAGES.celebration,
  ]);
  expect(FAREWELL_PAGE).toBe(SLIDE_COUNT - 1);
  // A song with everyone: its name, then its four verses.
  for (const [pages, name] of [
    [HYMN_PAGES.joy, /ร่วมร้องเพลงกับที่ประชุม.*ความสุขเปรมปรีดิ์มีแก่ชาวโลก/s],
    [HYMN_PAGES.night, /ร่วมร้องเพลงกับที่ประชุม.*ยามราตรีศรีหรรษา/s],
  ] as const) {
    const said = pages.map((at) =>
      readText(files.slides.get(slides[at].slidePath)!).join("\n"),
    );
    expect(said[0]).toMatch(name);
    expect(said.slice(1).map((text) => text.trim()[0])).toEqual([..."1234"]);
  }
  const welcome = slides[WELCOME_PAGE].slidePath;
  expect(readText(files.slides.get(welcome)!).join()).toMatch(/ยินดีต้อนรับ/);
  const questions = slides[QNA_PAGE].slidePath;
  expect(readText(files.slides.get(questions)!).join()).toMatch(/Q&A/);
  // The one page whose words stay where the file has them.
  expect(slides.flatMap((_, at) => (liftOf(at) ? [] : at))).toEqual([QNA_PAGE]);
  // The band goes from the bridge straight into the last chorus.
  expect(readText(files.slides.get(slides[28].slidePath)!).join()).toMatch(
    /^\s*###\s*ที่ปรึกษามหัศจรรย์.*ความรักมั่นคง/s,
  );
  for (const [prayer, says] of [
    ["opening", /อธิษฐานเปิด/],
    ["closing", /อธิษฐานขอพระพร/],
  ] as const) {
    const { slidePath } = slides[PRAYER_PAGES[prayer]];
    expect(readText(files.slides.get(slidePath)!).join()).toMatch(says);
  }
  // The band starts where The Blessing Chord is announced and stops before what follows.
  const words = slides.map(({ slidePath }) =>
    readText(files.slides.get(slidePath)!).join(),
  );
  expect(
    words.flatMap((page, at) => (/The Blessing Chord/.test(page) ? at : [])),
  ).toEqual(BAND_PAGES.map(([first]) => first));
  // Large under the song's name, at the side while its words are up, and nowhere else.
  const standing = words.map((_, from) => bandOn({ id: "", from }));
  for (const [first, last] of BAND_PAGES) {
    expect(standing[first]).toBe("middle");
    for (let at = first + 1; at <= last; at++)
      expect(standing[at]).toBe("side");
    expect(standing[last + 1]).toBeNull();
  }
  expect(words[BAND_PAGES[0][1] + 1]).toMatch(/การแสดงของเด็กรวี/);
  expect(words[BAND_PAGES[1][1] + 1]).toMatch(/Q&A/);
  // The pages that bring a theme.
  expect(Object.values(PAGE_THEMES)).toEqual(["night", "snow"]);
  const [night, snow] = Object.keys(PAGE_THEMES).map((at) => words[+at]);
  expect(night).toMatch(/TBC Christmas Gift/);
  expect(snow).toMatch(/Blessing\s+Chord.*เด็กน้อยคนหนึ่ง/s);
});
