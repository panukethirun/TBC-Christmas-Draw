// What follows the paper-plane scenes (paperFlight.js), single and group alike. The open
// letter glides to its place as the snowy air round it clears. For the colour step another plane,
// folded from paper in the band colour, circles the number, comes down on it and opens along
// its creases into the card. The celebration sends up a whole flock.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  rgba,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";
import {
  drawPlane,
  facing,
  flatPart,
  flyingAlong,
  foldable,
  route,
} from "./paperPlane.js";

const lerp = (a, b, q) => a + (b - a) * q;
const mixHex = (a, b, q) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(lerp(p(a, i), p(b, i), q))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};

/* ---------- the letter comes to its place ---------- */

/** What is left of the scene inside host fades. */
export function leaveFlight(host, ms) {
  host.querySelector(".pv-stage")?.paperRig?.leave(ms * 0.8);
}

/**
 * Puts the letter of the scene behind a result card's number, already moving with card from
 * where the scene shows it. letter: the scene's letter; from: its box in card's own pixels.
 * On the way it takes the shape of the card.
 */
export function carryLetter(card, number, letter, from, ms, delay = 0) {
  const art = letter.closest(".pv-stage")?.paperRig?.art;
  const cs = getComputedStyle(number),
    paper = document.createElement("i");
  paper.className = "cx mail-paper";
  if (art) {
    const cv = document.createElement("canvas");
    cv.width = art.width;
    cv.height = art.height;
    cv.getContext("2d").drawImage(art, 0, 0);
    paper.append(cv);
  }
  // Its greeting stays behind.
  const hi = letter.querySelector("p")?.cloneNode(true);
  if (hi) {
    hi.style.fontSize = `${from.height * 0.105}px`;
    paper.append(hi);
    hi.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: ms * 0.3,
      fill: "forwards",
    });
  }
  const px = (o, r) => ({
    left: `${o.left}px`,
    top: `${o.top}px`,
    width: `${o.width}px`,
    height: `${o.height}px`,
    borderRadius: r,
  });
  const end = px(
    {
      left: number.offsetLeft,
      top: number.offsetTop,
      width: number.offsetWidth,
      height: number.offsetHeight,
    },
    cs.borderRadius,
  );
  Object.assign(paper.style, end);
  card.append(paper);
  paper.animate([px(from, `${from.height * 0.012}px`), end], {
    duration: ms * 0.7,
    delay,
    easing: "cubic-bezier(.45,0,.2,1)",
    fill: "backwards",
  });
}

/* ---------- the colour step ---------- */

const FLY = 600, // the plane circles the number and comes in
  OPEN = 620, // and unfolds
  SETTLE = 130;

const tintOf = (band) => mixHex(band, "#fff3d6", 0.5);

// Writes the number of layer on the paper it is about to become, each figure where the layer
// has it, so it can be read while the wings are still coming down. In sheet measure.
function writeOn(g, layer, L, turned) {
  const text = [...layer.childNodes].find((n) => n.nodeType === 3);
  if (!text) return;
  const cs = getComputedStyle(layer),
    box = layer.getBoundingClientRect(),
    k = L / box.width,
    size = (parseFloat(cs.fontSize) * L) / layer.offsetWidth,
    range = document.createRange();
  g.save();
  // The nose is on the left of the card: the sheet lies the other way round.
  if (turned) {
    g.translate(L, 0);
    g.rotate(Math.PI);
  }
  // Set large and scaled down: a font cannot be a fraction of a pixel high.
  g.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  g.fillStyle = cs.color;
  g.textAlign = "center";
  const rise = g.measureText("0").fontBoundingBoxAscent;
  [...text.data].forEach((c, i) => {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const r = range.getBoundingClientRect();
    g.save();
    g.translate(
      (r.left + r.width / 2 - box.left) * k,
      (r.top - box.top) * k - 0.5,
    );
    g.scale(size / 100, size / 100);
    // The letter spacing is on the right of each figure.
    g.fillText(
      c,
      -(parseFloat(cs.letterSpacing) || 0) * (50 / parseFloat(cs.fontSize)),
      rise,
    );
    g.restore();
  });
  g.restore();
}

