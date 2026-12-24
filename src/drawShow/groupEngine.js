import { candleHope } from "./candleHope.js";
import { candleWave, carryFlames, waxCard } from "./candleWax.js";
import { cornerOf, floatAway, kindleCard, lanternRelease, lightNumber } from "./lanternLight.js";
import { carryRing, openRingColor } from "./sparkCard.js";
import { lastLight } from "./lastLight.js";
import { fireGlow, sparkPortal } from "./sparkPortal.js";
import { dartSky } from "./dartSky.js";
import { carryFire, finale, lookUp, shellCard } from "./fireworkCard.js";
import { fireworkNight } from "./fireworkNight.js";
import { giftPile, giftWraps } from "./giftPile.js";
import { lanternInk, lanternNight } from "./lanternNight.js";
import { penReady } from "./lanternNumber.js";
import { carryLetter, leaveFlight, planeFlock, unfoldCard } from "./paperMail.js";
import { LETTER, paperFlight } from "./paperFlight.js";
import { scene as baubleGroup } from "./scenes/baubleGroup.js";
import { scene as polaroidGroup } from "./scenes/polaroidGroup.js";
import { REVEALS } from "./scenes/reveals.js";
import { scene as starGroup } from "./scenes/starGroup.js";
import { scene as tonklaTeam } from "./scenes/tonklaTeam.js";
import { leaveWood, shedSparks, sparklerCheer, traceCard } from "./sparkTrace.js";
import { sparkWrite } from "./sparkWrite.js";
import { stampDesk } from "./stampDesk.js";
import { leaveDesk, postmarks, pressCard, tearLabel } from "./stampPress.js";
/* Group draw show: 2–5 winners drawn together, with their own set of animations.
   Each scene is the group version of a single-number animation in engine.js, scaled
   to N numbers. Kept apart from engine.js so the two sets can change on their own.
   Prototyped in mockups/group-draw-animations.html. Styles: groupShow.css (.group-fx). */
const rand = (a, b) => a + Math.random() * (b - a),
  ri = (a, b) => Math.floor(rand(a, b + 1));
