import { carryRing, openRingColor } from "./sparkCard.js";
import { sparkPortal } from "./sparkPortal.js";
import { balloonRange } from "./balloonRange.js";
import { dartBooth } from "./dartBooth.js";
import { giftPile, giftWraps } from "./giftPile.js";
import { lantern, PL_SCENES } from "./sharedArt.js";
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

/* ===== G3. Stockings on the mantel — a tag pops out of each one ===== */
const STK_SHAPE="M12 20 H46 V60 Q46 66 52 70 L58 74 Q66 84 58 93 Q50 100 38 96 L16 86 Q6 80 8 66 Q10 58 12 50Z";
const stkFlake=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -6V6M-5.2 -3L5.2 3M-5.2 3L5.2 -3" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round"/>`;
const STK_LOOKS={
  santa:["#c8312f",`<path d="M40 70 Q52 66 60 78 Q64 90 54 96 Q44 100 36 95 Q46 86 40 70Z" fill="#fffaf0"/><path d="M6 64 Q14 60 22 62 Q18 76 24 90 L12 84 Q4 76 6 64Z" fill="#fffaf0"/>`],
  stripes:["#2f6b52",[28,40,52,64,76,88].map(y=>`<rect x="0" y="${y}" width="70" height="5" fill="#efe2c2"/>`).join("")],
  plaid:["#a8322e",`<g fill="#173f30" opacity=".55"><rect x="18" y="0" width="8" height="100"/><rect x="36" y="0" width="8" height="100"/><rect x="0" y="40" width="70" height="8"/><rect x="0" y="70" width="70" height="8"/></g><path d="M31 0V100M0 59H70M0 88H70" stroke="#e7c77a" stroke-width="1" opacity=".7"/>`],
  snow:["#c9a24f",stkFlake(24,40)+stkFlake(38,60)+stkFlake(20,74)+stkFlake(50,84)],
  dots:["#24406b",[[18,32],[34,38],[24,52],[40,58],[16,68],[32,76],[48,82],[26,90]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fffaf0"/>`).join("")],
  zigzag:["#efe2c2",[[36,"#c8312f"],[54,"#2f6b52"],[72,"#c8312f"],[88,"#2f6b52"]].map(([y,col])=>`<path d="M0 ${y} l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6" stroke="${col}" stroke-width="3.5" fill="none"/>`).join("")],
  berry:["#7a2232",`<path d="M22 34l4 5-4 5-4-5zM38 48l4 5-4 5-4-5zM24 64l4 5-4 5-4-5zM44 78l4 5-4 5-4-5zM28 86l3 4-3 4-3-4z" fill="#e7c77a"/>`],
};
let stkId=0;
function stocking(kind){
  const id="stk"+ ++stkId,[fill,art]=STK_LOOKS[kind];
  const cuff=kind==="santa"
    ?`<rect x="5" y="5" width="48" height="18" rx="9" fill="#fffaf0"/>${[10,18,26,34,42,50].map(x=>`<circle cx="${x}" cy="22" r="4" fill="#fffaf0"/>`).join("")}<circle cx="11" cy="27" r="3.4" fill="#e7c77a" stroke="#8e6a2b" stroke-width="1"/>`
    :`<rect x="6" y="4" width="46" height="20" rx="8" fill="#f4ecd6"/><path d="M9 14 H49" stroke="#d8bc83" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  return `<svg viewBox="0 0 64 100"><defs><clipPath id="${id}"><path d="${STK_SHAPE}"/></clipPath></defs><path d="${STK_SHAPE}" fill="${fill}"/><g clip-path="url(#${id})">${art}<path d="M40 20 H46 V60 Q46 66 52 70 L58 74 Q66 84 58 93 Q50 100 38 96 Q50 88 44 74 Q40 66 40 56Z" fill="#000" opacity=".13"/></g>${cuff}<path d="M29 5 Q29 -2 35 -1" stroke="#d8bc83" stroke-width="2" fill="none"/></svg>`;
}
let stkLast=[];
def("stockings","ถุงเท้าบนเตาผิง","ถุงเท้าหลายสีหลายลาย มีถุงเท้าซานต้าอยู่ด้วย แขวนเรียงบนเตาผิง ถุงเท้าที่มีหมายเลขสุ่มตำแหน่งใหม่ทุกรอบ สั่นดุ๊กดิ๊กแรงขึ้นเรื่อยๆ แล้วป้ายหมายเลขเด้งออกมาจากถุงเท้าทีละใบ","one","burst","stars",async c=>{
  const {W,SH,D,texts,cols,rows}=c,side=cols<=2?2:cols<=3?1:0;
  const Sw=Math.min(W*.88/(cols*1.9+side*2*1.15+.9),SH*(rows>1?.21:.4));
  // A mantel for each line of stockings.
  let hold=c.center();
  if(rows>1){hold=c.el("div","",hold);hold.style.cssText=`display:flex;flex-direction:column;align-items:center;gap:${Sw*.3}px`}
  const S=[];
  c.lines.forEach(line=>{
    const wrap=c.el("div","stk",hold);wrap.style.fontSize=Sw+"px";c.el("div","mantel",wrap);const row=c.el("div","stk-row",wrap);
    const kinds=shuffle(["santa",...shuffle(["stripes","plaid","snow","dots","zigzag","berry","santa","stripes","snow","dots"]).slice(0,line.length+side*2-1)]);
    // Which stockings hold the numbers: random places along the mantel, read left to
    // right, and never the same places as the last draw.
    const T=kinds.length;let at;
    do at=shuffle([...Array(T).keys()]).slice(0,line.length).sort((a,b)=>a-b);while(T>line.length&&at.join()===stkLast[c.lines.indexOf(line)]);
    stkLast[c.lines.indexOf(line)]=at.join();
    kinds.forEach((k,j)=>{const li=at.indexOf(j),has=li>=0,i=line[li],col=c.el("div","stc"+(has?" wide":""),row);c.el("i","hook",col);
      const o={sv:c.el("div","sock",col,stocking(k)),tag:has?c.el("div","stag",col,texts[i]):null,ph:rand(0,6.3),done:false};
      if(has)c.final(i,o.tag,{bg:"#f4ecd6"});S.push(o)})});
  const N=S.filter(o=>o.tag);
  c.seq(.35,.84).forEach((s,i)=>c.at(s,()=>{const o=N[i];o.done=true;o.sv.style.transform="";
    o.sv.animate([{transform:"none"},{transform:"scale(1.08,.86)"},{transform:"scale(.95,1.07)"},{transform:"none"}],{duration:260});
    o.tag.animate([{transform:"translate(-50%,40%) scale(.3)",opacity:0},{transform:"translate(-50%,-80%) scale(1.15)",opacity:1,offset:.6},{transform:"translate(-50%,-55%) scale(1)",opacity:1}],
      {duration:300,easing:"cubic-bezier(.2,.8,.3,1.2)",fill:"forwards"})}));
  await c.loop(t=>{if(t>D)return false;const p=t/D;
    // The stockings with a number shake harder as the draw goes on; the rest sway gently.
    S.forEach(o=>{if(o.done)return;const a=o.tag?Math.sin(t/(70-p*25)+o.ph)*(4+p*14):Math.sin(t/240+o.ph)*3;o.sv.style.transform=`rotate(${a}deg)`})});
});

/* ===== G4. Pile of presents (from gift) ===== */
def("gifts","กองของขวัญ","กล่องของขวัญคนละสีผูกโบว์ผ้าซาตินหล่นลงบนพื้นหิมะ สั่นแรงขึ้นเรื่อยๆ จนมีแสงลอดใต้ฝา แล้วฝากระเด็นออกทีละกล่องแบบสุ่มลำดับ หมายเลขลอยขึ้นจากในกล่องพร้อมกระดาษหิมะ","one","burst","streamers",async c=>{
  const {W,H,D,n,texts,rows}=c,s=Math.min(H*(rows>1?.285:.44),W*(rows>1?.2:.26)),wraps=giftWraps(n),locks=c.seq(.44,.82);
  const STEP=W*(rows>1?.27:.3),size=Math.min(c.cfit(STEP*.86),H*(rows>1?.17:.24)),order=shuffle(texts.map((_,i)=>i));
  // Two rows of the same length stand staggered, so the back one shows between the front.
  const shift=rows>1&&n%2===0?STEP*.25:0;
  const pile=giftPile({root:c.el("div","gp-stage"),W,H,D,boxes:texts.map((t,i)=>{const {k,m}=c.spot(i),l=c.line(i);
    return {x:W/2+(k-(m-1)/2)*STEP+(l?shift:-shift),y:H*(rows>1?(l?.955:.53):.89),s,wrap:wraps[i],open:locks[order[i]],rise:s*.64+size*.5,
      card:el=>{const card=c.card(el,size,t);c.final(i,card);return card}}})});
  await c.loop((t,dt)=>{if(t>D)return false;pile.step(t,dt)});
});

/* ===== G5. Candles of hope (from candles) ===== */
def("candles","เทียนแห่งความหวัง","ไฟบนเวทีหรี่ลง หมายเลขเหนือเทียนเห็นรางๆ ในความมืด ประกายไฟเดินไปจุดเทียนทีละเล่ม แสงเทียนทำให้หมายเลขผู้ได้รับรางวัลสว่างชัด","one","fade","glitter",async c=>{
  const {W,H,SH,D,n,texts}=c;
  c.el("div","dimmer").animate([{opacity:0},{opacity:1}],{duration:D*.15,fill:"forwards"});
  const fs=Math.min(SH*(c.rows>1?.068:.1),W*.88/(c.cols*(c.rows>1?6:4.7))),R=c.rowEls("candles",fs*.6);
  R.forEach(r=>{r.style.fontSize=fs+"px";r.style.gap=c.rows>1?"1.4em":".2em"})
  const cs=texts.map((t,i)=>{const col=c.el("div","cand wide",R[c.line(i)]),dg=c.el("div","cdig",col,t),fl=c.el("div","cflame",col,"<i></i>");
    c.el("div","cbody",col).style.height=2.2+(i%2)*.4+"em";c.el("div","cbase",col);c.final(i,dg);return {dg,fl,col}});
  const spark=c.el("div","cspark"),stops=c.seq(.2,.76),t0=performance.now();let prev={x:-20,y:H*.7};
  for(let i=0;i<n;i++){const w=c.rel(cs[i].fl),to={x:w.x,y:w.y+w.h*.3},mv=Math.min(420,(stops[i]-(i?stops[i-1]:0))*.75);
    const lead=stops[i]-mv-(performance.now()-t0);if(lead>0)await c.wait(lead);
    await spark.animate([{transform:`translate(${prev.x}px,${prev.y}px)`,opacity:1},{transform:`translate(${(prev.x+to.x)/2}px,${Math.min(prev.y,to.y)-H*.08}px)`,opacity:1,offset:.5},{transform:`translate(${to.x}px,${to.y}px)`,opacity:1}],
      {duration:mv,easing:"ease-in-out",fill:"forwards"}).finished;
    if(!c.alive())throw "abort";
    prev=to;cs[i].col.classList.add("lit");cs[i].dg.textContent=texts[i];cs[i].dg.classList.add("locked-flash")}
  spark.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"});
  // Hold the stage until the show's end, so the last candle burns as long as the
  // others before the numbers move into the result row.
  const left=D-(performance.now()-t0);if(left>0)await c.wait(left);
});

/* ===== G9. Fireworks — one rocket per number, launched in turn, each bursting into its number ===== */
// Spark colours for every burst, the same each draw (nothing points at a winner).
const FW_COLS=["#ffe7a8","#ffffff","#ff6b6b","#7ee0a8","#8fc2ff","#ffd36e"];
def("fireworks","พลุฉลอง","ไฟรอบตัวหรี่ลง พลุยิงขึ้นจากด้านล่างทีละลูก ลากหางประกายไฟ แล้วระเบิดเป็นดอกไม้ไฟคนละแบบ ทั้งทรงกลม ทรงหลิว วงแหวน ดาว ประกายแตก และเปลี่ยนสี ตรงกลางเป็นหมายเลขผู้ได้รับรางวัล","one","sparkle","glitter",async c=>{
  const {W,H,SH,D,texts,cols,rows,len}=c;
  const F=Math.min(W*.8/(cols*(len*.62+.72)+(cols-1)*.7),SH*(rows>1?.22:.3)),XS=F*(len*.62+.72)+F*.7;
  const YS=rows>1?[H*.33,H*.63]:[H*.45];
  const dim=c.el("i","spk-dim");dim.animate([{opacity:0},{opacity:.55,offset:.12},{opacity:.55,offset:.9},{opacity:.2}],{duration:D,fill:"forwards"});
  const {g}=c.canvas();
  // Launches one after another; each rocket climbs and bursts at its lock. The last
  // burst comes early enough for its sparks to fade out before the numbers move on.
  const RISE=Math.min(700,D*.24),locks=c.seq(.24,.6);
  const R=texts.map((t,i)=>{const {k,m}=c.spot(i);const x=W/2+(k-(m-1)/2)*XS,y=YS[c.line(i)];
    const spot=c.el("div","fw-spot");spot.style.cssText+=`left:${x}px;top:${y}px`;
    const card=c.card(spot,F,t);card.style.opacity=0;c.final(i,card);
    return {x,y,x0:x+rand(-.25,.25)*XS,lock:locks[i],go:locks[i]-RISE,card,burst:false,wob:rand(0,6)}});
  const P=[];
  // Every rocket in a draw bursts in its own shape: a full peony, a drooping gold
  // willow, a tilted ring, a five-point star, a crackling glitter ball, or a
  // chrysanthemum that changes colour as it falls.
  const TYPES=shuffle(["peony","willow","ring","star","crackle","chrys"]);
  // Each rocket also climbs its own way: straight up, in a curve from the side, in a
  // corkscrew, as a coloured comet, or trailing glitter.
  const LAUNCH={straight:1,arc:1.1,spiral:1.05,comet:1.2,glitter:.85},LS=shuffle(Object.keys(LAUNCH));
  R.forEach((o,i)=>{o.type=TYPES[i%TYPES.length];const cs=shuffle([...FW_COLS]);o.c1=cs[0];o.c2=cs[1];
    o.launch=LS[i%LS.length];o.rise=Math.min(RISE*LAUNCH[o.launch],o.lock*.95);o.go=o.lock-o.rise;
    if(o.launch==="arc")o.x0=o.x+(o.x<W/2?-1:1)*rand(1.1,1.5)*XS;else if(o.launch!=="straight")o.x0=o.x;
    o.cap=Math.max(300,D-o.lock-80)});
  // Every spark of a burst dies out before the show ends.
  const spark=(o,vx,vy,x={})=>{const q={x:o.x,y:o.y,vx,vy,life:0,max:rand(1100,1700),col:o.c1,r:F*rand(.035,.06),tw:false,drag:2.2,grav:1,...x};q.max=Math.min(q.max,o.cap*rand(.8,1));P.push(q)};
  const starR=a=>{// distance to a five-point star's outline at angle a (outer 1, inner .45)
    const u=((a+Math.PI/2)/(Math.PI*2)*10%10+10)%10,k=Math.floor(u),f=u-k,r0=k%2?.45:1,r1=k%2?1:.45,
      a0=k/10*Math.PI*2,a1=(k+1)/10*Math.PI*2,x=r0*Math.cos(a0)+(r1*Math.cos(a1)-r0*Math.cos(a0))*f,y=r0*Math.sin(a0)+(r1*Math.sin(a1)-r0*Math.sin(a0))*f;return Math.hypot(x,y)};
  const burst=o=>{o.burst=true;
    const sp=F*rand(6.2,7.4),k=Math.round(90/Math.sqrt(texts.length))+30;
    if(o.type==="peony"){for(let j=0;j<k;j++){const a=j/k*6.283+rand(-.05,.05),v=sp*rand(.55,1);spark(o,Math.cos(a)*v,Math.sin(a)*v,{tw:Math.random()<.3})}
      for(let j=0;j<k*.35;j++){const a=rand(0,6.283),v=sp*rand(.2,.4);spark(o,Math.cos(a)*v,Math.sin(a)*v,{col:o.c2})}}
    else if(o.type==="willow"){for(let j=0;j<k;j++){const a=rand(0,6.283),v=sp*rand(.35,.75);
      spark(o,Math.cos(a)*v,Math.sin(a)*v-sp*.1,{col:j%5?"#ffd27a":"#fff3cf",max:rand(2000,2700),drag:1.5,grav:.8,streak:true,r:F*rand(.025,.04)})}}
    else if(o.type==="ring"){const tilt=rand(-.6,.6),ct=Math.cos(tilt),st=Math.sin(tilt);
      for(let j=0;j<k;j++){const a=j/k*6.283,v=sp*rand(.82,.9),x=Math.cos(a)*v,y=Math.sin(a)*v*.42;spark(o,x*ct-y*st,x*st+y*ct,{r:F*.05})}
      for(let j=0;j<16;j++){const a=rand(0,6.283),v=sp*rand(.05,.2);spark(o,Math.cos(a)*v,Math.sin(a)*v,{col:o.c2,max:rand(700,1000)})}}
    else if(o.type==="star"){const rot=rand(-.3,.3);
      for(let j=0;j<k*1.2;j++){const a=j/(k*1.2)*6.283,v=sp*.95*starR(a);spark(o,Math.cos(a+rot)*v,Math.sin(a+rot)*v,{r:F*.05,drag:2.6,grav:.6})}}
    else if(o.type==="crackle"){for(let j=0;j<k*1.3;j++){const a=rand(0,6.283),v=sp*rand(.3,1);
      spark(o,Math.cos(a)*v,Math.sin(a)*v,{col:j%3?"#fff6dd":"#ffe7a8",r:F*rand(.02,.035),tw:true,crackle:true,max:rand(1000,1400)})}}
    else{for(let j=0;j<k;j++){const a=j/k*6.283+rand(-.04,.04),v=sp*rand(.6,1);spark(o,Math.cos(a)*v,Math.sin(a)*v,{col2:o.c2,streak:true,r:F*.04})}}
    for(let j=0;j<18;j++){const a=rand(0,6.283),v=F*rand(.6,1.6);spark(o,Math.cos(a)*v,Math.sin(a)*v,{max:rand(500,800),col:"#fff6dd",r:F*.05,drag:3})}
    const fl=c.el("i","fw-flash");fl.style.cssText+=`left:${o.x}px;top:${o.y}px;width:${F*6}px;height:${F*6}px`;
    fl.animate([{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:650,fill:"forwards"});
    o.card.animate([{transform:"scale(.2)",opacity:0,filter:"brightness(3)"},{transform:"scale(1.12)",opacity:1,offset:.55},{transform:"none",opacity:1,filter:"none"}],{duration:Math.min(600,D*.25),easing:"ease-out",fill:"forwards"})};
  R.forEach(o=>c.at(o.lock,()=>burst(o)));
  await c.loop((t,dt)=>{if(t>D)return false;const s=dt/1000;
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";
    // Rockets: a bright head slowing as it climbs, a trail of sparks behind it.
    R.forEach(o=>{if(o.burst||t<o.go)return;const q=clamp((t-o.go)/o.rise,0,1),e=1-(1-q)**2.2,L=o.launch;
      let x=o.x0+(o.x-o.x0)*e+Math.sin(t/60+o.wob)*F*.03*(1-q);const y=H+F*.5+(o.y-H-F*.5)*e;
      if(L==="arc")x=o.x0+(o.x-o.x0)*(1-(1-q)**1.1);
      else if(L==="spiral")x=o.x+Math.sin(q*17+o.wob)*F*.4*(1-q*.85);
      const tr=(n,col,r,mx,sp,tw)=>{for(let j=0;j<n;j++)P.push({x:x+rand(-1,1)*F*.03,y:y+rand(0,1)*F*.1,vx:rand(-sp,sp)*F,vy:rand(.3,1.2)*F,life:0,max:rand(mx*.6,mx),col,r,tw,drag:1,grav:1})};
      if(L==="comet")tr(4,o.c1,F*.05,650,.25,false);
      else if(L==="glitter")tr(3,"#ffffff",F*.025,500,.9,true);
      else if(L==="spiral")tr(2,"#cfe6ff",F*.032,420,.2,false);
      else tr(2,"#ffd9a0",F*.03,L==="arc"?520:420,.3,false);
      const hr=F*(L==="comet"?.34:L==="glitter"?.16:.22),gr=g.createRadialGradient(x,y,0,x,y,hr);gr.addColorStop(0,"rgba(255,250,235,1)");gr.addColorStop(.4,"rgba(255,214,140,.6)");gr.addColorStop(1,"rgba(255,180,90,0)");
      g.fillStyle=gr;g.beginPath();g.arc(x,y,hr,0,7);g.fill();
      if(L==="comet"){g.globalAlpha=.55;g.fillStyle=o.c1;g.beginPath();g.arc(x,y,hr*.6,0,7);g.fill();g.globalAlpha=1}});
    for(let j=P.length-1;j>=0;j--){const q=P[j];q.life+=dt;if(q.life>q.max){P.splice(j,1);continue}
      const f=q.life/q.max,dr=Math.exp(-q.drag*s);q.vx*=dr;q.vy=q.vy*dr+F*1.1*(q.grav??1)*s;q.x+=q.vx*s;q.y+=q.vy*s;
      // Crackle: halfway through, each glitter spark pops into a few tiny ones.
      if(q.crackle&&f>.55){q.crackle=false;for(let m=0;m<3;m++){const a=rand(0,6.283),v=F*rand(.6,1.4);P.push({x:q.x,y:q.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:rand(220,380),col:"#ffffff",r:F*.022,tw:false,drag:3,grav:.3})}}
      let a=1-f*f;if(q.tw&&f>.4)a*=.4+.6*Math.abs(Math.sin(q.life/45+j));
      const col=q.col2&&f>.5?q.col2:q.col;g.globalAlpha=a;
      if(q.streak){g.strokeStyle=col;g.lineWidth=q.r*1.6*(1-f*.4);g.lineCap="round";g.beginPath();g.moveTo(q.x-q.vx*.05,q.y-q.vy*.05);g.lineTo(q.x,q.y);g.stroke()}
      else{g.fillStyle=col;g.beginPath();g.arc(q.x,q.y,q.r*(1-f*.5),0,7);g.fill()}}
    g.globalAlpha=1;g.globalCompositeOperation="source-over"});
});

/* ===== G11. Sky lanterns — released one at a time, each carrying a number up into the night ===== */
def("lanterns","ปล่อยโคมลอย","ท้องฟ้ายามค่ำ โคมลอยดวงเล็กๆ ลอยอยู่ไกลๆ แล้วโคมยี่เป็งดวงใหญ่ค่อยๆ ลอยขึ้นจากด้านล่างทีละดวง แต่ละดวงมีหมายเลขผู้ได้รับรางวัลเขียนไว้ โยกเบาๆ ไปตามลม แล้วลอยนิ่งเรียงกันกลางฟ้า","one","lightup","glitter",async c=>{
  const {W,H,SH,D,texts,cols,rows}=c;
  const Lw=Math.min(W*.88/cols*.64,H*(rows>1?.38:.6)/1.4),Lh=Lw*1.4,GX=Math.min(W*.9/cols,Lw*1.5);
  const YS=rows>1?[H*.35,H*.74]:[H*.52];
  const dim=c.el("i","spk-dim");dim.animate([{opacity:0},{opacity:.6,offset:.12},{opacity:.6,offset:.9},{opacity:.25}],{duration:D,fill:"forwards"});
  // Far-off lanterns drifting up behind, small and soft.
  const {g}=c.canvas(),far=Array.from({length:18},()=>({x:rand(.04,.96)*W,y:rand(.12,1.1)*H,s:rand(.01,.026)*W,v:rand(.02,.045)*H,ph:rand(0,6)}));
  // Slow ascents: each lantern takes most of the show to rise, released in turn.
  const RISE=D*.62,locks=c.seq(.64,.93);
  const Lt=texts.map((t,i)=>{const {k,m}=c.spot(i),x=W/2+(k-(m-1)/2)*GX,y=YS[c.line(i)];
    const e=c.el("div","lan");e.style.cssText+=`width:${Lw}px;height:${Lh}px;left:${x}px;top:${y}px`;
    c.el("i","lan-halo",e);c.el("div","lan-svg",e,lantern());
    const num=c.el("div","lan-num",e);const card=c.card(num,Math.min(c.cfit(Lw*.8),Lh*.22),t);card.classList.add("lan-ink");
    c.final(i,card,{color:"#6a2408",bg:"linear-gradient(#fff1c9,#ffc36a)"});
    e.style.opacity=0;
    return {e,fire:e.querySelector(".lan-fire"),x,y,lock:locks[i],go:Math.max(0,locks[i]-RISE),x0:x+rand(-.5,.5)*Lw,ph:rand(0,6),card,arrived:false}});
  Lt.forEach(o=>c.at(o.lock,()=>{o.arrived=true;
    o.card.animate([{filter:"brightness(1)"},{filter:"brightness(1.5)"},{filter:"none"}],{duration:600});
    o.e.querySelector(".lan-halo").animate([{opacity:.75,transform:"translate(-50%,-50%) scale(1)"},{opacity:1,transform:"translate(-50%,-50%) scale(1.2)"},{opacity:.8,transform:"translate(-50%,-50%) scale(1)"}],{duration:800,easing:"ease-out"})}));
  await c.loop(t=>{if(t>D)return false;
    g.clearRect(0,0,W,H);
    far.forEach(f=>{const y=f.y-f.v*t/1000,x=f.x+Math.sin(t/1100+f.ph)*f.s*.6,s=f.s;
      const gr=g.createRadialGradient(x,y+s*.3,0,x,y+s*.3,s*2.4);gr.addColorStop(0,"rgba(255,200,120,.3)");gr.addColorStop(1,"rgba(255,170,80,0)");g.fillStyle=gr;g.beginPath();g.arc(x,y+s*.3,s*2.4,0,7);g.fill();
      // a tiny domed lantern
      g.fillStyle="rgba(255,206,130,.9)";g.beginPath();g.moveTo(x-s*.36,y+s*.7);g.lineTo(x+s*.36,y+s*.7);g.quadraticCurveTo(x+s*.62,y-s*.1,x+s*.5,y-s*.45);g.quadraticCurveTo(x,y-s*.95,x-s*.5,y-s*.45);g.quadraticCurveTo(x-s*.62,y-s*.1,x-s*.36,y+s*.7);g.fill()});
    Lt.forEach(o=>{if(t<o.go)return;
      // A gentle rise that slows to a hover, swaying on the breeze.
      const q=clamp((t-o.go)/(o.lock-o.go),0,1),e=Math.sin(q*Math.PI/2)**1.4;
      const sway=Math.sin(t/900+o.ph)*Lw*.08*(1-e*.7);
      const x=o.x0+(o.x-o.x0)*e+sway,y=o.y+(H*.62+Lh)*(1-e)+(o.arrived?Math.sin(t/800+o.ph)*Lh*.02:0);
      o.e.style.opacity=clamp(q/.12,0,1);
      o.e.style.transform=`translate(calc(-50% + ${x-o.x}px),calc(-50% + ${y-o.y}px)) rotate(${Math.sin(t/900+o.ph+.6)*3.5*(1-e*.6)}deg)`;
      o.fire.style.opacity=.8+.2*Math.sin(t/70+o.ph)*Math.sin(t/41)});
  });
});

/* ===== G12. Instant camera (from polaroid) ===== */
const plCam=id=>`<svg viewBox="0 0 160 120"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1e3"/><stop offset="1" stop-color="#d6c9ae"/></linearGradient><radialGradient id="${id}l" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#7593a3"/><stop offset=".45" stop-color="#1f2e37"/><stop offset="1" stop-color="#070b0e"/></radialGradient></defs><rect x="4" y="12" width="152" height="104" rx="16" fill="url(#${id}b)"/><path d="M4 46 V28 Q4 12 20 12 H140 Q156 12 156 28 V46Z" fill="#2c2a27"/><path d="M20 14 H140" stroke="#5a5650" stroke-width="2" stroke-linecap="round"/><rect x="4" y="46" width="152" height="5" fill="#c8312f"/><rect x="4" y="51" width="152" height="3" fill="#c9a24f"/><rect x="18" y="20" width="24" height="17" rx="4" fill="#0f1518" stroke="#4a4844" stroke-width="2"/><rect x="22" y="23" width="9" height="5" rx="2" fill="#5d7480" opacity=".6"/><rect x="110" y="19" width="34" height="19" rx="3" fill="#cfd8db" stroke="#4a4844" stroke-width="2"/><path d="M114 24H140M114 28.5H140M114 33H140" stroke="#9aa6aa" stroke-width="1.2"/><rect class="pl-flw" x="110" y="19" width="34" height="19" rx="3" fill="#fffef5" opacity="0"/><circle cx="80" cy="78" r="31" fill="#1b1a18"/><circle cx="80" cy="78" r="26" fill="#3d3b37" stroke="#57544e" stroke-width="1.5"/><circle cx="80" cy="78" r="19" fill="url(#${id}l)"/><circle cx="80" cy="78" r="7" fill="#05080a" opacity=".65"/><ellipse cx="72.5" cy="70.5" rx="6.5" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 72.5 70.5)"/><circle class="pl-btn" cx="135" cy="78" r="7.5" fill="#c8312f" stroke="#8e1f1d" stroke-width="2"/><rect x="26" y="105" width="108" height="6" rx="3" fill="#121110"/><radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fffdf4" stop-opacity=".9"/><stop offset=".45" stop-color="#eaf4ff" stop-opacity=".35"/><stop offset="1" stop-color="#eaf4ff" stop-opacity="0"/></radialGradient><g class="pl-glint" opacity="0"><circle cx="127" cy="28.5" r="58" fill="url(#${id}g)"/><path d="M127 -14 L129.5 26 L170 28.5 L129.5 31 L127 71 L124.5 31 L84 28.5 L124.5 26Z" fill="#fff" opacity=".85"/><rect x="110" y="19" width="34" height="19" rx="3" fill="#fff"/></g></svg>`;
let plN=0;
def("polaroid","กล้องโพลารอยด์","กล้องโพลารอยด์ถ่ายทีละรูป กดชัตเตอร์ เลนส์วิบเบาๆ รูปเลื่อนออกจากกล้องแล้วลอยไปเรียงทีละใบ ภาพค่อยๆ ชัดจนเห็นหมายเลข แล้วการ์ดล้างสีออกมาตามลำดับรูป","one","develop","confetti",async c=>{
  const {W,H,SH,D,n,texts}=c,id="gpl"+ ++plN;
  const u=Math.min(W*.9/(c.cols*8.4+(c.cols-1)*1.2),SH*.92/(c.rows*10+(c.rows-1)*1.2)),R=c.rowEls("plrow",1.2*u);
  R.forEach(r=>r.style.cssText+=`font-size:${u}px;gap:${1.2*u}px`);
  const scenes=shuffle([...PL_SCENES]);
  const P=texts.map((t,i)=>{const g=c.el("div","pl-g",R[c.line(i)]),photo=c.el("div","pl-photo",g),img=c.el("div","pl-img",photo);
    c.el("div","pl-scene",img,scenes[i%scenes.length].replace(/id="pls|url\(#pls/g,m=>m+id+"x"+i+"_"));
    const card=c.card(img,c.cfit(u*7.4*.88),t);c.final(i,card);
    const dev=c.el("i","pl-dev",img),sheen=c.el("i","pl-sheen",photo);c.el("div","pl-cap",photo,"Christmas "+new Date().getFullYear());
    return {g,dev,sheen,rot:n>1?rand(-3.5,3.5):0}});
  const cu=Math.min(SH*.55/7.5,W*.42/10),cam=c.el("div","pl-cam",null,plCam(id)),body=cam.firstChild;
  cam.style.cssText+=`font-size:${cu}px;left:${W/2-5*cu}px;top:${H*.5-3.75*cu}px`;
  const slot={x:W/2,y:H*.5-3.75*cu+7.2*cu};
  cam.animate([{transform:"translateY(1.4em)",opacity:0},{transform:"none",opacity:1}],{duration:.12*D,easing:"cubic-bezier(.2,.8,.3,1)"});
  // One shot per photo: press, flash, and the print slides out of the slot and up into
  // its place in the row while it develops. The camera leaves after the last shot.
  // No full-stage flash (too harsh for the audience): just a burst of light from
  // the camera's flash window.
  const shots=c.seq(.14,.6),btn=cam.querySelector(".pl-btn"),flw=cam.querySelector(".pl-flw"),glint=cam.querySelector(".pl-glint"),FLY=.27*D;
  shots.forEach((s,i)=>{const o=P[i];
    c.at(Math.max(0,s-90),()=>btn.animate([{transform:"none"},{transform:"scale(.72)"},{transform:"none"}],{duration:180}));
    c.at(s,()=>{glint.animate([{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:380,easing:"ease-out"});
      flw.animate([{opacity:0},{opacity:.7,offset:.15},{opacity:0}],{duration:260});
      body.animate([{transform:"none"},{transform:"translateY(.12em) scale(.985)"},{transform:"none"}],{duration:200,easing:"ease-out"})});
    const r=c.rel(o.g),dx=slot.x-r.x,dy=slot.y-r.y;
    o.g.animate([{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:0},{transform:`translate(${dx}px,${dy+u*1.5}px) scale(.4)`,opacity:1,offset:.2},
      {transform:`translate(${dx*.1}px,${-u*.4}px) scale(1.03) rotate(${o.rot-3}deg)`,offset:.72},{transform:`rotate(${o.rot}deg)`}],
      {delay:s+60,duration:FLY,easing:"cubic-bezier(.3,.6,.35,1)",fill:"both"});
    o.dev.animate([{opacity:1,backgroundColor:"#3f4d56"},{opacity:.86,backgroundColor:"#4a4840",offset:.35},{opacity:0,backgroundColor:"#6b5134"}],{delay:s+.08*D,duration:.24*D,easing:"cubic-bezier(.4,0,.6,1)",fill:"both"});
    o.sheen.animate([{transform:"translateX(-130%) skewX(-18deg)",opacity:0},{opacity:1,offset:.3},{transform:"translateX(130%) skewX(-18deg)",opacity:0}],{delay:s+.3*D,duration:.14*D,easing:"ease-in-out"})});
  cam.animate([{transform:"none",opacity:1},{transform:"translateY(-3em) scale(.9)",opacity:0}],{delay:shots[shots.length-1]+.1*D,duration:.13*D,easing:"cubic-bezier(.5,0,.75,.4)",fill:"forwards"});
  await c.wait(D);
});

/* ===== Darts, rubber stamp, sparklers and paper planes ===== */
/* Their props, copied from engine.js (sparkler, plane). */
const PEN = {
  0: "M30 4 C50 4 56 28 56 50 C56 74 48 96 30 96 C12 96 4 74 4 50 C4 28 10 4 30 4",
  1: "M13 23 L37 5 L37 96",
  2: "M7 25 C9 11 19 4 31 4 C45 4 54 13 54 26 C54 44 34 60 7 95 L57 95",
  3: "M8 17 C13 8 21 4 30 4 C44 4 52 13 52 25 C52 38 42 46 26 47 C44 47 56 57 56 71 C56 87 44 96 29 96 C19 96 10 92 5 83",
  4: "M43 96 L43 5 L4 67 L58 67",
  5: "M52 6 L15 6 L10 46 C16 40 23 38 31 38 C47 38 56 51 56 66 C56 84 44 96 28 96 C18 96 10 92 5 84",
  6: "M49 11 C44 6 37 4 31 4 C14 4 6 26 6 54 C6 82 16 96 31 96 C46 96 55 84 55 69 C55 54 45 44 31 44 C18 44 8 53 6 64",
  7: "M4 6 L56 6 L23 96",
  8: "M30 48 C17 48 9 40 9 27 C9 14 18 4 30 4 C42 4 51 14 51 27 C51 40 43 48 30 48 C15 48 5 58 5 72 C5 86 16 96 30 96 C44 96 55 86 55 72 C55 58 45 48 30 48",
  9: "M54 36 C52 47 42 56 29 56 C15 56 6 46 6 31 C6 15 16 4 30 4 C46 4 54 18 54 40 C54 70 45 96 28 96 C20 96 13 93 9 87",
};
const PP_FROM = [
  [
    [152, 50],
    [6, 44],
    [62, 58],
    [62, 58],
  ],
  [
    [152, 50],
    [62, 58],
    [44, 86],
    [44, 86],
  ],
  [
    [152, 50],
    [14, 14],
    [62, 58],
    [62, 58],
  ],
];
const PP_TO = [
  [
    [80, 55],
    [10, 55],
    [10, 105],
    [80, 105],
  ],
  [
    [150, 55],
    [80, 55],
    [80, 105],
    [150, 105],
  ],
  [
    [150, 5],
    [10, 5],
    [10, 55],
    [150, 55],
  ],
];
const PP_COL = [
  ["#e4d9bf", "#f7f0e0"],
  ["#cdbf99", "#f3ebd8"],
  ["#fffdf6", "#fbf6ea"],
];
const mixHex = (a, b, f) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * (1 - f) +
          parseInt(b.slice(i, i + 2), 16) * f,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

// A scene laid out in em, sized to fit the stage.
function emWrap(c, cls, wEm, hEm, fw = 0.92) {
  const u = Math.min((c.W * fw) / wEm, (c.SH * 0.95) / hEm),
    wrap = c.el("div", cls, c.center());
  wrap.style.cssText += `width:${wEm}em;height:${hEm}em;font-size:${u}px`;
  return { wrap, u };
}

/* Darts: a stall at the Christmas market; one thrower, seen from behind, pops the balloons
   that hold a number, picked at random each round (dartBooth.js). */
let boothLast="";
def("darts","ปาลูกดอกใส่ลูกโป่ง","ซุ้มปาลูกโป่งในตลาดคริสต์มาส หลังคาผ้าใบลายทางมีหิมะ ไฟราวกะพริบ ลูกโป่งติดเต็มผนังไม้ คนใส่หมวกไหมพรมปาลูกดอกทีละดอก สุ่มลูกที่โดนปาไม่ซ้ำกันทุกรอบ ลูกโป่งแตกโพละ แล้วกระดาษที่ซ่อนอยู่ข้างในคลี่ห้อยลงมาจากลูกดอก เผยหมายเลขทีละใบ","one","burst","confetti",async c=>{
  const {W,H,D,n,texts}=c,root=c.el("div","br-stage"),two=c.rows>1,STEP=W*(c.cols===2?.36:.26);
  let size=Math.min(c.cfit(STEP*.9),H*(two?.135:.17));
  // Where each slip should hang: spread out, on two lines for 4 and 5; one line goes up and
  // down. On the lower line the middle is left to the thrower.
  const up=Math.random()<.5?0:1,want=texts.map((_,i)=>{const {k,m}=c.spot(i),line=c.line(i);
    return {side:!!line,x:W/2+(k-(m-1)/2)*(line?W*.44:STEP),row:two?line*2:(i+up)%2}});
  const booth=dartBooth({root,W,H,D,top:H*.12,order:shuffle(texts.map((_,i)=>i)),hits:c.seq(.27,.83),aim:cells=>{
    // Balloons near those places, at random, whose slips will hang between the posts without
    // covering one another, and not the same ones as last round. Where a small stage has no
    // room for that, the slips are made a little smaller.
    let spare=null;
    for(let k=0;k<400;k++){
      if(k&&k%40===0&&!spare)size*=.95;
      const wide=size*(c.len*.62+.72)*1.04,far=W*.395-wide/2;
      const got=want.map(q=>shuffle(cells.filter(b=>b.row===q.row&&Math.abs(b.x-W/2)<far&&(!q.side||Math.abs(b.x-W/2)>far*.6))
        .sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x)).slice(0,3))[0]);
      if(got.includes(undefined)||got.some((a,i)=>got.some((b,j)=>j<i&&(b.row===a.row&&b.x>a.x||Math.abs(a.x-b.x)<wide&&Math.abs(a.y-b.y)<size*1.52))))continue;
      const key=got.map(b=>b.row+"-"+b.i).join();
      if(key!==boothLast){boothLast=key;return got}
      spare=got;
    }
    return spare??want.map((q,i)=>cells.filter(b=>b.row===q.row)[i])}});
  texts.forEach((t,i)=>{const h=c.el("div","db-pin",booth.tags);h.style.left=booth.pins[i].x+"px";h.style.top=booth.pins[i].y+"px";
    const card=c.card(h,size,t);card.classList.add("ink","db-slip");c.final(i,card,{bg:"#f6efdc"});booth.hang(i,card)});
  await c.loop((t,dt)=>{if(t>D)return false;booth.step(t,dt)});
});

/* Stamp: one rubber stamp, inked once, prints each number in turn along a greeting sheet. */
def("stamp","ตรายางปั๊มหมายเลข","ตรายางไม้จุ่มแท่นหมึก แล้วกระโดดปั๊มลงบนกระดาษอวยพรทีละช่องแรงๆ แต่ละครั้งที่ยกออก เห็นหมายเลขผู้ได้รับรางวัลประทับเป็นหมึกบนกระดาษ ปั๊มครบแล้วปิดท้ายด้วยตราวงกลมสีแดง Approve! ที่มุมขวาล่าง","one","stamp","confetti",async c=>{
  // Two lines of numbers get a taller sheet, so the Approve! corner stays clear.
  const n=c.n,D=c.D,S=6.4,PWm=Math.max(15.2,c.cols*S+1.4),XH=c.rows>1?1.8:0,Wem=PWm+4.8,Hem=13+XH;
  const {wrap,u}=emWrap(c,"spw",Wem,Hem);
  const paper=c.el("div","sp-paper",wrap);paper.style.width=PWm+"em";paper.style.height=9.4+XH+"em";
  c.el("div","sp-title",paper,"Merry Christmas");
  const CYs=c.rows>1?[6.2,9.4]:[7.7],X=c.texts.map((_,i)=>{const {k,m}=c.spot(i);return 2.4+PWm/2+(k-(m-1)/2)*S}),Y=c.texts.map((_,i)=>CYs[c.line(i)]),TILT=[-3,2,-2,3,-1];
  const cards=[];
  const frames=c.texts.map((t,i)=>{const f=c.el("div","sp-frame",wrap);f.style.left=X[i]+"em";f.style.top=Y[i]+"em";
    f.style.transform=`translate(-50%,-50%) rotate(${TILT[i%5]}deg)`;
    c.el("i","sp-star",f,"✦");const card=c.card(f,u*(c.rows>1?1.3:1.5),t);card.classList.add("ink","sp-ink");c.el("i","sp-star",f,"✦");
    c.final(i,card,{bg:"#f6efdc"});cards.push(card);return f});
  // Keep each print inside its own slot.
  let fw=Math.max(...frames.map(f=>f.offsetWidth))/u;
  if(fw>S*.9){const k=S*.9/fw;cards.forEach(e=>e.style.fontSize=parseFloat(e.style.fontSize)*k+"px");fw=Math.max(...frames.map(f=>f.offsetWidth))/u}
  const fh=frames[0].offsetHeight/u,W=fw+.3,H=fh+.15,PW=W*.95+.6;
  const pad=c.el("div","sp-pad",wrap);pad.style.cssText+=`left:0.4em;top:10.9em;width:${PW}em;height:1.3em`;
  const stp=c.el("div","sp-stamp",wrap);
  stp.innerHTML=`<i class="sp-knob"></i><i class="sp-neck"></i><i class="sp-block"><b>✦ NOEL ✦</b></i><i class="sp-rubber"></i>`;
  stp.style.setProperty("--w",W+"em");stp.style.setProperty("--h",H+"em");
  const rubber=stp.querySelector(".sp-rubber");
  const PAD=[.4+PW/2,11.35],LIFT=[PAD[0],PAD[1]-1.6],PRESS=X.map((x,i)=>[x,Y[i]+fh/2+.05]),ABOVE=PRESS.map(p=>[p[0],p[1]-1.7]),EXIT=[Wem+1,.5];
  const AT=c.seq(.3,.7),DN=.035*D,HD=.04*D;
  // The last press: Approve! in the paper's bottom right corner.
  const ok=c.el("div","sp-ok",wrap,"<i>★ ★ ★</i><span>Approve!</span><i>★ ★ ★</i>"),OKX=2.4+PWm-2.45,OKY=2.6+9.4+XH-2.25;
  ok.style.left=OKX+"em";ok.style.top=OKY+"em";
  const OKP=[OKX+.2,OKY+ok.offsetHeight/u/2+.05],OKA=[OKP[0],OKP[1]-1.7];
  const T1=AT[n-1]+HD+.07*D,T2=T1+DN,T3=T2+HD;let okDone=false;
  const printed=[];
  const print=i=>{printed[i]=true;const f=frames[i];f.style.opacity=1;
    f.animate([{filter:"brightness(1.7) saturate(1.3)"},{filter:"none"}],{duration:D*.3,easing:"ease-out",fill:"forwards"});
    paper.animate([{transform:"none"},{transform:"translateY(.07em) scale(.998)"},{transform:"none"}],{duration:160})};
  await c.loop(t=>{
    if(t>D)return false;
    const p=t/D;let x,y,r=-3,sq=0;
    if(p<.06){[x,y]=LIFT;r=0}
    else if(p<.11){const q=((p-.06)/.05)**2;x=LIFT[0];y=LIFT[1]+(PAD[1]-LIFT[1])*q;r=0}
    else if(p<.15){[x,y]=PAD;r=0;sq=Math.sin((p-.11)/.04*Math.PI);rubber.classList.add("inked")}
    else{
      const k=AT.findIndex(a=>t<a+HD);
      if(k<0){
        if(t<T1){const L=PRESS[n-1],q=easeInOut(clamp((t-AT[n-1]-HD)/(T1-AT[n-1]-HD),0,1));
          x=L[0]+(OKA[0]-L[0])*q;y=L[1]+(OKA[1]-L[1])*q-1.3*Math.sin(q*Math.PI);r=-3+(-9)*q}
        else if(t<T2){const q=((t-T1)/DN)**2;x=OKA[0];y=OKA[1]+(OKP[1]-OKA[1])*q;r=-12}
        else if(t<T3){[x,y]=OKP;r=-12;sq=1-.4*clamp((t-T2)/HD,0,1);
          if(!okDone){okDone=true;ok.style.opacity=1;
            ok.animate([{transform:"translate(-50%,-50%) rotate(-12deg) scale(1.15)",filter:"brightness(1.7)"},{transform:"translate(-50%,-50%) rotate(-12deg)",filter:"none"}],{duration:280,easing:"ease-out"});
            paper.animate([{transform:"none"},{transform:"translateY(.1em) scale(.996)"},{transform:"none"}],{duration:180})}}
        else{const a=easeOutCubic(clamp((t-T3)/(.05*D),0,1)),b=easeInOut(clamp((t-T3-.02*D)/Math.max(1,D-T3-.02*D),0,1));
          x=OKP[0]+(EXIT[0]-OKP[0])*b;y=OKP[1]-2.6*a+(EXIT[1]-OKP[1]+2.6)*b;r=-12+27*b}}
      else if(t<AT[k]-DN){const s0=k?AT[k-1]+HD:.15*D,from=k?PRESS[k-1]:PAD,q=easeInOut(clamp((t-s0)/Math.max(1,AT[k]-DN-s0),0,1));
        x=from[0]+(ABOVE[k][0]-from[0])*q;y=from[1]+(ABOVE[k][1]-from[1])*q-(k?1.1:2.2)*Math.sin(q*Math.PI);r=-3+(k?4:7)*Math.sin(q*Math.PI)}
      else if(t<AT[k]){const q=((t-(AT[k]-DN))/DN)**2;x=ABOVE[k][0];y=ABOVE[k][1]+(PRESS[k][1]-ABOVE[k][1])*q}
      else{[x,y]=PRESS[k];sq=1-.4*clamp((t-AT[k])/HD,0,1);if(!printed[k])print(k)}
    }
    stp.style.setProperty("--sq",sq);
    stp.style.transform=`translate(${x}em,${y}em) rotate(${r}deg)`;
  });
});

// Bright party colours, none of them the wristband orange or yellow.
const BL_BRIGHT=["#ff3d6e","#2f9bff","#22c55e","#a855f7","#ff6ec7","#06c3d8","#e8304a","#5b6cff","#14b88a","#f472d0","#38bdf8","#c026d3"];

/* Shooting range: printed balloons float over the whole stage; a candy-striped pop gun
   picks off the ones that hold a number, in a random order (balloonRange.js). */
def("gallery","ยิงลูกโป่ง","ลูกโป่งมันวาวพิมพ์ลายคริสต์มาสลอยขึ้นมาเต็มจอ ปืนจุกก๊อกลายลูกกวาดเล็งแล้วยิงทีละลูก ลูกโป่งที่ถูกยิงแตกโพละ เศษยางและกระดาษหิมะปลิวกระจาย แล้วหมายเลขผู้ได้รับรางวัลเด้งออกมาแทนที่ทีละลูก","one","pop","confetti",async c=>{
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

/* Window cleaning: the numbers are already on a grimy, fogged window pane. A spray bottle
   wets it, a can covers it in foam, then one big cloth
   wipes the whole glass in long diagonal strokes, back and forth from one corner to the
   opposite one, so the numbers come out bit by bit wherever it passes. Then a shine runs
   across the clean pane. */
const CLOTH=`<svg viewBox="0 0 120 64"><path d="M7 9 Q30 5 58 8 Q90 4 115 8 Q118 9 117 14 Q114 34 118 56 Q118 61 113 61 Q84 58 60 62 Q30 59 8 62 Q3 62 4 57 Q7 34 3 14 Q3 9 7 9Z" fill="#256a9f"/><path d="M6 5 Q32 1 60 4 Q90 0 113 4 Q117 5 116 10 Q113 30 116 51 Q116 55 112 55 Q86 52 60 56 Q32 53 9 56 Q5 56 5 52 Q8 30 3 10 Q3 6 6 5Z" fill="#4a9cd8"/><path d="M116 10 Q113 30 116 51 Q116 55 112 55 Q86 52 60 56 Q46 54.6 34 54.6 Q74 44 92 3 Q104 2.6 113 4 Q117 5 116 10Z" fill="#2f7fbd" opacity=".45"/><path d="M12 45 Q30 34 40 10M50 50 Q62 34 78 9M84 48 Q98 38 106 18" fill="none" stroke="#2a73ac" stroke-width="2.2" stroke-linecap="round" opacity=".5"/><path d="M16 46 Q34 36 45 11M54 51 Q67 36 83 10" fill="none" stroke="#a9d6f3" stroke-width="1.8" stroke-linecap="round" opacity=".6"/><path d="M9 9 Q34 5 60 8 Q88 4 111 8 Q109 30 111 50 Q86 47.5 60 51 Q32 48 10 51 Q12.5 30 9 9Z" fill="none" stroke="#d8eefb" stroke-width="1" stroke-dasharray="3 2.6" opacity=".75"/></svg>`;
// The bottle and the can face left; their nozzle tips are at NOZ, as fractions of the box.
const SPRAY=`<svg viewBox="0 0 100 170"><path d="M36 76 Q33 92 24 104 Q14 118 14 134 V154 Q14 167 27 167 H77 Q90 167 90 154 V134 Q90 118 80 104 Q71 92 68 76Z" fill="#bfe6f5"/><path d="M19 122 Q34 116 52 121 T86 119 Q90 126 90 134 V154 Q90 167 77 167 H27 Q14 167 14 154 V134 Q14 128 19 122Z" fill="#4fb3dc"/><path d="M50 78 L56 158" stroke="#ffffff66" stroke-width="3"/><rect x="28" y="126" width="48" height="30" rx="6" fill="#f7fbfc"/><path d="M52 129 Q61 141 61 146 A9 9 0 0 1 43 146 Q43 141 52 129Z" fill="#3f93d1"/><path d="M29 108 Q20 120 20 136 V150" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/><rect x="34" y="62" width="36" height="16" rx="4" fill="#e3ecef"/><path d="M40 62V78M47 62V78M54 62V78M61 62V78" stroke="#b9c9cf" stroke-width="2"/><g class="wn-trigger"><path d="M30 42 Q19 56 25 78 Q30 80 33 76 Q30 60 42 46Z" fill="#1f7f8f"/></g><path d="M12 20 H66 Q92 20 96 46 Q96 53 89 51 Q78 44 69 48 V62 H37 V46 H12Z" fill="#f7fbfc"/><path d="M12 38 H70 Q84 38 95 46 Q96 53 89 51 Q78 44 69 48 V62 H37 V46 H12Z" fill="#d3e0e5"/><rect x="2" y="22" width="13" height="20" rx="3" fill="#2a9aab"/></svg>`;
const FOAMCAN=`<svg viewBox="0 0 100 170"><path d="M30 62 Q30 48 44 46 H74 Q88 48 88 62Z" fill="#dfe8eb"/><path d="M62 46 H74 Q88 48 88 62 H68Z" fill="#b4c4ca"/><rect x="26" y="60" width="66" height="107" rx="8" fill="#2f8f78"/><path d="M76 60 H84 Q92 60 92 68 V159 Q92 167 84 167 H76Z" fill="#1f6b59"/><path d="M34 66 V160" stroke="#8fd6c2" stroke-width="5" stroke-linecap="round" opacity=".7"/><rect x="26" y="86" width="66" height="52" fill="#f7fbfc"/><rect x="76" y="86" width="16" height="52" fill="#d3e0e5"/><g fill="#bfe3ee" stroke="#5fb0c9" stroke-width="2"><circle cx="52" cy="116" r="12"/><circle cx="67" cy="107" r="7"/><circle cx="65" cy="123" r="5"/></g><path d="M46 112 Q48 108 52 108" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M48 46 V30 L6 26 Q2 26 2 22 V18 Q2 14 6 14 L62 12 Q72 12 72 22 V46Z" fill="#f7fbfc"/><path d="M48 46 V30 L6 26 Q2 26 2 22 L60 26 Q72 28 72 34 V46Z" fill="#cfdde2"/></svg>`;
const NOZ={x:.02,y:{spray:32/170,foam:20/170}};
// A heap of foam along an edge: uneven bubbles, all the shaded rims under all the white.
const SUDS=(()=>{const b=Array.from({length:34},(_,k)=>({x:4+k*3.4+rand(-1.5,1.5),y:rand(6,14),r:rand(2.5,8)}));
  return `<svg viewBox="0 0 120 20">${b.map(o=>`<circle cx="${o.x}" cy="${o.y+.9}" r="${o.r}" fill="#cfe1e8"/>`).join("")}${b.map(o=>`<circle cx="${o.x}" cy="${o.y}" r="${o.r-.5}" fill="#fbfdfe"/>`).join("")}${b.filter((_,k)=>k%3===0).map(o=>`<circle cx="${o.x}" cy="${o.y}" r="${o.r*.3}" fill="none" stroke="#c3dae3" stroke-width=".5"/>`).join("")}</svg>`})();
// A puff of foam: a heap of small bubbles, light from the top left. px: its size.
function foamPuff(px){
  const cv=document.createElement("canvas"),g=cv.getContext("2d"),R=px/2;cv.width=cv.height=px;
  const dot=(x,y,r,rim)=>{const gr=g.createRadialGradient(x-r*.2,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,"#fff");gr.addColorStop(.7,"#fcfeff");gr.addColorStop(.93,rim);gr.addColorStop(1,"rgba(225,238,243,0)");g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  // An uneven outline first, then a smooth white middle with a few soft lumps on it.
  for(let k=0;k<26;k++){const a=k*2.4+rand(-.4,.4),r=R*rand(.12,.36),q=R*rand(.86,.98)-r;dot(R+Math.cos(a)*q,R+Math.sin(a)*q,r,"#dfecf1")}
  dot(R,R,R*.8,"rgba(252,254,255,.6)");
  for(let k=0;k<9;k++){const a=rand(0,6.3),q=rand(0,.5)*R;dot(R+Math.cos(a)*q,R+Math.sin(a)*q,R*rand(.12,.3),"#eef6f9")}
  g.lineWidth=Math.max(1,px*.006);
  for(let k=0;k<34;k++){const a=rand(0,6.3),q=rand(0,.8)*R,r=R*rand(.012,.05),x=R+Math.cos(a)*q,y=R+Math.sin(a)*q;g.strokeStyle="rgba(150,185,200,.45)";g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle="#fff";g.beginPath();g.arc(x-r*.3,y-r*.3,r*.35,0,7);g.fill()}
  return cv;
}
const HOLLY=`<svg viewBox="0 0 60 40"><path d="M30 22 C22 14 10 16 4 24 C10 24 12 28 10 32 C18 32 26 30 30 22Z" fill="#2f7a4f"/><path d="M30 22 C38 14 50 16 56 24 C50 24 48 28 50 32 C42 32 34 30 30 22Z" fill="#256644"/><circle cx="27" cy="20" r="4" fill="#d2333a"/><circle cx="33" cy="19" r="3.6" fill="#e04048"/><circle cx="30" cy="25" r="3.6" fill="#c42a31"/></svg>`;
def("window","เช็ดกระจก","ทั้งจอเป็นกระจกหน้าต่างที่เลอะฝุ่นและคราบทึบจนแทบมองไม่เห็นหมายเลขที่อยู่บนกระจก ขวดสเปรย์ฉีดน้ำจนเปียกและมีหยดน้ำไหล กระป๋องโฟมฉีดโฟมขาวจนเต็มบาน แล้วผ้าผืนใหญ่ผืนเดียวปาดทแยงไปมาจนทั่ว หมายเลขค่อยๆ โผล่ตามรอยที่ผ้าปาดผ่าน ประกายวิ้งขึ้นเมื่อเห็นครบทั้งตัว สุดท้ายแสงเงาวับวิ่งผ่านกระจกทั้งบาน","one","polish","glitter",async c=>{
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
  const T0=.4*D,T1=.86*D,TURN=.016*D,ws=S.map(o=>Math.pow(Math.abs(o.b-o.a),.65)),wt=ws.reduce((a,b)=>a+b,0);
  let tt=T0;S.forEach((o,i)=>{o.t0=tt;o.t1=tt+=(T1-T0-TURN*(N-1))*ws[i]/wt;tt+=TURN});
  const sway=q=>(1-Math.cos(Math.PI*q))/2,at=(o,t)=>o.a+(o.b-o.a)*sway(clamp((t-o.t0)/(o.t1-o.t0),0,1));
  // Before the wipe, on a layer over the grime: water, then foam. The tools come in from the
  // side opposite the cloth's first corner and face it (fx turns a left-facing x round).
  const fx=x=>side>0?x:pw-x,{cv:ov,g:o2}=c.canvasIn(pane,pw,ph),dpr=cv.width/pw;ov.classList.add("wn-fog");
  const tool=(svg,h,ny)=>{const e=c.el("div","wn-tool",pane,svg),w=h*100/170;e.style.width=w+"px";e.style.height=h+"px";
    const nx=side>0?w*NOZ.x:w*(1-NOZ.x);e.style.transformOrigin=`${nx}px ${h*ny}px`;e.style.transform="translate(-999px)";
    if(side<0)e.firstElementChild.style.transform="scaleX(-1)";
    return (x,y,rot)=>{e.style.transform=`translate(${fx(x)-nx}px,${y-h*ny}px) rotate(${rot*side}deg)`}};
  const bottle=tool(SPRAY,ph*.58,NOZ.y.spray),can=tool(FOAMCAN,ph*.58,NOZ.y.foam),trigger=pane.querySelector(".wn-trigger");
  // Three squirts of water across the pane: drops fly out of the nozzle and stick, and the
  // heavy ones run down. x, y: where the nozzle is.
  const SQ=[.86,.56,.27].map((x,i)=>({t:(.04+i*.052)*D,x:x*pw,y:ph*[.4,.32,.42][i]})),PUMP=.03*D,FLY=.035*D;
  const drops=SQ.flatMap(q=>Array.from({length:95},()=>{const a=rand(0,6.3),m=Math.sqrt(Math.random()),big=Math.random()<.12;
    return {q,t0:q.t+rand(0,PUMP),x:q.x-.13*pw+Math.cos(a)*m*.25*pw,y:clamp(ph*.47+Math.sin(a)*m*ph*.52,0,ph),r:ph*(big?rand(.012,.018):rand(.004,.01)),run:big?ph*rand(.12,.4):0,w:rand(-.01,.01)*ph}}));
  const bead=document.createElement("canvas"),bg=bead.getContext("2d");bead.width=bead.height=48;
  {const gr=bg.createRadialGradient(24,27,2,24,24,22);gr.addColorStop(0,"rgba(232,246,252,.75)");gr.addColorStop(.6,"rgba(150,186,200,.6)");gr.addColorStop(.92,"rgba(52,80,94,.75)");gr.addColorStop(1,"rgba(52,80,94,0)");
    bg.fillStyle=gr;bg.beginPath();bg.arc(24,24,22,0,7);bg.fill();bg.fillStyle="#fff";bg.beginPath();bg.ellipse(17,15,5,3.4,-.6,0,7);bg.fill()}
  // The foam lands along two rows, there and back, and each puff swells where it lands.
  const F0=.205*D,F1=.345*D,SWELL=.05*D,JET=.018*D,puffs=[0,1,2].map(()=>foamPuff(Math.round(ph*.42*dpr))),bits=[0,1,2].map(()=>foamPuff(Math.round(ph*.05*dpr)));
  const foamAt=t=>{const q=clamp((t-F0)/(F1-F0),0,1)*2;return q<1?{x:pw*(1.02-1.04*q),y:ph*(.24+.05*Math.sin(q*12))}:{x:pw*(-.02+1.04*(q-1)),y:ph*(.77+.05*Math.sin(q*12))}};
  // Every other one lands towards the middle, where the two rows meet.
  const NB=Math.round(pw/ph*36),foam=Array.from({length:NB},(_,k)=>{const t0=F0+(F1-F0)*k/(NB-1),p=foamAt(t0);
    return {t0,x:p.x+rand(-.05,.05)*ph,y:p.y+(k%2?(p.y<ph/2?1:-1)*rand(.12,.22):(p.y<ph/2?-1:1)*rand(.03,.2))*ph,r:ph*rand(.165,.215),img:puffs[k%3],rot:rand(0,6.3)}});
  const damp=document.createElement("canvas"),mg=damp.getContext("2d");damp.width=damp.height=128;
  {const gr=mg.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,"rgba(58,82,88,.34)");gr.addColorStop(.6,"rgba(58,82,88,.24)");gr.addColorStop(1,"rgba(58,82,88,0)");mg.fillStyle=gr;mg.fillRect(0,0,128,128)}
  // Puffs that have finished swelling are kept here, so only the growing ones are redrawn.
  const coat=document.createElement("canvas"),kg=coat.getContext("2d");coat.width=ov.width;coat.height=ov.height;kg.scale(dpr,dpr);
  const shade=(q,x,y,z)=>{q.fillStyle="rgba(108,140,152,.32)";q.beginPath();q.arc(x,y+z*.13,z*.93,0,7);q.fill()};
  const puff=(q,f,x,y,z)=>{q.save();q.translate(x,y);q.rotate(f.rot*.12);q.drawImage(f.img,-z,-z,z*2,z*2);q.restore()};
  let set=0;
  const REACH=.17*ph;
  const wet=t=>{
    o2.clearRect(0,0,pw,ph);
    for(const q of SQ){const k=clamp((t-q.t-FLY)/(.05*D),0,1);if(!k)continue;
      // The dirt darkens where it is wet.
      o2.globalAlpha=k;o2.drawImage(damp,fx(q.x-.13*pw)-pw*.3,-ph*.15,pw*.6,ph*1.24);o2.globalAlpha=1}
    o2.lineCap="round";
    for(const p of drops){const q=(t-p.t0)/FLY;if(q<=0)continue;const x=fx(p.x);
      if(q<1){const e=1-(1-q)*(1-q);o2.fillStyle="rgba(235,248,255,.9)";o2.beginPath();o2.arc(fx(p.q.x+(p.x-p.q.x)*e),p.q.y+(p.y-p.q.y)*e,p.r*(.35+.4*q),0,7);o2.fill();continue}
      const run=p.run*easeInOut(clamp((t-p.t0-FLY)/(.2*D),0,1)),y=p.y+run,r=p.r*(1+.5*Math.max(0,1-(q-1)*1.5));
      if(run>1){o2.strokeStyle="rgba(196,222,232,.42)";o2.lineWidth=p.r*.9;o2.beginPath();o2.moveTo(x,p.y);o2.quadraticCurveTo(x+p.w,p.y+run/2,x,y);o2.stroke()}
      o2.drawImage(bead,x-r,y-r*1.1,r*2,r*2.3)}
    // A mist in front of the nozzle while it squirts.
    for(const q of SQ){const k=(t-q.t)/PUMP;if(k<=0||k>=1.6)continue;const a=.4*Math.sin(Math.PI*k/1.6),R=ph*(.2+.14*k),x=fx(q.x-R*.7),gr=o2.createRadialGradient(fx(q.x),q.y,0,x,q.y,R);gr.addColorStop(0,`rgba(240,250,255,${a})`);gr.addColorStop(1,"rgba(240,250,255,0)");o2.fillStyle=gr;o2.beginPath();o2.arc(x,q.y,R,0,7);o2.fill()}
    // The foam: every puff's cool shadow goes under all the others, so the heaps read as
    // one thick coat.
    for(;set<NB&&t>=foam[set].t0+JET+SWELL;set++){const f=foam[set],x=fx(f.x),y=f.y+ph*.02;
      kg.globalCompositeOperation="destination-over";shade(kg,x,y,f.r);kg.globalCompositeOperation="source-over";puff(kg,f,x,y,f.r)}
    const grow=[];
    for(let k=set;k<NB&&t>foam[k].t0;k++){const f=foam[k],land=(t-f.t0)/JET;
      if(land<1){const n=foamAt(f.t0);grow.push([f,fx(n.x+REACH*(1-land)+(f.x-n.x)*land),n.y+(f.y-n.y)*land,f.r*(.12+.2*land),0])}
      else{const q=clamp((t-f.t0-JET)/SWELL,0,1);grow.push([f,fx(f.x),f.y+ph*.02*q,f.r*(.32+.68*(1-Math.pow(1-q,3))),1])}}
    for(const [,x,y,z,on] of grow)if(on)shade(o2,x,y,z);
    if(set)o2.drawImage(coat,0,0,pw,ph);
    for(const [f,x,y,z] of grow)puff(o2,f,x,y,z);
  };
  const tools=t=>{
    // Bottle: in from the side, a stop at each squirt with a kick, and off past the far side.
    const pts=[{t:0,x:pw*1.02+ph*.1,y:ph*.55},...SQ.map(q=>({t:q.t-.006*D,x:q.x,y:q.y,end:q.t+PUMP*.7})),{t:.215*D,x:-ph*.6,y:ph*.6}];
    let i=1;while(i<pts.length-1&&t>pts[i].end)i++;
    const a=pts[i-1],b=pts[i],s=a.end??a.t,q=easeInOut(clamp((t-s)/(b.t-s),0,1)),hit=SQ.reduce((m,z)=>Math.max(m,t>z.t&&t<z.t+PUMP*1.5?Math.sin(Math.PI*(t-z.t)/(PUMP*1.5)):0),0);
    bottle(a.x+(b.x-a.x)*q+hit*ph*.015,a.y+(b.y-a.y)*q,-8+hit*7);trigger.style.transform=`rotate(${-16*hit}deg)`;
    // Can: its nozzle stays a little behind where the foam lands, shaking as it sprays.
    const n=foamAt(t),inn=easeOutCubic(clamp((t-(F0-.04*D))/(.04*D),0,1)),out=clamp((t-F1)/(.045*D),0,1),sh=t>F0&&t<F1?Math.sin(t*.09)*ph*.004:0;
    can(n.x+REACH+(1-inn)*ph*.5+out*out*ph*.7,n.y+sh,-6);
  };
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
      tools(t);wet(Math.min(t,T0));
      // The water and foam become part of what the cloth wipes off.
      if(t>=T0){baked=true;g.drawImage(ov,0,0,pw,ph);ov.remove()}
    }
    for(const o of S)if(t>o.t0&&!o.done)wipe(o,t);
    const w=where(t),v=pb==null||!dt?0:(w.b-pb)/dt/ph*1000;pb=w.b;lean+=(clamp(v*2.2,-9,9)-lean)*Math.min(1,dt/70);
    cloth.style.transform=`translate(${w.s*nv.x+w.b*d.x-CWpx/2}px,${w.s*nv.y+w.b*d.y-CHpx/2}px) rotate(${tilt+lean}deg)`;
    // Foam gathers on the cloth's leading edge.
    suds[0].style.opacity=clamp(v*2,0,1);suds[1].style.opacity=clamp(-v*2,0,1);
  });
});

/* Sparklers: one lit sparkler per number, all writing at once in the dark. */
def("sparkler","ไฟเย็นเขียนตัวเลข","ไฟรอบตัวหรี่ลง ไฟเย็นหลายก้านลากเส้นแสงเขียนหมายเลขพร้อมกัน ก้านละหนึ่งเบอร์ สะเก็ดไฟแตกเป็นประกายดาว แล้วเส้นแสงค่อยๆ เย็นลงกลายเป็นหมายเลขผู้ได้รับรางวัล","all","lightup","glitter",async c=>{
  const n=c.n,D=c.D,F=Math.min(c.W*.9/(c.cols*(c.len*.62+.72)+(c.cols-1)*.3),c.SH*(c.rows>1?.3:.42)),
    font=`800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
  await Promise.race([document.fonts.load(font,c.texts.join("")),c.wait(200)]);
  if(!c.alive())throw "abort";
  const dim=c.el("i","spk-dim"),R=c.rowEls("",.15*F);
  R.forEach(r=>r.style.cssText=`display:flex;gap:${.3*F}px`);
  const cards=c.texts.map((t,i)=>{const e=c.card(R[c.line(i)],F,t);e.classList.add("spk-card");e.style.opacity=0;c.final(i,e);return e});
  const mg=document.createElement("canvas").getContext("2d");mg.font=font;
  const m=mg.measureText("0123456789"),cap=m.actualBoundingBoxAscent,sp=.015*F,sy=cap/100;
  const pens=c.texts.map((text,ci)=>{
    const digits=[...text],len=digits.length,R=c.rel(cards[ci]),adv=mg.measureText(text).width/len+sp,
      top=R.y-R.h/2+.1*F+(1.1*F-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent-cap,
      left=R.x-R.w/2+.36*F,sx=Math.min(sy*1.3,(adv-sp)*.8/60),sw=(sx+sy)/2,
      ox=i=>left+mg.measureText(text.slice(0,i)).width+i*sp+(mg.measureText(digits[i]).width-60*sx)/2;
    return {digits,len,sx,sw,ox,top,R};
  });
  const lines=c.el("div","spk-lines",null,`<svg width="${c.W}" height="${c.H}">${pens.map(pn=>pn.digits.map((d,i)=>`<g transform="matrix(${pn.sx} 0 0 ${sy} ${pn.ox(i)} ${pn.top})"><path d="${PEN[d]}" stroke="#ff9d2e" stroke-opacity=".16" stroke-width="${.17*F/pn.sw}"/><path d="${PEN[d]}" stroke="#ffc46b" stroke-opacity=".42" stroke-width="${.075*F/pn.sw}"/><path d="${PEN[d]}" stroke="#fffaf0" stroke-width="${.03*F/pn.sw}"/></g>`).join("")).join("")}</svg>`);
  const groups=[...lines.querySelectorAll("g")];let gi=0;
  const W0=.08*D,W1=.66*D,OUT=W1+.22*D;
  pens.forEach((pn,ci)=>{
    pn.P=pn.digits.map((_,i)=>{const ps=[...groups[gi++].querySelectorAll("path")],L=ps[0].getTotalLength();
      ps.forEach(e=>{e.style.strokeDasharray=`${L} ${L}`;e.style.strokeDashoffset=L});
      const at=f=>{const q=ps[0].getPointAtLength(f*L);return [pn.ox(i)+pn.sx*q.x,pn.top+sy*q.y]};
      return {ps,L,at,done:false}});
    pn.seq=[];pn.P.forEach((o,i)=>{pn.seq.push({o,w:o.L*pn.sw});if(i<pn.len-1)pn.seq.push({from:o,to:pn.P[i+1],w:.4*F})});
    pn.total=pn.seq.reduce((a,s)=>a+s.w,0);
    pn.w0=W0+ci*.025*D;
    pn.S0=[pn.R.x+.6*F,c.H*1.08];pn.S1=[pn.R.x+.9*F,c.H*1.18];pn.prev=pn.S0;
  });
  const pen=(pn,t)=>{
    if(t<pn.w0){const q=easeOutCubic(clamp(t/pn.w0,0,1)),a=pn.P[0].at(0);return [pn.S0[0]+(a[0]-pn.S0[0])*q,pn.S0[1]+(a[1]-pn.S0[1])*q]}
    if(t>=W1){pn.P.forEach(o=>o.ps.forEach(e=>e.style.strokeDashoffset=0));
      const q=clamp((t-W1)/(OUT-W1),0,1)**2,a=pn.P[pn.len-1].at(1);return [a[0]+(pn.S1[0]-a[0])*q,a[1]+(pn.S1[1]-a[1])*q]}
    let d=(t-pn.w0)/(W1-pn.w0)*pn.total;
    for(const s of pn.seq){
      if(d>s.w){d-=s.w;if(s.o&&!s.o.done){s.o.done=true;s.o.ps.forEach(e=>e.style.strokeDashoffset=0)}continue}
      const f=d/s.w;
      if(s.o){s.o.ps.forEach(e=>e.style.strokeDashoffset=s.o.L*(1-f));return s.o.at(f)}
      const a=s.from.at(1),b=s.to.at(0),e=easeInOut(f);
      return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-Math.sin(Math.PI*f)*.16*F];
    }
    return pn.P[pn.len-1].at(1);
  };
  const {g}=c.canvas(),k=F/200,sparks=[],COLS=["#fffaf0","#ffe7a8","#ffc46b"],rate=.85/Math.sqrt(n);
  await c.loop((t,dt)=>{
    if(t>D)return false;
    g.clearRect(0,0,c.W,c.H);
    pens.forEach((pn,ci)=>{
      const [x,y]=pen(pn,t),a=.98+Math.sin(t/260+ci)*.05,L=1.3*F,cx=Math.cos(a),cy=Math.sin(a);
      g.globalCompositeOperation="source-over";g.lineCap="round";
      g.strokeStyle="#c9ccc8";g.lineWidth=Math.max(1.2,.012*F);g.beginPath();g.moveTo(x+cx*L*.5,y+cy*L*.5);g.lineTo(x+cx*L,y+cy*L);g.stroke();
      g.strokeStyle="#7f7b74";g.lineWidth=Math.max(2.4,.03*F);g.beginPath();g.moveTo(x+cx*.07*F,y+cy*.07*F);g.lineTo(x+cx*L*.5,y+cy*L*.5);g.stroke();
      g.strokeStyle="#2a2420";g.beginPath();g.moveTo(x,y);g.lineTo(x+cx*.07*F,y+cy*.07*F);g.stroke();
      g.globalCompositeOperation="lighter";
      if(t<OUT){
        const cnt=dt*rate*(t>OUT-.08*D?.5:1);
        for(let j=0;j<cnt;j++){const f=Math.random(),an=rand(0,Math.PI*2),v=rand(.04,.4)*k;
          sparks.push({x:pn.prev[0]+(x-pn.prev[0])*f,y:pn.prev[1]+(y-pn.prev[1])*f,vx:Math.cos(an)*v,vy:Math.sin(an)*v,age:0,life:rand(90,320),br:Math.random()<.2})}
        const gl=g.createRadialGradient(x,y,0,x,y,.26*F);
        gl.addColorStop(0,"rgba(255,236,190,.75)");gl.addColorStop(.25,"rgba(255,190,90,.3)");gl.addColorStop(1,"rgba(255,150,40,0)");
        g.fillStyle=gl;g.fillRect(x-.26*F,y-.26*F,.52*F,.52*F);
        g.fillStyle="#fff";g.beginPath();g.arc(x,y,Math.max(2,.022*F),0,Math.PI*2);g.fill();
      }
      pn.prev=[x,y];
    });
    g.globalCompositeOperation="lighter";g.lineWidth=Math.max(1,.008*F);
    for(let j=sparks.length-1;j>=0;j--){const s=sparks[j];s.age+=dt;
      if(s.age>s.life){sparks.splice(j,1);continue}
      s.vy+=.0007*k*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const q=s.age/s.life;
      if(s.br&&q>.5){s.br=false;for(let b=0;b<4;b++){const an=rand(0,Math.PI*2),v=rand(.05,.14)*k;sparks.push({x:s.x,y:s.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,age:0,life:rand(50,110),br:false})}}
      g.globalAlpha=1-q;g.strokeStyle=COLS[q<.3?0:q<.6?1:2];g.beginPath();g.moveTo(s.x-s.vx*16,s.y-s.vy*16);g.lineTo(s.x,s.y);g.stroke()}
    g.globalAlpha=1;g.globalCompositeOperation="source-over";
    const co=easeInOut(clamp((t-.7*D)/(.18*D),0,1));cards.forEach(e=>e.style.opacity=co);
    lines.style.opacity=1-easeInOut(clamp((t-.74*D)/(.2*D),0,1));
    dim.style.opacity=Math.min(clamp(t/(.1*D),0,1),1-clamp((t-.84*D)/(.16*D),0,1));
  });
});

/* Paper planes: one plane per number glides in, loops, lands in its place and unfolds. */
def("plane","เครื่องบินกระดาษ","เครื่องบินกระดาษร่อนเข้ามาทีละลำจากคนละทิศละทาง ตีลังกากลางอากาศ แล้วร่อนลงเรียงกัน จากนั้นแต่ละลำค่อยๆ คลี่ออกเป็นแผ่นกระดาษโน้ตที่เขียนหมายเลขผู้ได้รับรางวัลไว้","one","unwrap","streamers",async c=>{
  const n=c.n,D=c.D,SL=7,Wem=Math.max(20,c.cols*SL+2),Hem=12,K0=1.25,K=K0*Math.min(1,(SL-.5)/(7.875*K0));
  const {wrap,u}=emWrap(c,"ppw",Wem,Hem,.94);
  const {g}=c.canvasIn(wrap,Wem*u,Hem*u);
  const CX=c.texts.map((_,i)=>{const {k,m}=c.spot(i);return Wem/2+(k-(m-1)/2)*SL}),
    CY=c.texts.map((_,i)=>c.rows>1?[3.5,8.7][c.line(i)]:6.6),LAG=[.22,0,.42];
  // The single plane's path (ending at 10, 6.6, coming from the left with a loop).
  // Each plane flies it from its own direction: turned about its landing spot (from
  // above or below) and mirrored for the right-hand side, then led in from off stage.
  const BASE=[[-3.5,9.4],[.8,7.6],[4.4,6.2],[7.6,4.7],[8.6,2.5],[7.2,.9],[4.9,.9],[3.7,2.7],[4.6,4.9],[6.8,6.1],[9,6.55],[10,6.6]];
  // Neighbours come from opposite sides: left/right alternate, the angles shuffled.
  const side=Math.random()<.5?0:1,angs=shuffle([0,50,-38,0,50,-38]);
  const dirOf=i=>[angs[i%angs.length],(i+side)%2];
  const path=i=>{
    const [deg,m]=dirOf(i),a=deg*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
    const loc=BASE.map(([x,y])=>{const dx=x-10,dy=y-6.6;return [dx*ca-dy*sa,dx*sa+dy*ca]});
    // Lead in from well off stage along the first leg.
    const [p0,p1]=loc,L0=Math.hypot(p0[0]-p1[0],p0[1]-p1[1]);loc.unshift([p0[0]+(p0[0]-p1[0])/L0*14,p0[1]+(p0[1]-p1[1])/L0*14]);
    const pts=loc.map(([x,y])=>[CX[i]+(m?-x:x),CY[i]+y]),curve=[];
    for(let j=0;j<pts.length-1;j++){const p0=pts[Math.max(0,j-1)],p1=pts[j],p2=pts[j+1],p3=pts[Math.min(pts.length-1,j+2)];
      for(let s=0;s<24;s++){const t=s/24,t2=t*t,t3=t2*t;
        curve.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
    curve.push(pts[pts.length-1]);
    const acc=[0];for(let j=1;j<curve.length;j++)acc.push(acc[j-1]+Math.hypot(curve[j][0]-curve[j-1][0],curve[j][1]-curve[j-1][1]));
    const len=acc[acc.length-1];
    const along=d=>{let j=1;while(j<acc.length-1&&acc[j]<d)j++;const f=(d-acc[j-1])/(acc[j]-acc[j-1]||1),a=curve[j-1],b=curve[j];
      return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
    return {len,along,m};
  };
  const PL=c.texts.map((t,i)=>{
    const plane=c.el("div","pp-plane",wrap,`<svg viewBox="0 0 160 110">${PP_FROM.map(()=>'<polygon stroke-linejoin="round"/>').join("")}</svg>`);
    plane.style.fontSize=K+"em";
    const polys=[...plane.querySelectorAll("polygon")],note=c.el("div","pp-note",plane);
    c.el("p","pp-hi",note,"Merry Christmas");
    const card=c.card(note,c.fit(7.875*K*u*.8),t);card.classList.add("ink");c.final(i,card,{bg:"#fbf6ea"});
    const s=i*Math.min(.07,.28/Math.max(1,n-1))*D,pt=path(i);
    if(pt.m)note.style.transform="scaleX(-1)";
    return {plane,polys,note,...pt,s,FL:s+.4*D,U0:s+.43*D,U1:s+.64*D,ang:null,dist:0};
  });
  const shape=(o,f0)=>o.polys.forEach((p,i)=>{const f=easeInOut(clamp((f0-LAG[i])/.58,0,1));
    p.setAttribute("points",PP_FROM[i].map((a,j)=>{const b=PP_TO[i][j];return `${a[0]+(b[0]-a[0])*f},${a[1]+(b[1]-a[1])*f}`}).join(" "));
    p.setAttribute("fill",mixHex(PP_COL[i][0],PP_COL[i][1],f));p.setAttribute("stroke",mixHex("#c7b68c","#e6dcc4",f));p.setAttribute("stroke-width",1.2-.6*f)});
  PL.forEach(o=>{shape(o,0);o.plane.style.opacity=0});
  await c.loop(t=>{
    if(t>D)return false;
    g.clearRect(0,0,Wem*u,Hem*u);
    PL.forEach(o=>{
      if(t<o.s)return;
      if(t>=o.FL)o.plane.style.opacity=1;
      let x,y,sc,rot;
      if(t<o.FL){const q=(t-o.s)/(o.FL-o.s);o.dist=o.len*(1-(1-q)**1.7);const [px,py,aw]=o.along(o.dist);
        // A mirrored plane is drawn flipped, so it turns by the mirror of its heading.
        const a=o.m?Math.atan2(Math.sin(Math.PI-aw),Math.cos(Math.PI-aw)):aw;
        o.plane.style.opacity=clamp(q/.1,0,1);
        if(o.ang==null)o.ang=a;o.ang+=Math.atan2(Math.sin(a-o.ang),Math.cos(a-o.ang));x=px;y=py;rot=o.ang;sc=(.3+.35*q*q)/K0}
      else{const q=easeInOut(clamp((t-o.FL)/(o.U1-o.FL),0,1));x=o.along(o.len)[0];y=o.along(o.len)[1];
        rot=o.ang*(1-easeOutCubic(clamp((t-o.FL)/(.07*D),0,1)));sc=(.65+(K0-.65)*q)/K0}
      const f=clamp((t-o.U0)/(o.U1-o.U0),0,1);shape(o,f);
      o.plane.style.transform=`translate(${(x-4.5*K)*u}px,${(y-3.09*K)*u}px) scaleX(${o.m?-1:1}) rotate(${rot}rad) scale(${sc}) scaleY(${1-Math.sin(Math.PI*f)*.12})`;
      o.note.style.opacity=clamp((t-o.U1+.06*D)/(.1*D),0,1);
      o.plane.firstChild.style.opacity=1-clamp((t-o.U1)/(.05*D),0,1);
      // A faint vapour line behind the plane while it flies.
      const fade=1-clamp((t-o.FL)/(.12*D),0,1);
      if(fade>0){const head=Math.max(0,o.dist-2.2*sc*K),span=.38*o.len;g.lineCap="round";g.lineWidth=.05*u;let pr=null;
        for(let k=0;k<=40;k++){const dd=head-span+span*k/40;if(dd<0)continue;const [px,py]=o.along(dd);
          if(pr){g.strokeStyle=`rgba(255,246,221,${.4*fade*(k/40)**1.5})`;g.beginPath();g.moveTo(pr[0]*u,pr[1]*u);g.lineTo(px*u,py*u);g.stroke()}pr=[px,py]}}
    });
  });
});

// Steel tongs seen from above, tips at the left (the element's 0,50%), the handle
// running off to the right.
const TONGS=`<svg viewBox="0 0 100 24"><defs><linearGradient id="tgS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf0"/><stop offset=".5" stop-color="#a7aeb4"/><stop offset="1" stop-color="#6d747a"/></linearGradient></defs><g fill="url(#tgS)" stroke="#4d5358" stroke-width=".6"><path d="M1 8.5 L62 3.5 L64 7 L4 11Z"/><path d="M1 15.5 L62 20.5 L64 17 L4 13Z"/></g><path d="M1 8.5l3 2.5M1 15.5l3-2.5" stroke="#4d5358" stroke-width="1.4"/><g fill="#2c2f33"><path d="M60 3 L92 6 Q99 12 92 18 L60 21 L62 17 L90 14.5 Q93 12 90 9.5 L62 7Z"/></g><circle cx="94" cy="12" r="3.4" fill="none" stroke="#9aa1a7" stroke-width="1.6"/></svg>`;
// Pieces of meat for the grill, each a different cut so no two slices on the grate look
// alike: pork neck, pork belly, a pork chop on the bone, a beef steak and a chicken thigh.
// Each is drawn in a 100 x 62 box; the cooked side is the same piece turned over, browned
// in the cut's own colour, with grill marks at an angle of its own.
let meatId=0;
const MEATS=["neck","belly","chop","steak","thigh"];
// A closed smooth outline through k points round (cx,cy); sq > 2 squares it off.
function meatOutline(cx,cy,rx,ry,{k=11,jit=.16,lo=.84,sq=2,pinch=0}={}){
  const pts=[];
  for(let j=0;j<k;j++){const a=(j/k)*Math.PI*2+rand(-jit,jit),co=Math.cos(a),si=Math.sin(a);
    const s=sq===2?1:1/Math.pow(Math.abs(co)**sq+Math.abs(si)**sq,1/sq),t=1-pinch*(1+co)/2;
    pts.push([cx+co*rx*s*rand(lo,1),cy+si*ry*s*t*rand(lo,1)])}
  let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let j=0;j<k;j++){const p0=pts[(j-1+k)%k],p1=pts[j],p2=pts[(j+1)%k],p3=pts[(j+2)%k];
    d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}
  return d+"Z";
}
const wave=(y,h)=>`M-2 ${y}Q20 ${y+rand(-3,3)} 40 ${y+rand(-2,2)}T80 ${y+rand(-2,2)}T104 ${y}V${y+h}Q80 ${y+h+rand(-2,2)} 60 ${y+h}T20 ${y+h+rand(-2,2)}T-2 ${y+h}Z`;
const streaks=(n,x0,x1,y0,y1)=>Array.from({length:n},()=>{const x=rand(x0,x1),y=rand(y0,y1);return `M${x.toFixed(1)} ${y.toFixed(1)}q${rand(4,9).toFixed(1)} ${rand(-4,4).toFixed(1)} ${rand(10,18).toFixed(1)} ${rand(-3,3).toFixed(1)}`}).join("");
function meatShape(kind){
  const id="mt"+ ++meatId,top=rand(0,1)<.5,m={kind,id,mark:rand(-28,28),gap:rand(16,21)};
  if(kind==="neck"){
    m.d=meatOutline(50,31,46,27);
    m.raw=["#f4a3a0","#e07f80","#c9666b"];m.cook=["#b8692f","#94491f","#6e3214"];
    m.fat=`<path d="${top?"M0 0H100V13Q82 19 64 14T30 15T0 12Z":"M0 62H100V49Q80 44 62 49T28 47T0 51Z"}" fill="F"/>`;
    m.fatRaw="#f7e4da";m.fatCook="#e2ac68";
    m.over=`<path d="${streaks(4,18,70,20,42)}" fill="none" stroke="#fbe8e1" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>`;
  }else if(kind==="belly"){
    // Pork belly: a long strip, squarer, in layers of fat and meat under a band of rind.
    m.d=meatOutline(50,31,48,21,{k:14,jit:.08,lo:.93,sq:4.5});
    m.raw=["#ef9a96","#e3878a","#cf6f74"];m.cook=["#c27a36","#a65d26","#7d3f17"];
    m.fat=[wave(top?8:44,top?6:9),wave(22,4.5),wave(33,5)].map(p=>`<path d="${p}" fill="F"/>`).join("");
    m.fatRaw="#f6e1d6";m.fatCook="#ecbd6e";
    m.over=`<path d="${top?"M0 0H100V10Q50 13 0 10Z":"M0 62H100V52Q50 49 0 52Z"}" fill="#f3d2bd"/>`;
    m.overCook=`<path d="${top?"M0 0H100V10Q50 13 0 10Z":"M0 62H100V52Q50 49 0 52Z"}" fill="#d9903c"/>`;
  }else if(kind==="chop"){
    // A pork chop: a fat rim round the eye of the meat and a rib bone along one side.
    m.d=meatOutline(52,31,44,27,{k:12,jit:.12,lo:.9,pinch:.28});
    m.raw=["#f2aaa2","#e48d8a","#cd7375"];m.cook=["#b5702f","#93501f","#6b3415"];
    m.fat=`<path d="${m.d}" fill="none" stroke="F" stroke-width="13"/>`;
    m.fatRaw="#f8e6dc";m.fatCook="#e6b46c";
    // The rib bone lies along one edge, on top of the meat so its knob shows past the rim.
    const y=top?15:47,c=top?-6:6,bone=(col,line)=>`<path d="M18 ${y}Q48 ${y+c} 80 ${y}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M20 ${y+(top?1.6:-1.6)}Q48 ${y+c+(top?1.6:-1.6)} 79 ${y+(top?1.6:-1.6)}" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="85" cy="${y}" rx="6" ry="5" fill="${col}"/><ellipse cx="85" cy="${y}" rx="2.6" ry="2" fill="${line}"/>`;
    m.over="";m.top=bone("#f2e9d8","#d8c9ae");m.topCook=bone("#e9d5b0","#9a6a3a");
  }else if(kind==="steak"){
    // A beef steak: deep red, a fat edge down one end and fine white marbling.
    m.d=meatOutline(50,31,45,26,{k:12,jit:.2,lo:.82});
    m.raw=["#d9505a","#bf3a46","#9d2a36"];m.cook=["#8e4a2a","#6f321a","#4c200e"];
    const left=rand(0,1)<.5;
    m.fat=`<path d="${left?"M0 0H15Q20 31 14 62H0Z":"M100 0H85Q80 31 86 62H100Z"}" fill="F"/>`;
    m.fatRaw="#f6e6d8";m.fatCook="#d9a35e";
    m.over=`<path d="${streaks(9,16,76,14,48)}" fill="none" stroke="#f8dcd8" stroke-opacity=".7" stroke-width=".9" stroke-linecap="round"/>`;
  }else{
    // A chicken thigh: a softer, lumpier piece in paler meat, half under its skin.
    m.d=meatOutline(50,31,43,27,{k:10,jit:.2,lo:.84});
    m.raw=["#f6c2b4","#eba796","#d98d7d"];m.cook=["#e0a24a","#c4802e","#94561a"];
    m.fat=`<path d="${top?"M0 0H100V24Q88 31 74 25T48 28T22 24T0 27Z":"M0 62H100V38Q88 31 74 37T48 34T22 38T0 35Z"}" fill="F"/>`;
    m.fatRaw="#f8e2c8";m.fatCook="#eebb62";
    const bumps=Array.from({length:9},()=>`<circle cx="${rand(14,86).toFixed(1)}" cy="${(top?rand(8,22):rand(40,54)).toFixed(1)}" r="${rand(1.2,2.4).toFixed(1)}"/>`).join("");
    m.over=`<g fill="#fff4e4" opacity=".55">${bumps}</g>`;
    m.overCook=`<g fill="#ffe2a0" opacity=".45">${bumps}</g>`;
  }
  return m;
}
const meatRaw=m=>`<svg viewBox="0 0 100 62"><defs><clipPath id="${m.id}c"><path d="${m.d}"/></clipPath><radialGradient id="${m.id}r" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${m.raw[0]}"/><stop offset=".7" stop-color="${m.raw[1]}"/><stop offset="1" stop-color="${m.raw[2]}"/></radialGradient></defs>
<path d="${m.d}" fill="url(#${m.id}r)"/><g clip-path="url(#${m.id}c)">${m.fat.replaceAll('"F"',`"${m.fatRaw}"`)}${m.over}
<g class="ck"><path d="${m.d}" fill="none" stroke="#8a4a2a" stroke-opacity=".6" stroke-width="10"/></g>
<ellipse cx="36" cy="20" rx="16" ry="6" fill="#fff" opacity=".22"/></g><path d="${m.d}" fill="none" stroke="${m.raw[2]}" stroke-opacity=".7" stroke-width="1"/>${m.top??""}</svg>`;
const meatCooked=m=>{const xs=Array.from({length:8},(_,j)=>-50+j*m.gap),marks=w=>xs.map(x=>`<path d="M${x.toFixed(1)} 70 L${(x+40).toFixed(1)} -8"/>`).join("");
  return `<svg viewBox="0 0 100 62"><defs><radialGradient id="${m.id}k" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${m.cook[0]}"/><stop offset=".65" stop-color="${m.cook[1]}"/><stop offset="1" stop-color="${m.cook[2]}"/></radialGradient></defs><g transform="matrix(1 0 0 -1 0 62)">
<clipPath id="${m.id}d"><path d="${m.d}"/></clipPath><path d="${m.d}" fill="url(#${m.id}k)"/><g clip-path="url(#${m.id}d)">${m.fat.replaceAll('"F"',`"${m.fatCook}"`)}${m.overCook??""}
<g transform="rotate(${m.mark.toFixed(1)} 50 31)"><g stroke="#2a1208" stroke-opacity=".78" stroke-width="4.2" stroke-linecap="round">${marks()}</g>
<g stroke="#5a2a10" stroke-opacity=".35" stroke-width="8">${marks()}</g></g>
<path d="${m.d}" fill="none" stroke="#4a1e0a" stroke-opacity=".55" stroke-width="6"/><ellipse cx="60" cy="40" rx="18" ry="6" fill="#ffd9a0" opacity=".16"/></g>${m.topCook??""}</g></svg>`};
/* ===== G13. Pork on the grill — each slice flips over, cooked, with its number stuck on ===== */
def("grill","ย่างหมูบนเตา","ชิ้นเนื้อไม่ซ้ำกันทุกชิ้น ทั้งหมูคอ หมูสามชั้น พอร์คช็อป สเต๊กเนื้อ และน่องไก่ วางบนตะแกรงเตาถ่านทรงกลม ไขมันฉ่า ควันลอยขึ้นเรื่อยๆ พอสุกที่คีบก็มาคีบพลิกทีละชิ้น ด้านที่สุกมีหมายเลขอยู่บนเนื้อ แล้วควันลอยฟุ้งเปิดสีการ์ด","one","smoke","streamers",async c=>{
  const {W,SH,D,texts,cols,rows}=c;
  // A round charcoal stove seen from above; the pieces lie on its grate like a die's
  // spots (in em, from the centre). RIM: the clay rim around the grate.
  const PW=7.2,PH=4.5,RIM=1.1,TOP=1.2;
  const POS=[[[0,0]],[[-3.8,0],[3.8,0]],[[-3.8,-2.6],[3.8,-2.6],[0,2.8]],[[-3.8,-2.6],[3.8,-2.6],[-3.8,2.6],[3.8,2.6]],[[-3.9,-4.2],[3.9,-4.2],[0,0],[-3.9,4.2],[3.9,4.2]]][texts.length-1];
  const R=Math.max(6.2,...POS.map(([x,y])=>Math.hypot(Math.abs(x)+PW*.4,Math.abs(y)+PH*.36)+.35)),S=2*(R+RIM),GW=S,GH=S,BODY=0;
  // The stove takes most of the stage height, reaching up past the usual scene area.
  const u=Math.min(W*.9/(S+.4),c.H*.86/S);
  const wrap=c.el("div","grl round",c.center());
  wrap.style.cssText=`font-size:${u}px;width:${S}em;height:${S}em;margin-top:${TOP*.2}em;--rim:${RIM}em`;
  c.el("div","grl-stove",wrap);c.el("div","grl-bed",wrap);c.el("div","grl-grate",wrap);
  const meat=c.el("div","grl-meat",wrap);
  // One pair of tongs flips the pieces in turn: it reaches each piece by its lock
  // time (A ms), flips it (F ms), then moves on to the next.
  const locks=c.seq(.28,.84),drop=D*.12,gap=texts.length>1?locks[1]-locks[0]:D,A=Math.min(300,gap*.35),FLIP=Math.min(480,gap-A);
  // Every slice on the grate is a different cut.
  const kinds=shuffle([...MEATS]);
  const P=texts.map((t,i)=>{
    const [px,py]=POS[i],pk=c.el("div","pk meat",meat);
    pk.style.cssText+=`left:${S/2+px-PW/2}em;top:${S/2+py-PH/2}em;width:${PW}em;height:${PH}em;rotate:${rand(-9,9)}deg`;
    const inn=c.el("div","pk-in",pk),shape=meatShape(kinds[i%kinds.length]);
    const raw=c.el("div","pk-face pk-raw",inn,meatRaw(shape)),done=c.el("div","pk-face pk-done",inn,meatCooked(shape));
    const tag=c.card(done,Math.min(c.cfit(u*PW*.8),u*PH*.5),t);tag.classList.add("pk-num");
    c.final(i,tag,{color:"#fff3df"});
    const delay=i*drop/Math.max(1,texts.length-1)*.8;
    pk.animate([{transform:"translateY(-2.4em) scale(1.08)",opacity:0},{transform:"translateY(0) scale(1)",opacity:1,offset:.7},{transform:"scaleY(.9)",offset:.85},{transform:"none"}],
      {duration:360,delay,easing:"ease-in",fill:"backwards"});
    return {pk,inn,raw,x:S/2+px,y:S/2+py,lock:locks[i],start:delay+360,flipped:false,ph:rand(0,6)};
  });
  const {g}=c.canvas(),puffs=[],sparks=[];
  const puff=(x,y,big)=>puffs.push({x:x+rand(-.35,.35)*u*PW,y,r:u*(big?rand(.5,.9):rand(.25,.5)),vx:rand(-.15,.15)*u,vy:-u*(big?rand(1.6,2.6):rand(.9,1.6)),life:0,max:big?rand(900,1400):rand(800,1300),a:big?.5:.32});
  const tg=c.el("div","tongs",wrap,TONGS),jaw=tg.firstElementChild;
  let at=[GW+2,GH+BODY+3,40];
  const pose=([x,y,a],s=1)=>`translate(${x}em,${y}em) rotate(${a}deg) scale(${s})`;
  const move=(to,ms,easing="cubic-bezier(.4,0,.2,1)")=>{tg.animate([{transform:pose(at)},{transform:pose(to)}],{duration:ms,easing,fill:"forwards"});at=to};
  P.forEach((o,i)=>{
    // The tongs grip the slice's near edge, right of centre.
    const ex=o.x+PW*.18,bottom=[ex,o.y+PH/2,38];
    c.at(Math.max(0,o.lock-A-(i?0:200)),()=>move(bottom,A+(i?0:200)));
    c.at(o.lock-60,()=>jaw.animate([{transform:"scaleY(1)"},{transform:"scaleY(.72)"}],{duration:60,fill:"forwards"}));
    c.at(o.lock,()=>{
      // Lift and turn: the gripped edge rises toward us and lands at the top.
      tg.animate([{transform:pose(bottom)},{transform:pose([ex,o.y-1.5,26],1.12),offset:.45},{transform:pose([ex,o.y-.3-PH/2,30],1.04),offset:.82},{transform:pose([ex,o.y-PH/2,34])}],
        {duration:FLIP,easing:"cubic-bezier(.3,.6,.4,1)",fill:"forwards"});at=[ex,o.y-PH/2,34];
      c.at(FLIP*.9,()=>jaw.animate([{transform:"scaleY(.72)"},{transform:"scaleY(1)"}],{duration:90,fill:"forwards"}));
      if(i===P.length-1)c.at(FLIP+40,()=>move([GW+2,GH+BODY+3,40],Math.max(160,D-o.lock-FLIP-40),"ease-in"));
    });
  });
  P.forEach(o=>c.at(o.lock,()=>{o.flipped=true;o.pk.style.transform="";
    o.inn.animate([{transform:"translateY(0) rotateX(0)"},{transform:"translateY(-1.7em) rotateX(95deg)",offset:.45},{transform:"translateY(-.3em) rotateX(180deg)",offset:.82},{transform:"translateY(0) rotateX(180deg)"}],
      {duration:FLIP,easing:"cubic-bezier(.3,.6,.4,1)",fill:"forwards"});
    c.at(FLIP*.85,()=>{const r=c.rel(o.pk);
      o.pk.animate([{transform:"scale(1.06,.9)"},{transform:"none"}],{duration:200,easing:"ease-out"});
      for(let k=0;k<7;k++)puff(r.x,r.y,true);
      for(let k=0;k<14;k++){const a=rand(Math.PI*1.05,Math.PI*1.95),v=rand(1.5,4)*u;sparks.push({x:r.x+rand(-.4,.4)*r.w,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:rand(350,600)})}});
  }));
  let acc=0;
  await c.loop((t,dt)=>{if(t>D)return false;
    // The coals breathe; the slices sizzle harder as they cook.
    wrap.style.setProperty("--heat",(.75+.25*Math.sin(t/180)*Math.sin(t/67)).toFixed(3));
    acc+=dt;const spawn=acc>70;if(spawn)acc=0;
    P.forEach(o=>{if(t<o.start)return;
      if(!o.flipped){const p=clamp((t-o.start)/(o.lock-o.start),0,1);
        o.raw.style.setProperty("--cook",p.toFixed(3));
        o.pk.style.transform=`translate(${Math.sin(t/23+o.ph)*p*.04}em,${Math.cos(t/29+o.ph)*p*.03}em)`;
        if(spawn&&Math.random()<.25+p*.6){const r=c.rel(o.pk);puff(r.x,r.y-r.h*.2,false)}}
      else if(spawn&&Math.random()<.35){const r=c.rel(o.pk);puff(r.x,r.y-r.h*.3,false)}});
    g.clearRect(0,0,W,c.H);
    for(let k=puffs.length-1;k>=0;k--){const q=puffs[k];q.life+=dt;if(q.life>q.max){puffs.splice(k,1);continue}
      const f=q.life/q.max,s=dt/1000;q.x+=q.vx*s+Math.sin(q.life/260+k)*.15;q.y+=q.vy*s;const r=q.r*(1+f*2.2);
      const gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r);const a=q.a*Math.sin(Math.PI*Math.min(1,f*1.3+.05));
      gr.addColorStop(0,`rgba(236,234,228,${a})`);gr.addColorStop(1,"rgba(236,234,228,0)");g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,r,0,7);g.fill()}
    for(let k=sparks.length-1;k>=0;k--){const q=sparks[k];q.life+=dt;if(q.life>q.max){sparks.splice(k,1);continue}
      const s=dt/1000;q.vy+=9*u*s;q.x+=q.vx*s;q.y+=q.vy*s;g.fillStyle=`rgba(255,${190+Math.random()*50|0},110,${1-q.life/q.max})`;g.beginPath();g.arc(q.x,q.y,u*.07,0,7);g.fill()}
  });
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
  const {g}=c.canvas();
  const Rg=texts.map((t,i)=>{const {k,m}=c.spot(i),x=W/2+(k-(m-1)/2)*XS,y=YS[c.line(i)],at=starts[order.indexOf(i)];
    const hole=c.el("i","mr-hole");hole.style.cssText+=`left:${x}px;top:${y}px;width:${2*R}px;height:${2*R}px`;
    const hold=c.el("div","mr-hold");hold.style.cssText+=`left:${x}px;top:${y}px`;
    const card=c.card(hold,c.cfit(R*1.45),t);card.style.opacity=0;card.dataset.ring=R;c.final(i,card);
    c.at(at+GROW*.85,()=>card.animate([{opacity:0,transform:"scale(.55)",filter:"blur(5px) brightness(2)"},{opacity:1,transform:"scale(1.06)",filter:"brightness(1.3)",offset:.6},{opacity:1,transform:"none",filter:"none"}],{duration:Math.min(600,D*.22),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"}));
    return {hole,ring:sparkPortal({x,y,R,at,dur:GROW,density:.75})}});
  await c.loop((t,dt)=>{if(t>D)return false;
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";
    Rg.forEach(o=>{o.hole.style.transform=`translate(-50%,-50%) scale(${o.ring.radius(t)/R})`;o.ring.step(g,t,dt)});
    g.globalCompositeOperation="source-over"});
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
    const cs = getComputedStyle(e);
    num.style.setProperty("--look-color", f.look.color || cs.color);
    if (cs.textShadow && cs.textShadow !== "none")
      num.style.setProperty("--look-text-shadow", cs.textShadow);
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
    e.style.visibility = "hidden";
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
        density: 0.6,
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
  host.animate(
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
async function colorizeOne(card, number, band, ink, kind) {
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
  switch (kind) {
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
    case "smoke": {
      // Smoke billows up over the card; as it thins out, the card wears its colour.
      const l = layer();
      l.style.opacity = 0;
      for (let k = 0; k < 11; k++) {
        const p = cx("csmoke"),
          x = rand(8, 92),
          sz = rand(0.9, 1.5),
          rise = rand(60, 120);
        p.style.cssText += `left:${x}%;top:${rand(75, 105)}%;width:${sz}em;height:${sz}em`;
        p.animate(
          [
            { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
            { transform: `translate(-50%,-${50 + rise * 0.45}%) scale(1.25)`, opacity: 0.95, offset: 0.38 },
            { transform: `translate(calc(-50% + ${rand(-40, 40)}%),-${50 + rise * 1.6}%) scale(2.1)`, opacity: 0 },
          ],
          { duration: rand(950, 1150), delay: rand(0, 160), easing: "cubic-bezier(.3,.5,.4,1)", fill: "both" },
        );
      }
      await sleep(380);
      await l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out", fill: "forwards" }).finished;
      await sleep(450);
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
// Scenes whose own colour effect always ends them (smoke from the grill, the cloth's polish,
// the ring of sparks opening onto the card).
const SCENE_COLOR = ["smoke", "polish", "develop", "portal"];
const COLOR_EFFECTS = ["burst", "shutter", "sparkle", "ripple", "drip", "split", "stamp", "pop", "scan", "lightup"];
/** The colour step for the n-th round: its effect, and whether the cards form
    all at once or one after another. */
export const groupColorPlanFor = (round, index) => ({
  kind: SCENE_COLOR.includes(A[index]?.effect) ? A[index].effect : COLOR_EFFECTS[(round + Math.floor(round / COLOR_EFFECTS.length)) % COLOR_EFFECTS.length],
  // Photos develop in the order they were taken, so that scene always goes one by one.
  // and the polished window always shines all at once.
  together: A[index]?.effect === "develop" ? false : A[index]?.effect === "polish" ? true : round % 2 === 0,
});
/** Forms each card in its own band colour: all at the same moment, or one by one
    from the left, each starting as the one before is nearly done. */
export async function colorizeGroup(cards, numbers, bands, { kind, together }) {
  const my = ++colorId;
  // The rings take longer than the other effects, so they follow closer on each other.
  const spread = kind === "portal" ? 700 : 1500;
  const gap = together || cards.length < 2 ? 0 : Math.min(450, spread / (cards.length - 1));
  await Promise.all(
    cards.map((card, i) =>
      sleep(i * gap).then(() =>
        my === colorId
          ? colorizeOne(card, numbers[i], bands[i].hex, bands[i].ink, kind)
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
