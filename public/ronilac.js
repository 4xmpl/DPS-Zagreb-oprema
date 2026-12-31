/* 3D ronilac: isti model oblači se u Izdavanju, zaranja nakon spremanja i pliva u Povratu. */
import * as T from "./three.module.min.js";
import {dijelovi,podaci} from "./ronilac-model.js";
const bin=Uint8Array.from(atob(podaci),c=>c.charCodeAt(0)).buffer;
const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:false});
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06;r.setClearColor(0,0);
const cv=r.domElement;cv.className="r3";cv.setAttribute("aria-hidden","true");
const sc=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.1,60),root=new T.Group(),fig=new T.Group();root.add(fig);sc.add(root);fig.position.y=-.60;
/* svjetlo: odraz mora i neba u materijalima */
{const e=new T.Scene(),g=new T.Mesh(new T.SphereGeometry(10,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.02,.09,.17),vec3(.10,.42,.60),smoothstep(-.7,.35,y));c=mix(c,vec3(.75,1.25,1.4),smoothstep(.35,1.,y));gl_FragColor=vec4(c,1.);}"}));e.add(g);
 const pl=(w,h,x,y,z,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k*1.04,k*1.08),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 pl(4,5,-6,4,5,7);pl(1.6,7,7,1.5,2.5,6);pl(6,2.5,0,8,0,10);pl(1.2,6,-6,0,-5,5);
 const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(e,.025).texture;pm.dispose()}
const key=new T.DirectionalLight("#f2fcff",2.3);key.position.set(-1.6,4,3.2);sc.add(key);
const rim=new T.DirectionalLight("#59d8ff",3.2);rim.position.set(2.2,2.2,-3.4);sc.add(rim);const rm2=new T.DirectionalLight("#3aa8ff",1.6);rm2.position.set(-3,.6,-2.6);sc.add(rm2);
const v=(x,y,z)=>new T.Vector3(x,y,z);
/* zajedničko svim materijalima: zamah nogama, odsjaj valova, napuhivanje pri oblačenju */
const G={uF:{value:0},uA:{value:0},uN:{value:0},uS:{value:99},uP:{value:0},uT:{value:0},uK:{value:.25},uC:{value:1},uB:{value:new T.Color("#0866a6")}};
/* boje krojeva računaju se po položaju na tijelu, pa su rubovi uvijek oštri */
const KROJ={odijelo:`float ax=abs(vP.x);float bk=step(vP.z,0.);
 float side=smoothstep(.0015,-.0015,abs(vP.z+.006)-.030-.012*sin(vP.y*7.))*step(.10,ax)*step(vP.y,1.33);
 float leg=smoothstep(.0015,-.0015,abs(vP.z+.016)-.015)*step(vP.y,.95)*step(.105,ax);
 float ln=(vP.x>0.?1.:-1.);float arm=smoothstep(.0015,-.0015,abs(vP.z-.02+.10*(vP.y-1.1))-.0135)*step(.215,ax);
 float y1=1.352+.16*ax*ax*6.;float yoke=smoothstep(-.0012,.0012,vP.y-y1)*step(ax,.235);
 vec3 c=vec3(.0085,.011,.015);c=mix(c,vec3(.022,.029,.038),yoke);c=mix(c,uB,max(max(side*step(.98,vP.y),leg),arm)*(1.-yoke));
 float kn=length(vec2((ax-.112)/.050,(vP.y-.50)/.088));c=mix(c,vec3(.03,.038,.048)+.02*step(.5,fract(vP.y*95.)),smoothstep(1.02,.99,kn)*step(0.,vP.z));
 float seam=smoothstep(.0022,.0008,abs(vP.y-y1))*step(ax,.235)+smoothstep(.04,.015,abs(kn-1.))*step(0.,vP.z);c=mix(c,vec3(.10,.14,.18),clamp(seam,0.,1.)*.8);
 float zp=smoothstep(.0062,.0052,ax)*step(0.,vP.z)*step(.99,vP.y);c=mix(c,vec3(.30,.36,.42)*(.55+.45*step(.5,fract(vP.y*150.))),zp);c=mix(c,uB,smoothstep(1.507,1.509,vP.y));
 diffuseColor.rgb=c;`,cizme:`diffuseColor.rgb=mix(vec3(.010,.013,.017),uB,smoothstep(.2045,.2060,vP.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.3,.35),smoothstep(.0032,.002,abs(abs(vP.x)-.128))*step(0.,vP.z)*step(vP.y,.2)*step(.05,vP.y));`,
 rukavice:`diffuseColor.rgb=mix(vec3(.010,.013,.017),uB,smoothstep(.9045,.906,vP.y));`,kapuljaca:`diffuseColor.rgb=mix(vec3(.010,.013,.017),uB,smoothstep(.0135,.0125,abs(vP.x))*step(vP.z,.03)*step(1.6,vP.y));`,
 prsluk:`float ax=abs(vP.x);float w=max(smoothstep(.1135,.1150,ax)*step(-.05,vP.z)*step(vP.y,1.30),step(0.,vP.z)*smoothstep(1.269,1.271,vP.y)*smoothstep(.1035,.105,ax));diffuseColor.rgb=mix(vec3(.013,.017,.022),uB*.9,w);diffuseColor.rgb*=.86+.14*step(.5,fract((vP.x+vP.y)*260.))*step(.5,fract((vP.x-vP.y)*260.));`,
 peraje:`vec3 q=vec3(abs(vP.x),vP.y,vP.z)-vec3(.150,-.075,.045);vec3 u=vec3(.0812,-.9685,.2343);vec3 v=normalize(cross(u,vec3(0.,0.,1.)));if(v.x<0.)v=-v;float a=dot(q,u),b=abs(dot(q,v));float W=.050+.058*pow(clamp((a+.02)/.40,0.,1.),.8);
  float dk=max(smoothstep(.034,.032,a),smoothstep(W-.0085,W-.0070,b));vec3 y=mix(vec3(1.,.56,.012),vec3(1.,.30,.004),clamp((a-.1)/.4,0.,1.));diffuseColor.rgb=mix(y,vec3(.010,.013,.017),dk);`,
 tijelo:`if(uH.x>.5&&vP.y<1.505&&vP.y>.16&&!(abs(vP.x)>.30&&vP.y<.925))discard;if(uH.y>.5&&vP.y<.20)discard;if(uH.z>.5&&abs(vP.x)>.30&&vP.y<.93)discard;diffuseColor.rgb=vec3(.125,.20,.26);`};
