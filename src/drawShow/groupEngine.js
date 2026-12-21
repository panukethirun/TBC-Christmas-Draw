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
        const st = (now) => {
          if (!alive() || fn(now - t0) === false) return res();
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

/* ===== G1. North Pole departures — the split-flap board, one row per number ===== */
function makeFlap(parent){
  const el=document.createElement("div");el.className="flap";
  el.innerHTML='<div class="h t s"><span></span></div><div class="h b s"><span></span></div><div class="h t f"><span></span></div><div class="h b f"><span></span></div>';
  parent.append(el);const [ts,bs,tf,bf]=el.querySelectorAll("span");let cur="";
  return {el,async flip(to,dur){ts.textContent=to;bs.textContent=cur;tf.textContent=cur;bf.textContent=to;
    const a=tf.parentNode.animate([{transform:"rotateX(0)"},{transform:"rotateX(-90deg)"}],{duration:dur/2,easing:"ease-in",fill:"forwards"});await a.finished;
    const b=bf.parentNode.animate([{transform:"rotateX(90deg)"},{transform:"rotateX(0)"}],{duration:dur/2,easing:"ease-out",fill:"forwards"});await b.finished;
    bs.textContent=to;tf.textContent=to;a.cancel();b.cancel();cur=to}};
}
const DEST=["NORTH POLE","BETHLEHEM","SNOW HILL","ELF TOWN","STAR LANE"];
def("departures","กระดานเที่ยวเลื่อนขั้วโลกเหนือ","ป้ายพลิกแบบสนามบินกลายเป็นตารางเที่ยวเลื่อนซานต้า ทุกแถวพลิกตัวเลขรัวพร้อมกัน แล้วล็อกทีละแถวจากบนลงล่าง สถานะเปลี่ยนเป็น READY","one","flip","confetti",async c=>{
  const {W,SH,D,n,texts}=c;
  const f=Math.min(W*.92/7.5,SH*.92/(n*1.3+1.05));
  const b=c.el("div","flap-board",c.center());b.style.fontSize=f+"px";
  b.style.setProperty("--cols","1em 2.62em 1.75em 1.15em");
  c.el("div","flap-head dep-head",b,"<span>✦ NORTH POLE ✦</span><span>SLEIGH DEPARTURES</span>");
  c.el("div","dep-cols",b,"<span>No.</span><span>GIFT</span><span>TO</span><span>STATUS</span>");
  b.animate([{transform:"translateY(.3em) scale(.96)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"ease-out"});
  const locks=c.seq(.38,.86);
  await Promise.all(texts.map(async(t,i)=>{
    const r=c.el("div","dep-row",b);
    c.el("span","dep-no",r,"0"+(i+1));
    const row=c.el("div","flap-row",r);
    c.el("span","dep-to",r,DEST[i%DEST.length]);
    const st=c.el("span","dep-st",r,"BOARDING");
    c.final(i,row,{box:true,color:"#ffe3a1",bg:"linear-gradient(#26392f,#16251f)"});
    const tiles=[...t].map(()=>makeFlap(row));
    await Promise.all(tiles.map(async(tile,j)=>{
      const stop=locks[i]-(t.length-1-j)*90,t0=performance.now();
      while(performance.now()-t0<stop-150){if(!c.alive())throw "abort";await tile.flip(c.label()[j],70)}
      await tile.flip(t[j],150);tile.el.classList.add("locked","locked-flash");
    }));
    st.textContent="READY ✦";st.classList.add("go");
  }));
});

/* ===== G2. Toy train — one long wagon per number, each carrying a present ===== */
def("train","รถไฟของเล่นขนของขวัญ","รถไฟของเล่นลากตู้ของขวัญเข้ามาบนราง กล่องของขวัญแต่ละตู้สลับตัวเลขไปมา พอรถไฟจอด กล่องล็อกหมายเลขทีละตู้","one","scan","streamers",async c=>{
  const {W,SH,D,n,texts}=c;
  const U=Math.min(SH*.42,(W*.9)/(n*1.96+1.4)),wrap=c.el("div","trainw",c.center());
  wrap.style.fontSize=U+"px";wrap.style.marginTop=SH*.1+"px";
  c.el("i","rail",wrap);const tr=c.el("div","train",wrap);
  const crates=texts.map((t,i)=>{const w=c.el("div","wag long"+(i===0?" last":""),tr);c.el("i","whl l",w);c.el("i","whl r",w);
    const k=c.el("div","crate gift",w),num=c.el("b","",k,c.label());c.final(i,num,{bg:"#f4ecd6"});return num});
  const eng=c.el("div","eng",tr,'<i class="cab"><b></b></i><i class="boil"></i><i class="chim"></i><i class="lamp"></i><i class="whl l"></i><i class="whl m"></i><i class="whl r"></i>');
  const wheels=[...tr.querySelectorAll(".whl")],chim=eng.querySelector(".chim"),T1=D*.48;
  c.seq(.52,.86).forEach((s,i)=>c.at(s,()=>{const b=crates[i];b.textContent=texts[i];b.classList.add("on");const k=b.parentNode;k.classList.add("locked-flash");
    k.animate([{transform:"none"},{transform:"translateY(-.15em)"},{transform:"none"}],{duration:220,easing:"ease-out"})}));
  const puff=(sz,dx)=>{const r=c.rel(chim),p=c.el("i","puff");p.style.width=p.style.height=sz+"px";const x=r.x-sz/2,y=r.y-r.h/2-sz/2;
    p.animate([{transform:`translate(${x}px,${y}px) scale(.4)`,opacity:.95},{transform:`translate(${x+dx}px,${y-U*.9}px) scale(1.7)`,opacity:0}],{duration:800,easing:"ease-out",fill:"forwards"}).finished.then(()=>p.remove())};
  let ang=0,px=-W;tr.style.transform=`translateX(${px}px)`;
  await c.loop(t=>{if(t>D)return false;const p=Math.min(1,t/T1),x=-W*(1-easeOutCubic(p));
    tr.style.transform=`translate(${x}px,${p<1?Math.abs(Math.sin(t/45))*-U*.02:0}px)`;
    ang+=((x-px)/(U*.12))*57.3;px=x;wheels.forEach(w=>w.style.transform=`rotate(${ang}deg)`);
    if(Math.random()<(p<1?.35:.08))puff(U*rand(.16,.26),p<1?-U*rand(.6,1.2):-U*.1);
    crates.forEach(b=>{if(!b.classList.contains("on")&&Math.random()<.35)b.textContent=c.label()})});
});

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
  const {W,SH,D,n,texts}=c,side=n<=2?2:n<=3?1:0;
  const Sw=Math.min(W*.88/(n*1.9+side*2*1.15+.9),SH*.4),wrap=c.el("div","stk",c.center());
  wrap.style.fontSize=Sw+"px";c.el("div","mantel",wrap);const row=c.el("div","stk-row",wrap);
  const kinds=shuffle(["santa",...shuffle(["stripes","plaid","snow","dots","zigzag","berry","santa","stripes","snow","dots"]).slice(0,n+side*2-1)]);
  const S=kinds.map((k,j)=>{const i=j-side,has=i>=0&&i<n,col=c.el("div","stc"+(has?" wide":""),row);c.el("i","hook",col);
    const o={sv:c.el("div","sock",col,stocking(k)),tag:has?c.el("div","stag",col,texts[i]):null,ph:rand(0,6.3),done:false};
    if(has)c.final(i,o.tag,{bg:"#f4ecd6"});return o});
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
  const S=Math.min(W*.86/(n*1.12),SH*.5),row=c.el("div","gift-row",c.center());
  row.style.gap=S*.12+"px";row.style.marginTop=S*.55+"px";
  const fall=Math.min(700,D*.28),locks=c.seq(.45,.82);
  const G=texts.map((t,i)=>{
    const g=c.el("div","gift",row);g.style.setProperty("--s",S+"px");g.style.fontSize=S/17+"px";
    const rays=c.el("div","gift-rays",g);
    const card=c.card(g,c.cfit(S*.95),t);card.classList.add("gift-card");card.style.opacity=0;
    const body=c.el("div","gift-body",g);c.el("div","gift-box",body,'<i class="rib"></i>');
    const lid=c.el("div","gift-lid",body,'<i class="rib"></i><div class="bow"><b></b><b></b></div>');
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
  const row=c.el("div","candles",c.center());row.style.fontSize=Math.min(SH*.1,W*.88/(n*4.7))+"px";row.style.gap=".2em";
  const cs=texts.map((t,i)=>{const col=c.el("div","cand wide",row),dg=c.el("div","cdig",col,"???"),fl=c.el("div","cflame",col,"<i></i>");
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

/* ===== G6. Frosted windows (from frost) ===== */
function frostPane(c,glass){
  const gw=glass.clientWidth,gh=glass.clientHeight,{g}=c.canvasIn(glass,gw,gh),dpr=devicePixelRatio||1;
  const fr=document.createElement("canvas");fr.width=gw*dpr;fr.height=gh*dpr;const f=fr.getContext("2d");f.scale(dpr,dpr);
  const grd=f.createRadialGradient(gw/2,gh/2,Math.min(gw,gh)*.1,gw/2,gh/2,Math.max(gw,gh)*.7);grd.addColorStop(0,"rgba(214,231,240,.86)");grd.addColorStop(1,"rgba(238,246,250,.97)");
  f.fillStyle=grd;f.fillRect(0,0,gw,gh);f.strokeStyle="rgba(255,255,255,.6)";f.lineCap="round";
  const br=(x,y,a,len,w,d)=>{if(d>4||len<3)return;const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;f.lineWidth=w;f.beginPath();f.moveTo(x,y);f.lineTo(x2,y2);f.stroke();
    br(x2,y2,a+rand(-.3,.3),len*.75,w*.7,d+1);if(Math.random()<.7)br((x+x2)/2,(y+y2)/2,a+(Math.random()<.5?-1:1)*rand(.6,1.1),len*.5,w*.6,d+1)};
  const area=gw*gh/(400*320);
  for(let i=0;i<Math.max(25,90*area);i++)br(rand(0,gw),rand(0,gh),rand(0,6.28),rand(gh*.05,gh*.16),rand(1,2.2),0);
  for(let i=0;i<Math.max(300,1400*area);i++){f.fillStyle=`rgba(255,255,255,${rand(.1,.5)})`;f.fillRect(rand(0,gw),rand(0,gh),1.4,1.4)}
  const maxR=(Math.hypot(gw,gh)/2)*1.25,nz=Array.from({length:36},()=>rand(.8,1.2));
  return {maxR,nz,draw(r,soft){g.clearRect(0,0,gw,gh);g.globalCompositeOperation="source-over";g.drawImage(fr,0,0,gw,gh);if(r<=0)return;
    g.globalCompositeOperation="destination-out";g.filter=`blur(${soft}px)`;g.beginPath();
    for(let k=0;k<=36;k++){const a=(k/36)*6.283,rr=r*nz[k%36],x=gw/2+Math.cos(a)*rr,y=gh/2+Math.sin(a)*rr*.85;k?g.lineTo(x,y):g.moveTo(x,y)}
    g.fill();g.filter="none"}};
}
def("frost","หน้าต่างฝ้าน้ำแข็ง","หน้าต่างบานโค้งเรียงกัน ไอเย็นเกาะจนเป็นฝ้า แล้วฝ้าละลายจากกลางกระจกทีละบาน เผยหมายเลขด้านใน","one","fade","snow",async c=>{
  const {W,SH,D,n,texts}=c;
  const Wd=Math.min(W*.86/(n*1.12),SH*.95),row=c.el("div","frow",c.center());row.style.gap=Wd*.12+"px";
  const P=texts.map((t,i)=>{const win=c.el("div","fwin",row);win.style.width=Wd+"px";win.style.height=Wd*.8+"px";win.style.setProperty("--fp",Math.max(6,Wd*.05)+"px");
    const glass=c.el("div","fglass",win),card=c.card(glass,c.cfit(Wd*.78),c.label());
    c.final(i,card,{bg:"radial-gradient(ellipse at 50% 30%,#1f4a5c,#0b1e2a 75%)"});return {glass,card}});
  await c.wait(16);
  P.forEach(o=>Object.assign(o,frostPane(c,o.glass)));
  const T1=D*.28,starts=c.seq(.32,.5),dur=D*.38;
  await c.loop(t=>{if(t>D)return false;
    P.forEach((o,i)=>{
      if(t<T1){o.draw(o.maxR*(1-easeOutCubic(t/T1)),6);if(Math.random()<.3)o.card.textContent=c.label()}
      else if(t<starts[i]){o.draw(0,0);o.card.textContent=texts[i]}
      else{o.nz.forEach((v,k)=>(o.nz[k]=clamp(v+rand(-.04,.04),.75,1.25)));o.draw(o.maxR*easeInOut(Math.min(1,(t-starts[i])/dur)),10)}})});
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

/* ===== G8. Pop-up greeting card (from popup) ===== */
def("popup","การ์ดอวยพรป๊อปอัพ","การ์ดอวยพรเปิดออก ฉากกระดาษป๊อปอัพตั้งขึ้นทีละชั้น ทั้งเนินหิมะ ต้นสน และป้ายหมายเลขเรียงแถว แล้วแต่ละป้ายหยุดหมุนทีละป้าย","one","stamp","confetti",async c=>{
  const {W,SH,D,n,texts}=c;
  const P=Math.min(W*.44,(SH*.92)/1.15),Ph=P*1.15,wrap=c.el("div","pop",c.center());
  wrap.style.cssText+=`width:${2*P}px;height:${Ph}px;font-size:${P/10}px`;
  const inner=c.el("div","pop-in",wrap),hills=c.el("div","pop-l hills",inner),trees=c.el("div","pop-l trees",inner,"<i></i><i></i><i></i><i></i>"),sign=c.el("div","pop-l psign group",inner);
  const cf=Math.min(c.cfit((2*P*.86-(n-1)*P*.05)/n),P*.32);
  const sp=texts.map((t,i)=>{const cd=c.card(sign,cf,"");cd.classList.add("paper");cd.innerHTML=[...t].map(()=>"<span>0</span>").join("");c.final(i,cd,{bg:"#f4ecd6"});return [...cd.children]});
  const cov=c.el("div","pop-cover",wrap,'<div class="pc-f"><span>Merry</span><span>Christmas</span><i>✦</i></div><div class="pc-b"></div>');
  inner.style.clipPath="inset(-30% -30% -30% 50%)";
  wrap.animate([{transform:`translateX(${-P/2}px)`},{transform:"none"}],{duration:D*.28,easing:"ease-in-out",fill:"both"});
  cov.animate([{transform:"rotateY(0)"},{transform:"rotateY(-180deg)"}],{duration:D*.28,easing:"ease-in-out",fill:"forwards"});
  c.at(D*.14,()=>(inner.style.clipPath="none"));c.at(D*.28,()=>(cov.style.visibility="hidden"));
  [[hills,.27],[trees,.33],[sign,.39]].forEach(([l,t])=>l.animate([{transform:"rotateX(88deg)"},{transform:"rotateX(-12deg)",offset:.7},{transform:"rotateX(0)"}],{duration:D*.17,delay:D*t,easing:"cubic-bezier(.3,.7,.4,1)",fill:"both"}));
  const done=texts.map(()=>false);
  c.seq(.62,.9).forEach((s,i)=>c.at(s,()=>{done[i]=true;sp[i].forEach((e,j)=>e.textContent=texts[i][j]);sp[i][0].parentNode.classList.add("locked-flash")}));
  await c.loop(t=>{if(t>D)return false;sp.forEach((d,i)=>{if(!done[i]&&Math.random()<.35)d.forEach(e=>e.textContent=ri(0,9))})});
});

/* ===== G9. Christmas baubles (from bauble) ===== */
const CRACKS=`<svg viewBox="0 0 100 100"><path pathLength="1" d="M50 8 L44 30 L55 42 L46 60 L58 78 L52 96"/><path pathLength="1" d="M44 30 L22 38 L12 55"/><path pathLength="1" d="M55 42 L78 36 L90 52"/><path pathLength="1" d="M46 60 L26 70 L18 84"/><path pathLength="1" d="M58 78 L80 70"/></svg>`;
def("baubles","ลูกบอลคริสต์มาสแตก","ลูกบอลทองและเขียวแขวนเรียงกันแกว่งไปมา เริ่มมีรอยร้าว แล้วแตกกระจายทีละลูก เผยหมายเลขผู้ได้รับรางวัล","one","burst","glitter",async c=>{
  const {W,H,D,n,texts}=c;
  const S=Math.min(W*.8/(n*1.18),H*.3),pre=D*.26,breaks=c.seq(.42,.8);
  const B=texts.map((t,i)=>{
    const L=H*(.5+(i%2?.05:-.02))+S/2,pend=c.el("div","pend"+(i%2?" g":""));
    pend.style.cssText+=`left:${W/2+(i-(n-1)/2)*S*1.18}px;width:${S}px;height:${L}px;margin-left:${-S/2}px`;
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
    const card=c.card(spot,c.cfit(S*1.25),texts[i]);c.final(i,card);
    card.animate([{transform:"scale(.25)",opacity:0,filter:"brightness(3)"},{transform:"scale(1.08)",opacity:1,offset:.6},{transform:"none",opacity:1,filter:"none"}],{duration:Math.min(650,D*.3),easing:"ease-out",fill:"forwards"})}));
  await c.loop(t=>{if(t>D)return false;const p=t/D;
    B.forEach(o=>{if(o.broken)return;
      o.pend.style.transform=`rotate(${Math.sin(t/420+o.ph)*13*(1-p*.6)}deg)`;
      if(t%90<20)o.bn.textContent=c.label();
      const q=clamp((t-(o.br-pre))/pre,0,1);
      if(q>0){o.cracks.forEach((pa,k)=>(pa.style.strokeDashoffset=clamp(1-(q*1.6-k*.12),0,1)));o.ball.style.transform=`translate(${rand(-1,1)*q*4}px,${rand(-1,1)*q*4}px)`}})});
});

/* ===== G10. Christmas bells (from bells) ===== */
const BELL=`<svg viewBox="0 0 100 110"><defs><linearGradient id="bg1" x1="0" x2="1"><stop offset="0" stop-color="#9c7a3b"/><stop offset=".45" stop-color="#f6dea0"/><stop offset="1" stop-color="#8e6a2b"/></linearGradient></defs><circle cx="50" cy="99" r="8" fill="#b89048"/><path d="M50 8 C30 8 24 28 24 50 C24 70 16 78 8 88 L92 88 C84 78 76 70 76 50 C76 28 70 8 50 8Z" fill="url(#bg1)"/><rect x="6" y="86" width="88" height="7" rx="3.5" fill="#c9a24f"/><circle cx="50" cy="7" r="6" fill="none" stroke="#c9a24f" stroke-width="3"/></svg>`;
def("bells","ระฆังคริสต์มาส","ระฆังทองแขวนเรียงกัน แกว่งแรงขึ้นเรื่อยๆ แต่ละใบดังพร้อมคลื่นเสียงและโน้ตเพลง แล้วป้ายใต้ระฆังล็อกหมายเลขทีละใบ","one","ripple","notes",async c=>{
  const {W,SH,D,n,texts}=c;
  const cw=W*.9/n,f=Math.min(cw*.86/3.1,SH*.17),B=Math.min(cw*.6,SH*.36),row=c.el("div","bellrow",c.center());
  const R=texts.map((t,i)=>{
    const col=c.el("div","bcol",row);col.style.width=cw+"px";
    const hang=c.el("div","bhang",col);hang.style.cssText+=`width:${B}px;height:${B*1.1}px;font-size:${B/5}px;margin-top:${(i%2)*B*.2}px`;
    c.el("i","bcord",hang).style.height=SH*.3+"px";
    c.el("div","bbow",hang,"<b></b><b></b><i></i>");
    const bell=c.el("div","bell",hang,BELL);bell.style.width=B+"px";bell.style.height=B*1.1+"px";
    const ban=c.el("div","bban",col);ban.style.fontSize=f+"px";ban.style.marginTop=B*.22+"px";
    const sp=[...t].map(()=>c.el("span","",ban,ri(0,9)));
    c.final(i,ban,{bg:"linear-gradient(#f6ecd4,#e2cf9f)"});
    return {bell,ban,sp,locked:false}});
  const ding=b=>{const r=c.rel(b);
    for(let k=0;k<2;k++){const w=c.el("div","wave");w.style.cssText+=`left:${r.x}px;top:${r.y+r.h*.25}px;width:${B*.8}px;height:${B*.8}px`;
      w.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:.9},{transform:"translate(-50%,-50%) scale(2.6)",opacity:0}],{duration:700,delay:k*120,fill:"both"}).finished.then(()=>w.remove())}
    for(let k=0;k<3;k++){const e=c.el("span","note",null,"♪♫♬"[k]);e.style.left=r.x+"px";e.style.top=r.y+"px";e.style.fontSize=B*.24+"px";
      e.animate([{transform:"none",opacity:1},{transform:`translate(${rand(-1,1)*B}px,${-rand(.4,.9)*B}px) rotate(${rand(-30,30)}deg)`,opacity:0}],{duration:900,fill:"forwards"}).finished.then(()=>e.remove())}};
  c.seq(.3,.86).forEach((s,i)=>c.at(s,()=>{const o=R[i];o.locked=true;
    o.sp.forEach((e,j)=>{e.textContent=texts[i][j];e.classList.add("locked")});o.ban.classList.add("locked-flash");ding(o.bell)}));
  let last=0;
  await c.loop(t=>{const p=t/D;if(p>=1)return false;const per=150-50*p;
    R.forEach((o,i)=>{o.bell.style.transform=`rotate(${Math.sin(t/per+i*1.6)*(o.locked?6:8+p*18)}deg)`;
      if(!o.locked)o.sp.forEach(e=>{if(Math.random()<.3)e.textContent=ri(0,9)})});
    const side=Math.sign(Math.cos(t/per));
    if(side!==last){last=side;const free=R.filter(o=>!o.locked);if(free.length&&Math.random()<.3)ding(free[ri(0,free.length-1)].bell)}});
});

/* ===== G11. Letters from the North Pole (from letter) ===== */
def("letter","จดหมายจากขั้วโลกเหนือ","ซองจดหมายบินเข้ามาเรียงกัน ตราประทับแตกทีละซอง ฝาซองเปิด แล้วจดหมายเลื่อนออกมาพร้อมหมายเลขผู้ได้รับรางวัล","one","stamp","streamers",async c=>{
  const {W,H,SH,D,n,texts}=c;
  const E=Math.min(W*.9/(n*1.1),SH*.95/1.1),EH=E*.62,row=c.el("div","envrow",c.center());
  row.style.gap=E*.1+"px";row.style.marginTop=EH*.75+"px";
  const L=texts.map((t,i)=>{
    const wrap=c.el("div","envw g",row);wrap.style.cssText+=`width:${E}px;height:${EH}px;--sf:${E*.026}px;--ef:${E*.045}px`;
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
  const u=Math.min(W*.9/(n*8.4+(n-1)*1.2),SH*.92/10),row=c.el("div","plrow",c.center());
  row.style.cssText+=`font-size:${u}px;gap:${1.2*u}px`;
  const P=texts.map((t,i)=>{const g=c.el("div","pl-g",row),photo=c.el("div","pl-photo",g),img=c.el("div","pl-img",photo);c.el("i","pl-bokeh",img);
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

/* ===== G13. Snow forming the numbers (from snowform) ===== */
def("snowform","หิมะก่อตัวเป็นตัวเลข","หิมะโปรยลงมา ลมหมุนวนรวบเกล็ดหิมะ แล้วเกาะตัวกันเป็นหมายเลขผู้ได้รับรางวัลทุกเบอร์พร้อมกัน","all","dissolve","snow",async c=>{
  const {W,H,SH,D,n,texts}=c;
  const F=Math.min(W*.9/(n*1.86+(n-1)*.55),SH*.42),row=c.el("div","sfrow",c.center());row.style.gap=F*.55+"px";
  const sp=texts.map((t,i)=>{const e=c.el("span","",row,t);e.style.fontSize=F+"px";c.final(i,e,{color:"#f6f3e8"});return e});
  const {g}=c.canvas(),off=document.createElement("canvas");off.width=W;off.height=H;
  const o=off.getContext("2d");o.font=`800 ${F}px Manrope`;o.textAlign="center";o.textBaseline="middle";o.fillStyle="#fff";
  sp.forEach(e=>{const r=c.rel(e);o.fillText(e.textContent,r.x,r.y+F*.04)});
  const data=o.getImageData(0,0,W,H).data,step=Math.max(3,Math.round(F/30));let T=[];
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)if(data[(y*W+x)*4+3]>140)T.push([x+rand(-.6,.6),y+rand(-.6,.6)]);
  shuffle(T);T=T.slice(0,2000);
  const P=Array.from({length:T.length+260},(_,i)=>({x:rand(0,W),y:rand(-H,H),vy:rand(.4,1.3),s:rand(1.2,2.8),t:T[i]||null,ph:rand(0,6)}));
  const t1=D*.28,t2=D*.52,t3=D*.88;let last=0;
  await c.loop(t=>{if(t>D)return false;const k=Math.min(3,(t-last)/16);last=t;
    g.clearRect(0,0,W,H);g.fillStyle="#f6f3e8";
    for(const p of P){
      if(t<t1||(!p.t&&t<t2)){p.y+=p.vy*k*1.5;p.x+=Math.sin(t/600+p.ph)*.4*k;if(p.y>H+5){p.y=-5;p.x=rand(0,W)}}
      else if(t<t2){const dx=p.x-W/2,dy=p.y-H/2,d=Math.hypot(dx,dy)+1,sw=(t-t1)/(t2-t1);p.x+=((-dy/d)*6*sw-dx*.012*sw)*k;p.y+=((dx/d)*6*sw-dy*.012*sw)*k}
      else if(p.t){if(p.sx==null){p.sx=p.x;p.sy=p.y}const q=easeInOut(clamp((t-t2)/(t3-t2),0,1)),s=(1-q)*40;
        p.x=p.sx+(p.t[0]-p.sx)*q+Math.cos(q*8+p.ph)*s;p.y=p.sy+(p.t[1]-p.sy)*q+Math.sin(q*8+p.ph)*s}
      else p.y+=p.vy*k*2;
      g.globalAlpha=!p.t&&t>t2?clamp(1-(t-t2)/600,0,1):t>t3?.75+.25*Math.sin(t/120+p.ph):.9;
      g.beginPath();g.arc(p.x,p.y,p.s*(p.t&&t>t2?.9:1),0,6.29);g.fill()}
    g.globalAlpha=1});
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
    case "dissolve": {
      const l = layer(),
        cv = document.createElement("canvas");
      cv.width = 24;
      cv.height = 10;
      const g = cv.getContext("2d");
      g.fillStyle = "#fff";
      const cells = [];
      for (let y = 0; y < 10; y++) for (let x = 0; x < 24; x++) cells.push([x, y]);
      shuffle(cells);
      let k = 0;
      const mask = () => {
        const u = `url(${cv.toDataURL()})`;
        l.style.maskImage = l.style.webkitMaskImage = u;
        l.style.maskSize = l.style.webkitMaskSize = "100% 100%";
      };
      mask();
      await run(700, (p) => {
        const tg = Math.floor(easeInOut(p) * cells.length);
        while (k < tg) {
          g.fillRect(cells[k][0], cells[k][1], 1, 1);
          k++;
        }
        mask();
      });
      break;
    }
    default: {
      // fade
      const l = layer();
      await l.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "none" }], { duration: 750, easing: "ease-out", fill: "forwards" }).finished;
    }
  }
}
/** Forms each card in its own band colour, one after another (170 ms apart). */
export async function colorizeGroup(cards, numbers, bands, kind) {
  const my = ++colorId;
  await Promise.all(
    cards.map((card, i) =>
      sleep(i * 170).then(() =>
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
export const groupColorEffectFor = (index) => A[index]?.effect ?? "fade";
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
