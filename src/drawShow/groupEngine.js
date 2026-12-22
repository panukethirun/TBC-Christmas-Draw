import { candleHope } from "./candleHope.js";
import { candleWave, carryFlames, waxCard } from "./candleWax.js";
import { cornerOf, floatAway, kindleCard, lanternRelease, lightNumber } from "./lanternLight.js";
import { carryRing, openRingColor } from "./sparkCard.js";
import { fireGlow, sparkPortal } from "./sparkPortal.js";
import { balloonRange } from "./balloonRange.js";
import { dartSky } from "./dartSky.js";
import { finale, lookUp, shellCard } from "./fireworkCard.js";
import { fireworkNight } from "./fireworkNight.js";
import { giftPile, giftWraps } from "./giftPile.js";
import { foamPuff, glassWash } from "./glassWash.js";
import { greensToss, searCard, smokeAway } from "./grillSear.js";
import { lanternInk, lanternNight } from "./lanternNight.js";
import { porkGrill, sliceWidth } from "./porkGrill.js";
import { carryLetter, leaveVillage, planeFlock, unfoldCard } from "./paperMail.js";
import { LETTER, paperVillage } from "./paperVillage.js";
import { scene as polaroidGroup } from "./scenes/polaroidGroup.js";
import { REVEALS } from "./scenes/reveals.js";
import { scene as sleighGroup } from "./scenes/sleighGroup.js";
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
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

/* ===== G9. Fireworks — a shell per number, sent up in turn over a snowy village; the sparks
   of each come back together as its figures (fireworkNight.js) ===== */
