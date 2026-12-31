/* Zaron: izgled aplikacije kao ronjenje. Podatke i pravila i dalje vodi index.html (sel, lead, renderRets…);
   ovdje je samo ono što se vidi: more, ronilac za opremanje, ljudi u moru i prizori nakon spremanja. */
(()=>{
/* ---------- more (WebGL, uz obični prijelaz boja kao zamjenu) ---------- */
const cv=document.createElement("canvas");cv.id="ocean";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
let R3=null,dep=0,want=0,forced=null,gl=null,U={},last=0;
const FS=`precision mediump float;uniform vec2 r;uniform float t,d,l;uniform vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ca(vec2 p){vec2 i=p;float c=1.;for(int k=0;k<4;k++){float a=t*.5*(1.-3.2/float(k+1));i=p+vec2(cos(a-i.x)+sin(a+i.y),sin(a-i.y)+cos(a+i.x));c+=1./length(vec2(p.x/(sin(i.x+a)/.006),p.y/(cos(i.y+a)/.006)));}
c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){vec2 u=gl_FragCoord.xy/r;float y=1.-u.y,as=r.x/r.y,X=(u.x-.5)*as*w.y,ab=-1.;
if(w.y>0.){ab=(.5-y)*w.y-w.x-(.020*sin(X*4.2+w.z*2.1)+.011*sin(X*9.-w.z*3.1));y=max(0.,-ab/w.y);}float z=clamp(d+y*.34,0.,1.3);
vec3 a=mix(vec3(.07,.60,.76),vec3(.13,.72,.84),l),b=mix(vec3(.015,.30,.52),vec3(.02,.40,.62),l),c=mix(vec3(.004,.045,.11),vec3(.01,.10,.22),l);
vec3 q=z<.42?mix(a,b,z/.42):mix(b,c,min(1.,(z-.42)/.6));
vec2 s=vec2((u.x-.62)*as,y+.28);float an=atan(s.x,s.y);
float ray=n(vec2(an*9.+t*.11,t*.09))*n(vec2(an*21.-t*.16,3.+t*.05));ray*=smoothstep(1.35,.05,y+d*1.3)*1.35;
q+=vec3(.45,.85,.9)*ray*.62;
float k=ca(mod(vec2(u.x*as,y/(.35+y*.9))*7.,6.2831)-250.);q+=vec3(.7,1.,1.)*min(k,1.)*.5*smoothstep(.5,0.,y+d*2.);
for(int m=0;m<3;m++){float sc=9.+float(m)*7.;vec2 g=vec2(u.x*as,u.y+d*(.8+float(m)*.5))*sc+vec2(sin(t*.2+float(m))*.6,t*(.10+float(m)*.05));vec2 id=floor(g);float e=h(id+float(m)*17.);
if(e>.86){vec2 o=fract(g)-vec2(.2+.6*h(id+3.),.2+.6*h(id+9.));q+=vec3(.6,.9,1.)*smoothstep(.075,.0,length(o))*(.16+.4*z);}}
if(w.y>0.){float hz=.20;vec3 sk=mix(mix(vec3(.50,.74,.84),vec3(.80,.93,.97),l),mix(vec3(.05,.22,.40),vec3(.28,.62,.86),l),clamp((ab-hz)*1.1,0.,1.));
float rp=n(vec2(X*5./(hz+.06-min(ab,hz)),ab*70.-t*1.3));vec3 se=mix(vec3(.02,.30,.46),vec3(.10,.50,.66),l)+vec3(.30,.38,.38)*pow(rp,3.)+vec3(.12,.16,.17)*ab/hz;
vec3 up=mix(se,sk,smoothstep(hz-.006,hz+.006,ab));q=mix(q,up,smoothstep(-.004,.004,ab));q+=vec3(.55,.68,.70)*smoothstep(.016,.002,abs(ab));}
q*=1.-.32*length(u-.5);gl_FragColor=vec4(q,1.);}`;
try{gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});
  if(gl){const p=gl.createProgram();[[gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],[gl.FRAGMENT_SHADER,FS]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});
    gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");const loc=gl.getAttribLocation(p,"a");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    ["r","t","d","l","w"].forEach(k=>U[k]=gl.getUniformLocation(p,k))}
}catch(e){console.warn("more",e.message);gl=null}
cv.addEventListener("webglcontextlost",()=>{gl=null;cv.style.opacity=0});
const light=()=>{const v=document.documentElement.dataset.theme;return v?v==="light":!matchMedia("(prefers-color-scheme:dark)").matches};
function size(){const k=Math.min(.5,600/Math.max(innerWidth,innerHeight));cv.width=Math.max(2,Math.round(innerWidth*k));cv.height=Math.max(2,Math.round(innerHeight*k));if(gl)gl.viewport(0,0,cv.width,cv.height)}
function draw(now){if(!gl)return;gl.uniform2f(U.r,cv.width,cv.height);gl.uniform1f(U.t,(now/1000)%600+20);gl.uniform1f(U.d,dep);gl.uniform1f(U.l,light()?1:0);{const K=R3&&R3.KAD;gl.uniform3f(U.w,K?K.s:0,K?K.H:0,K?K.t:0)}gl.drawArrays(gl.TRIANGLES,0,3)}
function loop(now){requestAnimationFrame(loop);if(document.hidden||now-last<(forced!=null?15:32)||document.body.classList.contains("invmode"))return;last=now;dep=forced!=null?forced:dep+(want-dep)*.12;draw(now)}
size();addEventListener("resize",()=>{size();draw(performance.now())});
/* skrolanje je zaron: mjerač dubine */
const mt=document.createElement("div");mt.id="metar";mt.setAttribute("aria-hidden","true");document.body.appendChild(mt);let mo=0;
addEventListener("scroll",()=>{const m=document.documentElement.scrollHeight-innerHeight,y=Math.max(0,scrollY);want=m>0?Math.min(1,y/Math.max(m,1400)):0;
  mt.textContent="− "+Math.round(y/60)+" m";mt.classList.toggle("on",y>60);clearTimeout(mo);mo=setTimeout(()=>mt.classList.remove("on"),900);if(calm()){dep=want;draw(9000)}},{passive:true});
