# Laporan Perubahan & Uji V10

## Diterapkan dan diuji
- **Loading screen**: flowchart 18 tahap sesuai daftar, ±31 detik, tiap tahap COMPLETE hanya setelah modul aslinya melapor (config, database dialog, bangunan, audit denah, karakter, dsb). Ada WAITING/PROCESSING/COMPLETE/WARNING, cabang diagnostik 6 komponen, partikel, koneksi mengalir, tombol Coba lagi (saat gagal) dan Lewati (hanya mempercepat). Tampil benar di 390 px dan 1280 px.
- **Kamera**: tur sinematik 9 urutan (depan, gerbang, parkir, OB, ruang kerja, komputer, diskusi, kendaraan, kucing, seluruh kantor), dwell 6–7 detik.
- **Kejadian baru**: rapat mendadak, pekerjaan menumpuk, ruangan berantakan, barang datang, tamu penting (total 27); semuanya jalan tanpa error, dialog kontekstual.
- **OB**: merapikan kursi, menyiram tanaman (alat penyiram baru). **Kendaraan**: mobil pribadi dan motor; simulasi antrean 60 menit, 0 tabrakan.
- **UI**: klik komputer dan kendaraan, pencarian + filter divisi, produktivitas, tugas selesai/tertunda. **Kinerja**: LOD, karakter duduk di luar layar diupdate ~1/6 frame.
- Pengujian: sintaks semua modul, audit denah (0 pelanggaran), 14 manusia + 1 kucing, tidak ada scroll horizontal di 390/820/1280/1920 px, tidak ada error JS, tidak ada nama lama.

## Keterbatasan (jujur)
- **Render 3D asli belum terlihat**: Three.js asli tidak bisa dimuat di lingkungan uji; uji memakai Three.js tiruan. Tampilan model, bayangan, framing kamera, dan lag di HP Android belum terukur. Mohon cek setelah upload.
- Durasi 30 detik adalah pacing minimum; bila modul lambat, tahap menunggu (maksimal 25 detik lalu WARNING).
- **Belum dikerjakan**: karyawan terlambat (karyawan sudah duduk saat 08:00), kucing "bermain", detail lingkungan 3D tambahan (musala/AC/lemari baru), penyempurnaan model/mesh lain di luar V9, dan pengaturan sorotan kamera otomatis yang lebih pintar.
- Simulasi sampai malam mengikuti jadwal V8/V9; ritme harian tidak dirombak.
- Kejadian bersifat panjang (puluhan detik nyata), sengaja agar tidak bertumpuk.
