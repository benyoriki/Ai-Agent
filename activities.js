/* activities.js – daftar aktivitas karakter. pri: 1 kerja, 2 istirahat, 3 ibadah, 4 makan, 5 tambahan, 6 kembali bekerja.
   res = sumber daya bersama (kapasitas dibatasi agar jalur/area tidak penuh). brk = dihitung sebagai meninggalkan meja untuk istirahat. */
export const ACT={
 work:{label:'Bekerja',pri:1},
 toilet:{label:'Ke toilet',pri:2,res:'toilet',dur:[4,6],brk:true,pose:'wait',go:'menuju toilet',back:'kembali ke meja dari toilet',say:['Saya ke toilet sebentar.','Permisi, sebentar ya.','Saya tinggal sebentar.'],ret:['Sudah selesai, lanjut kerja.','Saya kembali ke meja.']},
 rest:{label:'Istirahat singkat',pri:2,res:'eat',dur:[6,8],brk:true,pose:'drink',go:'istirahat singkat di teras',back:'selesai istirahat, kembali ke meja',say:['Sudah waktunya istirahat.','Saya minum dulu sebentar ya.','Istirahat sebentar yuk.'],ret:['Sebentar lagi saya kembali ke meja.','Lanjut kerja lagi ya.']},
 ibadah:{label:'Ibadah (simulasi)',pri:3,res:'pray',dur:[10,14],brk:true,pose:'pray',go:'menuju musola untuk ibadah',back:'selesai ibadah, kembali bekerja',say:['Saya ke musola sebentar.','Sudah waktunya ibadah, saya ke musola.','Permisi, saya ke musola dulu.'],ret:['Silakan, saya lanjutkan dulu pekerjaannya.','Sudah selesai, saya kembali bekerja.']},
 eat:{label:'Makan siang',pri:4,res:'eat',dur:[20,25],brk:true,pose:'eat',go:'makan di teras',back:'selesai makan, kembali ke meja',say:['Sudah makan? Saya ke teras dulu.','Waktunya makan, saya ke teras ya.','Saya makan dulu sebentar.'],ret:['Nanti kita lanjutkan pekerjaannya.','Sebentar lagi saya kembali ke meja.']},
 smoke:{label:'Istirahat di luar',pri:5,res:'smoke',dur:[4,5],brk:true,pose:'smoke',go:'istirahat di area luar teras',back:'kembali ke meja dari area luar',say:['Saya ke luar sebentar.','Sebentar ya, ke teras luar dulu.'],ret:['Lanjut lagi.','Saya kembali ke meja.']},
 meet:{label:'Rapat singkat di teras',pri:6,pose:'talk',dur:[5,7],go:'menuju teras untuk rapat singkat',back:'kembali ke meja setelah rapat'},
 visit:{label:'Memeriksa dokumen di meja rekan',pri:5,res:'visit',dur:[4,6],pose:'talk',go:'membawa berkas ke meja rekan',back:'kembali ke posisi pemeriksaan dokumen'},
 patrol:{label:'Patroli area',pri:5,res:'patrol',pose:'look',go:'memulai patroli area',back:'kembali ke pos setelah patroli'},
 inspect:{label:'Pemeriksaan kendaraan',pri:5,res:'patrol',pose:'look',go:'memeriksa kendaraan di gerbang',back:'kembali ke pos setelah pemeriksaan'},
 coord:{label:'Koordinasi dengan petugas pos',pri:5,pose:'talk',dur:[3,5],go:'berkoordinasi dengan petugas pos',back:'kembali ke area jaga'},
 /* V8 */
 search:{label:'Mencari berkas di lemari arsip',pri:4.5,res:'search',dur:[5,7],pose:'doc',go:'mencari berkas di lemari arsip',back:'kembali ke meja membawa berkas'},
 panel:{label:'Memeriksa panel listrik',pri:0,res:'panel',dur:[5,6],pose:'fix',go:'memeriksa panel listrik',back:'kembali setelah memeriksa panel listrik'},
 phone:{label:'Menelepon',pri:4.4,pose:'phone',dur:[3,4],go:'keluar menelepon',back:'selesai menelepon'},
 /* V9 */
 print:{label:'Memeriksa printer',pri:4.3,res:'print',dur:[7,9],pose:'check',go:'menuju printer',back:'kembali ke meja dari printer'}
};
export const RES_CAP=(s)=>({toilet:1,pray:3,eat:5,smoke:2,visit:3,patrol:1,search:1,panel:1,tq:2,print:1}); // kapasitas = jumlah spot di layout.js; patroli 1 petugas
/* verba aktivitas kerja (log) per divisi */
export const WORKLOG={
 snd:['memeriksa data pengiriman','memeriksa surat jalan','memperbarui data ritase','mencocokkan data kendaraan','menyusun laporan harian','memeriksa dokumen pengiriman'],
 admin:['memperbarui dokumen administrasi','menginput data ke sistem','mengarsipkan dokumen','memeriksa invoice','mengoreksi data','menyusun laporan administrasi'],
 kasir:['melakukan rekap transaksi','mencatat biaya operasional','memeriksa bukti pembayaran','mencocokkan laporan kas','memeriksa selisih kas','merekonsiliasi mutasi transfer'],
 security:['memantau kondisi gerbang','mengetik laporan jaga','mencatat kendaraan masuk dan keluar','memeriksa kondisi pos']};
