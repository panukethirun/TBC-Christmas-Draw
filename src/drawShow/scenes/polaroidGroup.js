// The instant camera of polaroid.js for 2 to 5 numbers: it goes from place to place, takes a
// picture at each, and the prints it leaves come up side by side. On two lines it comes back
// along the lower one, so it never crosses a print. The prints hang from a line with pegs.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { PL_SCENES } from "../sharedArt.js";
import {
  CREAM,
  layer,
  lerp,
  lin,
  number,
  play,
  putAt,
  smooth,
  span,
} from "./kit.js";
import {
  drawCamera,
  drawGloss,
  greetings,
  paintCameraParts,
  paintMilk,
  paintPhoto,
  paintPrint,
  paintShade,
  PRINT,
} from "./polaroid.js";

const SMALL = 0.655,
  // Where the slot is over the middle of the picture it is about to give.
  SLOT = 116,
  // The pace of one picture, as the single scene runs in 1.5 s.
  PACE = 1500,
  FEED = [40, 230],
  RISE = [230, 520],
  // The least the scene needs for its last picture to develop; a shorter one runs faster.
  LEAST = 2800;

export async function scene(c) {
  const { W, H, D, texts, rows, cols, len } = c;
  const { root, k, live } = layer(c);
  const top = Math.max(100, H * 0.135),
    room = H * 0.965 - top,
    Z = Math.min(
      (W * 0.94) / (cols * PRINT.w * 1.1),
      room / (rows * PRINT.h * 1.05),
    ),
    stepX = Math.min(PRINT.w * (rows > 1 ? 1.34 : 1.2) * Z, (W * 0.94) / cols),
    stepY = room / rows,
    K = k * Z,
    haste = Math.max(1, LEAST / D),
    shots = c.seq(texts.length < 4 ? 0.16 : 0.11, 0.62).map((t) => t * haste);
  const size = Math.min(210, 424 / (len * 0.645)) * Z;

  const back = live();
  const parts = paintCameraParts(K),
    words = greetings(texts.length),
    milk = paintMilk(K, false),
    dusk = paintMilk(K, true),
    shade = paintShade(K),
    film = mixUp([...PL_SCENES.keys()]);
  const prints = texts.map((text, i) => {
    const { k: at, m } = c.spot(i),
      x = W / 2 + (at - (m - 1) / 2) * stepX,
      y = top + stepY * (c.line(i) + 0.5) + (PRINT.top - PRINT.h / 2) * Z,
      num = number(
        c,
        root,
        x,
        y,
        size,
        `color:${CREAM};opacity:0;padding:0;text-shadow:0 .02em .02em #0a1418cc,0 .04em .16em #0a1418cc`,
      );
    num.textContent = text;
    c.final(i, num, { reveal: "polaroid" });
    const rest = rnd(-0.028, 0.028),
      photo = paintPhoto(film[i], K),
      print = paintPrint(K, words[i]);
    num.rv = { photo, print, z: Z / size, lean: rest };
    return { x, y, num, rest, photo, print };
  });
  // The order they are taken in: along the first line and back along the second.
  const second = prints.filter((_, i) => c.line(i));
  const order = [...prints.filter((_, i) => !c.line(i)), ...second.reverse()];
  order.forEach((p, i) => (p.at = shots[i]));
  const front = live();

  // A line of twine to each row, with little lights on it that come on picture by picture.
  const twine = c.lines.map((l) => {
    const own = l.map((i) => prints[i]),
      y = own[0].y - PRINT.top * Z - 7 * Z,
      sag = 20 * Z,
      at = (x) => y + sag * (1 - ((x - W / 2) / (W / 2)) ** 2) - sag * 0.8,
      gap = 128 * Z,
      count = Math.floor(W / gap);
    return {
      own,
      at,
      bulbs: Array.from({ length: count + 1 }, (_, i) => {
        const x = W / 2 + (i - count / 2) * gap,
          near = own.reduce((a, b) =>
            Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a,
          );
        return { x, near, ph: rnd(0, TAU) };
      }),
    };
  });
  const glow = paintGlow(46 * Z, "255,240,205", k);
  const drawTwine = (g, t) => {
    const come = easeOut(span(t, 0, 420));
    for (const { at, bulbs } of twine) {
      g.save();
      g.translate(0, (come - 1) * H * 0.3);
      g.globalAlpha *= come;
      g.strokeStyle = "#a08a5c";
      g.lineWidth = 3.4 * Z;
      g.beginPath();
      for (let i = 0; i <= 24; i++) g.lineTo((i / 24) * W, at((i / 24) * W));
      g.stroke();
      for (const { x, near, ph } of bulbs) {
        const y = at(x) + 13 * Z,
          on =
            span(t, near.at, near.at + 160) *
            (0.8 + 0.2 * Math.sin(t / 260 + ph));
        g.fillStyle = "#3a4a3c";
        g.fillRect(x - 3.5 * Z, y - 13 * Z, 7 * Z, 8 * Z);
        g.fillStyle = on ? "#fff3d6" : "#8d9a88";
        g.beginPath();
        g.ellipse(x, y, 5.5 * Z, 8 * Z, 0, 0, TAU);
        g.fill();
        if (on) {
          g.save();
          g.globalAlpha *= on * 0.75;
          put(g, glow, x, y);
          g.restore();
        }
      }
      g.restore();
    }
  };
  /** The peg that holds a print, w wide; it snaps on as the print comes to rest. */
  const drawPeg = (g, p, s) => {
    const q = span(s, 560, 700);
    if (!q) return;
    g.save();
    g.translate(p.x, p.y - PRINT.top * Z);
    g.rotate(p.rest - 0.06);
    g.translate(0, (q - 1) * 30 * Z);
    g.scale(Z * (1.25 - 0.25 * q), Z * (1.25 - 0.25 * q));
    g.globalAlpha = q;
    g.fillStyle = "rgba(10,8,4,.35)";
    g.beginPath();
    g.roundRect(-8, -22, 21, 52, 4);
    g.fill();
    g.fillStyle = lin(g, -10, 0, 10, 0, [
      [0, "#e6cb9b"],
      [0.48, "#c9a672"],
      [0.5, "#7d5c36"],
      [0.54, "#d9ba87"],
      [1, "#a17e4f"],
    ]);
    g.beginPath();
    g.roundRect(-10, -26, 20, 52, 4);
    g.fill();
    g.fillStyle = "#7f8a8c";
    g.fillRect(-11.5, -5, 23, 6);
    g.restore();
  };

  // It comes in from the left and leaves on the side its last picture is nearest to.
  const out = PRINT.w * 0.9 * Z,
    final = order.at(-1),
    stops = [
      { x: -out, y: order[0].y },
      ...order,
      { x: rows > 1 ? -out : W + out, y: final.y },
    ];
  const cameraAt = (t) => {
    let i = 0;
    while (i < order.length && t > order[i].at + FEED[1] + 10) i++;
    const a = stops[i],
      b = stops[i + 1],
      from = i ? order[i - 1].at + FEED[1] + 10 : 0,
      to = i < order.length ? order[i].at - 60 : from + 520,
      q = span(t, from, to),
      // Straight in and out, and a long way between two pictures is still a glide.
      go = i ? (i < order.length ? easeInOut(q) : q * q) : easeOut(q);
    return {
      x: lerp(a.x, b.x, go),
      y: lerp(a.y, b.y, go),
      lean: q < 1 ? Math.sin(Math.PI * q) * 0.07 * Math.sign(b.x - a.x) : 0,
      gone: i === order.length && q === 1,
    };
  };

  await play({ D, root, wait: c.wait }, (now, dt) => {
    const t = now * haste;
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    const cam = cameraAt(t);
    drawTwine(g, t);
    if (!cam.gone) {
      const shot = order.findLast((p) => t > p.at - 200) ?? order[0],
        since = t - shot.at,
        kick = since > 0 ? Math.exp(-since / 45) : 0,
        motor =
          since > FEED[0] && since < FEED[1] ? Math.sin(t * 0.31) * 0.8 : 0;
      g.save();
      g.translate(cam.x + motor * Z, cam.y + (SLOT + kick * 6) * Z);
      g.rotate(cam.lean);
      g.scale(Z * (1 - kick * 0.012), Z * (1 - kick * 0.012));
      drawCamera(g, parts, since, PACE);
      g.restore();
    }

    for (const p of order) {
      const s = t - p.at,
        feed = span(s, ...FEED);
      if (feed <= 0 || p.num.rv.taken) continue;
      const push =
          (smooth((feed * 3) % 1 || (feed === 1 ? 1 : 0)) +
            Math.floor(Math.min(2.999, feed * 3))) /
          3,
        up = span(s, ...RISE),
        go = easeInOut(up),
        w = span(s, 460, 980),
        shake = Math.sin(w * TAU * 2.5) * 0.075 * (1 - w) ** 0.8,
        outY = SLOT + (PRINT.top - PRINT.h * (1 - push * 0.6)) * SMALL,
        x = p.x + shake * 50 * Z,
        y = p.y + (lerp(outY, 0, go) - Math.sin(Math.PI * up) * 26) * Z,
        z = Z * (lerp(SMALL, 1, go) + 0.035 * Math.sin(Math.PI * up)),
        a = Math.sin(Math.PI * up) * 0.07 + shake + p.rest * go,
        lip = (p.y + SLOT * Z - y) / z;
      const place = (q) => {
        q.translate(x, y);
        q.rotate(a);
        q.scale(z, z);
      };
      const inSlot = (q) => {
        if (up > 0) return;
        q.beginPath();
        q.rect(-PRINT.w, lip, PRINT.w * 2, PRINT.h * 2);
        q.clip();
      };
      const first = 1 - smooth(span(s, 330, 800)),
        later = 1 - smooth(span(s, 480, 1040)),
        shown = smooth(span(s, 620, 1000));
      g.save();
      g.translate((8 + 10 * go) * Z, (10 + 14 * go) * Z);
      place(g);
      inSlot(g);
      g.globalAlpha = 0.5;
      put(g, shade, 0, 0);
      g.restore();
      g.save();
      place(g);
      inSlot(g);
      put(g, p.photo, 0, 0);
      putAt(g, dusk, 0, 0, { o: later * 0.8 });
      putAt(g, milk, 0, 0, { o: first });
      put(g, p.print, 0, 0);
      if (up === 0) {
        // Still in the shade of the camera's lip.
        g.fillStyle = lin(g, 0, lip, 0, lip + 70, [
          [0, "rgba(20,12,4,.6)"],
          [1, "rgba(20,12,4,0)"],
        ]);
        g.fillRect(-PRINT.w / 2, lip, PRINT.w, 70);
      }
      g.restore();

      p.num.style.opacity = shown;
      p.num.style.transform = `translate(${x - p.x}px,${y - p.y}px) rotate(${a}rad) scale(${clamp(z / Z, 0, 2)})`;
      f.save();
      place(f);
      inSlot(f);
      drawGloss(
        f,
        lerp(-PRINT.win * 1.2, PRINT.win * 1.3, easeOut(span(s, 440, 1400))) +
          shake * 900,
      );
      f.restore();
      drawPeg(f, p, s);
    }
  });
}
