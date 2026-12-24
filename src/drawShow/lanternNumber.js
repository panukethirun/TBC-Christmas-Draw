// The number on a paper lantern (lanternNight.js): written in the hand of the "Happy Christmas"
// above the stage, with a fuller pen, in the wine red of the blossom under it, and bent round
// the paper.
import { sheet } from "./paintKit.js";

const FACE = '600 100px "Dancing Script", cursive',
  // Its figures are smaller for their size than those of the result card.
  LARGER = 1.2,
  // How much ink the pen adds round the letter, in hundredths of its size.
  PEN = 5,
  // The radius of the paper, and how much the row bends as it goes round it.
  ROUND = 1.25,
  BEND = 0.3;

// The pen needs the typeface before it writes. It comes with the app, so this takes no time.
export const penReady = () => document.fonts?.load(FACE, "0123456789").catch(() => {});

/** Writes the number text in parent, with its middle at x, y, and returns the canvas. */
export function writeNumber(parent, text, em, k, x = 0, y = 0) {
  const { cv, w, h, ox, oy } = paintNumber(text, em, k);
  cv.style.cssText = `position:absolute;z-index:2;pointer-events:none;left:${x - ox}px;top:${y - oy}px;width:${w}px;height:${h}px`;
  parent.append(cv);
  return cv;
}

/** The number text on a sheet of its own, em the size it has as type; ox, oy is its middle. */
export function paintNumber(text, em, k) {
  const s = sheet(em * (text.length * 0.72 + 0.6), em * 1.7, k),
    { g } = s;
  s.ox = s.w / 2;
  s.oy = s.h / 2;
  g.translate(s.ox, s.oy);
  g.font = FACE;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.lineJoin = g.lineCap = "round";
  const size = (em * LARGER) / 100,
    wide = [...text].map((d) => g.measureText(d).width + PEN),
    all = wide.reduce((a, b) => a + b, 0),
    box = g.measureText("0"),
    // The middle of the figures' height, over the line they stand on.
    rise = (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
  const row = (draw) => {
    let x = -all / 2;
    [...text].forEach((d, i) => {
      const turn = ((x + wide[i] / 2) * size) / em / ROUND;
      x += wide[i];
      g.save();
      g.translate(ROUND * Math.sin(turn) * em, BEND * (1 - Math.cos(turn)) * em);
      g.scale(size * Math.cos(turn), size);
      g.rotate(turn * 0.09);
      draw(d, rise);
      g.restore();
    });
  };
  // The paper is brightest round the ink.
  g.strokeStyle = "rgba(255,238,196,.5)";
  g.lineWidth = PEN + 7;
  g.filter = `blur(${em * 0.035 * k}px)`;
  row((d, y) => g.strokeText(d, 0, y));
  g.filter = "none";
  // Darker towards the top, where less of the light comes through.
  const ink = g.createLinearGradient(0, -34, 0, 38);
  ink.addColorStop(0, "#5e1038");
  ink.addColorStop(1, "#a3233f");
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = PEN;
  row((d, y) => {
    g.strokeText(d, 0, y);
    g.fillText(d, 0, y);
  });
  return s;
}
