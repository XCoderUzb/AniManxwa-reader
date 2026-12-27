/* ===== Fasl va bayram bezaklari ===== */
(()=>{
const st=document.createElement("style");st.textContent=`html{background:var(--bg,#0b0b0c)}
body{background:transparent!important}
#fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
body.oqish #fx{display:none}
#bz{position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);height:40px;pointer-events:none;z-index:11;overflow:hidden}
#bz .ip{display:flex;justify-content:space-between;border-top:2px solid #2f5d3a;padding:0 6px}
/* fonarchalar */
#bz i{flex:none;width:8px;height:11px;margin-top:3px;border-radius:40% 40% 50% 50%;background:var(--c);border-top:3px solid #b8933f;box-shadow:0 0 8px 2px var(--c);animation:yalt 2.4s var(--d) ease-in-out infinite}
#bz i:nth-child(4n+1){--c:#ffc85a}#bz i:nth-child(4n+2){--c:#ff4b55}#bz i:nth-child(4n+3){--c:#ffe9b8}#bz i:nth-child(4n){--c:#4fd08a}
@keyframes yalt{50%{opacity:.4;box-shadow:0 0 3px 0 var(--c)}}
[data-fasl=qish] #bz i{--c:#bfe0ff!important}
[data-fasl=bahor] #bz i{--c:#ff9fc2!important;border-radius:50%;border-top-color:#6bbf59}
[data-fasl=yoz] #bz i{--c:#ffd84a!important;border-radius:50%}
[data-fasl=kuz] #bz i{--c:#ee8a2e!important;border-radius:80% 0}
/* bayram: archa shoxi, bantlar va yozuv */
.bayram #bz .ip{border-top:6px ridge #2f6b3f}
#bz b{position:absolute;top:20px;left:50%;transform:translateX(-50%);white-space:nowrap;font:700 12px/18px Georgia,serif;color:#ffe3a1;text-shadow:0 0 8px #ffb02e,0 1px 2px #000}
#bz .bant{position:absolute;top:14px;font-size:18px}#bz .l{left:4px}#bz .r{right:4px}
.top{padding-top:24px!important}
.bayram .top{padding-top:42px!important}
body.oqish #bz{height:22px}
body.oqish #bz b,body.oqish #bz .bant{display:none}
body.oqish #bz .ip{border-top:1px solid #444}
body.oqish #bz i{transform:scale(.8);transform-origin:top}
@media (prefers-reduced-motion:reduce){#bz i{animation:none}#fx{display:none}}
`;document.head.appendChild(st);
/* Bayram qo'shish: {from:[oy,kun],to:[oy,kun],mavzu:"yil"|"qish"|"bahor"|"yoz"|"kuz",yozuv:"matn"} */
const BAYRAM=[
 {from:[12,20],to:[1,10],mavzu:"yil",yozuv:"Yangi yil muborak"},
];
/* sinov uchun: localStorage.ax_sana="2027-03-01" */
function bugun(){let t;try{t=localStorage.ax_sana}catch(e){}return t?new Date(t+"T12:00"):new Date()}
function fasl(d){
 const k=(d.getMonth()+1)*100+d.getDate();
 for(const b of BAYRAM){const a=b.from[0]*100+b.from[1],z=b.to[0]*100+b.to[1];if(a<=z?k>=a&&k<=z:k>=a||k<=z)return b}
 return{mavzu:k>=1201||k<220?"qish":k<601?"bahor":k<901?"yoz":"kuz"};
}
/* zarra: rang, soni, yo'nalish (1 pastga, -1 tepaga), tezlik, o'lcham */
const Z={yil:[["#fff","#ffe7b0"],55,1,.7,2.6],qish:[["#fff","#dcecff"],35,1,.45,2.4],bahor:[["#ffb7d0","#ffd9e6"],22,1,.55,4],yoz:[["#ffe27a","#c8ff8a"],18,-1,.25,2],kuz:[["#e8872b","#c9471f","#d9a521"],18,1,.6,5]};
const el=(tag,id)=>{const e=document.createElement(tag);e.id=id;e.setAttribute("aria-hidden","true");document.body.appendChild(e);return e};
const cv=el("canvas","fx"),top=el("div","bz"),cx=cv.getContext("2d");
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let nom="",cfg,P=[],W=0,H=0,oqish=false,oldin=0;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight}
function yangi(y){return{x:Math.random()*W,y:y??Math.random()*H,r:cfg[4]*(.5+Math.random()*.7),s:cfg[3]*(.6+Math.random()*.8),f:Math.random()*6.3,c:cfg[0][Math.random()*cfg[0].length|0]}}
function bezak(){
 const d=bugun(),b=fasl(d),key=b.mavzu+(b.yozuv||"");
 if(key===nom)return;nom=key;cfg=Z[b.mavzu];P=Array.from({length:cfg[1]},()=>yangi());
 document.body.dataset.fasl=b.mavzu;
 let h="";const n=Math.ceil(Math.max(innerWidth,screen.width)/34);
 for(let i=0;i<n;i++)h+=`<i style="--d:${(i*.37)%2.4}s"></i>`;
 const yil=d.getMonth()==11?d.getFullYear()+1:d.getFullYear();
 top.innerHTML=`<div class="ip">${h}</div>`+(b.yozuv?`<span class="bant l">🎀</span><span class="bant r">🎀</span><b>${b.yozuv}${b.mavzu=="yil"?" "+yil:""}</b>`:"");
 document.body.classList.toggle("bayram",!!b.yozuv);
}
function chiz(t){
 requestAnimationFrame(chiz);
 if(oqish||calm||t-oldin<32)return;
 const k=Math.min((t-oldin)/16.7,3);oldin=t;cx.clearRect(0,0,W,H);
 for(const p of P){
  p.f+=.02*k;p.y+=p.s*cfg[2]*k;p.x+=Math.sin(p.f)*.35*k;
  if(p.y>H+8||p.y<-8)Object.assign(p,yangi(cfg[2]>0?-8:H+8));
  cx.fillStyle=p.c;cx.globalAlpha=nom.startsWith("yoz")?.35+.5*Math.abs(Math.sin(p.f*2)):.8;
  cx.beginPath();
  if(cfg[4]>=4)cx.ellipse(p.x,p.y,p.r,p.r*.55,p.f,0,6.3);else cx.arc(p.x,p.y,p.r,0,6.3);
  cx.fill();
 }
}
/* o'qish oynasida zarralar o'chadi, faqat tepada fonarchalar qoladi */
function holat(){
 const m=document.getElementById("reader");
 const o=!!document.querySelector("#rd .pg")||!!(m&&m.style.display=="block");
 if(o===oqish)return;
 oqish=o;document.body.classList.toggle("oqish",o);
 if(o)cx.clearRect(0,0,W,H);
}
new MutationObserver(holat).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});
addEventListener("resize",size);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)bezak()});
setInterval(bezak,6e4);
size();bezak();holat();requestAnimationFrame(chiz);
})();
