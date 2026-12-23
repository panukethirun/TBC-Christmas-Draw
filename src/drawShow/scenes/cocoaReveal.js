// After the cocoa: the disc of foam the number is dusted on is lifted out of the cup on a
// cushion of steam. For the colour a stoneware jug pours syrup in the band colour round and
// round over the foam, until it has run together and lies level as the card. The celebration
// is a row of cups out of which marshmallows, cinnamon stars and biscuits hop.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  put,
  rnd,
  sheet,
  snowflake,
  TAU,
} from "../paintKit.js";
import { GLAZE, paintWisp } from "./cocoa.js";
import {
  box,
  disc,
  easeBack,
  groundShadow,
  lerp,
  lin,
  pic,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
  travel,
} from "./revealKit.js";

/** A drop with its tail up, falling. */
function drop(g, x, y, r, color, long = 2.4) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - r * long);
  g.quadraticCurveTo(x + r, y - r * 0.8, x + r, y);
  g.arc(x, y, r, 0, Math.PI);
  g.quadraticCurveTo(x - r, y - r * 0.8, x, y - r * long);
  g.fill();
  g.fillStyle = "rgba(255,246,226,.55)";
  disc(g, x - r * 0.35, y - r * 0.1, r * 0.2, r * 0.38);
  g.fill();
}

/* ---------- the foam comes along ---------- */

/**
 * The foam under the number: a disc of radius rx, ry at first, the card at q = 1. pic is the
 * foam of the scene.
 */
function drawFoam(g, f, q, high) {
  const { w, h, corner, foam } = f,
    hx = lerp(foam.rx, w / 2, q),
    hy = lerp(foam.ry, h / 2, q),
    // The spread runs a little past the card and back; a corner cannot.
    r = lerp(Math.min(foam.rx, foam.ry), corner, Math.min(1, q)),
    path = (dy, grow = 0) => {
      g.beginPath();
      g.roundRect(
        -hx - grow,
        dy - hy - grow,
        (hx + grow) * 2,
        (hy + grow) * 2,
        [r + grow],
      );
    };
  // Off the cup it has a thickness: airy foam, soaked brown underneath.
  const thick = high * f.em * 0.075;
  if (thick > 0.5) {
    path(thick);
    g.fillStyle = "#8d5a37";
    g.fill();
    path(thick * 0.62);
    g.fillStyle = "#d9b084";
    g.fill();
  }
  path(0);
  g.save();
  g.clip();
  g.fillStyle = "#f3dfbd";
  g.fill();
  if (foam.pic) {
    // The browned rim runs out past the edge as the disc is drawn out to the card.
    const z = 1 + 0.42 * q;
    putAt(g, foam.pic, 0, 0, {
      sx: (hx / foam.pic.ox) * z,
      sy: (hy / foam.pic.oy) * z,
    });
  }
  g.restore();
}

function carry(o) {
  const { card, number, finals, x, y, kx, ky, ms } = o,
    rv = finals[0]?.rv,
    way = travel(o, { peak: 1.13, up: 0.1, turn: -2.5, at: 0.66 });
  if (!rv) return way;
  const f = field(card, number, { pad: { l: 0.5, r: 0.5, t: 1.1, b: 1.1 } }),
    top = field(card, number, { pad: 0.1, front: true }),
    { g, em } = f,
    sx = 1 / kx,
    sy = 1 / ky,
    foam = (f.foam = {
      pic: rv.take(),
      rx: rv.F * sx,
      ry: rv.F * sy,
    });
  f.cv.foam = foam;
  // The powder on the digits, for as long as they are cocoa.
  top.cv.powder = true;
  putAt(top.g, rv.powder, 0, 0, { sx, sy });
  const shade = groundShadow(foam.rx * 1.1, foam.ry * 1.1, 0.5, 0.6),
    wisp = paintWisp(em * 2.4),
    puffs = Array.from({ length: 13 }, (_, i) => ({
      x: lerp(-0.95, 0.95, i / 12) + rnd(-0.06, 0.06),
      t0: ((i * 5) % 13) * 34 - 60,
      s: rnd(0.8, 1.2),
    })),
    drips = Array.from({ length: 7 }, (_, i) => ({
      a: lerp(0.35, 2.8, (i + rnd(0.2, 0.8)) / 7),
      t0: 150 + ((i * 3) % 7) * 48,
      r: em * rnd(0.02, 0.036),
    }));
  const step = (t) => {
    f.wipe();
    const up = easeOut(span(t, 0, 380)),
      down = smooth(span(t, 620, ms));
    // Its shade stays behind on the cup, which sinks away under it.
    putAt(g, shade, 0.1 * em * up, (0.12 + 0.75 * up) * em, {
      o: Math.min(1, up * 4) * (1 - span(t, 200, 480)),
      sx: 1 - 0.15 * up,
    });
    const steam = (front) => {
      puffs.forEach((p, i) => {
        if ((i % 3 === 0) !== front) return;
        const v = span(t, p.t0, p.t0 + 720);
        putAt(
          g,
          wisp,
          p.x * foam.rx * (1.02 + 0.12 * v),
          lerp(0.62, -0.75, v) * foam.ry,
          {
            a: Math.sin(t / 210 + i) * 0.2,
            sx: p.s * (0.7 + 0.6 * v),
            sy: p.s * (0.75 + 0.35 * v),
            o: Math.sin(Math.PI * v) * (front ? 0.55 : 1),
          },
        );
      });
    };
    steam(false);
    // It trembles like the foam it is.
    const jig = Math.sin(t / 46) * 0.018 * Math.sin(Math.PI * span(t, 0, ms));
    g.save();
    g.scale(1 + jig, 1 - jig);
    drawFoam(g, f, 0, up * (1 - 0.35 * down));
    g.restore();
    for (const d of drips) {
      const a = t - d.t0;
      if (a < 0) continue;
      const ex = Math.cos(d.a) * foam.rx * 0.97,
        ey = Math.sin(d.a) * foam.ry + 0.05 * em,
        hang = span(a, 0, 130),
        fall = Math.max(0, a - 130) / 1000;
      g.globalAlpha = 1 - span(a, 300, 470);
      drop(
        g,
        ex,
        ey + d.r * 1.8 * hang + 7.5 * em * fall * fall,
        d.r * (0.5 + 0.5 * hang),
        "#6b3f27",
      );
      g.globalAlpha = 1;
    }
    steam(true);
  };
  step(0);
  frames(f.cv, ms, step);
}

