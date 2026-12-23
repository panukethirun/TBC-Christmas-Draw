// Cuckoo clocks for 2 to 5 numbers. A carved clock to each hangs on the stage; the hands race
// round to twelve, and one clock after another strikes: the little door flies open, the bird
// comes out and calls, and a cloth sign with the number drops down the front of the house.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  DIAL,
  DOOR,
  drawBird,
  FOOT,
  HOUSES,
  paintCone,
  paintHand,
  paintHouse,
  paintLeaf,
  paintPendulum,
  paintRod,
  paintSign,
  SIGN,
} from "./cuckooArt.js";
import {
  CREAM,
  easeBack,
  layer,
  lerp,
  number,
  play,
  putAt,
  smooth,
  span,
} from "./kit.js";

const WIDE = 2.34, // a clock's place, in u
  TALL = 3.0,
  OPEN = 130, // the door is open
  OUT = 300, // the bird is out
  FALL = 420; // the sign is down

export async function scene(c) {
  const { W, H, D, n, texts, len } = c;
  const { root, k, live } = layer(c);
  const pace = Math.min(1, D / 5000),
    u = Math.min((W * 0.97) / (n * WIDE), (H * 0.95) / TALL),
    // When the last sign is down they all call once more, together.
    all = D * 0.915,
    // Where there is room above and below they hang by turns higher and lower.
    step = n > 2 ? Math.min((H * 0.95 - TALL * u) / 2, u * 0.34) : 0,
    size = u * 0.87 * Math.min(1, 3 / len);
  const back = live(),
    g = back.g,
    houses = mixUp([...HOUSES]),
    strikes = mixUp(n > 2 ? c.seq(0.34, 0.8) : c.seq(0.44, 0.74)),
    rod = paintRod(u, k),
    pendulum = paintPendulum(u, k),
    cone = paintCone(u, k),
    hour = paintHand(u, k, 0.22),
    minute = paintHand(u, k, 0.33);

  const clocks = texts.map((text, i) => {
    const x = W / 2 + (i - (n - 1) / 2) * WIDE * u,
      y = H / 2 + 0.03 * u + (i % 2 ? step : -step),
      cy = y + (SIGN.y + SIGN.h / 2) * u,
      num = number(
        c,
        root,
        x,
        cy,
        size,
        `color:${CREAM};text-shadow:0 .03em .07em #0009;padding:0;opacity:0`,
      );
    num.textContent = text;
    num.rv = { left: 0 };
    c.final(i, num, { reveal: "cuckoo" });
    return {
      x,
      y,
      cy,
      num,
      house: paintHouse(u, k, houses[i]),
      leaf: paintLeaf(u, k, houses[i]),
      sign: paintSign(u, k, houses[i]),
      wine: i % 2 === 1,
      come: i * 80 * pace,
      hit: strikes[i],
      ph: rnd(0, TAU),
      turns: Math.round(rnd(4, 7)),
      face: i < n / 2 ? 1 : -1,
      struck: false,
      low: [rnd(0.42, 0.52), rnd(0.2, 0.3)],
    };
  });
  const front = live(),
    f = front.g,
    bits = flying(f, H);

  await play({ D, root, wait: c.wait }, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    for (const o of clocks) {
      const q = span(t, o.come, o.come + 520 * pace);
      if (!q) continue;
      const since = t - o.hit,
        left = o.num.rv.left ? performance.now() - o.num.rv.left : -1;
      if (since > 0 && !o.struck) {
        o.struck = true;
        // The snow jumps off the roof.
        for (let i = 0; i < 26; i++) {
          const m = i % 2 ? 1 : -1,
            v = rnd(0, 1);
          bits.add({
            k: i % 3 ? "puff" : "flake",
            x: o.x + m * v * 1.05 * u,
            y: o.y + (-1.36 + v * 0.86) * u,
            vx: m * rnd(0.2, 1.7) * u,
            vy: -rnd(0.3, 1.9) * u,
            fall: u * 3.4,
            va: rnd(-3, 3),
            s: u * (i % 3 ? rnd(0.08, 0.2) : rnd(0.02, 0.04)),
            life: rnd(420, 900),
          });
        }
      }
      // It comes down on its nail and swings to rest; it trembles before it strikes.
      const y = o.y - (1 - easeBack(q)) * (o.y + 1.6 * u),
        rest = t - o.come - 300 * pace,
        tremble =
          smooth(span(t, o.hit - 420 * pace, o.hit)) * (since < 0 ? 1 : 0),
        a =
          (rest > 0 ? 0.05 * Math.exp(-rest / 330) * Math.sin(rest / 90) : 0) +
          tremble * 0.014 * Math.sin(t / 13) +
          (since > 0
            ? 0.022 * Math.exp(-since / 170) * Math.sin(since / 24)
            : 0);
      const at = (dx, dy, fn) => {
        g.save();
        g.translate(dx * u, dy * u);
        fn();
        g.restore();
      };
      g.save();
      g.translate(o.x, y - 1.3 * u);
      g.rotate(a);
      g.translate(0, 1.3 * u);
      // Below the house: chains, weights, the pendulum.
      for (const m of [0, 1]) {
        // One weight sinks and the other is drawn up as the clock runs.
        const l = o.low[m] + (m ? 1 : -1) * 0.1 * smooth(span(t, 400, o.hit)),
          dx = m ? 0.42 : -0.42;
        g.save();
        g.strokeStyle = "#a98d55";
        g.lineWidth = 0.022 * u;
        g.setLineDash([0.03 * u, 0.016 * u]);
        g.beginPath();
        g.moveTo(dx * u, FOOT * u);
        g.lineTo(dx * u, (FOOT + l) * u);
        g.stroke();
        g.restore();
        putAt(g, cone, dx * u, (FOOT + l) * u, {
          a: 0.03 * Math.sin(t / 210 + m),
        });
      }
      putAt(g, pendulum, 0, (FOOT - 0.02) * u, {
        a: 0.36 * Math.sin(t / 150 + o.ph),
      });
      put(g, o.house, 0, 0);

      // The hands: faster and faster, to stop dead at twelve.
      const run = span(t, o.come + 150 * pace, o.hit),
        m = -(1 - run ** 1.7) * o.turns * TAU;
      at(DIAL.x, DIAL.y, () => {
        const jar =
          since > 0 ? 0.09 * Math.exp(-since / 90) * Math.sin(since / 20) : 0;
        putAt(g, hour, 0, 0, { a: m / 12 + jar });
        putAt(g, minute, 0, 0, { a: m + jar });
      });

      // The door and the bird.
      const shut = left < 0 ? 0 : span(left, 260, 420),
        door = Math.min(easeOut(span(since, 0, OPEN * pace)), 1 - shut),
        out =
          (since < OPEN * 0.5
            ? 0
            : easeBack(span(since, OPEN * 0.5 * pace, OUT * pace))) *
          (left < 0 ? 1 : 1 - span(left, 0, 60));
      if (door > 0 && left < 0) {
        at(DOOR.x, DOOR.y, () => {
          g.beginPath();
          g.rect(-2 * u, -2 * u, 4 * u, 2.06 * u);
          g.clip();
          if (out > 0) {
            // Two calls: it bows, opens its beak and lifts its wings.
            const call = Math.max(
              0,
              Math.sin(span(since, OUT * pace, (OUT + 230) * pace) * Math.PI),
              Math.sin(
                span(since, (OUT + 290) * pace, (OUT + 540) * pace) * Math.PI,
              ),
              Math.sin(span(t, all, all + 260 * pace) * Math.PI),
            );
            const z = lerp(0.35, 1.12, out);
            g.translate(0, (0.05 + (1 - out) * 0.1) * u);
            g.scale(o.face * z * u, z * u);
            g.rotate(call * 0.24 + 0.02 * Math.sin(t / 170));
            drawBird(g, -0.15 + call * 1.05, call, o.wine);
          }
        });
      }
      for (const s of [-1, 1]) {
        // Open, a leaf stands out to its side, foreshortened.
        const z = Math.cos(door * 2.5);
        g.save();
        g.translate(s * -0.2 * u, DOOR.y * u);
        g.scale(s * z, 1 + 0.07 * Math.sin(door * Math.PI));
        put(g, o.leaf, 0, 0);
        g.restore();
      }

      // The sign drops, jerks at its end, and is rolled up again when the number has gone.
      const v = span(since, OPEN * 0.6 * pace, (OPEN * 0.6 + FALL) * pace),
        fallen =
          v < 0.62
            ? (v / 0.62) ** 2
            : 1 - 0.09 * Math.sin(((v - 0.62) / 0.38) * Math.PI) * (1 - v),
        down = left < 0 ? fallen : 1 - easeInOut(span(left, 60, 420)),
        h = down * SIGN.h,
        sway =
          since > 0 ? 0.02 * Math.exp(-since / 420) * Math.sin(since / 75) : 0;
      if (since > 0) {
        at(0, SIGN.y, () => {
          g.rotate(sway);
          if (h > 0.01) {
            g.save();
            g.beginPath();
            g.rect(-1.2 * u, 0, 2.4 * u, h * u);
            g.clip();
            g.shadowColor = "rgba(0,0,0,.5)";
            g.shadowBlur = 0.08 * u * k;
            put(g, o.sign, 0, 0);
            g.restore();
          }
          // What is still rolled up makes the lower rod thick.
          putAt(g, rod, 0, h * u, { sy: 1 + (1 - down) * 1.1 });
          put(g, rod, 0, 0);
        });
      } else {
        at(0, SIGN.y, () => putAt(g, rod, 0, 0, { sy: 2.1 }));
      }
      g.restore();
      if (left < 0) {
        o.num.style.opacity = since > 0 && h > 0.05 ? 1 : 0;
        // It shows as far as the cloth is down.
        const box = o.num.offsetHeight,
          edge = (h * u - (SIGN.h * u - box) / 2) / box;
        o.num.style.clipPath =
          down > 0.97 && v === 1
            ? "none"
            : `inset(-20% -20% ${clamp(1 - edge, 0, 1) * 100}% -20%)`;
        o.num.style.transform = `rotate(${a + sway}rad)`;
      }
      // The call, in rings from the beak.
      if (since > OUT * pace && left < 0)
        for (const t0 of [
          o.hit + OUT * pace,
          o.hit + (OUT + 290) * pace,
          all + 30 * pace,
        ]) {
          const w = span(t, t0, t0 + 330 * pace);
          if (!w || w === 1) continue;
          f.save();
          f.lineCap = "round";
          f.strokeStyle = CREAM;
          for (let i = 0; i < 3; i++) {
            const r = (0.12 + i * 0.09 + w * 0.2) * u;
            f.globalAlpha = 0.75 * (1 - w) * (1 - i * 0.2);
            f.lineWidth = 0.026 * u;
            f.beginPath();
            f.arc(
              o.x + o.face * 0.42 * u,
              o.y + (DOOR.y - 0.42) * u,
              r,
              o.face > 0 ? -0.6 : Math.PI - 0.6,
              o.face > 0 ? 0.6 : Math.PI + 0.6,
            );
            f.stroke();
          }
          f.restore();
        }
    }
    bits.step(dt);
  });
}
