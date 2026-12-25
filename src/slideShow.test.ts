import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { buildPresentation, parseZip } from "@aiden0z/pptx-renderer";
import { expect, it } from "vitest";
import { PAGE_LINKS, SLIDE_COUNT, SLIDES_VERSION } from "./slideDeck";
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
});
