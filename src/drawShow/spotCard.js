// What follows the stage-light scene (followSpot.js). The lamps never go out between the draw
// and the colour: the winner's card leaves its stand and comes to the centre with the beams
// on it. For the colour step the side lamps swing away, take a gel in the band colour and
// sweep back over the card from both sides; where their light falls the card is coloured.
// As the two meet the last lamp turns too, all three flare, and the house lights come up.
import { clamp, easeInOut, rnd, TAU } from "./paintKit.js";

const AWAY = 240, // the side lamps swing off the card
  SWEEP = 620, // and back over it in colour
  HOLD = 200, // the flare, before the card may take over
  HOUSE = 760; // the house lights come up

const rigs = new WeakMap();

/**
 * Takes the winner's card out of the scene. number is the result card's number, already
 * moving with card from where the scene shows it; from: the scene card's box and corner in
 * card's own pixels; ms: until it is in the centre. The paper behind the number turns from the
 * upright card of the scene into the shape of the result card on the way.
 */
export function carrySpot(scene, card, number, from, ms) {
  const paper = document.createElement("i");
  paper.className = "cx spot-paper";
  const cs = getComputedStyle(number);
  paper.style.fontSize = cs.fontSize;
  const to = {
    left: number.offsetLeft,
    top: number.offsetTop,
    width: number.offsetWidth,
    height: number.offsetHeight,
  };
  const px = (o, r) => ({
    left: `${o.left}px`,
    top: `${o.top}px`,
    width: `${o.width}px`,
    height: `${o.height}px`,
    borderRadius: r,
  });
  const end = px(to, cs.borderRadius);
  Object.assign(paper.style, end);
  card.append(paper);
  paper.animate([px(from, `${from.r}px`), end], {
    duration: ms * 0.66,
    easing: "cubic-bezier(.45,0,.2,1)",
  });
  const rig = scene.spotRig;
  if (!rig) return;
  rigs.set(card, rig);
  rig.follow(paper, ms);
}

/** Whether the lamps are still lit for this card, so its scene must stay on the stage. */
export const spotLit = (card) => rigs.has(card);
/** Forgets the lamps of a card whose stage has been cleared. */
export function dropSpot(card) {
  rigs.delete(card);
}

const channels = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The colour step: layer is the card in its band colour. Without lamps from the scene, the
    two lights sweep over the card on their own. */
export function gelCard(card, number, layer, band) {
  // Exactly over the number and its paper, wherever they sit in the card.
  layer.style.top = `${number.offsetTop}px`;
  const rig = rigs.get(card),
    paper = card.querySelector(".spot-paper"),
    w = layer.offsetWidth,
    h = layer.offsetHeight,
    // Light in the band colour, a little paler than the card so it shows in the haze.
    rgb = channels(band)
      .map((v) => Math.round(v + (255 - v) * 0.22))
      .join(",");
  rig?.load(rgb);
  const side = rig ? [rig.lamps[0], rig.lamps.at(-1)] : [],
    mid = rig && rig.lamps.length > 2 ? rig.lamps[1] : null;
  layer.style.opacity = 0;
  // The two pools of light on the card, u of the way in, each with a soft rim.
  const light = (u) => {
    const r = Math.hypot(w * 0.36, h * 0.5) * (0.72 + 0.4 * u),
      off = (w / 2 + r) * (1 - u) + w * 0.24 * u,
      spot = (x) =>
        `radial-gradient(circle ${r.toFixed(1)}px at ${x.toFixed(1)}px 50%,#000 90%,transparent)`;
    layer.style.maskImage =
      layer.style.webkitMaskImage = `${spot(w / 2 - off)},${spot(w / 2 + off)}`;
    return off;
  };
  return new Promise((done) => {
    const born = performance.now();
    let met = false;
    const step = (now) => {
      // Taken off the stage: the show waiting for this has moved on.
      if (!layer.isConnected) return done();
      const t = Math.max(0, now - born),
        out = easeInOut(clamp(t / AWAY, 0, 1)),
        u = easeInOut(clamp((t - AWAY) / SWEEP, 0, 1));
      if (t < AWAY + SWEEP) {
        const off = light(u);
        layer.style.opacity = t < AWAY ? 0 : 1;
        side.forEach((l, i) => {
          l.swing = (i ? 1 : -1) * (t < AWAY ? out * 1.05 : off / w) || 0;
          // It dips as the gel goes in.
          l.power = 1 - 0.75 * Math.sin(Math.PI * clamp(t / AWAY, 0, 1));
          l.tint = clamp((t / AWAY - 0.35) / 0.4, 0, 1);
        });
        if (mid) mid.power = 1 - 0.6 * out;
        if (paper) paper.style.filter = `brightness(${1 - 0.3 * out})`;
      } else if (!met) {
        met = true;
        layer.style.maskImage = layer.style.webkitMaskImage = "none";
        layer.style.opacity = 1;
        side.forEach((l, i) => (l.swing = i ? 0.24 : -0.24));
        if (mid) Object.assign(mid, { power: 1, tint: 1 });
        rig?.flash();
        flare(card, number, band);
        setTimeout(() => {
          done();
          if (rigs.get(card) !== rig || !rig) return;
          rigs.delete(card);
          rig.fade(HOUSE);
          fan(side);
        }, HOLD);
      }
      if (!met) requestAnimationFrame(step);
    };
    step(born);
  });
}

