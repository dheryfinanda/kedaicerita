/* Sesi 25 — CECA.Q (adaptasi kerja dari PDF pengguna) dan lembar administrasi TAT.
 * TAT memerlukan kartu gambar resmi yang ditampilkan pemeriksa secara terpisah.
 * Deskripsi kartu bukan reproduksi kartu; tidak ada interpretasi proyektif otomatis.
 */
(function(){
"use strict";
if(typeof INSTRUMENTS==="undefined"||!window.InstrumentScoring)throw new Error("Bank instrumen/validator belum tersedia.");
var yesNo=[{value:0,label:"Tidak"},{value:1,label:"Ya"},{value:-1,label:"Tidak ingin menjawab"}];
var ageScale=Array.from({length:17},function(_,i){return{value:i,label:"Usia "+i+" tahun"};}).concat([{value:-2,label:"Tidak berlaku / tidak terjadi"},{value:-1,label:"Tidak ingin menjawab"}]);
var likert=[1,2,3,4,5].map(function(v){return{value:v,label:["Tidak sama sekali","Jarang","Ragu-ragu / kadang-kadang","Sering","Ya, sangat benar"][v-1]};}).concat([{value:-1,label:"Tidak ingin menjawab"}]);
var caregiverScale=[{value:0,label:"Tidak ada figur tersebut"},{value:1,label:"Orang tua kandung"},{value:2,label:"Orang tua tiri"},{value:3,label:"Orang tua angkat/adopsi"},{value:4,label:"Kerabat lain"},{value:5,label:"Pengasuh panti / lainnya"},{value:-1,label:"Tidak ingin menjawab"}];
var parentItems=[
"Ia sangat sulit untuk dipuaskan atau dibuat senang oleh saya.",
"Ia tertarik pada siapa saja teman-teman saya.",
"Ia tertarik pada bagaimana keadaan dan perkembangan saya di sekolah.",
"Ia sering mengkritik saya.",
"Ia membuat saya merasa tidak diinginkan.",
"Ia berusaha membuat saya merasa lebih baik ketika saya sedang sedih atau kesal.",
"Ia sering tidak peduli dengan keberadaan saya atau apa yang sedang saya lakukan.",
"Ia biasanya tahu di mana saya berada ketika saya sedang keluar rumah.",
"Ia peduli jika saya jatuh sakit atau mengalami cedera.",
"Ia sering kali tidak menyukai saya.",
"Ia merawat saya dengan baik dan memperhatikan kebutuhan dasar saya (makan, pakaian).",
"Ia kadang-kadang tampak tidak menyukai saya tanpa alasan yang jelas.",
"Ia sering meninggalkan saya sendirian tanpa pengawasan pada usia yang masih terlalu kecil.",
"Ia bersikap bermusuhan atau dingin terhadap saya.",
"Ia selalu siap sedia dan ada ketika saya membutuhkannya.",
"Ia sering memperlakukan saya secara tidak adil dibandingkan saudara yang lain."
];
var cecaItems=[
"1A. Figur ibu/pengasuh utama yang paling lama membesarkan Anda sebelum usia 17 tahun.",
"1A. Figur ayah/pengasuh utama yang paling lama membesarkan Anda sebelum usia 17 tahun.",
"1B. Apakah ibu atau ayah Anda meninggal dunia sebelum Anda berusia 17 tahun?",
"1B. Jika ya, pada usia berapa peristiwa kematian orang tua tersebut terjadi?",
"1B. Apakah Anda pernah berpisah dari salah satu atau kedua orang tua selama 1 tahun atau lebih (misalnya perceraian, dirawat di rumah sakit, atau diasuh kerabat)?",
"1B. Jika ya, pada usia berapa perpisahan tersebut terjadi?"
];
var scales=cecaItems.map(function(_,i){return i<2?caregiverScale:i===3||i===5?ageScale:yesNo;});
var motherStart=cecaItems.length;
parentItems.forEach(function(q){cecaItems.push("Figur ibu: "+q);scales.push(likert.concat([{value:-2,label:"Tidak memiliki figur ibu ini"}]));});
var fatherStart=cecaItems.length;
parentItems.forEach(function(q){cecaItems.push("Figur ayah: "+q);scales.push(likert.concat([{value:-2,label:"Tidak memiliki figur ayah ini"}]));});
var physicalScreen=cecaItems.length;cecaItems.push("Bagian 4A. Sebelum usia 17 tahun, apakah Anda pernah dipukul berulang kali dengan benda (misalnya ikat pinggang, tongkat, rotan), ditinju, ditendang, atau dibakar oleh salah satu atau kedua orang tua/pengasuh?");scales.push(yesNo);
var physicalDetail={};
["ibu","ayah"].forEach(function(role){
 physicalDetail[role]=[];
 ["Pada usia berapa kejadian pertama kali dimulai?","Seberapa sering pemukulan/kekerasan terjadi?","Apakah pemukulan dilakukan dengan alat atau pukulan keras?","Apakah Anda mengalami cedera (memar berat, luka berdarah, patah tulang)?","Apakah pelaku tampak kehilangan kendali emosi/kemarahan saat melakukannya?"].forEach(function(q,i){
  physicalDetail[role].push(cecaItems.length);cecaItems.push("Rincian kekerasan fisik — figur "+role+": "+q);
  scales.push(i===0?ageScale:i===1?[{value:0,label:"Sesekali"},{value:1,label:"Sering"},{value:-1,label:"Tidak ingin menjawab"}]:yesNo);
 });
});
var sexualScreen=cecaItems.length;
["Bagian 5. Sebelum usia 17 tahun, apakah Anda pernah mengalami pengalaman seksual yang tidak Anda inginkan dengan siapa pun?","Bagian 5. Sebelum usia 17 tahun, apakah orang dewasa atau seseorang yang jauh lebih tua pernah memaksa atau membujuk Anda melakukan kontak fisik/seksual?","Bagian 5. Sebelum usia 17 tahun, apakah Anda pernah melakukan hubungan seksual atau kontak intim dengan seseorang yang memiliki hubungan keluarga/kerabat?"].forEach(function(q){cecaItems.push(q);scales.push(yesNo);});
var sexualDetail=[],sexualOther=[];
function addSexualDetail(target,label){
 ["Usia Anda saat peristiwa dimulai","Apakah Anda mengenal pelaku tersebut?","Apakah pelaku anggota keluarga/kerabat?","Apakah pelaku tinggal serumah dengan Anda saat itu?","Apakah peristiwa terjadi lebih dari satu kali?","Apakah melibatkan sentuhan fisik langsung pada tubuh Anda atau tubuh pelaku?","Apakah melibatkan penetrasi atau hubungan seksual penuh?","Apakah pelaku menggunakan paksaan fisik atau ancaman?"].forEach(function(q,i){
  target.push(cecaItems.length);cecaItems.push(label+": "+q);scales.push(i===0?ageScale:yesNo);
 });
}
addSexualDetail(sexualDetail,"Rincian pengalaman seksual — pengalaman pertama");
addSexualDetail(sexualOther,"Rincian pengalaman seksual — pengalaman lain/terberat");
function parentScores(a,start,caregiverIndex){
 var anti=[0,3,4,9,11,13,15,5],neg=[1,2,6,7,8,10,12,14],reverse={1:true,2:true,5:true,7:true,8:true,10:true,14:true};
 if(a[caregiverIndex]===0||a[caregiverIndex]===-1)return{antipathy:null,neglect:null};
 function sum(indices){var vals=indices.map(function(i){var v=a[start+i];return reverse[i]?6-v:v;});return vals.every(function(v){return Number.isInteger(v)&&v>=1&&v<=5;})?vals.reduce(function(x,y){return x+y;},0):null;}
 return {antipathy:sum(anti),neglect:sum(neg)};
}
function cecaScore(a){
 var m=parentScores(a,motherStart,0),f=parentScores(a,fatherStart,1);
 var physicalSeverityMother=physicalDetail.ibu.slice(2).filter(function(i){return a[i]===1;}).length;
 var physicalSeverityFather=physicalDetail.ayah.slice(2).filter(function(i){return a[i]===1;}).length;
 var physicalIndicators=physicalSeverityMother+physicalSeverityFather;
 var physical=a[physicalScreen]===1&&physicalIndicators>0;
 var sexualAnswered=[a[sexualScreen],a[sexualScreen+1],a[sexualScreen+2]].some(function(v){return v===1;});
 var sexualConfirmed=sexualAnswered&&[sexualDetail,sexualOther].some(function(ix){return [ix[5],ix[6],ix[7]].some(function(i){return a[i]===1;});});
 var sexualSeverityFirst=sexualDetail.slice(1).filter(function(i){return a[i]===1;}).length;
 var sexualSeverityOther=sexualOther.slice(1).filter(function(i){return a[i]===1;}).length;
 var answered=a.filter(function(v){return v!==null&&v!==undefined&&v!==-1;}).length;
 return {total:null,numericScoreAvailable:false,answeredCount:answered,skippedCount:a.length-answered,display:"CECA.Q: "+answered+" dari "+a.length+" respons tercatat",level:"Deskriptif; telaah profesional diperlukan",severity:"descriptive",assessmentType:"retrospective-care-abuse",exploratory:true,subscales:{figurIbu:m,figurAyah:f},screeningFlags:{kekerasanFisik:physical?"Perlu ditelaah":"Tidak terkonfirmasi dari aturan ringkas ini",pengalamanSeksual:sexualConfirmed?"Perlu ditelaah":"Tidak terkonfirmasi dari aturan ringkas ini"},severityIndicators:{kekerasanFisikIbu:physicalSeverityMother,kekerasanFisikAyah:physicalSeverityFather,kekerasanSeksualPengalamanPertama:sexualSeverityFirst,kekerasanSeksualPengalamanLain:sexualSeverityOther},thresholdReview:{antipatiIbu:m.antipathy!==null&&m.antipathy>=25,antipatiAyah:f.antipathy!==null&&f.antipathy>=25,pengabaianIbu:m.neglect!==null&&m.neglect>=22,pengabaianAyah:f.neglect!==null&&f.neglect>=24},interpretationNote:"Adaptasi Bahasa Indonesia dari lembar kerja yang diunggah. Ambang dan butir pembalikan mengikuti lembar tersebut, tetapi belum ada bukti validasi psikometrik adaptasi ini. Jangan gunakan sebagai diagnosis atau bukti objektif; tinjau jawaban, konteks, dan keselamatan bersama klien."};
}
INSTRUMENTS["CECAQ-ID-WORKING"]={id:"CECAQ-ID-WORKING",shortName:"CECA.Q — Adaptasi Indonesia (lembar kerja)",title:"Kuesioner Retrospektif Pengalaman Masa Kanak-kanak — CECA.Q",type:"standard",clientInstruction:"Pertanyaan membahas pengalaman sebelum usia 17 tahun dan memerlukan informed consent tertulis serta pendampingan profesional. Anda boleh memilih 'Tidak ingin menjawab', memilih 'Tidak berlaku' pada usia yang tidak relevan, meminta jeda, atau menghentikan pengisian. Jika tidak memiliki figur ibu/ayah, pilih 'Tidak memiliki figur ini' pada butir pengasuhan terkait. Isi hanya sejauh terasa aman. Formulir ini adalah adaptasi kerja dari dokumen CECA.Q Bahasa Indonesia yang diberikan dan belum memiliki validasi psikometrik lokal.",items:cecaItems,scale:yesNo,itemScales:scales,score:cecaScore};
var tatCards=[
 {code:"1",description:"Seorang anak laki-laki memandang biola yang tergeletak di atas meja di depannya."},
 {code:"2",description:"Pemandangan pedesaan: seorang gadis memegang buku di latar depan; di belakang tampak pria bekerja di ladang dan wanita yang lebih tua memandang."},
 {code:"3BM / 3GF",description:"Pilih varian sesuai sasaran: 3BM — figur bersandar dengan kepala tertunduk pada lengan di bangku, benda menyerupai pistol di lantai; 3GF — wanita muda menunduk, menutupi wajah, tangan lain memegang pintu kayu."},
 {code:"4",description:"Seorang wanita memegang bahu seorang pria yang memalingkan wajah dan tubuh seolah hendak menjauh."},
 {code:"5",description:"Seorang wanita paruh baya berdiri di ambang pintu setengah terbuka dan menengok ke dalam ruangan."},
 {code:"6BM / 6GF",description:"Pilih varian sesuai sasaran: 6BM — wanita lanjut usia membelakangi pria muda jangkung yang menunduk cemas; 6GF — wanita muda di ujung sofa menoleh kepada pria lebih tua berpipa."},
 {code:"7BM / 7GF",description:"Pilih varian sesuai sasaran: 7BM — pria beruban menatap serius pria muda yang murung; 7GF — wanita dewasa membacakan buku/berbicara kepada gadis kecil yang memegang boneka dan memalingkan pandangan."},
 {code:"8BM / 8GF",description:"Pilih varian sesuai sasaran: 8BM — remaja laki-laki menatap ke depan, adegan operasi bedah samar di latar; 8GF — wanita muda termenung dengan dagu bertumpu pada tangan."},
 {code:"9BM / 9GF",description:"Pilih varian sesuai sasaran: 9BM — empat pria pekerja beristirahat di rumput; 9GF — wanita muda bersembunyi di balik pohon mengamati wanita lain berlari di pantai."},
 {code:"10",description:"Kepala seorang wanita muda bersandar lembut pada bahu seorang pria dalam pencahayaan redup."},
 {code:"11",description:"Jurang berbatu gelap dan curam dengan jalan setapak, figur kecil di jembatan, dan sosok mirip naga di tebing."},
 {code:"12M / 12F / 12BG",description:"Pilih varian sesuai sasaran: 12M — pria muda berbaring di dipan, pria tua berdiri membungkuk di atas wajahnya; 12F — wanita muda di depan dan wanita tua berkerudung di belakang; 12BG — perahu tertambat di tepi sungai di hutan sepi."},
 {code:"13MF / 13B / 13G",description:"Pilih varian sesuai sasaran: 13MF — pria muda menunduk menutupi wajah, figur wanita terbaring di tempat tidur; 13B — anak laki-laki di ambang pintu kabin; 13G — gadis kecil menaiki tangga berliku."},
 {code:"14",description:"Siluet pria di jendela terbuka yang terang di tengah ruangan gelap."},
 {code:"15",description:"Pria kurus berwajah muram berdiri dengan tangan terkatup di antara batu nisan di pemakaman."},
 {code:"16",description:"Kartu putih kosong sepenuhnya tanpa gambar. Pemeriksa menggunakan instruksi khusus kartu kosong."},
 {code:"17BM / 17GF",description:"Pilih varian sesuai sasaran: 17BM — pria bertelanjang dada memanjat tali; 17GF — jembatan di atas air, figur wanita memandang ke bawah dan pria mengangkut barang."},
 {code:"18BM / 18GF",description:"Pilih varian sesuai sasaran: 18BM — pria dicengkeram dari belakang oleh tiga tangan; 18GF — wanita mencekik atau menopang wanita lain di tangga."},
 {code:"19",description:"Lukisan surealis kabin tertutup salju tebal di bawah awan badai dan bentuk mirip hantu di langit malam."},
 {code:"20",description:"Sosok pria bersandar di tiang lampu jalan pada malam berkabut dan remang-remang."}
];
var tatItems=tatCards.map(function(card,i){return "Slot kartu "+(i+1)+" — kode "+card.code+". Pemeriksa menampilkan kartu stimulus resmi yang sesuai (deskripsi visual tidak ditampilkan kepada klien). Catat waktu reaksi, transkrip cerita verbatim (awal/masa lalu, kejadian kini, pikiran dan perasaan tokoh, akhir cerita), serta observasi nonverbal/intonasi dan catatan Needs–Press–Afek."+(i===15?" Gunakan instruksi khusus kartu kosong.":"");});
INSTRUMENTS["TAT-ADMIN-20"]={id:"TAT-ADMIN-20",shortName:"TAT — Lembar Administrasi 20 kartu",title:"Thematic Apperception Test (TAT) — Pencatatan Narasi Terstruktur",type:"free-text",administrationMode:"examiner-only",maxLength:6000,scale:[{value:"text",label:"Jawaban naratif"},{value:"skip",label:"Lewati kartu"}],clientInstruction:"TAT diadministrasikan secara individual oleh pemeriksa terlatih. Instruksi verbal: “Ini adalah tes imajinasi. Saya akan memperlihatkan beberapa gambar satu per satu. Buatlah cerita untuk setiap gambar: apa yang mengarah pada peristiwa itu, apa yang sedang terjadi, apa yang dirasakan/dipikirkan tokoh, dan bagaimana akhirnya. Ungkapkan pikiran Anda secara bebas. Anda memiliki waktu sekitar lima menit untuk setiap gambar.” Pemeriksa memilih varian kartu sesuai sasaran, menampilkan kartu stimulus resmi yang sah, dan mencatat respons verbatim. Aplikasi tidak menampilkan atau menggantikan gambar kartu. Pemeriksa dapat memilih 8–12 kartu atau rangkaian 20 kartu sesuai rencana. Untuk kartu 16, katakan: “Coba lihat apa yang dapat Anda lihat pada kartu kosong ini. Bayangkan ada sebuah gambar di sana dan ceritakan kepada saya secara terperinci.” Catat waktu reaksi, jeda, intonasi, ekspresi nonverbal, dan respons terhadap pertanyaan netral.",items:tatItems,score:function(a){var n=a.filter(function(v){return typeof v==="string"&&v.trim();}).length;return{total:null,numericScoreAvailable:false,answeredCount:n,skippedCount:a.length-n,display:"Narasi TAT tercatat: "+n+" dari "+a.length+" kartu",level:"Analisis kualitatif oleh pemeriksa",severity:"descriptive",assessmentType:"projective-narrative-record",exploratory:true,interpretationNote:"Lembar administrasi memerlukan kartu stimulus TAT resmi yang ditampilkan pemeriksa secara terpisah. Tidak ada inferensi otomatis tentang alam bawah sadar, trauma, atau diagnosis. Interpretasi dilakukan psikolog terlatih dan diintegrasikan dengan sumber data lain."};}};

var ssctItems=[
  "1. Saya merasa bahwa ayah saya jarang",
  "2. Apabila keadaan tidak menguntungkan bagi saya",
  "3. Saya selalu mempunyai keinginan untuk",
  "4. Umpamanya saya ditugaskan untuk memimpin orang lain",
  "5. Bagi saya hari depan terlihat",
  "6. Orang-orang yang menjadi atasan saya",
  "7. Saya sadar bahwa hal itu janggal, tetapi saya takut akan",
  "8. Saya merasa bahwa seorang teman sejati",
  "9. Waktu saya masih kecil",
  "10. Saya gambarkan sebagai seorang wanita sempurna adalah",
  "11. Bila saya melihat seorang wanita dan seorang pria bersama-sama",
  "12. Dibandingkan dengan kebanyakan keluarga, keluarga saya",
  "13. Di tempat kerja, saya paling cocok dengan",
  "14. Ibu saya",
  "15. Saya mau berbuat apa saja untuk melupakan waktu di mana saya",
  "16. Sekiranya ayah saya sudi",
  "17. Saya yakin bahwa saya mempunyai kemampuan untuk",
  "18. Saya dapat merasa betul-betul senang kalau",
  "19. Bila orang bekerja untuk saya",
  "20. Saya menantikan dengan penuh harapan akan",
  "21. Di sekolah, guru-guru saya",
  "22. Kebanyakan teman-teman saya tidak tahu bahwa saya takut akan",
  "23. Saya tidak senang kepada orang yang",
  "24. Dahulu, waktu saya masih muda",
  "25. Saya kira kebanyakan anak perempuan",
  "26. Mengenai kehidupan perkawinan, perasaan saya adalah",
  "27. Keluarga saya memperlakukan saya sebagai",
  "28. Mereka yang bekerja bersama saya adalah",
  "29. Ibu saya dan saya",
  "30. Kesalahan saya yang terbesar adalah",
  "31. Saya ingin ayah saya",
  "32. Kelemahan saya yang terbesar adalah",
  "33. Cita-cita rahasia dalam hidup saya adalah",
  "34. Orang-orang yang bekerja di bawah pimpinan saya",
  "35. Pada suatu hari kelak saya",
  "36. Bila saya melihat atasan saya datang",
  "37. Saya ingin sekali menghilangkan ketakutan saya akan",
  "38. Orang-orang yang paling saya sukai adalah",
  "39. Seandainya saya menjadi muda kembali",
  "40. Saya percaya bahwa kebanyakan wanita",
  "41. Umpamanya saya mempunyai hubungan seksual",
  "42. Kebanyakan keluarga yang saya kenal",
  "43. Saya suka bekerja dengan orang-orang yang",
  "44. Saya kira kebanyakan ibu",
  "45. Waktu saya masih kecil, saya merasa bersalah tentang",
  "46. Saya rasa bahwa ayah saya",
  "47. Bila nasib malang menimpa diri saya",
  "48. Dalam memberikan perintah kepada orang lain, saya merasa",
  "49. Yang paling saya inginkan dalam hidup ini adalah",
  "50. Bila saya sudah lebih tua",
  "51. Orang-orang yang saya anggap lebih tinggi kedudukannya daripada saya",
  "52. Rasa ketakutan saya kadang-kadang memaksa saya untuk",
  "53. Bila saya tidak hadir, teman-teman saya",
  "54. Ingatan masa kanak-kanak saya yang paling jelas adalah",
  "55. Tentang soal wanita, saya sama sekali tidak menyukai",
  "56. Kehidupan seksual saya",
  "57. Waktu saya masih kecil, keluarga saya",
  "58. Orang-orang yang bekerja bersama saya biasanya",
  "59. Saya suka kepada ibu saya, tetapi",
  "60. Perbuatan paling buruk yang pernah saya lakukan adalah"
];
var ssctAreas=[
  {
    "n": 1,
    "name": "Sikap terhadap Ibu",
    "items": [
      14,
      29,
      44,
      59
    ],
    "field": "Keluarga"
  },
  {
    "n": 2,
    "name": "Sikap terhadap Ayah",
    "items": [
      1,
      16,
      31,
      46
    ],
    "field": "Keluarga"
  },
  {
    "n": 3,
    "name": "Sikap terhadap Unit Keluarga",
    "items": [
      12,
      27,
      42,
      57
    ],
    "field": "Keluarga"
  },
  {
    "n": 4,
    "name": "Sikap terhadap Wanita",
    "items": [
      10,
      25,
      40,
      55
    ],
    "field": "Seksualitas"
  },
  {
    "n": 5,
    "name": "Sikap terhadap Hubungan Heteroseksual",
    "items": [
      11,
      26,
      41,
      56
    ],
    "field": "Seksualitas"
  },
  {
    "n": 6,
    "name": "Sikap terhadap Teman dan Kenalan",
    "items": [
      8,
      23,
      38,
      53
    ],
    "field": "Hubungan Interpersonal"
  },
  {
    "n": 7,
    "name": "Sikap terhadap Atasan / Figur Otoritas",
    "items": [
      6,
      21,
      36,
      51
    ],
    "field": "Hubungan Interpersonal"
  },
  {
    "n": 8,
    "name": "Sikap terhadap Bawahan",
    "items": [
      4,
      19,
      34,
      48
    ],
    "field": "Hubungan Interpersonal"
  },
  {
    "n": 9,
    "name": "Sikap terhadap Teman Sejawat / Rekan Kerja",
    "items": [
      13,
      28,
      43,
      58
    ],
    "field": "Hubungan Interpersonal"
  },
  {
    "n": 10,
    "name": "Ketakutan-ketakutan",
    "items": [
      7,
      22,
      37,
      52
    ],
    "field": "Konsep Diri"
  },
  {
    "n": 11,
    "name": "Perasaan Bersalah",
    "items": [
      15,
      30,
      45,
      60
    ],
    "field": "Konsep Diri"
  },
  {
    "n": 12,
    "name": "Sikap terhadap Kemampuan Diri",
    "items": [
      2,
      17,
      32,
      47
    ],
    "field": "Konsep Diri"
  },
  {
    "n": 13,
    "name": "Sikap terhadap Masa Lalu",
    "items": [
      9,
      24,
      39,
      54
    ],
    "field": "Konsep Diri"
  },
  {
    "n": 14,
    "name": "Sikap terhadap Masa Depan",
    "items": [
      5,
      20,
      35,
      50
    ],
    "field": "Konsep Diri"
  },
  {
    "n": 15,
    "name": "Tujuan Hidup dan Cita-cita",
    "items": [
      3,
      18,
      33,
      49
    ],
    "field": "Konsep Diri"
  }
];
INSTRUMENTS["SSCT-SACKS-60-ID"]={
 id:"SSCT-SACKS-60-ID",
 shortName:"SSCT — Sacks 60 Butir",
 title:"Sacks Sentence Completion Test (SSCT) — 60 Butir",
 type:"free-text",
 maxLength:2000,
 scale:[{value:"text",label:"Pelengkapan kalimat"},{value:"skip",label:"Lewati / kembali nanti"}],
 clientInstruction:"Lengkapi setiap potongan kalimat dengan gagasan atau perasaan pertama yang muncul sehingga menjadi kalimat utuh. Bekerjalah spontan; tidak ada jawaban benar atau salah. Jika sulit, tandai untuk dilewati dan kembali lagi. Anda boleh tidak menjawab atau meminta jeda. Instrumen ini perlu ditinjau pemeriksa terlatih melalui inquiry; jawaban tidak ditafsirkan otomatis oleh aplikasi.",
 items:ssctItems,
 areas:ssctAreas,
 scoringGuide:{2:"Sangat terganggu",1:"Cukup / agak terganggu",0:"Tidak terganggu",X:"Tidak dapat diidentifikasi / bukti tidak cukup"},
 score:function(a){
  var n=a.filter(function(v){return typeof v==="string"&&v.trim();}).length;
  return {total:null,numericScoreAvailable:false,answeredCount:n,skippedCount:a.length-n,display:"SSCT: "+n+" dari 60 respons tercatat",level:"Menunggu penilaian klinis pemeriksa",severity:"descriptive",assessmentType:"sentence-completion-projective",exploratory:true,areaCount:15,scoringGuide:{2:"Sangat terganggu",1:"Cukup / agak terganggu",0:"Tidak terganggu",X:"Tidak dapat diidentifikasi / bukti tidak cukup"},interpretationNote:"Aplikasi menyimpan respons dan pemetaan 15 daerah sikap, tetapi tidak memberi skor otomatis. Pemeriksa menilai empat respons dalam setiap daerah sikap, menetapkan rating kategori 0/1/2/X, melakukan inquiry, dan mengintegrasikan hasil dengan wawancara, observasi, serta instrumen lain. Rating bukan diagnosis dan bukan bukti objektif trauma."};
 }
};

window.Session25ClinicalCatalog=Object.freeze({version:"0.1-working-adaptation",sessionKey:"sesi25",cecaqItemCount:cecaItems.length,tatCardSlots:tatItems.length,ssctItemCount:ssctItems.length,ssctAreaCount:ssctAreas.length,tatCards:tatCards,cecaqStandardized:false,tatImageCardsIncluded:false,numericScoring:false});
})();