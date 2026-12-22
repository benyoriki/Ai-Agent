/* models.js – model 3D V9: karakter manusia yang lebih detail, alat OB, kucing, perabot OB (galon, tempat sampah, troli, rambu lantai licin),
   tempat tidur kucing, pohon, efek hujan/bocor. Semua dibangun dari kotak sederhana (gaya miniature architectural) dan berbagi cache material/geometri
   dari script.js agar ringan di HP. Helper E = {M,box,S}. Tidak mengubah denah. */
import * as THREE from 'three';
import {GALLON,CART,BINS} from './layout.js';
import {CAT} from './ob_roster.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
const SK=[0xf1c9a5,0xd9a47c,0xb98059,0x8d5a3b],HR=[0x1a1a1a,0x2b1b12,0x3b2a20,0x111111];
const SHIRT=[0x1e5fbf,0xe0e8f5,0x3aa0c8,0x2a3a5c,0xd9d9d9,0x4a7bd0,0x8fb4e8,0x1c2a45,0x5cb8a5,0x7a8fb5,0xeeeeee,0x3d6fb3];
const FEM=[0xe0568f,0xf0a1c0,0x9b5de5,0xff8fab,0x5cb8a5];
const DIVC={snd:0x3de0ff,admin:0x7aa7ff,kasir:0xffd166,security:0x5df0a0,ob:0xffb86b,tamu:0xe8742a};

