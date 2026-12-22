// A ring of sparks that opens like a portal: a small circle of fire grows to full
// size while countless short streaks race round it, fly off at a tangent and fall.
// Drawn on a 2D canvas with additive light; shared by the single and group scenes.

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * The sparks a ring of fire throws: short streaks racing along the ring, some flying
 * off at a tangent and falling. Shared by the round portal and the ring round a card.
 */
export function sparkStreaks() {
  const P = [];
  return {
    get size() {
      return P.length;
    },
    /** Throws one spark from (x, y) along the unit tangent (tx, ty), pushed out along
        the unit normal (ox, oy). R sets the scale, I (0–1) the heat, pace the speed;
        tint ("r,g,b") replaces the fire's own colours. */
    emit({ x, y, tx, ty, ox, oy, R, I, pace = 1, tint = null }) {
      const jit = (Math.random() + Math.random() - 1) * R * 0.05,
        fly = Math.random() < 0.14,
        sp = R * pace * (fly ? rand(1.4, 2.4) : rand(1.8, 3.4)),
        out = fly ? rand(0.25, 0.7) : rand(-0.12, 0.3);
      P.push({
        x: x + ox * jit,
        y: y + oy * jit,
        vx: (tx + ox * out) * sp,
        vy: (ty + oy * out) * sp,
        life: 0,
        max: fly ? rand(520, 950) : rand(120, 360),
        w: R * (fly ? rand(0.006, 0.01) : rand(0.006, 0.013)) * (0.7 + 0.3 * I),
        grav: fly ? R * 1.5 : R * 0.25,
        tint,
      });
    },
    /** Moves every spark on by dt ms and, given a context, draws it. */
    step(g, dt) {
      const s = dt / 1000;
      if (g) g.lineCap = "round";
      for (let j = P.length - 1; j >= 0; j--) {
        const q = P[j];
        q.life += dt;
        if (q.life > q.max) {
          P.splice(j, 1);
          continue;
        }
        const k = 1 - q.life / q.max;
        q.vx *= 1 - 1.6 * s;
        q.vy = q.vy * (1 - 1.6 * s) + q.grav * s;
        q.x += q.vx * s;
        q.y += q.vy * s;
        if (!g) continue;
        // White-hot when thrown, through gold and orange to a dull red as it dies.
        g.strokeStyle =
          k > 0.66
            ? `rgba(255,246,214,${k})`
            : q.tint
              ? `rgba(${q.tint},${Math.min(1, k * 1.5)})`
              : k > 0.33
                ? `rgba(255,${(150 + 140 * k) | 0},${(40 + 120 * k) | 0},${k * 1.1})`
                : `rgba(230,${(70 + 120 * k) | 0},20,${k * 1.4})`;
        g.lineWidth = q.w * (0.5 + k);
        g.beginPath();
        g.moveTo(q.x - q.vx * 0.055, q.y - q.vy * 0.055);
        g.lineTo(q.x, q.y);
        g.stroke();
      }
    },
  };
}

/**
 * A portal centred at (x, y), R pixels across its radius, opening at `at` ms over
 * `dur` ms. `density` scales how many sparks it throws (1 for one big ring).
 */
export function sparkPortal({ x, y, R, at, dur, density = 1 }) {
  const sparks = sparkStreaks();
  let acc = 0;
  const radius = (t) =>
    t < at ? 0 : R * (0.05 + 0.95 * easeOut(clamp((t - at) / dur, 0, 1)));
  const emit = (r, I) => {
    // Clockwise along the ring, with a little push outward.
    const a = rand(0, Math.PI * 2),
      ox = Math.cos(a),
      oy = Math.sin(a);
    sparks.emit({
      x: x + ox * r,
      y: y + oy * r,
      tx: -oy,
      ty: ox,
      ox,
      oy,
      R,
      I,
    });
  };
  return {
    /** The ring's radius at time t (0 before it opens). */
    radius,
    /** Advances and draws the portal at scene time t, dt ms after the last frame. */
    step(g, t, dt) {
      const r = radius(t);
      if (r > 0) {
        const I = clamp((t - at) / (dur * 0.35), 0, 1);
        // Warm glow either side of the ring, and a bright rim.
        const gr = g.createRadialGradient(x, y, r * 0.72, x, y, r * 1.34);
        gr.addColorStop(0, "rgba(255,150,40,0)");
        gr.addColorStop(0.34, `rgba(255,176,70,${0.42 * I})`);
        gr.addColorStop(0.5, `rgba(255,120,30,${0.22 * I})`);
        gr.addColorStop(1, "rgba(255,90,20,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, r * 1.34, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = R * 0.05;
        g.strokeStyle = `rgba(255,170,70,${0.35 * I})`;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = R * 0.016;
        g.strokeStyle = `rgba(255,240,200,${0.75 * I})`;
        g.stroke();
        acc += dt * 2.2 * density * (0.35 + 0.65 * I) * (r / R);
        while (acc > 1) {
          acc--;
          emit(r, I);
        }
      }
      sparks.step(g, dt);
    },
  };
}
