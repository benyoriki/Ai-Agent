/* storage.js – penyimpanan LOKAL (localStorage di browser & perangkat ini saja; bukan cloud, tidak tersinkron antarperangkat).
   Tidak menyimpan API key, password, atau data sensitif. */
import {state,replace,snapshot,defaults,sanitize,VERSION} from './settings.js';
const LEG=['kantor-ang','en-ai.v7'].join(''); // kunci lama (V7/V8) hanya dibaca sekali agar pengaturan lama terbawa
const KEY='kantor-ai-anget.v9.settings',META='kantor-ai-anget.v9.saved',LKEY=LEG+'.settings',LMETA=LEG+'.saved';
let timer=null,lastSaved=null;const subs=new Set();
export const onSaved=f=>subs.add(f);
const safe=(f,d)=>{try{return f()}catch(e){return d}};
export const hasStorage=()=>safe(()=>{const k='__t';localStorage.setItem(k,'1');localStorage.removeItem(k);return true},false);
export function save(){
 const t=new Date().toISOString();
 const ok=safe(()=>{localStorage.setItem(KEY,JSON.stringify(snapshot()));localStorage.setItem(META,t);return true},false);
 if(ok){lastSaved=t;subs.forEach(f=>f(t,'save'))}return ok;
}
export function load(){
 let raw=safe(()=>localStorage.getItem(KEY),null);if(!raw)raw=safe(()=>localStorage.getItem(LKEY),null);if(!raw)return false;
 let d;try{d=JSON.parse(raw)}catch(e){return false}
 if(!d.version||d.version<9){d.sim=d.sim||{};if(d.sim.sound===undefined)d.sim.sound=false}
 if(!d.version||d.version<8){if(d.sim){delete d.sim.convMin;delete d.sim.convMax}} // V8: ritme percakapan baru
 replace(d);lastSaved=safe(()=>localStorage.getItem(META)||localStorage.getItem(LMETA),null);return true;
}
export const getLastSaved=()=>lastSaved||safe(()=>localStorage.getItem(META),null);
export function reset(){safe(()=>{localStorage.removeItem(KEY);localStorage.removeItem(META);localStorage.removeItem(LKEY);localStorage.removeItem(LMETA)});lastSaved=null;replace(defaults());subs.forEach(f=>f(null,'reset'))}
/* autosave dengan debounce: panggil setiap ada perubahan pengaturan */
export function scheduleSave(ms=1200){if(!state.sim.autoSave)return;clearTimeout(timer);timer=setTimeout(()=>save(),ms)}
export function exportJSON(){
 const data=JSON.stringify({app:'KANTOR AI ANGET',version:VERSION,exportedAt:new Date().toISOString(),settings:snapshot()},null,2);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='kantor-ai-anget-config.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
export async function importFile(file){
 if(!file||file.size>200000)throw new Error('File tidak valid atau terlalu besar');
 const j=JSON.parse(await file.text());
 if(!j||!['KANTOR AI ANGET',['KANTOR AN','GEN AI'].join('')].includes(j.app)||!j.settings)throw new Error('Bukan file konfigurasi KANTOR AI ANGET');
 replace(j.settings);save();
}