/* ---------- manusia (struktur sama dengan V8: g, T, hd, limbs, arms, paper/cup/cig) ---------- */
export function mkChar(E,i,fem,shirt,o={}){
 const {M,box}=E,S=E.S,g=new THREE.Group(),sh=M(shirt??(fem?FEM[i%5]:SHIRT[i%SHIRT.length])),sk=M(SK[i%4],{roughness:.6}),pa=M(o.pants??(i%3?0x22304a:0x3a3a44)),hair=M(HR[i%4],{roughness:.9}),shoe=M(0x15151b,{roughness:.5}),P=(w,h,d,m,x,y,z,p)=>box(w,h,d,x,y,z,m,p);
 const leg=s=>{const t=new THREE.Group();t.position.set(s*.1,.92,0);P(.15,.44,.17,pa,0,-.22,0,t);const k=new THREE.Group();k.position.y=-.44;P(.13,.4,.15,pa,0,-.2,0,k);P(.15,.08,.27,shoe,0,-.43,.05,k);P(.155,.03,.28,M(0xe8e8ec),0,-.465,.05,k);t.add(k);t.k=k;g.add(t);return t};
 const T=new THREE.Group();T.position.y=.95;g.add(T);
 P(.38,.52,.22,sh,0,.2,0,T);P(.39,.05,.23,M(0x222222),0,-.03,0,T);P(.05,.05,.01,M(0xc9b25a,{metalness:.7}),0,-.03,.12,T);
 if(fem)P(.43,.24,.28,M(o.skirt??0x2b2f5e),0,-.12,0,T);
 P(.1,.06,.1,sk,0,.5,0,T); // leher
 if(!o.noCollar){P(.2,.03,.12,M(0xffffff),0,.52,.04,T)} // kerah
 if(o.badge!==false){P(.03,.07,.01,M(o.badgeC??DIVC[o.div]??0x3de0ff,{emissive:o.badgeC??DIVC[o.div]??0x3de0ff,emissiveIntensity:.35}),.1,.3,.115,T);P(.008,.2,.006,M(0x1b2a55),.1,.42,.114,T)}
 if(o.tie)P(.05,.22,.01,M(o.tie),0,.3,.115,T);
 const arm=s=>{const u=new THREE.Group();u.position.set(s*.26,.45,0);P(.11,.28,.13,sh,0,-.14,0,u);const e=new THREE.Group();e.position.y=-.28;P(.1,.26,.12,o.longSleeve?sh:sk,0,-.13,0,e);P(.09,.09,.09,sk,0,-.29,0,e);u.add(e);u.e=e;T.add(u);return u};
 const hd=new THREE.Group();hd.position.y=.6;T.add(hd);
 P(.22,.24,.22,sk,0,.1,0,hd);P(.03,.06,.03,sk,-.125,.1,0,hd);P(.03,.06,.03,sk,.125,.1,0,hd);
 // rambut: beberapa gaya
 const style=o.cap?'cap':fem?(i%2?'long':'bun'):(i%3===0?'side':i%3===1?'short':'crop');
 if(style==='cap'){P(.25,.09,.25,M(o.cap),0,.22,-.005,hd);P(.2,.025,.14,M(o.cap),0,.19,.16,hd);P(.24,.17,.05,hair,0,.1,-.11,hd)}
 else{P(.24,.1,.24,hair,0,.22,-.01,hd);P(.24,.2,.06,hair,0,.1,-.1,hd);
  if(style==='long'||style==='bun'){P(.26,.36,.07,hair,0,.0,-.13,hd);P(.05,.26,.2,hair,-.135,.06,-.02,hd);P(.05,.26,.2,hair,.135,.06,-.02,hd);if(style==='bun')P(.12,.12,.12,hair,0,.3,-.07,hd)}
  else if(style==='side')P(.25,.05,.1,hair,0,.255,.07,hd);}
 [-.055,.055].forEach(x=>{P(.035,.035,.02,M(0xffffff),x,.125,.113,hd);P(.02,.025,.02,M(0x111111),x,.125,.121,hd);P(.05,.012,.02,hair,x,.16,.115,hd)});
 P(.03,.025,.02,M(0xd49a86),0,.07,.115,hd);P(.06,.012,.01,M(0x9a4a4a),0,.035,.113,hd);
 if(o.glasses)[-.055,.055].forEach(x=>P(.06,.045,.01,M(0x222222,{transparent:true,opacity:.7}),x,.125,.125,hd));
 const A=[arm(-1),arm(1)],a1=A[1];
 const paper=P(.2,.01,.26,M(0xffffff),0,-.3,.12,a1.e),cup=P(.07,.1,.07,M(0xf4f4f4),0,-.3,.06,a1.e),cig=P(.015,.015,.09,M(0xf2f2f2),0,-.3,.1,a1.e);
 const tip=P(.017,.017,.02,M(0xff5a2a,{emissive:0xff3a10,emissiveIntensity:1.5}),0,0,.055,cig);paper.visible=cup.visible=cig.visible=false;
 g.scale.setScalar(1.2);S.add(g);
 return{g,T,hd,limbs:[leg(-1),leg(1)],arms:A,paper,cup,cig,sit:0,wa:0,v:0,ph:rnd(0,6),ph0:rnd(0,6),pose:'',pk:0,micro:'type',mt:rnd(3,8)};
}
export const charOpts=r=>r.div==='ob'?{div:'ob',cap:r.cap,pants:0x2d3a4a,badge:false,noCollar:true}:r.div==='security'?{div:'security',cap:r.id==='SEC-01'?undefined:0x1a2b45,tie:0x222222,pants:0x1a2233,longSleeve:false}:{div:r.div,tie:!r.fem&&r.div!=='security'?[0x9b1c2e,0x1e3a8a,0x2d6a4f][r.id.length%3]:undefined,glasses:/-0[24]$/.test(r.id)};
export function mkVisitor(E,i,truck){return mkChar(E,20+i,false,truck?0xe8742a:0x9a6bd6,{div:'tamu',cap:i%2?0xe8742a:undefined,badge:false,noCollar:true,pants:0x3a3d46})}

