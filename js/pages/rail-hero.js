/* js/pages/rail-hero.js — "The Rail" hero.
   Pieces come from js/data/rail-products.js. Each one hangs from the rail by a short cord showing its side view,
   turns to the front on hover, and opens a full-screen quick view on click.
   Empty hangers ("قريبًا") keep a place free for pieces that are not on the rail yet. */
(()=>{
const $=s=>document.querySelector(s),rh=$("#rh");if(!rh)return;
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches,TOUCH=matchMedia("(hover:none)").matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),EASE="cubic-bezier(.22,1,.36,1)";
const an=(el,kf,o)=>el.animate(kf,RM?{...o,duration:0,delay:0}:o);
const el=(cls,tag="div")=>{const d=document.createElement(tag);d.className=cls;return d};

/* ---- items: real pieces first, then empty hangers up to RAIL_MIN_SLOTS ---- */
const REAL=(typeof RAIL_PRODUCTS!=="undefined"?RAIL_PRODUCTS:[]).map(p=>({...p,ghost:false}));
const SLOTS=Math.max(REAL.length,typeof RAIL_MIN_SLOTS!=="undefined"?RAIL_MIN_SLOTS:0);
const ITEMS=REAL.concat(Array.from({length:SLOTS-REAL.length},()=>({ghost:true}))),N=ITEMS.length;
const TILT=[-5,4,-3,6,-4,3,-6,4,-3,5];
const MONEY=n=>typeof fmt==="function"?fmt(n):n+" ر.س",MONEYT=n=>typeof fmtText==="function"?fmtText(n):n+" ر.س"; // MONEY = html (number + riyal sign), MONEYT = plain text

/* ---- images: load every view once so each face can be sized from its real aspect ratio ---- */
const FALLBACK_AR={front:.37,side:.26},AR={};
const loadAR=src=>{const im=new Image();im.src=src;
  return(im.decode?im.decode():new Promise(r=>{im.onload=im.onerror=r})).catch(()=>{}).then(()=>{AR[src]=im.naturalWidth&&im.naturalHeight?im.naturalWidth/im.naturalHeight:0})};
const imagesReady=Promise.all(REAL.flatMap(p=>[p.side,p.front]).map(loadAR));

/* a face = one view (side|front) of a piece, H px tall, its hanging point (pivot) on x = 0, top edge at `top` */
const face=(p,v,H,top=0)=>{const w=H*(AR[p[v]]||FALLBACK_AR[v]),pv=(p.pivot&&p.pivot[v])??.5,d=el("face f-"+v);
  d.dataset.pv=pv;
  Object.assign(d.style,{width:w+"px",height:H+"px",left:-w*pv+"px",top:top+"px",transformOrigin:pv*100+"% 0",backgroundImage:`url(${p[v]})`});return d};

/* brass hook over the rail + cord down to the head. Origin (0,0) = hanging point on the rail.
   The hook arc and the cord live in .sway (NOT in .lift), so on hover the hook stays hooked on the rail
   while only the garment lifts; the cord stretches to follow the head (see .cd in rail-hero.css). */
const HOV_S=1.2,HOV_Y=12,CORD_TOP=8; // keep in sync with `.g.hov .lift` in css/components/rail-hero.css
function hook(k){const d=el("hk");
  Object.assign(d.style,{width:24*k+"px",height:20*k+"px",left:-10*k+"px",top:-6*k+"px"});
  d.innerHTML=`<svg viewBox="0 0 24 20" width="100%" height="100%" aria-hidden="true"><path d="M10 20V13C10 4.6 12 1.7 15 1.7C18.4 1.7 19.6 5 19.6 12" fill="none" stroke="#a99271" stroke-width="1.5" stroke-linecap="round"/></svg>`;return d}
function cordEl(cord,k){const d=el("cd");
  Object.assign(d.style,{left:-.75*k+"px",top:CORD_TOP*k+"px",width:1.5*k+"px",height:(cord-CORD_TOP)*k+"px"});
  d.style.setProperty("--cs",(HOV_S*cord+HOV_Y-CORD_TOP)/(cord-CORD_TOP));return d}
function dotEl(cord,k){const d=el("dt");
  Object.assign(d.style,{left:-1.9*k+"px",top:(cord-1.9)*k+"px",width:3.8*k+"px",height:3.8*k+"px"});return d}

/* empty hanger: dashed abaya outline */
function ghost(H,cord,k){const w=H*220/560,d=el("sil");
  Object.assign(d.style,{width:w+"px",height:H+"px",left:-w/2+"px",top:cord*k+"px"});
  d.innerHTML=`<svg viewBox="0 0 220 560" width="100%" height="100%" aria-hidden="true"><path d="M110 8C140 8 158 30 158 64C158 88 150 102 150 114C176 124 190 146 194 180C200 300 208 440 216 548C160 558 60 558 4 548C12 440 20 300 26 180C30 146 44 124 70 114C70 102 62 88 62 64C62 30 80 8 110 8Z" fill="rgba(255,255,255,.28)" stroke="#ead8bd" stroke-width="2" stroke-dasharray="6 8" stroke-linejoin="round"/>
  </svg>`;return d}

let W,H,u,ph,c,pieces=[],cur=0,tgt=0,vel=0,max=0,hov=-1,dragging=false,moved=false,intro=false,booted=false,qvIdx=-1,qvTok=0,view="front",size="S",busy=false;
const G=$("#rhG"),svg=$("#rhRail"),thumb=$("#rhThumb"),qv=$("#qv"),qvi=$("#qvi"),count=$("#cartCount");
const railY=x=>{const t=(x-W/2)/(W/2);return(c.top+c.sag*(1-t*t))*u};
const x0=()=>Math.max(c.start,(W/u-(N-1)*c.gap)/2); // centred while everything fits, left-aligned (and scrollable) once it doesn't

function drawRail(){const y0=railY(0),yc=2*railY(W/2)-y0,d=`M0 ${y0}Q${W/2} ${yc} ${W} ${y0}`,sh=`M0 ${y0+4*u}Q${W/2} ${yc+4*u} ${W} ${y0+4*u}`,hi=`M0 ${y0-1.3*u}Q${W/2} ${yc-1.3*u} ${W} ${y0-1.3*u}`;
  svg.innerHTML=`<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d6b9"/><stop offset=".45" stop-color="#a99271"/><stop offset="1" stop-color="#7c6c55"/></linearGradient></defs>
  <path d="${sh}" fill="none" stroke="rgba(80,60,35,.12)" stroke-width="${3*u}"/><path d="${d}" fill="none" stroke="url(#rg)" stroke-width="${5.2*u}"/><path d="${hi}" fill="none" stroke="rgba(255,247,226,.85)" stroke-width="${1.1*u}"/>`}

function build(){G.innerHTML="";pieces=[];const Hf=c.fh*u,cord=c.cord*u;
  ITEMS.forEach((it,i)=>{const g=el("g"),dr=el("drop"),sw=el("sway"),lf=el("lift"),h=cord+Hf;
    g.className="g"+(it.ghost?" empty":"");
    const tag=el("tag");if(it.ghost)tag.textContent="قريبًا";else tag.innerHTML=MONEY(it.price);tag.style.transform=`rotate(${TILT[i%10]}deg)`;
    sw.append(hook(u),cordEl(c.cord,u));lf.append(dotEl(c.cord,u));
    if(it.ghost)lf.append(ghost(Hf,c.cord,u));else lf.append(face(it,"side",Hf*(it.scale||1),cord),face(it,"front",Hf*(it.scale||1),cord));
    lf.append(tag);sw.append(lf);dr.append(sw);
    g.append(dr);
    if(!it.ghost){
      const sh=el("sh"),sd=Hf*.34;sh.style.cssText=`width:${sd}px;left:${-sd/2}px;top:${h+4*u}px`;
      const hit=el("hit","button");hit.setAttribute("aria-label",`${it.name}، ${MONEYT(it.price)}`);hit.style.cssText=`width:${c.gap*u}px;left:${-c.gap*u/2}px;height:${h}px`;
      hit.onpointerenter=e=>{if(e.pointerType==="mouse"&&!dragging&&!busy)setHov(i)};hit.onpointerleave=e=>{if(e.pointerType==="mouse")setHov(-1)};
      hit.onclick=()=>{if(moved)return;if(TOUCH&&hov!==i){setHov(i);return}goProduct(i)};
      if((it.scale||1)===1)g.prepend(sh); /* half-body pieces hang above the floor: no floor shadow */
      g.append(hit)}
    G.append(g);pieces.push({g,dr,sw,it,a:0,av:0,off:0,h})})}

function measure(){const vw=innerWidth,vh=innerHeight;if(!vw||!vh)return false;ph=vw<=820;
  c=ph?{top:194,sag:30,gap:108,fh:272,cord:22,start:54}:{top:160,sag:74,gap:150,fh:390,cord:34,start:113};
  /* the floating header overlaps the hero (negative bottom margin): push the stage down by that much so nothing hides under it */
  const hd=document.getElementById("header"),off=hd?Math.max(0,-(parseFloat(getComputedStyle(hd).marginBottom)||0)):0;
  const FH=ph?630:790,top=rh.getBoundingClientRect().top+scrollY+off,avail=Math.max(vh-top,420);
  u=Math.max(.6,Math.min(vw/(ph?390:1440),avail/FH));
  rh.style.setProperty("--u",u+"px");rh.style.setProperty("--off",off+"px");rh.style.height=FH*u+off+"px";rh.classList.toggle("ph",ph);W=rh.clientWidth;H=FH*u;
  max=Math.max(0,(2*c.start+(N-1)*c.gap)*u-W);tgt=clamp(tgt,0,max);cur=clamp(cur,0,max);rh.classList.toggle("noscroll",!max);drawRail();return true}
function layout(){if(measure()&&booted)build()}

let last=performance.now();
let vis=true,running=true;   /* the loop sleeps while the hero is off-screen (it used to run forever) */
function frame(t){if(!vis){running=false;return}const dt=Math.min(3,(t-last)/16.667||1);last=t;const pv=cur;cur+=(tgt-cur)*(1-Math.pow(1-.085,dt));vel=(cur-pv)/dt;
  const sc=c.gap/121,X0=x0();pieces.forEach((p,i)=>{const d=hov<0?9:i-hov,to=hov<0?0:Math.sign(d)*[0,50,24,9,0][Math.min(Math.abs(d),4)]*sc*u;
    p.off+=(to-p.off)*.16;const x=(X0+i*c.gap)*u-cur+p.off,y=railY(x)-3*u;{const tr=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;if(tr!==p.tr){p.tr=tr;p.g.style.transform=tr}}
    if(!RM){const ta=clamp(-vel*.22,-7,7);p.av+=(ta-p.a)*.05*dt;p.av*=Math.pow(.88,dt);p.a+=p.av*dt;{const sr=`rotate(${p.a.toFixed(2)}deg)`;if(sr!==p.sr){p.sr=sr;p.sw.style.transform=sr}}}});
  {const tl=(max?cur/max*42:0).toFixed(2)+"%";if(tl!==thumbL){thumbL=tl;thumb.style.left=tl}}requestAnimationFrame(frame)}
let thumbL="";
if("IntersectionObserver" in window)new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;rh.classList.toggle("off",!v);if(v&&!vis&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}vis=v},{rootMargin:"120px 0px"}).observe(rh);

