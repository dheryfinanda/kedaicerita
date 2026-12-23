/* Sesi 20 — Psikologi Duka, Kehilangan, dan Adaptasi.
 * Instrumen DKA-24 disusun orisinal untuk eksplorasi laporan diri.
 * Tidak mengadaptasi atau mereproduksi instrumen pihak ketiga.
 * Belum tervalidasi psikometrik; tanpa norma/cut-off; bukan alat diagnosis.
 */
(function registerSession20(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 20.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 20.");
if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,"DKA-24")) throw new Error("ID instrumen DKA-24 sudah digunakan.");
var scale=[
 {value:0,label:"Tidak pernah"},
 {value:1,label:"Jarang"},
 {value:2,label:"Kadang-kadang"},
 {value:3,label:"Sering"},
 {value:4,label:"Hampir setiap hari"}
];
var instruction="Kuesioner eksploratif ini ditujukan bagi orang dewasa berusia 18 tahun ke atas yang pernah mengalami kehilangan atau perubahan hidup bermakna, misalnya kematian orang terdekat, berakhirnya hubungan, perubahan kesehatan, kehilangan pekerjaan/peran, atau perubahan tempat tinggal. Pikirkan pengalaman Anda selama 30 hari terakhir yang berkaitan dengan kehilangan atau perubahan tersebut. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Jika ada pertanyaan yang terasa terlalu berat, Anda dapat berhenti sementara dan meminta pendampingan konselor sebelum melanjutkan. Jangan memaksakan diri untuk menjawab. Tidak ada jawaban benar atau salah. Instrumen ini merupakan formulir eksploratif orisinal aplikasi, belum tervalidasi secara psikometrik, tidak memiliki norma atau cut-off, dan bukan alat diagnosis. Respons duka berbeda antarindividu; skor tidak menentukan apakah duka Anda normal atau tidak.";
var dimensions=[
 {name:"Pengalaman Emosional terkait Kehilangan",itemNumbers:[1,2,3,4,5,6]},
 {name:"Dampak terhadap Aktivitas dan Fungsi Harian",itemNumbers:[7,8,9,10,11,12]},
 {name:"Kesulitan Menyesuaikan Diri terhadap Perubahan",itemNumbers:[13,14,15,16,17,18]},
 {name:"Hambatan Mengakses Dukungan dan Kebutuhan Pendampingan",itemNumbers:[19,20,21,22,23,24]}
];
var items=[
 "Kenangan tentang kehilangan atau perubahan tersebut muncul ketika saya tidak mengharapkannya.",
 "Saya merasa sedih ketika menghadapi hal-hal yang mengingatkan saya pada kehilangan atau perubahan itu.",
 "Saya merasakan kerinduan yang kuat terhadap seseorang, keadaan, atau peran yang telah hilang.",
 "Saya merasa sulit menerima bahwa keadaan telah berubah.",
 "Perasaan kehilangan muncul kembali pada waktu atau situasi tertentu.",
 "Saya mengalami beberapa emosi yang bercampur sehingga sulit menjelaskannya.",
 "Saya kesulitan berkonsentrasi pada pekerjaan, belajar, atau tanggung jawab sehari-hari.",
 "Saya menunda kegiatan penting karena pikiran atau perasaan terkait kehilangan.",
 "Rutinitas harian saya terganggu sejak mengalami kehilangan atau perubahan tersebut.",
 "Saya menarik diri dari kegiatan yang sebelumnya biasa saya lakukan.",
 "Saya merasa tenaga atau motivasi saya berkurang untuk menjalani aktivitas sehari-hari.",
 "Saya kesulitan menjaga kebutuhan dasar diri, seperti makan, beristirahat, atau merawat diri.",
 "Saya merasa masa depan sulit dibayangkan setelah perubahan yang saya alami.",
 "Saya kesulitan menemukan cara baru untuk menjalani peran atau tanggung jawab saya.",
 "Saya menyalahkan diri sendiri atas hal-hal yang berada di luar kendali saya.",
 "Saya menghindari situasi atau pembicaraan yang perlu saya hadapi terkait perubahan tersebut.",
 "Saya merasa identitas atau gambaran diri saya terguncang akibat kehilangan tersebut.",
 "Saya kesulitan menyeimbangkan kenangan tentang keadaan sebelumnya dengan tuntutan hidup saat ini.",
 "Saya merasa tidak memiliki orang yang cukup aman untuk diajak membicarakan pengalaman ini.",
 "Saya menahan perasaan karena khawatir dianggap berlebihan atau tidak dipahami.",
 "Saya kesulitan menyampaikan bentuk dukungan yang sebenarnya saya butuhkan.",
 "Saya merasa bantuan yang tersedia belum sesuai dengan kebutuhan saya.",
 "Saya tidak tahu langkah atau sumber bantuan yang dapat saya hubungi ketika keadaan terasa berat.",
 "Saya merasa perlu mendapatkan pendampingan lebih lanjut, tetapi belum mengetahui cara memulainya."
];
var instrument={
 id:"DKA-24",
 shortName:"DKA-24",
 title:"Inventori Duka, Kehilangan, dan Adaptasi",
 clientInstruction:instruction,
 scale:scale,
 items:items,
 exploratory:true,
 version:"0.1-exploratory",
 assessmentType:"self-report",
 targetPopulation:"Dewasa (18 tahun ke atas) dengan pengalaman kehilangan atau perubahan hidup bermakna",
 standardized:false,
 diagnosticUse:false,
 dimensions:dimensions,
 score:function(answers){
  var validation=window.InstrumentScoring.validateAnswers("DKA-24",answers);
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
   interpretationNote:"DKA-24 adalah formulir eksploratif orisinal yang belum tervalidasi. Skor total dan domain hanya merangkum frekuensi pengalaman yang dilaporkan; bukan ukuran tahapan, durasi, atau tingkat keparahan duka dan tidak membedakan duka normal dari gangguan klinis. Jangan gunakan skor untuk diagnosis, keputusan tunggal, atau membandingkan individu. Tinjau konteks kehilangan, budaya, waktu, fungsi, dukungan, dan kebutuhan klien melalui wawancara. Bila klien menyampaikan risiko keselamatan atau kebutuhan mendesak, lakukan asesmen keselamatan langsung dan ikuti prosedur rujukan setempat."
  };
 }
};
if(items.length!==24 || dimensions.length!==4 || dimensions.some(function(d){return d.itemNumbers.length!==6;})) throw new Error("Struktur DKA-24 tidak valid.");
INSTRUMENTS[instrument.id]=instrument;
window.PsychologySession20Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi20",instrumentIds:["DKA-24"],itemCount:24,dimensionCount:4,assessmentType:"self-report",standardized:false,diagnosticUse:false,aggregateScore:"descriptive-only"});
})();