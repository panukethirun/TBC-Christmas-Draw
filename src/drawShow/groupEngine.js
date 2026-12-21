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
def("stockings","ถุงเท้าบนเตาผิง","ถุงเท้าหลายสีหลายลาย มีถุงเท้าซานต้าอยู่ด้วย แขวนเรียงบนเตาผิง สั่นดุ๊กดิ๊กแรงขึ้นเรื่อยๆ แล้วป้ายหมายเลขเด้งออกมาจากถุงเท้าทีละใบ","one","burst","stars",async c=>{
  const {W,SH,D,texts,cols,rows}=c,side=cols<=2?2:cols<=3?1:0;
  const Sw=Math.min(W*.88/(cols*1.9+side*2*1.15+.9),SH*(rows>1?.21:.4));
  // A mantel for each line of stockings.
  let hold=c.center();
  if(rows>1){hold=c.el("div","",hold);hold.style.cssText=`display:flex;flex-direction:column;align-items:center;gap:${Sw*.3}px`}
  const S=[];
  c.lines.forEach(line=>{
    const wrap=c.el("div","stk",hold);wrap.style.fontSize=Sw+"px";c.el("div","mantel",wrap);const row=c.el("div","stk-row",wrap);
    const kinds=shuffle(["santa",...shuffle(["stripes","plaid","snow","dots","zigzag","berry","santa","stripes","snow","dots"]).slice(0,line.length+side*2-1)]);
    kinds.forEach((k,j)=>{const li=j-side,has=li>=0&&li<line.length,i=line[li],col=c.el("div","stc"+(has?" wide":""),row);c.el("i","hook",col);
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
// Five wrapping papers, one per box, all with the same gold ribbon.
const GIFT_WRAP=[
  ["linear-gradient(90deg,#7a1f22,#a8322e 40%,#7a1f22)","linear-gradient(#b8443c,#7a1f22)"],
  ["linear-gradient(90deg,#1f5a44,#2f7a5c 40%,#1f5a44)","linear-gradient(#3a7d60,#1f5a44)"],
  ["linear-gradient(90deg,#1d3557,#2f5689 40%,#1d3557)","linear-gradient(#3c67a0,#1d3557)"],
  ["linear-gradient(90deg,#4a2450,#6e3a76 40%,#4a2450)","linear-gradient(#7d4787,#4a2450)"],
  ["linear-gradient(90deg,#5e4326,#8a6a3e 40%,#5e4326)","linear-gradient(#9a7a4a,#6a4e2c)"],
];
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
def("candles","เทียนแห่งความหวัง","ไฟบนเวทีหรี่ลง ประกายไฟเดินไปจุดเทียนทีละเล่ม แสงเทียนเผยหมายเลขผู้ได้รับรางวัลเหนือเทียนแต่ละเล่ม","one","fade","glitter",async c=>{
  const {W,H,SH,D,n,texts}=c;
  c.el("div","dimmer").animate([{opacity:0},{opacity:1}],{duration:D*.15,fill:"forwards"});
  const fs=Math.min(SH*(c.rows>1?.068:.1),W*.88/(c.cols*(c.rows>1?6:4.7))),R=c.rowEls("candles",fs*.6);
  R.forEach(r=>{r.style.fontSize=fs+"px";r.style.gap=c.rows>1?"1.4em":".2em"})
  const cs=texts.map((t,i)=>{const col=c.el("div","cand wide",R[c.line(i)]),dg=c.el("div","cdig",col,"???"),fl=c.el("div","cflame",col,"<i></i>");
    c.el("div","cbody",col).style.height=2.2+(i%2)*.4+"em";c.el("div","cbase",col);c.final(i,dg);return {dg,fl,col}});
  const spark=c.el("div","cspark"),stops=c.seq(.22,.86),t0=performance.now();let prev={x:-20,y:H*.7};
  for(let i=0;i<n;i++){const w=c.rel(cs[i].fl),to={x:w.x,y:w.y+w.h*.3},mv=Math.min(420,(stops[i]-(i?stops[i-1]:0))*.75);
    const lead=stops[i]-mv-(performance.now()-t0);if(lead>0)await c.wait(lead);
    await spark.animate([{transform:`translate(${prev.x}px,${prev.y}px)`,opacity:1},{transform:`translate(${(prev.x+to.x)/2}px,${Math.min(prev.y,to.y)-H*.08}px)`,opacity:1,offset:.5},{transform:`translate(${to.x}px,${to.y}px)`,opacity:1}],
      {duration:mv,easing:"ease-in-out",fill:"forwards"}).finished;
    if(!c.alive())throw "abort";
    prev=to;cs[i].col.classList.add("lit");cs[i].dg.textContent=texts[i];cs[i].dg.classList.add("locked-flash")}
  spark.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"});
});

/* ===== G7. Elf's typewriter (from typewriter) ===== */
def("typewriter","เครื่องพิมพ์ดีดของเอลฟ์","เครื่องพิมพ์ดีดรัวแป้น พิมพ์รายการหมายเลขผู้ได้รับรางวัลลงใบประกาศทีละบรรทัด จบแต่ละบรรทัดด้วยเสียงกระดิ่ง ติ๊ง!","one","stamp","confetti",async c=>{
  const {W,SH,D,n,texts}=c;
  const Bw=Math.min(W*.5,SH*1.05),u=Bw/10,tw=c.el("div","tw",c.center());tw.style.fontSize=u+"px";
  const paper=c.el("div","tw-paper",tw,"<small>CHRISTMAS GIFTS · ผู้ได้รับรางวัล</small>");
  const f=Math.min(c.cfit(Bw*.5)*.85,(SH*.95-4.6*u)/(n*1.2+.3));
  const lines=texts.map((t,i)=>{const ln=c.el("div","tw-line",paper);ln.style.fontSize=f+"px";c.el("span","tw-no",ln,(i+1)+".");
    const num=c.el("div","tw-num",ln),sl=[...t].map(()=>c.el("span","",num,"&nbsp;"));c.final(i,num,{bg:"#fbf6e8"});return sl});
  const body=c.el("div","tw-body",tw);c.el("i","tw-roller",body);
  const keys=c.el("div","tw-keys",body),K=[...Array(30)].map(()=>c.el("i","",keys)),ding=c.el("div","tw-ding",tw,"ติ๊ง!");
  paper.animate([{transform:"translateY(1.5em)",opacity:0},{transform:"none",opacity:1}],{duration:D*.18,easing:"ease-out",fill:"both"});
  const slots=lines.flat(),total=slots.length;let locked=0;
  const owner=lines.flatMap((sl,i)=>sl.map((_,j)=>[i,j]));
  slots.forEach((e,k)=>c.at(D*(.22+.66*(k+1)/total),()=>{const [i,j]=owner[k];e.className="on";locked=k+1;
    e.animate([{transform:"translateY(-.15em) scale(1.35)",opacity:.3},{transform:"none",opacity:1}],{duration:110,easing:"ease-in"});
    body.animate([{transform:"translateY(.04em)"},{transform:"none"}],{duration:90});
    if(j===texts[i].length-1)ding.animate([{opacity:0,transform:"scale(.5) rotate(-10deg)"},{opacity:1,transform:"scale(1.15) rotate(6deg)",offset:.4},{opacity:i===n-1?1:0,transform:"none"}],{duration:i===n-1?300:240,fill:"forwards"})}));
  await c.loop(t=>{if(t>D)return false;if(t<D*.2)return;
    if(Math.random()<.45){const k=K[ri(0,29)];k.classList.add("dn");setTimeout(()=>k.classList.remove("dn"),60)}
    if(locked<total&&Math.random()<.5){slots[locked].textContent=ri(0,9);slots[locked].className="ghost"}});
});

/* ===== G9. Christmas baubles (from bauble) ===== */
const CRACKS=`<svg viewBox="0 0 100 100"><path pathLength="1" d="M50 8 L44 30 L55 42 L46 60 L58 78 L52 96"/><path pathLength="1" d="M44 30 L22 38 L12 55"/><path pathLength="1" d="M55 42 L78 36 L90 52"/><path pathLength="1" d="M46 60 L26 70 L18 84"/><path pathLength="1" d="M58 78 L80 70"/></svg>`;
def("baubles","ลูกบอลคริสต์มาสแตก","ลูกบอลทองและเขียวแขวนเรียงกันแกว่งไปมา เริ่มมีรอยร้าว แล้วแตกกระจายทีละลูก เผยหมายเลขผู้ได้รับรางวัล","one","burst","glitter",async c=>{
  const {W,H,D,n,texts}=c;
  const S=Math.min(W*.8/(c.cols*1.18),H*(c.rows>1?.2:.3)),GX=c.rows>1?Math.min(W*.8/c.cols,S*1.9):S*1.18,pre=D*.26,breaks=c.seq(.42,.8);
  const B=texts.map((t,i)=>{
    // Two lines: the second hangs lower, on longer strings.
    const {k,m}=c.spot(i),L=c.rows>1?H*.42+c.line(i)*S*1.4+(k%2?S*.08:0)+S/2:H*(.5+(i%2?.05:-.02))+S/2,pend=c.el("div","pend"+(i%2?" g":""));
    pend.style.cssText+=`left:${W/2+(k-(m-1)/2)*GX}px;width:${S}px;height:${L}px;margin-left:${-S/2}px`;
    c.el("div","str",pend).style.height=L-S*.95+"px";
    const ball=c.el("div","ball",pend);ball.style.width=ball.style.height=S+"px";
    c.el("div","band",ball);const bn=c.el("div","bnum",ball,c.label());bn.style.fontSize=S*.28+"px";
    const cracks=c.el("div","",ball,CRACKS).querySelectorAll("path");
    return {pend,ball,bn,cracks,ph:rand(0,6),br:breaks[i],broken:false,g:i%2}});
  B.forEach((o,i)=>c.at(o.br,()=>{
    o.broken=true;const cp=c.rel(o.ball);o.pend.remove();
    const fl=c.el("i","bflash");fl.style.cssText+=`left:${cp.x}px;top:${cp.y}px;width:${S*3}px;height:${S*3}px`;
    fl.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:600});
    for(let k=0;k<Math.round(84/n)+10;k++){const sh=c.el("div","shard"+(o.g?" g":"")),s=rand(S*.08,S*.24);
      sh.style.cssText+=`left:${cp.x-s/2}px;top:${cp.y-s/2}px;width:${s}px;height:${s}px;clip-path:polygon(${rand(0,40)}% ${rand(0,30)}%,${rand(60,100)}% ${rand(0,50)}%,${rand(20,80)}% ${rand(70,100)}%)`;
      const a=rand(0,6.28),v=rand(S*.5,S*1.6),dx=Math.cos(a)*v,dy=Math.sin(a)*v;
      sh.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${dx*.6}px,${dy*.6}px) rotate(${rand(-200,200)}deg)`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy+H*.5}px) rotate(${rand(-500,500)}deg)`,opacity:0}],{duration:rand(900,1400),easing:"cubic-bezier(.15,.6,.5,1)",fill:"forwards"})}
    const spot=c.el("div","bspot");spot.style.cssText+=`left:${cp.x}px;top:${cp.y}px`;
    const card=c.card(spot,c.cfit(S*(c.rows>1?1.65:1.25)),texts[i]);c.final(i,card);
    card.animate([{transform:"scale(.25)",opacity:0,filter:"brightness(3)"},{transform:"scale(1.08)",opacity:1,offset:.6},{transform:"none",opacity:1,filter:"none"}],{duration:Math.min(650,D*.3),easing:"ease-out",fill:"forwards"})}));
  await c.loop(t=>{if(t>D)return false;const p=t/D;
    B.forEach(o=>{if(o.broken)return;
      o.pend.style.transform=`rotate(${Math.sin(t/420+o.ph)*13*(1-p*.6)}deg)`;
      if(t%90<20)o.bn.textContent=c.label();
      const q=clamp((t-(o.br-pre))/pre,0,1);
      if(q>0){o.cracks.forEach((pa,k)=>(pa.style.strokeDashoffset=clamp(1-(q*1.6-k*.12),0,1)));o.ball.style.transform=`translate(${rand(-1,1)*q*4}px,${rand(-1,1)*q*4}px)`}})});
});

