// The opening living room as a real 3D scene, built in code: camera, light and furniture follow img/kirish-tayyor.webp.
import{T,model,sheen,rng,photo,loaded,geo,clamp,smooth}from './kreslo.js';
const{PI,sin,cos,abs,sqrt,min,max,sign,pow}=Math;
const sp=(c,n)=>sign(c)*pow(abs(c),2/n);          // superellipse coordinate

// rounded block: soft in every direction (sofa seat, rug)
function block(w,h,d,nPlan,nSide,na=120,np=48,shape){const pos=[],uv=[],idx=[];
  for(let j=0;j<=np;j++){const g=(j/np-.5)*PI,r=sp(cos(g),nSide),y=sp(sin(g),nSide);
    for(let i=0;i<=na;i++){const a=i/na*PI*2,p=[sp(cos(a),nPlan)*r*w/2,y*h/2,sp(sin(a),nPlan)*r*d/2];shape?.(p,y,r);pos.push(...p);uv.push(p[0]*1.5+p[2]*.25,p[2]*1.5+p[1]*1.5)}}
  for(let j=0;j<np;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,c=a+na+1,e=c+1;idx.push(a,c,b,b,c,e)}
  return weld(geo(pos,uv,idx),na,np)}
function weld(g,na,np){const n=g.attributes.normal,v=new T.Vector3();for(let j=0;j<=np;j++){const a=j*(na+1),b=a+na;v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g}
const slab=(w,h,d)=>{const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*1.5,p.getZ(i)*1.5+p.getY(i)*1.5);return g};
// sofa back and arms: an upright oval swept around a U
function wrap(w,d,t,y0,h){const NS=150,NR=48,pos=[],uv=[],idx=[],P=s=>{const a=s*PI/2*1.0,n=3.4;return[sp(sin(a),n)*w/2,-sp(cos(a),n)*d]};
  for(let i=0;i<=NS;i++){const u=-cos(i/NS*PI),s=u,e=.004,[x,z]=P(s),[x1,z1]=P(min(1,s+e)),[x0,z0]=P(max(-1,s-e));let tx=x1-x0,tz=z1-z0,l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    const end=sqrt(max(0,1-(max(0,abs(s)-.86)/.14)**2.4)),hh=h*(1-.05*smooth(.45,.8,abs(s)))*(.35+.65*end),tt=t*end;
    for(let k=0;k<=NR;k++){const a=k/NR*PI*2,c=sp(cos(a),2.5)*tt/2,y=sp(sin(a),2.7)*hh/2;const lean=.05*(y/h+.5);
      pos.push(x+tz*(c+lean),y0+h/2+y-(h-hh)*.12,z-tx*(c+lean));uv.push(s*2.2,y*1.5+c)}}
  for(let i=0;i<NS;i++)for(let k=0;k<NR;k++){const a=i*(NR+1)+k,b=a+1,c=a+NR+1,e=c+1;idx.push(a,b,c,b,e,c)}
  return weld(geo(pos,uv,idx),NR,NS)}
// cushion with pulled corners
function pillow(w,h,t){const N=34,pos=[],uv=[],idx=[];
  for(const f of[1,-1])for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=sin((i/N-.5)*PI),y=sin((j/N-.5)*PI),k=1-.075*(1-x*x)*pow(abs(y),3),l=1-.075*(1-y*y)*pow(abs(x),3);
    const th=pow(max(0,(1-x*x)*(1-y*y)),.42)*(1+.06*sin(x*5+y*3));pos.push(x*w/2*l,y*h/2*k,f*th*t/2);uv.push(x*.35+f*.2,y*.35)}
  const W=N+1;for(const f of[0,1])for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=f*W*W+j*W+i,b=a+1,c=a+W,d=c+1;f?idx.push(a,c,b,b,c,d):idx.push(a,b,c,b,d,c)}
  return geo(pos,uv,idx)}
const lathe=(p,n=72)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);

