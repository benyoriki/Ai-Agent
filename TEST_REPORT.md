# Laporan Uji V9

## Berhasil (diuji)
- Sintaks seluruh modul JS (`node --check`) lolos.
- Audit denah/jalur: 142 segmen, 0 pelanggaran, semua node terjangkau; 12 karyawan, 9 PC, 9 ruangan sesuai.
- Validasi database dialog lolos (OB >20 topik, kendaraan/driver >30 topik, event, dsb.).
- Simulasi logika (Node): antrean kendaraan 100 kendaraan, 0 tabrakan/overlap; kucing 2 jam simulasi, 0 pelanggaran (dinding/toilet/jalan/parkir).
- Uji browser headless (Chromium + Three.js tiruan): aplikasi termuat tanpa error JS; audit: 14 manusia (12+2 OB), 1 kucing, nama lama tidak ada; semua tab menu terbuka; seluruh 22 kejadian dipicu berurutan tanpa error; tidak ada scroll horizontal di 390, 820, 1280, 1920 px.
- Tidak ada teks nama lama di berkas mana pun (diperiksa dengan pencarian).

## Belum bisa diverifikasi
- **Tampilan 3D sungguhan (WebGL)**: Three.js asli tidak bisa diunduh di lingkungan pengujian (CDN diblokir), sehingga model manusia/kucing/kendaraan, pencahayaan, bayangan, dan framing kamera belum dilihat langsung. Mohon cek visual di browser setelah upload dan laporkan jika ada yang janggal.
- Suara meong (WebAudio) dan fullscreen tidak diuji.
- Uji performa di HP sungguhan belum dilakukan (disediakan opsi Kualitas Grafis di Pengaturan).
- Pada tes cepat, kendaraan bergerak pada kecepatan real-time sehingga terlihat lambat saat waktu simulasi dipercepat.
