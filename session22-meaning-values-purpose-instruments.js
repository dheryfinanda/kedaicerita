/* Sesi 22 — Psikologi Makna Hidup, Nilai, dan Tujuan Pribadi.
 * PMNT-24 adalah formulir eksploratif orisinal untuk refleksi dan konseling.
 * Tidak menyalin butir, norma, atau skoring instrumen pihak ketiga.
 * Belum tervalidasi psikometrik; tanpa norma/cut-off; bukan alat diagnosis.
 */
(function registerSession22(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 22.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 22.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"PMNT-24")) throw new Error("ID instrumen PMNT-24 sudah digunakan.");
var scale=[
 {value:0,label:"Tidak pernah"},
 {value:1,label:"Jarang"},
 {value:2,label:"Kadang-kadang"},
 {value:3,label:"Sering"},
 {value:4,label:"Hampir setiap hari"}
];
var instruction="Kuesioner eksploratif ini ditujukan bagi orang dewasa berusia 18 tahun ke atas. Pikirkan pengalaman Anda selama 30 hari terakhir. Pernyataan berikut menanyakan kesulitan atau ketidakjelasan yang mungkin Anda alami ketika memikirkan hal-hal yang penting, bermakna, dan ingin Anda tuju dalam hidup. Makna hidup tidak harus berupa satu tujuan besar; nilai dan tujuan dapat beragam serta berubah mengikuti pengalaman dan keadaan. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Anda boleh melewati pertanyaan yang terasa tidak nyaman dan membahasnya bersama konselor. Formulir ini merupakan instrumen eksploratif orisinal aplikasi, belum tervalidasi secara psikometrik, tidak memiliki norma atau cut-off, dan bukan alat diagnosis.";
var dimensions=[
 {name:"Kejelasan dan Kesadaran Nilai Pribadi",itemNumbers:[1,2,3,4,5,6]},
 {name:"Makna, Kebermaknaan, dan Sumber Motivasi",itemNumbers:[7,8,9,10,11,12]},
 {name:"Keselarasan Nilai dengan Pilihan dan Tindakan",itemNumbers:[13,14,15,16,17,18]},
 {name:"Arah Kehidupan, Tujuan, dan Langkah Bermakna",itemNumbers:[19,20,21,22,23,24]}
];
var items=[
 "Saya kesulitan menjelaskan hal-hal yang paling penting bagi diri saya.",
 "Saya belum dapat membedakan keinginan pribadi dengan harapan orang lain terhadap saya.",
 "Saya merasa nilai-nilai yang saya pegang saling bertentangan ketika harus mengambil keputusan.",
 "Saya kesulitan menentukan prinsip yang ingin saya jadikan pegangan dalam situasi sulit.",
 "Saya sering mengubah pilihan karena belum yakin apa yang benar-benar penting bagi saya.",
 "Saya merasa belum mengenali nilai pribadi yang ingin saya pertahankan dalam berbagai peran kehidupan.",
 "Saya kesulitan menemukan hal yang membuat kehidupan sehari-hari terasa bermakna bagi saya.",
 "Saya merasa aktivitas yang saya jalani kehilangan makna meskipun tetap harus saya lakukan.",
 "Saya kesulitan melihat hubungan antara pengalaman hidup saya dan sesuatu yang saya anggap berarti.",
 "Saya merasa alasan yang mendorong saya menjalani kegiatan sehari-hari kurang jelas.",
 "Saya kesulitan menemukan sumber harapan atau motivasi ketika menghadapi masa yang tidak pasti.",
 "Saya merasa belum memiliki ruang untuk melakukan hal-hal yang memberi arti bagi kehidupan saya.",
 "Saya sering melakukan sesuatu yang bertentangan dengan nilai yang sebenarnya saya yakini.",
 "Saya mengesampingkan hal yang penting bagi diri sendiri karena takut mengecewakan orang lain.",
 "Saya merasa keputusan sehari-hari lebih banyak ditentukan oleh tekanan atau tuntutan dari luar diri.",
 "Saya kesulitan mempertahankan batas pribadi ketika tuntutan orang lain bertentangan dengan nilai saya.",
 "Saya menyesali pilihan karena merasa tindakan saya tidak sesuai dengan prinsip yang saya pegang.",
 "Saya kesulitan mengubah nilai yang saya yakini menjadi kebiasaan atau tindakan nyata.",
 "Saya kesulitan membayangkan arah kehidupan yang ingin saya bangun dalam beberapa waktu ke depan.",
 "Saya memiliki keinginan yang beragam tetapi kesulitan menentukan tujuan yang ingin diprioritaskan.",
 "Tujuan yang saya kejar terasa lebih banyak ditentukan oleh tuntutan lingkungan daripada pilihan saya sendiri.",
 "Saya kesulitan memecah tujuan pribadi menjadi langkah kecil yang realistis.",
 "Saya menunda langkah menuju tujuan karena takut gagal atau tidak yakin harus memulai dari mana.",
 "Saya kesulitan meninjau kembali tujuan atau arah hidup agar sesuai dengan keadaan dan nilai saya saat ini."
];
var instrument={
 id:"PMNT-24",shortName:"PMNT-24",
 title:"Formulir Eksplorasi Makna Hidup, Nilai, dan Tujuan Pribadi",
 clientInstruction:instruction,scale:scale,items:items,exploratory:true,
 version:"0.1-exploratory",assessmentType:"self-report",
 targetPopulation:"Dewasa (18 tahun ke atas)",standardized:false,diagnosticUse:false,
 dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("PMNT-24",answers);
  if(!validation.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+validation.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:validation};
  var domains=dimensions.map(function(d){
   var values=d.itemNumbers.map(function(n){return answers[n-1];});
   var total=values.reduce(function(a,b){return a+b;},0);
   return {name:d.name,total:total,range:"0–24",mean:Number((total/6).toFixed(2)),itemCount:6};
  });
  var total=answers.reduce(function(a,b){return a+b;},0);
  return {
   total:total,totalRange:"0–96",domains:domains,
   display:"Skor frekuensi kesulitan yang dilaporkan "+total+"/96 | "+domains.map(function(d){return d.name+": "+d.total+"/24 (rerata "+d.mean+"/4)";}).join(" | "),
   level:"Ringkasan frekuensi deskriptif; tidak ada norma, cut-off, kategori keparahan, atau diagnosis.",
   severity:"descriptive",scoringStatus:"scored",validation:validation,
   interpretationNote:"PMNT-24 adalah formulir eksploratif orisinal yang belum tervalidasi. Skor hanya merangkum frekuensi kesulitan atau ketidakjelasan yang dilaporkan pada empat domain; skor bukan ukuran objektif kebermaknaan, kualitas hidup, kematangan, atau keberhasilan seseorang. Skor tidak menetapkan adanya krisis eksistensial, gangguan mental, atau diagnosis dan tidak boleh digunakan untuk memberi label atau mengambil keputusan berisiko tinggi. Bahas jawaban per butir bersama klien dengan mempertimbangkan budaya, keyakinan, kondisi sosial, perubahan hidup, pilihan pribadi, dan konteks relasional. Hindari mengasumsikan bahwa setiap orang harus memiliki tujuan hidup tunggal atau tujuan yang sama."
  };
 }
};
if(items.length!==24 || dimensions.length!==4 || dimensions.some(function(d){return d.itemNumbers.length!==6;})) throw new Error("Struktur PMNT-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.PsychologySession22Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi22",instrumentIds:["PMNT-24"],itemCount:24,dimensionCount:4,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();
