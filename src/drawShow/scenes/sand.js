// Golden sand is poured over a dark sheet until it is covered. A wide wooden brush sweeps
// across, pushing the sand ahead of it and off the edge, and the sand it leaves is the number.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  easeBack,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
  wood,
} from "./kit.js";

const SAND = [197, 163, 103],
  GOLD = "#c4a46b";
export const GRAINS = ["#d9bf8c", "#c3a56f", "#a5884f", "#efe0b9"];

/** A tile of grains: most near the sand's own colour, some dark, a few that sparkle. */
export function grainTile(color = SAND) {
  const n = 256,
    img = new ImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const r = Math.random(),
      f = r > 0.985 ? 1.34 : r < 0.09 ? rnd(0.56, 0.76) : rnd(0.84, 1.1);
    for (let j = 0; j < 3; j++) img.data[i * 4 + j] = color[j] * f;
    img.data[i * 4 + 3] = 255;
  }
  return pic(n, n, 0, 0, 1, (g) => g.putImageData(img, 0, 0)).cv;
}
/** Soft heaps and hollows, about -1 to 1, over a w x h grid. */
function heaps(w, h, sizes) {
  const out = new Float32Array(w * h);
  for (const [cell, amp] of sizes) {
    const cw = Math.ceil(w / cell) + 2,
      v = Array.from({ length: cw * (Math.ceil(h / cell) + 2) }, () =>
        rnd(-1, 1),
      );
    for (let y = 0; y < h; y++) {
      const j = Math.floor(y / cell),
        fy = smooth(y / cell - j);
      for (let x = 0; x < w; x++) {
        const i = Math.floor(x / cell),
          fx = smooth(x / cell - i),
          a = j * cw + i;
        out[y * w + x] +=
          amp *
          lerp(
            lerp(v[a], v[a + 1], fx),
            lerp(v[a + cw], v[a + cw + 1], fx),
            fy,
          );
      }
    }
  }
  return out;
}
/** The light and shade of a height map, to lay over plain sand. Lit from the upper left. */
function reliefPic(h, w, H, cell, deep) {
  const img = new ImageData(w, H);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        s = ((h[i + 1] - h[i - 1]) * 0.6 + (h[i + w] - h[i - w]) * 0.8) * deep,
        c = s > 0 ? [255, 243, 214] : [58, 38, 12];
      for (let j = 0; j < 3; j++) img.data[i * 4 + j] = c[j];
      img.data[i * 4 + 3] = Math.min(190, Math.abs(s) * 255);
    }
  const p = pic(w, H, 0, 0, 1, (g) => g.putImageData(img, 0, 0));
  p.w = w * cell;
  p.h = H * cell;
  return p;
}

