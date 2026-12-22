/* event_dialogues.js – percakapan KONTEKSTUAL untuk kejadian baru V9 (AC, hujan, atap bocor, sampah, toilet, dokumen, tinta, lampu, galon, bantuan rekan, dll).
   Tiap kunci = satu "beat" dengan beberapa varian utuh (pertanyaan -> jawaban -> tanggapan -> penyelesaian). Format sama dengan dlg_events.js. Data dummy simulasi. */
const S=(...a)=>a.join('\n');
export default {
/* ---------- AC MATI ---------- */
'evt:ac.start':[S('a1','A: Aduh, panas sekali.','B: AC-nya mati lagi?','A: Iya, nggak keluar angin sama sekali.'),
 S('a2','A: {B}, kok ruangan mendadak gerah ya?','B: Coba lihat remotnya, mungkin cuma mati sendiri.','A: Sudah saya tekan berkali-kali, nggak nyala.'),
 S('a3','A: Lho, AC-nya berhenti.','B: Pantas keringetan dari tadi.','A: Sudah coba dinyalakan ulang?','B: Sudah. Tetap nggak mau.')],
'evt:ac.report':[S('r1','A: Halo, bagian umum? AC ruangan kami mati, mohon dicek.'),S('r2','A: Selamat {salam}, mau lapor AC mati di area kerja. Bisa tolong dicek?'),S('r3','A: Halo, ini AC-nya bermasalah. Sepertinya perlu diperiksa teknisi.')],
'evt:ac.ob':[S('o1','A: Mas Wawan, tolong cek AC-nya ya.','B: Baik, Pak. Saya periksa dulu filter dan remotnya.','A: Kalau perlu teknisi, kabari ya.','B: Siap, nanti saya laporkan ke bagian terkait.'),
 S('o2','A: Mas, AC-nya mati dari tadi.','B: Sebentar saya cek, mungkin sekering atau remotnya.','A: Terima kasih, Mas.'),
 S('o3','A: Mas Wawan, bisa dilihat AC-nya?','B: Bisa, Bu. Saya cek dulu. Sepertinya memang harus teknisi.','A: Kalau begitu tolong dilaporkan ya.')],
'evt:ac.chatter':[S('c1','A: Panas banget, nih.','B: Kipas-kipas pakai kertas dulu aja.','A: Semoga teknisinya cepat datang.'),
 S('c2','A: Sudah coba dinyalakan ulang?','B: Sudah, tapi nggak ada tanda-tanda hidup.','A: Sepertinya perlu diperiksa teknisi.'),
 S('c3','A: Pekerjaan jadi nggak fokus kalau segerah ini.','B: Iya. Minum air dingin dulu yuk.','A: Boleh, nanti gantian.')],
'evt:ac.fixed':[S('f1','A: Nah, anginnya keluar lagi. Adem.','B: Alhamdulillah, tadi hampir meleleh.'),S('f2','A: AC-nya sudah normal, ya.','B: Iya, teknisinya sudah selesai. Lanjut kerja lagi.'),S('f3','A: Akhirnya dingin juga.','B: Kerja jadi enak lagi.')],
/* ---------- HUJAN ---------- */
'evt:rain.start':[S('r1','A: Wah, hujannya deras sekali.','B: Iya, tiba-tiba gelap. Semoga tidak banjir.'),S('r2','A: {B}, lihat ke luar. Hujan deras.','B: Pantas tadi mendung. Jemuran orang rumah aman nggak ya.'),S('r3','A: Suaranya sampai terdengar di dalam.','B: Atapnya semoga tidak bocor.')],
'evt:rain.chatter':[S('c1','A: Kalau hujan begini, pengiriman bisa terlambat.','B: Iya, jalan pasti licin. Semoga sopirnya hati-hati.'),S('c2','A: Dingin, enaknya minum teh hangat.','B: Setuju. Nanti istirahat kita buat.'),S('c3','A: Lantai teras pasti basah.','B: Nanti Mas Dedi pasti sibuk mengepel.')],
'evt:rain.end':[S('e1','A: Hujannya sudah reda.','B: Syukurlah. Udaranya jadi segar.'),S('e2','A: Akhirnya berhenti.','B: Tinggal genangan di teras.')],
'evt:leak.start':[S('l1','A: Eh, ada air menetes dari atap teras!','B: Bocor! Cepat kabari OB, nanti ada yang terpeleset.'),S('l2','A: {B}, lantainya basah di dekat toilet.','B: Atapnya bocor ternyata. Tolong beri tanda dulu.'),S('l3','A: Ada tetesan air jatuh terus-terusan.','B: Ini atap bocor saat hujan. Perlu dilaporkan.')],
'evt:leak.ob':[S('o1','A: Mas Dedi, atap teras bocor, lantainya basah.','B: Waduh, sebentar saya ambil alat pel dan pasang rambu licin.','A: Hati-hati ya, Mas.'),S('o2','A: Mas, ada genangan air di teras.','B: Siap, Pak. Saya pel sekarang supaya tidak ada yang jatuh.'),S('o3','A: Mas Dedi, tolong lantai yang bocor dipel ya.','B: Baik, Bu. Nanti saya laporkan juga ke bagian umum.')],
'evt:leak.fixed':[S('f1','A: Lantainya sudah kering.','B: Iya, tinggal laporan perbaikan atap ke bagian terkait.'),S('f2','A: Sudah aman, nggak menetes lagi.','B: Syukur. Tadi sempat kuatir.')],
/* ---------- SAMPAH ---------- */
'evt:trash.start':[S('t1','A: Mas Dedi, tempat sampah di teras sudah penuh.','B: Iya, Pak. Saya angkut sekarang, nanti saya ganti kantongnya.'),S('t2','A: Mas, sampahnya menumpuk di lorong.','B: Maaf, Pak. Saya kumpulkan dulu dan minta bantuan Wawan.'),S('t3','A: Mas Dedi, ada sampah menumpuk di dekat teras.','B: Siap, saya angkut sekarang.')],
'evt:trash.done':[S('d1','A: Sampah di teras sudah saya angkut.','B: Oke, Mas. Kantong baru sudah saya pasang. Troli saya bawa ke belakang.'),S('d2','A: Semua tempat sampah sudah kosong.','B: Bagus. Nanti sore kita cek lagi.'),S('d3','A: Sudah selesai, Mas.','B: Mantap. Sekarang ke lorong ya.')],
/* ---------- TOILET ---------- */
'evt:toilet.start':[S('t1','A: Mas Dedi, tolong toiletnya dibersihkan ya. Agak kotor.','B: Baik, Pak. Saya ambil perlengkapan dulu.'),S('t2','A: Mas, toilet sudah perlu dicek.','B: Siap, saya bersihkan sekarang. Mohon tunggu sebentar kalau ada antrean.'),S('t3','A: Mas Dedi, lantai toilet basah.','B: Sebentar, saya pel dan pasang tanda.')],
'evt:toilet.done':[S('d1','A: Toilet sudah bersih, Pak. Silakan dipakai.','B: Terima kasih, Mas.'),S('d2','A: Sudah saya bersihkan dan cek sabunnya.','B: Mantap, Mas Dedi.')],
/* ---------- DOKUMEN ---------- */
'evt:doclost.ask':[S('d1','A: {B}, lihat map berkas biru tadi nggak?','B: Terakhir ada di mejamu kan?','A: Nggak ada. Saya cek lemari arsip dulu.'),S('d2','A: Waduh, satu dokumen hilang.','B: Hilang bagaimana? Coba ingat terakhir kamu taruh di mana.','A: Mungkin masih di arsip.'),S('d3','A: {B}, dokumen yang kemarin saya taruh ke mana ya?','B: Coba cari di rak arsip dulu.','A: Baik, saya cek.')],
'evt:doclost.found':[S('f1','A: Ketemu! Terselip di bagian arsip.','B: Syukurlah. Lain kali beri penanda.'),S('f2','A: Ini dia dokumennya.','B: Nah. Segera dikembalikan ke map supaya tidak hilang lagi.'),S('f3','A: Dokumen sudah ketemu.','B: Alhamdulillah, deadline masih aman.')],
'evt:docwrong':[S('w1','A: Lho, nomor dokumen ini kok beda dengan data.','B: Mungkin salah input waktu pengetikan.','A: Iya, perlu dikoreksi.'),S('w2','A: {B}, jumlahnya tidak sama dengan surat jalan.','B: Coba dicek lagi angkanya.','A: Betul, ada salah ketik di kolom jumlah.'),S('w3','A: Ada yang aneh dengan datanya.','B: Mana, saya lihat. Oh, tanggalnya salah input.')],
'evt:docwrong.fix':[S('f1','A: Sudah saya koreksi. Tolong dicek ulang.','B: Sudah sesuai sekarang.'),S('f2','A: Data diperbaiki dan disimpan.','B: Oke. Nanti catatan koreksinya diarsipkan.'),S('f3','A: Selesai, sekarang angkanya cocok.','B: Bagus. Lain kali kita cek dua kali.')],
/* ---------- TINTA ---------- */
'evt:ink.start':[S('i1','A: Hasil cetaknya pudar. Tintanya habis.','B: Printer kehabisan tinta ya?','A: Iya, lampu indikatornya merah.'),S('i2','A: {B}, printer berhenti mencetak.','B: Coba lihat panel. Kemungkinan tintanya habis.','A: Betul, perlu isi ulang.'),S('i3','A: Printernya minta ganti tinta.','B: Stok tinta ada di troli perlengkapan, tanya OB.')],
'evt:ink.ob':[S('o1','A: Mas Wawan, tinta printer habis. Ada stok cadangan?','B: Ada, Pak. Saya cek di troli perlengkapan dulu.'),S('o2','A: Mas, tolong dicek stok tinta ya.','B: Siap. Kalau habis saya catat untuk permintaan barang.')],
'evt:ink.done':[S('d1','A: Tinta sudah saya ganti, Pak. Silakan dicoba cetak.','B: Terima kasih, Mas. Sudah bagus hasilnya.'),S('d2','A: Ini tinta baru. Stok cadangan tinggal satu.','B: Oke, nanti kami ajukan pembelian.')],
/* ---------- LAMPU ---------- */
'evt:lamp.start':[S('l1','A: Lampu ruangan kita mati satu.','B: Pantas agak redup. Mungkin sudah rusak.','A: Perlu diganti.'),S('l2','A: {B}, lampunya berkedip terus lalu padam.','B: Sepertinya lampunya putus.'),S('l3','A: Di sini jadi gelap sebelah.','B: Kita minta OB ganti lampu.')],
'evt:lamp.ob':[S('o1','A: Mas Wawan, lampu di ruangan kami rusak. Bisa diganti?','B: Bisa, Pak. Saya cek stok lampu dulu dan bawa tangga.'),S('o2','A: Mas, ada lampu yang putus.','B: Siap. Saya periksa dan ganti sekarang.')],
'evt:lamp.fixed':[S('f1','A: Nah, terang lagi.','B: Lebih enak untuk membaca dokumen.'),S('f2','A: Lampunya sudah diganti.','B: Cepat juga kerjanya Mas Wawan.')],
/* ---------- BANTUAN REKAN ---------- */
'evt:help.ask':[S('h1','A: {B}, boleh minta tolong lihat berkas ini sebentar?','B: Boleh, bagian mana yang bingung?','A: Ini, kolom totalnya.'),S('h2','A: {B}, saya agak kesulitan dengan format laporan ini.','B: Sini saya bantu, saya lihat dulu.'),S('h3','A: {B}, tolong bantu cek ejaan nama di dokumen ini.','B: Siap, saya baca dulu.')],
'evt:help.done':[S('d1','A: Terima kasih banyak, sudah jelas.','B: Sama-sama. Kalau ada lagi bilang aja.'),S('d2','A: Beres, saya lanjutkan.','B: Oke, semangat.'),S('d3','A: Makasih ya, jadi cepat selesai.','B: Santai, kita kan satu tim.')],
/* ---------- GALON (OB) ---------- */
'evt:galon.notice':[S('g1','A: Galon di dekat kantor sudah habis.','B: Lho, tadi pagi baru diisi.','A: Habis, airnya cuma bunyi gluk-gluk.'),S('g2','A: {B}, air minumnya habis.','B: Panggil OB aja, Mas Wawan biasanya sigap.'),S('g3','A: Mau ambil minum, galonnya kosong.','B: Telepon Mas Wawan ya.')],
'evt:galon.call':[S('c1','A: Mas Wawan, galon sudah habis. Tolong diganti ya.','B: Siap, Pak. Saya ambil galon cadangan dulu.'),S('c2','A: Mas, galon di teras kosong.','B: Baik, Bu. Saya ke sana sekarang.'),S('c3','A: Mas Wawan, air galonnya habis.','B: Oke. Saya cek stok cadangan, lalu saya ganti.')],
'evt:galon.done':[S('d1','A: Sudah saya ganti, tinggal satu cadangan.','B: Terima kasih, Mas.'),S('d2','A: Galon baru sudah terpasang. Silakan.','B: Wah cepat. Makasih ya, Mas Wawan.'),S('d3','A: Beres, Pak. Nanti saya catat stoknya.','B: Sip, jangan sampai kehabisan lagi.')],
/* ---------- KOMPUTER RUSAK & PRINTER ---------- */
'evt:pc.cable':[S('c1','A: Coba saya cek kabel power dan VGA-nya.','B: Sudah kencang belum? Kadang longgar.','A: Sudah, tetap mati.'),S('c2','A: Saya cabut-colok kabelnya dulu.','B: Cek juga stopkontaknya.','A: Colokan aman. Berarti bukan di situ.'),S('c3','A: Monitornya mati total. Kabelnya longgar nggak ya?','B: Coba kencangkan.','A: Sudah. Nggak ada perubahan.')],
'evt:pc.report':[S('r1','A: Halo, bagian IT? Komputer saya rusak, mohon dibuatkan laporan kerusakan.'),S('r2','A: Saya mau lapor komputer meja saya mati total. Nomor aset menyusul.'),S('r3','A: Tolong dicatat ya, monitor dan CPU saya bermasalah.')],
'evt:printer.help':[S('h1','A: Kertasnya nyangkut di rol.','B: Cabut pelan-pelan, jangan ditarik paksa.','A: Oke, sudah keluar.'),S('h2','A: Printernya macet lagi.','B: Buka penutup belakangnya, cek kertas.'),S('h3','A: Ada lembar yang kusut di dalam.','B: Ambil pelan-pelan. Pakai kertas yang rata ya.')],
'evt:printer.fixed':[S('f1','A: Sudah bisa cetak lagi.','B: Syukurlah. Hasilnya sudah keluar?','A: Sudah, saya ambil.'),S('f2','A: Printer normal kembali.','B: Oke, lanjutkan cetakannya.')],
'evt:net.coord':[S('n1','A: Internet mati, dokumen online belum bisa dikirim. Admin bisa siapkan manual?','B: Bisa. Kami buat dokumen manual dulu.','A: Nanti kami antar fisiknya.'),S('n2','A: Divisi Admin, sistem belum bisa dibuka. Pakai form manual dulu ya.','B: Siap, formnya saya siapkan.'),S('n3','A: Sambil menunggu koneksi, kami catat manual dulu.','B: Setuju, nanti kami input setelah internet pulih.')]
};
