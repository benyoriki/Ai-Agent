/* Percakapan ringan: musola, teras, istirahat, lintas divisi (konteks koordinasi). Data dummy. */
export const TERAS=[
"istirahat|Sudah waktunya istirahat, ya.~Capek juga ya hari ini.~Akhirnya bisa duduk santai sebentar.|Iya, lumayan sibuk dari pagi.~Betul, enaknya minum dulu.~Iya, sebentar saja.|Nanti kita lanjutkan pekerjaannya.~Sebentar lagi kita kembali ke meja.~Santai dulu sebentar.",
"makan|Sudah makan?~{n}, makan apa hari ini?~Makannya enak hari ini?|Sudah, ini baru mau habis.~Nasi dengan ayam, lumayan enak.~Enak, porsinya pas.|Syukurlah, selamat makan.~Wah, kapan-kapan saya coba.~Habis ini lanjut kerja lagi ya.",
"minum|Mau kopi atau teh?~{n}, minumnya apa?~Airnya masih dingin?|Teh saja, sedang tidak ingin kopi.~Kopi sedikit, supaya segar.~Masih, baru saja diambil.|Baik, nanti saya buatkan.~Oke, segar sekali.~Terima kasih ya.",
"cuaca|Hari ini cerah ya.~Anginnya enak di teras.~Sepertinya mau hujan sore nanti.|Iya, enak untuk istirahat.~Betul, adem sekali.~Semoga tidak hujan saat pulang.|Iya, semoga lancar.~Yuk, sebentar lagi kembali ke meja.~Siap, nanti kita lihat."];
export const MUSOLA=[
"musola|Saya ke musola sebentar.~Sudah waktunya ibadah, ya.~Silakan, saya menunggu giliran.|Silakan, saya lanjutkan dulu.~Baik, silakan duluan.~Silakan, tidak apa-apa.|Terima kasih.~Nanti saya kembali bekerja.~Baik, sebentar saja."];
export const LEAVE={
 toilet:['Saya ke toilet sebentar.','Permisi, sebentar ya.','Saya tinggal sebentar.'],
 ibadah:['Saya ke musola sebentar.','Permisi, saya ke musola dulu.','Sudah waktunya ibadah, saya ke musola.'],
 eat:['Sudah makan? Saya ke teras dulu.','Waktunya makan, saya ke teras ya.','Saya makan dulu sebentar.'],
 rest:['Sudah waktunya istirahat.','Istirahat sebentar yuk.','Saya minum dulu sebentar ya.'],
 smoke:['Saya ke luar sebentar.','Sebentar ya, ke teras luar dulu.']};
export const BACK={
 toilet:['Sudah selesai, lanjut kerja.','Saya kembali ke meja.'],
 ibadah:['Sudah selesai, saya lanjutkan pekerjaan.','Silakan, saya lanjutkan dulu.'],
 eat:['Sebentar lagi saya kembali ke meja.','Nanti kita lanjutkan pekerjaannya.'],
 rest:['Lanjut kerja lagi ya.','Sebentar lagi saya kembali ke meja.'],
 smoke:['Lanjut lagi.','Saya kembali ke meja.']};
/* lintas divisi: hanya untuk koordinasi kerja. pasangan "dari>ke" */
export const CROSS={
 'snd>admin':[
  "surat jalan SND ke Admin|{n}, surat jalan hari ini sudah saya kirim ke Admin.~{n}, dokumen pengiriman pagi sudah bisa diinput?~{n}, data ritase sudah saya kirim lewat sistem.|Baik, saya terima dan saya input sekarang.~Sudah masuk, saya periksa dulu.~Terima kasih, nanti saya arsipkan.|Oke, kabari kalau ada yang kurang.~Siap, terima kasih.~Baik, ditunggu konfirmasinya."],
 'admin>snd':[
  "koreksi data dari Admin|{n}, ada data pengiriman yang perlu dikoreksi.~{n}, nomor polisi di surat jalan ini kurang tepat.~{n}, tolong lengkapi tanda terima yang kemarin.|Baik, saya periksa dan perbaiki sekarang.~Terima kasih, nanti saya kirim ulang.~Sebentar, saya cek dokumennya dulu.|Oke, kabari kalau sudah.~Siap, saya tunggu.~Baik, terima kasih."],
 'admin>kasir':[
  "invoice Admin ke Kasir|{n}, invoice vendor sudah saya teruskan ke Kasir.~{n}, ada tagihan baru yang perlu dibayar.~{n}, berkas pembayaran sudah saya siapkan.|Baik, saya periksa nominalnya dulu.~Terima kasih, saya catat di jadwal pembayaran.~Sudah saya terima, nanti saya proses.|Oke, kabari kalau sudah dibayar.~Siap, terima kasih.~Baik, saya tunggu bukti pembayarannya."],
 'kasir>admin':[
  "bukti bayar ke Admin|{n}, bukti pembayaran sudah saya kirim untuk diarsipkan.~{n}, mohon dicatat bukti transfer tadi.~{n}, laporan kas hari ini sudah saya serahkan.|Baik, saya terima dan arsipkan.~Terima kasih, saya catat sekarang.~Sudah saya simpan di map pembayaran.|Oke, terima kasih.~Siap, aman.~Baik, kabari kalau ada koreksi."],
 'security>snd':[
  "kendaraan gerbang ke SND|{n}, ada truk di gerbang, dokumennya sudah siap?~{n}, kendaraan pengiriman sudah masuk, tolong konfirmasi.~{n}, driver menunggu di gerbang.|Sudah, saya kirim datanya sekarang.~Baik, saya cek jadwal dulu.~Silakan dipersilakan masuk, dokumennya lengkap.|Baik, saya persilakan masuk.~Oke, terima kasih konfirmasinya.~Siap, saya catat."],
 'snd>security':[
  "konfirmasi kendaraan SND ke Security|{n}, truk pengiriman tadi boleh keluar, dokumen sudah lengkap.~{n}, ada kendaraan yang akan masuk siang ini.~{n}, mohon bantu periksa kendaraan di gerbang.|Baik, saya persilakan keluar.~Siap, saya siapkan gerbangnya.~Baik, saya periksa terlebih dahulu.|Terima kasih.~Oke, kabari kalau ada kendala.~Siap, aman."]};