const pad = (n) => String(n).padStart(3, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// The layer the running scene draws into, and the run it belongs to.
let fx = null;
let runId = 0;
let maxNumber = 999;

function makeCtx(texts, D) {
  const my = ++runId,
    W = fx.clientWidth,
    H = fx.clientHeight,
    n = texts.length;
  const len = Math.max(3, ...texts.map((t) => t.length));
  // Slots: where each number sits across the stage, left to right.
  const step = Math.min(0.86 / n, 0.3) * W;
  const xs = texts.map((_, i) => W / 2 + (i - (n - 1) / 2) * step);
  const alive = () => my === runId;
  const root = fx;
  const c = {
    W, H, SH: H * 0.76, n, D, texts, len, xs, step, finals: [], alive,
    center: () => c.el("div", "fx-c"),
    rel(e) {
      const a = e.getBoundingClientRect(),
        b = root.getBoundingClientRect();
      return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height };
    },
    nfs: Math.min(H * 0.15, (step * 0.86) / (len * 0.62 + 0.5)),
    // Up to 3 numbers stand in one line; 4 and 5 take two (2 + 2, 3 + 2), as the
    // result row does. cols: the most in a line; line(i): which line i is on;
    // spot(i): its place in that line, k of m.
    cols: n > 3 ? Math.ceil(n / 2) : n,
    rows: n > 3 ? 2 : 1,
    lines: n > 3
      ? [texts.map((_, i) => i).slice(0, Math.ceil(n / 2)), texts.map((_, i) => i).slice(Math.ceil(n / 2))]
      : [texts.map((_, i) => i)],
    line: (i) => (n > 3 && i >= Math.ceil(n / 2) ? 1 : 0),
    spot(i) {
      const L = c.lines[c.line(i)];
      return { k: L.indexOf(i), m: L.length };
    },
    // One row element per line, stacked and centred.
    rowEls(cls, gap = 0) {
      if (c.rows === 1) return [c.el("div", cls, c.center())];
      const col = c.el("div", "glines", c.center());
      col.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:${gap}px`;
      return c.lines.map(() => c.el("div", cls, col));
    },
    fit: (w, p = 0.5) => w / (len * 0.62 + p),
    label: () => pad(ri(1, maxNumber)),
    at(ms, fn) {
      setTimeout(() => alive() && fn(), ms);
    },
    el(tag, cls, parent, html) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      (parent || root).append(e);
      return e;
    },
    num(parent, size, text = "") {
      const e = c.el("span", "num", parent, text);
      e.style.fontSize = size + "px";
      return e;
    },
    // The element whose digits carry over to the result row; look adds a backing
    // (paper, wood…) or an ink colour.
    final(i, e, look = {}) {
      c.finals[i] = { e, look };
    },
    // Lock times: one by one between a and b (as fractions of D), or all at b.
    seq(a, b) {
      return texts.map((_, i) => D * (n > 1 ? a + ((b - a) * i) / (n - 1) : b));
    },
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    // A bare number in the scene, the way engine.js's c.card draws it.
    card(parent, size, text = "") {
      const e = c.el("div", "card bare", parent, text);
      e.style.fontSize = size + "px";
      return e;
    },
    cfit: (w) => w / (len * 0.62 + 0.72),
    canvasIn(parent, w, h) {
      const cv = c.el("canvas", "", parent),
        dpr = devicePixelRatio || 1;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.cssText = `position:absolute;inset:0;width:${w}px;height:${h}px`;
      const g = cv.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cv, g };
    },
    canvas() {
      const cv = c.el("canvas"),
        dpr = devicePixelRatio || 1;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
      const g = cv.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { cv, g };
    },
    loop(fn) {
      return new Promise((res) => {
        const t0 = performance.now();
        let last = t0;
        const st = (now) => {
          const dt = Math.min(50, now - last);
          last = now;
          if (!alive() || fn(now - t0, dt) === false) return res();
          requestAnimationFrame(st);
        };
        requestAnimationFrame(st);
      });
    },
  };
  return c;
}

/* ================= scenes ================= */
const A=[];
// tempo: "one" = numbers appear one by one, "all" = together.
const def=(id,name,desc,tempo,effect,celeb,run)=>A.push({id,name,desc,tempo,effect,celeb,run});

/* ===== G4. Pile of presents (from gift) ===== */
def("gifts","กองของขวัญ","กล่องของขวัญคนละสีผูกโบว์ผ้าซาตินหล่นลงบนพื้นหิมะ สั่นแรงขึ้นเรื่อยๆ จนมีแสงลอดใต้ฝา แล้วฝากระเด็นออกทีละกล่องแบบสุ่มลำดับ หมายเลขลอยขึ้นจากในกล่องพร้อมกระดาษหิมะ","one","own:gift","own:gift",async c=>{
  const {W,H,D,n,texts,rows}=c,s=Math.min(H*(rows>1?.285:.44),W*(rows>1?.2:.26)),wraps=giftWraps(n),locks=c.seq(.44,.82);
  const STEP=W*(rows>1?.27:.3),size=Math.min(c.cfit(STEP*.86),H*(rows>1?.17:.24)),order=shuffle(texts.map((_,i)=>i));
  // Two rows of the same length stand staggered, so the back one shows between the front.
  const shift=rows>1&&n%2===0?STEP*.25:0;
  const pile=giftPile({root:c.el("div","gp-stage"),W,H,D,boxes:texts.map((t,i)=>{const {k,m}=c.spot(i),l=c.line(i);
    return {x:W/2+(k-(m-1)/2)*STEP+(l?shift:-shift),y:H*(rows>1?(l?.955:.53):.89),s,wrap:wraps[i],open:locks[order[i]],rise:s*.64+size*.5,
      card:el=>{const card=c.card(el,size,t);c.final(i,card,{reveal:"gift"});return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;pile.step(t,dt)});
});

/* ===== G5. Candles of hope (from candles) — one broad candle per number, a wick for each figure ===== */
def("candles","เทียนแห่งความหวัง","โบสถ์หินในคืนหิมะตก เทียนเล่มใหญ่สามไส้ตั้งรออยู่ในความมืดบนโต๊ะไม้แต่งกิ่งสน ดาวนอกหน้าต่างส่งแสงลงมาจุดเทียนเล่มแรก แล้วแสงส่งต่อกันไปทีละเล่ม เนื้อเทียนเรืองแสงให้เห็นหมายเลขผู้ได้รับรางวัล จากนั้นเปลวไฟลอยตามหมายเลขมาเรียงกัน","one","wax","candlelight",async c=>{
  const {W,H,D,texts,cols,rows,len}=c,two=rows>1,w=Math.min(H*(two?.36:.44),W*.88/(cols*1.24)),STEP=w*1.24;
  // Four or five stand on two levels, the back row on a step.
  const feet=two?[H*.525,H*.925]:[H*.905],locks=c.seq(.2,.78),tall=two?[.7,.78,.66]:[.94,1.08,.88];
  const candles=texts.map((t,i)=>{const {k,m}=c.spot(i),x=W/2+(k-(m-1)/2)*STEP,foot=feet[c.line(i)],h=w*tall[(k+c.line(i))%3];
    const e=c.el("div","cn-ink",null,t);e.style.cssText=`left:${x}px;top:${foot-w*(two?.3:.38)}px;font-size:${Math.min(.46,.8/(len*.62))*w}px`;
    c.final(i,e,{wax:true});
    return {x,foot,w,h,flame:H*(two?.075:.1),wicks:t.length,lock:locks[i],digits:[e]}});
  // Painting the room counts as part of the show, so a slow machine still ends on time.
  const born=performance.now(),scene=candleHope({root:c.el("div","cn-stage"),W,H,D,candles,shelf:two&&{x:W/2,y:H*.53,w:STEP*cols+w*.1}}),late=performance.now()-born;
  await c.loop((t,dt)=>{if(t+late>D)return false;scene.step(t+late,dt)});
});

/* ===== G9. Fireworks — a shell per number, sent up in turn over a snowy village, each
   bursting into its figures as a firework of its own kind (fireworkNight.js, fireworkDigits.js) ===== */
def("fireworks","พลุฉลอง","คืนหิมะเหนือหมู่บ้านและโบสถ์ พลุยิงขึ้นจากหลังหลังคาทีละลูก แต่ละลูกระเบิดออกมาเป็นหมายเลขผู้ได้รับรางวัลที่ลุกเป็นพลุคนละแบบคนละสี ทั้งดอกเบญจมาศ ดอกโบตั๋น หลิวทอง ปาล์ม ประกายแตกสี่แฉก เกล็ดหิมะ และดาว แสงพลุส่องหิมะบนหลังคาเป็นสี","one","shell","finale",async c=>{
  const {W,H,D,texts,cols,rows,len}=c,pace=Math.min(1,D/5000),em=len*.62+.72;
  const F=Math.min(W*.88/(cols*em+(cols-1)*.45),H*(rows>1?.21:.3)),XS=F*(em+.45),YS=rows>1?[H*.29,H*.6]:[H*.43];
  const locks=c.seq(.2,.7),order=shuffle(texts.map((_,i)=>i));
  const show=fireworkNight({root:c.el("div","fw-stage"),W,H,pace,
    numbers:texts.map((t,i)=>{const {k,m}=c.spot(i);
      return {x:W/2+(k-(m-1)/2)*XS,y:YS[c.line(i)],size:F,at:locks[order[i]],r:Math.min(XS*.62,H*(rows>1?.27:.36)),
        card:el=>{const card=c.card(el,F,t);c.final(i,card);return card}}}),
    // Small ones between, out at the sides and higher up.
    more:[-.03,.05,.12,.23,.35,.46,.57,.68,.78,.85,.9].map((q,i)=>({x:W*(i%2?rand(.91,.97):rand(.03,.09)),y:H*rand(.12,.5),r:H*rand(.11,.16),at:D*q,dim:.6}))});
  await c.loop((t,dt)=>{if(t>D)return false;show.step(t,dt)});
});

/* ===== G11. Sky lanterns — one is let go and rises to the others already up there
   (lanternNight.js) ===== */
// Where the lanterns end: scattered anew every round, none over another, the one that is let
// go larger than the rest. Each number takes the place nearest its card in the result row.
function lanternPlaces({W,H,n,lines}){
  let w=H*[0,0,.4,.37,.3,.27][n],best=null,far=-1,got=0;
  for(let k=0;k<3000&&got<14;k++){
    if(k&&k%250===0&&!got)w*=.95;
    const P=[];
    for(let i=0;i<n;i++){const own=!i,s=own?w*1.2:w*rand(.94,1.04),h=s*1.6;
      P.push({own,w:s,h,x:own?W*rand(.34,.66):rand(W*.05+s/2,W*.95-s/2),y:rand(H*.05+h/2,H*.98-h/2)})}
    let gap=Infinity;
    for(let i=0;i<n;i++)for(let j=0;j<i;j++){const a=P[i],b=P[j];
      gap=Math.min(gap,Math.max(Math.abs(a.x-b.x)/((a.w+b.w)*.5),Math.abs(a.y-b.y)/((a.h+b.h)*.5)))}
    if(gap<1.06)continue;
    got++;
    // Of several, the one with the most air between them, but not spread out to the edges.
    const score=Math.min(gap,1.5)-Math.abs(P.reduce((q,p)=>q+p.x,0)/n/W-.5)*2;
    if(score>far){far=score;best=P}
  }
  // No room at all: side by side, as large as they fit.
  best??=lines.flat().map((_,i)=>({own:!i,w:W*.8/n/1.3,x:W*(.1+.8*(i+.5)/n),y:H*.5}));
  const byY=[...best].sort((a,b)=>a.y-b.y);
  return lines.flatMap(l=>byY.splice(0,l.length).sort((a,b)=>a.x-b.x));
}
def("lanterns","ปล่อยโคมลอย","ยามค่ำสีม่วงชมพูกลางทะเลสาบ มีเมืองบนเนินเขาและศาลาดอกไม้อยู่ริมน้ำ หญิงสาวนั่งในเรือประดับดอกไม้ ปล่อยโคมกระดาษให้เห็นแวบเดียว แล้วกล้องพุ่งตามโคมขึ้นฟ้า ลอยผ่านฝูงโคมนับร้อยดวง ตำแหน่งโคมสุ่มใหม่ทุกรอบ จากนั้นแสงไล่ขึ้นในกระดาษทุกดวงพร้อมกันจนเห็นหมายเลข แล้วโคมลอยจากไป เหลือหมายเลขเรืองแสงบินมาเรียงกัน","all","kindle","lanterns",async c=>{
  const {W,H,D,n,texts}=c,places=lanternPlaces(c),own=places.findIndex(p=>p.own);
  // Only a glimpse of her letting it go, about a second whatever the number of winners. The rest
  // is the flight up through the lanterns, and then every number comes out at once.
  const T=Math.min(D,3500);
  await penReady();
  const night=lanternNight({root:c.el("div","ln-stage"),W,H,D,lift:[-T*.1,T*.12],go:T*.13,pull:[T*.1,T*.32],look:[T*.15,T*.42],arrive:D*.8,show:[D*.79,D*.93],lanterns:texts.map((t,i)=>{const {x,y,w}=places[i];
    return {x,y,w,own:i===own,card:el=>{const card=c.card(el,lanternInk(w,c.len),t);c.final(i,card,{lit:true});return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;night.step(t,dt)});
});

/* The instant camera takes a picture of each number (scenes/polaroidGroup.js). */
def("polaroid","กล้องโพลารอยด์","กล้องโพลารอยด์หุ้มหนังเลื่อนไปถ่ายทีละที่ กดชัตเตอร์ ไฟแฟลชวาบที่ตัวกล้อง รูปเลื่อนออกจากช่องแล้วลอยขึ้นมาเรียงกัน สะบัดเบาๆ จนภาพคริสต์มาสและหมายเลขค่อยๆ ชัดขึ้นทีละใบ","one","own:polaroid","own:polaroid",polaroidGroup);

/* Darts: soft balloons floating over the stage's own background; one dart to a number takes
   aim and flies by itself (dartSky.js). They float somewhere else each round. */
def("darts","ปาลูกดอกใส่ลูกโป่ง","ลูกโป่งลายคริสต์มาสลอยขึ้นมาเต็มฟ้า เนื้อยางยืดหยุ่น หมุนรอบตัวและเอนไปตามลม เชือกพลิ้วตาม ลูกดอกลอยขึ้นมาเรียงกันด้านล่าง แล้วเล็ง ง้างถอยหลัง และพุ่งขึ้นไปเองทีละดอก ลูกโป่งบุ๋มแล้วแตกโพละ แรงลมดันลูกข้างๆ จนโยกเยก แล้วกระดาษที่ซ่อนอยู่ข้างในกางร่มชูชีพสีเดียวกับลูกโป่งลอยลงมา เผยหมายเลขทีละใบ","one","own:darts","own:darts",async c=>{
  const {W,H,D,n,texts}=c,root=c.el("div","br-stage"),two=c.rows>1,STEP=W*(c.cols===2?.36:.27),any=v=>(Math.random()*2-1)*v;
  const size=Math.min(c.cfit(STEP*.86),H*(two?.125:.17));
  // Two lines for 4 and 5, the lower one leaving its middle to the darts; one line goes up
  // and down. Each place shifts a little, by less than the room between two slips.
  const up=Math.random()<.5?0:1,free=Math.max(0,STEP-size*(c.len*.62+.72))*.35;
  const targets=texts.map((_,i)=>{const {k,m}=c.spot(i),line=c.line(i);
    return {x:W/2+(k-(m-1)/2)*(line?W*.5:STEP)+any(Math.min(free,W*.03)),y:H*(two?(line?.6:.17)+any(.015):(i+up)%2?.37:.22)+(two?0:H*any(.03))}});
  const sky=dartSky({root,W,H,D,targets,order:shuffle(texts.map((_,i)=>i)),hits:c.seq(.33,.83),size,more:two?6:7});
  texts.forEach((t,i)=>{const card=c.card(sky.holds[i],size,t);card.classList.add("ink","dk-slip");c.final(i,card,{reveal:"darts"});sky.hang(i,card)});
  await c.loop((t,dt)=>{if(t>D)return false;sky.step(t,dt)});
});

/* Stamp: one label to a number on a sheet of them, printed in turn (stampDesk.js). */
def("stamp","ตรายางปั๊มหมายเลข","โต๊ะไปรษณีย์ของซานต้ามองจากด้านบน ตรายางไม้ด้ามกลึงจุ่มตลับหมึกแล้วกระแทกลงบนแผ่นแสตมป์รอยปรุทีละดวง หมายเลขผู้ได้รับรางวัลขึ้นเป็นหมึกเปียกๆ ทีละเบอร์ ปั๊มครบแล้วตรายางหงายให้เห็นหน้ายาง ปิดท้ายด้วยตราวงกลมสีแดง Approve! ที่มุมขวาล่าง แล้วแสตมป์ฉีกออกจากแผ่นลอยมาเรียงแถว","one","press","postmarks",async c=>{
  const {W,H,D,n,texts}=c;
  const scene=stampDesk({root:c.el("div","sk-stage"),W,H,D,n,cols:c.cols,len:c.len,texts,hits:c.seq(.25,.72),seal:D*.89,
    card:(el,size,i)=>{const card=c.card(el,size,texts[i]);card.classList.add("ink");c.final(i,card);return card}});
  await c.loop((t,dt)=>{if(t>D)return false;scene.step(t,dt)});
});

/* Sparklers: the numbers catch fire one after another, burn together and cool together
   (sparkWrite.js). */
def("sparkler","ตัวเลขไฟเย็น","คืนหิมะตกในป่าสน หมายเลขติดไฟขึ้นมากลางอากาศทีละเบอร์ ไฟลามไปทั้งตัวแล้วลุกเป็นประกายไฟเย็นพร้อมกันทุกเบอร์ ป่าสนสว่างขึ้นรอบๆ แล้วไฟเย็นลงเป็นหมายเลขผู้ได้รับรางวัล","all","trace","sparklers",async c=>{
  const {W,H,D,texts,cols,rows,len}=c,two=rows>1,
    size=Math.min(W*.92/(cols*(len*.62+.28)+(cols-1)*.3),H*(two?.27:.4)),step=size*(len*.62+.58);
  await Promise.race([document.fonts.load(`800 ${size}px Manrope`,texts.join("")),c.wait(200)]);
  if(!c.alive())throw "abort";
  const scene=sparkWrite({root:c.el("div","sw-stage"),W,H,D,cool:D*.8,numbers:texts.map((text,i)=>{
    const {k,m}=c.spot(i),line=c.line(i),from=D*(.05+.38*i/texts.length);
    return {x:W/2+(k-(m-1)/2)*step,y:H*(two?[.34,.7][line]:.5),size,text,from,to:from+Math.min(D*.24,900),
      card:el=>{const card=c.card(el,size,text);card.classList.add("spk-card");c.final(i,card,{sparks:true});return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;scene.step(t,dt)});
});

/* Paper planes, one for every number: they sweep in from different sides, loop, and open
   into letters (paperFlight.js). */
def("plane","เครื่องบินกระดาษ","เครื่องบินกระดาษพุ่งเข้ามาจากนอกจอทีละลำจากคนละทิศ โฉบผ่านใกล้ๆ จนเกล็ดหิมะร่วงจากปีก แล้วบินห่างออกไปบนฟ้า แต่ละลำตีลังกากลางอากาศแล้วร่อนกลับเข้ามา คลี่ออกตามรอยพับทีละพับเป็นจดหมายขอบลายแอร์เมลที่เขียนหมายเลขผู้ได้รับรางวัลไว้","one","mail","planes",async c=>{
  const {W,H,D,n,texts,rows,cols}=c,s=Math.min(H*(rows>1?.33:.42),W*.9/(cols*1.07)/LETTER),go=c.seq(.02,.36);
  const flight=paperFlight({root:c.el("div","pv-stage"),W,H,D,passing:7,letters:texts.map((t,i)=>{const {k,m}=c.spot(i);
    return {x:W/2+(k-(m-1)/2)*s*LETTER*1.07,y:H*(rows>1?[.33,.7][c.line(i)]:.54),s,go:go[i],near:go[i]+.38*D,open:go[i]+.57*D,
      card:el=>{const card=c.card(el,c.cfit(s*LETTER*.84),t);card.classList.add("ink");c.final(i,card,{letter:true})}}})});
  await c.loop((t,dt)=>{flight.step(Math.min(t,D),dt);return t<D});
});

/* ===== G14. Rings of sparks — one portal per number, opening one by one in random order ===== */
def("spellring","วงแหวนประกายไฟ","แสงและสีของเวทีค่อยๆ มอดลงจากขอบจอเข้ามาจนมืดสนิทเหมือนหมดหวัง แล้วจุดประกายไฟเล็กๆ ผุดขึ้นทีละจุดแบบสุ่ม แต่ละจุดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งรอบวงและกระเด็นร่วง แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง","one","portal","glitter",async c=>{
  const {W,H,SH,D,texts,cols,rows,n}=c;
  // Ring size from the grid, with room for the sparks thrown round each one.
  const R=Math.min(W*.86/cols/2.55,SH*(rows>1?.2:.34),H*(rows>1?.17:.3)),XS=Math.min(W*.92/cols,R*2.6);
  const YS=rows>1?[H*.36,H*.74]:[H*.55];
  // The light goes out first, as in the single scene (lastLight.js).
  const DARK=D*.3,dusk=lastLight({root:c.el("div","ll-stage"),W,H,x:W/2,y:H*.55});
  // Random opening order: each ring starts at its own moment and grows for GROW ms, the
  // last one early enough for its number to stand still before the scene is over.
  const GROW=Math.min(900,D*.34),SHOW=Math.min(600,D*.22),order=shuffle(texts.map((_,i)=>i));
  const starts=c.seq(.33,Math.min(.68,1-(GROW*.85+SHOW+80)/D));
  const Rg=texts.map((t,i)=>{const {k,m}=c.spot(i),x=W/2+(k-(m-1)/2)*XS,y=YS[c.line(i)],at=starts[order.indexOf(i)];
    const hole=c.el("i","mr-hole");hole.style.cssText+=`left:${x}px;top:${y}px;width:${2*R}px;height:${2*R}px`;
    const hold=c.el("div","mr-hold");hold.style.cssText+=`left:${x}px;top:${y}px`;
    const card=c.card(hold,c.cfit(R*1.45),t);card.style.opacity=0;card.dataset.ring=R;c.final(i,card);
    c.at(at+GROW*.85,()=>card.animate([{opacity:0,transform:"scale(.55)",filter:"blur(5px) brightness(2)"},{opacity:1,transform:"scale(1.06)",filter:"brightness(1.3)",offset:.6},{opacity:1,transform:"none",filter:"none"}],{duration:SHOW,easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"}));
    return {hole,ring:sparkPortal({x,y,R,at,dur:GROW,density:Math.min(.8,2.6/n)})}});
  // Over the dark insides, so the embers turning in them and the light of the rim show.
  const {g}=c.canvas(),glow=fireGlow();
  await c.loop((t,dt)=>{if(t>D)return false;
    dusk.step(t/DARK);
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";
    Rg.forEach(o=>{o.hole.style.transform=`translate(-50%,-50%) scale(${o.ring.radius(t)/R})`;o.hole.style.opacity=o.ring.dark(t);o.ring.step(g,t,dt)});
    glow.apply(g,R);g.globalCompositeOperation="source-over"});
});

/* A star to each number, no two alike, from all sides of the sky, and each number a
   constellation (scenes/starGroup.js, starDigits.js). All in white. */
def("star","ดาวนำทาง","ท้องฟ้ามืดลง ดาวสีขาวแต่ละดวงบินมาจากคนละทิศทีละดวง รูปทรง หาง และท่าบินไม่ซ้ำกัน มีดาวนำทาง ดาวหาง ผลึกหิมะ ดาวห้าแฉก และดาววงแหวน พอถึงที่ก็สาดลำแสงแล้วปล่อยดาวดวงเล็กลงมา เส้นแสงลากเชื่อมดาวทีละดวงจนเป็นกลุ่มดาวรูปหมายเลขผู้ได้รับรางวัล","one","own:star","own:star",starGroup);

/* Glass baubles, one to a number, each its own colour (scenes/baubleGroup.js) */
def("bauble","ลูกบอลคริสต์มาสแตก","ลูกบอลแก้วลายเกล็ดหิมะคนละสีแขวนแกว่งอยู่บนเชือกสั้นยาวไม่เท่ากัน ร้าวทีละจังหวะจนแสงลอดออกมา แล้วแตกกระจายเป็นเศษแก้วทีละลูกแบบสุ่มลำดับ เหลือจุกทองแกว่งอยู่บนเชือก หมายเลขผู้ได้รับรางวัลลอยออกมาจากข้างใน","one","own:bauble","own:bauble",baubleGroup);

/* The card stunt: a stand full of Tonklas turning their boards (scenes/tonklaTeam.js) */
def("tonklaTeam","ต้นกล้าแปรอักษร","ต้นกล้านับร้อยคนยืนเต็มขั้นอัฒจันทร์ไม้แบบกีฬาสี ต้นกล้าตัวใหญ่ถือธงนำอยู่ข้างหน้า พอให้สัญญาณ ป้ายก็พลิกไล่กันเป็นหน้าต้นกล้ายักษ์ หน้านั้นหัวเราะ แล้วป้ายพลิกเป็นหมายเลขผู้ได้รับรางวัลทีละเบอร์","one","own:tonklaTeam","own:tonklaTeam",tonklaTeam);

/* ================= the result row ================= */
const HANDOFF_MS = 900;
function textRect(e) {
  const r = document.createRange();
  r.selectNodeContents(e);
  const b = r.getBoundingClientRect();
  return b.width && b.height ? b : e.getBoundingClientRect();
}

/**
 * The scene's numbers fly into the result row: each card starts where its number stood in
 * the scene, with that number's look (ink, shadow, the paper behind it), while the scene
 * fades. cards are the .group-card boxes; numbers their .winning-number.
 */
export async function handoffGroup(finals, cards, numbers, host) {
  const own = REVEALS[finals.find((f) => f?.look.reveal)?.look.reveal];
  cards.forEach((card, i) => {
    const f = finals[i],
      e = f && f.e,
      num = numbers[i];
    if (!e || !e.isConnected || !num) {
      card.animate(
        [
          { transform: "scale(.5)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 500, easing: "ease-out" },
      );
      return;
    }
    // Off its candle the number brings the flames along (candleWax.js).
    if (f.look.wax)
      return carryFlames(card, num, [e], host.getBoundingClientRect(), HANDOFF_MS, i * 60);
    const cs = getComputedStyle(e);
    num.style.setProperty("--look-color", f.look.color || cs.color);
    if (cs.textShadow && cs.textShadow !== "none")
      num.style.setProperty("--look-text-shadow", cs.textShadow);
    if (e.fire) carryFire(card, num, e);
    if (f.look.sparks) shedSparks(card, num, HANDOFF_MS + i * 60);
    if (f.look.bg) {
      num.style.setProperty(
        /gradient\(/.test(f.look.bg) ? "--look-bg-image" : "--look-bg-color",
        f.look.bg,
      );
      num.style.setProperty("--look-box-shadow", "0 12px 28px #061f1a4d");
    }
    const from = f.look.box ? e.getBoundingClientRect() : textRect(e),
      to = textRect(num),
      cr = card.getBoundingClientRect();
    card.style.transformOrigin = `${to.left - cr.left + to.width / 2}px ${to.top - cr.top + to.height / 2}px`;
    const s = from.height / to.height,
      dx = from.left + from.width / 2 - (to.left + to.width / 2),
      dy = from.top + from.height / 2 - (to.top + to.height / 2);
    // A painted scene has its own way out (scenes/revealKit.js).
    if (own) {
      e.style.visibility = "hidden";
      own.carry({ card, number: num, finals: [e], scene: host, x: dx, y: dy, kx: s, ky: s, ms: HANDOFF_MS, delay: i * 60, i, n: cards.length });
      return;
    }
    // Written on a letter, it brings the letter along.
    const letter = f.look.letter && e.closest(".pv-letter");
    if (letter) {
      const l = letter.getBoundingClientRect();
      num.style.setProperty("--look-text-shadow", "none");
      carryLetter(
        card,
        num,
        letter,
        {
          left: to.left - cr.left + to.width / 2 + (l.left - from.left - from.width / 2) / s,
          top: to.top - cr.top + to.height / 2 + (l.top - from.top - from.height / 2) / s,
          width: l.width / s,
          height: l.height / s,
        },
        HANDOFF_MS,
        i * 60,
      );
    }
    e.style.visibility = "hidden";
    // Off its lantern the number needs no paper: it glows.
    if (f.look.lit) {
      e.parentNode.style.display = "none";
      lightNumber(card, num, to.left - cr.left + to.width / 2, to.top - cr.top + to.height / 2, HANDOFF_MS, i * 60);
    }
    // Printed on a label, it is torn off the sheet with it.
    if (e.stampLabel) {
      num.style.setProperty("--look-text-shadow", "none");
      tearLabel(card, num, e);
    }
    // A number in a ring of sparks brings it along, still burning, to its card.
    if (e.dataset.ring) {
      const stage = host.getBoundingClientRect(),
        y = to.top + to.height / 2;
      carryRing(card, num, {
        // s takes the card's number down to the scene's size; the ring goes the other way.
        from: Number(e.dataset.ring) / s,
        // Clear of the stage's edges; on two lines the rings also lie flatter, to keep off
        // the numbers above and below.
        maxRy: Math.min(
          (y - stage.top) * 0.92,
          (stage.bottom - y) * 0.92,
          new Set(cards.map((c) => c.offsetTop)).size > 1 ? to.height * 0.66 : Infinity,
        ),
        density: 0.42,
        // Drawn in before the numbers reach full size, so the rings keep apart.
        travel: 480,
      });
    }
    card.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(${s})` },
        { transform: "scale(1.1)", offset: 0.62, easing: "cubic-bezier(.4,0,.3,1)" },
        { transform: "none" },
      ],
      { duration: HANDOFF_MS, delay: i * 60, easing: "cubic-bezier(.3,.1,.3,1)", fill: "backwards" },
    );
  });
  // The rings leave with their numbers, so only the dark is left to lift.
  const rings = finals.some((f) => f?.e.dataset.ring);
  if (rings)
    for (const e of host.querySelectorAll("canvas, .mr-hole"))
      e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
  if (own) own.exit(host, HANDOFF_MS);
  else if (finals.some((f) => f?.look.lit)) floatAway(host, HANDOFF_MS);
  else if (finals.some((f) => f?.look.sparks)) leaveWood(host, HANDOFF_MS);
  else if (host.querySelector(".pv-stage")) leaveFlight(host, HANDOFF_MS);
  else if (host.querySelector(".fw-stage")) lookUp(host, HANDOFF_MS);
  else if (finals.some((f) => f?.look.wax)) {
    host.querySelector(".cn-stage")?.candleRig?.leave(HANDOFF_MS);
    host.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], {
      duration: HANDOFF_MS,
      fill: "forwards",
    });
  }
  else if (host.querySelector(".sk-stage")) leaveDesk(host, HANDOFF_MS);
  else host.animate(
    rings ? [{ opacity: 1 }, { opacity: 0 }] : [
      { opacity: 1, filter: "none", transform: "none" },
      { opacity: 0, filter: "blur(8px)", transform: "scale(1.05)" },
    ],
    { duration: HANDOFF_MS * 0.7, easing: "ease-in", fill: "forwards" },
  );
  await sleep(HANDOFF_MS + cards.length * 60);
}

