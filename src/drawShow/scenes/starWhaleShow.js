// The whole picture of the whale of stars: the night sky
// (starWhaleLand.js) above a sea of clouds (starWhaleClouds.js), and in it the whale with its calves, the fish and the star dust (starWhaleArt.js). Everything
// is in the space of the picture, 1672 x 941, and is looked at through a camera: { x, y, zoom },
// the spot in the middle of the stage and how near we are. The clouds lie in layers that move
// less the further away they are.
import { clamp, sheet, TAU } from "../paintKit.js";
import { lerp, rad, smooth, span } from "./kit.js";
import { BLOW, dice, makeFish, makeWhale, OUTLINES, spark, stream } from "./starWhaleArt.js";
import { dustPainter } from "./starWhaleDust.js";
import { LAP, paintBank, paintHaze, paintSoft } from "./starWhaleClouds.js";
import { paintSky, SKY_TOP } from "./starWhaleLand.js";

/** The middle of the picture, and the middle of the number as the dust forms it. */
export const MID = [836, 470.5];
export const NUMBER_AT = [836, 124];
/** Where the whale waits behind the card: its eye beside it, its spout above. */
export const ASIDE = [-62, -34];
/** The largest zoom that is still sharp. */
const NEAR = 1.5;

const SPOUT = [
  [[628, 304, 5], [616, 250, 12], [584, 204, 18], [530, 170, 22], [474, 138, 24], [430, 110, 24], [398, 66, 20], [340, 58, 20], [292, 16, 24], [250, -40, 24]],
  [[628, 304, 5], [606, 236, 13], [566, 184, 20], [552, 120, 22], [530, 56, 24], [478, 18, 24], [450, -40, 24]],
  [[628, 304, 5], [636, 250, 14], [668, 196, 30], [740, 150, 54], [830, 120, 66], [930, 96, 60], [1010, 50, 40], [1060, -40, 40]],
  [[628, 304, 5], [654, 256, 11], [716, 232, 16], [810, 236, 18], [916, 238, 20], [1006, 214, 22], [1076, 166, 24], [1126, 112, 24], [1176, 66, 22], [1236, 6, 26], [1270, -40, 26]],
];
const TRAIL = [[1452, 96, 8], [1530, 66, 14], [1602, 92, 18], [1640, 166, 22], [1640, 256, 26], [1592, 350, 30], [1512, 436, 32], [1410, 512, 32], [1280, 576, 30], [1130, 622, 26], [1000, 640, 18]];
/** The shoal: [x, y, size, turn]. */
const FISH = [
  [588, 574, 0.95, 0.42], [672, 603, 0.9, 0.36], [716, 626, 0.8, 0.26], [900, 586, 0.95, 0.12], [940, 600, 0.75, 0.05],
  [1370, 378, 0.7, -0.42], [1416, 366, 0.72, -0.36], [1484, 346, 0.95, -0.34], [1522, 344, 1, -0.5], [1505, 314, 0.6, -0.6], [1528, 316, 0.7, -0.55], [1550, 310, 0.6, -0.5],
  [1195, 541, 1, -0.24], [1236, 543, 0.95, -0.32], [1166, 573, 1.1, -0.2], [1208, 572, 0.6, -0.3], [1078, 616, 0.8, -0.12], [1150, 618, 1, -0.14], [1144, 518, 0.55, -0.1],
  [1424, 494, 0.95, -0.4], [1476, 490, 1.1, -0.36], [1512, 500, 0.7, -0.4], [1404, 539, 1, -0.36], [1450, 527, 0.8, -0.46], [1544, 448, 1.2, -0.68], [1502, 456, 0.85, -0.5],
];
/** Every line of the outline, with its length so far, from the snout. */
const LINES = OUTLINES.map((pts) => {
  let l = 0;
  return pts.map(([x, y], i) => {
    if (i) l += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    return [x, y, l];
  });
});

