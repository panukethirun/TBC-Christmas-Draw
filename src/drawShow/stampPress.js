// What follows the numbering stamp (stampDesk.js). The label is torn off its sheet and comes to
// the centre, perforated edge and all. For the colour step the same wooden stamp, its rubber
// now wet with the band colour, comes down over the whole label and leaves the card. The
// celebration thumps Christmas postmarks round it while postage stamps fly out from behind.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  put,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";
import {
  lin,
  makeStamp,
  PAPER,
  PICTURES,
  postage,
  rad,
  track,
  wear,
} from "./stampTool.js";

/** Carries a label out of the scene: number is the bare result number, already on its way in
    card from where from (the number in the scene) stands. */
export function tearLabel(card, number, from) {
  const cv = from.stampLabel?.();
  if (!cv) return;
  cv.className = "cx st-label";
  Object.assign(cv.style, {
    left: `${number.offsetLeft}px`,
    top: `${number.offsetTop}px`,
    width: `${number.offsetWidth}px`,
    height: `${number.offsetHeight}px`,
  });
  card.append(cv);
}

/** The desk without its labels: scraps of paper fly from the holes and it sinks away. */
export function leaveDesk(scene, ms) {
  const root = scene.querySelector(".sk-stage");
  if (!root) return;
  root.stampRig?.tear(ms);
  root.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 1, transform: "none", offset: 0.22, easing: "ease-in" },
      { opacity: 0, transform: "translateY(4%) scale(.96)" },
    ],
    { duration: ms * 0.8, fill: "forwards" },
  );
}

/* ---------- the colour step ---------- */

const FALL = 330, // the stamp comes down
  HOLD = 190, // it is leant on
  LIFT = 360, // and goes up again, showing the colour on its rubber
  DRY = 300; // the last specks fill in

