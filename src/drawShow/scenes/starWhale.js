// The whale of stars, for a special prize: the last result breaks up into star dust that rises
// over a snowy hill, where a telescope stands and four children look up. We go up to the
// telescope and into its glass, and in the round view through it is a whole whale, drawn in stars;
// light runs through it from its head to its tail, and we go through the glass into that sky, high
// above a sea of clouds. From there on our view stands still, with all of the whale in it, and the
// sky comes to life round it: it sings, and the rings of its song make the stars flare up and wake
// the northern lights; stars fall into the clouds, and its calves and a shoal of fish leap out of
// the splashes; its tail throws up a wave of stars. Then it goes down a little, light gathers in
// it, and it blows, and out of the star dust above it the number gathers. The night stays behind
// the number and its colour, and the celebration (starWhaleReveal.js) goes on in it.
// The telescope is in starWhaleScope.js, the picture of the sky in starWhaleShow.js, the whale in
// starWhaleArt.js, the hill and the stars in starWhaleLand.js, the clouds in starWhaleClouds.js, the
// song and the falling stars in starWhaleSong.js.
import { clamp, pick, rnd, TAU } from "../paintKit.js";
import { layer, lerp, number, pic, play, putAt, smooth, span } from "./kit.js";
import { paintFigures } from "./jarReveal.js";
import { frostDust } from "./lumiIce.js";
import { BLOW, spark } from "./starWhaleArt.js";
import { newScope } from "./starWhaleScope.js";
import { FALL_MS } from "./starWhaleSong.js";
import { ASIDE, lastShow, MID, newShow, NUMBER_AT } from "./starWhaleShow.js";

/** How long it takes, and in that time (ms): */
export const WHALE_MS = 10000;
const DUST = [150, 700], // the last result breaks up into dust, which rises
  SCOPE = [900, 1850, 2450, 3150], // we go to the telescope, look through it, and into that sky
  STARS = [1250, 1800], // the outline of the whale is drawn, so that it is whole in the glass
  LIGHT = [1850, 2650], // light runs through it
  SONG = 3150, // it sings
  RINGS = [0, 380, 760], // in rings, each so much after the first
  LIGHTS = [3350, 4700], // the northern lights wake
  FALL = 4050, // the first star falls, and calves and fish leap out of the clouds
  TRAIL = [5650, 6850], // its tail throws up a wave of stars
  DIP = [6050, 6750, 7150], // it goes down, and up again as
  BLOWS = 7000, // it blows
  GATHER = [7300, 8400], // dust goes to the figures
  FIGURES = [8000, 8700]; // which stand

/** How dark it is behind the number once it has come to the middle. */
export const QUIET = 0.72;

/**
 * The number made of star dust: a picture to lie exactly over the page's own figures, its origin
 * in the middle of the number's box, and the spots its dust sits on.
 */
