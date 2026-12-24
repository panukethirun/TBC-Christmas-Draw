// What follows the fireworks scenes (fireworkNight.js), single and group alike. The camera
// looks up from the roofs and the number comes along, still burning as the fireworks it is
// made of, some of its sparks falling away. For the colour step a small rocket climbs to the
// number and bursts there in the band colour: where the sparks fly the card is coloured, with
// its own figures on it, up to its edge, and there they fall and go out. The
// celebration is the last volley of the night, in the winners' colours.
import { digitSpots } from "./fireworkDigits.js";
import { blend, dot, rocket, shell } from "./fireworkNight.js";
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";

/** The scene inside host sinks out of the picture, and its night with it. */
export function lookUp(host, ms) {
  const root = host.querySelector(".fw-stage");
  if (!root) return;
  root.lookUp?.(ms);
  root.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], {
    duration: ms * 0.95,
    fill: "forwards",
  });
}

/**
 * The number goes on burning on its result card. final is its element in the scene; number,
 * in card, only keeps its place. To be called before the caller moves the card.
 */
export function carryFire(card, number, final) {
  const fire = final?.fire;
  if (!fire) return;
  card.querySelectorAll(".fw-digits").forEach((e) => e.remove());
  const c = card.getBoundingClientRect(),
    place = digitSpots(number, card),
    pad = place.cap * 0.75,
    W = c.width + pad * 2,
    H = c.height + pad * 2,
    { cv, g } = sheet(W, H, Math.min(devicePixelRatio || 1, 2));
  cv.className = "fw-digits";
  // Under the layers of the colour step, which take its place.
  cv.style.cssText = `position:absolute;z-index:0;pointer-events:none;left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px`;
  g.translate(pad, pad);
  number.style.setProperty("--look-color", "transparent");
  number.style.setProperty("--look-text-shadow", "none");
  card.append(cv);
  const loop = () => {
    if (!cv.isConnected) return;
    g.clearRect(-pad, -pad, W + 2, H + 2);
    fire.draw(g, place, fire.now(), { shade: true });
    requestAnimationFrame(loop);
  };
  loop();
}

const CLIMB = 300, // the rocket comes up
  OPEN = 560, // its sparks reach the edge
  FADE = 620; // and fall

/**
 * Forms the card: number is its bare number, layer the card in its band colour. Resolves
 * once the whole card is there; the last sparks go out on their own.
 */
