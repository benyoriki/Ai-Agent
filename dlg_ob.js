/* dlg_ob.js – percakapan Petugas OB (Dedi & Wawan) dan kucing kantor. >20 topik, tiap topik pasangan + solo (gumam). Data dummy simulasi. */
const V=(t,...l)=>t+'\n'+l.join('\n');
const T={};
const add=(k,pair,solo)=>{T['ob:'+k]=pair.map((p,i)=>V('p'+(i+1),...p));T['ob:'+k+'.solo']=solo.map((p,i)=>V('s'+(i+1),'A: '+p))};
add('coord',[
 ['A: Wan, saya sapu teras dulu, kamu cek galon dan stok ya.','B: Siap, Mas Dedi. Nanti saya bantu angkut sampah.'],
 ['A: Wan, lorong sudah saya pel. Kamu lap meja area umum ya.','B: Oke, Mas. Setelah itu galon saya cek.','A: Mantap, nanti ketemu lagi di teras.'],
 ['A: Bagaimana stok sabun dan tisu?','B: Tinggal sedikit, Mas. Saya catat dulu.','A: Ya, nanti kita laporkan ke bagian umum.'],
 ['A: Wan, sampah belakang sudah penuh.','B: Saya bawa troli. Mas Dedi lanjut kaca saja.','A: Sip, jangan lupa ganti kantongnya.'],
 ['A: Kita bagi tugas. Saya teras dan parkir, kamu dalam.','B: Baik, Mas. Kalau ada kejadian saya kabari.']],
 ['Bagi tugas dulu, ya.']);
add('sweep',[
 ['A: Daunnya banyak banget hari ini.','B: Namanya juga dekat pohon, Mas.','A: Iya, baru disapu sudah jatuh lagi.'],
 ['A: Teras sudah bersih, Wan.','B: Wah rapi. Sisa debu di sudut gimana?','A: Saya sapu sampai ke pojok.'],
 ['A: Sapunya mulai rontok nih.','B: Nanti saya catat untuk diganti.']],
 ['Daunnya rontok terus…','Disapu pelan-pelan biar rapi.','Teras harus bersih sebelum jam kerja ramai.','Debunya lumayan banyak hari ini.']);
add('mop',[
 ['A: Lorong sedang saya pel, hati-hati licin ya.','B: Siap. Saya pasang tanda licin.'],
 ['A: Airnya sudah kotor, ganti ember dulu.','B: Saya ambilkan air bersih.','A: Terima kasih, Wan.'],
 ['A: Lantai ini cepat sekali kotornya.','B: Sepatu orang yang lewat, Mas. Pelan-pelan saja.']],
 ['Awas licin, lorong sedang dipel.','Pelnya diperas dulu biar tidak becek.','Tinggal ujung lorong lagi.','Ember airnya perlu diganti.']);
add('glass',[
 ['A: Kaca depan buram kena debu.','B: Saya bantu lap yang bagian atas, Mas.'],
 ['A: Cairan pembersih kacanya masih ada?','B: Tinggal setengah botol.','A: Cukup untuk hari ini.']],
 ['Kaca depan dilap dulu biar kelihatan jelas.','Bekas jari di kaca, banyak juga.','Semprot, lap, selesai.']);
add('toilet',[
 ['A: Toilet sudah saya cek, sabunnya tinggal sedikit.','B: Nanti saya isi ulang dari stok.'],
 ['A: Wan, toilet perlu dibersihkan sekarang.','B: Baik, saya bawa perlengkapan.','A: Pasang tanda sedang dibersihkan ya.']],
 ['Toilet dicek: sabun, tisu, lantai.','Tanda sedang dibersihkan dipasang dulu.','Wangi pengharumnya masih ada.']);
add('parking',[
 ['A: Parkiran banyak sampah plastik.','B: Biasanya dari sopir yang menunggu, Mas.','A: Saya ambil sekarang, sambil hati-hati ada kendaraan.'],
 ['A: Area parkir harus bersih sebelum truk masuk.','B: Setuju. Awasi kendaraan yang lewat ya.']],
 ['Parkiran dibersihkan, awas kendaraan lewat.','Banyak puntung rokok di pojok parkir.','Sampah plastik ini harus diangkut.']);
