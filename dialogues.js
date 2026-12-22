/* dialogues.js – mesin percakapan V8.
   - Adegan utuh (tanya-jawab selalu nyambung; V7 memilih kalimat tanya/jawab/penutup secara acak terpisah sehingga bisa tidak nyambung).
   - Sapaan natural (Pak/Mas/Mbak/Bu), salam sesuai jam, jendela waktu per adegan, bobot, riwayat anti-pengulangan.
   - Database lama (dlg_*.js) tetap dipakai: tiap varian diubah jadi adegan utuh dan dilunakkan bahasanya. */
import snd from './dlg_snd.js';import admin from './dlg_admin.js';import kasir from './dlg_kasir.js';import security from './dlg_security.js';
import {TERAS,MUSOLA,LEAVE,BACK,CROSS} from './dialogues_common.js';
import SC from './dlg_scenes.js';import EV from './dlg_events.js';import VIS from './dlg_visit.js';
import EV9 from './event_dialogues.js';import OBD from './dlg_ob.js';import TRF from './dlg_traffic.js';

const pick=a=>a[Math.floor(Math.random()*a.length)];
function parseScene(s,old=false){
 const L=s.trim().split('\n'),h=L.shift().trim(),w=/\*([\d.]+)/.exec(h),win=/@(\d+)-(\d+)/.exec(h),tag=h.replace(/[@*]\S+/g,'').trim();
 const lines=L.map(x=>/^([A-HS]): (.+)$/.exec(x.trim())).filter(Boolean).map(m=>({r:m[1],t:m[2]}));
 return{tag,win:win?[+win[1]*60,+win[2]*60]:null,w:w?+w[1]:1,lines,roles:[...new Set(lines.map(l=>l.r))],old};
}
const fromOld=a=>{const o=[];for(const s of a){const p=s.split('|'),q=p[1].split('~'),r=p[2].split('~'),c=p[3].split('~');
 for(let k=0;k<Math.min(q.length,r.length,c.length);k++)o.push({tag:p[0]+'#'+k,win:null,w:.45,old:true,roles:['A','B'],lines:[{r:'A',t:q[k]},{r:'B',t:r[k]},{r:'A',t:c[k]}]})}return o};
export const DB={snd:fromOld(snd),admin:fromOld(admin),kasir:fromOld(kasir),security:fromOld(security),teras:fromOld(TERAS),musola:fromOld(MUSOLA)};
for(const k in CROSS)DB['x:'+k]=fromOld(CROSS[k]);
for(const src of [SC,EV,VIS,EV9,OBD,TRF])for(const k in src){(DB[k]=DB[k]||[]).push(...src[k].map(s=>parseScene(s)))}
export const MIN={snd:20,admin:20,kasir:25,security:15,'ob':8,'cat:emp':3};
export function validateDB(){
 const err=[];for(const k in MIN)if(DB[k].length<MIN[k])err.push(`${k}: ${DB[k].length} adegan (min ${MIN[k]})`);
 for(const k in DB)DB[k].forEach(t=>{if(!t.lines.length)err.push(`${k}/${t.tag}: kosong`);t.lines.forEach(l=>{if(/[{}]/.test(l.t.replace(/\{[ABCDEGHS]\}|\{n\}|\{salam\}|\{[^{}|]+\|[^{}]+\}/g,'')))err.push(`${k}/${t.tag}: tanda {} tidak dikenal`)})});
 return{ok:!err.length,err,counts:Object.fromEntries(Object.keys(DB).map(k=>[k,DB[k].length]))};
}
/* ---------- bahasa lisan ---------- */
const CAS=[[/\bSudah\b/g,'Udah'],[/\bsudah\b/g,'udah'],[/\bTidak\b/g,'Nggak'],[/\btidak\b/g,'nggak'],[/\bSebentar\b/g,'Bentar'],[/\bsebentar\b/g,'bentar'],[/\bTerima kasih\b/g,'Makasih'],[/\bterima kasih\b/g,'makasih'],[/^Baik,/,'Oke,'],[/\bbelum\b/g,'belum']];
const casual=t=>CAS.reduce((s,[a,b])=>s.replace(a,b),t);
export const salam=m=>m<660?'pagi':m<900?'siang':m<1080?'sore':'malam';
const call=o=>(o&&(o.call||o.nick))||'';
function expand(t,sp,parts,mins,old){
 let partner=null;for(const k in parts)if(parts[k]!==sp){partner=parts[k];break}
 let s=t.replace(/\{([A-HS])\}/g,(_,r)=>call(parts[r])).replace(/\{n\}/g,call(partner)).replace(/\{salam\}/g,salam(mins)).replace(/\{([^{}|]+(?:\|[^{}]+)+)\}/g,(_,x)=>pick(x.split('|')));
 if(old&&Math.random()<.7)s=casual(s);return s;
}
export const leaveLine=k=>pick(LEAVE[k]||['Permisi sebentar.']),backLine=k=>pick(BACK[k]||['Lanjut kerja.']);
const REPLY=['Silakan, saya lanjutkan dulu.','Oke, silakan.','Siap, hati-hati ya.','Iya, nanti saya susul.'];
export const replyLine=()=>pick(REPLY);
export class Dialogue{
 constructor(){this.topics={};this.lines=[]}
 has(pool){return !!DB[pool]&&DB[pool].length>0}
 /* parts = {A:char,B:char,...}; mins = menit sejak 00:00 (jam simulasi). Mengembalikan {pool,tag,steps} atau null. */
 compose(pool,parts,mins=600){
  const db=DB[pool];if(!db||!db.length)return null;
  const have=Object.keys(parts).filter(k=>parts[k]),rec=this.topics[pool]=this.topics[pool]||[];
  let ok=db.filter(t=>t.roles.every(r=>have.includes(r))&&(!t.win||(mins>=t.win[0]&&mins<t.win[1])));
  if(!ok.length)return null;
  const keep=Math.min(10,Math.max(0,ok.length-2)),fresh=ok.filter(t=>!rec.includes(t.tag));const c=fresh.length?fresh:ok;
  let r=Math.random()*c.reduce((s,t)=>s+t.w,0),t=c[0];for(const q of c){if((r-=q.w)<=0){t=q;break}}
  rec.push(t.tag);while(rec.length>keep)rec.shift();
  const steps=t.lines.map(l=>{const sp=parts[l.r],i=t.roles.indexOf(l.r),oth=parts[t.roles[(i+1)%t.roles.length]]||sp;return{c:sp,p:oth===sp?sp:oth,text:expand(l.t,sp,parts,mins,t.old)}});
  return{pool,tag:t.tag,steps};
 }
}