/** Forms the card: number is its bare number, layer the card in its band colour. */
export function unfoldCard(card, number, layer, band) {
  layer.style.top = `${number.offsetTop}px`;
  layer.style.clipPath = "circle(0)";
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    w = layer.offsetWidth,
    h = layer.offsetHeight,
    pad = em * 1.9,
    k = Math.min(devicePixelRatio || 1, 2),
    L = w / h,
    { cv, g } = sheet(w + pad * 2, h + pad * 2, k);
  cv.className = "cx mail-fold";
  cv.style.cssText = `left:${layer.offsetLeft - pad}px;top:${number.offsetTop - pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`;
  card.append(cv);

  // Round the number once, from one side or the other.
  const m = Math.random() < 0.5 ? 1 : -1;
  const r = Math.min((parseFloat(cs.borderRadius) || 0) / h, 0.5),
    line = (c) => (c2) => {
      c2.fillStyle = c;
      c2.fillRect(0, -0.5, L, 1);
      c2.strokeStyle = "#f1dca4";
      c2.lineWidth = 0.014;
      c2.beginPath();
      c2.roundRect(0.035, -0.465, L - 0.07, 0.93, Math.max(0, r - 0.035));
      c2.stroke();
    },
    M = foldable({
      L,
      front(g2) {
        line(band)(g2);
        writeOn(g2, layer, L, m < 0);
      },
      back: line(tintOf(band)),
      r,
      q: h * k,
    });
  const way = route(
      [
        [-(w / 2 + em * 1.5), -h * 0.9],
        [-(w / 2 + em * 0.7), h * 0.35],
        [-w * 0.16, h * 1.05],
        [w * 0.4, h * 0.86],
        [w / 2 + em * 0.62, -h * 0.05],
        [w * 0.3, -h * 0.98],
        [-w * 0.22, -h * 0.86],
        [-w * 0.3, -h * 0.24],
        [0, 0],
      ].map(([x, y]) => [x * m, y]),
    ),
    level = m > 0 ? 0 : Math.PI,
    turnIn = level + TAU * Math.round((way.end - level) / TAU),
    outline = (P) =>
      `polygon(${P.map(([x, y]) => `${(((m > 0 ? x : L - x) / L) * 100).toFixed(2)}% ${((y + 0.5) * 100).toFixed(2)}%`).join(",")})`;
  const born = performance.now();

  const frame = (t) => {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w + pad * 2, h + pad * 2);
    g.translate(pad + w / 2, pad + h / 2);
    const q = clamp(t / FLY, 0, 1),
      close = clamp((t - FLY) / OPEN, 0, 1),
      u = lerp(q, easeInOut(q), 0.35),
      at = way.at(u),
      i = easeInOut(clamp(close * 2.4, 0, 1)),
      fold = [
        [0, 0.42],
        [0.38, 0.72],
        [0.7, 1],
      ].map(([a, b]) => easeInOut(clamp((close - a) / (b - a), 0, 1))),
      open = fold[0] < 1 ? fold[0] : fold[1] < 1 ? 1 + fold[1] : 2 + fold[2];
    /* its wake */
    if (close < 0.5) {
      g.lineCap = "round";
      let last = null;
      for (let j = 0; j <= 50; j++) {
        const v = u - (j / 50) * 0.42;
        if (v <= 0) break;
        const p = way.at(v),
          on = ((v * way.len) / (em * 0.17)) % 1 < 0.55;
        if (last && on && j > 4) {
          g.strokeStyle = rgba(
            tintOf(band),
            0.8 * (1 - j / 50) * (1 - close * 2),
          );
          g.lineWidth = em * 0.032;
          g.beginPath();
          g.moveTo(last.x, last.y);
          g.lineTo(p.x, p.y);
          g.stroke();
        }
        last = p;
      }
    }
    g.globalAlpha = clamp(t / 90, 0, 1);
    drawPlane(g, null, M, {
      x: at.x,
      y: at.y,
      s: lerp(lerp(h * 0.24, h * 0.62, q * q), h, i),
      pose: facing({
        heading: lerp(at.heading, turnIn, i),
        m,
        tilt: lerp(0.72, TAU / 4, i),
        toward: 0.3 * Math.sin(Math.PI * q) * (1 - i),
      }),
      open,
    });
    g.globalAlpha = 1;
    layer.style.clipPath =
      open < 1 ? "circle(0)" : open < 3 ? outline(flatPart(M, open)) : "none";
  };
  // The card gives as the plane lands on it, and again as the last corner goes down.
  card.animate(
    [
      { transform: "none", easing: "ease-out" },
      {
        transform: "translateY(.05em) scale(.975)",
        offset: 0.22,
        easing: "ease-in-out",
      },
      {
        transform: "translateY(-.03em) scale(1.035)",
        offset: 0.72,
        easing: "ease-in-out",
      },
      { transform: "none" },
    ],
    { delay: FLY - 40, duration: OPEN + SETTLE + 40 },
  );
  return new Promise((done) => {
    const loop = (now) => {
      // Taken off the stage: the show waiting for this has moved on.
      if (!layer.isConnected) return done();
      const t = Math.max(0, now - born);
      if (t >= FLY + OPEN) {
        layer.style.clipPath = "none";
        cv.remove();
        return setTimeout(done, SETTLE);
      }
      frame(t);
      requestAnimationFrame(loop);
    };
    loop(born);
  });
}

/* ---------- the celebration ---------- */

/**
 * A flock of paper planes comes up round the cards, winds about them and flies off the top.
 * g draws in stage pixels (W x H); cards: { x, y, w, h, r }, the middle, size and corner of
 * each; bands: their colours; alive(): false once something else has the stage.
 */
