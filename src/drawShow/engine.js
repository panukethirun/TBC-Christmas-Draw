// @ts-nocheck -- ported verbatim from mockups/draw-animations.html; typed through engine.d.ts.
import { openRingColor } from "./sparkCard.js";
import { lastLight } from "./lastLight.js";
import { fireGlow, sparkPortal } from "./sparkPortal.js";
import { gelCard } from "./spotCard.js";
import { finale, shellCard } from "./fireworkCard.js";
import { fireworkNight } from "./fireworkNight.js";
import { followSpot } from "./followSpot.js";
import { stampDesk } from "./stampDesk.js";
import { postmarks, pressCard } from "./stampPress.js";
import { baubleBurst } from "./baubleBurst.js";
import { giftPile, giftWraps } from "./giftPile.js";
import { candleHope } from "./candleHope.js";
import { candleWave, waxCard } from "./candleWax.js";
import { cornerOf } from "./lanternLight.js";
import { planeFlock, unfoldCard } from "./paperMail.js";
import { LETTER, paperFlight } from "./paperFlight.js";
import { sparklerCheer, traceCard } from "./sparkTrace.js";
import { sparkWrite } from "./sparkWrite.js";
import { snowflake } from "./paintKit.js";
import { scene as bookScene } from "./scenes/book.js";
import { scene as carolScene } from "./scenes/carol.js";
import { scene as cocoaScene } from "./scenes/cocoa.js";
import { scene as craneScene } from "./scenes/crane.js";
import { scene as curtainScene } from "./scenes/curtain.js";
import { scene as decodeScene } from "./scenes/decode.js";
import { scene as eggScene } from "./scenes/egg.js";
import { scene as examScene } from "./scenes/exam.js";
import { scene as globeScene } from "./scenes/globe.js";
import { scene as inkScene } from "./scenes/ink.js";
import { scene as jackboxScene } from "./scenes/jackbox.js";
import { scene as jarScene } from "./scenes/jar.js";
import { scene as polaroidScene } from "./scenes/polaroid.js";
import { scene as popupScene } from "./scenes/popup.js";
import { scene as puzzleScene } from "./scenes/puzzle.js";
import { scene as rainScene } from "./scenes/rain.js";
import { scene as sandScene } from "./scenes/sand.js";
import { scene as scrollScene } from "./scenes/scroll.js";
import { scene as snowballScene } from "./scenes/snowball.js";
import { scene as snowflakeScene } from "./scenes/snowflake.js";
import { scene as spotlightScene } from "./scenes/spotlight.js";
import { scene as starScene } from "./scenes/star.js";
import { scene as trainScene } from "./scenes/train.js";
import { scene as treeScene } from "./scenes/tree.js";
import { scene as typewriterScene } from "./scenes/typewriter.js";
import { scene as warpScene } from "./scenes/warp.js";
import { scene as whackScene } from "./scenes/whack.js";
import { scene as blocksScene } from "./scenes/blocks.js";
import { scene as tonklaScene } from "./scenes/tonkla.js";
import { GRAND_MS, scene as lumiGrandScene } from "./scenes/lumiGrand.js";
import { load as loadLumi } from "./scenes/lumiSprite.js";
import { STAGE_MS, scene as stageLightsScene } from "./scenes/stageLights.js";
import { GRAND_FIRE_MS, scene as grandFireworksScene } from "./scenes/grandFireworks.js";
import { REVEALS } from "./scenes/reveals.js";
/* Presentation draw animations: the draw animations, the zoom of the bare number, the card forming in the band colour and
   the celebration. Rules: no casino imagery, number first then colour, each phase <= 2 s. */
let fx = null;
let runId = 0;
// What the last draw ended on: its run, whether it finished in time, and the element
// (or canvas area) showing the final number, so the result card can take its place.
let lastRun = null;
let handoff = null;
let maxNumber = 999;
const rand = (a, b) => a + Math.random() * (b - a),
  ri = (a, b) => Math.floor(rand(a, b + 1));
const pad = (n) => String(n).padStart(3, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3),
  easeInOut = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= animation context ================= */
