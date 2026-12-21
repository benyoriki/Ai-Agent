/* dlg_visit.js – dialog kunjungan kendaraan. D = driver (tamu), G = Security pemeriksa, H = Security pos, B/C = staf SND, S = staf Admin. */
export default {
'visit:radio':[
`r1
A: {B}, ada kendaraan pengiriman masuk gerbang, driver mau ke bagian SND.
B: Oke, Pak Hendra. Tolong dipersilakan, nanti saya cek dokumennya.`,
`r2
A: {B}, {salam}. Kendaraan ekspedisi sudah di gerbang, mau antar surat jalan.
B: Siap, silakan masuk. Nanti sopirnya langsung ke ruangan kami.`
],
'visit:check':[
`c1
G: {salam}, Pak. Boleh lihat surat tugasnya?
D: Ini, Pak. Antar dokumen pengiriman ke bagian SND.
G: Sebentar, saya cek nomor polisinya dulu.
G: Oke, sesuai. Silakan parkir di sebelah kiri ya, Pak.
D: Siap, Pak. Terima kasih.`,
`c2
G: {salam}, Pak. Mau ke mana?
D: {salam}, Pak. Mau antar surat jalan ke kantor, bagian SND.
G: Ada janji sama siapa?
D: Sama Pak Budi, Pak. Katanya sudah ditunggu.
G: Baik, silakan masuk. Parkir di sana, ya.`
],
'visit:snd':[
`s1
D: Permisi, Pak Budi. Ini surat jalan pengirimannya.
B: Oh iya, Pak. Sebentar ya, saya cocokkan dengan data kita.
B: Nomor polisinya sesuai. Tapi ada satu lembar yang belum ditandatangani.
D: Waduh, iya Pak, tadi lupa. Saya tanda tangani sekarang.
B: Nah, lengkap. Silakan ke bagian Admin ya, Pak, untuk arsipnya.`,
`s2
D: {salam}, Pak. Saya mau serahkan berkas pengiriman.
B: {salam}, Pak. Mana, saya lihat.
B: Jumlah koli-nya sudah sesuai. Bagus.
D: Alhamdulillah. Ada lagi yang harus saya tanda tangani, Pak?
B: Cukup. Lanjut ke Admin ya.`
],
'visit:adm':[
`a1
D: Permisi, Mbak Siti. Ini berkas dari bagian SND, tinggal diarsipkan.
S: Oh iya, Pak. Sebentar saya periksa.
S: Sudah lengkap, tinggal saya stempel.
D: Makasih, Mbak. Saya pamit dulu ya.`,
`a2
D: {salam}, Mbak. Ini surat jalan yang sudah dicek bagian SND.
S: Terima kasih, Pak. Saya masukkan ke arsip dulu.
S: Selesai. Hati-hati di jalan ya, Pak.
D: Iya, Mbak. Permisi.`
],
'visit:bye':[
`b1
D: Terima kasih, Pak. Permisi.
H: Sama-sama, Pak. Hati-hati di jalan.`,
`b2
D: Saya pamit ya, Pak.
H: Silakan, Pak. Hati-hati.`
],
'visit:after':[
`f1
A: {B}, dokumen drivernya tadi sudah lengkap, kan?
B: Sudah, tinggal satu tanda tangan dan itu sudah beres.
A: Mantap, nanti saya catat di laporan.`
]
};
