// The armchair from the opening scene, built entirely in code (no model file).
import * as T from './vendor/three.module.min.js';

const {PI,sin,cos,abs,sqrt,min,max,sign,pow}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// smooth curve through [t, value] keys
function curve(keys){return t=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
  const g=j=>keys[clamp(j,0,keys.length-1)],[a,p1]=g(i),[b,p2]=g(i+1),h=b-a,u=clamp((t-a)/h);
  const m=j=>{const l=g(j-1),r=g(j+1);return r[0]===l[0]?0:(r[1]-l[1])/(r[0]-l[0])*h};
  const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p1+(u3-2*u2+u)*m(i)+(3*u2-2*u3)*p2+(u3-u2)*m(i+1)}}
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- shape of the back shell: s runs around (-1..1), v runs from the bottom to the top ----------
const RX=curve([[0,.265],[.12,.325],[.4,.372],[.7,.412],[1,.436]]);
const RZ=curve([[0,.2],[.12,.285],[.4,.362],[.7,.42],[1,.468]]);
const FWD=curve([[0,.25],[.05,.31],[.13,.24],[.25,.1],[.4,.015],[.55,.02],[.72,.075],[.87,.105],[1,.1]]);
const Y0=.2,YH=.635;
const top=a=>-.022*smooth(.25,.8,abs(a))+.012*smooth(.7,1,abs(a));
function mid(s,v,o=new T.Vector3()){
  const rx=RX(v),rz=RZ(v),lim=PI/2+FWD(v)/rz,corner=v>.78?.15*(1-sqrt(max(0,1-((v-.78)/.22)**2))):0;
  const f=s*lim*(1-corner),a=abs(f),e=max(0,a-PI/2);
  return o.set(sign(f)*rx*(a<PI/2?sin(a):1-.16*e*e),Y0+YH*v+top(s)*v*v,-.03-(a<PI/2?rz*cos(a):-rz*e))}
const _a=new T.Vector3(),_b=new T.Vector3(),_c=new T.Vector3(),_d=new T.Vector3();
function normal(s,v,o){const h=.004,s0=max(-1,s-h),s1=min(1,s+h),v0=max(0,v-h),v1=min(.985,v+h);
  mid(s1,v,_a).sub(mid(s0,v,_b));mid(s,max(v1,v0+.004),_c).sub(mid(s,v0,_d));return o.crossVectors(_c,_a).normalize()}

