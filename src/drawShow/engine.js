// @ts-nocheck -- ported verbatim from mockups/draw-animations.html; typed through engine.d.ts.
import { openRingColor } from "./sparkCard.js";
import { fireGlow, sparkPortal } from "./sparkPortal.js";
import { gelCard } from "./spotCard.js";
import { balloonRange } from "./balloonRange.js";
import { dartSky } from "./dartSky.js";
import { finale, shellCard } from "./fireworkCard.js";
import { fireworkNight } from "./fireworkNight.js";
import { followSpot } from "./followSpot.js";
import { stampDesk } from "./stampDesk.js";
import { postmarks, pressCard } from "./stampPress.js";
import { baubleBurst } from "./baubleBurst.js";
import { giftPile, giftWraps } from "./giftPile.js";
import { candleHope } from "./candleHope.js";
import { candleWave, waxCard } from "./candleWax.js";
import { cornerOf, kindleCard, lanternRelease } from "./lanternLight.js";
import { lanternInk, lanternNight } from "./lanternNight.js";
import { planeFlock, unfoldCard } from "./paperMail.js";
import { LETTER, paperVillage } from "./paperVillage.js";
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
import { scene as flapScene } from "./scenes/flap.js";
import { scene as globeScene } from "./scenes/globe.js";
import { scene as inkScene } from "./scenes/ink.js";
import { scene as jackboxScene } from "./scenes/jackbox.js";
import { scene as jarScene } from "./scenes/jar.js";
import { scene as letterScene } from "./scenes/letter.js";
import { scene as polaroidScene } from "./scenes/polaroid.js";
import { scene as popupScene } from "./scenes/popup.js";
import { scene as puzzleScene } from "./scenes/puzzle.js";
import { scene as rainScene } from "./scenes/rain.js";
import { scene as sandScene } from "./scenes/sand.js";
import { scene as scrollScene } from "./scenes/scroll.js";
import { scene as sleighScene } from "./scenes/sleigh.js";
import { scene as snowballScene } from "./scenes/snowball.js";
import { scene as snowflakeScene } from "./scenes/snowflake.js";
import { scene as spotlightScene } from "./scenes/spotlight.js";
import { scene as starScene } from "./scenes/star.js";
import { scene as trainScene } from "./scenes/train.js";
import { scene as treeScene } from "./scenes/tree.js";
import { scene as typewriterScene } from "./scenes/typewriter.js";
import { scene as warpScene } from "./scenes/warp.js";
import { scene as whackScene } from "./scenes/whack.js";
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
const def = (id, name, desc, run, ms = 0) =>
  A.push({ id, name, desc, run, ms });

/* ===== 2. Split-flap board ===== */
def(
  "flap",
  "ป้ายสนามบิน",
  "ป้ายสนามบินกรอบไม้วอลนัตขอบทองเหลืองประดับกิ่งสนหย่อนลงมา ตัวอักษรหัวป้ายพลิกเรียงเป็นคำ แผ่นตัวเลขพลิกตกแบบมีมิติแล้วช้าลง เด้งเบาๆ และล็อกทีละหลัก",
  flapScene,
);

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
    const show = baubleBurst({
      root: c.el("div", "bb-stage"),
      W,
      H,
      D,
      card: (el) => c.final(c.card(el, c.fit(W * 0.6))),
    });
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
  "คืนหิมะเหนือหมู่บ้านและโบสถ์ พลุหลายทรงยิงขึ้นจากหลังหลังคาทีละลูก แสงพลุส่องหิมะบนหลังคาเป็นสี ลูกใหญ่ลูกสุดท้ายระเบิดกลางฟ้า แล้วประกายไฟย้อนกลับมารวมกันเป็นหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { W, H, D } = c,
      pace = D / 2000,
      size = Math.min(c.fit(W * 0.6), H * 0.36),
      side = Math.random() < 0.5 ? 0 : 1,
      // Small shells to both sides in turn while the big one climbs.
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
          at: 900 * pace,
          r: H * 0.44,
          card: (el) => c.final(c.card(el, size)),
        },
      ],
      more: [
        at(0, rand(0.16, 0.24), rand(0.3, 0.38), 0.26, -90),
        at(1, rand(0.14, 0.24), rand(0.24, 0.34), 0.27, 210),
        at(0, rand(0.3, 0.36), rand(0.18, 0.24), 0.2, 480),
        at(1, rand(0.3, 0.36), rand(0.34, 0.4), 0.16, 690),
        at(1, rand(0.07, 0.12), rand(0.44, 0.52), 0.21, 1180),
        at(0, rand(0.07, 0.13), rand(0.24, 0.34), 0.24, 1400),
      ],
    });
    await c.loop((t, dt) => {
      if (t > D) return false;
      show.step(t, dt);
    });
  },
  // Time for the climb, the burst and the figures: the most a draw may take.
  2000,
);

/* ===== 14. Decode ===== */
def(
  "decode",
  "ถอดรหัสผู้ได้รับรางวัล",
  "เครื่องถอดรหัสทองเหลืองจอกระจก สัญลักษณ์สลับไปมา เส้นสแกนกวาดลงมาเผยเลขทีละหลัก แสงวิ่งรอบกรอบสว่างเพิ่มขึ้นจนครบวง",
  decodeScene,
);

