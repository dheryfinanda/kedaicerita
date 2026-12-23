/* Sesi 23 — Psikologi Kesejahteraan Digital.
 * KSD-24 adalah formulir eksploratif orisinal untuk refleksi dan konseling.
 * Tidak menyalin butir, norma, atau skoring instrumen pihak ketiga.
 * Belum tervalidasi psikometrik; tanpa norma/cut-off; bukan alat diagnosis.
 */
(function registerSession23(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 23.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 23.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"KSD-24")) throw new Error("ID instrumen KSD-24 sudah digunakan.");
var scale=[
 {value:0,label:"Tidak pernah"},{value:1,label:"Jarang"},{value:2,label:"Kadang-kadang"},
 {value:3,label:"Sering"},{value:4,label:"Hampir setiap hari"}
];
var instruction="Kuesioner eksploratif ini ditujukan bagi orang dewasa berusia 18 tahun ke atas. Pikirkan pengalaman Anda selama 30 hari terakhir ketika menggunakan ponsel, komputer, media sosial, gim, atau layanan digital lainnya. Pernyataan berikut menggambarkan kesulitan yang mungkin muncul dalam mengelola penggunaan teknologi dan menjaga keseimbangan digital. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Anda boleh melewati pertanyaan yang terasa tidak nyaman dan membahasnya bersama konselor. Formulir ini merupakan instrumen eksploratif orisinal aplikasi, belum tervalidasi secara psikometrik, tidak memiliki norma atau cut-off, dan bukan alat diagnosis.";
var dimensions=[
 {name:"Kesadaran dan Pola Penggunaan Digital",itemNumbers:[1,2,3,4,5,6]},
 {name:"Perhatian, Distraksi, dan Kendali Penggunaan",itemNumbers:[7,8,9,10,11,12]},
 {name:"Dampak Emosional dan Sosial dari Aktivitas Digital",itemNumbers:[13,14,15,16,17,18]},
 {name:"Batasan Digital, Pemulihan, dan Keseimbangan Aktivitas",itemNumbers:[19,20,21,22,23,24]}
];
var items=[
 "Saya menggunakan perangkat digital lebih lama daripada yang saya rencanakan.",
 "Saya membuka aplikasi atau situs digital tanpa tujuan yang jelas.",
 "Saya kesulitan menyadari berapa banyak waktu yang telah saya habiskan di ruang digital.",
 "Saya tetap menggunakan perangkat meskipun kegiatan utama saya perlu diselesaikan.",
 "Saya merasa perlu memeriksa perangkat meskipun tidak ada kebutuhan yang mendesak.",
 "Saya kesulitan mengenali situasi ketika penggunaan digital mulai mengganggu rutinitas saya.",
 "Notifikasi atau pesan digital mengalihkan perhatian saya dari kegiatan yang sedang dilakukan.",
 "Saya berpindah-pindah aplikasi sehingga sulit mempertahankan fokus pada satu tugas.",
 "Saya memeriksa perangkat ketika sedang berbicara atau menghabiskan waktu bersama orang lain.",
 "Saya kesulitan menghentikan aktivitas digital ketika perlu kembali berkonsentrasi.",
 "Saya menunda pekerjaan atau tanggung jawab karena terdistraksi oleh konten digital.",
 "Saya merasa pikiran saya masih tertuju pada aktivitas digital ketika sedang mengerjakan hal lain.",
 "Konten digital membuat saya membandingkan kehidupan diri sendiri dengan kehidupan orang lain.",
 "Saya merasa tertekan untuk segera merespons pesan atau aktivitas orang lain di ruang digital.",
 "Interaksi digital membuat saya memikirkan penilaian orang lain terhadap diri saya.",
 "Saya merasa suasana hati saya mudah terpengaruh oleh komentar atau respons di ruang digital.",
 "Saya mengalami ketegangan atau konflik dengan orang lain akibat kebiasaan menggunakan perangkat.",
 "Saya kesulitan membatasi paparan terhadap konten digital yang membuat saya tidak nyaman.",
 "Saya menggunakan perangkat hingga mengurangi waktu istirahat atau tidur yang saya perlukan.",
 "Saya kesulitan berhenti menggunakan perangkat sebelum waktu tidur.",
 "Saya jarang mengambil jeda dari layar meskipun mata, tubuh, atau pikiran terasa lelah.",
 "Saya kesulitan menyediakan waktu tanpa perangkat untuk kegiatan yang penting bagi saya.",
 "Saya merasa aktivitas digital mengurangi waktu untuk bergerak, beristirahat, atau melakukan kegiatan langsung.",
 "Saya belum memiliki batasan penggunaan digital yang realistis dan dapat saya pertahankan."
];
var instrument={
 id:"KSD-24",shortName:"KSD-24",title:"Formulir Eksplorasi Psikologi Kesejahteraan Digital",
 clientInstruction:instruction,scale:scale,items:items,exploratory:true,
 version:"0.1-exploratory",assessmentType:"self-report",targetPopulation:"Dewasa (18 tahun ke atas)",
 standardized:false,diagnosticUse:false,dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("KSD-24",answers);
  if(!validation.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+validation.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:validation};
  var domains=dimensions.map(function(d){
   var values=d.itemNumbers.map(function(n){return answers[n-1];});
   var total=values.reduce(function(a,b){return a+b;},0);
   return {name:d.name,total:total,range:"0–24",mean:Number((total/6).toFixed(2)),itemCount:6};
  });
  var total=answers.reduce(function(a,b){return a+b;},0);
  return {
   total:total,totalRange:"0–96",domains:domains,
   display:"Skor frekuensi kesulitan pengelolaan digital yang dilaporkan "+total+"/96 | "+domains.map(function(d){return d.name+": "+d.total+"/24 (rerata "+d.mean+"/4)";}).join(" | "),
   level:"Ringkasan frekuensi deskriptif; tidak ada norma, cut-off, kategori keparahan, atau diagnosis.",
   severity:"descriptive",scoringStatus:"scored",validation:validation,
   interpretationNote:"KSD-24 adalah formulir eksploratif orisinal yang belum tervalidasi. Skor hanya merangkum frekuensi kesulitan yang dilaporkan pada empat domain dan bukan ukuran objektif kecanduan, gangguan penggunaan internet, kesehatan mental, produktivitas, atau kualitas relasi. Skor tidak menetapkan diagnosis atau kategori keparahan dan tidak boleh digunakan untuk memberi label atau mengambil keputusan berisiko tinggi. Bahas jawaban per butir dengan mempertimbangkan kebutuhan kerja atau belajar, aksesibilitas, tuntutan sosial, budaya, kondisi keluarga, dan konteks kehidupan. Penggunaan teknologi dapat bersifat penting, adaptif, atau diperlukan; nilai fungsi dan dampaknya, bukan durasi semata."
  };
 }
};
if(items.length!==24 || dimensions.length!==4 || dimensions.some(function(d){return d.itemNumbers.length!==6;})) throw new Error("Struktur KSD-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.PsychologySession23Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi23",instrumentIds:["KSD-24"],itemCount:24,dimensionCount:4,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();
