import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {CART,hitBox,ROOMS,WALLS,DESKS,SEATS,PLANTS,WORKERS,SEC,GX,NODES,RACK,SPOTS,pt,graphRoute,seatExit,auditPaths,ROAD,LOT,LANE,CHECK,BAYS,DOOR,BAYLIST,catPt,PRINTER} from './layout.js';
import {ROSTER,DIVISIONS,rosterOK} from './roster.js';
import {ACT} from './activities.js';
import {Scheduler} from './scheduler.js';
import {Dialogue,DB,validateDB,leaveLine,backLine,replyLine} from './dialogues.js';
import {buildParking,buildFurniture,makeVehicleMesh,syncVehicle} from './scenery.js';
import {Vehicle,SPEC as SPEC_} from './vehicles.js';
import {DRIVERS} from './visit.js';
import {Traffic} from './traffic.js';
import {OB_ROSTER,OB_DIV,obOK,CAT} from './ob_roster.js';
import {ObCrew,OB_ACT} from './ob_activities.js';
import {CatBrain} from './cat_behavior.js';
import {CAT_LABEL,meowSound} from './cat.js';
import * as MD from './models.js';
import {Events,EVENT_LIST} from './events.js';
import {createMonitors} from './monitors.js';
import {initUpdater} from './updater.js';
import {state as ST,set as setSet,onChange,fmtT,parseT} from './settings.js';
import * as store from './storage.js';
import {initUI} from './ui.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tick=()=>new Promise(r=>setTimeout(r,16));
const prog=p=>{window.__SPL&&window.__SPL.real(p)},stp=(id,ok=true,why='')=>{try{window.__SPL&&window.__SPL.step(id,ok,why)}catch(e){}};

