/* Data denah (koordinat meter; x = memanjang ke kanan, z = ke depan/jalan). Murni data: dipakai render & audit. */
export const ROOMS=[
 {n:'Musola',b:[0,0,4,10],s:0,c:0,d:'Ruang ibadah dengan sajadah dan mihrab.',stat:'Area Ibadah',h:3.2},
 {n:'Tim SND',b:[4,0,10,10],s:3,c:3,d:'Tim SND bekerja di depan komputer.',stat:'3 Orang Bekerja',h:3.2},
 {n:'Tim Admin',b:[10,0,16,10],s:2,c:2,d:'Administrasi dan pekerjaan komputer.',stat:'2 Orang Bekerja',h:3.2},
 {n:'Teras',b:[16,0,26,10],s:0,c:0,d:'Area terbuka penghubung antarruangan.',stat:'Area Penghubung',h:3.2},
 {n:'Toilet / WC',b:[22.5,0,26,3.5],s:0,c:0,d:'Toilet dengan kloset dan wastafel.',stat:'Tersedia',h:3.2},
 {n:'Tangga Lantai Dua',b:[26,0,28,8],s:0,c:0,d:'Akses ke lantai dua. Lantai dua belum dikembangkan pada prototype ini.',stat:'Lantai 2: belum dikembangkan',h:3.4},
 {n:'Tim Kasir dan Biaya',b:[28,0,40,10],s:4,c:3,d:'Pengolahan data, kasir, dan keuangan.',stat:'4 Orang Beraktivitas',h:3.2},
 {n:'Security',b:[41,13,46,18],s:3,c:1,d:'Pos penjagaan dan pemantauan gerbang.',stat:'Pos Penjagaan Aktif',h:2.8},
 {n:'Gerbang Utama',b:[44,19,110,29],s:0,c:0,d:'Jalan akses dan gerbang kendaraan besar.',stat:'Kendaraan simulasi aktif',h:.6}];
ROOMS.forEach(r=>{r.cx=(r.b[0]+r.b[2])/2;r.cz=(r.b[1]+r.b[3])/2;r.w=r.b[2]-r.b[0];r.dp=r.b[3]-r.b[1]});
ROOMS[8].cx=64;ROOMS[8].w=40; // fokus kamera pada area gerbang

const sx=(z,x1,x2,g=[],h=3)=>{const o=[];let a=x1;for(const[p,q]of g){o.push([a,z,p,z,h]);a=q}o.push([a,z,x2,z,h]);return o};
const sz=(x,z1,z2,g=[],h=3)=>{const o=[];let a=z1;for(const[p,q]of g){o.push([x,a,x,p,h]);a=q}o.push([x,a,x,z2,h]);return o};
export const GX=62; // posisi gerbang
export const WALLS=[
 ...sx(0,0,40),...sz(0,0,10),...sz(40,0,10),...[4,10,16].flatMap(x=>sz(x,0,7)),...sz(28,0,10,[[8.2,9.8]]),...sz(26,0,8),
 // dinding depan penuh 3 m (SketchUp); di tampilan otomatis diturunkan saat kamera di depan. Sekat depan ruang (z=7) dengan pintu di ujung; lorong z 7-10 menuju teras (x 20.5-26)
 ...sx(10,0,20.5),...sx(10,26,40),...sx(7,1.2,4),...sx(7,4,8.8),...sx(7,10,14.7),
 ...sz(22.5,0,3.5),...sx(3.5,22.5,26,[[23.3,24.5]]),
 ...sx(13,41,46,[],2.6),...sz(41,13,18,[],2.6),...sz(46,13,18,[],2.6),...sx(18,41,46,[[42.3,44.7]],1.2),
 ...sz(GX,14,19.2,[],1.8),...sz(GX,28.8,34,[],1.8),...sx(18.9,50,126,[],1.1)];