if(calm()){draw(9000);$("theme").addEventListener("click",()=>setTimeout(()=>draw(9000),0))}else requestAnimationFrame(loop);

/* ---------- crtež ronioca (pogled sprijeda, os x=183) ---------- */
const C=183,mir=(s,cs)=>{ // desna polovica od vrha do dna, pa zrcaljena lijeva
  let d="M"+(C+s[0])+" "+s[1],p=s;const P=[s];cs.forEach(c=>{d+="C"+c.map((v,i)=>i%2?v:C+v).join(" ");P.push([c[4],c[5]])});
  for(let i=cs.length-1;i>=0;i--){const c=cs[i],e=P[i];if(i===cs.length-1&&c[4])d+="L"+(C-c[4])+" "+c[5];d+="C"+[C-c[2],c[3],C-c[0],c[1],C-e[0],e[1]].join(" ")}return d+"Z"},
 two=h=>'<g transform="translate('+C+' 0)">'+h+'</g><g transform="matrix(-1 0 0 1 '+C+' 0)">'+h+'</g>';
const BODY=mir([0,88],[[10,88,14,90,16,98],[20,106,44,104,56,114],[66,122,68,150,74,180],[80,210,88,235,94,258],[90,264,84,266,79,264],[70,236,58,210,50,172],[46,165,45,172,44,180],[42,205,36,215,36,232],[38,250,46,262,46,285],[48,330,40,350,40,372],[42,400,36,420,33,440],[28,444,20,444,15,440],[15,415,10,400,11,372],[10,340,4,310,0,300]]);
const HAND='M80 262 95 257C103 268 107 284 102 297 98 303 90 301 87 294 81 286 80 274 80 262Z';
const BOOT='M12 430H37C38 446 37 454 41 464 48 474 48 485 38 486H15C8 485 9 472 11 462Z',FIN='M12 474C20 468 34 468 42 474 52 498 68 528 80 556 60 566 38 566 22 560 20 532 12 506 12 474Z';
function diver(){return '<svg class="dv" viewBox="0 0 366 580" role="img" aria-label="Ronilac: dodirni dio opreme"><defs>'+
 '<linearGradient id="gN" x1="0" x2="1"><stop stop-color="#0d1a26"/><stop offset=".5" stop-color="#33495c"/><stop offset="1" stop-color="#0a141e"/></linearGradient>'+
 '<linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1f86d6"/><stop offset="1" stop-color="#093a77"/></linearGradient>'+
 '<linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd23e"/><stop offset="1" stop-color="#ff8c1a"/></linearGradient>'+
 '<linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9fbff"/><stop offset=".45" stop-color="#46c5e8"/><stop offset="1" stop-color="#0a5b8a"/></linearGradient>'+
 '<linearGradient id="gT" x1="0" x2="1"><stop stop-color="#b77f08"/><stop offset=".35" stop-color="#ffe27a"/><stop offset="1" stop-color="#b77f08"/></linearGradient>'+
 '<radialGradient id="gA"><stop stop-color="#9df4ff" stop-opacity=".55"/><stop offset=".6" stop-color="#5fe3ff" stop-opacity=".16"/><stop offset="1" stop-color="#5fe3ff" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="gL" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbd0" stop-opacity=".85"/><stop offset="1" stop-color="#fffbd0" stop-opacity="0"/></linearGradient></defs>'+
 '<ellipse class="aura" cx="183" cy="285" rx="190" ry="300" fill="url(#gA)"/>'+
 '<path class="ln" d="M92 44H152M92 160H140M92 420 150 452M276 84H194M276 208 254 200M276 500 246 516"/>'+
 '<g class="bob">'+
 '<g class="x" data-x2="lam"><path d="M286 312 250 470H345Z" fill="url(#gL)"/></g>'+
 '<path d="'+BODY+'" fill="rgba(214,240,252,.20)"/>'+
 '<path d="'+mir([0,20],[[20,20,30,36,29,58],[28,80,17,97,0,99]])+'" fill="#e9b892"/><path d="M154 58C150 28 166 14 184 15 204 14 217 28 212 58 208 44 200 38 184 38 168 38 159 44 154 58Z" fill="#3b2a22"/>'+
 '<path d="M172 57v3M194 57v3" stroke="#2a1d18" stroke-width="4" stroke-linecap="round"/><path d="M175 81q8 6 16 0" fill="none" stroke="#a3604a" stroke-width="2.4" stroke-linecap="round"/>'+
 two('<path d="'+HAND+'" fill="#e9b892"/><path d="M14 436H34L42 474C44 484 40 486 32 486H15C9 484 11 470 13 460Z" fill="#e9b892"/>')+
 '<g class="z" data-z="PER">'+two('<path d="'+FIN+'" fill="url(#gF)" stroke="#a24a00" stroke-width="1.5"/><path class="no" d="M24 492 38 552M33 490 58 552" stroke="#a24a00" stroke-width="2.5" fill="none" opacity=".6"/>')+'</g>'+
 '<g class="z" data-z="ODI"><path d="'+BODY+'" fill="url(#gN)" stroke="#05090d" stroke-width="1.5"/><path class="no" d="M183 92V296M137 286q18 10 40 8M189 294q22 2 40-8" stroke="#6b8aa3" stroke-width="1.6" fill="none"/><path class="no" d="M136 118C128 150 122 190 98 256M230 118C238 150 244 190 268 256M141 290C142 340 148 370 152 436M225 290C224 340 218 370 214 436" stroke="#2bb3e6" stroke-width="4.5" fill="none" opacity=".9"/></g>'+
 '<g class="z" data-z="CIZ">'+two('<path d="'+BOOT+'" fill="#182531" stroke="#05090d" stroke-width="1.5"/><path class="no" d="M13 440H36M12 478H44" stroke="#2bb3e6" stroke-width="3.5"/>')+'</g>'+
 '<g class="x" data-x2="gloves">'+two('<path d="'+HAND+'" fill="#13202b" stroke="#2bb3e6" stroke-width="1.6"/>')+'</g>'+
 '<g class="z" data-z="BCD">'+two('<path d="M13 101C22 110 36 106 44 112 38 130 41 152 48 172 48 200 43 220 43 238 30 246 14 244 4 240V150C4 130 6 114 13 101Z" fill="url(#gB)" stroke="#04264e" stroke-width="1.6"/><rect class="no" x="13" y="194" width="28" height="34" rx="6" fill="#0b2f5e" stroke="#7cc4f7"/><path class="no" d="M22 118 26 180" stroke="#bfe6ff" stroke-width="5"/><circle class="no" cx="25" cy="150" r="4.5" fill="none" stroke="#e9f7ff" stroke-width="2"/>')+
   '<path class="no" d="M177 168H189M177 212H189" stroke="#f0f7fb" stroke-width="8"/><path class="no" d="M156 104C140 120 144 150 150 178" stroke="#0a121a" stroke-width="6" fill="none"/><rect class="no" x="145" y="174" width="11" height="20" rx="4" fill="#ff5a3c"/></g>'+
 '<g class="x" data-x2="olovo"><rect x="143" y="238" width="80" height="13" rx="4" fill="#111a22"/>'+[148,164,198,212].map(x=>'<rect x="'+x+'" y="235" width="12" height="19" rx="3" fill="#8fa1ae" stroke="#4e5f6c"/>').join("")+'<rect x="178" y="236" width="12" height="17" rx="3" fill="#e9f1f5"/></g>'+
 '<g class="x" data-x2="kom"><circle cx="99" cy="246" r="13" fill="#0a141c" stroke="#ffd23e" stroke-width="3"/><path d="M99 236 103 246H95Z" fill="#ff5a3c"/><path d="M99 256 103 246H95Z" fill="#fff"/></g>'+
 '<g class="z" data-z="MAS"><path d="M153 50 146 46M213 50 220 46" stroke="#0a121a" stroke-width="6"/><path d="'+mir([0,45],[[14,42,28,42,31,50],[33,64,25,74,13,72],[8,82,3,82,0,82]])+'" fill="url(#gG)" stroke="#0a121a" stroke-width="4"/><path class="no" d="M162 62 172 50M168 65 180 50" stroke="#fff" stroke-width="3" opacity=".85"/></g>'+
 '<g class="z" data-z="RE"><path d="M194 88C226 84 238 96 228 112M150 262C128 250 130 214 146 200" fill="none" stroke="#05090d" stroke-width="5"/><path d="M225 110C244 140 236 170 214 182" fill="none" stroke="#ffd23e" stroke-width="5"/><circle cx="183" cy="88" r="12.5" fill="#1a2a37" stroke="#cfe4f0" stroke-width="2.5"/><circle class="no" cx="183" cy="88" r="5" fill="#2bb3e6"/><circle cx="211" cy="186" r="10" fill="#ffd23e" stroke="#8a5b00" stroke-width="2"/><circle cx="152" cy="266" r="10" fill="#f4fbff" stroke="#0a121a" stroke-width="3"/><path class="no" d="M152 266 157 260" stroke="#e0341f" stroke-width="2.5"/></g>'+
 '<g class="x" data-x2="lam"><rect x="277" y="282" width="17" height="30" rx="5" fill="#16232e" stroke="#ffe27a" stroke-width="2"/><rect x="273" y="306" width="25" height="10" rx="4" fill="#ffe27a"/></g>'+
 [[176,-14,0],[190,16,.35],[183,2,.7],[196,28,1]].map(b=>'<circle class="br" cx="'+b[0]+'" cy="70" r="6" style="--dx:'+b[1]+'px;animation-delay:'+b[2]+'s;transform-origin:'+b[0]+'px 70px"/>').join("")+'</g>'+
 '<g class="x" data-x2="boca"><rect x="20" y="246" width="34" height="122" rx="16" fill="url(#gT)" stroke="#6b4700"/><rect x="31" y="230" width="12" height="18" rx="3" fill="#c9d6de"/><path d="M24 234H50" stroke="#16232e" stroke-width="7" stroke-linecap="round"/><path d="M20 330H54" stroke="#16232e" stroke-width="7"/></g>'+
 '<g class="x" data-x2="pad"><path d="M16 96C16 70 66 70 66 96L52 122H30Z" fill="#ff5a3c" stroke="#8c1e08"/><path d="M30 122 41 142 52 122" fill="none" stroke="#fff" stroke-width="1.6"/></g>'+
 '<g class="x" data-x2="bova"><rect x="318" y="118" width="22" height="66" rx="10" fill="#ff6b1a" stroke="#8c2e00"/><path d="M322 136H336" stroke="#fff" stroke-width="5"/></g>'+
 '<g class="x" data-x2="vre"><path d="M306 330C296 380 298 412 326 414 354 412 354 380 346 330Z" fill="#0e7d62" stroke="#c8fff0" stroke-width="1.6"/><path d="M304 350 350 392M302 376 338 414M350 350 302 394M350 376 318 414M306 330Q326 306 346 330" stroke="#c8fff0" stroke-width="1.3" fill="none"/></g></svg>'}

