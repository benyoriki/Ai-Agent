/* events.js – pengendali kejadian kantor V9 (diperluas dari V8, satu sistem saja – tidak ada sistem kejadian ganda).
   Tiap kejadian = coroutine (generator): PEMICU -> perubahan visual (layar, lampu, AC, hujan, bocor) -> animasi karakter -> percakapan kontekstual
   -> PENYELESAIAN -> riwayat (status: berlangsung / selesai). Kejadian jarang muncul bersamaan (maks. 2, tidak ada 2 gangguan besar sekaligus).
   Tidak ada genset di skenario dasar: saat listrik padam semuanya benar-benar padam sampai listrik kembali. */
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
/* grup: 'major' = gangguan besar (tidak boleh bersamaan), w = bobot, from/to = jendela jam (menit sejak 00:00) */
export const EVENT_LIST={
 blackout:{label:'Listrik padam',icon:'⚡',w:.7,from:9*60,to:16*60,group:'major',cat:'Fasilitas'},
 ac:{label:'AC mati',icon:'❄',w:1,from:9*60,to:16*60,group:'major',cat:'Fasilitas'},
 net:{label:'Internet mati',icon:'🌐',w:1,from:9*60,to:16*60,group:'major',cat:'Jaringan'},
 pcdead:{label:'Komputer rusak',icon:'💥',w:1,from:9*60,to:16*60,cat:'Komputer'},
 lag:{label:'Komputer lemot (Windows 7)',icon:'🐢',w:2,from:8.5*60,to:16.5*60,cat:'Komputer'},
 printer:{label:'Printer macet',icon:'🖨',w:1.3,from:9*60,to:16.5*60,cat:'Peralatan'},
 ink:{label:'Printer kehabisan tinta',icon:'🖋',w:.8,from:9*60,to:16.5*60,cat:'Peralatan'},
 galon:{label:'Air galon habis',icon:'🚰',w:1.2,from:9*60,to:16*60,cat:'OB'},
 trash:{label:'Sampah menumpuk',icon:'🗑',w:1,from:9*60,to:16*60,cat:'OB'},
 toiletdirty:{label:'Toilet perlu dibersihkan',icon:'🧻',w:.9,from:9*60,to:16*60,cat:'OB'},
 rain:{label:'Hujan deras',icon:'🌧',w:1,from:9*60,to:16*60,group:'weather',cat:'Cuaca'},
 leak:{label:'Atap bocor saat hujan',icon:'💧',w:.6,from:9*60,to:16*60,cat:'Cuaca',needs:'rain'},
 lamp:{label:'Lampu ruangan rusak',icon:'💡',w:.8,from:9*60,to:16*60,cat:'Fasilitas'},
 queue:{label:'Antrean toilet',icon:'🚻',w:1.2,from:9*60,to:16*60,cat:'Karyawan'},
 search:{label:'Mencari berkas',icon:'🗂',w:1.6,from:9*60,to:16.5*60,cat:'Dokumen'},
 doclost:{label:'Dokumen hilang',icon:'📄',w:.9,from:9*60,to:16.5*60,cat:'Dokumen'},
 docwrong:{label:'Dokumen salah input',icon:'✏',w:1,from:9*60,to:16.5*60,cat:'Dokumen'},
 help:{label:'Karyawan meminta bantuan rekan',icon:'🙋',w:1.4,from:8.5*60,to:16.5*60,cat:'Karyawan'},
 lunch:{label:'Pesan makan siang',icon:'🍱',w:1.2,from:11*60,to:12.5*60,cat:'Karyawan'},
 finger:{label:'Mesin absen error',icon:'☝',w:.6,from:8*60,to:9.5*60,cat:'Fasilitas'},
 burst:{label:'Kendaraan datang bersamaan',icon:'🚚',w:1,from:8.5*60,to:16*60,cat:'Kendaraan'},
 drvlate:{label:'Pengemudi terlambat',icon:'⏰',w:.8,from:8.5*60,to:16*60,cat:'Kendaraan'},
 meeting:{label:'Rapat mendadak',icon:'📣',w:1,from:9*60,to:15.5*60,cat:'Karyawan'},
 pile:{label:'Pekerjaan menumpuk',icon:'📚',w:1,from:9*60,to:16*60,cat:'Dokumen'},
 messy:{label:'Ruangan berantakan',icon:'🧺',w:.9,from:9*60,to:16*60,cat:'OB'},
 delivery:{label:'Barang datang',icon:'📦',w:.9,from:9*60,to:15.5*60,cat:'Kendaraan'},
 vip:{label:'Tamu penting datang',icon:'🤝',w:.5,from:9*60,to:15*60,cat:'Kendaraan'}};
