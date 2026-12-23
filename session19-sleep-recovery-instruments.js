/* Sesi 19 — Psikologi Tidur dan Pemulihan.
 * Instrumen IPTP-24 disusun orisinal untuk eksplorasi laporan diri.
 * Bukan adaptasi ISI, PSQI, ESS, atau instrumen berlisensi lainnya.
 * Belum tervalidasi psikometrik; tanpa norma/cut-off; bukan alat diagnosis.
 */
(function registerSession19(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 19.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 19.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"IPTP-24")) throw new Error("ID instrumen IPTP-24 sudah digunakan.");
var scale=[
 {value:0,label:"Tidak pernah"},
 {value:1,label:"Jarang"},
 {value:2,label:"Kadang-kadang"},
 {value:3,label:"Sering"},
 {value:4,label:"Hampir setiap hari"}
];
var instruction="Kuesioner eksploratif ini ditujukan untuk responden dewasa berusia 18 tahun ke atas. Pikirkan pengalaman Anda selama 14 hari terakhir. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Formulir ini merupakan eksplorasi laporan diri yang disusun khusus untuk aplikasi, belum tervalidasi secara psikometrik, bukan instrumen baku, dan tidak digunakan untuk menetapkan diagnosis atau tingkat keparahan.";
var dimensions=[
 {name:"Kesulitan Memulai dan Mempertahankan Tidur",itemNumbers:[1,2,3,4,5,6]},
 {name:"Hambatan Kebiasaan dan Rutinitas Tidur",itemNumbers:[7,8,9,10,11,12]},
 {name:"Dampak Tidur terhadap Fungsi Sehari-hari",itemNumbers:[13,14,15,16,17,18]},
 {name:"Pemulihan Fisik dan Psikologis",itemNumbers:[19,20,21,22,23,24]}
];
var items=[
 "Saya membutuhkan waktu lama untuk dapat tertidur setelah berbaring.",
 "Pikiran yang terus berjalan membuat saya sulit memulai tidur.",
 "Saya terbangun pada malam hari dan kesulitan tidur kembali.",
 "Saya terbangun lebih awal daripada yang saya inginkan dan tidak dapat tidur kembali.",
 "Waktu tidur saya berubah-ubah sehingga sulit mempertahankan pola tidur yang teratur.",
 "Tidur saya terasa terganggu meskipun sudah menyediakan waktu yang cukup untuk beristirahat.",
 "Saya kesulitan menghentikan aktivitas ketika sudah mendekati waktu tidur.",
 "Saya menggunakan ponsel, komputer, atau perangkat digital hingga mengganggu waktu tidur saya.",
 "Saya mengonsumsi minuman berkafein pada waktu yang membuat saya sulit tidur.",
 "Saya melakukan aktivitas yang membuat tubuh atau pikiran tetap aktif ketika seharusnya mulai beristirahat.",
 "Saya kesulitan mempertahankan jadwal tidur dan bangun yang konsisten.",
 "Saya mengabaikan kebutuhan tidur karena pekerjaan, aktivitas, atau hiburan.",
 "Saya merasa mengantuk ketika menjalankan aktivitas pada siang hari.",
 "Saya kesulitan mempertahankan konsentrasi setelah bangun tidur.",
 "Saya menjadi lebih mudah tersinggung ketika kurang tidur.",
 "Saya merasa kemampuan mengingat atau memahami informasi menurun akibat tidur yang kurang baik.",
 "Saya kesulitan menyelesaikan aktivitas karena merasa lelah atau tidak bertenaga.",
 "Saya merasa pola tidur memengaruhi hubungan sosial, pekerjaan, atau kegiatan belajar saya.",
 "Saya bangun tidur dengan perasaan belum cukup beristirahat.",
 "Tubuh saya masih terasa lelah meskipun sudah tidur.",
 "Saya merasa ketegangan emosional masih terbawa setelah bangun tidur.",
 "Saya membutuhkan waktu cukup lama untuk merasa segar dan siap menjalani aktivitas.",
 "Saya merasa kesulitan memulihkan energi setelah menjalani hari yang melelahkan.",
 "Saya merasa kualitas istirahat saya belum cukup untuk membantu menghadapi aktivitas sehari-hari."
];
var instrument={
 id:"IPTP-24",
 shortName:"IPTP-24",
 title:"Inventori Pola Tidur dan Pemulihan",
 clientInstruction:instruction,
 scale:scale,
 items:items,
 exploratory:true,
 version:"0.1-exploratory",
 assessmentType:"self-report",
 targetPopulation:"Dewasa (18 tahun ke atas)",
 standardized:false,
 diagnosticUse:false,
 dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("IPTP-24",answers);
  if(!validation.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+validation.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:validation};
  var domains=dimensions.map(function(d){
   var values=d.itemNumbers.map(function(n){return answers[n-1];});
   var total=values.reduce(function(a,b){return a+b;},0);
   return {name:d.name,total:total,range:"0–24",mean:Number((total/6).toFixed(2)),itemCount:6};
  });
  var total=answers.reduce(function(a,b){return a+b;},0);
  return {
   total:total,totalRange:"0–96",domains:domains,display:"Skor deskriptif "+total+"/96 | "+domains.map(function(d){return d.name+": "+d.total+"/24 (rerata "+d.mean+"/4)";}).join(" | "),
   level:"Ringkasan frekuensi deskriptif; tidak ada norma, cut-off, kategori keparahan, atau diagnosis.",
   severity:"descriptive",scoringStatus:"scored",validation:validation,
   interpretationNote:"IPTP-24 adalah instrumen eksploratif orisinal yang belum tervalidasi. Skor total dan rerata domain hanya merangkum frekuensi pengalaman yang dilaporkan, bukan tingkat gangguan atau diagnosis. Tinjau butir dan konteks bersama klien. Keluhan mendengkur keras, terbangun tersedak, henti napas yang disaksikan, atau kantuk berat saat berkendara/aktivitas berisiko memerlukan tindak lanjut keselamatan dan pertimbangan pemeriksaan tenaga medis."
  };
 }
};
if(items.length!==24 || dimensions.length!==4 || dimensions.some(function(d){return d.itemNumbers.length!==6;})) throw new Error("Struktur IPTP-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.PsychologySession19Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi19",instrumentIds:["IPTP-24"],itemCount:24,dimensionCount:4,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();