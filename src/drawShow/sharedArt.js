// Art drawn the same way by a single-number scene (engine.js) and its group twin
// (groupEngine.js): the gift wraps, the Yi Peng lantern and the polaroid photo scenes.

// A Yi Peng lantern (khom loi): a tall paper balloon, domed on top, on a bamboo hoop
// with a fuel cake hung from crossed wires, lit from inside and brightest low down.
let lanId = 0;
export const lantern = () => {
  const id = "lan" + ++lanId;
  return `<svg viewBox="0 0 100 140"><defs><radialGradient id="${id}p" cx=".5" cy=".86" r=".95"><stop offset="0" stop-color="#fffbe9"/><stop offset=".3" stop-color="#ffe7a6"/><stop offset=".62" stop-color="#ffbd5e"/><stop offset="1" stop-color="#e07a2c"/></radialGradient><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#b3541a" stop-opacity=".45"/><stop offset=".22" stop-color="#b3541a" stop-opacity="0"/><stop offset=".78" stop-color="#b3541a" stop-opacity="0"/><stop offset="1" stop-color="#b3541a" stop-opacity=".45"/></linearGradient></defs>
<path d="M50 3C78 3 95 16 95 38c0 22-6 52-13 78H18C11 90 5 60 5 38 5 16 22 3 50 3Z" fill="url(#${id}p)"/>
<path d="M50 3C78 3 95 16 95 38c0 22-6 52-13 78H18C11 90 5 60 5 38 5 16 22 3 50 3Z" fill="url(#${id}s)"/>
<g fill="none" stroke="#c46a26" stroke-opacity=".28" stroke-width=".9"><path d="M50 3V116"/><path d="M50 3C34 6 27 30 30 116M50 3C66 6 73 30 70 116"/><path d="M50 3C20 8 12 40 16 102M50 3C80 8 88 40 84 102"/></g>
<path d="M30 5c-10 4-16 12-17 22" stroke="#fffbe9" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="50" cy="116" rx="32" ry="4.2" fill="none" stroke="#7a4a22" stroke-width="2.4"/>
<path d="M18.5 116 50 126 81.5 116M50 113v13" fill="none" stroke="#5a3a1c" stroke-width=".9"/>
<g class="lan-fire"><ellipse cx="50" cy="128" rx="9" ry="7" fill="#ffb347" opacity=".45"/><rect x="45" y="125" width="10" height="5" rx="1.5" fill="#8a4a1e"/><path d="M50 117c3 4 5 6 4 9-1 2-7 2-8 0-1-3 1-5 4-9Z" fill="#ffe7a8"/><path d="M50 120c1.6 2.2 2.4 3.4 2 5-.6 1-3.4 1-4 0-.4-1.6.4-2.8 2-5Z" fill="#fffbe9"/></g></svg>`;
};

