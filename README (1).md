# KANTOR ANGEN AI – Virtual Office Simulation
Prototype simulasi lokal (bukan AI sungguhan). Three.js via CDN, tanpa backend/API.

## Audit otomatis
Jalankan `node audit.mjs` (butuh Node 18+) untuk menguji jalur karakter terhadap dinding/furnitur. Di browser: ketik `__audit()` di console.

## Upload ke GitHub Pages
1. Buat repository baru, upload `index.html`, `style.css`, `script.js`, `README.md`.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Buka `https://USERNAME.github.io/NAMA-REPO/`.
Uji lokal: jalankan `python3 -m http.server` lalu buka `http://localhost:8000` (ES module tidak jalan lewat file://).

## Kontrol kamera
AUTO TOUR (kanan→kiri), PAUSE/RESUME, RESET, FREE VIEW. Manual ala game: scroll/pinch zoom ke arah kursor, tahan tombol ＋/－, W/S zoom, A/D geser, Q/E putar, Shift = cepat. Klik karakter untuk mengikuti & melihat detail.