// The cup gives a little as the foam comes off, then sinks away under it.
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1, easing: "ease-out" },
      {
        transform: "translateY(2.5%) scale(.985)",
        opacity: 1,
        offset: 0.2,
        easing: "cubic-bezier(.5,0,.8,.5)",
      },
      {
        transform: "translateY(46%) scale(.93)",
        opacity: 0.9,
        offset: 0.72,
        easing: "linear",
      },
      { transform: "translateY(88%) scale(.9)", opacity: 0 },
    ],
    { duration: ms * 0.88, fill: "forwards" },
  );

/* ---------- the syrup ---------- */

/** The jug, its lip at 0 and its body to the right; J is about its height. */
const paintJug = (J, band, k) =>
  pic(J * 1.5, J * 1.35, J * 0.12, J * 0.24, k, (g) => {
    const at = (...v) => v.map((q) => q * J);
    // The handle, behind the body.
    for (const [w, c] of [
      [0.14, GLAZE[3]],
      [0.115, GLAZE[1]],
      [0.045, "#dfe9e6"],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = J * w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(...at(0.66, 0.13));
      g.bezierCurveTo(...at(1.12, -0.02, 1.12, 0.6, 0.72, 0.66));
      g.stroke();
    }
    g.beginPath();
    g.moveTo(...at(0, 0));
    g.bezierCurveTo(...at(0.07, 0.06, 0.15, 0.1, 0.15, 0.2));
    g.bezierCurveTo(...at(0.13, 0.34, 0.02, 0.4, 0.04, 0.62));
    g.bezierCurveTo(...at(0.06, 0.86, 0.18, 0.95, 0.41, 0.95));
    g.bezierCurveTo(...at(0.66, 0.95, 0.78, 0.84, 0.79, 0.62));
    g.bezierCurveTo(...at(0.8, 0.4, 0.68, 0.34, 0.67, 0.2));
    g.bezierCurveTo(...at(0.665, 0.12, 0.69, 0.06, 0.7, 0));
    g.closePath();
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, 0, J * 0.8, J * 0.2, [
      [0, GLAZE[1]],
      [0.2, "#d5e0de"],
      [0.42, GLAZE[1]],
      [0.78, GLAZE[2]],
      [1, GLAZE[3]],
    ]);
    g.fillRect(-J, -J, J * 3, J * 3);
    g.fillStyle = lin(g, 0, J * 0.55, 0, J * 0.97, [
      [0, "rgba(16,30,34,0)"],
      [1, "rgba(16,30,34,.55)"],
    ]);
    g.fillRect(-J, 0, J * 3, J);
    for (let i = 0; i < 130; i++) {
      g.fillStyle = i % 4 ? "rgba(48,38,30,.38)" : "rgba(240,246,242,.4)";
      disc(g, J * rnd(0, 0.8), J * rnd(0, 0.95), J * rnd(0.002, 0.008));
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.7)";
    disc(g, J * 0.2, J * 0.52, J * 0.03, J * 0.12, 0.12);
    g.fill();
    g.restore();
    // The mouth: brown where the glaze breaks, syrup inside it up to the lip.
    const mouth = (z) => {
      g.beginPath();
      g.moveTo(...at(0.36 - 0.38 * z, 0));
      g.bezierCurveTo(
        ...at(0.36 - 0.2 * z, -0.1 * z, 0.36 + 0.3 * z, -0.12 * z),
        ...at(0.36 + 0.34 * z, 0),
      );
      g.bezierCurveTo(
        ...at(0.36 + 0.3 * z, 0.1 * z, 0.36 - 0.12 * z, 0.1 * z),
        ...at(0.36 - 0.38 * z, 0),
      );
    };
    mouth(1);
    g.fillStyle = "#7b5a40";
    g.fill();
    mouth(0.88);
    g.fillStyle = "#efe3cb";
    g.fill();
    g.save();
    g.clip();
    g.translate(-J * 0.03, J * 0.025);
    mouth(0.86);
    g.fillStyle = lin(g, 0, -J * 0.1, 0, J * 0.1, [
      [0, tone(band, -0.35)],
      [1, tone(band, 0.12)],
    ]);
    g.fill();
    g.restore();
    disc(g, J * 0.015, J * 0.01, J * 0.045, J * 0.035);
    g.fillStyle = band;
    g.fill();
  });