/* ---------- 3D ronilac (ronilac.js); ako ga uređaj ne može prikazati, ostaje crtež ---------- */
let cBroken=!gl;
const fitState=()=>{const s={};TYPES.forEach(([t])=>{if(sel.some(c=>typ(c)===t))s[t]=1});["gloves","boca","lam","bova","kom","pad","vre"].forEach(k=>{if(lead[k])s[k]=1});if(lead.bova==="s")s.reel=1;if(ltot(lead)>0||lead.belt)s.olovo=1;return s};
/* ---------- izdavanje: opremanje ronioca ---------- */
const fit=document.createElement("div");fit.id="fit";
const POS={MAS:"left:0;top:1%",BCD:"left:0;top:33%",CIZ:"left:0;top:73%",RE:"right:0;top:1%",ODI:"right:0;top:35%",PER:"right:0;top:80%"},SHORT={RE:"Regulator",BCD:"KPZ",ODI:"Odijelo",CIZ:"Čizme",MAS:"Maska",PER:"Peraje"};
SHORT.BCD="Kompenz.";
const EXT=[["olovo","Olovo"],["gloves","Rukavice"],["boca","Boca"],["lam","Lampa"],["bova","Deco bova"],["kom","Kompas"],["pad","Padobran"],["vre","Vreća"]];
fit.innerHTML='<div class="poz"><div id="r3"></div>'+(diver())+TYPES.map(([t,n])=>'<button type="button" class="co" data-z="'+t+'" aria-label="'+esc(n)+'" style="'+(POS[t])+'"></button>').join("")+'</div><div id="fst" role="status"></div><div id="fx">'+EXT.map(e=>'<button type="button" data-e="'+e[0]+'"></button>').join("")+'</div><button type="button" id="fcl">Prikaži kao običan popis</button>';
$("sugg").after(fit,$("pick"));document.body.classList.add("fitmode");
const xCard=document.querySelector('[data-x="gloves"]').closest(".card"),bCard=$("bova").closest(".card"),lCard=$("lead").closest(".card");
[xCard,bCard,lCard].forEach(c=>c.classList.add("inx"));
$("fcl").onclick=()=>{const o=$("pick").classList.toggle("show");$("fcl").textContent=o?"Sakrij popis":"Prikaži kao običan popis"};
const typ=c=>{const i=items.find(x=>x.id===c);return i&&i.type},mineOf=t=>sel.filter(c=>typ(c)===t);
let worn=new Set(),wasFull=false,wasB=false;
/* izlet kao jedna traka: ostaje isti za sljedeću osobu, dodirom se otvara */
const trCard=$("trip").closest(".card"),skl=document.createElement("div");skl.className="hide";
const trBtn=document.createElement("button");trBtn.type="button";trBtn.id="trb";$("sugg").before(trBtn);trBtn.after(skl);skl.appendChild(trCard);
const whoC=$("who").closest(".card");whoC.id="whoc";$("who").placeholder="Tko ide roniti?";$("who").setAttribute("aria-label","Ime i prezime osobe");
const trTxt=()=>{const d=$("due").value,k=$("kind").value;trBtn.innerHTML=$("trip").value.trim()?'<b>'+esc($("trip").value.trim())+'</b><span>'+(k==="izlet"?"plaća se":k==="eko"?"eko akcija":"tečaj")+' · '+dayTxt(getDays())+(d?" · vraća do "+new Date(d+"T00:00:00").toLocaleDateString("hr",{day:"numeric",month:"numeric"}):' · <em>upiši povratak</em>')+'</span>':'<b>Koji izlet?</b><span>dodirni i odaberi</span>';trBtn.classList.toggle("fali",!$("trip").value.trim()||!d)};
trBtn.onclick=()=>{const g=document.createElement("div"),ok=document.createElement("button");ok.type="button";ok.className="b";ok.style.width="100%";ok.textContent="Gotovo";ok.onclick=()=>shut();g.append(trCard,ok);sheet("Izlet",g,()=>{skl.appendChild(trCard);trTxt()})};
["input","change","click"].forEach(e=>trCard.addEventListener(e,()=>setTimeout(trTxt,0)));
const _sb=sayB;sayB=function(t,f){if(t&&(f==="trip"||f==="due")){toast(t,"",true);trBtn.click();setTimeout(()=>{const e=$(f);if(e)e.focus({preventScroll:true})},350);return}if(f==="pick")f="fit";_sb(t,f)};
/* cijena i spremanje uvijek pri ruci */
const dock=document.createElement("div");dock.id="dock";dock.innerHTML='<div id="dkt"><small></small></div>';$("price").closest(".card").classList.add("hide");dock.firstChild.prepend($("price"));dock.appendChild($("save"));$("p-out").appendChild(dock);$("save").textContent="Spremi";
function bar(){const n=sel.length;{const k=n>0||!!lon(lead);dock.classList.toggle("on",k);$("sugg").classList.toggle("ima",k)}dock.querySelector("small").textContent=n?kom(n)+(lon(lead)?" + ostalo":""):"ostala oprema";trTxt()}
$("who").addEventListener("input",()=>bar());
$("sugg").addEventListener("click",e=>{if(e.target.closest("[data-sg]"))setTimeout(()=>slowScroll(Math.max(0,scrollY+fit.getBoundingClientRect().top-14),600),60)});
function drawFit(){
  const now=new Set();let n=0;
  TYPES.forEach(([t])=>{const m=mineOf(t),on=m.length>0,g=fit.querySelector('g.z[data-z="'+t+'"]'),b=fit.querySelector('.co[data-z="'+t+'"]');
    if(on){now.add(t);n++}g.classList.toggle("on",on);b.classList.toggle("on",on);
    if(on&&!worn.has(t)){const k=[...now].filter(x=>!worn.has(x)).length-1;g.classList.remove("new");void g.getBoundingClientRect();g.style.animationDelay=k*110+"ms";g.style.animationFillMode="backwards";g.classList.add("new")}
    const i=items.find(x=>x.id===m[0]);b.innerHTML="<small>"+esc(SHORT[t])+"</small><b>"+(on?esc(m[0])+(m.length>1?" +"+(m.length-1):""):"+ dodaj")+"</b>"+(i&&i.size?"<small>vel. "+esc(i.size)+"</small>":"")});
  worn=now;
  EXT.forEach(([k,l])=>{const on=k==="olovo"?(ltot(lead)>0||!!lead.belt):!!lead[k];fit.querySelectorAll('[data-x2="'+k+'"]').forEach(g=>g.classList.toggle("on",on));
    const b=fit.querySelector('[data-e="'+k+'"]');b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.innerHTML=l+"<b>"+(on?(k==="olovo"?(ltot(lead)>0?kg(ltot(lead))+" kg":"pojas"):k==="bova"?(lead.bova==="s"?"s reelom":"bez reela"):"uzima"):"–")+"</b>"});
  fit.classList.toggle("full",n===TYPES.length);fit.classList.toggle("hasRE",now.has("RE"));
  $("fst").textContent=n===TYPES.length?"Komplet! Spreman za zaron.":n?n+" od "+TYPES.length+" dijelova":R3?"Dodirni ga i obuci, povuci i okreni":"Dodirni ronioca i odjeni ga";
  if(R3){R3.set(fitState());if(n===TYPES.length&&!wasFull)R3.spin();if(lead.boca&&!wasB)R3.spin()}wasFull=n===TYPES.length;wasB=!!lead.boca;bar()
}
const _pr=renderPrice;renderPrice=function(){_pr();drawFit()};
fit.addEventListener("click",e=>{
  const z=e.target.closest("[data-z]"),x=e.target.closest("[data-e]");
  if(z)return pickSheet(z.dataset.z);if(!x)return;const k=x.dataset.e;
  if(k==="olovo"){const back=document.createComment("");lCard.replaceWith(back);lCard.classList.remove("inx");sheet("Olovo",lCard,()=>{lCard.classList.add("inx");back.replaceWith(lCard)});return}
  if(k==="bova"){$("bova").value=lead.bova===""||!lead.bova?"bez":lead.bova==="bez"?"s":"";$("bova").onchange()}
  else{const c=document.querySelector('[data-x="'+k+'"]');c.checked=!c.checked;c.onchange()}
  const q=x.getBoundingClientRect();if(x.classList.contains("on"))bubbles(6,q.left+q.width/2,q.top);
});
let pt="",ps="";
function pickSheet(t){pt=t;ps="";const w=document.createElement("div");w.id="pcs";sheet(TN[t],w,()=>{pt=""});pcs();
  w.onclick=e=>{const s=e.target.closest("[data-s]"),c=e.target.closest("[data-c]");
    if(s){ps=s.dataset.s;pcs();return}
    if(e.target.closest("[data-nb]")){const ty=pt;shut();$("pick").classList.add("show");$("fcl").textContent="Sakrij popis";const b=$("pick").querySelector('[data-need="'+ty+'"]');if(b){b.click();$("need-size")&&$("need-size").scrollIntoView({block:"center"})}return}
    if(!c)return;const id=c.dataset.c;
    if(sel.includes(id)){sel=sel.filter(v=>v!==id);renderPick();pcs();return}
    sel=sel.filter(v=>typ(v)!==pt||e.shiftKey);sel.push(id);shut();worn.delete(typ(id));renderPick();
    if(!R3){const g=fit.querySelector('g.z[data-z="'+typ(id)+'"]').getBoundingClientRect();bubbles(9,g.left+g.width/2,g.top+g.height/2)}}}