function geo(pos,uv,idx){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
const BTN=[[-.36,.62],[0,.62],[.36,.62],[-.18,.8],[.18,.8]];
function shell(q){
  const NS=Math.round(150*q),NV=Math.round(76*q),pos=[],uv=[],idx=[],N=new T.Vector3(),P=new T.Vector3(),W=NS+1;
  const S=i=>sin((i/NS*2-1)*PI/2),V=j=>.5-.5*cos(j/NV*PI);
  const id=[[],[]];
  for(const side of[0,1])for(let j=0;j<=NV;j++)for(let i=0;i<=NS;i++){
    const k=j*W+i,edge=!i||i===NS||!j||j===NV;
    if(side&&edge){id[1][k]=id[0][k];continue}
    const s=S(i),v=V(j),arc=RX(v)*2.2,r=.052,rd=d=>{d=clamp(d/r);return sqrt(1-(1-d)**2)};
    let t=rd((1-abs(s))*arc)*rd((1-v)*YH)*rd(v*YH);
    mid(s,v,P);normal(s,v,N);
    let off;
    if(!side)off=t*.036;
    else{off=-t*(.042+.024*sin(PI*clamp(v))*(1-pow(abs(s),4)));
      for(const[bs,bv]of BTN){const d2=((s-bs)*.85)**2+((v-bv)*YH)**2;off+=.024*Math.exp(-d2/.0011)+.007*Math.exp(-d2/.008)}}
    P.addScaledVector(N,off);id[side][k]=pos.length/3;pos.push(P.x,P.y,P.z);uv.push(s*1.7,v*1.2)}
  for(const side of[0,1])for(let j=0;j<NV;j++)for(let i=0;i<NS;i++){
    const a=id[side][j*W+i],b=id[side][j*W+i+1],c=id[side][(j+1)*W+i],d=id[side][(j+1)*W+i+1];
    side?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
  return geo(pos,uv,idx)}
// piping that follows the rim of the shell
function piping(q){const p=[],N=new T.Vector3(),add=(s,v)=>{const m=mid(s,v,new T.Vector3());normal(clamp(s,-.97,.97),clamp(v,.03,.97),N);p.push(m.addScaledVector(N,.0315))},I=.962;
  for(let i=0;i<=26;i++)add(-I,.03+.92*i/26);for(let i=1;i<40;i++)add(-I+2*I*i/40,.966);for(let i=26;i>=0;i--)add(I,.03+.92*i/26);
  return new T.TubeGeometry(new T.CatmullRomCurve3(p,false,'centripetal'),Math.round(260*q),.0042,8)}

// ---------- seat cushion ----------
const DIM=[[-.12,.17],[.12,.17],[-.12,-.02],[.12,-.02],[0,.075]];
const plan=(a,k=1)=>{const c=cos(a),s=sin(a),n=2.7,r=pow(pow(abs(c),n)+pow(abs(s),n),-1/n);return[c*r*.345*k,s*r*(s>0?.425:.31)*k]};
const SY=.345,SH=.128;
function seat(q){const NA=Math.round(140*q),NP=Math.round(70*q),pos=[],uv=[],idx=[];
  for(let j=0;j<=NP;j++){const t=j/NP*2-1,g=t*PI/2,rr=pow(max(0,cos(g)),.34),yy=sign(sin(g))*pow(abs(sin(g)),.62);
    for(let i=0;i<NA;i++){const a=i/NA*PI*2,[x,z]=plan(a,rr*(yy<0?1-.07*yy*yy:1));let y=SY+SH*yy;
      if(yy>0){y+=.022*(1-rr*rr)*yy;const w=smooth(.55,.95,yy);for(const[u,v]of DIM){const d=(x-u)**2+(z-v)**2;y-=w*(.022*Math.exp(-d/.0009)+.009*Math.exp(-d/.007))}}
      pos.push(x,y,z+.02);uv.push(abs(yy)>.9?x*2.6:a*.55,abs(yy)>.9?z*2.6:y*2.6)}}
  for(let j=0;j<NP;j++)for(let i=0;i<NA;i++){const n=(i+1)%NA,a=j*NA+i,b=j*NA+n,c=a+NA,d=b+NA;idx.push(a,c,b,b,c,d)}
  return geo(pos,uv,idx)}
function seatPiping(){const p=[];for(let i=0;i<90;i++){const[x,z]=plan(i/90*PI*2,.95);p.push(new T.Vector3(x,SY+SH*.7,z+.02))}
  return new T.TubeGeometry(new T.CatmullRomCurve3(p,true),220,.0036,8,true)}

// ---------- legs: a bent, tapering rod with rounded ends ----------
function leg(points,rad,q){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),NL=Math.round(44*q),NR=24,pos=[],uv=[],idx=[],up=new T.Vector3(0,0,1),t=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),p=new T.Vector3();
  for(let j=0;j<=NL;j++){const e=j/NL,u=.5-.5*cos(e*PI);c.getPoint(u,p);c.getTangent(u,t);x.crossVectors(up,t).normalize();y.crossVectors(t,x);
    const end=min(u,1-u)*c.getLength(),r=rad(u)*(end<.008?sqrt(max(0,1-(1-end/.008)**2)):1);
    for(let i=0;i<=NR;i++){const a=i/NR*PI*2,k=r*cos(a),l=r*1.12*sin(a);pos.push(p.x+x.x*k+y.x*l,p.y+x.y*k+y.y*l,p.z+x.z*k+y.z*l);uv.push(i/NR,u*1.4)}}
  for(let j=0;j<NL;j++)for(let i=0;i<NR;i++){const a=j*(NR+1)+i,b=a+1,d=a+NR+1,e=d+1;idx.push(a,b,d,b,e,d)}
  const g=geo(pos,uv,idx),n=g.attributes.normal;   // close the seam
  for(let j=0;j<=NL;j++){const a=j*(NR+1),b=a+NR;const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g}

// ---------- textures drawn in code ----------
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);f(d.data,w,h);x.putImageData(d,0,0);return c}
function tile(w,seed){const r=rng(seed),g=Array.from({length:w*w},r);return(x,y,f)=>{x=x*f;y=y*f;const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,a=u*u*(3-2*u),b=v*v*(3-2*v),G=(i,j)=>g[((j%f+f)%f)*w+((i%f+f)%f)];
  return(G(xi,yi)*(1-a)+G(xi+1,yi)*a)*(1-b)+(G(xi,yi+1)*(1-a)+G(xi+1,yi+1)*a)*b}}
