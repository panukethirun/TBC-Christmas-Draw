// A ring of sparks that opens like a sorcerer's portal: a white-hot point becomes a comet
// that sweeps round and round, winding out into a ring; from the ring thousands of fine
// fibres of fire leave at a tangent, white-gold at the rim, orange, then a dull red.
// Drawn on a 2D canvas with additive light; shared by the single and group scenes and,
// for the ring round a result card, by sparkCard.js.

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);

const LEVELS = 16; // steps of heat a spark is drawn in, cold to white-hot
const RATE = 7.5; // sparks a ring 200 px in radius throws each ms; a larger one, more
const TURN = 350; // ms the comet takes round the ring as it opens
const CRUISE = 1100; // and once the ring is closed, as a brighter stretch running round

// Colour and opacity by heat. Light adds up, so single sparks stay orange and only where
// many lie over each other, at the rim, does the fire turn gold and then white.
const FIRE = [
  [0, 90, 14, 4, 0],
  [0.18, 170, 36, 8, 0.4],
  [0.42, 238, 84, 20, 0.62],
  [0.68, 255, 142, 46, 0.78],
  [0.88, 255, 200, 104, 0.9],
  [1, 255, 240, 200, 1],
];
function ramp(tint) {
  return Array.from({ length: LEVELS }, (_, l) => {
    const h = l / (LEVELS - 1),
      i = Math.max(
        1,
        FIRE.findIndex((s) => s[0] >= h),
      ),
      a = FIRE[i - 1],
      b = FIRE[i],
      k = (h - a[0]) / (b[0] - a[0]),
      [r, g, bl, al] = [1, 2, 3, 4].map((n) => a[n] + (b[n] - a[n]) * k);
    // A tinted spark is white-hot only at first, then burns in its own colour.
    return tint && h < 0.9
      ? `rgba(${tint},${al.toFixed(3)})`
      : `rgba(${r | 0},${g | 0},${bl | 0},${al.toFixed(3)})`;
  });
}
const ramps = new Map();
const rampOf = (tint) => {
  if (!ramps.has(tint)) ramps.set(tint, ramp(tint));
  return ramps.get(tint);
};

// A machine that cannot keep up gets fewer sparks rather than a slower ring.
let quality = 1;
const pace = (dt) => {
  quality = clamp(quality * (dt > 26 ? 0.97 : 1.004), 0.4, 1);
};

/**
 * The light a fire throws around itself: what is on the canvas, blurred and added back,
 * once close by and once far out. Call apply after everything burning is drawn.
 */
export function fireGlow() {
  const Q = 5; // drawn this many times smaller; nobody sees it in a blur
  let near, far;
  const small = (w, h) => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d");
    g.imageSmoothingQuality = "medium";
    return { cv, g };
  };
  return {
    /** R: the ring's radius in CSS pixels; I (0–1): how strong. */
    apply(g, R, I = 1) {
      const cv = g.canvas,
        w = Math.ceil(cv.width / Q),
        h = Math.ceil(cv.height / Q);
      if (!w || !h || I <= 0) return;
      if (near?.cv.width !== w || near.cv.height !== h) {
        near = small(w, h);
        far = small(w, h);
      }
      const px = (R * g.getTransform().a) / Q;
      const blur = (to, from, size, tint) => {
        to.g.globalCompositeOperation = "source-over";
        to.g.clearRect(0, 0, w, h);
        to.g.filter = `blur(${Math.max(0.5, size * px).toFixed(2)}px)`;
        to.g.drawImage(from, 0, 0, w, h);
        // Light that has come further through smoke is redder.
        to.g.filter = "none";
        to.g.globalCompositeOperation = "source-atop";
        to.g.fillStyle = tint;
        to.g.fillRect(0, 0, w, h);
      };
      blur(near, cv, 0.05, "rgba(255,140,48,.45)");
      blur(far, near.cv, 0.21, "rgba(255,80,16,.6)");
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.75 * I;
      g.drawImage(near.cv, 0, 0, cv.width, cv.height);
      g.globalAlpha = I;
      g.drawImage(far.cv, 0, 0, cv.width, cv.height);
      g.globalAlpha = 0.95 * I;
      g.drawImage(far.cv, 0, 0, cv.width, cv.height);
      g.restore();
    },
  };
}

/**
 * The fire of a ring, whatever its shape: the sparks in the air, and the comet that runs
 * round and lights them.
 */
