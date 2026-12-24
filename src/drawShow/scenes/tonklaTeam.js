// The card stunt of a school sports day, for 2 to 5 numbers: a wooden stand in tiers with a
// Tonkla standing at every place, a board in everybody's hands, and one Tonkla with two flags who
// walks up to them and gives the signals. The boards go up as a picture of his face, the face
// laughs, and all go down again but those that make the numbers, so the stand and the people on it
// are seen all round them. Every board carries its own piece of the picture, so the figures come
// out clean. The stand itself is in tonklaStand.js, what follows in tonklaTeamReveal.js.
import { easeInOut, mixUp, pick, rnd } from "../paintKit.js";
import { easeBack, layer, lerp, lin, number, pic, play, span } from "./kit.js";
import { fonts } from "./paperArt.js";
import { stand } from "./tonklaStand.js";
import {
  doodle,
  drawSticker,
  flag,
  hatch,
  headOf,
  REACH,
  tonkla,
  turntable,
  typed,
} from "./tonklaPuppet.js";
import { walker } from "./tonklaWalk.js";

const CREAM = "#fff4dc",
  FIELD = "#1a5140",
  // What is behind his face: wine or a dusty blue, with the doodles beside it to match.
  GROUNDS = [
    ["#6a2f39", "#79404a", ["#5f9278", "#7f9fb0"]],
    ["#38596b", "#466a7c", ["#5f9278", "#a04a50"]],
  ],
  FLIP = 190; // ms a board takes to turn

// The ways a signal runs through the stand; u, v and the result go from 0 to 1.
const WAVES = [
  (u) => u,
  (u) => 1 - u,
  (u, v) => (u + v) / 2,
  (u, v) => Math.min(1, Math.hypot((u - 0.5) * 1.8, v - 0.5)),
  (u, v) => 1 - Math.min(1, Math.hypot((u - 0.5) * 1.8, v - 0.5)),
];