export const DESKS=[[5,1.6,1.5],[7,1.6,1.5],[9,1.6,1.5],[11.5,1.6,1.5],[14.5,1.6,1.5],[30.5,1.6,1.5],[34,1.6,1.5],[37.5,1.6,1.5],[43.5,13.9,1.4]];
export const SEATS=[[5,2.7],[7,2.7],[9,2.7],[11.5,2.7],[14.5,2.7],[30.5,2.7],[34,2.7],[37.5,2.7],[43.5,15]];
export const PLANTS=[[4.6,9.3],[15.4,9.3],[17,9.3],[28.7,.7],[39.4,9.3]];
export const HUBS=[[21.5,6],[22.5,8.2],[23.8,6],[23,4.8],[24.5,7.5],[21.6,8.6],[22,6.5],[23.9,8.7]];
export const WORKERS=[[1,0,9.4],[1,1,9.4],[1,2,9.4],[2,3,15.35],[2,4,15.35],[6,5,29.4],[6,6,29.4],[6,7,29.4]]; // [ruang, kursi, x pintu sekat/pintu kasir]
export const SEC={room:7,seat:8,out:[[44.1,15],[44.1,18.7]],back:[[44.1,15],[43.5,15]]};
export const DOORZ=11.6,ROWZ=5.4;
export const side=(sx,roomR)=>sx+.8<roomR-.7?sx+.8:sx-.8;
export function workerPaths(w,i){
 const [room,si,dx]=w,[sx0,sz0]=SEATS[si],sd=side(sx0,ROOMS[room].b[2]),h=HUBS[i%HUBS.length];
 const out=room===6?[[sd,sz0],[sd,ROWZ],[dx,ROWZ],[dx,9],[27,9],[24.8,8.9],h]:[[sd,sz0],[sd,ROWZ],[dx,ROWZ],[dx,8.5],[20,8.5],[21.5,8.2],h];
 const back=[...out].reverse().slice(1).concat([[sx0,sz0]]);
 return{out,back,hub:h};
}


/* ================= V7: graf jalur (node + sisi lurus) =================
   Semua sisi diaudit terhadap dinding, meja, kursi, tanaman, pagar tanaman, dan rak berkas. */
export const NODES={
 MC:[.6,8.5],MD:[.6,6.4],MZ1:[1,6.4],MZ2:[2.1,6.4],MZ3:[3.1,6.4],S1:[1,5.9],S2:[2.1,5.9],S3:[3.1,5.9],
 D_SND:[9.4,8.5],D_ADM:[15.35,8.5],C3:[20,8.5],TW:[21.5,8.2],TS:[20.5,7.2],TM:[23,7.2],TE:[24.8,8.9],TD:[23.9,5],TI:[23.9,2.3],TG:[23,9.6],
 EA:[18.8,6.4],EB:[19.8,5.4],EC:[21.2,5.4],ED:[17.8,5.2],EE:[22.4,5.6],
 K27:[27,9],K:[29.4,9],KR:[29.4,5.4],A2:[33.2,5.4],AR:[34.5,5.4],A3:[36.7,5.4],AH:[34.5,6.5],V1:[29.7,3.4],V2:[33.2,3.4],V3:[36.7,3.4],
 SO1:[44.1,15],SO2:[44.1,18.7],SO3:[40.5,18.7],DKM:[40.5,16.2],H2:[39.6,12.6],SO4:[40.5,11.6],DKF:[44,11.6],H3:[44,12.4],B:[47,18.7],C:[47,11.6],G:[49.4,20.2],
 DW1:[32,11.6],DW2:[23,11.6],SM1:[21,11.6],SM2:[25,11.6],
 /* V8: panel listrik, lemari arsip, antrean toilet, ruang tamu SND/Admin, titik turun pengemudi */
 PNL:[32,10.9],AR1:[18.6,1.7],Q1:[24.9,4.4],Q2:[24.9,5.6],
 RS1:[9.4,5.4],RS2:[5,5.4],VSND:[5,3.7],RS3:[15.35,5.4],RS4:[11.5,5.4],VADM:[11.5,3.7],
 DRV_T:[28.7,26.6],DRV_V:[39.45,26.1],
 /* V9: titik kerja OB (galon, troli, tempat sampah, kaca, area parkir) */
 GAL:[17.4,3.6],CRT:[17.5,1.3],WG:[20.5,1.6],BIN1:[24.7,7.7],BIN2:[12,8.5],
 LOT1:[38.5,20.4],LOT2:[31,20.4],LOT3:[23,20.4],LOT4:[15,20.4],LOT5:[7,20.4],
 /* V9: titik periksa Security di area masuk & pintu kendaraan petak tengah */
 SIN:[42.4,20.6],DRV_C:[34.05,27.3],DRV_B2:[38.3,25.4]};
