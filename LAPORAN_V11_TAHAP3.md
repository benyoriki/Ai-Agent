# Tahap 3: Kamera (Bagian 1)
File: script.js, settings.js.
- Preset DEFAULT_OFFICE_VIEW (depan-samping) untuk saat dibuka dan Reset Camera.
- Default camMode=free, autoTour=false. Data lama di LocalStorage dipaksa manual, preferensi lain tidak diubah.
- Sentuhan, klik, scroll, gerakan mouse, dan zoom menghentikan Auto Tour/Rotate.

Lolos uji (Chromium headless 390x844 dan 1366x768): tur mati saat dibuka, gerakan mouse menghentikan tur, tur tetap mati setelah refresh, tanpa error JavaScript.
Belum diuji: drag/shift-drag, gestur dua jari, hasil visual tombol Reset, HP Android asli.
Catatan: di HP, ujung jalan dekat gerbang sedikit di luar bingkai. Satu ketukan pada karakter/ruangan tetap memfokuskan kamera (fitur lama).
Belum dikerjakan: Bagian 2-9.
