// The stand of the card stunt (tonklaTeam.js): deep wooden tiers, the top row standing against the
// sky before a railing with pennants, a flight of steps on either side of the middle block, and
// beyond them the wings, which turn towards us, so their tiers fan out and grow to the edges.
import { pic, lin } from "./kit.js";

const TREAD = ["#80694a", "#b0966d"], // the back of a tier, and its front
  LIGHT = "#d3bd96",
  LIP = "#6d573d",
  RISER = ["#2a6450", "#1a4838"],
  PENNANTS = ["#8f3b44", "#e6d8b8", "#4d8468", "#5d8296"];

/**
 * p: the height of a tier; foot(row): where the people of a row stand, 0 at the top, ny rows;
 * left: where the middle block starts; cw: the width of a place in it. Returns the picture, and
 * the places on the wings: x, y and how large (z).
 */
export function stand({ W, H, k, p, ny, foot, left, cw }) {
  const STEPS = cw * 0.72,
    inner = left - STEPS,
    EYE = H * 0.8,
    // How near a point of a wing is; 1 all along the middle.
    near = (x) => 1 + (Math.max(0, inner - x, x - (W - inner)) / W) * 1.7,
    at = (x, y) => EYE + (y - EYE) * near(x),
    xs = [0, inner, W - inner, W];

  // A band of the stand between two heights, bent at the wings.
  const band = (g, y0, y1, fill) => {
    g.beginPath();
    for (const x of xs) g.lineTo(x, at(x, y0));
    for (const x of [...xs].reverse()) g.lineTo(x, at(x, y1));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const pennants = (g, x0, y0, x1, y1, n, size, shift = 0) => {
    const sag = size * 0.7,
      on = (q) => [
        x0 + (x1 - x0) * q,
        y0 + (y1 - y0) * q + sag * 4 * q * (1 - q),
      ];
    g.strokeStyle = "#e6d8b8";
    g.lineWidth = Math.max(1, size * 0.07);
    g.beginPath();
    for (let i = 0; i <= 20; i++) g.lineTo(...on(i / 20));
    g.stroke();
    for (let i = 0; i < n; i++) {
      const [ax, ay] = on((i + 0.14) / n),
        [bx, by] = on((i + 0.86) / n);
      g.fillStyle = PENNANTS[(i + shift) % PENNANTS.length];
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.lineTo((ax + bx) / 2, (ay + by) / 2 + size);
      g.fill();
    }
  };

  const top = foot(-1),
    end = foot(ny - 1),
    GROUND = H * 0.955;
  const picture = pic(W, H, 0, 0, k, (g) => {
    /* the railing at the top, with pennants from post to post */
    const posts = 6,
      px = (i) => (W * i) / posts,
      rail = p * 0.06;
    for (const y of [0.62, 0.3])
      band(
        g,
        top + p * (1 - y) - rail / 2,
        top + p * (1 - y) + rail / 2,
        "#3d7d66",
      );
    for (let x = cw * 0.4; x < W; x += cw * 1.5) {
      g.fillStyle = "#2f6b55";
      g.fillRect(x - rail / 2, at(x, top + p * 0.36), rail, p * 0.7);
    }
    for (let i = 0; i <= posts; i++) {
      g.fillStyle = LIP;
      g.fillRect(
        px(i) - rail * 0.7,
        at(px(i), top - p * 0.6),
        rail * 1.4,
        p * 1.6,
      );
    }
    for (let i = 0; i < posts; i++)
      pennants(
        g,
        px(i),
        at(px(i), top - p * 0.55),
        px(i + 1),
        at(px(i + 1), top - p * 0.55),
        7,
        p * 0.25,
        i * 3,
      );

    /* the tiers: where they stand, and the board under it down to the next */
    const DEEP = 0.4,
      FRONT = 0.1; // of a tier: behind their heels, and before their toes
    for (let i = 0; i < ny; i++) {
      const y = foot(i),
        a = y - p * DEEP,
        b = y + p * FRONT;
      band(
        g,
        a,
        b,
        lin(g, 0, a, 0, b, [
          [0, TREAD[0]],
          [1, TREAD[1]],
        ]),
      );
      // The planks of the floor.
      for (const q of [0.36, 0.7])
        band(
          g,
          a + (b - a) * q,
          a + (b - a) * q + Math.max(1, p * 0.014),
          "rgba(60,42,24,.5)",
        );
      band(g, b - p * 0.03, b, LIGHT);
      if (i < ny - 1)
        band(
          g,
          b,
          a + p,
          lin(g, 0, b, 0, a + p, [
            [0, RISER[1]],
            [0.3, RISER[0]],
            [1, RISER[1]],
          ]),
        );
    }
    g.strokeStyle = "rgba(50,36,22,.5)";
    g.lineWidth = Math.max(1, p * 0.014);
    g.beginPath();
    for (let i = 0; i < ny; i++)
      for (let j = i % 2 ? 2 : 4; left + j * cw < W - left; j += 4) {
        g.moveTo(left + j * cw, foot(i) - p * DEEP);
        g.lineTo(left + j * cw, foot(i) + p * FRONT);
      }
    g.stroke();

    /* the steps up, two to a tier */
    for (const x of [inner, W - left]) {
      for (let i = 1; i < ny * 2; i++) {
        const y = top + ((i + 1) * p) / 2 + p * FRONT;
        g.fillStyle = "#c4ad84";
        g.fillRect(x, y - p * 0.27, STEPS, p * 0.27);
        g.fillStyle = "#e6d8b8";
        g.fillRect(x, y - p * 0.03, STEPS, p * 0.03);
        if (i === ny * 2 - 1) break;
        g.fillStyle = "#1a4838";
        g.fillRect(x, y, STEPS, p * 0.23);
      }
    }

    /* the front wall, and the grass */
    band(
      g,
      end + p * 0.1,
      GROUND,
      lin(g, 0, end, 0, GROUND, [
        [0, "#0d2a21"],
        [0.4, "#1a4a3b"],
        [1, "#143c30"],
      ]),
    );
    band(g, end + p * 0.03, end + p * 0.14, LIGHT);
    for (let i = 0; i < posts; i++)
      pennants(
        g,
        px(i),
        at(px(i), end + p * 0.2),
        px(i + 1),
        at(px(i + 1), end + p * 0.2),
        8,
        p * 0.24,
        i * 3 + 1,
      );
    band(g, GROUND, H * 1.2, "#245c49");
    band(g, GROUND, GROUND + p * 0.06, "rgba(3,18,13,.5)");
  });

  // From the steps outwards, as many as there is room for, the last cut by the edge.
  const places = [];
  for (let i = 0; i < ny; i++)
    for (let d = cw * 0.5; d < inner + cw * 0.3; d += cw * 0.86)
      for (const x of [inner - d, W - inner + d])
        places.push({ x, y: at(x, foot(i)), z: near(x) });
  return { pic: picture, places };
}