// What each print shows behind its number: six Christmas scenes, shuffled each draw so
// no two photos in a round share one. Kept dark in the middle for the number, with no
// orange or yellow props (the wristband colours).
const plSnow = (n, seed, y0 = 0, y1 = 100) => {
  let r = seed,
    o = "";
  const R = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++)
    o += `<circle cx="${(R() * 100).toFixed(1)}" cy="${(y0 + R() * (y1 - y0)).toFixed(1)}" r="${(0.5 + R() * 1.1).toFixed(2)}" fill="#fff" opacity="${(0.45 + R() * 0.5).toFixed(2)}"/>`;
  return o;
};
export const PL_SCENES = [
  // Lit tree on a snowy night
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pls1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a33"/><stop offset="1" stop-color="#1d3557"/></linearGradient></defs><rect width="100" height="100" fill="url(#pls1)"/>${plSnow(26, 3, 0, 80)}<path d="M0 86 Q30 78 60 84 T100 82 V100 H0Z" fill="#e8f0f8"/><g transform="translate(14 0)"><path d="M0 84 L12 60 L6 61 L15 44 L9 45 L17 26 L25 45 L19 44 L28 61 L22 60 L34 84Z" fill="#1f6b46"/><path d="M0 84 L12 60 L6 61 L15 44 L9 45 L17 26 L17 84Z" fill="#185a3a"/><rect x="15" y="84" width="4" height="5" fill="#5a3a22"/><path d="M17 22 l1.6 3.4 3.7.3-2.8 2.4.9 3.6-3.4-2-3.4 2 .9-3.6-2.8-2.4 3.7-.3Z" fill="#fff6dd"/><g><circle cx="10" cy="74" r="1.5" fill="#ff5a6e"/><circle cx="22" cy="70" r="1.5" fill="#8fd0ff"/><circle cx="28" cy="79" r="1.5" fill="#fff"/><circle cx="14" cy="57" r="1.4" fill="#fff"/><circle cx="21" cy="52" r="1.4" fill="#ff5a6e"/><circle cx="17" cy="38" r="1.3" fill="#8fd0ff"/><circle cx="6" cy="81" r="1.4" fill="#c9a6ff"/></g></g></svg>`,
  // Snowfall over a village at night
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pls2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a3a"/><stop offset="1" stop-color="#2a3d6e"/></linearGradient></defs><rect width="100" height="100" fill="url(#pls2)"/><circle cx="82" cy="16" r="7" fill="#f3f1ff"/><circle cx="85" cy="14" r="6.4" fill="#18244a"/><g fill="#152044"><path d="M0 80 V66 L8 58 L16 66 V80Z"/><path d="M14 80 V62 L24 52 L34 62 V80Z"/><path d="M60 80 V64 L70 55 L80 64 V80Z"/><path d="M78 80 V68 L88 60 L100 68 V80Z"/></g><g fill="#fff" opacity=".95"><path d="M7 59 L-1 67 L1 67 L8 60 L15 67 L17 67Z"/><path d="M23 53 L13 63 L15 63 L24 54 L33 63 L35 63Z"/><path d="M69 56 L59 65 L61 65 L70 57 L79 65 L81 65Z"/></g><g fill="#bfe3ff"><rect x="5" y="70" width="4" height="4"/><rect x="20" y="66" width="4" height="4"/><rect x="27" y="66" width="4" height="4"/><rect x="66" y="69" width="4" height="4"/><rect x="85" y="71" width="4" height="4"/></g><path d="M0 80 Q50 74 100 80 V100 H0Z" fill="#e6eef8"/>${plSnow(40, 11)}</svg>`,
  // Fireplace with stockings
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="#3a1a1f"/><g stroke="#2a1014" stroke-width=".8" opacity=".7">${Array.from({ length: 10 }, (_, r) => `<path d="M0 ${r * 10}H100"/>` + Array.from({ length: 6 }, (_, k) => `<path d="M${k * 20 + (r % 2) * 10} ${r * 10}v10"/>`).join("")).join("")}</g><rect x="4" y="22" width="92" height="7" rx="1.5" fill="#efe6d6"/><path d="M4 29 Q18 35 32 29 Q46 35 60 29 Q74 35 96 29" stroke="#2f7a4f" stroke-width="3.2" fill="none"/><circle cx="18" cy="32" r="1.3" fill="#e8304a"/><circle cx="46" cy="32" r="1.3" fill="#e8304a"/><circle cx="74" cy="32" r="1.3" fill="#e8304a"/><g><path d="M12 29 h8 v12 l5 4 q2 3-1 5 l-7-3 q-5-2-5-6Z" fill="#c8323a"/><rect x="11" y="29" width="10" height="4" fill="#fff"/><path d="M78 29 h8 v12 l5 4 q2 3-1 5 l-7-3 q-5-2-5-6Z" fill="#2f8a5a"/><rect x="77" y="29" width="10" height="4" fill="#fff"/></g><path d="M18 100 V70 Q50 56 82 70 V100Z" fill="#14090b"/><ellipse cx="50" cy="96" rx="18" ry="6" fill="#e8304a" opacity=".35"/><path d="M42 98 Q44 88 48 92 Q50 82 53 91 Q56 86 58 98Z" fill="#ff5a6e" opacity=".8"/></svg>`,
  // A pile of presents
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="pls4" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1f4a3a"/><stop offset="1" stop-color="#0c2219"/></radialGradient></defs><rect width="100" height="100" fill="url(#pls4)"/><g opacity=".5"><circle cx="16" cy="18" r="5" fill="#ff7a8a"/><circle cx="84" cy="22" r="4" fill="#9fd4ff"/><circle cx="70" cy="10" r="3" fill="#fff"/><circle cx="30" cy="8" r="2.6" fill="#c9a6ff"/></g><g><rect x="2" y="74" width="26" height="26" fill="#c8323a"/><rect x="13" y="74" width="4" height="26" fill="#fff"/><path d="M15 74 q-8-8-10-2 q2 4 10 2 q8-8 10-2 q-2 4-10 2Z" fill="#fff"/><rect x="24" y="82" width="22" height="18" fill="#2f6fc4"/><rect x="24" y="89" width="22" height="3.5" fill="#e8f0f8"/><rect x="62" y="80" width="20" height="20" fill="#8a4bb0"/><rect x="70" y="80" width="4" height="20" fill="#e8f0f8"/><rect x="78" y="70" width="22" height="30" fill="#2f8a5a"/><rect x="78" y="82" width="22" height="4" fill="#e8304a"/><path d="M89 70 q-7-7-9-1 q2 3 9 1 q7-7 9-1 q-2 3-9 1Z" fill="#e8304a"/></g></svg>`,
  // The star over the stable
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pls5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f2a"/><stop offset="1" stop-color="#2a2350"/></linearGradient><radialGradient id="pls5g"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#pls5)"/>${plSnow(22, 5, 0, 60).replace(/r="[\d.]+"/g, 'r=".5"')}<circle cx="74" cy="16" r="14" fill="url(#pls5g)"/><path d="M74 2 L75.6 14.4 L88 16 L75.6 17.6 L74 30 L72.4 17.6 L60 16 L72.4 14.4Z" fill="#fff"/><path d="M74 16 L44 84" stroke="#dfe8ff" stroke-width="5" opacity=".08"/><path d="M0 100 V88 Q30 82 60 86 T100 84 V100Z" fill="#141029"/><path d="M14 90 V74 L30 62 L46 74 V90Z" fill="#1d1638"/><path d="M10 76 L30 59 L50 76" stroke="#2c2350" stroke-width="3" fill="none"/><rect x="25" y="78" width="10" height="12" fill="#e8dcff" opacity=".35"/></svg>`,
  // A snowman among pines
  `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pls6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173a5e"/><stop offset="1" stop-color="#3f6f96"/></linearGradient></defs><rect width="100" height="100" fill="url(#pls6)"/>${plSnow(24, 17, 0, 75)}<g fill="#0f3a2c"><path d="M2 84 L10 58 L18 84Z"/><path d="M90 86 L97 62 L104 86Z"/><path d="M14 86 L20 68 L26 86Z"/></g><path d="M0 84 Q40 76 100 82 V100 H0Z" fill="#eef4fa"/><g transform="translate(72 0)"><circle cx="8" cy="84" r="10" fill="#fff"/><circle cx="8" cy="68" r="7" fill="#fff"/><circle cx="8" cy="57" r="5" fill="#fff"/><rect x="3" y="49" width="10" height="2" fill="#1b1f2a"/><rect x="5" y="42" width="6" height="8" fill="#1b1f2a"/><path d="M3 62 Q8 65 13 62 L14 66 L10 66 L9 72 L7 72 L7 66 L2 65Z" fill="#c8323a"/><circle cx="6.3" cy="56" r=".7" fill="#1b1f2a"/><circle cx="9.7" cy="56" r=".7" fill="#1b1f2a"/><path d="M8 57.5 l4 1-4 .8Z" fill="#e8304a"/><circle cx="8" cy="68" r=".7" fill="#1b1f2a"/><circle cx="8" cy="72" r=".7" fill="#1b1f2a"/><path d="M1 66 L-8 58M15 66 L22 58" stroke="#5a3a22" stroke-width="1.2"/></g></svg>`,
];

