/* events.js – pengendali kejadian kantor (mati listrik, internet mati, komputer rusak, komputer lemot Windows 7,
   antrean toilet, cari berkas, printer, galon, pesan makan, absen). Tiap kejadian = coroutine (generator) yang
   mengubah keadaan dunia (layar komputer, badge peringatan), memberi tugas ke karakter, dan memutar adegan dialog. */
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
export const EVENT_LIST={
 blackout:{label:'Mati listrik',icon:'⚡',w:.8,from:9*60,to:16*60},
 net:{label:'Internet mati',icon:'🌐',w:1.1,from:9*60,to:16*60},
 pcdead:{label:'Komputer rusak',icon:'💥',w:1,from:9*60,to:16*60},
 lag:{label:'Komputer lemot (Windows 7)',icon:'🐢',w:2,from:8.5*60,to:16.5*60},
 queue:{label:'Antrean toilet',icon:'🚻',w:1.4,from:9*60,to:16*60},
 search:{label:'Mencari berkas',icon:'🗂',w:2,from:9*60,to:16.5*60},
 printer:{label:'Printer macet',icon:'🖨',w:1.4,from:9*60,to:16.5*60},
 galon:{label:'Galon habis',icon:'🚰',w:1,from:9*60,to:16*60},
 lunch:{label:'Pesan makan siang',icon:'🍱',w:1.2,from:11*60,to:12.5*60},
 finger:{label:'Mesin absen error',icon:'☝',w:.6,from:8*60,to:9.5*60}
};
export class Events{
 constructor(h){this.h=h;this.reset()}
 reset(){this.run=[];this.next=8*60+25;this.hist=[];this.last={};this.ids=new Set()}
 active(){return this.run.map(r=>r.id)}
 isOn(id){return this.run.some(r=>r.id===id)}
 /* ---------- alat bantu untuk generator ---------- */
 tools(){
  const h=this.h,self=this;
  const x={h,rnd,pick,world:h.world,
   who(div,not){const l=h.CH.filter(c=>c.seatNode&&c.pc>=0&&(!div||div==='any'||c.div===div)&&c!==not),r=l.filter(c=>c.sit>.5&&!c.legs&&!c.conv);const a=r.length?r:l;return a.length?pick(a):null},
   other(c){const l=h.CH.filter(o=>o!==c&&o.seatNode&&o.div===c.div);return l.length?pick(l):h.CH.find(o=>o!==c&&o.seatNode)},
   wait:s=>({w:s}),until:(fn,max=60)=>({u:fn,w:max}),
   *scene(pool,parts){for(let i=0;i<24;i++){const c=h.scene(pool,parts);if(c){yield{c,w:45};return}yield{w:1.5}}},
   *pause(s){yield{w:s}},
   log:t=>h.log(t),alert:(id,t)=>h.alert(id,t),refresh:()=>h.refresh(),pose:(c,p,s)=>{c.override={pose:p,left:s}},byId:id=>h.byId(id),sched:h.sched,
   pcs:()=>h.CH.filter(c=>c.pc>=0),setPc(c,st,on){const s=h.world[st];on?s.add(c.pc):s.delete(c.pc);c.pcBad=this.pcsBad(c);h.refresh()},
   pcsBad:c=>['dead','lag','boot'].some(k=>h.world[k].has(c.pc))||!h.world.power||!h.world.net};
  x.pcsBad=c=>['dead','lag','boot'].some(k=>h.world[k].has(c.pc))||!h.world.power||!h.world.net;
  x.setPc=(c,st,on)=>{const s=h.world[st];on?s.add(c.pc):s.delete(c.pc);h.refresh()};
  return x;
 }
 trigger(id){if(!EVENT_LIST[id]||this.isOn(id))return false;if((id==='blackout'||id==='net')&&(this.isOn('blackout')||this.isOn('net')))return false;
  const gen=this.defs()[id](this.tools());this.run.push({id,gen,wait:{w:0},t0:this.h.sched.t});this.last[id]=this.h.sched.t;this.hist.unshift({id,t:this.h.sched.t});if(this.hist.length>30)this.hist.pop();return true}
 defs(){const E=this;return{
  *blackout(x){
   x.log('⚡ Listrik padam di seluruh kantor (simulasi).');x.world.power=false;x.refresh();x.alert('power','⚡ Listrik padam');
   let a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:blackout.start',{A:a,B:b});
   yield*x.pause(2);const hen=x.byId('SEC-01'),ag=x.byId('SEC-03');yield*x.scene('evt:blackout.panel',{A:hen,B:ag});
   const plan=x.sched.assign(ag,'panel',{exp:40,via:[['PNL',10,'memeriksa panel listrik']]});
   x.log('Pak Agus memeriksa panel listrik di depan area kasir.');
   for(let i=0;i<2;i++){const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:blackout.chatter',{A:c,B:d});yield*x.pause(rnd(3,6))}
   yield x.until(()=>plan&&plan.done&&!ag.task,60);
   x.log('⚡ Listrik menyala kembali. Komputer Windows 7 mulai restart.');x.world.power=true;x.alert('power',null);
   for(const c of x.pcs())x.setPc(c,'boot',true);x.alert('boot','🖥 Komputer sedang restart');
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:blackout.restore',{A:a,B:b});
   yield*x.pause(5);a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:boot.wait',{A:a,B:b});
   yield*x.pause(5);for(const c of x.pcs()){x.setPc(c,'boot',false);if(Math.random()<.6)x.setPc(c,'lag',true)}x.alert('boot',null);
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:boot.done',{A:a,B:b});
   yield*x.pause(rnd(14,22));for(const c of x.pcs())x.setPc(c,'lag',false);x.log('Komputer kembali normal setelah listrik pulih.')},
  *net(x){
   x.log('🌐 Koneksi internet kantor terputus (simulasi).');x.world.net=false;x.refresh();x.alert('net','🌐 Internet putus');
   let a=x.who('admin')||x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:net.start',{A:a,B:b});
   yield*x.pause(3);const caller=x.who('admin')||x.who('any');if(caller){x.pose(caller,'phone',9);yield*x.scene('evt:net.call',{A:caller})}
   const k=x.who('kasir');if(k){const k2=x.other(k);if(k2)yield*x.scene('evt:net.cashier',{A:k,B:k2})}
   yield*x.pause(rnd(8,14));for(let i=0;i<2;i++){const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:net.chatter',{A:c,B:d});yield*x.pause(rnd(8,14))}
   yield*x.pause(rnd(6,12));x.world.net=true;x.alert('net',null);x.refresh();x.log('Internet kembali normal.');
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:net.restore',{A:a,B:b})},
  *pcdead(x){
   const w=x.who('any');if(!w)return;const n=x.other(w);x.setPc(w,'dead',true);w.pcBad=true;x.alert('pc','💥 Komputer rusak: '+w.nick);x.log(`Komputer ${w.nick} blue screen (simulasi).`);
   if(n)yield*x.scene('evt:pc.dead',{A:w,B:n});yield*x.pause(3);x.pose(w,'phone',8);yield*x.scene('evt:pc.call',{A:w});
   const o=x.who('any',w);if(o)yield*x.scene('evt:pc.borrow',{A:w,B:o});
   yield*x.pause(rnd(28,45));x.setPc(w,'dead',false);x.setPc(w,'boot',true);yield*x.pause(5);x.setPc(w,'boot',false);w.pcBad=false;x.alert('pc',null);
   x.log(`Komputer ${w.nick} kembali menyala.`);if(n)yield*x.scene('evt:pc.fixed',{A:w,B:n})},
  *lag(x){
   const w=x.who('any');if(!w)return;const n=x.other(w);x.setPc(w,'lag',true);w.pcBad=true;x.alert('lag','🐢 Windows 7 lemot: '+w.nick);x.log(`Komputer ${w.nick} lemot (Windows 7 tidak merespons).`);
   if(n)yield*x.scene('evt:lag.start',{A:w,B:n});yield*x.pause(rnd(14,22));const o=x.who('any',w);if(o&&n)yield*x.scene('evt:lag.chatter',{A:w,B:o});
   yield*x.pause(rnd(8,14));x.setPc(w,'lag',false);w.pcBad=false;x.alert('lag',null);x.log(`Komputer ${w.nick} kembali responsif setelah restart.`);if(n)yield*x.scene('evt:lag.fixed',{A:w,B:n})},
  *queue(x){
   const l=x.h.CH.filter(c=>c.seatNode&&c.ready&&!c.task&&!c.legs);for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
   x.log('Beberapa karyawan ke toilet bersamaan; terbentuk antrean.');const n=Math.min(3,l.length);for(let i=0;i<n;i++)x.sched.assign(l[i],'toilet',{exp:25});yield*x.pause(2)},
  *search(x){
   const a=x.who('any'),b=a&&x.other(a);if(!a||!b)return;yield*x.scene('evt:search.ask',{A:a,B:b});
   const p=x.sched.assign(a,'search',{exp:30,via:[['AR1',8,'mencari berkas']]});x.log(`${a.nick} mencari berkas di lemari arsip.`);yield x.until(()=>p.done&&!a.task,60);
   yield*x.scene('evt:search.found',{A:a,B:b})},
  *printer(x){const a=x.who('admin')||x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:printer',{A:a,B:b})},
  *galon(x){const a=x.who('kasir')||x.who('any'),g=x.byId('SEC-02');if(a&&g)yield*x.scene('evt:galon',{A:a,B:g})},
  *lunch(x){const a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:lunch',{A:b,B:a})},
  *finger(x){const a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:fingerprint',{A:a,B:b})}
 }}
 /* ---------- putaran ---------- */
 update(dt,mins,rate=1){
  const h=this.h;
  for(let i=this.run.length-1;i>=0;i--){const r=this.run[i],w=r.wait;let adv=false;
   if(w.c){if(w.c.finished||(w.w-=dt)<=0)adv=true}else if(w.u){if(w.u()||(w.w-=dt)<=0)adv=true}else if((w.w-=dt)<=0)adv=true;
   if(adv){let n;try{n=r.gen.next()}catch(e){console.error('event',r.id,e);n={done:true}}if(n.done){this.run.splice(i,1);h.alert(r.id,null)}else r.wait=n.value||{w:0}}}
  if(!h.enabled||!h.enabled())return;
  if(mins<this.next||this.run.length>=2)return;
  const day=mins,L=Object.keys(EVENT_LIST).filter(k=>!this.isOn(k)&&day>=EVENT_LIST[k].from&&day<=EVENT_LIST[k].to&&(this.last[k]===undefined||mins-this.last[k]>150)&&!((k==='blackout'||k==='net')&&(this.isOn('blackout')||this.isOn('net'))));
  this.next=mins+rnd(35,80)/Math.max(.3,rate);if(!L.length)return;
  let r=Math.random()*L.reduce((s,k)=>s+EVENT_LIST[k].w,0),pk=L[0];for(const k of L){if((r-=EVENT_LIST[k].w)<=0){pk=k;break}}
  this.trigger(pk);
 }
 dayReset(){this.next=8*60+25+rnd(0,20);this.last={}}
}
