// The numbering stamp, single (engine.js) and group (groupEngine.js): Santa's post desk from
// above, a leather writing mat on old wood. A wooden stamp is pressed into the ink tin, swings
// over and comes down on a sheet of perforated labels, one print to a number; then it tips
// back to show its wet rubber, and a small round stamp adds the red Approve! seal.
// The desk and the sheet are painted once; a frame draws the stamps and their shadows.
// What follows the scene, starting with a label torn off the sheet, is in stampPress.js.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  paintGlow,
  pick,
  put,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";
import {
  HOLE,
  holes,
  INK,
  lin,
  makeStamp,
  PAPER,
  postage,
  printFrame,
  punch,
  rad,
  SEAL,
  sealArt,
  soft,
  track,
  wear,
} from "./stampTool.js";

/* ---------- the desk ---------- */

function paintDesk(g, W, H, k) {
  // Walnut boards, stained by the green of the stage.
  const n = 6,
    bh = H / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = pick(["#33291f", "#2e251d", "#392d21", "#302720"]);
    g.fillRect(0, i * bh, W, bh + 1);
    for (let j = 0; j < 12; j++) {
      const v = (i + rnd(0, 1)) * bh,
        b = rnd(-0.1, 0.1) * bh;
      g.globalAlpha = rnd(0.12, 0.32);
      g.strokeStyle = j % 3 ? "#15100b" : "#6d5a42";
      g.lineWidth = H * rnd(0.0008, 0.0024);
      g.beginPath();
      g.moveTo(0, v);
      g.bezierCurveTo(W * 0.3, v + b, W * 0.65, v - b, W, v + b * 0.5);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = "#0b0806b3";
    g.fillRect(0, (i + 1) * bh - H * 0.004, W, H * 0.004);
  }

  // The mat: dark green leather with a tooled gold line and a row of stitches.
  const mx = Math.max(H * 0.045, W * 0.03),
    my = H * 0.05,
    mw = W - mx * 2,
    mh = H - my * 2,
    r = H * 0.03;
  soft(g, H * 0.012 * k, () => {
    g.fillStyle = "#000000a6";
    g.beginPath();
    g.roundRect(mx + H * 0.006, my + H * 0.012, mw, mh, r);
    g.fill();
  });
  g.save();
  g.beginPath();
  g.roundRect(mx, my, mw, mh, r);
  g.clip();
  g.fillStyle = rad(g, W * 0.46, H * 0.4, 0, Math.max(W * 0.56, H * 0.8), [
    [0, "#2a6451"],
    [0.45, "#1c4d3d"],
    [1, "#0d2f25"],
  ]);
  g.fillRect(mx, my, mw, mh);
  // The grain of the leather: a tile of short creases.
  const t = sheet(H * 0.2, H * 0.2, k);
  for (let i = 0; i < 620; i++) {
    const x = rnd(0, H * 0.2),
      y = rnd(0, H * 0.2),
      a = rnd(0, TAU),
      l = H * rnd(0.001, 0.0042);
    t.g.strokeStyle = i % 2 ? "#04150f" : "#7fb59c";
    t.g.globalAlpha = i % 2 ? 0.26 : 0.1;
    t.g.lineWidth = H * 0.0011;
    t.g.beginPath();
    t.g.moveTo(x, y);
    t.g.quadraticCurveTo(
      x + l * Math.cos(a),
      y + l * Math.sin(a),
      x + l * 1.6 * Math.cos(a + 0.7),
      y + l * 1.6 * Math.sin(a + 0.7),
    );
    t.g.stroke();
  }
  for (let x = mx; x < W; x += H * 0.2)
    for (let y = my; y < H; y += H * 0.2)
      g.drawImage(t.cv, x, y, H * 0.2, H * 0.2);
  g.restore();
  g.lineWidth = H * 0.002;
  g.strokeStyle = "#7fb59c40";
  g.beginPath();
  g.roundRect(mx, my, mw, mh, r);
  g.stroke();
  const line = (d, width, col, dash) => {
    g.save();
    g.setLineDash(dash ?? []);
    g.lineCap = "round";
    g.lineWidth = H * width;
    g.strokeStyle = col;
    g.beginPath();
    g.roundRect(
      mx + H * d,
      my + H * d,
      mw - H * d * 2,
      mh - H * d * 2,
      r * 0.7,
    );
    g.stroke();
    g.restore();
  };
  line(0.0135, 0.0024, "#04150f99", [H * 0.009, H * 0.007]);
  line(0.0125, 0.0018, "#a9c9b0a6", [H * 0.009, H * 0.007]);
  line(0.0285, 0.0024, "#06170f80");
  line(0.0275, 0.002, "#c9a45cb3");
  line(0.034, 0.0009, "#c9a45c80");
}

// Light from a lamp up on the left; the corners fall into the stage's dark green.
function paintLight(g, W, H) {
  g.save();
  g.translate(W * 0.47, H * 0.46);
  g.scale(W / H, 1);
  g.globalCompositeOperation = "soft-light";
  g.fillStyle = rad(g, -H * 0.06, -H * 0.1, 0, H * 0.5, [
    [0, "#fff1cc99"],
    [1, "#fff1cc00"],
  ]);
  g.fillRect(-H, -H, H * 2, H * 2);
  g.globalCompositeOperation = "source-over";
  g.fillStyle = rad(g, 0, 0, H * 0.3, H * 0.68, [
    [0, "#071d1500"],
    [0.6, "#071d1566"],
    [1, "#071d15db"],
  ]);
  g.fillRect(-H, -H, H * 2, H * 2);
  g.restore();
}