function makeCtx(text, band, D) {
  const my = ++runId;
  // Each run draws into its own stage, so code from a cancelled run that is still
  // finishing (after an await) cannot add pieces to the next draw.
  const root = fx;
  const W = root.clientWidth,
    H = root.clientHeight;
  const digits = [...text],
    len = digits.length;
  const fs = clamp(0.2 * W, 64, 230) * Math.min(1, 3 / len),
    SH = H * 0.76;
  const alive = () => my === runId;
  const c = {
    root,
    W,
    H,
    SH,
    D,
    text,
    digits,
    len,
    fs,
    band,
    alive,
    // A rolling digit for slot i: digit i of a number that could really be drawn, so no
    // 357 when the last wristband is 120. Not tied to the real number, which would hint at it.
    rd: (i) => (i == null ? String(ri(0, 9)) : c.label()[i]),
    label: () =>
      String(ri(1, Math.max(1, maxNumber)))
        .padStart(3, "0")
        .slice(-len)
        .padStart(len, "0"),
    fit: (maxW) => Math.min(fs, maxW / (len * 0.66 + 0.72)),
    // Names what shows the final number at the end: an element, a list of elements
    // (one per digit), or { rect: {x, y, w, h} in the stage, el } for a canvas drawing.
    final(target) {
      if (alive()) handoff = { run: my, target };
      return target;
    },
    wait: (ms) =>
      new Promise((res, rej) =>
        setTimeout(() => (alive() ? res() : rej("abort")), ms),
      ),
    at: (ms, fn) => setTimeout(() => alive() && fn(), ms),
    stops: (a, b) => digits.map((_, i) => D * (a + ((b - a) * (i + 1)) / len)),
    el(tag, cls, parent, html) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      (parent || root).append(e);
      return e;
    },
    center() {
      return c.el("div", "fx-c");
    },
    card(parent, size) {
      // The number on its own, as part of the scene: no card frame, so nothing looks
      // like the result card before the card forms around the number.
      const e = c.el("div", "card bare", parent, text);
      e.style.fontSize = size + "px";
      return e;
    },
    canvas(parent, w = W, h = H) {
      const cv = c.el("canvas", "", parent);
      const dpr = devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.cssText += `position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
      const g = cv.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cv, g };
    },
    loop(fn) {
      return new Promise((res, rej) => {
        const t0 = performance.now();
        let last = t0;
        const step = (now) => {
          if (!alive()) return rej("abort");
          const r = fn(now - t0, Math.min(50, now - last));
          last = now;
          if (r === false) return res();
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    rel(e) {
      const a = e.getBoundingClientRect(),
        b = root.getBoundingClientRect();
      return {
        x: a.left - b.left + a.width / 2,
        y: a.top - b.top + a.height / 2,
        w: a.width,
        h: a.height,
      };
    },
  };
  return c;
}
const A = [];
// ms: the length of a scene that needs longer than the draw setting.
// special: the scene of the special prize, which no other draw plays.
const def = (id, name, desc, run, ms = 0, special = false) =>
  A.push({ id, name, desc, run, ms, special });

/* ===== 4. Gift box ===== */
def(
  "gift",
  "กล่องของขวัญ",
  "กล่องของขวัญผูกโบว์ผ้าซาตินหล่นลงบนพื้นหิมะ สั่นแรงขึ้นเรื่อยๆ จนมีแสงลอดใต้ฝา แล้วฝาก็กระเด็นออก กระดาษหิมะพุ่งขึ้นมา หมายเลขผู้ได้รับรางวัลลอยขึ้นจากในกล่อง",
  async (c) => {
    const { W, H, D } = c,
      s = Math.min(W * 0.34, H * 0.5),
      size = Math.min(c.fit(W * 0.46), H * 0.3);
    const pile = giftPile({
      root: c.el("div", "gp-stage"),
      W,
      H,
      D,
      boxes: [
        {
          x: W / 2,
          y: H * 0.9,
          s,
          wrap: giftWraps(1)[0],
          open: D * 0.56,
          rise: s * 0.66 + size * 0.5,
          card: (el) => {
            const card = c.card(el, size);
            c.final(card);
            return card;
          },
        },
      ],
    });
    await c.loop((t, dt) => {
      if (t > D) return false;
      pile.step(t, dt);
    });
  },
);

/* ===== 5. Shattering bauble ===== */
def(
  "bauble",
  "ลูกบอลคริสต์มาสแตก",
  "ลูกบอลแก้วสีงาช้างลายเกล็ดหิมะแขวนแกว่งอยู่กลางเวที ร้าวทีละจังหวะจนแสงลอดออกมา แล้วแตกกระจายเป็นเศษแก้วแวววาว เหลือจุกทองแกว่งอยู่บนเชือก หมายเลขผู้ได้รับรางวัลลอยออกมาจากข้างใน",
  async (c) => {
    const { W, H, D } = c;
    let number;
    const show = baubleBurst({
      root: c.el("div", "bb-stage"),
      W,
      H,
      D,
      card: (el) => (number = c.final(c.card(el, c.fit(W * 0.6)))),
    });
    // What the glass does when the number leaves it (scenes/baubleReveal.js).
    number.rv = { ...show, x: W / 2, y: H * 0.55, D };
    // The glass goes on falling while the scene gives way to the number.
    c.loop((t, dt) => {
      if (t > D + 900) return false;
      show.step(t, dt);
    }).catch(() => {});
    await c.wait(D);
  },
);

/* ===== 6. Snow globe ===== */
def(
  "globe",
  "ลูกแก้วหิมะ",
  "ลูกแก้วหิมะฐานไม้กลึงขอบทองเหลือง ข้างในมีหมู่บ้านและโบสถ์เปิดไฟ พอเขย่า หิมะหมุนวนจนขาวทั้งลูก แล้วค่อยๆ โปรยลง เผยหมายเลขลอยอยู่เหนือหมู่บ้าน",
  globeScene,
);

/* ===== 8. Stage lights on cards ===== */
// The set, the lamps and the light are in followSpot.js.
let fsLast = -1;
def(
  "followspot",
  "สปอตไลต์ส่องการ์ด",
  "ไฟในโรงละครดับลง สปอตไลต์บนราวเหนือเวทีติดทีละดวง ลำแสงกวาดส่องการ์ดหมายเลขที่ตั้งเรียงอยู่หน้าฉากต้นสน แล้วทุกดวงหันมาบรรจบที่การ์ดของผู้ได้รับรางวัล",
  async (c) => {
    const n = c.W / c.H > 1.25 ? 5 : 3,
      cw = Math.min(c.W * (n === 5 ? 0.15 : 0.25), c.H * 0.38),
      ch = cw * 1.18,
      gap = Math.min((c.W * 0.94 - cw) / (n - 1), cw * 1.42),
      cy = c.H * 0.835 - ch / 2,
      size = Math.min(0.43, 0.8 / (c.len * 0.62)) * cw;
    // A different place from last time.
    let win = ri(0, n - 1);
    if (win === fsLast) win = (win + ri(1, n - 1)) % n;
    fsLast = win;
    const layer = c.el("div", "fs-set");
    const cards = Array.from({ length: n }, (_, i) => {
      const x = c.W / 2 + (i - (n - 1) / 2) * gap;
      let text = c.text;
      if (i !== win)
        for (let k = 0; k < 20 && text === c.text; k++) text = c.label();
      const e = c.el("div", "fs-card", c.root, text);
      e.style.cssText = `left:${x - cw / 2}px;top:${cy - ch / 2}px;width:${cw}px;height:${ch}px;font-size:${size}px;border-radius:${cw * 0.07}px`;
      return { x, e };
    });
    c.final(cards[win].e);
    const scene = followSpot({
      root: c.root,
      layer,
      W: c.W,
      H: c.H,
      D: c.D,
      cards,
      win,
      box: { cw, ch, cy, r: cw * 0.07 },
    });
    await c.loop((t, dt) => {
      scene.step(Math.min(t, c.D), dt);
      return t < c.D;
    });
  },
);

/* ===== 10. Digit rain ===== */
def(
  "rain",
  "ฝนตัวเลข",
  "ตัวเลขและเกล็ดหิมะโปรยลงมาเป็นชั้นลึกตื้น เลขจางกลางจอสลับไปมา แล้วสายฝนตัวเลขไหลมาเติมทีละหลักจากล่างขึ้นบนจนเป็นตัวเลขเต็ม",
  rainScene,
);

/* ===== 12. Spotlight ===== */
def(
  "spotlight",
  "สปอตไลต์ค้นหา",
  "ไฟดับ ลำแสงส่องหาไปตามป้ายเคลือบเล็กๆ ที่แขวนบนหมุดทองเหลือง เลยป้ายที่ใช่ไปแล้วย้อนกลับมาหยุด ป้ายนั้นลอยออกมาขยายใหญ่กลางแสง",
  spotlightScene,
);

/* ===== 13. Fireworks ===== */
// Drawn as in the group scene (fireworkNight.js).
def(
  "fireworks",
  "พลุฉลอง",
  "คืนหิมะเหนือหมู่บ้านและโบสถ์ พลุหลายทรงยิงขึ้นจากหลังหลังคาทีละลูก แสงพลุส่องหิมะบนหลังคาเป็นสี แล้วลูกใหญ่ขึ้นไประเบิดกลางฟ้าทีละหลัก ออกมาเป็นหมายเลขผู้ได้รับรางวัลที่ลุกเป็นพลุคนละแบบคนละสี",
  async (c) => {
    const { W, H, D } = c,
      pace = D / 2400,
      size = Math.min((W * 0.72) / (c.len * 0.66), H * 0.5),
      side = Math.random() < 0.5 ? 0 : 1,
      // Small shells to both sides in turn while the big ones climb.
      at = (i, u, v, r, ms) => ({
        x: W * ((i + side) % 2 ? 1 - u : u),
        y: H * v,
        r: H * r,
        at: ms * pace,
      });
    const show = fireworkNight({
      root: c.el("div", "fw-stage"),
      W,
      H,
      pace,
      numbers: [
        {
          x: W / 2,
          y: H * 0.46,
          size,
          // A shell for every figure, one after the other.
          at: c.stops(0.31, 0.56).map((ms, i, all) => ms - (all[0] - D * 0.33)),
          r: Math.min(H * 0.34, size * 0.72),
          card: (el) => c.final(c.card(el, size)),
        },
      ],
      more: [
        at(0, rand(0.16, 0.24), rand(0.3, 0.38), 0.26, -90),
        at(1, rand(0.14, 0.24), rand(0.24, 0.34), 0.27, 210),
        at(0, rand(0.24, 0.32), rand(0.16, 0.22), 0.2, 480),
        at(1, rand(0.07, 0.12), rand(0.44, 0.52), 0.21, 1180),
        at(0, rand(0.07, 0.13), rand(0.24, 0.34), 0.24, 1400),
      ],
    });
    await c.loop((t, dt) => {
      if (t > D) return false;
      show.step(t, dt);
    });
  },
  // Time for the climb, a burst for every figure, and a moment to read them.
  2400,
);

/* ===== 14. Decode ===== */
def(
  "decode",
  "ถอดรหัสผู้ได้รับรางวัล",
  "เครื่องถอดรหัสทองเหลืองจอกระจก สัญลักษณ์สลับไปมา เส้นสแกนกวาดลงมาเผยเลขทีละหลัก แสงวิ่งรอบกรอบสว่างเพิ่มขึ้นจนครบวง",
  decodeScene,
);

/* ===== 16. Christmas tree lights ===== */
def(
  "tree",
  "ไฟต้นคริสต์มาส",
  "ไฟบนต้นคริสต์มาสกะพริบแล้ววิ่งไล่เร็วขึ้นเรื่อยๆ ลูกบอลแก้วใบใหญ่ล็อกตัวเลขทีละลูกพร้อมคลื่นไฟแผ่ไปทั้งต้น แล้วดาวยอดต้นส่องประกาย",
  treeScene,
);

/* ===== 18. Warp tunnel ===== */
def(
  "warp",
  "วาร์ปตัวเลข",
  "หมายเลขและดวงดาวลอยนิ่ง แล้วพุ่งเข้าหาผู้ชมเร็วขึ้นจนเป็นเส้นแสง แสงนวลวาบ หมายเลขผู้ได้รับรางวัลพุ่งมาจากที่ลึกแล้วเบรกหยุดกลางหมู่ดาว",
  warpScene,
);

/* ===== 20. Snowballs at the screen ===== */
def(
  "snowball",
  "ปาก้อนหิมะ",
  "ก้อนหิมะหมุนลอยเข้ามาปะทะกระจกทีละก้อน แตกเป็นหิมะหนาไหลย้อยทิ้งรอยเปียก ก้อนใหญ่สุดปะทะกลางจอ แตกร้าวแล้วร่วงเป็นก้อนๆ เผยหมายเลขผู้ได้รับรางวัลสีหิมะ",
  snowballScene,
);

/* ===== N1. Guiding star ===== */
def(
  "star",
  "ดาวนำทาง",
  "ท้องฟ้ามืดลง ดาวนำทางพาดผ่านฟ้าทิ้งหางละอองดาว แล้วหยุดกลางฟ้าสาดลำแสงลงมา ประกายไหลลงตามลำแสงจุดหมายเลขผู้ได้รับรางวัลให้สว่างทีละหลัก",
  starScene,
);

/* ===== N2. Candles ===== */
// One candle a figure; the chapel, the candles and the light are in candleHope.js.
def(
  "candles",
  "เทียนแห่งความหวัง",
  "โบสถ์หินในคืนหิมะตก เทียนตั้งรออยู่ในความมืดบนโต๊ะไม้แต่งกิ่งสน ดาวนอกหน้าต่างส่งแสงลงมาจุดเทียนเล่มแรก แล้วแสงส่งต่อกันไปทีละเล่ม เนื้อเทียนเรืองแสงให้เห็นหมายเลขผู้ได้รับรางวัลทีละหลัก จากนั้นเปลวไฟลอยตามหมายเลขมากลางจอ",
  async (c) => {
    const { W, H, D } = c,
      w = Math.min(H * 0.22, (W * 0.88) / (c.len * 1.26)),
      foot = H * 0.905,
      stops = c.stops(0.1, 0.76),
      tall = [1.92, 2.22, 1.74, 2.06];
    const candles = c.digits.map((d, i) => {
      const x = W / 2 + (i - (c.len - 1) / 2) * w * 1.26,
        e = c.el("div", "cn-ink", c.root, d);
      e.style.cssText = `left:${x}px;top:${foot - w * 0.8}px;font-size:${w * 1.08}px`;
      return {
        x,
        foot,
        w,
        h: w * tall[i % 4],
        flame: w * 0.6,
        wicks: 1,
        lock: stops[i],
        digits: [e],
      };
    });
    c.final(candles.map((o) => o.digits[0]));
    // Painting the room counts as part of the show, so a slow machine still ends on time.
    const born = performance.now(),
      scene = candleHope({
        root: c.el("div", "cn-stage"),
        W,
        H,
        D,
        candles,
      }),
      late = performance.now() - born;
    await c.loop((t, dt) => {
      if (t + late > D) return false;
      scene.step(t + late, dt);
    });
  },
);

/* ===== N6. Storybook ===== */
def(
  "book",
  "หนังสือนิทานคริสต์มาส",
  "หนังสือนิทานปกหนังมุมทองเหลืองเปิดออก หน้ากระดาษโค้งพลิกทีละแผ่น เล่าเรื่องพระคริสตสมภพตามลำดับ 7 ภาพ จนถึงหน้าสุดท้ายที่มีหมายเลขผู้ได้รับรางวัล",
  bookScene,
);

/* ===== N9. Toy train ===== */
def(
  "train",
  "รถไฟของเล่น",
  "รถไฟของเล่นไม้และทองเหลืองพ่นไอน้ำแล่นเข้ามาบนราง ล้อและก้านสูบหมุน ไฟหน้าส่องทาง พอเบรกตู้ก็ไหลมาชิดกัน แล้วลังของขวัญผูกโบว์กระโดดทีละใบ ล็อกตัวเลขทีละหลัก",
  trainScene,
);

/* ===== N11. Jigsaw ===== */
def(
  "puzzle",
  "จิ๊กซอว์คริสต์มาส",
  "ชิ้นจิ๊กซอว์กระดาษแข็งหนาปลิวหมุนเข้ามาในถาดไม้ พลิกหน้าแล้วกดลงล็อกทีละชิ้น ขอบลายเกล็ดหิมะมาก่อน แถวตัวเลขมาทีหลัง ชิ้นสุดท้ายลงพอดีเป็นหมายเลขผู้ได้รับรางวัล",
  puzzleScene,
);

/* ===== N12. Elf typewriter ===== */
def(
  "typewriter",
  "เครื่องพิมพ์ดีดของเอลฟ์",
  "เครื่องพิมพ์ดีดโบราณสีเขียวขอบทองรัวแป้นพิมพ์หัวใบประกาศ ปัดแคร่กลับ แล้วก้านพิมพ์ใหญ่ตอกตัวเลขทีละหลัก กระดิ่งดังติ๊ง! แล้วกระดาษเลื่อนขึ้นให้เห็นหมายเลขเต็มใบ",
  typewriterScene,
);

/* ===== N14. Pop-up greeting card ===== */
def(
  "popup",
  "การ์ดอวยพรป๊อปอัพ",
  "การ์ดคริสต์มาสเปิดออก เนินหิมะ โบสถ์ บ้าน ต้นสน และกวางกระดาษตั้งขึ้นทีละชั้น แล้วแผ่นไม้บนป้ายกลางพลิกเปิดให้เห็นหมายเลขผู้ได้รับรางวัล",
  popupScene,
);

/* ===== shared: a scene laid out in em, as large as the safe area allows ===== */
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ===== N16. Hand in a glass jar ===== */
def(
  "jar",
  "มือล้วงโหลใส",
  "มือในแขนเสื้อไหมพรมคนกระดาษเบอร์ที่หมุนวนในโหลแก้วคอทองเหลือง แล้วหยิบใบหนึ่งขึ้นมา คลี่ออกทางขวางแล้วคลี่ลง เผยหมายเลขผู้ได้รับรางวัล",
  jarScene,
);

/* ===== N18. Claw machine ===== */
def(
  "crane",
  "ตู้คีบลูกบอล",
  "ก้ามคีบโครเมียมสามขาในตู้สีแดงกระจกฟ้าเลื่อนแกว่งไปเหนือกองลูกบอล ลงไปคีบลูกหนึ่งขึ้นมา ลูกที่เหลือกลิ้งลงแทนที่ แล้วลูกบอลลอยเข้ามาใกล้ แยกเป็นสองซีก เผยหมายเลขผู้ได้รับรางวัล",
  craneScene,
);

/* ===== N19. Maths quiz ===== */
def(
  "exam",
  "ข้อสอบคณิตศาสตร์",
  "ดินสอขีดเส้นใต้โจทย์เอง ขีดฆ่าข้อผิด ฝนช่องคำตอบ แล้ววงข้อที่ถูก คำตอบฉีกออกจากกระดาษและลอยมาข้างหน้าเป็นหมายเลขผู้ได้รับรางวัล",
  examScene,
);

/* ===== N22. Paper snowflake ===== */
def(
  "snowflake",
  "ตัดกระดาษเกล็ดหิมะ",
  "กรรไกรตัดกระดาษที่พับเป็นลิ่มทีละรอย เศษกระดาษปลิวร่วง แล้วกระดาษคลี่ออกทีละพับเป็นเกล็ดหิมะ พับสุดท้ายเปิดออกเผยหมายเลขผู้ได้รับรางวัลตรงกลาง",
  snowflakeScene,
);

/* ===== N23. Carol sheet music ===== */
def(
  "carol",
  "โน้ตเพลงคริสต์มาส",
  "แผ่นโน้ตเพลง Silent Night เก่าคลี่ออก ตัวโน้ตกระโดดไล่ตามทำนองจนเส้นบรรทัดสั่นเหมือนสายพิณ แล้วโน้ตลอยขึ้นมารวมกันเป็นหมึกไหลเต็มตัวเลขทีละหลัก",
  carolScene,
);

/* ===== N24. Hot cocoa ===== */
def(
  "cocoa",
  "โกโก้ร้อนโรยผง",
  "โกโก้ร้อนในถ้วยเซรามิกมองจากด้านบน ฟองนมหมุนวน แผ่นฉลุทองเหลืองวางลง ตะแกรงเคาะโรยผงโกโก้เอง แล้วแผ่นฉลุเอียงยกออก เผยหมายเลขผู้ได้รับรางวัลบนฟองนม",
  cocoaScene,
);

/* ===== N26. Whack-a-mole ===== */
def(
  "whack",
  "ทุบตัวตุ่น",
  "ตัวตุ่นหมวกเอลฟ์โผล่จากโพรงบนเนินหิมะ ค้อนไม้เคาะหมวกเบาๆ ทีละตัว ตัวตุ่นหลับตาพริ้มมุดลง แล้วตัวเลขเด้งขึ้นมาแทนทีละหลัก ก่อนเพื่อนแถวหลังโผล่มายิ้มดู",
  whackScene,
);

/* ===== N27. Numbering stamp ===== */
// The desk, the sheet of labels and the stamps are in stampDesk.js.
def(
  "stamp",
  "ตรายางปั๊มหมายเลข",
  "โต๊ะไปรษณีย์ของซานต้ามองจากด้านบน ตรายางไม้ด้ามกลึงกดลงบนตลับหมึก ยกข้ามมาง้างสูงแล้วกระแทกลงบนแสตมป์รอยปรุแรงๆ จนโต๊ะสะเทือน พอยกออกก็เห็นหมายเลขผู้ได้รับรางวัลเป็นหมึกเปียกๆ ตรายางหงายให้เห็นหน้ายาง แล้วตราเล็กทรงกลมปั๊ม Approve! สีแดงที่มุมขวาล่าง",
  async (c) => {
    const scene = stampDesk({
      root: c.el("div", "sk-stage"),
      W: c.W,
      H: c.H,
      D: c.D,
      n: 1,
      cols: 1,
      len: c.len,
      texts: [c.text],
      hits: [c.D * 0.47],
      seal: c.D * 0.81,
      card: (el, size) => {
        const card = c.card(el, size);
        card.classList.add("ink");
        return c.final(card);
      },
    });
    await c.loop((t, dt) => {
      if (t > c.D) return false;
      scene.step(t, dt);
    });
  },
  2000,
);

/* ===== N28. Sand brushed into the number ===== */
def(
  "sand",
  "ปัดทรายเป็นตัวเลข",
  "ทรายสีทองโปรยลงมาจนเต็มแผ่น แปรงไม้หน้ากว้างปัดทรายจากซ้ายไปขวา ดันทรายเป็นสันร่วงออกข้างแผ่น เหลือเม็ดทรายนูนเป็นหมายเลขผู้ได้รับรางวัล",
  sandScene,
);

/* ===== N29. Cracking an egg ===== */
def(
  "egg",
  "ตอกไข่",
  "ช้อนเงินเคาะไข่ลายจุดในถ้วยทองเหลืองสามครั้ง รอยร้าวลามจนแสงอุ่นลอดออกมา เปลือกแตกเป็นชิ้นร่วงลงพื้น แล้วหมายเลขผู้ได้รับรางวัลลอยขึ้นจากในไข่",
  eggScene,
);

/* ===== N30. Sparkler writing ===== */
// The wood and the burning number are in sparkWrite.js.
def(
  "sparkler",
  "ตัวเลขไฟเย็น",
  "คืนหิมะตกในป่าสน ตัวเลขติดไฟขึ้นมากลางอากาศทีละหลัก ไฟลามไปทั้งตัวแล้วลุกเป็นประกายไฟเย็นฟูตลอดแนว ป่าสนสว่างขึ้นรอบๆ แล้วไฟเย็นลงเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { W, H, D } = c,
      size = Math.min(c.fit(W * 0.8) * 1.25, H * 0.44);
    await Promise.race([
      document.fonts.load(`800 ${size}px Manrope`, c.text),
      sleep(200),
    ]);
    if (!c.alive()) throw "abort";
    const scene = sparkWrite({
      root: c.el("div", "sw-stage"),
      W,
      H,
      D,
      cool: D * 0.75,
      numbers: [
        {
          x: W / 2,
          y: H * 0.52,
          size,
          text: c.text,
          from: D * 0.07,
          to: D * 0.42,
          card: (el) => {
            const card = c.card(el, size);
            card.classList.add("spk-card");
            c.final(card);
            return card;
          },
        },
      ],
    });
    await c.loop((t, dt) => {
      if (t > D) return false;
      scene.step(t, dt);
    });
  },
  // The whole of a phase's two seconds: time to catch, to burn and to cool.
  2000,
);

/* ===== N31. Instant camera ===== */
def(
  "polaroid",
  "กล้องโพลารอยด์",
  "กล้องโพลารอยด์หุ้มหนังกดชัตเตอร์ ไฟแฟลชวาบที่ตัวกล้อง รูปค่อยๆ เลื่อนออกจากช่อง ลอยมาด้านหน้าแล้วสะบัดเบาๆ จนภาพคริสต์มาสและหมายเลขผู้ได้รับรางวัลค่อยๆ ชัดขึ้น",
  polaroidScene,
);

/* ===== N32. Paper plane ===== */
// The flight and the folding are in paperFlight.js and paperPlane.js.
def(
  "plane",
  "เครื่องบินกระดาษ",
  "เครื่องบินกระดาษลำใหญ่พุ่งเข้ามาจากนอกจอ โฉบผ่านใกล้ๆ จนเกล็ดหิมะร่วงจากปีก แล้วบินห่างออกไปบนฟ้า ตีลังกาหนึ่งรอบ ร่อนกลับเข้ามาใกล้ แล้วคลี่ออกตามรอยพับทีละพับ กลายเป็นจดหมายขอบลายแอร์เมลที่เขียนหมายเลขผู้ได้รับรางวัลไว้",
  async (c) => {
    const { W, H, D } = c,
      s = Math.min(H * 0.5, (W * 0.86) / LETTER);
    const flight = paperFlight({
      root: c.el("div", "pv-stage"),
      W,
      H,
      D,
      letters: [
        {
          // Below the question line.
          x: W / 2,
          y: H * 0.565,
          s,
          go: D * 0.02,
          near: D * 0.55,
          open: D * 0.87,
          card: (el) => {
            const card = c.card(el, c.fit(s * LETTER * 0.8));
            card.classList.add("ink");
            c.final(card);
          },
        },
      ],
    });
    await c.loop((t, dt) => {
      flight.step(Math.min(t, D), dt);
      return t < D;
    });
  },
  // The flight, the loop and three folds need the whole two seconds.
  2000,
);

/* ===== N33. Proclamation scroll ===== */
def(
  "scroll",
  "ม้วนประกาศข่าวดี",
  "ม้วนกระดาษโบราณผูกริบบิ้นปิดครั่ง ครั่งแตก ริบบิ้นหลุดร่วง แล้วม้วนคลี่ออกจากกลางทั้งสองด้าน เผยหมายเลขผู้ได้รับรางวัลที่เขียนด้วยหมึก",
  scrollScene,
);

/* ===== N34. Jack-in-the-box ===== */
def(
  "jackbox",
  "แจ็คอินเดอะบ็อกซ์",
  "มือหมุนข้างกล่องไม้ลงสีขอบทองเหลืองหมุนเร็วขึ้นเรื่อยๆ มีโน้ตดนตรีลอยออกมา ฝาขยับสองที แล้วเด้งเปิด สปริงทองเหลืองดีดป้ายหมายเลขผู้ได้รับรางวัลขึ้นมาเด้งดึ๋งจนนิ่ง",
  jackboxScene,
);

/* ===== N35. Watercolour ===== */
def(
  "ink",
  "พู่กันสีน้ำ",
  "พู่กันแตะสีน้ำลงบนกระดาษขอบฉีกทีละจุด สีเขียวและฟ้าหม่นซึมบานเข้าหากันจนเต็มแผ่น แล้วหมายเลขผู้ได้รับรางวัลผุดขึ้นเป็นเนื้อกระดาษขาว",
  inkScene,
);

/* ===== N37. Christmas play curtain ===== */
def(
  "curtain",
  "ม่านเวทีละครคริสต์มาส",
  "โรงละครเล็กกรอบไม้ทองประดับกิ่งสน ม่านกำมะหยี่สีไวน์แหวกออกแล้วถูกรวบด้วยเชือกพู่ เวทีข้างหลังยังมืด จนไฟส่องลงมาที่หมายเลข แล้วไฟหน้าเวทีติดไล่จากกลางออกไป",
  curtainScene,
);

/* ===== N50. Ring of sparks =====
   The light goes out of the stage until all hope seems gone (lastLight.js). Then a portal
   of fire opens in the dark: a small circle of sparks grows to full size,
   streaks racing round it and flying off, then the number shows in its dark middle. */
def(
  "spellring",
  "วงแหวนประกายไฟ",
  "แสงและสีของเวทีค่อยๆ มอดลงจากขอบจอเข้ามาจนมืดสนิทเหมือนหมดหวัง แล้วจุดประกายไฟเล็กๆ กลางความมืดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งหมุนรอบวงและกระเด็นร่วงลงมา แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง",
  async (c) => {
    const D = c.D,
      R = Math.min(c.W * 0.3, c.SH * 0.42),
      cx = c.W / 2,
      cy = c.H * 0.55,
      DARK = D * 0.42, // the light is gone; a moment of nothing, then the spark
      OPEN = D * 0.47,
      GROW = D * 0.26,
      REVEAL = OPEN + GROW * 0.88;
    const dusk = lastLight({ root: c.root, W: c.W, H: c.H, x: cx, y: cy });
    // The dark inside of the portal, grown with the ring, under the number.
    const hole = c.el("i", "mr-hole");
    hole.style.cssText += `left:${cx}px;top:${cy}px;width:${2 * R}px;height:${2 * R}px`;
    const hold = c.el("div", "mr-hold"),
      card = c.card(hold, c.fit(R * 1.3));
    hold.style.cssText += `left:${cx}px;top:${cy}px`;
    card.style.opacity = 0;
    // The ring goes on burning round the result card: see sparkCard.js.
    card.dataset.ring = R;
    c.final(card);
    const { g } = c.canvas(),
      glow = fireGlow(),
      ring = sparkPortal({ x: cx, y: cy, R, at: OPEN, dur: GROW });
    c.at(REVEAL, () =>
      card.animate(
        [
          {
            opacity: 0,
            transform: "scale(.55)",
            filter: "blur(6px) brightness(2)",
          },
          {
            opacity: 1,
            transform: "scale(1.06)",
            filter: "brightness(1.3)",
            offset: 0.6,
          },
          { opacity: 1, transform: "none", filter: "none" },
        ],
        {
          duration: Math.min(700, D * 0.16),
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      ),
    );
    await c.loop((t, dt) => {
      if (t > D) return false;
      dusk.step(t / DARK);
      hole.style.transform = `translate(-50%,-50%) scale(${ring.radius(t) / R})`;
      hole.style.opacity = ring.dark(t);
      g.clearRect(0, 0, c.W, c.H);
      g.globalCompositeOperation = "lighter";
      ring.step(g, t, dt);
      glow.apply(g, R);
      g.globalCompositeOperation = "source-over";
    });
  },
  3600,
);

/* ===== Course of blocks =====
   After the block-building game the children play (Roblox), in our own drawings. */
def(
  "blocks",
  "ด่านบล็อกกระโดด",
  "ตัวละครบล็อกหมวกเอลฟ์กระโดดข้ามแท่นลอยทีละแท่นแล้วเหยียบปุ่มใหญ่ บล็อกพุ่งขึ้นมาต่อกันทีละก้อนจนเป็นหมายเลขผู้ได้รับรางวัล (แรงบันดาลใจจาก ROBLOX)",
  blocksScene,
  2400,
);

/* ===== Tonkla draws the number =====
   The user's own character, from the drawings in mockups/tonkla. */
def(
  "tonkla",
  "ต้นกล้าวาดเลข",
  "ต้นกล้าเดินถือสีเทียนแท่งใหญ่เข้ามาเขียนหมายเลขทีละหลัก กระโดดเมื่อเอื้อมไม่ถึง มีภาพวาดเล่นค่อยๆ ขึ้นสองข้าง แล้วโยนสีเทียนหมุนตัวฉลองหมายเลขผู้ได้รับรางวัล",
  tonklaScene,
  3400,
);

/* ===== Lumi's palace of ice =====
   The ice princess of the sheet in mockups/lumi, for the special prize alone. */
def(
  "lumiGrand",
  "เจ้าหญิง Lumi กับพระราชวังน้ำแข็ง",
  "ผลรอบก่อนค่อยๆ กลายเป็นเกล็ดหิมะหมุนลงกลางลานน้ำแข็ง Lumi กางแขนเปิดตัวในเกลียวแสง ก้าวกวาดแขนให้ดอกไม้น้ำแข็งบาน กล้องเข้าใกล้ขณะเธอรวมแสงหน้าวงเวทเกล็ดหิมะ แล้วซูมถึงครึ่งตัวตอนเธอยกแขนเหนือหัวปล่อยลำแสงพุ่งข้ามทุ่งน้ำแข็ง แล้วตกจากฟ้าลงกลางลาน คลื่นผลึกปะทุออกจากพื้น ชิ้นน้ำแข็งบินเข้ามาต่อกันเป็นพระราชวังเต็มจอ ดาวบนยอดสว่าง ลำแสงพุ่งจากทุกยอดหอ วงเวทเกล็ดหิมะยักษ์กับพลุเกล็ดหิมะเต็มฟ้า แล้วกล้องเข้าหากำแพงที่หมายเลขผู้ได้รับรางวัลก่อตัวทีละหลัก",
  lumiGrandScene,
  GRAND_MS,
  true,
);

/* ===== the stage lights =====
   The hall of the church on the day of the party, for the special prize alone. The whale of
   stars had this place before: its scene is still in scenes/starWhale.js, and its card for the
   prizes that were drawn with it. */
def(
  "stageLights",
  "สปอตไลต์ตามหาผู้ได้รับรางวัล",
  "ผลรอบก่อนค่อยๆ มืดลงจนเหลือความมืดในห้องประชุม สปอตไลต์ดวงแรกส่องพิธีกรที่ขี่กวางเป่าลมอยู่หน้าเวทีม่านแดงประดับเกล็ดหิมะ พิธีกรประกาศผู้ได้รับรางวัลพิเศษ ไฟบนราวติดทีละดวงแล้วหันมาทางเรา แสงพาข้ามไปอีกฝั่งให้เห็นที่ประชุมเต็มห้อง กล้องซูมและแพนตามสปอตไลต์เข้าไปหาผู้คนทีละมุม คนที่โดนส่องยิ้มและโบกมือ แสงเลยไปแล้วย้อนกลับมารวมกันที่คนเดียว ผู้ได้รับรางวัลลุกขึ้นชูแขน ทุกคนเฮพร้อมกระดาษสี กล้องพุ่งเข้าหาริสแบนด์สีขาวที่ข้อมือจนเต็มจอ แสงวิ่งผ่านแล้วหมายเลขปรากฏ",
  stageLightsScene,
  STAGE_MS,
  true,
);

/* ===== the grand fireworks =====
   A night over a lake, for the special prize alone. */
def(
  "grandFireworks",
  "มหาพลุเหนือทะเลสาบ",
  "ผลรอบก่อนค่อยๆ มืดลง ประกายไฟดวงหนึ่งหล่นลงทะเลสาบจุดโคมบนแพทั้งแถว พลุหางวิ่งไขว้ตลอดแนว พลุครึ่งลูกบานบนผิวน้ำจนเงาสะท้อนต่อเป็นลูกเต็ม แล้วพลุชุดใหญ่ขึ้นเต็มฟ้า ทุกอย่างเงียบลงเหลือดวงเดียวที่พุ่งขึ้น กล้องเงยตาม แล้วพลุยักษ์ลูกเดียวบานเต็มจอ ภูเขากับผู้คนริมฝั่งเล็กลงข้างใต้ ประกายที่ค้างบนฟ้าไหลมารวมกันเป็นหมายเลขผู้ได้รับรางวัล",
  grandFireworksScene,
  GRAND_FIRE_MS,
  true,
);

/* ================= colour change: the card forms around the bare number in the Members / Guests colour ================= */
const FX_NAMES = {
  burst: "สีระเบิดออกจากกลาง",
  press: "ตรายางไม้ชุ่มหมึกสีกดทับจนเต็มการ์ด",
  mail: "เครื่องบินกระดาษสีบินวนแล้วคลี่ออกเป็นการ์ด",
  portal: "วงแหวนไฟหุบแล้วเปิดออกเป็นการ์ดสี",
  gel: "สปอตไลต์ใส่แผ่นสีกวาดเข้าหากันจนเต็มการ์ด",
  shell: "พลุสีระเบิดหลังหมายเลขแล้วประกายไฟระบายเต็มการ์ด",
  wax: "น้ำตาเทียนสีไหลลงมาเคลือบเป็นการ์ด",
  trace: "ไฟเย็นวาดขอบการ์ดหนึ่งรอบ แล้วสีซึมเข้าจากเส้นไฟ",
};
const EFFECT = {
  spellring: "portal",
  followspot: "gel",
  fireworks: "shell",
  candles: "wax",
  stamp: "press",
  sparkler: "trace",
  plane: "mail",
};
let colorId = 0;
// How much faster than first designed the card forms in its colour: every colour
// effect's timings are divided by this.
const COLOR_PACE = 1.3;
/* The digits on every band colour: one soft warm white (as CARD_INK in domain.ts). Set
   only together with --band, so nothing before the colour step can hint at the group. */
export function inkFor() {
  return "#fff4dc";
}
async function colorize(card, text, band, kind) {
  const my = ++colorId;
  const ms = (t) => t / COLOR_PACE;
  // A stopped colour change keeps running to its end but adds nothing more to the card.
  const add = (e) => {
    if (my === colorId) card.append(e);
    return e;
  };
  card.style.setProperty("--band", band);
  card.style.setProperty("--band-ink", inkFor(band));
  const layer = () => {
    const l = document.createElement("div");
    l.className = "cl";
    l.textContent = text;
    // On a special prize's card the number is in a box of its own (CardNumber in App.tsx).
    if (card.classList.contains("is-special")) {
      const n = document.createElement("span");
      n.className = "special-number";
      n.textContent = text;
      l.replaceChildren(n);
    }
    return add(l);
  };
  const cx = (cls) => {
    const e = document.createElement("div");
    e.className = "cx " + cls;
    return add(e);
  };
  const sparks = (n, col) => {
    for (let i = 0; i < n; i++) {
      const s = cx("spk");
      s.style.background = col || "#ffe7a8";
      const a = rand(0, 6.28),
        d = rand(0.5, 1.1);
      s.animate(
        [
          { transform: "translate(-50%,-50%)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(a) * d * 100}%),calc(-50% + ${Math.sin(a) * d * 160}%)) scale(.3)`,
            opacity: 0,
          },
        ],
        { duration: ms(rand(500, 800)), easing: "ease-out", fill: "forwards" },
      );
    }
  };
  // A painted scene forms the card its own way.
  if (kind.startsWith("own:")) {
    const number = card.querySelector(".winning-number");
    await REVEALS[kind.slice(4)].color({
      card,
      number,
      layer: layer(),
      band,
      i: 0,
      n: 1,
      cards: [card],
    });
    return;
  }
  switch (kind) {
    case "portal":
      await openRingColor(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "shell":
      await shellCard(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "press":
      await pressCard(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "gel":
      await gelCard(card, card.querySelector(".winning-number"), layer(), band);
      break;
    case "mail":
      await unfoldCard(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "wax":
      await waxCard(card, card.querySelector(".winning-number"), layer(), band);
      break;
    case "trace":
      await traceCard(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "burst": {
      const l = layer();
      sparks(16);
      card.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.08)" },
          { transform: "none" },
        ],
        { duration: ms(500) },
      );
      await l.animate(
        [
          { clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(80% at 50% 50%)" },
        ],
        {
          duration: ms(600),
          easing: "cubic-bezier(.2,.8,.3,1)",
          fill: "forwards",
        },
      ).finished;
      break;
    }
  }
}

/* ================= celebration after the colour change (each ≤ 2 s) ================= */
const CELEB_NAMES = {
  finale: "พลุชุดใหญ่ปิดท้ายงาน",
  planes: "ฝูงเครื่องบินกระดาษบินวนขึ้นรอบการ์ด",
  candlelight: "ส่งต่อแสงเทียนทั่วทั้งโบสถ์",
  sparklers: "รูปดาว ต้นสน และหัวใจติดไฟเย็นขึ้นรอบการ์ด",
  confetti: "กระดาษสีโปรย",
  postmarks: "ตราไปรษณีย์ปั๊มรอบการ์ด",
  glitter: "กากเพชรระยิบระยับ",
};
const CELEB = {
  spellring: "glitter",
  followspot: "glitter",
  fireworks: "finale",
  candles: "candlelight",
  stamp: "postmarks",
  sparkler: "sparklers",
  plane: "planes",
};
const CELEB_MS = 2000;
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = (v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}
function celebrate(cf, card, kind, band, settled = false) {
  const cg = cf.getContext("2d");
  dropLeaving(cf);
  // The canvas itself knows whose turn it is, so one can always be stopped from there.
  const my = (cf.celebration = { stays: staysOn(kind) }),
    R = cf.getBoundingClientRect(),
    dpr = devicePixelRatio || 1,
    W = R.width,
    H = R.height;
  cf.width = W * dpr;
  cf.height = H * dpr;
  const g = cg;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const C = card
    ? card.getBoundingClientRect()
    : {
        left: R.left + W * 0.35,
        top: R.top + H * 0.4,
        width: W * 0.3,
        height: H * 0.2,
      };
  const cx = C.left - R.left + C.width / 2,
    cy = C.top - R.top + C.height / 2,
    cw = C.width,
    ch = C.height;
  const own = {
    candlelight: candleWave,
    planes: planeFlock,
    sparklers: sparklerCheer,
    finale,
    postmarks,
    ...(kind.startsWith("own:") && {
      [kind]: REVEALS[kind.slice(4)].cheer,
    }),
  }[kind];
  if (own)
    return own({
      g,
      W,
      H,
      cards: [{ x: cx, y: cy, w: cw, h: ch, r: cornerOf(card) }],
      bands: [band],
      alive: () => cf.celebration === my,
      ms: CELEB_MS,
      settled,
    });
  const bandL = shade(band, 0.45),
    gold = "#f1d79a",
    cream = "#fff6dd";
  const P = [],
    add = (o) =>
      P.push({
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        g: 0,
        drag: 1,
        t0: 0,
        life: 1200,
        rot: 0,
        vr: 0,
        s: 6,
        c: "#fff",
        shape: "rect",
        blend: false,
        tw: 0,
        ...o,
      });
  const onEdge = () => {
    const side = ri(0, 3);
    return side < 2
      ? { x: cx + rand(-cw / 2, cw / 2), y: cy + (side ? ch / 2 : -ch / 2) }
      : {
          x: cx + (side === 2 ? -cw / 2 : cw / 2),
          y: cy + rand(-ch / 2, ch / 2),
        };
  };
  switch (kind) {
    case "confetti": {
      const cols = [gold, cream, band, bandL, "#3f9a72", "#fff"];
      for (let i = 0; i < 170; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05),
          s = rand(5, 14);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 2,
          g: 0.3,
          drag: 0.985,
          s: rand(6, 11),
          rot: rand(0, 6),
          vr: rand(-0.3, 0.3),
          c: cols[i % 6],
          life: rand(1500, 2000),
        });
      }
      break;
    }
    case "glitter": {
      for (let i = 0; i < 220; i++) {
        const e = onEdge(),
          a = Math.atan2(e.y - cy, e.x - cx) + rand(-0.6, 0.6),
          s = rand(0.6, 4);
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.96,
          g: 0.01,
          s: rand(1.2, 3.2),
          c: [gold, "#fff", bandL, cream][i % 4],
          shape: "spark",
          blend: true,
          life: rand(1100, 2000),
          t0: rand(0, 400),
          tw: rand(0, 6),
        });
      }
      break;
    }
  }
  const t0 = performance.now();
  let last = t0;
  const step = (now) => {
    if (cf.celebration !== my) return;
    const t = now - t0,
      k = Math.min(3, (now - last) / 16.7);
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= CELEB_MS) {
      return;
    }
    for (const p of P) {
      const age = t - p.t0;
      if (age < 0) continue;
      if (age > p.life) continue;
      p.vx *= Math.pow(p.drag, k);
      p.vy *= Math.pow(p.drag, k);
      p.vy += p.g * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      const fade = clamp(Math.min(age / 120, (p.life - age) / 350), 0, 1);
      g.save();
      g.globalAlpha = fade;
      g.globalCompositeOperation = p.blend ? "lighter" : "source-over";
      g.fillStyle = g.strokeStyle = p.c;
      g.translate(p.x, p.y);
      switch (p.shape) {
        case "rect":
          g.rotate(p.rot);
          g.scale(1, Math.cos(t / 90 + p.tw));
          g.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6);
          break;
        case "spark": {
          g.globalAlpha =
            fade * (0.45 + 0.55 * Math.abs(Math.sin(t / 90 + p.tw)));
          g.beginPath();
          g.arc(0, 0, p.s, 0, 6.29);
          g.fill();
          g.fillRect(-p.s * 2.2, -0.5, p.s * 4.4, 1);
          g.fillRect(-0.5, -p.s * 2.2, 1, p.s * 4.4);
          break;
        }
      }
      g.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* How each animation hands its number to the centre as the draw ends, matched to its scene:
   lift    the number rises out of the scene, which sinks away behind it;
   carry   the number brings its ring of sparks along, and the dark lifts behind them;
   lookup  the camera looks up from the roofs while the number comes, its sparks falling;
   tear    the label is torn off its sheet and comes to the centre, paper and all;
   shed    the number comes away still glowing, shedding sparks, and the wood goes dark;
   glide   the open letter comes to the centre as the village sinks away;
   flame   the figures leave their candles, each with its flame burning over it;
   follow  the card itself comes to the centre and the stage lights stay on it. */