export function starFigures(num, k) {
  const em = parseFloat(getComputedStyle(num).fontSize),
    flat = paintFigures(num, k, "#fff", false),
    m = em * 0.32,
    w = flat.w + m * 2,
    h = flat.h + m * 2,
    lay = (g) => g.drawImage(flat.cv, -flat.ox, -flat.oy, flat.w, flat.h),
    // Read from a small copy: that is enough to find the spots, and much quicker.
    q = Math.min(k, 110 / em),
    small = document.createElement("canvas"),
    solid = (x, y) => {
      const X = Math.round(x * q),
        Y = Math.round(y * q);
      return X >= 0 && Y >= 0 && X < d.width && Y < d.height && d.data[(Y * d.width + X) * 4 + 3] > 120;
    },
    spots = [],
    rim = [],
    step = em * 0.024;
  small.width = Math.ceil(flat.w * q);
  small.height = Math.ceil(flat.h * q);
  const sg = small.getContext("2d", { willReadFrequently: true });
  sg.drawImage(flat.cv, 0, 0, flat.w * q, flat.h * q);
  const d = sg.getImageData(0, 0, small.width, small.height);
  for (let y = 0; y < flat.h; y += step)
    for (let x = 0; x < flat.w; x += step) {
      const X = x + rnd(-0.4, 0.4) * step,
        Y = y + rnd(-0.4, 0.4) * step;
      if (!solid(X, Y)) continue;
      const at = [X - flat.ox, Y - flat.oy];
      spots.push(at);
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !solid(X + a * step * 1.3, Y + b * step * 1.3))) rim.push(at);
    }
  const face = pic(w, h, w / 2, h / 2, k, (g) => {
    lay(g);
    g.globalCompositeOperation = "source-in";
    const c = g.createLinearGradient(0, -em * 0.36, 0, em * 0.36);
    c.addColorStop(0, "#ffffff");
    c.addColorStop(0.55, "#fff8e8");
    c.addColorStop(1, "#dfe6ff");
    g.fillStyle = c;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.globalCompositeOperation = "source-atop";
    // Star dust in it, a little of the night between.
    for (const [x, y] of spots) {
      const v = Math.random();
      if (v > 0.6) continue;
      g.fillStyle = v < 0.2 ? `rgba(110,140,235,${rnd(0.1, 0.34)})` : `rgba(255,255,255,${rnd(0.5, 1)})`;
      g.beginPath();
      g.arc(x, y, em * rnd(0.003, 0.009), 0, TAU);
      g.fill();
    }
  });
  const all = pic(w, h, w / 2, h / 2, k, (g) => {
    for (const [c, r] of [["rgba(84,132,255,.85)", 0.24], ["rgba(200,222,255,.8)", 0.08]]) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = em * r * k;
      lay(g);
      g.restore();
    }
    g.drawImage(face.cv, -w / 2, -h / 2, w, h);
  });
  const shine = Array.from({ length: 20 }, (_, i) => ({ at: pick(rim) ?? [0, 0], ph: i / 20 }));
  return {
    em,
    spots,
    rim,
    /** With its glints, at 0, 0. */
    draw(g, t, o = 1) {
      putAt(g, all, 0, 0, { o });
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const s of shine) {
        const q = (t / 1000 + s.ph) % 1;
        if (q < s.last) s.at = pick(rim) ?? s.at;
        s.last = q;
        g.globalAlpha = o * Math.sin(Math.PI * q);
        spark(g, s.at[0], s.at[1], em * (0.012 + 0.018 * ((s.ph * 7) % 1)), "255,255,255", true);
      }
      g.restore();
    },
  };
}
/** How the bare number of the page looks under and after that picture. */
export const STAR_INK = "color:#fff8e8;text-shadow:0 0 .07em #c8deffcc,0 0 .2em #5484ffd9";