const cast = (g, H, k, draw) =>
  soft(g, H * 0.009 * k, () => {
    g.translate(H * 0.01, H * 0.012);
    g.fillStyle = "#020c08a6";
    draw();
  });

// A bundle of Christmas letters tied with twine, s wide, round 0, 0.
function paintLetters(g, s, H, k) {
  const h = s * 0.64;
  const one = (a, dx, dy, top) => {
    g.save();
    g.translate(dx * s, dy * s);
    g.rotate(a);
    cast(g, H, k, () => g.fillRect(-s / 2, -h / 2, s, h));
    g.fillStyle = lin(g, -s / 2, -h / 2, s / 2, h / 2, [
      [0, "#f3ead3"],
      [1, "#d9cdb0"],
    ]);
    g.beginPath();
    g.roundRect(-s / 2, -h / 2, s, h, s * 0.012);
    g.fill();
    // The airmail edge, in the green and blue of the desk.
    g.save();
    g.beginPath();
    g.roundRect(-s / 2, -h / 2, s, h, s * 0.012);
    const e = s * 0.045;
    g.rect(-s / 2 + e, -h / 2 + e, s - e * 2, h - e * 2);
    g.clip("evenodd");
    for (let i = -20; i < 24; i++) {
      g.fillStyle = i % 2 ? "#3f7d66" : "#4a6c8c";
      if (i % 2 === 0 && i % 4) continue;
      const x = i * s * 0.055;
      g.beginPath();
      g.moveTo(x, -h);
      g.lineTo(x + s * 0.045, -h);
      g.lineTo(x + s * 0.045 - h * 0.8, h);
      g.lineTo(x - h * 0.8, h);
      g.fill();
    }
    g.restore();
    if (top) {
      g.strokeStyle = "#5a6b5fb3";
      g.lineWidth = s * 0.008;
      for (const [y, l] of [
        [0.03, 0.32],
        [0.1, 0.4],
        [0.17, 0.26],
      ]) {
        g.beginPath();
        for (let i = 0; i <= 26; i++)
          g.lineTo(
            -s * 0.2 + (l * s * i) / 26,
            y * s + Math.sin(i * 1.9 + y * 40) * s * 0.008,
          );
        g.stroke();
      }
      const p = postage("tree", s * 0.15, k, "#2f6f58");
      put(g, p, s * 0.36, -h * 0.24);
    }
    g.restore();
  };
  one(0.2, 0.03, 0.04);
  one(-0.09, -0.03, 0.01);
  one(0.045, 0, -0.01, true);
  // Twine, crossed and tied.
  const twine = (x0, y0, x1, y1) => {
    for (const [w, c, o] of [
      [0.026, "#0006", 0.008],
      [0.02, "#8a6a3c", 0],
      [0.008, "#dcc08a", -0.003],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = s * w;
      g.beginPath();
      g.moveTo(x0 * s, (y0 + o) * s);
      g.lineTo(x1 * s, (y1 + o) * s);
      g.stroke();
    }
  };
  g.lineCap = "round";
  twine(-0.51, -0.02, 0.5, 0.0);
  twine(-0.23, -0.33, -0.25, 0.33);
  for (const m of [-1, 1])
    for (const [w, c] of [
      [0.024, "#7c5f35"],
      [0.012, "#d3b57e"],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = s * w;
      g.beginPath();
      g.ellipse(
        (-0.24 + m * 0.07) * s,
        (-0.02 - 0.035) * s,
        s * 0.07,
        s * 0.032,
        m * -0.5,
        0,
        TAU,
      );
      g.stroke();
      g.beginPath();
      g.moveTo(-0.24 * s, -0.01 * s);
      g.quadraticCurveTo(
        (-0.24 + m * 0.05) * s,
        0.05 * s,
        (-0.24 + m * 0.09) * s,
        0.12 * s,
      );
      g.stroke();
    }
}

// A fountain pen, l long, lying along x from 0.
function paintPen(g, l, H, k) {
  const r = l * 0.042;
  const shape = () => {
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.07, -r * 0.6, l * 0.14, -r * 0.62);
    g.lineTo(l * 0.96, -r);
    g.quadraticCurveTo(l, -r, l, 0);
    g.quadraticCurveTo(l, r, l * 0.96, r);
    g.lineTo(l * 0.14, r * 0.62);
    g.quadraticCurveTo(l * 0.07, r * 0.6, 0, 0);
    g.fill();
  };
  cast(g, H, k, shape);
  g.fillStyle = lin(g, 0, -r, 0, r, [
    [0, "#123328"],
    [0.28, "#6fa58d"],
    [0.42, "#1f5341"],
    [1, "#061a13"],
  ]);
  shape();
  const gold = lin(g, 0, -r, 0, r, [
    [0, "#7a5c28"],
    [0.3, "#fbeabb"],
    [0.6, "#b8934f"],
    [1, "#513a14"],
  ]);
  g.fillStyle = gold;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.06, -r * 0.62, l * 0.13, -r * 0.6);
  g.lineTo(l * 0.13, r * 0.6);
  g.quadraticCurveTo(l * 0.06, r * 0.62, 0, 0);
  g.fill();
  for (const [x, w] of [
    [0.3, 0.012],
    [0.56, 0.02],
    [0.95, 0.03],
  ])
    g.fillRect(l * x, -r, l * w, r * 2);
  g.beginPath();
  g.roundRect(l * 0.6, -r * 0.34, l * 0.33, r * 0.6, r * 0.3);
  g.fill();
  g.strokeStyle = "#2a1c08";
  g.lineWidth = r * 0.12;
  g.beginPath();
  g.moveTo(l * 0.01, 0);
  g.lineTo(l * 0.085, 0);
  g.stroke();
}