export function shellCard(card, number, layer, band) {
  card.querySelectorAll(".fw-burst").forEach((e) => e.remove());
  const em = parseFloat(getComputedStyle(number).fontSize),
    w = layer.offsetWidth || card.offsetWidth,
    h = layer.offsetHeight || card.offsetHeight,
    hw = w / 2,
    hh = h / 2,
    pad = em * 1.25,
    W = w + pad * 2,
    H = h + pad * 2,
    k = Math.min(devicePixelRatio || 1, 2),
    { cv, g } = sheet(W, H, k);
  cv.className = "fw-burst";
  cv.style.cssText = `position:absolute;z-index:3;pointer-events:none;left:${layer.offsetLeft - pad}px;top:${layer.offsetTop - pad}px;width:${W}px;height:${H}px`;
  g.translate(pad + hw, pad + hh);
  layer.style.clipPath = "circle(0)";
  // The card is hot where the shell burst, and cools to its colour.
  const hot = document.createElement("i");
  hot.style.cssText =
    "position:absolute;inset:0;z-index:-1;border-radius:inherit;background:radial-gradient(ellipse 60% 95% at 50% 50%,#fffbeee6 0,#fff0cc99 34%,transparent 100%)";
  layer.append(hot);
  card.append(cv);

  const tint = blend(band, "#ffffff", 0.3),
    pale = "255,238,204",
    up = rocket({
      x: 0,
      y: 0,
      foot: hh + pad * 0.94,
      go: 0,
      at: CLIMB,
      size: em * 0.028,
      rgb: tint,
    }),
    // Out past the corners of the card, so the last of them pass its edge.
    N = 72,
    stars = Array.from({ length: N }, (_, i) => {
      const a = ((i + rnd(-0.25, 0.25)) / N) * TAU,
        v = i % 2 ? rnd(0.94, 1.12) : rnd(0.8, 0.94);
      return {
        dx: Math.cos(a) * hw * 1.75 * v,
        dy: Math.sin(a) * hh * 2.3 * v,
        pale: i % 3 === 0,
        end: rnd(0.6, 1),
        ph: rnd(0, TAU),
      };
    });
  const K = 4.6,
    // How far out the sparks are, a ms after the burst: 1 is where the air stops them.
    out = (a) => 1 - Math.exp((-K * Math.max(0, a)) / OPEN),
    fall = (a) => em * 1.1 * (Math.max(0, a - OPEN * 0.3) / 1000) ** 2;

  const born = performance.now();
  let whole = false;
  const frame = (t) => {
    // A little over: the canvas ends on part of a pixel.
    g.clearRect(-hw - pad, -hh - pad, W + 2, H + 2);
    up.draw(g, t);
    const a = t - CLIMB;
    if (a <= 0) return;
    const e = out(a);
    if (!whole) {
      if (a < OPEN) {
        // The colour reaches to the sparks, a little less between them.
        const pts = stars.flatMap((s, i) => {
          const n = stars[(i + 1) % N];
          return [
            [s.dx * e, s.dy * e],
            [((s.dx + n.dx) / 2) * e * 0.9, ((s.dy + n.dy) / 2) * e * 0.9],
          ];
        });
        layer.style.clipPath = `polygon(${pts.map(([x, y]) => `${(x + hw).toFixed(1)}px ${(y + hh).toFixed(1)}px`).join(",")})`;
      } else {
        whole = true;
        layer.style.clipPath = "none";
        card.querySelectorAll(".fw-digits").forEach((e) => e.remove());
      }
    }
    hot.style.opacity =
      1 - easeInOut(clamp((a - OPEN * 0.25) / (OPEN * 0.95), 0, 1));
    g.globalCompositeOperation = "lighter";
    if (a < 170) {
      const f = em * (0.5 + a / 150);
      g.globalAlpha = 0.9 * (1 - a / 170);
      g.drawImage(dot(tint), -f, -f, f * 2, f * 2);
    }
    const dim = clamp((OPEN + FADE - a) / FADE, 0, 1) ** 1.3,
      // The trails burn away first and leave the points to glimmer.
      tail = dim * clamp(1.5 - a / OPEN, 0, 1),
      drop = fall(a);
    g.lineCap = "round";
    // Two colours of spark, each with its trail.
    for (const p of [false, true]) {
      const rgb = p ? pale : tint;
      for (let b = 0; b < 4; b++) {
        const e0 = out(a - 150 + b * 37.5),
          e1 = out(a - 150 + (b + 1) * 37.5),
          d0 = fall(a - 150 + b * 37.5),
          d1 = fall(a - 150 + (b + 1) * 37.5);
        g.beginPath();
        for (const s of stars) {
          if (s.pale !== p) continue;
          g.moveTo(s.dx * e0, s.dy * e0 + d0);
          g.lineTo(s.dx * e1, s.dy * e1 + d1);
        }
        g.strokeStyle = `rgb(${rgb})`;
        g.globalAlpha = tail * (0.16 + 0.2 * b);
        g.lineWidth = em * (0.008 + 0.005 * b);
        g.stroke();
      }
      const tip = dot(rgb);
      for (const s of stars) {
        const f = a / ((OPEN + FADE) * s.end);
        if (s.pale !== p || f >= 1) continue;
        const r = em * 0.062 * (1 - 0.45 * f);
        g.globalAlpha =
          f > 0.5
            ? (1 - f) * clamp(1.1 + 0.9 * Math.sin(t / 26 + s.ph), 0, 2)
            : 1;
        g.drawImage(tip, s.dx * e - r, s.dy * e + drop - r, r * 2, r * 2);
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };
  const loop = (now) => {
    const t = Math.max(0, now - born);
    // Taken off the stage with its card, or burnt out.
    if (!cv.isConnected) return;
    if (t > CLIMB + OPEN + FADE) return cv.remove();
    frame(t);
    requestAnimationFrame(loop);
  };
  frame(0);
  requestAnimationFrame(loop);
  // The burst pushes the card out, and it settles.
  card.animate(
    [
      { transform: "none", easing: "cubic-bezier(.1,.7,.3,1)" },
      { transform: "scale(1.09)", offset: 0.3, easing: "ease-in-out" },
      { transform: "none" },
    ],
    { delay: CLIMB, duration: 560 },
  );
  return new Promise((r) => setTimeout(r, CLIMB + OPEN * 1.25));
}

/**
 * The last volley, behind the cards. g draws in stage pixels (W x H); cards: { x, y, w, h, r },
 * the middle, size and corner of each; bands: their colours; alive(): false once something
 * else has the stage.
 */
export function finale({ g, W, H, cards, bands, alive, ms }) {
  const own = [...new Set(bands)],
    pales = own.map(
      (b) =>
        `#${blend(b, "#ffffff", 0.45)
          .split(",")
          .map((v) => (+v).toString(16).padStart(2, "0"))
          .join("")}`,
    ),
    // The winners' own colours lead.
    colour = () =>
      Math.random() < 0.62 ? pick(own) : pick([...pales, "#fff0d0", "#f6d79b"]),
    types = mixUp([
      "chrys",
      "peony",
      "flake",
      "saturn",
      "star",
      "crossette",
      "palm",
    ]),
    // Across the stage, high and low in turn, from the sides towards the middle.
    spots = [
      [0.13, 0.36],
      [0.87, 0.32],
      [0.28, 0.17],
      [0.73, 0.15],
      [0.08, 0.72],
      [0.92, 0.7],
      [0.5, 0.14],
      [0.2, 0.52],
      [0.8, 0.5],
    ],
    volley = spots.map(([u, v], i) => {
      const c1 = colour();
      return {
        at: i * 105 + rnd(0, 50),
        sh: shell({
          x: W * (u + rnd(-0.03, 0.03)),
          y: H * (v + rnd(-0.03, 0.03)),
          r: H * rnd(0.21, 0.31),
          type: types[i % types.length],
          c1,
          c2: pick(["#fff0d0", ...pales]),
          life: 0.82,
          smoke: false,
        }),
      };
    });
  // Gold hanging down both sides to end it.
  for (const u of [0.16, 0.84])
    volley.push({
      at: 860,
      sh: shell({
        x: W * u,
        y: H * 0.26,
        r: H * 0.46,
        type: "willow",
        c1: "#f6d79b",
        c2: "#f6d79b",
        life: 0.72,
        smoke: false,
      }),
    });
  const t0 = performance.now();
  const step = (now) => {
    if (!alive()) return;
    const t = now - t0;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    const end = easeOut(clamp((ms - t) / 420, 0, 1));
    for (const o of volley) o.sh.draw(g, (t - o.at) / 1000, end);
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
