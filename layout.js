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
 ...sz(GX,14,19.2,[],1.8),...sz(GX,28.8,34,[],1.8),...sx(18.9,50,110,[],1.1)];
export const DESKS=[[5,1.6,1.5],[7,1.6,1.5],[9,1.6,1.5],[11.5,1.6,1.5],[14.5,1.6,1.5],[30.5,1.6,1.5],[34,1.6,1.5],[37.5,1.6,1.5],[43.5,13.9,1.4]];
export const SEATS=[[5,2.7],[7,2.7],[9,2.7],[11.5,2.7],[14.5,2.7],[30.5,2.7],[34,2.7],[37.5,2.7],[43.5,15]];
export const PLANTS=[[4.6,9.3],[15.4,9.3],[17,9.3],[28.7,.7],[39.4,9.3]];
export const HUBS=[[21.5,6],[22.5,8.2],[23.8,6],[23,4.8],[24.5,7.5],[21.6,8.6],[22,6.5],[23.9,8.7]];
export const WORKERS=[[1,0,9.4],[1,1,9.4],[1,2,9.4],[2,3,15.35],[2,4,15.35],[6,5,29.4],[6,6,29.4],[6,7,29.4]]; // [ruang, kursi, x pintu sekat/pintu kasir]
export const SEC={room:7,seat:8,out:[[44.1,15],[44.1,18.7]],back:[[44.1,15],[43.5,15]]};
export const PATROLS=[
 {room:6,home:[31,7],pts:[[29.5,6.5],[38.5,6.5],[34,8.5],[29.5,8.5]]},
 {room:7,home:[40.2,14],pts:[[40.2,18.7],[47,18.7],[47,11.6],[40.2,11.6]]},
 {room:7,home:[31,11.8],pts:[[39,11.8],[39,16],[31,16],[31,11.8]]}];
export const DOORZ=11.6,ROWZ=5.4;
export const side=(sx,roomR)=>sx+.8<roomR-.7?sx+.8:sx-.8;
export function workerPaths(w,i){
 const [room,si,dx]=w,[sx0,sz0]=SEATS[si],sd=side(sx0,ROOMS[room].b[2]),h=HUBS[i%HUBS.length];
 const out=room===6?[[sd,sz0],[sd,ROWZ],[dx,ROWZ],[dx,9],[27,9],[24.8,8.9],h]:[[sd,sz0],[sd,ROWZ],[dx,ROWZ],[dx,8.5],[20,8.5],[21.5,8.2],h];
 const back=[...out].reverse().slice(1).concat([[sx0,sz0]]);
 return{out,back,hub:h};
}

/* ---------- audit tabrakan jalur (jalan di node: lihat README) ---------- */
const R=.22;
const boxes=()=>[
 ...WALLS.map(w=>[Math.min(w[0],w[2])-.125,Math.min(w[1],w[3])-.125,Math.max(w[0],w[2])+.125,Math.max(w[1],w[3])+.125,'dinding']),
 ...DESKS.map(([x,z,w],i)=>[x-w/2,z-.4,x+w/2,z+.4,'meja'+i]),
 ...SEATS.map(([x,z],i)=>[x-.25,z-.2,x+.25,z+.34,'kursi'+i]),
 ...PLANTS.map(([x,z])=>[x-.2,z-.2,x+.2,z+.2,'tanaman'])];
export function auditPaths(){
 const B=boxes(),bad=[];let n=0;
 const chk=(name,pts,own)=>{for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],st=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05)||1;
  for(let i=0;i<=st;i++){const x=a[0]+(b[0]-a[0])*i/st,z=a[1]+(b[1]-a[1])*i/st;
   for(const q of B){if(q[4]==='kursi'+own)continue;if(x>q[0]-R&&x<q[2]+R&&z>q[1]-R&&z<q[3]+R){bad.push(`${name}: segmen ${k} menembus ${q[4]} di (${x.toFixed(2)},${z.toFixed(2)})`);i=st;break}}}n++}};
 WORKERS.forEach((w,i)=>{const p=workerPaths(w,i);chk('pekerja'+i,[SEATS[w[1]],...p.out,...p.back],w[1])});
 {const s=SEATS[SEC.seat];chk('security-meja',[s,...SEC.out,...SEC.back],SEC.seat)}
 PATROLS.forEach((p,i)=>chk('patroli'+i,[p.home,...p.pts,p.pts[0]],-1));
 return{segmenDiuji:n,pelanggaran:bad,ok:bad.length===0};
}