/* ---------- alat OB (menempel pada tangan kanan / badan) ---------- */
export function attachTools(E,c){
 const {M,box}=E,e=c.arms[1].e,T=c.T,mk=()=>{const t=new THREE.Group();t.position.set(0,-.3,.04);t.visible=false;e.add(t);return t};
 const broom=mk();box(.03,1.2,.03,0,-.5,0,M(0x8a5a2b),broom);box(.3,.05,.07,0,-1.1,0,M(0xcfae6a),broom);box(.26,.1,.05,0,-1.17,0,M(0xe8c878,{roughness:.95}),broom);
 const mop=mk();box(.03,1.2,.03,0,-.5,0,M(0xb8bcc6,{metalness:.5}),mop);box(.22,.04,.1,0,-1.1,0,M(0x666666),mop);box(.2,.1,.09,0,-1.16,0,M(0xf2f2ee,{roughness:1}),mop);box(.04,.14,.04,0,-1.2,0,M(0xe6e6e0,{roughness:1}),mop);
 const cloth=mk();cloth.position.set(0,-.33,.04);box(.13,.02,.1,0,0,.03,M(0x7fd0ff),cloth);box(.03,.1,.03,0,.05,0,M(0x2f7bff),cloth);
 const bin=new THREE.Group();bin.position.set(0,.05,.36);bin.visible=false;T.add(bin);box(.34,.36,.28,0,0,0,M(0x2f6f4a),bin);box(.36,.04,.3,0,.2,0,M(0x234f36),bin);box(.28,.06,.22,0,.22,0,M(0x1a1a1f),bin);
 const gal=new THREE.Group();gal.position.set(0,.1,.3);gal.visible=false;T.add(gal);box(.26,.34,.26,0,0,0,M(0x7fc4ff,{transparent:true,opacity:.85,roughness:.15}),gal);box(.1,.08,.1,0,.2,0,M(0x2f7bff),gal);box(.12,.03,.12,0,.25,0,M(0x2f7bff),gal);
 const can=mk();can.position.set(0,-.3,.1);box(.16,.14,.12,0,0,.04,M(0x2f9e6a),can);box(.22,.03,.03,.1,.04,.04,M(0x2f9e6a),can);box(.04,.04,.04,0,.1,.04,M(0x1e7a50),can);
 c.tm={broom,mop,cloth,bin,gal,can};
 return c.tm;
}
export function toolPose(c){ // visibilitas alat sesuai tugas
 const tm=c.tm;if(!tm)return;const t=c.tool,p=c.pose;
 tm.broom.visible=t==='broom';tm.mop.visible=t==='mop';tm.cloth.visible=t==='cloth';
 tm.bin.visible=t==='bin'||p==='liftbin';tm.gal.visible=t==='gallon';tm.can.visible=t==='can';
}

