/* traffic.js – pengatur ANTREAN kendaraan & petak parkir V9 (murni logika, tanpa Three.js; bisa diuji di Node).
   Aturan utama:
   - Antrean satu lajur (lajur masuk). Kendaraan pertama dilayani lebih dahulu; yang lain berhenti di belakang dengan jarak tetap (QUEUE.gap).
   - Kendaraan hanya muncul di ujung jalan (spawnX) dan hanya bila ada ruang; tidak pernah muncul tiba-tiba di dalam kantor.
   - Area dalam palang (masuk -> periksa -> parkir, serta keluar dari petak) memakai kunci tunggal "lot" agar tidak saling tabrak/menghalangi.
   - Hanya satu pengemudi di dalam gedung pada satu waktu (kunci "office"); pengemudi lain menunggu di kendaraan.
   - Kendaraan keluar lewat lajur keluar terpisah, sehingga tidak terhalang antrean masuk. */
import {BAYLIST,QUEUE,CHECK,LANE} from './layout.js';
import {SPEC,headX,approachPath} from './vehicles.js';
import {Trip,DRIVERS,ISSUES,pickIssue,STATE_LABEL} from './visit.js';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const KIND_W={truck:28,truckM:24,van:26,guest:18,priv:14,motor:14};
export class Traffic{
 /* h: {fleet:[{id,kind,v}], drivers:[char], sched, byId, enabled, blocked, log, scene, route, walk, pickStaff, after, rate(), maxQueue(), secPerMin()} */
 constructor(h){this.h=h;this.reset()}
 reset(){
  const h=this.h;this.now=0;this.next=8;this.trips=[];this.queue=[];this.pending=[];this.lotHolder=null;this.officeHolder=null;
  this.barrierUp=false;this.barrierOpen=false;this.waitLimit=48;this.n=0;this.log=[];this.maxWait=0;this.served=0;
  this.bays=BAYLIST.map(b=>({...b,busy:null}));
  for(const f of h.fleet){f.v.visible=false;f.v.flat=false;f.used=false;f.v.place(QUEUE.spawnX,LANE.in,-1,0)}
  for(const d of h.drivers){d.g.visible=false;d.legs=null;d.leg=null;d.conv=null;d.talk=0;d.used=false;d.ready=true}
 }
 get t(){return this.next}
 set t(x){if(x<=0)this.spawnNow()}
 /* ---------- status untuk UI ---------- */
 get state(){const f=this.focusTrip();return f?f.state:'idle'}
 active(){return this.trips.length>0}
 focusTrip(){const T=this.trips;return T.find(t=>['snd','adm','back','final'].includes(t.state))||T.find(t=>['inspect','enter1','open','enter2','park','depart'].includes(t.state))||T[0]||null}
 label(){const f=this.focusTrip();return f?`${SPEC[f.kind].name} (${f.d.nick}): ${f.label()}`:'Menunggu kendaraan berikutnya'}
 queueLen(){return this.queue.length}
 stats(){const T=this.trips,c=s=>T.filter(t=>s.includes(t.state)).length,spm=this.h.secPerMin?this.h.secPerMin():4;
  const w=this.queue.length?Math.max(...this.queue.map(t=>t.waitT)):0;
  return{total:T.length,waiting:this.queue.length,inspecting:c(['open','enter1','inspect','enter2']),parked:c(['park','alight','waitoffice','snd','adm','back','final']),exiting:c(['depart']),
   waitMin:Math.round(w/spm),avgWaitMin:this.served?Math.round(this.maxWait/spm):0,served:this.served}}
 list(){const spm=this.h.secPerMin?this.h.secPerMin():4;return this.trips.map(t=>({id:t.id,kind:SPEC[t.kind].name,driver:t.d.nick,state:t.label(),issue:ISSUES[t.issue].label,waitMin:Math.round(t.waitT/spm),bay:t.bay?t.bay.id:'-',pos:this.queue.indexOf(t)+1}))}
 /* ---------- pembuatan kendaraan ---------- */
 chooseKind(){const free=this.h.fleet.filter(f=>!f.used),ks=[...new Set(free.map(f=>f.kind))];if(!ks.length)return null;let r=Math.random()*ks.reduce((s,k)=>s+KIND_W[k],0);for(const k of ks){if((r-=KIND_W[k])<=0)return k}return ks[0]}
 spaceAtSpawn(){const last=this.queue[this.queue.length-1];return!last||last.v.x+SPEC[last.kind].back+QUEUE.gap+6<QUEUE.spawnX}
 schedule(opts={}){ // jadwalkan kedatangan (dengan pemberitahuan lebih dulu bila macet/jalan rusak/terlambat)
  const issue=opts.issue||pickIssue(),delay=opts.delay??(ISSUES[issue].pre?rnd(18,32):0),kind=opts.kind||this.chooseKind();if(!kind)return false;
  if(ISSUES[issue].pre&&!opts.silent)this.notice(issue);
  this.pending.push({t:delay,kind,issue,multi:!!opts.multi});return true}
 notice(issue){const h=this.h,H=h.byId('SEC-01'),B=h.pickStaff('snd'),S=h.pickStaff('admin');
  h.log({jam:'Driver melapor: jalan macet, kedatangan terlambat. Tim SND memperbarui perkiraan.',road:'Driver mengeluhkan jalan rusak; jadwal kedatangan disesuaikan.',late:'Pengemudi terlambat dari jadwal; Tim Admin diberi tahu perubahan.'}[issue]);
  h.scene({jam:'veh:jam',road:'veh:road',late:'veh:late'}[issue],{H,B,S})}
 spawnNow(kind,issue){return this.schedule({kind,issue,delay:0,silent:!!issue})}
 burst(n=3){const k=Math.min(n,this.h.fleet.filter(f=>!f.used).length);if(!k)return false;this.h.log(`${k} kendaraan datang bersamaan.`);
  for(let i=0;i<k;i++)this.schedule({issue:'none',delay:i*rnd(3.5,6),multi:true});
  this.multiPending=k;return true}
 materialize(p){
  const h=this.h,f=h.fleet.find(x=>!x.used&&x.kind===p.kind)||h.fleet.find(x=>!x.used),d=h.drivers.find(x=>!x.used);if(!f||!d)return false;
  f.used=d.used=true;const id='T'+(++this.n);f.v.visible=true;f.v.flat=false;f.v.place(QUEUE.spawnX,LANE.in,-1,0);f.v.go(approachPath(f.kind,QUEUE.spawnX,QUEUE.spawnX-1),{vmax:7});
  const t=new Trip(this,id,f.kind,f.v,d,p.issue);t.fleet=f;this.trips.push(t);this.queue.push(t);d.g.visible=false;d.legs=null;d.ready=true;
  if(this.queue.length===1&&!this.h.quiet)h.log(`${SPEC[f.kind].name} (${d.nick}) mendekati gerbang utama.`);
  else h.log(`${SPEC[f.kind].name} (${d.nick}) bergabung di antrean (urutan ${this.queue.length}).`);
  if(this.queue.length===1&&this.trips.length===1)h.sched.emit({kind:'sys',text:`${SPEC[f.kind].name} ${d.nick} masuk ke area gerbang.`});
  if(this.queue.length>=2)this.arrangeScene();
  return true}
 arrangeScene(){const h=this.h;if(this._arr&&this.now-this._arr<40)return;this._arr=this.now;h.scene('veh:multi',{H:h.byId('SEC-01'),G:h.byId('SEC-03'),B:h.pickStaff('snd'),S:h.pickStaff('admin')})}
 /* ---------- kunci & antrean (dipanggil Trip) ---------- */
 isHead(t){return this.queue[0]===t}
 leaveQueue(t){const i=this.queue.indexOf(t);if(i>=0)this.queue.splice(i,1)}
 departWaiting(){return this.trips.some(t=>t.state==='final'&&t.finalDone&&this.lotHolder!==t)}
 lotAcquire(t){if(!this.lotHolder||this.lotHolder===t){this.lotHolder=t;return true}return false}
 lotRelease(t){if(this.lotHolder===t)this.lotHolder=null}
 officeAcquire(t){if(!this.officeHolder||this.officeHolder===t){this.officeHolder=t;return true}return false}
 officeRelease(t){if(this.officeHolder===t)this.officeHolder=null}
 freeBay(kind){const L=this.bays.filter(b=>!b.busy&&b.kinds.includes(kind));if(!L.length)return null;
  return(kind==='van'||kind==='guest'||kind==='priv'||kind==='motor')?(L.find(b=>b.id==='B3')||L[L.length-1]):L[0]}
 admit(t){ // giliran terdepan boleh masuk bila lot kosong, tidak ada kendaraan yang menunggu keluar, dan ada petak sesuai
  if(this.departWaiting()||(this.lotHolder&&this.lotHolder!==t))return false;
  if(!t.bay){const b=this.freeBay(t.kind);if(!b)return false;b.busy=t;t.bay=b}
  return this.lotAcquire(t)}
 barrier(up){this.barrierUp=this.barrierOpen=!!up}
 done(t){
  this.leaveQueue(t);if(t.bay)t.bay.busy=null;this.lotRelease(t);this.officeRelease(t);this.barrier(false);
  const f=t.fleet;if(f){f.used=false;f.v.visible=false;f.v.flat=false}t.d.used=false;t.d.g.visible=false;t.d.legs=null;
  const i=this.trips.indexOf(t);if(i>=0)this.trips.splice(i,1);this.served++;this.maxWait+=t.waitT;
  if(!this.trips.length)this.next=Math.max(this.next,rnd(20,45)/Math.max(.3,this.rate()))}
 rate(){return this.h.rate?this.h.rate():1}
 /* ---------- putaran ---------- */
 slots(){ // posisi tujuan tiap kendaraan di antrean (pusat kendaraan)
  let block=-1e9;for(const t of this.trips)if(t.state==='enter1'||t.state==='open'&&false)block=Math.max(block,t.v.x+SPEC[t.kind].back);
  let x=null;const out=[];
  for(const t of this.queue){const sp=SPEC[t.kind];let c=x===null?Math.max(headX(t.kind),block+QUEUE.gap+sp.front):x+sp.front;out.push(c);x=c+sp.back+QUEUE.gap}
  return out}
 update(dt){
  const h=this.h;this.now+=dt;
  // kedatangan terjadwal
  for(let i=this.pending.length-1;i>=0;i--){const p=this.pending[i];if((p.t-=dt)>0)continue;
   if(this.spaceAtSpawn()&&this.queue.length<this.h.maxQueue()){if(this.materialize(p))this.pending.splice(i,1);else p.t=2}else p.t=2.5}
  if(h.enabled()&&!h.blocked()){
   if((this.next-=dt)<=0){const cap=this.h.maxQueue()+3;
    if(this.trips.length+this.pending.length<cap&&this.queue.length<this.h.maxQueue())this.schedule();
    this.next=rnd(40,85)/Math.max(.3,this.rate())}}
  // gerak antrean
  const S=this.slots();this.queue.forEach((t,i)=>{
   if(t.state!=='queue'&&t.state!=='head')return;const c=S[i];
   if(t.tx===undefined||Math.abs(c-t.tx)>.25){t.tx=c;if(t.v.x-c>.05)t.v.go(approachPath(t.kind,t.v.x,c),{vmax:6.5,hold:0});else{t.v.arrived=true}}
   if(t.state==='head'&&Math.abs(t.v.x-c)>.4&&t.v.v>.1)t.state='queue'});
  for(const t of [...this.trips])t.update(dt);
  const maxw=this.queue.reduce((m,t)=>Math.max(m,t.waitT),0);this.curWait=maxw;
 }
}
export{DRIVERS,ISSUES,STATE_LABEL};
