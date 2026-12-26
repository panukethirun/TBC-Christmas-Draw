import { describe, expect, it } from "vitest";
import { themedSlide } from "./slideTheme";

const slide = (body: string, bg = "") =>
  `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld>${bg}<p:spTree>${body}</p:spTree></p:cSld></p:sld>`;
const shape = (look: string, run: string) =>
  `<p:sp><p:spPr>${look}</p:spPr><p:txBody><a:p><a:r>${run}<a:t>สุขสันต์</a:t></a:r></a:p></p:txBody></p:sp>`;
const fill = (colour: string) => `<a:solidFill>${colour}</a:solidFill>`;
const white = fill(
  '<a:srgbClr val="FFFFFF"><a:alpha val="74000"/></a:srgbClr>',
);
const black = `<a:rPr sz="6600">${fill('<a:prstClr val="black"/>')}</a:rPr>`;

describe("a slide in the scene", () => {
  it("turns dark words cream and leaves out the pale panel behind them", () => {
    const xml = themedSlide(slide(shape(white, black)))!;
    expect(xml).toContain('val="FBF3DC"');
    expect(xml).not.toContain("FFFFFF");
    expect(xml).not.toContain("black");
    expect(xml).toContain("สุขสันต์");
  });
  it("colours words that name no colour, and sets apart the ones in red", () => {
    expect(themedSlide(slide(shape("", ""))!)).toContain('val="FBF3DC"');
    const red = `<a:rPr>${fill('<a:srgbClr val="FF0000"/>')}</a:rPr>`;
    expect(themedSlide(slide(shape("", red)))).toContain('val="F3D690"');
  });
  it("leaves words on a coloured shape as they are", () => {
    const xml = themedSlide(
      slide(shape(fill('<a:srgbClr val="FFD54A"/>'), black)),
    );
    expect(xml).toContain("black");
    expect(xml).toContain("FFD54A");
  });
  it("stands in the scene instead of its own background", () => {
    const white = `<a:rPr>${fill('<a:schemeClr val="bg1"/>')}</a:rPr>`;
    const xml = themedSlide(slide(shape("", white), "<p:bg/>"));
    expect(xml).not.toContain("p:bg");
    expect(xml).toContain('val="FBF3DC"');
  });
  it("lays a sheet of cream behind a table or a chart", () => {
    const table = `<p:graphicFrame><p:xfrm><a:off x="500000" y="400000"/><a:ext cx="900000" cy="800000"/></p:xfrm></p:graphicFrame>`;
    expect(themedSlide(slide(table))).toMatch(
      /x="380000" y="280000".*cx="1140000" cy="1040000".*FBF3DC.*graphicFrame/,
    );
    expect(themedSlide("<not xml")).toBeNull();
  });
  it("sets every word in JasmineUPC at its own size, with room for lines that were in Cordia New", () => {
    const place = `<a:xfrm><a:off x="1500000" y="0"/><a:ext cx="9000000" cy="1"/></a:xfrm>`;
    const run = (font: string) =>
      `<a:rPr sz="6600"><a:cs typeface="${font}"/></a:rPr>`;
    const centred = (font: string) =>
      themedSlide(
        slide(
          shape(place, run(font)).replace("<a:p>", '<a:p><a:pPr algn="ctr"/>'),
        ),
      )!;
    expect(centred("Cordia New")).not.toContain("Cordia");
    expect(centred("Cordia New")).toContain('sz="6600"');
    expect(centred("Cordia New")).toMatch(/off x="600000".*cx="10800000"/);
    expect(centred("JasmineUPC")).toMatch(/off x="1500000".*cx="9000000"/);
  });
  it("sets words the file has in handwriting in JasmineUPC too", () => {
    const script = `<a:rPr><a:latin typeface="Dancing Script"/></a:rPr>`;
    const xml = themedSlide(slide(shape("", script)))!;
    expect(xml).toContain("JasmineUPC");
    expect(xml).not.toContain("Dancing Script");
  });
});