/* ---------- kucing ---------- */
export function mkCat(E){
 const {M,box,S}=E,g=new THREE.Group(),fur=M(CAT.fur,{roughness:.95}),fur2=M(CAT.fur2,{roughness:.95}),dark=M(0xa5651f,{roughness:.95}),P=(w,h,d,m,x,y,z,p)=>box(w,h,d,x,y,z,m,p||g);
 const B=new THREE.Group();B.position.set(0,.22,0);g.add(B);
 P(.17,.17,.38,fur,0,0,0,B);P(.15,.1,.3,fur2,0,-.06,.02,B);P(.12,.17,.1,fur,0,.0,.17,B);P(.12,.15,.1,fur,0,-.01,-.17,B);
 [-.12,0,.12].forEach(z=>P(.175,.02,.04,dark,0,.09,z,B));
 const H=new THREE.Group();H.position.set(0,.1,.23);B.add(H);
 P(.15,.13,.13,fur,0,0,0,H);P(.08,.06,.05,fur2,0,-.03,.08,H);P(.03,.02,.015,M(0xe88a98),0,-.005,.108,H);P(.075,.012,.01,M(0x7a4a2a),0,-.05,.105,H);
 const eyes=[-.04,.04].map(x=>{const e=P(.03,.03,.01,M(0x8fd04a,{emissive:0x3a6a10,emissiveIntensity:.4}),x,.02,.066,H);P(.01,.026,.012,M(0x111111),x,.02,.07,H);return e});
 const jaw=P(.06,.02,.05,M(0xd96a7a),0,-.07,.07,H);jaw.visible=false;
 const ears=[-.05,.05].map(x=>{const q=new THREE.Group();q.position.set(x,.075,-.01);H.add(q);P(.045,.07,.025,fur,0,.03,0,q);P(.025,.045,.012,M(0xe8a0aa),0,.03,.012,q);return q});
 const legs=[[-.06,.12],[.06,.12],[-.06,-.12],[.06,-.12]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x,.2,z);g.add(l);P(.05,.17,.05,fur,0,-.085,0,l);P(.055,.04,.07,fur2,0,-.18,.01,l);return l});
 const tail=[],tp=new THREE.Group();tp.position.set(0,.08,-.2);B.add(tp);let par=tp;for(let i=0;i<4;i++){const s=new THREE.Group();s.position.set(0,0,i?-.1:0);par.add(s);P(.04,.04,.12,i%2?dark:fur,0,0,-.05,s);tail.push(s);par=s}
 g.scale.setScalar(1.15);S.add(g);
 return{g,B,H,ears,legs,tail,eyes,jaw,p:{y:.0,pitch:0,hp:0,hy:0,tl:0,ph:0,curl:0},ph:0,flick:[rnd(2,5),0]};
}
const lerp=(a,b,k)=>a+(b-a)*k;
export function poseCat(m,b,t,dt){
 const g=m.g,p=m.p,a=b.anim,k=Math.min(1,dt*6),moving=b.v>.08;
 g.visible=b.visible;if(!b.visible)return;g.position.set(b.x,0,b.z);g.rotation.y=b.ry;
 m.ph+=dt*b.v*(b.v>1.5?7.5:6.5);const s=Math.sin(m.ph),c=Math.cos(m.ph);
 let y=0,pitch=0,hp=0,hy=0,tl=.2,curl=0,sit=0,eyeC=0;
 let L=[0,0,0,0];
 if(moving||a==='walk'||a==='run'){L=[s*.7,-s*.7,-s*.7,s*.7];y=Math.abs(c)*.012;hp=Math.sin(m.ph*2)*.04;hy=0;tl=.45+Math.sin(t*2)*.1}
 switch(a){
  case'sit':case'look':case'approach':case'meow':sit=1;hy=a==='look'?Math.sin(t*.8)*.6:0;hp=a==='look'?Math.sin(t*.5)*.1:0;tl=Math.sin(t*1.8)*.3;if(a==='approach')tl=-.9+Math.sin(t*3)*.15;break;
  case'groom':sit=1;hp=.55+Math.sin(t*5)*.18;tl=.1;L=[0,0,0,0];m.lick=true;break;
  case'scratch':sit=1;hp=.1;tl=.1;break;
  case'sleep':curl=1;eyeC=1;tl=0;break;}
 if(sit){pitch=-.62;y=-.0;L=[-.1,-.1,-1.2,-1.2]}
 if(a==='scratch'){L[2]=-1.2+Math.sin(t*22)*.5;pitch=-.55;hp=.35}
 if(a==='groom'){L[0]=-1.1+Math.sin(t*4.2)*.2;L[1]=0}
 if(curl){pitch=0;y=-.1;L=[1.3,1.3,-1.3,-1.3]}
 p.pitch=lerp(p.pitch,pitch,k);p.y=lerp(p.y,y,k);p.hp=lerp(p.hp,hp,k);p.hy=lerp(p.hy,hy,k);p.tl=lerp(p.tl,tl,k);p.curl=lerp(p.curl,curl,k);p.sit=lerp(p.sit||0,sit,k);
 m.B.rotation.x=p.pitch;m.B.position.y=.22+p.y-p.sit*.07-p.curl*.03;m.B.scale.set(1+p.curl*.08,1-p.curl*.18,1-p.curl*.25);
 m.H.rotation.set(p.hp-p.pitch*.6+p.curl*.7,p.hy+p.curl*.9,p.curl*.5);
 m.legs.forEach((l,i)=>{l.rotation.x=lerp(l.rotation.x,L[i],Math.min(1,dt*9));l.visible=!(curl>.5&&i<2&&false)});
 m.legs.forEach((l,i)=>{l.position.y=.2-(i>1&&sit?.06:0)-(curl?.08:0)});
 // ekor: mengibas
 m.tail.forEach((q,i)=>{q.rotation.y=Math.sin(t*(a==='sit'||a==='approach'?3:1.6)-i*.7)*.22*(i+1)*(curl?.3:1);q.rotation.x=(i===0?p.tl*(a==='approach'?1:.6):.05)+(curl?(i===0?0:.25):0)});
 // telinga bergerak
 if((m.flick[0]-=dt)<=0){m.flick[0]=rnd(2,6);m.flick[1]=.35}
 m.flick[1]=Math.max(0,m.flick[1]-dt);const f=m.flick[1]>0?Math.sin(m.flick[1]*20)*.35:0;m.ears[0].rotation.z=f+(curl?.4:0);m.ears[1].rotation.z=-f*.6-(curl?.4:0);
 m.eyes.forEach(e=>e.scale.y=eyeC?.12:1);m.jaw.visible=b.meowT>0&&Math.sin(t*14)>-.3;
}

