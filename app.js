import * as T from 'three';
import {PANO,HRANY,PLOCHY,TRASA,OBRAZY,TEXT} from './data.js';
const $=s=>document.querySelector(s),el=(t,p={})=>Object.assign(document.createElement(t),p),PI=Math.PI,klid=matchMedia('(prefers-reduced-motion:reduce)').matches,mob=matchMedia('(max-width:820px),(pointer:coarse)').matches;
const plan=await(await fetch('data/plan.json')).json(),POS=plan.pano,ma=n=>POS[n]&&PANO[n];
// ---- scena: panorama promitnute na geometrii domu
const r=new T.WebGLRenderer({canvas:$('#platno'),antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,2));
const sc=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.04,500);cam.up.set(0,0,1);
const HD=!mob&&r.capabilities.maxTextureSize>=6144,PRAZ=new T.DataTexture(new Uint8Array([42,33,28,255]),1,1);PRAZ.needsUpdate=true;
const U={A:{value:PRAZ},B:{value:PRAZ},pA:{value:new T.Vector3},pB:{value:new T.Vector3},m:{value:0},oB:{value:0}};
const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fragmentShader:`precision highp float;varying vec3 w;uniform sampler2D A,B;uniform vec3 pA,pB;uniform float m,oB;
vec3 s(sampler2D t,vec3 d,float o){d=normalize(d);return texture2D(t,vec2(.5+atan(d.x,d.y)/6.2831853+o,.5+asin(clamp(d.z,-1.,1.))/3.14159265)).rgb;}
void main(){vec3 a=m<1.?s(A,w-pA,0.):vec3(0.),b=m>0.?s(B,w-pB,oB):vec3(0.);gl_FragColor=vec4(mix(a,b,m),1.);}`});
const obal=new T.Mesh(new T.SphereGeometry(200,48,24),mat);obal.frustumCulled=false;sc.add(obal);let dum=null;
fetch('data/dum.json').then(x=>x.json()).then(({v,i:ix})=>{const f=Float32Array.from(v,q=>q/500);const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(f,3));g.setIndex(new T.BufferAttribute(Uint32Array.from(ix),1));dum=new T.Mesh(g,mat);dum.frustumCulled=false;dum.visible=false;sc.add(dum);kresli()}).catch(()=>{});
const mapy=new Map;
async function nacti(url){const b=await fetch(url).then(x=>{if(!x.ok)throw Error(url);return x.blob()}),im=await createImageBitmap(b,{imageOrientation:'flipY'}),t=new T.Texture(im);t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t}
function pano(n){if(mapy.has(n)){const p=mapy.get(n);mapy.delete(n);mapy.set(n,p);return p}const p=nacti(`img/pano/${n}${HD?'_6k':''}.jpg`);p.catch(()=>mapy.delete(n));mapy.set(n,p);uklid();return p}
function uklid(){for(const[k,p]of mapy){if(mapy.size<=(mob?3:5))break;if(k===kde||k===cil)continue;mapy.delete(k);p.then(t=>{t.dispose();t.image.close?.()}).catch(()=>{})}}
let kde=null,cil=null,jede=false,yaw=0,pitch=0,vy=0,vp=0,fov=70,pos=new T.Vector3,ceka=false,vede=0;
const uhel=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),smer=n=>typeof PANO[n][3]==='number'?(PANO[n][3]-.5)*2*PI:uhel(POS[n],PANO[n][3]),norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
const susede=n=>HRANY.flatMap(([a,b,c])=>a===n?[[b,c]]:b===n?[[a,Array.isArray(c)?[...c].reverse():c]]:[]).filter(([k])=>ma(k));
function kresli(){if(!ceka){ceka=true;requestAnimationFrame(snimek)}}
const lbl=[],V=new T.Vector3;
function snimek(){ceka=false;if(document.body.dataset.v!=='scena')return;
  if(!tah&&(Math.abs(vy)>1e-4||Math.abs(vp)>1e-4)){yaw+=vy;pitch+=vp;vy*=.93;vp*=.93;kresli()}
  if(vede&&!jede&&!tah){yaw+=klid?0:.0011;kresli()}
  pitch=Math.max(-1.35,Math.min(1.35,pitch));cam.fov=fov;cam.updateProjectionMatrix();cam.position.copy(pos);obal.position.copy(pos);
  cam.lookAt(pos.x+Math.sin(yaw)*Math.cos(pitch),pos.y+Math.cos(yaw)*Math.cos(pitch),pos.z+Math.sin(pitch));r.render(sc,cam);
  const w=platno.clientWidth,h=platno.clientHeight,k=[];for(const l of lbl){V.set(...l.p).project(cam);const ven=V.z>1||Math.abs(V.x)>1.02||Math.abs(V.y)>3;l.b.style.visibility=ven?'hidden':'';if(ven)continue;let x=(V.x+1)/2*w-l.b.offsetWidth/2,y=(1-V.y)/2*h-22;x=Math.max(8,Math.min(w-l.b.offsetWidth-8,x));y=Math.max(80,Math.min(h-(mob?122:60),y));
    for(let i=0;i<4;i++)for(const q of k)if(x<q[0]+q[2]&&x+l.b.offsetWidth>q[0]&&Math.abs(y-q[1])<46)y=q[1]-47;k.push([x,y,l.b.offsetWidth]);l.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
  kuzel()}
const platno=$('#platno');
function velikost(){const s=$('#scena');if(s.clientWidth){r.setSize(s.clientWidth,s.clientHeight,false);cam.aspect=s.clientWidth/s.clientHeight;if(!fovRuc)fov=cam.aspect<1?88:68;kresli()}}
let fovRuc=false;new ResizeObserver(velikost).observe($('#scena'));
function body(){lbl.length=0;const o=$('#body');o.replaceChildren();const P=POS[kde];for(const[n,c]of susede(kde)){const b=el('button',{textContent:c==='schody'?(PANO[n][2]===2?'Nahoru do patra':'Dolů do přízemí'):PANO[n][1]});b.onclick=()=>{stop();jdi(n)};o.append(b);
    let q=Array.isArray(c)?c[0]:c==='schody'?(PANO[n][2]===2?[1.0,2.9]:[1.6,2.4]):POS[n],z=c==='schody'?P[2]-(PANO[n][2]===2?.7:1.5):P[2]-1.5;lbl.push({b,p:[q[0],q[1],c==='schody'?z:P[2]-.75]})}}
const mez=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
async function jdi(n,skok){if(jede||n===kde||!ma(n))return;jede=true;$('#body').classList.add('pryc');const c=setTimeout(()=>$('#hlas').textContent='Načítám místnost',350);let t;cil=n;
  try{t=await pano(n)}catch{clearTimeout(c);$('#hlas').textContent=`Místnost ${PANO[n][1]} se nepodařilo načíst. Zkus to znovu.`;setTimeout(()=>$('#hlas').textContent='',4000);jede=false;cil=null;$('#body').classList.remove('pryc');return}
  clearTimeout(c);$('#hlas').textContent='';const od=kde,h=od&&susede(od).find(s=>s[0]===n),pres=h&&h[1]!=='schody'&&dum&&!skok&&!klid;U.B.value=t;const p0=pos.clone(),p1=new T.Vector3(...POS[n]);vy=vp=0;
  const cas=!od?1:pres?Math.min(2600,900+p0.distanceTo(p1)*170+Math.abs(norm(smer(n)-yaw))*200):650;
  if(pres){const L=[p0,...(h[1]||[]).map(q=>new T.Vector3(q[0],q[1],p0.z)),p1],kr=new T.CatmullRomCurve3(L,false,'centripetal'),y0=yaw,sm=uhel([p0.x,p0.y],h[1]?h[1][0]:POS[n]),konec=norm(smer(n)-sm),y1=y0+norm(sm-y0),y2=y1+konec,pi0=pitch;U.pA.value.copy(p0);U.pB.value.copy(p1);U.oB.value=0;dum.visible=true;
    await anim(cas,k=>{const e=mez(k);kr.getPointAt(e,pos);U.m.value=T.MathUtils.smoothstep(e,.3,.75);yaw=k<.45?y0+(y1-y0)*mez(k/.45):y1+(y2-y1)*mez((k-.45)/.55);pitch=pi0*(1-e)-.1*e});dum.visible=false}
  else if(od){const y=smer(n);U.pA.value.copy(p0);U.pB.value.copy(p0);U.oB.value=(y-yaw)/(2*PI);await anim(cas,k=>{U.m.value=mez(k);pitch*=.9});yaw=y}
  else{yaw=smer(n);pitch=-.1}
  pos.copy(p1);kde=n;cil=null;U.A.value=t;U.pA.value.copy(p1);U.m.value=0;U.oB.value=0;jede=false;$('#body').classList.remove('pryc');body();ukaz();history.replaceState(null,'','#'+n);kresli();
  const s=susede(n).map(x=>x[0]).slice(0,mob?1:3);uklid();for(const x of s)if(!vede)pano(x).catch(()=>{})}
const anim=(ms,f)=>new Promise(ok=>{const t0=performance.now();(function g(t){const k=Math.min(1,Math.max(0,(t-t0)/ms));f(k);kresli();k<1&&!document.hidden?requestAnimationFrame(g):(k<1&&f(1),ok())})(t0)});
// ovladani
let tah=null;const prsty=new Map,S=$('#scena');
S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;stop();S.setPointerCapture(e.pointerId);prsty.set(e.pointerId,[e.clientX,e.clientY]);tah={d:0};S.classList.add('tah');vy=vp=0});
S.addEventListener('pointermove',e=>{const p=prsty.get(e.pointerId);if(!p)return;const L=[...prsty.values()],pred=L.length>1?Math.hypot(L[0][0]-L[1][0],L[0][1]-L[1][1]):0,dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(jede)return;
  if(pred){fov=Math.max(30,Math.min(95,fov*pred/Math.hypot(L[0][0]-L[1][0],L[0][1]-L[1][1])));fovRuc=true}else{const k=fov*PI/180/S.clientHeight;vy=-dx*k;vp=dy*k;yaw+=vy;pitch+=vp}kresli()});
