# KANTOR AI ANGET – V10
**VIRTUAL OFFICE SIMULATION · POWERED BY BENYORIKI**

Simulasi kantor virtual 3D (Three.js, ES Modules) yang berjalan penuh di browser. Semua aktivitas adalah simulasi lokal dengan data dummy: tidak ada AI agent sungguhan, API berbayar, atau backend.

## Baru di V10
- Loading screen flowchart 18 tahap (±30 detik): tiap tahap baru COMPLETE setelah modul aslinya melapor; ada status WAITING/PROCESSING/COMPLETE/WARNING, cabang diagnostik (listrik, internet, AC, komputer, karakter, kendaraan), tombol Coba lagi dan Lewati (hanya mempercepat; tidak menutup sebelum sistem siap).
- Tur kamera sinematik: depan kantor → gerbang → parkir → area OB → ruang kerja → komputer → diskusi → kendaraan → kucing → seluruh kantor.
- Kejadian baru: rapat mendadak, pekerjaan menumpuk, ruangan berantakan, barang datang, tamu penting (total 27).
- OB: merapikan kursi, menyiram tanaman. Kendaraan: mobil pribadi dan motor.
- Klik komputer/kendaraan untuk info, pencarian dan filter divisi di sidebar, produktivitas dan tugas selesai/tertunda, LOD (karakter di luar layar diupdate jarang).

## Isi V9 (dasar)
- 12 karyawan + 2 petugas OB (Dedi, Wawan) = 14 manusia, 1 kucing kantor (Mimo), 9 komputer, 9 ruangan (denah tidak diubah).
- OB bekerja berdasarkan kebutuhan (menyapu, mengepel, kaca, sampah, galon, toilet, parkir, stok), tidak pernah mengerjakan tugas yang sama bersamaan, dan bertemu untuk koordinasi.
- Kucing: jalur sendiri (tidak masuk toilet/jalan kendaraan/menembus dinding), tidur, merawat diri, mendekati orang; suara meong bisa ON/OFF.
- 22 kejadian kantor (mati listrik, AC, internet, PC lemot/rusak, printer, galon, hujan, atap bocor, dll.) dengan frekuensi dapat diatur.
- Antrean kendaraan: gerbang → palang → pemeriksaan Security → parkir → SND/Admin → pemeriksaan akhir → keluar.
- Database dialog diperluas (OB, kucing, driver/kendaraan, kejadian), kontekstual dan tidak berulang.
- Menu hamburger: Dashboard, Daftar Karyawan, Petugas OB, Kucing Kantor, Ruangan, Aktivitas, Riwayat Percakapan, Kejadian, Antrean Kendaraan, Pengaturan, Kontrol Kamera, Simpan/Export/Import Config, Reset Simulasi.
- Tata letak PC: header atas, daftar karakter kiri, 3D tengah, detail kanan. HP: header ringkas, 3D dominan, panel bawah (bottom sheet).

## Menjalankan di GitHub Pages
1. Buat repositori baru di GitHub (mis. `kantor-ai-anget`).
2. Upload **semua isi folder ini** (bukan ZIP-nya) ke root repositori: `index.html`, semua `*.js`, `style.css`, `version.json`, dst.
3. Buka **Settings → Pages**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
4. Tunggu 1–2 menit, buka `https://<username>.github.io/<nama-repo>/`.
5. Perlu internet saat pertama membuka karena Three.js dimuat dari CDN.

Uji lokal: `python3 -m http.server` di folder ini lalu buka `http://localhost:8000` (modul ES tidak jalan lewat `file://`).

## Struktur modul baru
`ob_roster.js`, `ob_activities.js`, `cat.js`, `cat_behavior.js`, `traffic.js`, `models.js`, `event_dialogues.js`, `dlg_ob.js`, `dlg_traffic.js`; diperluas: `events.js`, `visit.js`, `vehicles.js`, `layout.js`, `scenery.js`, `ui.js`. Daftar file untuk auto-updater ada di `DEF_FILES` pada `index.html`.

## Pengaturan
Disimpan di localStorage (`kantor-ai-anget.v9.*`), bertahan setelah refresh. Export/Import JSON tersedia di menu.