/**
 * Syrup poured along a path of points { x, y, t }, w x h. draw(g, t) paints it as it lies at
 * time t: where it has run to, how high it stands and how it shines. It has covered all of
 * the card at `full`, and lies flat soon after.
 */
function pouredSyrup(w, h, corner, path, full, band) {
  const cell = Math.max(2, w / 340),
    nx = Math.ceil(w / cell) + 2,
    ny = Math.ceil(h / cell) + 2,
    N = nx * ny,
    came = new Float32Array(N), // when it gets here
    pace = new Float32Array(N), // how fast its edge goes by, px a ms
    laid = new Float32Array(N), // the rope that has just been laid on it
    high = new Float32Array(N),
    img = new ImageData(nx, ny),
    s = sheet(nx, ny, 1),
    reach = (h * 0.24) ** 2 / 170, // it runs out ever more slowly
    // Worked out on a coarse grid; what lies between is smooth, as syrup is.
    big = 5,
    cx = Math.ceil(nx / big) + 2,
    few = new Float32Array(cx * (Math.ceil(ny / big) + 2));
  for (let i = 0; i < few.length; i++) {
    const x = ((i % cx) * big - 0.5) * cell - w / 2,
      y = (Math.floor(i / cx) * big - 0.5) * cell - h / 2;
    let sum = 0;
    for (let j = 0; j < path.length; j += 4) {
      const p = path[j];
      sum += Math.exp(
        (path[0].t - p.t - ((x - p.x) ** 2 + (y - p.y) ** 2) / reach) / 34,
      );
    }
    few[i] =
      -34 * Math.log(sum + 1e-30) +
      13 * Math.sin(x / (h * 0.1) + y / (h * 0.15)) +
      10 * Math.sin(y / (h * 0.09) - x / (h * 0.17));
  }
  let last = 0;
  for (let j = 0, i = 0; j < ny; j++)
    for (let n = 0; n < nx; n++, i++) {
      const a = Math.floor(n / big),
        b = Math.floor(j / big) * cx,
        u = n / big - a,
        v = j / big - b / cx;
      came[i] = lerp(
        lerp(few[a + b], few[a + b + 1], u),
        lerp(few[a + b + cx], few[a + b + cx + 1], u),
        v,
      );
      // The corners outside the card do not count.
      const ox = Math.max(
          0,
          Math.abs((n - 0.5) * cell - w / 2) - w / 2 + corner,
        ),
        oy = Math.max(0, Math.abs((j - 0.5) * cell - h / 2) - h / 2 + corner);
      if (ox * ox + oy * oy < (corner + 1) ** 2) last = Math.max(last, came[i]);
    }
  const t0 = path[0].t;
  for (let i = 0; i < N; i++)
    came[i] = t0 + (Math.max(0, came[i]) / last) * (full - t0);
  for (let i = nx; i < N - nx; i++)
    pace[i] =
      (2 * cell) /
      Math.max(
        0.5,
        Math.sqrt(
          (came[i + 1] - came[i - 1]) ** 2 + (came[i + nx] - came[i - nx]) ** 2,
        ),
      );
  const c = parseInt(band.slice(1), 16),
    rgb = [c >> 16, (c >> 8) & 255, c & 255],
    rope = (h * 0.05) / cell,
    lip = h * 0.085;
  let done = 0,
    before = t0;
  return (g, t) => {
    const flat = 1 - smooth(span(t, full - 90, full + 110)),
      sink = Math.exp((before - t) / 210),
      d = img.data;
    for (let i = 0; i < N; i++) laid[i] *= sink;
    before = t;
    for (; done < path.length - 1 && path[done + 1].t <= t; done++)
      for (const q of [0, 0.25, 0.5, 0.75]) {
        const x =
            (lerp(path[done].x, path[done + 1].x, q) + w / 2) / cell + 0.5,
          y = (lerp(path[done].y, path[done + 1].y, q) + h / 2) / cell + 0.5,
          far = rope * 2.4,
          n0 = Math.max(0, Math.ceil(x - far)),
          n1 = Math.min(nx, x + far),
          j1 = Math.min(ny, y + far);
        for (let j = Math.max(0, Math.ceil(y - far)); j < j1; j++)
          for (let n = n0; n < n1; n++) {
            const up = Math.exp(-((n - x) ** 2 + (j - y) ** 2) / rope ** 2);
            if (up > laid[j * nx + n]) laid[j * nx + n] = up;
          }
      }
    for (let i = nx; i < N - nx; i++) {
      const a = t - came[i];
      if (a <= 0) {
        high[i] = 0;
        d[i * 4 + 3] = 0;
        continue;
      }
      // Its rounded lip, and the rope on it that sinks in.
      const back = a * pace[i],
        q = Math.min(1, back / lip);
      high[i] = Math.sqrt(q * (2 - q)) + laid[i];
      d[i * 4 + 3] = Math.min(255, (back / cell) * 200);
    }
    for (let i = nx; i < N - nx; i++) {
      const o = i * 4;
      if (!d[o + 3]) continue;
      const lit =
          ((high[i + 1] - high[i - 1]) * 0.62 +
            (high[i + nx] - high[i - nx]) * 0.9) *
          flat *
          (cell / 2),
        light = lit > 0,
        q = Math.min(1, Math.abs(lit) * 2.6),
        shine = lit > 0.13 ? Math.min(0.92, (lit - 0.13) * 6) : 0;
      for (let j = 0; j < 3; j++) {
        const to = light ? (j ? (j > 1 ? 150 : 214) : 255) : j ? 14 : 50,
          m = rgb[j] + (to - rgb[j]) * q * (light ? 0.6 : 0.62);
        d[o + j] = m + ((j > 1 ? 236 : 252) - m) * shine;
      }
    }
    s.g.putImageData(img, 0, 0);
    g.save();
    cardPath(g, w, h, corner);
    g.clip();
    g.imageSmoothingQuality = "high";
    g.drawImage(s.cv, -w / 2 - cell, -h / 2 - cell, nx * cell, ny * cell);
    g.restore();
  };
}