def("fireworks","พลุฉลอง","คืนหิมะเหนือหมู่บ้านและโบสถ์ พลุยิงขึ้นจากหลังหลังคาทีละลูก ระเบิดคนละทรงคนละสี ทั้งดอกเบญจมาศ หลิวทอง ปาล์ม วงแหวน เกล็ดหิมะ และดาว แสงพลุส่องหิมะบนหลังคาเป็นสี แล้วประกายไฟของแต่ละลูกย้อนกลับมารวมกันเป็นหมายเลขผู้ได้รับรางวัล","one","shell","finale",async c=>{
  const {W,H,D,texts,cols,rows,len}=c,pace=D/4000,em=len*.62+.72;
  const F=Math.min(W*.84/(cols*em+(cols-1)*.45),H*(rows>1?.17:.24)),XS=F*(em+.45),YS=rows>1?[H*.29,H*.6]:[H*.43];
  const locks=c.seq(.2,.7),order=shuffle(texts.map((_,i)=>i));
  const show=fireworkNight({root:c.el("div","fw-stage"),W,H,pace,
    numbers:texts.map((t,i)=>{const {k,m}=c.spot(i);
      return {x:W/2+(k-(m-1)/2)*XS,y:YS[c.line(i)],size:F,at:locks[order[i]],r:Math.min(XS*.62,H*(rows>1?.27:.36)),
        card:el=>{const card=c.card(el,F,t);c.final(i,card);return card}}}),
    // Small ones between, out at the sides and higher up.
    more:[-.03,.06,.15,.3,.46,.62,.8].map((q,i)=>({x:W*(i%2?rand(.86,.95):rand(.05,.14)),y:H*rand(.14,.5),r:H*rand(.13,.19),at:D*q,dim:.65}))});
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
def("lanterns","ปล่อยโคมลอย","คืนสีครามเหนือทะเลสาบ เด็กผู้หญิงผมยาวสวมมงกุฎดอกไม้ยืนอยู่บนเรือลำเล็ก ปล่อยโคมดวงเด่นลอยขึ้นช้าๆ จนพ้นทะเลสาบและยอดไม้ ไปหาโคมดวงอื่นที่ลอยรออยู่บนฟ้า ตำแหน่งโคมสุ่มใหม่ทุกรอบ แล้วทุกดวงหมุนเร็วๆ พร้อมกันให้เห็นหมายเลข จากนั้นโคมลอยจากไป เหลือหมายเลขเรืองแสงบินมาเรียงกัน","all","kindle","lanterns",async c=>{
  const {W,H,D,n,texts}=c,places=lanternPlaces(c),own=places.findIndex(p=>p.own);
  // A long climb, then every number comes round quickly at the same moment.
  const night=lanternNight({root:c.el("div","ln-stage"),W,H,D,look:[D*.08,D*.76],lanterns:texts.map((t,i)=>{const {x,y,w}=places[i];
    return {x,y,w,turn:D*.78,lock:D*.89,...(i===own?{go:D*.08,arrive:D*.82}:{}),
      card:el=>{const card=c.card(el,lanternInk(w,c.len),t);c.final(i,card,{lit:true});return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;night.step(t,dt)});
});

/* The painted scenes of scenes/: Santa's sleigh drops a parcel for each number, and the
   instant camera takes a picture of each. */
def("sleigh","เลื่อนซานต้า","เลื่อนซานต้าสีงาช้างขอบทองเทียมกวางเรนเดียร์สองตัว ลากธงผ้าลินินที่มีตัวเลขสลับไปมาบินผ่าน โยนกล่องของขวัญลงมาก่อนบางกล่องแบบสุ่ม แล้วบินกลับมาไกลๆ หย่อนกล่องที่เหลือลงมาจนครบ กล่องหมุนลงมาถึงที่แล้วฝาเปิดออก หมายเลขพุ่งขึ้นมาพร้อมละอองหิมะทีละเบอร์","one","own:sleigh","own:sleigh",sleighGroup);
def("polaroid","กล้องโพลารอยด์","กล้องโพลารอยด์หุ้มหนังเลื่อนไปถ่ายทีละที่ กดชัตเตอร์ ไฟแฟลชวาบที่ตัวกล้อง รูปเลื่อนออกจากช่องแล้วลอยขึ้นมาเรียงกัน สะบัดเบาๆ จนภาพคริสต์มาสและหมายเลขค่อยๆ ชัดขึ้นทีละใบ","one","develop","confetti",polaroidGroup);

/* Darts: balloons floating over the stage's own background; one thrower, seen from behind,
   pops the ones that hold a number (dartSky.js). They float somewhere else each round. */
def("darts","ปาลูกดอกใส่ลูกโป่ง","ลูกโป่งสีสดลอยโปร่งๆ อยู่บนฟ้าบนพื้นหลังเดิมของเวที คนใส่หมวกไหมพรมปาลูกดอกขึ้นไปทีละดอก ลูกที่โดนปาลอยอยู่คนละที่ทุกรอบ ลูกโป่งแตกโพละ แล้วกระดาษที่ซ่อนอยู่ข้างในกางร่มชูชีพสีเดียวกับลูกโป่งลอยลงมา เผยหมายเลขทีละใบ","one","burst","confetti",async c=>{
  const {W,H,D,n,texts}=c,root=c.el("div","br-stage"),two=c.rows>1,STEP=W*(c.cols===2?.36:.27),any=v=>(Math.random()*2-1)*v;
  const size=Math.min(c.cfit(STEP*.86),H*(two?.125:.17));
  // Two lines for 4 and 5, the lower one leaving its middle to the thrower; one line goes up
  // and down. Each place shifts a little, by less than the room between two slips.
  const up=Math.random()<.5?0:1,free=Math.max(0,STEP-size*(c.len*.62+.72))*.35;
  const targets=texts.map((_,i)=>{const {k,m}=c.spot(i),line=c.line(i);
    return {x:W/2+(k-(m-1)/2)*(line?W*.5:STEP)+any(Math.min(free,W*.03)),y:H*(two?(line?.6:.17)+any(.015):(i+up)%2?.37:.22)+(two?0:H*any(.03))}});
  const sky=dartSky({root,W,H,D,targets,order:shuffle(texts.map((_,i)=>i)),hits:c.seq(.27,.83),size,more:two?6:7});
  texts.forEach((t,i)=>{const card=c.card(sky.holds[i],size,t);card.classList.add("ink","dk-slip");c.final(i,card,{bg:"#f6efdc"});sky.hang(i,card)});
  await c.loop((t,dt)=>{if(t>D)return false;sky.step(t,dt)});
});

/* Stamp: one label to a number on a sheet of them, printed in turn (stampDesk.js). */
def("stamp","ตรายางปั๊มหมายเลข","โต๊ะไปรษณีย์ของซานต้ามองจากด้านบน ตรายางไม้ด้ามกลึงจุ่มตลับหมึกแล้วกระแทกลงบนแผ่นแสตมป์รอยปรุทีละดวง หมายเลขผู้ได้รับรางวัลขึ้นเป็นหมึกเปียกๆ ทีละเบอร์ ปั๊มครบแล้วตรายางหงายให้เห็นหน้ายาง ปิดท้ายด้วยตราวงกลมสีแดง Approve! ที่มุมขวาล่าง แล้วแสตมป์ฉีกออกจากแผ่นลอยมาเรียงแถว","one","press","postmarks",async c=>{
  const {W,H,D,n,texts}=c;
  const scene=stampDesk({root:c.el("div","sk-stage"),W,H,D,n,cols:c.cols,len:c.len,texts,hits:c.seq(.25,.72),seal:D*.89,
    card:(el,size,i)=>{const card=c.card(el,size,texts[i]);card.classList.add("ink");c.final(i,card);return card}});
  await c.loop((t,dt)=>{if(t>D)return false;scene.step(t,dt)});
});

// Bright party colours, none of them the wristband orange or yellow.
const BL_BRIGHT=["#ff3d6e","#2f9bff","#22c55e","#a855f7","#ff6ec7","#06c3d8","#e8304a","#5b6cff","#14b88a","#f472d0","#38bdf8","#c026d3"];

/* Shooting range: printed balloons float over the whole stage; a long wooden rifle
   picks off the ones that hold a number, in a random order (balloonRange.js). */
def("gallery","ยิงลูกโป่ง","ลูกโป่งมันวาวพิมพ์ลายคริสต์มาสลอยขึ้นมาเต็มจอ ปืนยาวเล็งแล้วยิงทีละลูก ลูกโป่งที่ถูกยิงแตกโพละ เศษยางและกระดาษหิมะปลิวกระจาย แล้วหมายเลขผู้ได้รับรางวัลเด้งออกมาแทนที่ทีละลูก","one","pop","confetti",async c=>{
  const {W,H,D,n,texts}=c,root=c.el("div","br-stage"),STEP=Math.min(.23,.82/n)*W,up=Math.random()<.5?0:1;
  // Spread across the stage, one high, one low, never quite the same twice.
  const X=texts.map((_,i)=>W/2+(i-(n-1)/2)*STEP+rand(-.012,.012)*W),Y=texts.map((_,i)=>H*((i+up)%2?rand(.55,.6):rand(.36,.41)));
  const size=Math.min(c.cfit(STEP*(n>3?1.12:.98)),H*.2),order=shuffle(texts.map((_,i)=>i)),hits=c.seq(.3,.86),cards=[];
  const range=balloonRange({root,W,H,D,targets:texts.map((_,i)=>({x:X[i],y:Y[i],r:H*(n>3?.115:.13),clear:size*(c.len*.31+.1)})),
    plan:f=>order.map((i,k)=>({balloon:f.targets[i],hit:hits[k],onPop:()=>cards[i].animate([{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.12)",offset:.6},{opacity:1,transform:"none"}],{duration:Math.max(260,D*.11),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"})}))});
  texts.forEach((t,i)=>{const h=c.el("div","br-hold",root);h.style.left=X[i]+"px";h.style.top=Y[i]+"px";
    const card=c.card(h,size,t);card.style.opacity=0;c.final(i,card);cards.push(card)});
  await c.loop((t,dt)=>{if(t>D)return false;range.step(t,dt)});
});

/* Window cleaning: the numbers are already on a grimy, fogged window pane. A pressure
   washer strips the dirt, a foam gun covers the glass in foam (both in glassWash.js), then
   one big cloth wipes the whole glass in long diagonal strokes, back and forth from one corner to the
   opposite one, so the numbers come out bit by bit wherever it passes. Then a shine runs
   across the clean pane. */
const CLOTH=`<svg viewBox="0 0 120 64"><path d="M7 9 Q30 5 58 8 Q90 4 115 8 Q118 9 117 14 Q114 34 118 56 Q118 61 113 61 Q84 58 60 62 Q30 59 8 62 Q3 62 4 57 Q7 34 3 14 Q3 9 7 9Z" fill="#256a9f"/><path d="M6 5 Q32 1 60 4 Q90 0 113 4 Q117 5 116 10 Q113 30 116 51 Q116 55 112 55 Q86 52 60 56 Q32 53 9 56 Q5 56 5 52 Q8 30 3 10 Q3 6 6 5Z" fill="#4a9cd8"/><path d="M116 10 Q113 30 116 51 Q116 55 112 55 Q86 52 60 56 Q46 54.6 34 54.6 Q74 44 92 3 Q104 2.6 113 4 Q117 5 116 10Z" fill="#2f7fbd" opacity=".45"/><path d="M12 45 Q30 34 40 10M50 50 Q62 34 78 9M84 48 Q98 38 106 18" fill="none" stroke="#2a73ac" stroke-width="2.2" stroke-linecap="round" opacity=".5"/><path d="M16 46 Q34 36 45 11M54 51 Q67 36 83 10" fill="none" stroke="#a9d6f3" stroke-width="1.8" stroke-linecap="round" opacity=".6"/><path d="M9 9 Q34 5 60 8 Q88 4 111 8 Q109 30 111 50 Q86 47.5 60 51 Q32 48 10 51 Q12.5 30 9 9Z" fill="none" stroke="#d8eefb" stroke-width="1" stroke-dasharray="3 2.6" opacity=".75"/></svg>`;
// A heap of foam along an edge: uneven bubbles, all the shaded rims under all the white.
const SUDS=(()=>{const b=Array.from({length:34},(_,k)=>({x:4+k*3.4+rand(-1.5,1.5),y:rand(6,14),r:rand(2.5,8)}));
  return `<svg viewBox="0 0 120 20">${b.map(o=>`<circle cx="${o.x}" cy="${o.y+.9}" r="${o.r}" fill="#cfe1e8"/>`).join("")}${b.map(o=>`<circle cx="${o.x}" cy="${o.y}" r="${o.r-.5}" fill="#fbfdfe"/>`).join("")}${b.filter((_,k)=>k%3===0).map(o=>`<circle cx="${o.x}" cy="${o.y}" r="${o.r*.3}" fill="none" stroke="#c3dae3" stroke-width=".5"/>`).join("")}</svg>`})();
const HOLLY=`<svg viewBox="0 0 60 40"><path d="M30 22 C22 14 10 16 4 24 C10 24 12 28 10 32 C18 32 26 30 30 22Z" fill="#2f7a4f"/><path d="M30 22 C38 14 50 16 56 24 C50 24 48 28 50 32 C42 32 34 30 30 22Z" fill="#256644"/><circle cx="27" cy="20" r="4" fill="#d2333a"/><circle cx="33" cy="19" r="3.6" fill="#e04048"/><circle cx="30" cy="25" r="3.6" fill="#c42a31"/></svg>`;
def("window","เช็ดกระจก","ทั้งจอเป็นกระจกหน้าต่างที่เลอะฝุ่นและคราบทึบจนแทบมองไม่เห็นหมายเลขที่อยู่บนกระจก เครื่องฉีดน้ำแรงดันสูงลากสายยางเข้ามา ฉีดน้ำเป็นพัดกวาดคราบหลุดเป็นแถบไปกลับทั้งบาน ถังฉีดโฟมสแตนเลสเข้ามาแทน พ่นโฟมขาวหนาจนเต็มบาน แล้วผ้าผืนใหญ่ผืนเดียวปาดทแยงไปมาจนทั่ว หมายเลขค่อยๆ โผล่ตามรอยที่ผ้าปาดผ่าน ประกายวิ้งขึ้นเมื่อเห็นครบทั้งตัว สุดท้ายแสงเงาวับวิ่งผ่านกระจกทั้งบาน","one","polish","glitter",async c=>{
  const {W,H,D,texts,cols,rows}=c;
  // The whole stage is the glass. In em: each number has a cell on it, laid out round
  // the stage's centre line, where the result row also sits.
  const CW=6.4,CH=3.8,G=.6;
  const u=Math.min(W*.8/(cols*CW+(cols-1)*G),H*.6/(rows*CH+(rows-1)*G)),PW=W/u,PH=H/u;
  const wrap=c.el("div","wn full");wrap.style.fontSize=u+"px";
  const pane=c.el("div","wn-pane",wrap);
  c.el("div","wn-holly",wrap,HOLLY);
  const blockH=rows*CH+(rows-1)*G,top=PH*.55-blockH/2;
  const cell=i=>{const {k,m}=c.spot(i),r=c.line(i),lineW=m*CW+(m-1)*G;return {x:(PW-lineW)/2+k*(CW+G)+CW/2,y:top+r*(CH+G)+CH/2}};
  const P=texts.map((t,i)=>{const p=cell(i),h=c.el("div","wn-num",pane);h.style.cssText=`left:${p.x}em;top:${p.y}em`;
    const card=c.card(h,c.cfit(u*CW*.92),t);c.final(i,card);return {...p,card}});
  // The grime: a thick coat of grey dust over the whole pane, with darker smears,
  // dried drip streaks, old wipe marks and specks, so the numbers barely show.
  const pw=W,ph=H,{cv,g}=c.canvasIn(pane,pw,ph);cv.classList.add("wn-fog");
  const base=g.createLinearGradient(0,0,0,ph);base.addColorStop(0,"rgba(186,190,180,.95)");base.addColorStop(1,"rgba(160,158,144,.97)");
  g.fillStyle=base;g.fillRect(0,0,pw,ph);
  for(let k=0;k<60;k++){const x=rand(0,pw),y=rand(0,ph),r=rand(.8,3.2)*u,gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,`rgba(${k%3?"118,108,90":"214,216,206"},${k%3?.32:.35})`);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.lineCap="round";
  for(let k=0;k<14;k++){const x=rand(0,pw),y=rand(0,ph),r=rand(1.5,4)*u;g.strokeStyle="rgba(206,208,198,.13)";g.lineWidth=rand(.5,1.1)*u;g.beginPath();g.arc(x,y,r,rand(0,3),rand(3.5,6));g.stroke()}
  g.strokeStyle="rgba(110,100,84,.3)";
  for(let k=0;k<50;k++){const x=rand(0,pw),y=rand(0,ph*.8);g.lineWidth=rand(.05,.16)*u;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rand(-.3,.3)*u,y+u,x+rand(-.2,.2)*u,y+rand(1.5,4)*u);g.stroke()}
  for(let k=0;k<500;k++){g.fillStyle=k%2?"rgba(90,80,64,.35)":"rgba(236,236,228,.4)";g.beginPath();g.arc(rand(0,pw),rand(0,ph),rand(.02,.07)*u,0,7);g.fill()}
  // The wipe: parallel diagonal strokes, d along a stroke and nv across them, from one top
  // corner (either one) to the opposite bottom corner. The cloth turns round at the edge of
  // the glass, half of it still in view; what one stroke leaves there the next one takes.
  const ANG=rand(50,58)*Math.PI/180,side=Math.random()<.5?-1:1,d={x:side*Math.cos(ANG),y:-Math.sin(ANG)},nv={x:side*Math.sin(ANG),y:Math.cos(ANG)};
  const across=(x,y)=>x*nv.x+y*nv.y,along=(x,y)=>x*d.x+y*d.y;
  const corners=[[0,0],[pw,0],[0,ph],[pw,ph]].map(p=>across(...p)),s0=Math.min(...corners),span=Math.max(...corners)-s0;
  const N=clamp(Math.round(span/(ph*.4)),5,7),pitch=span/N,BAND=pitch*1.4;
  // Where the line at s across the strokes enters and leaves the glass.
  const clip=s=>{let a=-1e9,b=1e9;for(const [o,v,m] of [[s*nv.x,d.x,pw],[s*nv.y,d.y,ph]]){const p=-o/v,q=(m-o)/v;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}return a<b?[a,b]:null};
  const S=Array.from({length:N},(_,i)=>{const s=s0+(i+.5)*pitch,r=[];
    for(const k of [-.1,0,.1]){const e=clip(s+k*BAND);if(e)r.push(...e)}
    const lo=Math.min(...r)-.05*BAND,hi=Math.max(...r)+.05*BAND;return i%2?{s,a:hi,b:lo}:{s,a:lo,b:hi}});
  // Longer strokes take longer, though not in full proportion, with a short turn between.
  const T0=.46*D,T1=.87*D,TURN=.016*D,ws=S.map(o=>Math.pow(Math.abs(o.b-o.a),.65)),wt=ws.reduce((a,b)=>a+b,0);
  let tt=T0;S.forEach((o,i)=>{o.t0=tt;o.t1=tt+=(T1-T0-TURN*(N-1))*ws[i]/wt;tt+=TURN});
  const sway=q=>(1-Math.cos(Math.PI*q))/2,at=(o,t)=>o.a+(o.b-o.a)*sway(clamp((t-o.t0)/(o.t1-o.t0),0,1));
  // Before the wipe: the pressure washer, then the foam. The machines stand on the side the
  // cloth starts from.
  const wash=glassWash({pane,dirt:g,W,H,flip:side<0,pace:D/4000,at:{water:[.045*D,.23*D],foam:[.262*D,.415*D],end:T0}}),
    bits=[0,1,2].map(()=>foamPuff(Math.round(ph*.05*cv.width/pw)));
  // One stroke's trail: soft uneven edges, a few thin wet streaks, and a ridge of pushed
  // foam on the side still to be wiped, which the next stroke takes away.
  S.forEach((o,i)=>{const L=o.s-BAND/2,gr=g.createLinearGradient(L,0,L+BAND,0);
    gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(rand(.04,.07),"rgba(0,0,0,.55)");gr.addColorStop(.12,"#000");gr.addColorStop(.88,"#000");gr.addColorStop(rand(.93,.96),"rgba(0,0,0,.55)");gr.addColorStop(1,"rgba(0,0,0,0)");
    o.fill=gr;o.streaks=Array.from({length:5},()=>({s:o.s+rand(-.36,.36)*BAND,w:rand(.03,.09)*u,a:rand(.05,.13)}));
    if(i<N-1){const lo=Math.min(o.a,o.b)-BAND*.4,len=Math.abs(o.b-o.a)+BAND*.8,n=Math.ceil(len/(BAND*.045));
      o.ridge=Array.from({length:n},(_,k)=>({b:lo+len*(k+rand(-.5,.5))/n,s:L+BAND*rand(.93,1),r:BAND*rand(.012,.06),img:bits[k%3]}))}});
  // Each frame redraws the running stroke whole over the glass as it was when the stroke
  // began (kept in was), so no seams show across the trail. The trail reaches a little under
  // the cloth, and past both ends by the time the stroke is done, to clean the edges.
  const was=document.createElement("canvas"),wg=was.getContext("2d");was.width=cv.width;was.height=cv.height;
  let cur=null;
  const wipe=(o,t)=>{const p=clamp((t-o.t0)/(o.t1-o.t0),0,1),dir=Math.sign(o.b-o.a),
      from=o.a-dir*BAND*.42*clamp(p*4,0,1),to=at(o,t)+dir*BAND*(.22+.2*clamp(p*6-5,0,1)),y=Math.min(from,to),h=Math.abs(to-from);
    if(cur!==o){cur=o;wg.globalCompositeOperation="copy";wg.drawImage(cv,0,0)}
    g.save();g.globalCompositeOperation="copy";g.drawImage(was,0,0,pw,ph);
    g.transform(nv.x,nv.y,d.x,d.y,0,0);
    g.globalCompositeOperation="destination-out";g.fillStyle=o.fill;g.fillRect(o.s-BAND/2,y,BAND,h);
    g.globalCompositeOperation="source-over";
    for(const k of o.streaks){g.fillStyle=`rgba(226,240,246,${k.a})`;g.fillRect(k.s,y,k.w,h)}
    if(o.ridge)for(const k of o.ridge)if(k.b>y&&k.b<y+h)g.drawImage(k.img,k.s-k.r,k.b-k.r,k.r*2,k.r*2);
    g.restore();if(p===1)o.done=true};
  // A number is clean once the cloth has passed the last corner of its digits.
  P.forEach(o=>{o.lock=Math.max(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>{const x=(o.x+i*CW*.34)*u,y=(o.y+j*CH*.23)*u,
      k=S.find(k=>across(x,y)<k.s+BAND*.43)||S[N-1],q=clamp((along(x,y)-k.a)/(k.b-k.a),0,1);return k.t0+(k.t1-k.t0)*Math.acos(1-2*q)/Math.PI}))+40;
    c.at(o.lock,()=>{
      o.card.animate([{filter:"brightness(1)"},{filter:"brightness(1.6) drop-shadow(0 0 .12em #fff)",offset:.35},{filter:"none"}],{duration:520});
      for(const [dx,dy,s] of [[.32,-.26,1],[-.3,.22,.6]]){const st=c.el("i","wn-glint",pane);st.style.cssText+=`left:${o.x+dx*CW}em;top:${o.y+dy*CH}em`;
        st.animate([{transform:"translate(-50%,-50%) scale(0) rotate(0deg)",opacity:1},{transform:`translate(-50%,-50%) scale(${s}) rotate(45deg)`,opacity:1,offset:.4},{transform:"translate(-50%,-50%) scale(0) rotate(90deg)",opacity:0}],{duration:560,fill:"forwards"})}
    })});
  // The whole pane is wiped: the last streaks dry off and a shine sweeps across.
  c.at(T1,()=>{cv.animate([{opacity:1},{opacity:0}],{duration:320,fill:"forwards"});
    const sh=c.el("i","wn-shine",pane);
    sh.animate([{transform:"translateX(-60%) skewX(-20deg)",opacity:0},{opacity:1,offset:.25},{transform:"translateX(260%) skewX(-20deg)",opacity:0}],{duration:Math.min(560,D*.13),easing:"ease-in-out",fill:"forwards"})});
  // The cloth lies across its stroke, as wide as the trail it leaves, and trails its turn a little.
  const cloth=c.el("div","wn-cloth",pane,CLOTH),CWpx=BAND*1.04,CHpx=CWpx*64/120,suds=["a","b"].map(k=>c.el("div","wn-suds "+k,cloth,SUDS)),tilt=Math.atan2(nv.y,nv.x)*180/Math.PI+(side<0?180:0);
  cloth.style.width=CWpx+"px";cloth.style.height=CHpx+"px";
  const where=t=>{
    let i=S.findIndex(o=>t<o.t1);
    if(i<0){const o=S[N-1],q=clamp((t-T1)/220,0,1);return {s:o.s+BAND*1.3*q*q,b:o.b}}
    const o=S[i];if(!i&&t<o.t0){const q=1-easeOutCubic(clamp((t-T0)/(.05*D)+1,0,1));return {s:o.s-BAND*1.5*q,b:o.a}}
    if(t>=o.t0)return {s:o.s,b:at(o,t)};
    const p=S[i-1],q=sway((t-p.t1)/TURN);return {s:p.s+(o.s-p.s)*q,b:p.b+(o.a-p.b)*q}};
  let pb=null,lean=0,baked=false;
  await c.loop((t,dt)=>{
    if(t>D)return false;
    if(!baked){
      wash.step(t,dt);
      // The water and foam become part of what the cloth wipes off.
      if(t>=T0){baked=true;wash.bake()}
    }
    for(const o of S)if(t>o.t0&&!o.done)wipe(o,t);
    const w=where(t),v=pb==null||!dt?0:(w.b-pb)/dt/ph*1000;pb=w.b;lean+=(clamp(v*2.2,-9,9)-lean)*Math.min(1,dt/70);
    cloth.style.transform=`translate(${w.s*nv.x+w.b*d.x-CWpx/2}px,${w.s*nv.y+w.b*d.y-CHpx/2}px) rotate(${tilt+lean}deg)`;
    // Foam gathers on the cloth's leading edge.
    suds[0].style.opacity=clamp(v*2,0,1);suds[1].style.opacity=clamp(-v*2,0,1);
  });
});

/* Sparklers: one for every place in a line, all writing at once (sparkWrite.js). On two lines
   the same ones write the upper line first and then the lower. */
def("sparkler","ไฟเย็นเขียนตัวเลข","คืนหิมะตกในป่าสน ไฟเย็นหลายก้านลอยขึ้นมา พอติดไฟก็เขียนหมายเลขกลางอากาศพร้อมกัน ก้านละเบอร์ ถ้ามีสองแถวก็เขียนแถวบนเสร็จแล้วลงมาเขียนแถวล่างต่อ เส้นแสงค้างอยู่เหมือนภาพถ่ายเปิดหน้ากล้อง ป่าสนสว่างตามแสง แล้วเส้นแสงเย็นลงเป็นหมายเลขผู้ได้รับรางวัล","all","trace","sparklers",async c=>{
  const {W,H,D,texts,cols,rows,len}=c,two=rows>1,
    size=Math.min(W*.92/(cols*(len*.62+.28)+(cols-1)*.3),H*(two?.27:.4)),step=size*(len*.62+.58);
  await Promise.race([document.fonts.load(`800 ${size}px Manrope`,texts.join("")),c.wait(200)]);
  if(!c.alive())throw "abort";
  const scene=sparkWrite({root:c.el("div","sw-stage"),W,H,D,numbers:texts.map((text,i)=>{
    const {k,m}=c.spot(i),line=c.line(i),lag=k*.028;
    const [a,b]=two?(line?[.5,.86]:[.06,.42]):[.07,.76];
    return {x:W/2+(k-(m-1)/2)*step,y:H*(two?[.34,.7][line]:.5),size,text,rod:k,from:D*(a+lag),to:D*(b+lag),
      card:el=>{const card=c.card(el,size,text);card.classList.add("spk-card");c.final(i,card,{sparks:true});return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;scene.step(t,dt)});
});

/* Paper planes: a child at an attic window for every number, each throwing one; the planes
   come in from different sides, loop, and open into letters (paperVillage.js). */
def("plane","เครื่องบินกระดาษ","ค่ำคืนในหมู่บ้านหิมะ เด็กๆ ใส่หมวกไหมพรมยืนอยู่ที่หน้าต่างใต้หลังคาบ้านละคน ปาเครื่องบินกระดาษออกมาทีละลำ กล้องลอยตามขึ้นไป แต่ละลำตีลังกากลางอากาศแล้วร่อนเข้ามาจากคนละทิศ คลี่ออกตามรอยพับทีละพับเป็นจดหมายขอบลายแอร์เมลที่เขียนหมายเลขผู้ได้รับรางวัลไว้","one","mail","planes",async c=>{
  const {W,H,D,n,texts,rows,cols}=c,s=Math.min(H*(rows>1?.33:.42),W*.9/(cols*1.07)/LETTER),go=c.seq(.07,.36);
  const village=paperVillage({root:c.el("div","pv-stage"),W,H,D,climb:rows>1?.95:.5,letters:texts.map((t,i)=>{const {k,m}=c.spot(i);
    return {x:W/2+(k-(m-1)/2)*s*LETTER*1.07,y:H*(rows>1?[.33,.7][c.line(i)]:.54),s,go:go[i],near:go[i]+.38*D,open:go[i]+.57*D,
      card:el=>{const card=c.card(el,c.cfit(s*LETTER*.84),t);card.classList.add("ink");c.final(i,card,{letter:true})}}})});
  await c.loop((t,dt)=>{village.step(Math.min(t,D),dt);return t<D});
});

/* ===== G13. Pork on the grill — each slice is turned over, cooked, with its number on it ===== */
def("grill","ย่างหมูบนเตา","เตาถ่านดินเผาทรงกลมมองจากด้านบน เห็นเต็มวงบนพื้นหลังเดิมของเวที ชิ้นเนื้อไม่ซ้ำกันทุกชิ้นหล่นลงบนตะแกรง ฉ่าจนขอบเกรียม มันหยดลงถ่านจนไฟลุก ที่คีบลอยมาพลิกเองทีละชิ้น ด้านที่สุกมีรอยตะแกรงและหมายเลข แล้วควันพาหมายเลขลอยออกจากเตา รอยย่างร้อนแดงไหม้ลามจนเป็นการ์ดสี ปิดท้ายด้วยผักกับมะนาวกระเด็นขึ้นมาฉลอง","one","sear","greens",async c=>{
  const {W,H,D,n,texts}=c,w=sliceWidth(n,H),size=Math.min(c.cfit(w*.9),w*.31);
  const grill=porkGrill({root:c.el("div","pg-stage"),W,H,D,locks:c.seq(.25,.8),
    card:(el,i)=>{const card=c.card(el,size,texts[i]);card.classList.add("pg-num");c.final(i,card);return card}});
  await c.loop((t,dt)=>{if(t>D)return false;grill.step(t,dt)});
});

/* ===== G14. Rings of sparks — one portal per number, opening one by one in random order ===== */
def("spellring","วงแหวนประกายไฟ","เวทีมืดลง จุดประกายไฟเล็กๆ ผุดขึ้นทีละจุดแบบสุ่ม แต่ละจุดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งรอบวงและกระเด็นร่วง แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง","one","portal","glitter",async c=>{
  const {W,H,SH,D,texts,cols,rows,n}=c;
  // Ring size from the grid, with room for the sparks thrown round each one.
  const R=Math.min(W*.86/cols/2.55,SH*(rows>1?.2:.34),H*(rows>1?.17:.3)),XS=Math.min(W*.92/cols,R*2.6);
  const YS=rows>1?[H*.36,H*.74]:[H*.55];
  c.el("i","spk-dim").animate([{opacity:0},{opacity:.7,offset:.15},{opacity:.7}],{duration:D,fill:"forwards"});
  // Random opening order: each ring starts at its own moment and grows for GROW ms.
  const GROW=Math.min(900,D*.34),order=shuffle(texts.map((_,i)=>i)),starts=c.seq(.04,.5);
  const Rg=texts.map((t,i)=>{const {k,m}=c.spot(i),x=W/2+(k-(m-1)/2)*XS,y=YS[c.line(i)],at=starts[order.indexOf(i)];
    const hole=c.el("i","mr-hole");hole.style.cssText+=`left:${x}px;top:${y}px;width:${2*R}px;height:${2*R}px`;
    const hold=c.el("div","mr-hold");hold.style.cssText+=`left:${x}px;top:${y}px`;
    const card=c.card(hold,c.cfit(R*1.45),t);card.style.opacity=0;card.dataset.ring=R;c.final(i,card);
    c.at(at+GROW*.85,()=>card.animate([{opacity:0,transform:"scale(.55)",filter:"blur(5px) brightness(2)"},{opacity:1,transform:"scale(1.06)",filter:"brightness(1.3)",offset:.6},{opacity:1,transform:"none",filter:"none"}],{duration:Math.min(600,D*.22),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"}));
    return {hole,ring:sparkPortal({x,y,R,at,dur:GROW,density:Math.min(.8,2.6/n)})}});
  // Over the dark insides, so the embers turning in them and the light of the rim show.
  const {g}=c.canvas(),glow=fireGlow();
  await c.loop((t,dt)=>{if(t>D)return false;
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";
    Rg.forEach(o=>{o.hole.style.transform=`translate(-50%,-50%) scale(${o.ring.radius(t)/R})`;o.hole.style.opacity=o.ring.dark(t);o.ring.step(g,t,dt)});
    glow.apply(g,R);g.globalCompositeOperation="source-over"});
});

/* Label line: goods ride a tray conveyor through Santa's workshop, stopping one by one under
   the label printer, which prints a number and presses the label onto each. */
let cvId=0;
// Goods on a 100 x 134 box, standing on its bottom edge, sides straight behind the label
// (y 60-108). None of them wristband orange or yellow.
const CV_CAN="M16 14 H84 L93 28 V122 L86 133 H14 L7 122 V28Z";
const CV_FLAKE=(x,y,r,o=.9)=>`<path transform="translate(${x} ${y}) scale(${r/6})" d="M0 -6V6M-5.2 -3L5.2 3M-5.2 3L5.2 -3" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="${o}"/>`;
const CV_GOODS={
  // body: the silhouette that is shaded round; art: drawn inside it; top: drawn over it.
  water:{body:"M38 18 H62 V24 C62 37 93 36 93 56 V122 Q93 133 82 133 H18 Q7 133 7 122 V56 C7 36 38 37 38 24Z",fill:"#bfe6fa",
    art:`<path d="M0 41 Q25 37 50 41 T100 41 V134 H0Z" fill="#5db7ea"/><path d="M0 41 Q25 37 50 41 T100 41" stroke="#eefaff" stroke-width="1.8" fill="none"/><g fill="#fff" opacity=".7"><circle cx="30" cy="52" r="1.8"/><circle cx="68" cy="49" r="1.3"/><circle cx="58" cy="55" r="2"/></g><path d="M7 115 H93M7 122 H93" stroke="#2b86c0" stroke-width="1.6" opacity=".55"/>`,
    top:`<rect x="34" y="3" width="32" height="14" rx="3" fill="#1f6fb2"/><path d="M39 4V16M44 4V16M49 4V16M54 4V16M59 4V16" stroke="#fff" stroke-width="1" opacity=".35"/><rect x="36" y="17" width="28" height="3" rx="1.5" fill="#dff3fc"/>`},
  milk:{body:"M35 14 H65 V26 C65 42 93 42 93 60 V123 Q93 133 83 133 H17 Q7 133 7 123 V60 C7 42 35 42 35 26Z",fill:"#dfeaea",
    art:`<path d="M0 32 H100 V134 H0Z" fill="#fffdf6"/><path d="M7 116 H93" stroke="#cfd8d2" stroke-width="1.6"/>`,
    top:`<rect x="32" y="11" width="36" height="6" rx="3" fill="#eef6f5"/><path d="M34 12 Q34 3 50 3 T66 12Z" fill="#2f7a5c"/><path d="M40 10V6M46 10V5M54 10V5M60 10V6" stroke="#fff" stroke-width="1" opacity=".45"/>`},
  jam:{body:"M20 32 H80 Q93 36 93 50 V120 Q93 133 80 133 H20 Q7 133 7 120 V50 Q7 36 20 32Z",fill:"#8c1c40",
    art:`<g fill="#b8315c"><circle cx="22" cy="50" r="7"/><circle cx="40" cy="46" r="6"/><circle cx="62" cy="51" r="7"/><circle cx="80" cy="47" r="6"/><circle cx="28" cy="119" r="7"/><circle cx="52" cy="122" r="7"/><circle cx="76" cy="118" r="7"/></g><g fill="#f3b4c6" opacity=".6"><circle cx="20" cy="48" r="1.6"/><circle cx="60" cy="49" r="1.6"/><circle cx="50" cy="120" r="1.6"/></g>`,
    top:`<path d="M16 30 Q14 8 26 8 H74 Q86 8 84 30 L92 39 L82 36 L74 41 L64 36 L54 41 L44 36 L34 41 L25 36 L8 39Z" fill="#f7f1e2"/><path d="M27 8L22 37M40 8L38 38M53 8L54 41M66 8L69 39M78 9L83 36M15 17H85M14 25H86" stroke="#2f7a5c" stroke-width="3.4" opacity=".75"/><path d="M15 31 Q50 36 85 31" stroke="#c9a24f" stroke-width="2.6" fill="none"/>`},
  cocoa:{body:"M7 26 H93 V126 Q93 133 86 133 H14 Q7 133 7 126Z",fill:"#1f5a44",
    art:`<path d="M0 54 H100M0 115 H100" stroke="#d8bc83" stroke-width="2"/><g transform="translate(50 41)"><path d="M-9 -5 H8 V3 Q8 9 2 9 H-3 Q-9 9 -9 3Z" fill="#fffaf0"/><path d="M8 -3 Q14 -3 13 1 T7 5" stroke="#fffaf0" stroke-width="2" fill="none"/><path d="M-4 -8q-2-2 0-4M2 -8q-2-2 0-4" stroke="#fffaf0" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>${CV_FLAKE(22,41,6)}${CV_FLAKE(78,41,6)}${CV_FLAKE(50,124,4,.7)}${CV_FLAKE(26,124,4,.7)}${CV_FLAKE(74,124,4,.7)}`,
    top:`<rect x="4" y="13" width="92" height="14" rx="3.5" fill="#d8bc83"/><path d="M4 23 H96" stroke="#8e6a2b" stroke-width="1.4" opacity=".7"/><path d="M9 16.5 H70" stroke="#fff6dd" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`},
  carton:{body:"M7 42 L22 16 H78 L93 42 V133 H7Z",fill:"#2f5f9e",
    art:`<path d="M0 0H100V42H0Z" fill="#f4f7fb"/><path d="M7 42 H93" stroke="#1d3f6e" stroke-width="1.6"/><path d="M28 42 L50 20 L72 42" stroke="#c3cfdf" stroke-width="1.6" fill="none"/><path d="M0 124 Q22 112 48 122 T100 116 V134 H0Z" fill="#eef4fa"/>${CV_FLAKE(20,51,4)}${CV_FLAKE(42,52,3)}${CV_FLAKE(62,50,4)}${CV_FLAKE(82,52,3)}`,
    top:`<rect x="21" y="5" width="58" height="12" rx="1.5" fill="#dfe7f1"/><path d="M21 11 H79" stroke="#b4c1d2" stroke-width="1.2"/>`},
  soda:{body:CV_CAN,fill:"#7b2f86",
    art:`<path d="M0 0H100V20H0ZM0 127H100V134H0Z" fill="#d5dbe0"/><path d="M0 52 Q25 40 50 50 T100 44 V56 Q75 62 50 58 T0 62Z" fill="#fff" opacity=".85"/>${CV_FLAKE(24,33,6)}${CV_FLAKE(50,37,4)}${CV_FLAKE(76,31,6)}${CV_FLAKE(34,118,4)}${CV_FLAKE(66,118,4)}`,
    top:`<rect x="14" y="9" width="72" height="6" rx="3" fill="#eef1f3"/><path d="M42 9 q8 -6 16 0Z" fill="#aab4bb"/>`},
};
const cvGood=kind=>{const id="cv"+ ++cvId,{body,fill,art,top}=CV_GOODS[kind];
  return `<svg viewBox="0 0 100 134"><defs><clipPath id="${id}c"><path d="${body}"/></clipPath><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#0a1c18" stop-opacity=".42"/><stop offset=".2" stop-color="#0a1c18" stop-opacity="0"/><stop offset=".72" stop-color="#0a1c18" stop-opacity="0"/><stop offset="1" stop-color="#0a1c18" stop-opacity=".46"/></linearGradient></defs><g clip-path="url(#${id}c)"><path d="${body}" fill="${fill}"/>${art}<rect width="100" height="134" fill="url(#${id}s)"/><rect x="17" y="${kind==="water"||kind==="milk"?52:30}" width="5" height="78" rx="2.5" fill="#fff" opacity=".4"/></g>${top}</svg>`};
// The printer: a cream enamel box with a brass trim, a snowy top and a slot underneath.
const CV_BOX=`<svg viewBox="0 0 136 56"><defs><linearGradient id="cvb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#d9ccb0"/></linearGradient></defs>
<rect x="2" y="6" width="132" height="43" rx="8" fill="url(#cvb)" stroke="#b79a63" stroke-width="1.6"/>
<rect x="10" y="17" width="84" height="21" rx="4" fill="#173f33" stroke="#c9a24f" stroke-width="1.4"/><text x="52" y="31.6" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="10.5" letter-spacing="1.6" fill="#f4e7c5">NOËL LABEL</text>
<circle cx="117" cy="27.500" r="9" fill="#fffaf0" stroke="#b79a63" stroke-width="1.6"/><path d="M110.500 30.500 A7 7 0 0 1 123.500 30.500" stroke="#2f7a5c" stroke-width="2" fill="none"/>
<path d="M12 48 H124 L118 55 H18Z" fill="#4b5458"/><rect x="21" y="51.500" width="94" height="3.500" rx="1.700" fill="#14191b"/>
<path d="M3 13 Q1 3 13 4 Q20 -1 31 3 Q44 -2 57 3 Q72 -2 85 3 Q100 -1 109 3 Q124 -1 130 5 Q137 8 133 14 Q128 18 123 12 Q117 9 111 13 Q104 17 98 11 Q82 8 74 12 Q68 17 60 11 Q44 8 36 13 Q30 18 24 12 Q18 9 13 14 Q6 19 3 13Z" fill="#fff"/><path d="M8 13 Q20 9 30 14M66 13 Q80 9 96 12" stroke="#cfe0e6" stroke-width="1.200" fill="none"/></svg>`;
def("conveyor","สายพานติดฉลาก","สายพานถาดในโรงงานของซานต้า ขวดน้ำ ขวดนม โหลแยม และสินค้าอื่นๆ สุ่มไม่ซ้ำกัน ไหลมาบนถาดทีละชิ้น หยุดใต้เครื่องพิมพ์ ฉลากหมายเลขเลื่อนออกจากช่องพิมพ์ แล้วแท่นกดแปะลงบนสินค้าดังปึ้ก ก่อนสายพานพาไปเรียงกันจนครบ","one","stamp","confetti",async c=>{
  const {W,H,D,n,texts,len}=c;
  // One belt for any round size: the stage is wide and low, so a second line would halve
  // the labels. Sizes in em: goods 10 x 13.4, printer 13.6 x 5.6, a gap of .8 between.
  const PH=13.4,MH=5.6,GAP=.8,ROLL=1.9,FOOT=3.3,LW=9,LH=4.9,LY=5.9,GMIN=10.7;
  const u=Math.min(H*.85/(ROLL+MH+GAP+PH+FOOT),W*.95/((n-1)*GMIN+13.6));
  const GX=Math.min(15.5,n>1?(W*.95/u-13.6)/(n-1):15.5)*u;
  // The printer stands over the last place, so the row is centred when the belt stops.
  const P=W/2+(n-1)/2*GX,BY=H*.975-FOOT*u,SLOT=BY-(PH+GAP)*u;
  const S=c.el("div","cv");S.style.fontSize=u+"px";
  const put=(e,x,y)=>{e.style.left=x+"px";e.style.top=y+"px";return e};
  // Behind the goods: the printer's two posts.
  for(const s of [-1,1])put(c.el("i","cv-post",S),P+s*6*u,SLOT-2*u).style.height=(PH+GAP+2.6)*u+"px";
  const belt=put(c.el("div","cv-belt",S),0,BY);
  const slats=c.el("i","cv-slats",belt),bed=c.el("div","cv-bed",belt);
  const rollers=Array.from({length:Math.ceil(W/(2.6*u))+1},(_,i)=>{const e=c.el("i","cv-roller",bed);e.style.left=i*2.6+"em";return e});
  c.el("div","cv-beam",belt);
  for(const x of [.12,.5,.88])c.el("i","cv-leg",belt).style.left=x*100+"%";
  // Trays all along the belt, one every GX; the first n carry the goods. A bottle of water
  // is always among them.
  const S0=-(W-P+6*u),END=(n-1)*GX;
  const kinds=shuffle(["water",...shuffle(Object.keys(CV_GOODS).filter(k=>k!=="water")).slice(0,n-1)]);
  const slots=[];
  for(let j=Math.floor((S0-P)/GX)-1;j<=Math.ceil((END+W-P)/GX)+1;j++){
    const e=put(c.el("div","cv-slot",S),0,BY),o={e,x:P+j*GX,j};
    if(j>=0&&j<n){
      o.good=c.el("div","cv-good",e,cvGood(kinds[j]));
      o.label=c.el("div","cv-label",o.good);
      o.card=c.card(o.label,u*Math.min(LH*.76,(LW-.7)/(len*.62+.12)),texts[j]);o.card.classList.add("cv-num");
      o.label.style.opacity=0;c.final(j,o.card,{bg:"#fffaf0"})}
    c.el("i","cv-tray",e);slots.push(o)}
  const G=slots.filter(o=>o.good);
  // In front: the label on its way down, held by the press, clipped at the printer's slot.
  const feed=put(c.el("div","cv-feed",S),P,SLOT),fl=c.el("div","cv-label",feed);
  const fnum=c.card(fl,parseFloat(G[0].card.style.fontSize),"");fnum.classList.add("cv-num");
  const press=c.el("div","cv-press",feed,"<i></i><i></i><b></b>");
  const roll=put(c.el("i","cv-roll",S),P+2.4*u,SLOT-(MH+.1)*u);
  const box=put(c.el("div","cv-box",S,CV_BOX),P,SLOT-MH*u);
  const needle=c.el("i","cv-needle",box),lamp=c.el("i","cv-lamp",box);
  // The clock: label k is pressed on at L[k]. The belt moves between presses, and the next
  // label is already printing as its bottle rolls in.
  const L=n>2?c.seq(.25,.84):c.seq(.36,.76),C=n>1?L[1]-L[0]:L[0];
  const F=Math.min(700,C*.68),MV=Math.min(620,C*.52),HOLD=C*.1,DROP=GAP+LY;
  const at=k=>k*GX;
  const M=L.map((l,k)=>k?{a:L[k-1]+HOLD,b:Math.min(L[k-1]+HOLD+MV,l-F*.3),from:at(k-1),to:at(k)}:{a:0,b:l-F*.42,from:S0,to:0});
  const beltAt=t=>{let s=S0;for(const m of M){if(t<m.a)break;const q=clamp((t-m.a)/(m.b-m.a),0,1);s=m.from+(m.to-m.from)*(m.from===S0?easeOutCubic(q):easeInOut(q))}return s};
  const stick=k=>{const o=G[k];o.hit=performance.now();o.label.style.opacity=1;
    o.label.animate([{transform:"scale(1.1,.9)"},{transform:"scale(.98,1.03)",offset:.5},{transform:"none"}],{duration:240,easing:"ease-out"});
    lamp.animate([{opacity:1},{opacity:1,offset:.6},{opacity:.25}],{duration:420});
    box.animate([{transform:"translate(-50%,0)"},{transform:"translate(-50%,-.18em)"},{transform:"translate(-50%,0)"}],{duration:170});
    // Two little puffs of air from under the press.
    for(const s of [-1,1]){const p=put(c.el("i","cv-puff",S),P+s*4.3*u,SLOT+(DROP+LH/2)*u);
      p.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:.85},{transform:`translate(calc(-50% + ${s*2.1}em),-80%) scale(1.25)`,opacity:0}],{duration:380,easing:"ease-out",fill:"forwards"})}};
  let shown=-1;const done=L.map(()=>false);
  await c.loop(t=>{if(t>D)return false;
    const s=beltAt(t),v=(s-beltAt(t-16))/u;
    slats.style.transform=`translateX(${-(((s%(1.3*u))+1.3*u)%(1.3*u))}px)`;
    rollers.forEach(r=>{r.style.transform=`rotate(${-s/(.62*u)}rad)`});
    L.forEach((l,k)=>{if(t>=l&&!done[k]){done[k]=true;stick(k)}});
    slots.forEach(o=>{const x=o.x-s;o.e.style.transform=`translateX(${x}px)`;
      if(!o.good)return;
      // Goods lean back as the belt pulls, and squash a little as the label lands.
      const h=o.hit?(performance.now()-o.hit)/200:9,sq=h<1?Math.sin(h*Math.PI)*.045:0;
      o.good.style.transform=`rotate(${clamp(v*2.2,-3.2,3.2)}deg) scale(${1+sq},${1-sq})`});
    // The label being printed: out of the slot in steady steps, then the press drives it down.
    const k=L.findIndex(l=>t<l);let y=-LH-.6,py=y;
    if(k>=0&&t>L[k]-F){const q=(t-L[k]+F)/F;
      if(shown!==k){shown=k;fnum.textContent=texts[k]}
      if(q<.76){const z=q/.76,st=Math.floor(z*14)/14;y=py=-LH+(LH+.25)*(st+(z-st)*.35)}
      else y=py=.25+(DROP-.25)*((q-.76)/.24)**2;
      fl.style.opacity=1}
    else{fl.style.opacity=0;const last=k<0?n-1:k-1;
      // The press goes back up into the printer.
      if(last>=0)py=DROP+(-LH-1-DROP)*easeOutCubic(clamp((t-L[last]-35)/Math.min(200,C*.3),0,1))}
    fl.style.transform=`translate(-50%,${y}em)`;press.style.transform=`translate(-50%,${py}em)`;
    const busy=k>=0&&t>L[k]-F;
    roll.style.transform=`translate(-50%,-50%) rotate(${-(Math.max(0,shown)*2+(busy?clamp((t-L[k]+F)/(F*.76),0,1)*2:2))}rad)`;
    needle.style.transform=`rotate(${busy?35+Math.sin(t/28)*14:-45}deg)`;
  });
});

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
    // Off its lantern the number needs no paper: it glows.
    if (f.look.lit) lightNumber(num, cs.color, cs.textShadow, HANDOFF_MS);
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
  else if (host.querySelector(".pv-stage")) leaveVillage(host, HANDOFF_MS);
  else if (host.querySelector(".fw-stage")) lookUp(host, HANDOFF_MS);
  else if (finals.some((f) => f?.look.wax)) {
    host.querySelector(".cn-stage")?.candleRig?.leave(HANDOFF_MS);
    host.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], {
      duration: HANDOFF_MS,
      fill: "forwards",
    });
  } else if (host.querySelector(".pg-stage")) smokeAway(host, HANDOFF_MS);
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
    case "sear":
      await searCard(card, number, layer());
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
    case "develop": {
      // Like a print developing: a flash, then the colour comes up through a dark sepia.
      const l = layer();
      card.animate([{ filter: "brightness(1.9)" }, { filter: "none" }], { duration: 260, easing: "ease-out" });
      await l.animate(
        [
          { opacity: 0, filter: "sepia(1) brightness(.35)" },
          { opacity: 1, filter: "sepia(.7) brightness(.7)", offset: 0.45 },
          { opacity: 1, filter: "none" },
        ],
        { duration: 720, easing: "ease-out", fill: "forwards" },
      ).finished;
      break;
    }
    case "polish": {
      // Freshly polished glass: a glint flashes over the card and the colour comes up
      // in the same flash, then a second, smaller shine runs across it.
      const l = layer(),
        sh = cx("cshine");
      card.animate(
        [{ filter: "brightness(1)" }, { filter: "brightness(2) drop-shadow(0 0 .25em #fff)", offset: 0.25 }, { filter: "none" }],
        { duration: 700, easing: "ease-out" },
      );
      sh.animate(
        [
          { transform: "translateX(-40%) skewX(-20deg)", opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: "translateX(560%) skewX(-20deg)", opacity: 0 },
        ],
        { duration: 460, easing: "ease-in-out", fill: "forwards" },
      );
      for (const [x, y, d] of [[82, 18, 0], [16, 78, 120], [60, 85, 240]]) {
        const st = cx("cstar", "✦");
        st.style.cssText += `left:${x}%;top:${y}%`;
        st.animate(
          [
            { transform: "translate(-50%,-50%) scale(0) rotate(0deg)", opacity: 1 },
            { transform: "translate(-50%,-50%) scale(1.4) rotate(45deg)", opacity: 1, offset: 0.4 },
            { transform: "translate(-50%,-50%) scale(0) rotate(90deg)", opacity: 0 },
          ],
          { duration: 520, delay: d, fill: "both" },
        );
      }
      await l.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1 }], { duration: 420, easing: "ease-out", fill: "forwards" }).finished;
      const sh2 = cx("cshine");
      await sh2.animate(
        [
          { transform: "translateX(-40%) skewX(-20deg)", opacity: 0 },
          { opacity: 0.8, offset: 0.3 },
          { transform: "translateX(560%) skewX(-20deg)", opacity: 0 },
        ],
        { duration: 520, easing: "ease-in-out", fill: "forwards" },
      ).finished;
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
// Scenes whose own colour effect always ends them (the grill's hot bars, the cloth's polish,
// the ring of sparks opening onto the card).
const SCENE_COLOR = ["sear", "polish", "develop", "portal", "kindle", "wax", "mail", "shell", "press", "trace"];
const COLOR_EFFECTS = ["burst", "shutter", "sparkle", "ripple", "drip", "split", "stamp", "pop", "scan", "lightup"];
/** The colour step for the n-th round: its effect, and whether the cards form
    all at once or one after another. */
export const groupColorPlanFor = (round, index) => ({
  kind: SCENE_COLOR.includes(A[index]?.effect) || A[index]?.effect.startsWith("own:") ? A[index].effect : COLOR_EFFECTS[(round + Math.floor(round / COLOR_EFFECTS.length)) % COLOR_EFFECTS.length],
  // Photos develop in the order they were taken, so that scene always goes one by one.
  // and the polished window always shines all at once.
  together: A[index]?.effect === "develop" ? false : ["polish", "kindle", "wax", "mail", "trace"].includes(A[index]?.effect) ? true : round % 2 === 0,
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
  const own = { lanterns: lanternRelease, greens: greensToss, candlelight: candleWave, planes: planeFlock, sparklers: sparklerCheer, finale, postmarks }[kind] ?? (kind.startsWith("own:") && REVEALS[kind.slice(4)].cheer);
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
