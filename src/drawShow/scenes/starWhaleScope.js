// How the whale of stars begins: a telescope on a snowy hill at night, four children beside it
// looking up. We go up to its eyepiece and into it: the round view of the sky, black all round, with
// the whole whale in it, which grows until we are in that sky ourselves. The sky in the glass is the real one of the
// scene (starWhaleShow.js). In the space of the picture, 1672 x 941.
import { clamp, sheet, TAU } from "../paintKit.js";
import { lerp, lin, poly, rad, smooth, span } from "./kit.js";
import { paintYard } from "./starWhaleLand.js";
import { spark } from "./starWhaleArt.js";

/** The middle of the eyepiece, and the way the telescope points, away from us and up. */
const EYE = [884, 628],
  U = [0.56, -0.8285],
  V = [0.8285, 0.56];
/** The radii of its face: the brass, the black inside it, the glass. How flat a circle on it looks. */
const BRASS = 37,
  BLACK = 31,
  GLASS = 21,
  FLAT = 0.66;

const on = (d, v = 0) => [EYE[0] + U[0] * d + V[0] * v, EYE[1] + U[1] * d + V[1] * v];
/** A circle round the axis, d along it. */
const round = (g, d, r) => {
  const [x, y] = on(d);
  g.ellipse(x, y, r, r * FLAT, Math.atan2(V[1], V[0]), 0, TAU);
};
/** What a round thing looks like across: moonlight from the left, the snow's from below. */
const IVORY = [[0, "#6f86c4"], [0.1, "#d5e0fb"], [0.26, "#f3f4fa"], [0.5, "#a9b6dc"], [0.8, "#4d5f9f"], [0.93, "#3a4b8c"], [1, "#7f9ade"]],
  METAL = [[0, "#4f4a4c"], [0.12, "#a89b84"], [0.26, "#e9dfc9"], [0.42, "#94866f"], [0.75, "#453f4b"], [0.93, "#35344f"], [1, "#6f7fb6"]],
  DARK = [[0, "#1a2454"], [0.14, "#5a6ba6"], [0.3, "#333f78"], [0.7, "#121a48"], [0.94, "#0c1238"], [1, "#4a63ac"]];
/** A piece of tube from d0 (near us) to d1, with the radii there; cap: the colour of its near end. */
function tube(g, d0, d1, r0, r1, stops, cap) {
  const a = on(d0, -r0),
    b = on(d0, r0);
  g.fillStyle = lin(g, ...a, ...b, stops);
  g.beginPath();
  round(g, d1, r1);
  g.fill();
  poly(g, [a, on(d1, -r1), on(d1, r1), b]);
  g.fill();
  g.beginPath();
  round(g, d0, r0);
  g.fill();
  if (!cap) return;
  g.fillStyle = cap;
  g.beginPath();
  round(g, d0, r0 * 0.93);
  g.fill();
}

