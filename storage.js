/* storage.js – penyimpanan LOKAL (localStorage di browser & perangkat ini saja; bukan cloud, tidak tersinkron antarperangkat).
   Tidak menyimpan API key, password, atau data sensitif. */
import {state,replace,snapshot,defaults,sanitize,VERSION} from './settings.js';
const KEY='kantor-angen-ai.v7.settings',META='kantor-angen-ai.v7.saved'; // kunci tetap agar pengaturan V7 terbawa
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
 const raw=safe(()=>localStorage.getItem(KEY),null);if(!raw)return false;
 let d;try{d=JSON.parse(raw)}catch(e){return false}
 if(!d.version||d.version<8){if(d.sim){delete d.sim.convMin;delete d.sim.convMax}} // V8: ritme percakapan baru
 replace(d);lastSaved=safe(()=>localStorage.getItem(META),null);return true;
}
export const getLastSaved=()=>lastSaved||safe(()=>localStorage.getItem(META),null);
export function reset(){safe(()=>{localStorage.removeItem(KEY);localStorage.removeItem(META)});lastSaved=null;replace(defaults());subs.forEach(f=>f(null,'reset'))}
/* autosave dengan debounce: panggil setiap ada perubahan pengaturan */
export function scheduleSave(ms=1200){if(!state.sim.autoSave)return;clearTimeout(timer);timer=setTimeout(()=>save(),ms)}
export function exportJSON(){
 const data=JSON.stringify({app:'KANTOR ANGEN AI',version:VERSION,exportedAt:new Date().toISOString(),settings:snapshot()},null,2);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='kantor-angen-ai-config.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
export async function importFile(file){
 if(!file||file.size>200000)throw new Error('File tidak valid atau terlalu besar');
 const j=JSON.parse(await file.text());
 if(!j||j.app!=='KANTOR ANGEN AI'||!j.settings)throw new Error('Bukan file konfigurasi KANTOR ANGEN AI');
 replace(j.settings);save();
}
