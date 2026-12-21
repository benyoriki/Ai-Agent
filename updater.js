/* updater.js – sistem update otomatis (tanpa server, tanpa Action, cocok untuk GitHub Pages).
   Cara kerja: boot (index.html) menghitung "sidik" semua file lewat permintaan HEAD tanpa cache (ETag / Last-Modified / ukuran).
   Sidik dipakai sebagai nomor versi (?v=) pada semua modul, sehingga setiap upload file baru otomatis dimuat tanpa Ctrl+F5.
   Modul ini mengulang pengecekan tiap 90 detik (saat tab terlihat) dan menampilkan banner "Versi baru tersedia". */
const K=()=>window.__KAA;
let timer=null,checking=false,banner=null,asked=false;
const $=s=>document.querySelector(s);
const fmt=t=>t?new Date(t).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'-';
export const info=()=>({build:K()?.build||'dev',loaded:K()?.loadedAt,checked:K()?.checkedAt,notes:K()?.notes||[],version:K()?.version||'',updated:!!K()?.updated,pending:!!K()?.pending,files:K()?.files?.length||0});
export async function check(){
 const k=K();if(!k||!k.sign||checking)return{ok:false};checking=true;
 try{const r=await k.sign();k.checkedAt=Date.now();const newer=r&&r.build&&r.build!==k.build;k.pending=!!newer;k.latest=r&&r.build;if(newer)showBanner();notify();return{ok:true,newer:!!newer}}
 catch(e){return{ok:false}}finally{checking=false}
}
export async function apply(hard){
 const k=K();try{if(hard){const files=(k.files||[]).concat(['index.html','version.json']);await Promise.all(files.map(f=>fetch(f+'?r='+Date.now(),{cache:'reload'}).catch(()=>0)));
  if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(x=>caches.delete(x)))}}}catch(e){}
 try{sessionStorage.setItem('kaa.justUpdated','1')}catch(e){}
 const u=new URL(location.href);u.searchParams.set('b',(k&&k.latest)||Date.now());location.replace(u.toString());
}
const subs=new Set();export const onChange=f=>subs.add(f);const notify=()=>subs.forEach(f=>f(info()));
function showBanner(){
 if(!banner){banner=document.createElement('div');banner.id='upd';banner.setAttribute('role','alert');
  banner.innerHTML='<b>Versi baru tersedia</b><span>Perubahan file terdeteksi di server.</span><button class="pri" data-u="now">Muat ulang sekarang</button><button data-u="later">Nanti</button>';
  banner.onclick=e=>{const u=e.target.dataset.u;if(u==='now')apply(false);else if(u==='later'){banner.classList.remove('show');asked=true}};document.body.append(banner)}
 if(!asked||window.__KAA_AUTO){banner.classList.add('show')}
 if(window.__KAA_AUTO)setTimeout(()=>apply(false),4000);
}
export function initUpdater({toast,auto}={}){
 window.__KAA_AUTO=!!auto;
 const k=K();if(k&&k.justUpdated&&toast)toast('Berhasil diperbarui ke versi terbaru');
 const loop=()=>{clearTimeout(timer);timer=setTimeout(async()=>{if(!document.hidden)await check();loop()},90000)};loop();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 return{check,apply,info};
}
export const setAuto=v=>{window.__KAA_AUTO=!!v};
export{fmt};
