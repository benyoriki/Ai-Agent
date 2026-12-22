/* visit.js – alur SATU kendaraan (Trip) pada sistem antrean V9. Pengatur antrean ada di traffic.js.
   Alur: datang -> antre -> (giliran) palang dibuka -> masuk -> Security periksa dokumen di dalam palang -> diarahkan ke petak parkir
   -> parkir mundur -> pengemudi turun membawa dokumen -> Tim SND -> (jika perlu) Tim Admin -> kembali ke kendaraan
   -> pemeriksaan akhir Security -> kendaraan keluar lewat lajur keluar. Logika murni; host menyediakan karakter, dialog, rute.
   Skenario masalah: ban bocor, dokumen kurang, macet / jalan rusak / terlambat (pemberitahuan sebelum datang), menunggu terlalu lama. */
import {visitPaths,SPEC,approachPath,headX,inspectX} from './vehicles.js';
import {CHECK,NODES,LANE,QUEUE} from './layout.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
/* kumpulan pengemudi (data dummy). id TMU = tamu */
export const DRIVERS=[
 {id:'TMU-01',nick:'Pak Darto',call:'Pak Darto'},{id:'TMU-02',nick:'Pak Rahmat',call:'Pak Rahmat'},{id:'TMU-03',nick:'Pak Slamet',call:'Pak Slamet'},
 {id:'TMU-04',nick:'Pak Yanto',call:'Pak Yanto'},{id:'TMU-05',nick:'Mas Bagas',call:'Mas Bagas'},{id:'TMU-06',nick:'Pak Jumadi',call:'Pak Jumadi'},{id:'TMU-07',nick:'Bu Maya',call:'Bu Maya'},{id:'TMU-08',nick:'Mas Reza',call:'Mas Reza'}];
/* jenis masalah kendaraan/driver + bobot kemunculan */
export const ISSUES={
 none:{w:46,label:'Pengiriman normal'},
 doc:{w:14,label:'Dokumen kurang'},
 tire:{w:9,label:'Ban bocor'},
 jam:{w:11,label:'Jalan macet',pre:true},
 road:{w:7,label:'Jalan rusak',pre:true},
 late:{w:6,label:'Pengemudi terlambat',pre:true}};
