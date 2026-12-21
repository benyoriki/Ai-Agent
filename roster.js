/* roster.js – identitas & data 12 karakter (data dummy simulasi). Urutan = urutan pembuatan karakter di script.js:
   0-7 = karyawan duduk (WORKERS di layout.js), 8 = karyawan kasir ke-4 (tanpa komputer), 9-10 = patroli security, 11 = security pos. */
export const DIVISIONS={
 snd:{key:'snd',name:'Tim SND',room:1,color:'#3de0ff',topicsMin:20},
 admin:{key:'admin',name:'Tim Admin',room:2,color:'#7aa7ff',topicsMin:20},
 kasir:{key:'kasir',name:'Tim Kasir dan Biaya',room:6,color:'#ffd166',topicsMin:25},
 security:{key:'security',name:'Security',room:7,color:'#5df0a0',topicsMin:15}};

const CALL={Budi:'Pak Budi',Andi:'Mas Andi',Rudi:'Mas Rudi',Siti:'Mbak Siti',Hadi:'Mas Hadi',Rina:'Bu Rina',Sari:'Mbak Sari',Putri:'Mbak Putri',Ayu:'Mbak Ayu','Pak Joko':'Pak Joko',Agus:'Pak Agus',Hendra:'Pak Hendra'}; // sapaan natural antarkaryawan
const E=(id,nick,div,role,fem,o)=>({id,nick,call:CALL[nick]||nick,div,role,fem,seated:true,ibadah:true,smoker:false,stagger:0,status:'Aktif',...o});
export const ROSTER=[
 E('SND-01','Budi','snd','Koordinator Data Pengiriman',false,{worker:0,resp:['Memeriksa data pengiriman','Menyusun rekap ritase harian','Koordinasi jadwal dengan driver'],main:'Memeriksa data pengiriman',extra:['Membaca laporan harian','Mengambil dokumen surat jalan'],stagger:0}),
 E('SND-02','Andi','snd','Staf Surat Jalan dan Dokumen',false,{worker:1,resp:['Mengelola surat jalan','Mencocokkan dokumen pengiriman','Memeriksa data kendaraan'],main:'Memeriksa surat jalan',extra:['Mengarsipkan dokumen pengiriman','Membaca laporan ritase'],stagger:5,smoker:true}),
 E('SND-03','Rudi','snd','Staf Ritase dan Kendaraan',false,{worker:2,resp:['Mencatat ritase kendaraan','Memperbarui data driver','Merekap pekerjaan harian'],main:'Mencatat data ritase',extra:['Memeriksa data kendaraan','Merekap pekerjaan harian'],stagger:10,ibadah:false}),
 E('ADM-01','Siti','admin','Staf Administrasi Dokumen',true,{worker:3,resp:['Memperbarui dokumen administrasi','Mengelola surat masuk dan keluar','Mengarsipkan dokumen'],main:'Memperbarui dokumen administrasi',extra:['Memeriksa invoice','Mengarsipkan dokumen'],stagger:3}),
 E('ADM-02','Hadi','admin','Staf Input Data dan Arsip',false,{worker:4,resp:['Menginput data ke sistem','Memeriksa dan mengoreksi data','Menyusun laporan administrasi'],main:'Menginput data ke sistem',extra:['Mengoreksi data','Membaca laporan administrasi'],stagger:8}),
 E('KSR-01','Rina','kasir','Kasir Utama',true,{worker:5,resp:['Mencatat transaksi tunai dan transfer','Merekap kas harian','Memeriksa bukti pembayaran'],main:'Merekap transaksi',extra:['Memeriksa nota','Mengambil dokumen kas'],stagger:2}),
 E('KSR-02','Sari','kasir','Staf Biaya Operasional',true,{worker:6,resp:['Mencatat biaya operasional','Memeriksa invoice dan nota','Rekonsiliasi pengeluaran'],main:'Mencatat biaya operasional',extra:['Memeriksa invoice','Membaca laporan biaya'],stagger:7}),
 E('KSR-03','Putri','kasir','Staf Pemasukan dan Rekonsiliasi',true,{worker:7,resp:['Mencatat pemasukan','Memeriksa selisih kas','Rekonsiliasi mutasi bank'],main:'Memeriksa selisih dan rekonsiliasi',extra:['Memeriksa bukti transfer','Membaca laporan kas'],stagger:12}),
 E('KSR-04','Ayu','kasir','Pemeriksa Dokumen dan Koordinasi',true,{seated:false,node:'AH',resp:['Memeriksa dokumen kasir','Membantu koordinasi antar staf','Menyerahkan berkas ke rekan'],main:'Memeriksa dokumen',extra:['Menyerahkan berkas ke rekan kasir','Mencatat koordinasi berkas'],stagger:4}),
 E('SEC-02','Pak Joko','security','Security Patroli Area',false,{seated:false,node:'H2',resp:['Patroli area jalan masuk','Memeriksa kondisi gerbang','Kembali ke pos dan melapor'],main:'Patroli area',extra:['Memeriksa kondisi gerbang','Melapor ke petugas pos'],stagger:6,smoker:true}),
 E('SEC-03','Agus','security','Security Pemeriksa Kendaraan',false,{seated:false,node:'H3',resp:['Membantu pemeriksaan kendaraan','Patroli bergantian dengan Security 02','Koordinasi dengan petugas pos'],main:'Pemeriksaan kendaraan',extra:['Berkoordinasi dengan petugas pos','Patroli bergantian'],stagger:9}),
 E('SEC-01','Hendra','security','Security Pos Penjagaan',false,{worker:null,secSeat:true,resp:['Menjaga pos penjagaan','Memantau kondisi gerbang','Mengetik laporan jaga'],main:'Memantau kondisi gerbang',extra:['Mengetik laporan jaga','Mencatat kendaraan masuk dan keluar'],stagger:1,ibadah:false})
];
export const byId=Object.fromEntries(ROSTER.map(r=>[r.id,r]));
export const rosterOK=()=>ROSTER.length===12&&new Set(ROSTER.map(r=>r.id)).size===12&&new Set(ROSTER.map(r=>r.nick)).size===12;