function paintTelescope(g) {
  const pivot = on(232, 0),
    head = [pivot[0] + 4, pivot[1] + 92];
  // Its shadow on the snow.
  g.fillStyle = "rgba(20,52,150,.36)";
  g.beginPath();
  g.ellipse(head[0] - 20, 884, 190, 17, 0.02, 0, TAU);
  g.fill();
  // The tripod: old wood, brass at the joints.
  const leg = (x, y, w) => {
    const dx = x - head[0],
      l = Math.hypot(dx, y - head[1]),
      nx = (y - head[1]) / l,
      ny = -dx / l;
    poly(g, [[head[0] + nx * w * 0.8 + dx * 0.02, head[1] + ny * w], [x + nx * w * 0.5, y + ny * w * 0.5], [x - nx * w * 0.5, y - ny * w * 0.5], [head[0] - nx * w * 0.8 + dx * 0.02, head[1] - ny * w]]);
    g.fillStyle = lin(g, head[0] - w, 0, head[0] + w, 0, [[0, "#8a7c80"], [0.35, "#5d4f5c"], [1, "#2a2650"]]);
    g.fill();
    g.strokeStyle = "rgba(176,200,255,.55)";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(head[0] - nx * w * 0.7 + dx * 0.02, head[1] - ny * w * 0.7);
    g.lineTo(x - nx * w * 0.45, y - ny * w * 0.45);
    g.stroke();
    // It stands in the snow.
    g.fillStyle = "#b9d0fb";
    g.beginPath();
    g.ellipse(x, y + 1, w * 1.6, w * 0.5, 0, 0, TAU);
    g.fill();
  };
  leg(head[0] + 52, 858, 12);
  leg(head[0] - 132, 880, 14);
  leg(head[0] + 150, 890, 14);
  // The mount.
  g.fillStyle = lin(g, head[0] - 24, 0, head[0] + 24, 0, METAL);
  poly(g, [[head[0] - 25, head[1] + 14], [head[0] - 18, head[1] - 20], [pivot[0] - 14, pivot[1]], [pivot[0] + 18, pivot[1]], [head[0] + 20, head[1] - 20], [head[0] + 25, head[1] + 14]]);
  g.fill();
  g.beginPath();
  g.ellipse(head[0], head[1] + 14, 25, 8, 0, 0, TAU);
  g.fill();
  // The tube, from its far end to ours.
  tube(g, 372, 486, 80, 78, IVORY);
  tube(g, 362, 374, 83, 83, METAL);
  tube(g, 270, 364, 67.5, 66, IVORY);
  tube(g, 262, 274, 71, 71, METAL);
  tube(g, 198, 264, 69, 67.5, IVORY);
  tube(g, 190, 202, 72.5, 72.5, METAL);
  tube(g, 132, 192, 70, 69, IVORY);
  // The finder, riding on it.
  const finder = (d0, d1, r, s) => {
    g.save();
    g.translate(V[0] * -92, V[1] * -92 - 4);
    tube(g, d0, d1, r, r, s, "#0b1238");
    g.restore();
  };
  g.strokeStyle = "#8d8371";
  g.lineWidth = 7;
  g.beginPath();
  for (const d of [186, 246]) {
    g.moveTo(...on(d, -60));
    g.lineTo(...on(d, -92));
  }
  g.stroke();
  finder(236, 286, 19, DARK);
  finder(150, 240, 14, DARK);
  finder(146, 158, 16, METAL);
  // The back of it, the focuser with its wheels, the barrel of the eyepiece.
  tube(g, 122, 136, 73, 73, METAL, lin(g, ...on(122, -70), ...on(122, 70), DARK));
  tube(g, 66, 126, 36, 40, DARK);
  g.save();
  for (const m of [-1, 1]) {
    const [x, y] = on(92, m * 54);
    g.strokeStyle = "#6c6472";
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(...on(92, m * 34));
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = lin(g, x - 15, 0, x + 15, 0, METAL);
    g.beginPath();
    g.ellipse(x, y, 11, 19, Math.atan2(V[1], V[0]), 0, TAU);
    g.fill();
  }
  g.restore();
  tube(g, 58, 68, 39, 39, METAL);
  tube(g, 18, 60, 27, 27, DARK);
  tube(g, 0, 20, BRASS, BRASS - 3, METAL);
  // Snow that has settled along the top of the tube.
  g.save();
  g.strokeStyle = "rgba(240,246,255,.85)";
  g.lineCap = "round";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(...on(290, -62));
  g.lineTo(...on(352, -63));
  g.moveTo(...on(392, -76));
  g.lineTo(...on(470, -75));
  g.stroke();
  g.restore();
}

/**
 * The opening on a stage of W x H at k: draw(q, sky, t) with q from 0, where we stand before the
 * telescope, over 1, the round view through it, to 2, where that fills the stage.
 */
