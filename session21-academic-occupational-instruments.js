/* Sesi 21 — Psikologi Fungsi Akademik dan Pekerjaan.
 * FAKP-24 merupakan formulir eksploratif orisinal untuk pemetaan fungsi.
 * Tidak menyalin butir, struktur, norma, atau skoring instrumen pihak ketiga.
 * Belum tervalidasi psikometrik; tanpa norma/cut-off; bukan alat diagnosis.
 */
(function registerSession21(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 21.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 21.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"FAKP-24")) throw new Error("ID instrumen FAKP-24 sudah digunakan.");
var scale=[
 {value:0,label:"Tidak pernah"},
 {value:1,label:"Jarang"},
 {value:2,label:"Kadang-kadang"},
 {value:3,label:"Sering"},
 {value:4,label:"Hampir setiap hari"}
];
var instruction="Kuesioner eksploratif ini ditujukan bagi orang dewasa berusia 18 tahun ke atas yang sedang menjalani pendidikan/pelatihan, bekerja, menjalankan usaha, atau sedang berupaya kembali ke kegiatan akademik/pekerjaan. Pikirkan pengalaman Anda selama 30 hari terakhir dalam kegiatan akademik dan/atau pekerjaan yang sedang atau paling baru Anda jalani. Jika salah satu ranah tidak relevan, jawab berdasarkan ranah yang paling relevan dan catat konteksnya untuk dibahas bersama konselor. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Formulir ini merupakan eksplorasi laporan diri orisinal, belum tervalidasi secara psikometrik, tidak memiliki norma atau cut-off, dan bukan alat diagnosis atau penilaian kompetensi kerja.";
var dimensions=[
 {name:"Pengelolaan Tuntutan dan Beban Aktivitas",itemNumbers:[1,2,3,4,5,6]},
 {name:"Fokus, Perencanaan, dan Penyelesaian Tugas",itemNumbers:[7,8,9,10,11,12]},
 {name:"Pengalaman Emosional dan Relasional di Lingkungan Akademik/Pekerjaan",itemNumbers:[13,14,15,16,17,18]},
 {name:"Keterlibatan, Makna, dan Akses terhadap Sumber Daya",itemNumbers:[19,20,21,22,23,24]}
];
var items=[
 "Saya merasa tuntutan belajar atau pekerjaan yang harus saya tangani melebihi kapasitas waktu dan energi yang tersedia.",
 "Saya kesulitan menentukan prioritas ketika beberapa tugas atau tanggung jawab datang bersamaan.",
 "Saya menunda tugas penting karena merasa kewalahan oleh banyaknya tuntutan.",
 "Saya kesulitan menjaga keseimbangan antara kegiatan akademik/pekerjaan dan kebutuhan pribadi.",
 "Perubahan jadwal atau tuntutan mendadak membuat saya kesulitan menyesuaikan rencana.",
 "Saya merasa tidak memiliki waktu pemulihan yang cukup setelah menyelesaikan tanggung jawab.",
 "Saya kesulitan memulai tugas meskipun memahami bahwa tugas tersebut perlu diselesaikan.",
 "Perhatian saya mudah teralihkan ketika mengerjakan tugas belajar atau pekerjaan.",
 "Saya kesulitan mempertahankan konsentrasi sampai suatu tugas selesai.",
 "Saya kesulitan memecah tugas besar menjadi langkah-langkah yang dapat dikerjakan.",
 "Saya sering kehilangan jejak tenggat waktu, instruksi, atau tindak lanjut yang perlu dilakukan.",
 "Saya kesulitan memeriksa kembali hasil pekerjaan atau tugas sebelum menyerahkannya.",
 "Saya merasa cemas atau tertekan ketika memikirkan tuntutan akademik atau pekerjaan.",
 "Saya merasa takut melakukan kesalahan sampai hal itu menghambat saya untuk mulai atau menyelesaikan tugas.",
 "Saya kesulitan menyampaikan kebutuhan, batas kemampuan, atau kendala kepada pengajar, atasan, atau rekan.",
 "Saya mengalami ketegangan atau konflik dengan orang lain di lingkungan belajar atau pekerjaan.",
 "Saya merasa kurang dihargai, didengarkan, atau diperlakukan secara adil dalam lingkungan akademik/pekerjaan.",
 "Pengalaman tidak menyenangkan di lingkungan belajar atau pekerjaan masih memengaruhi keterlibatan saya.",
 "Saya kesulitan menemukan alasan atau makna yang membuat saya tetap terlibat dalam kegiatan akademik/pekerjaan.",
 "Saya merasa kemampuan atau kontribusi saya tidak sesuai dengan tuntutan peran yang dijalani.",
 "Saya tidak mengetahui sumber bantuan yang dapat diakses ketika menghadapi kesulitan akademik/pekerjaan.",
 "Saya merasa dukungan atau fasilitas yang tersedia belum sesuai dengan kebutuhan saya untuk menjalankan tugas.",
 "Saya kesulitan meminta umpan balik atau bantuan ketika mengalami hambatan.",
 "Saya merasa perlu meninjau kembali beban, dukungan, atau arah kegiatan akademik/pekerjaan saya."
];
var instrument={
 id:"FAKP-24",
 shortName:"FAKP-24",
 title:"Formulir Asesmen Fungsi Akademik dan Pekerjaan",
 clientInstruction:instruction,
 scale:scale,
 items:items,
 exploratory:true,
 version:"0.1-exploratory",
 assessmentType:"self-report",
 targetPopulation:"Dewasa (18 tahun ke atas) dalam kegiatan akademik, pelatihan, pekerjaan, usaha, atau transisi kembali ke aktivitas tersebut",
 standardized:false,
 diagnosticUse:false,
 dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("FAKP-24",answers);
  if(!validation.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+validation.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:validation};
  var domains=dimensions.map(function(d){
   var values=d.itemNumbers.map(function(n){return answers[n-1];});
   var total=values.reduce(function(a,b){return a+b;},0);
   return {name:d.name,total:total,range:"0–24",mean:Number((total/6).toFixed(2)),itemCount:6};
  });
  var total=answers.reduce(function(a,b){return a+b;},0);
  return {
   total:total,totalRange:"0–96",domains:domains,
   display:"Skor deskriptif "+total+"/96 | "+domains.map(function(d){return d.name+": "+d.total+"/24 (rerata "+d.mean+"/4)";}).join(" | "),
   level:"Ringkasan frekuensi deskriptif; tidak ada norma, cut-off, kategori keparahan, atau diagnosis.",
   severity:"descriptive",scoringStatus:"scored",validation:validation,
   interpretationNote:"FAKP-24 adalah formulir eksploratif orisinal yang belum tervalidasi. Skor total dan domain hanya merangkum frekuensi kesulitan yang dilaporkan, bukan ukuran kompetensi, produktivitas objektif, gangguan mental, atau diagnosis. Skor tidak boleh digunakan untuk keputusan penerimaan, pemutusan hubungan kerja, promosi, kelulusan, atau keputusan berisiko tinggi lainnya. Tafsirkan berdasarkan konteks peran, jenis tuntutan, aksesibilitas, kondisi lingkungan, dukungan, dan wawancara. Jika ditemukan tekanan berat atau risiko keselamatan, lakukan asesmen langsung dan tindak lanjut yang sesuai."
  };
 }
};
if(items.length!==24 || dimensions.length!==4 || dimensions.some(function(d){return d.itemNumbers.length!==6;})) throw new Error("Struktur FAKP-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.PsychologySession21Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi21",instrumentIds:["FAKP-24"],itemCount:24,dimensionCount:4,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();