for(const t of['pointerup','pointercancel'])S.addEventListener(t,e=>{prsty.delete(e.pointerId);if(!prsty.size){tah=null;S.classList.remove('tah');if(klid)vy=vp=0;kresli()}});
S.addEventListener('wheel',e=>{e.preventDefault();fov=Math.max(30,Math.min(95,fov+e.deltaY*.04));fovRuc=true;kresli()},{passive:false});
addEventListener('keydown',e=>{if($('#lupa').open){if(e.key==='ArrowRight')lupa(li+1);if(e.key==='ArrowLeft')lupa(li-1);return}
  const v=document.body.dataset.v;if(v==='model'){if(e.key==='ArrowRight')toc(1);if(e.key==='ArrowLeft')toc(-1);return}if(v!=='scena'||jede||!kde)return;
  if(e.key==='ArrowLeft')vy=-.045;else if(e.key==='ArrowRight')vy=.045;else if(e.key==='ArrowUp'||e.key==='w'){const b=susede(kde).map(([n,c])=>[n,Math.abs(norm(uhel(POS[kde],Array.isArray(c)?c[0]:POS[n])-yaw))]).sort((a,b)=>a[1]-b[1])[0];if(b&&b[1]<.9)jdi(b[0])}else return;stop();e.preventDefault();kresli()});