function paintProps(g, W, H, k) {
  // Letters up on the left, over the ink tin.
  g.save();
  g.translate(H * 0.27, H * 0.15);
  g.rotate(-0.13);
  paintLetters(g, H * 0.4, H, k);
  g.restore();
  // Stamps that have come loose from their sheet, and the pen.
  const loose = (kind, x, y, a, tone) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const p = postage(kind, H * 0.085, k, tone);
    cast(g, H, k, () => g.fillRect(-p.ox, -p.oy, p.w, p.h));
    put(g, p, 0, 0);
    g.restore();
  };
  loose("bell", W - H * 0.115, H * 0.36, 0.3, "#4a6c8c");
  loose("flake", W - H * 0.065, H * 0.45, -0.22, "#3b7560");
  if (W / H > 2) {
    loose("star", W - H * 0.27, H * 0.24, -0.34, "#6b5a7c");
    loose("candle", H * 0.62, H * 0.15, 0.24, "#6b5a7c");
  }
  g.save();
  g.translate(W - H * 0.13, H * 0.57);
  g.rotate(1.32);
  paintPen(g, H * 0.36, H, k);
  g.restore();
  // Fir and berries in from the corners.
  const sprig = (x, y, parts, berries) => {
    soft(g, H * 0.012 * k, () => {
      g.globalAlpha = 0.5;
      g.translate(H * 0.012, H * 0.018);
      parts.forEach(([dx, dy, l, a]) =>
        fir(g, x + dx * H, y + dy * H, l * H, a),
      );
    });
    parts.forEach(([dx, dy, l, a]) => fir(g, x + dx * H, y + dy * H, l * H, a));
    berries.forEach(([dx, dy, r]) => berry(g, x + dx * H, y + dy * H, r * H));
  };
  sprig(
    W,
    0,
    [
      [0.02, 0.02, 0.27, 2.86],
      [0.02, 0.0, 0.25, 2.2],
      [0.01, 0.02, 0.2, 2.5],
    ],
    [
      [-0.07, 0.055, 0.015],
      [-0.1, 0.075, 0.013],
      [-0.06, 0.09, 0.012],
    ],
  );
  sprig(
    0,
    H,
    [
      [-0.02, 0.0, 0.22, -0.34],
      [-0.01, 0.02, 0.2, -0.95],
    ],
    [
      [0.055, -0.05, 0.014],
      [0.085, -0.035, 0.012],
    ],
  );
}

// The open ink tin, w x h of cloth inside it, round 0, 0. Returns how to press a print in it.
function paintTin(g, w, h, em, H, k) {
  const rim = em * 0.13,
    box = (o, r) => {
      g.beginPath();
      g.roundRect(-w / 2 - o, -h / 2 - o, w + o * 2, h + o * 2, r);
    };
  // Its lid, slid half under the tin.
  g.save();
  g.translate(-em * 0.1, em * 0.26);
  g.rotate(-0.045);
  cast(g, H, k, () => {
    box(rim * 1.15, em * 0.17);
    g.fill();
  });
  g.fillStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, [
    [0, "#d8bc83"],
    [0.4, "#a07c40"],
    [0.6, "#cbab6c"],
    [1, "#6f5426"],
  ]);
  box(rim * 1.15, em * 0.17);
  g.fill();
  g.restore();
  cast(g, H, k, () => {
    box(rim, em * 0.16);
    g.fill();
  });
  g.fillStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, [
    [0, "#f3dfb0"],
    [0.22, "#b8935a"],
    [0.5, "#e3ca92"],
    [0.75, "#94713a"],
    [1, "#c9a96c"],
  ]);
  box(rim, em * 0.16);
  g.fill();
  g.lineWidth = em * 0.018;
  g.strokeStyle = "#fff4d2b3";
  box(rim * 0.86, em * 0.14);
  g.stroke();
  g.strokeStyle = "#3d2a0c";
  g.lineWidth = em * 0.03;
  box(em * 0.012, em * 0.075);
  g.stroke();
  // The cloth, soaked in dark green ink.
  g.fillStyle = rad(g, -w * 0.16, -h * 0.2, 0, w * 0.62, [
    [0, "#2b6b57"],
    [0.45, "#174436"],
    [1, "#0a241c"],
  ]);
  box(0, em * 0.07);
  g.fill();
  g.save();
  box(0, em * 0.07);
  g.clip();
  g.lineWidth = em * 0.008;
  for (let i = -w; i < w; i += em * 0.034) {
    g.strokeStyle = "#03120d4d";
    g.beginPath();
    g.moveTo(i, -h / 2);
    g.lineTo(i + h, h / 2);
    g.moveTo(i + h, -h / 2);
    g.lineTo(i, h / 2);
    g.stroke();
  }
  soft(g, em * 0.05 * k, () => {
    g.strokeStyle = "#010a07cc";
    g.lineWidth = em * 0.13;
    g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = "#a9dcc53d";
    g.beginPath();
    g.ellipse(-w * 0.2, -h * 0.24, w * 0.22, h * 0.07, -0.1, 0, TAU);
    g.fill();
  });
  g.restore();
}