/* ================= colour step: each card takes its own band colour ================= */
let colorId = 0;
async function colorizeOne(card, number, band, ink, kind, i, cards) {
  const my = colorId;
  const text = number.textContent;
  // The colour layers match the number's box, as in useDrawShow's colour step.
  const ncs = getComputedStyle(number);
  card.style.fontSize = ncs.fontSize;
  card.style.borderRadius = ncs.borderRadius;
  card.style.setProperty("--card-pad", ncs.padding);
  card.style.setProperty("--band", band);
  card.style.setProperty("--band-ink", ink);
  const add = (e) => {
    if (my === colorId) card.append(e);
    return e;
  };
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
  const sparks = (k, col) => {
    for (let i = 0; i < k; i++) {
      const s = cx("spk");
      s.style.background = col;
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
        { duration: rand(450, 700), easing: "ease-out", fill: "forwards" },
      );
    }
  };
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
  if (kind.startsWith("own:")) {
    await REVEALS[kind.slice(4)].color({ card, number, layer: layer(), band, i, n: cards.length, cards });
    return;
  }
  switch (kind) {
    case "kindle":
      await kindleCard(card, number, layer(), band);
      break;
    case "shell":
      await shellCard(card, number, layer(), band);
      break;
    case "mail":
      await unfoldCard(card, number, layer(), band);
      break;
    case "wax":
      await waxCard(card, number, layer(), band);
      break;
    case "trace":
      await traceCard(card, number, layer(), band);
      break;
    case "press":
      await pressCard(card, number, layer(), band);
      break;
    case "portal":
      await openRingColor(card, number, layer(), band);
      break;
    case "scan": {
      const l = layer(),
        ln = cx("scanline");
      l.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 650, easing: "linear", fill: "forwards" });
      await ln.animate([{ top: "0%" }, { top: "100%", opacity: 1 }, { top: "100%", opacity: 0 }], { duration: 780, easing: "linear", fill: "forwards" }).finished;
      break;
    }
    case "ripple": {
      const l = layer();
      for (let i = 0; i < 3; i++)
        cx("cring").animate(
          [
            { transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(1.5)", opacity: 0 },
          ],
          { duration: 700, delay: i * 150, fill: "both", easing: "ease-out" },
        );
      await l.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(80% at 50% 50%)" }], { duration: 750, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished;
      break;
    }
    case "flip": {
      await card.animate([{ transform: "perspective(600px) rotateY(0)" }, { transform: "perspective(600px) rotateY(90deg)" }], { duration: 200, easing: "ease-in" }).finished;
      layer();
      await card.animate(
        [{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "perspective(600px) rotateY(12deg)", offset: 0.7 }, { transform: "none" }],
        { duration: 380, easing: "ease-out" },
      ).finished;
      break;
    }
    case "stamp": {
      const st = cx("cstamp", "<i>✦</i>");
      const a = st.animate(
        [
          { transform: "translate(-50%,-170%) scale(2)", opacity: 0 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.45 },
          { transform: "translate(-50%,-50%) scale(.95)", opacity: 1, offset: 0.55 },
          { transform: "translate(-50%,-150%) scale(1.3)", opacity: 0 },
        ],
        { duration: 850, easing: "ease-out", fill: "forwards" },
      );
      setTimeout(() => {
        const l = layer();
        l.style.zIndex = 0;
        card.animate([{ transform: "translate(.02em,.03em)" }, { transform: "translate(-.02em,0)" }, { transform: "none" }], { duration: 180 });
        sparks(8, "#fff6dd");
      }, 390);
      await a.finished;
      break;
    }
    case "burst": {
      const l = layer(),
        x = rand(30, 70),
        y = rand(30, 60);
      sparks(12, "#ffffff");
      await l.animate([{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(110% at ${x}% ${y}%)` }], { duration: 560, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }).finished;
      break;
    }
    case "shutter": {
      // The colour rolls down like a blind, with a small bump as it lands.
      const l = layer();
      await l.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 -2% 0)", offset: 0.85 }, { clipPath: "inset(0 0 0 0)" }], { duration: 650, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }).finished;
      card.animate([{ transform: "translateY(.03em)" }, { transform: "none" }], { duration: 160 });
      break;
    }
    case "sparkle": {
      // A star runs along the card and leaves the colour behind it.
      const l = layer(),
        st = cx("cstar", "✦");
      l.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 800, easing: "ease-in-out", fill: "forwards" });
      const iv = setInterval(() => {
        const sp = cx("spk");
        sp.style.left = getComputedStyle(st).left;
        sp.style.top = rand(20, 80) + "%";
        sp.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(-50%,${rand(20, 60)}%) scale(.2)` }], { duration: 480, fill: "forwards" });
      }, 45);
      await st.animate(
        [
          { left: "-5%", transform: "translate(-50%,-50%) rotate(0)" },
          { left: "105%", transform: "translate(-50%,-50%) rotate(360deg)" },
        ],
        { duration: 800, easing: "ease-in-out", fill: "forwards" },
      ).finished;
      clearInterval(iv);
      await st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }).finished;
      break;
    }
    case "drip": {
      // The colour runs down from the top edge in uneven drips.
      const l = layer(),
        k = 16,
        d = Array.from({ length: k + 1 }, () => rand(0, 0.5));
      await run(780, (p) => {
        const q = p * p,
          pts = [];
        for (let j = k; j >= 0; j--) pts.push(`${(j / k) * 100}% ${Math.min(1, Math.max(0, q * 1.55 - d[j])) * 100}%`);
        l.style.clipPath = `polygon(0 0,100% 0,${pts.join(",")})`;
      });
      l.style.clipPath = "none";
      break;
    }
    case "split": {
      // Two doors of colour slide in from the sides and meet in the middle.
      const a = layer(),
        b = layer();
      a.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 50% 0 0)" }], { duration: 520, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" });
      await b.animate([{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 50%)" }], { duration: 520, easing: "cubic-bezier(.6,0,.3,1)", fill: "forwards" }).finished;
      // Let go of the left door's half-way clip (a forwards fill outranks inline
      // styles) before the right door goes, or the card is left half coloured.
      a.getAnimations().forEach((x) => x.cancel());
      b.remove();
      card.animate([{ transform: "scale(1.04)" }, { transform: "none" }], { duration: 220, easing: "ease-out" });
      break;
    }
    case "pop": {
      // The colour pops in from the middle, the card bounces, a few sparks fly.
      const l = layer();
      sparks(10, "#fff6dd");
      card.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)", offset: 0.4 }, { transform: "scale(.97)", offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
      await l.animate([{ clipPath: "inset(50% 50% round .2em)" }, { clipPath: "inset(0 0 round .2em)" }], { duration: 360, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "forwards" }).finished;
      break;
    }
    case "lightup": {
      // A warm glow swells behind the number, then the colour fades up through it.
      const l = layer();
      card.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.8) drop-shadow(0 0 .2em #ffe7a8)", offset: 0.45 }, { filter: "none" }], { duration: 800, easing: "ease-in-out" });
      await l.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 800, easing: "ease-out", fill: "forwards" }).finished;
      break;
    }
    default: {
      // fade
      const l = layer();
      await l.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "none" }], { duration: 750, easing: "ease-out", fill: "forwards" }).finished;
    }
  }
}
// The colour effects a round may use, in turn. Each pass through the list starts one
// further along, so with the tempo flipping every round each effect comes up both
// together and one by one.
// Scenes whose own colour effect always ends them (the ring of sparks opening
// onto the card, the wax running down it).
const SCENE_COLOR = ["portal", "kindle", "wax", "mail", "shell", "press", "trace"];
const COLOR_EFFECTS = ["burst", "shutter", "sparkle", "ripple", "drip", "split", "stamp", "pop", "scan", "lightup"];
/** The colour step for the n-th round: its effect, and whether the cards form
    all at once or one after another. */
