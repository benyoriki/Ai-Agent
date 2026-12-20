import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {ROOMS,WALLS,DESKS,SEATS,PLANTS,WORKERS,SEC,PATROLS,GX,DOORZ,workerPaths,auditPaths} from './layout.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tick=()=>new Promise(r=>setTimeout(r,16));
const prog=p=>{$('#pb').style.width=p+'%';$('#pp').textContent=p+'%'};

/* ---------- renderer, scene, kamera ---------- */
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.5,700);
const ctl=new OrbitControls(cam,R.domElement);
Object.assign(ctl,{enableDamping:true,dampingFactor:.08,minDistance:8,maxDistance:320,maxPolarAngle:1.45,screenSpacePanning:false,rotateSpeed:.8,zoomSpeed:.9});
ctl.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
const stage=$('#stage'),mob=()=>matchMedia('(max-width:820px)').matches;let sheetPx=0,fitView='iso';
const rs=()=>{const W=stage.clientWidth||1,H=stage.clientHeight||1,s=mob()?sheetPx:0;R.setSize(W,H,false);cam.aspect=W/(H+s);if(s)cam.setViewOffset(W,H+s,0,s,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();if(fitView&&T0)view(fitView,true)};
const vv=()=>{document.documentElement.style.setProperty('--vh',(window.visualViewport?visualViewport.height:innerHeight)+'px');$('#app').style.setProperty('--fh',$('#ctl').offsetHeight+'px')};
addEventListener('resize',vv);window.visualViewport&&visualViewport.addEventListener('resize',vv);vv();

/* ---------- helper ---------- */
const gc={},geo=(w,h,d)=>gc[[w,h,d]]||(gc[[w,h,d]]=new THREE.BoxGeometry(w,h,d));
const mc={},M=(c,o={})=>{const k=c+JSON.stringify(o);return mc[k]||(mc[k]=new THREE.MeshStandardMaterial({color:c,roughness:.7,...o}))};
const box=(w,h,d,x,y,z,m,p=S)=>{const o=new THREE.Mesh(geo(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const aniso=Math.min(4,R.capabilities.getMaxAnisotropy());
const tile=(a,b,line=3)=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle=a;g.fillRect(0,0,128,128);
 for(let i=0;i<260;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.035})`;g.fillRect(Math.random()*128,Math.random()*128,2,2)}
 g.strokeStyle=b;g.lineWidth=line;g.strokeRect(0,0,128,128);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;return t};
const scrM=M(0x0b1d3a,{emissive:0x2a7bff,emissiveIntensity:.9});
const glassM=new THREE.MeshStandardMaterial({color:0x9fd4ff,transparent:true,opacity:.4,roughness:.05,metalness:.2,emissive:0xffd68a,emissiveIntensity:0});
const lampM=M(0xfff2c0,{emissive:0xffe08a,emissiveIntensity:0});
const pick=[],PC=[];

/* ---------- cahaya ---------- */
const hemi=new THREE.HemisphereLight(0xdbeaff,0x4a6a40,.85);S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.position.set(90,75,70);sun.target.position.set(50,0,14);S.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<820?1024:2048,innerWidth<820?1024:2048);
Object.assign(sun.shadow.camera,{left:-80,right:80,top:55,bottom:-55,near:10,far:260});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
const fill=new THREE.DirectionalLight(0xaec8ff,.5);fill.position.set(-40,30,-30);S.add(fill);
const PL=[[8,4,5],[21,4,5],[34,4,5],[43.5,3.5,15]].map(([x,y,z])=>{const l=new THREE.PointLight(0xffe2b0,0,24,1.5);l.position.set(x,y,z);S.add(l);return l});

/* ---------- bangunan (dari layout.js) ---------- */
const WM={blue:M(0x2f4f8f,{roughness:.85}),white:M(0xf4f6fa,{roughness:.9}),cap:M(0xc9d3e6,{roughness:.6})};
function floor(i,a,b,h,sc=1.5,line){const r=ROOMS[i],t=tile(a,b,line);t.repeat.set(r.w/sc,r.dp/sc);const o=box(r.w,h,r.dp,r.cx,h/2,r.cz,new THREE.MeshStandardMaterial({map:t,roughness:.35,metalness:.05}));o.userData.room=i;pick.push(o)}
function wall([x1,z1,x2,z2,h]){const w=Math.abs(x2-x1)||.25,d=Math.abs(z2-z1)||.25,cx=(x1+x2)/2,cz=(z1+z2)/2,bl=Math.min(1,h);
 box(w,bl,d,cx,bl/2,cz,WM.blue);if(h>1)box(w+.02,h-1,d+.02,cx,1+(h-1)/2,cz,WM.white);box(w+.06,.05,d+.06,cx,h+.025,cz,WM.cap)}
const mon=(x,y,z)=>{PC.push([x,z]);box(.55,.34,.04,x,y,z,scrM)};
function desk(x,z,w){const h=w/2-.05;box(w,.08,.8,x,.75,z,M(0xa9734a,{roughness:.45}));
 [-h,h].forEach(s=>box(.06,.72,.7,x+s,.36,z,M(0x8a8f99,{metalness:.6,roughness:.4})));
 mon(x,1.07,z-.18);box(.06,.2,.06,x,.9,z-.18,M(0x333333));box(.42,.02,.14,x,.8,z+.25,M(0x222222));box(.2,.45,.4,x+w/2-.2,.5,z,M(0x1a1a22))}
function chair(x,z,c){box(.5,.06,.5,x,.45,z,M(c));box(.5,.5,.06,x,.75,z+.26,M(c));box(.06,.42,.06,x,.22,z,M(0x777777,{metalness:.7}));box(.4,.04,.4,x,.03,z,M(0x555555))}
function plant(x,z){box(.3,.3,.3,x,.15,z,M(0xdddddd));const o=new THREE.Mesh(new THREE.IcosahedronGeometry(.35,0),M(0x2f8f4a,{flatShading:true}));o.position.set(x,.65,z);o.castShadow=true;S.add(o)}
function buildOffice(){
 const g=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({map:(()=>{const t=tile('#3f7f3a','#3b7837',1);t.repeat.set(150,150);return t})(),roughness:1}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.position.set(50,0,14);S.add(g);
 const dk=(x1,z1,x2,z2)=>{const t=tile('#7a6550','#56463a',4);t.repeat.set((x2-x1)/1.2,(z2-z1)/1.2);box(x2-x1,.08,z2-z1,(x1+x2)/2,.04,(z1+z2)/2,new THREE.MeshStandardMaterial({map:t,roughness:.8}))};
 dk(0,10,48,13);dk(40,13,48,19);
 const rt=tile('#2d3037','#2a2d33',0);rt.repeat.set(30,4);
 const road=box(66,.1,10,77,.05,24,new THREE.MeshStandardMaterial({map:rt,roughness:.95}));road.userData.room=8;pick.push(road);
 box(66,.12,.3,77,.06,19.15,M(0xcfd3da));box(66,.12,.3,77,.06,28.85,M(0xcfd3da));
 for(let x=48;x<108;x+=4)box(2,.12,.2,x,.07,24,M(0xf2c230));
 floor(0,'#4f9a62','#2f6a40',.1);floor(1,'#dfe5ee','#a9b6c9',.1);floor(2,'#dfe5ee','#a9b6c9',.1);floor(3,'#e6e9ef','#b9c2d1',.1);
 floor(4,'#c9f0ef','#84c7c4',.14,.8);floor(5,'#e6e9ef','#b9c2d1',.1);floor(6,'#dfe5ee','#a9b6c9',.1);floor(7,'#cfd6e2','#9aa8c0',.18);
 WALLS.forEach(wall);
 [2,7,13,20,24.7,31,36].forEach(x=>box(1.6,.9,.05,x,2,.16,glassM));
 // musola
 box(3,.9,.3,2,.5,.3,M(0xd4a838,{metalness:.5,roughness:.4}));
 [[1,7],[2.2,7],[3.2,7],[1,4.5],[2.2,4.5],[3.2,4.5]].forEach(([x,z],k)=>box(.7,.03,1.4,x-.1,.12,z,M(k%2?0x1f7a4a:0x0f5a3a)));
 DESKS.forEach(([x,z,w])=>desk(x,z,w));
 SEATS.forEach(([x,z],k)=>chair(x,z+.05,[0x23324f,0x3d5a99,0x2a6f6a][k%3]));
 PLANTS.forEach(([x,z])=>plant(x,z));
 // toilet
 [23.2,25.4].forEach(x=>{box(.4,.4,.5,x,.35,.5,M(0xffffff,{roughness:.2}));box(.4,.5,.2,x,.6,.2,M(0xffffff,{roughness:.2}))});
 box(.7,.12,.4,24.2,.9,.25,M(0xffffff,{roughness:.2}));box(.1,.8,.1,24.2,.45,.25,M(0xaaaaaa,{metalness:.7}));
 // tangga
 for(let i=0;i<12;i++){const s=box(1.9,(i+1)*.26,.55,27,(i+1)*.13,7.6-i*.55,M(i%2?0xe4e8ef:0xd3d9e3));s.userData.room=5;pick.push(s)}
 box(1.9,3.12,1.1,27,1.56,.55,M(0xe4e8ef));box(.05,.1,7.4,27.97,1.5,4.2,M(0x8a8f99,{metalness:.7}));
 // pos security
 box(1.4,.8,.7,43.5,.75,13.9,M(0xa9734a));
 // gerbang
 box(.8,2.4,.8,GX,1.2,19.6,WM.blue);box(.8,2.4,.8,GX,1.2,28.4,WM.blue);box(.8,2.4,.8,48,1.2,10.6,WM.blue);box(.8,2.4,.8,110,1.2,19,WM.blue);
 const gate=box(.15,1.7,8,GX,1.1,24,M(0xcfd6e6,{metalness:.6,roughness:.35}));gate.castShadow=false;
 for(let x=50;x<108;x+=14){box(.12,4,.12,x,2,29.8,M(0x555555));const l=new THREE.Mesh(new THREE.SphereGeometry(.3,8,8),lampM);l.position.set(x,4.1,29.8);S.add(l)}
 [[-6,18],[-3,30],[12,24],[20,30],[52,34],[70,34],[88,34],[95,14],[60,5],[80,6],[8,-6],[30,-6],[50,-2],[15,-9],[40,-9],[70,-9],[95,-9],[104,10],[100,36],[-8,8]].forEach(([x,z])=>{const s=rnd(.9,1.4);box(.3*s,1.6*s,.3*s,x,.8*s,z,M(0x6b4a2f));const f=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6*s,1),M(0x2a7a3a,{flatShading:true}));f.position.set(x,2.8*s,z);f.castShadow=true;S.add(f)});
 box(40,.5,.6,20,.25,14,M(0x2c6e36));
 box(66,.14,2.2,77,.07,30.2,M(0xc7ccd6,{roughness:.8}));box(66,.16,.2,77,.08,29.05,M(0xe8ebf1));box(40,.12,1.6,20,.06,15.4,M(0xc7ccd6,{roughness:.8}));
 [-8,6,18,30,38].forEach(x=>{box(.1,.9,.1,x,.45,16.4,M(0x444444));const l=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),lampM);l.position.set(x,.95,16.4);S.add(l)});
 wall([-10,-12,112,-12,1.2]);wall([-10,-12,-10,34,1.2]);wall([112,-12,112,34,1.2]);
 for(let x=2;x<40;x+=4)plant(x,-1.3);
 return gate;
}

/* ---------- karakter ---------- */
const SK=[0xf1c9a5,0xd9a47c,0xb98059,0x8d5a3b],HR=[0x1a1a1a,0x2b1b12,0x3b2a20,0x111111];
const SHIRT=[0x1e5fbf,0xe0e8f5,0x3aa0c8,0x2a3a5c,0xd9d9d9,0x4a7bd0,0x8fb4e8,0x1c2a45,0x5cb8a5,0x7a8fb5,0xeeeeee,0x3d6fb3];
function mkChar(i){
 const g=new THREE.Group(),sh=M(SHIRT[i]),sk=M(SK[i%4]),pa=M(i%3?0x22304a:0x3a3a44),hair=M(HR[i%4]),P=(w,h,d,m,x,y,z,p)=>box(w,h,d,x,y,z,m,p);
 const leg=s=>{const t=new THREE.Group();t.position.set(s*.1,.92,0);P(.15,.44,.17,pa,0,-.22,0,t);const k=new THREE.Group();k.position.y=-.44;P(.13,.4,.15,pa,0,-.2,0,k);P(.15,.08,.27,M(0x15151b),0,-.43,.05,k);t.add(k);t.k=k;g.add(t);return t};
 const T=new THREE.Group();T.position.y=.95;g.add(T);
 P(.38,.52,.22,sh,0,.2,0,T);P(.39,.05,.23,M(0x222222),0,-.03,0,T);P(.1,.05,.1,sk,0,.5,0,T);
 const arm=s=>{const u=new THREE.Group();u.position.set(s*.26,.45,0);P(.11,.28,.13,sh,0,-.14,0,u);const e=new THREE.Group();e.position.y=-.28;P(.1,.26,.12,sk,0,-.13,0,e);P(.09,.09,.09,sk,0,-.29,0,e);u.add(e);u.e=e;T.add(u);return u};
 const hd=new THREE.Group();hd.position.y=.6;T.add(hd);
 P(.22,.24,.22,sk,0,.1,0,hd);P(.24,.1,.24,hair,0,.22,-.01,hd);P(.24,.2,.06,hair,0,.1,-.1,hd);[-.055,.055].forEach(x=>P(.035,.035,.02,M(0x111111),x,.12,.115,hd));
 S.add(g);return{g,T,hd,legs:[leg(-1),leg(1)],arms:[arm(-1),arm(1)],sit:0,wa:0,v:0,ph:rnd(0,6),ph0:rnd(0,6),mode:'idle',q:[],cur:null,room:0,pi:0};
}
const CH=[];
function addWorker(w,i){
 const c=mkChar(CH.length),p=workerPaths(w,i),s=SEATS[w[1]];c.room=w[0];c.seat=1;c.home=s;c.hr=Math.PI;
 c.refill=()=>{c.q=[{k:'work',d:rnd(15,35)},{k:'walk',p:p.out},{k:'idle',d:rnd(3,8)},{k:'walk',p:p.back}]};CH.push(c);
}
function buildChars(){
 WORKERS.forEach(addWorker);
 PATROLS.forEach(p=>{const c=mkChar(CH.length);c.room=p.room;c.home=p.home;c.hr=0;c.refill=()=>p.pts.forEach(q=>c.q.push({k:'walk',p:[q]},{k:'idle',d:rnd(2,6)}));CH.push(c)});
 const c=mkChar(CH.length),s=SEATS[SEC.seat];c.room=SEC.room;c.seat=1;c.home=s;c.hr=Math.PI;
 c.refill=()=>{c.q=[{k:'work',d:rnd(20,40)},{k:'walk',p:SEC.out},{k:'idle',d:rnd(3,6)},{k:'walk',p:SEC.back}]};CH.push(c);
}
const turn=(o,a,f)=>{const d=((a-o.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;o.rotation.y+=d*Math.min(1,f)};
function upd(c,dt,t){
 const g=c.g;
 if(!c.cur){if(!c.q.length)c.refill();c.cur=c.q.shift();c.pi=0}
 const a=c.cur;
 if(a.k==='walk'){
  c.mode='walk';
  if(c.sit>.02){c.sit=Math.max(0,c.sit-dt*2.2);c.v+=-c.v*Math.min(1,dt*8)}
  else{const p=a.p[c.pi],dx=p[0]-g.position.x,dz=p[1]-g.position.z,d=Math.hypot(dx,dz);
   if(d<.1){if(++c.pi>=a.p.length)c.cur=null}
   else{const ang=Math.atan2(dx,dz),err=Math.abs(((ang-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI);
    turn(g,ang,dt*7);const last=c.pi===a.p.length-1,tv=(err>.7?.15:1)*1.7*(last?Math.min(1,d/.6+.3):1);
    c.v+=(tv-c.v)*Math.min(1,dt*6);const st=Math.min(d,c.v*dt);g.position.x+=dx/d*st;g.position.z+=dz/d*st}}
 }else{c.mode=a.k;c.v+=-c.v*Math.min(1,dt*8);if(a.k==='work'){c.sit=Math.min(1,c.sit+dt*2.2);turn(g,Math.PI,dt*6)}if((a.d-=dt)<=0)c.cur=null}
 c.ph+=dt*c.v*.75;c.wa=Math.min(1,c.v/1.0);
 const w=c.wa,s=c.sit,p=c.ph*6,sn=Math.sin(p),cs=Math.cos(p),ty=Math.sin(t*13+c.ph0)*.08,br=Math.sin(t*1.6+c.ph0)*.012;
 g.position.y=-.38*s+Math.abs(cs)*.035*w;
 const[l0,l1]=c.legs,[a0,a1]=c.arms;
 l0.rotation.x=sn*.65*w*(1-s)-1.45*s;l1.rotation.x=-sn*.65*w*(1-s)-1.45*s;
 l0.k.rotation.x=Math.max(0,cs)*.9*w*(1-s)+1.45*s;l1.k.rotation.x=Math.max(0,-cs)*.9*w*(1-s)+1.45*s;
 a0.rotation.x=-sn*.55*w*(1-s)-.55*s+ty*s;a1.rotation.x=sn*.55*w*(1-s)-.55*s-ty*s;
 const eb=-(.15+.35*w)*(1-s);a0.e.rotation.x=eb-(.95+ty*3)*s;a1.e.rotation.x=eb-(.95-ty*3)*s;
 c.T.rotation.set(.06*w+.14*s+br,-sn*.06*w,sn*.035*w);
 c.hd.rotation.set(.2*s-.06*w,Math.sin(t*.6+c.ph0)*(.35-.25*s)*(1-w),0);
}

/* ---------- kendaraan ---------- */
const VH=[];
function wheel(p,x,z,r){const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.3,12),M(0x111111));w.rotation.x=Math.PI/2;w.position.set(x,r,z);w.castShadow=true;p.add(w)}
function mkVehicle(kind,delay,stopX){
 const g=new THREE.Group(),truck=kind==='truck';
 if(truck){box(5.2,2.5,2.3,-1.2,2.1,0,M(0x2f5db3),g);box(1.7,1.9,2.3,2.4,1.55,0,M(0xf4f6fa),g);box(.05,.7,2,3.27,1.9,0,glassM,g);[-3,-1.8,2.3].forEach(x=>{wheel(g,x,1.1,.5);wheel(g,x,-1.1,.5)})}
 else{box(3.2,1.4,1.8,-.3,1.15,0,M(0xf4f6fa),g);box(1.4,1.1,1.8,1.9,.95,0,M(0x2f5db3),g);box(.05,.6,1.6,2.62,1.1,0,glassM,g);[-1.2,1.6].forEach(x=>{wheel(g,x,.9,.38);wheel(g,x,-.9,.38)})}
 S.add(g);VH.push({g,pts:[[112,22.5],[stopX,22.5,truck?4:3],[stopX-3,24],[stopX+1,25.5],[112,25.5]],delay,sp:truck?7:9,gap:truck?14:12,i:1,w:delay});
}
function vup(v,dt){
 if(v.w>0){v.w-=dt;return}
 const p=v.pts[v.i],g=v.g,dx=p[0]-g.position.x,dz=p[1]-g.position.z,d=Math.hypot(dx,dz);
 if(d<.25){if(p[2])v.w=p[2];if(++v.i>=v.pts.length){v.i=1;g.position.set(v.pts[0][0],0,v.pts[0][1]);g.rotation.y=Math.PI;v.w=v.gap}return}
 const st=Math.min(d,v.sp*dt);g.position.x+=dx/d*st;g.position.z+=dz/d*st;turn(g,Math.atan2(-dz,dx),dt*3);
}

/* ---------- siang / malam ---------- */
let night=false;
function setMode(n){
 night=n;const bg=new THREE.Color(n?0x070d1c:0x9cc8ee);S.background=bg;S.fog=new THREE.Fog(bg,170,430);
 hemi.intensity=n?.35:.85;sun.intensity=n?.18:2.4;sun.color.set(n?0x7f9cff:0xfff0d8);fill.intensity=n?.15:.5;
 lampM.emissiveIntensity=n?2.5:0;glassM.emissiveIntensity=n?.9:0;PL.forEach(l=>l.intensity=n?55:0);
 $$('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===(n?'night':'day')));
}

/* ---------- kamera ---------- */
const T0=V(38,0,14),DIR={iso:[-.2,.72,.66],top:[0,1,.001],front:[0,.25,1],side:[1,.28,.02]},FIT={iso:[40,21],top:[40,17],front:[40,8],side:[19,8]};
new ResizeObserver(rs).observe(stage);
let goal=null,sel=-1,paused=false,speed=1;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,kf=()=>Math.max(1,1.15/cam.aspect);
function fly(p,t,d=1.1){goal={p,t,p0:cam.position.clone(),t0:ctl.target.clone(),u:0,d}}
function view(n,snap){fitView=n;const d=V(...DIR[n]).normalize(),[hw,hh]=FIT[n],tv=Math.tan(cam.fov*Math.PI/360),p=T0.clone().addScaledVector(d,Math.max(hw/(tv*cam.aspect),hh/tv)*1.08);
 if(snap){goal=null;cam.position.copy(p);ctl.target.copy(T0)}else fly(p,T0.clone())}
function zoom(f){fitView=null;const v=cam.position.clone().sub(ctl.target),l=THREE.MathUtils.clamp(v.length()*f,ctl.minDistance,ctl.maxDistance);fly(ctl.target.clone().add(v.setLength(l)),ctl.target.clone(),.35)}
ctl.addEventListener('start',()=>{goal=null;fitView=null});

/* ---------- UI ---------- */
const hlPlane=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.35,depthWrite:false})),
 hlEdge=new THREE.LineSegments(new THREE.EdgesGeometry(geo(1,1,1)),new THREE.LineBasicMaterial({color:0x3de0ff})),hl=new THREE.Group();
hl.add(hlPlane,hlEdge);hl.visible=false;S.add(hl);
const info=$('#info'),list=$('#rl'),IC=['🕌','💻','🗂','🌿','🚻','🪜','💳','🛡','🚧'],lab=$('#labels'),badges=[];
ROOMS.forEach((r,i)=>{
 const b=document.createElement('button');b.innerHTML=`<em>${i+1}</em><span>${IC[i]}</span>${r.n}`;b.onclick=()=>{select(i);$('#rooms').classList.remove('open')};list.append(b);r.btn=b;
 const d=document.createElement('div');d.className='badge';d.textContent=i+1;d.onclick=()=>select(i);lab.append(d);badges.push(d);
});
const lp=ROOMS.map(r=>V(r.cx,r.h+.6,r.cz));lp[8].set(GX,3.4,24);
function sheet(){clearTimeout(sheet.t);sheet.t=setTimeout(()=>{sheetPx=mob()&&sel>=0&&!info.classList.contains('shut')?info.offsetHeight:0;rs()},350)}
function select(i,f=true){
 sel=i;const r=ROOMS[i];hl.visible=true;hlPlane.scale.set(r.w,1,r.dp);hlPlane.position.set(r.cx,.3,r.cz);hlEdge.scale.set(r.w,r.h,r.dp);hlEdge.position.set(r.cx,r.h/2,r.cz);
 ROOMS.forEach((q,j)=>{q.btn.classList.toggle('on',j===i);badges[j].classList.toggle('on',j===i)});
 $('#in').textContent=`0${i+1}. ${r.n}`;$('#id').textContent=r.d;$('#is').textContent=r.s?r.s+' orang':'-';$('#ic').textContent=r.c?r.c+' unit':'-';$('#it').textContent=r.stat;
 info.classList.remove('shut','peek','exp');sheet();refresh();
 if(f){const tv=Math.tan(cam.fov*Math.PI/360),hw=Math.min(r.w,26)/2+4,hh=r.dp/2+3,dist=Math.max(18,Math.max(hw/(tv*cam.aspect),hh/tv)*1.05),c=V(r.cx,0,r.cz);fitView=null;fly(c.clone().addScaledVector(V(...DIR.iso).normalize(),dist),c,1.2)}
}
function refresh(){
 if(sel<0)return;const r=ROOMS[sel];
 if(!r.s){$('#ia').textContent=paused?'Dijeda':'-';return}
 const w=CH.filter(c=>c.room===sel&&c.mode==='work').length;
 $('#ia').textContent=paused?'Simulasi dijeda':`${w} duduk, ${r.s-w} bergerak`;
}
$('#fo').onclick=()=>sel>=0&&select(sel);
$('#bk').onclick=()=>{sel=-1;hl.visible=false;info.classList.add('peek');info.classList.remove('exp');sheet();ROOMS.forEach((q,j)=>{q.btn.classList.remove('on');badges[j].classList.remove('on')});$('#in').textContent='Pilih ruangan';$('#id').textContent='Ketuk nomor ruangan atau daftar untuk melihat detail.';['#is','#ic','#it','#ia'].forEach(s=>$(s).textContent='-');view('iso')};
$('#tg').onclick=()=>{info.classList.remove('shut');if(info.classList.contains('peek'))info.classList.remove('peek');else if(info.classList.contains('exp')){info.classList.remove('exp');info.classList.add('peek')}else info.classList.add('exp');sheet()};
$('#ix').onclick=()=>{info.classList.add('shut');sheet()};
$('#rm').onclick=()=>$('#rooms').classList.toggle('open');$('#rx').onclick=()=>$('#rooms').classList.remove('open');
const fsb=$('#fs');if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)fsb.style.display='none';
fsb.onclick=()=>{const d=document,e=d.documentElement;d.fullscreenElement?d.exitFullscreen():(e.requestFullscreen||e.webkitRequestFullscreen).call(e)};
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY,performance.now()]);
R.domElement.addEventListener('pointerup',e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6||performance.now()-down[2]>500)return;
 const rc=R.domElement.getBoundingClientRect();pt.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(pt,cam);
 const h=ray.intersectObjects(pick,false)[0];if(h)select(h.object.userData.room);
});
$$('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;v==='in'?zoom(.7):v==='out'?zoom(1.4):view(v)});
$$('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m==='night'));
$$('[data-s]').forEach(b=>b.onclick=()=>{speed=+b.dataset.s;$$('[data-s]').forEach(x=>x.classList.toggle('on',x===b))});
const setRun=p=>{paused=p;$('#run').textContent=p?'PAUSED':'RUNNING';$('#play').classList.toggle('on',!p);$('#pause').classList.toggle('on',p);refresh()};
$('#play').onclick=()=>setRun(false);$('#pause').onclick=()=>setRun(true);$('#reset').onclick=()=>{resetSim();setRun(false)};
setInterval(()=>{const d=new Date();$('#clk').textContent=d.toLocaleTimeString('id-ID',{hour12:false});$('#dt').textContent=d.toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})},1000);

/* ---------- simulasi & audit ---------- */
let tt=0,gateO=0,gate;
function resetSim(){
 CH.forEach(c=>{c.g.position.set(c.home[0],0,c.home[1]);c.g.rotation.y=c.hr;c.q=[];c.wa=0;c.v=0;c.pi=0;c.sit=c.seat?1:0;c.cur=c.seat?{k:'work',d:rnd(3,25)}:{k:'idle',d:rnd(.5,6)}});
 VH.forEach(v=>{v.i=1;v.w=v.delay;v.g.position.set(v.pts[0][0],0,v.pts[0][1]);v.g.rotation.y=Math.PI});tt=0;
}
window.__audit=()=>{
 const o={karakter:CH.length,komputer:PC.length,area:ROOMS.length,
  perRuang:ROOMS.map((r,i)=>({n:r.n,orang:CH.filter(c=>c.room===i).length,pc:PC.filter(p=>p[0]>=r.b[0]&&p[0]<=r.b[2]&&p[1]>=r.b[1]&&p[1]<=r.b[3]).length,harapan:[r.s,r.c]})),jalur:auditPaths()};
 o.ok=o.karakter===12&&o.komputer===9&&o.area===9&&o.jalur.ok&&o.perRuang.every(x=>x.orang===x.harapan[0]&&x.pc===x.harapan[1]);
 console[o.ok?'log':'error']('AUDIT',o);return o;
};
const clk=new THREE.Clock(),v3=V(0,0,0);let rt=0;
function loop(){
 requestAnimationFrame(loop);
 const rdt=Math.min(clk.getDelta(),.1),dt=paused?0:rdt*speed;tt+=dt;
 if(goal){goal.u=Math.min(1,goal.u+rdt/goal.d);const e=ease(goal.u);cam.position.lerpVectors(goal.p0,goal.p,e);ctl.target.lerpVectors(goal.t0,goal.t,e);if(goal.u>=1)goal=null}
 ctl.update();
 CH.forEach(c=>upd(c,dt,tt));VH.forEach(v=>vup(v,dt));
 const near=VH.some(v=>Math.abs(v.g.position.x-GX)<14);gateO+=((near?1:0)-gateO)*Math.min(1,dt*2);gate.position.z=24+gateO*8.5;
 lp.forEach((p,i)=>{v3.copy(p).project(cam);const b=badges[i];b.style.display=v3.z<1?'grid':'none';b.style.transform=`translate(${(v3.x*.5+.5)*stage.clientWidth}px,${(-v3.y*.5+.5)*stage.clientHeight}px)`});
 if((rt+=rdt)>.5){rt=0;refresh()}
 R.render(S,cam);
}
(async()=>{
 prog(10);await tick();gate=buildOffice();prog(45);await tick();
 buildChars();prog(70);await tick();
 mkVehicle('truck',2,52);mkVehicle('van',22,55);prog(90);await tick();
 setMode(false);resetSim();setRun(false);
 view('iso',true);
 const a=window.__audit();if(!a.ok)console.warn('Audit gagal, lihat console');
 prog(100);await tick();$('#splash').classList.add('out');loop();
})().catch(e=>{console.error(e);$('#pp').textContent='Gagal memuat: '+e.message});