export function newScope(W, H, k) {
  const s = H / 941,
    x0 = 836 - W / 2 / s - 60,
    x1 = 836 + W / 2 / s + 60,
    yard = sheet(x1 - x0, 1000, s * k * 1.25),
    out = sheet(W, H, k),
    g = out.g;
  out.cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  yard.g.translate(-x0, 30);
  paintYard(yard.g, x0, x1);
  paintTelescope(yard.g);
  /** How large the glass is, on the stage: at the telescope, as we look through, and at the end. */
  const R = [GLASS * s, H * 0.45, Math.hypot(W, H) * 0.56],
    ease = (b) => b * b * (3 - 2 * b),
    radius = (q) => (q < 1 ? R[0] * (R[1] / R[0]) ** (smooth(q) ** 1.25) : R[1] * (R[2] / R[1]) ** ease(clamp(q - 1, 0, 1))),
    /** How large the picture of the sky is in it: it fills the glass from top to bottom. */
    small = (r) => clamp((r * 2.04) / H, 0.1, 1);
  return {
    cv: out.cv,
    /**
     * How large the whale has to be in that picture for all of it, half as wide as `half` (px), to
     * be in the glass: 1 at the end.
     */
    whole(q, half) {
      const first = Math.min(1, (0.86 * R[1]) / half),
        e = ease(clamp(q - 1, 0, 1));
      return Math.min(1, first ** (1 - e) / small(q < 1 ? R[1] : radius(q)));
    },
    /** How much of its middle is in ours: all of it at first, none at the end. */
    middle: (q) => 1 - ease(clamp(q - 1, 0, 1)),
    draw(q, sky, t) {
      const b = clamp(q - 1, 0, 1),
        r = radius(q),
        z = r / GLASS, // px for a unit of the picture
        near = smooth(span(q, 0.1, 0.85)),
        // The eyepiece comes to the middle, and turns its face to us.
        X = W / 2 + (EYE[0] - 836) * s * (1 - near),
        Y = H / 2 + (EYE[1] - 470.5) * s * (1 - near),
        flat = lerp(FLAT, 1, near),
        ang = Math.atan2(V[1], V[0]);
      g.setTransform(k, 0, 0, k, 0, 0);
      if (q < 1) {
        g.drawImage(yard.cv, X + (x0 - EYE[0]) * z, Y + (-30 - EYE[1]) * z, yard.w * z, yard.h * z);
        // Our eye goes to it: all else grows dark.
        g.fillStyle = `rgba(2,5,22,${smooth(span(q, 0.45, 0.9))})`;
        g.fillRect(0, 0, W, H);
      } else {
        g.fillStyle = "#020516";
        g.fillRect(0, 0, W, H);
      }
      const face = (rr) => {
        g.beginPath();
        g.ellipse(X, Y, rr * z, rr * z * flat, ang * (1 - near), 0, TAU);
      };
      if (q < 0.95) {
        g.fillStyle = lin(g, X - BRASS * z, Y - BRASS * z * 0.5, X + BRASS * z, Y + BRASS * z * 0.5, [[0, "#cfc4ac"], [0.3, "#efe7d4"], [0.6, "#8f8370"], [1, "#4c4a63"]]);
        g.globalAlpha = 1 - smooth(span(q, 0.6, 0.95));
        face(BRASS);
        g.fill();
        g.globalAlpha = 1;
      }
      g.fillStyle = "#020516";
      face(BLACK);
      g.fill();
      // The sky in the glass: small at first, and in its place when the glass fills the stage.
      g.save();
      face(GLASS);
      g.clip();
      g.fillStyle = "#07154f";
      g.fillRect(X - r, Y - r, r * 2, r * 2);
      if (sky) {
        const c = small(r);
        g.drawImage(sky, X - (W * c) / 2, Y - (H * c) / 2, W * c, H * c);
      }
      // Darker to its edge, as in any telescope.
      const edge = 1 - smooth(span(b, 0.3, 1));
      if (edge > 0) {
        g.fillStyle = rad(g, X, Y, 0, X, Y, r, [[0, "rgba(2,5,22,0)"], [0.8, "rgba(2,5,22,0)"], [0.93, `rgba(2,5,22,${0.45 * edge})`], [1, `rgba(2,5,22,${0.96 * edge})`]]);
        g.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      g.restore();
      // Starlight in the glass, which draws us to it.
      const shine = 1 - smooth(span(q, 0.25, 0.6));
      if (shine > 0) {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = shine;
        g.fillStyle = rad(g, X, Y, 0, X, Y, r * 4.2, [[0, "rgba(140,190,255,.6)"], [0.3, "rgba(90,150,255,.24)"], [1, "rgba(70,120,255,0)"]]);
        g.fillRect(X - r * 4.2, Y - r * 4.2, r * 8.4, r * 8.4);
        spark(g, X - r * 0.3, Y - r * 0.25, r * (0.26 + 0.06 * Math.sin(t / 110)), "255,255,255", true);
        g.restore();
      }
    },
  };
}
