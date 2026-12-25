import type { PptxFiles } from "@aiden0z/pptx-renderer";

/* The slides stand in a scene of ours (SlideBackdrop.tsx) in place of any background of
   their own. They are mostly written dark on white, often on a pale panel, so for the scene
   their text is turned cream and the panels are left out. The file itself is not changed. */

const A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const P = "http://schemas.openxmlformats.org/presentationml/2006/main";
/** The standby's title, and its gold for words the file sets apart in a dark colour. */
const CREAM = "FBF3DC";
const GOLD = "F3D690";

/** Every word is set in the one font, whichever each part of the file names, but for words
    the file sets in the app's own handwriting. */
const FONT = "JasmineUPC";
const SCRIPT = "Dancing Script";

const child = (el: Element | null | undefined, name: string) =>
  [...(el?.children ?? [])].find((c) => c.localName === name);

type Tone = "dark" | "white" | "deep" | "light";
/** How a fill reads, or null where it is not one plain colour. */
function toneOf(fill: Element | undefined): Tone | null {
  const colour = fill?.firstElementChild;
  const value = colour?.getAttribute("val") ?? "";
  if (/^(tx1|dk1|black|tx2|dk2)$/.test(value)) return "dark";
  if (/^(bg1|lt1|white|bg2|lt2)$/.test(value)) return "white";
  const hex = /^[\da-f]{6}$/i.test(value)
    ? value
    : colour?.getAttribute("lastClr");
  if (!hex) return null;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  if (Math.max(r, g, b) < 80) return "dark";
  if (Math.min(r, g, b) > 225) return "white";
  return 0.299 * r + 0.587 * g + 0.114 * b < 140 ? "deep" : "light";
}

const FILLS = /^(noFill|solidFill|gradFill|blipFill|pattFill|grpFill)$/;
const fillOf = (el: Element | undefined) =>
  [...(el?.children ?? [])].find((c) => FILLS.test(c.localName));

function setFont(props: Element) {
  const script = child(props, "latin")?.getAttribute("typeface") === SCRIPT;
  for (const name of ["latin", "ea", "cs", "sym"]) child(props, name)?.remove();
  // After the fill, the effects and the underline; before the links.
  const next = [...props.children].find((c) =>
    /^(hlinkClick|hlinkMouseOver|rtl|extLst)$/.test(c.localName),
  );
  for (const name of ["latin", "ea", "cs"]) {
    const font = props.ownerDocument.createElementNS(A, `a:${name}`);
    font.setAttribute("typeface", script ? SCRIPT : FONT);
    props.insertBefore(font, next ?? null);
  }
}

/** Lines written in a narrower font than ours still end where they did: their box grows a
    little to either side, the size of the words staying as set. */
function giveRoom(shape: Element) {
  const drawn = [...shape.getElementsByTagNameNS(A, "cs")];
  const lines = [...shape.getElementsByTagNameNS(A, "pPr")];
  const place = child(child(shape, "spPr"), "xfrm");
  const off = child(place, "off");
  const ext = child(place, "ext");
  if (
    !off ||
    !ext ||
    !drawn.some((font) => font.getAttribute("typeface") === "Cordia New") ||
    !lines.every((line) => line.getAttribute("algn") === "ctr")
  )
    return;
  const [x, wide] = [
    Number(off.getAttribute("x")),
    Number(ext.getAttribute("cx")),
  ];
  const more = Math.round(Math.min(x, wide / 10));
  off.setAttribute("x", String(x - more));
  ext.setAttribute("cx", String(wide + more * 2));
}

function recolour(props: Element) {
  const fill = fillOf(props);
  if (fill && fill.localName !== "solidFill") return;
  const tone = fill ? toneOf(fill) : "dark";
  if (tone === null || tone === "light") return;
  // A pale glow round dark words would blur them once they are pale themselves.
  child(props, "effectLst")?.remove();
  const solid = props.ownerDocument.createElementNS(A, "a:solidFill");
  const colour = props.ownerDocument.createElementNS(A, "a:srgbClr");
  colour.setAttribute("val", tone === "deep" ? GOLD : CREAM);
  solid.append(colour);
  if (fill) fill.replaceWith(solid);
  // The outline, where there is one, comes before the fill.
  else
    props.insertBefore(
      solid,
      child(props, "ln")?.nextSibling ?? props.firstChild,
    );
}