function pcs(){const w=$("pcs");if(!w)return;
  const a=items.filter(i=>i.type===pt&&(i.status==="in"||sel.includes(i.id))).sort(byCode),sz=[...new Set(a.map(i=>i.size).filter(Boolean))];
  const ORD=["XXS","XS","S","S/M","M","M/L","L","L/XL","XL","XXL"],o=v=>{const i=ORD.indexOf(v);return i<0?99:i};sz.sort((x,y)=>o(x)-o(y)||x.localeCompare(y,"hr",{numeric:true}));
  w.innerHTML=(sz.length>1?'<div class="szs">'+[""].concat(sz).map(s=>'<button type="button" data-s="'+esc(s)+'" class="'+(s===ps?"on":"")+'">'+(s?esc(s):"Sve")+'</button>').join("")+'</div>':"")+
   (a.length?'<div class="pcs">'+a.filter(i=>!ps||i.size===ps).map(i=>'<button type="button" data-c="'+esc(i.id)+'" class="'+(sel.includes(i.id)?"on":"")+'"><b>'+esc(i.id)+'</b>'+(i.size?"<span>vel. "+esc(i.size)+"</span>":"")+(det(i)?"<span>"+esc(det(i))+"</span>":"")+(i.rem||i.note?'<span class="sv">'+esc([i.rem,i.note].filter(Boolean).join(" · "))+"</span>":"")+(svcOpt(i)?'<span class="sv">'+esc(svcOpt(i).replace(/^ · /,""))+"</span>":"")+'</button>').join("")+'</div>':'<div class="mu">Nema slobodnih komada.</div>')+
   '<button type="button" class="b r" data-nb style="margin-top:12px">Nije bilo komada</button>'}