add('trash',[
 ['A: Tempat sampah teras sudah penuh.','B: Saya bawa tong cadangan.','A: Kantong lamanya saya ikat dulu.'],
 ['A: Sampah kertas banyak sekali hari ini.','B: Kantor sibuk berarti. Kita pilah dulu.']],
 ['Kantong sampah diganti dulu.','Tong ini sudah penuh sekali.','Sampah kertas dipisah dari yang basah.']);
add('gallon',[
 ['A: Galon cadangan masih berapa?','B: Tinggal dua, Mas. Saya pasang satu sekarang.','A: Hati-hati angkatnya, berat.'],
 ['A: Air galon di teras tinggal sedikit.','B: Saya ganti sebelum habis supaya orang tidak menunggu.']],
 ['Galon baru, angkat pelan-pelan.','Dispensernya dilap sekalian.','Stok galon tinggal dua, perlu dipesan.']);
add('stock',[
 ['A: Stok tisu dan sabun berapa?','B: Tinggal sedikit. Saya buat catatan permintaan.'],
 ['A: Kantong sampah masih ada?','B: Ada satu gulung. Perlu ditambah minggu depan.']],
 ['Stok dicek dan dicatat.','Tisu, sabun, kantong sampah: dicatat semua.','Perlengkapan tinggal sedikit.']);
add('wipe',[
 ['A: Meja area umum sudah saya lap.','B: Bagus. Kursi tamunya sekalian ya.'],
 ['A: Bekas kopi di meja susah hilang.','B: Pakai cairan pembersih, jangan terlalu basah.']],
 ['Meja dilap supaya bersih dan kering.','Kursi tamu sekalian dilap.','Jangan lupa pegangan pintu.']);
add('haul',[
 ['A: Troli sampah sudah penuh, Wan.','B: Saya dorong ke belakang. Pintu tolong dibuka.','A: Siap, saya bukakan.'],
 ['A: Kardus bekas banyak di lorong.','B: Kita angkut bersama biar cepat.']],
 ['Troli dorong pelan, jangan menabrak.','Sampah ini diangkut ke tempat pembuangan.','Kardus bekas disusun dulu.']);
add('facility',[
 ['A: Lampu lorong sudah redup.','B: Saya catat untuk diganti. Keran toilet juga agak bocor.','A: Laporkan ke bagian umum ya.'],
 ['A: Gagang pintu belakang longgar.','B: Nanti saya kencangkan.']],
 ['Fasilitas dicek: lampu, keran, pintu.','Ada yang perlu dilaporkan ke bagian umum.','Pegangan pintu agak longgar.']);
add('rest',[
 ['A: Istirahat dulu, Wan. Minum.','B: Boleh, Mas. Capek juga seharian.','A: Teh hangat enak nih.'],
 ['A: Sudah jam istirahat. Kita makan siang.','B: Ayo, nanti lanjut parkiran.']],
 ['Istirahat sebentar, minum dulu.','Kaki pegal, duduk sebentar.','Setelah ini lanjut lagi.']);
add('chairs',[['A: Kursi di area istirahat berantakan lagi.','B: Biar saya rapikan, Mas.'],['A: Kursinya saya sejajarkan ke meja ya.','B: Oke, jangan lupa lap sandarannya.']],['Kursi dirapikan satu-satu.','Kursi dan bangku disejajarkan.','Rapi dulu sebelum jam istirahat.']);
add('water',[['A: Tanaman di depan Admin sudah kering.','B: Disiram pelan-pelan saja, Mas.'],['A: Airnya cukup nggak buat semua pot?','B: Cukup. Nanti isi lagi kalau kurang.']],['Tanaman disiram secukupnya.','Daunnya segar lagi setelah disiram.','Pot di lorong sekalian disiram.']);
add('gen',[
 ['A: Hari ini kantor ramai ya.','B: Iya, banyak kendaraan masuk.','A: Semoga lancar sampai sore.'],
 ['A: Kerja bersih itu kelihatan sepele tapi penting.','B: Betul, Mas. Kantor nyaman kalau bersih.']],
 ['Semangat, sedikit lagi selesai.','Kantor bersih, hati tenang.','Pekerjaan hari ini cukup banyak.']);