/** Tables and charts keep their own colours, made for a pale page: each gets a sheet of
    cream behind it. */
function layPaper(frame: Element) {
  const doc = frame.ownerDocument;
  const place = child(frame, "xfrm");
  const [x, y, cx, cy] = [
    ["off", "x"],
    ["off", "y"],
    ["ext", "cx"],
    ["ext", "cy"],
  ].map(([part, key]) => Number(child(place, part)?.getAttribute(key)));
  if (!cx || !cy) return;
  const edge = 120000;
  const sheet = new DOMParser().parseFromString(
    `<p:sp xmlns:p="${P}" xmlns:a="${A}"><p:nvSpPr><p:cNvPr id="0" name="paper"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x - edge}" y="${y - edge}"/><a:ext cx="${cx + edge * 2}" cy="${cy + edge * 2}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${CREAM}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`,
    "application/xml",
  );
  frame.before(doc.importNode(sheet.documentElement, true));
}

/** The slide's XML made for the scene, or null where it cannot be read. */
export function themedSlide(xml: string): string | null {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) return null;
  for (const bg of [...doc.getElementsByTagNameNS(P, "bg")]) bg.remove();
  for (const shape of doc.getElementsByTagNameNS(P, "sp")) {
    const look = child(shape, "spPr");
    const panel = fillOf(look);
    const styled = child(shape, "style");
    if (panel ? panel.localName !== "noFill" : styled) {
      // Text on a coloured shape is already set against it.
      if (panel?.localName !== "solidFill" || toneOf(panel) !== "white")
        continue;
      panel.replaceWith(doc.createElementNS(A, "a:noFill"));
      child(look, "effectLst")?.remove();
    }
    giveRoom(shape);
    for (const run of shape.getElementsByTagNameNS(A, "t")) {
      const parent = run.parentElement!;
      let props = child(parent, "rPr");
      if (!props) {
        props = doc.createElementNS(A, "a:rPr");
        parent.prepend(props);
      }
      recolour(props);
      setFont(props);
    }
    // Line breaks and the ends of paragraphs take part in the height of their line.
    for (const name of ["br", "endParaRPr"])
      for (const el of shape.getElementsByTagNameNS(A, name)) {
        const props = name === "br" ? child(el, "rPr") : el;
        if (props) setFont(props);
      }
  }
  for (const frame of [...doc.getElementsByTagNameNS(P, "graphicFrame")])
    layPaper(frame);
  return new XMLSerializer().serializeToString(doc);
}

/** Readies the slides for the scene, and says which stand in it. */
export function themeSlides(files: PptxFiles): Set<string> {
  const themed = new Set<string>();
  for (const [path, xml] of files.slides) {
    const made = themedSlide(xml);
    if (!made) continue;
    files.slides.set(path, made);
    themed.add(path);
  }
  return themed;
}

/** Waits for the fonts of the slides (slides.css, main.tsx), so their words are laid out
    in them. */
export const loadSlideFonts = () =>
  Promise.all([
    ...["400", "700"].map((weight) =>
      document.fonts.load(`${weight} 66px ${FONT}`, "กA"),
    ),
    document.fonts.load(`700 66px "${SCRIPT}"`, "A"),
  ]).catch(() => undefined);

/* Words as large, and lines as tall, as PowerPoint makes them. It wrote the height of
   every text box into the file, and each one comes to this much of the font size a line;
   the renderer goes by figures of its own: 1.19, or 1.1 where the file gives no spacing. */
const LINE = 1.212;
export function setLines(slide: HTMLElement) {
  for (const line of slide.querySelectorAll<HTMLElement>(
    "[style*=line-height]",
  )) {
    // A table sets the height of its own rows.
    if (line.closest("table")) continue;
    const drawn = Number(line.style.lineHeight);
    if (drawn)
      line.style.lineHeight = String(
        drawn === 1.1 ? LINE : (drawn / 1.19) * LINE,
      );
    // The renderer shrinks words it finds too tall for their box; PowerPoint keeps the
    // size that was set. It measures again later, so slides.css holds them to it.
    const box = line.parentElement!;
    if (/^(scale\([^)]*\))?$/.test(box.style.transform))
      box.classList.add("slide-words");
    // A number in front of a line is as bold as the line.
    const [mark, words] = line.children as unknown as HTMLElement[];
    if (mark?.style.display === "inline-block" && words)
      mark.style.fontWeight = words.style.fontWeight;
  }
}