/* ---------- renderer, scene, kamera ---------- */
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.5,700);
const ctl=new OrbitControls(cam,R.domElement);
Object.assign(ctl,{enableDamping:true,dampingFactor:.08,minDistance:2.5,maxDistance:200,maxPolarAngle:1.45,screenSpacePanning:false,rotateSpeed:.8,zoomSpeed:1.3,zoomToCursor:true});
ctl.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
const stage=$('#stage'),mob=()=>document.body.classList.contains('m');let sheetPx=0,fitView='iso';
const rs=()=>{const W=stage.clientWidth||1,H=stage.clientHeight||1,s=mob()?sheetPx:0;R.setSize(W,H,false);cam.aspect=W/(H+s);if(s)cam.setViewOffset(W,H+s,0,s,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();if(fitView&&T0)view(fitView,true)};
const vv=()=>{document.documentElement.style.setProperty('--vh',(window.visualViewport?visualViewport.height:innerHeight)+'px');$('#app').style.setProperty('--fh','0px')};
addEventListener('resize',vv);window.visualViewport&&visualViewport.addEventListener('resize',vv);vv();

/* ---------- helper ---------- */
const gc={},geo=(w,h,d)=>gc[[w,h,d]]||(gc[[w,h,d]]=new THREE.BoxGeometry(w,h,d));
const mc={},M=(c,o={})=>{const k=c+JSON.stringify(o);return mc[k]||(mc[k]=new THREE.MeshStandardMaterial({color:c,roughness:.7,...o}))};
const box=(w,h,d,x,y,z,m,p=S)=>{const o=new THREE.Mesh(geo(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const aniso=Math.min(4,R.capabilities.getMaxAnisotropy());
const tile=(a,b,line=3)=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle=a;g.fillRect(0,0,128,128);
 for(let i=0;i<260;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.035})`;g.fillRect(Math.random()*128,Math.random()*128,2,2)}
 g.strokeStyle=b;g.lineWidth=line;g.strokeRect(0,0,128,128);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;return t};
const scC=document.createElement('canvas');scC.width=64;scC.height=40;const scG=scC.getContext('2d'),scT=new THREE.CanvasTexture(scC);scT.colorSpace=THREE.SRGBColorSpace;let scL=0;
const scrM=new THREE.MeshStandardMaterial({color:0x0b1d3a,emissive:0xffffff,emissiveMap:scT,emissiveIntensity:1.1,roughness:.3});
function drawScr(t){if(t-scL<.3)return;scL=t;scG.fillStyle='#061634';scG.fillRect(0,0,64,40);for(let i=0;i<6;i++){scG.fillStyle=i%3?'#2f7bff':'#3de0ff';scG.fillRect(4,5+i*6,6+(Math.sin(t*1.3+i*1.7)+1)*24,3)}scG.fillStyle='#ffffff';scG.fillRect(52,4,8,8);scT.needsUpdate=true}
const glassM=new THREE.MeshStandardMaterial({color:0x9fd4ff,transparent:true,opacity:.4,roughness:.05,metalness:.2,emissive:0xffd68a,emissiveIntensity:0});
const lampM=M(0xfff2c0,{emissive:0xffe08a,emissiveIntensity:0});
const pick=[],PC=[],CUT=[],CUTB=[],GLS=[],CAB=[],BPL=[];

/* ---------- cahaya ---------- */
const hemi=new THREE.HemisphereLight(0xdbeaff,0x4a6a40,.85);S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.position.set(90,75,70);sun.target.position.set(50,0,14);S.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<820?1024:2048,innerWidth<820?1024:2048);
Object.assign(sun.shadow.camera,{left:-80,right:80,top:55,bottom:-55,near:10,far:260});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
const fill=new THREE.DirectionalLight(0xaec8ff,.5);fill.position.set(-40,30,-30);S.add(fill);
const PL=[[8,4,5],[21,4,5],[34,4,5],[43.5,3.5,15]].map(([x,y,z])=>{const l=new THREE.PointLight(0xffe2b0,0,24,1.5);l.position.set(x,y,z);S.add(l);return l});

/* ---------- bangunan (dari layout.js) ---------- */
const WM={blue:M(0x2f4f8f,{roughness:.85}),white:M(0xf4f6fa,{roughness:.9}),cap:M(0x7fe8ff,{emissive:0x3de0ff,emissiveIntensity:.9,roughness:.4})};
function floor(i,a,b,h,sc=1.5,line){const r=ROOMS[i],t=tile(a,b,line);t.repeat.set(r.w/sc,r.dp/sc);const o=box(r.w,h,r.dp,r.cx,h/2,r.cz,new THREE.MeshStandardMaterial({map:t,roughness:.35,metalness:.05}));o.userData.room=i;pick.push(o)}
function wall([x1,z1,x2,z2,h]){const w=Math.abs(x2-x1)||.25,d=Math.abs(z2-z1)||.25,cx=(x1+x2)/2,cz=(z1+z2)/2,bl=Math.min(1,h);
 box(w,bl,d,cx,bl/2,cz,WM.blue);const up=h>1?box(w+.02,h-1,d+.02,cx,1+(h-1)/2,cz,WM.white):null,cp=box(w+.06,.05,d+.06,cx,h+.025,cz,WM.cap);if(up&&z1===z2&&(z1===10||z1===7))CUT.push({up,cp,h});if(up&&z1===z2&&z1===0)CUTB.push({up,cp,h})}
const MON=[],mon=(x,y,z)=>{PC.push([x,z]);MON.push(box(.55,.34,.04,x,y,z,scrM))};
function desk(x,z,w){const h=w/2-.05;box(w,.08,.8,x,.75,z,M(0xa9734a,{roughness:.45}));
 [-h,h].forEach(s=>box(.06,.72,.7,x+s,.36,z,M(0x8a8f99,{metalness:.6,roughness:.4})));
 mon(x,1.07,z-.18);box(.06,.2,.06,x,.9,z-.18,M(0x333333));box(.42,.02,.14,x,.8,z+.25,M(0x222222));box(.2,.45,.4,x+w/2-.2,.5,z,M(0x1a1a22))}
function chair(x,z,c){box(.5,.06,.5,x,.45,z,M(c));box(.5,.5,.06,x,.75,z+.26,M(c));box(.06,.42,.06,x,.22,z,M(0x777777,{metalness:.7}));box(.4,.04,.4,x,.03,z,M(0x555555))}
function plant(x,z,back){box(.3,.3,.3,x,.15,z,M(0xdddddd));const o=new THREE.Mesh(new THREE.IcosahedronGeometry(.35,0),M(0x2f8f4a,{flatShading:true}));o.position.set(x,.65,z);o.castShadow=true;S.add(o);if(back)BPL.push(o)}
let VM={},monLib=null;
function buildOffice(){
 const g=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({map:(()=>{const t=tile('#12254f','#1e4a8c',1);t.repeat.set(250,250);return t})(),roughness:1}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.position.set(50,0,14);S.add(g);
 {const t=tile('#d3dcea','#a9c6e8',2);t.repeat.set(60,24);box(55,.04,27,22.5,.02,8.5,new THREE.MeshStandardMaterial({map:t,roughness:.9}))}
 const dk=(x1,z1,x2,z2)=>{const t=tile('#7a6550','#56463a',4);t.repeat.set((x2-x1)/1.2,(z2-z1)/1.2);box(x2-x1,.08,z2-z1,(x1+x2)/2,.04,(z1+z2)/2,new THREE.MeshStandardMaterial({map:t,roughness:.8}))};
 dk(0,10,48,13);dk(40,13,48,19);
 const rt=tile('#2d3037','#2a2d33',0);rt.repeat.set(30,4);
 rt.repeat.set(41,4);const road=box(82,.1,10,85,.05,24,new THREE.MeshStandardMaterial({map:rt,roughness:.95}));road.userData.room=8;pick.push(road);
 box(82,.12,.3,85,.06,19.15,M(0xcfd3da));box(82,.12,.3,85,.06,28.85,M(0xcfd3da));
 for(let x=48;x<124;x+=4)box(2,.12,.2,x,.07,24,M(0xf2c230));
 floor(0,'#4f9a62','#2f6a40',.1);
 {const r0=ROOMS[0],t=tile('#dfe5ee','#a9b6c9');t.repeat.set(r0.w/1.5,2);box(r0.w,.12,3,r0.cx,.06,8.5,new THREE.MeshStandardMaterial({map:t,roughness:.35}))}floor(1,'#dfe5ee','#a9b6c9',.1);floor(2,'#dfe5ee','#a9b6c9',.1);floor(3,'#e6e9ef','#b9c2d1',.1);
 floor(4,'#c9f0ef','#84c7c4',.14,.8);floor(5,'#e6e9ef','#b9c2d1',.1);floor(6,'#dfe5ee','#a9b6c9',.1);floor(7,'#cfd6e2','#9aa8c0',.18);
 WALLS.forEach(wall);
 [2,7,13,20,24.7,31,36].forEach(x=>GLS.push(box(1.6,.9,.05,x,2,.16,glassM)));
 GLS.push(box(.05,.9,1.6,40.02,2,5,glassM));
 // musola
 box(3,.9,.3,2,.5,.3,M(0xd4a838,{metalness:.5,roughness:.4}));
 [[1,5.9],[2.2,5.9],[3.2,5.9],[1,4.2],[2.2,4.2],[3.2,4.2]].forEach(([x,z],k)=>box(.7,.03,1.4,x-.1,.12,z,M(k%2?0x1f7a4a:0x0f5a3a)));
 DESKS.forEach(([x,z,w])=>desk(x,z,w));
 SEATS.forEach(([x,z],k)=>chair(x,z+.05,[0x23324f,0x3d5a99,0x2a6f6a][k%3]));
 PLANTS.forEach(([x,z])=>plant(x,z));
 [6,8,12.7,15,33,36.4,39].forEach(x=>{const cg=new THREE.Group();cg.position.set(x,0,.45);S.add(cg);CAB.push(cg);box(.9,1.5,.5,0,.75,0,M(0x6f7f99,{metalness:.4,roughness:.5}),cg);[.4,.85,1.3].forEach(y=>box(.8,.02,.02,0,y,.26,M(0xd8dde8),cg))});
 box(.9,1.1,.5,RACK[0],.55,RACK[1],M(0x8d96a8,{metalness:.3,roughness:.55}));[.3,.65,.95].forEach(y=>box(.8,.02,.02,RACK[0],y,RACK[1]-.26,M(0xe6eaf2)));[0,1,2].forEach(i=>box(.2,.18,.3,RACK[0]-.28+i*.28,1.19,RACK[1],M([0xe8d9a8,0xbfd0ea,0xf3f3f3][i])));
 DESKS.forEach(([x,z])=>{box(.28,.012,.2,x-.4,.8,z+.05,M(0xffffff));box(.28,.012,.2,x-.37,.812,z+.08,M(0xf3ecd2));box(.07,.03,.11,x+.35,.815,z+.22,M(0x222222))});
 // toilet
 [23.2,25.4].forEach(x=>{box(.4,.4,.5,x,.35,.5,M(0xffffff,{roughness:.2}));box(.4,.5,.2,x,.6,.2,M(0xffffff,{roughness:.2}))});
 box(.7,.12,.4,24.2,.9,.25,M(0xffffff,{roughness:.2}));box(.1,.8,.1,24.2,.45,.25,M(0xaaaaaa,{metalness:.7}));
 // tangga
 for(let i=0;i<12;i++){const s=box(1.9,(i+1)*.26,.55,27,(i+1)*.13,7.6-i*.55,M(i%2?0xe4e8ef:0xd3d9e3));s.userData.room=5;pick.push(s)}
 box(1.9,3.12,1.1,27,1.56,.55,M(0xe4e8ef));box(.05,.1,7.4,27.97,1.5,4.2,M(0x8a8f99,{metalness:.7}));
 // pos security
 box(1.4,.8,.7,43.5,.75,13.9,M(0xa9734a));
 // gerbang
 box(.8,2.4,.8,GX,1.2,19.6,WM.blue);box(.8,2.4,.8,GX,1.2,28.4,WM.blue);box(.8,2.4,.8,48,1.2,10.6,WM.blue);
 const gate=box(.15,1.7,8,GX,1.1,24,M(0xcfd6e6,{metalness:.6,roughness:.35}));gate.castShadow=false;
 for(let x=50;x<124;x+=14){box(.12,4,.12,x,2,29.8,M(0x555555));const l=new THREE.Mesh(new THREE.SphereGeometry(.3,8,8),lampM);l.position.set(x,4.1,29.8);S.add(l)}
 [[-6,18],[-3,30],[12,36],[20,37],[52,34],[70,34],[88,34],[8,-6],[30,-6],[50,-2],[-8,8],[54,8]].forEach(([x,z])=>{const s=rnd(.9,1.4);box(.3*s,1.6*s,.3*s,x,.8*s,z,M(0x6b4a2f));const f=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6*s,1),M(0x2a7a3a,{flatShading:true}));f.position.set(x,2.8*s,z);f.castShadow=true;S.add(f)});
 box(40,.5,.6,20,.25,14,M(0x2c6e36));
 box(82,.14,2.2,85,.07,30.2,M(0xc7ccd6,{roughness:.8}));box(82,.16,.2,85,.08,29.05,M(0xe8ebf1));box(40,.12,1.6,20,.06,15.4,M(0xc7ccd6,{roughness:.8}));
 [-8,6,18,30,38].forEach(x=>{box(.1,.9,.1,x,.45,16.4,M(0x444444));const l=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),lampM);l.position.set(x,.95,16.4);S.add(l)});
 
 for(let x=2;x<40;x+=4)plant(x,-1.3,true);
 SC3=buildParking({S,M,box,tile,lampM,pick});buildFurniture({M,box,CAB,S});
 return gate;
}

/* ---------- karakter (model + pose) ---------- */
const SK=[0xf1c9a5,0xd9a47c,0xb98059,0x8d5a3b],HR=[0x1a1a1a,0x2b1b12,0x3b2a20,0x111111];
const SHIRT=[0x1e5fbf,0xe0e8f5,0x3aa0c8,0x2a3a5c,0xd9d9d9,0x4a7bd0,0x8fb4e8,0x1c2a45,0x5cb8a5,0x7a8fb5,0xeeeeee,0x3d6fb3];
const FEM=[0xe0568f,0xf0a1c0,0x9b5de5,0xff8fab,0x5cb8a5];
const mkChar=(i,fem,shirt,o)=>MD.mkChar({M,box,S},i,fem,shirt,o);
const CH=[],ALL=[],OB=[],HUM=[];let SC3=null,CATM=null,CATB=null,OBP=null,crew=null,traffic=null,RAIN=null;
/* urutan CH = urutan ROSTER (0-7 duduk, 8 Ayu, 9 Sec02, 10 Sec03, 11 Sec01) */
function buildChars(){
 ROSTER.forEach((r,i)=>{
  const c=mkChar(i,r.fem,undefined,MD.charOpts(r));c.r=r;c.idx=i;c.call=r.call;c.pc=r.worker!=null?WORKERS[r.worker][1]:r.secSeat?SEC.seat:-1;c.room=DIVISIONS[r.div].room;c.div=r.div;c.nick=r.nick;c.name=r.nick;c.talk=0;c.last='-';c.talkHist=[];c.history=[];
  if(r.worker!==null&&r.worker!==undefined){const w=WORKERS[r.worker],e=seatExit(w,r.worker);c.seatNode=true;c.seatPos=SEATS[w[1]];c.personal=e.pts;c.entry=e.entry;c.home=c.seatPos;c.hr=Math.PI;c.homePose='seat';c.visitSpot=['V1','V2','V3'][r.worker-5]||null}
  else if(r.secSeat){c.seatNode=true;c.seatPos=SEATS[SEC.seat];c.personal=[NODES.SO1];c.entry='SO1';c.home=c.seatPos;c.hr=Math.PI;c.homePose='seat'}
  else{c.seatNode=false;c.entry=r.node;c.personal=[];c.home=NODES[r.node];c.hr=r.id==='KSR-04'?0:r.id==='SEC-02'?Math.PI/2:0;c.homePose=r.id==='KSR-04'?'doc':'look'}
  CH.push(c);ALL.push(c);HUM.push(c);
 });
 OB_ROSTER.forEach((r,k)=>{const c=mkChar(12+k,false,r.shirt,MD.charOpts(r));MD.attachTools({M,box,S},c);
  Object.assign(c,{r,idx:12+k,call:r.call,pc:-1,room:3,div:'ob',nick:r.nick,name:r.nick,talk:0,last:'-',talkHist:[],history:[],plan:[],seatNode:false,entry:r.node,personal:[],home:NODES[r.node],hr:0,homePose:'stand',ready:true,tool:null,pcState:'ok'});
  c.g.position.set(c.home[0],0,c.home[1]);OB.push(c);ALL.push(c);HUM.push(c)});
}
const turn=(o,a,f)=>{const d=((a-o.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;o.rotation.y+=d*Math.min(1,f)};
const lerp=(a,b,k)=>a+(b-a)*k;
/* ---------- gerak & perilaku ---------- */
function startLeg(c){ // ambil leg berikutnya
 c.leg=c.legs.shift()||null;c.pi=0;c.stopT=0;c.wait=0;c.px=c.g.position.x;c.pz=c.g.position.z;
 if(!c.leg){c.legs=null;arrive(c)}
}
function arrive(c){ // sampai di tempat kerja semula
 c.away=false;c.pose='';c.homing=true;
}
function beginTask(c,task){
 const legs=[];let cur=c.entry,pts=[...c.personal];
 task.via.forEach(([node,secs,label,until])=>{const rt=graphRoute(cur,node)||[cur,node];pts.push(...rt.slice(1).map(pt));
  legs.push({p:pts,stop:{d:secs,pose:ACT[task.k].pose,label,until,face:faceFor(c,node)}});pts=[];cur=node});
 const rt=graphRoute(cur,c.entry)||[cur,c.entry],back=rt.slice(1).map(pt);
 if(c.seatNode)back.push(...[...c.personal].reverse().slice(1),c.seatPos);
 legs.push({p:back,stop:null});
 c.legs=legs;c.away=true;c.homing=false;c.ready=false;c.leg=null;c.pi=0;c.leaving=true;c.lastKind=task.k;
 sayLeave(c,task);
}
function faceFor(c,node,task){
 if(/^S[123]$/.test(node))return Math.PI;if(node==='TI'||/^SM/.test(node)||node==='G')return 0;
 if(/^V[123]$/.test(node)){const t=CH.find(o=>o.visitSpot===node);return t?{x:t.home[0],z:t.home[1]}:0}
 if(node==='SO1'){const t=CH.find(o=>o.r.id==='SEC-01');return {x:t.home[0],z:t.home[1]}}
 if(/^E[A-E]$/.test(node))return {x:19.9,z:4.6};
 if(/^Q[12]$/.test(node))return {x:23.9,z:3.5};if(node==='PNL')return {x:32,z:10.2};if(node==='AR1')return {x:18.6,z:.45};
 return null;
}
function sayLeave(c,task){
 const k=task.k;if(!['toilet','ibadah','eat','rest','smoke'].includes(k)||!convOK()||Math.random()>.7)return;
 const nb=CH.filter(o=>o!==c&&o.div===c.div&&o.ready&&!o.task&&!o.conv&&o.seatNode&&dist2(o,c)<60)[0];
 const steps=[{c,p:nb||c,text:leaveLine(k)}];if(nb)steps.push({c:nb,p:c,text:replyLine()});
 startConv({tag:'berangkat '+k,steps,div:c.div});
}
const dist2=(a,b)=>(a.g.position.x-b.g.position.x)**2+(a.g.position.z-b.g.position.z)**2;
const sched=new Scheduler();
const HOOK={start:beginTask};
/* menghindari tabrakan antarkarakter: tunggu jika ada karakter lain tepat di depan (prioritas = indeks), sabar 2,2 dtk lalu lewat */
function blocked(c,dx,dz,d){
 if(c.pass>0)return false;const fx=dx/d,fz=dz/d;
 for(const o of ALL){if(o===c||o.sit>.5||!o.g.visible)continue;const ox=o.g.position.x-c.g.position.x,oz=o.g.position.z-c.g.position.z,od=Math.hypot(ox,oz);
  if(od>1||(ox*fx+oz*fz)/Math.max(od,.01)<.35)continue;
  const same=Math.sin(o.g.rotation.y)*fx+Math.cos(o.g.rotation.y)*fz>0; // searah: ikuti di belakang; berlawanan: prioritas indeks
  if(!same&&o.v>.2&&o.idx>c.idx&&o.leg&&!o.wait)continue;return true}
 return false;
}
function upd(c,dt,t){
 const g=c.g,r=c.r;c.pass=Math.max(0,(c.pass||0)-dt);
 let walking=false;
 if(c.legs){
  if(!c.leg)startLeg(c);
  const L=c.leg;
  if(L){
   if(c.sit>.02){c.sit=Math.max(0,c.sit-dt*2.2);c.v+=-c.v*Math.min(1,dt*8)}
   else if(c.pi<L.p.length){
    const p=L.p[c.pi];let tx=p[0],tz=p[1];
    if(c.pi<L.p.length-1){const sx=tx-c.px,sz=tz-c.pz,sl=Math.hypot(sx,sz);if(sl>.5){tx+=sz/sl*.22;tz-=sx/sl*.22}} // jalur kanan: lawan arah tidak bertabrakan
    const dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
    if(d<.1){c.px=g.position.x;c.pz=g.position.z;if(++c.pi>=L.p.length&&!L.stop)c.leg=null}
    else if(blocked(c,dx,dz,d)){c.v+=-c.v*Math.min(1,dt*8);if((c.wait+=dt)>2.2){c.pass=1.4;c.wait=0}}
    else{c.wait=0;const ang=Math.atan2(dx,dz),err=Math.abs(((ang-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI);turn(g,ang,dt*7);
     const last=c.pi===L.p.length-1,tv=(err>.7?.15:1)*1.9*(last?Math.min(1,d/.6+.3):1);c.v+=(tv-c.v)*Math.min(1,dt*6);const st=Math.min(d,c.v*dt);g.position.x+=dx/d*st;g.position.z+=dz/d*st;walking=true}
   }else if(L.stop){ // berhenti di tujuan
    c.v+=-c.v*Math.min(1,dt*8);c.pose=L.stop.pose;c.poseLabel=L.stop.label;const f=L.stop.face;
    if(f!==null&&f!==undefined)turn(g,typeof f==='number'?f:Math.atan2(f.x-g.position.x,f.z-g.position.z),dt*5);
    if(!c.stopped){c.stopped=true;c.atDest=true}if((c.stopT+=dt)>=L.stop.d||(L.stop.until&&L.stop.until(c))){c.pose='';c.stopped=false;c.atDest=false;c.leg=null}
   }else c.leg=null;
  }
 }else if(c.homing||c.seatNode===undefined){}
 const home=!c.legs;
 if(home){ // di posisi kerja
  c.v+=-c.v*Math.min(1,dt*8);
  if(c.homing){ // koreksi halus ke posisi rumah lalu duduk/berdiri
   const dx=c.home[0]-g.position.x,dz=c.home[1]-g.position.z,d=Math.hypot(dx,dz);if(d>.02){const s=Math.min(d,dt*1.2);g.position.x+=dx/d*s;g.position.z+=dz/d*s}
   if(c.seatNode){turn(g,Math.PI,dt*6);c.sit=Math.min(1,c.sit+dt*2.2)}else turn(g,c.hr,dt*5);
   if(d<.03&&(!c.seatNode||c.sit>.97)){c.homing=false;c.ready=true;sched.finish(c);if(c.leaving){c.leaving=false;if(Math.random()<.45&&convOK()){const k=c.lastKind||'toilet';startConv({tag:'kembali',steps:[{c,p:c,text:backLine(k)}],div:c.div})}}}
  }else{if(c.seatNode&&!c.standUp){c.sit=Math.min(1,c.sit+dt*2.2);turn(g,Math.PI,dt*6)}else if(c.seatNode&&c.standUp){c.sit=Math.max(0,c.sit-dt*2.2);turn(g,c.hr,dt*4)}else turn(g,c.hr,dt*4);c.ready=!c.seatNode||(!c.standUp&&c.sit>.95)}
 }
 c.mode=walking?'walk':c.legs?(c.pose||'stand'):c.seatNode?'work':c.homePose;
 pose(c,dt,t,walking);
}
/* ---------- animasi tubuh ---------- */
function pose(c,dt,t,walking){
 const g=c.g,w=walking?Math.min(1,c.v/1.0):Math.min(1,c.v/1.0)*0;c.ph+=dt*c.v*.75;c.wa=Math.min(1,c.v/1.0);
 const W=c.wa,s=c.sit,p=c.ph*6,sn=Math.sin(p),cs=Math.cos(p);
 const ty=Math.sin(t*13+c.ph0)*.08*(Math.sin(t*.45+c.ph0*2)>-.5?1:.12),br=Math.sin(t*1.6+c.ph0)*.012;
 g.position.y=-.46*s+Math.abs(cs)*.035*W;
 const[l0,l1]=c.limbs,[a0,a1]=c.arms;
 l0.rotation.x=sn*.65*W*(1-s)-1.45*s;l1.rotation.x=-sn*.65*W*(1-s)-1.45*s;l0.k.rotation.x=Math.max(0,cs)*.9*W*(1-s)+1.45*s;l1.k.rotation.x=Math.max(0,-cs)*.9*W*(1-s)+1.45*s;
 // dasar: berjalan / mengetik
 let a0x=-sn*.55*W*(1-s)-.55*s+ty*s,a1x=sn*.55*W*(1-s)-.55*s-ty*s,e0=-(.15+.35*W)*(1-s)-(.95+ty*3)*s,e1=-(.15+.35*W)*(1-s)-(.95-ty*3)*s,tx=.06*W+.14*s+br,hx=.2*s-.06*W,hy=Math.sin(t*.6+c.ph0)*(.35-.15*s)*(1-W);
 // variasi mikro saat duduk (mengetik, mouse, membaca monitor, dokumen, menoleh)
 if(s>.5){c.mt-=dt;if(c.mt<=0){const r=Math.random();c.micro=r<.45?'type':r<.6?'mouse':r<.75?'read':r<.88?'doc':'look';c.mt=rnd(4,10)*(c.micro==='type'?1.4:1)}}
 let dk=0,pp=c.pose||(c.legs?'':c.homePose==='seat'?'':c.homePose);
 if(c.override){if((c.override.left-=dt)<=0)c.override=null}
 if(c.seatNode&&s>.5&&!c.legs){pp=c.micro;if(c.r.id==='SEC-01'&&c.micro==='look')pp='gate';
  const ps=c.pcState;if(ps&&ps!=='ok'&&ps!=='lag')pp=ps==='net'?'read':'look';else if(ps==='lag'&&Math.random()<.02)pp='mouse';if(c.override)pp=c.override.pose}
 else if(c.override&&!c.legs)pp=c.override.pose;
 const tgt={a0:a0x,a1:a1x,e0,e1,tx,hx,hy,ty:0,ph:0};
 const K=1;
 switch(pp){
  case'mouse':tgt.a1=-.7+Math.sin(t*2.1+c.ph0)*.06;tgt.e1=-.9+Math.sin(t*3.3)*.05;tgt.a0=-.5+ty*.5;break;
  case'read':tgt.hx=.32;tgt.a0=-.5+ty*.2;tgt.a1=-.5-ty*.2;break;
  case'doc':tgt.a1=-.95;tgt.e1=-1.15;tgt.hx=.38;tgt.hy=Math.sin(t*.8+c.ph0)*.15;dk=1;break;
  case'look':case'gate':tgt.hy=Math.sin(t*.5+c.ph0)*.7;tgt.hx=.12;if(!c.seatNode){tgt.hy=Math.sin(t*.7+c.ph0)*.9;tgt.hx=0;tgt.a0=0;tgt.e0=-.1}break;
  case'wait':tgt.a0=tgt.a1=0;tgt.e0=tgt.e1=-.1;tgt.hy=Math.sin(t*.9+c.ph0)*.3;break;
  case'drink':{const u=(Math.sin(t*.9+c.ph0)+1)/2;tgt.a1=-1.1*u-.2;tgt.e1=-1.6*u-.2;tgt.hx=-.15*u;dk=3;break}
  case'eat':{const u=(Math.sin(t*1.4+c.ph0)+1)/2;tgt.a1=-1.0*u-.2;tgt.e1=-1.7*u-.2;tgt.hx=.12*u;tgt.a0=-.3;tgt.e0=-1.1;dk=2;break}
  case'smoke':{const u=Math.max(0,Math.sin(t*.45+c.ph0));tgt.a1=-1.0*u-.15;tgt.e1=-1.9*u-.2;tgt.a0=0;tgt.e0=-.1;tgt.hy=Math.sin(t*.3)*.25;dk=4;break}
  case'pray':{c.pt=(c.pt||0)+dt;const ph=c.pt%12,bow=ph>5&&ph<8?1:ph>=8&&ph<9.5?.2:0;tgt.a0=-.55;tgt.a1=-.55;tgt.e0=-1.5;tgt.e1=-1.5;tgt.tx=.12+bow*.85;tgt.hx=.2+bow*.15;tgt.hy=0;break}
  case'talk':tgt.hy=Math.sin(t*1.2+c.ph0)*.2;break;
  case'fix':tgt.a1=-1.5+Math.sin(t*3)*.12;tgt.e1=-.5;tgt.hx=.12;tgt.a0=-.1;break;
  case'fan':{const u=Math.sin(t*7+c.ph0);tgt.a1=-1.45+u*.18;tgt.e1=-1.2+u*.25;tgt.hx=-.12;tgt.hy=Math.sin(t*.8)*.3;tgt.a0=-.2;break}
  case'phone':tgt.a1=-1.35;tgt.e1=-1.8;tgt.hx=.05;tgt.hy=Math.sin(t*.7+c.ph0)*.25;break;
  case'sweep':{const u=Math.sin(t*2.6+c.ph0);tgt.a1=-.95;tgt.e1=-.35;tgt.a0=-.85;tgt.e0=-.5;tgt.tx=.3;tgt.hx=.3;tgt.ty=u*.32;tgt.hy=u*.2;break}
  case'mop':{const u=Math.sin(t*2.1+c.ph0);tgt.a1=-.9;tgt.e1=-.3;tgt.a0=-.8;tgt.e0=-.4;tgt.tx=.34;tgt.hx=.3;tgt.ty=u*.4;break}
  case'wipe':{const hi=/kaca/.test(c.poseLabel||''),u=Math.sin(t*4.5+c.ph0);if(hi){tgt.a1=-2.0+u*.12;tgt.e1=-.25;tgt.a0=-.2;tgt.e0=-.2;tgt.tx=-.05;tgt.hx=-.2;tgt.ty=u*.12}else{tgt.a1=-1.05+u*.1;tgt.e1=-.5;tgt.a0=-.4;tgt.e0=-.4;tgt.tx=.42;tgt.hx=.3;tgt.ty=u*.2}break}
  case'liftbin':{const u=(Math.sin(t*1.2+c.ph0)+1)/2;tgt.a0=tgt.a1=-.95-u*.25;tgt.e0=tgt.e1=-1.15;tgt.tx=.3-u*.2;tgt.hx=.15;break}
  case'gallon':{const u=(Math.sin(t*.9)+1)/2;c.gp=u;tgt.a0=tgt.a1=-1.1-u*.7;tgt.e0=tgt.e1=-.9;tgt.tx=-.04*u;tgt.hx=-.2*u;break}
  case'check':{const u=Math.sin(t*.7+c.ph0);tgt.hy=u*.7;tgt.hx=-.22;tgt.a0=-.1;tgt.a1=-.6+u*.15;tgt.e1=-1.0;tgt.e0=-.15;break}
  case'rest':{const u=(Math.sin(t*.6+c.ph0)+1)/2;tgt.a1=-.9*u-.2;tgt.e1=-1.4*u-.3;tgt.a0=-.05;tgt.hy=Math.sin(t*.3)*.5;tgt.hx=-.1*u;dk=u>.3?3:0;break}
  case'stand':case'':break;
 }
 if(c.homePose==='doc'&&!c.legs&&!pp)pp='doc';
 if(!c.pose&&!c.seatNode&&!c.legs&&c.homePose==='doc'){Object.assign(tgt,{a1:-.95,e1:-1.15,a0:-.6,e0:-1.3,hx:.36,hy:Math.sin(t*.4+c.ph0)*.2});dk=1}
 if(c.pose!=='pray')c.pt=0;
 c.paper.visible=dk===1;c.cup.visible=dk===2||dk===3;c.cig.visible=dk===4;
 const k=Math.min(1,dt*5);const R_=c.rs=c.rs||{a0:0,a1:0,e0:0,e1:0,tx:0,hx:0,hy:0,ty:0};
 for(const q in R_)R_[q]=lerp(R_[q],tgt[q],q==='tx'||q==='hx'||q==='hy'||q==='ty'?Math.min(1,dt*4):k*(walking?3:1));
 if(W>.3&&!pp){R_.a0=a0x;R_.a1=a1x;R_.e0=e0;R_.e1=e1}
 if(c.tool&&W>.3&&!pp){if(c.tool==='cart'){R_.a0=R_.a1=-1.0;R_.e0=R_.e1=-.25;R_.tx=.12}else if(c.tool==='bin'||c.tool==='gallon'){R_.a0=R_.a1=-1.0;R_.e0=R_.e1=-1.2}else{R_.a1=-.45;R_.e1=-.75}}
 a0.rotation.x=R_.a0;a1.rotation.x=R_.a1;a0.e.rotation.x=R_.e0;a1.e.rotation.x=R_.e1;
 c.T.rotation.set(R_.tx,-sn*.06*W+R_.ty,sn*.035*W);c.hd.rotation.set(R_.hx,R_.hy,0);
 if(c.tm){MD.toolPose(c);const sum=a1.rotation.x+a1.e.rotation.x+c.T.rotation.x,sw=pp==='sweep'?Math.sin(t*2.6+c.ph0)*.5:pp==='mop'?Math.sin(t*2.1+c.ph0)*.45:0,tl=-sum+.12+sw;c.tm.broom.rotation.x=tl;c.tm.mop.rotation.x=tl}
 // gestur bicara + menoleh ke lawan bicara
 c.tb=(c.tb||0)+((c.talk>0?1:0)-(c.tb||0))*Math.min(1,dt*6);const kk=c.tb;
 if(kk>.01){const q=Math.sin(t*5+c.ph0);c.hd.rotation.x+=q*.06*kk;if(!s&&W<.3&&dk===0){a1.rotation.x+=(-.75+q*.25-a1.rotation.x)*kk;a1.e.rotation.x+=(-1.1-a1.e.rotation.x)*kk}else if(dk===0)a1.rotation.x-=.2*kk*(.5+.5*q)}
 const lk=c.lk=(c.lk||0)+(((c.talk>0||c.ls>0)&&c.look?1:0)-(c.lk||0))*Math.min(1,dt*4);if(c.ls>0)c.ls-=dt;
 if(lk>.01){const dx=c.look.g.position.x-g.position.x,dz=c.look.g.position.z-g.position.z;let a=Math.atan2(dx,dz)-g.rotation.y;a=Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(a),Math.cos(a))));c.hd.rotation.y+=(a-c.hd.rotation.y)*lk}
}
/* ---------- kendaraan, dunia (listrik/internet), monitor ---------- */
const FLEET=['truck','truckM','van','guest','truckM','guest','priv','motor'].map((k,i)=>({id:'F'+i,kind:k,v:new Vehicle(k),idx:i})),DRV=[],world={power:true,net:true,ac:true,rain:false,leak:false,lamp:new Set(),lag:new Set(),dead:new Set(),boot:new Set()};
let visit=null,events=null,timers=[];
const CATREF={g:{position:{x:0,y:0,z:0}}};
const monState=i=>!world.power?'off':world.dead.has(i)?'bsod':world.boot.has(i)?'boot':world.lag.has(i)?'lag':!world.net?'net':'ok';
const usedMon=new Set();
function lightFx(){const lit=night&&world.power,dark=!world.power,rain=world.rain;lampM.emissiveIntensity=lit?2.5:(rain&&world.power&&!night?.8:0);glassM.emissiveIntensity=lit?.9:0;PL.forEach((l,i)=>l.intensity=lit?(world.lamp.has(i)?0:55):0);
 hemi.intensity=(night?.35:.85)*(dark?.55:1)*(rain?.8:1);sun.intensity=(night?.18:2.4)*(rain?.4:1)*(dark&&!night?.8:1);fill.intensity=(night?.15:.5)*(dark?.7:1);
 stage.classList.toggle('dark',dark);stage.classList.toggle('rainy',!!rain);if(RAIN)RAIN.m.visible=!!rain;if(S.fog&&rain)S.fog.near=90;else if(S.fog)S.fog.near=150}
function refreshMon(){usedMon.clear();MON.forEach((m,i)=>{const st=monState(i);usedMon.add(st);if(m.userData.st!==st){m.userData.st=st;m.material=monLib.mat(st)}});
 CH.forEach(c=>{if(c.pc>=0){c.pcState=monState(c.pc);c.pcBad=['off','net','bsod','boot'].includes(c.pcState)}});lightFx()}
const alertBox=()=>$('#alerts');
function alertSet(id,txt){const box=alertBox();if(!box)return;let e=box.querySelector(`[data-a="${id}"]`);if(!txt){if(e)e.remove();return}if(!e){e=document.createElement('span');e.dataset.a=id;box.append(e)}e.textContent=txt}
function mkDriver(d,i){const c=MD.mkVisitor({M,box,S},i,i%2===0);
 Object.assign(c,{r:{id:d.id,nick:d.nick,div:'tamu',fem:false,role:'Driver tamu'},idx:90+i,nick:d.nick,name:d.nick,call:d.call,div:'tamu',room:-1,seatNode:false,entry:null,personal:[],home:[0,0],hr:0,homePose:'look',talk:0,last:'-',talkHist:[],history:[],ready:true,pc:-1});
 c.g.visible=false;ALL.push(c);return c}

/* ---------- siang / malam ---------- */
const skyT=(a,b)=>{const k=document.createElement('canvas');k.width=2;k.height=256;const g=k.getContext('2d'),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,2,256);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t},SKY=[skyT('#4f9be8','#dff1ff'),skyT('#020611','#14295a')];
let night=false;
function setMode(n){
 night=n;ST.mode=n?'night':'day';persist();S.background=SKY[n?1:0];S.fog=new THREE.Fog(n?0x0b1630:0xcfe6fb,150,420);
 sun.color.set(n?0x7f9cff:0xfff0d8);
 lightFx();
 $$('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===(n?'night':'day')));
}

/* ---------- kamera ---------- */
const T0=V(24,0,12),DIR={iso:[-.2,.72,.66],top:[0,1,.001],front:[0,.25,1],side:[1,.28,.02]},FIT={iso:[30,16],top:[30,15],front:[30,8],side:[19,8]};
new ResizeObserver(rs).observe(stage);
let goal=null,sel=-1,paused=false,speed=1;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,kf=()=>Math.max(1,1.15/cam.aspect);
function fly(p,t,d=1.1){goal={p,t,p0:cam.position.clone(),t0:ctl.target.clone(),u:0,d}}
/* sudut awal & tujuan Reset Camera: depan-samping, seluruh area (gedung, parkir, gerbang) masuk layar */
const DEFAULT_OFFICE_VIEW={dir:[.3,.62,.72],dirTegak:[.32,.66,.68],maxTegakX:44,min:[-1,0,-1],max:[57,3,34],margin:1.04};
function officeView(){const P={...DEFAULT_OFFICE_VIEW},h=stage.clientHeight||1;if(cam.aspect<.9)P.max=[P.maxTegakX,3,34];const d=V(...(cam.aspect<.9?P.dirTegak:P.dir)).normalize(),r=V(0,1,0).cross(d).normalize(),u=d.clone().cross(r),
  tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect,tvv=tv*h/(h+(mob()?sheetPx:0)),t=V(...P.min).add(V(...P.max)).multiplyScalar(.5),C=[];
  for(let i=0;i<8;i++)C.push(V(i&1?P.max[0]:P.min[0],i&2?P.max[1]:P.min[1],i&4?P.max[2]:P.min[2]));
  let dist=0;for(let k=0;k<3;k++){dist=0;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of C){const q=c.clone().sub(t);dist=Math.max(dist,q.dot(d)+Math.max(Math.abs(q.dot(r))/th,Math.abs(q.dot(u))/tvv)*P.margin)}
    for(const c of C){const q=c.clone().sub(t),z=dist-q.dot(d),x=q.dot(r)/z,y=q.dot(u)/z;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    t.addScaledVector(r,(x0+x1)/2*dist).addScaledVector(u,(y0+y1)/2*dist)}
  return{p:t.clone().addScaledVector(d,dist),t}}
function view(n,snap){fitView=n;if(n==='iso'){ctl.autoRotate=false;follow=null;const o=officeView();if(snap){goal=null;cam.position.copy(o.p);ctl.target.copy(o.t);ctl.update()}else fly(o.p,o.t);return}const pv=n==='iso'&&cam.aspect<.9,d=V(...(pv?[.85,.62,.4]:DIR[n])).normalize(),[hw,hh]=pv?[13,27]:FIT[n],tv=Math.tan(cam.fov*Math.PI/360),p=T0.clone().addScaledVector(d,Math.max(hw/(tv*cam.aspect),hh/tv)*1.08);
 if(snap){goal=null;cam.position.copy(p);ctl.target.copy(T0)}else fly(p,T0.clone())}
function zoom(f){fitView=null;const v=cam.position.clone().sub(ctl.target),l=THREE.MathUtils.clamp(v.length()*f,ctl.minDistance,ctl.maxDistance);fly(ctl.target.clone().add(v.setLength(l)),ctl.target.clone(),.35)}
const stopAuto=()=>{ctl.autoRotate=false;if(tm==='tour'){goal=null;setTm('free')}};
let mx=null;R.domElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;if(tm!=='tour'&&!ctl.autoRotate){mx=null;return}if(!mx){mx=[e.clientX,e.clientY];return}if(Math.hypot(e.clientX-mx[0],e.clientY-mx[1])>6)stopAuto()});
R.domElement.addEventListener('pointerdown',stopAuto);R.domElement.addEventListener('wheel',stopAuto,{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-v="in"],[data-v="out"],[data-v="pan"]'))stopAuto()},true);
ctl.addEventListener('start',()=>{goal=null;fitView=null;if(tm==='tour')setTm('free')});

/* ---------- state UI & seleksi ---------- */
const info=$('#info'),lab=$('#labels');let UI=null;
const persist=()=>store.scheduleSave();
const hlPlane=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.28,depthWrite:false})),
 hlEdge=new THREE.LineSegments(new THREE.EdgesGeometry(geo(1,1,1)),new THREE.LineBasicMaterial({color:0x3de0ff})),hl=new THREE.Group();
hl.add(hlPlane,hlEdge);hl.visible=false;S.add(hl);
const aspS=()=>Math.max(1,.95/cam.aspect);
function sheet(){clearTimeout(sheet.t);sheet.t=setTimeout(()=>{sheetPx=mob()&&(sel>=0||sc)&&!info.classList.contains('shut')?info.offsetHeight:0;rs()},350)}
function select(i,f=true){
 sc=null;follow=null;setTm('free');sel=i;const r=ROOMS[i];hl.visible=true;hlPlane.scale.set(r.w,1,r.dp);hlPlane.position.set(r.cx,.3,r.cz);hlEdge.scale.set(r.w,r.h,r.dp);hlEdge.position.set(r.cx,r.h/2,r.cz);
 UI.showRoom(i);sheet();
 if(f){const tv=Math.tan(cam.fov*Math.PI/360),hw=Math.min(r.w,26)/2+4,hh=r.dp/2+3,dist=Math.max(18,Math.max(hw/(tv*cam.aspect),hh/tv)*1.05),c=V(r.cx,0,r.cz);fitView=null;fly(c.clone().addScaledVector(V(...DIR.iso).normalize(),dist),c,1.2)}
}
function selChar(c){sel=-1;hl.visible=false;sc=c;follow=c;setTm('free');UI.showChar(c);sheet();
 const s=aspS();fly(V(c.g.position.x+2.2*s,1.2+1.1*s,c.g.position.z+5.4*s),V(c.g.position.x,1.2,c.g.position.z),1)}
function selCat(){sel=-1;hl.visible=false;sc=null;setTm('free');fitView=null;follow={g:CATM.g};UI.showCat();sheet();const s=aspS();fly(V(CATB.x+1.5*s,.9+.6*s,CATB.z+2.8*s),V(CATB.x,.3,CATB.z),1)}
let qC=null,lodN=0;
function focusOn(k){
 follow=null;sc=null;setTm('free');fitView=null;const s=aspS();
 if(k==='emp'){const l=CH.filter(x=>x.seatNode&&x.sit>.5),c=l[Math.floor(Math.random()*l.length)]||CH[0];selChar(c)}
 else if(k==='ob'){const c=OB.find(x=>x.legs&&x.v>.1)||OB[Math.floor(Math.random()*OB.length)];selChar(c)}
 else if(k==='cat')selCat();
 else if(k==='park'){UI.showDash();fly(V(16,11*s,48),V(24,.5,25),1.4)}
 else if(k==='gate'){UI.showDash();fly(V(64,8*s,40),V(56,.5,23),1.4)}
}
function camRotate(){ctl.autoRotate=!ctl.autoRotate;ctl.autoRotateSpeed=1.4;if(ctl.autoRotate){goal=null;fitView=null;if(tm==='tour')setTm('free')}return ctl.autoRotate}
function backToDash(){sel=-1;sc=null;follow=null;hl.visible=false;UI.showDash();sheet();view('iso')}
const fsb=$('#fs');if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)fsb.style.display='none';
fsb.onclick=()=>{const d=document,e=d.documentElement;d.fullscreenElement?d.exitFullscreen():(e.requestFullscreen||e.webkitRequestFullscreen).call(e)};
const ray=new THREE.Raycaster(),pt2=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY,performance.now()]);
R.domElement.addEventListener('pointerup',e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6||performance.now()-down[2]>500)return;
 const rc=R.domElement.getBoundingClientRect();pt2.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(pt2,cam);
 const hk=ray.intersectObjects([CATM.g],true)[0];if(hk)return selCat();
 const hv=ray.intersectObjects(FLEET.map(f=>VM[f.id].g).filter(g=>g.visible),true)[0];if(hv){let o=hv.object;while(o&&!FLEET.some(f=>VM[f.id].g===o))o=o.parent;const f=FLEET.find(f=>VM[f.id].g===o);if(f)return UI.showVeh(f)}
 if(ray.ray&&ray.ray.direction&&Math.abs(ray.ray.direction.y)>.01){const r0=ray.ray,tt1=(1.05-r0.origin.y)/r0.direction.y;if(tt1>0){const hx=r0.origin.x+r0.direction.x*tt1,hz=r0.origin.z+r0.direction.z*tt1;const pi=PC.findIndex(q=>Math.hypot(q[0]-hx,q[1]-hz)<.6);if(pi>=0)return UI.showPC(pi)}}
 const hc=ray.intersectObjects(HUM.map(c=>c.g),true)[0];if(hc){let o=hc.object;while(o&&!HUM.some(c=>c.g===o))o=o.parent;const c=HUM.find(c=>c.g===o);if(c)return selChar(c)}
 const h=ray.intersectObjects(pick,false)[0];if(h)select(h.object.userData.room);
});
$$('[data-v]').forEach(b=>{const v=b.dataset.v;if(v==='in'||v==='out'){const z=v==='in'?1:-1;b.onpointerdown=e=>{e.preventDefault();zh=lastz=z;zt=.3;if(tm==='tour')setTm('free')};['onpointerup','onpointerleave','onpointercancel'].forEach(n=>b[n]=()=>zh=0)}else if(v==='pan'){let on=false;b.onclick=()=>{on=!on;ctl.touches.ONE=on?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;ctl.mouseButtons={LEFT:on?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};b.classList.toggle('on',on);if(on){follow=null;sc=null;setTm('free')}(window.__toast&&window.__toast)(on?'Mode geser: seret layar untuk menggeser':'Mode putar: seret layar untuk memutar')}}else b.onclick=()=>{follow=null;sc=null;setTm('free');view(v)}});
$$('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m==='night'));
const setSpeed=v=>{speed=v;ST.speed=v;$$('[data-s]').forEach(x=>x.classList.toggle('on',+x.dataset.s===v));persist()};
$$('[data-s]').forEach(b=>b.onclick=()=>setSpeed(+b.dataset.s));
const setRun=p=>{paused=p;$('#run').textContent=p?'PAUSED':'RUNNING';$('#play').classList.toggle('on',!p);$('#pause').classList.toggle('on',p)};
$('#play').onclick=()=>setRun(false);$('#pause').onclick=()=>setRun(true);$('#reset').onclick=()=>{resetSim();setRun(false)};
setInterval(()=>{const d=new Date();$('#clk').textContent=d.toLocaleTimeString('id-ID',{hour12:false});$('#dt').textContent=d.toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short',year:'numeric'})},1000);
function applyView(){const m=ST.viewPref==='mobile'||(ST.viewPref==='auto'&&innerWidth<=820);document.body.classList.toggle('m',m);document.body.classList.toggle('d',!m);vv();rs()}
addEventListener('resize',()=>{if(ST.viewPref==='auto')applyView()});

/* ---------- simulasi ---------- */
let tt=0,gateO=0,gate,lastDay=1;
function resetSim(){
 CH.forEach(c=>{const h=c.home;c.g.position.set(h[0],0,h[1]);c.g.rotation.y=c.hr;c.legs=null;c.leg=null;c.pi=0;c.v=0;c.wa=0;c.pose='';c.homing=false;c.ready=true;c.away=false;c.task=null;c.conv=null;c.talk=0;c.look=null;c.sit=c.seatNode?1:0});
 CV.length=0;BB.forEach(b=>{b.c=null;b.d.style.opacity=0});
 tt=0;sched.reset();timers=[];CH.forEach(c=>{c.override=null;c.pcBad=false});world.power=true;world.net=true;world.lag.clear();world.dead.clear();world.boot.clear();
 OB.forEach(c=>{const h=c.home;c.g.position.set(h[0],0,h[1]);c.g.rotation.y=c.hr;c.legs=null;c.leg=null;c.pi=0;c.v=0;c.pose='';c.homing=false;c.ready=true;c.away=false;c.conv=null;c.talk=0;c.look=null;c.tool=null;c.sit=0});
 world.ac=true;world.rain=false;world.leak=false;world.lamp.clear();
 if(visit)visit.reset();if(events)events.reset();if(crew)crew.reset();if(CATB)CATB.reset();['power','net','pc','lag','boot','ac','rain','leak','lamp','sampah','toilet'].forEach(k=>alertSet(k,null));refreshMon();lastDay=1;
}
window.__audit=()=>{
 const old=['KANTOR ANG','EN AI'].join(''),o={karakter:CH.length,manusia:HUM.length,ob:OB.length,kucing:CATM?1:0,namaLama:(document.title+document.body.innerText).toUpperCase().includes(old),obOK:obOK(),komputer:PC.length,area:ROOMS.length,roster:rosterOK(),dialog:validateDB(),
  perRuang:ROOMS.map((r,i)=>({n:r.n,orang:CH.filter(c=>c.room===i).length,pc:PC.filter(p=>p[0]>=r.b[0]&&p[0]<=r.b[2]&&p[1]>=r.b[1]&&p[1]<=r.b[3]).length,harapan:[r.s,r.c]})),jalur:auditPaths()};
 o.ok=o.karakter===12&&o.manusia===14&&o.ob===2&&o.kucing===1&&!o.namaLama&&o.obOK&&o.komputer===9&&o.area===9&&o.roster&&o.dialog.ok&&o.jalur.ok&&o.perRuang.every(x=>x.orang===x.harapan[0]&&x.pc===x.harapan[1]);
 console[o.ok?'log':'error']('AUDIT',o);return o;
};

/* ---------- percakapan & bubble ---------- */
const dlg=new Dialogue(),CV=[],v3=V(0,0,0),vq=V(0,0,0);let nextConv=3;
const onScr=c=>{vq.set(c.g.position.x,c.g.position.y+1.5,c.g.position.z).project(cam);return vq.z<1&&Math.abs(vq.x)<.9&&Math.abs(vq.y)<.85};
const BB=[0,1,2].map(()=>{const d=document.createElement('div');d.className='bub';lab.append(d);return{d,c:null,t:0,dur:3,sy:0,sx:0}});
const convOK=()=>ST.sim.bubbles&&CV.length<Math.min(3,ST.sim.maxConv+1);
function startConv(o){if(CV.length>=3)return false;if(o.steps.some(x=>x.c.conv))return false;o.i=0;o.t=0;o.finished=false;CV.push(o);o.steps.forEach(x=>{x.c.conv=o});return true}
function speak(o,s,b){
 const dur=THREE.MathUtils.clamp(1.9+s.text.length*.055,2.6,5.2);b.c=s.c;b.t=b.dur=dur;b.d.textContent=s.text;b.w=0;
 s.c.last=s.text;s.c.talk=dur;if(s.p&&s.p!==s.c){s.c.look=s.p;s.p.look=s.c;s.p.ls=dur+.5}
 s.c.talkHist.unshift({time:sched.clock(),text:s.text,with:s.p&&s.p!==s.c?s.p.nick:null});if(s.c.talkHist.length>40)s.c.talkHist.pop();
 sched.emit({kind:'talk',id:s.c.r.id,nick:s.c.nick,div:s.c.div,text:`${s.c.nick}: “${s.text}”`});return dur;
}
function convTick(dt){
 for(let i=CV.length-1;i>=0;i--){const o=CV[i];o.t-=dt;if(o.t>0)continue;
  if(o.i>=o.steps.length){o.steps.forEach(s=>{if(s.c.conv===o)s.c.conv=null});o.finished=true;CV.splice(i,1);continue}
  const b=BB.find(b=>!b.c);if(!b){o.t=.5;continue}const d=speak(o,o.steps[o.i],b);o.i++;o.t=d+.3+Math.random()*.7}
}
/* adegan dari pool dialog -> percakapan aktif (dipakai kejadian & kunjungan). null = belum bisa (penuh), objek {finished:true} = dilewati */
function sceneConv(pool,parts){
 const ps={};for(const k in parts)if(parts[k])ps[k]=parts[k];
 const cv=dlg.compose(pool,ps,sched.t);if(!cv)return{finished:true,steps:[]};if(!ST.sim.bubbles){cv.steps.forEach(x=>sched.emit({kind:'talk',id:x.c.r.id,nick:x.c.nick,div:x.c.div,text:`${x.c.nick}: “${x.text}”`}));return{finished:true,steps:[]}}
 cv.div=cv.steps[0].c.div;return startConv(cv)?cv:null;
}
function pickPair(){
 const fr=c=>c.g.visible&&c.ready&&!c.task&&!c.legs&&!c.conv,opts=[],M_=(w,pool,parts)=>opts.push({w,pool,parts}),mins=sched.t,rd=a=>a[Math.floor(Math.random()*a.length)];
 /* konteks: saat ada gangguan, percakapan HANYA tentang gangguan itu (bukan invoice, dsb.) */
 const calm=world.power&&world.net&&world.ac,trouble=!world.power?'blackout':!world.net?'net':!world.ac?'ac':null;
 const sit=CH.filter(c=>c.seatNode&&!c.conv);
 if(trouble){if(sit.length>=2){const a=rd(sit),b=rd(sit.filter(x=>x!==a));M_(10,{blackout:'evt:blackout.chatter',net:'evt:net.chatter',ac:'evt:ac.chatter'}[trouble],{A:a,B:b})}}
 if(world.rain&&sit.length>=2){const a=rd(sit),b=rd(sit.filter(x=>x!==a));M_(trouble?3:5,'evt:rain.chatter',{A:a,B:b})}
 const brk=CH.filter(c=>c.atDest&&(c.pose==='eat'||c.pose==='drink')&&!c.conv);if(brk.length>=2){const a=rd(brk),b=brk.filter(x=>x!==a).sort((x,y)=>dist2(a,x)-dist2(a,y))[0];M_(trouble?1.5:6,'teras',{A:a,B:b})}
 const qw=CH.filter(c=>c.atDest&&c.poseLabel==='mengantre toilet'&&!c.conv);if(qw.length){const a=qw[0],b=qw.find(x=>x!==a);b?M_(12,'evt:queue',{A:a,B:b}):M_(9,'evt:queue.solo',{A:a})}
 if(!trouble){
  CH.filter(c=>c.atDest&&c.pose==='talk'&&c.task&&!c.conv).forEach(c=>{const t=c.r.id==='KSR-04'?CH.find(o=>o.visitSpot===c.task.spot):c.r.id==='SEC-03'&&c.task.k!=='inspect'?CH.find(o=>o.r.id==='SEC-01'):null;if(t&&fr(t))M_(7,c.div,{A:c,B:t})});
  for(const d in DIVISIONS){const m=CH.filter(c=>c.div===d&&fr(c));if(m.length>=2){const a=rd(m),o=m.filter(x=>x!==a).sort((x,y)=>dist2(a,x)-dist2(a,y)),b=o[0];M_(6,d,{A:a,B:b,C:o[1]})}
   const so=m.filter(c=>c.seatNode||d==='security');if(so.length)M_(2.2,'solo:'+d,{A:rd(so)})}
  if(ST.sim.crossDivision)for(const k of ['snd>admin','admin>snd','admin>kasir','kasir>admin','security>snd','snd>security']){const[x,y]=k.split('>'),A=CH.filter(c=>c.div===x&&c.seatNode&&fr(c)),B=CH.filter(c=>c.div===y&&c.seatNode&&fr(c));if(A.length&&B.length)M_(.7,'x:'+k,{A:rd(A),B:rd(B)})}
 }
 /* OB: obrolan sesuai pekerjaan yang sedang dilakukan; dengan rekan OB / karyawan terdekat bila ada */
 if(ST.sim.ob!==false)for(const o of OB){if(o.conv||!o.g.visible)continue;const k=o.ob&&o.ob.cur?o.ob.cur.k:'idle',busyMove=o.legs&&!o.atDest;if(busyMove&&Math.random()<.7)continue;
  const near=HUM.filter(x=>x!==o&&!x.conv&&x.g.visible&&x.div!=='tamu'&&dist2(o,x)<36).sort((x,y)=>dist2(o,x)-dist2(o,y)),b=near[0];
  const pool=DB_HAS('ob:'+k)?'ob:'+k:'ob';
  if(b&&b.div==='ob')M_(5,pool,{A:o,B:b});else if(b)M_(4,'ob:emp',{A:o,B:b});M_(2.5,pool+'.solo',{A:o})}
 if(CATB&&CATB.visible&&trouble===null){const pe=CH.filter(c=>c.g.visible&&!c.conv&&Math.hypot(c.g.position.x-CATB.x,c.g.position.z-CATB.z)<5);if(pe.length>=2)M_(3,'cat:emp',{A:pe[0],B:pe[1]})}
 const use0=opts.filter(o=>DB_HAS(o.pool));if(!use0.length)return;
 const vis=use0.filter(o=>Object.values(o.parts).some(c=>c&&onScr(c))),use=vis.length&&Math.random()<.85?vis:use0;let r=Math.random()*use.reduce((s,o)=>s+o.w,0),o=use[0];for(const q of use){if((r-=q.w)<=0){o=q;break}}
 const ps={};for(const k in o.parts)if(o.parts[k])ps[k]=o.parts[k];const cv=dlg.compose(o.pool,ps,mins);if(cv){cv.div=ps.A.div;startConv(cv)}
}
const DB_HAS=p=>dlg.has(p);
function bubTick(dt){
 if(!ST.sim.bubbles)return;if((nextConv-=dt)>0)return;nextConv=rnd(ST.sim.convMin,ST.sim.convMax);if(CV.length<ST.sim.maxConv)pickPair();
}
function headPx(c,W,H,extra){v3.set(c.g.position.x,c.g.position.y+2.3,c.g.position.z).project(cam);const dist=cam.position.distanceTo(c.g.position);return{x:(v3.x*.5+.5)*W,y:(-v3.y*.5+.5)*H,dist,vis:v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05&&dist<140}}
function labels(dt){
 const W=stage.clientWidth,H=stage.clientHeight,act=[];
 ALL.forEach(c=>{const tg=c.tag;if(!tg)return;const show=(ST.sim.nameTags&&c.g.visible)||c===sc;if(!show){if(tg.style.display!=='none')tg.style.display='none';return}const h=headPx(c,W,H);tg.style.display=h.vis?'block':'none';if(h.vis){const k=THREE.MathUtils.clamp(26/h.dist,.7,1.05);tg.style.transform=`translate(${h.x}px,${h.y}px) translate(-50%,-100%) scale(${k})`}});
 BB.forEach(b=>{const d=b.d;if(!b.c){if(d.style.opacity!=='0')d.style.opacity=0;return}
  b.c.talk=Math.max(0,b.c.talk-dt);if((b.t-=dt)<=0){b.c=null;d.style.opacity=0;return}
  const h=headPx(b.c,W,H);if(!b.w){b.w=d.offsetWidth||120;b.h=d.offsetHeight||30}const k=THREE.MathUtils.clamp(30/h.dist,.8,1.15),tagUp=ST.sim.nameTags||b.c===sc?20:0;
  b.vis=h.vis;b.sx=h.x;b.sy=h.y-8-18*k-tagUp;b.k=k;b.op=Math.min(1,b.t/.5,(b.dur-b.t)/.25);act.push(b)});
 act.sort((a,b)=>b.sy-a.sy);const placed=[]; // tidak saling bertumpuk: geser ke atas
 act.forEach(b=>{if(!b.vis)return;const w=b.w*b.k,hh=(b.h+6)*b.k;let top=b.sy-hh;for(let n=0;n<4;n++){const hit=placed.find(p=>Math.abs(p.x-b.sx)<(p.w+w)/2+4&&top<p.bot&&top+hh>p.top);if(!hit)break;top=hit.top-hh-4}b.oy=top+hh-b.sy;placed.push({x:b.sx,w,top,bot:top+hh})});
 act.forEach(b=>{const d=b.d;d.style.opacity=b.vis?b.op:0;d.style.transform=`translate(${b.sx}px,${b.sy+(b.oy||0)}px) translate(-50%,-100%) scale(${b.k})`});
}
/* ---------- tur kamera (lebih dekat, melihat karyawan di meja, aktivitas, percakapan, security) ---------- */
const STOPS=[
 {n:'Tampilan Depan Kantor',p:[26,8.5,36],t:[24,1.4,8],d:6},{n:'Gerbang Utama',p:[60,4.2,33],t:[62,1,24],d:6},{n:'Area Parkir',p:[16,9,46],t:[24,0.5,25],d:6},
 {k:'ob',n:'Area OB',d:7},{n:'Ruang Kerja Karyawan',p:[10,4.6,-3.8],t:[10,1,2],d:7},{n:'Area Komputer',p:[13,2.9,.4],t:[13,1.05,3],d:6},
 {k:'talk',n:'Diskusi',d:7},{k:'veh',n:'Kendaraan',d:7},{k:'cat',n:'Kucing Kantor',d:6},{k:'ev',n:'Aktivitas Karyawan',d:6},{n:'Seluruh Kantor',p:[30,24,50],t:[24,0,6],d:6}];
let tm='free',sc=null,follow=null,zh=0,zt=0,lastz=1,sw=0;const tour={i:0,st:'move',u:0,d:3,w:0,p0:V(0,0,0),t0:V(0,0,0),p1:V(0,0,0),t1:V(0,0,0),dyn:null,off:V(0,0,0)};
const focusObj=()=>{const t=visit.focusTrip();return t?(['snd','adm','back','final'].includes(t.state)?t.d:{g:VM[t.fleet.id].g}):null};
function areaName(n){const a=$('#area');if(n)a.textContent=n;a.classList.toggle('on',!!n)}
function setTm(m){tm=m;ST.camMode=m==='tour'?'tour':'free';$$('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===m));if(m==='free')areaName('');persist()}
function evChar(){const a=CH.filter(c=>c.legs&&!(c.task&&c.task.k==='toilet'&&c.atDest));return a.find(c=>c.atDest&&c.pose!=='wait')||a.find(c=>c.v>.3)||a[0]||null}
function dynSet(c,ids){const s=aspS();tour.dyn=c;tour.off.set(2.4*s,1+1.2*s,4.8*s)}
function dynPos(){const c=tour.dyn;tour.t1.set(c.g.position.x,1.1,c.g.position.z);tour.p1.copy(tour.t1).add(tour.off)}
function tgo(i,g=0){
 const w=STOPS[i%STOPS.length];tour.i=i%STOPS.length;tour.dyn=null;
 if(w.k==='ev'){const c=evChar();if(!c&&g<12)return tgo(i+1,g+1);if(c){dynSet(c);dynPos();areaName('')}}
 else if(w.k==='veh'){const o=visit&&visit.active()?focusObj():null;if(!o&&g<12)return tgo(i+1,g+1);if(o){dynSet(o);dynPos();tour.lab=visit.label()}}
else if(w.k==='ob'){const c=OB.find(x=>x.legs&&x.atDest)||OB.find(x=>x.legs)||OB[Math.floor(Math.random()*OB.length)];dynSet(c);dynPos();tour.lab='Petugas OB: '+c.nick+' · '+(c.ob&&c.ob.cur?OB_ACT[c.ob.cur.k].label:'Siaga')}
 else if(w.k==='cat'){dynSet({g:CATM.g,r:{nick:'Mimo'}});dynPos();tour.lab='Kucing kantor: '+CAT_LABEL[CATB.anim]}
 else if(w.k==='talk'){const o=CV.find(o=>o.steps[0].c!==o.steps[0].p);if(!o&&g<12)return tgo(i+1,g+1);if(o){const c=o.steps[0].c;dynSet(c);dynPos()}}
 else{const s=aspS(),t=V(...w.t),off=V(...w.p).sub(t).multiplyScalar(s);tour.t1.copy(t);tour.p1.copy(t).add(off)}
 tour.st='move';tour.u=0;tour.p0.copy(cam.position);tour.t0.copy(ctl.target);tour.d=THREE.MathUtils.clamp(tour.p0.distanceTo(tour.p1)/9,1.8,6.5);areaName('');
 if(tour.dyn&&tour.dyn.r&&!['veh','ob','cat'].includes(w.k))tour.lab=w.k==='talk'?'Percakapan: '+tour.dyn.r.nick:tour.dyn.r.nick+' · '+(tour.dyn.task?ACT[tour.dyn.task.k].label:'Aktivitas')
}
function tourUpd(dt){
 const w=STOPS[tour.i];
 if(tour.st==='move'){if(tour.dyn)dynPos();tour.u+=dt/tour.d;const e=ease(Math.min(1,tour.u));cam.position.lerpVectors(tour.p0,tour.p1,e);ctl.target.lerpVectors(tour.t0,tour.t1,e);if(tour.u>=1){tour.st='dwell';tour.w=w.d;areaName(tour.dyn?tour.lab:w.n)}}
 else{tour.w-=dt;sw+=dt;if(tour.dyn){dynPos();const k=Math.min(1,dt*3);cam.position.lerp(tour.p1,k);ctl.target.lerp(tour.t1,k)}else{cam.position.set(tour.p1.x+Math.sin(sw*.35)*.4,tour.p1.y+Math.sin(sw*.5)*.1,tour.p1.z)}if(tour.w<=0)tgo(tour.i+1)}
}
$$('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;
 if(t==='tour'||t==='resume'){const was=tm;follow=null;sc=null;if(sel<0)UI.showDash();setTm('tour');if(t==='tour'||was==='free'){goal=null;fitView=null;tgo(tour.i)}}
 else if(t==='reset'){$('#bk').click()}else setTm(t)});
$('#bk').addEventListener('click',()=>{backToDash();setTm('free')});
const K={},fw=V(0,0,0),rt2=V(0,0,0);
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,select'))return;K[e.key.toLowerCase()]=1});
addEventListener('keyup',e=>delete K[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in K)delete K[k]});
function manual(dt){
 if(zt>0)zt-=dt;
 const zi=(zh||(zt>0?lastz:0))+((K.w||K.arrowup||K['+']||K['=']?1:0)-(K.s||K.arrowdown||K['-']?1:0)),px=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),ro=(K.e?1:0)-(K.q?1:0);
 if(!zi&&!px&&!ro)return;if(tm==='tour')setTm('free');goal=null;fitView=null;
 const sp=K.shift?2.5:1,off=cam.position.clone().sub(ctl.target);
 if(zi)off.setLength(THREE.MathUtils.clamp(off.length()*Math.exp(-zi*dt*1.1*sp),ctl.minDistance,ctl.maxDistance));
 if(ro)off.applyAxisAngle(V(0,1,0),ro*dt*1.2);
 if(px){cam.getWorldDirection(fw);rt2.crossVectors(fw,cam.up).setY(0).normalize();ctl.target.addScaledVector(rt2,px*dt*off.length()*.9*sp)}
 cam.position.copy(ctl.target).add(off);
}
function followUpd(dt){if(!follow)return;const d=V(follow.g.position.x,1.2,follow.g.position.z).sub(ctl.target).multiplyScalar(Math.min(1,dt*5));ctl.target.add(d);cam.position.add(d)}
/* dinding depan/belakang diturunkan sesuai posisi kamera */
function cutSet(list,f){list.forEach(({up,cp,h})=>{up.scale.y=f;up.position.y=1+(h-1)*f/2;cp.position.y=1+(h-1)*f+.025})}
let cutF=1,cutB=1;
function cutApply(snap,dt=1){
 const tg=cam.position.z>6.5?.25:1,tb=cam.position.z<.8?.2:1;
 if(snap){cutF=tg;cutB=tb}else{if(Math.abs(tg-cutF)>.002)cutF+=(tg-cutF)*Math.min(1,dt*4);if(Math.abs(tb-cutB)>.002)cutB+=(tb-cutB)*Math.min(1,dt*4)}
 cutSet(CUT,cutF);cutSet(CUTB,cutB);const bs=.3+(cutB-.2)/.8*.7,full=cutB>.95;CAB.forEach(g=>g.scale.y=bs);GLS.forEach(o=>o.visible=full);BPL.forEach(o=>o.visible=full);
}
let PT;{const n=140,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rnd(-5,110);p[i*3+1]=rnd(1,14);p[i*3+2]=rnd(-10,34)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));PT=new THREE.Points(g,new THREE.PointsMaterial({color:0x7fe8ff,size:.14,transparent:true,opacity:.45,depthWrite:false}));S.add(PT)}
let cartOut=false;
function obProps(dt){
 if(!OBP||!crew)return;MD.updateOBProps(OBP,crew,tt,world.leak);
 const pc=OB.find(c=>c.tool==='cart'&&c.ob&&c.ob.cur&&c.ob.cur.k==='haul');
 if(pc){const ry=pc.g.rotation.y;OBP.cart.position.set(pc.g.position.x+Math.sin(ry)*1.05,0,pc.g.position.z+Math.cos(ry)*1.05);OBP.cart.rotation.y=ry-Math.PI/2;cartOut=true}
 else if(cartOut&&!OB.some(c=>c.tool==='cart'&&c.ob&&c.ob.cur&&c.ob.cur.k==='haul')){OBP.cart.position.set(CART[0],0,CART[1]);OBP.cart.rotation.y=0;cartOut=false}
 const mp=OB.find(c=>c.pose==='mop'&&c.legs);OBP.sign.visible=!!mp;if(mp){const ry=mp.g.rotation.y;OBP.sign.position.set(mp.g.position.x-Math.sin(ry)*.9,0,mp.g.position.z-Math.cos(ry)*.9)}
 if(RAIN)RAIN.tick(dt)}
/* ---------- loop ---------- */
const clk=new THREE.Clock();let rt=0;
function loop(){
 requestAnimationFrame(loop);
 const rdt=Math.min(clk.getDelta(),.1),dt=paused?0:rdt*speed,dc=paused?0:rdt*Math.min(speed,2);tt+=dt;
 if(goal){goal.u=Math.min(1,goal.u+rdt/goal.d);const e=ease(goal.u);cam.position.lerpVectors(goal.p0,goal.p,e);ctl.target.lerpVectors(goal.t0,goal.t,e);if(goal.u>=1)goal=null}
 if(!goal)followUpd(rdt);if(tm==='tour'&&!goal)tourUpd(rdt);manual(rdt);cutApply(false,rdt);ctl.update();if(cam.position.y<.9)cam.position.y=.9;
 drawScr(performance.now()/1000);PT.position.y=Math.sin(clk.elapsedTime*.5)*.6;
 sched.update(dt);if(sched.day!==lastDay){lastDay=sched.day;events&&events.dayReset()}
 lodN=(lodN+1)%1e6;if(lodN%15===0)ALL.forEach(c=>{c.off=!onScr(c)});
 ALL.forEach(c=>{if(!(c.g.visible||c.legs))return;if(c.off&&!c.legs&&!c.conv&&!c.bub){c.acc=(c.acc||0)+dt;if(lodN%6)return;upd(c,c.acc,tt);c.acc=0;return}upd(c,dt,tt)});
 for(const c of CH){if(dt>0){c.totT=(c.totT||0)+dt;if(c.seatNode&&c.sit>.8&&!c.legs&&world.power&&!c.conv)c.workT=(c.workT||0)+dt}if(c.pvT&&!c.task&&c.seatNode)c.jobs=(c.jobs||0)+1;c.pvT=c.task}
 timers=timers.filter(q=>{if((q.t-=dt)<=0){q.fn();return false}return true});
 if(visit)visit.update(dt);if(events)events.update(dt,sched.t,ST.sim.eventRate||1);
 if(qC!==ST.sim.quality){qC=ST.sim.quality;const d=devicePixelRatio||1,m=document.body.classList.contains('m');R.setPixelRatio(qC==='low'?1:qC==='mid'?Math.min(d,1.5):qC==='high'?Math.min(d,2):Math.min(d,m?1.5:2));rs()}
 if(CATM)CATM.g.visible=ST.sim.cat!==false;OB.forEach(o=>{if(ST.sim.ob===false)o.g.visible=false;else if(!o.g.visible)o.g.visible=true});
 if(crew&&ST.sim.ob!==false)crew.update(dt);if(CATB){CATB.update(dt);MD.poseCat(CATM,CATB,tt,dt);CATREF.g.position.x=CATB.x;CATREF.g.position.z=CATB.z;CATREF.g.position.y=.3}
 obProps(dt);
 FLEET.forEach(f=>syncVehicle(VM[f.id],f.v,night,performance.now()/1000));
 monLib&&monLib.tick(performance.now()/1000,usedMon);
 const near=FLEET.some(f=>f.v.visible&&Math.abs(f.v.x-GX)<14);gateO+=((near?1:0)-gateO)*Math.min(1,dt*2);gate.position.z=24+gateO*8.5;
 if(SC3&&visit){const B=SC3.barrier,up=visit.barrierUp?1:0;B.lift+=(up-B.lift)*Math.min(1,dt*2.2);B.pivot.rotation.x=-B.lift*Math.PI/2*.97;B.sig.emissive.setHex(up?0x20ff60:0xff2020)}
 convTick(dc);bubTick(dc);labels(rdt);
 if((rt+=rdt)>.5){rt=0;UI.tick(CH,sched,CV)}
 R.render(S,cam);
}
/* ---------- boot ---------- */
const prod=c=>c.totT?Math.round((c.workT||0)/c.totT*100):0,api={prod,PC,VM,pcInfo:i=>{const o=CH.find(c=>c.pc===i),w=world;const st=!w.power?'Mati (listrik padam)':w.dead.has(i)?'Rusak':w.boot.has(i)?'Booting':w.lag.has(i)?'Lemot':!w.net?'Aktif (offline)':'Aktif (online)';return{n:i+1,owner:o?o.nick:'-',div:o?o.div:'-',st,room:o?ROOMS[o.room].n:'-'}},vehInfo:f=>{const t=traffic.trips.find(t=>t.fleet===f);return t?{kind:SPEC_[f.kind].name,driver:t.d.nick,state:t.label(),issue:t.issue,wait:Math.round(t.waitT/ST.sim.secPerMin),bay:t.bay?t.bay.id:'-',pos:traffic.queue.indexOf(t)+1,id:t.id,doc:t.docMissing?'Belum lengkap':'Lengkap'}:null},OB,HUM,FLEET,get traffic(){return traffic},get crew(){return crew},get cat(){return CATB},focusOn,camRotate,DIVS:{...DIVISIONS,ob:OB_DIV},OB_ACT,CAT,CAT_LABEL,get visit(){return visit},get events(){return events},EVENT_LIST,world,ROOMS,CH,DIVISIONS,ACT,sched,ST,select,selChar,backToDash,setMode,setSpeed,setRun,resetSim,applyView,setTm,view:n=>{follow=null;sc=null;setTm('free');view(n)},isPaused:()=>paused,
 tourStart:()=>$('[data-t=tour]').click(),store,setSet,onChange,fmtT,parseT,validateDB,audit:()=>window.__audit()};
(async()=>{
 prog(10);stp('ai');await tick();store.load();stp('cfg',!!ST.sim&&typeof ST.sim.secPerMin==='number','pengaturan tidak terbaca');{const v=validateDB();stp('db',v.ok,'database dialog tidak valid')}await tick();gate=buildOffice();stp('env',!!gate,'bangunan gagal dibuat');prog(45);await tick();
 {const a=auditPaths();stp('arch',ROOMS.length===9&&a.ok,'denah/jalur tidak lolos audit')}await tick();
 buildChars();monLib=createMonitors(scrM);
 FLEET.forEach((f,i)=>{VM[f.id]=makeVehicleMesh(f.kind,{M,box,S,glassM},{variant:i})});DRIVERS.forEach((d,i)=>DRV.push(mkDriver(d,i)));
 OBP=MD.buildOBProps({M,box,S});CATM=MD.mkCat({M,box,S});RAIN=MD.buildRain(S);
 ALL.forEach(c=>{const d=document.createElement('div');d.className='ntag'+(c.r.fem?' f':'');d.textContent=c.nick;d.style.display='none';lab.append(d);c.tag=d});
 sched.attach(CH,HOOK);stp('chars',CH.length===12&&OB.length===2&&!!CATM,'jumlah karakter tidak sesuai');stp('behav',!!sched);stp('talk',Object.keys(DB).length>50,'database percakapan kosong');prog(70);await tick();
 const byId=id=>CH.find(c=>c.r.id===id),staff=(div,not)=>{const l=CH.filter(c=>c.div===div&&c.seatNode&&c!==not),r=l.filter(c=>c.sit>.5);return(r.length?r:l)[0]||null};
 const walkFn=(c,legs)=>{c.legs=legs;c.leg=null;c.pi=0;c.away=true;c.homing=false;c.ready=false;c.stopped=false;c.px=c.g.position.x;c.pz=c.g.position.z},routeFn=(a,b)=>(graphRoute(a,b)||[a,b]).slice(1).map(pt);
 const addHist=(c,text)=>{c.history.unshift({time:sched.clock(),text,kind:'act'});if(c.history.length>60)c.history.pop()};
 visit=traffic=new Traffic({fleet:FLEET,drivers:DRV,sched,CH,byId,enabled:()=>ST.sim.vehicles!==false,blocked:()=>false,log:t=>sched.emit({kind:'sys',text:t}),scene:sceneConv,
  route:routeFn,walk:walkFn,pickStaff:staff,after:(fn,t)=>timers.push({fn,t}),rate:()=>ST.sim.vehRate||1,maxQueue:()=>ST.sim.maxQueue||4,secPerMin:()=>ST.sim.secPerMin});
 stp('veh',!!traffic,'sistem kendaraan gagal');stp('orch',!!sched.stats);
 const lotBusy=()=>traffic.trips.some(t=>['enter1','inspect','enter2','park','depart'].includes(t.state)||t.state==='final'&&t.finalDone);
 crew=new ObCrew({nearest:c=>{const d=n=>{const p=pt(n);return Math.hypot(p[0]-c.g.position.x,p[1]-c.g.position.z)};return Object.keys(NODES).reduce((a,b)=>d(b)<d(a)?b:a)},obs:OB,walk:walkFn,route:routeFn,pt,reserve:(r,sp)=>!!sched.acquire(r,sp),release:(r,sp)=>sched.release(r,sp),scene:sceneConv,
  log:(t,c)=>{sched.emit({kind:'act',id:c&&c.r.id,nick:c&&c.r.nick,div:'ob',text:t});if(c)addHist(c,t)},lotBusy,secPerMin:()=>ST.sim.secPerMin,clock:()=>sched.clock(),rain:()=>world.rain});
 CATB=new CatBrain({people:()=>HUM,vehicles:()=>FLEET.map(f=>f.v),enabled:()=>ST.sim.cat!==false,onMeow:()=>meowSound(ST.sim.sound),
  noticed:(cat,list)=>{for(const p of list){if(p.conv||p.legs&&p.v>.5)continue;if(Math.random()<(p.div==='ob'?.9:.35)){p.look=CATREF;p.ls=3.2;
    if(p.div==='ob'&&!p.conv&&convOK()&&Math.random()<.35){const o=OB.find(x=>x!==p&&!x.conv&&dist2(x,p)<80);sceneConv('ob:cat',{A:p,B:o})}}}}});
 const prn=new THREE.MeshStandardMaterial({color:0x113311,emissive:0x2cff6a,emissiveIntensity:1.2});{const pg=new THREE.Group();pg.position.set(PRINTER[0],0,PRINTER[1]);S.add(pg);box(.6,.9,.1,0,.45,0,M(0x6b7280),pg);box(.5,.35,.45,0,1.05,0,M(0xe5e7eb),pg);box(.34,.02,.22,0,1.24,.05,M(0xffffff),pg);const l=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.03),prn);l.position.set(.2,1.12,.24);pg.add(l)}
 events=new Events({printer:st=>{prn.emissive.setHex(st==='ok'?0x2cff6a:st==='jam'?0xff3030:0xffb020);prn.emissiveIntensity=1.4},CH,OB,crew,sched,world,byId,scene:sceneConv,log:t=>sched.emit({kind:'sys',text:t}),alert:alertSet,refresh:refreshMon,enabled:()=>ST.sim.events!==false,traffic,visit:traffic,rain:()=>world.rain,fx:()=>lightFx()});
 stp('evt',!!events,'event engine gagal');prog(90);await tick();
 UI=initUI(api);stp('dash',!!UI,'dashboard gagal');window.__sim={CH,OB,HUM,ALL,sched,CV,ST,api,hitBox,FLEET,crew,get cat(){return CATB},get traffic(){return traffic},get visit(){return visit},get events(){return events},world};applyView();setMode(ST.mode==='night');stp('light');speed=ST.speed;setSpeed(speed);resetSim();setRun(false);
 cutApply(true);
 setTm('free');ctl.autoRotate=false;view('iso',true);
 stp('cam',!!ctl&&!!cam);UI.showDash();const runDiag=()=>{const a=window.__audit(),T=traffic.stats();const r=[{id:'pw',ok:!!world.power,why:'listrik padam'},{id:'net',ok:!!world.net,why:'internet terputus'},{id:'ac',ok:world.ac!==false,why:'AC mati'},{id:'pc',ok:PC.length===9,why:'jumlah komputer '+PC.length},{id:'chr',ok:a.manusia===14&&a.kucing===1,why:'karakter tidak lengkap'},{id:'veh',ok:!!traffic&&typeof T.total==='number',why:'antrean kendaraan tidak merespons'},{id:'env',ok:!!gate,why:'lingkungan kantor gagal dibuat'},{id:'db',ok:validateDB().ok,why:'database dialog tidak valid'}];window.__SPL&&window.__SPL.diag(r);if(!a.ok)console.warn('Audit gagal, lihat console')};runDiag();if(window.__SPL)window.__SPL.onRetry=id=>{if(id==='diag')runDiag();else location.reload()};
 initUpdater({toast:UI.toast,auto:ST.sim.autoUpdate});prog(100);await tick();loop();window.__SPL&&window.__SPL.ready();
})().catch(e=>{console.error(e);window.__SPL&&window.__SPL.fail(e.message)});
