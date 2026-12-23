# Laporan V12 tahap 1: pergerakan OB
File diubah: ob_activities.js, script.js, version.json.

## Bug ditemukan dan diperbaiki
1. Koordinasi menunggu `task!==undefined`, padahal OB tidak punya `task`; keduanya terpaku hingga 999 detik.
2. Setelah area bersih, OB terlalu sering memilih "istirahat". Kini istirahat berkala (setelah 7-12 tugas).
3. Tidak ada penanganan macet. Ditambahkan: lewati halangan (8 dtk), tugas ulang (20 dtk diam / 45 dtk di satu titik), batas waktu koordinasi.

## Hasil uji
- Simulasi logika Node 1 jam: waktu di koordinasi 86% -> 1%; tugas selesai 127 (Dedi) dan 142 (Wawan).
- Chromium headless 430x700, 4x: kedua OB berpindah dan menyelesaikan 4-5 tugas per ~100 dtk, sebelum dan sesudah reset; 0 macet; tanpa error.
- audit.mjs lolos.

## Belum diuji / belum dikerjakan
- Pemeriksaan visual animasi dan posisi alat, tembus meja, tabrakan, HP asli, ukuran 390/820/1366/1920, memori.
- Rutinitas tambahan Dedi/Wawan, animasi baru, pembagian wilayah baru, serta Prioritas 2-8.