/* V9: koordinat benda baru (data murni; dipakai render & audit) */
export const GALLON=[16.45,3.6],CART=[16.7,1.3],BINS=[[25.45,7.7],[12,9.55]],WINDOW_OB=[20,0.16];
export const EDGES=[['MC','MD'],['MD','MZ1'],['MZ1','MZ2'],['MZ2','MZ3'],['MZ1','S1'],['MZ2','S2'],['MZ3','S3'],['MC','D_SND'],['D_SND','D_ADM'],['D_ADM','C3'],['C3','TW'],['C3','TS'],['TW','TS'],['TW','TM'],['TS','TM'],
 ['TM','TD'],['TD','TI'],['TM','TE'],['TM','TG'],['TS','EA'],['TS','EB'],['TS','EC'],['TS','ED'],['TS','EE'],['TE','K27'],['K27','K'],['K','KR'],['KR','V1'],['KR','A2'],['A2','V2'],['A2','AR'],['AR','AH'],['AR','A3'],['A3','V3'],
 ['SO1','SO2'],['SO2','SO3'],['SO2','B'],['B','C'],['B','G'],['C','DKF'],['DKF','SO4'],['DKF','H3'],['SO3','DKM'],['DKM','SO4'],['SO4','H2'],['SO4','DW1'],['DW1','DW2'],['DW2','SM1'],['DW2','SM2'],['DW2','TG'],['TG','TM'],
 ['DW1','PNL'],['ED','AR1'],['TD','Q1'],['Q1','Q2'],['Q2','TE'],
 ['D_SND','RS1'],['RS1','RS2'],['RS2','VSND'],['D_ADM','RS3'],['RS3','RS4'],['RS4','VADM'],
 ['DRV_T','SO3'],['DRV_V','SO3'],
 ['ED','GAL'],['GAL','CRT'],['EB','WG'],['TM','BIN1'],['TE','BIN1'],['D_SND','BIN2'],['BIN2','D_ADM'],
 ['SO3','SIN'],['SIN','LOT1'],['DRV_C','SO3'],['DRV_B2','SO3'],['SO3','LOT1'],['LOT1','LOT2'],['LOT2','LOT3'],['LOT3','LOT4'],['LOT4','LOT5']];
/* V9: graf jalan kucing (terpisah dari karyawan): teras, lorong, dek depan. Tidak mencakup toilet, ruang kerja, jalan/parkir kendaraan. */
export const CAT_NODES={CB1:[17.3,8.1],CB2:[38.6,12.3],CS1:[21.8,2.6],CS2:[19.4,9.1],CS3:[30,12.2],CS4:[12.5,8.0]};
export const CAT_EDGES=[['MC','D_SND'],['D_SND','CS4'],['CS4','D_ADM'],['D_ADM','CB1'],['CB1','C3'],['C3','TW'],['C3','CS2'],['CS2','TS'],['TW','TS'],['TW','TM'],['TS','TM'],['TS','EA'],['TS','EB'],['TS','EC'],['TS','ED'],['TS','EE'],['EB','CS1'],['EC','CS1'],['TM','TE'],['TM','TD'],['TM','TG'],['TG','DW2'],['DW2','SM1'],['DW2','SM2'],['SM2','CS3'],['CS3','DW1'],['DW1','SO4'],['SO4','CB2'],['TE','K27']];
export const CAT_SPOTS={sleep:['CB1','CB2','CS1'],sit:['CS1','CS2','CS3','TS','EC','CB2'],groom:['CS1','CS2','CB1','CS3'],roam:['TS','TM','TW','TE','C3','EA','EB','EC','ED','EE','DW2','SM1','SM2','CS1','CS2','CS3','CS4','D_SND','D_ADM','MC','DW1','SO4','TG','TD']};
export const catPt=n=>CAT_NODES[n]||NODES[n];
export const SPOTS={pray:['S1','S2','S3'],eat:['EA','EB','EC','ED','EE'],toilet:['TI'],smoke:['SM1','SM2'],visit:['V1','V2','V3'],search:['AR1'],panel:['PNL'],tq:['Q1','Q2'],print:['AH']};
export const PRINTER=[35.6,7.5]; // printer kantor di samping rak berkas (V9)
export const RACK=[34.5,7.5]; // rak berkas (bukan komputer) untuk karyawan kasir ke-4
export const ARCHIVE=[18.6,.45]; // lemari arsip di dinding belakang teras
export const PANEL=[32,10.22]; // panel listrik di dinding depan area kasir
/* V8: jalan masuk, area parkir, pos pemeriksaan (murni data; dipakai render, vehicles.js, dan audit) */
export const ROAD={x1:44,x2:126,z1:19,z2:29};
export const LOT={x1:0,x2:44,z1:19,z2:33.5};
export const LANE={in:22.2,out:25.8,spawn:124};
export const BAYS={truck:{x:27,z:29,R:5,Rout:4,lane:24.4},van:{x:38,z:28,R:4,Rout:3,lane:24.2}};
/* V9: tiga petak parkir. kinds = jenis kendaraan yang boleh memakai petak; door = node pintu pengemudi */
export const BAYLIST=[
 {id:'B1',x:27,z:29,R:5,Rout:4,lane:24.4,kinds:['truck','truckM'],door:'DRV_T'},
 {id:'B2',x:38,z:28,R:4,Rout:3,lane:24.2,kinds:['truckM','van','guest','priv'],door:'DRV_V'},
 {id:'B3',x:32.8,z:28.6,R:3.2,Rout:3,lane:24.3,kinds:['van','guest','priv','motor'],door:'DRV_C'}];
