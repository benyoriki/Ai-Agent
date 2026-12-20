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