// The side lamps open out again as the house lights come up.
function fan(side) {
  const born = performance.now();
  const step = (now) => {
    const q = clamp((now - born) / HOUSE, 0, 1);
    side.forEach(
      (l, i) => (l.swing = (i ? 1 : -1) * (0.24 + 0.9 * easeInOut(q))),
    );
    if (q < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// The card as the lights meet on it: a glare that passes, a start, and glints off its edge.
function flare(card, number, band) {
  const em = parseFloat(getComputedStyle(number).fontSize),
    w = number.offsetWidth,
    h = number.offsetHeight,
    x0 = number.offsetLeft + w / 2,
    y0 = number.offsetTop + h / 2;
  const glare = document.createElement("i");
  glare.className = "cx spot-glare";
  Object.assign(glare.style, {
    left: `${number.offsetLeft}px`,
    top: `${number.offsetTop}px`,
    width: `${w}px`,
    height: `${h}px`,
    borderRadius: getComputedStyle(number).borderRadius,
  });
  card.append(glare);
  glare.animate([{ opacity: 0.85 }, { opacity: 0 }], {
    duration: 420,
    easing: "ease-out",
    fill: "forwards",
  });
  card.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "scale(1.06)", offset: 0.3, easing: "ease-in-out" },
      { transform: "none" },
    ],
    { duration: 460 },
  );
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + rnd(-0.14, 0.14),
      c = Math.cos(a),
      s = Math.sin(a),
      q = Math.min(w / 2 / Math.abs(c), h / 2 / Math.abs(s)),
      go = em * rnd(0.25, 0.75),
      e = document.createElement("i");
    // Not a .cx: it goes on past the end of the colour step.
    e.className = "spot-glint";
    const size = em * rnd(0.12, 0.3);
    e.style.cssText = `left:${x0 + c * q - size / 2}px;top:${y0 + s * q - size / 2}px;width:${size}px;height:${size}px;background:${i % 3 ? "#fff8e4" : `color-mix(in srgb, ${band} 55%, #fff)`}`;
    card.append(e);
    e.animate(
      [
        { transform: "scale(.2)", opacity: 1 },
        {
          transform: `translate(${c * go * 0.7}px,${s * go * 0.7}px) scale(1)`,
          opacity: 1,
          offset: 0.4,
        },
        {
          transform: `translate(${c * go}px,${s * go}px) scale(0)`,
          opacity: 1,
        },
      ],
      { duration: rnd(420, 760), easing: "cubic-bezier(.1,.7,.3,1)" },
    ).onfinish = () => e.remove();
  }
}
