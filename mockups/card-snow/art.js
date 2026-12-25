/* Mock: six ways for snow and ice to sit on the result card. A playground only; the app
   does not use it. Everything is drawn in the card's own pixels (w × h, corner radius r),
   so nothing is stretched, and follows the card's edge round its corners. */
function randomFrom(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => n.toFixed(2);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Soft noise 0..1 along a line, one bump about every `step`. */
function wave(r, step) {
  const v = Array.from({ length: 400 }, r);
  return (x) => {
    const p = x / step + 50;
    const i = Math.floor(p);
    const t = p - i;
    return v[i] + (v[i + 1] - v[i]) * t * t * (3 - 2 * t);
  };
}
/** The card's top edge as points, from `turn` radians down one rounded corner to the other. */
function topEdge(w, r, turn = 1.15) {
  const pts = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const a = turn * (1 - i / n);
    pts.push([r - r * Math.sin(a), r - r * Math.cos(a), -Math.sin(a), -Math.cos(a)]);
  }
  for (let x = r + 2; x < w - r; x += 2) pts.push([x, 0, 0, -1]);
  for (let i = 0; i <= n; i++) {
    const a = (turn * i) / n;
    pts.push([w - r + r * Math.sin(a), r - r * Math.cos(a), Math.sin(a), -Math.cos(a)]);
  }
  let s = 0;
  return pts.map((p, i) => {
    if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    return { x: p[0], y: p[1], nx: p[2], ny: p[3], s };
  });
}
/** A body of snow on the edge: `high(p)` above it and `over(p)` down over the face. */
function body(edge, high, over = () => 0) {
  const up = edge.map((p) => {
    const h = high(p);
    return `${f(p.x + p.nx * h * 0.55)} ${f(p.y - h * (0.35 - p.ny * 0.65))}`;
  });
  const down = edge.map((p) => {
    const o = over(p);
    return `${f(p.x - p.nx * o)} ${f(p.y - p.ny * o)}`;
  });
  return `M${up.join("L")}L${down.reverse().join("L")}Z`;
}
/** Snow with a lit top, a blue underside and a soft shade where it meets the card. */
function snow(id, d, { w, h, r, u, shade = 0.28 }) {
  return `
    <clipPath id="${id}c"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
    <clipPath id="${id}s"><path d="${d}"/></clipPath>
    <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${-30 * u}" x2="0" y2="${16 * u}">
      <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f3f7fd"/><stop offset="1" stop-color="#cfdcee"/>
    </linearGradient>
    <filter id="${id}b" x="-10%" y="-100%" width="120%" height="300%"><feGaussianBlur stdDeviation="${3.2 * u}"/></filter>
    <g clip-path="url(#${id}c)"><path d="${d}" transform="translate(0 ${4 * u})" fill="#3b1d10" opacity="${shade}" filter="url(#${id}b)"/></g>
    <path d="${d}" fill="url(#${id}g)"/>
    <g clip-path="url(#${id}s)"><path d="${d}" fill="none" stroke="#9fb4d3" stroke-width="${5 * u}" opacity=".5" transform="translate(0 ${2 * u})" filter="url(#${id}b)"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="${3 * u}" transform="translate(0 ${1.2 * u})"/></g>`;
}

