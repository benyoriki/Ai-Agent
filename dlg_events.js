/* dlg_events.js – adegan untuk kejadian kantor (mati listrik, internet mati, komputer rusak/lemot Windows 7, antrean toilet,
   cari berkas, printer, dll.). Tiap kunci = satu "beat" dengan beberapa varian utuh. Data dummy simulasi. */
export default {
/* ---------- MATI LISTRIK ---------- */
'evt:blackout.start':[
`p1
A: Lho, kok mati lampu?
B: Iya nih, komputer saya langsung mati. Belum sempat disimpan!
A: Waduh, PLN padam lagi kayaknya.`,
`p2
A: Eh, eh, layarnya mati semua!
B: Listrik padam, {A}. Coba lihat ke luar.
A: Mati satu kantor ternyata.`,
`p3
A: Astaga, baru aja mau simpan file...
B: Tenang, Excel biasanya ada auto-recover.
A: Semoga ya. Ini kan masih Windows 7.`
],
'evt:blackout.panel':[
`p1
A: Pak Agus, tolong cek panel listrik di depan kasir ya.
B: Siap, Pak. Saya cek MCB-nya dulu.`,
`p2
A: Pak Agus, listrik padam. Bisa dicek panelnya?
B: Baik, saya ke sana sekarang.`
],
'evt:blackout.chatter':[
`c1
A: Sampai kapan ya matinya?
B: Nggak tahu. Udah telepon PLN belum?
A: Kata Pak Hendra, satu kompleks padam.`,
`c2
A: Untung baterai HP masih penuh.
B: Iya, buat senter juga. Ruangan jadi agak gelap.
A: Sambil nunggu, rapikan berkas manual aja.`,
`c3
A: Kerjaan jadi nggak bisa lanjut ya.
B: Ya mau gimana lagi. Istirahat aja dulu sebentar.
A: Boleh, minum teh sambil nunggu.`
],
'evt:blackout.restore':[
`p1
A: Nyala! Alhamdulillah listrik nyala lagi.
B: Wah iya. Komputer saya mulai restart sendiri.
A: Pelan-pelan aja, jangan dipaksa.`,
`p2
A: Akhirnya terang lagi. Lama juga ya.
B: Iya. Sekarang tinggal nunggu komputer hidup.
A: Windows 7 kalau habis mati listrik suka lama.`
],
'evt:boot.wait':[
`p1
A: Lama banget bootingnya. Logonya muter-muter terus.
B: Sabar, namanya juga Windows 7. Udah tua.
A: Kapan ya kita upgrade ke yang baru?`,
`p2
A: Masih "Starting Windows" ini...
B: Saya juga. Mending ambil air minum dulu.
A: Betul, balik-balik udah nyala.`
],
'evt:boot.done':[
`p1
A: Akhirnya nyala. Datanya aman nggak?
B: Aman, untung tadi sempat saya simpan.
A: Syukurlah. Lanjut kerja.`,
`p2
A: Udah hidup lagi. Tapi aplikasinya lemot banget.
B: Iya, lagi loading semua. Tunggu lima menit.
A: Ya ampun.`
],
/* ---------- INTERNET MATI ---------- */
'evt:net.start':[
`p1
A: Internetnya mati ya? Dari tadi loading terus.
B: Iya, di saya juga. Coba cek lampu modemnya.
A: Merah. Kayaknya putus dari provider.`,
`p2
A: Aplikasi tracking nggak bisa dibuka nih.
B: Internetnya down. Saya juga nggak bisa kirim email.
A: Duh, padahal lagi butuh data pengiriman.`,
`p3
A: Mutasi bank nggak bisa dibuka. Internetnya putus?
B: Kayaknya. Dari tadi muter-muter aja.
A: Ya sudah, tunggu dulu. Nggak bisa cek transfer.`
],
'evt:net.call':[
`p1
A: Halo, dengan layanan internet ya? Internet kantor kami mati sejak tadi.
A: Iya, lampu modem merah. Mohon dicek ya.`,
`p2
A: Halo, Mbak. Koneksi di kantor kami putus. Bisa dibantu cek?
A: Baik, saya tunggu kabar teknisinya.`
],
'evt:net.chatter':[
`c1
A: Gimana, udah ditelepon providernya?
B: Udah. Katanya ada gangguan kabel di area kita.
A: Berapa lama?
B: Perkiraan satu jam.`,
`c2
A: Ya ampun, hotspot HP aja deh buat kirim yang penting.
B: Pakai punya saya aja. Kuotanya masih banyak.
A: Makasih, selamat.`,
`c3
A: Untung data utama ada di komputer lokal.
B: Iya, yang online aja yang tertunda.
A: Nanti kita kirim ulang kalau sudah nyala.`
],
'evt:net.restore':[
`p1
A: Internetnya nyala lagi!
B: Alhamdulillah. Langsung kirim email yang tertunda.
A: Sama, mutasi bank juga jalan lagi.`,
`p2
A: Udah normal nih. Aplikasi tracking bisa dibuka.
B: Mantap. Kita kejar yang tertinggal tadi.
A: Siap.`
],
'evt:net.cashier':[
`p1
A: Tadi ada pelanggan tanya konfirmasi transfer, belum bisa cek.
B: Bilang aja ditunggu setengah jam ya.
A: Iya, saya sampaikan.`
],
/* ---------- KOMPUTER RUSAK (BLUE SCREEN) ---------- */
'evt:pc.dead':[
`p1
A: Waduh, komputer saya blue screen!
B: Coba restart, {A}. Biasanya sembuh.
A: Udah, muncul lagi tulisan error.
B: Kita panggil teknisi aja.`,
`p2
A: {B}, layar saya biru semua, ada tulisan STOP.
B: Waduh, jangan dimatikan paksa dulu. Simpan apa yang bisa.
A: Nggak bisa disimpan. Hilang deh kerjaan setengah jam.`,
`p3
A: Komputer saya mati total. Nggak mau nyala.
B: Coba cabut colokan, tunggu semenit, colok lagi.
A: Oke, saya coba.`
],
'evt:pc.call':[
`p1
A: Halo, Pak teknisi? Komputer di kantor kami blue screen, bisa dicek?
A: Baik, besok pagi ya. Terima kasih, Pak.`
],
'evt:pc.borrow':[
`p1
A: {B}, saya numpang komputermu dulu ya, punyaku lagi rusak.
B: Boleh, pakai aja. Jangan banyak jendela ya, lemot.
A: Makasih. Cuma sebentar kok.`
],
'evt:pc.fixed':[
`p1
A: Nyala lagi! Tadi cuma RAM-nya kendor kata teknisi.
B: Alhamdulillah. Lain kali jangan dipaksa.
A: Iya, saya sudah kapok.`
],
/* ---------- KOMPUTER LEMOT (WINDOWS 7) ---------- */
'evt:lag.start':[
`p1
A: Ya ampun, lemot banget. Excel-nya "tidak merespons".
B: Windows 7 emang gitu, dikit-dikit hang.
A: Mau ganti ke Windows 10 tapi komputernya nggak kuat.`,
`p2
A: Buka file satu aja sampai lima menit.
B: Antivirusnya lagi scan kali. Coba tunggu.
A: Tiap hari scan, ya Allah.`,
`p3
A: {B}, komputer kamu juga lemot nggak?
B: Lemot parah. Windows 7 nggak dapat update lagi katanya.
A: Pantesan. Kita udah ketinggalan banget.`,
`p4
A: Kursornya jadi jam pasir terus.
B: Kebanyakan aplikasi dibuka kali. Tutup yang nggak dipakai.
A: Udah. Tetap aja seret.`
],
'evt:lag.chatter':[
`c1
A: Kapan ya kantor ganti komputer baru?
B: Katanya tahun depan, kalau anggarannya cukup.
A: Janji tahun lalu juga gitu.`,
`c2
A: Saya tinggal makan siang aja, biar loading-nya selesai sendiri.
B: Ide bagus. Balik-balik udah kebuka.
A: Hehe.`
],
'evt:lag.fixed':[
`p1
A: Akhirnya jalan lagi. Tadi cuma butuh restart.
B: Restart itu obat segala penyakit.
A: Di Windows 7 sih iya.`
],
/* ---------- ANTREAN TOILET ---------- */
'evt:queue':[
`q1
A: Masih lama ya di dalam?
B: Baru masuk, {A}. Sabar.
A: Aduh, udah kebelet.`,
`q2
A: Antre lagi... Padahal tadi udah ke sini.
B: Toiletnya cuma satu, mau gimana.
A: Kayaknya perlu tambah satu lagi.`,
`q3
A: Siapa di dalam?
B: Saya nggak tahu. Dari tadi belum keluar.
A: Aduh, saya tunggu di sini aja.`
],
'evt:queue.solo':[
`s1
A: Duh, antre.`,
`s2
A: Cepetan dong di dalam...`,
`s3
A: Hmm, saya tunggu di sini aja.`
],
'evt:queue.out':[
`o1
A: Maaf ya, lama. Silakan, {B}.
B: Nggak apa-apa. Makasih.`,
`o2
A: Udah selesai. Hehe, maaf nunggu.
B: Hampir nyerah tadi.`
],
/* ---------- CARI BERKAS ---------- */
'evt:search.ask':[
`p1
A: {B}, map surat jalan Bekasi kemarin kamu lihat nggak?
B: Hmm, bukannya di lemari arsip teras?
A: Coba saya cek. Makasih ya.`,
`p2
A: {B}, dokumen kontrak vendor yang tebal itu di mana, ya?
B: Terakhir saya lihat di lemari arsip, rak paling bawah.
A: Oke, saya ke sana dulu.`,
`p3
A: {B}, faktur bulan lalu kamu simpan di mana?
B: Di arsip teras. Kalau nggak ada, kita cari bareng.
A: Siap, saya cari dulu.`
],
'evt:search.found':[
`p1
A: Ketemu! Nyelip di antara map biru.
B: Nah kan. Makanya jangan taruh sembarangan.
A: Iya, iya. Besok saya kasih label.`,
`p2
A: Alhamdulillah ketemu. Udah hampir nyerah.
B: Syukurlah, tinggal difotokopi aja.
A: Sip.`
],
/* ---------- KEJADIAN LAIN ---------- */
'evt:printer':[
`p1
A: Printernya macet lagi. Kertas nyangkut.
B: Buka tutup belakangnya, tarik pelan-pelan.
A: Sudah. Tapi sekarang tintanya bergaris.`,
`p2
A: Toner habis. Printer minta ganti.
B: Stok toner ada di lemari bawah. Tolong ambil.
A: Oke, saya ganti sekarang.`
],
'evt:galon':[
`p1
A: Airnya habis. Tolong galon baru ya, Pak.
B: Siap, saya angkat sekarang.
A: Makasih, Pak. Hati-hati punggungnya.`
],
'evt:lunch':[
`p1
A: Ojolnya udah sampai di depan. Ada yang pesan ayam geprek?
B: Saya! Ambilkan, ya.
A: Oke. Bayar nanti ya.`
],
'evt:fingerprint':[
`p1
A: Mesin absennya nggak mau baca jari saya.
B: Coba lap jarinya dulu, mungkin berminyak.
A: Udah. Tetap gagal. Ya ampun.`
]
};