/* ===== G11. Letters from the North Pole (from letter) ===== */
def("letter","จดหมายจากขั้วโลกเหนือ","ซองจดหมายบินเข้ามาเรียงกัน ตราประทับแตกทีละซอง ฝาซองเปิด แล้วจดหมายเลื่อนออกมาพร้อมหมายเลขผู้ได้รับรางวัล","one","stamp","streamers",async c=>{
  const {W,H,SH,D,n,texts}=c;
  const E=Math.min(W*.9/(c.cols*1.1),SH*.95/(c.rows>1?2.3:1.1)),EH=E*.62,R=c.rowEls("envrow",0);
  R.forEach(r=>{r.style.gap=E*.1+"px";r.style.marginTop=EH*.75+"px"});
  const L=texts.map((t,i)=>{
    const wrap=c.el("div","envw g",R[c.line(i)]);wrap.style.cssText+=`width:${E}px;height:${EH}px;--sf:${E*.026}px;--ef:${E*.045}px`;
    c.el("div","env-back",wrap);
    const letter=c.el("div","letter",wrap,`<small>NORTH POLE · CHRISTMAS POST</small><div class="lnum"></div><em>ถึง ผู้ได้รับรางวัล ✦</em>`),ln=letter.querySelector(".lnum");
    ln.style.fontSize=c.fit(E*.75)*.8+"px";ln.style.color="#163e33";ln.textContent=c.label();c.final(i,ln,{bg:"#fffdf6"});
    c.el("div","env-front",wrap);const flap=c.el("div","env-flap",wrap),seal=c.el("div","seal",wrap,"✦");
    seal.style.width=seal.style.height=E*.14+"px";seal.style.fontSize=E*.06+"px";
    wrap.animate([{transform:`translate(${W*.7}px,${-H*.3}px) rotate(25deg) scale(.6)`},{transform:"rotate(-4deg)",offset:.8},{transform:"none"}],{duration:D*.2,delay:i*D*.04,easing:"cubic-bezier(.2,.7,.3,1)",fill:"backwards"});
    return {wrap,letter,ln,flap,seal,done:false}});
  c.seq(.3,.58).forEach((t0,i)=>{const o=L[i];
    c.at(t0,()=>{o.wrap.animate([{transform:"rotate(0)"},{transform:"rotate(-3deg)"},{transform:"rotate(3deg)"},{transform:"rotate(0)"}],{duration:D*.06});
      o.seal.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:"translate(-50%,-50%) scale(1.7)",opacity:0}],{duration:D*.07,delay:D*.04,fill:"forwards"});
      o.flap.animate([{transform:"rotateX(0)"},{transform:"rotateX(180deg)"}],{duration:D*.12,delay:D*.06,easing:"ease-in-out",fill:"forwards"})});
    c.at(t0+D*.12,()=>(o.flap.style.zIndex=0));
    c.at(t0+D*.18,()=>o.letter.animate([{transform:"none"},{transform:`translateY(${-EH*.7}px)`}],{duration:D*.16,easing:"cubic-bezier(.3,.8,.3,1)",fill:"forwards"}));
    c.at(t0+D*.26,()=>{o.done=true;o.ln.textContent=texts[i];o.ln.classList.add("locked-flash")})});
  await c.loop(t=>{if(t>D)return false;L.forEach(o=>{if(!o.done&&Math.random()<.35)o.ln.textContent=c.label()})});
});

