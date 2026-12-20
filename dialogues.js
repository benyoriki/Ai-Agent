/* dialogues.js – mesin percakapan berpasangan (tanya -> jawab -> tanggapan) + riwayat agar kalimat tidak cepat berulang. */
import snd from './dlg_snd.js';import admin from './dlg_admin.js';import kasir from './dlg_kasir.js';import security from './dlg_security.js';
import {TERAS,MUSOLA,LEAVE,BACK,CROSS} from './dialogues_common.js';
const parse=a=>a.map(s=>{const p=s.split('|');return{tag:p[0],q:p[1].split('~'),a:p[2].split('~'),c:p[3].split('~')}});
export const DB={snd:parse(snd),admin:parse(admin),kasir:parse(kasir),security:parse(security),teras:parse(TERAS),musola:parse(MUSOLA)};
for(const k in CROSS)DB['x:'+k]=parse(CROSS[k]);
export const MIN={snd:20,admin:20,kasir:25,security:15};
export function validateDB(){
 const err=[];for(const k in MIN)if(DB[k].length<MIN[k])err.push(`${k}: ${DB[k].length} topik (min ${MIN[k]})`);
 for(const k in DB)DB[k].forEach(t=>['q','a','c'].forEach(x=>{if(t[x].length<3)err.push(`${k}/${t.tag}/${x}: variasi <3`)}));
 return{ok:!err.length,err,counts:Object.fromEntries(Object.keys(DB).map(k=>[k,DB[k].length]))};
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const leaveLine=k=>pick(LEAVE[k]||['Permisi sebentar.']),backLine=k=>pick(BACK[k]||['Lanjut kerja.']);
export class Dialogue{
 constructor(){this.topics={};this.lines=[]}
 fresh(arr,mine){const f=arr.filter(x=>!this.lines.includes(x));return pick(f.length?f:arr)}
 /* a = penanya, b = penjawab. Mengembalikan 3 langkah percakapan. */
 compose(pool,a,b){
  const db=DB[pool];if(!db)return null;const rec=this.topics[pool]=this.topics[pool]||[],keep=Math.min(8,Math.max(0,db.length-3));
  const cand=db.filter(t=>!rec.includes(t.tag));const t=pick(cand.length?cand:db);rec.push(t.tag);while(rec.length>keep)rec.shift();
  const n=(s,o)=>s.replace(/\{n\}/g,o.nick),q=this.fresh(t.q),r=this.fresh(t.a),c=this.fresh(t.c);
  this.lines.push(q,r,c);while(this.lines.length>60)this.lines.shift();
  return{pool,tag:t.tag,steps:[{c:a,p:b,text:n(q,b)},{c:b,p:a,text:n(r,a)},{c:a,p:b,text:n(c,b)}]};
 }
}
const REPLY=['Silakan, saya lanjutkan dulu.','Baik, silakan.','Oke, nanti kita lanjutkan pekerjaannya.','Siap, hati-hati ya.'];
export const replyLine=()=>pick(REPLY);