/** Forms the card: layer is the card in its band colour. Resolves once it is all there. */
export function pressCard(card, number, layer, band) {
  const em = parseFloat(getComputedStyle(number).fontSize),
    x0 = number.offsetLeft,
    y0 = number.offsetTop,
    w = number.offsetWidth,
    h = number.offsetHeight,
    corner = Math.min(
      parseFloat(getComputedStyle(number).borderRadius) || 0,
      h / 2,
    ),
    k = Math.min(devicePixelRatio || 1, 2),
    side = em * 0.9,
    // Room for the handle above, and for the shadow down to the right.
    right = em * 2.6,
    above = em * 3.1,
    below = em * 2;
  layer.style.top = `${y0}px`;
  layer.style.opacity = 0;
  const { cv, g } = sheet(w + side + right, h + above + below, k);
  cv.className = "cx st-press";
  cv.style.cssText = `left:${x0 - side}px;top:${y0 - above}px;width:${w + side + right}px;height:${h + above + below}px`;
  card.append(cv);

  const pale = `color-mix(in srgb, ${band} 70%, #fff)`,
    deep = `color-mix(in srgb, ${band} 62%, #1c0d04)`;
  const stamp = makeStamp({
    w: w + em * 0.12,
    d: h + em * 0.1,
    h: em * 0.44,
    em,
    k,
    ink: band,
    label: "✦ NOEL ✦",
    rubber(q, a, b) {
      const e = em * 0.045;
      q.fillStyle = lin(q, 0, 0, a, b, [
        [0, deep],
        [0.4, band],
        [1, deep],
      ]);
      q.fillRect(e, e, a - e * 2, b - e * 2);
      q.strokeStyle = pale;
      q.lineWidth = em * 0.02;
      q.beginPath();
      q.roundRect(em * 0.12, em * 0.11, a - em * 0.24, b - em * 0.22, corner);
      q.stroke();
      // Ink shines.
      q.fillStyle = lin(q, 0, 0, a, b, [
        [0.22, "#fff0"],
        [0.4, "#ffffff80"],
        [0.5, "#fff0"],
        [0.6, "#ffffff40"],
        [0.68, "#fff0"],
      ]);
      q.fillRect(e, e, a - e * 2, b - e * 2);
    },
  });
  // Where the ink has not taken yet, the paper still shows.
  const specks = sheet(w, h, k);
  {
    const q = specks.g;
    q.fillStyle = PAPER;
    for (let i = 0; i < 230; i++) {
      q.globalAlpha = rnd(0.35, 0.95);
      q.beginPath();
      q.ellipse(
        rnd(0, w),
        rnd(0, h),
        em * rnd(0.003, 0.02),
        em * rnd(0.003, 0.012),
        rnd(0, TAU),
        0,
        TAU,
      );
      q.fill();
    }
    for (let i = 0; i < 9; i++) {
      const x = rnd(0, w),
        y = rnd(0, h),
        r = em * rnd(0.1, 0.28);
      q.globalAlpha = rnd(0.12, 0.3);
      q.fillStyle = rad(q, x, y, 0, r, [
        [0, PAPER],
        [1, `${PAPER}00`],
      ]);
      q.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  // Ink pushed out past the edge, in beads.
  const beads = Array.from({ length: 34 }, (_, i) => {
      const u = (i + rnd(0.1, 0.9)) / 34,
        round = 2 * (w + h),
        d = u * round;
      const [x, y, nx, ny] =
        d < w
          ? [d, 0, 0, -1]
          : d < w + h
            ? [w, d - w, 1, 0]
            : d < 2 * w + h
              ? [2 * w + h - d, h, 0, 1]
              : [0, round - d, -1, 0];
      return {
        x,
        y,
        nx,
        ny,
        r: em * rnd(0.03, 0.075),
        go: em * rnd(0.0, 0.035),
      };
    }),
    drops = Array.from({ length: 30 }, () => {
      const a = rnd(0, TAU),
        c = Math.cos(a),
        s = Math.sin(a),
        q = Math.min(
          w / 2 / Math.max(0.01, Math.abs(c)),
          h / 2 / Math.max(0.01, Math.abs(s)),
        );
      return {
        x: w / 2 + c * q,
        y: h / 2 + s * q,
        vx: c * em * rnd(0.6, 2.4),
        vy: s * em * rnd(0.5, 1.6) - em * rnd(0.3, 1.2),
        r: em * rnd(0.01, 0.032),
        life: rnd(260, 460),
      };
    }),
    dust = paintGlow(em * 0.3, "240,233,214", 1);

  const off = FALL + HOLD,
    e = em,
    fall = (q) => q ** 3,
    way = {
      x: track([
        [0, 0.28 * e],
        [FALL - 120, 0, easeOut],
        [off, 0, easeInOut],
        [off + LIFT, -0.35 * e, fall],
      ]),
      y: track([
        [0, -0.1 * e],
        [FALL - 120, 0, easeOut],
        [off, 0, easeInOut],
        [off + LIFT, -0.55 * e, easeInOut],
      ]),
      z: track([
        [0, 2.7 * e],
        [FALL - 120, 1.3 * e, easeOut],
        [FALL, 0, fall],
        [off, 0, easeInOut],
        [off + LIFT * 0.7, 1.7 * e, easeOut],
        [off + LIFT, 2.7 * e, fall],
      ]),
      pitch: track([
        [0, 0.5],
        [FALL - 120, 0.24, easeInOut],
        [FALL, 0, fall],
        [off, 0, easeInOut],
        [off + LIFT * 0.72, 1.32, easeInOut],
        [off + LIFT, 1.45, easeInOut],
      ]),
      roll: track([
        [0, 0.16],
        [FALL - 120, -0.05, easeInOut],
        [FALL, 0, fall],
        [FALL + HOLD * 0.35, 0.02, easeInOut],
        [FALL + HOLD * 0.75, -0.02, easeInOut],
        [off, 0, easeInOut],
        [off + LIFT, 0.12, easeInOut],
      ]),
      yaw: track([
        [0, 0.12],
        [FALL - 120, 0.02, easeInOut],
        [FALL, 0, easeInOut],
        [off, 0, easeInOut],
        [off + LIFT, -0.12, easeInOut],
      ]),
    };
  return new Promise((resolve) => {
    const born = performance.now();
    let hit = false;
    const frame = (now) => {
      // Taken off the stage: the show waiting for this has moved on.
      if (!cv.isConnected) return resolve();
      const t = Math.max(0, now - born);
      if (!hit && t >= FALL) {
        hit = true;
        layer.style.opacity = 1;
        card.querySelector(".st-label")?.remove();
        card.animate(
          [
            { transform: "none" },
            {
              transform: "translateY(.035em) scale(.97)",
              offset: 0.12,
              easing: "ease-out",
            },
            { transform: "scale(.985)", offset: 0.38, easing: "ease-in-out" },
            { transform: "scale(1.035)", offset: 0.72, easing: "ease-in-out" },
            { transform: "none" },
          ],
          { duration: HOLD + LIFT + 60 },
        );
      }
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w + side + right, h + above + below);
      g.translate(side, above);
      const pose = Object.fromEntries(
        Object.entries(way).map(([q, f]) => [q, f(t)]),
      );
      const up = t < off + LIFT,
        seen = clamp(t / 60, 0, 1) * clamp((off + LIFT - t) / 90, 0, 1),
        since = t - FALL;
      if (hit) {
        const dry = clamp((t - off - LIFT * 0.45) / DRY, 0, 1);
        // Beads swell at the edge as it is leant on, and draw back in.
        const swell =
          clamp(since / 90, 0, 1) *
          (1 - easeInOut(clamp((t - off) / (LIFT * 0.9), 0, 1)));
        if (swell > 0) {
          g.fillStyle = band;
          g.beginPath();
          for (const b of beads) {
            const x = b.x + b.nx * (b.go * swell - b.r * 0.35),
              y = b.y + b.ny * (b.go * swell - b.r * 0.35),
              r = b.r * swell;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, TAU);
          }
          g.fill();
        }
        g.save();
        g.beginPath();
        g.roundRect(0, 0, w, h, corner);
        g.clip();
        g.globalAlpha = 1 - dry;
        if (dry < 1) g.drawImage(specks.cv, 0, 0, w, h);
        g.globalAlpha = 1;
        // Wet, it takes the light of the lamp once across.
        const s = clamp((t - off) / (LIFT + DRY * 0.7), 0, 1);
        if (s > 0 && s < 1) {
          const x = -w * 0.4 + s * w * 1.8;
          g.fillStyle = lin(g, x - w * 0.22, 0, x + w * 0.1, h, [
            [0, "#fff0"],
            [0.5, `rgba(255,255,255,${0.34 * Math.sin(Math.PI * s)})`],
            [1, "#fff0"],
          ]);
          g.fillRect(0, 0, w, h);
        }
        g.restore();
      }
      if (hit) {
        for (const d of drops) {
          if (since > d.life) continue;
          const s = since / 1000;
          g.globalAlpha = 1 - (since / d.life) ** 2;
          g.fillStyle = band;
          g.beginPath();
          g.arc(d.x + d.vx * s, d.y + d.vy * s + em * 4 * s * s, d.r, 0, TAU);
          g.fill();
        }
        const f = since / 380;
        if (f < 1)
          for (let i = 0; i < beads.length; i += 2) {
            const b = beads[i],
              r = em * 0.2 * (0.6 + easeOut(f)),
              go = em * 0.4 * easeOut(f);
            g.globalAlpha = 0.3 * (1 - f);
            g.drawImage(
              dust.cv,
              b.x + b.nx * go - r,
              b.y + b.ny * go - r,
              r * 2,
              r * 2,
            );
          }
        g.globalAlpha = 1;
      }
      if (up) {
        const put3 = { ...pose, x: w / 2 + pose.x, y: h / 2 + pose.y };
        stamp.shadow(g, { ...put3, alpha: seen * 0.9 });
        g.globalAlpha = seen;
        stamp.draw(g, {
          ...put3,
          size: 1 + (pose.z / em) * 0.06,
          squash: hit && t < off ? 0.8 : 0,
          wet: true,
        });
        g.globalAlpha = 1;
      }
      if (t >= off + LIFT + DRY * 0.55) {
        cv.remove();
        return resolve();
      }
      requestAnimationFrame(frame);
    };
    frame(born);
  });
}