export async function scene(c) {
  const { W, H, D, text } = c;
  const font = "800 90px Manrope";
  if (!document.fonts.check(font, text))
    await Promise.race([document.fonts.load(font, text), c.wait(250)]);
  const { root, k, live } = layer(c),
    pace = D / WHALE_MS,
    show = lastShow(W, H) ?? newShow(W, H, k),
    s = show.s,
    F = Math.min((W * 0.56) / (text.length * 0.66 + 0.72), 206 * s, 260), // no larger than on the card
    wide = { x: MID[0], y: MID[1], zoom: 1 },
    [NX, NY] = show.spot(...NUMBER_AT, wide);
  show.size(k);
  show.cv.style.opacity = 0;
  root.append(show.cv);
  let scope = newScope(W, H, k);
  scope.cv.style.opacity = 0;
  root.append(scope.cv);
  const num = number(c, root, NX, NY, F, `padding:0;line-height:1.1;letter-spacing:0;${STAR_INK};opacity:0`),
    front = live(),
    dust = frostDust(H),
    rv = (num.rv = { go: false });
  c.final(num);
  show.root = root;
  if (!show.ready) show.paint();

  /* The last result: dust off the card, on its way to the stars of the whale. */
  const last = [...(root.closest(".draw-display")?.querySelectorAll(".last-round > *") ?? [])],
    box = root.getBoundingClientRect(),
    q = box.width / W || 1,
    cards = last.map((e) => e.getBoundingClientRect()).filter((b) => b.width > 20),
    from = cards.length ? cards : [{ left: box.left + box.width * 0.3, top: box.top + box.height * 0.35, width: box.width * 0.4, height: box.height * 0.32 }],
    rising = Array.from({ length: 620 }, (_, i) => {
      const b = from[i % from.length],
        x = (b.left - box.left + Math.random() * b.width) / q,
        y = (b.top - box.top + Math.random() * b.height) / q;
      return {
        x,
        y,
        // Up to the stars, the way the telescope points.
        X: x + W * rnd(0.02, 0.24),
        Y: H * rnd(-0.12, 0.42),
        t: lerp(DUST[0], DUST[1], clamp((y / H - 0.3) * 1.2 + rnd(-0.15, 0.25), 0, 1)),
        go: rnd(800, 1300),
        a: rnd(-1, 1),
        r: rnd(0.7, 2.1) * s,
        c: pick(["255,255,255", "255,255,255", "170,206,255", "160,140,255", "120,224,250"]),
        f: rnd(0, TAU),
      };
    });
  /** Dust from the spout to the figures. */
  let figures, columns, flying;
  const gather = () => {
    figures = starFigures(num, k);
    const nb = num.getBoundingClientRect(),
      range = document.createRange(),
      mids = [...text].map((_, i) => {
        range.setStart(num.firstChild, i);
        range.setEnd(num.firstChild, i + 1);
        const b = range.getBoundingClientRect();
        return (((b.left + b.right) / 2 - (nb.left + nb.right) / 2) * num.offsetWidth) / nb.width;
      });
    columns = mids.map((x, i) => ({
      x,
      l: i ? (mids[i - 1] + x) / 2 : -W,
      r: i < mids.length - 1 ? (x + mids[i + 1]) / 2 : W,
      at: lerp(...FIGURES, mids.length > 1 ? i / (mids.length - 1) : 0.4),
    }));
    const n = Math.min(1700, figures.spots.length);
    flying = Array.from({ length: n }, (_, i) => {
      const [x, y] = figures.spots[Math.floor((i / n) * figures.spots.length)],
        col = columns.findIndex((d) => x < d.r);
      return {
        x,
        y,
        // All of a figure is there when it lights up.
        end: columns[col].at + rnd(-330, 120),
        go: rnd(620, 900),
        bend: rnd(-1, 1),
        up: rnd(0.2, 1),
        r: rnd(0.8, 1.7) * s,
        c: pick(["255,255,255", "255,250,236", "190,216,255", "255,255,255", "140,190,255"]),
        big: Math.random() < 0.05,
      };
    });
  };
  const drawFlying = (g, t, lift) => {
    const [bx, by] = show.spot(BLOW[0], BLOW[1] + lift * show.fit, wide);
    g.save();
    g.globalCompositeOperation = "lighter";
    for (const p of flying) {
      const u = span(t, p.end - p.go, p.end);
      if (u <= 0) continue;
      const col = columns.find((d) => p.x < d.r),
        gone = span(t, col.at + 60, col.at + 260);
      if (gone >= 1) continue;
      // Up out of the spout, wide open, then to its place.
      const e = smooth(u),
        X = NX + p.x,
        Y = NY + p.y,
        mx = lerp(bx, X, 0.45) + p.bend * 210 * s,
        my = Math.min(by, Y) - 120 * s * p.up,
        x = (1 - e) ** 2 * bx + 2 * e * (1 - e) * mx + e * e * X,
        y = (1 - e) ** 2 * by + 2 * e * (1 - e) * my + e * e * Y;
      g.globalAlpha = Math.min(1, u * 5) * (1 - gone);
      spark(g, x, y, p.r * (p.big ? 1.3 : 1), p.c, p.big);
    }
    g.restore();
  };
  /** The figures light up one after the other, each softly at its sides. */
  const drawFigures = (g, t) => {
    for (const d of columns) {
      const o = smooth(span(t, d.at - 40, d.at + 240));
      if (!o) continue;
      g.save();
      g.beginPath();
      g.rect(NX + d.l, NY - F * 1.4, d.r - d.l, F * 2.8);
      g.clip();
      g.translate(NX, NY);
      figures.draw(g, t, o);
      g.restore();
      if (o < 1) {
        // It flares up as the last dust reaches it.
        g.save();
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = Math.sin(Math.PI * o) * 0.8;
        const R = F * (0.6 + 0.4 * o),
          c = g.createRadialGradient(NX + d.x, NY, 0, NX + d.x, NY, R);
        c.addColorStop(0, "rgba(220,234,255,.9)");
        c.addColorStop(1, "rgba(90,140,255,0)");
        g.fillStyle = c;
        g.fillRect(NX + d.x - R, NY - R, R * 2, R * 2);
        g.restore();
      }
    }
  };

  let gone = 0,
    slow = 0,
    seen = 0,
    dusk = 0,
    scoped = 0;
  await play(
    c,
    (real, dt) => {
      const t = real / pace,
        sec = t / 1000;
      if (rv.go) gone += dt;
      if (t > 120) dusk += dt;
      if (scope) {
        scope.cv.style.opacity = smooth(span(dusk, 0, 700));
        const q = span(t, SCOPE[0], SCOPE[1]) + (t < SCOPE[2] ? 0.06 * span(t, SCOPE[1], SCOPE[2]) : lerp(0.06, 1, span(t, SCOPE[2], SCOPE[3])));
        // We are through, unless that sky is not painted yet.
        if (q >= 2 && show.ready) {
          scope.cv.remove();
          scope = null;
          show.cv.style.opacity = 1;
        } else scoped = q;
      }
      last.forEach((e) => {
        e.style.opacity = 1 - smooth(span(t, 150, 1000));
      });
      const g = front.g;
      front.begin(real, dt);
      if (show.ready) {
        // Slow while it swims: fewer pixels and less dust do.
        if (t > 3000 && seen < 24) {
          slow += dt;
          if (++seen === 24 && slow > 24 * 25) {
            show.size(k * 0.7);
            show.thin = 0.5;
          }
        }
        // While all is still dark, so that nothing halts later on.
        if (!figures) gather();
        const aside = smooth(span(gone, 0, 900)),
          body = span(t, LIGHT[0], LIGHT[1]),
          kick = Math.exp(-(((t - TRAIL[0] - 300) / 420) ** 2)),
          charge = span(t, DIP[0] + 50, BLOWS),
          rings = RINGS.map((at) => span(t, SONG + at - 100, SONG + at + 900));
        show.draw(sec, wide, {
          near: scope ? scope.whole(scoped, 745 * s * show.fit) : 1,
          middle: scope ? scope.middle(scoped) : 0,
          stars: smooth(span(t, STARS[0], STARS[1])),
          lines: span(t, STARS[0], STARS[0] + 200) * (1 - smooth(span(t, LIGHT[0] + 250, LIGHT[1]))),
          body: smooth(body),
          aurora: [smooth(1 - span(t, BLOWS - 100, FIGURES[0])), span(t, ...LIGHTS)],
          song: t > SONG && t < SONG + 2800 ? [t - SONG, RINGS] : null,
          fall: t < FALL + FALL_MS ? t - FALL : undefined,
          // The song runs through its body; before it blows, light comes together under the spout.
          pulses: [
            ...rings.map((q) => [lerp(150, 1650, q), 0.4 * Math.sin(Math.PI * q)]),
            ...[130, 1520].map((x) => [lerp(x, BLOW[0], smooth(charge)), 0.55 * Math.sin(Math.PI * Math.min(1, charge * 1.02)) ** 0.7]),
          ],
          dip: 40 * (smooth(span(t, DIP[0], DIP[1])) - smooth(span(t, DIP[1], DIP[2]))),
          trail: smooth(span(t, ...TRAIL)),
          spray: 1 - (1 - span(t, BLOWS, BLOWS + 1100)) ** 2,
          at: [lerp(24, 0, smooth(span(t, SCOPE[3], 7250))) + ASIDE[0] * aside, ASIDE[1] * aside],
          size: 0.35 + 0.65 * smooth(span(t, 2500, 3500)) + 0.25 * kick,
          quiet: QUIET * aside,
        });
      }
      scope?.draw(scoped, show.ready ? show.cv : null, t);
      {
        // The dust of the last result.
        if (t < DUST[1] + 1300) {
          g.save();
          g.globalCompositeOperation = "lighter";
          for (const p of rising) {
            const u = span(t, p.t, p.t + p.go);
            if (u <= 0) continue;
            const e = u * u * (3 - 2 * u),
              out = (1 - span(u, 0.55, 1)) * (1 - span(t, SCOPE[1] - 400, SCOPE[1]));
            if (out <= 0) continue;
            g.globalAlpha = Math.min(1, u * 6) * out * (0.75 + 0.25 * Math.sin(t / 130 + p.f));
            spark(g, lerp(p.x, p.X, e) + Math.sin(u * Math.PI) * p.a * W * 0.09, lerp(p.y, p.Y, e) - Math.sin(u * Math.PI) * H * 0.05, p.r, p.c, p.r > 1.75 * s);
          }
          g.restore();
        }
        if (show.ready && t > GATHER[0] - 400 && !rv.go) {
          drawFlying(g, t, show.whale().wave(BLOW[0], sec, 1));
          num.style.opacity = t > FIGURES[1] + 260 ? 1 : 0;
          if (t > FIGURES[1] + 260) {
            g.save();
            g.translate(NX, NY);
            figures.draw(g, t);
            g.restore();
          } else drawFigures(g, t);
          if (t > FIGURES[1] && Math.random() < dt / 45) {
            const [x, y] = pick(figures.rim) ?? [0, 0];
            dust.add(NX + x, NY + y, { v: 0.05, s: 1, life: 900 });
          }
        }
      }
      dust.step(g, dt, 0.16);
    },
    // Until the celebration takes over.
    6000,
  );
}