const tex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
// photographed materials: img/tekstura-<name>.webp, w and h = how often the picture repeats
const L=new T.TextureLoader(),pending=[];
const photo=(name,w=1,h=w)=>{let ok;pending.push(new Promise(f=>ok=f));const t=L.load(`img/tekstura-${name}.webp`,()=>ok(),undefined,()=>ok());t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w,h);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const loaded=()=>Promise.all(pending);

// ---------- the chair itself ----------
export function model(q){
  const vm=photo('baxmal',1.25);
  const fab=new T.MeshPhysicalMaterial({map:vm,bumpMap:vm,bumpScale:.7,roughness:.92,sheen:1,sheenRoughness:.34,envMapIntensity:.8});
  const pip=fab.clone();pip.map=pip.bumpMap=null;
  const wd=new T.MeshPhysicalMaterial({map:photo('yongoq-kul',1,1.6),roughness:.46,clearcoat:.18,clearcoatRoughness:.5});
  const C=new T.Group();const parts=[];
  const part=(name,from,...ms)=>{const g=new T.Group();g.name=name;for(const m of ms){m.castShadow=m.receiveShadow=true;g.add(m)}g.userData.from=new T.Vector3(...from);C.add(g);parts.push(g);return g};
  part('suyanchiq',[0,.36,-.22],new T.Mesh(shell(q),fab),new T.Mesh(piping(q),pip),
    ...BTN.map(([s,v])=>{const m=new T.Mesh(new T.SphereGeometry(.0105,14,10),pip),n=normal(s,v,new T.Vector3());mid(s,v,m.position).addScaledVector(n,-.037);return m}));
  part('orindiq',[0,.12,.34],new T.Mesh(seat(q),fab),new T.Mesh(seatPiping(),pip),
    ...DIM.map(([x,z])=>{const m=new T.Mesh(new T.SphereGeometry(.0105,14,10),pip);m.scale.y=.6;m.position.set(x,SY+SH+.0,z+.02);return m}));
  for(const k of[-1,1]){
    part('old-oyoq',[k*.26,-.14,.2],new T.Mesh(leg([[k*.235,.27,.285],[k*.236,.13,.287],[k*.238,0,.29]],()=>.028,q),wd));
    part('orqa-oyoq',[k*.3,-.12,-.26],new T.Mesh(leg([[k*.258,.39,-.222],[k*.284,.29,-.262],[k*.296,.19,-.29],[k*.308,.09,-.322],[k*.322,0,-.352]],u=>.031-.006*u+.004*sin(u*PI),q),wd))}
  return{C,parts,fab,pip,wd}}
export const sheen=(m,c)=>{m.color.copy(c);m.sheenColor.copy(c).multiplyScalar(2.1).lerp(new T.Color('#fff4e6'),.13)};
export{T,rng,tile,canvas,tex,geo,clamp,smooth,photo,loaded};

