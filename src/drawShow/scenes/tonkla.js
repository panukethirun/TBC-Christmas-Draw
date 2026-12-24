// Tonkla draws the number: he walks in along the foot of the stage with a crayon as long as
// himself in his fist, turns to the stage and writes it figure by figure, jumping whenever the
// top is out of reach. The stage is his sheet of paper; what he drew on it before comes up round
// him. When the last figure is done he throws the crayon away, spins round in the air and
// cheers. His poses are in tonklaMoves.js and tonklaWalk.js, what follows in tonklaReveal.js.
import { clamp, easeInOut, easeOut, rnd, TAU } from "../paintKit.js";
import { along, strokesOf } from "../sparkWrite.js";
import {
  groundShadow,
  layer,
  lerp,
  number,
  pic,
  play,
  putAt,
  smooth,
  span,
} from "./kit.js";
import {
  crayon,
  DOODLES,
  drawSticker,
  turntable,
  typed,
} from "./tonklaPuppet.js";
import { dancer, writer } from "./tonklaMoves.js";
import { walker } from "./tonklaWalk.js";

const WAX = "#fff3d8";
const TILT = 0.12; // how much the crayon points up as he carries it
const CROUCH = 80, // ms he bends his knees before a jump
  LAND = 90; // and after it

/** Wax on rough paper: takes little bits out of what is painted. */
export function rough(g, x, y, w, h, s, n) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const X = rnd(x, x + w),
      Y = rnd(y, y + h),
      l = rnd(0.4, 3) * s;
    g.strokeStyle = `rgba(0,0,0,${rnd(0.12, 0.6)})`;
    g.lineWidth = rnd(0.25, 0.8) * s;
    g.beginPath();
    g.moveTo(X, Y);
    g.lineTo(X + l * 0.6, Y - l);
    g.stroke();
  }
  g.restore();
}