function setHov(i){if(hov>=0&&pieces[hov])pieces[hov].g.classList.remove("hov");hov=i;rh.classList.toggle("hovering",i>=0);
  if(i>=0){pieces[i].g.classList.add("hov");$("#rhLabN").textContent=pieces[i].it.name;$("#rhLabP").innerHTML=MONEY(pieces[i].it.price)}}

// rail input: drag with inertia, horizontal wheel, arrow keys
const zone=$("#rhZone");let dn=null;
zone.onpointerdown=e=>{moved=false;if(TOUCH&&!e.target.closest(".hit"))setHov(-1);dn={x:e.clientX,t:tgt,lx:e.clientX,lt:performance.now(),v:0}};
zone.onpointermove=e=>{if(!dn)return;const dx=e.clientX-dn.x;
  if(!dragging&&Math.abs(dx)>6){dragging=true;moved=true;setHov(-1);zone.classList.add("grab");zone.setPointerCapture(e.pointerId)}
  if(dragging){tgt=clamp(dn.t-dx*1.15,0,max);const n=performance.now();dn.v=(e.clientX-dn.lx)/Math.max(1,n-dn.lt);dn.lx=e.clientX;dn.lt=n}};
const end=()=>{if(dragging&&dn)tgt=clamp(tgt-dn.v*260,0,max);dn=null;dragging=false;zone.classList.remove("grab")};
zone.onpointerup=end;zone.onpointercancel=end;
rh.addEventListener("wheel",e=>{if(qv.classList.contains("on")||!max)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();tgt=clamp(tgt+(e.deltaX||e.deltaY)*.9,0,max)}},{passive:false});
addEventListener("keydown",e=>{if(e.key==="Escape"){qv.classList.contains("on")&&closeQV();return}
  const r=rh.getBoundingClientRect();if(qv.classList.contains("on")||r.bottom<0||r.top>innerHeight||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
  if(e.key==="ArrowRight")tgt=clamp(tgt+c.gap*u,0,max);if(e.key==="ArrowLeft")tgt=clamp(tgt-c.gap*u,0,max)});

/* click a piece on the rail → its real product page (product.html), the same page every other product opens */
let going=false;
function goProduct(i){if(going)return;const it=pieces[i].it;going=true;setHov(-1);rh.classList.add("leaving");
  setTimeout(()=>{location.href="product.html?id="+encodeURIComponent(it.id)},RM?0:320)}
addEventListener("pageshow",e=>{if(e.persisted){going=false;rh.classList.remove("leaving")}});

// quick-view: the figure hangs from a rod at the top of the screen, info panel beside it (bottom sheet on phones)
let panelH=0; // phone: real height of the info sheet, measured in openQV so the piece gets all the space above it
const qmetrics=()=>{const vw=innerWidth,vh=innerHeight,qph=vw<=820,q=qph?Math.min(vw/390,vh/780):Math.min(vw/1440,vh/900),y=qph?60*q:62*q,cord=(qph?20:34)*q,
  fh=qph?Math.max(150*q,Math.min(520*q,vh-y-cord-(panelH||340*q)-22*q)):730*q,off=qph?0:(vw-1440*q)/2; // desktop: the 1440-wide stage is centred, figure and info sit side by side
  return{q,qph,x:qph?vw/2:off+400*q,y,cord,fh,top:y+cord,infoX:off+700*q,midY:y+cord+fh/2}};
// magnifier lens: follows the mouse over the piece; on touch screens turn it on with the "عدسة" button, then drag a finger over the piece
const lens=el("qv-lens"),pad=el("qv-pad"),lbtn=qv.querySelector(".qv-lensbtn");let lensReady=false;
lens.setAttribute("aria-hidden","true");qv.append(pad,lens);
const shownFace=()=>qvi.querySelector(view==="front"?".f-front":".f-side");
const lensOff=()=>{lens.classList.remove("on");qv.classList.remove("lz")};
const lensReset=()=>{lensReady=false;lensOff();qv.classList.remove("lensing");lbtn.setAttribute("aria-pressed","false")};
const placePad=()=>{const f=shownFace();if(!f)return;const r=f.getBoundingClientRect();Object.assign(pad.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"})};
const lensAt=(e,touch)=>{
  const f=shownFace();if(!lensReady||!f)return lensOff();
  const r=f.getBoundingClientRect();let x=e.clientX,y=e.clientY;
  if(!touch&&(x<r.left||x>r.right||y<r.top||y>r.bottom))return lensOff();
  x=clamp(x,r.left,r.right);y=clamp(y,r.top,r.bottom);
  const Z=qmetrics().qph?2.6:2.3;
  lens.style.backgroundImage=`url(${ITEMS[qvIdx][view]})`;lens.classList.add("on");qv.classList.add("lz");
  const R=lens.offsetWidth/2;
  lens.style.backgroundSize=`${r.width*Z}px ${r.height*Z}px`;
  lens.style.backgroundPosition=`${R-(x-r.left)*Z}px ${R-(y-r.top)*Z}px`;
  lens.style.left=(touch?clamp(x-R,6,innerWidth-2*R-6):x-R)+"px";
  lens.style.top=(touch?Math.max(8,y-2*R-24):y-R)+"px"};   /* on touch it sits above the finger so it isn't hidden */
qv.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&qv.classList.contains("on"))lensAt(e)});
qv.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")lensOff()});
pad.addEventListener("pointerdown",e=>{pad.setPointerCapture(e.pointerId);lensAt(e,true)});
pad.addEventListener("pointermove",e=>{if(pad.hasPointerCapture(e.pointerId))lensAt(e,true)});
["pointerup","pointercancel"].forEach(t=>pad.addEventListener(t,e=>{if(e.pointerType!=="mouse")lensOff()}));
lbtn.onclick=()=>{const on=qv.classList.toggle("lensing");lbtn.setAttribute("aria-pressed",on);lensOff();placePad()};
addEventListener("resize",()=>{lensOff();if(qv.classList.contains("on"))placePad()});
const pvOf=f=>+f.dataset.pv;
const anchor=f=>{const r=f.getBoundingClientRect();return{x:r.left+r.width*pvOf(f),y:r.top,h:r.height}};
function fillInfo(it,i){
  $("#qvN").textContent=`${i+1} / ${N}`;$("#qvName").textContent=it.name;$("#qvMn").innerHTML=`شحن مجاني للطلبات فوق ${typeof FREE_SHIPPING_TXT!=="undefined"?FREE_SHIPPING_TXT:"2,500 ر.س"}`;$("#qvPrice").innerHTML=MONEY(it.price);$("#qvDesc").textContent=it.desc||"";
  const sw2=[].concat(it.swatch||"#ccc");$("#qvSw").style.background=sw2.length>1?`linear-gradient(135deg,${sw2[0]} 50%,${sw2[1]} 50%)`:sw2[0];$("#qvColor").textContent=it.color||"";
  $("#qvLink").href=it.url||"product.html?id="+it.id;
  qv.querySelectorAll(".qv-tabs button").forEach(x=>x.classList.toggle("on",x.dataset.v==="front"));
  qv.querySelectorAll(".qv-sizes button").forEach(x=>x.classList.toggle("on",x.textContent==="S"));
  qv.querySelectorAll(".qv-info>*").forEach((e,j)=>e.style.setProperty("--j",j));
}
function openQV(i){const p=pieces[i],it=p.it,tok=++qvTok;qvIdx=i;view="front";size="S";
  const m0=qmetrics();qv.style.setProperty("--u",m0.q+"px");qv.classList.toggle("ph",m0.qph);$(".qv-info").style.cssText="";fillInfo(it,i);panelH=m0.qph?$(".qv-info").offsetHeight+12*m0.q:0;const m=qmetrics();
  const from=anchor(p.g.querySelector(hov===i?".f-front":".f-side"));setHov(-1);
  qv.style.setProperty("--u",m.q+"px");qv.classList.toggle("ph",m.qph);
  qvi.innerHTML="";qvi.style.cssText=`left:${m.x}px;top:${m.top}px`;
  const qh=m.fh*(it.qvScale||Math.min(1,(it.scale||1)+.18)),f=face(it,"front",qh),b=face(it,"side",qh),fs=el("qv-sh"),sw=m.fh*.46;b.style.opacity=0;
  fs.style.cssText=`width:${sw}px;left:${-sw/2}px;top:${qh-6*m.q}px`;qvi.append(fs,f,b);
  $(".qv-info").style.cssText=m.qph?"":`left:${m.infoX}px;top:${m.midY}px;translate:0 -50%`;
  $(".qv-rod").style.cssText=`left:${m.x}px;height:${m.top}px`;
  document.body.classList.add("qv-open");qv.classList.add("on");p.g.style.visibility="hidden";
  qvi.getAnimations().forEach(a=>a.cancel());lensReset();
  an(qvi,[{transformOrigin:"0 0",transform:`translate(${from.x-m.x}px,${from.y-m.top}px) scale(${from.h/qh})`,opacity:.6},{transformOrigin:"0 0",transform:"none",opacity:1}],{duration:700,easing:EASE}).onfinish=()=>{if(tok!==qvTok)return;lensReady=true;placePad()};
  qv._tok=tok}