// ---------- the scene ----------
export function kreslo(cv,{phone=false,calm=false}={}){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.06;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,20),q=phone?.75:1;
  // soft studio: a warm room with bright panels, used only for reflections and fill light
  {const E=new T.Scene();E.add(new T.Mesh(new T.SphereGeometry(6,32,16),new T.MeshBasicMaterial({color:new T.Color(.62,.55,.48),side:T.BackSide})));
   const pan=(w,h,x,y,z,i,c='#fff1de')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,.4,0);E.add(m)};
   pan(3,3,-4,3,2.5,7);pan(2,3.4,4.4,2,-1.5,3.2,'#ffe2c4');pan(4,1.4,0,5,-1,3);
   const P=new T.PMREMGenerator(R);S.environment=P.fromScene(E,.03).texture;S.environmentIntensity=.46;P.dispose()}
  const sun=new T.DirectionalLight('#ffe9cf',2.1);sun.position.set(-2.1,3.1,2.2);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1024:2048);Object.assign(sun.shadow.camera,{left:-1.1,right:1.1,top:1.5,bottom:-.8,near:.5,far:8});sun.shadow.radius=7;sun.shadow.normalBias=.012;S.add(sun);
  const rim=new T.DirectionalLight('#ffd3ab',1.1);rim.position.set(2.4,1.7,-2.6);S.add(rim);

  const{C,parts,fab,pip,wd}=model(q);S.add(C);
  // floor: soft contact shade plus the real shadow
  const fl=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShadowMaterial({color:'#5a3520',opacity:.17}));fl.rotation.x=-PI/2;fl.receiveShadow=true;S.add(fl);
  const bc=document.createElement('canvas');bc.width=bc.height=256;{const x=bc.getContext('2d'),g=x.createRadialGradient(128,128,8,128,128,126);g.addColorStop(0,'rgba(74,42,24,.55)');g.addColorStop(.55,'rgba(74,42,24,.2)');g.addColorStop(1,'rgba(74,42,24,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
  const blob=new T.Mesh(new T.PlaneGeometry(1.25,1.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(bc),transparent:true,depthWrite:false}));blob.rotation.x=-PI/2;blob.position.y=.002;C.add(blob);

  const v={yaw:.5,pitch:.2,ty:.5,tp:.2,open:0},goal=new T.Color('#7f3416'),gw=new T.Color('#5d3a27'),col=goal.clone(),cw=gw.clone();
  const paint=()=>{fab.color.copy(col);pip.color.copy(col).multiplyScalar(.82);fab.sheenColor.copy(col).multiplyScalar(2.1).lerp(new T.Color('#fff4e6'),.13);pip.sheenColor.copy(fab.sheenColor);wd.color.copy(cw)};paint();
  function size(){const b=cv.getBoundingClientRect();if(!b.width)return;R.setPixelRatio(min(devicePixelRatio||1,phone?2:2.5));R.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix();need=true}
  let need=true,on=false,spin=true,drag=null,last=0;
  function draw(){
    const asp=cam.aspect,d=max(2.65,2.5/asp)*(1+.5*v.open);
    C.rotation.y=v.yaw;cam.position.set(0,.42+sin(v.pitch)*d,cos(v.pitch)*d);cam.lookAt(0,.365+.1*v.open,0);
    for(const p of parts)p.position.copy(p.userData.from).multiplyScalar(v.open);
    blob.material.opacity=1-.6*v.open;R.render(S,cam)}
  function frame(now){if(!on)return;requestAnimationFrame(frame);const dt=min(.05,(now-last)/1000||.016);last=now;
    if(spin&&!drag){if(v.open>.001)v.ty=.5-2.7*v.open;else if(!calm)v.ty+=dt*.3}
    const k=1-Math.exp(-dt*9),a=v.ty-v.yaw,b=v.tp-v.pitch,e=abs(col.r-goal.r)+abs(col.g-goal.g)+abs(col.b-goal.b)+abs(cw.r-gw.r)+abs(cw.g-gw.g);
    if(abs(a)+abs(b)>.0004||e>.002){v.yaw+=a*k;v.pitch+=b*k;col.lerp(goal,k*.6);cw.lerp(gw,k*.6);paint();need=true}
    if(need){need=false;draw()}}
  cv.style.touchAction='pan-y';
  cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:v.ty,b:v.tp};spin=false;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;v.ty=drag.a+(e.clientX-drag.x)*.0095;v.tp=clamp(drag.b+(e.clientY-drag.y)*.004,-.02,.95)};
  cv.onpointerup=cv.onpointercancel=()=>drag=null;
  cv.onkeydown=e=>{const d={ArrowLeft:-.3,ArrowRight:.3}[e.key];if(d){spin=false;v.ty+=d;e.preventDefault()}};
  new ResizeObserver(size).observe(cv);size();loaded().then(()=>need=true);
  return{v,draw,fabric(c){goal.set(c)},legs(c){gw.set(c)},open(x){if(abs(x-v.open)>.0005){v.open=x;need=true}},
    view(yaw,pitch){spin=false;v.yaw=v.ty=yaw;v.pitch=v.tp=pitch;need=true},
    play(x){if(x&&!on){on=true;last=performance.now();need=true;requestAnimationFrame(frame)}else if(!x)on=false}}}
