/* vehicles.js – gerak kendaraan (murni matematika, tanpa Three.js, bisa diuji di Node).
   Jalur dibangun dari garis lurus + busur + perpindahan lajur halus; kendaraan mengikuti jalur dengan profil kecepatan
   (percepatan, pengereman, perlambatan di tikungan) dan arah hadap yang diperhalus. Parkir mundur memakai busur 90°. */
import {BAYS,BAYLIST,LANE,CHECK,INSPECT_X,QUEUE} from './layout.js';

const TAU=Math.PI*2;
export const SPEC={
 truck:{len:7.05,w:2.3,front:2.4,half:[3.8,3.25],wheel:.5,cab:2.4,name:'Truk besar',tag:'Truk besar'},
 truckM:{len:5.7,w:2.1,front:2.0,half:[3.1,2.7],wheel:.44,cab:2.0,name:'Truk sedang',tag:'Truk sedang'},
 van:{len:4.52,w:1.8,front:1.9,half:[1.9,2.62],wheel:.38,cab:1.9,name:'Mobil operasional',tag:'Mobil operasional'},
 motor:{len:2.0,w:.8,front:1.0,half:[1.0,1.3],wheel:.3,cab:1.0,name:'Motor',tag:'Motor'},
 priv:{len:4.2,w:1.72,front:1.75,half:[1.75,2.45],wheel:.33,cab:1.75,name:'Mobil pribadi',tag:'Mobil pribadi'},
 guest:{len:4.3,w:1.75,front:1.8,half:[1.8,2.5],wheel:.34,cab:1.8,name:'Kendaraan tamu',tag:'Kendaraan tamu'}};
for(const k in SPEC){SPEC[k].back=SPEC[k].len-SPEC[k].front}

/* ---------- primitif jalur ---------- */
const line=(a,b,st=.5)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/st)),o=[];for(let i=0;i<=n;i++)o.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return o};
const arc=(c,r,a0,a1,st=.35)=>{const n=Math.max(4,Math.ceil(Math.abs(a1-a0)*r/st)),o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)])}return o};
const shift=(a,zEnd,len,st=.5)=>{const n=Math.max(2,Math.ceil(len/st)),o=[];for(let i=0;i<=n;i++){const u=i/n,e=u*u*(3-2*u);o.push([a[0]+len*u,a[1]+(zEnd-a[1])*e])}return o}; // lajur bergeser, kemiringan nol di kedua ujung
const join=(...parts)=>{const o=[];for(const p of parts)for(const q of p){const l=o[o.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>1e-3)o.push(q)}return o};

export class Path{
 constructor(pts){this.pts=pts;this.cum=[0];for(let i=1;i<pts.length;i++)this.cum.push(this.cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));this.len=this.cum[pts.length-1];
  this.k=pts.map((_,i)=>{ // kelengkungan (1/m) untuk batas kecepatan tikungan
   if(i<2||i>pts.length-3)return 0;const a=pts[i-2],b=pts[i],c=pts[i+2],h1=Math.atan2(b[1]-a[1],b[0]-a[0]),h2=Math.atan2(c[1]-b[1],c[0]-b[0]);let d=h2-h1;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.abs(d)/Math.max(.01,this.cum[Math.min(pts.length-1,i+2)]-this.cum[i-2])})}
 idx(s){let lo=0,hi=this.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(this.cum[m]<=s)lo=m;else hi=m}return lo}
 pos(s){s=Math.max(0,Math.min(this.len,s));const i=this.idx(s),a=this.pts[i],b=this.pts[Math.min(i+1,this.pts.length-1)],d=this.cum[Math.min(i+1,this.cum.length-1)]-this.cum[i],u=d>1e-6?(s-this.cum[i])/d:0;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
 at(s){const p=this.pos(s),a=this.pos(s-.5),b=this.pos(s+.5);let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return{x:p[0],z:p[1],tx:tx/l,tz:tz/l}}
 curv(s){return this.k[this.idx(s)]||0}
}