function closeQV(instant){const i=qvIdx,p=pieces[i],tok=++qvTok;if(!p)return;document.body.classList.remove("qv-open");lensReset();
  const done=()=>{if(tok!==qvTok)return;qv.classList.remove("on");p.g.style.visibility="";qvi.getAnimations().forEach(a=>a.cancel())};
  if(instant){qv.classList.remove("on");p.g.style.visibility="";an(p.dr,[{transform:`translateY(${-24*u}px)`,opacity:0},{transform:"none",opacity:1}],{duration:520,delay:260,easing:EASE,fill:"backwards"});p.av+=1.4;return}
  const m=qmetrics(),f=qvi.querySelector(".f-front").getBoundingClientRect(),r=anchor(p.g.querySelector(".f-side"));
  an(qvi,[{transformOrigin:"0 0",transform:"none",opacity:1},{transformOrigin:"0 0",transform:`translate(${r.x-m.x}px,${r.y-m.top}px) scale(${r.h/f.height})`,opacity:0}],{duration:520,easing:"cubic-bezier(.55,0,.2,1)",fill:"forwards"}).onfinish=done}
qv.querySelector(".qv-x").onclick=()=>closeQV();
qv.querySelectorAll(".qv-tabs button").forEach(bt=>bt.onclick=()=>{const v=bt.dataset.v;if(v===view)return;view=v;
  qv.querySelectorAll(".qv-tabs button").forEach(x=>x.classList.toggle("on",x===bt));
  qvi.querySelector(".f-front").style.opacity=v==="front"?1:0;qvi.querySelector(".f-side").style.opacity=v==="side"?1:0;lensOff();placePad()});
