/* scenery.js – objek 3D tambahan V8: area parkir, palang pos periksa, rambu, model kendaraan, lemari arsip, panel listrik.
   Semua helper (box, M, tile, S, lampM, glassM) dipinjam dari script.js agar gaya & cache material sama. */
import * as THREE from 'three';
import {LOT,ROAD,LANE,BAYS,BAYLIST,CHECK,ARCHIVE,PANEL} from './layout.js';
import {SPEC} from './vehicles.js';

const label=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};

export function buildParking(E){
 const {S,M,box,tile,lampM,pick}=E,cur=0xcfd3da;
 const w=LOT.x2-LOT.x1,d=LOT.z2-LOT.z1,cx=(LOT.x1+LOT.x2)/2,cz=(LOT.z1+LOT.z2)/2;
 const rt=tile('#2d3037','#2a2d33',0);rt.repeat.set(w/2.2,d/2.2);
 const lot=box(w,.1,d,cx,.05,cz,new THREE.MeshStandardMaterial({map:rt,roughness:.95}));lot.userData.room=8;pick.push(lot);
 // kerb & garis marka
 box(w,.12,.3,cx,.06,LOT.z1+.15,M(cur));box(w,.12,.3,cx,.06,LOT.z2-.15,M(cur));box(.3,.12,d,LOT.x1+.15,.06,cz,M(cur));
 const wl=M(0xf4f6fa,{roughness:.6});
 for(const [b,k] of [[BAYLIST[0],'truck'],[BAYLIST[1],'truckM'],[BAYLIST[2],'guest']]){const sp=SPEC[k],hw=sp.w/2+.35,z0=b.z-sp.half[1]-.5,z1=b.z+sp.half[0]+.5;
  box(.12,.02,z1-z0,b.x-hw,.11,(z0+z1)/2,wl);box(.12,.02,z1-z0,b.x+hw,.11,(z0+z1)/2,wl);box(hw*2+.12,.02,.12,b.x,.11,z1,wl)}
 // petak parkir tambahan (sisi barat, sejajar panjang gedung kantor)
 for(let x=2;x<=17;x+=3){box(.12,.02,5.2,x,.11,LOT.z2-.3-2.6,wl);box(.6,.1,.2,x+1.5,.1,LOT.z2-.55,M(0xf2c230))}
 box(.12,.02,5.2,17+3,.11,LOT.z2-.3-2.6,wl);box(15.2,.02,.12,9.6,.11,LOT.z2-.3-5.2,wl);
 for(const [x,c] of [[3.5,0x2f6fd0],[9.5,0xd9d9de],[12.5,0x2b2f38]]){box(1.8,.6,4,x,.5,LOT.z2-3,M(c));box(1.6,.5,2.1,x,1.05,LOT.z2-3.3,M(0x8fb8e8))}
 // panah lajur & garis tengah jalan masuk
 for(let x=LOT.x1+2;x<LOT.x2-1;x+=4)box(2,.02,.14,x,.11,(LANE.in+LANE.out)/2-.2,M(0xf2c230));
 // lampu taman area parkir
 [[4,LOT.z1+.6],[12,LOT.z1+.6],[20,LOT.z1+.6],[28,LOT.z1+.6],[36,LOT.z1+.6],[8,LOT.z2-.6],[15,LOT.z2-.6],[22,LOT.z2-.6],[40,LOT.z2-.6]].forEach(([x,z])=>{box(.12,4,.12,x,2,z,M(0x555555));const l=new THREE.Mesh(new THREE.SphereGeometry(.3,8,8),lampM);l.position.set(x,4.1,z);S.add(l)});
 // rambu parkir
 {const px=LOT.x2-2.2,pz=LOT.z2+.5;box(.1,2.6,.1,px-.7,1.3,pz,M(0x555555));box(.1,2.6,.1,px+.7,1.3,pz,M(0x555555));
  const t=label(256,128,(g,W,H)=>{g.fillStyle='#0b3d91';g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(5,5,W-10,H-10);g.fillStyle='#fff';g.font='800 58px sans-serif';g.textAlign='center';g.fillText('P',58,84);g.font='800 34px sans-serif';g.fillText('PARKIR',166,76)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.85),new THREE.MeshBasicMaterial({map:t}));m.position.set(px,2.1,pz+.06);S.add(m)}
 // palang pos pemeriksaan (lengan terangkat saat kendaraan diizinkan masuk)
 const B=CHECK.barrier,pivot=new THREE.Group();pivot.position.set(B.x,1.05,B.z);S.add(pivot);
 box(.34,1.1,.34,B.x,.55,B.z-.05,M(0x2f4f8f));
 for(let i=0;i<6;i++){const sl=B.len/6;box(.14,.14,sl,0,0,sl*(i+.5),M(i%2?0xf4f6fa:0xd9322e),pivot)}
 box(.16,.3,.5,0,0,-.3,M(0x333333),pivot);
 // lampu sinyal kecil di tiang palang
 const sig=new THREE.MeshStandardMaterial({color:0x222222,emissive:0xff2020,emissiveIntensity:1.6});const sl=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.12),sig);sl.position.set(B.x,1.2,B.z-.05);S.add(sl);
 return{barrier:{pivot,sig,lift:0},lot};
}

