/* ob_roster.js – identitas 2 petugas OB (data dummy simulasi) + 1 kucing kantor.
   12 karyawan lama TIDAK diubah (lihat roster.js). OB bukan bagian scheduler karyawan: dikendalikan ob_activities.js. */
export const OB_DIV={key:'ob',name:'Petugas OB',room:3,color:'#ffb86b'};
export const OB_ROSTER=[
 {id:'OB-01',nick:'Dedi',call:'Mas Dedi',div:'ob',role:'Petugas Kebersihan',fem:false,seated:false,ibadah:true,smoker:false,stagger:0,status:'Aktif',node:'CRT',
  resp:['Menyapu lantai teras','Mengepel area lorong','Membersihkan kaca','Mengumpulkan sampah','Mengganti tempat sampah','Memeriksa kebersihan toilet','Membersihkan area parkir'],
  main:'Menyapu lantai teras',extra:['Membantu Wawan mengangkut sampah','Merapikan area parkir'],shirt:0xf08a24,cap:0xd9322e},
 {id:'OB-02',nick:'Wawan',call:'Mas Wawan',div:'ob',role:'Petugas Kebersihan dan Perlengkapan',fem:false,seated:false,ibadah:true,smoker:false,stagger:0,status:'Aktif',node:'GAL',
  resp:['Mengisi ulang air galon','Memeriksa stok perlengkapan kebersihan','Membersihkan meja dan area umum','Mengangkut sampah','Membantu membersihkan area kantor','Memeriksa kondisi fasilitas','Membantu OB 01'],
  main:'Memeriksa galon',extra:['Membantu Dedi di teras','Memeriksa AC dan lampu'],shirt:0x2fa3a0,cap:0x1a3a6b}];
export const obOK=()=>OB_ROSTER.length===2&&new Set(OB_ROSTER.map(r=>r.id)).size===2;
export const CAT={id:'CAT-01',name:'Mimo',role:'Kucing kantor',desc:'Kucing peliharaan kantor (simulasi). Tidak berbicara; hanya mengeong.',fur:0xe39a4a,fur2:0xf4e6cf};