qv.querySelectorAll(".qv-sizes button").forEach(bt=>bt.onclick=()=>{size=bt.textContent;qv.querySelectorAll(".qv-sizes button").forEach(x=>x.classList.toggle("on",x===bt))});

// add to cart: the figure flies into the bag icon
const add=qv.querySelector(".qv-add");
add.onclick=()=>{if(busy)return;busy=true;const pid=ITEMS[qvIdx].id,psz=size;add.classList.add("busy");add.textContent="جارٍ الإضافة…";
  setTimeout(()=>{const shown=qvi.querySelector(view==="front"?".f-front":".f-side"),r=shown.getBoundingClientRect(),m=qmetrics(),
    cl=shown.cloneNode();cl.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;opacity:1;transform:none;margin:0;z-index:120;pointer-events:none;transform-origin:50% 42%`;document.body.append(cl);
    closeQV(true);add.classList.remove("busy");add.textContent="أضيفي إلى السلة";busy=false;
    const bag=$("#openCart").getBoundingClientRect(),end=Math.max(.04,bag.height*1.6/r.height),
      dx=bag.left+bag.width/2-(r.left+r.width/2),dy=bag.top+bag.height/2-(r.top+r.height*.42);
    an(cl,[{transform:"none",opacity:1},{transform:`translate(${dx*.45}px,${dy*.45-90*m.q}px) scale(${(1+end)*.42})`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${end})`,opacity:.35}],{duration:820,easing:"cubic-bezier(.55,.05,.35,1)"}).onfinish=()=>{
      cl.remove();addToCart(pid,1,psz,{open:false});if(count){an(count,[{transform:"scale(1)"},{transform:"scale(1.45)"},{transform:"scale(1)"}],{duration:500,easing:"cubic-bezier(.3,1.6,.5,1)"})}
      an($("#openCart"),[{transform:"scale(1) rotate(-6deg)"},{transform:"scale(1.22)"},{transform:"scale(.94)"},{transform:"scale(1)"}],{duration:520,easing:"ease-out"})}},1000)};