/* ---------- the sheet of labels ---------- */

function paintSheet(g, w, h, em, labels) {
  const m = em * 0.14;
  g.fillStyle = lin(g, 0, 0, w, h, [
    [0, "#fbf5e4"],
    [0.6, "#f1e8d0"],
    [1, "#e2d6b8"],
  ]);
  g.fillRect(0, 0, w, h);
  // Fibres in the paper.
  g.save();
  for (let i = 0; i < 260; i++) {
    const x = rnd(0, w),
      y = rnd(0, h),
      a = rnd(0, TAU);
    g.globalAlpha = rnd(0.05, 0.16);
    g.strokeStyle = i % 2 ? "#8a7648" : "#fff";
    g.lineWidth = em * 0.006;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * em * 0.07, y + Math.sin(a) * em * 0.07);
    g.stroke();
  }
  g.restore();
  // An engraved border, with a snowflake at each corner.
  const rule = (d, width, col) => {
    g.strokeStyle = col;
    g.lineWidth = em * width;
    g.strokeRect(d, d, w - d * 2, h - d * 2);
  };
  rule(m, 0.03, "#2f6f58");
  rule(m + em * 0.045, 0.01, "#2f6f58");
  rule(m + em * 0.08, 0.008, "#b8935a");
  for (const [x, y] of [
    [m, m],
    [w - m, m],
    [m, h - m],
    [w - m, h - m],
  ]) {
    g.fillStyle = "#f7f0dc";
    g.beginPath();
    g.arc(
      x + (x < w / 2 ? 1 : -1) * em * 0.04,
      y + (y < h / 2 ? 1 : -1) * em * 0.04,
      em * 0.115,
      0,
      TAU,
    );
    g.fill();
    g.strokeStyle = "#2f6f58";
    g.lineCap = "round";
    snowflake(
      g,
      x + (x < w / 2 ? 1 : -1) * em * 0.04,
      y + (y < h / 2 ? 1 : -1) * em * 0.04,
      em * 0.085,
    );
  }
  g.fillStyle = "#2f6f58";
  g.textBaseline = "alphabetic";
  g.font = `800 ${em * 0.105}px Manrope, sans-serif`;
  g.letterSpacing = `${em * 0.032}px`;
  g.fillText("NORTH POLE POST", em * 0.46, h - em * 0.46);
  g.letterSpacing = "0px";
  // Each label's row of holes, with the desk to be seen where it comes out.
  for (const l of labels) {
    const x = l.x - l.w / 2,
      y = l.y - l.h / 2;
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.fillRect(x + 0.7, y + 0.7, l.w - 1.4, l.h - 1.4);
    g.restore();
    punch(
      g,
      holes(l.w, l.h, em).map(([u, v]) => [x + u, y + v]),
      em * HOLE,
    );
  }
}

// A label's own paper: a fine rosette, pale enough for the number to stand on.
function paintLabel(g, w, h, em) {
  g.fillStyle = lin(g, 0, 0, w, h, [
    [0, "#fcf7e8"],
    [1, PAPER],
  ]);
  g.fillRect(0, 0, w, h);
  g.save();
  const m = em * 0.115;
  g.beginPath();
  g.roundRect(m, m, w - m * 2, h - m * 2, em * 0.12);
  g.clip();
  g.translate(w / 2, h / 2);
  g.lineWidth = em * 0.006;
  for (let j = 0; j < 15; j++) {
    g.strokeStyle = j % 2 ? "#2f6f5833" : "#b8935a40";
    g.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * TAU,
        q = 1 + 0.09 * Math.cos(a * 12 + j * 0.55);
      g.lineTo(
        Math.cos(a) * q * w * (0.06 + j * 0.036),
        Math.sin(a) * q * h * (0.08 + j * 0.05),
      );
    }
    g.stroke();
  }
  g.restore();
  punch(g, holes(w, h, em), em * HOLE);
}

/* ---------- the scene ---------- */

/**
 * root is an empty layer over the stage (W x H). n labels in lines of cols; len: digits in a
 * number. card(parent, size, i) puts number i, bare, in parent and returns its element.
 * hits: when each number is printed, ms; seal: when Approve! is; D: the length of the scene.
 */