const ENDING = {
  spellring: "carry",
  followspot: "follow",
  fireworks: "lookup",
  candles: "flame",
  stamp: "tear",
  sparkler: "shed",
  plane: "glide",
};
// "own": the scene has a reveal of its own for all three steps (scenes/reveals.js).
export const endingFor = (id) => (REVEALS[id] ? "own" : (ENDING[id] ?? "lift"));
export const ANIMATIONS = A.map(({ id, name }) => ({ id, name }));
/** The animations single draws take turns through, as indexes into ANIMATIONS. */
export const DRAWN = A.flatMap((a, i) => (a.special ? [] : [i]));
/** The scenes made for the special prizes, first to last. */
export const SPECIALS = A.flatMap((a, i) => (a.special ? [i] : []));
/** The scene of a special prize, 1–3, as an index into ANIMATIONS. */
export const specialScene = (prize) => SPECIALS[prize - 1] ?? SPECIALS[0];
/** Loads what the scene of a special prize needs, so that it is there when the draw starts. */
export function prepareSpecial(prize) {
  if (prize && A[specialScene(prize)].id === "lumiGrand") void loadLumi();
}
/** How long a scene runs whatever the draw setting; 0 when it follows the setting. */
export const ownDrawMs = (index) => A[index]?.ms ?? 0;
export const colorEffectFor = (id) =>
  REVEALS[id] ? `own:${id}` : (EFFECT[id] ?? "burst");