/* ===== G12. Instant camera (from polaroid) ===== */
const plCam=id=>`<svg viewBox="0 0 160 120"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1e3"/><stop offset="1" stop-color="#d6c9ae"/></linearGradient><radialGradient id="${id}l" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#7593a3"/><stop offset=".45" stop-color="#1f2e37"/><stop offset="1" stop-color="#070b0e"/></radialGradient></defs><rect x="4" y="12" width="152" height="104" rx="16" fill="url(#${id}b)"/><path d="M4 46 V28 Q4 12 20 12 H140 Q156 12 156 28 V46Z" fill="#2c2a27"/><path d="M20 14 H140" stroke="#5a5650" stroke-width="2" stroke-linecap="round"/><rect x="4" y="46" width="152" height="5" fill="#c8312f"/><rect x="4" y="51" width="152" height="3" fill="#c9a24f"/><rect x="18" y="20" width="24" height="17" rx="4" fill="#0f1518" stroke="#4a4844" stroke-width="2"/><rect x="22" y="23" width="9" height="5" rx="2" fill="#5d7480" opacity=".6"/><rect x="110" y="19" width="34" height="19" rx="3" fill="#cfd8db" stroke="#4a4844" stroke-width="2"/><path d="M114 24H140M114 28.5H140M114 33H140" stroke="#9aa6aa" stroke-width="1.2"/><rect class="pl-flw" x="110" y="19" width="34" height="19" rx="3" fill="#fffef5" opacity="0"/><circle cx="80" cy="78" r="31" fill="#1b1a18"/><circle cx="80" cy="78" r="26" fill="#3d3b37" stroke="#57544e" stroke-width="1.5"/><circle cx="80" cy="78" r="19" fill="url(#${id}l)"/><circle cx="80" cy="78" r="7" fill="#05080a" opacity=".65"/><ellipse cx="72.5" cy="70.5" rx="6.5" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 72.5 70.5)"/><circle class="pl-btn" cx="135" cy="78" r="7.5" fill="#c8312f" stroke="#8e1f1d" stroke-width="2"/><rect x="26" y="105" width="108" height="6" rx="3" fill="#121110"/></svg>`;
let plN=0;
def("polaroid","กล้องโพลารอยด์","กล้องโพลารอยด์กดชัตเตอร์ แฟลชสว่างวาบ รูปถ่ายเลื่อนออกจากกล้องทีละใบ ลอยไปเรียงกัน แล้วภาพค่อยๆ ชัดขึ้นจนเห็นหมายเลขผู้ได้รับรางวัล","one","fade","confetti",async c=>{
  const {W,H,SH,D,n,texts}=c,id="gpl"+ ++plN;
  const u=Math.min(W*.9/(c.cols*8.4+(c.cols-1)*1.2),SH*.92/(c.rows*10+(c.rows-1)*1.2)),R=c.rowEls("plrow",1.2*u);
  R.forEach(r=>r.style.cssText+=`font-size:${u}px;gap:${1.2*u}px`);
  const P=texts.map((t,i)=>{const g=c.el("div","pl-g",R[c.line(i)]),photo=c.el("div","pl-photo",g),img=c.el("div","pl-img",photo);c.el("i","pl-bokeh",img);
    const card=c.card(img,c.cfit(u*7.4*.88),t);c.final(i,card);
    const dev=c.el("i","pl-dev",img),sheen=c.el("i","pl-sheen",photo);c.el("div","pl-cap",photo,"Christmas "+new Date().getFullYear());
    return {g,dev,sheen,rot:n>1?rand(-3.5,3.5):0}});
  const cu=Math.min(SH*.55/7.5,W*.42/10),cam=c.el("div","pl-cam",null,plCam(id)),body=cam.firstChild;
  cam.style.cssText+=`font-size:${cu}px;left:${W/2-5*cu}px;top:${H*.5-3.75*cu}px`;
  const flash=c.el("i","pl-flash"),slot={x:W/2,y:H*.5-3.75*cu+7.2*cu};
  cam.animate([{transform:"translateY(1.4em)",opacity:0},{transform:"none",opacity:1}],{duration:.12*D,easing:"cubic-bezier(.2,.8,.3,1)"});
  c.at(.12*D,()=>cam.querySelector(".pl-btn").animate([{transform:"none"},{transform:"scale(.72)"},{transform:"none"}],{duration:.08*D}));
  c.at(.16*D,()=>{flash.animate([{opacity:0},{opacity:.7,offset:.12},{opacity:0}],{duration:Math.max(240,.22*D),easing:"ease-out"});
    cam.querySelector(".pl-flw").animate([{opacity:0},{opacity:1,offset:.1},{opacity:0}],{duration:.2*D});
    body.animate([{transform:"none"},{transform:"translateY(.12em) scale(.985)"},{transform:"none"}],{duration:.12*D,easing:"ease-out"})});
  cam.animate([{transform:"none",opacity:1},{transform:"translateY(-3em) scale(.9)",opacity:0}],{delay:.5*D,duration:.15*D,easing:"cubic-bezier(.5,0,.75,.4)",fill:"forwards"});
  c.seq(.2,.44).forEach((s,i)=>{const o=P[i],r=c.rel(o.g),dx=slot.x-r.x,dy=slot.y-r.y;
    // Out of the slot, then up into its place in the row with a little wobble while it develops.
    o.g.animate([{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:0},{transform:`translate(${dx}px,${dy+u*1.5}px) scale(.4)`,opacity:1,offset:.18},
      {transform:`translate(${dx*.1}px,${-u*.4}px) scale(1.03) rotate(${o.rot-3}deg)`,offset:.7},{transform:`rotate(${o.rot}deg)`}],
      {delay:s,duration:.3*D,easing:"cubic-bezier(.3,.6,.35,1)",fill:"both"});
    o.dev.animate([{opacity:1,backgroundColor:"#3f4d56"},{opacity:.86,backgroundColor:"#4a4840",offset:.35},{opacity:0,backgroundColor:"#6b5134"}],{delay:s+.1*D,duration:.32*D,easing:"cubic-bezier(.4,0,.6,1)",fill:"both"});
    o.sheen.animate([{transform:"translateX(-130%) skewX(-18deg)",opacity:0},{opacity:1,offset:.3},{transform:"translateX(130%) skewX(-18deg)",opacity:0}],{delay:s+.36*D,duration:.16*D,easing:"ease-in-out"})});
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

/* Darts: one thrower, seen from behind, pops a row of balloons one dart at a time. */
def("darts","ปาลูกดอกใส่ลูกโป่ง","มองจากด้านหลังคนปา ลูกโป่งลอยเรียงกัน มือง้างแล้วปาลูกดอกใส่ทีละลูก ลูกโป่งแตกโพละ เศษยางกระจาย แล้วหมายเลขเด้งออกมาจากกลางลูกโป่งทีละลูก","one","burst","confetti",async c=>{
  const n=c.n,D=c.D,GAP=c.rows>1?6.6:5.4,COLS=shuffle([...DZ_COLS]),BW=4.4,BH=BW*80/60,
    // Two lines of balloons push the thrower down by dy.
    dy=c.rows>1?4.8:0,Wem=Math.max(20,c.cols*GAP+3),Hem=14+dy;
  const {wrap,u}=emWrap(c,"dzw",Wem,Hem);
  const off=Wem/2-10,TYs=c.rows>1?[3.4,3.4+BH*1.02]:[4.6];
  const cam=c.el("div","dz-cam",wrap);cam.style.transformOrigin=`${Wem/2}em ${TYs[0]}em`;
  c.el("i","dz-spot",cam).style.cssText+=`left:${Wem/2-9}em`;
  const bx=c.texts.map((_,i)=>{const {k,m}=c.spot(i);return Wem/2+(k-(m-1)/2)*GAP}),by=c.texts.map((_,i)=>TYs[c.line(i)]);
  const B=c.texts.map((t,i)=>{
    const TY=by[i],top=TY-BH*.476,str=c.el("div","dz-str",cam,DZ_STRING),bal=c.el("div","dz-bal",cam,DZ_BALLOON);
    str.style.cssText+=`left:${bx[i]-.25}em;top:${top+BH*.988}em;height:${BH*.49}em`;
    bal.style.cssText+=`left:${bx[i]-BW/2}em;top:${top}em;width:${BW}em;height:${BH}em`;
    bal.style.setProperty("--c",COLS[i%COLS.length]);
    const hold=c.el("div","dz-hold",cam);hold.style.left=bx[i]+"em";hold.style.top=TY+"em";
    const card=c.card(hold,c.cfit(u*BW*(c.rows>1?1.3:.98)),t);card.style.opacity=0;c.final(i,card);
    const dart=c.el("div","dz-dart",cam,DZ_DART);dart.style.opacity=0;
    return {str,bal,card,dart,ph:rand(0,6),R0:null,popped:false};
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
      s.style.cssText+=`width:${w}em;height:${w*rand(.6,1.1)}em;background:${COLS[i%COLS.length]};clip-path:${DZ_SHREDS[k%3]}`;
      const x0=bx[i]+Math.cos(a)*r0,y0=TY+Math.sin(a)*r0*1.2,x1=bx[i]+Math.cos(a)*(r0+d),y1=TY+Math.sin(a)*(r0+d)*1.1,rot=rand(-540,540);
      s.animate([{transform:`translate(${x0}em,${y0}em) rotate(0deg)`,opacity:1},{transform:`translate(${(x0+x1)/2}em,${(y0+y1)/2-.4}em) rotate(${rot/2}deg) scale(.9)`,opacity:1,offset:.45},{transform:`translate(${x1}em,${y1+1.8}em) rotate(${rot}deg) scale(.7)`,opacity:0}],{duration:rand(480,760),easing:"cubic-bezier(.15,.7,.4,1)",fill:"forwards"})}
    o.str.animate([{transform:o.str.style.transform,opacity:1},{transform:"translateY(3em) rotate(25deg)",opacity:0}],{duration:480,easing:"ease-in",fill:"forwards"});
    const dc=o.dart.style.transform;
    o.dart.animate([{transform:dc,opacity:1},{transform:dc,opacity:1,offset:.2},{transform:`translate(0.4em,3em) ${dc} rotate(70deg)`,opacity:0}],{duration:Math.max(300,D*.28),easing:"ease-in",fill:"forwards"});
    o.card.animate([{opacity:0,transform:"scale(.2)"},{opacity:1,transform:"scale(1.12)",offset:.6},{opacity:1,transform:"none"}],{duration:Math.max(220,D*.18),easing:"cubic-bezier(.2,.9,.3,1)",fill:"forwards"});
  };
  await c.loop(t=>{
    if(t>D)return false;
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
def("stamp","ตรายางปั๊มหมายเลข","ตรายางไม้จุ่มแท่นหมึก แล้วกระโดดปั๊มลงบนกระดาษอวยพรทีละช่องแรงๆ แต่ละครั้งที่ยกออก เห็นหมายเลขผู้ได้รับรางวัลประทับเป็นหมึกบนกระดาษ","one","stamp","confetti",async c=>{
  const n=c.n,D=c.D,S=6.4,PWm=Math.max(15.2,c.cols*S+1.4),Wem=PWm+4.8,Hem=13;
  const {wrap,u}=emWrap(c,"spw",Wem,Hem);
  const paper=c.el("div","sp-paper",wrap);paper.style.width=PWm+"em";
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
  const AT=c.seq(.34,.8),DN=.035*D,HD=.04*D;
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
      if(k<0){const L=PRESS[n-1],a=easeOutCubic(clamp((t-AT[n-1]-HD)/(.08*D),0,1)),b=easeInOut(clamp((t-AT[n-1]-HD-.03*D)/(.16*D),0,1));
        x=L[0]+(EXIT[0]-L[0])*b;y=L[1]-2.6*a+(EXIT[1]-L[1]+2.6)*b;r=-3+18*b}
      else if(t<AT[k]-DN){const s0=k?AT[k-1]+HD:.15*D,from=k?PRESS[k-1]:PAD,q=easeInOut(clamp((t-s0)/Math.max(1,AT[k]-DN-s0),0,1));
        x=from[0]+(ABOVE[k][0]-from[0])*q;y=from[1]+(ABOVE[k][1]-from[1])*q-(k?1.1:2.2)*Math.sin(q*Math.PI);r=-3+(k?4:7)*Math.sin(q*Math.PI)}
      else if(t<AT[k]){const q=((t-(AT[k]-DN))/DN)**2;x=ABOVE[k][0];y=ABOVE[k][1]+(PRESS[k][1]-ABOVE[k][1])*q}
      else{[x,y]=PRESS[k];sq=1-.4*clamp((t-AT[k])/HD,0,1);if(!printed[k])print(k)}
    }
    stp.style.setProperty("--sq",sq);
    stp.style.transform=`translate(${x}em,${y}em) rotate(${r}deg)`;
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
def("plane","เครื่องบินกระดาษ","เครื่องบินกระดาษร่อนเข้ามาทีละลำ ตีลังกากลางอากาศ แล้วร่อนลงเรียงกัน จากนั้นแต่ละลำค่อยๆ คลี่ออกเป็นแผ่นกระดาษโน้ตที่เขียนหมายเลขผู้ได้รับรางวัลไว้","one","unwrap","streamers",async c=>{
  const n=c.n,D=c.D,SL=7,Wem=Math.max(20,c.cols*SL+2),Hem=12,K0=1.25,K=K0*Math.min(1,(SL-.5)/(7.875*K0));
  const {wrap,u}=emWrap(c,"ppw",Wem,Hem,.94);
  const {g}=c.canvasIn(wrap,Wem*u,Hem*u);
  const CX=c.texts.map((_,i)=>{const {k,m}=c.spot(i);return Wem/2+(k-(m-1)/2)*SL}),
    CY=c.texts.map((_,i)=>c.rows>1?[3.5,8.7][c.line(i)]:6.6),LAG=[.22,0,.42];
  // The single plane's path (ending at 10, 6.6), bent so each plane starts off the left
  // edge and ends over its own place.
  const BASE=[[-3.5,9.4],[.8,7.6],[4.4,6.2],[7.6,4.7],[8.6,2.5],[7.2,.9],[4.9,.9],[3.7,2.7],[4.6,4.9],[6.8,6.1],[9,6.55],[10,6.6]];
  const path=i=>{
    const f=j=>j/(BASE.length-1),pts=BASE.map((p,j)=>[p[0]+(CX[i]-10)*f(j),p[1]+(CY[i]-6.6)*f(j)]),curve=[];
    for(let j=0;j<pts.length-1;j++){const p0=pts[Math.max(0,j-1)],p1=pts[j],p2=pts[j+1],p3=pts[Math.min(pts.length-1,j+2)];
      for(let s=0;s<24;s++){const t=s/24,t2=t*t,t3=t2*t;
        curve.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
    curve.push(pts[pts.length-1]);
    const acc=[0];for(let j=1;j<curve.length;j++)acc.push(acc[j-1]+Math.hypot(curve[j][0]-curve[j-1][0],curve[j][1]-curve[j-1][1]));
    const len=acc[acc.length-1];
    const along=d=>{let j=1;while(j<acc.length-1&&acc[j]<d)j++;const f=(d-acc[j-1])/(acc[j]-acc[j-1]||1),a=curve[j-1],b=curve[j];
      return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])]};
    return {len,along};
  };
  const PL=c.texts.map((t,i)=>{
    const plane=c.el("div","pp-plane",wrap,`<svg viewBox="0 0 160 110">${PP_FROM.map(()=>'<polygon stroke-linejoin="round"/>').join("")}</svg>`);
    plane.style.fontSize=K+"em";
    const polys=[...plane.querySelectorAll("polygon")],note=c.el("div","pp-note",plane);
    c.el("p","pp-hi",note,"Merry Christmas");
    const card=c.card(note,c.fit(7.875*K*u*.8),t);card.classList.add("ink");c.final(i,card,{bg:"#fbf6ea"});
    const s=i*Math.min(.07,.28/Math.max(1,n-1))*D;
    return {plane,polys,note,...path(i),s,FL:s+.4*D,U0:s+.43*D,U1:s+.64*D,ang:null,dist:0};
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
      o.plane.style.opacity=1;
      let x,y,sc,rot;
      if(t<o.FL){const q=(t-o.s)/(o.FL-o.s);o.dist=o.len*(1-(1-q)**1.7);const [px,py,a]=o.along(o.dist);
        if(o.ang==null)o.ang=a;o.ang+=Math.atan2(Math.sin(a-o.ang),Math.cos(a-o.ang));x=px;y=py;rot=o.ang;sc=(.3+.35*q*q)/K0}
      else{const q=easeInOut(clamp((t-o.FL)/(o.U1-o.FL),0,1));x=o.along(o.len)[0];y=o.along(o.len)[1];
        rot=o.ang*(1-easeOutCubic(clamp((t-o.FL)/(.07*D),0,1)));sc=(.65+(K0-.65)*q)/K0}
      const f=clamp((t-o.U0)/(o.U1-o.U0),0,1);shape(o,f);
      o.plane.style.transform=`translate(${(x-4.5*K)*u}px,${(y-3.09*K)*u}px) rotate(${rot}rad) scale(${sc}) scaleY(${1-Math.sin(Math.PI*f)*.12})`;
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

/* ===== G13. Pork on the grill — each slice flips over, cooked, with its number stuck on ===== */
def("grill","ย่างหมูบนเตา","หมูสามชั้นวางเรียงบนตะแกรงเหนือเตาถ่าน ไขมันฉ่า ควันลอยขึ้นเรื่อยๆ พอสุกก็พลิกกลับทีละชิ้น ด้านที่สุกมีป้ายหมายเลขแปะอยู่ แล้วควันลอยฟุ้งเปิดสีการ์ด","one","smoke","streamers",async c=>{
  const {W,SH,D,texts,cols,rows}=c;
  // In em: a slice is 6 x 3.6, slices 0.9 apart, the grate 0.8 past them all round.
  const PW=6,PH=rows>1?3:3.6,G=rows>1?.7:.9,GW=cols*PW+(cols-1)*G+1.6,GH=rows*PH+(rows-1)*G+1.6,BODY=2.2,TOP=1.8;
  const u=Math.min(W*.9/(GW+.8),SH*.95/(GH+BODY+TOP));
  const wrap=c.el("div","grl",c.center());
  wrap.style.cssText=`font-size:${u}px;width:${GW}em;height:${GH+BODY}em;margin-top:${TOP*.6}em`;
  const bed=c.el("div","grl-bed",wrap);bed.style.height=GH+"em";
  c.el("div","grl-body",wrap,'<i></i><i></i><i></i>').style.top=GH-.2+"em";
  c.el("div","grl-grate",wrap).style.height=GH+"em";
  const meat=c.el("div","grl-meat",wrap);meat.style.cssText=`height:${GH}em;gap:${G}em`;
  const rowsEl=c.lines.map(()=>{const r=c.el("div","grl-row",meat);r.style.gap=G+"em";return r});
  const locks=c.seq(.4,.78),drop=D*.12,FLIP=480;
  const P=texts.map((t,i)=>{
    const pk=c.el("div","pk",rowsEl[c.line(i)]);pk.style.height=PH+"em";const inn=c.el("div","pk-in",pk);
    const raw=c.el("div","pk-face pk-raw",inn),done=c.el("div","pk-face pk-done",inn);
    const tag=c.card(done,Math.min(c.cfit(u*PW*.78),u*1.6),t);tag.classList.add("pk-tag");
    c.final(i,tag,{bg:"#f6efdc",box:true});
    const delay=i*drop/Math.max(1,texts.length-1)*.8;
    pk.animate([{transform:"translateY(-2.4em) scale(1.08)",opacity:0},{transform:"translateY(0) scale(1)",opacity:1,offset:.7},{transform:"scaleY(.9)",offset:.85},{transform:"none"}],
      {duration:360,delay,easing:"ease-in",fill:"backwards"});
    return {pk,inn,raw,lock:locks[i],start:delay+360,flipped:false,ph:rand(0,6)};
  });
  const {g}=c.canvas(),puffs=[],sparks=[];
  const puff=(x,y,big)=>puffs.push({x:x+rand(-.35,.35)*u*PW,y,r:u*(big?rand(.5,.9):rand(.25,.5)),vx:rand(-.15,.15)*u,vy:-u*(big?rand(1.6,2.6):rand(.9,1.6)),life:0,max:big?rand(900,1400):rand(800,1300),a:big?.5:.32});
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
      a.style.clipPath = "none";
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
const COLOR_EFFECTS = ["burst", "shutter", "sparkle", "ripple", "drip", "split", "stamp", "pop", "scan", "lightup"];
/** The colour step for the n-th round: its effect, and whether the cards form
    all at once or one after another. */
export const groupColorPlanFor = (round, index) => ({
  kind: A[index]?.effect === "smoke" ? "smoke" : COLOR_EFFECTS[(round + Math.floor(round / COLOR_EFFECTS.length)) % COLOR_EFFECTS.length],
  together: round % 2 === 0,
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