export function stampDesk({
  root,
  W,
  H,
  D,
  n,
  cols,
  len,
  card,
  hits,
  seal,
  texts,
}) {
  /* what goes where, in em of the digits */
  const rows = Math.ceil(n / cols),
    GAP = 0.3,
    SIDE = 0.46,
    HEAD = n > 1 ? 0.86 : 0.82,
    FOOT = 0.96,
    bw = len * 0.635 + 0.72,
    bh = 1.33,
    shW = cols * bw + (cols - 1) * GAP + SIDE * 2,
    shH = rows * bh + (rows - 1) * GAP + HEAD + FOOT,
    wide = 0.2 + (bw + 0.4) + 0.42 + shW + 0.2;
  const em = Math.min((W * 0.955) / wide, (H * 0.83) / shH, H * 0.27),
    free = W - wide * em,
    px = free * 0.36 + (0.2 + (bw + 0.4) / 2) * em, // the ink tin
    py = Math.max(H * 0.62, H * 0.32 + (bh / 2 + 0.2) * em),
    sx = free * 0.62 + (0.2 + bw + 0.4 + 0.42 + shW / 2) * em, // the sheet
    sy = H * 0.525;

  root.stampRig = { tear };
  const { k, still, live } = stage(root, W, H);
  const desk = still();
  paintDesk(desk.g, W, H, k);
  paintProps(desk.g, W, H, k);

  /* the sheet: an element of its own, so it can start when it is struck */
  const pw = shW * em,
    ph = shH * em,
    paper = document.createElement("div");
  paper.className = "sk-sheet";
  paper.style.cssText = `left:${sx - pw / 2}px;top:${sy - ph / 2}px;width:${pw}px;height:${ph}px`;
  const over = (parent, s, cls) => {
    s.cv.className = cls;
    s.cv.style.cssText = `position:absolute;left:0;top:0;width:${s.w}px;height:${s.h}px`;
    parent.append(s.cv);
    return s;
  };
  const face = over(paper, sheet(pw, ph, k), "");
  const title = document.createElement("div");
  title.className = "sk-title";
  title.textContent = "Merry Christmas";
  title.style.cssText = `font-size:${em * (n > 1 ? 0.5 : 0.46)}px;top:${em * 0.2}px`;
  paper.append(title);
  root.append(paper);

  const fine = Math.min(3, k * 1.5), // a label ends larger than it is here
    labels = texts.map((_, i) => {
      const line = Math.floor(i / cols),
        inLine = Math.min(cols, n - line * cols),
        box = document.createElement("div");
      box.className = "sk-label";
      paper.append(box);
      const number = card(box, em, i),
        w = number.offsetWidth,
        h = number.offsetHeight,
        x = pw / 2 + ((i % cols) - (inLine - 1) / 2) * (bw + GAP) * em,
        y = (HEAD + bh / 2 + line * (bh + GAP)) * em;
      box.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`;
      const own = sheet(w, h, fine),
        mark = sheet(w, h, fine);
      paintLabel(own.g, w, h, em);
      printFrame(mark.g, w, h, em, INK);
      wear(mark.g, w, h, em);
      over(box, own, "");
      over(box, mark, "").cv.style.opacity = 0;
      number.style.opacity = 0;
      box.append(number);
      return {
        i,
        x,
        y,
        w,
        h,
        box,
        own,
        mark,
        number,
        tilt: rnd(-0.018, 0.018),
      };
    });
  // The digits are worn like the frame round them.
  const L0 = labels[0],
    worn = sheet(L0.w, L0.h, 2);
  worn.g.fillRect(0, 0, L0.w, L0.h);
  wear(worn.g, L0.w, L0.h, em);
  const mask = `url(${worn.cv.toDataURL()})`;
  for (const l of labels) {
    l.number.style.maskImage = l.number.style.webkitMaskImage = mask;
    l.number.style.maskSize = l.number.style.webkitMaskSize = "100% 100%";
    l.box.style.rotate = "0deg";
    l.number.style.rotate = l.mark.cv.style.rotate = `${l.tilt}rad`;
  }
  paintSheet(face.g, pw, ph, em, labels);
  // The shadow of the sheet, and the tin, go on the desk; then the lamp over all of it.
  cast(desk.g, H, k, () => desk.g.fillRect(sx - pw / 2, sy - ph / 2, pw, ph));
  desk.g.save();
  desk.g.translate(px, py);
  const cw = L0.w + em * 0.06,
    ch = L0.h + em * 0.06;
  paintTin(desk.g, cw, ch, em, H, k);
  desk.g.restore();
  paintLight(desk.g, W, H);

  /* the seal, in the corner of the sheet */
  const sr = em * 0.41,
    ox = pw - em * 0.64,
    oy = ph - em * 0.525,
    tip = -0.2,
    red = over(paper, sheet(pw, ph, k), "");
  red.cv.style.opacity = 0;
  const round = sheet(sr * 2.1, sr * 2.1, fine);
  round.g.translate(sr * 1.05, sr * 1.05);
  round.g.rotate(tip);
  sealArt(round.g, sr, SEAL);
  round.g.rotate(-tip);
  round.g.translate(-sr * 1.05, -sr * 1.05);
  wear(round.g, sr * 2.1, sr * 2.1, em * 0.8, 0.8);
  red.g.drawImage(round.cv, ox - sr * 1.05, oy - sr * 1.05, sr * 2.1, sr * 2.1);

  /* the two stamps */
  const { g, ...top } = live();
  const digits = (q, w, h, i, col) => {
    q.fillStyle = col;
    q.font = `800 ${em}px Manrope, sans-serif`;
    q.letterSpacing = `${em * 0.015}px`;
    q.textAlign = "center";
    q.textBaseline = "alphabetic";
    q.fillText(texts[i], w / 2 + em * 0.007, h * 0.5 + em * 0.345);
  };
  const block = makeStamp({
    w: L0.w - em * 0.02,
    d: L0.h - em * 0.02,
    h: em * 0.44,
    em,
    k,
    ink: "#1d5444",
    label: "✦ NOEL ✦",
    // Wet rubber: the number of the last print stands out of it.
    rubber(q, w, d) {
      const e = em * 0.045;
      q.fillStyle = lin(q, 0, 0, w, d, [
        [0, "#14241e"],
        [1, "#1d352c"],
      ]);
      q.fillRect(e, e, w - e * 2, d - e * 2);
      q.save();
      q.translate(0, -em * 0.016);
      printFrame(q, w, d, em, "#061510");
      digits(q, w, d, n - 1, "#061510");
      q.restore();
      printFrame(q, w, d, em, "#3f957b");
      digits(q, w, d, n - 1, "#3f957b");
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = lin(q, 0, 0, w, d, [
        [0.25, "#d9fff000"],
        [0.42, "#d9fff066"],
        [0.5, "#d9fff000"],
        [0.62, "#d9fff033"],
        [0.7, "#d9fff000"],
      ]);
      q.fillRect(0, 0, w, d);
    },
  });
  const small = makeStamp({
    r: sr * 1.04,
    h: em * 0.24,
    em: em * 0.72,
    k,
    ink: SEAL,
    rubber(q, w) {
      q.fillStyle = "#2a1213";
      q.beginPath();
      q.arc(w / 2, w / 2, w * 0.47, 0, TAU);
      q.fill();
      q.translate(w / 2, w / 2);
      q.rotate(tip);
      sealArt(q, sr * 0.96, "#d8545a");
    },
  });

  /* the way they go. at(l): the middle of label l on the stage */
  const at = (l) => [sx - pw / 2 + l.x, sy - ph / 2 + l.y];
  const slam = (q) => q ** 3,
    ease = easeInOut,
    e = em;
  const T0 = hits[0],
    dips = [T0 * 0.27, T0 * 0.5],
    X = [
      [0, px],
      [T0 * 0.57, px],
    ],
    Y = [
      [0, py],
      [T0 * 0.57, py],
    ],
    Z = [
      [0, 0.75 * e],
      [T0 * 0.15, 0.95 * e, ease],
      [T0 * 0.27, 0, slam],
      [T0 * 0.35, 0, ease],
      [T0 * 0.42, 0.22 * e, easeOut],
      [T0 * 0.5, 0, slam],
      [T0 * 0.57, 0, ease],
    ],
    P = [
      [0, 0.1],
      [T0 * 0.27, 0, ease],
      [T0 * 0.57, 0, ease],
    ],
    R = [
      [0, -0.05],
      [T0 * 0.27, 0, ease],
      [T0 * 0.57, 0, ease],
    ],
    A = [
      [0, -0.05],
      [T0 * 0.27, 0, ease],
      [T0 * 0.57, 0, ease],
    ];
  // A swing over to label l that comes down on it at ms t, from wherever it was at ms from.
  const swing = (l, from, t, high) => {
    const [x, y] = at(l),
      drop = Math.min(115, (t - from) * 0.3),
      mid = from + (t - drop - from) * 0.6;
    X.push([t - drop, x, ease], [t, x, ease]);
    Y.push([t - drop, y, ease], [t, y, ease]);
    Z.push(
      [mid, high * e, easeOut],
      [t - drop, (high + 0.12) * e, ease],
      [t, 0, slam],
    );
    P.push([mid, 0.26, ease], [t - drop, 0.2, ease], [t, 0, slam]);
    R.push(
      [mid, high > 1 ? 0.12 : 0.07, ease],
      [t - drop, -0.04, ease],
      [t, 0, slam],
    );
    A.push(
      [mid, 0.09, ease],
      [t - drop, l.tilt - 0.03, ease],
      [t, l.tilt, ease],
    );
  };
  // Leant on, this way and that.
  const lean = (l, t, hold) => {
    const [x, y] = at(l);
    X.push([t + hold, x, ease]);
    Y.push([t + hold, y, ease]);
    Z.push([t + hold, 0, ease]);
    P.push([t + hold, 0, ease]);
    R.push(
      [t + hold * 0.35, 0.022, ease],
      [t + hold * 0.75, -0.022, ease],
      [t + hold, 0, ease],
    );
    A.push([t + hold, l.tilt, ease]);
  };
  hits.forEach((t, i) => {
    const l = labels[i];
    if (!i) swing(l, T0 * 0.57, t, 1.15);
    const next = hits[i + 1],
      hold = next ? Math.min(150, (next - t) * 0.26) : 170;
    lean(l, t, hold);
    if (!next) return;
    let from = t + hold;
    if (next - t > 820) {
      // Time to fetch fresh ink between two prints.
      const dip = from + (next - from) * 0.44,
        away = dip - from;
      X.push([dip - 90, px, ease], [dip + 90, px, ease]);
      Y.push([dip - 90, py, ease], [dip + 90, py, ease]);
      Z.push(
        [from + away * 0.45, 0.85 * e, easeOut],
        [dip - 90, 0.8 * e, ease],
        [dip, 0, slam],
        [dip + 90, 0, ease],
      );
      P.push(
        [from + away * 0.45, 0.2, ease],
        [dip, 0, ease],
        [dip + 90, 0, ease],
      );
      R.push(
        [from + away * 0.45, -0.1, ease],
        [dip, 0, ease],
        [dip + 90, 0, ease],
      );
      A.push(
        [from + away * 0.45, -0.06, ease],
        [dip, 0, ease],
        [dip + 90, 0, ease],
      );
      dips.push(dip);
      from = dip + 90;
    }
    swing(labels[i + 1], from, next, next - t > 820 ? 1.1 : 0.72);
  });
  // Up off the last print; it tips back, shows its wet rubber and goes out over the top.
  const last = hits[n - 1] + 170,
    [lx, ly] = at(labels[n - 1]),
    show = Math.min(1, (D - last) / 800);
  X.push(
    [last + 330 * show, lx - 0.12 * e, ease],
    [last + 760 * show, lx - 1.6 * e, slam],
  );
  Y.push(
    [last + 330 * show, ly - 0.2 * e, ease],
    [last + 760 * show, ly - H * 0.6 - 3 * e, slam],
  );
  Z.push(
    [last + 330 * show, 1.25 * e, easeOut],
    [last + 760 * show, 1.6 * e, ease],
  );
  P.push(
    [last + 90 * show, 0.12, ease],
    [last + 360 * show, 1.36, ease],
    [last + 760 * show, 1.5, ease],
  );
  R.push([last + 360 * show, 0.05, ease], [last + 760 * show, 0.2, ease]);
  A.push([last + 360 * show, -0.07, ease], [last + 760 * show, -0.3, ease]);
  const gone = last + 760 * show;
  const big = Object.fromEntries(
    Object.entries({ x: X, y: Y, z: Z, pitch: P, roll: R, yaw: A }).map(
      ([q, keys]) => [q, track(keys)],
    ),
  );
  // The round one, in from the right.
  const kx = sx - pw / 2 + ox,
    ky = sy - ph / 2 + oy,
    s0 = seal - 250,
    s1 = seal + 110,
    little = {
      x: track([
        [s0, W + 1.2 * e],
        [seal - 80, kx, ease],
        [s1, kx, ease],
        [s1 + 260, W + 1.4 * e, slam],
      ]),
      y: track([
        [s0, ky + 0.5 * e],
        [seal - 80, ky, ease],
        [s1, ky, ease],
        [s1 + 260, ky + 0.2 * e, ease],
      ]),
      z: track([
        [s0, 0.9 * e],
        [seal - 80, 0.85 * e, ease],
        [seal, 0, slam],
        [s1, 0, ease],
        [s1 + 140, 0.9 * e, easeOut],
      ]),
      pitch: track([
        [s0, 0.3],
        [seal - 80, 0.18, ease],
        [seal, 0, slam],
      ]),
      roll: track([
        [s0, 0.35],
        [seal - 80, -0.12, ease],
        [seal, 0, slam],
        [s1, 0, ease],
        [s1 + 200, 0.3, ease],
      ]),
    };

  /* what flies up when it lands */
  const puff = paintGlow(em * 0.3, "236,228,205", 1);
  let bits = [];
  const knock = (x, y, w, h, tone, hard) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + rnd(-0.15, 0.15),
        c = Math.cos(a),
        s = Math.sin(a),
        q = Math.min(
          w / 2 / Math.max(0.01, Math.abs(c)),
          h / 2 / Math.max(0.01, Math.abs(s)),
        );
      bits.push({
        dust: true,
        x: x + c * q,
        y: y + s * q,
        vx: c * em * rnd(0.9, 1.9) * hard,
        vy: s * em * rnd(0.6, 1.3) * hard,
        r: em * rnd(0.12, 0.26),
        life: rnd(260, 430),
        age: 0,
      });
      if (tone && i % 2)
        bits.push({
          x: x + c * q,
          y: y + s * q,
          vx: c * em * rnd(0.8, 2.6),
          vy: s * em * rnd(0.6, 1.8) - em * 0.8,
          r: em * rnd(0.008, 0.022),
          c: tone,
          life: rnd(240, 420),
          age: 0,
        });
    }
  };
  // Drops of ink that came down beside the print and stay there.
  const spots = (x, y, w, h) => {
    const q = face.g;
    q.save();
    q.fillStyle = INK;
    for (let i = 0; i < 9; i++) {
      const s = Math.random() < 0.5 ? -1 : 1,
        across = Math.random() < 0.6;
      q.globalAlpha = rnd(0.4, 0.85);
      q.beginPath();
      q.arc(
        x + (across ? rnd(-0.5, 0.5) * w : s * (w / 2 + em * rnd(0.03, 0.14))),
        y + (across ? s * (h / 2 + em * rnd(0.03, 0.14)) : rnd(-0.5, 0.5) * h),
        em * rnd(0.004, 0.014),
        0,
        TAU,
      );
      q.fill();
    }
    q.restore();
  };
  const jolt = (hard) => {
    const d = H * 0.0075 * hard;
    root.animate(
      [
        { transform: "none" },
        { transform: `translate(${-d * 0.3}px,${d}px)`, offset: 0.18 },
        { transform: `translate(${d * 0.25}px,${-d * 0.5}px)`, offset: 0.45 },
        { transform: `translate(0,${d * 0.2}px)`, offset: 0.7 },
        { transform: "none" },
      ],
      { duration: 230 },
    );
    paper.animate(
      [
        { transform: "none" },
        {
          transform: `translateY(${em * 0.02 * hard}px) scale(.994)`,
          offset: 0.25,
        },
        { transform: "none" },
      ],
      { duration: 210 },
    );
  };
  const done = new Set();
  const once = (key, when, t, act) => {
    if (t < when || done.has(key)) return;
    done.add(key);
    act();
  };

  function draw(t, dt) {
    top.begin(t, dt);
    dips.forEach((d, i) =>
      once(`dip${i}`, d, t, () => {
        // The rubber leaves its shape in the cloth, shining wet.
        if (i > 0) return;
        const q = desk.g;
        q.save();
        q.translate(px, py);
        q.strokeStyle = "#020d09";
        q.globalAlpha = 0.55;
        q.lineWidth = em * 0.03;
        q.strokeRect(
          -L0.w / 2 + em * 0.05,
          -L0.h / 2 + em * 0.05,
          L0.w - em * 0.1,
          L0.h - em * 0.1,
        );
        q.globalAlpha = 0.4;
        q.lineWidth = em * 0.012;
        q.strokeStyle = "#9fe0c6";
        q.strokeRect(
          -L0.w / 2 + em * 0.075,
          -L0.h / 2 + em * 0.075,
          L0.w - em * 0.13,
          L0.h - em * 0.13,
        );
        q.restore();
      }),
    );
    hits.forEach((h, i) =>
      once(`hit${i}`, h, t, () => {
        const l = labels[i],
          [x, y] = at(l);
        l.mark.cv.style.opacity = 0.95;
        l.number.style.opacity = 0.96;
        // Wet at first, then the paper drinks it.
        l.number.animate(
          [
            { color: "#2c8168" },
            { color: "#2c8168", offset: 0.45 },
            { color: INK },
          ],
          { duration: Math.min(900, D - h) },
        );
        spots(l.x, l.y, l.w, l.h);
        knock(x, y, l.w, l.h, INK, 1);
        jolt(1);
      }),
    );
    once("seal", seal, t, () => {
      red.cv.style.opacity = 0.93;
      knock(kx, ky, sr * 2, sr * 2, SEAL, 0.6);
      jolt(0.5);
    });

    /* shadows first, then what stands over them */
    const pose = Object.fromEntries(
        Object.entries(big).map(([q, f]) => [q, f(t)]),
      ),
      squash = [...hits, ...dips].reduce(
        (s, h) =>
          Math.max(
            s,
            t >= h && t < h + 170
              ? Math.sin(Math.PI * Math.min(1, (t - h) / 170 + 0.25))
              : 0,
          ),
        0,
      ),
      near = (z) => 1 + (z / em) * 0.055;
    const on = t < gone,
      mini =
        t > s0 &&
        t < s1 + 260 &&
        Object.fromEntries(Object.entries(little).map(([q, f]) => [q, f(t)]));
    if (on) block.shadow(g, { ...pose, alpha: clamp(1.35 - pose.pitch, 0, 1) });
    if (mini) small.shadow(g, mini);
    bits = bits.filter((q) => (q.age += dt) < q.life);
    for (const q of bits) {
      const f = q.age / q.life,
        drag = Math.exp(-dt / 160);
      q.vx *= drag;
      q.vy = q.vy * drag + (q.dust ? 0 : em * 9 * (dt / 1000));
      q.x += (q.vx * dt) / 1000;
      q.y += (q.vy * dt) / 1000;
      if (q.dust) {
        const r = q.r * (0.6 + 1.1 * easeOut(f));
        g.globalAlpha = 0.34 * (1 - f);
        g.drawImage(puff.cv, q.x - r, q.y - r, r * 2, r * 2);
      } else {
        g.globalAlpha = 1 - f * f;
        g.fillStyle = q.c;
        g.beginPath();
        g.arc(q.x, q.y, q.r, 0, TAU);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    if (on)
      block.draw(g, { ...pose, squash, size: near(pose.z), wet: t > dips[0] });
    if (mini)
      small.draw(g, {
        ...mini,
        squash: t > seal && t < s1 ? 0.8 : 0,
        size: near(mini.z),
        wet: true,
      });
  }

  /** The labels come off the sheet: bits of paper fly from the holes, and the desk goes. */
  function tear(ms) {
    const t0 = performance.now(),
      chads = labels.flatMap((l) => {
        l.box.style.visibility = "hidden";
        const [x, y] = at(l);
        return holes(l.w, l.h, em)
          .filter((_, i) => i % 2 === 0)
          .map(([u, v]) => {
            const a = Math.atan2(v - l.h / 2, u - l.w / 2) + rnd(-0.5, 0.5),
              go = em * rnd(1, 3.4);
            return {
              x: x + u - l.w / 2,
              y: y + v - l.h / 2,
              vx: Math.cos(a) * go,
              vy: Math.sin(a) * go - em * 1.6,
              r: em * rnd(0.018, 0.036),
              a: rnd(0, TAU),
              life: rnd(320, 620),
            };
          });
      });
    const step = (now) => {
      const t = now - t0;
      if (t > ms || !root.isConnected) return;
      top.begin(1e6, 0);
      g.fillStyle = PAPER;
      for (const q of chads) {
        if (t > q.life) continue;
        const s = t / 1000;
        g.globalAlpha = 1 - (t / q.life) ** 3;
        g.beginPath();
        g.ellipse(
          q.x + q.vx * s,
          q.y + q.vy * s + em * 5 * s * s,
          q.r,
          q.r * Math.abs(Math.cos(s * 14 + q.a)),
          q.a,
          0,
          TAU,
        );
        g.fill();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Label i as it lies there, print and all, in one picture. */
  function art(l) {
    const s = sheet(l.w, l.h, fine);
    s.g.drawImage(l.own.cv, 0, 0, l.w, l.h);
    s.g.globalCompositeOperation = "source-atop";
    s.g.save();
    s.g.translate(l.w / 2, l.h / 2);
    s.g.rotate(l.tilt);
    s.g.globalAlpha = 0.95;
    s.g.drawImage(l.mark.cv, -l.w / 2, -l.h / 2, l.w, l.h);
    s.g.restore();
    return s.cv;
  }
  labels.forEach((l) => (l.number.stampLabel = () => art(l)));

  draw(0, 16);
  return { step: draw };
}