export const groupColorPlanFor = (round, index) => ({
  kind: SCENE_COLOR.includes(A[index]?.effect) || A[index]?.effect.startsWith("own:") ? A[index].effect : COLOR_EFFECTS[(round + Math.floor(round / COLOR_EFFECTS.length)) % COLOR_EFFECTS.length],
  // These always go all at once.
  together: ["kindle", "wax", "mail", "trace"].includes(A[index]?.effect) ? true : round % 2 === 0,
});
/** Forms each card in its own band colour: all at the same moment, or one by one
    from the left, each starting as the one before is nearly done. */
export async function colorizeGroup(cards, numbers, bands, { kind, together }) {
  const my = ++colorId;
  // The rings take longer than the other effects, so they follow closer on each other.
  const spread = kind === "portal" ? 700 : 1500;
  // The flames under the lanterns are lit in quick succession.
  const gap = kind.startsWith("own:") ? (REVEALS[kind.slice(4)].gap ?? 0) : kind === "kindle" || kind === "wax" || kind === "trace" ? 80 : together || cards.length < 2 ? 0 : Math.min(450, spread / (cards.length - 1));
  await Promise.all(
    cards.map((card, i) =>
      sleep(i * gap).then(() =>
        my === colorId
          ? colorizeOne(card, numbers[i], bands[i].hex, bands[i].ink, kind, i, cards)
          : undefined,
      ),
    ),
  );
}