// start: wait for fonts + images, then drop the pieces in
function start(){if(intro)return;intro=true;rh.classList.remove("is-loading");if(RM)return;
  pieces.forEach((p,i)=>{an(p.dr,[{transform:`translateY(${-42*u}px)`,opacity:0,filter:"blur(6px)"},{transform:"none",opacity:1,filter:"blur(0)"}],{duration:620,delay:i*70,easing:"cubic-bezier(.2,.9,.3,1)",fill:"backwards"});setTimeout(()=>{p.av+=i%2?-1.6:1.6},i*70+420)});
  rh.querySelectorAll(".rh-title span").forEach((w,j)=>an(w,[{filter:"blur(12px)",opacity:0,transform:`translateY(${6*u}px)`},{filter:"blur(0)",opacity:1,transform:"none"}],{duration:820,delay:60+j*110,easing:"cubic-bezier(.25,.8,.3,1)",fill:"backwards"}));
  rh.querySelectorAll(".rh-fade").forEach((e,j)=>an(e,[{opacity:0},{opacity:1}],{duration:420,delay:600+j*80,easing:"ease-out",fill:"backwards"}))}
function boot(){if(booted)return;booted=true;layout();start()}
$("#rhHint").textContent=TOUCH||innerWidth<=820?"المسي القطعة · المسيها مرة ثانية للتفاصيل":"مرّري فوق القطعة · اضغطي للتفاصيل";
measure();let rz;addEventListener("resize",()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)});requestAnimationFrame(frame);
Promise.all([document.fonts?document.fonts.ready:0,imagesReady]).then(boot);setTimeout(boot,2500);
})();
