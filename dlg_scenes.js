/* dlg_scenes.js – percakapan ambient V8 (bahasa kantor sehari-hari, data dummy).
   Format: baris pertama "tag @jam-jam *bobot"; baris berikutnya "A: kalimat". {B}/{A}/{C} = sapaan peserta, {salam} = pagi/siang/sore,
   {x|y} = pilihan acak. Satu adegan = satu alur utuh (tidak dicampur acak), jadi tanya-jawab selalu nyambung. */
export default {
snd:[
`sarapan @8-10
A: {salam}, {B}. Udah sarapan belum?
B: Udah, tadi cuma gorengan sama kopi. Kamu?
A: Sama, belum sempat makan nasi. Nanti aja pas istirahat.`,
`ritase pagi @8-11
A: {B}, ritase pagi udah masuk semua?
B: Baru dua yang lapor, sisanya masih di jalan.
A: Oke, nanti saya kabari yang belum. Biasanya telat gara-gara macet.
B: Iya, tadi katanya ada perbaikan jalan di tol.`,
`surat jalan hilang @9-16
A: {B}, surat jalan tujuan Bekasi kemarin kamu taruh di mana ya?
B: Lho, bukannya sudah di map biru?
A: Udah saya cari di situ, nggak ada.
B: Coba cek lemari arsip di teras, mungkin kebawa Admin.
A: Oke, saya cek ke sana dulu.`,
`selisih barang @9-16
A: {B}, hitungan barang kiriman Karawang kok selisih dua koli ya?
B: Dua? Coba cek lagi surat jalan sama daftar muatnya.
A: Udah dua kali. Kayaknya driver lupa nurunin.
B: Hubungi drivernya dulu aja, jangan sampai kena komplain.`,
`driver telat @9-15
A: {B}, drivernya Pak Slamet belum balik juga?
B: Belum. Terakhir telepon katanya ban bocor di Cikampek.
A: Waduh, ya sudah. Jadwal kirim sore kita geser ya.
B: Siap, nanti saya update di sistem.`,
`laporan harian @15-17
A: {B}, laporan harian SND udah kamu rekap?
B: Tinggal ritase terakhir. Sebentar lagi beres.
A: Oke, kirim ke saya sebelum jam lima ya.
B: Siap.`,
`ngantuk @13-15
A: Hoaaam. Ngantuk banget habis makan.
B: Sama. Kopi lagi yuk, nanti aja jam tiga.
A: Boleh. Kerjaan belum banyak gerak nih.`,
`jumat berkah @9-12 *.6
A: {B}, hari ini ada yang bawa kue nggak?
B: Katanya Mbak Siti bawa risoles dari rumah.
A: Mantap. Nanti saya ke teras kalau udah ada.`,
`pulang cepat @15-17
A: {B}, kamu pulang naik motor kan? Hujan nggak ya nanti?
B: Mudah-mudahan nggak. Jas hujan saya ketinggalan di rumah.
A: Pinjam punya saya aja, ada dua di jok.`,
`libur @10-16 *.6
A: {B}, akhir bulan nanti kamu ambil cuti?
B: Rencananya iya, mau pulang kampung dua hari.
A: Enak. Bilang dulu ke Pak Budi biar jadwal kirim diatur.`
],
admin:[
`arsip numpuk @9-16
A: {B}, map arsip bulan lalu masih numpuk di meja ya?
B: Iya, belum sempat dirapikan. Besok aja sekalian label ulang.
A: Jangan sampai ketuker sama dokumen yang baru.`,
`input data @9-16
A: {B}, kamu udah input faktur yang kemarin sore?
B: Udah, tinggal tiga lembar yang tanda tangannya belum lengkap.
A: Oke, nanti saya minta ke bagian SND.`,
`printer @9-16
A: {B}, printer kok nggak mau narik kertas ya?
B: Coba buka trayinya, biasanya ada kertas nyangkut.
A: Nah ini. Ya ampun, lipatannya sampai tiga.
B: Hehe, itu printer kantor, sabar aja.`,
`stempel @9-16
A: {B}, lihat stempel basah nggak? Perasaan tadi di sini.
B: Coba di laci bawah, kemarin kamu simpan di situ.
A: Ketemu! Makasih. Hampir panik.`,
`email vendor @9-15
A: {B}, vendor balas email katanya invoice kita belum diterima.
B: Lho, perasaan udah saya kirim Senin.
A: Coba cek folder terkirim, siapa tahu salah alamat.
B: Iya, saya cek sekarang.`,
`scan @9-16
A: {B}, hasil scan kemarin ada di folder mana?
B: Di folder bersama, namanya scan tanggal. Jangan lupa ganti nama ya.
A: Iya, iya. Nanti saya rapikan.`,
`jam makan @11-13
A: {B}, hari ini makan apa? Saya lagi bingung.
B: Pesan online aja, nasi padang depan lagi promo.
A: Boleh deh. Tolong catat pesanan saya juga ya.`,
`lembur @15-17
A: {B}, kamu lembur nggak hari ini?
B: Kayaknya iya, laporan bulanan belum selesai.
A: Saya temenin sampai jam enam deh, sekalian nunggu macet reda.`,
`tinta @9-16 *.7
A: {B}, tinta printernya sisa dikit. Stok baru udah ada?
B: Belum, saya ajukan ke pembelian kemarin. Katanya minggu depan.
A: Duh, ya sudah, hemat-hemat dulu.`
],
kasir:[
`rekap kas @9-16
A: {B}, rekap kas hari ini kok beda sepuluh ribu ya?
B: Coba cek lagi uang kembalian tadi pagi.
A: Iya kayaknya di situ. Saya hitung ulang.`,
`transfer belum masuk @9-16
A: {B}, transfer dari pelanggan tadi pagi udah masuk mutasi?
B: Belum kelihatan. Mungkin bank-nya lagi lambat.
A: Nanti saya cek ulang jam sebelas.`,
`nota hilang @9-16
A: {B}, nota bensin kemarin ada di kamu nggak?
B: Ada, saya selipin di map biru bareng bukti transfer.
A: Pantesan saya cari-cari. Makasih, ya.`,
`uang receh @9-15
A: {B}, stok uang receh habis nih. Ada tukar uang?
B: Saya ada dua puluh ribuan recehan, ambil aja.
A: Oke, nanti saya ganti sore.`,
`laporan biaya @14-17
A: {B}, biaya operasional bulan ini naik ya?
B: Iya, gara-gara solar sama perbaikan truk.
A: Ya sudah, kita catat rinci aja biar gampang dijelaskan.`,
`pembayaran vendor @9-15
A: {B}, pembayaran vendor yang jatuh tempo hari ini udah diproses?
B: Udah, tinggal menunggu persetujuan dari atas.
A: Oke, kabari kalau sudah cair.`,
`ngantuk kasir @13-15
A: {B}, saya ngantuk banget. Kopi dong.
B: Di teras ada kopi sachet. Ambil aja.
A: Makasih, saya ke sana bentar.`,
`gajian @14-17 *.5
A: {B}, sebentar lagi gajian ya, kerjaan makin numpuk.
B: Namanya akhir bulan. Rekap payroll dulu, baru bisa tenang.
A: Betul. Semangat!`
],
security:[
`patroli @8-12
A: {B}, area depan aman?
B: Aman, Pak. Tadi cuma ada tukang galon lewat.
A: Oke, nanti saya keliling lagi.`,
`kopi pos @8-12
A: {B}, kopi udah habis? Saya bikin lagi.
B: Boleh, jangan terlalu manis ya.
A: Siap. Sambil jaga biar nggak ngantuk.`,
`buku tamu @9-15
A: {B}, buku tamu hari ini baru dua orang ya?
B: Iya. Truk dan van masih nanti siang.
A: Oke, tolong catat jamnya yang rapi.`,
`cuaca @9-16
A: {B}, kayaknya mau hujan. Langit di arah gerbang gelap.
B: Iya, angin juga mulai kencang. Jemuran satpam aman?
A: Hehe, aman. Cuma jas hujan yang saya siapkan.`,
`ganti shift @15-17
A: {B}, nanti pulang jam berapa?
B: Jam lima, setelah serah terima laporan.
A: Jangan lupa tanda tangan buku jaga.`,
`lampu jalan @9-17 *.7
A: {B}, lampu jalan dekat gerbang kok redup ya?
B: Iya, kemarin udah saya laporkan ke bagian umum.
A: Oke, kita pantau aja dulu.`
],
teras:[
`istirahat @9-11
A: Akhirnya bisa duduk. Capek banget pagi ini.
B: Iya, kerjaan masuk terus. Minum dulu.
A: Teh hangat aja, biar nggak kebanyakan kopi.`,
`makan siang @12-13
A: Makan apa hari ini, {B}?
B: Nasi ayam bakar. Kamu?
A: Bekal dari rumah, telur dadar sama sambal. Mau coba?
B: Boleh, sedikit aja.`,
`cuaca teras @9-16
A: Anginnya enak ya di sini.
B: Iya, adem. Tapi katanya sore mau hujan.
A: Waduh, motor saya di parkiran terbuka.`,
`macet @15-17
A: {B}, pulangnya lewat mana nanti? Katanya Jalan Raya macet.
B: Saya lewat tol aja, lebih jauh tapi jalan terus.
A: Iya, mending gitu daripada kejebak.`,
`kopi habis @9-16
A: Lho, kopinya habis?
B: Habis, tadi yang terakhir saya ambil. Maaf ya.
A: Ya sudah, saya beli di warung depan. Mau titip?`,
`galon @9-16
A: {B}, galonnya kosong. Siapa yang ganti?
B: Giliran siapa ya? Saya kemarin udah.
A: Ya sudah, saya panggil Pak Agus aja, dia kuat angkat.`,
`pesan makan @11-12
A: Ada yang mau pesan online? Saya pesan, biar sekalian.
B: Saya ikut, ayam geprek level dua.
A: Oke, nanti ongkirnya dibagi.`,
`pulang kampung @10-16 *.6
A: Lebaran nanti kamu mudik, {B}?
B: Insya Allah. Tiket udah saya pantau dari sekarang.
A: Rajin amat. Saya masih bingung.`,
`ulang tahun @10-16 *.5
A: Katanya hari ini ada yang ulang tahun?
B: Iya, Mbak Putri. Tapi dia pura-pura lupa.
A: Nanti kita beli kue kecil aja, ya.`
],
musola:[
`musola @11-16
A: Udah wudu? Ayo, sudah masuk waktunya.
B: Sebentar, ambil sajadah dulu.
A: Santai aja, saya tunggu.`
],
'x:snd>admin':[
`dokumen ke admin @9-16
A: {B}, dokumen pengiriman pagi bisa diinput sekarang?
B: Boleh, taruh aja di meja. Nanti saya proses.
A: Makasih ya. Kalau ada yang kurang kabari.`,
`koreksi nopol @9-16
A: {B}, nomor polisi di invoice kemarin kurang satu huruf.
B: Oh iya? Coba lihat. Waduh, betul.
A: Nggak apa-apa, tolong dikoreksi aja ya.`
],
'x:admin>snd':[
`tanda terima @9-16
A: {B}, tanda terima yang kemarin belum ada tanda tangannya.
B: Wah iya, lupa. Nanti saya minta ke drivernya.
A: Oke, secepatnya ya. Mau saya arsipkan.`
],
'x:admin>kasir':[
`invoice ke kasir @9-16
A: {B}, invoice vendor sudah saya teruskan ke Kasir.
B: Terima kasih, nanti saya cek nominalnya.
A: Kalau ada selisih, kabari ya.`
],
'x:kasir>admin':[
`bukti bayar @9-16
A: {B}, bukti transfer tadi mohon dicatat dan diarsipkan.
B: Oke, taruh di map pembayaran ya.
A: Siap, makasih.`
],
'x:security>snd':[
`kendaraan gerbang @9-16
A: {B}, ada kendaraan menunggu di gerbang, dokumennya sudah siap?
B: Sudah, silakan masuk. Nanti sopirnya ke ruangan saya.
A: Siap, saya persilakan.`
],
'x:snd>security':[
`kendaraan keluar @9-16
A: {B}, truk tadi boleh keluar, dokumen sudah lengkap.
B: Baik, saya siapkan gerbangnya.
A: Makasih, Pak.`
],
'solo:snd':[
`s1 @8-17
A: Hmm, selisihnya di mana ya...`,
`s2 @8-17
A: Telepon driver dulu, ah.`,
`s3 @8-17
A: Aduh, map-nya di mana sih.`,
`s4 @13-15
A: Ngantuk... kopi, kopi.`,
`s5 @8-10
A: Semangat pagi. Satu per satu.`
],
'solo:admin':[
`s1 @8-17
A: Ini harus dicetak rangkap tiga...`,
`s2 @8-17
A: Nomor invoice-nya yang mana, ya?`,
`s3 @8-17
A: Printer, jangan macet dong.`,
`s4 @15-17
A: Tinggal sedikit lagi, habis ini pulang.`
],
'solo:kasir':[
`s1 @8-17
A: Dua juta sekian... kok nggak ketemu ya.`,
`s2 @8-17
A: Bukti transfernya mana ya tadi.`,
`s3 @13-15
A: Hoam... jangan salah input, jangan salah input.`,
`s4 @15-17
A: Tutup buku dulu, nanti tinggal rekap.`
],
'solo:security':[
`s1 @8-17
A: Aman terkendali.`,
`s2 @8-17
A: Truknya belum datang juga.`,
`s3 @13-15
A: Panas banget siang ini.`,
`s4 @8-17
A: Catat dulu jamnya biar rapi.`
]
};