/* ===== 15. Santa's sleigh ===== */
def(
  "sleigh",
  "เลื่อนซานต้า",
  "เลื่อนซานต้าสีงาช้างขอบทองเทียมกวางเรนเดียร์สองตัว ลากธงผ้าลินินพลิ้วที่มีตัวเลขสลับไปมาบินผ่าน ทิ้งละอองหิมะระยิบ แล้วบินกลับมาไกลๆ หย่อนกล่องของขวัญผูกโบว์หมุนลงมา ฝากล่องเปิดออก หมายเลขผู้ได้รับรางวัลพุ่งขึ้นมา",
  sleighScene,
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

/* ===== N4. Letter from the North Pole ===== */
def(
  "letter",
  "จดหมายจากขั้วโลกเหนือ",
  "ซองจดหมายแอร์เมลลอยเข้ามาแล้วพลิกกลับด้าน ครั่งสีไวน์แตกออก ฝาซองเปิด เกล็ดหิมะฟุ้งออกมา จดหมายเลื่อนขึ้นแล้วคลี่ออกให้เห็นหมายเลขผู้ได้รับรางวัล",
  letterScene,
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

/* ===== N17. Balloon shooting ===== */
let rangeLast = -1;
def(
  "balloons",
  "ยิงลูกโป่ง",
  "ลูกโป่งมันวาวพิมพ์ลายคริสต์มาสลอยขึ้นมาเต็มจอ ปืนยาวเล็งแล้วยิงแตกทีละลูก เศษยางและกระดาษหิมะปลิวกระจาย ลูกสุดท้ายแตกออกเผยหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { W, H, D } = c,
      root = c.el("div", "br-stage"),
      size = c.fit(W * 0.44);
    // The number waits in a balloon at one of five places, never the last one again.
    const SPOTS = [
      [0.32, 0.44],
      [0.41, 0.56],
      [0.5, 0.42],
      [0.59, 0.56],
      [0.68, 0.44],
    ];
    let at;
    do at = ri(0, SPOTS.length - 1);
    while (at === rangeLast);
    rangeLast = at;
    const x = SPOTS[at][0] * W,
      y = SPOTS[at][1] * H;
    let card;
    const range = balloonRange({
      root,
      W,
      H,
      D,
      targets: [{ x, y, r: H * 0.125, clear: size * (c.len * 0.33 + 0.1) }],
      // Two others go first, near enough to the middle to be seen going.
      plan: ({ balloons, targets }) => [
        ...shuffle(
          balloons.filter(
            (b) =>
              b.z > 0.35 &&
              Math.abs(b.x / W - 0.5) < 0.38 &&
              b.y < H * 0.72 &&
              Math.hypot(b.x - x, b.y - y) > H * 0.3,
          ),
        )
          .slice(0, 2)
          .map((balloon, i) => ({ balloon, hit: D * (0.38 + 0.19 * i) })),
        {
          balloon: targets[0],
          hit: D * 0.76,
          onPop: () =>
            card.animate(
              [
                { opacity: 0, transform: "scale(.3)" },
                { opacity: 1, transform: "scale(1.1)", offset: 0.6 },
                { opacity: 1, transform: "none" },
              ],
              {
                duration: D * 0.18,
                easing: "cubic-bezier(.2,.9,.3,1)",
                fill: "forwards",
              },
            ),
        },
      ],
    });
    const hold = c.el("div", "br-hold", root);
    hold.style.left = x + "px";
    hold.style.top = y + "px";
    card = c.card(hold, size);
    card.style.opacity = 0;
    c.final(card);
    await c.loop((t, dt) => {
      if (t > D) return false;
      range.step(t, dt);
    });
  },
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

/* ===== N25. Dart into a balloon ===== */
let dartLast = -1;
def(
  "darts",
  "ปาลูกดอกใส่ลูกโป่ง",
  "ลูกโป่งสีสดลอยโปร่งๆ อยู่บนฟ้าบนพื้นหลังเดิมของเวที คนใส่หมวกไหมพรมง้างแล้วปาลูกดอกขึ้นไป กล้องพุ่งตาม ลูกโป่งแตกโพละ แล้วกระดาษที่ซ่อนอยู่ข้างในกางร่มชูชีพสีเดียวกับลูกโป่งลอยลงมา เผยหมายเลขผู้ได้รับรางวัล",
  async (c) => {
    const { W, H, D } = c,
      root = c.el("div", "br-stage"),
      size = Math.min(c.fit(W * 0.36), H * 0.22);
    // Left, middle or right of the sky, never the same as last time.
    dartLast = shuffle([0, 1, 2].filter((i) => i !== dartLast))[0];
    const sky = dartSky({
      root,
      W,
      H,
      D,
      targets: [
        {
          x: W * (0.5 + (dartLast - 1) * 0.17 + (Math.random() - 0.5) * 0.06),
          y: H * (0.33 + Math.random() * 0.04),
        },
      ],
      order: [0],
      hits: [D * 0.56],
      size,
      more: 8,
      dolly: 0.13,
    });
    const card = c.card(sky.holds[0], size);
    card.classList.add("dk-slip");
    c.final(card);
    sky.hang(0, card);
    await c.loop((t, dt) => {
      if (t > D) return false;
      sky.step(t, dt);
    });
  },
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
// The wood, the sparkler and the light it leaves are in sparkWrite.js.
def(
  "sparkler",
  "ไฟเย็นเขียนตัวเลข",
  "คืนหิมะตกในป่าสน ไฟเย็นหนึ่งก้านลอยขึ้นมา พอติดไฟก็เขียนหมายเลขกลางอากาศทีละหลัก เส้นแสงค้างอยู่เหมือนภาพถ่ายเปิดหน้ากล้อง มีประกายฟูตลอดแนว ป่าสนสว่างตามแสงที่ผ่านไป แล้วเส้นแสงเย็นลงเป็นหมายเลขผู้ได้รับรางวัล",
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
      numbers: [
        {
          x: W / 2,
          y: H * 0.52,
          size,
          text: c.text,
          from: D * 0.13,
          to: D * 0.75,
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
  // The whole of a phase's two seconds: three figures are a lot to write.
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
// The village, the flight and the folding are in paperVillage.js and paperPlane.js.
def(
  "plane",
  "เครื่องบินกระดาษ",
  "ค่ำคืนในหมู่บ้านหิมะ เด็กใส่หมวกไหมพรมยืนอยู่ที่หน้าต่างใต้หลังคา ปาเครื่องบินกระดาษออกมา กล้องลอยตามขึ้นไปเหนือหลังคา เครื่องบินตีลังกาหนึ่งรอบ ร่อนเข้ามาใกล้ แล้วคลี่ออกตามรอยพับทีละพับ กลายเป็นจดหมายขอบลายแอร์เมลที่เขียนหมายเลขผู้ได้รับรางวัลไว้",
  async (c) => {
    const { W, H, D } = c,
      s = Math.min(H * 0.5, (W * 0.86) / LETTER);
    const village = paperVillage({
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
          go: D * 0.11,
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
      village.step(Math.min(t, D), dt);
      return t < D;
    });
  },
  // The throw, the loop and three folds need the whole two seconds.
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

/* ===== N36. Sky lanterns ===== */
// One lantern with the whole number, drawn as in the group scene (lanternNight.js).
def(
  "lantern",
  "โคมลอยแห่งความหวัง",
  "คืนสีครามเหนือทะเลสาบ เด็กผู้หญิงผมยาวสวมมงกุฎดอกไม้ยืนอยู่บนเรือลำเล็ก ปล่อยโคมกระดาษทรงกระบอกสีส้มแดง กล้องเงยตามโคมที่ลอยขึ้นช้าๆ จนพ้นทะเลสาบและยอดไม้ ไปถึงฟ้าด้านบนที่มีโคมลอยอยู่เต็ม แล้วโคมหมุนเร็วๆ ให้เห็นหมายเลขผู้ได้รับรางวัล จากนั้นโคมลอยจากไป เหลือหมายเลขเรืองแสงอยู่กลางจอ",
  async (c) => {
    const { W, H, D } = c,
      w = Math.min(H * 0.45, W * 0.5);
    const night = lanternNight({
      root: c.el("div", "ln-stage"),
      W,
      H,
      D,
      look: [D * 0.09, D * 0.8],
      lanterns: [
        {
          // Below the question line, a little to one side or the other.
          x: W * rand(0.41, 0.59),
          y: H * 0.585,
          w,
          go: D * 0.09,
          arrive: D * 0.84,
          turn: D * 0.78,
          lock: D * 0.91,
          card: (el) => {
            const card = c.card(el, lanternInk(w, c.len));
            c.final(card);
            return card;
          },
        },
      ],
    });
    await c.loop((t, dt) => {
      if (t > D) return false;
      night.step(t, dt);
    });
  },
  // Time in the air: the climb is the scene.
  2700,
);

/* ===== N37. Christmas play curtain ===== */
def(
  "curtain",
  "ม่านเวทีละครคริสต์มาส",
  "โรงละครเล็กกรอบไม้ทองประดับกิ่งสน ม่านกำมะหยี่สีไวน์แหวกออกแล้วถูกรวบด้วยเชือกพู่ เวทีข้างหลังยังมืด จนไฟส่องลงมาที่หมายเลข แล้วไฟหน้าเวทีติดไล่จากกลางออกไป",
  curtainScene,
);

/* ===== N50. Ring of sparks =====
   A portal of fire opens in the dark: a small circle of sparks grows to full size,
   streaks racing round it and flying off, then the number shows in its dark middle. */
def(
  "spellring",
  "วงแหวนประกายไฟ",
  "จุดประกายไฟเล็กๆ กลางความมืดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งหมุนรอบวงและกระเด็นร่วงลงมา แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง",
  async (c) => {
    const D = c.D,
      R = Math.min(c.W * 0.3, c.SH * 0.42),
      cx = c.W / 2,
      cy = c.H * 0.55,
      OPEN = D * 0.06,
      GROW = D * 0.46,
      REVEAL = OPEN + GROW * 0.88;
    const dim = c.el("i", "mr-dim");
    dim.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: D * 0.12,
      fill: "forwards",
    });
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
          duration: Math.min(700, D * 0.28),
          easing: "cubic-bezier(.2,.9,.3,1)",
          fill: "forwards",
        },
      ),
    );
    await c.loop((t, dt) => {
      if (t > D) return false;
      hole.style.transform = `translate(-50%,-50%) scale(${ring.radius(t) / R})`;
      hole.style.opacity = ring.dark(t);
      g.clearRect(0, 0, c.W, c.H);
      g.globalCompositeOperation = "lighter";
      ring.step(g, t, dt);
      glow.apply(g, R);
      g.globalCompositeOperation = "source-over";
    });
  },
);

/* ================= colour change: the card forms around the bare number in the Members / Guests colour ================= */
const FX_NAMES = {
  shutter: "ม่านสีเลื่อนลง",
  burst: "สีระเบิดออกจากกลาง",
  dissolve: "เกล็ดหิมะละลายเป็นสี",
  drip: "สีหยดไหลลงมา",
  scan: "เส้นสแกนเติมสี",
  sparkle: "ดาวลากเส้นสี",
  paint: "พู่กันมาระบายสี",
  ripple: "คลื่นวงสีแผ่ออก",
  stamp: "ประทับตราสี",
  press: "ตรายางไม้ชุ่มหมึกสีกดทับจนเต็มการ์ด",
  fade: "ค่อยๆ เฟดเป็นสี",
  paintcan: "ถังสีหล่นลงมาเทสี",
  witch: "แม่มดขี่ไม้กวาดเสกสี",
  mail: "เครื่องบินกระดาษสีบินวนแล้วคลี่ออกเป็นการ์ด",
  raindrops: "ฝนตกแล้วสีซึม",
  portal: "วงแหวนไฟหุบแล้วเปิดออกเป็นการ์ดสี",
  kindle: "จุดไฟโคมแล้วแสงพองเต็มเป็นการ์ดสี",
  gel: "สปอตไลต์ใส่แผ่นสีกวาดเข้าหากันจนเต็มการ์ด",
  shell: "พลุสีระเบิดหลังหมายเลขแล้วประกายไฟระบายเต็มการ์ด",
  wax: "น้ำตาเทียนสีไหลลงมาเคลือบเป็นการ์ด",
  trace: "ไฟเย็นวาดขอบการ์ดหนึ่งรอบ แล้วสีซึมเข้าจากเส้นไฟ",
};
const EFFECT = {
  spellring: "portal",
  flap: "shutter",
  gift: "burst",
  bauble: "burst",
  globe: "dissolve",
  followspot: "gel",
  rain: "raindrops",
  spotlight: "fade",
  fireworks: "shell",
  decode: "scan",
  sleigh: "sparkle",
  tree: "sparkle",
  warp: "ripple",
  snowball: "burst",
  star: "sparkle",
  candles: "wax",
  letter: "stamp",
  book: "paint",
  train: "scan",
  puzzle: "burst",
  typewriter: "stamp",
  popup: "witch",
  jar: "paintcan",
  balloons: "burst",
  crane: "burst",
  exam: "stamp",
  snowflake: "dissolve",
  carol: "ripple",
  cocoa: "drip",
  darts: "burst",
  whack: "ripple",
  stamp: "press",
  sand: "sparkle",
  egg: "burst",
  sparkler: "trace",
  polaroid: "fade",
  plane: "mail",
  scroll: "paint",
  jackbox: "burst",
  ink: "drip",
  lantern: "kindle",
  curtain: "shutter",
};
// A tin of paint in the band colour, drawn upright; it lands upside down.
const CAN = `<svg viewBox="0 0 60 64"><path d="M9 19 C9 1 51 1 51 19" fill="none" stroke="#7d848c" stroke-width="2.4"/><ellipse cx="30" cy="59" rx="24" ry="4.5" fill="#8d949c"/><rect x="6" y="16" width="48" height="43" fill="#c3c9cf"/><rect x="6" y="16" width="9" height="43" fill="#dde2e6"/><rect x="45" y="16" width="9" height="43" fill="#a5acb3"/><rect x="6" y="27" width="48" height="21" fill="#f4ecd6"/><circle cx="30" cy="37.5" r="6.5" fill="var(--band)"/><path d="M26.5 35.2 A4.2 4.2 0 0 1 32.5 33" stroke="#fff9" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="6" y="27" width="48" height="1.6" fill="var(--band)"/><rect x="6" y="46.4" width="48" height="1.6" fill="var(--band)"/><ellipse cx="30" cy="16" rx="24" ry="5" fill="#9aa1a8"/><ellipse cx="30" cy="16" rx="21" ry="3.6" fill="var(--band)"/><ellipse cx="25" cy="15.2" rx="7" ry="1.1" fill="#fff4"/></svg>`;
// A friendly witch on a broom, flying right; her wand's star is at (95, 28).
const WITCH = `<svg viewBox="0 0 110 80"><path d="M40 52 C30 50 21 44 16 35 C27 40 34 40 43 44Z" fill="#432763"/><path d="M19 56 L3 49 L0 60 L3 71 L21 63Z" fill="#d9a441" stroke="#a8761f" stroke-width="1.2"/><path d="M5 54 L18 58 M4 60 L19 60 M5 66 L18 62" stroke="#b8862c" stroke-width="1"/><line x1="12" y1="59" x2="100" y2="47" stroke="#7a4a22" stroke-width="3.6" stroke-linecap="round"/><rect x="18" y="55.5" width="4" height="7" rx="1" fill="#a33b2f" transform="rotate(-8 20 59)"/><path d="M58 51 L61 62 L68 62.5 L66 57 L63 51Z" fill="#2b1a3d"/><path d="M38 54 C34 40 41 26 52 24 C61 26 65 38 67 52Z" fill="#5a3480"/><path d="M45 52 C44 42 48 32 53 28" stroke="#6d4597" stroke-width="2" fill="none"/><path d="M60 32 L80 31.5" stroke="#5a3480" stroke-width="5" stroke-linecap="round"/><circle cx="81.5" cy="31" r="2.6" fill="#f2c7a1"/><line x1="81" y1="31" x2="94" y2="28.3" stroke="#3a2615" stroke-width="1.7" stroke-linecap="round"/><path d="M95 23 L96.3 26.5 L100 26.6 L97 28.9 L98.1 32.5 L95 30.4 L91.9 32.5 L93 28.9 L90 26.6 L93.7 26.5Z" fill="#ffe58a" stroke="#f6c645" stroke-width=".6"/><circle cx="95" cy="28" r="7" fill="#ffe58a" opacity=".25"/><path d="M50 16 C43 18 38 25 35 30 C42 28 47 25 52 22Z" fill="#c9733a"/><circle cx="56" cy="20" r="7" fill="#f2c7a1"/><circle cx="59.6" cy="19.2" r=".95" fill="#2b1a3d"/><circle cx="60" cy="22.6" r="1.6" fill="#ec9a8a" opacity=".7"/><path d="M62.5 19.5 Q65 21 62.6 22" fill="#e8b48e"/><path d="M52 28 C46 30 42 34 37 34.5 C41 31 46 28.5 51 26.8Z" fill="#c0392b"/><path d="M50.5 26.5 L61.5 26.5 L60.5 30 L51.5 30Z" fill="#d64535"/><ellipse cx="55.5" cy="14" rx="12.5" ry="2.7" fill="#2c1c40"/><path d="M48 13.6 L63 13.6 C60 8 56 4 45 2 C50 6 50 9.5 48 13.6Z" fill="#2c1c40"/><path d="M48.6 11 L61.8 11 L62.6 13.4 L48.2 13.4Z" fill="#e3b341"/></svg>`;
const BRUSH = `<svg viewBox="0 0 40 120"><rect x="16" y="46" width="8" height="70" rx="4" fill="#7a5530"/><rect x="14" y="34" width="12" height="16" rx="2" fill="#c9a24f"/><path d="M14 36 C12 20 16 6 20 0 C24 6 28 20 26 36Z" fill="var(--band)" stroke="#3b2a10" stroke-width="1.5"/></svg>`;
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
    return add(l);
  };
  const cx = (cls, html = "") => {
    const e = document.createElement("div");
    e.className = "cx " + cls;
    e.innerHTML = html;
    return add(e);
  };
  const finish = () => {};
  const run = (ms, fn) =>
    new Promise((res) => {
      const t0 = performance.now();
      const st = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        fn(p);
        p < 1 ? requestAnimationFrame(st) : res();
      };
      requestAnimationFrame(st);
    });
  const maskFrom = (l, cv) => {
    const u = `url(${cv.toDataURL()})`;
    l.style.maskImage = l.style.webkitMaskImage = u;
    l.style.maskSize = l.style.webkitMaskSize = "100% 100%";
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
    case "kindle":
      await kindleCard(
        card,
        card.querySelector(".winning-number"),
        layer(),
        band,
      );
      break;
    case "fade": {
      const l = layer();
      card.animate(
        [
          { transform: "none" },
          { transform: "scale(1.04)" },
          { transform: "none" },
        ],
        { duration: ms(800) },
      );
      await l.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: ms(800),
        easing: "ease-in-out",
        fill: "forwards",
      }).finished;
      break;
    }
    case "shutter": {
      const l = layer();
      await l.animate(
        [
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 -2% 0)", offset: 0.85 },
          { clipPath: "inset(0 0 0 0)" },
        ],
        {
          duration: ms(650),
          easing: "cubic-bezier(.5,0,.2,1)",
          fill: "forwards",
        },
      ).finished;
      card.animate(
        [{ transform: "translateY(.03em)" }, { transform: "none" }],
        { duration: ms(160) },
      );
      break;
    }
    case "scan": {
      const l = layer(),
        ln = cx("scanline");
      l.animate(
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: ms(750), easing: "linear", fill: "forwards" },
      );
      await ln.animate(
        [
          { top: "0%" },
          { top: "100%", opacity: 1 },
          { top: "100%", opacity: 0 },
        ],
        { duration: ms(900), easing: "linear", fill: "forwards" },
      ).finished;
      break;
    }
    case "sparkle": {
      const l = layer(),
        st = cx("cstar", "✦");
      l.animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: ms(850), easing: "ease-in-out", fill: "forwards" },
      );
      const iv = setInterval(() => {
        const s = cx("spk");
        s.style.left = st.style.left || getComputedStyle(st).left;
        s.style.top = rand(20, 80) + "%";
        s.animate(
          [
            { opacity: 1 },
            {
              opacity: 0,
              transform: `translate(-50%,${rand(20, 60)}%) scale(.2)`,
            },
          ],
          { duration: ms(500), fill: "forwards" },
        );
      }, 40);
      await st.animate(
        [
          { left: "-5%", transform: "translate(-50%,-50%) rotate(0)" },
          { left: "105%", transform: "translate(-50%,-50%) rotate(360deg)" },
        ],
        { duration: ms(850), easing: "ease-in-out", fill: "forwards" },
      ).finished;
      clearInterval(iv);
      await st.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: ms(200),
        fill: "forwards",
      }).finished;
      break;
    }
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
    case "ripple": {
      const l = layer();
      for (let i = 0; i < 3; i++) {
        const r = cx("cring");
        r.animate(
          [
            { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 },
          ],
          {
            duration: ms(800),
            delay: ms(i * 180),
            fill: "both",
            easing: "ease-out",
          },
        );
      }
      await l.animate(
        [
          { clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(30% at 50% 50%)", offset: 0.3 },
          { clipPath: "circle(28% at 50% 50%)", offset: 0.4 },
          { clipPath: "circle(56% at 50% 50%)", offset: 0.7 },
          { clipPath: "circle(80% at 50% 50%)" },
        ],
        { duration: ms(1000), easing: "ease-out", fill: "forwards" },
      ).finished;
      break;
    }
    case "drip": {
      const l = layer(),
        n = 16,
        d = Array.from({ length: n + 1 }, () => rand(0, 0.5));
      await run(ms(800), (p) => {
        const q = p * p,
          pts = [];
        for (let i = n; i >= 0; i--)
          pts.push(`${(i / n) * 100}% ${clamp(q * 1.55 - d[i], 0, 1) * 100}%`);
        l.style.clipPath = `polygon(0 0,100% 0,${pts.join(",")})`;
      });
      break;
    }
    case "dissolve": {
      // Snowflakes land on the card and melt, each leaving a pool of colour that spreads
      // until the pools meet.
      const l = layer(),
        w = 300,
        h = Math.round((w * card.offsetHeight) / Math.max(1, card.offsetWidth)),
        cv = document.createElement("canvas"),
        melt = cx("melt"),
        snow = melt.appendChild(document.createElement("canvas")),
        // Flakes on the rim reach past the card.
        m = w * 0.12;
      cv.width = w;
      cv.height = h;
      snow.width = (w + 2 * m) * 3;
      snow.height = (h + 2 * m) * 3;
      melt.style.cssText = `inset:${(-m / h) * 100}% ${(-m / w) * 100}%;z-index:3`;
      snow.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      const g = cv.getContext("2d"),
        f = snow.getContext("2d");
      f.scale(3, 3);
      f.lineCap = "round";
      const flakes = [];
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 6; x++)
          flakes.push({
            x: ((x + rand(0.15, 0.85)) / 6) * w,
            y: ((y + rand(0.15, 0.85)) / 3) * h,
            at: rand(0, 0.42),
            s: rand(0.12, 0.2) * w,
            a: rand(0, 6.28),
            lobes: Array.from({ length: 7 }, (_, i) => [
              (i / 7) * 6.28 + rand(-0.3, 0.3),
              rand(0.16, 0.34),
              rand(0.55, 0.85),
            ]),
          });
      maskFrom(l, cv);
      await run(ms(1100), (p) => {
        g.clearRect(0, 0, w, h);
        f.clearRect(0, 0, w + 2 * m, h + 2 * m);
        g.fillStyle = "#fff";
        // Wet edges, not cut ones.
        g.filter = "blur(2.5px)";
        for (const q of flakes) {
          const land = clamp((p - q.at) / 0.14, 0, 1),
            melt = clamp((p - q.at - 0.12) / 0.44, 0, 1),
            r = easeInOut(melt) * w * 0.17;
          if (r > 0) {
            g.beginPath();
            g.arc(q.x, q.y, r, 0, 6.29);
            for (const [a, d, s] of q.lobes) {
              const lx = q.x + Math.cos(a) * r * (0.42 + d),
                ly = q.y + Math.sin(a) * r * (0.42 + d);
              g.moveTo(lx, ly);
              g.arc(lx, ly, r * s, 0, 6.29);
            }
            g.fill();
          }
          if (land > 0 && melt < 1) {
            const s =
              q.s * (1.6 - 0.6 * easeOutCubic(land)) * (1 + 0.25 * melt);
            f.save();
            f.globalAlpha = land * (1 - melt);
            f.translate(m + q.x, m + q.y - (1 - land) * h * 0.2);
            f.rotate(q.a + p);
            f.strokeStyle = "#f4faff";
            snowflake(f, 0, 0, s / 2);
            f.restore();
          }
        }
        // The last gaps close.
        if (p > 0.8) {
          g.globalAlpha = (p - 0.8) / 0.2;
          g.fillRect(0, 0, w, h);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
      });
      break;
    }
    case "paint": {
      const l = layer(),
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d");
      g.strokeStyle = "#fff";
      g.lineCap = g.lineJoin = "round";
      g.lineWidth = 36;
      const br = cx("brush", BRUSH),
        pts = [
          [-10, 14],
          [210, 14],
          [-10, 40],
          [210, 40],
          [-10, 66],
          [210, 66],
        ],
        seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) {
        const s = Math.hypot(
          pts[i][0] - pts[i - 1][0],
          pts[i][1] - pts[i - 1][1],
        );
        seg.push(s);
        tot += s;
      }
      const at = (d) => {
        for (let i = 0; i < seg.length; i++) {
          if (d <= seg[i]) {
            const q = d / seg[i];
            return [
              pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q,
              pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q,
            ];
          }
          d -= seg[i];
        }
        return pts.at(-1);
      };
      let prev = at(0);
      maskFrom(l, cv);
      await run(ms(1050), (p) => {
        const cur = at(tot * easeInOut(p));
        g.beginPath();
        g.moveTo(...prev);
        g.lineTo(...cur);
        g.stroke();
        prev = cur;
        maskFrom(l, cv);
        br.style.left = cur[0] / 2 + "%";
        br.style.top = cur[1] / 0.8 + "%";
        br.style.transform = `translate(-50%,-6%) rotate(${-28 + Math.sin(p * 30) * 8}deg)`;
      });
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 200, 80);
      maskFrom(l, cv);
      await br.animate(
        [
          { opacity: 1 },
          { opacity: 0, transform: "translate(30%,-60%) rotate(-10deg)" },
        ],
        { duration: ms(220), fill: "forwards" },
      ).finished;
      break;
    }
    case "stamp": {
      const st = cx("cstamp", "<i>✦</i>");
      const a = st.animate(
        [
          { transform: "translate(-50%,-160%) scale(2.2)", opacity: 0 },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: "translate(-50%,-50%) scale(.96)",
            opacity: 1,
            offset: 0.55,
          },
          {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: 1,
            offset: 0.7,
          },
          { transform: "translate(-50%,-140%) scale(1.3)", opacity: 0 },
        ],
        { duration: ms(1000), easing: "ease-out", fill: "forwards" },
      );
      setTimeout(() => {
        const l = layer();
        l.style.zIndex = 0;
        card.animate(
          [
            { transform: "translate(0,0)" },
            { transform: "translate(.02em,.03em)" },
            { transform: "translate(-.02em,0)" },
            { transform: "none" },
          ],
          { duration: ms(180) },
        );
        sparks(10, band);
      }, ms(450));
      await a.finished;
      break;
    }
    case "paintcan": {
      // A tin of paint tumbles down, lands upside down on the card and pours over it.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth / fs,
        can = cx("ccan", CAN),
        pour = cx("cpour");
      l.style.clipPath = "inset(0 0 100% 0)";
      const T = (v) => ms(v);
      await can.animate(
        [
          {
            transform: `translate(-50%,-3.2em) rotate(-40deg)`,
            opacity: 0,
          },
          { opacity: 1, offset: 0.15 },
          {
            transform: `translate(-50%,-.7em) rotate(180deg)`,
            opacity: 1,
          },
        ],
        {
          duration: T(380),
          easing: "cubic-bezier(.5,0,.9,.6)",
          fill: "forwards",
        },
      ).finished;
      card.animate(
        [
          { transform: "none" },
          { transform: "scale(1.02,.97) translateY(.02em)" },
          { transform: "none" },
        ],
        { duration: T(220), easing: "ease-out" },
      );
      // Splashes off the top edge as it lands.
      for (let i = 0; i < 14; i++) {
        const s = cx("csplash"),
          side = i % 2 ? 1 : -1,
          dx = side * rand(0.15, 0.9),
          up = rand(0.25, 0.7);
        s.style.width = s.style.height = rand(0.05, 0.11) + "em";
        s.animate(
          [
            { transform: "translate(-50%,-50%)", opacity: 1 },
            {
              transform: `translate(calc(-50% + ${dx}em),calc(-50% - ${up}em))`,
              opacity: 1,
              offset: 0.45,
            },
            {
              transform: `translate(calc(-50% + ${dx * 1.4}em),calc(-50% + ${0.3}em))`,
              opacity: 0,
            },
          ],
          {
            duration: T(rand(420, 600)),
            easing: "cubic-bezier(.2,.6,.5,1)",
            fill: "forwards",
          },
        );
      }
      pour.animate(
        [
          { transform: "translateX(-50%) scaleY(0)", opacity: 1 },
          { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.35 },
          { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.7 },
          { transform: "translateX(-50%) scaleY(.2)", opacity: 0 },
        ],
        { duration: T(520), fill: "forwards" },
      );
      // Once poured, the empty tin rolls off to the side.
      can.animate(
        [
          { transform: `translate(-50%,-.7em) rotate(180deg)`, opacity: 1 },
          {
            transform: `translate(calc(-50% + ${0.25 * cw}em),-1em) rotate(200deg)`,
            opacity: 1,
            offset: 0.4,
          },
          {
            transform: `translate(calc(-50% + ${0.5 * cw + 0.6}em),.4em) rotate(290deg)`,
            opacity: 0,
          },
        ],
        {
          delay: T(380),
          duration: T(520),
          easing: "cubic-bezier(.3,.3,.6,1)",
          fill: "forwards",
        },
      );
      // The paint runs down from the middle, where it was poured, in drips.
      const n = 24,
        d = Array.from({ length: n + 1 }, () => rand(0, 0.22));
      await run(T(820), (p) => {
        const q = easeInOut(p),
          pts = [];
        for (let i = n; i >= 0; i--) {
          const x = i / n,
            lead = 0.38 * Math.exp(-(((x - 0.5) / 0.26) ** 2));
          pts.push(
            `${x * 100}% ${clamp(q * 1.6 - 0.6 + lead * (1 - q) - d[i] * (1 - q), 0, 1) * 100}%`,
          );
        }
        l.style.clipPath = `polygon(0 0,100% 0,${pts.join(",")})`;
      });
      l.style.clipPath = "none";
      // A wet sheen slides across the fresh paint.
      const sh = cx("cgloss");
      await sh.animate(
        [
          { backgroundPosition: "160% 0", opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { backgroundPosition: "-60% 0", opacity: 0 },
        ],
        { duration: T(380), easing: "ease-in-out", fill: "forwards" },
      ).finished;
      break;
    }
    case "witch": {
      // A friendly witch on a broom flies over the card; sparkles from her wand
      // land on it and spread the colour where they fall.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth,
        ch = card.offsetHeight,
        w = cx("cwitch", WITCH),
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d"),
        blobs = [];
      maskFrom(l, cv);
      const FLY = ms(1150),
        t0 = performance.now();
      let lastSpark = 0;
      await run(FLY + ms(260), (p) => {
        const now = performance.now() - t0,
          f = clamp(now / FLY, 0, 1),
          e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2,
          x = -1.9 * fs + (cw + 3.8 * fs) * (0.5 * f + 0.5 * e),
          y =
            -0.72 * fs -
            Math.sin(Math.PI * f) * 0.12 * fs +
            Math.sin(f * 14) * 0.035 * fs,
          rot = -4 + Math.cos(f * 14) * 3;
        w.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rot}deg)`;
        w.style.opacity = Math.min(
          clamp(f / 0.08, 0, 1),
          1 - clamp((f - 0.92) / 0.08, 0, 1),
        );
        // The wand tip, relative to the card.
        const wx = x + 0.55 * fs,
          wy = y - 0.16 * fs;
        if (
          f < 0.97 &&
          wx > -0.1 * cw &&
          wx < cw * 1.05 &&
          now - lastSpark > ms(20)
        ) {
          lastSpark = now;
          for (let k = 0; k < 2; k++) {
            const s = cx(k ? "wspk" : "wspk s", k ? "" : "✦"),
              tx = clamp(wx + rand(-0.25, 0.35) * fs, 0.02 * cw, 0.98 * cw),
              ty = rand(0.12, 0.92) * ch,
              dur = rand(150, 250);
            s.style.left = wx + "px";
            s.style.top = wy + "px";
            s.animate(
              [
                { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
                {
                  transform: `translate(calc(-50% + ${tx - wx}px),calc(-50% + ${ty - wy}px)) scale(.5)`,
                  opacity: 0.9,
                },
              ],
              {
                duration: ms(dur),
                easing: "cubic-bezier(.4,0,.8,.6)",
                fill: "forwards",
              },
            ).finished.then(() => {
              s.remove();
              blobs.push({
                x: (tx / cw) * 200,
                y: (ty / ch) * 80,
                t: performance.now() - t0,
              });
            });
          }
        }
        g.clearRect(0, 0, 200, 80);
        blobs.forEach((b) => {
          const r = 40 * easeOutCubic(clamp((now - b.t) / ms(380), 0, 1)),
            gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r || 1);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.7, "#fffe");
          gr.addColorStop(1, "#fff0");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(b.x, b.y, r, 0, Math.PI * 2);
          g.fill();
        });
        const all = clamp((now - FLY * 0.7) / ms(460), 0, 1);
        if (all > 0) {
          g.globalAlpha = easeInOut(all);
          g.fillStyle = "#fff";
          g.fillRect(0, 0, 200, 80);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
      });
      l.style.maskImage = l.style.webkitMaskImage = "none";
      sparks(10);
      break;
    }
    case "raindrops": {
      // Rain falls on the card; each drop that lands spreads the colour around it,
      // and the drops run a little before the colour settles.
      const l = layer(),
        fs = parseFloat(getComputedStyle(card).fontSize),
        cw = card.offsetWidth,
        ch = card.offsetHeight,
        cv = document.createElement("canvas");
      cv.width = 200;
      cv.height = 80;
      const g = cv.getContext("2d"),
        blobs = [],
        beads = [],
        t0 = performance.now(),
        TOTAL = ms(1450);
      maskFrom(l, cv);
      // Streaks of rain across the card.
      for (let i = 0; i < 34; i++) {
        const s = cx("crain"),
          x = rand(-0.05, 1.05) * cw;
        s.style.left = x + "px";
        s.animate(
          [
            {
              transform: `translate(0,${-1.1 * fs}px) rotate(10deg)`,
              opacity: 0,
            },
            { opacity: 0.85, offset: 0.2 },
            {
              transform: `translate(${-0.18 * fs}px,${ch + 0.1 * fs}px) rotate(10deg)`,
              opacity: 0,
            },
          ],
          {
            delay: ms(rand(0, 900)),
            duration: ms(rand(240, 320)),
            easing: "linear",
            fill: "both",
          },
        );
      }
      // Drops that land and stay as beads of water.
      const land = Array.from({ length: 13 }, (_, k) => ({
        t: ms(120 + (k / 12) * 760 + rand(-40, 40)),
        x: rand(0.06, 0.94),
        y: rand(0.12, 0.85),
        done: false,
      }));
      await run(TOTAL, () => {
        const now = performance.now() - t0;
        land.forEach((d) => {
          if (d.done || now < d.t) return;
          d.done = true;
          const b = cx("cbead"),
            s = rand(0.08, 0.15);
          b.style.cssText += `left:${d.x * cw}px;top:${d.y * ch}px;width:${s}em;height:${s * 1.08}em;transform:translate(-50%,-50%)`;
          b.animate(
            [
              { transform: "translate(-50%,-50%) scale(1.6,.3)", opacity: 0 },
              {
                transform: "translate(-50%,-50%) scale(.85,1.15)",
                opacity: 1,
                offset: 0.5,
              },
              { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
            ],
            // No fill: the beads' own opacity dries them off at the end.
            { duration: ms(200), easing: "ease-out" },
          );
          const ring = cx("cdroplet");
          ring.style.cssText += `left:${d.x * cw}px;top:${d.y * ch}px`;
          ring.animate(
            [
              { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.8 },
              { transform: "translate(-50%,-50%) scale(1.4)", opacity: 0 },
            ],
            { duration: ms(380), easing: "ease-out", fill: "forwards" },
          );
          beads.push({
            e: b,
            x: d.x,
            y: d.y,
            run: Math.random() < 0.4,
            t: now,
          });
          blobs.push({ x: d.x * 200, y: d.y * 80, t: now });
        });
        // A few beads run down the card.
        beads.forEach((b) => {
          if (!b.run) return;
          const k = clamp((now - b.t - ms(180)) / ms(600), 0, 1);
          b.e.style.top = (b.y + 0.22 * easeInOut(k)) * ch + "px";
        });
        g.clearRect(0, 0, 200, 80);
        blobs.forEach((b) => {
          const r = 34 * easeOutCubic(clamp((now - b.t) / ms(650), 0, 1)),
            gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r || 1);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.75, "#fffd");
          gr.addColorStop(1, "#fff0");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(b.x, b.y, r, 0, Math.PI * 2);
          g.fill();
        });
        const all = clamp((now - ms(900)) / ms(450), 0, 1);
        if (all > 0) {
          g.globalAlpha = easeInOut(all);
          g.fillStyle = "#fff";
          g.fillRect(0, 0, 200, 80);
          g.globalAlpha = 1;
        }
        maskFrom(l, cv);
        // The beads dry off as the colour settles.
        const fade = 1 - clamp((now - ms(1150)) / ms(300), 0, 1);
        beads.forEach((b) => (b.e.style.opacity = fade));
      });
      l.style.maskImage = l.style.webkitMaskImage = "none";
      break;
    }
  }
  finish();
}

/* ================= celebration after the colour change (each ≤ 2 s) ================= */
let celebId = 0;
// The canvas the latest celebration draws on, so stopping it can wipe its last frame.
let celebCanvas = null;
const CELEB_NAMES = {
  lanterns: "ปล่อยฝูงโคมลอย",
  finale: "พลุชุดใหญ่ปิดท้ายงาน",
  planes: "ฝูงเครื่องบินกระดาษบินวนขึ้นรอบการ์ด",
  candlelight: "ส่งต่อแสงเทียนทั่วทั้งโบสถ์",
  sparklers: "ไฟเย็นหลายก้านลอยขึ้นมาโบกพร้อมกัน",
  confetti: "กระดาษสีโปรย",
  postmarks: "ตราไปรษณีย์ปั๊มรอบการ์ด",
  snow: "เกล็ดหิมะฟุ้ง",
  stars: "ดาวทองโปรย",
  fireworks: "พลุดอกเล็กรอบการ์ด",
  streamers: "ริบบิ้นสายรุ้งพุ่ง",
  glitter: "กากเพชรระยิบระยับ",
  notes: "โน้ตเพลงลอย",
  goldrain: "ฝนประกายทอง",
  lights: "ไฟประดับรอบการ์ด",
};
const CELEB = {
  spellring: "glitter",
  flap: "confetti",
  gift: "streamers",
  bauble: "glitter",
  globe: "snow",
  followspot: "glitter",
  rain: "goldrain",
  spotlight: "stars",
  fireworks: "finale",
  decode: "glitter",
  sleigh: "stars",
  tree: "lights",
  warp: "fireworks",
  snowball: "snow",
  star: "stars",
  candles: "candlelight",
  letter: "streamers",
  book: "glitter",
  train: "streamers",
  puzzle: "confetti",
  typewriter: "confetti",
  popup: "streamers",
  jar: "confetti",
  balloons: "streamers",
  crane: "lights",
  exam: "stars",
  snowflake: "snow",
  carol: "notes",
  cocoa: "snow",
  darts: "confetti",
  whack: "stars",
  stamp: "postmarks",
  sand: "glitter",
  egg: "streamers",
  sparkler: "sparklers",
  polaroid: "confetti",
  plane: "planes",
  scroll: "glitter",
  jackbox: "confetti",
  ink: "glitter",
  lantern: "lanterns",
  curtain: "confetti",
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
function celebrate(cf, card, kind, band) {
  const cg = cf.getContext("2d");
  celebCanvas = cf;
  const my = ++celebId,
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
    lanterns: lanternRelease,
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
      alive: () => my === celebId,
      ms: CELEB_MS,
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
        trail: null,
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
  let under = null; // optional per-frame background layer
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
    case "snow": {
      for (let i = 0; i < 130; i++) {
        const a = rand(0, 6.28),
          s = rand(3, 10),
          e = onEdge();
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.94,
          g: 0.035,
          s: rand(5, 13),
          vr: rand(-0.05, 0.05),
          c: i % 5 ? "#ffffff" : bandL,
          shape: "flake",
          life: rand(1400, 2000),
          tw: rand(0, 6),
        });
      }
      break;
    }
    case "stars": {
      for (let i = 0; i < 60; i++)
        add({
          x: rand(0, W),
          y: rand(-H * 0.3, -10),
          vy: rand(3, 7),
          vx: rand(-0.6, 0.6),
          s: rand(5, 11),
          vr: rand(-0.12, 0.12),
          c: i % 3 ? gold : bandL,
          shape: "star",
          life: 2000,
          t0: rand(0, 500),
        });
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * 6.28,
          s = rand(6, 10);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s * 0.7,
          drag: 0.93,
          s: rand(6, 10),
          vr: 0.1,
          c: i % 2 ? gold : cream,
          shape: "star",
          life: 1400,
          blend: true,
        });
      }
      break;
    }
    case "fireworks":
      {
        [
          [-0.75, -0.9, 0],
          [0.8, -0.8, 180],
          [0, -1.25, 360],
          [-0.95, 0.3, 520],
          [0.95, 0.35, 640],
        ].forEach(([fx_, fy, t0], k) => {
          const x = cx + fx_ * cw * 0.9,
            y = cy + fy * ch * 1.1,
            cols = k % 2 ? [band, bandL, "#fff"] : [gold, cream, bandL];
          for (let i = 0; i < 70; i++) {
            const a = rand(0, 6.28),
              s = rand(2, 6.5);
            add({
              x,
              y,
              vx: Math.cos(a) * s,
              vy: Math.sin(a) * s,
              g: 0.06,
              drag: 0.975,
              s: 2.2,
              c: cols[i % 3],
              shape: "streak",
              blend: true,
              t0,
              life: rand(900, 1300),
            });
          }
        });
      }
      break;
    case "streamers": {
      const cols = [band, gold, "#e6c98c", "#3f9a72", cream, bandL];
      for (let i = 0; i < 16; i++) {
        const left = i % 2 === 0,
          x = left ? 0 : W,
          a = left ? rand(-1.25, -0.75) : Math.PI - rand(-1.25, -0.75) * -1;
        const ang = left ? rand(-1.3, -0.8) : rand(-2.35, -1.85),
          s = rand(15, 22);
        add({
          x,
          y: H,
          vx: Math.cos(ang) * s,
          vy: Math.sin(ang) * s,
          g: 0.32,
          drag: 0.975,
          s: rand(4, 7),
          c: cols[i % 6],
          shape: "ribbon",
          trail: [],
          life: 2000,
          t0: rand(0, 250),
          tw: rand(0, 6),
        });
      }
      for (let i = 0; i < 60; i++) {
        const left = i % 2 === 0,
          ang = left ? rand(-1.3, -0.7) : rand(-2.45, -1.85),
          s = rand(10, 18);
        add({
          x: left ? 0 : W,
          y: H,
          vx: Math.cos(ang) * s,
          vy: Math.sin(ang) * s,
          g: 0.3,
          drag: 0.98,
          s: rand(5, 9),
          rot: rand(0, 6),
          vr: rand(-0.3, 0.3),
          c: cols[i % 6],
          life: 2000,
          t0: rand(0, 300),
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
    case "notes": {
      for (let i = 0; i < 26; i++) {
        const e = onEdge();
        add({
          x: e.x,
          y: e.y,
          vx: rand(-1, 1),
          vy: rand(-3.2, -1.6),
          drag: 0.995,
          s: rand(18, 34),
          c: [gold, cream, bandL][i % 3],
          shape: "note",
          ch: "♪♫♬♩"[i % 4],
          life: rand(1500, 2000),
          t0: rand(0, 600),
          tw: rand(0, 6),
        });
      }
      for (let k = 0; k < 3; k++)
        add({ s: 0, c: gold, shape: "ring", t0: k * 220, life: 900 });
      break;
    }
    case "goldrain": {
      for (let i = 0; i < 190; i++)
        add({
          x: rand(0, W),
          y: rand(-H * 0.5, -5),
          vx: 0,
          vy: rand(7, 13),
          s: rand(1.4, 2.6),
          c: i % 3 ? gold : bandL,
          shape: "streak",
          blend: true,
          life: 2000,
          t0: rand(0, 900),
        });
      for (let i = 0; i < 40; i++) {
        const a = rand(-Math.PI, 0),
          s = rand(3, 7);
        add({
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          g: 0.12,
          drag: 0.97,
          s: 2.4,
          c: "#fff",
          shape: "spark",
          blend: true,
          life: 1200,
        });
      }
      break;
    }
    case "lights": {
      const pad = Math.max(16, ch * 0.2),
        x0 = cx - cw / 2 - pad,
        y0 = cy - ch / 2 - pad,
        w = cw + 2 * pad,
        h = ch + 2 * pad,
        per = 2 * (w + h),
        n = Math.round(per / 30),
        cols = ["#fff3d6", "#ffd36e", "#7fe0b0", "#9cc6ff", bandL];
      for (let i = 0; i < n; i++) {
        let d = (i / n) * per,
          x,
          y;
        if (d < w) {
          x = x0 + d;
          y = y0;
        } else if ((d -= w) < h) {
          x = x0 + w;
          y = y0 + d;
        } else if ((d -= h) < w) {
          x = x0 + w - d;
          y = y0 + h;
        } else {
          d -= w;
          x = x0;
          y = y0 + h - d;
        }
        add({
          x,
          y,
          s: 5,
          c: cols[i % 5],
          shape: "bulb",
          idx: i,
          life: 2000,
          t0: i * 8,
        });
      }
      under = (t) => {
        const a = clamp(Math.min(t / 200, (2000 - t) / 300), 0, 1);
        g.globalAlpha = a * 0.7;
        g.strokeStyle = "#2f5a45";
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x0, y0, w, h, 14);
        g.stroke();
        g.globalAlpha = 1;
      };
      for (let i = 0; i < 40; i++) {
        const e = onEdge(),
          a = rand(0, 6.28),
          s = rand(1, 4);
        add({
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          drag: 0.95,
          s: 2,
          c: "#fff",
          shape: "spark",
          blend: true,
          life: 1000,
          t0: rand(300, 900),
        });
      }
      break;
    }
  }
  const star = (s) => {
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? s * 0.45 : s,
        a = (k * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  };
  const flake = (s) => {
    g.lineWidth = Math.max(1, s / 7);
    g.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -s);
      g.moveTo(0, -s * 0.55);
      g.lineTo(-s * 0.25, -s * 0.78);
      g.moveTo(0, -s * 0.55);
      g.lineTo(s * 0.25, -s * 0.78);
      g.stroke();
    }
  };
  const t0 = performance.now();
  let last = t0;
  const step = (now) => {
    if (my !== celebId) return;
    const t = now - t0,
      k = Math.min(3, (now - last) / 16.7);
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= CELEB_MS) {
      return;
    }
    if (under) under(t);
    for (const p of P) {
      const age = t - p.t0;
      if (age < 0) continue;
      if (age > p.life) continue;
      p.vx *= Math.pow(p.drag, k);
      p.vy *= Math.pow(p.drag, k);
      p.vy += p.g * k;
      if (p.shape === "flake" || p.shape === "note")
        p.vx += Math.sin(t / 300 + p.tw) * 0.05 * k;
      if (p.shape !== "bulb" && p.shape !== "ring") {
        p.x += p.vx * k;
        p.y += p.vy * k;
      }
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
        case "star":
          g.rotate(p.rot);
          star(p.s);
          break;
        case "flake":
          g.rotate(p.rot);
          flake(p.s);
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
        case "streak": {
          const l = Math.hypot(p.vx, p.vy) * 2.2 + 2;
          g.rotate(Math.atan2(p.vy, p.vx));
          g.fillRect(-l, -p.s / 2, l, p.s);
          break;
        }
        case "note":
          g.rotate(Math.sin(t / 250 + p.tw) * 0.3);
          g.font = `700 ${p.s}px Manrope,serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.shadowColor = gold;
          g.shadowBlur = 8;
          g.fillText(p.ch, 0, 0);
          break;
        case "ring": {
          const q = age / p.life;
          g.globalAlpha = (1 - q) * 0.8;
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(
            0,
            0,
            cw * (0.5 + q * 0.8),
            ch * (0.5 + q * 1.1),
            0,
            0,
            6.29,
          );
          g.stroke();
          break;
        }
        case "bulb": {
          const on = (Math.floor(t / 140) + p.idx) % 3 !== 0;
          g.globalAlpha = fade * (on ? 1 : 0.25);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.s * 3);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.25, p.c);
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(0, 0, p.s * 3, 0, 6.29);
          g.fill();
          break;
        }
        case "ribbon": {
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          p.trail.push([p.x + Math.sin(t / 70 + p.tw) * 6, p.y]);
          if (p.trail.length > 16) p.trail.shift();
          g.lineWidth = p.s;
          g.lineCap = g.lineJoin = "round";
          g.beginPath();
          p.trail.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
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
   push    the camera moves in on the object showing the number (a board, a sign, a row);
   through the camera moves in through glass, a window or a door, which blurs away;
   lift    the number rises out of the scene, which sinks away behind it;
   carry   the number brings its ring of sparks along, and the dark lifts behind them;
   lookup  the camera looks up from the roofs while the number comes, its sparks falling;
   float   the lantern rises on out of the picture and leaves its number, glowing;
   tear    the label is torn off its sheet and comes to the centre, paper and all;
   shed    the number comes away still glowing, shedding sparks, and the wood goes dark;
   glide   the open letter comes to the centre as the village sinks away;
   flame   the figures leave their candles, each with its flame burning over it;
   follow  the card itself comes to the centre and the stage lights stay on it. */
const ENDING = {
  spellring: "carry",
  flap: "push",
  gift: "lift",
  bauble: "lift",
  globe: "through",
  followspot: "follow",
  rain: "lift",
  spotlight: "push",
  fireworks: "lookup",
  decode: "push",
  sleigh: "lift",
  tree: "push",
  warp: "push",
  snowball: "push",
  star: "lift",
  candles: "flame",
  letter: "push",
  book: "push",
  train: "push",
  puzzle: "push",
  typewriter: "push",
  popup: "through",
  jar: "lift",
  balloons: "lift",
  crane: "through",
  exam: "push",
  snowflake: "push",
  carol: "lift",
  cocoa: "push",
  darts: "lift",
  whack: "push",
  stamp: "tear",
  sand: "push",
  egg: "lift",
  sparkler: "shed",
  polaroid: "push",
  plane: "glide",
  scroll: "push",
  jackbox: "lift",
  ink: "through",
  lantern: "float",
  curtain: "push",
};
// "own": the scene has a reveal of its own for all three steps (scenes/reveals.js).
export const endingFor = (id) => (REVEALS[id] ? "own" : (ENDING[id] ?? "push"));
export const ANIMATIONS = A.map(({ id, name }) => ({ id, name }));
/** How long a scene runs whatever the draw setting; 0 when it follows the setting. */
export const ownDrawMs = (index) => A[index]?.ms ?? 0;
export const colorEffectFor = (id) =>
  REVEALS[id] ? `own:${id}` : (EFFECT[id] ?? "fade");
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
 * text lies in it directly or in spans; other markup (split-flap halves) keeps its own box.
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
export function stopCelebration() {
  celebId++;
  // A stopped celebration leaves its last frame behind: clear it before the next draw.
  celebCanvas
    ?.getContext("2d")
    .clearRect(0, 0, celebCanvas.width, celebCanvas.height);
}