const POUR = [250, 860], // the jug is over the foam
  FULL = 960;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 0.7, r: 1.5, t: 1.75, b: 0.8 } }),
    { g, w, h, em, corner } = f,
    old = [...card.children].find((e) => e.foam),
    powder = [...card.children].find((e) => e.powder);
  f.foam = old?.foam ?? { rx: h * 0.86, ry: h * 0.86 };
  // Round and round, from the middle outwards.
  const path = Array.from({ length: 150 }, (_, i) => {
      const q = i / 149,
        a = -2.3 + q ** 0.8 * TAU * 2.05,
        r = 0.05 + 0.95 * q ** 0.75;
      return {
        x: Math.cos(a) * r * (w / 2 - h * 0.17),
        y: Math.sin(a) * r * h * 0.33,
        t: lerp(POUR[0] + 30, POUR[1] - 20, q),
      };
    }),
    syrup = pouredSyrup(w, h, corner, path, FULL, band),
    J = em * 0.86,
    jug = paintJug(J, band, f.k),
    at = (t) => {
      const q = span(t, path[0].t, path.at(-1).t) * (path.length - 1),
        i = Math.min(path.length - 2, Math.floor(q));
      return {
        x: lerp(path[i].x, path[i + 1].x, q - i),
        y: lerp(path[i].y, path[i + 1].y, q - i),
      };
    };
  const step = (t) => {
    f.wipe();
    const spread = easeBack(span(t, 0, 260));
    if (t < FULL + 30) {
      g.save();
      if (!old) g.globalAlpha = span(t, 0, 140);
      drawFoam(g, f, spread, 0.65 * (1 - span(t, 60, 300)));
      g.restore();
    }
    if (t > FULL - 40) {
      g.globalAlpha = span(t, FULL - 40, FULL + 40);
      cardPath(g, w, h, corner);
      g.fillStyle = band;
      g.fill();
      g.globalAlpha = 1;
    }
    if (t > path[0].t) syrup(g, t);
    // The jug swings over the card and follows its own stream a little late.
    const inn = easeOut(span(t, 40, POUR[0])),
      out = span(t, POUR[1], POUR[1] + 290) ** 1.7,
      to = at(t),
      slow = at(t - 45),
      lx = slow.x * 0.86 + (1 - inn) * em * 2.2 + out * em * 2.4,
      ly =
        -h / 2 -
        em * (0.34 + 0.05 * Math.sin(t / 90)) +
        slow.y * 0.12 -
        ((1 - inn) * 0.75 + out * 1.3 + Math.min(0.5, 2.6 * out ** 0.6)) * em,
      tilt =
        -1.16 *
        smooth(span(t, 130, POUR[0])) *
        (1 - 0.95 * smooth(span(t, POUR[1] - 40, POUR[1] + 160)));
    // The stream: it reaches down, and at the end breaks off and falls.
    const head = span(t, POUR[0] - 40, POUR[0] + 50) ** 1.6,
      tail = span(t, POUR[1] - 40, POUR[1] + 50) ** 1.6;
    if (head > 0 && tail < 1) {
      const y0 = lerp(ly, to.y, tail),
        y1 = lerp(ly, to.y, head),
        x0 = lerp(lx, to.x, tail),
        x1 = lerp(lx, to.x, head ** 0.6),
        side = (m) =>
          Array.from({ length: 9 }, (_, i) => {
            const q = i / 8,
              wide =
                em * (0.036 - 0.014 * q + 0.006 * Math.sin(q * 9 - t / 28));
            return [lerp(x0, x1, 1 - (1 - q) ** 2) + m * wide, lerp(y0, y1, q)];
          });
      g.beginPath();
      for (const [x, y] of [...side(-1), ...side(1).reverse()]) g.lineTo(x, y);
      g.closePath();
      g.fillStyle = lin(g, x1 - em * 0.05, 0, x1 + em * 0.05, 0, [
        [0, tone(band, 0.1)],
        [1, tone(band, -0.3)],
      ]);
      g.fill();
      g.strokeStyle = tone(band, 0.75, 0.9);
      g.lineWidth = em * 0.012;
      g.beginPath();
      for (const [x, y] of side(-0.45)) g.lineTo(x, y);
      g.stroke();
    }
    if (inn > 0 && out < 1)
      putAt(g, jug, lx, ly, { a: tilt, o: Math.min(1, inn * 4) * (1 - out) });
  };
  step(0);
  old?.remove();
  // The syrup washes the cocoa off the digits as it spreads and leaves them in pale foam.
  const clean = document.createElement("div"),
    ink = getComputedStyle(layer);
  clean.className = "cx";
  clean.textContent = number.textContent;
  clean.style.cssText = `inset:0;padding:${getComputedStyle(number).padding};border:1px solid transparent;text-align:center;color:${ink.color};text-shadow:${ink.textShadow};z-index:5;font-weight:800;letter-spacing:.015em;font-variant-numeric:tabular-nums;clip-path:ellipse(0 0)`;
  card.append(clean);
  clean.animate(
    [
      { clipPath: "ellipse(0% 0% at 50% 50%)" },
      { clipPath: "ellipse(75% 95% at 50% 50%)" },
    ],
    { delay: POUR[0] + 60, duration: 560, fill: "forwards" },
  );
  const painted = frames(f.cv, FULL + 240, step);
  await settle(layer, 180, FULL + 60);
  powder?.remove();
  clean.remove();
  await painted;
  f.cv.remove();
}

