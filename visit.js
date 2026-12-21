/* visit.js – skenario kunjungan kendaraan (satu kendaraan per kunjungan):
   masuk gerbang -> berhenti di pos Security (diperiksa) -> palang naik -> masuk ke area parkir depan kantor -> parkir mundur ->
   driver turun, ke ruang Tim SND (cek berkas) lalu Tim Admin (cek berkas) -> kembali ke kendaraan -> keluar lewat gerbang.
   Logika murni (host menyediakan kendaraan, karakter, dialog, dan rute). */
import {visitPaths,SPEC} from './vehicles.js';
import {CHECK,BAYS,DOOR} from './layout.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
export const DRIVERS={truck:{nick:'Pak Dedi',call:'Pak Dedi',id:'TMU-01'},van:{nick:'Pak Rahmat',call:'Pak Rahmat',id:'TMU-02'}};
export class Visit{
 constructor(h){this.h=h;this.paths={truck:visitPaths('truck'),van:visitPaths('van')};this.kindI=0;this.reset()}
 reset(){const h=this.h;this.state='idle';this.t=8;this.checkDone=false;this.relSND=false;this.relADM=false;this.barrierUp=false;this.n=0;this.k=0;this.sc=null;this.flag={};
  for(const k in h.veh){h.veh[k].visible=false}for(const k in h.drivers){const d=h.drivers[k];d.g.visible=false;d.legs=null;d.leg=null;d.conv=null;d.talk=0}this.kind=null;this.v=null;this.d=null}
 label(){return{idle:'Menunggu kendaraan berikutnya',approach:'Masuk melalui gerbang utama',check:'Berhenti di pos Security (pemeriksaan)',enter:'Masuk ke area parkir',park:'Parkir mundur',alight:'Driver turun dari kendaraan',snd:'Driver cek berkas di Tim SND',adm:'Driver cek berkas di Tim Admin',back:'Driver kembali ke kendaraan',leave:'Kendaraan keluar gerbang'}[this.state]}
 active(){return this.state!=='idle'}
 current(){return this.state==='snd'||this.state==='adm'||this.state==='back'?this.d:this.v}
 window(){const v=this.v,d=this.d;return v.anchor(v.spec.cab-.2,v.spec.w/2-.35)}
 scene(pool,parts,then){const c=this.h.scene(pool,parts);this.sc=c;return c}
 running(){return this.sc&&!this.sc.finished}
 start(){
  const h=this.h,kind=['truck','van'][this.kindI++%2];this.kind=kind;this.v=h.veh[kind];this.d=h.drivers[kind];const P=this.paths[kind];
  this.checkDone=false;this.relSND=false;this.relADM=false;this.barrierUp=false;this.flag={};this.sc=null;
  this.v.visible=true;this.v.place(P.start[0],P.start[1],-1,0);this.v.go(P.approach,{vmax:7});
  this.d.g.visible=false;this.d.legs=null;this.d.ready=true;
  h.log(`${SPEC[kind].name} (${this.d.nick}) mendekati gerbang utama.`);this.state='approach';this.k=0;
 }
 update(dt){
  const h=this.h;
  if(this.v){this.v.update(dt);if(this.d&&this.d.g&&!this.d.g.visible&&['approach','check','enter','park','leave'].includes(this.state)){const w=this.window();this.d.g.position.set(w[0],0,w[1])}}
  const v=this.v,d=this.d,kind=this.kind;
  switch(this.state){
  case'idle':if(!h.enabled()||h.blocked())return;if((this.t-=dt)<=0)this.start();break;
  case'approach':
   if(!this.flag.radio&&v.x<92){this.flag.radio=1;h.sched.vehicle(`${SPEC[kind].name} ${d.nick}`,()=>this.checkDone);
    const hen=h.byId('SEC-01'),bd=h.byId('SND-01');this.scene('visit:radio',{A:hen,B:bd})}
   if(v.arrived){this.state='check';this.k=0;this.flag.scene=0}break;
  case'check':{
   this.k+=dt;const ag=h.byId('SEC-03'),hen=h.byId('SEC-01'),ready=ag&&ag.task&&ag.task.k==='inspect'&&ag.atDest;
   if(!this.flag.scene&&(ready||this.k>22)){this.scene('visit:check',{D:d,G:ready?ag:hen});if(this.sc)this.flag.scene=1}
   else if(this.flag.scene===1&&this.sc.finished||this.k>70){this.flag.scene=2;this.checkDone=true;this.barrierUp=true;h.log('Pemeriksaan selesai, palang dibuka.');v.go(this.paths[kind].enter,{vmax:4.6,hold:1.8});this.state='enter'}
   break}
  case'enter':
   if(this.barrierUp&&v.x<CHECK.barrier.x-6.5)this.barrierUp=false;
   if(v.arrived){this.state='park';v.go(this.paths[kind].park,{rev:true,vmax:1.8,hold:1});h.log(`${d.nick} memarkir kendaraan di depan kantor.`)}break;
  case'park':if(v.arrived){this.state='alight';this.k=0}break;
  case'alight':{
   this.k+=dt;if(this.k<1.6)break;
   const dr=DOOR[kind],node=kind==='truck'?'DRV_T':'DRV_V';d.g.visible=true;d.g.position.set(dr[0],0,dr[1]);d.g.rotation.y=Math.PI/2;d.home=[dr[0],dr[1]];d.hr=0;d.homePose='look';d.ready=false;
   const R=h.route;h.walk(d,[
    {p:R(node,'VSND'),stop:{d:999,pose:'doc',label:'menyerahkan berkas ke Tim SND',face:{x:5,z:2.7},until:()=>this.relSND}},
    {p:R('VSND','VADM'),stop:{d:999,pose:'doc',label:'menyerahkan berkas ke Tim Admin',face:{x:11.5,z:2.7},until:()=>this.relADM}},
    {p:R('VADM',node),stop:null}]);
   h.log(`${d.nick} turun dan menuju ruang Tim SND.`);this.state='snd';this.flag={};break}
  case'snd':
   if(!this.flag.s&&d.atDest&&d.poseLabel&&/SND/.test(d.poseLabel)){const b=h.pickStaff('snd');if(this.scene('visit:snd',{D:d,B:b}))this.flag.s=1}
   if(this.flag.s&&!this.flag.done&&this.sc&&this.sc.finished){this.flag.done=1;this.relSND=true;h.log('Berkas SND selesai diperiksa; driver menuju Tim Admin.');this.state='adm';this.flag={};
    h.after(()=>{const a=h.pickStaff('snd'),b=h.pickStaff('snd',a);if(a&&b)this.scene('visit:after',{A:a,B:b})},7)}
   break;
  case'adm':
   if(!this.flag.s&&d.atDest&&d.poseLabel&&/Admin/.test(d.poseLabel)){const s=h.pickStaff('admin');if(this.scene('visit:adm',{D:d,S:s}))this.flag.s=1}
   if(this.flag.s&&!this.flag.done&&this.sc&&this.sc.finished){this.flag.done=1;this.relADM=true;h.log('Berkas Admin selesai; driver kembali ke kendaraan.');this.state='back';this.flag={}}
   break;
  case'back':
   if(!d.legs&&d.ready){d.g.visible=false;h.log(`${d.nick} masuk kendaraan dan bersiap keluar.`);v.go(this.paths[kind].depart,{vmax:4.6,hold:1.8});this.state='leave';this.flag={}}break;
  case'leave':
   if(!this.flag.bye&&v.x>CHECK[kind]+3&&v.z>24&&v.x<80&&v.p===this.paths[kind].depart){this.flag.bye=1;this.scene('visit:bye',{D:d,H:h.byId('SEC-01')})}
   if(v.arrived){v.visible=false;h.log(`${SPEC[kind].name} meninggalkan area kantor.`);this.state='idle';this.t=rnd(35,70);this.n++}break;
  }
 }
}