/* ---------- the celebration ---------- */

// One postmark, about s across, as a picture.
function postmark(kind, s, k, col) {
  const q = sheet(s * 1.2, s * 1.2, k),
    { g } = q,
    r = s / 2;
  q.ox = q.oy = s * 0.6;
  g.translate(s * 0.6, s * 0.6);
  g.strokeStyle = g.fillStyle = col;
  if (kind === "noel") {
    const ring = (f, lw) => {
      g.lineWidth = s * lw;
      g.beginPath();
      g.arc(0, 0, r * f, 0, TAU);
      g.stroke();
    };
    ring(0.95, 0.03);
    ring(0.58, 0.014);
    g.font = `800 ${s * 0.105}px Manrope, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const words = "NORTH POLE ✦ 24 DEC ✦ ";
    [...words].forEach((c, i) => {
      g.save();
      g.rotate((i / words.length) * TAU - 1.15);
      g.fillText(c, 0, -r * 0.765);
      g.restore();
    });
    PICTURES.tree(g, s * 0.36);
  } else {
    g.lineWidth = s * 0.035;
    g.beginPath();
    if (kind === "star" || kind === "bell") g.arc(0, 0, r * 0.93, 0, TAU);
    else g.roundRect(-r * 0.84, -r * 0.84, r * 1.68, r * 1.68, r * 0.24);
    g.stroke();
    PICTURES[kind](g, s * 0.62);
  }
  g.translate(-s * 0.6, -s * 0.6);
  wear(g, s * 1.2, s * 1.2, s * 0.8, 1.2);
  return q;
}

/** g draws in stage pixels (W x H); cards: { x, y, w, h, r }, the middle, size and corner of
    each; alive(): false once something else has the stage. */
export function postmarks({ g, W, H, cards, bands, alive, ms }) {
  const k = Math.min(devicePixelRatio || 1, 2),
    s = H * 0.17,
    kinds = ["noel", "star", "tree", "flake", "bell", "gift", "noel", "candle"],
    tones = [
      "#f4ecd6",
      "#d8bc83",
      "#8fc3a9",
      ...bands.map((b) => `color-mix(in srgb, ${b} 62%, #fff)`),
    ];
  const pictures = kinds.map((kind, i) =>
    postmark(
      kind,
      s * (kind === "noel" ? 1.25 : 0.82),
      k,
      tones[i % tones.length],
    ),
  );
  // Places clear of the cards and of each other.
  const marks = [];
  for (let tries = 0; tries < 500 && marks.length < 15; tries++) {
    const p = pictures[marks.length % pictures.length],
      r = p.w * 0.44,
      x = rnd(0.03, 0.97) * W,
      y = rnd(0.1, 0.95) * H;
    if (
      cards.some(
        (c) =>
          Math.abs(x - c.x) < c.w / 2 + r && Math.abs(y - c.y) < c.h / 2 + r,
      )
    )
      continue;
    if (marks.some((m) => Math.hypot(m.x - x, m.y - y) < (m.r + r) * 1.02))
      continue;
    marks.push({ p, x, y, r, a: rnd(-0.4, 0.4) });
  }
  // Those nearest the cards come first.
  const far = (m) =>
    Math.min(...cards.map((c) => Math.hypot(m.x - c.x, m.y - c.y)));
  marks.sort((a, b) => far(a) - far(b)).forEach((m, i) => (m.t0 = 30 + i * 68));

  const stamps = mixUp([
      postage("tree", H * 0.075, k, "#2f6f58"),
      postage("bell", H * 0.075, k, "#4a6c8c"),
      postage("star", H * 0.075, k, "#8a3f46"),
      postage("flake", H * 0.075, k, "#3b7560"),
      postage("gift", H * 0.075, k, "#6b5a7c"),
      ...bands.map((b) => postage("candle", H * 0.075, k, b)),
    ]),
    each = Math.round(36 / cards.length);
  const flying = cards.flatMap((c, j) =>
    Array.from({ length: each }, (_, i) => {
      const a = (i / each) * TAU + rnd(-0.2, 0.2);
      return {
        s: stamps[(i + j) % stamps.length],
        x: c.x + Math.cos(a) * c.w * 0.4,
        y: c.y + Math.sin(a) * c.h * 0.4,
        vx: Math.cos(a) * W * rnd(0.22, 0.62),
        vy: Math.sin(a) * H * rnd(0.3, 0.9) - H * rnd(0.35, 0.8),
        a: rnd(0, TAU),
        va: rnd(-3, 3),
        roll: rnd(3, 7),
        ph: rnd(0, TAU),
        size: rnd(0.7, 1.25),
        t0: rnd(0, 140),
      };
    }),
  );
  const t0 = performance.now();
  let last = t0;
  const step = (now) => {
    if (!alive()) return;
    const t = now - t0,
      dt = Math.min(50, now - last) / 1000;
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    const out = clamp((ms - t) / 420, 0, 1);
    for (const m of marks) {
      const f = (t - m.t0) / 100;
      if (f < 0) continue;
      const down = Math.min(1, f);
      // A ring of air as it lands.
      const q = (t - m.t0 - 100) / 260;
      if (q > 0 && q < 1) {
        g.globalAlpha = (1 - q) * 0.35;
        g.strokeStyle = "#fff6dd";
        g.lineWidth = H * 0.004 * (1 - q);
        g.beginPath();
        g.arc(m.x, m.y, m.r * (1.05 + 0.45 * easeOut(q)), 0, TAU);
        g.stroke();
      }
      g.save();
      g.globalAlpha = 0.86 * down * out;
      g.translate(m.x, m.y);
      g.rotate(m.a);
      const z = 1 + 0.9 * (1 - down ** 2);
      g.scale(z, z);
      put(g, m.p, 0, 0);
      g.restore();
    }
    g.globalAlpha = 1;
    // The stamps come from behind the cards, so the numbers stay clear.
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    for (const o of flying) {
      if (t < o.t0) continue;
      const drag = Math.exp(-1.7 * dt);
      o.vx *= drag;
      o.vy = o.vy * drag + H * 1.15 * dt;
      o.x += (o.vx + Math.sin(t / 210 + o.ph) * H * 0.06) * dt;
      o.y += o.vy * dt;
      const flip = Math.cos((t / 1000) * o.roll + o.ph);
      g.save();
      g.globalAlpha = out;
      g.translate(o.x, o.y);
      g.rotate(o.a + (t / 1000) * o.va);
      g.scale(o.size * (0.3 + 0.7 * Math.abs(flip)), o.size);
      put(g, o.s, 0, 0);
      g.restore();
    }
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