/* ---------- perabot & benda OB / kucing (posisi dari layout.js) ---------- */
export function buildOBProps(E){
 const {M,box,S}=E,out={};
 // dispenser galon
 const dg=new THREE.Group();dg.position.set(GALLON[0],0,GALLON[1]);S.add(dg);
 box(.4,1.0,.38,0,.5,0,M(0xe9edf4,{roughness:.5}),dg);box(.36,.04,.34,0,1.02,0,M(0xbfc7d6),dg);box(.08,.08,.06,.1,.75,.2,M(0x2f7bff),dg);box(.08,.08,.06,-.1,.75,.2,M(0xff5a4a),dg);box(.3,.03,.12,0,.55,.2,M(0x666a73),dg);
 const gl=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.36,12),new THREE.MeshStandardMaterial({color:0x7fc4ff,transparent:true,opacity:.8,roughness:.1}));gl.position.y=1.24;dg.add(gl);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.07,10),M(0x2f7bff));cap.position.y=1.45;dg.add(cap);
 out.gallon=gl;out.gallonGroup=dg;
 // 2 tempat sampah dengan indikator isi
 out.bins=BINS.map(([x,z])=>{const bg=new THREE.Group();bg.position.set(x,0,z);S.add(bg);box(.34,.55,.34,0,.28,0,M(0x2f6f4a),bg);box(.37,.04,.37,0,.57,0,M(0x234f36),bg);const f=box(.28,.4,.28,0,.3,0,M(0x6b6258,{roughness:1}),bg);f.visible=true;return{g:bg,fill:f}});
 // troli kebersihan
 const cg=new THREE.Group();cg.position.set(CART[0],0,CART[1]);S.add(cg);
 box(.8,.06,.55,0,.3,0,M(0x8a8f99,{metalness:.6}),cg);box(.8,.04,.55,0,.75,0,M(0x8a8f99,{metalness:.6}),cg);[[-.37,-.25],[.37,-.25],[-.37,.25],[.37,.25]].forEach(([x,z])=>box(.04,.85,.04,x,.43,z,M(0x6c717b,{metalness:.6}),cg));
 box(.3,.38,.3,-.2,.52,0,M(0x3a7bd5),cg);box(.22,.2,.22,.22,.88,0,M(0xe8c878),cg);box(.3,.3,.3,.2,.5,0,M(0x2f6f4a),cg);box(.04,.05,.6,-.4,1.0,0,M(0x6c717b),cg);
 [[-.35,-.25],[.35,-.25],[-.35,.25],[.35,.25]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.04,8),M(0x111111));w.rotation.x=Math.PI/2;w.position.set(x,.07,z);cg.add(w)});
 out.cart=cg;
 // stok galon cadangan di dekat troli
 out.spare=[0,1,2].map(i=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.32,10),new THREE.MeshStandardMaterial({color:0x7fc4ff,transparent:true,opacity:.85,roughness:.15}));s.position.set(CART[0]-.1+i*.26,.16,CART[1]-.9);S.add(s);return s});
 // rambu lantai licin
 const ws=new THREE.Group();ws.visible=false;S.add(ws);[-1,1].forEach(s=>{const p=box(.4,.55,.03,0,.28,s*.1,M(0xf2c230),ws);p.rotation.x=s*.28});box(.14,.12,.01,0,.4,.16,M(0x222222),ws);out.sign=ws;
 // tempat tidur & mangkuk kucing
 out.beds=[[17.3,8.1],[38.6,12.3],[21.8,2.6]].map(([x,z])=>{const b=new THREE.Group();b.position.set(x,0,z);S.add(b);box(.62,.09,.5,0,.05,0,M(0xc2566a,{roughness:1}),b);box(.5,.06,.38,0,.11,0,M(0xf0b8c4,{roughness:1}),b);return b});
 box(.2,.05,.2,17.0,.03,7.5,M(0xcccccc,{metalness:.4}));box(.14,.02,.14,17.0,.06,7.5,M(0xf0e6d0));
 // genangan bocor + tetes (hidden sampai kejadian)
 const pm=new THREE.Mesh(new THREE.CircleGeometry(.9,18).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x4a90c8,transparent:true,opacity:.55,roughness:.05,metalness:.3}));pm.position.set(23,.13,7.2);pm.visible=false;S.add(pm);out.puddle=pm;
 const dr=new THREE.Mesh(new THREE.SphereGeometry(.04,6,6),M(0x7fb8ff));dr.visible=false;S.add(dr);out.drip=dr;
 return out;
}
export function updateOBProps(P,crew,t,leak){
 if(!P)return;
 P.bins.forEach((b,i)=>{const f=Math.max(.05,crew.bins[i]);b.fill.scale.y=f;b.fill.position.y=.1+.4*f/2;b.fill.visible=crew.bins[i]>.08});
 P.gallon.scale.y=Math.max(.05,crew.gallon);P.gallon.position.y=1.06+.18*Math.max(.05,crew.gallon);P.gallon.visible=crew.gallon>.02;
 P.spare.forEach((s,i)=>s.visible=i<crew.spare);
 P.puddle.visible=!!leak;P.drip.visible=!!leak;if(leak){P.drip.position.set(23,3.2-((t*1.4)%1)*3.05,7.2);}
}