// generic aliases
T['ob']=T['ob:gen'];T['ob.solo']=T['ob:gen.solo'];delete T['ob:gen'];delete T['ob:gen.solo'];
// OB dengan karyawan (A=OB, B=karyawan)
T['ob:emp']=[
 V('e1','A: Permisi, Pak, lantainya baru dipel. Mohon hati-hati.','B: Oke, Mas Dedi. Terima kasih sudah diingatkan.'),
 V('e2','A: Permisi, Bu, saya mau ganti kantong sampah.','B: Silakan, Mas. Maaf mejanya agak berantakan.'),
 V('e3','A: Ada yang perlu dibantu, Pak?','B: Nanti ya, Mas. Kalau galon habis saya kabari.'),
 V('e4','A: Permisi, saya lap mejanya sebentar ya.','B: Boleh. Tolong jangan geser berkas saya.','A: Siap, Pak.'),
 V('e5','A: Selamat {salam}, Pak. Toilet sudah saya cek, aman.','B: Terima kasih, Mas.'),
 V('e6','A: Minumnya sudah diisi, Bu.','B: Makasih ya, Mas Wawan.')];
// kucing
T['ob:cat']=[
 V('c1','A: Lihat, Mimo sedang tidur di teras.','B: Lucu ya. Jangan diganggu.'),
 V('c2','A: Mimo mendekat lagi.','B: Mungkin lapar. Taruh makanan sedikit di mangkuk.'),
 V('c3','A: Hati-hati, Mimo lewat di dekat troli.','B: Iya, saya pelan-pelan.')];
T['ob:cat.solo']=[V('c1','A: Eh, Mimo. Mau main ya?'),V('c2','A: Sana, Mo, jangan di jalur troli.'),V('c3','A: Lucu juga kucing ini, tidurnya pulas.'),V('c4','A: Mimo, mangkukmu sudah saya isi air.')];
T['cat:emp']=[
 V('c1','A: Lihat, ada kucing di teras.','B: Itu Mimo. Lagi jalan-jalan.'),
 V('c2','A: Mimo ke sini lagi.','B: Mungkin minta dielus.','A: Lucu sekali.'),
 V('c3','A: Mimo tidur di dekat pintu.','B: Biarkan saja, jangan diganggu.'),
 V('c4','A: Kucing kantor kita rajin keliling.','B: Iya, seperti patroli.')];
T['ob'].push(
 V('g3','A: Wan, jangan lupa minum, panas hari ini.','B: Iya, Mas. Setelah ini saya ambil air dulu.'),
 V('g4','A: Kantor ini luas juga ya kalau dibersihkan.','B: Betul, tapi kalau rapi, enak dilihat.'),
 V('g5','A: Ada kendaraan masuk. Awasi troli, Wan.','B: Siap, saya geser ke pinggir.'),
 V('g6','A: Besok stok pembersih lantai perlu ditambah.','B: Saya catat ke daftar permintaan.'),
 V('g7','A: Pekerjaan kita selesai satu per satu ya.','B: Iya, Mas. Pelan tapi pasti.'),
 V('g8','A: Wan, ada yang minta bantuan di dalam?','B: Belum ada, Mas. Saya keliling dulu.'),
 V('g9','A: Kalau ada sampah, langsung angkat ya.','B: Siap, jangan dibiarkan menumpuk.'));
T['ob:coord.solo'].push(V('s2','A: Nanti ketemu lagi untuk bagi tugas.'),V('s3','A: Rekan saya sedang di sisi lain, saya lanjut di sini.'),V('s4','A: Pembagian tugas hari ini sudah jelas.'));
export default T;