export const pickIssue=()=>{const k=Object.keys(ISSUES);let r=Math.random()*k.reduce((s,x)=>s+ISSUES[x].w,0);for(const x of k){if((r-=ISSUES[x].w)<=0)return x}return'none'};
export const STATE_LABEL={queue:'Mengantre di jalan masuk',head:'Menunggu giliran di depan palang',open:'Palang dibuka',enter1:'Masuk melewati palang',inspect:'Security memeriksa dokumen',enter2:'Diarahkan ke petak parkir',park:'Parkir mundur',alight:'Pengemudi turun',waitoffice:'Menunggu giliran ke kantor',snd:'Dokumen diperiksa Tim SND',adm:'Dokumen diselesaikan di Tim Admin',back:'Pengemudi kembali ke kendaraan',final:'Pemeriksaan akhir Security',depart:'Kendaraan keluar melalui gerbang',gone:'Selesai'};
export class Trip{
 constructor(m,id,kind,v,d,issue){this.m=m;this.id=id;this.kind=kind;this.v=v;this.d=d;this.issue=issue||'none';this.state='queue';this.k=0;this.waitT=0;this.flag={};this.sc=null;
  this.bay=null;this.P=null;this.needAdmin=this.issue==='doc'||this.issue==='tire'||Math.random()<.6;this.docMissing=this.issue==='doc';this.born=m.now;
  this.doneSND=false;this.doneADM=false;this.finalDone=false;this.checkDone=false;this.complained=false;this.insp=null;this.q0=null}
 get h(){return this.m.h}
 label(){return STATE_LABEL[this.state]||''}
 inside(){return['queue','head','open','enter1','inspect','enter2','park','depart'].includes(this.state)||(this.state==='waitoffice')}
 focus(){return['snd','adm','back','final'].includes(this.state)?this.d:{g:this.v.mesh?this.v.mesh.g:null,vehicle:this.v}}
 window(){const v=this.v;return v.anchor(v.spec.cab-.2,v.spec.w/2-.35)}
 scene(pool,parts){const c=this.h.scene(pool,parts);this.sc=c;return c}
 sceneDone(){return !this.sc||this.sc.finished}
 /* penguji dokumen: SEC-03 bila bebas, jika tidak SEC-01 (petugas pos) */
 pickInspector(){const ag=this.h.byId('SEC-03');return ag&&!ag.task&&ag.ready?ag:null}
 begin(){ // dipanggil traffic.js saat kendaraan keluar dari antrean
 }
 update(dt){
  const h=this.h,v=this.v,d=this.d,m=this.m;
  v.update(dt);
  if(this.inside()&&d.g&&!d.g.visible){const w=this.window();d.g.position.set(w[0],0,w[1])}
  if(this.state==='queue'||this.state==='head'){this.waitT+=dt}
  switch(this.state){
  case'queue':
   if(m.isHead(this)&&v.arrived&&v.v<.06){this.state='head';this.k=0;this.sayQueue()}
   else if(this.waitT>m.waitLimit&&!this.complained&&v.v<.06)this.complain();
   break;
  case'head':{
   this.k+=dt;
   if(this.waitT>m.waitLimit&&!this.complained)this.complain();
   if(m.admit(this)){this.state='open';this.k=0;m.barrier(true);
    this.scene('veh:open',{H:h.byId('SEC-01'),D:d});
    h.log(`Security membuka palang untuk ${SPEC[this.kind].name} (${d.nick}).`);
    const ag=this.pickInspector();this.insp=ag||h.byId('SEC-01');
    if(ag)this.assignCheck(ag,'SIN','memeriksa dokumen kendaraan',()=>this.checkDone)}
   break}
  case'open':this.k+=dt;if(this.k>1.6){this.P=visitPaths(this.kind,this.bay);m.leaveQueue(this);v.go(this.P.toInspect,{vmax:4.2,hold:.4});this.state='enter1'}break;
  case'enter1':
   if(m.barrierOpen&&v.x+v.spec.back<CHECK.barrier.x-1.2)m.barrier(false);
   if(v.arrived){this.state='inspect';this.k=0;this.flag.s=0}break;
  case'inspect':this.inspect(dt);break;
  case'enter2':
   if(v.arrived&&v.p===this.P.toBay){this.state='park';v.go(this.P.park,{rev:true,vmax:1.8,hold:.8});h.log(`${d.nick} memarkir kendaraan di petak ${this.bay.id}.`)}break;
  case'park':if(v.arrived&&v.p===this.P.park){m.lotRelease(this);this.state='alight';this.k=0;if(this.issue==='tire')v.flat=true}break;
  case'alight':
   this.k+=dt;if(this.k<1.4)break;
   if(!m.officeAcquire(this)){this.state='waitoffice';break}
   this.startOffice();break;
  case'waitoffice':if(m.officeAcquire(this)){this.startOffice()}break;
  case'snd':
   if(!this.flag.s&&d.atDest&&d.poseLabel&&/SND/.test(d.poseLabel)){const b=h.pickStaff('snd');if(this.scene(this.docMissing?'veh:snd.help':'visit:snd',{D:d,B:b,S:b}))this.flag.s=1}
   if(this.flag.s&&!this.flag.done&&this.sceneDone()){this.flag.done=1;this.doneSND=true;
    if(this.needAdmin){h.log('Berkas SND selesai diperiksa; driver diarahkan ke Tim Admin.');this.state='adm';this.flag={};this.scene('veh:needadmin',{B:h.pickStaff('snd'),D:d});}
    else{h.log('Berkas SND selesai; tidak perlu ke Admin, driver kembali ke kendaraan.');this.doneADM=true;this.state='back';this.flag={};this.scene('veh:adm.skip',{B:h.pickStaff('snd'),D:d})}
    h.after(()=>{const a=h.pickStaff('snd'),b=h.pickStaff('snd',a);if(a&&b)this.scene('visit:after',{A:a,B:b})},7)}
   break;
  case'adm':
   if(!this.flag.s&&d.atDest&&d.poseLabel&&/Admin/.test(d.poseLabel)){const s=h.pickStaff('admin');if(this.scene('visit:adm',{D:d,S:s}))this.flag.s=1}
   if(this.flag.s&&!this.flag.done&&this.sceneDone()){this.flag.done=1;this.doneADM=true;h.log('Berkas Admin selesai; driver kembali ke kendaraan.');this.state='back';this.flag={}}
   break;
  case'back':
   if(d.atDest&&d.poseLabel&&/pemeriksaan akhir/.test(d.poseLabel)){this.state='final';this.k=0;this.flag={};m.officeRelease(this);
    const ag=this.insp&&this.insp.r.id!=='SEC-01'?this.insp:null;this.finalCheck(ag)}
   break;
  case'final':
   this.k+=dt;
   if(!this.flag.s&&(this.k>3||this.finalReady())){this.flag.s=1;this.scene('veh:final',{G:this.finalInspector(),D:d})}
   if(this.flag.s&&this.sceneDone()&&!this.finalDone){this.finalDone=true;h.log(`Pemeriksaan akhir ${d.nick} selesai.`)}
   if(this.finalDone&&!d.legs&&d.ready&&m.lotAcquire(this,'depart')){d.g.visible=false;h.log(`${d.nick} masuk kendaraan dan bersiap keluar.`);v.go(this.P.depart,{vmax:4.6,hold:1.4});this.state='depart';this.flag={};
}
   break;
  case'depart':
   if(!this.flag.bye&&v.x>this.P.bay.x+5&&v.p===this.P.depart){this.flag.bye=1;this.scene('visit:bye',{D:d,H:h.byId('SEC-01')})}
   if(v.x>this.P.bay.x+this.P.bay.Rout+17&&m.lotHolder===this)m.lotRelease(this);
   if(v.arrived){v.visible=false;h.log(`${SPEC[this.kind].name} (${d.nick}) meninggalkan area kantor.`);this.state='gone';m.done(this)}
   break;
  }
 }
 sayQueue(){
  const h=this.h;if(this.flag.q)return;this.flag.q=1;
  const ahead=this.m.queueLen();
  if(ahead>=2)this.scene('veh:multi',{H:h.byId('SEC-01'),G:h.byId('SEC-03'),B:h.pickStaff('snd'),S:h.pickStaff('admin')})
  else this.scene('veh:queue',{H:h.byId('SEC-01'),D:this.d});
 }
 complain(){this.complained=true;const h=this.h;this.scene('veh:wait.long',{D:this.d,H:h.byId('SEC-01')});h.log(`${this.d.nick} mulai mengeluh karena menunggu lama; Security menjelaskan antrean.`)}
 assignCheck(c,node,label,until){const h=this.h;h.sched.assign(c,'inspect',{exp:25,via:[[node,200,label,until]]})}
 inspect(dt){
  const h=this.h,v=this.v,d=this.d,ag=this.insp,F=this.flag;this.k+=dt;
  const there=ag&&ag.r.id!=='SEC-01'?(ag.atDest&&ag.task&&ag.task.k==='inspect'):true;const G=ag||h.byId('SEC-01');
  if(!F.s&&(there||this.k>22)){
   F.s=1;
   if(this.issue==='tire'){this.scene('veh:tire',{D:d,G})}
   else if(this.docMissing){this.scene('veh:doc.missing',{D:d,G})}
   else this.scene('visit:check',{D:d,G})}
  else if(F.s===1&&this.sceneDone()){
   if(this.docMissing&&!F.fix){F.fix=1;F.s=1;this.scene('veh:doc.fixed',{D:d,G})}
   else if(this.issue==='tire'&&!F.help){F.help=1;h.log(`${d.nick} melaporkan ban bocor; Security membantu proses pemeriksaan.`);this.scene('veh:tire.help',{D:d,G})}
   else{F.s=2;this.scene('veh:direct',{G,D:d})}}
  else if(F.s===2&&this.sceneDone()||this.k>90){this.checkDone=true;h.log(`Pemeriksaan dokumen ${d.nick} selesai; diarahkan ke petak ${this.bay.id}.`);this.state='enter2';v.go(this.P.toBay,{vmax:4.2,hold:.6})}
 }
 startOffice(){
  const h=this.h,d=this.d,v=this.v,R=h.route,door=this.bay.door,dp=NODES[door];
  d.g.visible=true;d.g.position.set(dp[0],0,dp[1]);d.g.rotation.y=Math.PI/2;d.home=[dp[0],dp[1]];d.hr=0;d.homePose='look';d.ready=false;d.tool=null;
  const wait={pose:'wait',label:'menunggu pemeriksaan akhir',face:{x:v.x,z:v.z},d:999,until:()=>this.finalDone};
  const legs=[{p:R(door,'VSND'),stop:{d:999,pose:'doc',label:'menyerahkan berkas ke Tim SND',face:{x:5,z:2.7},until:()=>this.doneSND}}];
  if(this.needAdmin){legs.push({p:R('VSND','VADM'),stop:{d:999,pose:'doc',label:'menyerahkan berkas ke Tim Admin',face:{x:11.5,z:2.7},until:()=>this.doneADM}});legs.push({p:R('VADM',door),stop:wait})}
  else legs.push({p:R('VSND',door),stop:wait});
  h.walk(d,legs);
  h.log(`${d.nick} turun membawa dokumen dan menuju ruang Tim SND.`);this.state='snd';this.flag={}
 }
 finalCheck(ag){const h=this.h,door=this.bay.door;this.fcInsp=ag;if(ag&&!ag.task)h.sched.assign(ag,'inspect',{exp:25,via:[[door,200,'pemeriksaan akhir kendaraan',()=>this.finalDone]]});}
 finalInspector(){return this.fcInsp&&this.fcInsp.atDest?this.fcInsp:this.h.byId('SEC-01')}
 finalReady(){return this.fcInsp?!!(this.fcInsp.atDest&&this.fcInsp.task&&this.fcInsp.task.k==='inspect'):this.k>1}
}