/* ================= celebration (≤ 2 s), from every card ================= */
let celebId = 0;
let celebCanvas = null;
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    m = (v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}
export function celebrateGroup(cf, cards, bands, kind) {
  const my = ++celebId,
    R = cf.getBoundingClientRect(),
    dpr = devicePixelRatio || 1,
    W = R.width,
    H = R.height,
    g = cf.getContext("2d");
  celebCanvas = cf;
  cf.width = W * dpr;
  cf.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const gold = "#f1d79a",
    cream = "#fff6dd",
    P = [];
  const own = { lanterns: lanternRelease, candlelight: candleWave, planes: planeFlock, sparklers: sparklerCheer, finale, postmarks }[kind] ?? (kind.startsWith("own:") && REVEALS[kind.slice(4)].cheer);
  if (own)
    return own({
      g,
      W,
      H,
      cards: cards.map((card) => {
        const r = card.getBoundingClientRect();
        return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, w: r.width, h: r.height, r: cornerOf(card) };
      }),
      bands,
      alive: () => my === celebId,
      ms: 2000,
    });
  const add = (o) => P.push({ vx: 0, vy: 0, g: 0, drag: 1, t0: 0, life: 1400, rot: 0, vr: 0, s: 6, shape: "rect", tw: rand(0, 6), ...o });
  cards.forEach((card, i) => {
    const r = card.getBoundingClientRect(),
      cx = r.left - R.left + r.width / 2,
      cy = r.top - R.top + r.height / 2,
      band = bands[i],
      bl = shade(band, 0.45);
    const edge = () => {
      const s = ri(0, 3);
      return s < 2
        ? { x: cx + rand(-0.5, 0.5) * r.width, y: cy + (s ? 0.5 : -0.5) * r.height }
        : { x: cx + (s === 2 ? -0.5 : 0.5) * r.width, y: cy + rand(-0.5, 0.5) * r.height };
    };
    const k = Math.round(150 / cards.length);
    for (let j = 0; j < k; j++) {
      const e = edge(),
        a = Math.atan2(e.y - cy, e.x - cx) + rand(-0.5, 0.5);
      switch (kind) {
        case "snow": {
          const s = rand(2, 7);
          add({ ...e, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 0.94, g: 0.035, s: rand(5, 11), vr: rand(-0.05, 0.05), c: j % 5 ? "#ffffff" : bl, shape: "flake", life: rand(1300, 1900) });
          break;
        }
        case "stars": {
          const s = rand(3, 8);
          add({ ...e, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, drag: 0.93, g: 0.02, s: rand(5, 9), vr: 0.1, c: j % 2 ? gold : cream, shape: "star", life: rand(1200, 1700) });
          break;
        }
        case "notes": {
          if (j % 5) break;
          add({ ...e, vx: rand(-1, 1), vy: rand(-3, -1.4), drag: 0.995, s: rand(16, 28), c: [gold, cream, bl][j % 3], shape: "note", ch: "♪♫♬♩"[j % 4], life: rand(1400, 1900), t0: rand(0, 500) });
          break;
        }
        case "glitter": {
          const s = rand(0.6, 3.5);
          add({ ...e, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 0.96, g: 0.01, s: rand(1.2, 3), c: [gold, "#fff", bl, cream][j % 4], shape: "spark", life: rand(1000, 1900), t0: rand(0, 350) });
          break;
        }
        case "streamers": {
          const left = j % 2 === 0,
            ang = left ? rand(-1.35, -0.75) : rand(-2.4, -1.8),
            s = rand(10, 17);
          add({ x: left ? 0 : W, y: H, vx: Math.cos(ang) * s, vy: Math.sin(ang) * s, g: 0.3, drag: 0.98, s: rand(5, 9), rot: rand(0, 6), vr: rand(-0.3, 0.3), c: [band, gold, "#3f9a72", cream, bl][j % 5], life: 1900, t0: rand(0, 300) });
          break;
        }
        default: {
          // confetti
          const ang = rand(-Math.PI * 0.9, -Math.PI * 0.1),
            s = rand(5, 12);
          add({ x: cx, y: cy, vx: Math.cos(ang) * s, vy: Math.sin(ang) * s - 2, g: 0.3, drag: 0.985, s: rand(6, 10), rot: rand(0, 6), vr: rand(-0.3, 0.3), c: [gold, cream, band, bl, "#3f9a72"][j % 5], life: rand(1400, 1900) });
        }
      }
    }
  });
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
    if (t >= 2000) return;
    for (const p of P) {
      const age = t - p.t0;
      if (age < 0 || age > p.life) continue;
      p.vx *= Math.pow(p.drag, k);
      p.vy *= Math.pow(p.drag, k);
      p.vy += p.g * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      const fade = clamp(Math.min(age / 120, (p.life - age) / 350), 0, 1);
      g.save();
      g.globalAlpha = fade;
      g.globalCompositeOperation = p.shape === "spark" ? "lighter" : "source-over";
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
        case "spark":
          g.globalAlpha = fade * (0.45 + 0.55 * Math.abs(Math.sin(t / 90 + p.tw)));
          g.beginPath();
          g.arc(0, 0, p.s, 0, 6.29);
          g.fill();
          g.fillRect(-p.s * 2.2, -0.5, p.s * 4.4, 1);
          g.fillRect(-0.5, -p.s * 2.2, 1, p.s * 4.4);
          break;
        case "note":
          g.rotate(Math.sin(t / 250 + p.tw) * 0.3);
          g.font = `700 ${p.s}px Manrope,serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(p.ch, 0, 0);
          break;
      }
      g.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ================= running a show ================= */
export const GROUP_ANIMATIONS = A.map(({ id, name, tempo }) => ({ id, name, tempo }));

export const groupCelebrationFor = (index) => A[index]?.celeb ?? "confetti";
export const supportsGroupShow = () =>
  typeof Element !== "undefined" &&
  typeof Element.prototype.animate === "function" &&
  typeof HTMLCanvasElement !== "undefined" &&
  typeof requestAnimationFrame === "function";

/**
 * Plays one group animation inside host and resolves, after at most durationMs (plus a
 * moment for the last frame), with where each number ended in the scene: finals[i] is
 * { e, look } for texts[i], for handoffGroup.
 */
export async function playGroupDraw(host, { index, texts, durationMs, maxNumber: max }) {
  host.getAnimations().forEach((a) => a.cancel());
  fx = document.createElement("div");
  fx.className = "fx-run";
  host.replaceChildren(fx);
  maxNumber = Math.max(1, max);
  const c = makeCtx(texts, durationMs);
  const my = runId;
  await Promise.race([
    Promise.resolve()
      .then(() => A[index].run(c))
      .catch((e) => {
        if (e !== "abort") console.error(e);
      }),
    sleep(durationMs + 300),
  ]);
  if (my === runId) runId++;
  return c.finals;
}
/** Stops a running scene, colour step and celebration. */
export function stopGroup() {
  runId++;
  colorId++;
  celebId++;
  celebCanvas?.getContext("2d").clearRect(0, 0, celebCanvas.width, celebCanvas.height);
}
