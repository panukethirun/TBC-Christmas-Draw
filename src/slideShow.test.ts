import { readFileSync } from "node:fs";
import { buildPresentation, parseZip } from "@aiden0z/pptx-renderer";
import { expect, it } from "vitest";
import { SLIDE_COUNT } from "./domain";
import { themeSlides } from "./slideTheme";

it("knows how many slides the bundled file shows, all of them in the scene", async () => {
  const file = readFileSync("src/assets/christmas-slides.pptx");
  const files = await parseZip(new Uint8Array(file).buffer);
  expect(themeSlides(files).size).toBe(SLIDE_COUNT);
  const { slides } = buildPresentation(files);
  expect(slides.filter((slide) => !slide.hidden)).toHaveLength(SLIDE_COUNT);
});