// Five plain wrapping papers, one colour per box, all with the same gold ribbon.
export const GIFT_WRAP = [
  [
    "linear-gradient(90deg,#7a1f22,#a8322e 40%,#7a1f22)",
    "linear-gradient(#b8443c,#7a1f22)",
  ],
  [
    "linear-gradient(90deg,#1f5a44,#2f7a5c 40%,#1f5a44)",
    "linear-gradient(#3a7d60,#1f5a44)",
  ],
  [
    "linear-gradient(90deg,#1d3557,#2f5689 40%,#1d3557)",
    "linear-gradient(#3c67a0,#1d3557)",
  ],
  [
    "linear-gradient(90deg,#4a2450,#6e3a76 40%,#4a2450)",
    "linear-gradient(#7d4787,#4a2450)",
  ],
  [
    "linear-gradient(90deg,#5e4326,#8a6a3e 40%,#5e4326)",
    "linear-gradient(#9a7a4a,#6a4e2c)",
  ],
];

// Balloons scattered at random over a whole scene (sizes in em, width w, height
// w*110/60 as in the balloon art), clear of the given round areas and of each other.
export function scatterBalloons({
  W,
  H,
  avoid = [],
  wMin,
  wMax,
  max,
  tries = 1200,
}) {
  const out = [];
  for (let t = 0; t < tries && out.length < max; t++) {
    const w = wMin + Math.random() * (wMax - wMin),
      h = (w * 110) / 60,
      x = w / 2 + 0.2 + Math.random() * (W - w - 0.4),
      top = 0.2 + Math.random() * (H - h - 0.4),
      cy = top + h * 0.345;
    if (
      avoid.some((a) => Math.hypot(x - a.x, (cy - a.y) * 0.8) < a.r + w * 0.5)
    )
      continue;
    if (
      out.some((o) => Math.hypot(x - o.x, (cy - o.cy) * 0.8) < (w + o.w) * 0.46)
    )
      continue;
    out.push({ x, cy, top, w });
  }
  return out;
}