export function xona(cv,{phone=false,calm=false}={}){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.3;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const S=new T.Scene();S.background=new T.Color('#d9c8b0');const cam=new T.PerspectiveCamera(),q=phone?.75:1;
  {const E=new T.Scene();E.add(new T.Mesh(new T.SphereGeometry(8,32,16),new T.MeshBasicMaterial({color:new T.Color(.8,.79,.8),side:T.BackSide})));
   const p=(w,h,x,y,z,i,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,.5,0);E.add(m)};
   p(5,4,-6,2.5,2.5,5,'#fffaf4');p(6,3,1,5.5,3,1.6,'#fffaf5');p(9,9,0,-4,0,.5,'#a98d76');
   const G=new T.PMREMGenerator(R);S.environment=G.fromScene(E,.04).texture;S.environmentIntensity=.5;G.dispose()}
  const mat=o=>new T.MeshPhysicalMaterial({roughness:.95,...o});
  const add=(g,m,x=0,y=0,z=0,sh=3)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!(sh&1);o.receiveShadow=!!(sh&2);S.add(o);return o};

  // room: big planes whose corners are gently darkened, the way daylight falls off in a real one
  const RW=2.47,shade=(g,f)=>{const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i));c.push(k,k,k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g},near=(d,r)=>Math.exp(-max(0,d)/r);
  add(shade(new T.PlaneGeometry(14,8,140,80),(x,y)=>{const X=x+RW-7,Y=y+4;return(1-.3*near(RW-X,.4))*(1-.22*near(Y,.2))*(1-.14*smooth(-1.2,-3.4,X))*(1-.12*smooth(1.6,3.4,Y))}),mat({map:photo('suvoq',5.6,3.2),vertexColors:true,color:'#fff3ee'}),RW-7,4,0,2);
  add(shade(new T.PlaneGeometry(10,8,100,80),(x,y)=>(1-.24*near(x+5,.4))*(1-.2*near(y+4,.2))),mat({map:photo('suvoq',4,3.2),vertexColors:true,color:'#fbebe6'}),RW,4,5,2).rotation.y=-PI/2;
  const oak=photo('eman',6.4,4.6),fl=add(shade(new T.PlaneGeometry(14,10,140,100),(x,y)=>(1-.34*near(5-y,.28))*(1-.25*near(7-x,.3))),mat({map:oak,bumpMap:oak,bumpScale:.6,vertexColors:true,roughness:.55,color:'#c9b7a8'}),RW-7,0,5,2);fl.rotation.x=-PI/2;
  // sun through a window in the (unseen) left wall: an invisible sheet with openings casts the pattern
  {const W=new T.Shape();W.moveTo(-6,-3);W.lineTo(16,-3);W.lineTo(16,14);W.lineTo(-6,14);W.closePath();
   for(const[a,b]of[[1.55,2.08],[2.15,2.68],[2.9,3.6],[3.68,4.4]])for(const[c,d]of[[.25,.92],[.97,1.62],[1.67,2.3]]){const h=new T.Path();h.moveTo(a,c);h.lineTo(a,d);h.lineTo(b,d);h.lineTo(b,c);h.closePath();W.holes.push(h)}
   const m=new T.Mesh(new T.ShapeGeometry(W),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));m.rotation.y=-PI/2;m.position.x=-3.5;m.castShadow=true;S.add(m);
   for(const[w,h,x,y,z,rx]of[[9,12,-8,4,.06,0],[9,12,-8,.04,6,-PI/2]]){const k=new T.Mesh(new T.PlaneGeometry(w,h),m.material);k.position.set(x,y,z);k.rotation.x=rx;k.castShadow=true;S.add(k)}}
  const D=new T.Vector3(1,-.25,-.8).normalize(),SUNS=phone?3:4;
  for(let k=0;k<SUNS;k++){const a=k/SUNS*PI*2+.6,sun=new T.DirectionalLight('#ffe2c4',4.2/SUNS),d=D.clone().add(new T.Vector3(sin(a)*.008,cos(a)*.0125,-sin(a)*.0125)).normalize();
    sun.target.position.set(.3,1.6,1);sun.position.copy(sun.target.position).addScaledVector(d,-10);S.add(sun,sun.target);
    sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-3,near:.5,far:18});sun.shadow.radius=3;sun.shadow.normalBias=.02;sun.shadow.bias=-.0004}
  const fill=new T.DirectionalLight('#fff8f2',.6);fill.position.set(-2.5,4,5);S.add(fill);

  // soft contact shade
  const bc=document.createElement('canvas');bc.width=bc.height=128;{const x=bc.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,63);g.addColorStop(0,'rgba(58,34,18,.8)');g.addColorStop(.5,'rgba(58,34,18,.34)');g.addColorStop(1,'rgba(58,34,18,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
  const bt=new T.CanvasTexture(bc),items=[];
  const item=(o,delay,from,shade=[])=>{const g=new T.Group();for(const m of o){if(m.parent!==g)g.add(m)}S.add(g);
    const sh=shade.map(([w,d,x,y,z,k,up])=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:bt,transparent:true,opacity:k,depthWrite:false}));m.position.set(x,y,z);if(!up)m.rotation.x=-PI/2;m.userData.k=k;m.renderOrder=1;S.add(m);return m});
    items.push({g,sh,delay,from});return g};

  // rug
  const wool=photo('gilam',1.5);const rug=add(slab(3.02,.02,1.9),mat({map:wool,bumpMap:wool,bumpScale:2.2,color:'#e8e0da'}),.9,.012,1.07);
  item([rug],0,[0,0,.9],[[3.5,2.3,.9,.002,1.07,.35]]);
  // sofa
  const nub=photo('bukle',2.1),bou=mat({map:nub,color:'#dfd2c5',bumpMap:nub,bumpScale:2.4,sheen:.35,sheenRoughness:.7,sheenColor:new T.Color('#fff3e0')});
  const SX=.83,seat=add(block(2.1,.36,.86,3.6,5,150,46,(p,y,r)=>{if(p[2]>0)p[2]-=.05*(1-(p[0]/1.05)**2);if(y>0)p[1]+=.02*(1-r*r)}),bou,SX,.25,.64);
  const back=add(wrap(2.22,.64,.21,.07,.69),bou,SX,0,.79);
  const legM=mat({color:'#6b4429',roughness:.5}),lg=new T.CylinderGeometry(.022,.018,.09,20),legs=[[-.85,.92],[.85,.92],[-.85,.35],[.85,.35]].map(([x,z])=>add(lg,legM,SX+x,.045,z));
  const vel=photo('baxmal',1.6),terra=mat({map:vel,bumpMap:vel,bumpScale:.7,sheen:1,sheenRoughness:.36,roughness:.92}),teal=terra.clone();sheen(terra,new T.Color('#95400f'));sheen(teal,new T.Color('#123640'));
  const pg=pillow(.43,.43,.21),c1=add(pg,terra,SX-.79,.585,.47),c2=add(pillow(.47,.29,.18),teal,SX-.43,.525,.6),c3=add(pg,terra,SX+.7,.585,.47);
  c1.rotation.set(-.24,.26,.05);c2.rotation.set(-.26,.06,-.03);c3.rotation.set(-.24,-.24,-.06);
  item([seat,back,...legs,c1,c2,c3],2,[0,1,0],[[2.75,1.3,SX,.027,.62,.75],[2.6,1.1,SX,.42,.004,.4,1]]);
  // lamp
  const linen=photo('zigir',6,2.6),lin=mat({map:linen,color:'#f2eae4',bumpMap:linen,bumpScale:1,side:T.DoubleSide,emissive:'#ffcf96',emissiveIntensity:.08}),met=mat({color:'#4a3222',roughness:.42,metalness:.6}),LX=2.13,LZ=.3;
  item([add(new T.CylinderGeometry(.137,.143,.37,64,1,true),lin,LX,1.17,LZ),add(new T.CylinderGeometry(.008,.008,1.1,16),met,LX,.55,LZ),add(lathe([[.12,0],[.118,.014],[.1,.02],[0,.02]]),met,LX,0,LZ)],1,[0,1.4,0],[[.42,.42,LX,.003,LZ,.6]]);
  // table, vase, dried grass
  const wo=o=>mat({roughness:.5,clearcoat:.1,clearcoatRoughness:.5,color:'#ffeeda',...o}),w1=photo('yongoq',3,.8),w2=photo('yongoq',1.9),wood=wo({map:w1,bumpMap:w1,bumpScale:.8}),top=wo({map:w2,bumpMap:w2,bumpScale:.6});
  const TX=.78,TZ=1.1,tp=lathe([[0,.4],[.39,.4],[.409,.403],[.418,.414],[.418,.43],[.409,.441],[.39,.445],[0,.445]],96);{const p=tp.attributes.position,u=tp.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)*.9+.5,p.getX(i)*.9+.5)}
  const VZ=TZ-.03,vs=add(lathe([[0,0],[.045,0],[.056,.008],[.06,.03],[.06,.12],[.053,.145],[.032,.165],[.028,.178],[.033,.192],[.028,.192],[.023,.178]],48),mat({color:'#f3ece2',roughness:.38}),TX-.01,.446,VZ);
  const grass=[],gm=mat({color:'#84694f'}),fluff=mat({color:'#a98a6c',side:T.DoubleSide}),rr=rng(5),pts=[];
  for(let k=0;k<7;k++){const a=(k/7-.5)*2,ln=.24+rr()*.09,lx=a*.17,lz=(rr()-.5)*.14,c=new T.QuadraticBezierCurve3(new T.Vector3(0,.12,0),new T.Vector3(lx*.25,.2+ln*.45,lz*.3),new T.Vector3(lx*1.2,.19+ln*1.12-abs(a)*.07,lz));
    const st=new T.Mesh(new T.TubeGeometry(c,14,.0018,5),gm);st.castShadow=true;st.position.copy(vs.position);S.add(st);grass.push(st);
    for(let i=0;i<(phone?70:120);i++){const t=.5+.5*i/(phone?70:120),p=c.getPoint(t),g=c.getTangent(t),w=sin(PI*clamp((t-.46)/.56))*.072+.014;pts.push([p,g,w])}}
  const im=new T.InstancedMesh(new T.ConeGeometry(.0034,1,4),fluff,pts.length),o=new T.Object3D(),up=new T.Vector3(0,1,0);im.castShadow=true;
  pts.forEach(([p,g,w],i)=>{const a=rr()*PI*2,d=new T.Vector3(cos(a),0,sin(a)).multiplyScalar(.55+rr()*.4).addScaledVector(g,1).normalize(),l=w*(.7+rr()*.6);o.position.copy(p).addScaledVector(d,l/2);o.quaternion.setFromUnitVectors(up,d);o.scale.set(1,l,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.position.copy(vs.position);S.add(im);
  item([add(tp,top,TX,0,TZ),add(lathe([[0,.022],[.228,.022],[.236,.03],[.236,.4]],96),wood,TX,0,TZ),vs,im,...grass],3.2,[0,1.1,0],[[.95,.85,TX,.028,TZ,.8]]);
  // the armchair
  const ch=model(q);sheen(ch.fab,new T.Color('#8f3b0e'));sheen(ch.pip,new T.Color('#78310d'));ch.wd.color.set('#5d3a27');ch.C.scale.setScalar(.92);ch.C.position.set(1.56,.022,1.46);ch.C.rotation.y=-2.45;
  item([ch.C],4.4,[1.5,0,.3],[[1.1,1.05,1.56,.029,1.46,.85]]);

  // ---------- camera: the same lens as the photo, framed to the page ----------
  const F=1043,HY=250,eye=new T.Vector3(0,1.1,6.03),piv=new T.Vector3(.95,.5,.9),v={a:0,b:0,ta:0,tb:0};let W=1,H=1;
  function frame(){const A=W/H,w=min(1000,640+468*max(0,A-.98)),h=w/A,x1=1000+(A<1.75?14:0),y1=A>1.75?h+(563-h)*.78:570,x0=x1-w,y0=y1-h,n=.1;
    cam.projectionMatrix.makePerspective((x0-500)/F*n,(x1-500)/F*n,(HY-y0)/F*n,(HY-y1)/F*n,n,40,cam.coordinateSystem);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
  const off=new T.Vector3(),Y=new T.Vector3(0,1,0);
  function aim(){off.copy(eye).sub(piv).applyAxisAngle(Y,v.a);cam.position.copy(piv).add(off);cam.position.y+=v.b;cam.rotation.set(0,v.a,0);cam.updateMatrixWorld()}
  function size(){const b=cv.getBoundingClientRect();if(!b.width)return;W=b.width;H=b.height;R.setPixelRatio(min(devicePixelRatio||1,phone?2:W>1700?1.5:2));R.setSize(W,H,false);frame();need=true}
  let need=true,on=false,t0=0,fr=0,slow=0,last=0,drag=null,done=false;
  const SPAN=1.05,STEP=.27;
  function pose(t){done=true;for(const i of items){const x=clamp((t-.15-i.delay*STEP)/SPAN),k=(1-x)**3;if(x<1)done=false;i.g.visible=x>0;i.g.position.set(i.from[0]*k,i.from[1]*k,i.from[2]*k);for(const m of i.sh)m.material.opacity=m.userData.k*smooth(.45,1,x)}}
  function draw(){aim();R.render(S,cam)}
  function loop(now){if(!on)return;requestAnimationFrame(loop);const raw=(now-last)/1000,dt=min(.05,raw);last=now;
    if(!done){t0+=dt;pose(calm?99:t0);if(!phone||++fr%2||done)R.shadowMap.needsUpdate=true;need=true;
      if(raw>.045&&++slow===12){R.setPixelRatio(1.25);R.setSize(W,H,false)}}
    const k=1-Math.exp(-dt*6),a=v.ta-v.a,b=v.tb-v.b;if(abs(a)+abs(b)>.0003){v.a+=a*k;v.b+=b*k;need=true}
    if(need){need=false;draw()}}
  R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
  const lim=x=>clamp(x,-.62,.2);
  return{v,pose,draw,R,play(x){if(x&&!on){on=true;last=performance.now();need=true;requestAnimationFrame(loop)}else if(!x)on=false},
    see(a,b=0){v.a=v.ta=a;v.b=v.tb=b;R.shadowMap.needsUpdate=true;draw()},size,
    async ready(){await loaded();size();pose(calm?99:0);R.compile(S,cam);draw();new ResizeObserver(size).observe(cv)},
    controls(el){el.style.touchAction='pan-y';el.style.userSelect=el.style.webkitUserSelect='none';
      el.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;drag={x:e.clientX,y:e.clientY,a:v.ta,b:v.tb};el.setPointerCapture(e.pointerId)});
      el.addEventListener('pointermove',e=>{if(drag){v.ta=lim(drag.a-(e.clientX-drag.x)/W*(phone?1.1:.9));v.tb=clamp(drag.b+(e.clientY-drag.y)/H*.8,-.35,.7)}
        else if(e.pointerType==='mouse'&&!calm&&!el.dataset.held){v.ta=(e.clientX/W-.5)*-.09;v.tb=(e.clientY/H-.5)*.1}});
      const up=e=>{if(drag&&abs(e.clientX-drag.x)>8)el.dataset.held=1;drag=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}}}