export const INSPECT_X=44.4; // posisi bumper belakang kendaraan saat diperiksa di dalam palang (di barat palang x=47)
export const QUEUE={gap:1.7,headFront:49.4,spawnX:124,lane:22.2};
export const CHECK={truck:51.8,van:51.3,barrier:{x:47,z:19.6,len:4.8}};
export const DOOR={truck:[28.7,26.6],van:[39.45,26.1]}; // rak berkas (bukan komputer) untuk karyawan kasir ke-4
export const pt=n=>NODES[n];
const CADJ={};CAT_EDGES.forEach(([a,b])=>{const A=catPt(a),B=catPt(b),d=Math.hypot(A[0]-B[0],A[1]-B[1]);(CADJ[a]=CADJ[a]||[]).push([b,d]);(CADJ[b]=CADJ[b]||[]).push([a,d])});
export function catRoute(a,b){if(a===b)return[a];const D={[a]:0},P={},Q=new Set(Object.keys(CADJ));while(Q.size){let u=null;for(const q of Q)if(D[q]!==undefined&&(u===null||D[q]<D[u]))u=q;if(u===null||u===b)break;Q.delete(u);for(const[v,d]of CADJ[u]||[])if(D[v]===undefined||D[u]+d<D[v]){D[v]=D[u]+d;P[v]=u}}if(D[b]===undefined)return null;const r=[b];while(r[0]!==a)r.unshift(P[r[0]]);return r}
export const catNodes=()=>Object.keys(CADJ);
const ADJ={};EDGES.forEach(([a,b])=>{const d=Math.hypot(NODES[a][0]-NODES[b][0],NODES[a][1]-NODES[b][1]);(ADJ[a]=ADJ[a]||[]).push([b,d]);(ADJ[b]=ADJ[b]||[]).push([a,d])});
export function graphRoute(a,b){ // Dijkstra
 if(a===b)return[a];const D={[a]:0},P={},Q=new Set(Object.keys(NODES));
 while(Q.size){let u=null;for(const q of Q)if(D[q]!==undefined&&(u===null||D[q]<D[u]))u=q;if(u===null||u===b)break;Q.delete(u);
  for(const[v,d]of ADJ[u]||[])if(D[v]===undefined||D[u]+d<D[v]){D[v]=D[u]+d;P[v]=u}}
 if(D[b]===undefined)return null;const r=[b];while(r[0]!==a)r.unshift(P[r[0]]);return r;
}
/* personal path (kursi -> node pintu) per karyawan duduk */
export function seatExit(w,i){const p=workerPaths(w,i).out.slice(0,4);return{pts:p,entry:w[0]===6?'K':(w[2]===9.4?'D_SND':'D_ADM')}}