/** A pause between two pieces of painting, so that the page goes on moving. */
const breath = () => new Promise((r) => setTimeout(r));

function makeShow(W, H, k) {
  const s = H / 941,
    half = W / 2 / s,
    x0 = 836 - half - 60,
    x1 = 836 + half + 60,
    top = -40,
    low = 960,
    cv = document.createElement("canvas"),
    g = cv.getContext("2d");
  let K = k;
  const size = (q) => {
    K = q;
    cv.width = Math.ceil(W * K);
    cv.height = Math.ceil(H * K);
  };
  size(k);
  cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  // The sky is far and hardly comes nearer; what is in front does.
  const land = (depth, sharp, paint, from = top, drift = 0, to = low) => {
    const l = sheet(x1 - x0 + (drift ? LAP : 0), to - from, s * k * sharp);
    l.g.translate(-x0, -from);
    paint(l.g);
    return Object.assign(l, { depth, from, drift });
  };
  const layers = {},
    painter = dustPainter();
  let whale, calf, fish, spout, trail, fishTint, spoutTint;
  const r = dice(9),
    flakes = Array.from({ length: 170 }, () => [r(x0, x1), r(0, 941), r(0.7, 2.6), r(10, 26), r(0, TAU)]);
  /** Puts the space of the picture on the canvas, for something at that depth. */
  const look = (v, depth) => {
    const z = 1 + (v.zoom - 1) * depth,
      a = s * z * K;
    // Never past the edge of what is painted.
    const hw = W / 2 / (s * z),
      hh = H / 2 / (s * z),
      x = clamp(836 + (v.x - 836) * depth, x0 + hw, x1 - hw),
      y = clamp(MID[1] + (v.y - MID[1]) * depth, top + hh, 941 - hh);
    g.setTransform(a, 0, 0, a, (W / 2) * K - x * a, (H / 2) * K - y * a);
    return [x, y, z];
  };
  const still = (l, v, down = 0) => {
    look(v, l.depth);
    g.drawImage(l.cv, x0, l.from + down, l.w, l.h);
  };
  /** Clouds drift by to the right, for the whale swims to the left. */
  const drift = (l, v, t) => {
    look(v, l.depth);
    const w = l.w - LAP,
      x = (t * l.drift) % w;
    for (const X of [x0 + x, x0 + x - w]) g.drawImage(l.cv, X, l.from, l.w, l.h);
  };
  /** Wisps that pass close by: [way they have gone at the start 0-1, y, size, speed]. */
  const WISPS = [[0.1, 560, 1.1, 0.11], [0.62, 300, 0.8, 0.09], [0.36, 760, 1.4, 0.14]];
  const show = {
    W,
    H,
    k,
    s,
    cv,
    g,
    size,
    root: null,
    t: 0,
    /** Fewer bits of dust on a slow machine. */
    thin: 1,
    drop: () => painter?.drop(),
    whale: () => whale,
    calf: () => calf,
    /** Turns a spot of the picture into one of the stage (px), and back. */
    spot(x, y, v) {
      const [X, Y, z] = look(v, 1);
      return [W / 2 + (x - X) * s * z, H / 2 + (y - Y) * s * z];
    },
    unspot(x, y, v) {
      const [X, Y, z] = look(v, 1);
      return [X + (x - W / 2) / (s * z), Y + (y - H / 2) / (s * z)];
    },
    /** Paints everything there is, a piece at a time; ready once it is all there. */
    async paint() {
      layers.sky = land(0.18, 1, (g) => paintSky(g, x0, x1), SKY_TOP);
      await breath();
      whale = makeWhale(s * k * NEAR);
      await breath();
      calf = makeWhale(s * k * 0.3, 19, 2.6);
      fish = makeFish(s * k * 1.5);
      spout = SPOUT.map((p, i) => stream(p, [1500, 900, 1300, 1700][i], 31 + i, { speed: 0.07 }));
      trail = stream(TRAIL, 2600, 44, { speed: 0.03 });
      for (const [name, depth, sharp, from, speed] of [["far", 0.3, 1.1, 580, 5], ["mid", 0.56, 1.2, 560, 13], ["near", 1.1, 1.3, 660, 34]]) {
        await breath();
        layers[name] = land(depth, sharp, (g) => paintBank(g, name, x0, x1 - x0, 1000), from, speed, 1000);
      }
      await breath();
      layers.haze = land(0.3, 0.25, (g) => paintHaze(g, x0, x1 - x0), 460);
      layers.soft = sheet(900, 420, s * k * 0.4);
      layers.soft.g.translate(450, 210);
      paintSoft(layers.soft.g, 900, 420, 12, 60, 0.3);
      show.ready = true;
    },
    ready: false,
    /** The colours "r,g,b" of the group, for the celebration. */
    tint(colours) {
      fishTint = colours.map((c) => makeFish(s * k * 1.5, c));
      spoutTint = SPOUT.map((p, i) => stream(p, [1500, 900, 1500, 1700][i], 61 + i, { speed: 0.11, tints: colours, white: 0.14, solid: true }));
    },
    /**
     * The picture at t seconds, seen by v. What of it is there, 0 to 1 unless said otherwise:
     *   stars   how far the outline has been drawn; lines how strong it is
     *   body    how far the light has come in the whale, from its head to its tail
     *   spray, trail  how far the dust has come; shoal: the fish and the calves
     *   at      where the whale is from its place, [x, y]; size, flap: how much it moves
     *   quiet   how dark it is behind the number, at quietAt (px)
     *   ring    fish round the card { x, y, w, h, q } (px); wild: the calves leap; colour: of the spout
     */
    draw(t, v, o = {}) {
      show.t = t;
      const dust = painter?.works() ? painter : null,
        thin = dust ? show.thin : show.thin * 0.4;
      const { stars = 0, lines = 0, body = 1, spray = 1, shoal = 1, at = [0, 0], size: sway = 1, flap = 1, quiet = 0, colour = 0, wild = 0 } = o;
      g.globalAlpha = 1;
      if (!show.ready) return;
      // We are high up: more of the dark above, and the horizon lower.
      still(layers.sky, v, 210);
      still(layers.haze, v);
      drift(layers.far, v, t);
      drift(layers.mid, v, t);
      const home = () => {
        look(v, 1);
        g.translate(...at);
      };
      {
        home();
        // Its light on the clouds.
        if (body > 0) {
          g.save();
          g.globalCompositeOperation = "lighter";
          g.translate(700, 800);
          g.scale(1, 0.24);
          g.fillStyle = rad(g, 0, 0, 0, 0, 0, 760, [[0, `rgba(40,120,220,${0.3 * body})`], [1, "rgba(40,120,220,0)"]]);
          g.fillRect(-760, -760, 1520, 1520);
          g.restore();
        }
        if (o.trail ?? 1) {
          trail.draw(g, t, 0, (o.trail ?? 1) * 1.12, 1, thin, dust);
          dust?.paint(g);
        }
        if (shoal > 0) {
          const small = (x, y, z, T, i) => {
            const come = 1 - smooth(span(shoal, 0.12 * i, 0.7 + 0.15 * i));
            // Leaping: along an arch, from the right to the left, and round again.
            const u = (t * 0.13 + i * 0.5) % 1,
              X = lerp(x + come * 760, 1720 - u * 1780, wild),
              Y = lerp(y - come * 60, 850 - Math.abs(Math.sin(u * Math.PI * 3)) * (i ? 330 : 290), wild); // out of the clouds and back
            g.save();
            g.translate(X + Math.sin(T * 0.5) * 5, Y + Math.sin(T * 0.8) * 4);
            g.scale(z, z);
            g.translate(-102, -262);
            calf.draw(g, T, { flap: 1.3 });
            g.restore();
          };
          small(936, 536, 0.142, t * 1.25 + 1.9, 0);
          small(1180, 443, 0.19, t * 1.15 + 0.8, 1);
          for (const [i, [x, y, z, a]] of FISH.entries()) {
            const come = 1 - smooth(span(shoal, (i % 9) * 0.05, 0.55 + (i % 9) * 0.05));
            fish(g, x + come * 700 + Math.sin(t * 0.6 + i) * 6, y - come * 90 + Math.sin(t * 1.3 + i) * 3, z, a, Math.sin(t * 7 + i * 1.7));
          }
          home();
        }
        const lift = whale.wave(BLOW[0], t, sway);
        if (spray > 0) {
          g.save();
          g.translate(0, lift);
          // Less of its own light as the colour comes.
          for (const d of spout) d.draw(g, t, 0, spray * 1.12, 1 - 0.86 * colour, thin * (1 - 0.6 * colour), dust);
          dust?.paint(g);
          if (colour) {
            for (const d of spoutTint) d.draw(g, t, 0, 1.12, colour, thin, dust);
            dust?.paint(g, true);
          }
          g.restore();
        }
        if (lines > 0) outline(t, stars, lines, sway);
        if (body > 0) {
          // The light comes in a wave, bright at its front.
          const front = lerp(60, 1720, body),
            soft = 190;
          whale.draw(g, t, { size: sway, flap, shown: body < 1 ? (x) => smooth(span(front - x, 0, soft)) : undefined });
          if (body < 1) {
            g.save();
            g.globalCompositeOperation = "lighter";
            const X = front - 60,
              Y = 270 + 170 * Math.sin((X / 1600) * 3) + whale.wave(X, t, sway),
              e = Math.sin(Math.PI * body);
            g.translate(X, Y);
            g.scale(0.55, 1.15);
            g.fillStyle = rad(g, 0, 0, 0, 0, 0, 230, [[0, `rgba(170,226,255,${0.5 * e})`], [0.3, `rgba(120,190,255,${0.2 * e})`], [0.65, `rgba(90,160,255,${0.05 * e})`], [1, "rgba(80,150,255,0)"]]);
            g.fillRect(-230, -230, 460, 460);
            g.restore();
          }
        }
        if (spray > 0) gush(t, lift, Math.min(1, spray * 5));
      }
      if (o.ring?.q > 0) circle(t, o.ring, colour);
      drift(layers.near, v, t);
      look(v, 1.35);
      const wide = 1300,
        room = x1 - x0 + wide * 2.4;
      g.globalAlpha = 0.3;
      for (const [i, [p, y, z, speed]] of WISPS.entries())
        g.drawImage(layers.soft.cv, x0 - wide * 1.2 + ((p + t * speed) % 1) * room, y - 150 * z + Math.sin(t * 0.3 + i) * 12, wide * z * 0.8, 300 * z);
      look(v, 1.2);
      g.fillStyle = "#fff";
      for (const [x, y, z, w, f] of flakes) {
        // A little ice glitters in the air.
        g.globalAlpha = Math.min(1, 0.35 + z * 0.2) * 0.45;
        spark(g, x + Math.sin(t * 0.7 + f) * 9, (y + t * w) % 941, z * 0.8);
      }
      g.globalAlpha = 1;
      if (quiet > 0) {
        const [x, y] = o.quietAt ?? [W / 2, H / 2],
          R = Math.min(W, H * 1.9) * 0.46;
        g.setTransform(K, 0, 0, K * 0.62, 0, K * y * 0.38);
        g.fillStyle = rad(g, x, y, 0, x, y, R, [[0, `rgba(3,10,50,${quiet})`], [0.45, `rgba(3,10,50,${quiet * 0.8})`], [1, "rgba(3,10,50,0)"]]);
        g.fillRect(x - R, y - R, R * 2, R * 2);
      }
    },
  };
  /** The whale as a constellation. */
  function outline(t, stars, o, sway) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    for (const line of LINES) {
      const all = line.at(-1)[2] * stars;
      for (const [w, c] of [[7, "rgba(70,130,255,.22)"], [1.7, "rgba(206,232,255,.85)"]]) {
        g.globalAlpha = o;
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let i = 1; i < line.length; i++) {
          const [a, b, l] = line[i - 1],
            [x, y, m] = line[i],
            q = Math.min(1, (all - l) / (m - l));
          if (q <= 0) break;
          g.moveTo(a, b + whale.wave(a, t, sway));
          const X = lerp(a, x, q);
          g.lineTo(X, lerp(b, y, q) + whale.wave(X, t, sway));
        }
        g.stroke();
      }
      line.forEach(([x, y, l], i) => {
        const q = span(all, l - 60, l + 40);
        if (!q) return;
        g.globalAlpha = o * q;
        spark(g, x, y + whale.wave(x, t, sway), (i % 3 ? 2.7 : 4) * (1 + 0.7 * Math.sin(Math.PI * q)) * (0.9 + 0.1 * Math.sin(t * 6 + i)), "255,255,255", true);
      });
    }
    g.restore();
  }
  /** White light where the spout leaves the body. */
  function gush(t, lift, o) {
    g.save();
    g.translate(BLOW[0], BLOW[1] + lift);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = o;
    g.lineWidth = 1.6;
    for (let i = 0; i < 17; i++) {
      const a = -Math.PI / 2 + (i - 8) * 0.135,
        l = 34 + 26 * Math.abs(Math.sin(i * 2.4 + t * 5));
      g.strokeStyle = `rgba(190,226,255,${0.62 - Math.abs(i - 8) * 0.05})`;
      g.beginPath();
      g.moveTo(0, 1);
      g.quadraticCurveTo(Math.cos(a) * l * 0.35, Math.sin(a) * l * 0.7, Math.cos(a) * l, Math.sin(a) * l);
      g.stroke();
    }
    g.fillStyle = rad(g, 0, -4, 0, 0, -4, 44, [[0, "rgba(255,255,255,.95)"], [0.3, "rgba(170,214,255,.5)"], [1, "rgba(90,150,255,0)"]]);
    g.fillRect(-44, -48, 88, 88);
    g.restore();
  }
  /** Fish swimming round the card, over it to the left and back below it. */
  function circle(t, { x, y, w, h, q }, colour) {
    const n = 26;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.globalAlpha = q;
    for (let i = 0; i < n; i++) {
      const a = -(t * 0.42 + (i / n) * TAU + Math.sin(i * 7.3) * 0.08),
        out = 1.13 + 0.07 * Math.sin(i * 2.9) + (1 - q) * 0.8,
        // A rounded box rather than an ellipse, so that it keeps to the card.
        ex = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.72,
        ey = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.72,
        X = x + ex * (w / 2) * out,
        Y = y + ey * (h / 2) * (out + 0.12) + Math.sin(t * 1.7 + i) * 4,
        b = a - 0.04,
        dx = Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** 0.72 * w * out - ex * w * out,
        dy = Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** 0.72 * h * (out + 0.12) - ey * h * (out + 0.12),
        way = Math.atan2(dy, dx) + Math.PI;
      const one = colour && fishTint && i % 3 ? fishTint[i % fishTint.length] : fish;
      one(g, X, Y, s * (1.15 + 0.45 * Math.sin(i * 4.1)), way, Math.sin(t * 9 + i * 1.7), Math.cos(way) < 0 ? -1 : 1);
    }
    g.globalAlpha = 1;
  }
  return show;
}

/** What the last scene was painted with, for the celebration to go on in the same picture. */
let set = null;
export const lastShow = (W, H) => (set?.ready && Math.abs(set.W - W) < 2 && Math.abs(set.H - H) < 2 ? set : null);
export const newShow = (W, H, k) => {
  set?.drop();
  return (set = makeShow(W, H, k));
};
