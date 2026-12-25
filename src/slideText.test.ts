import { readFileSync } from "node:fs";
import { parseZip } from "@aiden0z/pptx-renderer";
import { describe, expect, it } from "vitest";
import { blankSlide, readText, writeText } from "./slideText";

const file = await parseZip(
  new Uint8Array(readFileSync("src/assets/christmas-slides.pptx")).buffer,
);
const slide = (n: number) => file.slides.get(`ppt/slides/slide${n}.xml`)!;
/** Each line's size and colour, to see that new words look like the old. */
const count = (xml: string, tag: string) =>
  xml.split(new RegExp(`<a:${tag}[ />]`)).length - 1;

describe("the words of a slide", () => {
  it("reads lines as they stand on the slide", () => {
    expect(readText(slide(1))).toHaveLength(1);
    expect(readText(slide(1))[0].split("\n")).toHaveLength(3);
    expect(readText(slide(16))).toEqual(["TBC Christmas Gift"]);
  });
  it("reads back what was written, on every slide of the file", () => {
    for (const xml of file.slides.values()) {
      const text = readText(xml);
      expect(readText(writeText(xml, text))).toEqual(text);
      const longer = text.map((box) => `${box}\nบรรทัด <ใหม่> & "ท้าย"`);
      expect(readText(writeText(xml, longer))).toEqual(longer);
      const first = text.map((box) => `แรก\n${box}`);
      expect(readText(writeText(xml, first))).toEqual(first);
      const shorter = text.map((box) => box.split("\n")[0] || "ก");
      expect(readText(writeText(xml, shorter))).toEqual(shorter);
    }
  });
  it("keeps the size, the breaks and the runs of lines left alone", () => {
    const [text] = readText(slide(1));
    const lines = text.split("\n");
    lines[1] = "ขอต้อนรับทุกท่าน";
    const made = writeText(slide(1), [lines.join("\n")]);
    expect(count(made, "br")).toBe(count(slide(1), "br"));
    expect(count(made, "p")).toBe(count(slide(1), "p"));
    expect(made.match(/sz="7200"/g)!.length).toBeGreaterThanOrEqual(4);
  });
  it("does not number a line added after a numbered one", () => {
    const [text] = readText(slide(27));
    const lines = text.split("\n");
    lines.splice(1, 0, "บรรทัดแทรก");
    const made = writeText(slide(27), [lines.join("\n")]);
    expect(count(made, "buAutoNum")).toBe(1);
  });
  it("holds an empty line open at the height of the words", () => {
    const made = writeText(slide(16), ["ก\n\nข"]);
    expect(made).toMatch(/<a:endParaRPr[^>]*sz="9600"/);
    expect(readText(made)).toEqual(["ก\n\nข"]);
  });
  it("finds a slide to borrow for a blank page", () => {
    const size = { width: 12192000, height: 6858000 };
    // Two boxes of words are not a page to write on.
    const two = slide(1).replace(/<p:sp>.*<\/p:sp>/s, "$&$&");
    expect(readText(two)).toHaveLength(2);
    expect(blankSlide([two, slide(5), two], size)).toBe(1);
    expect(blankSlide([two], size)).toBeNull();
  });
});
