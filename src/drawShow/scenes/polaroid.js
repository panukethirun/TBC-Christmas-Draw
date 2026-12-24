// The instant camera: ivory enamel, brown leatherette and a coated lens. Its shutter closes,
// the flash in its own window goes off, and a print is driven out of the slot. The camera
// draws back, the print comes forward, is given a shake, and the winter picture with the
// number comes up out of the milk. Drawn on a board of 1404 x 785, x from its middle.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { PL_SCENES } from "../sharedArt.js";
import {
  box,
  BRASS,
  CREAM,
  disc,
  easeBack,
  grain,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

// The print, and the picture in it, about the picture's middle.
export const PRINT = { w: 512, h: 622, win: 446, top: 254 },
  LENS = -132,
  FLASH = { x: 158, y: -272 };
const CHROME = [
  [0, "#5d6a6a"],
  [0.18, "#dfe8e6"],
  [0.34, "#ffffff"],
  [0.52, "#8f9d9c"],
  [0.72, "#dbe4e2"],
  [1, "#4a5554"],
];
let lastPicture = -1;

// What is written under the pictures: a blessing each, no two alike in a round.
export const GREETINGS = [
  "Merry Christmas",
  "God bless you",
  "Joy to the world",
  "Peace on earth",
  "Jesus loves you",
  "Hope, love & joy",
  "You are loved",
  "Peace be with you",
  "Peace to your home",
  "Rejoice always",
  "Grace & peace to you",
  "Love & blessings",
  "Be filled with joy",
  "Walk in His light",
  "God be with you",
  "Blessed Christmas",
];
let unsaid = [];
/** The next n greetings (up to 16), all different; none comes back until all have been used. */
export function greetings(n) {
  if (unsaid.length < n) {
    const left = unsaid;
    unsaid = [...left, ...mixUp(GREETINGS.filter((w) => !left.includes(w)))];
  }
  return unsaid.splice(0, n);
}

/** The camera about the middle of its slot. */
const paintCamera = (k) =>
  pic(720, 480, 360, 390, k, (g) => {
    const shaded = (o) => {
      g.shadowColor = `rgba(3,18,14,${o})`;
      g.shadowBlur = 26 * k;
      g.shadowOffsetX = 9 * k;
      g.shadowOffsetY = 16 * k;
    };
    const ivory = (y0, y1) =>
      lin(g, 0, y0, 0, y1, [
        [0, "#fffaf0"],
        [0.1, "#f4ead6"],
        [0.62, "#e2d3b4"],
        [1, "#a8946d"],
      ]);
    const sides = (x, y, w, h) => {
      g.fillStyle = lin(g, x, 0, x + w, 0, [
        [0, "rgba(60,40,14,.4)"],
        [0.05, "rgba(255,255,255,.4)"],
        [0.13, "rgba(255,255,255,0)"],
        [0.85, "rgba(60,40,14,0)"],
        [1, "rgba(60,40,14,.45)"],
      ]);
      g.fillRect(x, y, w, h);
    };
    // The strap lugs.
    for (const m of [-1, 1]) {
      g.strokeStyle = lin(g, 0, -262, 0, -222, CHROME);
      g.lineWidth = 7;
      g.beginPath();
      g.ellipse(m * 256, -242, 13, 18, 0, 0, TAU);
      g.stroke();
    }
    // The foot, with the slot the print comes out of.
    g.save();
    shaded(0.6);
    g.beginPath();
    g.moveTo(-246, -66);
    g.lineTo(246, -66);
    g.bezierCurveTo(268, -40, 282, -20, 284, 8);
    g.quadraticCurveTo(286, 34, 258, 34);
    g.lineTo(-258, 34);
    g.quadraticCurveTo(-286, 34, -284, 8);
    g.bezierCurveTo(-282, -20, -268, -40, -246, -66);
    g.closePath();
    g.fillStyle = ivory(-66, 34);
    g.fill();
    g.restore();
    g.save();
    g.clip();
    sides(-286, -66, 572, 100);
    g.restore();
    box(g, -190, -9, 380, 20, 8);
    g.fillStyle = lin(g, 0, -9, 0, 11, CHROME);
    g.fill();
    box(g, -180, -4, 360, 10, 4);
    g.fillStyle = "#0b0a08";
    g.fill();

    // The leather face.
    const face = () => box(g, -246, -222, 492, 168, [6, 6, 22, 22]);
    g.save();
    shaded(0.35);
    face();
    g.fillStyle = "#4a3024";
    g.fill();
    g.restore();
    g.save();
    face();
    g.clip();
    g.fillStyle = lin(g, -246, -222, 246, -54, [
      [0, "#6d4937"],
      [0.45, "#4b3125"],
      [1, "#2a1a13"],
    ]);
    g.fillRect(-246, -222, 492, 168);
    for (let i = 0; i < 5200; i++) {
      const x = rnd(-246, 246),
        y = rnd(-222, -54);
      g.fillStyle = i % 2 ? "rgba(20,9,4,.34)" : "rgba(236,196,164,.13)";
      g.fillRect(x, y, rnd(1, 3.4), rnd(1, 2.4));
    }
    g.setLineDash([7, 5]);
    g.strokeStyle = "rgba(226,196,150,.6)";
    g.lineWidth = 1.8;
    box(g, -235, -205, 470, 141, 14);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = lin(g, 0, -222, 0, -196, [
      [0, "rgba(0,0,0,.6)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    g.fillRect(-246, -222, 492, 26);
    g.restore();

    // The upper housing: enamel, a wine stripe between gold lines.
    const hood = () => {
      g.beginPath();
      g.moveTo(-258, -214);
      g.lineTo(-258, -300);
      g.quadraticCurveTo(-256, -338, -216, -340);
      g.lineTo(216, -340);
      g.quadraticCurveTo(256, -338, 258, -300);
      g.lineTo(258, -214);
      g.closePath();
    };
    g.save();
    shaded(0.35);
    hood();
    g.fillStyle = ivory(-340, -205);
    g.fill();
    g.restore();
    g.save();
    hood();
    g.clip();
    sides(-258, -340, 516, 130);
    g.fillStyle = "#7d3238";
    g.fillRect(-258, -230, 516, 9);
    g.fillStyle = lin(g, -258, 0, 258, 0, BRASS);
    g.fillRect(-258, -234, 516, 3);
    g.fillRect(-258, -219, 516, 3);
    g.fillStyle = "rgba(255,255,255,.8)";
    box(g, -226, -336, 380, 5, 2.5);
    g.fill();
    g.restore();

    // The viewfinder.
    const framed = (x, y, w, h, r) => {
      g.save();
      g.shadowColor = "rgba(50,34,10,.6)";
      g.shadowBlur = 6 * k;
      g.shadowOffsetY = 3 * k;
      box(g, x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14, r + 5);
      g.fillStyle = lin(g, x - w / 2, y - h / 2, x + w / 2, y + h / 2, CHROME);
      g.fill();
      g.restore();
      box(g, x - w / 2, y - h / 2, w, h, r);
    };
    framed(-160, FLASH.y, 88, 56, 8);
    g.fillStyle = lin(g, -200, -300, -120, -244, [
      [0, "#41606b"],
      [0.5, "#122027"],
      [1, "#05090b"],
    ]);
    g.fill();
    g.fillStyle = "rgba(210,236,240,.5)";
    poly(g, [
      [-196, -294],
      [-158, -294],
      [-180, -250],
      [-196, -250],
    ]);
    g.fill();
    // The flash window, ribbed like a lighthouse lens.
    framed(FLASH.x, FLASH.y, 122, 60, 7);
    g.fillStyle = lin(g, 0, -302, 0, -242, [
      [0, "#dbe5e4"],
      [0.5, "#f6faf7"],
      [1, "#a9b8b8"],
    ]);
    g.fill();
    for (let i = 0; i < 10; i++) {
      g.fillStyle = "rgba(90,112,114,.42)";
      g.fillRect(98, -299 + i * 6, 120, 1.6);
      g.fillStyle = "rgba(255,255,255,.7)";
      g.fillRect(98, -297.4 + i * 6, 120, 1.4);
    }
    // The light meter's little eye.
    disc(g, 72, FLASH.y, 11);
    g.fillStyle = lin(g, 62, -283, 82, -261, CHROME);
    g.fill();
    disc(g, 72, FLASH.y, 7);
    g.fillStyle = "#1a272c";
    g.fill();

    // The lens: chrome, a milled ring, a black barrel.
    g.save();
    g.shadowColor = "rgba(8,3,0,.7)";
    g.shadowBlur = 18 * k;
    g.shadowOffsetX = 7 * k;
    g.shadowOffsetY = 11 * k;
    disc(g, 0, LENS, 104);
    g.fillStyle = lin(g, -80, LENS - 80, 80, LENS + 80, CHROME);
    g.fill();
    g.restore();
    disc(g, 0, LENS, 93);
    g.fillStyle = "#15120f";
    g.fill();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU,
        lit = 0.5 - 0.5 * Math.cos(a - 0.72 + Math.PI);
      g.strokeStyle = `rgba(${lerp(70, 220, lit)},${lerp(64, 212, lit)},${lerp(56, 196, lit)},.8)`;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(Math.cos(a) * 82, LENS + Math.sin(a) * 82);
      g.lineTo(Math.cos(a) * 91, LENS + Math.sin(a) * 91);
      g.stroke();
    }
    disc(g, 0, LENS, 79);
    g.fillStyle = lin(g, -60, LENS - 60, 60, LENS + 60, [
      [0, "#4c4a46"],
      [0.5, "#1c1a18"],
      [1, "#0b0a09"],
    ]);
    g.fill();
    g.strokeStyle = lin(g, -60, LENS - 60, 60, LENS + 60, BRASS);
    g.lineWidth = 2.6;
    disc(g, 0, LENS, 71);
    g.stroke();
    disc(g, 0, LENS, 57);
    g.fillStyle = "#030405";
    g.fill();

    // The shutter's seat and, across from it, the distance dial.
    for (const x of [-178, 178]) {
      g.save();
      g.shadowColor = "rgba(8,3,0,.6)";
      g.shadowBlur = 8 * k;
      g.shadowOffsetX = 3 * k;
      g.shadowOffsetY = 5 * k;
      disc(g, x, LENS, 34);
      g.fillStyle = lin(g, x - 26, LENS - 26, x + 26, LENS + 26, BRASS);
      g.fill();
      g.restore();
      disc(g, x, LENS, 27);
      g.fillStyle = "#1c120c";
      g.fill();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      disc(g, -178 + Math.cos(a) * 17, LENS + Math.sin(a) * 17, 5.5);
      g.fillStyle = "#c9ab6b";
      g.fill();
    }
    disc(g, -178, LENS, 18);
    g.fillStyle = lin(g, -192, LENS - 14, -164, LENS + 14, BRASS);
    g.fill();
    g.fillStyle = "#5a3f18";
    g.fillRect(-179.5, LENS - 15, 3, 14);
  });

/** The glass of the lens, over the iris: its coatings and what is mirrored in it. */
const paintGlass = (k) =>
  pic(120, 120, 60, 60, k, (g) => {
    disc(g, 0, 0, 57);
    g.clip();
    g.fillStyle = rad(g, -14, -18, 4, 0, 0, 57, [
      [0, "rgba(120,170,190,.1)"],
      [0.6, "rgba(56,92,120,.34)"],
      [0.84, "rgba(96,66,110,.5)"],
      [1, "rgba(10,12,18,.9)"],
    ]);
    g.fillRect(-60, -60, 120, 120);
    for (const [x, y, r, c] of [
      [13, 17, 22, "rgba(120,190,170,.34)"],
      [20, 24, 11, "rgba(196,150,190,.42)"],
      [-6, -4, 9, "rgba(150,200,214,.34)"],
    ]) {
      disc(g, x, y, r);
      g.fillStyle = c;
      g.fill();
    }
    g.rotate(-0.7);
    g.fillStyle = lin(g, 0, -52, 0, -18, [
      [0, "rgba(255,255,255,.86)"],
      [1, "rgba(255,255,255,.05)"],
    ]);
    g.beginPath();
    g.ellipse(0, -33, 25, 14, 0, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.35)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, 0, 50, 0.9, 2.1);
    g.stroke();
  });

const paintButton = (k) =>
  pic(60, 60, 30, 30, k, (g) => {
    disc(g, 0, 0, 24);
    g.fillStyle = rad(g, -8, -10, 1, 0, 0, 25, [
      [0, "#d99a94"],
      [0.3, "#99444a"],
      [1, "#4f1c22"],
    ]);
    g.fill();
    g.fillStyle = "rgba(255,240,232,.5)";
    disc(g, -7, -11, 9, 4.4, -0.5);
    g.fill();
  });

/** The words in ink on the wide edge under the picture, made to fit it. */
function writeGreeting(g, words) {
  const { h, win, top } = PRINT,
    font = (px) => `600 ${px}px "Dancing Script", cursive`;
  g.fillStyle = "#2f4c5e";
  g.textAlign = "center";
  g.font = font(66);
  g.font = font(66 * Math.min(1, (win - 8) / g.measureText(words).width));
  g.fillText(words, 0, win / 2 + (h - top - win / 2) / 2 + 18);
}
/** A greeting by itself, to lay over a print painted without one. */
export const paintGreeting = (k, words) =>
  pic(PRINT.w, PRINT.h, PRINT.w / 2, PRINT.top, k, (g) =>
    writeGreeting(g, words),
  );

/** The print's card round its empty window, with a greeting under it if one is given. */
export const paintPrint = (k, words) =>
  pic(PRINT.w + 4, PRINT.h + 4, PRINT.w / 2 + 2, PRINT.top + 2, k, (g) => {
    const { w, h, win, top } = PRINT;
    g.beginPath();
    g.roundRect(-w / 2, -top, w, h, 5);
    g.rect(-win / 2, -win / 2, win, win);
    g.fillStyle = lin(g, -w / 2, -top, w / 2, h - top, [
      [0, "#fffdf6"],
      [0.6, "#f6f0e1"],
      [1, "#e4dac2"],
    ]);
    g.fill("evenodd");
    grain(g, -w / 2, -top, w, h, 1700, "#7a6a4a18", "#ffffff66");
    g.strokeStyle = "rgba(255,255,255,.95)";
    g.lineWidth = 1.6;
    box(g, -w / 2 + 1, -top + 1, w - 2, h - 2, 5);
    g.stroke();
    // The pod's crimp under the wide edge, and the greeting in ink.
    g.fillStyle = "rgba(120,100,66,.16)";
    g.fillRect(-w / 2, h - top - 22, w, 1.4);
    if (words) writeGreeting(g, words);
    // The picture lies a hair below the card.
    g.strokeStyle = "rgba(50,40,20,.5)";
    g.lineWidth = 1.6;
    g.strokeRect(-win / 2, -win / 2, win, win);
  });

/** What the film is before the picture comes: grey-green milk, uneven where it spread. */
export const paintMilk = (k, dark) =>
  pic(PRINT.win, PRINT.win, PRINT.win / 2, PRINT.win / 2, k * 0.5, (g) => {
    const s = PRINT.win / 2;
    g.fillStyle = dark ? "#3d4a49" : "#a3aea2";
    g.fillRect(-s, -s, s * 2, s * 2);
    for (let i = 0; i < 40; i++) {
      const x = rnd(-s, s),
        y = rnd(-s, s),
        r = rnd(40, 150);
      g.fillStyle = rad(g, x, y, 0, x, y, r, [
        [0, i % 2 ? "rgba(226,226,206,.2)" : "rgba(44,66,68,.2)"],
        [1, i % 2 ? "rgba(226,226,206,0)" : "rgba(44,66,68,0)"],
      ]);
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

/** The camera and what moves on it. */
export const paintCameraParts = (k) => ({
  body: paintCamera(k),
  glass: paintGlass(k),
  button: paintButton(k),
  glow: paintGlow(250, "246,248,238", k * 0.4),
  glint: pic(520, 260, 260, 130, k * 0.7, (g) => {
    g.fillStyle = "#fffdf4";
    for (const [w, h] of [
      [240, 3.4],
      [4.6, 118],
      [92, 13],
    ]) {
      g.beginPath();
      for (const [x, y] of [
        [w, 0],
        [0, h],
        [-w, 0],
        [0, -h],
      ])
        g.quadraticCurveTo(0, 0, x, y);
      g.closePath();
      g.fill();
    }
  }),
});
/** Draws it with its slot at 0, 0, since ms after its shutter went; D sets the pace. */
export function drawCamera(g, parts, since, D) {
  const { body, glass, button, glow, glint } = parts;
  put(g, body, 0, 0);
  // The iris: six blades that close to a point and open again.
  const shut = Math.sin(Math.PI * span(since, -0.05 * D, 0.06 * D)),
    hole = lerp(34, 5, shut);
  g.fillStyle = "#23282b";
  g.beginPath();
  g.arc(0, LENS, 56, 0, TAU);
  const twist = shut * 0.9;
  for (let i = 0; i <= 6; i++) {
    const a = -(i / 6) * TAU + twist;
    g[i ? "lineTo" : "moveTo"](Math.cos(a) * hole, LENS + Math.sin(a) * hole);
  }
  g.fill("evenodd");
  g.strokeStyle = "rgba(160,176,180,.35)";
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + twist;
    g.moveTo(Math.cos(a) * hole, LENS + Math.sin(a) * hole);
    g.lineTo(Math.cos(a + 0.85) * 56, LENS + Math.sin(a + 0.85) * 56);
  }
  g.stroke();
  put(g, glass, 0, LENS);
  const press = Math.sin(Math.PI * span(since, -0.07 * D, 0.07 * D));
  putAt(g, button, 178, LENS + press * 3, { sx: 1 - press * 0.13 });
  // The flash: only its window and the air just round it.
  const flash =
    since < 0 ? 0 : span(since, 0, 0.012 * D) * Math.exp(-since / (0.05 * D));
  if (flash > 0.01) {
    g.fillStyle = `rgba(255,254,246,${flash})`;
    box(g, FLASH.x - 61, FLASH.y - 30, 122, 60, 7);
    g.fill();
    putAt(g, glow, FLASH.x, FLASH.y, {
      o: flash * 0.72,
      sx: 0.8 + flash * 0.3,
    });
    putAt(g, glint, FLASH.x, FLASH.y, { o: flash, sx: 0.65 + flash * 0.5 });
  }
}

/** The soft shadow a print casts. */
export const paintShade = (k) =>
  pic(
    PRINT.w + 120,
    PRINT.h + 120,
    PRINT.w / 2 + 60,
    PRINT.top + 60,
    k * 0.3,
    (g) => {
      g.filter = `blur(${20 * k * 0.3}px)`;
      g.fillStyle = "#03120e";
      g.fillRect(-PRINT.w / 2, -PRINT.top, PRINT.w, PRINT.h);
    },
  );

/** Picture nth of PL_SCENES, printed as film would; it is there once it has loaded. */
export function paintPhoto(nth, k) {
  const s = PRINT.win / 2,
    photo = pic(PRINT.win, PRINT.win, s, s, k, () => {}),
    drawing = new Image();
  drawing.onload = () => {
    const g = photo.g;
    g.drawImage(drawing, -s, -s, s * 2, s * 2);
    g.globalCompositeOperation = "saturation";
    g.fillStyle = "rgba(128,128,128,.34)";
    g.fillRect(-s, -s, s * 2, s * 2);
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = "rgba(236,206,150,.4)";
    g.fillRect(-s, -s, s * 2, s * 2);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = rad(g, 0, 0, s * 0.5, 0, 0, s * 1.42, [
      [0, "rgb(244,246,240)"],
      [0.55, "rgb(222,228,224)"],
      [1, "rgb(84,98,108)"],
    ]);
    g.fillRect(-s, -s, s * 2, s * 2);
    g.globalCompositeOperation = "source-over";
    grain(g, -s, -s, s * 2, s * 2, 2200, "#0a141826", "#fff6dc1c");
  };
  drawing.src =
    "data:image/svg+xml," +
    encodeURIComponent(
      PL_SCENES[nth].replace(
        "<svg ",
        '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" ',
      ),
    );
  return photo;
}

/** The gloss of the picture: a band of window light at x. */
export function drawGloss(f, band) {
  const s = PRINT.win / 2;
  f.beginPath();
  f.rect(-s, -s, s * 2, s * 2);
  f.clip();
  f.transform(1, 0, -0.5, 1, 0, 0);
  f.fillStyle = lin(f, band - 90, 0, band + 90, 0, [
    [0, "rgba(255,255,255,0)"],
    [0.35, "rgba(255,255,255,.17)"],
    [0.5, "rgba(255,255,255,.05)"],
    [0.62, "rgba(255,255,255,.12)"],
    [1, "rgba(255,255,255,0)"],
  ]);
  f.fillRect(band - 90, -s, 180, s * 2);
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  // Between the question line, about 105 px down on any stage, and the foot of the stage.
  const u = Math.min(W / 1404, H / 785, (H * 0.95 - 105) / 630),
    K = k * u,
    top = H * 0.95 - 745 * u,
    HOME = { x: 158, y: 112 + PRINT.top },
    size = Math.min(c.fit(W), 210 * u, (424 * u) / (c.len * 0.645));
  const back = live();
  const num = number(
    c,
    root,
    W / 2 + HOME.x * u,
    top + HOME.y * u,
    size,
    `color:${CREAM};opacity:0;text-shadow:0 .02em .02em #0a1418cc,0 .04em .16em #0a1418cc`,
  );
  c.final(num);
  const front = live();

  const camera = paintCameraParts(K),
    print = paintPrint(K, greetings(1)[0]),
    milk = paintMilk(K, false),
    dusk = paintMilk(K, true),
    shade = paintShade(K);
  // The picture: a Christmas scene, not the same as last time, printed as film would: less
  // colour, a little warmth, dark towards the edges.
  let nth;
  do nth = Math.floor(rnd(0, PL_SCENES.length));
  while (nth === lastPicture);
  lastPicture = nth;
  const s = PRINT.win / 2,
    photo = paintPhoto(nth, K);
  num.rv = { photo, print, z: u / size, lean: 0 };

  const SLOT = 482,
    CLICK = 0.2 * D,
    SMALL = 0.655;
  await play(c, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    for (const q of [g, f]) {
      q.translate(W / 2, top);
      q.scale(u, u);
    }
    // The camera: it drops in, kicks as it fires and as its motor runs, then draws back.
    const come = easeBack(span(t, 0, D * 0.13)),
      away = easeInOut(span(t, 0.48 * D, 0.64 * D)),
      kick = t > CLICK ? Math.exp(-(t - CLICK) / (0.03 * D)) : 0,
      feed = span(t, 0.27 * D, 0.47 * D),
      motor = feed > 0 && feed < 1 ? Math.sin(t * 0.31) * 0.8 : 0;
    const camX = lerp(0, -352, away) + motor,
      camY = lerp(SLOT, 548, away) - (1 - come) * 60 + kick * 6,
      camS = lerp(1, 0.86, away) * (0.92 + 0.08 * come) * (1 - kick * 0.012),
      camA = lerp(0, -0.09, away);
    g.save();
    g.globalAlpha = clamp(t / (0.09 * D), 0, 1);
    g.translate(camX, camY);
    g.rotate(camA);
    g.scale(camS, camS);
    drawCamera(g, camera, t - CLICK, D);
    g.restore();

    // The print: driven out in three pushes, taken up to its place, shaken.
    // Taken along with its number (polaroidReveal.js), it is no longer here.
    if (feed <= 0 || num.rv.taken) return;
    const push =
        (smooth((feed * 3) % 1 || (feed === 1 ? 1 : 0)) +
          Math.floor(Math.min(2.999, feed * 3))) /
        3,
      up = span(t, 0.47 * D, 0.64 * D),
      go = easeInOut(up),
      outY = SLOT + (PRINT.top - PRINT.h * (1 - push * 0.6)) * SMALL,
      shake =
        Math.sin(span(t, 0.58 * D, 0.8 * D) * TAU * 2.5) *
        0.085 *
        (1 - span(t, 0.58 * D, 0.8 * D)) ** 0.8,
      x = lerp(motor * 0.6, HOME.x, go) + shake * 60,
      y = lerp(outY, HOME.y, go) - Math.sin(Math.PI * up) * 26,
      z = lerp(SMALL, 1, go) + 0.035 * Math.sin(Math.PI * up),
      a = Math.sin(Math.PI * up) * 0.07 + shake;
    const place = (q) => {
      q.translate(x, y);
      q.rotate(a);
      q.scale(z, z);
    };
    // How far the picture has come: the darks first, the whites last.
    const first = 1 - smooth(span(t, 0.5 * D, 0.74 * D)),
      second = 1 - smooth(span(t, 0.6 * D, 0.86 * D)),
      shown = smooth(span(t, 0.68 * D, 0.85 * D));
    g.save();
    if (up === 0) {
      g.beginPath();
      g.rect(-400, SLOT + 1, 800, 600);
      g.clip();
    }
    g.save();
    g.globalAlpha = 0.5;
    g.translate(8 + 10 * go, 10 + 14 * go);
    place(g);
    put(g, shade, 0, 0);
    g.restore();
    place(g);
    put(g, photo, 0, 0);
    putAt(g, dusk, 0, 0, { o: second * 0.8 });
    putAt(g, milk, 0, 0, { o: first });
    put(g, print, 0, 0);
    if (up === 0) {
      // Still in the shade of the camera's lip.
      g.fillStyle = lin(g, 0, (SLOT - y) / z, 0, (SLOT - y) / z + 70, [
        [0, "rgba(20,12,4,.6)"],
        [1, "rgba(20,12,4,0)"],
      ]);
      g.fillRect(-PRINT.w / 2, (SLOT - y) / z, PRINT.w, 70);
    }
    g.restore();

    num.style.opacity = shown;
    num.style.transform =
      t < 0.8 * D
        ? `translate(${(x - HOME.x) * u}px,${(y - HOME.y) * u}px) rotate(${a}rad) scale(${z})`
        : "none";
    // The gloss: a corner of window light, and a band that slides as the print is tilted.
    f.save();
    place(f);
    if (up === 0) {
      f.beginPath();
      f.rect(-PRINT.w, (SLOT - y) / z, PRINT.w * 2, PRINT.h);
      f.clip();
    }
    drawGloss(
      f,
      lerp(-s * 2.4, s * 2.6, easeOut(span(t, 0.56 * D, 1.15 * D))) +
        shake * 900,
    );
    f.restore();
  });
}
