/* cat_behavior.js – otak kucing, INDEPENDEN dari scheduler karyawan. Murni logika (tanpa Three.js; bisa diuji di Node).
   Kucing hanya berjalan pada graf jalan kucing (layout.js: CAT_EDGES) yang sudah diaudit: tidak menembus dinding/meja,
   tidak masuk toilet, tidak ke jalan kendaraan/parkir. Perilaku: jalan, melihat sekitar, duduk, tidur, menjilat, menggaruk,
   mendekati orang yang sedang beristirahat, mengeong, dan menjauh bila ada kendaraan. Tidak punya bubble percakapan. */
import {catRoute,catPt,CAT_SPOTS,catNodes,hitBox} from './layout.js';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const SAFE=['CB1','CS1','CS2','CB1'];
export class CatBrain{
 /* h: {people():[char], vehicles():[{x,z,visible}], onMeow(), log(t), nearOB(cat,ob), enabled()} */
 constructor(h){this.h=h;this.reset()}
 reset(){const p=catPt('CB1');Object.assign(this,{x:p[0],z:p[1],ry:Math.PI/2,node:'CB1',state:'sit',t:rnd(3,6),route:null,ri:0,speed:.9,v:0,anim:'sit',meowT:0,flee:0,fleeCd:0,notice:rnd(4,9),blocked:0,apCd:20,target:null,sleepy:0,visible:true,history:[],since:0,lookY:0,seen:new Set()});this.note('sit')}
 note(a){this.anim=a;this.since=0}
 /* node graf terdekat dari titik bebas */
 nearest(x,z){let b=null,bd=1e9;for(const n of catNodes()){const q=catPt(n),d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=n}}return b}
 goTo(node,speed=.9){
  const from=this.nearest(this.x,this.z),r=catRoute(from,node);if(!r)return false;
  const pts=r.map(catPt);this.route=pts;this.ri=0;this.speed=speed;this.dest=node;this.anim=speed>1.6?'run':'walk';this.state='walk';this.blocked=0;return true}
 /* kendaraan dekat? (kucing menjauh) */
 vehicleNear(){for(const v of this.h.vehicles()){if(!v.visible)continue;if(Math.hypot(v.x-this.x,v.z-this.z)<15)return true}return false}
 nearbyPeople(r){return this.h.people().filter(c=>c.g.visible&&Math.hypot(c.g.position.x-this.x,c.g.position.z-this.z)<r)}
 choose(){
  const o=[],w=(k,v)=>o.push([k,v]);
  w('walk',26);w('sit',14);w('groom',12);w('sleep',this.sleepy>2?30:11);w('scratch',6);w('look',10);w('approach',this.apCd<=0&&this.restingPerson()?20:0);
  let r=Math.random()*o.reduce((s,x)=>s+x[1],0),k='walk';for(const [n,v] of o){if((r-=v)<=0){k=n;break}}
  this.start(k)}
 restingPerson(){return this.h.people().find(c=>c.g.visible&&c.atDest&&['eat','drink','rest','smoke','talk','doc'].includes(c.pose)&&c.pose!=='doc'&&c.g.position.x>16&&c.g.position.x<26&&c.g.position.z<10)||null}
 start(k){
  this.state=k;
  switch(k){
   case'walk':{const n=pick(CAT_SPOTS.roam.filter(x=>x!==this.dest));if(!this.goTo(n,rnd(.7,1.05)))this.start('sit');this.stateT=0;return}
   case'sit':this.t=rnd(5,12);this.note('sit');break;
   case'look':this.t=rnd(3,6);this.note('look');break;
   case'groom':{const n=pick(CAT_SPOTS.groom);if(this.dist(n)>.8){this.then='groom';if(!this.goTo(n,.8))this.t=rnd(5,9);else return}this.t=rnd(6,11);this.note('groom');break}
   case'scratch':this.t=rnd(3,5);this.note('scratch');break;
   case'sleep':{const n=pick(CAT_SPOTS.sleep);if(this.dist(n)>.8){this.then='sleep';if(this.goTo(n,.7))return}this.t=rnd(28,50);this.note('sleep');this.sleepy=0;break}
   case'approach':{const p=this.restingPerson();if(!p){this.start('sit');return}this.person=p;const n=this.nearest(p.g.position.x,p.g.position.z);this.then='approach';this.target={x:p.g.position.x,z:p.g.position.z};if(!this.goTo(n,.95)){this.start('sit');return}this.h.log&&0;this.state='walk';this.approaching=true;return}
  }
  this.history.unshift(k);if(this.history.length>12)this.history.pop()
 }
 dist(n){const p=catPt(n);return Math.hypot(p[0]-this.x,p[1]-this.z)}
 meow(){this.meowT=1.1;this.h.onMeow&&this.h.onMeow(this)}
 update(dt){
  if(!this.h.enabled()){this.visible=false;return}this.visible=true;
  this.since+=dt;this.fleeCd-=dt;this.apCd-=dt;this.meowT=Math.max(0,this.meowT-dt);this.sleepy+=dt/60;
  // kendaraan -> menjauh (prioritas tertinggi)
  if(this.fleeCd<=0&&this.vehicleNear()&&this.anim!=='run'){this.fleeCd=14;this.approaching=false;this.person=null;const n=pick(SAFE);if(this.goTo(n,2.1))this.history.unshift('flee')}
  // menoleh: orang/OB di sekitar memperhatikan kucing
  if((this.notice-=dt)<=0){this.notice=rnd(5,10);this.h.noticed&&this.h.noticed(this,this.nearbyPeople(4.2))}
  if(this.state==='walk'&&this.route){
   const p=this.route[this.ri];if(!p){this.arrive();return}
   const dx=p[0]-this.x,dz=p[1]-this.z,d=Math.hypot(dx,dz);
   if(d<.06){this.ri++;if(this.ri>=this.route.length)this.arrive();return}
   // beri jalan kepada orang di depan (tidak menembus karakter)
   let blk=false;const fx=dx/d,fz=dz/d;for(const c of this.h.people()){if(!c.g.visible||(this.approaching&&c===this.person))continue;const ox=c.g.position.x-this.x,oz=c.g.position.z-this.z,od=Math.hypot(ox,oz);if(od<.75&&(ox*fx+oz*fz)/Math.max(od,.01)>.35){blk=true;break}}
   if(blk){this.v*=.7;this.blocked+=dt;if(this.blocked>3.5){this.route=null;this.start('sit')}return}
   this.blocked=0;const tv=this.speed*(d<.5?.55:1);this.v+=(tv-this.v)*Math.min(1,dt*5);const st=Math.min(d,this.v*dt);this.x+=fx*st;this.z+=fz*st;
   const a=Math.atan2(dx,dz);let e=((a-this.ry+Math.PI*3)%(Math.PI*2))-Math.PI;this.ry+=e*Math.min(1,dt*8);return}
  // diam
  this.v*=.85;
  if(this.state==='approach_final'){this.t-=dt;if(this.t<=0)this.start('sit');return}
  if((this.t-=dt)<=0){if(this.anim==='sleep'&&Math.random()<.5){this.meow()}this.choose()}
  else if(this.anim==='sit'&&Math.random()<dt*.04)this.meow();
 }
 arrive(){
  this.route=null;this.v=0;const n=this.dest;if(n){const p=catPt(n);this.x=p[0];this.z=p[1];this.node=n}
  if(this.approaching&&this.target){ // langkah akhir: mendekat <=0.9 m dari orang bila ruang bebas
   const tx=this.target.x-this.x,tz=this.target.z-this.z,d=Math.hypot(tx,tz);this.ry=Math.atan2(tx,tz);
   if(d>1.1){const k=(d-.95)/d,nx=this.x+tx*k,nz=this.z+tz*k;if(!hitBox(nx,nz,-1,.3)){this.x=nx;this.z=nz}}
   this.approaching=false;this.apCd=rnd(70,130);this.state='approach_final';this.t=rnd(6,11);this.note('approach');this.meow();return}
  if(this.then==='sleep'){this.then=null;this.state='sleep';this.t=rnd(28,50);this.sleepy=0;this.note('sleep');return}
  if(this.then==='groom'){this.then=null;this.state='groom';this.t=rnd(6,11);this.note('groom');return}
  this.state='sit';this.t=rnd(3,8);this.note(Math.random()<.5?'look':'sit')}
 label(){return this.anim}
}