export const celebrationFor = (id) =>
  REVEALS[id] ? `own:${id}` : (CELEB[id] ?? "confetti");
export const supportsDrawShow = () =>
  typeof Element !== "undefined" &&
  typeof Element.prototype.animate === "function" &&
  typeof HTMLCanvasElement !== "undefined" &&
  typeof requestAnimationFrame === "function";

/** Plays one draw animation inside host; resolves after at most durationMs. */
export async function playDraw(
  host,
  { index, text, durationMs, maxNumber: max },
) {
  host.classList.remove("fade-out");
  fx = document.createElement("div");
  fx.className = "fx-run";
  host.replaceChildren(fx);
  maxNumber = max;
  const c = makeCtx(text, "#305f9c", durationMs);
  const my = runId;
  const run = { my, finished: false };
  lastRun = run;
  await Promise.race([
    A[index]
      .run(c)
      .then(() => {
        run.finished = true;
      })
      .catch((e) => {
        if (e !== "abort") console.error(e);
      }),
    // Animations end on their last frame, a moment after durationMs: allow for that,
    // so only one that really falls behind is cut short.
    sleep(durationMs + 300),
  ]);
  if (my === runId) runId++;
}
/**
 * Where the last draw shows its final number, in viewport pixels, and the pieces to fade
 * as the result card takes over. exact is false when the animation ran out of time and
 * may still show rolling digits. Null when there is nothing to hand over from.
 */
