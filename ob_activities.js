/* ob_activities.js – pengendali pekerjaan 2 petugas OB (Dedi & Wawan). Murni logika (tanpa Three.js; bisa diuji di Node).
   Tidak memakai scheduler karyawan. Keputusan berdasarkan KEBUTUHAN area (kotor, sampah penuh, galon menipis) sehingga
   kedua OB tidak mengerjakan hal yang sama bersamaan, bergantian, lalu bertemu berkoordinasi.
   Gerak memakai sistem legs milik script.js (graf jalur + deteksi tabrakan karakter). */
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
/* aktivitas OB: label, alat (tool), area (untuk mencegah dua OB di area sama), siapa yang berwenang */
export const OB_ACT={
 sweep:{label:'Menyapu lantai teras',tool:'broom',area:'teras',who:['OB-01','OB-02'],need:'teras'},
 mop:{label:'Mengepel area lorong',tool:'mop',area:'lorong',who:['OB-01'],need:'lorong'},
 glass:{label:'Membersihkan kaca',tool:'cloth',area:'kaca',who:['OB-01'],need:'kaca'},
 toilet:{label:'Memeriksa kebersihan toilet',tool:'mop',area:'toilet',who:['OB-01'],need:'toilet'},
 parking:{label:'Membersihkan area parkir',tool:'broom',area:'parkir',who:['OB-01'],need:'parkir'},
 trash:{label:'Mengumpulkan sampah',tool:'bin',area:'sampah',who:['OB-01','OB-02'],need:'bins'},
 binswap:{label:'Mengganti tempat sampah',tool:'bin',area:'sampah',who:['OB-01'],need:null},
 gallon:{label:'Mengisi ulang air galon',tool:'gallon',area:'galon',who:['OB-02'],need:'gallon'},
 stock:{label:'Memeriksa stok perlengkapan kebersihan',tool:'cart',area:'troli',who:['OB-02'],need:'stock'},
 wipe:{label:'Membersihkan meja dan area umum',tool:'cloth',area:'umum',who:['OB-02'],need:'meja'},
 haul:{label:'Mengangkut sampah',tool:'cart',area:'sampah',who:['OB-02'],need:'bins'},
 facility:{label:'Memeriksa kondisi fasilitas',tool:null,area:'fasilitas',who:['OB-02'],need:'fasilitas'},
 ac:{label:'Memeriksa AC',tool:null,area:'fasilitas',who:['OB-02'],need:null},
 leak:{label:'Mengepel lantai bocor',tool:'mop',area:'lorong',who:['OB-01'],need:null},
 coord:{label:'Berkoordinasi dengan rekan OB',tool:null,area:'teras',who:['OB-01','OB-02'],need:null},
 rest:{label:'Beristirahat',tool:null,area:'teras',who:['OB-01','OB-02'],need:null},
 chairs:{label:'Merapikan kursi',tool:null,area:'umum',who:['OB-02'],need:'kursi'},
 water:{label:'Menyiram tanaman',tool:'can',area:'halaman',who:['OB-01'],need:'tanaman'},
 help:{label:'Membantu rekan',tool:'broom',area:'teras',who:['OB-02'],need:null}};