/* ---------- list s dna ---------- */
let shEnd=null,shBack=null;
function sheet(title,node,end){
  shut();const o=document.createElement("div");o.id="sheet";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",title);
  o.innerHTML='<div><div class="grab"></div><div class="shd"><h2>'+esc(title)+'</h2><button type="button" data-shx aria-label="Zatvori">✕</button></div></div>';
  o.firstChild.appendChild(node);o.addEventListener("click",e=>{if(e.target===o||e.target.closest("[data-shx]"))shut()});
  shEnd=end;shBack=document.activeElement;document.body.appendChild(o);document.documentElement.style.overflow="hidden";o.querySelector("[data-shx]").focus({preventScroll:true});
}
function shut(){const o=$("sheet");if(!o)return;const f=shEnd;shEnd=null;if(f)f();o.remove();document.documentElement.style.overflow="";if(shBack&&shBack.isConnected)shBack.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{if($("ask")||!$("sheet"))return;if(e.key==="Escape")shut();
  if(e.key==="Tab"){const f=[...$("sheet").querySelectorAll("button,input,select")].filter(x=>x.offsetParent&&!x.disabled),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
/* poruke se ne smiju izgubiti iza otvorenog lista */
const _say=say;say=function(t){if(t&&$("sheet")&&!/^Vraćeno/.test(t)){toast(t,"",/^(Označi|Upiši|Greška|Pričekaj|Odaberi)/.test(t));return}_say(t)};

/* ---------- povrat: ljudi u moru ---------- */
const sea=document.createElement("div");sea.id="sea2";$("rets").before(sea);$("rets").classList.add("away");let who="";
const hue=n=>{let h=0;for(const c of String(n).toLowerCase())h=(h*31+c.charCodeAt(0))%997;return 175+h%150};
const swim=n=>{const h=hue(n);return '<svg viewBox="0 0 172 78" aria-hidden="true"><path class="bm" d="M146 40 230 12V78Z" fill="#ff7a66" fill-opacity=".45"/>'+
 ["","b"].map((c,i)=>'<g class="leg '+c+'"><path d="M66 '+(36+i*7)+' 34 '+(38+i*9)+'" stroke="#0c1a26" stroke-width="10" stroke-linecap="round"/><path d="M36 '+(33+i*9)+' 3 '+(27+i*17)+' 7 '+(43+i*14)+' 35 '+(44+i*9)+'Z" fill="#ffb52e"/></g>').join("")+
 '<path d="M62 40C74 26 104 26 122 32 128 38 126 48 118 51 98 55 74 53 62 46Z" fill="hsl('+h+' 65% 42%)"/><rect x="66" y="16" width="50" height="16" rx="8" fill="#ffe27a"/><path d="M116 24H123" stroke="#dbe9f1" stroke-width="7"/>'+
 '<path d="M110 46C120 58 134 58 146 54" fill="none" stroke="#0c1a26" stroke-width="8" stroke-linecap="round"/><circle cx="147" cy="54" r="5" fill="#e9b892"/>'+
 '<circle cx="136" cy="32" r="14" fill="#0c1a26"/><path d="M137 23H150Q153 31 149 38H138Z" fill="#7fe4fb" stroke="#fff" stroke-width="1.5"/><path d="M121 26C126 46 134 46 142 42" stroke="#05090d" stroke-width="3" fill="none"/>'+
 '<g fill="none" stroke="#e4fbff" stroke-width="1.5"><circle cx="150" cy="8" r="4"/><circle cx="143" cy="-4" r="3"/><circle cx="155" cy="-10" r="2.2"/></g></svg>'};
const HUES=[205,168,268,338,14,42],hu=n=>HUES[hue(n)%HUES.length];
const plivac=n=>R3&&curTab==="ret"?'<canvas class="spr" aria-hidden="true" width="'+R3.SW.w+'" height="'+R3.SW.h+'" data-hu="'+hu(n)+'"></canvas>':swim(n);
/* plivači se crtaju svaki kadar iz gotovih sličica: samo oni koji su na ekranu */
let plivaju=0;
function pliva(now){plivaju=0;if(curTab!=="ret"||!R3)return;const L=[...sea.querySelectorAll("canvas.spr")];if(!L.length)return;plivaju=requestAnimationFrame(pliva);if(document.hidden||document.body.classList.contains("dive")||document.body.classList.contains("invmode"))return;
  L.forEach(c=>R3.strip(+c.dataset.hu));const posao=R3.stripWork(3),W=R3.SW,H=innerHeight;
  L.forEach((c,i)=>{const S=R3.strip(+c.dataset.hu);if(!S.done)return;const f=S.done<W.n||calm()?0:Math.floor(((now/1750+i*.37)%1)*W.n);if(c._f===f)return;
    if(c._f!=null){const q=c.getBoundingClientRect();if(q.bottom<0||q.top>H)return}
    c._f=f;const x=c._x||(c._x=c.getContext("2d"));x.clearRect(0,0,W.w,W.h);x.drawImage(S.c,(f%W.k)*W.w,Math.floor(f/W.k)*W.h,W.w,W.h,0,0,W.w,W.h)});
  if(calm()&&!posao){cancelAnimationFrame(plivaju);plivaju=0}}
const plivajte=()=>{if(!plivaju)plivaju=requestAnimationFrame(pliva)};
function drawSea(){
  const g={};entries().forEach(x=>(g[x.holder]=g[x.holder]||[]).push(x));const all=Object.keys(g);
  const L=all.filter(n=>!retQ||ns(n).includes(ns(retQ))).map(n=>({n,i:retInfo(g[n]),c:g[n].length}));
  const t0=new Date();t0.setHours(0,0,0,0);const z=x=>x.i.late?2:x.i.due&&x.i.due.getTime()<t0.getTime()+864e5?1:0;
  L.sort((a,b)=>z(a)-z(b)||a.i.late-b.i.late||(b.i.due?b.i.due.getTime():9e15)-(a.i.due?a.i.due.getTime():9e15)||a.n.localeCompare(b.n,"hr"));
  if(!L.length){sea.innerHTML='<div class="calm">'+(all.length?"Nema te osobe u moru.":"Svi su izronili.<small>Trenutno ništa nije posuđeno.</small>")+'</div>';return}
  let k=0;sea.innerHTML=[["Na vrijeme",""],["Rok je danas",""],["Kasne, tonu sve dublje","l"]].map(([t,c],zi)=>{const q=L.filter(x=>z(x)===zi);if(!q.length)return "";
    return '<div class="pl '+c+'"><div class="zona '+c+'">'+t+'</div>'+q.map(x=>{const f=k++%2;return '<button type="button" class="sw'+(f?" f":"")+(x.i.late?" late":"")+'" data-w="'+esc(x.n)+'" style="margin-left:'+(f?"calc(100% - 226px)":"10px")+';'+(q.length>1&&k>1&&!(q[0]===x)?"margin-top:-34px;":"")+'"><span class="in2" style="--t:'+(4+k%3)+'s;--o:-'+(k*1.7).toFixed(1)+'s">'+plivac(x.n)+'<b>'+esc(x.n)+'</b><small>'+x.c+' '+(x.c===1?"komad":"komada")+(x.i.late?' · <em>kasni '+x.i.late+' d</em>':x.i.due?' · do '+x.i.due.toLocaleDateString("hr",{day:"numeric",month:"numeric"}):"")+(x.i.unpaid?'<br><strong>neplaćeno '+fm(x.i.unpaid)+'</strong>':"")+'</small></span></button>'}).join("")+'</div>'}).join("");plivajte();
}
const only=()=>{if(who)$("rets").querySelectorAll(".card").forEach(c=>{const h=c.querySelector("[data-rtg]");if(h)c.style.display=h.dataset.rtg===who?"":"none"})};
const _rr=renderRets;renderRets=function(){_rr();drawSea();if(who&&!busy&&!entries().some(x=>x.holder===who))shut();only()};
sea.onclick=e=>{const b=e.target.closest("[data-w]");if(!b)return;who=b.dataset.w;const n=who,r=$("rets"),back=document.createComment("");retOpen[n]=true;r.replaceWith(back);r.classList.remove("away");
  sheet(n,r,()=>{who="";delete retOpen[n];r.classList.add("away");back.replaceWith(r);_rr()});_rr();only()};
$("retq").addEventListener("input",drawSea);
$("late").onclick=()=>{const l=sea.querySelector(".late");if(l)slowScroll(Math.max(0,scrollY+l.getBoundingClientRect().top-innerHeight*.35),700)};
const _ov=renderOv;let tab="";renderOv=function(){_ov();if(tab!==curTab){tab=curTab;document.body.dataset.tab=tab;if(tab==="ret")drawSea()}};

/* ---------- prizori: zaron nakon izdavanja, izron nakon povrata ---------- */
let kit=null,tmr=[],prvi=true;
$("save").addEventListener("click",()=>{kit=fitState()},true);
function scene(up,st,title,sub){
  if(calm()||!R3){toast(title,sub);if(!up)window.scrollTo(0,0);return}
  end();shut();const o=document.createElement("div");o.id="scena";o.setAttribute("role","status");
  o.innerHTML='<div class="who"></div><div class="flash"></div><div class="dub"><span>0</span> <small>m</small></div><div class="kraj"><b>'+esc(title)+'</b>'+esc(sub)+'</div>';
  document.body.appendChild(o);document.body.classList.add("dive");o.onclick=end;
  const T=up?(prvi?2900:2100):prvi?6000:4600,t0=performance.now(),num=o.querySelector(".dub span");prvi=false; // prvi put cijeli prizor, dalje kraći
  R3.dive(o.querySelector(".who"),st,up,T).then(()=>{if(o.isConnected)end()});
  if(up)o.querySelector(".flash").animate([{opacity:0},{opacity:0,offset:.62},{opacity:.6,offset:.74},{opacity:0}],{duration:T});
  o.querySelector(".kraj").animate([{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],{duration:420,delay:up?T*.22:300,fill:"both",easing:"cubic-bezier(.2,1,.3,1)"});
  tmr=[setTimeout(()=>bubbles(up?34:14),up?T*.1:T*.56),setTimeout(()=>bubbles(up?16:8),up?T*.45:T*.75),setTimeout(end,T+1500)];
  try{if(navigator.vibrate)navigator.vibrate(up?40:[30,60,60])}catch(e){}
  const f=now=>{if(!o.isConnected)return;const k=Math.min(1,Math.max(0,(now-t0-(up?0:T*.38))/(T*(up?.82:.62)))),e=up?1-Math.pow(1-k,1.8):Math.pow(k,1.25),m=up?1-e:e*.6;forced=m*.92;num.textContent=(m*30>.5?"−":"")+Math.round(m*30);requestAnimationFrame(f)};requestAnimationFrame(f);
}
function end(){const o=$("scena");tmr.forEach(clearTimeout);tmr=[];if(!o)return;if(R3)R3.stop();o.remove();dep=forced==null?dep:forced;forced=null;document.body.classList.remove("dive");window.scrollTo(0,0);want=0}
const kom=n=>n+" "+(n%10===1&&n%100!==11?"komad":"komada");
const _so=saveOk;saveOk=function(name,n,ld,price){if(calm()){_so(name,n,ld,price);toast("Spremljeno: "+name,"");return}scene(false,kit||{},name+" zaranja",[n?kom(n):"",ld?"olovo i ostalo":"",price?"naplatiti "+fm(price):""].filter(Boolean).join(" · "))};
drawFit();drawSea();
window.moreUp=(name,n,tot,dmg)=>scene(true,R3?R3.FULL:{},name+" izranja",[n+" "+(n===1?"stavka vraćena":"stavki vraćeno"),tot>0?"naplatiti "+fm(tot):"",dmg?"šteta zapisana":""].filter(Boolean).join(" · "));
document.body.dataset.tab=curTab;
if(cBroken)fit.classList.add("crtez");else import("./ronilac.js").catch(()=>new Promise((ok,no)=>{ // testna verzija u zatvorenom okviru: isti kod kao obična skripta
  const x=document.createElement("script");x.src="ronilac-paket.js";x.onload=()=>window.RONILAC?ok(window.RONILAC):no(new Error("paket"));x.onerror=()=>no(new Error("paket"));document.head.appendChild(x)})).then(m=>{R3=m;m.mount($("r3"),z=>pickSheet(z));fit.classList.add("r3d");m.set(fitState());drawFit();if(curTab==="ret")drawSea()}).catch(e=>{console.warn("3D",e);fit.classList.add("crtez")});
})();