// pruvodce
let kr=0,cas;function stop(){if(!vede)return;vede=0;clearTimeout(cas);$('#provest').setAttribute('aria-pressed',false);$('#provest').textContent='Provést domem'}
async function krok(){if(!vede)return;const L=TRASA.filter(ma);kr=(kr+1)%L.length;pano(L[(kr+1)%L.length]).catch(()=>{});await jdi(L[kr]);if(vede)cas=setTimeout(krok,/chodba|predsin|hala/.test(L[kr])?1500:6500)}
$('#provest').onclick=()=>{if(vede)return stop();vede=1;$('#provest').setAttribute('aria-pressed',true);$('#provest').textContent='Zastavit';const L=TRASA.filter(ma);kr=Math.max(-1,L.indexOf(kde));kresli();cas=setTimeout(krok,2500)};
// pudorys
let pat=1;const NS='http://www.w3.org/2000/svg',sv=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p?.append(e);return e},d=q=>'M'+q.map(a=>a[0]+' '+-a[1]).join('L')+'Z';
const stred=q=>{let A=0,x=0,y=0;for(let i=0;i<q.length-1;i++){const k=q[i][0]*q[i+1][1]-q[i+1][0]*q[i][1];A+=k;x+=(q[i][0]+q[i+1][0])*k;y+=(q[i][1]+q[i+1][1])*k}return[x/3/A,y/3/A]};
const hlavni=c=>Object.keys(PANO).find(k=>PANO[k][0]===c&&ma(k));
function mapa(){const M=$('#mapa'),D=plan['p'+pat];M.replaceChildren();M.setAttribute('viewBox',pat===1?'-17 -7.8 33 15.2':'-10 -7.8 22 13');
  for(const[c,q]of Object.entries(D.mist)){const n=hlavni(c),e=sv('path',{d:d(q),class:'m'+(n?' jde':'')+(kde&&PANO[kde][0]===c?' tady':'')},M);sv('title',{},e).textContent=c;if(n)e.onclick=()=>zMapy(n)}
  sv('path',{d:D.zdi.flat().map(d).join(''),class:'zed','fill-rule':'evenodd'},M);for(const o of D.okna)sv('rect',{x:o[0],y:-o[3],width:o[2]-o[0],height:o[3]-o[1],class:'okno'},M);
  for(const n in PANO)if(ma(n)&&PANO[n][2]===pat&&n!==kde&&Math.abs(POS[n][1])<8){const e=sv('circle',{cx:POS[n][0],cy:-POS[n][1],r:.24,class:'bod'},M);e.onclick=()=>zMapy(n)}
  if(kde&&PANO[kde][2]===pat){sv('path',{class:'kuzel',id:'kuzel'},M);sv('circle',{cx:POS[kde][0],cy:-POS[kde][1],r:.34,class:'ja'},M);kuzel()}
  document.querySelectorAll('#podlazi button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===pat));
  $('#seznam').replaceChildren(...Object.keys(PANO).filter(n=>ma(n)&&PANO[n][2]===pat).map(n=>{const l=el('li'),b=el('button');b.append(el('span',{textContent:PANO[n][0]}),el('span',{textContent:PANO[n][1]}),el('span',{textContent:PLOCHY[PANO[n][0]]?PLOCHY[PANO[n][0]]+' m²':''}));if(n===kde)b.setAttribute('aria-current','true');b.onclick=()=>zMapy(n);l.append(b);return l}));$('#seznam [aria-current]')?.scrollIntoView({block:'nearest'})}
function kuzel(){const k=$('#kuzel');if(!k||jede)return;const[x,y]=POS[kde],f=Math.atan(Math.tan(fov*PI/360)*cam.aspect),a=yaw-f,b=yaw+f,R=2.6;k.setAttribute('d',`M${x} ${-y}L${x+R*Math.sin(a)} ${-y-R*Math.cos(a)}A${R} ${R} 0 0 1 ${x+R*Math.sin(b)} ${-y-R*Math.cos(b)}Z`)}
function zMapy(n){stop();$('#plan').classList.remove('je');$('#kde').setAttribute('aria-expanded',false);jdi(n)}
function ukaz(){const p=PANO[kde];$('#cislo').textContent=p[0];$('#nazev').textContent=p[1];$('#vymera').textContent=PLOCHY[p[0]]?PLOCHY[p[0]]+' m²':'';pat=p[2];mapa()}
document.querySelectorAll('#podlazi button').forEach(b=>b.onclick=()=>{pat=+b.dataset.p;mapa()});
$('#kde').onclick=()=>$('#kde').setAttribute('aria-expanded',$('#plan').classList.toggle('je'));$('#rozbal').onclick=()=>{const o=$('#plan').classList.toggle('seznam');$('#rozbal').setAttribute('aria-expanded',o);$('#rozbal').textContent=o?'Skrýt seznam':'Seznam místností'};$('#zavri').onclick=()=>{$('#plan').classList.remove('je');$('#kde').setAttribute('aria-expanded',false);$('#kde').focus()};
// otocny model; kamera stejna jako v model.py
let sada='dum',uh=0,mt=null,pak=0;const sn={},ot=$('#otoc'),cx=ot.getContext('2d');
function sadaNacti(s){if(sn[s])return;sn[s]=Array(36);const j=i=>new Promise(o=>{const m=new Image;m.onload=()=>{sn[s][i]=m;if(s===sada)modelKresli();o()};m.onerror=o;m.src=`img/model/${s}/${String(i).padStart(2,'0')}.webp`});(async()=>{await j(Math.round(uh)%36);await Promise.all([0,1,2,3].map(async a=>{for(let i=a;i<36;i+=4)await j(i)}))})()}
function modelKresli(){if(document.body.dataset.v!=='model')return;const w=ot.clientWidth,h=ot.clientHeight,dp=Math.min(2,devicePixelRatio);if(ot.width!==w*dp|0||ot.height!==h*dp|0){ot.width=w*dp;ot.height=h*dp}const i=((Math.round(uh)%36)+36)%36;let m=sn[sada]?.[i],u=i;for(let k=1;!m&&k<19;k++)for(const q of[i+k,i-k]){u=(q+36)%36;m=m||sn[sada]?.[u];if(m)break}
  cx.clearRect(0,0,ot.width,ot.height);const c=Math.min(w/1600*(w<h?1.35:1),h/1000),W=1600*c,H=1000*c,X=(w-W)/2,Y=(h-H)/2;if(m)cx.drawImage(m,X*dp,Y*dp,W*dp,H*dp);
  const a=(-90+u*10)*PI/180,E=38*PI/180,Tg=[0,-2.9,1.2],C=[Math.cos(a)*Math.cos(E),Math.sin(a)*Math.cos(E),Math.sin(E)],R=[-Math.sin(a),Math.cos(a),0],N=[-Math.cos(a)*Math.sin(E),-Math.sin(a)*Math.sin(E),Math.cos(E)],do_=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const hot=$('#cisla');if(hot.dataset.s!==sada){hot.dataset.s=sada;hot.replaceChildren(...Object.keys(PANO).filter(n=>ma(n)&&(sada==='dum'?!PANO[n][0]:PANO[n][0]&&PANO[n][2]===(sada==='patro'?2:1))).map(n=>{const b=el('button',{textContent:mob&&PANO[n][0]?PANO[n][0]:PANO[n][1],title:PANO[n][1]});b._n=n;b.setAttribute('aria-label',PANO[n][1]);b.onclick=()=>{pohled('scena');jdi(n,true)};return b}))}
  const ST=[];for(const b of hot.children){const p=POS[b._n],v=[p[0]-Tg[0],p[1]-Tg[1],p[2]-(b._n&&sada==='dum'?0:.9)-Tg[2]],z=46-do_(v,C),k=42/36*W/z;ST.push({b,x:w/2+do_(v,R)*k-b.offsetWidth/2,y:h/2-do_(v,N)*k-b.offsetHeight/2,w:b.offsetWidth,h:b.offsetHeight})}
  ST.sort((a,b)=>a.y-b.y);ST.forEach((q,n)=>{for(let z=0;z<40;z++){const o=ST.slice(0,n).find(p=>q.x<p.x+p.w+3&&p.x<q.x+q.w+3&&q.y<p.y+p.h+3&&p.y<q.y+q.h+3);if(!o)break;q.y=o.y+o.h+3.5}q.b.style.transform=`translate(${q.x}px,${q.y}px)`})}
function toc(k){uh+=k;modelKresli()}
const Mo=$('#model');Mo.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;Mo.setPointerCapture(e.pointerId);mt=e.clientX});Mo.addEventListener('pointermove',e=>{if(mt===null)return;uh-=(e.clientX-mt)/(mob?14:22);mt=e.clientX;modelKresli()});for(const t of['pointerup','pointercancel'])Mo.addEventListener(t,()=>mt=null);
document.querySelectorAll('#patra button').forEach(b=>b.onclick=()=>{sada=b.dataset.s;sadaNacti(sada);patra();modelKresli()});const patra=()=>document.querySelectorAll('#patra button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===sada));new ResizeObserver(modelKresli).observe(Mo);
// vizualizace
let li=0;OBRAZY.forEach(([f,n],i)=>{const b=el('button');b.append(el('img',{src:`img/still/${f}_m.jpg`,alt:n,loading:'lazy'}),el('span',{textContent:n}));b.onclick=()=>{lupa(i);$('#lupa').showModal()};$('#mriz').append(b)});
function lupa(i){li=(i+OBRAZY.length)%OBRAZY.length;const[f,n]=OBRAZY[li];$('#velky').src=`img/still/${f}.jpg`;$('#velky').alt=n;$('#popis').textContent=n}
$('#dal').onclick=()=>lupa(li+1);$('#pred').onclick=()=>lupa(li-1);$('#konec').onclick=()=>$('#lupa').close();$('#jit').onclick=()=>{$('#lupa').close();pohled('scena');jdi(OBRAZY[li][2],true)};
$('#text').innerHTML=TEXT;
function pohled(v){stop();document.body.dataset.v=v;for(const n of['scena','model','obrazy','navrh'])$('#'+n).hidden=n!==v;document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v==='model'){sadaNacti(sada);patra();modelKresli()}if(v==='scena'){velikost();kresli()}}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>pohled(b.dataset.v));
pohled('scena');const start=ma(location.hash.slice(1))?location.hash.slice(1):'zadveri';await jdi(start);const v=$('#vstup');v.disabled=!kde;v.textContent=kde?'Vstoupit':'Dům se nepodařilo načíst';v.onclick=()=>{$('#uvod').classList.add('pryc');$('#uvod').inert=true};if(location.hash.length>1&&kde&&start!=='zadveri')v.focus();
window.dumTest={jdi,get kde(){return kde},get jede(){return jede},ma,PANO};
