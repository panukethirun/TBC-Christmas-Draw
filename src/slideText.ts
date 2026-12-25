/* The words of a slide, read from its XML and written back into it. A line of text is a line
   as PowerPoint has it: a paragraph, or the part of one up to a line break. A line that was
   not changed keeps its XML; one that was takes the look of the line it stands for. */

const A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const P = "http://schemas.openxmlformats.org/presentationml/2006/main";

const child = (el: Element, name: string) =>
  [...el.children].find((c) => c.localName === name);
const said = (el: Element) =>
  [...el.getElementsByTagNameNS(A, "t")].map((t) => t.textContent).join("");

interface Line {
  paragraph: Element;
  runs: Element[];
  /** The break before it, where it goes on in the same paragraph. */
  joint?: Element;
}
function linesOf(body: Element): Line[] {
  const lines: Line[] = [];
  for (const paragraph of [...body.children]) {
    if (paragraph.localName !== "p") continue;
    let line: Line = { paragraph, runs: [] };
    lines.push(line);
    for (const part of paragraph.children)
      if (part.localName === "br") {
        line = { paragraph, runs: [], joint: part };
        lines.push(line);
      } else if (/^(r|fld)$/.test(part.localName)) line.runs.push(part);
  }
  return lines;
}
const wordsOf = ({ runs }: Line) => runs.map(said).join("");
const textOf = (lines: Line[]) => lines.map(wordsOf).join("\n");

const parse = (xml: string) =>
  new DOMParser().parseFromString(xml, "application/xml");
/** The text boxes that say something, in the order they are drawn. */
const boxesOf = (doc: Document) =>
  [...doc.getElementsByTagNameNS(P, "txBody")].filter((body) =>
    said(body).trim(),
  );

export const readText = (xml: string): string[] =>
  boxesOf(parse(xml)).map((body) => textOf(linesOf(body)));

/** What says the most in a line sets how a new text in its place looks. */
const mainRun = (lines: Line[]) =>
  lines
    .flatMap(({ runs }) => runs)
    .filter((run) => said(run).trim())
    .sort((a, b) => said(b).length - said(a).length)[0];

function writeBox(body: Element, text: string) {
  const doc = body.ownerDocument;
  const old = linesOf(body);
  const before = old.map(wordsOf);
  // Characters XML cannot hold, as some programs put on the clipboard.
  // eslint-disable-next-line no-control-regex
  const clean = text
    .replace(/\r\n?/g, "\n")
    .replace(/[\0-\x08\v\f\x0e-\x1f]/g, "");
  const after = clean.split("\n");
  if (before.join("\n") === clean) return;
  const most = Math.min(before.length, after.length);
  let head = 0;
  while (head < most && before[head] === after[head]) head++;
  let tail = 0;
  while (
    tail < most - head &&
    before[before.length - 1 - tail] === after[after.length - 1 - tail]
  )
    tail++;
  const numbered = (line?: Line) =>
    !!line?.paragraph.getElementsByTagNameNS(A, "buAutoNum").length;
  /** The old line that new line i stands for, and whether it still says the same. */
  const source = (i: number): [Line, boolean] => {
    if (i < head) return [old[i], true];
    if (i >= after.length - tail)
      return [old[i - after.length + before.length], true];
    const last = before.length - tail - 1;
    if (i <= last) return [old[i], false];
    // One more than there were: like the line above, but not numbered like it.
    const above = old[Math.max(last, head - 1, 0)];
    const below = old[Math.max(last, head - 1, 0) + 1];
    return [numbered(above) && below ? below : above, false];
  };

  const made: Element[] = [];
  let from: Element | undefined;
  after.forEach((words, i) => {
    const [line, same] = source(i);
    const look = mainRun([line]) ?? mainRun(old);
    const props = look && child(look, "rPr");
    let paragraph = made.at(-1);
    const joined = line.paragraph.getElementsByTagNameNS(A, "br").length > 0;
    if (paragraph && joined && from === line.paragraph) {
      const joint =
        (line.joint?.cloneNode(true) as Element | undefined) ??
        doc.createElementNS(A, "a:br");
      if (!child(joint, "rPr") && props) joint.append(props.cloneNode(true));
      paragraph.append(joint);
    } else {
      paragraph = line.paragraph.cloneNode(false) as Element;
      const layout = child(line.paragraph, "pPr");
      if (layout) paragraph.append(layout.cloneNode(true));
      made.push(paragraph);
      from = line.paragraph;
    }
    if (same)
      for (const run of line.runs) paragraph.append(run.cloneNode(true));
    else if (words) {
      const run = doc.createElementNS(A, "a:r");
      if (props) run.append(props.cloneNode(true));
      const t = doc.createElementNS(A, "a:t");
      t.textContent = words;
      run.append(t);
      paragraph.append(run);
    }
    // How tall an empty line is comes from the end of its paragraph.
    if (!words && props && !child(line.paragraph, "endParaRPr")) {
      child(paragraph, "endParaRPr")?.remove();
      const end = doc.createElementNS(A, "a:endParaRPr");
      for (const { name, value } of props.attributes)
        end.setAttribute(name, value);
      for (const part of props.children) end.append(part.cloneNode(true));
      paragraph.append(end);
    }
    const end = child(line.paragraph, "endParaRPr");
    if (end && !child(paragraph, "endParaRPr"))
      paragraph.append(end.cloneNode(true));
  });
  // The end of a paragraph goes last, after the lines joined to it.
  for (const paragraph of made) {
    const end = child(paragraph, "endParaRPr");
    if (end) paragraph.append(end);
  }
  for (const { paragraph } of old) paragraph.remove();
  body.append(...made);
}

/** The slide's XML with its boxes saying this instead. */
export function writeText(xml: string, text: readonly string[]): string {
  const doc = parse(xml);
  boxesOf(doc).forEach((body, i) => {
    if (text[i] !== undefined) writeBox(body, text[i]);
  });
  return new XMLSerializer().serializeToString(doc);
}

/** Of these slides, the one best borrowed for a blank page: a single text box, as near the
    middle of the slide as there is. Null where none has just one. */
export function blankSlide(
  slides: readonly string[],
  size: { width: number; height: number },
): number | null {
  let best: { at: number; off: number } | null = null;
  slides.forEach((xml, at) => {
    const boxes = boxesOf(parse(xml));
    if (boxes.length !== 1) return;
    const shape = boxes[0].parentElement!;
    const [place] = shape.getElementsByTagNameNS(A, "xfrm");
    const pair = (name: string, x: string, y: string) => {
      const el = place && child(place, name);
      return el ? [x, y].map((key) => Number(el.getAttribute(key))) : null;
    };
    const from = pair("off", "x", "y");
    const wide = pair("ext", "cx", "cy");
    // Placed by its layout: used only where no other is.
    const off =
      from && wide
        ? Math.abs((from[0] + wide[0] / 2) / size.width - 0.5) +
          Math.abs((from[1] + wide[1] / 2) / size.height - 0.5)
        : 9;
    if (!best || off < best.off) best = { at, off };
  });
  return (best as { at: number } | null)?.at ?? null;
}
