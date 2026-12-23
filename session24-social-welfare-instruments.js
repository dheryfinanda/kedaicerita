/* Sesi 24 — Kesejahteraan Sosial Masyarakat.
 * KSM-24 adalah formulir eksploratif orisinal untuk pemetaan kebutuhan dan
 * percakapan pendampingan sosial. Bukan instrumen resmi pemerintah, belum
 * tervalidasi psikometrik, tanpa norma/cut-off, dan bukan penentu kelayakan bansos.
 */
(function registerSession24(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 24.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 24.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"KSM-24")) throw new Error("ID instrumen KSM-24 sudah digunakan.");
var scale=[
 {value:1,label:"Sangat tidak sesuai"},
 {value:2,label:"Tidak sesuai"},
 {value:3,label:"Cukup sesuai"},
 {value:4,label:"Sesuai"},
 {value:5,label:"Sangat sesuai"}
];
var instruction="Kuesioner KSM-24 membantu memahami kondisi kesejahteraan sosial dan kebutuhan dukungan. Jawablah berdasarkan keadaan Anda selama 30 hari terakhir. Pilih satu jawaban yang paling sesuai dengan keadaan sebenarnya. Kuesioner dapat diisi mandiri atau dibacakan oleh petugas tanpa mengarahkan jawaban. Jika ada kebutuhan mendesak, sampaikan langsung kepada petugas; jangan menunggu hasil skor. KSM-24 adalah formulir eksploratif orisinal aplikasi, belum tervalidasi secara psikometrik, tidak memiliki norma atau cut-off, bukan alat diagnosis, bukan asesmen resmi pemerintah, dan bukan dasar tunggal penetapan kelayakan bantuan sosial.";
var dimensions=[
 {name:"Pemenuhan Kebutuhan Dasar",itemNumbers:[1,2,3,4]},
 {name:"Keberfungsian Keluarga dan Dukungan Terdekat",itemNumbers:[5,6,7,8]},
 {name:"Dukungan dan Hubungan Sosial",itemNumbers:[9,10,11,12]},
 {name:"Partisipasi Sosial Masyarakat",itemNumbers:[13,14,15,16]},
 {name:"Akses Pelayanan Sosial",itemNumbers:[17,18,19,20]},
 {name:"Kemandirian dan Ketahanan Sosial",itemNumbers:[21,22,23,24]}
];
var items=[
 "Saya dapat memenuhi kebutuhan makanan sehari-hari.",
 "Saya memiliki tempat tinggal yang aman dan layak sesuai kondisi saya.",
 "Saya dapat memenuhi kebutuhan pakaian, kebersihan diri, dan kebutuhan dasar lainnya.",
 "Saya memiliki sumber daya atau dukungan untuk memenuhi kebutuhan hidup sehari-hari.",
 "Saya memiliki hubungan yang baik dengan keluarga atau orang terdekat.",
 "Saya dapat menyampaikan kebutuhan atau masalah kepada keluarga atau orang terdekat.",
 "Saya memperoleh dukungan dari keluarga atau orang terdekat ketika menghadapi kesulitan.",
 "Orang-orang yang tinggal bersama saya dapat bekerja sama dalam menghadapi kebutuhan sehari-hari.",
 "Saya memiliki orang yang dapat dihubungi ketika membutuhkan bantuan.",
 "Saya merasa diterima dan dihargai di lingkungan tempat tinggal saya.",
 "Saya memiliki hubungan yang cukup baik dengan tetangga atau masyarakat sekitar.",
 "Saya dapat memperoleh bantuan atau dukungan sosial ketika menghadapi kesulitan.",
 "Saya memiliki kesempatan untuk mengikuti kegiatan di lingkungan masyarakat.",
 "Saya dapat menyampaikan pendapat mengenai hal-hal yang memengaruhi lingkungan saya.",
 "Saya memiliki kesempatan untuk berkontribusi sesuai kemampuan dalam kegiatan masyarakat.",
 "Saya merasa dilibatkan dalam kegiatan bersama di lingkungan tempat tinggal saya.",
 "Saya mengetahui pihak atau tempat yang dapat dihubungi ketika membutuhkan pelayanan sosial.",
 "Saya dapat mengakses pelayanan kesehatan ketika saya atau keluarga membutuhkannya.",
 "Saya dapat mengakses layanan administrasi dan layanan publik yang diperlukan.",
 "Saya dapat memperoleh informasi tentang program bantuan atau pelayanan sosial yang relevan.",
 "Saya mampu mengenali masalah yang memengaruhi kehidupan saya atau keluarga.",
 "Saya dapat menentukan langkah yang perlu dilakukan ketika menghadapi kesulitan.",
 "Saya mampu mencari dan memanfaatkan sumber daya atau bantuan yang tersedia.",
 "Saya memiliki harapan dan keyakinan untuk memperbaiki kondisi kehidupan saya atau keluarga."
];
var instrument={
 id:"KSM-24",shortName:"KSM-24",title:"Kuesioner Kesejahteraan Sosial Masyarakat",
 clientInstruction:instruction,scale:scale,items:items,exploratory:true,
 version:"0.1-exploratory",assessmentType:"self-report",
 targetPopulation:"Masyarakat umum; pengisian mandiri atau didampingi petugas",
 standardized:false,diagnosticUse:false,dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("KSM-24",answers);
  if(!validation.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+validation.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:validation};
  var domains=dimensions.map(function(d){
   var values=d.itemNumbers.map(function(n){return answers[n-1];});
   var total=values.reduce(function(a,b){return a+b;},0);
   return {name:d.name,total:total,range:"4–20",mean:Number((total/4).toFixed(2)),itemCount:4};
  });
  var total=answers.reduce(function(a,b){return a+b;},0);
  return {
   total:total,totalRange:"24–120",domains:domains,
   display:"Ringkasan respons KSM-24 "+total+"/120 | "+domains.map(function(d){return d.name+": "+d.total+"/20 (rerata "+d.mean+"/5)";}).join(" | "),
   level:"Ringkasan deskriptif; tidak ada norma, cut-off, kategori kesejahteraan, atau diagnosis.",
   severity:"descriptive",scoringStatus:"scored",validation:validation,
   interpretationNote:"KSM-24 adalah formulir eksploratif orisinal yang belum tervalidasi secara psikometrik. Skor total dan domain hanya merangkum respons yang dilaporkan, bukan ukuran objektif atau klasifikasi baku kesejahteraan sosial. Tidak ada norma, cut-off, atau kategori rendah/tinggi yang tervalidasi. Skor bukan dasar tunggal pemberian, penolakan, atau prioritas bantuan sosial. Tinjau jawaban per butir dan kebutuhan mendesak melalui asesmen profesional, wawancara, observasi, serta verifikasi konteks. Untuk anak, lansia, penyandang disabilitas, atau responden yang memerlukan dukungan komunikasi, petugas perlu menyesuaikan cara penyampaian tanpa mengubah makna pertanyaan dan mengikuti ketentuan persetujuan serta perlindungan yang berlaku."
  };
 }
};
if(items.length!==24 || dimensions.length!==6 || dimensions.some(function(d){return d.itemNumbers.length!==4;})) throw new Error("Struktur KSM-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.SocialWelfareSession24Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi24",instrumentIds:["KSM-24"],itemCount:24,dimensionCount:6,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();
