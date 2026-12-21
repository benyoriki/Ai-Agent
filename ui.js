/* ui.js – hamburger menu, dashboard, daftar karyawan/ruangan, riwayat, pengaturan, simpan/pulihkan/reset, export/import. */
import * as UPD from './updater.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const MENU=[['dashboard','▦','Dashboard'],['control','🎛','Kontrol & Kamera'],['staff','👥','Daftar Karyawan'],['rooms','🏢','Daftar Ruangan'],['activity','⏱','Aktivitas Karyawan'],['talk','💬','Riwayat Percakapan'],['events','⚡','Kejadian & Kendaraan'],['update','⟳','Pembaruan Situs'],['settings','⚙','Pengaturan Simulasi'],['save','💾','Simpan Pengaturan'],['restore','↺','Pulihkan Pengaturan'],['reset','⌫','Reset Pengaturan']];
const STAT=c=>c.legs?(c.atDest&&c.task?ACTL(c):c.task?'Berjalan: '+ACTL(c):'Kembali ke meja'):c.seatNode?'Bekerja di komputer':c.r.div==='security'?'Berjaga':'Memeriksa dokumen';
let A=null;const ACTL=c=>A.ACT[c.task.k].label;
const fmtDT=iso=>{if(!iso)return 'Belum pernah disimpan';const d=new Date(iso);return d.toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})};
export function initUI(api){
 A=api;const ST=api.ST;let tab=ST.panels.tab||'dashboard',mode='dash',cur=null,drawerOpen=false;
 const drawer=$('#drawer'),body=$('#dbody'),ib=$('#ib'),info=$('#info');
 /* ---------- toast ---------- */
 const toast=window.__toast=(m,k='ok')=>{const t=$('#toast');t.textContent=m;t.className='show '+k;clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',2600)};
 const savedTxt=()=>{const e=$('#savedAt');if(e)e.textContent=fmtDT(api.store.getLastSaved())};
 api.store.onSaved((t,w)=>{savedTxt();if(w==='save')toast(ST.sim.autoSave&&t&&!saveByUser?'Pengaturan tersimpan otomatis':'Pengaturan berhasil disimpan');saveByUser=false;$('#hsave').textContent=api.store.getLastSaved()?'Tersimpan '+new Date(api.store.getLastSaved()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):''});let saveByUser=false;
 /* ---------- drawer ---------- */
 const nav=$('#dnav');nav.innerHTML=MENU.map(([k,i,t])=>`<button data-k="${k}"><i>${i}</i><span>${t}</span></button>`).join('');
 function openDrawer(o){drawerOpen=o;drawer.classList.toggle('open',o);$('#burger').classList.toggle('on',o);$('#burger').setAttribute('aria-expanded',o);$('#scrim').classList.toggle('on',o);if(o)render()}
 $('#burger').onclick=()=>openDrawer(!drawerOpen);$('#dx').onclick=$('#scrim').onclick=()=>openDrawer(false);
 addEventListener('keydown',e=>{if(e.key==='Escape')openDrawer(false)});
 nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
  if(k==='save'){saveByUser=true;if(!api.store.save())toast('Penyimpanan lokal tidak tersedia di browser ini','err');return}
  if(k==='restore'){if(api.store.load()){applyAll();toast('Pengaturan terakhir dipulihkan')}else toast('Belum ada pengaturan tersimpan','err');return}
  if(k==='reset'){if(confirm('Reset semua pengaturan ke bawaan?')){api.store.reset();applyAll();toast('Pengaturan dikembalikan ke bawaan')}return}
  tab=k;ST.panels.tab=k;api.store.scheduleSave();render()};
 function applyAll(){api.applyView();api.setMode(ST.mode==='night');api.setSpeed(ST.speed);api.setTm(ST.camMode==='tour'?'tour':'free');if(ST.camMode==='tour')api.tourStart();api.sched.chars.forEach(c=>api.sched.plan(c));render();syncHeader()}
 /* ---------- isi tab ---------- */
 const rowChar=c=>`<button class="row2" data-c="${c.idx}"><b>${esc(c.nick)}</b><small>${esc(c.r.id)} · ${esc(api.DIVISIONS[c.div].name)}</small><em>${esc(STAT(c))}</em></button>`;
 const logRow=e=>`<li class="k-${e.kind}"><time>${e.time}</time><span>${esc(e.text)}</span></li>`;
 function render(){
  $$('#dnav button').forEach(b=>b.classList.toggle('on',b.dataset.k===tab));$('#dtitle').textContent=(MENU.find(m=>m[0]===tab)||MENU[0])[2];
  const L=api.sched.log;
  if(tab==='dashboard')body.innerHTML=dashHTML();
  else if(tab==='staff')body.innerHTML='<div class="list">'+api.CH.map(rowChar).join('')+'</div>';
  else if(tab==='rooms')body.innerHTML='<div class="list">'+api.ROOMS.map((r,i)=>`<button class="row2" data-r="${i}"><b>${esc(r.n)}</b><small>${esc(r.stat)}</small></button>`).join('')+'</div>';
  else if(tab==='activity')body.innerHTML='<p class="hint">Log aktivitas dummy (jam simulasi).</p><ul class="log" id="lg">'+L.filter(e=>e.kind!=='talk').slice(0,80).map(logRow).join('')+'</ul>';
  else if(tab==='talk')body.innerHTML='<p class="hint">Riwayat percakapan simulasi.</p><ul class="log" id="lg">'+L.filter(e=>e.kind==='talk').slice(0,80).map(logRow).join('')+'</ul>';
  else if(tab==='control')body.innerHTML=controlHTML();
  else if(tab==='events')body.innerHTML=eventsHTML();
  else if(tab==='update')body.innerHTML=updateHTML();
  else if(tab==='settings')body.innerHTML=settingsHTML();
  savedTxt();
 }
 const KB=(sel,ic,t)=>{const e=$(sel),on=e&&e.classList.contains('on');return `<button data-px="${sel}"${on?' class="on"':''}><i>${ic}</i>${t}</button>`};
 const controlHTML=()=>`<div class="kc"><h4>Simulasi</h4><div class="kg">${KB('#play','▶','Jalankan')}${KB('#pause','❚❚','Jeda')}${KB('#reset','↻','Reset')}${KB('[data-s="1"]','①','Normal')}${KB('[data-s="2"]','②','2x')}${KB('[data-s="4"]','④','4x')}</div>
  <h4>Kamera</h4><div class="kg">${KB('[data-t="tour"]','🎥','Auto tour')}${KB('[data-t="pause"]','❚❚','Jeda kamera')}${KB('[data-t="resume"]','▶','Lanjut')}${KB('[data-t="reset"]','⟲','Reset kamera')}${KB('[data-t="free"]','✥','Free view')}${KB('#panb','✋','Geser (tangan)')}</div>
  <h4>Sudut pandang</h4><div class="kg">${KB('[data-v="iso"]','◇','Isometrik')}${KB('[data-v="top"]','⬒','Atas')}${KB('[data-v="front"]','▭','Depan')}${KB('[data-v="side"]','▯','Samping')}${KB('#fs','⛶','Layar penuh')}</div>
  <h4>Tema</h4><div class="kg">${KB('header [data-m="day"]','☀','Siang')}${KB('header [data-m="night"]','☾','Malam')}</div>
  <h4>Penyimpanan</h4><div class="kg"><button id="sv"><i>💾</i>Simpan</button><button id="rs"><i>↺</i>Pulihkan</button></div><p class="hint">Terakhir disimpan: <span id="savedAt"></span></p></div>`;
 const dashHTML=()=>{const s=api.sched.stats();return `<div class="cards"><div><b>${s.atWork}/${s.total}</b><small>Di tempat kerja</small></div><div><b>${s.pct}%</b><small>Waktu di meja</small></div><div><b>${s.away}</b><small>Aktivitas luar meja</small></div></div>`+Object.values(api.DIVISIONS).map(d=>{const m=api.CH.filter(c=>c.div===d.key);return `<div class="dv"><h4 style="border-color:${d.color}">${esc(d.name)}</h4>${m.map(rowChar).join('')}</div>`}).join('')};
 body.onclick=e=>{const c=e.target.closest('[data-c]'),r=e.target.closest('[data-r]');if(c){api.selChar(api.CH[+c.dataset.c]);openDrawer(false)}if(r){api.select(+r.dataset.r);openDrawer(false)}
  const px=e.target.closest('[data-px]');if(px){const t=$(px.dataset.px);if(t){t.click();if(!/\[data-v=|#fs|#panb/.test(px.dataset.px)||true)setTimeout(render,60)}if(/data-v=|#fs/.test(px.dataset.px))openDrawer(false)}
  const ev=e.target.closest('[data-ev]');if(ev){const k=ev.dataset.ev;if(k==='__visit'){api.visit.t=0;toast('Kendaraan akan segera masuk')}else toast(api.events.trigger(k)?'Kejadian dimulai':'Kejadian tidak dapat dimulai sekarang',api.events.isOn(k)?'ok':'err');render()}
  const up=e.target.closest('[data-up]');if(up){const k=up.dataset.up;if(k==='check')UPD.check().then(r=>{toast(r.ok?(r.newer?'Versi baru tersedia':'Sudah versi terbaru'):'Tidak dapat memeriksa (offline?)',r.ok?'ok':'err');render()});else UPD.apply(k==='hard')}
  if(e.target.id==='exp')api.store.exportJSON();if(e.target.id==='imp')$('#impf').click();
  if(e.target.id==='apply'){api.resetSim();toast('Jadwal baru diterapkan')}
  if(e.target.id==='sv'){saveByUser=true;api.store.save()}if(e.target.id==='rs'){if(api.store.load()){applyAll();toast('Pengaturan dipulihkan')}else toast('Belum ada pengaturan tersimpan','err')}
  if(e.target.id==='rz'&&confirm('Reset semua pengaturan ke bawaan?')){api.store.reset();applyAll();toast('Pengaturan dikembalikan ke bawaan')}};
 $('#impf').onchange=async e=>{try{await api.store.importFile(e.target.files[0]);applyAll();toast('Konfigurasi berhasil diimpor')}catch(x){toast(x.message||'Import gagal','err')}e.target.value=''};
 /* ---------- kejadian, kendaraan, pembaruan ---------- */
 const eventsHTML=()=>{const E=api.events,V=api.visit,L=api.EVENT_LIST,on=E?E.active():[];
  return `<p class="hint">Kejadian kantor muncul acak (bisa diatur di Pengaturan). Tekan tombol untuk memicu langsung.</p>
  <h5>Sedang berlangsung</h5>${on.length?on.map(id=>`<div class="act-ev">${L[id].icon} ${esc(L[id].label)}</div>`).join(''):'<p class="hint">Tidak ada kejadian aktif.</p>'}
  <h5>Picu kejadian</h5><div class="evb">${Object.entries(L).map(([k,v])=>`<button data-ev="${k}"><i>${v.icon}</i>${esc(v.label)}</button>`).join('')}</div>
  <h5>Kendaraan tamu</h5><div class="act-ev" style="background:rgba(61,224,255,.1);border-color:rgba(61,224,255,.4)">🚚 ${V?esc(V.label()):'-'}</div>
  <div class="btns"><button data-ev="__visit">Kendaraan masuk sekarang</button></div>
  <h5>Riwayat kejadian</h5><ul class="log sm">${api.sched.log.filter(e=>e.kind==='sys').slice(0,14).map(logRow).join('')||'<li>-</li>'}</ul>`};
 const updateHTML=()=>{const i=UPD.info();
  return `<p class="hint">Situs memeriksa file terbaru di server secara otomatis (tiap 90 detik) dan saat tab dibuka kembali. Setelah Anda mengunggah file baru ke GitHub, versi baru terdeteksi sendiri tanpa Ctrl+F5.</p>
  <dl class="kv"><dt>Nomor build</dt><dd>${esc(i.build)}</dd><dt>Versi</dt><dd>${esc(i.version||'8.0')}</dd><dt>Dimuat</dt><dd>${UPD.fmt(i.loaded)}</dd><dt>Pengecekan terakhir</dt><dd>${UPD.fmt(i.checked)}</dd><dt>Jumlah file dipantau</dt><dd>${i.files}</dd><dt>Status</dt><dd>${i.pending?'Versi baru tersedia':'Terbaru'}</dd></dl>
  <div class="btns"><button class="pri" data-up="check">Cek pembaruan sekarang</button><button data-up="apply">Muat ulang versi terbaru</button><button data-up="hard">Paksa unduh ulang semua file</button></div>
  <div class="sws">${sw('sim.autoUpdate','Perbarui otomatis saat versi baru terdeteksi',ST.sim.autoUpdate)}</div>
  ${i.notes.length?'<h5>Catatan versi</h5><ul class="nt">'+i.notes.map(n=>`<li>${esc(n)}</li>`).join('')+'</ul>':''}`};
 /* ---------- pengaturan ---------- */
 const sw=(p,l,v)=>`<label class="sw"><input type="checkbox" data-p="${p}" ${v?'checked':''}><span>${l}</span></label>`;
 const nm=(p,l,v,a,b,s=1)=>`<label class="fld"><span>${l}</span><input type="number" data-p="${p}" value="${v}" min="${a}" max="${b}" step="${s}"></label>`;
 const tm_=(p,l,v)=>`<label class="fld"><span>${l}</span><input type="time" data-p="${p}" value="${v}"></label>`;
 function settingsHTML(){const s=ST.sim,h=ST.schedule;
  return `<div class="set"><h4>Jadwal simulasi (jam simulasi)</h4><div class="g2">${tm_('schedule.start','Mulai kerja',h.start)}${tm_('schedule.rest1','Istirahat pagi',h.rest1)}${tm_('schedule.lunch','Makan & ibadah siang',h.lunch)}${tm_('schedule.ashar','Ibadah sore',h.ashar)}${tm_('schedule.rest2','Istirahat sore',h.rest2)}${tm_('schedule.end','Selesai',h.end)}</div>
  <h4>Aktivitas & percakapan</h4><div class="g2">${nm('sim.secPerMin','Detik nyata / menit simulasi',s.secPerMin,.5,10,.5)}${nm('sim.maxAway','Maks. karyawan istirahat bersamaan',s.maxAway,1,6)}${nm('sim.maxConv','Maks. percakapan aktif',s.maxConv,1,3)}${nm('schedule.jitter','Variasi waktu (± menit)',h.jitter,0,15)}${nm('sim.convMin','Interval percakapan min (dtk)',s.convMin,2,20,.5)}${nm('sim.convMax','Interval percakapan maks (dtk)',s.convMax,2,40,.5)}${nm('sim.eventRate','Frekuensi kejadian (×)',s.eventRate,.3,3,.1)}${nm('schedule.toiletMin','Ke toilet min / hari',h.toiletMin,0,3)}${nm('schedule.toiletMax','Ke toilet maks / hari',h.toiletMax,0,4)}</div>
  <div class="sws">${sw('sim.bubbles','Tampilkan bubble percakapan',s.bubbles)}${sw('sim.crossDivision','Koordinasi lintas divisi',s.crossDivision)}${sw('sim.smoking','Aktivitas opsional di area luar teras',s.smoking)}${sw('sim.nameTags','Selalu tampilkan nama karakter',s.nameTags)}${sw('sim.autoSave','Autosave pengaturan (lokal)',s.autoSave)}${sw('sim.events','Kejadian kantor acak (listrik, internet, komputer, dll.)',s.events)}${sw('sim.vehicles','Kendaraan tamu masuk-keluar',s.vehicles)}${sw('sim.autoUpdate','Perbarui situs otomatis',s.autoUpdate)}</div>
  <label class="fld"><span>Tampilan</span><select data-p="viewPref"><option value="auto">Otomatis</option><option value="mobile">HP</option><option value="desktop">PC</option></select></label>
  <h4>Pengaturan karakter</h4><div class="chs">${api.CH.map(c=>{const o=ST.chars[c.r.id]||{},ib=o.ibadah??c.r.ibadah,sm=o.smoker??c.r.smoker,sg=o.stagger??c.r.stagger;return `<div class="chr"><b>${esc(c.nick)}</b><label><input type="checkbox" data-ch="${c.r.id}" data-f="ibadah" ${ib?'checked':''}>Ibadah</label><label><input type="checkbox" data-ch="${c.r.id}" data-f="smoker" ${sm?'checked':''}>Opsional luar</label><label>Jeda <input type="number" data-ch="${c.r.id}" data-f="stagger" value="${sg}" min="0" max="40"></label></div>`}).join('')}</div>
  <div class="btns"><button id="apply" class="pri">Terapkan jadwal (mulai ulang hari)</button></div>
  <h4>Penyimpanan lokal</h4><p class="hint">Disimpan di browser dan perangkat ini saja (localStorage). Tidak ada penyimpanan cloud atau sinkronisasi antarperangkat. Tidak menyimpan API key atau data sensitif.</p>
  <div class="btns"><button id="sv" class="pri">SIMPAN</button><button id="rs">PULIHKAN</button><button id="rz">RESET PENGATURAN</button><button id="exp">EXPORT CONFIG</button><button id="imp">IMPORT CONFIG</button></div>
  <p class="hint">Terakhir disimpan: <b id="savedAt"></b></p></div>`}
 body.addEventListener('change',e=>{const t=e.target,p=t.dataset.p;
  if(p){let v=t.type==='checkbox'?t.checked:t.type==='number'?+t.value:t.value;api.setSet(p,v);if(p==='viewPref')api.applyView();if(p==='sim.autoUpdate')UPD.setAuto(v);if(/^schedule\.(rest|lunch|ashar|toilet|jitter)/.test(p))api.sched.chars.forEach(c=>api.sched.plan(c));
   if(p==='sim.nameTags'||p==='sim.bubbles'){}api.store.scheduleSave();hint()}
  else if(t.dataset.ch){const id=t.dataset.ch,o=ST.chars[id]=ST.chars[id]||{},c=api.CH.find(x=>x.r.id===id);o.ibadah=o.ibadah??c.r.ibadah;o.smoker=o.smoker??c.r.smoker;o.stagger=o.stagger??c.r.stagger;
   o[t.dataset.f]=t.type==='checkbox'?t.checked:Math.max(0,Math.min(40,+t.value||0));api.sched.plan(c);api.store.scheduleSave();hint()}});
 const hint=()=>{const e=ST.sim.autoSave?'Perubahan akan disimpan otomatis…':'Autosave nonaktif: tekan SIMPAN.';$('#hsave').textContent=e};
 /* ---------- panel info kanan (dashboard / ruangan / karakter) ---------- */
 const open=m=>{mode=m;info.classList.remove('shut');if(info.classList.contains('peek')&&m!=='dash')info.classList.remove('peek')};
 const showDash=()=>{mode='dash';cur=null;$('#in').textContent='Dashboard Kantor';info.classList.remove('shut','exp');info.classList.add('peek');tick(api.CH,api.sched,[])};
 const showRoom=i=>{mode='room';cur=i;const r=api.ROOMS[i];$('#in').textContent=r.n;info.classList.remove('shut','peek','exp');
  ib.innerHTML=`<p class="muted">${esc(r.d)}</p><dl><dt>Karyawan</dt><dd>${r.s||'-'}</dd><dt>Komputer</dt><dd>${r.c||'-'}</dd><dt>Status</dt><dd>${esc(r.stat)}</dd></dl><div class="mem">${api.CH.filter(c=>c.room===i).map(rowChar).join('')}</div>`};
 const showChar=c=>{mode='char';cur=c;info.classList.remove('shut','peek','exp');drawChar()};
 function drawChar(){const c=cur,r=c.r,d=api.DIVISIONS[c.div],s=api.sched,mine=s.log.filter(e=>e.id===r.id);
  $('#in').textContent=r.nick;
  const acts=(c.history||[]).filter(h=>h.kind!=='talk').slice(0,6),tk=c.talkHist.slice(0,5);
  ib.innerHTML=`<div class="prof"><div class="av" style="background:${d.color}">${esc(r.nick[0])}</div><div><b>${esc(r.nick)}</b><small>${esc(r.id)} · ${esc(d.name)}</small></div><span class="st ${c.legs?'mv':'ok'}">${c.legs?'Aktivitas':'Aktif'}</span></div>
  <dl><dt>Posisi kerja</dt><dd>${esc(r.role)}</dd><dt>Aktivitas</dt><dd id="pa">${esc(STAT(c))}</dd><dt>Aktivitas utama</dt><dd>${esc(r.main)}</dd><dt>Status</dt><dd>${c.talk>0?'Sedang berbicara':esc(r.status)}</dd><dt>Percakapan terakhir</dt><dd id="pl">${c.last==='-'?'-':'“'+esc(c.last)+'”'}</dd></dl>
  <h5>Tanggung jawab</h5><ul class="bul">${r.resp.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h5>Aktivitas tambahan</h5><ul class="bul">${r.extra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h5>Jadwal istirahat hari ini</h5><ul class="bul" id="ps">${c.plan.filter(p=>api.ACT[p.k].brk).map(p=>`<li class="${p.done?'dn':''}">${api.fmtT(p.t)} · ${esc(api.ACT[p.k].label)}</li>`).join('')||'<li>-</li>'}</ul>
  <h5>Riwayat aktivitas</h5><ul class="log sm">${acts.map(h=>`<li><time>${h.time}</time><span>${esc(h.text)}</span></li>`).join('')||'<li>-</li>'}</ul>
  <h5>Riwayat percakapan</h5><ul class="log sm">${tk.map(h=>`<li><time>${h.time}</time><span>“${esc(h.text)}”</span></li>`).join('')||'<li>-</li>'}</ul><small class="sim">Data dummy simulasi lokal, bukan agen AI sungguhan.</small>`}
 /* ---------- refresh berkala ---------- */
 function tick(CH,sched,CV){
  syncHeader();
  if(mode==='dash'){const s=sched.stats(),f=sched.log.filter(e=>e.kind!=='talk').slice(0,6);
   ib.innerHTML=`<div class="cards"><div><b>${s.atWork}/${s.total}</b><small>Di tempat kerja</small></div><div><b>${s.pct}%</b><small>Waktu di meja</small></div><div><b>${CV.length}</b><small>Percakapan aktif</small></div></div><h5>Kendaraan</h5><p class="hint" style="margin:0">🚚 ${api.visit?esc(api.visit.label()):'-'}</p><h5>Aktivitas terbaru</h5><ul class="log sm">${f.map(logRow).join('')||'<li>-</li>'}</ul>`}
  else if(mode==='char'&&cur){const a=$('#pa'),l=$('#pl');if(a)a.textContent=STAT(cur);if(l)l.textContent=cur.last==='-'?'-':'“'+cur.last+'”';if((cur._hl||0)!==cur.history.length+cur.talkHist.length){cur._hl=cur.history.length+cur.talkHist.length;drawChar()}}
  else if(mode==='room'){}
  if(drawerOpen){const lg=$('#lg');if(lg){const k=tab==='talk';lg.innerHTML=sched.log.filter(e=>k?e.kind==='talk':e.kind!=='talk').slice(0,80).map(logRow).join('')}else if(tab==='dashboard'||tab==='staff'||tab==='events')render()}
  const fd=$('#feed');if(fd){const f=sched.log.filter(e=>e.kind==='act'||e.kind==='move'||e.kind==='sys').slice(0,3);const k=f.map(e=>e.time+e.text).join('|');if(fd.dataset.k!==k){fd.dataset.k=k;fd.innerHTML=f.map(e=>`<div><b>${e.time}</b>${esc(e.text)}</div>`).join('')}}
 }
 function syncHeader(){const s=api.sched,st=s.stats();$('#sclk').textContent=s.clock();$('#sday').textContent='Hari '+s.day;$('#actst').textContent=`${st.atWork} di meja · ${st.away} istirahat`;const sc=$('#stclk');if(sc)sc.textContent=s.clock()}
 savedTxt();$('#hsave').textContent=api.store.getLastSaved()?'Tersimpan '+new Date(api.store.getLastSaved()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'';
 $('#tg').onclick=()=>{info.classList.remove('shut');if(info.classList.contains('peek'))info.classList.remove('peek');else if(info.classList.contains('exp')){info.classList.remove('exp');info.classList.add('peek')}else info.classList.add('exp');ST.panels.info=info.classList.contains('peek')?'peek':'exp'};
 $('#ix').onclick=()=>info.classList.add('shut');
 return{showDash,showRoom,showChar,tick,toast,refresh:render};
}