export function takeHandoff() {
  const run = lastRun;
  const root = fx;
  if (!run || !root || !root.isConnected) return null;
  let target = handoff && handoff.run === run.my ? handoff.target : null;
  // Animations that end on a number card need not name it: the last one made.
  if (!target) target = [...root.querySelectorAll(".card")].pop() ?? null;
  if (!target)
    return { rect: null, fade: [], exact: run.finished, look: null, ring: 0 };
  let rect = null;
  let fade = [];
  if (target.rect) {
    const b = root.getBoundingClientRect(),
      r = target.rect;
    rect = { left: b.left + r.x, top: b.top + r.y, width: r.w, height: r.h };
    fade = target.el ? [target.el] : [];
  } else {
    fade = Array.isArray(target) ? target : [target];
    const rs = fade.map(digitsRect).filter((r) => r.width > 0 && r.height > 0);
    if (rs.length) {
      const left = Math.min(...rs.map((r) => r.left)),
        top = Math.min(...rs.map((r) => r.top)),
        right = Math.max(...rs.map((r) => r.right)),
        bottom = Math.max(...rs.map((r) => r.bottom));
      rect = { left, top, width: right - left, height: bottom - top };
    }
  }
  return {
    rect,
    fade,
    exact: run.finished,
    look: target.rect ? null : lookOf(fade[0], root),
    ring: Number(target.dataset?.ring) || 0,
  };
}
const alphaOf = (col) => {
  const m = col.match(/rgba?\(([^)]+)\)/);
  if (!m) return col === "transparent" ? 0 : 1;
  const v = m[1].split(/[ ,/]+/).filter(Boolean);
  return v.length > 3 ? parseFloat(v[3]) : 1;
};
const lumaOf = (col) => {
  const m = col.match(/rgba?\(([^)]+)\)/);
  if (!m) return 1;
  const [r, g, b] = m[1].split(/[ ,/]+/).map(parseFloat);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