const h_sec=x=>x.h.CH.find(c=>c.div==='security'&&c.g&&c.g.visible)||x.h.CH.find(c=>c.div==='security');
export class Events{
 constructor(h){this.h=h;this.reset()}
 reset(){this.run=[];this.next=8*60+25;this.hist=[];this.last={};this.ids=new Set()}
 active(){return this.run.map(r=>r.id)}
 isOn(id){return this.run.some(r=>r.id===id)}
 groupOn(g){return this.run.some(r=>EVENT_LIST[r.id].group===g)}
 /* ---------- alat bantu untuk generator ---------- */
 tools(){
  const h=this.h,self=this;
  const x={h,rnd,pick,world:h.world,crew:h.crew,OB:h.OB,traffic:h.traffic,
   who(div,not){const l=h.CH.filter(c=>c.seatNode&&c.pc>=0&&(!div||div==='any'||c.div===div)&&c!==not),r=l.filter(c=>c.sit>.5&&!c.legs&&!c.conv);const a=r.length?r:l;return a.length?pick(a):null},
   other(c){const l=h.CH.filter(o=>o!==c&&o.seatNode&&o.div===c.div);return l.length?pick(l):h.CH.find(o=>o!==c&&o.seatNode)},
   ob(id){return h.OB.find(o=>o.r.id===id)||h.OB[0]},
   wait:s=>({w:s}),until:(fn,max=60)=>({u:fn,w:max}),
   *scene(pool,parts){for(let i=0;i<24;i++){const c=h.scene(pool,parts);if(c){yield{c,w:45};return}yield{w:1.5}}},
   *pause(s){yield{w:s}},
   log:t=>h.log(t),alert:(id,t)=>h.alert(id,t),refresh:()=>h.refresh(),fx:()=>h.fx&&h.fx(),pose:(c,p,s)=>{c.override={pose:p,left:s}},byId:id=>h.byId(id),sched:h.sched,
   stand(c,on){c.standUp=on},
   pcs:()=>h.CH.filter(c=>c.pc>=0)};
  x.pcsBad=c=>['dead','lag','boot'].some(k=>h.world[k].has(c.pc))||!h.world.power||!h.world.net;
  x.setPc=(c,st,on)=>{const s=h.world[st];on?s.add(c.pc):s.delete(c.pc);h.refresh()};
  return x;
 }
 label(id){return EVENT_LIST[id]?.label||id}
 trigger(id){
  const E=EVENT_LIST[id];if(!E||this.isOn(id))return false;
  if(E.group==='major'&&this.groupOn('major'))return false;
  if(E.needs==='rain'&&!this.h.world.rain&&!this.isOn('rain'))this.trigger('rain'); // atap bocor hanya saat hujan
  const gen=this.defs()[id](this.tools());const rec={id,t:this.h.sched.t,end:null,done:false,day:this.h.sched.day};
  this.run.push({id,gen,wait:{w:0},t0:this.h.sched.t,rec});this.last[id]=this.h.sched.t;this.hist.unshift(rec);if(this.hist.length>40)this.hist.pop();return true}
 defs(){const E=this;return{
  /* ===== A. LISTRIK PADAM (tanpa genset) ===== */
  *blackout(x){
   x.log('⚡ Listrik padam di seluruh kantor (simulasi). Tidak ada genset cadangan.');x.world.power=false;x.refresh();x.alert('power','⚡ Listrik padam');
   // karakter berhenti mengetik: sebagian melihat komputer, satu berdiri, lainnya mengeluh
   const sit=x.h.CH.filter(c=>c.seatNode&&c.sit>.5&&!c.legs),st=sit.slice().sort(()=>Math.random()-.5);
   st.forEach((c,i)=>{if(i===0)x.stand(c,true);else x.pose(c,i%2?'look':'wait',40)});
   let a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:blackout.start',{A:a,B:b});
   yield*x.pause(2);const hen=x.byId('SEC-01'),ag=x.byId('SEC-03');yield*x.scene('evt:blackout.panel',{A:hen,B:ag});
   const plan=x.sched.assign(ag,'panel',{exp:40,via:[['PNL',10,'memeriksa panel listrik']]});
   x.log('Pak Agus memeriksa panel listrik di depan area kasir.');
   for(let i=0;i<2;i++){const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:blackout.chatter',{A:c,B:d});yield*x.pause(rnd(3,6))}
   yield x.until(()=>plan&&plan.done&&!ag.task,60);
   x.log('⚡ Listrik menyala kembali. Komputer Windows 7 mulai restart.');x.world.power=true;x.alert('power',null);
   sit.forEach(c=>{x.stand(c,false);c.override=null});
   for(const c of x.pcs())x.setPc(c,'boot',true);x.alert('boot','🖥 Komputer sedang restart');
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:blackout.restore',{A:a,B:b});
   yield*x.pause(5);a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:boot.wait',{A:a,B:b});
   yield*x.pause(5);for(const c of x.pcs()){x.setPc(c,'boot',false);if(Math.random()<.6)x.setPc(c,'lag',true)}x.alert('boot',null);
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:boot.done',{A:a,B:b});
   yield*x.pause(rnd(14,22));for(const c of x.pcs())x.setPc(c,'lag',false);x.log('Komputer kembali normal setelah listrik pulih; pekerjaan diperiksa ulang.')},
  /* ===== B. AC MATI ===== */
  *ac(x){
   x.log('❄ AC bermasalah: ruangan mulai terasa panas (simulasi).');x.world.ac=false;x.alert('ac','❄ AC mati');x.fx();
   const sit=x.h.CH.filter(c=>c.seatNode&&c.sit>.5&&!c.legs).sort(()=>Math.random()-.5);sit.slice(0,4).forEach((c,i)=>x.pose(c,i%3===2?'wait':'fan',70));
   let a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:ac.start',{A:a,B:b});
   yield*x.pause(3);const r=x.who('any');if(r){x.pose(r,'phone',10);yield*x.scene('evt:ac.report',{A:r})}
   const wo=x.ob('OB-02'),p=x.crew.request('ac',{who:'OB-02'});x.log('Wawan memeriksa AC di ruangan.');
   yield x.until(()=>p.done,70);const e=x.who('any');if(e)yield*x.scene('evt:ac.ob',{A:wo,B:e});
   for(let i=0;i<2;i++){const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:ac.chatter',{A:c,B:d});yield*x.pause(rnd(8,14))}
   x.log('Teknisi AC diminta datang (simulasi); AC diperbaiki.');yield*x.pause(rnd(10,16));
   x.world.ac=true;x.alert('ac',null);x.fx();sit.forEach(c=>{if(c.override)c.override=null});
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:ac.fixed',{A:a,B:b})},
  /* ===== C. INTERNET MATI ===== */
  *net(x){
   x.log('🌐 Koneksi internet kantor terputus (simulasi).');x.world.net=false;x.refresh();x.alert('net','🌐 Internet putus');
   let a=x.who('admin')||x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:net.start',{A:a,B:b});
   yield*x.pause(3);const caller=x.who('admin')||x.who('any');if(caller){x.pose(caller,'phone',9);yield*x.scene('evt:net.call',{A:caller})}
   const k=x.who('kasir');if(k){const k2=x.other(k);if(k2)yield*x.scene('evt:net.cashier',{A:k,B:k2})}
   const s1=x.who('snd'),a1=x.who('admin');if(s1&&a1)yield*x.scene('evt:net.coord',{A:s1,B:a1}); // koordinasi antar divisi: dokumen manual
   yield*x.pause(rnd(8,14));for(let i=0;i<2;i++){const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:net.chatter',{A:c,B:d});yield*x.pause(rnd(8,14))}
   yield*x.pause(rnd(6,12));x.world.net=true;x.alert('net',null);x.refresh();x.log('Internet kembali normal.');
   a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:net.restore',{A:a,B:b})},
  /* ===== D. KOMPUTER LEMOT ===== */
  *lag(x){
   const w=x.who('any');if(!w)return;const n=x.other(w);x.setPc(w,'lag',true);w.pcBad=true;x.alert('lag','🐢 Windows 7 lemot: '+w.nick);x.log(`Komputer ${w.nick} lemot (Windows 7 tidak merespons).`);
   x.pose(w,'mouse',8);if(n)yield*x.scene('evt:lag.start',{A:w,B:n});yield*x.pause(rnd(8,12));x.pose(w,'look',6);
   const o=x.who('any',w);if(o&&n)yield*x.scene('evt:lag.chatter',{A:w,B:o});
   yield*x.pause(rnd(8,14));x.setPc(w,'lag',false);w.pcBad=false;x.alert('lag',null);x.log(`Komputer ${w.nick} kembali responsif setelah restart.`);if(n)yield*x.scene('evt:lag.fixed',{A:w,B:n})},
  /* ===== E. KOMPUTER RUSAK ===== */
  *pcdead(x){
   const w=x.who('any');if(!w)return;const n=x.other(w);x.setPc(w,'dead',true);w.pcBad=true;x.alert('pc','💥 Komputer rusak: '+w.nick);x.log(`Komputer ${w.nick} blue screen (simulasi).`);
   if(n)yield*x.scene('evt:pc.dead',{A:w,B:n});x.pose(w,'fix',7);yield*x.scene('evt:pc.cable',{A:w,B:n||w}); // memeriksa kabel
   yield*x.pause(2);x.pose(w,'phone',8);yield*x.scene('evt:pc.call',{A:w});x.log(`${w.nick} membuat laporan kerusakan komputer.`);yield*x.scene('evt:pc.report',{A:w});
   const o=x.who('any',w);if(o)yield*x.scene('evt:pc.borrow',{A:w,B:o});
   yield*x.pause(rnd(28,45));x.setPc(w,'dead',false);x.setPc(w,'boot',true);yield*x.pause(5);x.setPc(w,'boot',false);w.pcBad=false;x.alert('pc',null);
   x.log(`Komputer ${w.nick} kembali menyala.`);if(n)yield*x.scene('evt:pc.fixed',{A:w,B:n})},
  /* ===== F. PRINTER MACET (karyawan berjalan ke printer) ===== */
  *printer(x){
   const a=x.who('admin')||x.who('kasir')||x.who('any'),b=a&&x.other(a);if(!a)return;if(b)yield*x.scene('evt:printer',{A:a,B:b});
   const p=x.sched.assign(a,'print',{exp:30,via:[['AH',9,'memeriksa kertas printer']]});x.h.printer&&x.h.printer('jam');x.log(`${a.nick} menuju printer untuk memeriksa kertas yang macet.`);
   yield x.until(()=>p.done&&!a.task,70);if(b)yield*x.scene('evt:printer.help',{A:a,B:b});x.h.printer&&x.h.printer('ok');
   x.log(`${a.nick} mengambil hasil cetak setelah printer kembali normal.`);if(b)yield*x.scene('evt:printer.fixed',{A:a,B:b})},
  *ink(x){
   const a=x.who('admin')||x.who('kasir')||x.who('any'),b=a&&x.other(a);if(!a)return;x.alert('ink','🖋 Printer kehabisan tinta');x.h.printer&&x.h.printer('ink');
   if(b)yield*x.scene('evt:ink.start',{A:a,B:b});const wo=x.ob('OB-02'),p=x.crew.request('stock',{who:'OB-02'});x.log('Wawan memeriksa stok tinta dan perlengkapan.');
   yield*x.scene('evt:ink.ob',{A:a,B:wo});yield x.until(()=>p.done,60);x.h.printer&&x.h.printer('ok');x.alert('ink',null);yield*x.scene('evt:ink.done',{A:wo,B:a})},
  /* ===== G. AIR GALON HABIS (OB mengganti) ===== */
  *galon(x){
   const a=x.who('any'),n=a&&x.other(a),wo=x.ob('OB-02');if(!a)return;x.crew.gallon=0;x.alert('galon','🚰 Air galon habis');
   if(n)yield*x.scene('evt:galon.notice',{A:a,B:n});x.pose(a,'phone',8);yield*x.scene('evt:galon.call',{A:a,B:wo});
   const p=x.crew.request('gallon',{who:'OB-02'});x.log('Wawan mengambil galon cadangan dan mengganti galon.');yield x.until(()=>p.done,80);x.alert('galon',null);
   yield*x.scene('evt:galon.done',{A:wo,B:a})},
  /* ===== H. KEJADIAN TAMBAHAN ===== */
  *trash(x){
   x.crew.bins=[.95,.92];x.crew.dirty('teras',.3);x.alert('sampah','🗑 Sampah menumpuk');x.log('Sampah menumpuk di tempat sampah teras dan lorong.');
   const a=x.who('any'),d=x.ob('OB-01'),w=x.ob('OB-02');if(a)yield*x.scene('evt:trash.start',{A:a,B:d});
   const p1=x.crew.request('trash',{who:'OB-01'}),p2=x.crew.request('haul',{who:'OB-02'});x.log('Dedi mengumpulkan sampah; Wawan mengangkut ke troli.');
   yield x.until(()=>p1.done&&p2.done,120);x.alert('sampah',null);yield*x.scene('evt:trash.done',{A:d,B:w})},
  *toiletdirty(x){
   x.crew.dirty('toilet',.75);x.alert('toilet','🧻 Toilet perlu dibersihkan');x.log('Toilet perlu dibersihkan.');
   const a=x.who('any'),d=x.ob('OB-01');if(a)yield*x.scene('evt:toilet.start',{A:a,B:d});
   const p=x.crew.request('toilet',{who:'OB-01'});yield x.until(()=>p.done,120);x.alert('toilet',null);if(a)yield*x.scene('evt:toilet.done',{A:d,B:a})},
  *rain(x){
   x.log('🌧 Hujan deras turun (simulasi).');x.world.rain=true;x.alert('rain','🌧 Hujan deras');x.fx();x.crew.dirty('teras',.35);x.crew.dirty('lorong',.35);
   let a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:rain.start',{A:a,B:b});
   yield*x.pause(rnd(28,40));const c=x.who('any'),d=c&&x.other(c);if(c&&d)yield*x.scene('evt:rain.chatter',{A:c,B:d});
   yield*x.pause(rnd(25,40));x.world.rain=false;x.alert('rain',null);x.fx();x.log('Hujan reda.');a=x.who('any');b=a&&x.other(a);if(a&&b)yield*x.scene('evt:rain.end',{A:a,B:b})},
  *leak(x){
   x.world.leak=true;x.alert('leak','💧 Atap bocor');x.log('💧 Atap bocor di teras saat hujan; air menggenang.');x.crew.dirty('lorong',.3);
   const a=x.who('any'),b=a&&x.other(a),d=x.ob('OB-01');if(a&&b)yield*x.scene('evt:leak.start',{A:a,B:b});
   const p=x.crew.request('leak',{who:'OB-01'});if(a)yield*x.scene('evt:leak.ob',{A:a,B:d});yield x.until(()=>p.done,80);
   yield x.until(()=>!x.world.rain,60);yield*x.pause(rnd(6,10));x.world.leak=false;x.alert('leak',null);x.log('Genangan sudah dipel; kebocoran dilaporkan ke bagian terkait.');
   const c=x.who('any'),e=c&&x.other(c);if(c&&e)yield*x.scene('evt:leak.fixed',{A:c,B:e})},
  *lamp(x){
   const i=Math.floor(Math.random()*3);x.world.lamp.add(i);x.fx();const nm=['Tim SND','Tim Admin','Tim Kasir dan Biaya'][i],div=['snd','admin','kasir'][i];x.alert('lamp','💡 Lampu rusak: '+nm);x.log(`Lampu ruangan ${nm} rusak.`);
   const a=x.who(div)||x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:lamp.start',{A:a,B:b});
   const wo=x.ob('OB-02'),p=x.crew.request('facility',{who:'OB-02'});if(a)yield*x.scene('evt:lamp.ob',{A:a,B:wo});yield x.until(()=>p.done,90);
   yield*x.pause(rnd(8,12));x.world.lamp.delete(i);x.fx();x.alert('lamp',null);x.log(`Lampu ruangan ${nm} sudah diganti.`);if(a&&b)yield*x.scene('evt:lamp.fixed',{A:a,B:b})},
  *queue(x){
   const l=x.h.CH.filter(c=>c.seatNode&&c.ready&&!c.task&&!c.legs);for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
   x.log('Beberapa karyawan ke toilet bersamaan; terbentuk antrean.');const n=Math.min(3,l.length);for(let i=0;i<n;i++)x.sched.assign(l[i],'toilet',{exp:25});yield*x.pause(2)},
  *search(x){
   const a=x.who('any'),b=a&&x.other(a);if(!a||!b)return;yield*x.scene('evt:search.ask',{A:a,B:b});
   const p=x.sched.assign(a,'search',{exp:30,via:[['AR1',8,'mencari berkas']]});x.log(`${a.nick} mencari berkas di lemari arsip.`);yield x.until(()=>p.done&&!a.task,60);
   yield*x.scene('evt:search.found',{A:a,B:b})},
  *doclost(x){
   const a=x.who('admin')||x.who('any'),b=a&&x.other(a);if(!a||!b)return;x.alert('doc','📄 Dokumen hilang');x.log(`${a.nick} kehilangan satu dokumen penting.`);yield*x.scene('evt:doclost.ask',{A:a,B:b});
   const p=x.sched.assign(a,'search',{exp:30,via:[['AR1',9,'mencari dokumen yang hilang']]});yield x.until(()=>p.done&&!a.task,70);x.alert('doc',null);yield*x.scene('evt:doclost.found',{A:a,B:b})},
  *docwrong(x){
   const a=x.who('admin')||x.who('kasir')||x.who('any'),b=a&&x.other(a);if(!a||!b)return;x.alert('doc','✏ Dokumen salah input');x.pose(a,'read',10);yield*x.scene('evt:docwrong',{A:a,B:b});
   x.pose(b,'doc',9);yield*x.pause(4);yield*x.scene('evt:docwrong.fix',{A:a,B:b});x.alert('doc',null);x.log(`${a.nick} mengoreksi data yang salah input.`)},
  *help(x){
   const a=x.who('any'),b=a&&x.other(a);if(!a||!b)return;x.pose(a,'talk',8);x.pose(b,'doc',9);yield*x.scene('evt:help.ask',{A:a,B:b});x.log(`${a.nick} meminta bantuan ${b.nick}.`);yield*x.pause(3);yield*x.scene('evt:help.done',{A:a,B:b})},
  *lunch(x){const a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:lunch',{A:b,B:a})},
  *finger(x){const a=x.who('any'),b=a&&x.other(a);if(a&&b)yield*x.scene('evt:fingerprint',{A:a,B:b})},
  *burst(x){x.traffic.burst(3);yield*x.pause(30)},
  *drvlate(x){x.traffic.schedule({issue:'late'});yield*x.pause(20)},
  *meeting(x){
   const a=x.who('any'),b=a&&x.who('any',a);if(!a||!b)return;x.alert('meet','📣 Rapat mendadak');x.log(`${a.nick} mengajak ${b.nick} rapat singkat di teras.`);yield*x.scene('evt:meeting.call',{A:a,B:b});
   const pa=x.sched.assign(a,'meet',{exp:45,via:[['EA',10,'rapat singkat']]}),pb=x.sched.assign(b,'meet',{exp:45,via:[['EB',10,'rapat singkat']]});
   yield x.until(()=>a.atDest&&b.atDest&&a.task&&b.task,70);yield*x.scene('evt:meeting.talk',{A:a,B:b});yield x.until(()=>pa.done&&pb.done,70);x.alert('meet',null);x.log('Rapat singkat selesai, semua kembali bekerja.')},
  *pile(x){
   const a=x.who('any'),b=a&&x.other(a);if(!a||!b)return;x.alert('pile','📚 Pekerjaan menumpuk');x.log(`Pekerjaan ${a.nick} menumpuk, deadline mendekat.`);x.pose(a,'read',14);yield*x.scene('evt:pile.start',{A:a,B:b});
   x.pose(b,'doc',10);yield*x.pause(25);yield*x.scene('evt:pile.help',{A:a,B:b});yield*x.pause(20);yield*x.scene('evt:pile.done',{A:a,B:b});x.alert('pile',null)},
  *messy(x){
   const a=x.who('any'),o=x.ob('OB-02');if(!a)return;x.alert('messy','🧺 Ruangan berantakan');x.crew.dirty&&x.crew.dirty('meja',.7);x.crew.dirty&&x.crew.dirty('kursi',.7);
   yield*x.scene('evt:messy.start',{A:a,B:o});const p=x.crew.request('wipe',{who:'OB-02'});x.log('Wawan merapikan dan membersihkan area yang berantakan.');yield x.until(()=>p.done,90);const q=x.crew.request('chairs',{who:'OB-02'});yield x.until(()=>q.done,90);x.alert('messy',null);yield*x.scene('evt:messy.done',{A:o,B:a})},
  *delivery(x){
   const sec=h_sec(x),b=x.who('snd')||x.who('any');x.traffic.spawnNow('van','none');if(sec&&b)yield*x.scene('evt:delivery.notice',{A:sec,B:b});x.log('Kendaraan pengiriman barang tiba di gerbang.');yield*x.pause(40);
   if(b){const c=x.other(b);if(c)yield*x.scene('evt:delivery.check',{A:b,B:c})}},
  *vip(x){
   const sec=h_sec(x),b=x.who('admin')||x.who('any'),c=b&&x.other(b);x.alert('vip','🤝 Tamu penting');x.traffic.spawnNow('guest','none');x.log('Tamu penting dijadwalkan datang; area kantor dirapikan.');
   if(sec&&b)yield*x.scene('evt:vip.notice',{A:sec,B:b});x.crew.request('wipe',{who:'OB-02'});if(b&&c)yield*x.scene('evt:vip.prep',{A:b,B:c});yield*x.pause(50);x.alert('vip',null)}
 }}
 /* ---------- putaran ---------- */
 update(dt,mins,rate=1){
  const h=this.h;
  for(let i=this.run.length-1;i>=0;i--){const r=this.run[i],w=r.wait;let adv=false;
   if(w.c){if(w.c.finished||(w.w-=dt)<=0)adv=true}else if(w.u){if(w.u()||(w.w-=dt)<=0)adv=true}else if((w.w-=dt)<=0)adv=true;
   if(adv){let n;try{n=r.gen.next()}catch(e){console.error('event',r.id,e);n={done:true}}if(n.done){this.run.splice(i,1);h.alert(r.id,null);r.rec.done=true;r.rec.end=h.sched.t}else r.wait=n.value||{w:0}}}
  if(!h.enabled||!h.enabled())return;
  if(mins<this.next||this.run.length>=2)return;
  const day=mins,ok=k=>{const E=EVENT_LIST[k];return!this.isOn(k)&&day>=E.from&&day<=E.to&&(this.last[k]===undefined||mins-this.last[k]>150)&&!(E.group==='major'&&this.groupOn('major'))&&!(E.needs==='rain'&&!h.world.rain)};
  const L=Object.keys(EVENT_LIST).filter(ok);
  this.next=mins+rnd(35,80)/Math.max(.3,rate);if(!L.length)return;
  let r=Math.random()*L.reduce((s,k)=>s+EVENT_LIST[k].w,0),pk=L[0];for(const k of L){if((r-=EVENT_LIST[k].w)<=0){pk=k;break}}
  this.trigger(pk);
 }
 dayReset(){this.next=8*60+25+rnd(0,20);this.last={}}
}
