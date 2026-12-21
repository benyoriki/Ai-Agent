# KANTOR ANGEN AI – V7 (Professional AI Workforce Office)
Prototype simulasi lokal (bukan agen AI sungguhan). Three.js via CDN, tanpa backend/API. Semua nama, dialog, dan aktivitas adalah data dummy.

## Struktur file (ES Modules, kompatibel GitHub Pages)
| File | Fungsi |
|---|---|
| `index.html`, `style.css` | Tampilan dashboard (PC) dan layout HP |
| `script.js` | Scene 3D, karakter, gerak, kamera, bubble, tur |
| `layout.js` | Denah SketchUp (tidak diubah), graf jalur, audit tabrakan |
| `roster.js` | Identitas 12 karakter (ID, divisi, posisi, tanggung jawab) |
| `activities.js` | Daftar aktivitas, prioritas, kapasitas area |
| `scheduler.js` | Jadwal harian, antrean sumber daya, log aktivitas |
| `dialogues.js`, `dlg_*.js`, `dialogues_common.js` | Mesin & database percakapan per divisi |
| `settings.js`, `storage.js` | Konfigurasi dan penyimpanan lokal (localStorage) |
| `ui.js` | Hamburger menu, panel, pengaturan, export/import |

## Menjalankan
Upload semua file ke repository GitHub → Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
Uji lokal: `python3 -m http.server` lalu buka `http://localhost:8000` (ES module tidak jalan lewat `file://`).

## Penyimpanan
Pengaturan disimpan di **localStorage browser dan perangkat yang sama saja** – tidak ada cloud atau sinkronisasi antarperangkat. Tidak menyimpan API key, password, atau data sensitif. Autosave memakai debounce; tersedia SIMPAN, PULIHKAN, RESET, EXPORT CONFIG, dan IMPORT CONFIG (JSON).

## Audit
- `node audit.mjs` – uji jalur terhadap dinding, meja, kursi, tanaman, pagar, rak.
- Di browser: `__audit()` di console (12 karakter, 9 komputer, 9 ruangan, jalur, roster, database dialog).

## Versi 8.1 — parkiran diperpanjang, kontrol dipindah ke menu hamburger (tab "Kontrol & Kamera"), tombol tangan untuk geser layar, kartu statistik baru

## Versi 8 — yang baru
- **Pembaruan otomatis**: saat dibuka, situs menghitung sidik semua berkas (HEAD + ETag) dan memuatnya dengan `?v=`; pengecekan ulang tiap 90 dtk. Banner "Muat ulang sekarang" muncul bila ada versi baru; menu "Pembaruan Situs" punya tombol cek, paksa unduh ulang, dan auto-update. Cukup upload berkas ke GitHub — tanpa langkah tambahan. `version.json` opsional (catatan rilis).
- **Loading screen** berupa flowchart alur sistem, minimal 10 detik, tombol "Lewati" setelah 4 detik.
- **Kendaraan tamu** (`vehicles.js`, `visit.js`, `scenery.js`): gerbang → pos Security → parkir mundur → driver cek berkas Tim SND lalu Tim Admin → kembali → keluar gerbang.
- **Kejadian kantor** (`events.js`, `monitors.js`): listrik padam, internet putus, komputer rusak/BSOD, Windows 7 lemot, antrean toilet, cari berkas, printer macet, galon habis, makan siang, absen sidik jari. Bisa dipicu dari menu "Kejadian & Kendaraan".
- **Percakapan** dibuat per-scene yang koheren (`dlg_scenes.js`, `dlg_events.js`, `dlg_visit.js`).
- `node audit.mjs` memeriksa tabrakan jalur dengan dinding/meja.