export function ringFire() {
  const P = [],
    byHeat = Array.from({ length: LEVELS }, () => []);
  let acc = 0,
    head = 0.62; // where the comet is, in turns clockwise from the right-hand side

  /** Throws one spark. from: { x, y, tx, ty, ox, oy }, a point of the ring with its unit
      tangent and outward normal; S: the ring's scale in pixels. */
  const emit = (from, S, I, speed, tint) => {
    const kind = Math.random(),
      { x, y, tx, ty, ox, oy } = from;
    let sp, out, max, w, tail, heat, grav, off;
    if (kind < 0.26) {
      // The rim itself: short, hot, close to the ring.
      sp = rand(1.1, 2.3);
      out = rand(-0.03, 0.06);
      max = rand(70, 190);
      w = rand(0.0035, 0.0075);
      tail = 0.07;
      heat = rand(0.85, 1);
      grav = 0;
      off = rand(-0.012, 0.02);
    } else if (kind < 0.94) {
      // A fibre: long and thin, leaving at a tangent. Squared, so most stay near the rim.
      const far = Math.random() ** 1.7;
      sp = 1.1 + 2.3 * far + rand(0, 0.4);
      out = rand(0, 0.32);
      max = rand(240, 430) + 260 * far;
      w = rand(0.0022, 0.0052);
      tail = rand(0.07, 0.12);
      heat = rand(0.62, 0.95);
      grav = 0.35;
      off = rand(0, 0.025);
    } else {
      // A stray that breaks loose, tumbles out into the dark and falls.
      sp = rand(1.3, 2.7);
      out = rand(0.1, 0.75);
      max = rand(650, 1250);
      w = rand(0.003, 0.0065);
      tail = 0.03;
      heat = rand(0.7, 0.9);
      grav = 1.3;
      off = 0;
    }
    sp *= S * speed;
    P.push({
      x: x + ox * off * S,
      y: y + oy * off * S,
      vx: (tx + ox * out) * sp,
      vy: (ty + oy * out) * sp,
      life: 0,
      max,
      w: Math.max(0.7, w * S),
      tail,
      heat: heat * (0.55 + 0.45 * I),
      grav: grav * S,
      ramp: rampOf(tint),
    });
  };

  return {
    get size() {
      return P.length;
    },
    get head() {
      return head;
    },
    /**
     * Burns for dt ms. at(f) gives the point of the ring f turns round; S is its scale
     * now and size its full one, closed (0–1) how far the comet's tail has become a whole ring, rate and speed how
     * hard it throws, tint ("r,g,b") the colour of nearly half of the sparks.
     */
    burn(
      at,
      dt,
      { S, size = S, I = 1, closed = 1, rate = 1, speed = 1, tint = null },
    ) {
      head = (head + dt / (TURN + (CRUISE - TURN) * closed)) % 1;
      acc += dt * RATE * rate * clamp(size / 200, 0.65, 1.7) * quality;
      for (; acc > 1; acc--) {
        // Behind the comet the fire thins out; a closed ring burns all the way round.
        const lag =
          Math.random() < closed * 0.84
            ? Math.random()
            : Math.min(1, -Math.log(1 - Math.random()) * 0.2);
        emit(
          at((((head - lag) % 1) + 1) % 1),
          S,
          I,
          speed,
          tint && Math.random() < 0.45 ? tint : null,
        );
      }
    },
    /** Throws n sparks at once from all round the ring. */
    burst(at, n, S, speed, tint) {
      for (let i = 0; i < n * quality; i++)
        emit(at(Math.random()), S, 1, speed, i % 2 ? tint : null);
    },
    /** Embers turning inside the ring while it is still winding out. */
    dust(x, y, r, dt, amount) {
      for (let n = dt * amount * quality + Math.random(); n > 1; n--) {
        const a = rand(0, Math.PI * 2),
          d = r * Math.sqrt(Math.random()) * 0.95,
          sp = r * rand(1.2, 2.6);
        P.push({
          x: x + Math.cos(a) * d,
          y: y + Math.sin(a) * d,
          vx: -Math.sin(a) * sp,
          vy: Math.cos(a) * sp,
          life: 0,
          max: rand(140, 340),
          w: Math.max(0.7, r * rand(0.006, 0.014)),
          tail: 0.03,
          heat: rand(0.3, 0.6),
          grav: 0,
          ramp: rampOf(null),
        });
      }
    },
    /** Moves every spark on by dt ms and, given a context, draws it. */
    step(g, dt) {
      const s = dt / 1000,
        drag = Math.exp(-1.9 * s);
      for (let j = P.length - 1; j >= 0; j--) {
        const q = P[j];
        q.life += dt;
        if (q.life > q.max) {
          P[j] = P[P.length - 1];
          P.pop();
          continue;
        }
        q.vx *= drag;
        q.vy = q.vy * drag + q.grav * s;
        q.x += q.vx * s;
        q.y += q.vy * s;
        if (!g) continue;
        const h = q.heat * (1 - (q.life / q.max) ** 1.5);
        byHeat[Math.round(h * (LEVELS - 1))].push(q);
      }
      if (!g) return;
      pace(dt);
      g.lineCap = "butt";
      // Coldest first, so the colour changes only a few times however many sparks fly.
      byHeat.forEach((list, level) => {
        let colors = null;
        for (const q of level ? list : []) {
          if (q.ramp !== colors) g.strokeStyle = (colors = q.ramp)[level];
          // The streak grows out of the ring: never longer than the way it has come.
          const t = Math.min(q.tail, q.life / 1000);
          g.lineWidth = q.w;
          g.beginPath();
          g.moveTo(q.x - q.vx * t, q.y - q.vy * t);
          g.lineTo(q.x, q.y);
          g.stroke();
        }
        list.length = 0;
      });
    },
  };
}