/* laju kotor per menit simulasi */
const RATE={kursi:.0035,tanaman:.0024,teras:.0042,lorong:.0036,toilet:.0048,parkir:.0030,kaca:.0018,meja:.0055,fasilitas:.0025,stock:.0016};
export class ObCrew{
 /* h: {obs:[char,char], walk(c,legs), route(a,b), pt(node), reserve(res,spot)->bool, release(res,spot), scene(pool,parts), log(t), say(c,text), lotBusy(), secPerMin(), world}
    need: kondisi kebersihan 0..1 (1 = sangat butuh) */
 constructor(h){this.h=h;this.reset()}
 reset(){
  this.need={kursi:.3,tanaman:.35,teras:.35,lorong:.25,toilet:.3,parkir:.2,kaca:.1,meja:.3,fasilitas:.1,stock:.1};
  this.bins=[.45,.3];this.gallon=.7;this.spare=3;this.supply=.8;this.hist=[];this.count={};this.stateOf=new Map();
  for(const c of this.h.obs){this.stateOf.set(c,{queue:[],cur:null,idle:rnd(1,3)*(c.r.id==='OB-02'?2.2:1),done:0,sinceCoord:0,last:null,restAt:rnd(7,12)});c.tool=null;c.ob=this.stateOf.get(c)}
  this.coord=null;this.nextCoord=rnd(40,70);this.t=0}
 s(c){return this.stateOf.get(c)}
 other(c){return this.h.obs.find(o=>o!==c)}
 busyArea(c,area){const o=this.other(c),so=this.s(o);return so.cur&&OB_ACT[so.cur.k].area===area}
 sameKind(c,k){const o=this.other(c),so=this.s(o);return so.cur&&so.cur.k===k}
 /* permintaan dari kejadian (galon habis, sampah menumpuk, toilet kotor, atap bocor, AC mati…). Mengembalikan handle {done,c} */
 request(k,o={}){
  const who=o.who||OB_ACT[k].who[0],c=this.h.obs.find(x=>x.r.id===who)||this.h.obs[0],st=this.s(c),p={k,done:false,c,urgent:true,...o};
  if(st.cur&&st.cur.urgent&&st.cur.k===k)return st.cur;
  st.queue.unshift(p);return p}
 /* ---------- pemilihan tugas berikutnya berdasarkan kebutuhan ---------- */
 choose(c){
  const st=this.s(c),N=this.need,W=this.h.lotBusy?this.h.lotBusy():false,bin=Math.max(...this.bins),sc=[];
  if(st.done-(st.rested||0)>=st.restAt){st.rested=st.done+1;return{k:'rest'}}
  // istirahat hanya berkala; di luar itu selalu ada pekerjaan, diurutkan menurut kebutuhan area
  const add=(k,v)=>{if(this.busyArea(c,OB_ACT[k].area)||this.sameKind(c,k))return;sc.push([k,v+rnd(0,.12)-(st.last===k?1:0)])};
  if(c.r.id==='OB-01'){add('sweep',N.teras);add('mop',N.lorong);add('glass',N.kaca*1.3);add('toilet',N.toilet);add('water',N.tanaman*.9);if(!W)add('parking',N.parkir*.9);add('trash',bin)}
  else{add('gallon',this.gallon<.5?1.2-this.gallon:-1);add('stock',N.stock+(this.supply<.35?.7:0));add('wipe',N.meja);add('chairs',N.kursi*.9);add('haul',bin*1.05);add('facility',N.fasilitas);add('help',N.teras*.5)}
  sc.sort((a,b)=>b[1]-a[1]);return{k:sc.length?sc[0][0]:'rest'}}
 /* ---------- susunan langkah (node, detik, pose, label) per aktivitas ---------- */
 stops(k,c,p){
  const D=n=>[n,rnd(5,8)];
  switch(k){
  case'sweep':case'help':return[['TS',rnd(7,10),'sweep','menyapu bagian tengah teras'],['TM',rnd(7,10),'sweep','menyapu dekat pintu toilet'],['EC',rnd(6,8),'sweep','menyapu area istirahat'],['EE',rnd(5,7),'sweep','menyapu sudut teras']];
  case'mop':return[['C3',rnd(6,8),'mop','mengepel lorong teras'],['D_ADM',rnd(6,8),'mop','mengepel depan Tim Admin'],['BIN2',rnd(5,7),'mop','mengepel lorong tengah'],['D_SND',rnd(6,8),'mop','mengepel depan Tim SND']];
  case'leak':return[['TM',rnd(10,14),'mop','mengepel genangan air bocor'],['TS',rnd(6,8),'mop','mengepel sekitar genangan']];
  case'glass':return[['WG',rnd(9,12),'wipe','membersihkan kaca jendela',{face:{x:20,z:0}}]];
  case'toilet':return[['TD',3,'check','memeriksa pintu toilet'],['TI',rnd(8,11),'mop','membersihkan toilet',{res:'toilet'}]];
  case'parking':return[['LOT1',rnd(6,8),'sweep','menyapu area parkir'],['LOT2',rnd(6,8),'sweep','menyapu area parkir'],['LOT3',rnd(6,8),'sweep','menyapu area parkir'],['LOT4',rnd(6,8),'sweep','menyapu area parkir']];
  case'trash':return[['BIN1',rnd(4,6),'liftbin','mengangkat tempat sampah teras'],['BIN2',rnd(4,6),'liftbin','mengambil sampah lorong'],['CRT',rnd(4,5),'liftbin','membuang ke troli sampah']];
  case'gallon':return[['CRT',rnd(3,4),'check','mengambil galon cadangan'],['GAL',rnd(11,14),'gallon','mengganti galon',{face:{x:16.4,z:3.6}}]];
  case'stock':return[['CRT',rnd(8,11),'check','memeriksa stok perlengkapan']];
  case'wipe':return[['EA',rnd(5,7),'wipe','membersihkan meja area istirahat'],['EC',rnd(5,7),'wipe','membersihkan area umum'],['EE',rnd(5,7),'wipe','membersihkan area umum']];
  case'haul':return[['BIN2',rnd(4,5),'liftbin','mengambil sampah lorong'],['BIN1',rnd(4,5),'liftbin','mengambil sampah teras'],['CRT',rnd(4,6),'liftbin','mengangkut sampah ke troli']];
  case'facility':return[['TM',rnd(5,7),'check','memeriksa lampu dan fasilitas teras'],['D_ADM',rnd(4,6),'check','memeriksa lampu lorong'],['PNL',rnd(5,7),'check','memeriksa panel dan stopkontak']];
  case'ac':return[['D_SND',rnd(7,9),'check','memeriksa AC ruang SND'],['D_ADM',rnd(7,9),'check','memeriksa AC ruang Admin'],['K',rnd(7,9),'check','memeriksa AC area kasir']];
  case'chairs':return[['EA',rnd(5,7),'check','merapikan kursi area istirahat'],['EC',rnd(5,7),'check','merapikan kursi dan bangku'],['ED',rnd(4,6),'check','merapikan kursi teras']];
  case'water':return[['D_ADM',rnd(7,9),'wipe','menyiram tanaman depan Tim Admin',{face:{x:15.4,z:9.3}}],['D_ADM',rnd(5,7),'wipe','menyiram tanaman di lorong',{face:{x:17,z:9.3}}]];
  case'binswap':return[['BIN1',rnd(5,7),'liftbin','mengganti kantong sampah'],['BIN2',rnd(5,7),'liftbin','mengganti kantong sampah']];
  case'rest':return[[c.r.id==='OB-01'?'ED':'EE',rnd(9,14),'rest','beristirahat sejenak']];
  default:return[];}
 }
 begin(c,p){
  const h=this.h,st=this.s(c),a=OB_ACT[p.k];let cur=st.pos||c.r.node,legs=[],pts,snap=st.snap;const stops=p.k==='coord'?p.stops:this.stops(p.k,c,p);
  if(!stops.length){p.done=true;return false}
  const res=[];
  for(const [node,secs,pose,label,o] of stops){if(o&&o.res){if(!h.reserve(o.res,'TI')){res.forEach(([r,sp])=>h.release(r,sp));return false}res.push([o.res,'TI'])}}
  for(const [node,secs,pose,label,o] of stops){
   pts=(h.route(cur,node)||[]);if(snap){pts=[h.pt(cur),...pts];snap=false}
   const until=p.k==='coord'&&p.until?p.until:null;
   legs.push({p:pts,stop:{d:secs,pose,label,until:until&&node===stops[stops.length-1][0]?until:null,face:o&&o.face?o.face:this.faceFor(node,c)}});cur=node}
  st.snap=false;st.still=0;st.age=0;st.pos=cur;c.home=h.pt(cur);c.tool=a.tool;p.res=res;st.cur=p;p.started=true;
  h.walk(c,legs);c.leaving=false;this.hist.unshift({k:p.k,who:c.r.nick,t:h.clock?h.clock():''});if(this.hist.length>40)this.hist.pop();
  h.log(`${c.r.nick} ${a.label.charAt(0).toLowerCase()+a.label.slice(1)}.`,c);return true}
 faceFor(node,c){return null}
 watch(c,dt){
  const st=this.s(c),g=c.g&&c.g.position;if(!g||dt<=0)return;
  if(!st.at||Math.hypot(g.x-st.at[0],g.z-st.at[1])>.3){st.at=[g.x,g.z];st.still=0}else st.still+=dt;
  if(c.atDest){st.still=0;st.age+=dt}else st.age=0;
  if(st.still>8)c.pass=1.5; // terhalang: boleh melewati karakter lain
  if(st.still>20||(st.cur.k!=='coord'&&st.age>45))this.abort(c)}
 abort(c){
  const st=this.s(c),p=st.cur,h=this.h;if(!p)return;
  for(const [r,sp] of p.res||[])h.release(r,sp);
  c.legs=null;c.leg=null;c.pose='';c.stopped=false;c.atDest=false;c.tool=null;c.ready=true;
  st.cur=null;st.pos=h.nearest(c);st.snap=true;st.last=p.k;st.still=0;st.idle=1;st.stuck=(st.stuck||0)+1;p.done=true;
  if(p.k==='coord'&&this.coord)this.coord.phase='end';
  h.log(`${c.r.nick} mengatur ulang tugasnya karena jalur terhalang.`,c)}
 finish(c){
  const st=this.s(c),p=st.cur,h=this.h;if(!p)return;
  for(const [r,sp] of p.res||[])h.release(r,sp);
  this.applyEffect(p.k,c);p.done=true;st.cur=null;st.done++;st.sinceCoord++;st.idle=rnd(1.5,4);st.last=p.k;c.tool=null;this.count[p.k]=(this.count[p.k]||0)+1;
  if(p.k!=='rest'&&p.k!=='coord')h.log(`${c.r.nick} selesai: ${OB_ACT[p.k].label.toLowerCase()}.`,c);
  if(p.after)p.after(c)}
 applyEffect(k,c){const N=this.need;
  switch(k){case'sweep':case'help':N.teras=.04;break;case'mop':case'leak':N.lorong=.03;break;case'glass':N.kaca=0;break;case'toilet':N.toilet=.02;break;case'parking':N.parkir=.03;break;
  case'trash':case'haul':case'binswap':this.bins=[.02,.02];break;case'gallon':this.gallon=1;if(this.spare>0)this.spare--;else this.supply=Math.min(this.supply,.2);break;
  case'stock':this.supply=1;this.spare=Math.max(this.spare,3);N.stock=0;break;case'wipe':N.meja=.03;break;case'chairs':N.kursi=.03;break;case'water':N.tanaman=0;break;case'facility':case'ac':N.fasilitas=0;break}}
 /* ---------- putaran ---------- */
 update(dt){
  const h=this.h,spm=h.secPerMin?h.secPerMin():4,dm=dt/spm; // dm = menit simulasi
  this.t+=dm;
  for(const k in RATE)this.need[k]=Math.min(1,this.need[k]+RATE[k]*dm*(h.rain&&h.rain()&&(k==='teras'||k==='lorong')?2.5:1));
  this.bins=this.bins.map(b=>Math.min(1,b+.0045*dm));this.gallon=Math.max(0,this.gallon-.0038*dm);this.supply=Math.max(0,this.supply-.0016*dm);
  for(const c of h.obs){
   const st=this.s(c);
   if(st.cur){if(!c.legs&&c.ready&&st.cur.started)this.finish(c);else this.watch(c,dt);continue}
   if(c.legs||!c.ready||c.conv&&false)continue;
   if((st.idle-=dt)>0)continue;
   let p=st.queue.shift();
   if(!p){const o=this.other(c),so=this.s(o);
    if(this.nextCoord<=0&&st.sinceCoord>=2&&so.sinceCoord>=2&&!so.cur&&!so.queue.length&&o.ready&&!o.legs){this.startCoord();continue}
    const ch=this.choose(c);p={k:ch.k,done:false}}
   if(!this.begin(c,p)){if(p.urgent)st.queue.unshift(p);st.idle=3}}
  this.nextCoord-=dm;
  if(this.coord)this.coordTick(dt)}
 /* ---------- koordinasi: kedua OB bertemu di teras, berbicara, lalu lanjut ---------- */
 startCoord(){
  const [a,b]=this.h.obs,h=this.h;this.nextCoord=rnd(50,90);
  const co={a,b,phase:'go',t:0,sc:null,until:()=>co.phase==='end'};this.coord=co;
  const pa={k:'coord',done:false,stops:[['TS',999,'talk','berkoordinasi dengan Wawan',{face:{x:20.8,z:6.0}}]],until:co.until},
        pb={k:'coord',done:false,stops:[['EB',999,'talk','berkoordinasi dengan Dedi',{face:{x:20.4,z:5.4}}]],until:co.until};
  this.s(a).sinceCoord=0;this.s(b).sinceCoord=0;
  // posisi saling berhadapan: Dedi di TS (20.5,7.2), Wawan di EB (19.8,5.4)
  const q=n=>({x:h.pt(n)[0],z:h.pt(n)[1]});pa.stops[0][4].face=q('EB');pb.stops[0][4].face=q('TS');
  this.begin(a,pa);this.begin(b,pb);h.log('Dedi dan Wawan bertemu untuk berkoordinasi pekerjaan.')}
 coordTick(dt){
  const co=this.coord,h=this.h,{a,b}=co,on=c=>this.s(c).cur?.k==='coord';co.t+=dt;
  if(co.phase==='go'&&on(a)&&on(b)&&a.atDest&&b.atDest){co.phase='talk';co.t=0;co.sc=h.scene('ob:coord',{A:a,B:b})}
  if((co.phase==='talk'&&(!co.sc||co.sc.finished||co.t>20))||(co.phase==='go'&&co.t>30))co.phase='end';
  if(co.phase==='end'&&!on(a)&&!on(b))this.coord=null}
 dirty(area,amount=.4){if(this.need[area]!==undefined)this.need[area]=Math.min(1,this.need[area]+amount)}
 status(){return this.h.obs.map(c=>{const st=this.s(c);return{id:c.r.id,nick:c.r.nick,task:st.cur?OB_ACT[st.cur.k].label:'Siaga',done:st.done}})}
}