/* ---------- pohon lebih natural (beberapa gumpalan) & rumput ---------- */
export function buildTree(E,x,z,s){
 const {M,box,S}=E,g=new THREE.Group();g.position.set(x,0,z);S.add(g);
 box(.26*s,1.9*s,.26*s,0,.95*s,0,M(0x6b4a2f),g);box(.14*s,.7*s,.14*s,.28*s,1.5*s,.05*s,M(0x6b4a2f),g).rotation.z=-.6;
 [[0,2.9,0,1.5,0x2a7a3a],[.9,2.5,.2,1.05,0x2f8a42],[-.8,2.6,-.3,1.1,0x24703a],[.1,3.5,.1,.9,0x35934a]].forEach(([dx,dy,dz,r,c])=>{const f=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,1),M(c,{flatShading:true}));f.position.set(dx*s,dy*s,dz*s);f.castShadow=true;g.add(f)});
 return g;
}
/* hujan: titik jatuh (hemat), ditampilkan hanya saat kejadian hujan */
export function buildRain(S){
 const n=420,p=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(-5,100),y=rnd(0,14),z=rnd(-8,36);p.set([x,y,z,x-.08,y-.6,z],i*6)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xbfd8ff,transparent:true,opacity:.5}));m.visible=false;m.frustumCulled=false;S.add(m);
 return{m,tick(dt){if(!m.visible)return;const a=geo.attributes.position.array;for(let i=0;i<n;i++){const o=i*6;let y=a[o+1]-dt*14;if(y<0){y+=14;}a[o+1]=y;a[o+4]=y-.6}geo.attributes.position.needsUpdate=true}};
}