/** The brush: bristles to the right, their tips on the line x = 0, the handle to the left. */
const paintBrush = (tall, u, k) => {
  const hair = u * 0.118,
    head = u * 0.07,
    band = u * 0.03;
  const bristles = pic(
    hair * 1.5,
    tall * 1.14,
    hair * 1.3,
    tall * 0.57,
    k,
    (g) => {
      g.lineCap = "round";
      for (const [n, a, b, wide, reach] of [
        [240, "#2f2013", "#8a7350", 0.022, 0.93],
        [420, "#4d3722", "#c9b48a", 0.011, 0.98],
        [330, "#775c3c", "#efe2c2", 0.007, 1],
      ])
        for (let i = 0; i < n; i++) {
          const y = rnd(-0.5, 0.5) * tall,
            tip = reach * rnd(0.93, 1.03),
            y1 = y * 1.05 + rnd(-1, 1) * u * 0.007;
          g.strokeStyle = lin(g, -hair, 0, 0, 0, [
            [0, a],
            [0.75, b],
            [1, "#c9ab74"],
          ]);
          g.globalAlpha = rnd(0.55, 1);
          g.lineWidth = Math.max(0.6, hair * wide);
          g.beginPath();
          g.moveTo(-hair * 1.04, y);
          g.quadraticCurveTo(-hair * 0.45, y, -hair * (1 - tip), y1);
          g.stroke();
        }
    },
  );
  const body = pic(u * 0.62, tall * 1.2, u * 0.6, tall * 0.6, k, (g) => {
    const x0 = -hair - band - head;
    // The handle, turned, thicker in the hand, with a hole to hang it by.
    g.save();
    g.beginPath();
    g.moveTo(x0 + u * 0.01, -u * 0.036);
    g.bezierCurveTo(
      x0 - u * 0.05,
      -u * 0.012,
      x0 - u * 0.07,
      -u * 0.016,
      x0 - u * 0.15,
      -u * 0.026,
    );
    g.bezierCurveTo(
      x0 - u * 0.24,
      -u * 0.036,
      x0 - u * 0.3,
      -u * 0.024,
      x0 - u * 0.3,
      0,
    );
    g.bezierCurveTo(
      x0 - u * 0.3,
      u * 0.024,
      x0 - u * 0.24,
      u * 0.036,
      x0 - u * 0.15,
      u * 0.026,
    );
    g.bezierCurveTo(
      x0 - u * 0.07,
      u * 0.016,
      x0 - u * 0.05,
      u * 0.012,
      x0 + u * 0.01,
      u * 0.036,
    );
    g.closePath();
    wood(g, x0 - u * 0.31, -u * 0.036, u * 0.33, u * 0.072);
    g.fillStyle = lin(g, 0, -u * 0.036, 0, u * 0.036, [
      [0, "rgba(255,232,190,.42)"],
      [0.3, "rgba(255,232,190,.12)"],
      [1, "rgba(14,7,3,.55)"],
    ]);
    g.fill();
    g.restore();
    g.fillStyle = "#1a0f07";
    g.beginPath();
    g.arc(x0 - u * 0.272, 0, u * 0.007, 0, TAU);
    g.fill();
    // The head, a rounded bar as long as the brush is wide.
    g.save();
    box(g, x0, -tall * 0.53, head, tall * 1.06, [
      u * 0.034,
      u * 0.008,
      u * 0.008,
      u * 0.034,
    ]);
    wood(g, x0, -tall * 0.53, head, tall * 1.06);
    g.fillStyle = lin(g, x0, 0, x0 + head, 0, [
      [0, "rgba(255,232,190,.5)"],
      [0.22, "rgba(255,232,190,.16)"],
      [0.7, "rgba(14,7,3,.1)"],
      [1, "rgba(14,7,3,.55)"],
    ]);
    g.fill();
    g.fillStyle = lin(g, 0, -tall * 0.53, 0, tall * 0.53, [
      [0, "rgba(255,236,200,.4)"],
      [0.04, "rgba(255,236,200,0)"],
      [0.9, "rgba(14,7,3,0)"],
      [1, "rgba(14,7,3,.6)"],
    ]);
    g.fill();
    g.restore();
    // The brass band that holds the hair, with its pins.
    const bx = -hair - band;
    box(g, bx, -tall * 0.515, band * 1.15, tall * 1.03, u * 0.004);
    g.fillStyle = lin(g, bx, 0, bx + band * 1.15, 0, BRASS);
    g.fill();
    g.fillStyle = lin(g, 0, -tall / 2, 0, tall / 2, [
      [0, "rgba(255,248,224,.25)"],
      [0.5, "rgba(255,248,224,0)"],
      [1, "rgba(20,12,2,.4)"],
    ]);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const y = lerp(-0.46, 0.46, i / 8) * tall;
      g.fillStyle = "#4b3714";
      g.beginPath();
      g.arc(bx + band * 0.55, y + u * 0.001, u * 0.0042, 0, TAU);
      g.fill();
      g.fillStyle = "#f3e6bd";
      g.beginPath();
      g.arc(bx + band * 0.5, y - u * 0.0008, u * 0.0024, 0, TAU);
      g.fill();
    }
  });
  const shade = pic(u * 0.66, tall * 1.3, u * 0.62, tall * 0.65, 0.4, (g) => {
    g.shadowColor = "rgba(2,14,10,.62)";
    g.shadowBlur = u * 0.03 * 0.4;
    g.shadowOffsetX = 4000;
    g.translate(-4000 / 0.4, 0);
    put(g, body, 0, 0);
    put(g, bristles, 0, 0);
  });
  return { bristles, body, shade };
};

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live, still } = layer(c);
  const PW = Math.min(W * 0.62, H * 1.1),
    PH = Math.min(PW * 0.56, H * 0.61),
    X0 = (W - PW) / 2,
    Y0 = H * 0.57 - PH / 2,
    CX = W / 2,
    CY = Y0 + PH * 0.5;
  const paper = c.el("div", "", root);
  paper.style.cssText = `position:absolute;left:${X0}px;top:${Y0}px;width:${PW}px;height:${PH}px;border-radius:${H * 0.012}px;background:radial-gradient(ellipse at 50% 40%,#1f4d3c,#12332a);box-shadow:0 ${H * 0.018}px ${H * 0.045}px #03140ea0,0 ${H * 0.004}px 0 #0b241c,inset 0 1px 0 #7fae9540`;
  const size = Math.min(c.fit(PW * 0.86), PH * 0.62),
    num = number(
      c,
      paper,
      PW / 2,
      PH / 2,
      size,
      `color:${GOLD};visibility:hidden;text-shadow:0 .018em 0 #7f6637,0 .05em .1em #04140ecc`,
    );
  c.final(num);
  const under = still(),
    figures = still(),
    cover = still(),
    front = live();
  const tile = grainTile();
  const fillSand = (g) => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = g.createPattern(tile, "repeat");
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.restore();
  };

  // ---- the sheet: its fibres, a double gold line and a snowflake in each corner ----
  {
    const g = under.g;
    g.save();
    box(g, X0, Y0, PW, PH, H * 0.012);
    g.clip();
    for (let i = 0; i < 520; i++) {
      const x = rnd(X0, X0 + PW),
        y = rnd(Y0, Y0 + PH),
        a = rnd(0, TAU),
        l = H * rnd(0.004, 0.014);
      g.strokeStyle = i % 2 ? "rgba(180,214,196,.07)" : "rgba(2,16,11,.14)";
      g.lineWidth = rnd(0.5, 1);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
        x + Math.cos(a + 0.6) * l * 1.6,
        y + Math.sin(a + 0.6) * l * 1.6,
      );
      g.stroke();
    }
    g.restore();
    g.strokeStyle = "rgba(190,160,104,.62)";
    for (const [o, w] of [
      [0.017, 0.0022],
      [0.024, 0.001],
    ]) {
      g.lineWidth = H * w;
      box(g, X0 + H * o, Y0 + H * o, PW - H * o * 2, PH - H * o * 2, H * 0.006);
      g.stroke();
    }
  }

  // ---- the number in sand, heaped a little, with loose grains round it ----
  {
    const p = paper.getBoundingClientRect(),
      zoom = p.width / PW,
      ink = pic(PW, PH, 0, 0, k, (g) => {
        g.font = `800 ${size}px Manrope, sans-serif`;
        const f = g.measureText("0"),
          at = document.createRange();
        // Each figure in the middle of the place the browser gave it: the page sets them all
        // equally wide, a canvas does not.
        c.digits.forEach((d, i) => {
          at.setStart(num.firstChild, i);
          at.setEnd(num.firstChild, i + 1);
          const b = at.getBoundingClientRect(),
            wide = b.width / zoom - size * 0.015,
            rise = f.fontBoundingBoxAscent,
            tall = rise + f.fontBoundingBoxDescent;
          g.fillText(
            d,
            (b.left - p.left) / zoom + (wide - g.measureText(d).width) / 2,
            (b.top + b.height / 2 - p.top) / zoom - tall / 2 + rise,
          );
        });
      }),
      hole = pic(PW, PH, 0, 0, k, (g) => {
        g.fillRect(0, 0, PW, PH);
        g.globalCompositeOperation = "destination-out";
        put(g, ink, 0, 0);
      }),
      heaped = pic(PW, PH, 0, 0, k, (g) => {
        put(g, ink, 0, 0);
        g.globalCompositeOperation = "source-in";
        fillSand(g);
        g.globalCompositeOperation = "source-atop";
        for (const [color, o, blur] of [
          ["rgba(66,44,14,.85)", -0.02, 0.05],
          ["rgba(255,244,214,.85)", 0.016, 0.03],
        ]) {
          g.shadowColor = color;
          g.shadowBlur = size * blur * k;
          g.shadowOffsetX = size * o * 0.7 * k;
          g.shadowOffsetY = size * o * k;
          put(g, hole, 0, 0);
        }
      });
    const g = figures.g;
    put(g, heaped, X0, Y0);
    // Grains that lie loose: many along the edges of the figures, a few in the brush's tracks.
    const q = 0.5,
      small = pic(PW, PH, 0, 0, q, (s) => put(s, ink, 0, 0)),
      w = small.cv.width,
      a = small.g.getImageData(0, 0, w, small.cv.height).data,
      on = (x, y) => a[((y | 0) * w + (x | 0)) * 4 + 3] > 128;
    for (let i = 0, n = 0; i < 30000 && n < 1000; i++) {
      const x = rnd(3, w - 3),
        y = rnd(3, small.cv.height - 3);
      if (
        on(x, y) ||
        !(on(x + 2.6, y) || on(x - 2.6, y) || on(x, y + 2.6) || on(x, y - 2.6))
      )
        continue;
      n++;
      g.fillStyle = GRAINS[n % 4];
      g.fillRect(X0 + x / q, Y0 + y / q, rnd(0.8, 2.2), rnd(0.8, 2));
    }
    for (let i = 0; i < 90; i++) {
      const y = rnd(Y0 + PH * 0.04, Y0 + PH * 0.96),
        x = rnd(X0, X0 + PW * 0.9),
        l = PW * rnd(0.05, 0.4);
      for (let j = 0; j < 9; j++) {
        g.globalAlpha = rnd(0.15, 0.6);
        g.fillStyle = GRAINS[j % 4];
        const px = x + l * Math.random();
        if (px < X0 + PW)
          g.fillRect(
            px,
            y + rnd(-1, 1) * rnd(0, 4),
            rnd(0.7, 1.7),
            rnd(0.7, 1.4),
          );
      }
    }
    g.globalAlpha = 1;
    under.cv.style.visibility = figures.cv.style.visibility = "hidden";
  }
  // For the reveal: the sand of the number, seen from the middle of the sheet, off the sheet.
  num.rv = {
    taken: false,
    take() {
      this.taken = true;
      figures.cv.style.visibility = "hidden";
      return { cv: figures.cv, w: W, h: H, ox: CX, oy: CY };
    },
  };

  // ---- the sand that covers the sheet ----
  const cell = 3,
    gw = Math.ceil(PW / cell),
    gh = Math.ceil(PH / cell),
    relief = reliefPic(
      heaps(gw, gh, [
        [46, 1],
        [19, 0.42],
        [8, 0.17],
        [3, 0.05],
      ]),
      gw,
      gh,
      cell,
      1.75,
    );
  const sand = pic(PW, PH, 0, 0, k, (g) => {
    fillSand(g);
    put(g, relief, 0, 0);
    // It thins out to single grains along the edge of the sheet.
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 9000; i++) {
      const along = Math.random() * 2 * (PW + PH),
        d = H * 0.02 * Math.random() ** 2.1 - 1,
        [x, y] =
          along < PW
            ? [along, d]
            : along < PW * 2
              ? [along - PW, PH - d]
              : along < PW * 2 + PH
                ? [d, along - PW * 2]
                : [PW - d, along - PW * 2 - PH],
        s = H * rnd(0.0007, 0.0026);
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  });
  // Handfuls: where one lands, sand shows through a ragged patch. The patch is thick in the
  // middle and single grains at its rim.
  const HR = H * 0.085,
    patches = [0, 1, 2, 3].map(() =>
      pic(HR * 2, HR * 2, HR, HR, k, (g) => {
        const n = g.canvas.width,
          img = g.createImageData(n, n),
          bumps = Array.from({ length: 5 }, () => [
            rnd(0, TAU),
            rnd(0.04, 0.16),
          ]);
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            const dx = (x / n) * 2 - 1,
              dy = (y / n) * 2 - 1,
              a = Math.atan2(dy, dx);
            let r = Math.hypot(dx, dy);
            bumps.forEach(([p, o], j) => (r += o * Math.sin(a * (j + 2) + p)));
            if (Math.random() > (r - 0.42) / 0.52)
              img.data[(y * n + x) * 4 + 3] = 255;
          }
        g.putImageData(img, 0, 0);
      }),
    ),
    scoop = pic(HR * 2, HR * 2, HR, HR, k, () => {});
  const land = (h) => {
    const g = scoop.g;
    g.globalCompositeOperation = "copy";
    put(g, h.p, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.drawImage(sand.cv, X0 - h.x, Y0 - h.y, sand.w, sand.h);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = rad(g, -HR * 0.3, -HR * 0.4, 0, 0, 0, HR, [
      [0, "rgba(255,244,214,.24)"],
      [0.5, "rgba(255,244,214,0)"],
      [1, "rgba(58,38,12,.42)"],
    ]);
    g.fillRect(-HR, -HR, HR * 2, HR * 2);
    put(cover.g, scoop, h.x, h.y);
  };
  const POUR = D * 0.36,
    FALL = D * 0.11,
    handfuls = [];
  const across = 15,
    down = 8;
  for (let i = 0; i < across; i++)
    for (let j = 0; j < down; j++) {
      const q = (i + rnd(-0.4, 1.4)) / across;
      handfuls.push({
        x: X0 + PW * clamp(q, 0, 1),
        y: Y0 + PH * clamp((j + rnd(-0.3, 1.3)) / down, 0, 1),
        // The pour goes from one side to the other.
        at: FALL * 0.7 + (POUR - FALL) * (0.72 * q + rnd(0, 0.28)),
        p: patches[(i * 3 + j) % 4],
        down: false,
      });
    }
  // A handful on its way: grains strung out by their fall.
  const falling = [0, 1, 2].map(() =>
    pic(H * 0.13, H * 0.24, H * 0.065, H * 0.12, k, (g) => {
      for (let i = 0; i < 230; i++) {
        const y = rnd(-0.12, 0.12) * H,
          w = 0.03 + 0.035 * Math.random(),
          x = rnd(-1, 1) * w * H * (0.6 + Math.random() * 0.4);
        g.globalAlpha = rnd(0.35, 1);
        g.fillStyle = GRAINS[i % 4];
        g.fillRect(x, y, rnd(0.8, 1.9), H * rnd(0.003, 0.014));
      }
    }),
  );

  // ---- the ridge the brush pushes: heaped against the bristles, running out in front ----
  const RW = H * 0.13,
    rc = 1.6,
    rw = Math.ceil(RW / rc),
    rh = Math.ceil((PH * 1.02) / rc),
    ridges = [0, 1].map(() => {
      const n = heaps(rw, rh, [
          [22, 0.5],
          [10, 0.32],
          [4, 0.14],
        ]),
        h = new Float32Array(rw * rh);
      for (let y = 0; y < rh; y++)
        for (let x = 0; x < rw; x++) {
          const u = x / rw,
            i = y * rw + x;
          h[i] =
            8 * (1 - (Math.abs(u - 0.24) / (u < 0.24 ? 0.3 : 0.7)) ** 1.3) +
            n[i] * 5;
        }
      const lit = reliefPic(h, rw, rh, rc, 0.36);
      return pic(RW, PH * 1.02, 0, PH * 0.51, k, (g) => {
        g.translate(0, -PH * 0.51);
        fillSand(g);
        put(g, { ...lit, ox: 0, oy: 0 }, 0, 0);
        g.globalCompositeOperation = "destination-out";
        const dot = Math.max(1, 1.3 / k);
        for (let y = 0; y < PH * 1.02; y += dot) {
          const reach =
            0.7 + 0.2 * n[Math.min(rh - 1, Math.floor(y / rc)) * rw + 10];
          for (let x = RW * 0.45; x < RW; x += dot)
            if (Math.random() < (x / RW - reach + 0.2) / 0.26)
              g.fillRect(x + rnd(-dot, dot), y + rnd(-dot, dot), dot, dot);
        }
      });
    });
  const { bristles, body, shade } = paintBrush(PH * 1.04, H, k);
  const dust = paintGlow(H * 0.06, "206,178,124", 1),
    glint = pic(40, 40, 20, 20, k, (g) => {
      g.fillStyle = "#fff8e2";
      for (let i = 0; i < 4; i++) {
        g.rotate(TAU / 4);
        g.beginPath();
        g.moveTo(0, -20);
        g.quadraticCurveTo(1.6, -1.6, 20, 0);
        g.quadraticCurveTo(1.6, 1.6, 0, 0);
        g.fill();
      }
    });
  const glints = Array.from({ length: 12 }, () => ({
    x: CX + rnd(-0.5, 0.5) * size * 0.62 * c.len,
    y: CY + rnd(-0.36, 0.36) * size,
    at: D * rnd(0.72, 1.25),
    s: (H / 785) * rnd(0.35, 0.8),
  }));

  const S0 = D * 0.44,
    S1 = D * 0.785,
    TILT = 0.06;
  let bits = [],
    puffs = [],
    edge = X0 - H * 0.05,
    spilled = false,
    full = false;
  const fling = (x, y, vx, vy, life) =>
    bits.push({
      x,
      y,
      vx,
      vy,
      life,
      age: 0,
      s: rnd(0.9, 2.3) * (H / 785),
      c: GRAINS[bits.length % 4],
    });

  await play(c, (t, dt, sec) => {
    front.begin(t, dt);
    const g = front.g;
    if (!full) {
      for (const h of handfuls)
        if (!h.down && t >= h.at) {
          h.down = true;
          land(h);
          if (Math.random() < 0.5)
            puffs.push({ x: h.x, y: h.y, age: 0, vx: 0 });
          for (let i = 0; i < 4; i++)
            fling(
              h.x + rnd(-1, 1) * HR * 0.7,
              h.y,
              rnd(-1, 1) * H * 0.16,
              -H * rnd(0.05, 0.2),
              rnd(0.12, 0.3),
            );
        }
      // The last of it fills the gaps that are left.
      const q = span(t, POUR * 0.86, S0 - D * 0.03);
      if (q > 0) {
        cover.g.globalAlpha = q === 1 ? 1 : 0.16;
        cover.g.drawImage(sand.cv, X0, Y0, sand.w, sand.h);
        cover.g.globalAlpha = 1;
      }
      if (q === 1) {
        full = true;
        under.cv.style.visibility = "visible";
        // Not when the number has already been carried off, on a very slow machine.
        if (!num.rv.taken)
          figures.cv.style.visibility = num.style.visibility = "visible";
      }
    }
    for (const [i, h] of handfuls.entries()) {
      const q = span(t, h.at - FALL, h.at);
      if (q <= 0 || q >= 1) continue;
      putAt(g, falling[i % 3], h.x, lerp(-H * 0.14, h.y - H * 0.04, q ** 1.5), {
        sy: 0.7 + q * 0.6,
        o: Math.min(1, (1 - q) * 5),
      });
    }

    // The sweep: the brush comes in, sets off, crosses the sheet and lifts away.
    const q = span(t, S0, S1),
      run = 0.35 * q + 0.65 * easeInOut(q),
      from = X0 - H * 0.03,
      to = X0 + PW + H * 0.07,
      last = edge;
    edge = lerp(from, to, run);
    const speed = (edge - last) / Math.max(0.001, sec),
      lean = (y) =>
        (CY - y) * Math.tan(TILT) + Math.sin(y / (H * 0.05)) * H * 0.0035;
    if (q > 0 && q < 1) {
      const s = cover.g;
      s.globalCompositeOperation = "destination-out";
      s.beginPath();
      s.moveTo(0, 0);
      for (let y = Y0 - 4; y <= Y0 + PH + 4; y += H * 0.012)
        s.lineTo(edge - H * 0.012 + lean(y), y);
      s.lineTo(0, H);
      s.fill();
      s.globalCompositeOperation = "source-over";
    } else if (q === 1 && !spilled) {
      // All it was pushing goes over the edge.
      spilled = true;
      cover.g.clearRect(0, 0, W + 4, H + 4);
      for (let i = 0; i < 330; i++) {
        const y = Y0 + PH * Math.random();
        fling(
          X0 + PW + rnd(-0.01, 0.09) * H,
          y,
          H * rnd(0.05, 0.75),
          H * rnd(-0.32, 0.2),
          rnd(0.35, 0.95),
        );
      }
      for (let i = 0; i < 9; i++)
        puffs.push({
          x: X0 + PW + H * 0.05,
          y: Y0 + PH * rnd(0, 1),
          age: 0,
          vx: H * 0.16,
        });
    }
    if (q > 0 && q < 1) {
      const load = 0.3 + 0.7 * easeOut(Math.min(1, run * 1.5)),
        off = span(edge, X0 + PW - RW * 0.8, to),
        mix = 0.5 + 0.5 * Math.sin(t / 42);
      g.save();
      // Shade in front of the heap, then the heap, turning over as it goes.
      g.translate(edge, CY);
      g.transform(1, 0, -Math.tan(TILT), 1, 0, 0);
      g.beginPath();
      g.rect(-H, -PH * 0.5, H * 2, PH);
      g.clip();
      g.fillStyle = lin(g, RW * load * 0.6, 0, RW * load * 1.25, 0, [
        [0, "rgba(44,28,8,.5)"],
        [1, "rgba(44,28,8,0)"],
      ]);
      g.globalAlpha = 1 - off;
      g.fillRect(0, -PH / 2, RW * 1.4, PH);
      ridges.forEach((r, i) =>
        putAt(g, r, -H * 0.018, (i ? 1 : -1) * Math.sin(t / 60) * H * 0.004, {
          sx: load * (0.96 + 0.08 * (i ? mix : 1 - mix)),
          sy: 1,
          o: (i ? mix : 1) * (1 - off * 0.8),
        }),
      );
      g.restore();
      const n = Math.min(46, (speed / (W * 1.6)) * sec * 60 * 22);
      for (let i = 0; i < n; i++) {
        const y = Y0 + PH * Math.random(),
          x = edge + lean(y) + RW * load * rnd(0.1, 0.8);
        fling(
          x,
          y,
          speed * rnd(0.5, 1.35),
          H * rnd(-0.5, 0.16),
          rnd(0.16, 0.46),
        );
      }
      if (Math.random() < sec * 26)
        puffs.push({
          x: edge + RW * 0.6,
          y: Y0 + PH * Math.random(),
          age: 0,
          vx: speed * 0.5,
        });
    }

    puffs = puffs.filter((p) => (p.age += sec) < 0.5);
    for (const p of puffs) {
      p.x += p.vx * sec * (1 - p.age * 1.6);
      const f = p.age / 0.5;
      putAt(g, dust, p.x, p.y, {
        sx: 0.8 + 1.5 * easeOut(f),
        o: 0.13 * (1 - f),
      });
    }
    bits = bits.filter((p) => (p.age += sec) < p.life);
    const drag = Math.exp(-2.2 * sec);
    for (const p of bits) {
      p.vx *= drag;
      p.vy = p.vy * drag + H * 1.5 * sec;
      p.x += p.vx * sec;
      p.y += p.vy * sec;
      g.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2.5);
      g.fillStyle = p.c;
      g.fillRect(p.x, p.y, p.s, p.s);
    }
    g.globalAlpha = 1;

    // The brush, over everything.
    const come = span(t, S0 - D * 0.12, S0 - D * 0.01),
      away = span(t, S1 - D * 0.015, S1 + D * 0.13);
    if (come > 0 && away < 1) {
      const lift = (1 - easeOut(come)) * 0.9 + easeOut(away),
        // It draws back a touch before it sets off.
        wind =
          Math.sin(Math.PI * span(t, S0 - D * 0.05, S0 + D * 0.03)) * H * 0.012,
        x = edge - (1 - easeBack(come)) * H * 0.2 - wind + away * H * 0.2,
        y = CY - lift * H * 0.05 + Math.sin(t / 75) * H * 0.003,
        a = TILT + Math.sin(t / 105) * 0.007 - away * 0.22 - (1 - come) * 0.12,
        press = Math.min(1, speed / (W * 1.4)) * (1 - away),
        o = Math.min(1, come * 2.2) * (1 - smooth(away));
      putAt(
        g,
        shade,
        x + H * (0.008 + 0.03 * lift),
        y + H * (0.016 + 0.05 * lift),
        { a, o: o * 0.9 },
      );
      g.save();
      g.globalAlpha = o;
      g.translate(x, y);
      g.rotate(a);
      // Pressed down and dragged, the hair shortens and spreads.
      putAt(g, bristles, -H * 0.118 * press * 0.16, 0, {
        sx: 1,
        sy: 1 + press * 0.025,
      });
      putAt(g, body, 0, 0, {});
      g.restore();
    }
    for (const p of glints) {
      const v = Math.sin(Math.PI * span(t, p.at, p.at + D * 0.12));
      if (v > 0) putAt(g, glint, p.x, p.y, { sx: p.s * v, o: v });
    }
  });
}