/* lijeva ruka se diže do inflatora: rame pa lakat, isti račun u sjenčalu i ovdje (za crijevo) */
const RUKA=`uniform float uA;
vec3 okz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}
vec3 oky(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}
void ruka(inout vec3 p,inout vec3 n){if(uA<=0.||p.x<.10||p.y>1.56)return;vec3 S=vec3(.178,1.405,-.012),L=vec3(.285,1.135,-.030);
 float t=dot(p-S,normalize(L-S))/.291,m=max(smoothstep(-.095,-.055,p.x-.178-(1.405-p.y)*.396),smoothstep(.235,.262,p.x)),u=smoothstep(-.12,.42,t)*m*uA,e=smoothstep(.62,1.42,t)*m*uA;
 p=L+oky(okz(p-L,e*2.27),0.);n=okz(n,e*2.27);p=S+oky(okz(p-S,u*1.36),-u*.38);n=oky(okz(n,u*1.36),-u*.38);}
`;
const rukaJS=(p,A)=>{const S=v(.178,1.405,-.012),L=v(.285,1.135,-.03),Z=v(0,0,1);p=p.clone().sub(L).applyAxisAngle(Z,A*2.27).add(L);return p.sub(S).applyAxisAngle(Z,A*1.36).applyAxisAngle(v(0,1,0),-A*.38).add(S)};
const HD={uH:{value:new T.Vector3()}};
function patch(m,own){m.onBeforeCompile=s=>{Object.assign(s.uniforms,HD);Object.assign(s.uniforms,G,own);
 s.vertexShader=RUKA+"uniform float uT,uF,uN,uK,uI;varying vec3 vW,vP;varying float vUp;\n"+s.vertexShader.replace("#include <beginnormal_vertex>","#include <beginnormal_vertex>\n"+(own.kroj&&/tijelo|odijelo|rukavice/.test(own.kroj)?"{vec3 rp=position;ruka(rp,objectNormal);}":"")).replace("#include <begin_vertex>",`#include <begin_vertex>
 vP=position;transformed+=objectNormal*uI*.10;{float h=max(0.,.92-MY),sd=MX>0.?1.:-1.;float a=sin(uF-h*1.5+(sd>0.?0.:3.1416));transformed.z+=a*uK*pow(h,1.45)*.33;float q=smoothstep(1.35,.8,MY)*smoothstep(.17,.32,abs(MX));transformed.z+=sin(uT*.9+sd)*.018*q;transformed.y+=sin(uT*1.1)*.004*q;}${own.kroj==="prsluk"?"transformed+=objectNormal*uN*.024*smoothstep(.10,.16,abs(position.x));":""}${own.kroj&&/tijelo|odijelo|rukavice/.test(own.kroj)?"{vec3 rn=vec3(0.);ruka(transformed,rn);}":""}`.replaceAll("MY",own.off?"(position.y+"+own.off.y.toFixed(3)+")":"position.y").replaceAll("MX",own.off?"(position.x+"+own.off.x.toFixed(3)+")":"position.x"))
  .replace("#include <project_vertex>","#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;vUp=normalize((modelMatrix*vec4(objectNormal,0.)).xyz).y;");
 s.fragmentShader="uniform float uT,uI,uC,uS,uP;uniform vec3 uB,uH;varying vec3 vW,vP;varying float vUp;\n"+s.fragmentShader
  .replace("#include <color_fragment>",`#include <color_fragment>
  #ifdef USE_COLOR_ALPHA
  {${KROJ[own.kroj]||""}}
  #endif`)
  .replace("#include <roughnessmap_fragment>","#ifdef USE_COLOR_ALPHA\n float roughnessFactor=roughness*vColor.a;\n#else\n float roughnessFactor=roughness;\n#endif")
  .replace("#include <opaque_fragment>",`{vec2 q=vW.xz*5.+vec2(vW.y*1.3,vW.y*.8);float c=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.7+uT*.9+f),cos(q.x*1.5-uT*.7+f*2.));c+=abs(sin(q.x+q.y*.6));}c=pow(1.-c/3.,3.)*3.2;outgoingLight+=vec3(.55,.95,1.)*c*uC*(.10+.9*smoothstep(-.1,.9,vUp))*.34;
   float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=vec3(.12,.55,.75)*fr*.20;outgoingLight+=vec3(.45,.95,1.)*uI*1.6;
   if(uS<50.){float d=vW.y-uS-(.020*sin(vW.x*4.2+uP*2.1)+.011*sin(vW.x*9.-uP*3.1));outgoingLight=mix(outgoingLight,outgoingLight*vec3(.42,.78,.92)+vec3(0.,.016,.028),smoothstep(.004,-.004,d));outgoingLight+=vec3(.6,.72,.75)*smoothstep(.012,.002,abs(d));}}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>"r"+(own.kroj||"")+(own.off?own.off.x+"_"+own.off.y:"");return m}
const M=(o,off,kroj)=>{const u={uI:{value:0}};if(off)u.off=off;if(kroj)u.kroj=kroj;const m=patch(new T.MeshPhysicalMaterial(o),u);m.userData.u=u;return m};
const sets={};const add=(k,...a)=>{(sets[k]=sets[k]||{g:new T.Group(),m:[]}).g.add(...a);a.forEach(x=>x.traverse(y=>{if(y.material&&y.material.userData.u)sets[k].m.push(y.material.userData.u.uI)}));return a[0]};
function part(n,o){const [p,nn,c,t,v,i]=dijelovi[n],g=new T.BufferGeometry(),pos=new Float32Array(v*3),q=new Int16Array(bin,p,v*3);for(let k=0;k<v*3;k++)pos[k]=q[k]/16000;
 g.setAttribute("position",new T.BufferAttribute(pos,3));const nb=new Int8Array(bin,nn,v*4),nf=new Float32Array(v*3);for(let k=0;k<v;k++)for(let j=0;j<3;j++)nf[k*3+j]=nb[k*4+j]/127;g.setAttribute("normal",new T.BufferAttribute(nf,3));
 const cb=new Uint8Array(bin,c,v*4),cf=new Float32Array(v*4),K=new T.Color();for(let k=0;k<v;k++){K.setRGB(cb[k*4]/255,cb[k*4+1]/255,cb[k*4+2]/255,T.SRGBColorSpace);cf.set([K.r,K.g,K.b,cb[k*4+3]/255],k*4)}g.setAttribute("color",new T.BufferAttribute(cf,4));
 g.setIndex(new T.BufferAttribute(new Uint16Array(bin,t,i),1));return new T.Mesh(g,M(Object.assign({vertexColors:true,roughness:1},o),0,n))}
const body=part("tijelo",{roughness:1.0});fig.add(body);
add("ODI",part("odijelo",{sheen:.22,sheenRoughness:.45,sheenColor:"#5b86a5"}),part("kapuljaca",{sheen:.22,sheenRoughness:.45,sheenColor:"#5b86a5"}));add("CIZ",part("cizme",{}));add("gloves",part("rukavice",{}));
add("PER",part("peraje",{clearcoat:.35,clearcoatRoughness:.3}));add("BCD",part("prsluk",{sheen:.2,sheenColor:"#5b86a5"}),part("dzepovi",{}),part("trake",{}),part("kopce",{clearcoat:.6}),part("ploca",{}));
add("MAS",part("maska",{clearcoat:.5}),part("remen",{}));{const g=part("staklo",{});g.material.dispose();g.geometry.deleteAttribute("color");g.material=M({color:"#6fd0ee",roughness:.03,metalness:.75,transparent:true,opacity:.62,envMapIntensity:1.7});g.renderOrder=3;add("MAS",g)}
add("olovo",part("olovo",{}));
/* tvrdi dijelovi */
const blk={color:"#11161b",roughness:.45},chr={color:"#e6eef2",metalness:1,roughness:.16},yel={color:"#ffc21a",roughness:.35,clearcoat:.6};
const at=(geo,o,x,y,z,rx=0,ry=0,rz=0)=>{geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);return new T.Mesh(geo,M(o))};
const hose=(pts,rad,o,rib)=>{const n=rib?150:70,g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),n,rad,rib?10:9);if(rib){const p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<p.count;i++){const s=Math.floor(i/11),k=Math.sin(s*1.55)*rad*.17;p.setXYZ(i,p.getX(i)+nn.getX(i)*k,p.getY(i)+nn.getY(i)*k,p.getZ(i)+nn.getZ(i)*k)}g.computeVertexNormals()}return new T.Mesh(g,M(o))};
const cyl=(a,b,h,s=32)=>new T.CylinderGeometry(a,b,h,s),H=Math.PI/2;
const stage=(k,x,y,z,o,ry=0,s=1)=>{const L=[at(cyl(.030*s,.033*s,.024*s),o,0,0,0,H),at(new T.SphereGeometry(.0275*s,32,16,0,7,0,H).scale(1,.42,1),{color:"#1b242c",roughness:.3,clearcoat:1},0,0,.011*s,H),at(new T.TorusGeometry(.0275*s,.0028*s,10,40),chr,0,0,.012*s),at(new T.TorusGeometry(.0125*s,.0018*s,8,30),{color:"#0aa0dc",roughness:.3,emissive:"#0a86c4",emissiveIntensity:.5},0,0,.0215*s),at(new T.CapsuleGeometry(.0105*s,.046*s,6,14),blk,0,-.030*s,-.002,0,0,H),at(cyl(.009*s,.009*s,.022*s,16),chr,.036*s,0,-.003,0,0,H)];
 L.forEach(m=>{m.geometry.rotateY(ry);m.geometry.translate(x,y,z)});add(k,...L)};
stage("RE",0,1.600,.128,{color:"#151b21",roughness:.35,clearcoat:.6});stage("RE",.108,1.222,.188,yel,.35,1.0);
add("RE",hose([[.045,1.600,.124],[.10,1.592,.105],[.152,1.545,.03],[.135,1.52,-.09],[.05,1.505,-.20],[.02,1.505,-.245]],.0062,blk),hose([[.02,1.49,-.255],[.13,1.42,-.225],[.205,1.27,-.13],[.222,1.13,.01],[.19,1.10,.12],[.150,1.17,.178],[.142,1.216,.176]],.0062,yel),hose([[-.02,1.49,-.255],[-.13,1.40,-.225],[-.205,1.22,-.12],[-.222,1.04,.0],[-.205,.955,.09],[-.178,.93,.135]],.0055,blk),
 at(cyl(.027,.027,.052),chr,0,1.505,-.262,H),at(cyl(.034,.034,.018),{color:"#0f1418",roughness:.3},0,1.505,-.296,H),
 at(cyl(.036,.038,.022,40),{color:"#0f1418",roughness:.35,clearcoat:.5},-.168,.905,.158,H,-.45),at(cyl(.031,.031,.004,40),{color:"#eef8f6",roughness:.2,emissive:"#8fe0c8",emissiveIntensity:.25},-.1735,.905,.1695,H,-.45),at(new T.BoxGeometry(.0028,.022,.002),{color:"#e2301c"},-.1755,.912,.1725,0,-.45,.5));
add("BCD",hose([[-.085,1.478,.02],[-.108,1.462,.085],[-.126,1.39,.142],[-.128,1.29,.168],[-.122,1.205,.184]],.0125,{color:"#12171c",roughness:.5},1),at(new T.CapsuleGeometry(.015,.040,8,20),{color:"#1a2229",roughness:.35,clearcoat:.5},-.121,1.172,.188),at(cyl(.0085,.0085,.012,20),{color:"#ff3b21",roughness:.35},-.121,1.186,.205,H),at(cyl(.007,.007,.012,20),{color:"#c9d4db",roughness:.3},-.121,1.164,.205,H),
 ...[-1,1].flatMap(s=>[at(new T.TorusGeometry(.0135,.0024,10,28),chr,s*.088,1.322,.166,-.25),at(new T.TorusGeometry(.0135,.0024,10,28),chr,s*.150,1.135,.150,0,s*.8)]));
{const pr=[[0,.905],[.055,.905],[.083,.925],[.0868,.95],[.0868,1.40],[.078,1.445],[.050,1.478],[.026,1.492],[.024,1.51],[0,1.51]].map(p=>new T.Vector2(...p));const L=new T.LatheGeometry(pr,56);L.translate(0,0,-.246);add("boca",new T.Mesh(L,M({color:"#ffcf2b",roughness:.28,clearcoat:.9,clearcoatRoughness:.12})),at(cyl(.0885,.0885,.055,48),blk,0,.932,-.246),at(cyl(.0874,.0874,.05,48,1,true),{color:"#0c6aa8",roughness:.4},0,1.30,-.246),at(cyl(.021,.021,.05),chr,0,1.522,-.246),at(cyl(.012,.012,.07),chr,.03,1.53,-.246,0,0,H),at(cyl(.022,.022,.028,10),blk,.075,1.53,-.246,0,0,H))}
{const L=[at(cyl(.021,.019,.105),{color:"#1d2830",roughness:.3,metalness:.5},.352,.80,.085),at(cyl(.032,.024,.038),{color:"#ffc21a",roughness:.35},.352,.735,.085),at(cyl(.027,.027,.004),{color:"#fff",emissive:"#fff6cf",emissiveIntensity:3},.352,.7145,.085)];add("lam",...L);
 const c=new T.Mesh(new T.ConeGeometry(.24,.95,40,1,true).translate(.352,.24,.085),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:"varying float a;varying vec3 n,e;void main(){a=(position.y+.235)/.95;vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}",fragmentShader:"varying float a;varying vec3 n,e;void main(){float k=pow(abs(dot(n,e)),1.6)*a*a*.55;gl_FragColor=vec4(vec3(1.,.96,.75)*k,k);}"}));c.renderOrder=5;add("lam",c)}
add("kom",at(cyl(.030,.030,.013,36),{color:"#11171c",roughness:.4},-.368,.915,.040,0,0,1.35),at(cyl(.025,.025,.003,36),{color:"#f3fbff",roughness:.15,clearcoat:1},-.3755,.9165,.040,0,0,1.35),at(new T.BoxGeometry(.003,.006,.036),{color:"#ff3b21"},-.378,.917,.040,0,0,-.22),at(new T.TorusGeometry(.0375,.0075,8,36).scale(1,1,1.7),blk,-.3385,.912,.030,H,0,-.24));
{const g=new T.CapsuleGeometry(.052,.32,10,30);add("bova",new T.Mesh(g.translate(.60,1.42,-.05),M({color:"#ff5a14",roughness:.45,clearcoat:.3})),at(cyl(.0535,.0535,.05,30,1,true),{color:"#fff",roughness:.4},.60,1.50,-.05),hose([[.60,1.21,-.05],[.585,1.0,-.03],[.53,.8,.02],[.46,.66,.05]],.0022,{color:"#fff"}));
 add("reel",at(new T.TorusGeometry(.036,.011,12,34),{color:"#ffc21a",roughness:.4},.455,.625,.055,0,.5),at(cyl(.024,.024,.026),{color:"#eef4f7",roughness:.7},.455,.625,.055,H,.5))}
{const pr=[[.012,1.28],[.055,1.33],[.105,1.42],[.118,1.50],[.100,1.575],[.055,1.622],[0,1.635]].map(p=>new T.Vector2(...p));add("pad",new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(40),40).translate(-.60,0,-.05),M({color:"#e5261b",roughness:.42,side:T.DoubleSide,clearcoat:.25})),at(cyl(.1195,.1195,.028,40,1,true),{color:"#fff",roughness:.4,side:T.DoubleSide},-.60,1.497,-.05),...[-1,0,1].map(s=>hose([[-.60+s*.03,1.31,-.05],[-.60,1.12,-.05]],.002,{color:"#fff"})),at(new T.TorusGeometry(.014,.003,8,20),chr,-.60,1.107,-.05))}
{const pr=[[0,.10],[.075,.115],[.115,.19],[.12,.33],[.095,.46],[.035,.53]].map(p=>new T.Vector2(...p)),pts=new T.SplineCurve(pr).getPoints(14),g=new T.LatheGeometry(pts,22).translate(-.58,0,.02);add("vre",new T.Mesh(g,M({color:"#0e8f72",roughness:.6,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false})));
 const w=new T.LineSegments(new T.WireframeGeometry(g),new T.LineBasicMaterial({color:"#9ff5dc",transparent:true,opacity:.6}));add("vre",w,hose([[-.58,.53,.02],[-.565,.60,.03],[-.54,.55,.025],[-.58,.53,.02]],.004,{color:"#ffc21a"}))}
/* gore su dijelovi crtani iz pogleda promatrača; ronilac gleda prema +z pa mu je desna strana -x:
   regulator i oktopus idu preko desnog ramena, manometar i inflator su lijevo, ručica ventila desno */
for(const k of ["RE","BCD","boca"])sets[k].g.traverse(m=>{const g=m.geometry;if(!g||!g.index||(k==="BCD"&&g.attributes.color))return;g.scale(-1,1,1);const i=g.index.array;for(let j=0;j<i.length;j+=3){const t=i[j];i[j]=i[j+1];i[j+1]=t}g.index.needsUpdate=true});
/* mjehurići iz regulatora */
const bb=[];{const g=new T.SphereGeometry(1,14,10),m=new T.MeshPhysicalMaterial({color:"#dff8ff",transparent:true,opacity:.42,roughness:.02,metalness:.5,depthWrite:false});for(let i=0;i<14;i++){const b=new T.Mesh(g,m);b.visible=false;b.userData={o:i/14,x:Math.sin(i*7.3),z:Math.cos(i*3.1)};fig.add(b);bb.push(b)}}
/* inflator na svom zglobu + mjehurići zraka koji izlaze iz njega */
const INF=new T.Group(),IA=v(.085,1.478,.02),IK=v(.121,1.172,.188);{const L=sets.BCD.g.children.slice(5,9);L.forEach(m=>{m.geometry.translate(-IA.x,-IA.y,-IA.z);INF.add(m)});INF.position.copy(IA);sets.BCD.g.add(INF)}
function digni(A){G.uA.value=A;const q=v(.345,.80,.065),a=IK.clone().sub(IA),b=rukaJS(q,A).sub(IA),e=Math.min(1,Math.max(0,A/.75)),k=e*e*(3-2*e);INF.quaternion.identity().slerp(new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize()),k);INF.scale.setScalar(1+(b.length()/a.length()-1)*k);
 /* lampa je u istoj ruci, pa ide s njom */
 const g=sets.lam.g;g.quaternion.setFromAxisAngle(v(0,1,0),-A*.38).multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),A*3.63));g.position.copy(rukaJS(v(0,0,0),A))}
const zr=[];for(let i=0;i<46;i++){const b=new T.Mesh(bb[0].geometry,bb[0].material);b.visible=false;sc.add(b);zr.push(b)}
/* razina mora u kadru (za pozadinu): s = visina površine, H = visina kadra, 0 = nema površine */
const KAD={s:0,H:0,t:0};
Object.values(sets).forEach(s=>{s.g.visible=false;s.k=0;s.on=false;fig.add(s.g)});
/* stanje i kadar */
let host=null,ry=.0,vy=0,drag=null,idle=0,spinT=null,run=false,last=0,act=null,held=null,wait=null,vis=true,touched=false;
const calm=matchMedia("(prefers-reduced-motion:reduce)");
function frame(w,h){cam.aspect=w/h;const need=Math.max(2.60,1.60/cam.aspect);cam.position.set(0,.02,need/2/Math.tan(cam.fov*Math.PI/360));cam.lookAt(0,.0,0);cam.updateProjectionMatrix()}
function size(){if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);frame(w,h);if(calm.matches)once()}
const ro=new ResizeObserver(size);
function apply(st,now){let i=0;for(const k in sets){const s=sets[k],on=!!st[k];if(on&&!s.on){s.on=true;s.g.visible=true;s.t0=now?-1e9:performance.now()+(i++)*130}else if(!on&&s.on){s.on=false;s.g.visible=false}}
 HD.uH.value.set(+!!st.ODI,+!!st.CIZ,+!!st.gloves);if(calm.matches)once()}
function set(st){if(act){wait=st;return}held=st;apply(st)}
let ps=0;
function step(now){G.uF.value=(G.uF.value+Math.min(.05,Math.max(0,(now-ps)/1000))*(1.4+G.uK.value*5))%(2*Math.PI);ps=now;G.uT.value=(now/1000)%2000;for(const k in sets){const s=sets[k];if(!s.on)continue;const a=Math.min(1,Math.max(0,(now-s.t0)/620)),e=a<=0?0:1-Math.pow(1-a,3);s.g.visible=a>0;s.m.forEach(u=>u.value=1-e)}
 bb.forEach(b=>{const d=b.userData,q=(now/2600+d.o*.42)%1,a=q/.62;b.visible=sets.RE.on&&a<1&&sets.RE.g.visible;if(b.visible){b.position.set(d.x*(.03+.09*a),1.575+a*.62,.15+d.z*.04+a*.05);b.scale.setScalar((.004+.013*a)*(.6+.4*Math.abs(d.z))*Math.min(1,(1-a)*5))}})}
function once(){step(performance.now()+5000);r.render(sc,cam)}
function loop(now){if(!run)return;requestAnimationFrame(loop);if(document.hidden||(!vis&&!act)||now-last<15)return;const dt=Math.min(.05,(now-last)/1000);last=now;step(now);
 if(act){act(now);r.render(sc,cam);return}
 if(spinT){const k=Math.min(1,(now-spinT.t)/spinT.d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ry=spinT.a+(spinT.b-spinT.a)*e;if(k>=1){ry=spinT.end;spinT=null}}
 else if(!drag){if(Math.abs(vy)>.02){ry+=vy*dt;vy*=Math.pow(.05,dt)}else if(now-idle>2600){const t=Math.round(ry/(2*Math.PI))*2*Math.PI+Math.sin(now/2300)*.34;ry+=(t-ry)*Math.min(1,dt*1.6)}}
 root.rotation.set(Math.sin(now/3100)*.025,ry,Math.sin(now/2700)*.018);root.position.y=Math.sin(now/1700)*.018;G.uK.value+=(.16-G.uK.value)*.05;r.render(sc,cam)}
function go(){if(calm.matches){once();return}if(!run){run=true;last=0;requestAnimationFrame(loop)}}
const zona=(x,y)=>y>1.625?"MAS":y>1.555?"RE":y>.955&&Math.abs(x)<.2?"BCD":y>.24?"ODI":y>-.02?"CIZ":"PER";
const ray=new T.Raycaster();
function mount(el,tap){host=el;el.prepend(cv);ro.observe(el);size();new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(el);
 let sx=0,sy=0,mv=0,lt=0;cv.addEventListener("pointerdown",e=>{if(act)return;drag=e.pointerId;sx=e.clientX;sy=e.clientY;mv=0;vy=0;spinT=null;lt=performance.now()});
 addEventListener("pointermove",e=>{if(drag!==e.pointerId)return;const d=e.clientX-sx;if(!mv&&Math.abs(d)<6)return;if(!mv){try{cv.setPointerCapture(e.pointerId)}catch(x){}}mv+=Math.abs(d);sx=e.clientX;const n=performance.now();ry+=d*.0105;vy=vy*.6+.4*d*.0105/Math.max(.008,(n-lt)/1000);lt=n;idle=n;if(calm.matches){root.rotation.y=ry;once()}});
 const up=e=>{if(drag!==e.pointerId)return;drag=null;idle=performance.now();vy=Math.max(-9,Math.min(9,vy));if(mv<6&&e.type==="pointerup"&&Math.abs(e.clientY-sy)<8){const q=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-q.left)/q.width*2-1,y:1-(e.clientY-q.top)/q.height*2},cam);fig.updateWorldMatrix(true,true);
   let h=ray.intersectObject(body)[0];if(h){const p=fig.worldToLocal(h.point.clone());tap(zona(p.x,p.y));return}
   const o=ray.ray.origin,d=ray.ray.direction,t=-o.z/d.z,p=fig.worldToLocal(o.clone().addScaledVector(d,t));if(p.y<0&&Math.abs(p.x)<.42)tap("PER");else if(Math.abs(p.x)<.27&&p.y>.9&&p.y<1.5)tap("BCD")}};
 addEventListener("pointerup",up);addEventListener("pointercancel",up);go()}
function spin(n=1){if(calm.matches||act)return;const b=Math.round(ry/(2*Math.PI))*2*Math.PI;spinT={a:ry,b:b+n*2*Math.PI,end:b,t:performance.now()+150,d:1700};vy=0}
/* prizor: up=false s površine (ispuše jacket i potone uspravno), up=true prema površini */
function dive(el,st,up,dur){return new Promise(ok=>{
 const old=host;apply(st,true);el.prepend(cv);const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;const z=3.0/2/Math.tan(cam.fov*Math.PI/360)*Math.max(1,.62/cam.aspect);cam.position.set(0,0,z);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
 const H3=2*z*Math.tan(cam.fov*Math.PI/360),tv=v(0,0,0),t0=performance.now(),E=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};let fin=false;
 act=now=>{const k=Math.min(1,(now-t0)/dur);
  if(up){G.uK.value=.34;root.rotation.set(-.55+.45*E(.55,1,k),-.9+.9*E(.2,.9,k),0,"YXZ");root.position.set(.25-.25*E(0,.7,k),-2.6+2.55*(1-Math.pow(1-Math.min(1,k/.8),2.2)),-3.2+3.2*E(0,.8,k))}
  else{const u=Math.max(0,(k-.36)/.64),Z=6.2*Math.pow(u,1.9),S=.50+Z,mir=1-E(.32,.5,k),wt=(now-t0)/1000;
   G.uK.value=.10;G.uN.value=1-E(.24,.46,k);digni(st.BCD?E(.05,.20,k)*(1-E(.62,.80,k)):0);
   root.rotation.set(-.07*mir+.05*(1-mir)+Math.sin(now/900)*.02,.42-.75*E(.2,1,k),Math.sin(now/1100)*.03,"YXZ");
   root.position.set(0,-.36+Math.sin(now/520)*.030*mir-.20*E(.36,.58,k)+.36*E(.6,1,k),-4.5*E(.62,1.12,k));
   KAD.s=G.uS.value=S;KAD.t=G.uP.value=wt;KAD.H=H3;root.updateMatrixWorld(true);
   bb.forEach(b=>{if(b.visible&&b.getWorldPosition(tv).y>S-.03)b.visible=false});
   if(st.BCD){const t=now-t0;INF.localToWorld(tv.copy(IK).sub(IA));zr.forEach((b,i)=>{const a=(t-dur*(.23+.33*i/zr.length))/1000,L=.75+.5*((i*7)%5)/5;if(a<0){b.userData.p=null;b.visible=false;return}if(!b.userData.p){b.userData.p=tv.clone();b.userData.m=tv.y<S-.02}
     const q=b.userData,w=q.m,y=q.p.y+(w?1.25*a:.42*a-.25*a*a),f=Math.sin(i*12.9+a*7);b.visible=a<(w?L*1.5:.45)&&!(w&&y>S-.02);b.position.set(q.p.x+f*.035*Math.min(1,a*3)+Math.sin(i*5.1)*(w?.05:.14)*a,y,q.p.z+Math.cos(i*3.7)*.05*a);b.scale.setScalar((w?.010+.012*((i*3)%7)/7:.0045)*Math.min(1,a*9+.3)*(w?1:1-a/.45))})}}
  if(k>=1&&!fin){fin=true;ok()}};
 end=()=>{act=null;KAD.H=0;G.uS.value=99;G.uN.value=0;digni(0);zr.forEach(b=>{b.visible=false;b.userData.p=null});root.position.set(0,0,0);root.rotation.order="XYZ";ry=0;vy=0;idle=performance.now();host=old;old.prepend(cv);size();G.uK.value=.16;const s=wait||held||{};wait=null;held=s;apply(s,true);if(!fin){fin=true;ok()}};go()})}
let end=()=>{};
/* plivači za Povrat: cijeli zamah nogama u 40 sličica, izrađuje se malo po malo da ekran ne zastane */
const cache={},FULL={ODI:1,CIZ:1,gloves:1,PER:1,BCD:1,RE:1,MAS:1,boca:1},SW={n:40,k:8,w:320,h:160};
function strip(hue){return cache[hue]||(cache[hue]=(()=>{const c=document.createElement("canvas");c.width=SW.w*SW.k;c.height=SW.h*SW.n/SW.k;return {c,hue,done:0,x:c.getContext("2d")}})())}
/* nacrtaj do m sličica; true dok još ima posla */
function stripWork(m){const S=Object.values(cache).find(q=>q.done<SW.n);if(!S||act)return !!S;
 const was={k:G.uK.value,b:G.uB.value.clone(),t:G.uT.value,f:G.uF.value},st={},u0={};for(const k in sets){const q=sets[k];st[k]=q.g.visible;u0[k]=q.m.map(u=>u.value);q.g.visible=!!FULL[k];q.m.forEach(u=>u.value=0)}
 const hd=HD.uH.value.clone(),bv=bb.map(b=>b.visible);bb.forEach(b=>b.visible=false);const pr=r.getPixelRatio();r.setPixelRatio(1);r.setSize(SW.w,SW.h,false);const cc=cam.clone();cam.fov=20;cam.aspect=SW.w/SW.h;cam.position.set(0,.05,1.36/2/Math.tan(10*Math.PI/180));cam.lookAt(0,.05,0);cam.updateProjectionMatrix();
 const ps=root.position.clone(),q=root.rotation.clone();root.position.set(-.02,0,0);root.rotation.set(0,1.12,-1.45,"ZYX");HD.uH.value.set(1,1,1);G.uB.value.setHSL(S.hue/360,.85,.36);G.uK.value=.42;
 for(let e=Math.min(SW.n,S.done+m);S.done<e;S.done++){G.uT.value=0;G.uF.value=S.done/SW.n*2*Math.PI;r.render(sc,cam);S.x.drawImage(cv,(S.done%SW.k)*SW.w,Math.floor(S.done/SW.k)*SW.h)}
 G.uB.value.copy(was.b);G.uK.value=was.k;G.uT.value=was.t;G.uF.value=was.f;root.position.copy(ps);root.rotation.copy(q);for(const k in sets){sets[k].g.visible=st[k];sets[k].m.forEach((u,i)=>u.value=u0[k][i])}bb.forEach((b,i)=>b.visible=bv[i]);HD.uH.value.copy(hd);cam.copy(cc);r.setPixelRatio(pr);size();return true}
r.compile(sc,cam);
export {mount,set,spin,dive,strip,stripWork,SW,FULL,KAD};export const stop=()=>end();