export async function scene(c) {
  const { W, H, D, text } = c;
  // On the first draw of the day the type is not there yet, and the figures are traced from it.
  const font = "800 90px Manrope";
  if (!document.fonts.check(font, text))
    await Promise.race([document.fonts.load(font, text), c.wait(250)]);
  const { root, k, live } = layer(c);
  const CX = W / 2,
    F = Math.min(c.fit(W * 0.62), H * 0.42),
    CY = H * 0.322,
    GROUND = H * 0.955,
    TALL = H * 0.48;
  const back = live(),
    num = number(
      c,
      root,
      CX,
      CY,
      F,
      `padding:0;line-height:1.1;letter-spacing:0;color:${WAX};text-shadow:0 .02em .06em #03140e99;opacity:0`,
    ),
    front = live();
  c.final(num);
  const rv = (num.rv = { go: false });

  // The number in wax, uncovered along the strokes of the hand that writes it.
  const box = root.getBoundingClientRect(),
    lines = strokesOf(num, text, F, box),
    nw = F * (0.72 * text.length + 0.5),
    nh = F * 1.3,
    wax = pic(nw, nh, nw / 2, nh / 2, k, (g) => {
      g.fillStyle = WAX;
      typed(g, num, text, F, box, CX, CY);
      rough(g, -nw / 2, -nh / 2, nw, nh, F * 0.012, 2600);
    }),
    shown = pic(nw, nh, nw / 2, nh / 2, k, () => {});
  const n = lines.length,
    HERE = D * 0.25, // he has walked in
    IN = D * 0.345,
    OUT = D * 0.865,
    each = (OUT - IN) / n,
    turns = lines.map((l, i) => ({
      l,
      a: IN + each * i,
      b: IN + each * (i + 0.8),
    }));
  let raised; // where its point was when he stopped walking
  /** Where the point of the crayon should be, and whether it writes. */
  const penAt = (t) => {
    for (let i = 0; i < n; i++) {
      const { l, a, b } = turns[i];
      if (t < a) {
        const to = along(l, 0),
          from = i ? along(turns[i - 1].l, 1) : (raised ?? to),
          q = easeInOut(span(t, i ? turns[i - 1].b : HERE, a));
        return {
          x: lerp(from.x, to.x, q),
          y: lerp(from.y, to.y, q) - Math.sin(Math.PI * q) * H * 0.03,
          on: false,
        };
      }
      if (t < b) {
        const q = span(t, a, b),
          p = along(l, lerp(q, smooth(q), 0.6));
        return { x: p.x, y: p.y, on: !p.dark };
      }
    }
    return { ...along(lines[n - 1], 1), on: false };
  };

  const him = writer(TALL, k),
    happy = dancer(TALL, k),
    round = turntable(TALL, k),
    walk = walker(TALL, k, ["carry"]),
    u = him.u,
    LONG = H * 0.27,
    stick = crayon(LONG * 1.32, H * 0.052, k, [WAX, "#dccba2", "#3b7159"]),
    shade = groundShadow(TALL * 0.3, TALL * 0.055, k, 0.55);
  // What he drew before, in thin wax lines at both sides.
  const side = Math.min(W * 0.5, H * 1.05),
    sketches = [
      ["tree", -0.84, 0.62, 0.27],
      ["star", -0.7, 0.2, 0.13],
      ["gift", -0.62, 0.79, 0.14],
      ["snowman", 0.8, 0.66, 0.27],
      ["bell", 0.68, 0.22, 0.14],
      ["heart", 0.6, 0.8, 0.12],
      ["flake", -0.92, 0.3, 0.09],
      ["star", 0.91, 0.32, 0.09],
    ].map(([name, x, y, s], i) => ({
      line: new Path2D(DOODLES[name].line),
      x: CX + x * side,
      y: y * H,
      s: s * H,
      at: D * (0.04 + i * 0.075),
      a: rnd(-0.08, 0.08),
    }));

  // Whole steps from outside the picture to where he turns on his front foot.
  const STOP = penAt(IN).x - H * 0.17,
    ARRIVE = STOP - 40 * u,
    FROM =
      ARRIVE -
      walk.step * Math.max(2, Math.ceil((ARRIVE + TALL * 0.3) / walk.step)),
    [SX, SY] = him.shoulder("level"),
    FAR = (LONG + him.reach(-1.3)) * 0.965;
  /** How far he has to leave the ground to write there. */
  const needs = (pen, x) => {
    const dx = clamp(pen.x - x - SX, -FAR * 0.8, FAR * 0.8);
    return Math.max(0, GROUND + SY - pen.y - Math.sqrt(FAR * FAR - dx * dx));
  };
  const leaps = turns.map(({ l, a }) => {
    const p = along(l, 0),
      high = needs(p, p.x - H * 0.17);
    return { a, high: high > H * 0.018 ? high : 0 };
  });
  let x = FROM,
    lift = 0,
    walked = 0,
    gone = 0,
    crumbs = [],
    thrown = null,
    fist = null,
    pose = "level",
    arm = 0.6,
    landing = 0;
  const DOWN = D * 0.955;
  await play(
    c,
    (t, dt, sec) => {
      back.begin(t, dt);
      front.begin(t, dt);
      const g = back.g,
        f = front.g;
      if (rv.go) gone += dt;

      g.lineCap = g.lineJoin = "round";
      for (const s of sketches) {
        const q = span(t, s.at, s.at + D * 0.22);
        if (!q) continue;
        g.save();
        g.translate(s.x, s.y);
        // Redrawn eight times a second, as in a drawn film.
        g.rotate(s.a + Math.sin(Math.floor(t / 125) * 2.4 + s.x) * 0.022);
        g.scale(s.s / 100, s.s / 100);
        g.strokeStyle = WAX;
        g.globalAlpha = 0.5 * (1 - span(gone, 100, 500));
        g.lineWidth = 2.6;
        g.setLineDash([420 * q, 2000]);
        g.stroke(s.line);
        g.restore();
      }

      // The number, as far as it is written.
      const whole = span(t, D * 0.88, D * 0.94),
        pop = 1 + 0.045 * Math.sin(Math.PI * span(t, DOWN, DOWN + 150));
      if (!rv.go) {
        if (whole < 1) {
          const m = shown.g;
          m.save();
          m.globalCompositeOperation = "source-over";
          m.clearRect(-nw / 2 - 2, -nh / 2 - 2, nw + 4, nh + 4);
          m.lineCap = m.lineJoin = "round";
          m.lineWidth = F * 0.23;
          m.translate(-CX, -CY);
          for (const { l, a, b } of turns) {
            const q = span(t, a, b);
            if (!q) continue;
            const e = along(l, lerp(q, smooth(q), 0.6));
            m.beginPath();
            l.pts.forEach(([px, py, up], j) => {
              if (j >= e.j) return;
              if (up || !j) m.moveTo(px, py);
              else m.lineTo(px, py);
            });
            if (!e.dark) m.lineTo(e.x, e.y);
            m.stroke();
          }
          m.restore();
          m.globalCompositeOperation = "source-in";
          put0(m, wax);
          putAt(g, shown, CX, CY, { o: 1 });
        }
        num.style.opacity = whole;
        num.style.transform = `scale(${pop})`;
      }

      /* ----- Tonkla ----- */
      const done = t >= OUT;
      /** The crayon from his hand towards a point; gives back where its own point is. */
      const hold = (g, [hx, hy], dir, long = LONG) => {
        const px = hx + Math.cos(dir) * long,
          py = hy + Math.sin(dir) * long;
        drawSticker(g, stick, px, py, {
          a: dir - Math.PI / 2,
          sx: 1,
          sy: long / LONG,
        });
        raised = { x: px, y: py };
        return dir;
      };
      if (t < HERE) {
        // In from the left, an even walk that slows down on the last step.
        const q = t / HERE;
        x = lerp(
          FROM,
          ARRIVE,
          q < 0.8
            ? q * 1.1
            : 0.88 + 0.12 * Math.sin(((q - 0.8) / 0.2) * (Math.PI / 2)),
        );
        walked = x - FROM;
        const to = walk.fist(walked);
        fist ??= to;
        fist = fist.map((v, i) => lerp(v, to[i], 1 - Math.exp(-dt / 60)));
        putAt(f, shade, x, GROUND, { sx: 1.1 });
        hold(f, [x + fist[0], GROUND + fist[1]], -Math.atan(TILT));
        walk.draw(f, x, GROUND, { gone: walked });
      } else if (t < HERE + (IN - HERE) * 0.62) {
        // He turns to us on his front foot, and the crayon goes up.
        const q = span(t, HERE, HERE + (IN - HERE) * 0.62),
          first = along(lines[0], 0);
        x = STOP;
        walked = 0;
        putAt(f, shade, x - (1 - q) * 20 * u, GROUND, {});
        him.turning(f, x, GROUND, Math.min(3, Math.floor(q * 4)), (g, h) => {
          const up = Math.atan2(first.y - h[1], first.x - h[0]);
          hold(g, h, lerp(-Math.atan(TILT), up, easeInOut(q) * 0.75));
        });
        arm = 0.6;
      } else if (!done) {
        const pen = penAt(t),
          was = x;
        if (t > IN) x = lerp(x, pen.x - H * 0.17, 1 - Math.exp(-dt / 75));
        const v = (x - was) / Math.max(dt, 1) / H;
        walked += Math.abs(x - was);

        /* down in the knees before the jump, up, and down again */
        const leap = leaps.find(
            (l) => l.high && t < l.a && t > l.a - 75 - CROUCH,
          ),
          bends = leap && t < leap.a - 75,
          low = lift,
          to = bends ? 0 : leap ? leap.high : needs(pen, x);
        lift = lerp(lift, to, 1 - Math.exp(-dt / (leap ? 30 : 38)));
        const flying = lift > H * 0.012,
          rises = lift > low;
        const able = (p) => {
          const [ax, ay] = him.shoulder(p);
          return (
            Math.hypot(pen.x - x - ax, pen.y - GROUND - ay) <
            LONG + him.reach(-1.3)
          );
        };
        if (flying) {
          pose =
            leap && lift < leap.high * 0.55
              ? "push"
              : !rises && lift < H * 0.03
                ? "air"
                : lift > H * 0.05
                  ? "top"
                  : "air";
          landing = LAND;
        } else {
          landing -= dt;
          if (bends) pose = "crouch";
          else if (landing > 0 && able("land")) pose = "land";
          else {
            landing = 0;
            if (Math.abs(v) > 0.0003)
              pose =
                (walked / (walk.step * 0.45)) % 1 < 0.5 ? "stride" : "close";
            // He looks where he writes; not to and fro at the edge between two.
            else if (arm < (pose === "high" ? -0.92 : -1.06)) pose = "high";
            else if (arm < (pose === "level" ? -0.5 : -0.36)) pose = "up";
            else pose = "level";
          }
        }
        // In the air he hangs from his shoulder, on the ground he stands on his feet.
        const [ax, ay] = him.shoulder(pose),
          X = flying ? x + SX - ax : x,
          Y = flying ? GROUND + SY - lift - ay : GROUND,
          air = clamp(lift / (H * 0.05), 0, 1),
          aim = him.aim(pen.x - X - ax, pen.y - Y - ay, LONG);
        arm = pen.on ? aim : lerp(arm, aim, 1 - Math.exp(-dt / 28));
        putAt(f, shade, x, GROUND, {
          sx: 1 - air * 0.4,
          o: 1 - air * 0.5,
        });
        let dir = 0;
        him.draw(f, X, Y, { pose, arm }, (g, h) => {
          dir = hold(
            g,
            h,
            Math.atan2(pen.y - h[1], pen.x - h[0]),
            clamp(
              Math.hypot(pen.x - h[0], pen.y - h[1]),
              LONG * 0.85,
              LONG * 1.2,
            ),
          );
        });
        if (pen.on && Math.random() < dt / 22)
          crumbs.push({
            x: pen.x + rnd(-1, 1) * F * 0.07,
            y: pen.y,
            vx: rnd(-0.12, 0.12) * H,
            vy: rnd(-0.15, 0.1) * H,
            r: rnd(0.0016, 0.0042) * H,
          });
        thrown = { ...raised, a: dir - Math.PI / 2, vy: -H * 1.1 };
      } else {
        // The crayon goes up and over; he spins, lands and cheers.
        thrown.vy += H * 3.4 * sec;
        thrown.x += W * 0.34 * sec;
        thrown.y += thrown.vy * sec;
        thrown.a += 9 * sec;
        const away = gone / 1000,
          drop = away * away * H * 5.5 - away * H * 0.35;
        const q = span(t, OUT, DOWN),
          hop = Math.sin(Math.PI * q),
          base = GROUND - lift * (1 - q);
        x = lerp(x, CX, 1 - Math.exp(-dt / 160));
        putAt(f, shade, x, GROUND, {
          sx: 1 - hop * 0.4,
          o: 1 - hop * 0.5 - span(gone, 100, 400),
        });
        if (thrown.y < H * 1.4)
          drawSticker(f, stick, thrown.x, thrown.y, { a: thrown.a });
        if (q < 1)
          round.draw(f, x, base - hop * H * 0.06, 0.125 + easeOut(q) * 0.875);
        else {
          // Down in the knees, and up with one arm in the air.
          const since = t - DOWN;
          happy.draw(
            f,
            x,
            base + drop,
            since < 110 ? 0.05 : 0.2 + Math.min(since - 110, 1500) / 900,
          );
          // Three short lines of joy, as beside his head in the drawings.
          const j = span(since, 20, 170);
          f.save();
          f.lineCap = "round";
          f.strokeStyle = WAX;
          f.lineWidth = H * 0.0075;
          f.globalAlpha = 1 - span(gone, 0, 200);
          for (const m of [-1, 1])
            for (let i = 0; i < 3; i++) {
              const a = -Math.PI / 2 + m * (0.62 + i * 0.27),
                r0 = TALL * (0.44 + 0.05 * j),
                r1 = r0 + TALL * 0.1 * j,
                X = x,
                Y = base + drop - TALL * 0.7;
              f.beginPath();
              f.moveTo(X + Math.cos(a) * r0, Y + Math.sin(a) * r0);
              f.lineTo(X + Math.cos(a) * r1, Y + Math.sin(a) * r1);
              f.stroke();
            }
          f.restore();
        }
      }
      crumbs = crumbs.filter((b) => b.y < GROUND);
      f.fillStyle = WAX;
      for (const b of crumbs) {
        b.vy += H * 1.7 * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        f.globalAlpha = 0.85;
        f.beginPath();
        f.arc(b.x, b.y, b.r, 0, TAU);
        f.fill();
      }
      f.globalAlpha = 1;
    },
    1000,
  );
}
/** A picture over another of the same size and origin. */
const put0 = (g, s) => g.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