export async function scene(c) {
  const { W, H, D, texts, rows, cols, len } = c,
    two = rows > 1;
  await fonts(c, [["800 90px Manrope", "0123456789"]]);
  const { root, k, live } = layer(c);

  // The stand: seven tiers `p` high, and an odd number of places across, so that a number can
  // have the middle one.
  const ny = 7,
    p = H * 0.112,
    TOP = H * 0.09,
    LEFT = W * 0.11,
    GW = W - LEFT * 2,
    GH = ny * p,
    nx = 17, // three numbers of five boards each, and one between them
    cw = GW / nx,
    foot = (row) => TOP + (row + 1) * p;

  // A number takes a block of whole boards, `wide` by `high`, with people left between two blocks.
  const back = live(),
    em = len * 0.62 + 0.08,
    odd = (v) => Math.floor((v - 1) / 2) * 2 + 1,
    most = Math.min(two ? 5 : nx, odd((nx - cols + 1) / cols)),
    F = Math.min((most * cw) / em, H * (two ? 0.225 : 0.32)),
    wide = Math.min(most, odd(Math.ceil((F * em) / cw - 0.01) + 1)),
    high = Math.ceil((F * 0.82) / p),
    edge = (nx - wide) / 2;
  const nums = texts.map((text, i) => {
    const { k: at, m } = c.spot(i),
      low = c.line(i),
      // The lower line leaves its middle to the one with the flags.
      off = m > 2 || low ? edge : Math.min(edge, (wide + 3) / 2),
      x = W / 2 + (m > 1 ? (at / (m - 1)) * 2 - 1 : 0) * off * cw,
      row = low ? 4 : 1,
      y = TOP + (row + high / 2) * p,
      e = number(
        c,
        root,
        x,
        y,
        F,
        `padding:0;line-height:1.1;letter-spacing:0;color:${CREAM};text-shadow:0 .02em .05em #03140e80;opacity:0`,
      );
    e.textContent = text;
    e.rv = { go: false };
    c.final(i, e, { reveal: "tonklaTeam" });
    return { e, text, x, y, row };
  });
  const front = live();
  const gone = () => nums.some((n) => n.e.rv.go);

  /* ----- the pictures, cut up over the boards ----- */
  const kk = Math.min(k, 1.5),
    box = root.getBoundingClientRect(),
    picture = (paint) =>
      pic(GW, GH, 0, 0, kk, (g) => {
        paint(g);
        // No two boards quite the same.
        for (let i = 0; i < nx * ny; i++) {
          g.fillStyle =
            i % 2
              ? `rgba(255,244,220,${rnd(0, 0.035)})`
              : `rgba(3,20,14,${rnd(0, 0.07)})`;
          g.fillRect((i % nx) * cw, Math.floor(i / nx) * p, cw, p);
        }
      }),
    [ground, stripe, cols2] = pick(GROUNDS),
    sides = mixUp(["tree", "gift", "star", "bell", "snowman", "cane"]);
  const face = (name) => (g) => {
    g.fillStyle = ground;
    g.fillRect(0, 0, GW, GH);
    // Rays from behind his head.
    g.save();
    g.translate(GW / 2, GH * 0.34);
    g.fillStyle = stripe;
    for (let i = 0; i < 14; i++) {
      g.rotate((Math.PI * 2) / 14);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(GW, -GW * 0.11);
      g.lineTo(GW, GW * 0.11);
      g.fill();
    }
    g.restore();
    [
      [0.13, 0.3, 0.4, 0],
      [0.87, 0.3, 0.4, 1],
      [0.23, 0.76, 0.27, 1],
      [0.77, 0.76, 0.27, 0],
    ].forEach(([x, y, z, j], i) =>
      drawSticker(
        g,
        doodle(sides[i], GH * z, kk, cols2[j], 4.4),
        GW * x,
        GH * y,
        { a: (i % 2 ? 1 : -1) * 0.1 },
      ),
    );
    drawSticker(g, headOf(name, GH * 0.58, kk), GW / 2, GH * 0.605);
  };
  const plain = (g) => {
    g.fillStyle = lin(g, 0, 0, 0, GH, [
      [0, "#1d5a47"],
      [1, FIELD],
    ]);
    g.fillRect(0, 0, GW, GH);
    hatch(g, 0, 0, GW, GH, "rgba(120,180,150,.07)", p * 0.45);
  };
  const smile = picture(face("happy")),
    laugh = picture(face("laugh")),
    field = picture(plain),
    result = pic(GW, GH, 0, 0, kk, (g) => {
      g.drawImage(field.cv, 0, 0, GW, GH);
      g.fillStyle = CREAM;
      for (const n of nums) typed(g, n.e, n.text, F, box, LEFT, TOP);
    });

  /* ----- when each board turns to what ----- */
  const UP = D * 0.2,
    JOKE = D * 0.35,
    CLEAR = D * 0.43,
    waves = mixUp(WAVES),
    locks = c.seq(0.63, 0.87),
    TURN = D * 0.9;
  const boards = Array.from({ length: nx * ny }, (_, i) => {
    const cx = i % nx,
      cy = Math.floor(i / nx),
      u = cx / (nx - 1),
      v = cy / (ny - 1),
      X = (cx + 0.5) * cw,
      Y = (cy + 0.5) * p,
      turns = [{ t: UP + waves[0](u, v) * D * 0.1 + rnd(0, 40), p: smile }];
    if (Math.abs(X - GW / 2) < GH * 0.36 && Y < GH * 0.64)
      turns.push({ t: JOKE + rnd(0, 150), p: laugh });
    const mine = nums.findIndex(
        (n) =>
          Math.abs(X + LEFT - n.x) < (wide * cw) / 2 &&
          cy >= n.row &&
          cy < n.row + high,
      ),
      t = CLEAR + waves[1](u, v) * D * 0.09 + rnd(0, 40);
    // Down again, but for the blocks the numbers come on.
    turns.push({ t, p: mine < 0 ? null : field });
    if (mine >= 0)
      turns.push({ t: locks[mine] - FLIP - rnd(0, D * 0.085), p: result });
    return {
      cx,
      cy,
      X,
      Y,
      turns,
      mine,
      ph: rnd(0, 6),
      who: Math.floor(rnd(0, 5)),
      off: waves[2](u, v),
    };
  });

  /* ----- the people ----- */
  const BOY = p * 1.2,
    small = tonkla(BOY, k, ["front"]),
    seat = (pose) => {
      const a = pic(p * 1.2, p * 1.6, p * 0.6, p * 1.48, k, (g) =>
        small.draw(g, 0, 0, pose),
      );
      // The same in the shade, laid over him as the light goes down.
      a.dark = pic(a.w, a.h, a.ox, a.oy, k, (g) => {
        g.drawImage(a.cv, -a.ox, -a.oy, a.w, a.h);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = "#062019";
        g.fillRect(-p, -p * 2, p * 2, p * 3);
      });
      return a;
    },
    // Not all of them stand alike.
    stands = [
      { armL: 0.1, armR: -0.1 },
      { face: "happy", armL: 0.1, armR: -0.1, nod: 0.12 },
      { face: "happy", armL: 0.1, armR: -0.1, nod: -0.12 },
      { armL: 0.1, armR: -0.1, lean: 0.05 },
      { face: "laugh", armL: 0.1, armR: -0.1 },
    ].map(seat),
    cheers = seat({ face: "laugh", armL: 2.15, armR: -2.15 }),
    tiers = stand({ W, H, k, p, ny, foot, left: LEFT, cw }),
    // Those on the wings have no boards, they are there to cheer.
    fans = tiers.places.map((at) => ({
      ...at,
      ph: rnd(0, 6),
      who: Math.floor(rnd(0, 5)),
    }));
  const TALL = H * 0.36,
    leader = tonkla(TALL, k, ["front", "back"]),
    round = turntable(TALL, k),
    walk = walker(TALL, k, ["rear", "front"]),
    HERE = D * 0.155, // he has walked up
    flags = ["#8f3b44", "#4d8468"].map((col) => flag(TALL * 0.34, k, col));

  // Where his arms are, from 0 (down) to 1 (straight up): [left, right] at a time.
  const beats = [
    [0, 0.05, 0.05],
    [UP - 170, 0.05, 0.05],
    [UP, 0.95, 0.95],
    [UP + 260, 0.95, 0.95],
    [UP + 480, 0.6, 0.6],
    [JOKE - 150, 0.35, 0.35],
    [JOKE, 0.66, 0.66],
    [CLEAR - 190, 0.35, 0.35],
    [CLEAR, 0.7, 0.7],
    ...nums.flatMap((n, j) => {
      const left = n.x < W / 2 - 1,
        mid = Math.abs(n.x - W / 2) < 1,
        high = two && c.line(j) ? 0.5 : 0.78,
        t = locks[j] - FLIP - D * 0.075;
      return [
        [t - 90, 0.25, 0.25],
        [t + 60, left || mid ? high : 0.2, !left || mid ? high : 0.2],
      ];
    }),
    [TURN, 0.3, 0.3],
  ];
  const armsAt = (t) => {
    let i = 0;
    while (i < beats.length - 1 && t >= beats[i + 1][0]) i++;
    const a = beats[i],
      b = beats[Math.min(i + 1, beats.length - 1)],
      q = easeInOut(span(t, a[0], b[0]));
    return [lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
  };

  let since = 0;
  await play({ D, root, wait: c.wait }, (t, dt) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g,
      go = gone();
    if (go) since += dt;

    /* the stand */
    const come = 1 - (1 - span(t, 0, D * 0.09)) ** 3,
      sink = span(since, 520, 900) ** 2;
    g.save();
    g.translate(0, (1 - come) * H * 0.5 + sink * H * 0.4);
    g.globalAlpha = come;
    g.drawImage(tiers.pic.cv, 0, 0, tiers.pic.w, tiers.pic.h);
    // The light goes down a little on the people, so that the numbers stand out, and more as
    // they leave.
    const dim = 0.27 * span(t, CLEAR, CLEAR + D * 0.12);
    const person = (b, x, y, joy, z = 1, duck = 1) => {
      const a = joy ? cheers : stands[b.who],
        hop = joy
          ? Math.abs(Math.sin(t / 95 + b.ph)) * p * 0.09
          : Math.abs(Math.sin(t / 230 + b.ph)) * p * 0.012,
        at = [
          x - a.ox * z,
          y - (a.oy * duck + hop) * z,
          a.w * z,
          a.h * z * duck,
        ];
      g.drawImage(a.cv, ...at);
      if (!dim) return;
      g.globalAlpha = come * dim;
      g.drawImage(a.dark.cv, ...at);
      g.globalAlpha = come;
    };
    g.fillStyle = `rgba(6,32,25,${dim})`;
    g.fillRect(0, -H, W, H * 2.2);
    for (const b of fans)
      person(
        b,
        b.x,
        b.y,
        t > TURN || locks.some((at) => t > at && t < at + 420),
        b.z,
      );

    // What each board is doing: from picture `was` to `now`, `q` of the way.
    const flat = go ? 0 : span(t, D * 0.88, D * 0.93);
    for (const b of boards) {
      let i = -1;
      while (i < b.turns.length - 1 && t >= b.turns[i + 1].t) i++;
      b.was = i > 0 ? b.turns[i - 1].p : null;
      b.now = i < 0 ? null : b.turns[i].p;
      b.q = i < 0 ? 1 : span(t, b.turns[i].t, b.turns[i].t + FLIP);
      if (go && b.mine >= 0) {
        // The numbers have left: down with the last boards, and everybody cheers.
        b.was = field;
        b.now = null;
        b.q = span(since, b.off * 200, b.off * 200 + FLIP);
      }
      // When a board is down it lies at his feet, so only its edge is seen.
      b.up = lerp(b.was ? 1 : 0, b.now ? 1 : 0, easeInOut(b.q));
      b.joy = go ? b.mine < 0 || b.q === 1 : t > TURN && b.mine < 0;
    }
    const drawBoard = (b) => {
      const { was, now, q } = b,
        img = q < 0.5 ? was : now,
        sy = img ? Math.abs(Math.cos(Math.PI * q)) : 0,
        shut = b.mine >= 0 ? flat : 0,
        x = LEFT + b.X,
        w = cw * (1 - 0.06 * (1 - shut)),
        // His shoes and the plank he stands on show under it.
        y0 = b.cy * p + p * 0.05 * (1 - shut),
        h0 = p * (1 - 0.13 * (1 - shut)),
        y = lerp(foot(b.cy) + p * 0.05, TOP + y0 + h0 / 2, b.up),
        h = h0 * sy;
      if (h < p * 0.05) {
        const flatOut = [x - w * 0.43, y - p * 0.025, w * 0.86, p * 0.05];
        g.fillStyle = "#2f6b55";
        g.fillRect(...flatOut);
        g.fillStyle = `rgba(6,32,25,${b.mine < 0 ? dim : 0})`;
        g.fillRect(...flatOut);
        return;
      }
      g.drawImage(
        img.cv,
        (b.X - w / 2) * kk,
        y0 * kk,
        w * kk,
        h0 * kk,
        x - w / 2,
        y - h / 2,
        w,
        h,
      );
      if (sy < 0.97) {
        g.fillStyle = `rgba(4,20,15,${(1 - sy) * 0.45})`;
        g.fillRect(x - w / 2, y - h / 2, w, h);
      }
    };
    // From the top row down, each in front of the one behind, and the boards of a row in front
    // of its people. Behind a board they duck, to be hidden by it.
    for (let y = 0; y < ny; y++) {
      const row = boards.slice(y * nx, (y + 1) * nx);
      for (const b of row)
        person(b, LEFT + b.X, foot(y), b.joy, 1, 1 - 0.24 * b.up);
      row.forEach(drawBoard);
    }
    if (go) {
      g.fillStyle = `rgba(6,32,25,${0.62 * span(since, 40, 330)})`;
      g.fillRect(0, -H, W, H * 2.2);
    }
    g.restore();

    /* the numbers themselves, once their boards are round */
    nums.forEach((n, j) => {
      const q = span(t, locks[j] + 10, locks[j] + 200);
      n.e.style.opacity = q > 0 ? 1 : 0;
      n.e.style.transform = `scale(${1 + 0.07 * Math.sin(Math.PI * q)})`;
    });

    /* the one with the flags */
    const X = W / 2,
      Y = H * 1.0 + sink * H * 0.5,
      turn = span(t, TURN, TURN + 260);
    const pose = { view: "back" };
    f.save();
    if (t < HERE) {
      // Up from where we sit, smaller as he goes.
      const q = 1 - (1 - t / HERE) ** 1.8,
        z = lerp(1.5, 1, q),
        way = q * walk.step * 3;
      f.translate(X, Y + (1 - q) * H * 0.55);
      f.scale(z, z);
      f.translate(-X, -Y);
      pose.legs = walk.legs(way, "rear");
      pose.lean = Math.sin((way / walk.step) * Math.PI) * 0.025;
    }
    let up = armsAt(t);
    if (turn === 1) {
      const w = Math.sin((t - TURN) / 70);
      Object.assign(pose, {
        view: "front",
        face: "laugh",
        nod: w * 0.05,
        // On the spot, in time.
        legs: walk.legs(((t - TURN) / 250) * walk.step, "front"),
      });
      up = [0.88 + w * 0.07, 0.88 - w * 0.07];
    }
    pose.armL = 2.75 * up[0];
    pose.armR = -2.75 * up[1];
    const hop =
      turn === 1
        ? Math.abs(Math.sin(((t - TURN) / 250) * Math.PI)) * H * 0.012
        : Math.max(0, up[0] + up[1] - 1.5) * H * 0.03;
    pose.legL = hop / H > 0.01 ? 0.12 : 0;
    pose.legR = -pose.legL;
    if (turn > 0 && turn < 1) {
      round.draw(
        f,
        X,
        Y - Math.sin(Math.PI * turn) * H * 0.05,
        0.5 + easeInOut(turn) * 0.5,
      );
      f.restore();
      return;
    }
    // A flag in each fist, in line with the arm.
    [
      ["armL", 1.86, -1],
      ["armR", 1.285, 1],
    ].forEach(([arm, hang, side], i) => {
      const [sx, sy] = leader.shoulder(pose.view, arm),
        a = hang + pose[arm],
        r = REACH * leader.u;
      drawSticker(
        f,
        flags[i],
        X + sx + Math.cos(a) * r,
        Y - hop + sy + Math.sin(a) * r,
        { a: a + Math.PI / 2 - side * 0.35, sx: side, sy: 1 },
      );
    });
    leader.draw(f, X, Y - hop, pose);
    f.restore();
  });
}
