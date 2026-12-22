/* scheduler.js – jadwal aktivitas harian, prioritas, kapasitas area, batas karyawan yang meninggalkan meja, dan log aktivitas.
   Murni logika (tanpa Three.js) sehingga bisa diuji di Node. Waktu simulasi dihitung dari delta time. */
import {ACT,WORKLOG} from './activities.js';
import {state,parseT,fmtT} from './settings.js';
import {SPOTS} from './layout.js';

const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const POOLS={toilet:SPOTS.toilet,pray:SPOTS.pray,eat:SPOTS.eat,smoke:SPOTS.smoke,visit:SPOTS.visit,patrol:['*'],search:SPOTS.search,panel:SPOTS.panel,tq:SPOTS.tq,print:SPOTS.print};
export class Scheduler{
 constructor(){this.chars=[];this.log=[];this.used={};this.tq=[];this.subs=new Set();this.acc=0;this.gap=0;this.hooks={};this.day=1;this.t=parseT(state.schedule.start);this.skipped=0}
 on(f){this.subs.add(f)}
 attach(chars,hooks){this.chars=chars;this.hooks=hooks;this.reset()}
 reset(){this.t=parseT(state.schedule.start);this.day=1;this.used={};this.tq=[];this.log.length=0;this.chars.forEach(c=>{c.task=null;c.history=[];this.plan(c);c.nextWork=this.t+c.r.stagger*.5+rnd(2,10);c.started=false});this.emit({kind:'sys',text:'Simulasi dimulai (data dummy).'},true)}
 clock(){return fmtT(this.t)}
 /* ---------- sumber daya ---------- */
 acquire(res,want){const pool=POOLS[res];if(!pool)return null;const u=this.used[res]=this.used[res]||{};
  if(want)return u[want]?null:(u[want]=1,want);const s=pool.find(x=>!u[x]);if(!s)return null;u[s]=1;return s}
 release(res,spot){if(this.used[res])delete this.used[res][spot]}
 away(){return this.chars.filter(c=>c.task&&ACT[c.task.k].brk).length}
 /* ---------- rencana harian ---------- */
 plan(c){
  const s=state.schedule,r=c.r,cs=state.chars[r.id]||{},stag=cs.stagger??r.stagger,ib=cs.ibadah??r.ibadah,sm=cs.smoker??r.smoker,st=parseT(s.start),en=parseT(s.end),P=[];
  const J=()=>rnd(-s.jitter,s.jitter),add=(k,t,x={})=>{if(t>=st&&t<en-12)P.push({k,t,pri:ACT[k].pri,done:false,...x})};
  if(Math.random()<.75)add('rest',parseT(s.rest1)+stag+J());
  const L=parseT(s.lunch)+stag*1.4+J()*.5,ord=c.idx%2;
  if(ib){if(ord){add('ibadah',L);add('eat',L+22)}else{add('eat',L);add('ibadah',L+30)}}else add('eat',L+(ord?0:8));
  if(Math.random()<.65)add('rest',parseT(s.rest2)+stag*.6+J());
  if(ib&&Math.random()<.85)add('ibadah',parseT(s.ashar)+stag*.8+J());
  let n=s.toiletMin;while(n<s.toiletMax&&Math.random()<.35)n++;let last=-999;for(let i=0;i<n;i++){const t=Math.max(last+70,rnd(st+40+i*150,st+150+i*260));last=t;add('toilet',t)}
  if(sm&&state.sim.smoking){add('smoke',10*60+35+stag+J());add('smoke',14*60+rnd(0,30)+stag*.5)}
  const id=r.id;
  if(id==='KSR-04'){let t=st+22+stag;while(t<en-40){add('visit',t,{spot:pick(SPOTS.visit),exp:25});t+=rnd(22,34)}}
  if(id==='SEC-02'){const via=[['SO2',3,'memeriksa pintu pos'],['B',4,'memeriksa jalan masuk'],['C',3,'memeriksa area samping gerbang'],['SO4',3,'memeriksa area depan kasir']];for(let t=st+12;t<en-30;t+=45+rnd(-4,4))add('patrol',t,{via,exp:25})}
  if(id==='SEC-03'){const via=[['DW1',4,'memeriksa area depan kasir'],['SM2',3,'memeriksa area teras luar']];for(let t=st+34;t<en-30;t+=45+rnd(-4,4))add('patrol',t,{via,exp:25});for(let t=st+55;t<en-30;t+=70+rnd(-6,6))add('coord',t,{via:[['SO1',ri(4,6),'berkoordinasi dengan petugas pos']],exp:20})}
  P.sort((a,b)=>a.t-b.t);P.forEach(p=>{if(p.t<this.t-1)p.done=true});c.plan=P;
 }
 /* kendaraan masuk -> Security 03 membantu pemeriksaan. until() dipanggil pengendali kunjungan agar petugas menunggu sampai pemeriksaan selesai. */
 vehicle(label,until){const c=this.chars.find(x=>x.r.id==='SEC-03');this.emit({kind:'sys',text:`${label} masuk ke area gerbang.`});
  if(c&&!c.plan.some(p=>p.k==='inspect'&&!p.done)){c.plan.push({k:'inspect',t:this.t,pri:ACT.inspect.pri,done:false,exp:10,via:[['G',120,'memeriksa kendaraan',until]]});return c}return c||null}
 /* tugas paksa dari pengendali kejadian (cek panel listrik, cari berkas, dst.) */
 assign(c,k,x={}){if(!c||!ACT[k])return null;const p={k,t:this.t,pri:ACT[k].pri,done:false,exp:x.exp||30,...x};c.plan.push(p);return p}
 busy(c){return !!c.task||!c.ready}
 /* ---------- log ---------- */
 emit(e,silent){e.min=this.t;e.time=fmtT(this.t);e.day=this.day;this.log.unshift(e);if(this.log.length>400)this.log.pop();if(e.id){const c=this.chars.find(x=>x.r.id===e.id);if(c){c.history.unshift({time:e.time,text:e.text,kind:e.kind});if(c.history.length>60)c.history.pop()}}if(!silent)this.subs.forEach(f=>f(e))}
 say(c,text,kind='act'){this.emit({kind,id:c.r.id,nick:c.r.nick,div:c.r.div,text:`${c.r.nick} ${text}.`})}
 /* ---------- putaran utama ---------- */
 update(dt){
  this.t+=dt/state.sim.secPerMin;this.gap-=dt;
  if(this.t>=parseT(state.schedule.end)){this.t=parseT(state.schedule.start);this.day++;this.chars.forEach(c=>{this.plan(c);c.started=false;c.nextWork=this.t+c.r.stagger*.5});this.emit({kind:'sys',text:`Hari simulasi ke-${this.day} dimulai.`})}
  if((this.acc+=dt)<.4)return;this.acc=0;
  for(const c of this.chars){
   if(!c.started&&this.t>=parseT(state.schedule.start)+c.r.stagger*.4){c.started=true;this.say(c,`mulai ${c.r.main.toLowerCase()}`)}
   if(!c.ready||c.task)continue;
   const due=c.plan.filter(p=>!p.done&&p.t<=this.t).sort((a,b)=>a.pri-b.pri||a.t-b.t);
   let go=false;
   for(const p of due){
    if(this.t-p.t>(p.exp||(p.k==='eat'||p.k==='ibadah'?90:60))){p.done=true;this.skipped++;continue}
    if(this.start(c,p)){go=true;break}
   }
   if(!go&&this.t>=c.nextWork){c.nextWork=this.t+rnd(18,40);if(!c.pcBad){const w=WORKLOG[c.r.div];this.say(c,pick(w))}}
  }
 }
 start(c,p){
  const a=ACT[p.k],sec=c.r.div==='security';
  if(this.gap>0)return false;
  if(a.brk){if(this.away()>=state.sim.maxAway)return false;if(sec&&this.chars.some(o=>o!==c&&o.r.div==='security'&&o.task&&(ACT[o.task.k].brk)))return false;
   if(c.r.id==='SEC-01'&&this.chars.some(o=>o.r.id!=='SEC-01'&&o.r.div==='security'&&!o.ready&&!o.task))return false}
  if(p.k==='visit'){const tgt=this.chars.find(o=>o.seatNode&&o.visitSpot===p.spot);if(!tgt||!tgt.ready||tgt.task)return false}
  let spot=null;
  if(a.res){spot=this.acquire(a.res,p.spot);
   if(!spot&&p.k==='toilet'){ // toilet terisi: antre di depan pintu (maks. 2 orang), giliran berurutan
    const q=this.tq.length<2?this.acquire('tq'):null;if(!q)return false;
    this.tq.push(c);p.q=q;p.spot=null;const dur=rnd(a.dur[0],a.dur[1])*state.sim.secPerMin;
    p.via=[[q,240,'mengantre toilet',()=>{if(this.tq[0]!==c)return false;const s=this.acquire('toilet');if(!s)return false;this.release('tq',q);this.tq.shift();p.spot=s;return true}],['TI',dur,null]];
    this.emit({kind:'sys',text:`Antrean toilet: ${c.r.nick} menunggu giliran.`});
    p.done=true;c.task=p;this.gap=1.8;this.say(c,a.go,'move');if(this.hooks.start)this.hooks.start(c,p,null);return true}
   if(!spot)return false}
  p.done=true;p.spot=spot;
  if(!p.via)p.via=[[spot,rnd(a.dur[0],a.dur[1])*state.sim.secPerMin,null]];
  c.task=p;this.gap=1.8;
  const msg=a.go;this.say(c,msg,'move');if(this.hooks.start)this.hooks.start(c,p,spot);return true;
 }
 finish(c){const p=c.task;if(!p)return;const a=ACT[p.k];if(a.res&&p.spot)this.release(a.res,p.spot);c.task=null;this.say(c,a.back,'move');c.nextWork=this.t+rnd(10,25)}
 stats(){const total=this.chars.length,aw=this.chars.filter(c=>c.task&&ACT[c.task.k].brk).length;return{total,away:aw,atWork:total-aw,pct:Math.round((total-aw)/total*100)}}
}
