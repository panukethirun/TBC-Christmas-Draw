// The instant camera of polaroid.js for 2 to 5 numbers: it goes from place to place, takes a
// picture at each, and the prints it leaves come up side by side. On two lines it comes back
// along the lower one, so it never crosses a print.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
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
  RISE = [230, 520];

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
    shots = c.seq(texts.length < 4 ? 0.16 : 0.11, 0.62);
  const size = Math.min(210, 424 / (len * 0.645)) * Z;

  const back = live();
  const parts = paintCameraParts(K),
    print = paintPrint(K),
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
    c.final(i, num);
    return {
      x,
      y,
      num,
      rest: rnd(-0.028, 0.028),
      photo: paintPhoto(film[i], K),
    };
  });
  // The order they are taken in: along the first line and back along the second.
  const second = prints.filter((_, i) => c.line(i));
  const order = [...prints.filter((_, i) => !c.line(i)), ...second.reverse()];
  order.forEach((p, i) => (p.at = shots[i]));
  const front = live();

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

  await play({ D, root, wait: c.wait }, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    const cam = cameraAt(t);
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
      if (feed <= 0) continue;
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
      put(g, print, 0, 0);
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
    }
  });
}
