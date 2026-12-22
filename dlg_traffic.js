/* dlg_traffic.js – percakapan sistem antrean kendaraan & driver V9 (>30 topik). H = Security pos, G = Security pemeriksa,
   D = driver, B = staf SND, S = staf Admin. Data dummy simulasi. */
const V=(t,...l)=>t+'\n'+l.join('\n');
const P=(...vs)=>vs.map((v,i)=>V('v'+(i+1),...v));
export default {
'veh:open':P(
 ['H: {salam}, Pak. Silakan maju, palang saya buka.','D: Terima kasih, Pak. Saya masuk pelan-pelan.'],
 ['H: Pak, truknya silakan maju ke garis pemeriksaan.','D: Siap, Pak. Parkirnya di mana nanti?','H: Nanti diarahkan petugas setelah diperiksa.'],
 ['H: Ya, silakan masuk. Hati-hati, ada orang lewat.','D: Baik, Pak.'],
 ['H: Palang saya angkat ya, Pak. Maju sampai garis kuning.','D: Oke, sampai garis kuning.']),
'veh:queue':P(
 ['H: Mohon tunggu sebentar ya, Pak. Masih ada kendaraan di dalam.','D: Siap, Pak. Saya antre di sini.'],
 ['D: Pak, masih lama antreannya?','H: Sebentar lagi, Pak. Giliran Bapak setelah mobil depan.'],
 ['H: Silakan menunggu di belakang garis, Pak. Jangan maju dulu.','D: Baik, Pak, saya tunggu.'],
 ['D: Antre dulu ya, Pak?','H: Betul, Pak. Satu per satu supaya tidak berdesakan.']),
'veh:multi':P(
 ['H: Pak, ada dua kendaraan datang bersamaan. Saya atur antreannya.','G: Oke, Pak. Yang di depan saya periksa dulu.'],
 ['H: Kendaraan menumpuk di gerbang. Kita periksa satu-satu.','G: Siap. Saya mulai dari yang pertama.','H: Saya minta yang lain menunggu di belakang.'],
 ['H: Pak, beberapa driver sedang menunggu. Mohon SND siapkan pemeriksaan berkas.','B: Siap. Kami tunggu driver pertama di ruangan.'],
 ['G: Pak, parkir sudah terisi. Yang lain menunggu dulu.','H: Baik. Saya jelaskan ke driver yang antre.']),
'veh:wait.long':P(
 ['D: Pak, sudah lama saya menunggu. Kira-kira berapa lama lagi?','H: Maaf, Pak. Masih ada pemeriksaan di depan. Sebentar lagi giliran Bapak.'],
 ['D: Pak, saya mengejar jadwal. Bisa didahulukan?','H: Mohon maaf, Pak. Kami melayani sesuai urutan datang.','D: Baik, Pak. Saya tunggu.'],
 ['D: Antreannya panjang ya, Pak.','H: Iya, Pak. Hari ini kendaraan banyak. Terima kasih sudah sabar.'],
 ['D: Sudah hampir setengah jam, Pak.','H: Maaf ya, Pak. Di depan sedang pemeriksaan dokumen. Saya kabari kalau sudah kosong.']),
'veh:doc.missing':P(
 ['D: Waduh, Pak, surat jalannya satu lembar tertinggal.','G: Cari dulu di dashboard atau tas, Pak.','D: Sudah. Nggak ada, sepertinya di kantor pusat.'],
 ['D: Pak, dokumen pengiriman saya kurang.','G: Yang mana, Pak?','D: Tanda terima asli. Saya cari dulu ya.'],
 ['G: Berkasnya belum lengkap, Pak.','D: Iya, saya lupa membawa lembar kedua.','G: Silakan hubungi kantor Bapak untuk mengirim salinannya.'],
 ['D: Aduh, map saya ketinggalan.','G: Tenang, Pak. Cek lagi di kabin, lalu kalau tidak ada kita cari solusi.']),
'veh:doc.fixed':P(
 ['D: Pak, dokumennya ketemu. Terselip di bawah jok.','G: Alhamdulillah. Sini saya cek.'],
 ['D: Sudah dikirim salinannya lewat telepon, Pak.','G: Baik, saya terima. Silakan lanjut parkir.'],
 ['D: Ini lembar yang tadi kurang, Pak.','G: Oke, lengkap. Silakan masuk dan parkir.'],
 ['D: Maaf tadi merepotkan, Pak. Ini sudah lengkap.','G: Tidak apa-apa. Terima kasih sudah dilengkapi.']),
'veh:direct':P(
 ['G: Silakan parkir di area yang ditunjuk, Pak. Setelah itu ke Tim SND.','D: Siap, Pak. Terima kasih.'],
 ['G: Berkas lengkap. Parkir di sebelah sana ya, lalu ke ruang SND.','D: Baik. Nanti saya kembali ke sini.'],
 ['G: Silakan ke Tim SND dengan dokumennya, Pak.','D: Oke. Mobil saya aman di sini?','G: Aman, Pak. Saya awasi.'],
 ['G: Ikuti arah panah ya, Pak. Parkir lalu ke kantor.','D: Siap, Pak.']),
'veh:snd.help':P(
 ['D: Permisi, Pak. Dokumen saya kurang satu lembar. Bisa dibantu?','B: Bisa, Pak. Kami cek dulu di sistem. Mungkin data sudah masuk.'],
 ['D: Mohon bantuannya, Pak. Salinan suratnya belum ada.','B: Nanti kami cetak dari arsip. Tunggu sebentar ya.','D: Terima kasih banyak, Pak.'],
 ['D: Pak, dokumen saya tadi tertinggal. Apa masih bisa diproses?','B: Masih. Kita lengkapi dulu, lalu saya tanda tangani.'],
 ['B: Ada yang belum sesuai, Pak. Kita perbaiki bersama ya.','D: Baik, Pak. Saya bantu apa?']),
'veh:needadmin':P(
 ['B: Berkas dari SND sudah beres. Silakan ke Tim Admin, Pak.','D: Baik, Pak. Admin di sebelah mana?','B: Ruang sebelah kiri, Pak.'],
 ['B: Tinggal arsip di Admin, Pak.','D: Siap, saya ke sana.'],
 ['B: Dokumen ini perlu diarsipkan Admin ya.','D: Oke, saya antar sekarang.'],
 ['B: Silakan ke Admin untuk stempel dan arsip.','D: Baik. Terima kasih, Pak.']),
'veh:adm.skip':P(
 ['B: Sudah selesai di sini, Pak. Tidak perlu ke Admin.','D: Alhamdulillah. Saya langsung ke kendaraan ya.'],
 ['B: Berkasnya lengkap. Cukup sampai sini, Pak.','D: Terima kasih, Pak. Saya pamit.'],
 ['B: Selesai, Pak. Silakan kembali ke kendaraan.','D: Siap, Pak.']),
'veh:final':P(
 ['G: Pemeriksaan akhir ya, Pak. Muatan dan dokumen sudah dibawa semua?','D: Sudah, Pak. Ini salinannya.','G: Oke, silakan keluar. Hati-hati di jalan.'],
 ['G: Sudah beres semua, Pak?','D: Beres. Terima kasih atas bantuannya.','G: Sama-sama, Pak. Silakan, palang saya buka.'],
 ['G: Cek terakhir. Tidak ada barang tertinggal?','D: Tidak ada, Pak.','G: Baik, silakan jalan.'],
 ['G: Terima kasih sudah mengikuti prosedur, Pak. Silakan keluar.','D: Sama-sama, Pak. Sampai ketemu lagi.']),
'veh:tire':P(
 ['D: Pak, ban kiri belakang saya kempis.','G: Aduh. Pelan-pelan, parkir dulu di sebelah. Saya bantu panggil bantuan.'],
 ['D: Ban saya bocor, Pak. Maaf menghalangi jalan.','G: Geser ke pinggir ya. Jangan dijalankan lagi.'],
 ['D: Sepertinya kena paku di jalan tadi, Pak.','G: Iya, jalan di luar memang rusak. Ayo kita lihat dulu.'],
 ['D: Pak, ban saya kempes. Bisa pinjam dongkrak?','G: Ada di pos. Saya ambilkan.']),
'veh:tire.help':P(
 ['D: Terima kasih, Pak. Ban serep sudah saya pasang.','G: Syukur. Cek tekanan anginnya sebelum jalan.'],
 ['G: Sudah selesai, Pak?','D: Sudah. Kerja bareng jadi cepat.','G: Oke, lanjutkan ke pemeriksaan.'],
 ['D: Maaf tadi merepotkan. Antrean di belakang tertahan.','G: Tidak apa-apa, yang penting selamat.'],
 ['D: Ban sudah diganti, Pak. Boleh saya lanjut?','G: Silakan, pelan-pelan.']),
'veh:jam':P(
 ['H: Pak, driver barusan telepon, katanya macet panjang di jalan raya.','B: Oke, Pak. Kami tunggu dulu. Nanti kabari kalau sudah dekat.','S: Berkas Admin kami siapkan juga.'],
 ['H: Ada kendaraan terlambat karena macet.','B: Siap, Pak. Jadwal SND kami geser.','S: Saya tunggu kabar selanjutnya.'],
 ['H: Info dari driver: jalan macet total, mungkin satu jam lagi sampai.','B: Baik, kami lanjut pekerjaan lain dulu.','S: Kami standby.']),
'veh:road':P(
 ['H: Pak, driver bilang jalan menuju kantor rusak dan berlubang. Dia jalan pelan.','B: Oke. Semoga muatannya aman.','S: Kami tunggu saja.'],
 ['H: Truk terlambat, jalannya rusak.','B: Kami maklumi. Tolong kabari kalau sudah dekat.','S: Siap, Pak.'],
 ['H: Ada kendaraan telat karena jalan rusak dan banjir kecil.','B: Baik, Pak. Nanti kami cek dokumennya begitu datang.','S: Admin siap menyusul.']),
'veh:late':P(
 ['H: Pak, driver mengabari akan terlambat sekitar 30 menit.','B: Oke, kami atur ulang urutan.','S: Admin menyesuaikan, Pak.'],
 ['H: Kendaraan yang dijadwalkan belum tiba. Katanya masih di perjalanan.','B: Baik, Pak. Terima kasih infonya.','S: Kami tunggu.'],
 ['H: Sopir minta maaf datang terlambat. Mohon dilayani begitu tiba.','B: Siap. Tidak masalah selama dokumennya lengkap.','S: Kami siap melayani.'])
};