/* lemari arsip (dinding belakang teras) & panel listrik (dinding depan kasir) */
export function buildFurniture(E){
 const {M,box,CAB,S}=E;
 const cg=new THREE.Group();cg.position.set(ARCHIVE[0],0,ARCHIVE[1]);S.add(cg);CAB.push(cg);
 box(.9,1.5,.5,0,.75,0,M(0x6f7f99,{metalness:.4,roughness:.5}),cg);[.4,.85,1.3].forEach(y=>box(.8,.02,.02,0,y,.26,M(0xd8dde8),cg));
 [0,1,2].forEach(i=>box(.22,.2,.3,-.28+i*.28,1.6,0,M([0xe8d9a8,0xbfd0ea,0xe0a8a8][i]),cg));
 const pg=new THREE.Group();pg.position.set(PANEL[0],0,PANEL[1]);S.add(pg);
 box(.5,.7,.14,0,.62,0,M(0xb8bfcc,{metalness:.5,roughness:.4}),pg);
 const lamp=new THREE.MeshStandardMaterial({color:0x113311,emissive:0x2cff6a,emissiveIntensity:1.2});
 const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.03),lamp);l.position.set(-.12,.8,.08);pg.add(l);
 box(.3,.2,.02,.02,.55,.08,M(0x444a55),pg);
 return{panelLamp:lamp};
}

