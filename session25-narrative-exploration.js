/* Sesi 25 — Eksplorasi naratif dan penyelesaian kalimat untuk klien dewasa.
 * Formulir orisinal aplikasi; bukan SCT/TAT terstandar, belum tervalidasi,
 * tanpa norma/cut-off, tanpa skor numerik, dan bukan alat diagnosis.
 * Stimulus naratif berupa skenario teks orisinal, bukan kartu TAT berlisensi.
 */
(function registerSession25(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 25.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi harus dimuat sebelum Sesi 25.");
["SCT-EKSPLORASI-08","NARASI-TEMATIK-04"].forEach(function(id){if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,id))throw new Error("ID instrumen "+id+" sudah digunakan.");});
function makeTextInstrument(id,title,instruction,items,maxLength){
 return {id:id,shortName:id,title:title,type:"free-text",maxLength:maxLength,clientInstruction:instruction,
  scale:[{value:"text",label:"Jawaban naratif"},{value:"skip",label:"Lewati pertanyaan"}],items:items,
  score:function(answers){
   var answered=answers.filter(function(value){return typeof value==="string"&&value.trim().length>0;}).length,skipped=answers.length-answered;
   return {total:null,numericScoreAvailable:false,answeredCount:answered,skippedCount:skipped,
    display:"Jawaban naratif: "+answered+" dari "+answers.length+" butir diisi; "+skipped+" dilewati",
    level:"Analisis kualitatif oleh pemeriksa; tanpa skor numerik",severity:"descriptive",assessmentType:"narrative",exploratory:true,
    interpretationNote:"Formulir orisinal aplikasi, bukan tes SCT/TAT terstandar dan belum tervalidasi psikometrik. Jawaban naratif bersifat subjektif; tidak membuktikan kejadian, trauma, konflik bawah sadar, atau diagnosis. Analisis tema harus mempertimbangkan konteks, wawancara, dan konfirmasi klien."};
  }
 };
}
INSTRUMENTS["SCT-EKSPLORASI-08"]=makeTextInstrument("SCT-EKSPLORASI-08","Eksplorasi Kalimat Tidak Lengkap (SCT orisinal aplikasi)",
 "Lengkapi kalimat dengan kata-kata Anda sendiri. Tidak ada jawaban benar atau salah. Anda boleh melewati pertanyaan apa pun dan tidak perlu menuliskan detail yang terasa tidak aman.",
 ["Ketika mengingat masa kecil, hal yang paling terasa bagi saya adalah…","Di lingkungan keluarga saat saya tumbuh, saya biasanya merasa…","Saya merasa aman dan diterima ketika…","Hal yang sulit saya sampaikan kepada orang lain adalah…","Ketika seseorang mengkritik atau menolak saya, biasanya saya…","Dalam hubungan dekat, hal yang paling saya butuhkan adalah…","Pengalaman masa lalu yang menurut saya masih memengaruhi kehidupan sekarang adalah…","Ketika kenangan atau perasaan tidak nyaman muncul, hal yang membantu saya adalah…"],2000);
INSTRUMENTS["NARASI-TEMATIK-04"]=makeTextInstrument("NARASI-TEMATIK-04","Eksplorasi Naratif Tematik Berbasis Skenario",
 "Bacalah skenario singkat berikut. Buat cerita atau refleksi sesuai pemaknaan Anda. Tidak ada tafsir benar atau salah. Skenario ini merupakan stimulus naratif orisinal aplikasi, bukan kartu TAT resmi atau tes proyektif terstandar. Anda boleh melewati bagian mana pun.",
 ["Seseorang duduk sendiri setelah menerima kabar yang belum sepenuhnya ia pahami. Menurut Anda, apa yang mungkin sedang terjadi, apa yang mungkin dirasakan orang tersebut, dan dukungan apa yang mungkin ia perlukan?","Dua orang yang dekat mengalami kesalahpahaman dan belum berbicara kembali. Bagaimana kisah mereka mungkin berkembang, dan apa yang dapat membantu mereka merasa didengar?","Seseorang menghadapi perubahan besar setelah periode kehidupan yang sulit. Apa yang mungkin menjadi tantangan, kekuatan, dan sumber dukungan bagi orang tersebut?","Bayangkan seseorang mulai merasa lebih aman setelah mendapat dukungan yang konsisten. Perubahan kecil apa yang mungkin terlihat dalam pikiran, perasaan, hubungan, atau aktivitas hariannya?"],3000);
window.Session25NarrativeCatalog=Object.freeze({version:"1.0-exploratory",sessionKey:"sesi25",instrumentIds:["SCT-EKSPLORASI-08","NARASI-TEMATIK-04"],itemCount:12,responseType:"free-text",standardized:false,diagnosticUse:false,numericScoring:false,ageMinimum:18});
})();