/* ---------- the celebration ---------- */

/** A cup from the side, seen a little from above, in two layers: what is in it goes between. */
function paintMug(R, k, sleeve, flip) {
  const deep = R * 1.75,
    ry = R * 0.27,
    body = (g) => {
      g.beginPath();
      g.moveTo(-R, 0);
      g.bezierCurveTo(-R * 1.02, deep * 0.55, -R * 0.86, deep, -R * 0.56, deep);
      g.lineTo(R * 0.56, deep);
      g.bezierCurveTo(R * 0.86, deep, R * 1.02, deep * 0.55, R, 0);
      g.ellipse(0, 0, R, ry, 0, 0, Math.PI);
      g.closePath();
    };
  const back = pic(R * 3.4, R * 2.8, R * 1.7, R * 0.5, k, (g) => {
    if (flip) g.scale(-1, 1);
    for (const [w, c] of [
      [0.34, GLAZE[3]],
      [0.27, GLAZE[2]],
      [0.12, GLAZE[0]],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = R * w;
      g.beginPath();
      g.moveTo(R * 0.92, R * 0.38);
      g.bezierCurveTo(R * 1.62, R * 0.22, R * 1.6, R * 1.15, R * 0.84, R * 1.2);
      g.stroke();
    }
    disc(g, 0, 0, R, ry);
    g.fillStyle = "#7b5a40";
    g.fill();
    disc(g, 0, R * 0.012, R * 0.94, ry * 0.9);
    g.fillStyle = lin(g, -R, 0, R, 0, [
      [0, "#a3937a"],
      [0.5, "#e3d5ba"],
      [1, "#fff6e2"],
    ]);
    g.fill();
    g.save();
    g.clip();
    disc(g, 0, R * 0.075, R * 0.93, ry * 0.86);
    g.fillStyle = rad(g, -R * 0.2, 0, 0, 0, R * 0.05, R, [
      [0, "#94603f"],
      [0.7, "#6b3f27"],
      [1, "#3f2213"],
    ]);
    g.fill();
    g.restore();
  });
  const front = pic(R * 2.3, R * 2.4, R * 1.15, R * 0.4, k, (g) => {
    if (flip) g.scale(-1, 1);
    body(g);
    g.save();
    g.clip();
    const m = flip ? -1 : 1;
    g.fillStyle = lin(g, -R * m, 0, R * m, 0, [
      [0, GLAZE[2]],
      [0.2, GLAZE[0]],
      [0.32, "#e6eeec"],
      [0.5, GLAZE[1]],
      [0.82, GLAZE[2]],
      [1, GLAZE[3]],
    ]);
    g.fillRect(-R * 1.1, -ry, R * 2.2, deep * 1.2);
    for (let i = 0; i < 110; i++) {
      g.fillStyle = i % 4 ? "rgba(48,38,30,.35)" : "rgba(240,246,242,.35)";
      disc(g, rnd(-R, R), rnd(0, deep), R * rnd(0.004, 0.014));
      g.fill();
    }
    if (sleeve) {
      // A knitted sleeve: rows of stitches, each a little v.
      const y0 = R * 0.55,
        rows = 9,
        s = R * 0.125;
      for (let j = 0; j < rows; j++)
        for (let i = -8; i <= 8; i++) {
          const u = i / 8,
            x = Math.sin(u * 1.45) * R * (1.02 - 0.018 * j),
            y = y0 + j * s * 0.82 + ry * Math.cos(u * 1.45) * 0.72,
            z = Math.cos(u * 1.35),
            pale =
              j === 1 ||
              j === rows - 2 ||
              (j > 2 && j < 6 && (i + j) % 4 === 0);
          for (const e of [-1, 1]) {
            g.fillStyle = pale
              ? e < 0
                ? "#fff4dc"
                : "#e6d6b6"
              : tone(sleeve, e < 0 ? 0.14 : -0.12);
            disc(
              g,
              x + e * s * 0.27 * z,
              y,
              s * 0.27 * (0.3 + 0.7 * z),
              s * 0.52,
              e * -0.5,
            );
            g.fill();
          }
        }
    }
    g.fillStyle = lin(g, -R, 0, R, 0, [
      [0, "rgba(10,24,28,.42)"],
      [0.25, "rgba(10,24,28,0)"],
      [0.62, "rgba(10,24,28,0)"],
      [1, "rgba(10,24,28,.55)"],
    ]);
    g.fillRect(-R * 1.1, -ry, R * 2.2, deep * 1.2);
    g.restore();
    g.strokeStyle = "#8a6446";
    g.lineWidth = R * 0.055;
    g.beginPath();
    g.ellipse(0, 0, R * 0.975, ry * 0.97, 0, 0.02, Math.PI - 0.02);
    g.stroke();
    g.strokeStyle = "rgba(255,248,232,.85)";
    g.lineWidth = R * 0.018;
    g.beginPath();
    g.ellipse(0, -R * 0.012, R * 0.975, ry * 0.97, 0, 1.7, 2.7);
    g.stroke();
  });
  return { back, front };
}
/** The crown a splash throws up, standing on 0: tongues of cocoa, each with its drop. */
const paintCrown = (R, k) =>
  pic(R * 2.8, R * 1.7, R * 1.4, R * 1.4, k, (g) => {
    const cocoa = lin(g, 0, -R * 1.1, 0, R * 0.1, [
        [0, "#9a6544"],
        [0.45, "#7a4a2d"],
        [1, "#4a2817"],
      ]),
      tongue = (u, tall, wide) => {
        const x = u * R * 0.72,
          tx = u * R * 1.12,
          y = -tall * R;
        g.fillStyle = cocoa;
        g.beginPath();
        g.moveTo(x - wide * R, R * 0.05);
        g.bezierCurveTo(
          x - wide * R * 0.3,
          -R * 0.2,
          tx - wide * R * 0.34,
          y * 0.6,
          tx - wide * R * 0.22,
          y,
        );
        g.lineTo(tx + wide * R * 0.22, y);
        g.bezierCurveTo(
          tx + wide * R * 0.34,
          y * 0.6,
          x + wide * R * 0.3,
          -R * 0.2,
          x + wide * R,
          R * 0.05,
        );
        g.fill();
        disc(g, tx, y, wide * R * 0.42);
        g.fill();
        g.strokeStyle = g.fillStyle = "rgba(255,226,190,.6)";
        g.lineCap = "round";
        g.lineWidth = R * 0.03;
        g.beginPath();
        g.moveTo(tx - wide * R * 0.12, y * 0.82);
        g.quadraticCurveTo(
          tx - wide * R * 0.2,
          y * 0.45,
          x - wide * R * 0.4,
          0,
        );
        g.stroke();
        disc(g, tx - wide * R * 0.14, y - wide * R * 0.1, wide * R * 0.12);
        g.fill();
      };
    for (const [u, tall, wide] of [
      [-0.55, 0.62, 0.2],
      [0.1, 0.78, 0.2],
      [0.62, 0.58, 0.2],
      [-0.96, 0.5, 0.22],
      [-0.26, 1.06, 0.26],
      [0.38, 0.94, 0.24],
      [0.98, 0.6, 0.22],
    ])
      tongue(u, tall, wide);
    disc(g, 0, 0, R * 0.86, R * 0.17);
    g.fillStyle = "#5a331e";
    g.fill();
  });

const star = (g, n, R, r, a = 0) => {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const q = a + (i / (n * 2)) * TAU - TAU / 4,
      z = i % 2 ? r : R;
    g.lineTo(Math.cos(q) * z, Math.sin(q) * z);
  }
  g.closePath();
};
const crumbs = (g, s, n) => {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      r = s * Math.sqrt(Math.random());
    g.fillStyle = pick(["#5a341d66", "#e2b98566", "#7a4c2c77"]);
    disc(g, Math.cos(a) * r, Math.sin(a) * r, s * rnd(0.01, 0.03));
    g.fill();
  }
};
/** What hops out of the cups, each about 2s across. */
function paintSweets(s, bands, k) {
  const one = (paint) => pic(s * 2.6, s * 2.6, s * 1.3, s * 1.3, k, paint);
  // Dough with a thickness: the shape in shade below, then its face.
  const dough = (g, shape) => {
    g.lineJoin = "round";
    g.lineWidth = s * 0.16;
    for (const [dy, c] of [
      [0.13, "#5c3519"],
      [0.07, "#8a5730"],
    ]) {
      g.save();
      g.translate(s * dy * 0.5, s * dy);
      shape();
      g.fillStyle = g.strokeStyle = c;
      g.fill();
      g.stroke();
      g.restore();
    }
    shape();
    g.fillStyle = g.strokeStyle = lin(g, -s, -s, s, s, [
      [0, "#d9a469"],
      [0.5, "#b97c45"],
      [1, "#935a2c"],
    ]);
    g.fill();
    g.stroke();
  };
  const cloud = (tint) =>
    one((g) => {
      const w = s * 0.82,
        h = s * 0.66;
      box(g, -w, -h, w * 2, h * 2, s * 0.42);
      g.fillStyle = lin(g, -w, -h, w * 0.7, h, [
        [0, "#ffffff"],
        [0.45, tint[0]],
        [1, tint[1]],
      ]);
      g.fill();
      g.save();
      g.clip();
      disc(g, 0, -h * 0.72, w * 0.94, h * 0.46);
      g.fillStyle = "rgba(255,255,255,.75)";
      g.fill();
      g.strokeStyle = "rgba(168,134,108,.28)";
      g.lineWidth = s * 0.03;
      g.stroke();
      g.fillStyle = rad(g, -w * 0.2, -h * 0.3, s * 0.4, 0, 0, s * 1.15, [
        [0, "rgba(150,112,86,0)"],
        [1, "rgba(150,112,86,.45)"],
      ]);
      g.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 2.4);
      // Dipped: it has cocoa on its foot.
      g.fillStyle = "rgba(122,76,46,.62)";
      g.beginPath();
      g.moveTo(-w, h * 0.5);
      g.bezierCurveTo(-w * 0.4, h * 0.36, w * 0.2, h * 0.74, w, h * 0.44);
      g.lineTo(w, h);
      g.lineTo(-w, h);
      g.fill();
      g.restore();
    });
  const cinnamon = one((g) => {
    dough(g, () => star(g, 6, s * 0.96, s * 0.56));
    crumbs(g, s * 0.8, 40);
    g.lineWidth = s * 0.12;
    star(g, 6, s * 0.78, s * 0.45);
    g.fillStyle = g.strokeStyle = lin(g, -s, -s, s, s, [
      [0, "#ffffff"],
      [0.6, "#f7ecd8"],
      [1, "#dcc8a6"],
    ]);
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(150,112,76,.3)";
    g.lineWidth = s * 0.025;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - TAU / 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
      g.stroke();
    }
  });
  const iced = (band) =>
    one((g) => {
      const scallop = (r) => {
        g.beginPath();
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU;
          g.arc(
            Math.cos(a) * r * 0.9,
            Math.sin(a) * r * 0.9,
            r * 0.205,
            a - 1.6,
            a + 1.6,
          );
        }
        g.closePath();
      };
      dough(g, () => scallop(s * 0.86));
      crumbs(g, s * 0.86, 50);
      disc(g, 0, 0, s * 0.7);
      g.fillStyle = lin(g, -s * 0.6, -s * 0.6, s * 0.6, s * 0.6, [
        [0, tone(band, 0.28)],
        [0.5, band],
        [1, tone(band, -0.28)],
      ]);
      g.fill();
      g.strokeStyle = tone(band, -0.3, 0.6);
      g.lineWidth = s * 0.03;
      g.stroke();
      g.lineCap = "round";
      g.strokeStyle = "rgba(60,26,6,.35)";
      snowflake(g, s * 0.02, s * 0.04, s * 0.5);
      g.strokeStyle = "#fff6e2";
      snowflake(g, 0, 0, s * 0.5);
      g.fillStyle = "rgba(255,255,255,.45)";
      disc(g, -s * 0.36, -s * 0.4, s * 0.16, s * 0.07, -0.8);
      g.fill();
    });
  const tree = one((g) => {
    const shape = () => {
      g.beginPath();
      for (const [x, y] of [
        [0, -1],
        [0.4, -0.42],
        [0.24, -0.42],
        [0.6, 0.1],
        [0.36, 0.1],
        [0.76, 0.62],
        [0.16, 0.62],
        [0.16, 0.9],
        [-0.16, 0.9],
        [-0.16, 0.62],
        [-0.76, 0.62],
        [-0.36, 0.1],
        [-0.6, 0.1],
        [-0.24, -0.42],
        [-0.4, -0.42],
      ])
        g.lineTo(x * s, y * s);
      g.closePath();
    };
    dough(g, shape);
    crumbs(g, s * 0.5, 26);
    g.strokeStyle = "#fff6e2";
    g.lineCap = "round";
    g.lineWidth = s * 0.075;
    for (const [y, w] of [
      [-0.5, 0.24],
      [0, 0.42],
      [0.5, 0.58],
    ]) {
      g.beginPath();
      for (let i = 0; i <= 12; i++) {
        const u = i / 6 - 1;
        g.lineTo(u * w * s, (y + (i % 2 ? 0.045 : -0.045)) * s);
      }
      g.stroke();
    }
  });
  return [
    cloud(["#fdf3e2", "#dcc3a4"]),
    cinnamon,
    ...[...new Set(bands)].map(iced),
    cloud(["#f7e0d6", "#cfa394"]),
    tree,
    cinnamon,
  ];
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    R = Math.min(H * 0.088, W * 0.055),
    own = [...new Set(bands)],
    mugs = [
      paintMug(R, k, null, false),
      ...own.map((b, i) => paintMug(R, k, b, i % 2 === 0)),
    ],
    crown = paintCrown(R * 0.9, k),
    sweets = paintSweets(H * 0.053, bands, k),
    wisp = paintWisp(H * 0.62, 0.7),
    n = Math.max(6, Math.round(W / (R * 3.6)));
  const cups = Array.from({ length: n }, (_, i) => {
    const u = ((i + 0.5) / n) * 2 - 1,
      far = Math.abs(u);
    return {
      x: W * (0.5 + u * 0.5) + rnd(-0.1, 0.1) * R,
      // They stand on a rise towards the sides, where there is more room.
      y: H * (0.88 - 0.07 * far * far) + (i % 2 ? H * 0.028 : 0),
      m: mugs[i % mugs.length],
      up: 30 + far * 240 + (i % 2) * 60,
      z: rnd(0.95, 1.08) * (i % 2 ? 1.08 : 0.96),
      out: 0,
      since: 1e9,
      ph: rnd(0, TAU),
    };
  });
  const each = 4,
    kinds = mixUp(
      Array.from({ length: n * each }, (_, i) => sweets[i % sweets.length]),
    ),
    things = [],
    drops = [];
  const G = H * 2.5;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    for (const c of cups) {
      const come = easeBack(span(t, c.up, c.up + 260));
      c.top = c.y + (1 - come) * H * 0.3 + (1 - out) ** 2 * H * 0.12;
      // A gulp, and the next one is out.
      const due = c.up + 200 + c.out * 260;
      if (c.out < each && t > due) {
        const low = c.out % 2;
        things.push({
          s: kinds.pop(),
          x: c.x + rnd(-0.25, 0.25) * R,
          y: c.top,
          floor: c.top,
          vx: rnd(-0.16, 0.16) * H - ((c.x / W) * 2 - 1) * H * 0.06,
          vy: -Math.sqrt(2 * G * H * (low ? rnd(0.24, 0.42) : rnd(0.5, 0.78))),
          a: rnd(-0.5, 0.5),
          va: rnd(-5, 5),
          z: rnd(0.85, 1.15),
          c,
        });
        for (let i = 0; i < 9; i++)
          drops.push({
            x: c.x + rnd(-0.6, 0.6) * R,
            y: c.top - R * 0.2,
            vx: rnd(-0.5, 0.5) * H,
            vy: -rnd(0.45, 1.15) * H,
            r: H * rnd(0.0035, 0.0085),
          });
        c.out++;
        c.since = 0;
      }
      c.since += dt;
    }
    /* steam */
    cups.forEach((c, i) => {
      for (const j of [0, 1]) {
        const v = (t / 1150 + c.ph + j * 0.5) % 1;
        putAt(
          g,
          wisp,
          c.x + Math.sin(t / 300 + i + j * 2) * R * 0.3,
          c.top - R * 0.6 - v * H * 0.24,
          {
            o: Math.sin(Math.PI * v) * 0.6 * span(t, c.up + 150, c.up + 500),
            sx: 0.7 + 0.7 * v,
            a: Math.sin(t / 420 + i) * 0.14,
          },
        );
      }
    });
    for (const c of cups) putAt(g, c.m.back, c.x, c.top, { sx: c.z });
    /* what is in the air */
    for (const q of things) {
      q.vy += G * sec;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      q.a += q.va * sec;
      if (q.vy > 0 && q.y > H * 1.1) continue;
      g.save();
      if (q.vy < 0 && q.y > q.floor - H * 0.2) {
        // Still coming out: nothing shows below the brim.
        g.beginPath();
        g.rect(q.c.x - R * 2, 0, R * 4, q.floor + R * 0.05);
        g.clip();
      }
      putAt(g, q.s, q.x, q.y, { a: q.a, sx: q.z });
      g.restore();
    }
    for (const c of cups) {
      const v = c.since / 300;
      if (v < 1) {
        const z = c.z * (0.75 + 0.35 * v);
        putAt(g, crown, c.x, c.top + R * 0.12, {
          sx: z,
          sy: z * Math.sin(Math.PI * Math.min(1, v ** 0.6)),
          o: 1 - span(v, 0.8, 1),
        });
      }
      // The cup gives under it.
      const push = Math.exp(-c.since / 90) * Math.cos(c.since / 38) * 0.07;
      putAt(g, c.m.front, c.x, c.top, {
        sx: c.z * (1 + push),
        sy: c.z * (1 - push),
      });
    }
    for (const d of drops) {
      d.vy += G * sec;
      d.x += d.vx * sec;
      d.y += d.vy * sec;
      if (d.y > H * 1.05) continue;
      g.save();
      g.translate(d.x, d.y);
      g.rotate(Math.atan2(-d.vx, d.vy));
      drop(g, 0, 0, d.r, "#754529", 1.6 + Math.min(1.6, Math.abs(d.vy) / H));
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 120 };
