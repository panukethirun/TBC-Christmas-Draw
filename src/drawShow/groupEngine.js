import { sparkPortal } from "./sparkPortal.js";
import { GIFT_WRAP, lantern, PL_SCENES, scatterBalloons } from "./sharedArt.js";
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
def("gifts","กองของขวัญ","กล่องของขวัญหล่นลงมาเรียงกันทีละกล่อง สั่นแรงขึ้นเรื่อยๆ แล้วฝาเด้งออกทีละกล่อง หมายเลขลอยขึ้นจากในกล่อง","one","burst","streamers",async c=>{
  const {W,H,SH,D,n,texts}=c;
  const S=Math.min(W*.86/(c.cols*1.12),SH*(c.rows>1?.31:.5)),R=c.rowEls("gift-row",S*.05);
  R.forEach(r=>{r.style.gap=S*.12+"px";r.style.marginTop=S*.55+"px"});
  const fall=Math.min(700,D*.28),locks=c.seq(.45,.82);
  const G=texts.map((t,i)=>{
    const g=c.el("div","gift",R[c.line(i)]);g.style.setProperty("--s",S+"px");g.style.fontSize=S/17+"px";
    const rays=c.el("div","gift-rays",g);
    const card=c.card(g,c.cfit(S*.95),t);card.classList.add("gift-card");card.style.opacity=0;
    const body=c.el("div","gift-body",g),[bx,lx]=GIFT_WRAP[i%GIFT_WRAP.length];
    c.el("div","gift-box",body,'<i class="rib"></i>').style.background=bx;
    const lid=c.el("div","gift-lid",body,'<i class="rib"></i><div class="bow"><b></b><b></b></div>');lid.style.background=lx;
    const delay=i*D*.05;
    g.animate([{transform:`translateY(${-H}px)`},{transform:"translateY(0)",offset:.65},{transform:"translateY(-7%)",offset:.82},{transform:"none"}],{duration:fall,delay,easing:"ease-in",fill:"backwards"});
    c.final(i,card);
    return {rays,card,body,lid,open:false,ph:rand(0,6),start:delay+fall,lock:locks[i]};
  });
  G.forEach(o=>c.at(o.lock,()=>{o.open=true;o.body.style.transform="";
    o.lid.animate([{transform:"none",opacity:1},{transform:`translate(-35%,${-S*1.4}px) rotate(-38deg)`,opacity:0}],{duration:520,easing:"cubic-bezier(.2,.8,.4,1)",fill:"forwards"});
    o.card.animate([{opacity:0,transform:"translateY(10%) scale(.3)"},{opacity:1,transform:`translateY(${-S*.66}px) scale(1.05)`,offset:.75},{opacity:1,transform:`translateY(${-S*.62}px) scale(1)`}],{duration:320,easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"});
    o.rays.animate([{opacity:.6},{opacity:1,transform:"scale(1.3)"}],{duration:320,fill:"forwards"})}));
  await c.loop(t=>{if(t>D)return false;
    G.forEach(o=>{if(o.open||t<o.start)return;const p=clamp((t-o.start)/(o.lock-o.start),0,1);
      const amp=1.5+p*p*11,r=Math.sin(t/(70-40*p)+o.ph)*amp,hop=Math.max(0,Math.sin(t/(110-60*p)+o.ph))*p*S*.07;
      o.body.style.transform=`translateY(${-hop}px) rotate(${r}deg)`;o.rays.style.opacity=p*.6;o.rays.style.transform=`rotate(${t/30}deg)`})});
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
/* Their props, copied from engine.js (darts, sparkler, plane). */
const DZ_DART = `<svg viewBox="0 0 120 30"><path d="M2 4 L30 13 L30 17 L2 26 L10 15Z" fill="#3f7d5f"/><path d="M2 4 L30 13 L16 15Z" fill="#6aa585"/><rect x="28" y="13.2" width="24" height="3.6" rx="1.2" fill="#e8dcbc"/><path d="M50 10 Q54 8 60 9 L90 10.5 Q94 15 90 19.5 L60 21 Q54 22 50 20Z" fill="#c9a24f"/><path d="M60 9.5 L90 11 Q91 12.5 90.5 13 L60 12.5Z" fill="#f1d79a"/><path d="M62 10v10M68 10v10M74 10.3v9.4" stroke="#8e6a2b" stroke-width="1.6"/><path d="M90 13 L118 15 L90 17Z" fill="#dfe7ea" stroke="#9aa5a2" stroke-width=".8"/></svg>`;
// Balloon colours: five that differ, shuffled each draw, so a colour never points
// at a winner's band (no yellow or orange, the bands' own colours).
const DZ_COLS = ["#c8323a", "#2f8a5a", "#2f6fc4", "#8a4bb0", "#e06aa0"];
const DZ_BALLOON = `<svg viewBox="0 0 60 80"><path d="M30 3C12 3 3 19 3 36c0 20 15 34 25 38l-3 6h10l-3-6c10-4 25-18 25-38C57 19 48 3 30 3Z" fill="var(--c)"/><path d="M44 11c12 12 14 34 2 50-6 6-12 10-16 12 14-13 20-37 14-62Z" fill="#000" opacity=".14"/><ellipse cx="19" cy="23" rx="5.5" ry="10" fill="#fff" opacity=".45" transform="rotate(-22 19 23)"/></svg>`;
const DZ_STRING = `<svg viewBox="0 0 10 60"><path d="M5 0q-5 8 0 16t0 16t0 16t0 12" stroke="#e8dcbc" stroke-width="1.4" fill="none"/></svg>`;
// The thrower's right arm, seen from behind the shoulder: a knitted sleeve and the hand
// pinching the dart at its top left.
const DZ_ARM = `<svg viewBox="0 0 100 100"><path d="M100 50 L48 27 L29 47 L76 100 L100 100Z" fill="#24543f"/><path d="M100 62 L60 44M100 76 L52 54M92 92 L44 62" stroke="#1b4433" stroke-width="2.4" stroke-linecap="round"/><path d="M52 30 L43 22 L24 43 L33 51Z" fill="#efe2c2"/><path d="M44 26 L30 41" stroke="#d8c79f" stroke-width="2"/><path d="M40 22 Q30 10 18 14 Q10 18 14 28 Q18 38 28 40Z" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M18 15 Q14 9 19 7 Q24 7 26 13" fill="#e9c29a" stroke="#c9976b" stroke-width="1.2"/><path d="M20 22 Q24 25 28 24M22 29 Q26 31 31 29" stroke="#c9976b" stroke-width="1" fill="none"/></svg>`;
// The thrower from behind: the back of a head in a knitted hat and the shoulders.
const DZ_BODY = `<svg viewBox="0 0 120 100"><path d="M0 100 Q4 62 34 54 Q60 48 84 56 Q112 66 120 100Z" fill="#183c2f"/><path d="M38 57 Q60 66 82 58" stroke="#efe2c2" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="36" cy="38" rx="4" ry="6" fill="#d9a87e"/><ellipse cx="80" cy="38" rx="4" ry="6" fill="#d9a87e"/><ellipse cx="58" cy="36" rx="22" ry="24" fill="#3a2a1e"/><path d="M36 28 Q38 3 60 3 Q82 3 82 28 Q60 20 36 28Z" fill="#2f6b52"/><rect x="34" y="23" width="50" height="9" rx="4.5" fill="#efe2c2"/><circle cx="59" cy="3" r="5" fill="#efe2c2"/></svg>`;
const DZ_SHREDS = [
  "polygon(0 20%,40% 0,100% 30%,80% 100%,20% 80%)",
  "polygon(10% 0,100% 10%,70% 60%,90% 100%,0 70%)",
  "polygon(0 0,60% 20%,100% 0,80% 100%,30% 70%)",
];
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

/* Darts: one thrower, seen from behind, pops balloons picked at random from a field. */
let dzLast="";
def("darts","ปาลูกดอกใส่ลูกโป่ง","มองจากด้านหลังคนปา ลูกโป่งหลากสีลอยอยู่เต็มฉาก มือง้างแล้วปาลูกดอกใส่ทีละลูก สุ่มลูกที่โดนปาไม่ซ้ำกันทุกรอบ ลูกโป่งแตกโพละ เศษยางกระจาย แล้วหมายเลขเด้งออกมาจากกลางลูกโป่ง","one","burst","confetti",async c=>{
  const n=c.n,D=c.D,BW=3.9,BH=BW*80/60;
  // A field of balloons in two staggered rows; n of them, picked at random each draw
  // (never the same set twice running), hold the numbers.
  const PER=[5,4],GAP=4.5,dy=5.4,Wem=Math.max(22,PER[0]*GAP+2),Hem=14+dy;
  const {wrap,u}=emWrap(c,"dzw",Wem,Hem);
  const off=Wem/2-10,ROWY=[3.1,3.1+BH*.95];
  const cam=c.el("div","dz-cam",wrap);cam.style.transformOrigin=`${Wem/2}em ${ROWY[0]}em`;
  c.el("i","dz-spot",cam).style.cssText+=`left:${Wem/2-9}em`;
  const spots=[];PER.forEach((m,r)=>{for(let k=0;k<m;k++)spots.push([Wem/2+(k-(m-1)/2)*GAP+rand(-.25,.25),ROWY[r]+rand(-.25,.25)])});
  let pick;do pick=shuffle(spots.map((_,j)=>j)).slice(0,n);while(spots.length>n&&pick.slice().sort().join()===dzLast);
  dzLast=pick.slice().sort().join();
  const COLS=shuffle([...BL_BRIGHT]);
  const balloon=(x,TY,col)=>{const top=TY-BH*.476,str=c.el("div","dz-str",cam,DZ_STRING),bal=c.el("div","dz-bal",cam,DZ_BALLOON);
    str.style.cssText+=`left:${x-.25}em;top:${top+BH*.988}em;height:${BH*.49}em`;
    bal.style.cssText+=`left:${x-BW/2}em;top:${top}em;width:${BW}em;height:${BH}em`;bal.style.setProperty("--c",col);return {str,bal}};
  // Back row first so the front row overlaps it.
  const made=spots.map(([x,y],j)=>({j,...balloon(x,y,COLS[j%COLS.length]),col:COLS[j%COLS.length],ph:rand(0,6)}));
  const decoys=made.filter(m=>!pick.includes(m.j));
  // The balloons nobody hit drift off before the numbers move to the row.
  c.at(D*.86,()=>decoys.forEach(m=>[m.bal,m.str].forEach(e=>e.animate([{opacity:1},{opacity:0,translate:"0 -1.2em"}],{duration:300,fill:"forwards"}))));
  const bx=pick.map(j=>spots[j][0]),by=pick.map(j=>spots[j][1]);
  const B=c.texts.map((t,i)=>{const m=made[pick[i]];
    const hold=c.el("div","dz-hold",cam);hold.style.left=bx[i]+"em";hold.style.top=by[i]+"em";
    const card=c.card(hold,c.cfit(u*GAP*.94),t);card.style.opacity=0;c.final(i,card);
    const dart=c.el("div","dz-dart",cam,DZ_DART);dart.style.opacity=0;
    return {str:m.str,bal:m.bal,col:m.col,card,dart,ph:m.ph,R0:null,popped:false};
  });
  const body=c.el("div","dz-body",cam,DZ_BODY),arm=c.el("div","dz-arm",cam,DZ_ARM);
  body.style.left=6+off+"em";arm.style.left=13+off+"em";body.style.top=10+dy+"em";arm.style.top=7.4+dy+"em";
  const O=[20+off,14.4+dy],P0=[14.33+off,8.24+dy];
  const HIT=c.seq(.34,.8),FLY=.2*D,REL=HIT.map(h=>h-FLY),SNAP=.05*D;
  const place=(e,x,y,a,sx,sy)=>{e.style.transform=`translate(${x-3.93}em,${y-.5}em) rotate(${a}rad) scale(${sx},${sy})`};
  const fly=(o,i,q)=>{const R0=o.R0,ty=by[i],C=[(R0[0]+bx[i])/2+.4,Math.min(R0[1],ty)-1.3],Bp=[bx[i],ty],m=1-q;
    return {x:m*m*R0[0]+2*m*q*C[0]+q*q*Bp[0],y:m*m*R0[1]+2*m*q*C[1]+q*q*Bp[1],
      a:Math.atan2(2*m*(C[1]-R0[1])+2*q*(Bp[1]-C[1]),2*m*(C[0]-R0[0])+2*q*(Bp[0]-C[0])),s:1-.55*q,q}};
  // The arm: wind up, throw, and wind up again for the next dart; after the last it drops away.
  const BACK=[.5,.7,8],FWD=[-.9,-1.1,-14];
  const pose=t=>{
    const k=REL.findIndex(r=>t<r+SNAP);
    if(k<0){const q=easeInOut(clamp((t-REL[n-1]-SNAP)/(.22*D),0,1));return [-.9+.8*q,-1.1+9*q,-14+10*q]}
    const r=REL[k];
    if(t<r){const s0=k?REL[k-1]+SNAP:0,q=easeInOut(clamp((t-s0)/Math.max(1,r-s0),0,1)),from=k?FWD:[0,0,0];return from.map((f,j)=>f+(BACK[j]-f)*q)}
    const q=easeOutCubic((t-r)/SNAP);return BACK.map((b,j)=>b+(FWD[j]-b)*q);
  };
  let shake=-1;
  const pop=(o,i)=>{
    o.popped=true;shake=performance.now();
    const cur=o.bal.style.transform;
    o.bal.animate([{transform:cur,opacity:1},{transform:cur+" scale(1.08,.93)",opacity:1,offset:.4},{transform:cur+" scale(1.3)",opacity:0}],{duration:120,easing:"ease-out",fill:"forwards"});
    const fl=c.el("i","dz-flash",cam),rg=c.el("i","dz-ring",cam);
    const TY=by[i];fl.style.cssText+=`left:${bx[i]}em;top:${TY}em`;rg.style.cssText+=`left:${bx[i]}em;top:${TY}em`;
    fl.animate([{transform:"scale(.2)",opacity:1},{transform:"scale(1.3)",opacity:0}],{duration:300,easing:"ease-out",fill:"forwards"});
    rg.animate([{transform:"scale(.3)",opacity:.9},{transform:"scale(2.4)",opacity:0}],{duration:420,easing:"cubic-bezier(.2,.7,.3,1)",fill:"forwards"});
    for(let k=0;k<12;k++){const s=c.el("i","dz-shred",cam),a=rand(0,6.283),r0=rand(.5,2),d=rand(1.8,3.6),w=rand(.4,.95);
      s.style.cssText+=`width:${w}em;height:${w*rand(.6,1.1)}em;background:${o.col};clip-path:${DZ_SHREDS[k%3]}`;
      const x0=bx[i]+Math.cos(a)*r0,y0=TY+Math.sin(a)*r0*1.2,x1=bx[i]+Math.cos(a)*(r0+d),y1=TY+Math.sin(a)*(r0+d)*1.1,rot=rand(-540,540);
      s.animate([{transform:`translate(${x0}em,${y0}em) rotate(0deg)`,opacity:1},{transform:`translate(${(x0+x1)/2}em,${(y0+y1)/2-.4}em) rotate(${rot/2}deg) scale(.9)`,opacity:1,offset:.45},{transform:`translate(${x1}em,${y1+1.8}em) rotate(${rot}deg) scale(.7)`,opacity:0}],{duration:rand(480,760),easing:"cubic-bezier(.15,.7,.4,1)",fill:"forwards"})}
    o.str.animate([{transform:o.str.style.transform,opacity:1},{transform:"translateY(3em) rotate(25deg)",opacity:0}],{duration:480,easing:"ease-in",fill:"forwards"});
    const dc=o.dart.style.transform;
    o.dart.animate([{transform:dc,opacity:1},{transform:dc,opacity:1,offset:.2},{transform:`translate(0.4em,3em) ${dc} rotate(70deg)`,opacity:0}],{duration:Math.max(300,D*.28),easing:"ease-in",fill:"forwards"});
    o.card.animate([{opacity:0,transform:"scale(.2)"},{opacity:1,transform:"scale(1.12)",offset:.6},{opacity:1,transform:"none"}],{duration:Math.max(220,D*.18),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"});
  };
  await c.loop(t=>{
    if(t>D)return false;
    decoys.forEach(o=>{const bob=Math.sin(t/300+o.ph)*.12,sway=Math.sin(t/430+o.ph)*2.5;
      o.bal.style.transform=`translateY(${bob}em) rotate(${sway}deg)`;o.str.style.transform=`translateY(${bob}em) rotate(${-sway*1.5}deg)`});
    B.forEach((o,i)=>{if(o.popped)return;const bob=Math.sin(t/300+o.ph)*.12,sway=Math.sin(t/430+o.ph)*2.5;
      o.bal.style.transform=`translateY(${bob}em) rotate(${sway}deg)`;o.str.style.transform=`translateY(${bob}em) rotate(${-sway*1.5}deg)`});
    const [dx,dy,r]=pose(t);
    arm.style.transform=`translate(${dx}em,${dy}em) rotate(${r}deg)`;
    const turn=easeInOut(clamp((t-REL[0]+.06*D)/(.1*D),0,1)),sink=easeInOut(clamp((t-REL[n-1]-SNAP)/(.28*D),0,1));
    body.style.transform=`translate(${-.4*turn}em,${5*sink}em) rotate(${-4*turn}deg)`;
    // The next dart waits in the hand; thrown ones fly to their balloon.
    const rr=r*Math.PI/180,vx=P0[0]-O[0],vy=P0[1]-O[1],P=[O[0]+vx*Math.cos(rr)-vy*Math.sin(rr)+dx,O[1]+vx*Math.sin(rr)+vy*Math.cos(rr)+dy];
    B.forEach((o,i)=>{
      if(o.popped)return;
      if(t<REL[i]){
        if(i&&t<REL[i-1]+SNAP){o.dart.style.opacity=0;return}
        const ux=bx[i]-P[0],uy=by[i]-.8-P[1],L=Math.hypot(ux,uy);
        o.R0=[P[0]+ux/L*3.1,P[1]+uy/L*3.1];o.dart.style.opacity=1;
        place(o.dart,o.R0[0],o.R0[1],Math.atan2(uy,ux),1,1);return;
      }
      if(!o.R0)return;
      const k=clamp((t-REL[i])/FLY,0,1),f=fly(o,i,1-(1-k)**1.5);
      o.dart.style.opacity=1;place(o.dart,f.x,f.y,f.a,f.s*(1-.3*f.q),f.s);
      if(k>=1)pop(o,i);
    });
    const sh=shake<0?0:Math.max(0,1-(performance.now()-shake)/180);
    cam.style.transform=`translate(${Math.sin(t*.11)*.12*sh}em,${Math.cos(t*.13)*.1*sh}em)`;
  });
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

/* Shooting gallery: a cluster of bright balloons; a toy pop gun aims at one at a time
   and fires a cork, and each balloon it pops leaves a number behind. */
// Bright party colours, none of them the wristband orange or yellow.
const BL_BRIGHT=["#ff3d6e","#2f9bff","#22c55e","#a855f7","#ff6ec7","#06c3d8","#e8304a","#5b6cff","#14b88a","#f472d0","#38bdf8","#c026d3"];
const GB_BALLOON=`<svg viewBox="0 0 60 110"><path d="M30 3C12 3 3 19 3 36c0 20 15 34 25 38l-3 6h10l-3-6c10-4 25-18 25-38C57 19 48 3 30 3Z" fill="var(--c)"/><path d="M44 11c12 12 14 34 2 50-6 6-12 10-16 12 14-13 20-37 14-62Z" fill="#000" opacity=".16"/><ellipse cx="19" cy="23" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(-22 19 23)"/><circle cx="25" cy="40" r="2.2" fill="#fff" opacity=".45"/><path d="M30 80q-5 7 0 14t0 14" stroke="#f3ead2" stroke-width="1.4" fill="none"/></svg>`;
const GB_GUN=`<svg viewBox="0 0 40 120"><rect x="14" y="6" width="12" height="60" rx="3" fill="#c9a24f"/><rect x="12" y="6" width="16" height="7" rx="2" fill="#f1d79a"/><rect x="13" y="38" width="14" height="4" fill="#8e6a2b"/><rect class="cork" x="15" y="0" width="10" height="8" rx="2.5" fill="#e8dcbc"/><path d="M7 62h26v22H7z" fill="#5b4128"/><path d="M33 70q8 0 8 11" stroke="#c9a24f" stroke-width="3" fill="none"/><path d="M10 82h20l5 36H5z" fill="#7a5530"/><path d="M10 82h20l1 6H9z" fill="#c9a24f"/></svg>`;
const GB_CROSS=`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="#fff4d0" stroke-width="2.5"/><path d="M20 1v11M20 28v11M1 20h11M28 20h11" stroke="#fff4d0" stroke-width="2.5"/><circle cx="20" cy="20" r="2" fill="#fff4d0"/></svg>`;
def("gallery","ยิงลูกโป่ง","ลูกโป่งสีสดใสลอยกระจายเต็มจอ ปืนจุกก๊อกเล็งแล้วยิงทีละลูก ลูกโป่งที่ถูกยิงแตกโพละ เศษยางกระจาย แล้วหมายเลขผู้ได้รับรางวัลเด้งออกมาแทนที่ทีละลูก","one","pop","confetti",async c=>{
  const {D,texts,cols,rows}=c,BW=rows>1?3.6:4.1,BH=BW*110/60,GAP=BW*1.4;
  // The whole stage is the sky: bigger number balloons in the middle, more balloons all round.
  const TYs=rows>1?[BH*.345+.6,BH*.345+.6+BH*.98]:[4.2],Hem=TYs[TYs.length-1]+BH*.655+4.8,Wem=Math.max(cols*GAP+4,Hem*c.W*.98/(c.SH*.95));
  const {wrap,u}=emWrap(c,"gbw",Wem,Hem,.98);
  const pal=shuffle([...BL_BRIGHT]);
  const tx=texts.map((_,i)=>{const {k,m}=c.spot(i);return Wem/2+(k-(m-1)/2)*GAP}),ty=texts.map((_,i)=>TYs[c.line(i)]);
  const decoys=scatterBalloons({W:Wem,H:Hem,wMin:BW*.62,wMax:BW*.84,max:40,
    avoid:[...tx.map((x,i)=>({x,y:ty[i],r:BW*.62})),{x:Wem/2,y:Hem-2.6,r:2.6}]}).map(d=>[d.x,d.cy,d.w/BW]);
const mk=(x,cy,w,col,cls)=>{const h=w*110/60,e=c.el("div","gb-bal "+cls,wrap,GB_BALLOON);
    e.style.cssText+=`left:${x-w/2}em;top:${cy-h*.345}em;width:${w}em;height:${h}em;--c:${col}`;return e};
  const dec=decoys.map(([x,y,s],j)=>({e:mk(x,y,BW*s,pal[(texts.length+j)%pal.length],"far"),ph:rand(0,6)}));
  const B=texts.map((t,i)=>{const col=pal[i%pal.length],e=mk(tx[i],ty[i],BW,col,"");
    const hold=c.el("div","gb-hold",wrap);hold.style.left=tx[i]+"em";hold.style.top=ty[i]+"em";
    const card=c.card(hold,c.cfit(u*GAP*.92),t);card.style.opacity=0;c.final(i,card);
    return {e,col,card,x:tx[i],y:ty[i],ph:rand(0,6),popped:false}});
  const bob=(o,t)=>Math.sin(t/380+o.ph)*.16;
  const GX=Wem/2,GY=Hem-.1,GL=4.59;
  const gun=c.el("div","gb-gun",wrap,GB_GUN),cork=gun.querySelector(".cork");
  gun.style.left=GX-.9+"em";gun.style.top=GY-GL+"em";
  const aim=c.el("div","gb-aim",wrap,GB_CROSS);
  // Shots in a random order: each lands at its lock time, after the sight glides over.
  const order=shuffle(texts.map((_,i)=>i)),locks=c.seq(.3,.86),FLY=Math.min(130,D*.045),GLIDE=Math.min(240,(locks[1]-locks[0]||400)*.55);
  const hit={};order.forEach((i,k)=>hit[i]=locks[k]);
  let fired=-1e9,now=0;
  const pop=o=>{
    o.popped=true;const y=o.y+bob(o,now);
    o.e.animate([{transform:o.e.style.transform,opacity:1},{transform:o.e.style.transform+" scale(1.3)",opacity:0}],{duration:100,fill:"forwards"});
    const fl=c.el("i","gb-flash",wrap);fl.style.left=o.x+"em";fl.style.top=y+"em";
    fl.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.5) rotate(20deg)",opacity:0}],{duration:280,fill:"forwards"});
    for(let k=0;k<14;k++){const s=c.el("i","gb-shred",wrap),a=rand(0,6.28),d=rand(1,2.4)*BW/2.6;s.style.background=o.col;
      s.animate([{transform:`translate(${o.x}em,${y}em)`,opacity:1},{transform:`translate(${o.x+Math.cos(a)*d}em,${y+Math.sin(a)*d+.9}em) rotate(${rand(-300,300)}deg)`,opacity:0}],{duration:rand(420,640),easing:"cubic-bezier(.2,.7,.4,1)",fill:"forwards"})}
    o.card.animate([{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.1)",offset:.6},{opacity:1,transform:"none"}],{duration:Math.max(240,D*.1),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"});
  };
  order.forEach(i=>c.at(Math.max(0,hit[i]-FLY),()=>{
    const o=B[i],th=Math.atan2(o.x-GX,GY-o.y),mx=GX+Math.sin(th)*GL,my=GY-Math.cos(th)*GL;
    fired=now;cork.style.opacity=0;
    const f=c.el("i","gb-cork",wrap);
    f.animate([{transform:`translate(${mx}em,${my}em)`},{transform:`translate(${o.x}em,${o.y+bob(o,now)}em)`}],{duration:FLY,fill:"forwards"});
    c.at(hit[i],()=>{f.remove();pop(o)});
    c.at(hit[i]+90,()=>cork.style.opacity=1);
  }));
  aim.animate([{opacity:0},{opacity:1}],{duration:300,delay:D*.12,fill:"backwards"});
  await c.loop(t=>{
    if(t>D)return false;now=t;
    [...dec,...B].forEach(o=>{if(!o.popped)o.e.style.transform=`translateY(${bob(o,t)}em) rotate(${Math.sin(t/520+o.ph)*3}deg)`});
    // The sight rests low, then glides to each balloon in turn and steadies before the shot.
    let ax=GX,ay=TYs[TYs.length-1]+3,px=ax,py=ay;
    for(const i of order){const o=B[i],st=hit[i]-FLY-GLIDE,ox=o.x,oy=o.y+bob(o,t);
      if(t<st)break;const q=easeInOut(clamp((t-st)/GLIDE,0,1));ax=px+(ox-px)*q;ay=py+(oy-py)*q;px=ox;py=oy;if(q<1)break}
    aim.style.transform=`translate(${ax-1}em,${ay-1}em)`;
    const done=order.every(i=>B[i].popped);aim.style.visibility=done?"hidden":"";
    const th=Math.atan2(ax-GX,GY-ay),kick=Math.max(0,1-(t-fired)/140)*.35;
    gun.style.transform=`rotate(${th*180/Math.PI}deg) translateY(${kick}em)`;
  });
});

/* Window cleaning: the numbers are painted on a grimy, fogged window pane. A cloth
   rubs each one clean in turn, a glint shows it polished, then a shine runs across
   the whole glass. */
const CLOTH=`<svg viewBox="0 0 100 80"><path d="M14 22 Q8 6 30 8 Q48 2 62 10 Q86 6 90 26 Q98 44 84 58 Q78 76 54 72 Q32 80 18 64 Q2 52 10 38Z" fill="#3f93d1"/><path d="M14 22 Q8 6 30 8 Q48 2 62 10 Q86 6 90 26 Q70 18 50 24 Q30 30 14 22Z" fill="#6ab4e6"/><path d="M24 34 Q44 28 70 36M20 48 Q42 42 78 50M30 62 Q50 56 70 62" fill="none" stroke="#2a73ac" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M28 16 Q44 12 60 16" stroke="#b5dcf5" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const HOLLY=`<svg viewBox="0 0 60 40"><path d="M30 22 C22 14 10 16 4 24 C10 24 12 28 10 32 C18 32 26 30 30 22Z" fill="#2f7a4f"/><path d="M30 22 C38 14 50 16 56 24 C50 24 48 28 50 32 C42 32 34 30 30 22Z" fill="#256644"/><circle cx="27" cy="20" r="4" fill="#d2333a"/><circle cx="33" cy="19" r="3.6" fill="#e04048"/><circle cx="30" cy="25" r="3.6" fill="#c42a31"/></svg>`;
def("window","เช็ดกระจก","ทั้งจอเป็นกระจกหน้าต่างที่เลอะฝุ่นและคราบทึบจนแทบมองไม่เห็น ผ้าเช็ดกระจกถูทีละจุดจนเห็นหมายเลขที่ติดอยู่บนกระจก ประกายวิ้งขึ้นตรงที่ขัดเงาแล้ว สุดท้ายแสงเงาวับวิ่งผ่านกระจกทั้งบาน","one","polish","glitter",async c=>{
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
  const rub=(x,y,r,a=.5)=>{g.save();g.globalCompositeOperation="destination-out";const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.7,`rgba(0,0,0,${a*.6})`);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()};
  const cloth=c.el("div","wn-cloth",pane,CLOTH);
  // One cloth works along the numbers: it moves to each one, rubs it in loops, and
  // the number is clean by its lock time.
  const locks=c.seq(.3,.84),gap=texts.length>1?locks[1]-locks[0]:D*.5,WIPE=Math.min(620,gap*.88),MOVE=Math.min(160,WIPE*.25);
  const start={x:PW*.5+CW*cols*.5+2,y:PH+1.5};
  const where=t=>{
    for(let i=0;i<P.length;i++){const o=P[i],a=o.lock-WIPE;
      if(t<a){const prev=i?P[i-1]:start,q=easeInOut(clamp((t-(a-MOVE))/MOVE,0,1));if(!i&&t<a-MOVE)return {...start,rub:false};return {x:prev.x+(o.x-prev.x)*q,y:prev.y+(o.y-prev.y)*q,rub:false}}
      if(t<o.lock){const q=(t-a)/WIPE,ph=q*Math.PI*2*2.6;return {x:o.x+Math.sin(ph)*CW*.38*(1-.2*q),y:o.y+Math.cos(ph*.5)*CH*.3,rub:true,i}}}
    const last=P[P.length-1],q=easeInOut(clamp((t-last.lock)/300,0,1));return {x:last.x+(PW+2-last.x)*q,y:last.y+(-3-last.y)*q,rub:false};
  };
  P.forEach((o,i)=>o.lock=locks[i]);
  P.forEach(o=>c.at(o.lock,()=>{
    // The last few smears go, the number comes clean with a glint.
    g.save();g.globalCompositeOperation="destination-out";g.translate(o.x*u,o.y*u);g.scale(CW/CH,1);
    const r=CH*.62*u,gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,"#000");gr.addColorStop(.72,"#000");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore();
    o.card.animate([{filter:"brightness(1)"},{filter:"brightness(1.6) drop-shadow(0 0 .12em #fff)",offset:.35},{filter:"none"}],{duration:520});
    for(const [dx,dy,s] of [[.32,-.26,1],[-.3,.22,.6]]){const st=c.el("i","wn-glint",pane);st.style.cssText+=`left:${o.x+dx*CW}em;top:${o.y+dy*CH}em`;
      st.animate([{transform:"translate(-50%,-50%) scale(0) rotate(0deg)",opacity:1},{transform:`translate(-50%,-50%) scale(${s}) rotate(45deg)`,opacity:1,offset:.4},{transform:"translate(-50%,-50%) scale(0) rotate(90deg)",opacity:0}],{duration:560,fill:"forwards"})}
  }));
  // When every number is clean, a shine sweeps the whole pane.
  c.at(Math.min(D-300,locks[locks.length-1]+260),()=>{const sh=c.el("i","wn-shine",pane);
    sh.animate([{transform:"translateX(-60%) skewX(-20deg)",opacity:0},{opacity:1,offset:.25},{transform:"translateX(260%) skewX(-20deg)",opacity:0}],{duration:620,easing:"ease-in-out",fill:"forwards"})});
  cloth.animate([{opacity:0},{opacity:1}],{duration:200,delay:Math.max(0,locks[0]-WIPE-MOVE-200),fill:"backwards"});
  let prev=null;
  await c.loop(t=>{
    if(t>D)return false;
    const w=where(t);
    cloth.style.transform=`translate(${w.x}em,${w.y}em) translate(-50%,-40%) rotate(${Math.sin(t/120)*10}deg)`;
    if(w.rub){const x=w.x*u,y=w.y*u;
      // Rub along the path since the last frame, so fast strokes leave no gaps.
      if(prev){const d=Math.hypot(x-prev[0],y-prev[1]),k=Math.max(1,Math.ceil(d/(u*.35)));for(let j=1;j<=k;j++)rub(prev[0]+(x-prev[0])*j/k,prev[1]+(y-prev[1])*j/k,u*1.25,.32)}
      prev=[x,y]}else prev=null;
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
def("spellring","วงแหวนประกายไฟ","เวทีมืดลง จุดประกายไฟเล็กๆ ผุดขึ้นทีละจุดแบบสุ่ม แต่ละจุดหมุนวนขยายออกเป็นวงแหวนประกายไฟ สะเก็ดไฟพุ่งรอบวงและกระเด็นร่วง แล้วหมายเลขผู้ได้รับรางวัลปรากฏขึ้นกลางวง","one","sparkle","glitter",async c=>{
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
    const card=c.card(hold,c.cfit(R*1.45),t);card.style.opacity=0;c.final(i,card);
    c.at(at+GROW*.85,()=>card.animate([{opacity:0,transform:"scale(.55)",filter:"blur(5px) brightness(2)"},{opacity:1,transform:"scale(1.06)",filter:"brightness(1.3)",offset:.6},{opacity:1,transform:"none",filter:"none"}],{duration:Math.min(600,D*.22),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"}));
    return {hole,ring:sparkPortal({x,y,R,at,dur:GROW,density:.75})}});
  await c.loop((t,dt)=>{if(t>D)return false;
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";
    Rg.forEach(o=>{o.hole.style.transform=`translate(-50%,-50%) scale(${o.ring.radius(t)/R})`;o.ring.step(g,t,dt)});
    g.globalCompositeOperation="source-over"});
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
    card.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(${s})` },
        { transform: "scale(1.1)", offset: 0.62, easing: "cubic-bezier(.4,0,.3,1)" },
        { transform: "none" },
      ],
      { duration: HANDOFF_MS, delay: i * 60, easing: "cubic-bezier(.3,.1,.3,1)", fill: "backwards" },
    );
  });
  host.animate(
    [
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
// Scenes whose own colour effect always ends them (smoke from the grill, the cloth's polish).
const SCENE_COLOR = ["smoke", "polish", "develop"];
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
  const gap = together || cards.length < 2 ? 0 : Math.min(450, 1500 / (cards.length - 1));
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