/* 1. A low drift that lies on the edge only and thins out to nothing at both ends. */
function drift(o) {
  const { id, w, r, u, rand } = o;
  const edge = topEdge(w, r, 0);
  const len = w * (0.5 + rand() * 0.14);
  const a = r + (w - 2 * r - len) * (0.2 + rand() * 0.6);
  const heaps = [0.3 + rand() * 0.08, 0.56 + rand() * 0.1, 0.78].map((c, i) => ({
    c,
    wide: [0.17, 0.15, 0.12][i] * (0.9 + rand() * 0.25),
    tall: [23, 15, 8][i] * (0.85 + rand() * 0.35),
  }));
  if (rand() < 0.5) heaps.forEach((p) => (p.c = 1 - p.c));
  const high = ({ x }) => {
    const t = (x - a) / len;
    const sum = heaps.reduce((v, p) => v + p.tall * Math.exp(-(((t - p.c) / p.wide) ** 2)), 3);
    return u * smooth(0, 0.16, t) * smooth(0, 0.16, 1 - t) * sum;
  };
  return snow(id, body(edge, high), { ...o, shade: 0.2 });
}
/* 2. An even blanket along the whole top that rounds the corners with the card. */
function blanket(o) {
  const { id, w, r, u, rand } = o;
  const edge = topEdge(w, r, 1.1);
  const end = edge.at(-1).s;
  const n1 = wave(rand, 130 * u);
  const n2 = wave(rand, 45 * u);
  const high = ({ s }) =>
    u * smooth(0, 44 * u, s) * smooth(0, 44 * u, end - s) * (9 + 11 * n1(s) + 3 * n2(s));
  return snow(id, body(edge, high), { ...o, shade: 0.2 });
}
/* 3. Heaps on the two corners, with the middle left bare over the number. */
function corners(o) {
  const { id, w, r, u, rand } = o;
  const edge = topEdge(w, r, 1.25);
  const end = edge.at(-1).s;
  const n1 = wave(rand, 60 * u);
  const long = w * (0.27 + rand() * 0.06);
  const short = w * (0.17 + rand() * 0.05);
  const [left, right] = rand() < 0.5 ? [long, short] : [short, long];
  const heap = (s, l) => smooth(0, 40 * u, s) * (1 - smooth(l * 0.2, l, s)) * (l === long ? 28 : 22);
  const high = ({ s }) => u * (heap(s, left) + heap(end - s, right)) * (0.82 + 0.36 * n1(s));
  const over = ({ s }) => u * (heap(s, left) + heap(end - s, right)) * 0.12;
  return snow(id, body(edge, high, over), o);
}
/* 4. A plump cap whose rim rolls just over the edge in soft scallops: no drips. */
function rolled(o) {
  const { id, w, r, u, rand } = o;
  const edge = topEdge(w, r, 1.2);
  const end = edge.at(-1).s;
  const n1 = wave(rand, 120 * u);
  const n2 = wave(rand, 42 * u);
  const lobes = [];
  for (let s = 0; s < end; ) {
    const l = u * (60 + 80 * rand());
    lobes.push([s, l, u * (rand() < 0.3 ? 3 : 8 + 10 * rand())]);
    s += l;
  }
  const ends = (s) => smooth(0, 36 * u, s) * smooth(0, 36 * u, end - s);
  const high = ({ s }) => u * ends(s) * (12 + 12 * n1(s) + 3 * n2(s));
  const over = ({ s }) => {
    const [from, l, deep] = lobes.findLast((b) => b[0] <= s);
    return ends(s) * (3 * u + deep * Math.sin((Math.PI * (s - from)) / l) ** 2);
  };
  return snow(id, body(edge, high, over), { ...o, shade: 0.34 });
}
/* 5. Frost: a fine icy rim, with see-through crystals in one corner. */
function frost(o) {
  const { id, w, h, r, u, rand } = o;
  const lines = [[], [], []];
  const grow = (x, y, a, l, depth) => {
    const ex = x + Math.cos(a) * l;
    const ey = y + Math.sin(a) * l;
    lines[depth].push(`M${f(x)} ${f(y)}L${f(ex)} ${f(ey)}`);
    if (depth === 2) return;
    const n = depth ? 4 : 8;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      for (const side of [-1, 1])
        grow(x + (ex - x) * t, y + (ey - y) * t, a + side * 1.05, l * (1 - t) * (0.42 + rand() * 0.1), depth + 1);
    }
  };
  const fan = (x, y, from, to, size) => {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const along = Math.abs(t - 0.5) * 2;
      grow(x, y, from + (to - from) * t, u * size * (0.5 + 0.55 * along ** 1.5) * (0.88 + rand() * 0.24), 0);
    }
  };
  const q = Math.PI / 2;
  const c = r * 0.3;
  fan(c, c, 0.04, q - 0.04, 125);
  return `
    <clipPath id="${id}c"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
    <filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${5 * u}"/></filter>
    <g clip-path="url(#${id}c)">
      <rect width="${w}" height="${h}" rx="${r}" fill="none" stroke="#fff" stroke-width="${12 * u}" opacity=".42" filter="url(#${id}b)"/>
      <g fill="none" stroke="#fff" stroke-linecap="round">
        <path d="${lines[0].join("")}" stroke-width="${1.9 * u}" opacity=".8"/>
        <path d="${lines[1].join("")}" stroke-width="${1.3 * u}" opacity=".62"/>
        <path d="${lines[2].join("")}" stroke-width="${0.9 * u}" opacity=".5"/>
      </g>
    </g>
    <rect x="${u}" y="${u}" width="${w - 2 * u}" height="${h - 2 * u}" rx="${r - u}" fill="none" stroke="#f4f9ff" stroke-width="${2.4 * u}" opacity=".9"/>`;
}
/* 6. A thin snow on top and clear icicles under the card, off its face altogether. */
function icicles(o) {
  const { id, w, h, r, u, rand } = o;
  let ice = "";
  let shine = "";
  const hang = (x, l, t) => {
    ice += `M${f(x - t)} ${f(h - 1)}C${f(x - t * 0.62)} ${f(h + l * 0.3)} ${f(x - t * 0.3)} ${f(h + l * 0.7)} ${f(x - 0.9 * u)} ${f(h + l)}Q${f(x)} ${f(h + l + 2.2 * u)} ${f(x + 0.9 * u)} ${f(h + l)}C${f(x + t * 0.3)} ${f(h + l * 0.7)} ${f(x + t * 0.62)} ${f(h + l * 0.3)} ${f(x + t)} ${f(h - 1)}Z`;
    shine += `M${f(x - t * 0.42)} ${f(h + 2 * u)}Q${f(x - t * 0.28)} ${f(h + l * 0.4)} ${f(x - t * 0.06)} ${f(h + l * 0.74)}`;
  };
  // In groups: a long one with shorter ones falling away beside it, then a bare stretch.
  for (let x = r + u * (10 + 26 * rand()); x < w - r - 40 * u; ) {
    const n = 3 + Math.floor(rand() * 4);
    const peak = Math.floor(rand() * n);
    const long = 30 + 32 * rand();
    for (let i = 0; i < n && x < w - r - 8 * u; i++) {
      const l = Math.max(8, long * 0.62 ** Math.abs(i - peak) * (0.8 + 0.4 * rand()));
      const t = 3.4 + 0.12 * l;
      x += t * u;
      hang(x, l * u, t * u);
      x += (t + 1 + 5 * rand()) * u;
    }
    x += u * (26 + 52 * rand());
  }
  const edge = topEdge(w, r, 1.1);
  const end = edge.at(-1).s;
  const n1 = wave(rand, 140 * u);
  const high = ({ s }) => u * smooth(0, 60 * u, s) * smooth(0, 60 * u, end - s) * (6 + 9 * n1(s));
  return `${snow(id, body(edge, high), { ...o, shade: 0.18 })}
    <linearGradient id="${id}i" gradientUnits="userSpaceOnUse" x1="0" y1="${h}" x2="0" y2="${h + 50 * u}">
      <stop offset="0" stop-color="#f4f9ff" stop-opacity=".95"/><stop offset=".45" stop-color="#bcd6f0" stop-opacity=".78"/><stop offset="1" stop-color="#e6f2ff" stop-opacity=".85"/>
    </linearGradient>
    <path d="M${r * 0.7} ${h - 1.6 * u}H${w - r * 0.7}" stroke="#f4f9ff" stroke-width="${3 * u}" stroke-linecap="round"/>
    <path d="${ice}" fill="url(#${id}i)"/>
    <path d="${shine}" fill="none" stroke="#fff" stroke-width="${1.3 * u}" stroke-linecap="round" opacity=".9"/>`;
}