export function planeFlock({ g, W, H, cards, bands, alive, ms }) {
  const left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    right = Math.max(...cards.map((c) => c.x + c.w / 2)),
    foot = Math.max(...cards.map((c) => c.y + c.h / 2)),
    X = (left + right) / 2,
    own = [...new Set(bands)],
    make = (front, back) => foldable({ L: 1.42, front, back, plain: true }),
    kinds = [
      ...own.map((b) => make(mixHex(b, "#fff3d6", 0.12), tintOf(b))),
      make("#fff8ea", "#d9e2d1"),
      make("#cfe0d2", "#fff8ea"),
    ],
    spin = Math.random() < 0.5 ? 1 : -1,
    N = 38;
  // Evenly round the ring and evenly in time, so the flock is a stream and not a clump.
  const starts = mixUp(Array.from({ length: N }, (_, i) => i));
  const flock = Array.from({ length: N }, (_, i) => {
    const near = rnd(0.7, 1.25);
    return {
      M: Math.random() < 0.62 ? kinds[i % own.length] : pick(kinds.slice(-2)),
      a: (starts[i] / N) * TAU,
      t0: (i / N) * 460,
      life: rnd(1250, 1500),
      turns: rnd(3.6, 5.2) * spin,
      rx: (right - left) / 2 + W * rnd(0.02, 0.1),
      wide: W * rnd(0.05, 0.24),
      ry: H * rnd(0.05, 0.09),
      y: Math.min(H * 1.04, foot + H * rnd(0.12, 0.3)),
      rise: H * rnd(0.95, 1.25),
      s: H * 0.062 * near,
      near,
    };
  }).sort((a, b) => a.near - b.near);
  const at = (o, age) => {
    const u = age / o.life,
      a = o.a + o.turns * u,
      r = o.rx + o.wide * u * u;
    return [
      X + Math.cos(a) * r,
      o.y + Math.sin(a) * o.ry - o.rise * u ** 1.25,
      Math.sin(a) * r * 0.55,
    ];
  };
  // Scraps of paper shaken out from behind the cards.
  const scraps = cards.flatMap((c, i) =>
    Array.from({ length: Math.round(56 / cards.length) }, (_, j) => {
      const a = rnd(0, TAU),
        d = H * rnd(0.1, 0.34);
      return {
        x: c.x + Math.cos(a) * c.w * 0.46,
        y: c.y + Math.sin(a) * c.h * 0.46,
        dx: Math.cos(a) * d * 1.4,
        dy: Math.sin(a) * d - H * 0.05,
        fall: H * rnd(0.14, 0.3),
        s: H * rnd(0.006, 0.011),
        c: [tintOf(bands[i]), "#fff3d6", "#a9cdb8", bands[i]][j % 4],
        ph: rnd(0, TAU),
        life: rnd(1100, 1850),
      };
    }),
  );

  const born = performance.now();
  const step = (now) => {
    if (!alive()) return;
    const t = Math.max(0, now - born);
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    g.save();
    // Everything passes behind the cards, so the numbers stay clear.
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    for (const q of scraps) {
      if (t > q.life) continue;
      const u = t / q.life,
        n = 1 - Math.exp(-t / 260);
      g.save();
      g.globalAlpha = Math.min(1, (1 - u) * 3);
      g.translate(
        q.x + q.dx * n + Math.sin(t / 260 + q.ph) * H * 0.008,
        q.y + q.dy * n + q.fall * u * u,
      );
      g.rotate(q.ph + t / 420);
      g.scale(1, Math.cos(t / 110 + q.ph));
      g.fillStyle = q.c;
      g.fillRect(-q.s, -q.s * 0.65, q.s * 2, q.s * 1.3);
      g.restore();
    }
    for (const o of flock) {
      const age = t - o.t0;
      if (age < 0 || age > o.life) continue;
      const p = at(o, age),
        n = at(o, age + 16),
        v = n.map((c, i) => c - p[i]),
        depth = 1 + (0.32 * p[2]) / (o.rx * 0.55),
        fade = clamp(Math.min(age / 120, (o.life - age) / 220), 0, 1);
      g.lineCap = "round";
      let last = p;
      for (let j = 1; j <= 8 && age - j * 20 > 0; j++) {
        const b = at(o, age - j * 20);
        if (j > 2) {
          g.strokeStyle = `rgba(255,246,221,${0.34 * fade * (1 - j / 9)})`;
          g.lineWidth = H * 0.0032 * o.near;
          g.beginPath();
          g.moveTo(last[0], last[1]);
          g.lineTo(b[0], b[1]);
          g.stroke();
        }
        last = b;
      }
      g.globalAlpha = fade;
      drawPlane(g, g, o.M, {
        x: p[0],
        y: p[1],
        s: o.s * depth * (0.5 + 0.5 * easeOut(clamp(age / 260, 0, 1))),
        // Leaning in to the middle as it goes round.
        pose: flyingAlong(v, [(-0.4 * (p[0] - X)) / o.rx, -0.7, 0.72]),
        open: 0,
      });
      g.globalAlpha = 1;
    }
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