/**
 * How the number looks in the scene, so the zoomed number keeps that look rather than a
 * look of its own: the ink colour and shadow of the digits, and the paper, tile or sign
 * they sit on (the nearest backing behind them), drawn as the card's background.
 */
function lookOf(el, root) {
  if (!(el instanceof Element)) return null;
  const cs = getComputedStyle(el),
    look = { color: cs.color, textShadow: cs.textShadow };
  for (let e = el; e && e !== root; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (alphaOf(s.backgroundColor) < 0.5 && s.backgroundImage === "none")
      continue;
    look.bgColor = s.backgroundColor;
    look.bgImage = s.backgroundImage;
    look.bgSize = s.backgroundSize;
    look.bgPosition = s.backgroundPosition;
    look.bgRepeat = s.backgroundRepeat;
    break;
  }
  // Dark ink with nothing behind it would vanish on the dark stage: give it a paper.
  if (!look.bgImage && !look.bgColor && lumaOf(look.color) < 0.4)
    look.bgColor = "#f4ecd6";
  return look;
}
/**
 * The box of the digits an element shows, not of its frame (a tag, a tile with padding), so
 * the camera can bring the digits to the result card's digits. Only for an element whose
 * text lies in it directly or in spans; other markup keeps its own box.
 */
export function digitsRect(e) {
  const box = e.getBoundingClientRect();
  if (!e.textContent.trim() || e.querySelector(":not(span)")) return box;
  const range = document.createRange();
  range.selectNodeContents(e);
  const rs = [...range.getClientRects()].filter((r) => r.width && r.height);
  if (!rs.length) return box;
  const left = Math.min(...rs.map((r) => r.left)),
    top = Math.min(...rs.map((r) => r.top)),
    right = Math.max(...rs.map((r) => r.right)),
    bottom = Math.max(...rs.map((r) => r.bottom));
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}
export function stopDraw() {
  runId++;
}
export function stopColor() {
  colorId++;
}
export { colorize, celebrate };
const FADE_MS = 500;
function dropLeaving(cv) {
  clearTimeout(cv.celebrationLeaving?.timer);
  cv.celebrationLeaving?.fade.cancel();
  cv.celebrationLeaving = null;
}
/** Ends the celebration on that canvas. soft: one that stays fades away instead of going
    at once. */
export function stopCelebration(cv, soft = false) {
  if (!cv) return;
  const fades = soft && cv.celebration?.stays;
  cv.celebration = null;
  dropLeaving(cv);
  // A stopped celebration leaves its last frame behind: clear it before the next draw.
  const clear = () => cv.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
  if (!fades) return clear();
  // On a timer: a hidden window pauses its animations, and would keep the old scene.
  cv.celebrationLeaving = {
    fade: cv.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FADE_MS,
      easing: "ease-in-out",
      fill: "forwards",
    }),
    timer: setTimeout(() => {
      clear();
      dropLeaving(cv);
    }, FADE_MS),
  };
}
/** Whether the scene stays on the stage from its draw to the next: see revealKit.js. */
export const staysOn = (kind) =>
  kind.startsWith("own:") && !!REVEALS[kind.slice(4)]?.stays;