export const kinds = [
  ["กองหิมะบางบนขอบ", "วางอยู่บนขอบเท่านั้น ปลายค่อยๆ บางจนหาย", drift],
  ["หิมะคลุมตลอดแนว", "บางเสมอกัน โค้งตามมุมการ์ด ไม่ทับหน้าการ์ด", blanket],
  ["หิมะเกาะสองมุม", "กองที่มุมบน เว้นตรงกลางเหนือเลข", corners],
  ["หิมะนุ่มม้วนขอบ", "ฟูกว่า ล้ำลงมานิดเดียวเป็นลอนมน", rolled],
  ["เกล็ดน้ำแข็ง", "ขอบน้ำแข็งบางๆ กับผลึกโปร่งที่มุมเดียว", frost],
  ["น้ำแข็งย้อยใต้การ์ด", "หิมะบางด้านบน แท่งน้ำแข็งอยู่นอกการ์ด", icicles],
];
let count = 0;
/** Puts mock no. `kind` (from 1) on a card in place of the snow it has now. */
export function dress(card, kind, seed) {
  card.querySelectorAll(".card-snow, .mock-snow").forEach((e) => e.remove());
  if (!kind) return;
  const box = card.querySelector(".winning-number");
  const w = box.offsetWidth;
  const h = box.offsetHeight;
  const r = parseFloat(getComputedStyle(box).borderTopLeftRadius);
  const id = `ms${++count}`;
  const art = kinds[kind - 1][2]({ id, w, h, r, u: h / 400, rand: randomFrom(seed) });
  card.insertAdjacentHTML(
    "beforeend",
    `<svg class="mock-snow" aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;z-index:2;overflow:visible;pointer-events:none">${art}</svg>`,
  );
}
