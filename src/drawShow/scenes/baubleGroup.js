// Glass baubles for 2 to 5 numbers (baubleBurst.js, as in the single scene): each in a colour
// of its own, on cords of different lengths, cracking and bursting one after another.
import { baubleBurst, GLASSES } from "../baubleBurst.js";
import { mixUp } from "../paintKit.js";
import { CREAM, layer, number } from "./kit.js";

export async function scene(c) {
  const { W, H, D, n, texts, len, lines } = c;
  const { root, k, live } = layer(c);
  const two = lines.length > 1,
    // On two lines the lower ones hang in the gaps between the upper ones.
    step = (W * (two ? 0.94 : 0.96)) / (two ? n + 0.6 : n),
    R = two ? Math.min(H * 0.178, step * 0.86) : Math.min(H * 0.25, step * 0.4),
    room = step * (two ? 2 : 1) * 0.9, // for a number, beside its neighbours
    size = Math.min(two ? H * 0.2 : H * 0.29, room / (len * 0.645)),
    under = live(),
    over = live(),
    layers = { k, under, over },
    glasses = mixUp([...GLASSES]),
    breaks = mixUp(n > 2 ? c.seq(0.4, 0.76) : c.seq(0.46, 0.7));

  const shows = texts.map((text, i) => {
    const at = two ? c.spot(i).k * 2 + c.line(i) : i,
      x = W / 2 + (at - (n - 1) / 2) * step,
      y = two
        ? H * (c.line(i) ? 0.76 : 0.34)
        : H * 0.55 + (n > 2 ? (i % 2 ? 1 : -1) * H * 0.05 : 0);
    let num;
    const show = baubleBurst({
      root,
      W,
      H,
      D,
      layers,
      one: { x, y, R, glass: glasses[i % glasses.length], at: breaks[i] },
      card(holder) {
        num = number(
          c,
          holder,
          0,
          0,
          size,
          `color:${CREAM};position:static;translate:none;padding:0`,
        );
        num.textContent = text;
        return num;
      },
    });
    c.final(i, num, { reveal: "bauble" });
    return { show, num, x, y };
  });
  const step1 = (t, dt) => {
    under.begin(t, dt);
    over.begin(t, dt);
    for (const { show } of shows) show.step(t, dt);
  };
  // The first number to leave keeps the glass of them all moving (baubleReveal.js).
  shows.forEach(({ show, num, x, y }, i) => {
    num.rv = { x, y, D, leave: show.leave, step: i ? () => {} : step1 };
  });
  c.loop((t, dt) => {
    if (t > D + 900) return false;
    step1(t, dt);
  });
  await c.wait(D);
}