/**
 * A portal centred at (x, y), R pixels across its radius, opening at `at` ms over
 * `dur` ms. `density` scales how many sparks it throws (1 for one big ring). Once every
 * ring of a frame is drawn, fireGlow lights the air round them.
 */
export function sparkPortal({ x, y, R, at, dur, density = 1 }) {
  const fire = ringFire();
  const open = (t) => clamp((t - at) / dur, 0, 1);
  const radius = (t) =>
    t < at ? 0 : R * (0.035 + 0.965 * (1 - (1 - open(t)) ** 2.1));
  return {
    /** The ring's radius at time t (0 before it opens). */
    radius,
    /** How dark it is inside at time t (0–1): full of embers until it has wound out. */
    dark: (t) => smooth(clamp((radius(t) / R - 0.62) / 0.36, 0, 1)),
    /** Advances and draws the portal at scene time t, dt ms after the last frame. */
    step(g, t, dt) {
      const r = radius(t);
      if (r > 0) {
        const p = open(t),
          k = r / R,
          I = clamp((t - at) / (dur * 0.12), 0, 1),
          closed = smooth(clamp((p - 0.5) / 0.5, 0, 1));
        fire.burn(
          (f) => {
            const a = f * Math.PI * 2,
              ox = Math.cos(a),
              oy = Math.sin(a);
            return { x: x + ox * r, y: y + oy * r, tx: -oy, ty: ox, ox, oy };
          },
          dt,
          {
            S: R * (0.2 + 0.8 * k),
            size: R,
            I,
            closed,
            // Hottest while it winds out: all of the fire is in the comet and its tail.
            rate: density * (0.55 + 0.45 * k + 0.5 * Math.sin(Math.PI * p)),
          },
        );
        if (p < 0.72) fire.dust(x, y, r, dt, 2.6 * density * (1 - p / 0.72));
        // The rim under the sparks: brightest at the comet, fading round behind it.
        const rim = g.createConicGradient(fire.head * Math.PI * 2, x, y),
          low = closed * 0.5;
        rim.addColorStop(0, `rgba(255,196,110,${low * I})`);
        rim.addColorStop(0.35, `rgba(255,176,84,${low * I})`);
        rim.addColorStop(0.985, `rgba(255,232,180,${0.85 * I})`);
        rim.addColorStop(1, `rgba(255,196,110,${low * I})`);
        g.strokeStyle = rim;
        g.lineWidth = Math.max(1, R * 0.01);
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.stroke();
        if (p < 0.4) {
          // The point of light it all starts from.
          const s = R * 0.34,
            a = (1 - p / 0.4) ** 1.5 * I,
            spot = g.createRadialGradient(x, y, 0, x, y, s);
          spot.addColorStop(0, `rgba(255,248,226,${a})`);
          spot.addColorStop(0.2, `rgba(255,232,180,${0.9 * a})`);
          spot.addColorStop(0.42, `rgba(255,170,80,${0.3 * a})`);
          spot.addColorStop(1, "rgba(255,120,30,0)");
          g.fillStyle = spot;
          g.fillRect(x - s, y - s, 2 * s, 2 * s);
        }
      }
      fire.step(g, dt);
    },
  };
}