/* ---------- kendaraan ---------- */
export class Vehicle{
 constructor(kind){this.kind=kind;this.spec=SPEC[kind];this.x=0;this.z=0;this.fx=-1;this.fz=0;this.v=0;this.p=null;this.s=0;this.rev=false;this.vmax=5;this.vend=0;this.acc=2.2;this.dec=3.2;
  this.arrived=true;this.brake=false;this.reversing=false;this.wheelA=0;this.visible=false;this.idleT=0;this.hold=0}
 place(x,z,fx=-1,fz=0){this.x=x;this.z=z;const l=Math.hypot(fx,fz)||1;this.fx=fx/l;this.fz=fz/l;this.v=0;this.p=null;this.arrived=true}
 go(path,o={}){this.p=path;this.s=0;this.rev=!!o.rev;this.vmax=o.vmax||5;this.vend=o.stop===false?(o.vend??this.vmax):0;this.acc=o.acc||2.2;this.dec=o.dec||3.2;this.arrived=false;this.hold=o.hold||0}
 /* sisa jarak ke ujung jalur (m) */
 remain(){return this.p?Math.max(0,this.p.len-this.s):0}
 update(dt){
  if(this.hold>0){this.hold-=dt;this.v=0;this.brake=true;return}
  if(!this.p||this.arrived){this.v=Math.max(0,this.v-this.dec*dt);this.brake=true;this.reversing=false;this.idleT+=dt;return}
  const rem=this.p.len-this.s,kappa=this.p.curv(this.s);
  let vt=this.vmax;
  if(kappa>.02)vt=Math.min(vt,Math.max(1.3,Math.sqrt(2.2/kappa))); // melambat di tikungan
  vt=Math.min(vt,Math.sqrt(this.vend*this.vend+2*this.dec*.85*rem)); // rem halus menuju titik henti
  if(this.vend===0&&rem<1.2)vt=Math.min(vt,Math.max(.3,rem*.9));
  if(this.v<vt)this.v=Math.min(vt,this.v+this.acc*dt);else this.v=Math.max(vt,this.v-this.dec*dt);
  this.brake=this.v>vt+.02||(this.vend===0&&rem<2.2&&this.v>.2);
  this.s=Math.min(this.p.len,this.s+this.v*dt);
  const q=this.p.at(this.s);this.x=q.x;this.z=q.z;
  const sg=this.rev?-1:1,k=Math.min(1,dt*10);let fx=this.fx+(sg*q.tx-this.fx)*k,fz=this.fz+(sg*q.tz-this.fz)*k;const l=Math.hypot(fx,fz)||1;this.fx=fx/l;this.fz=fz/l;
  this.reversing=this.rev;this.wheelA+=sg*this.v*dt/this.spec.wheel;this.idleT=0;
  if(this.p.len-this.s<.015){this.arrived=true;if(this.vend===0)this.v=0}
 }
 /* sudut rotasi sumbu-y untuk model (depan = +x lokal) */
 yaw(){return Math.atan2(-this.fz,this.fx)}
 /* titik di sisi kendaraan: f = jarak ke depan dari pusat, r = jarak ke kanan (sisi pengemudi) */
 anchor(f,r){const rx=-this.fz,rz=this.fx;return[this.x+this.fx*f+rx*r,this.z+this.fz*f+rz*r]}
}

/* ---------- jalur satu kunjungan (V9): antre -> pos periksa -> palang -> titik periksa dokumen -> parkir mundur -> keluar ---------- */
export const slotFront=(kind)=>SPEC[kind].front;                       // jarak pusat->bumper depan
export const headX=(kind)=>QUEUE.headFront+SPEC[kind].front;           // posisi pusat saat di depan palang (urutan pertama)
export const inspectX=(kind)=>INSPECT_X-SPEC[kind].back;               // posisi pusat saat diperiksa di dalam palang
/* posisi antrean ke-i (0 = terdepan) diberikan daftar kendaraan di antrean; tiap kendaraan menjaga jarak dari bumper belakang depannya */
export function queueSlots(kinds){let x=null;return kinds.map(k=>{const sp=SPEC[k];const c=x===null?headX(k):x+sp.front;x=c+sp.back+QUEUE.gap;return c})}
export function approachPath(kind,fromX,toX){return new Path(line([fromX,QUEUE.lane],[toX,QUEUE.lane],1))}
export function visitPaths(kind,bay){
 bay=bay||BAYLIST.find(b=>b.kinds.includes(kind));
 const lane=LANE.in,xs=bay.x-bay.R,hx=headX(kind),ix=inspectX(kind);
 const toInspect=new Path(line([hx,lane],[ix,lane]));
 const toBay=new Path(line([ix,lane],[xs,lane]));
 const zc=lane+bay.R; // pusat busur mundur
 const park=new Path(join(arc([xs,zc],bay.R,-Math.PI/2,0),line([bay.x,zc],[bay.x,bay.z])));
 const zo=bay.lane+bay.Rout; // pusat busur keluar (belok kanan menuju timur)
 const depart=new Path(join(line([bay.x,bay.z],[bay.x,zo]),arc([bay.x+bay.Rout,zo],bay.Rout,Math.PI,1.5*Math.PI),shift([bay.x+bay.Rout,bay.lane],LANE.out,16),line([bay.x+bay.Rout+16,LANE.out],[LANE.spawn,LANE.out],1)));
 return{toInspect,toBay,park,depart,bay,checkX:hx,inspectX:ix,pre:[xs,lane]};
}