/* ---------- audit tabrakan jalur ---------- */
const R=.22;
const boxes=()=>[
 [ARCHIVE[0]-.45,ARCHIVE[1]-.25,ARCHIVE[0]+.45,ARCHIVE[1]+.25,'arsip'],
 ...WALLS.map(w=>[Math.min(w[0],w[2])-.125,Math.min(w[1],w[3])-.125,Math.max(w[0],w[2])+.125,Math.max(w[1],w[3])+.125,'dinding']),
 ...DESKS.map(([x,z,w],i)=>[x-w/2,z-.4,x+w/2,z+.4,'meja'+i]),
 ...SEATS.map(([x,z],i)=>[x-.25,z-.2,x+.25,z+.34,'kursi'+i]),
 ...PLANTS.map(([x,z])=>[x-.2,z-.2,x+.2,z+.2,'tanaman']),
 [0,13.7,40,14.3,'pagar'],[RACK[0]-.45,RACK[1]-.3,RACK[0]+.45,RACK[1]+.3,'rak'],
 [PRINTER[0]-.38,PRINTER[1]-.32,PRINTER[0]+.38,PRINTER[1]+.32,'printer'],[GALLON[0]-.25,GALLON[1]-.25,GALLON[0]+.25,GALLON[1]+.25,'galon'],[CART[0]-.4,CART[1]-.3,CART[0]+.4,CART[1]+.3,'troli'],
 ...BINS.map(([x,z],i)=>[x-.22,z-.22,x+.22,z+.22,'tong'+i])];
export function auditPaths(){
 const B=boxes(),bad=[];let n=0;
 const chk=(name,pts,own)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],st=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05)||1;
  for(let i=0;i<=st;i++){const x=a[0]+(b[0]-a[0])*i/st,z=a[1]+(b[1]-a[1])*i/st;
   for(const q of B){if(q[4]==='kursi'+own)continue;if(x>q[0]-R&&x<q[2]+R&&z>q[1]-R&&z<q[3]+R){bad.push(`${name}: segmen ${k} menembus ${q[4]} di (${x.toFixed(2)},${z.toFixed(2)})`);i=st;break}}}n++}};
 EDGES.forEach(([a,b])=>chk(`sisi ${a}-${b}`,[NODES[a],NODES[b]],-1));
 WORKERS.forEach((w,i)=>{const e=seatExit(w,i);chk('kursi'+i,[SEATS[w[1]],...e.pts],w[1]);const l=e.pts[e.pts.length-1],q=NODES[e.entry];if(Math.hypot(l[0]-q[0],l[1]-q[1])>.01)bad.push(`kursi${i}: ujung jalur pribadi bukan node ${e.entry}`)});
 chk('security-kursi',[SEATS[SEC.seat],NODES.SO1],SEC.seat);
 CAT_EDGES.forEach(([a,b])=>chk(`kucing ${a}-${b}`,[catPt(a),catPt(b)],-1));
 /* kucing tidak boleh di toilet, jalan raya, atau area parkir */
 const forbid=[[22.5,0,26,3.5,'toilet'],[44,19,126,29,'jalan'],[0,19,44,33.5,'parkir']];
 for(const n in CAT_NODES)for(const f of forbid)if(CAT_NODES[n][0]>f[0]&&CAT_NODES[n][0]<f[2]&&CAT_NODES[n][1]>f[1]&&CAT_NODES[n][1]<f[3])bad.push(`kucing: node ${n} di ${f[4]}`);
 CAT_EDGES.forEach(([a,b])=>{for(const f of forbid){const A=catPt(a),Bp=catPt(b);for(let i=0;i<=20;i++){const x=A[0]+(Bp[0]-A[0])*i/20,z=A[1]+(Bp[1]-A[1])*i/20;if(x>f[0]&&x<f[2]&&z>f[1]&&z<f[3]){bad.push(`kucing: sisi ${a}-${b} melewati ${f[4]}`);break}}}});
 return{segmenDiuji:n,pelanggaran:bad,ok:bad.length===0};
}
/* uji dinamis: apakah titik (x,z) menembus benda padat? (own = indeks kursi sendiri yang boleh disentuh) */
export function hitBox(x,z,own=-1,r=.12){for(const q of boxes()){if(q[4]==='kursi'+own)continue;if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return q[4]}return null}