/* model kendaraan: badan, kaca, roda berputar, lampu depan/belakang/rem/hazard, plat nama. kind: truck|truckM|van|guest */
const PAL={priv:[0x9a2f3a,0x2f4f8a,0x3a3d46,0xe8e8ec],motor:[0xc23b2b,0x2f6fd0,0x222222],truck:[0x2f5db3,0xc2452d,0x2e8b57],truckM:[0xe0a526,0x3a7bd5,0x8a5cc2],van:[0x2f5db3,0x1d9a8a,0xd9693a],guest:[0xd9d9de,0x2b2f38,0xa8302c,0x2f6fd0]};
export function makeVehicleMesh(kind,E,opt={}){
 const {M,box,S,glassM}=E,g=new THREE.Group(),wheels=[],vr=opt.variant||0,pal=PAL[kind]||PAL.van,col=pal[vr%pal.length];
 const head=new THREE.MeshStandardMaterial({color:0xfff5d0,emissive:0xfff0b0,emissiveIntensity:0}),tail=new THREE.MeshStandardMaterial({color:0x6a1010,emissive:0xff2020,emissiveIntensity:.2}),rev=new THREE.MeshStandardMaterial({color:0xdddddd,emissive:0xffffff,emissiveIntensity:0}),haz=new THREE.MeshStandardMaterial({color:0x7a4a00,emissive:0xffa000,emissiveIntensity:0});
 const wheel=(x,z,r)=>{const pv=new THREE.Group();pv.position.set(x,r,z);const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.3,14),M(0x111111));t.rotation.x=Math.PI/2;t.castShadow=true;pv.add(t);
  box(r*1.45,r*.3,.34,0,0,0,M(0xc9ced8,{metalness:.6}),pv);g.add(pv);wheels.push(pv);return pv};
 const plate=(txt,sub,w,h,x,y,z,flip)=>{const t=label(256,Math.round(256*h/w),(c,W,H)=>{c.fillStyle='#f4f6fa';c.fillRect(0,0,W,H);c.fillStyle='#d9322e';c.fillRect(0,H*.72,W,H*.28);c.fillStyle='#16306b';c.font=`800 ${H*.34}px sans-serif`;c.textAlign='center';c.fillText(txt,W/2,H*.5);c.fillStyle='#fff';c.font=`700 ${H*.17}px sans-serif`;c.fillText(sub,W/2,H*.92)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(x,y,z);if(flip)m.rotation.y=Math.PI;g.add(m)};
 let flatW=null;
 const lights=(xf,xb,zs,yf,yb)=>zs.forEach(z=>{box(.06,.25,.4,xf,yf,z,head,g);box(.06,.26,.34,xb,yb,z,tail,g);box(.08,.14,.14,xf,yf+.22,z*1.05,haz,g);box(.08,.14,.14,xb,yb+.22,z*1.05,haz,g)});
 if(kind==='truck'){
  box(5.2,2.5,2.3,-1.2,2.1,0,M(0xf4f6fa),g);box(5.22,.5,2.32,-1.2,1.1,0,M(col),g);box(1.7,1.9,2.3,2.4,1.55,0,M(col),g);box(.05,.7,2,3.27,1.9,0,glassM,g);box(.9,.6,.04,2.45,1.95,1.16,glassM,g);box(.9,.6,.04,2.45,1.95,-1.16,glassM,g);
  box(2.3,.2,2.2,-1.2,.82,0,M(0x333842),g);box(.25,.5,.2,2.9,.9,1.15,M(0x222222),g);
  [-3,-1.8,2.3].forEach(x=>{const a=wheel(x,1.1,.5);wheel(x,-1.1,.5);if(x===-3)flatW=a});
  plate('EKSPEDISI','CEPAT · AMAN',3.6,1.1,-1.2,2.3,1.16,false);plate('EKSPEDISI','CEPAT · AMAN',3.6,1.1,-1.2,2.3,-1.16,true);
  lights(3.28,-3.83,[.8,-.8],.95,.95);box(.06,.18,.2,-3.83,.7,0,rev,g);
 }else if(kind==='truckM'){
  box(3.5,2.1,2.05,-.9,1.95,0,M(0xf4f6fa),g);box(3.52,.4,2.07,-.9,1.0,0,M(col),g);box(1.35,1.6,2.05,1.55,1.45,0,M(col),g);box(.05,.6,1.8,2.23,1.75,0,glassM,g);box(.8,.5,.04,1.6,1.8,1.04,glassM,g);box(.8,.5,.04,1.6,1.8,-1.04,glassM,g);
  box(3,.2,1.9,-.9,.76,0,M(0x333842),g);
  [-2.1,1.6].forEach(x=>{const a=wheel(x,.98,.44);wheel(x,-.98,.44);if(x<0)flatW=a});
  plate('LOGISTIK','ANTAR CEPAT',2.8,.9,-.9,2.0,1.04,false);plate('LOGISTIK','ANTAR CEPAT',2.8,.9,-.9,2.0,-1.04,true);
  lights(2.24,-2.66,[.7,-.7],.85,.85);box(.06,.16,.2,-2.66,.62,0,rev,g);
 }else if(kind==='motor'){
  box(1.5,.18,.34,0,.6,0,M(0x222222),g);box(.7,.45,.34,-.05,.85,0,M(col),g);box(.5,.1,.3,-.5,1.0,0,M(0x1a1a1a),g);box(.08,.5,.08,.62,1.0,0,M(0x888888),g);box(.06,.06,.7,.64,1.25,0,M(0x222222),g);
  [-.62,.68].forEach(x=>{const a=wheel(x,0,.3);if(x<0)flatW=a});lights(1.02,-1.02,[0],.95,.85);
 }else if(kind==='priv'){
  box(4.0,.7,1.72,0,.65,0,M(col),g);box(1.9,.6,1.55,-.3,1.22,0,M(col),g);box(.05,.48,1.4,.65,1.22,0,glassM,g);box(.05,.48,1.4,-1.25,1.22,0,glassM,g);box(1.4,.48,.04,-.3,1.24,.79,glassM,g);box(1.4,.48,.04,-.3,1.24,-.79,glassM,g);
  [-1.25,1.25].forEach(x=>{const a=wheel(x,.8,.33);wheel(x,-.8,.33);if(x<0)flatW=a});lights(2.02,-2.02,[.62,-.62],.7,.75);box(.06,.14,.18,-2.02,.55,0,rev,g);
 }else if(kind==='guest'){
  box(4.1,.7,1.75,0,.65,0,M(col),g);box(2.1,.62,1.6,-.3,1.25,0,M(col),g);box(.05,.5,1.45,.78,1.25,0,glassM,g);box(.05,.5,1.45,-1.38,1.25,0,glassM,g);box(1.6,.5,.04,-.3,1.27,.81,glassM,g);box(1.6,.5,.04,-.3,1.27,-.81,glassM,g);
  [-1.3,1.3].forEach(x=>{const a=wheel(x,.82,.34);wheel(x,-.82,.34);if(x<0)flatW=a});
  lights(2.06,-2.06,[.65,-.65],.7,.75);box(.06,.14,.18,-2.06,.55,0,rev,g);
 }else{
  box(3.2,1.4,1.8,-.3,1.15,0,M(0xf4f6fa),g);box(1.4,1.1,1.8,1.9,.95,0,M(col),g);box(.05,.6,1.6,2.62,1.1,0,glassM,g);box(.8,.5,.04,1.95,1.2,.91,glassM,g);box(.8,.5,.04,1.95,1.2,-.91,glassM,g);
  [-1.2,1.6].forEach(x=>{const a=wheel(x,.9,.38);wheel(x,-.9,.38);if(x<0)flatW=a});
  plate('KURIR','EXPRESS',2.1,.8,-.55,1.25,.91,false);plate('KURIR','EXPRESS',2.1,.8,-.55,1.25,-.91,true);
  lights(2.63,-1.93,[.6,-.6],.7,.8);box(.06,.14,.18,-1.93,.55,0,rev,g);
 }
 g.visible=false;S.add(g);
 return{g,wheels,head,tail,rev,haz,flatW,kind};
}
export function syncVehicle(vm,v,night,t){
 vm.g.visible=v.visible;if(!v.visible)return;
 const bob=v.v<.05?Math.sin(t*22)*.006:0; // getaran mesin saat idle
 vm.g.position.set(v.x,bob,v.z);vm.g.rotation.y=v.yaw();
 vm.wheels.forEach(w=>w.rotation.z=-v.wheelA);
 vm.head.emissiveIntensity=night?2.4:.15;vm.tail.emissiveIntensity=v.brake?2.6:(night?.9:.2);vm.rev.emissiveIntensity=v.reversing&&v.v>.05?2:0;
 vm.haz.emissiveIntensity=v.flat&&v.v<.3&&Math.sin(t*7)>0?2.8:0;
 if(vm.flatW){vm.g.rotation.z=v.flat?.03:0;vm.flatW.children[0].scale.set(1,v.flat?.82:1,1)}
}
