/* Sesi 17 — instrumen laporan diri orisinal untuk eksplorasi dan diskusi konseling.
 * Bukan instrumen standar/diagnostik; belum divalidasi psikometrik atau dinormakan.
 * Tidak mereproduksi butir dari tes pihak ketiga.
 */
(function registerSession17(){
"use strict";
if(typeof INSTRUMENTS==="undefined") throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 17.");
if(typeof window==="undefined" || !window.InstrumentScoring) throw new Error("Mesin validasi skoring harus dimuat sebelum Sesi 17.");
var scale=[{value:1,label:"Tidak Pernah"},{value:2,label:"Jarang"},{value:3,label:"Kadang-kadang"},{value:4,label:"Sering"},{value:5,label:"Hampir Selalu"}];
var instruction="Pikirkan pengalaman Anda selama 30 hari terakhir. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Hasil ini merupakan laporan diri eksploratif, bukan tes baku atau diagnosis. Bahas hasil dan contoh situasi bersama konselor.";
var specs=[
{id:"S17-EI-01",title:"Eksplorasi Kecerdasan Emosional (EI/EQ)",shortName:"Kecerdasan Emosional",note:"Skor lebih tinggi menunjukkan keterampilan emosional yang lebih sering dilaporkan, bukan ukuran kecerdasan atau kemampuan tetap.",reverse:[4,9,14,19],dims:["Mengenali emosi diri","Memahami penyebab emosi","Mengelola respons emosional","Memanfaatkan emosi secara adaptif"],items:[
"Saya dapat menyebutkan emosi yang sedang saya rasakan dengan cukup spesifik.",
"Saya menyadari perubahan suasana hati sebelum memengaruhi tindakan saya.",
"Saya dapat membedakan rasa kecewa, marah, takut, dan sedih dalam pengalaman saya.",
"Saya sering tidak menyadari apa yang sedang saya rasakan sampai bereaksi berlebihan.",
"Saya mengenali tanda tubuh yang muncul ketika emosi saya berubah.",
"Saya berusaha memahami peristiwa yang memicu perubahan emosi saya.",
"Saya dapat mengenali kebutuhan yang berada di balik emosi tertentu.",
"Saya mempertimbangkan pengalaman sebelumnya untuk memahami reaksi emosional saya.",
"Saya sulit menemukan alasan mengapa suasana hati saya berubah.",
"Saya dapat membedakan fakta suatu kejadian dari tafsiran emosional saya.",
"Saya memberi jeda sebelum merespons ketika emosi terasa kuat.",
"Saya memiliki cara yang cukup sehat untuk menenangkan diri saat tertekan.",
"Saya dapat menyampaikan perasaan tanpa melampiaskannya kepada orang lain.",
"Saya membiarkan emosi sesaat menentukan keputusan yang penting.",
"Saya dapat kembali fokus setelah mengalami kekecewaan.",
"Saya mempertimbangkan perasaan dan informasi faktual ketika mengambil keputusan.",
"Saya menggunakan rasa gugup sebagai isyarat untuk mempersiapkan diri.",
"Saya dapat tetap menghargai orang lain ketika pendapat kami berbeda.",
"Saya mampu menyesuaikan cara menyampaikan pesan dengan keadaan emosional lawan bicara.",
"Saya mengabaikan emosi sampai akhirnya mengganggu aktivitas atau hubungan saya."
]},
{id:"S17-EMP-02",title:"Eksplorasi Empati dan Kepekaan Interpersonal",shortName:"Empati",note:"Skor lebih tinggi menunjukkan kecenderungan empatik yang lebih sering dilaporkan; empati tidak berarti harus menyetujui atau memikul semua masalah orang lain.",reverse:[4,9,14,19],dims:["Mengambil perspektif orang lain","Kepekaan afektif","Kepedulian dan respons suportif","Empati dengan batas pribadi"],items:[
"Saya berusaha melihat suatu peristiwa dari sudut pandang orang yang mengalaminya.",
"Saya mempertimbangkan latar belakang sebelum menilai perilaku seseorang.",
"Saya bertanya untuk memahami maksud orang lain sebelum menyimpulkan.",
"Saya menganggap cara pandang saya sendiri pasti paling benar.",
"Saya dapat membayangkan bagaimana situasi tertentu dirasakan oleh orang lain.",
"Saya ikut merasakan kepedihan ketika mengetahui seseorang mengalami kesulitan.",
"Saya peka terhadap perubahan ekspresi atau nada bicara orang lain.",
"Saya menyadari ketika ucapan saya mungkin melukai perasaan seseorang.",
"Saya tidak terpengaruh sama sekali ketika melihat orang lain mengalami kesusahan.",
"Saya dapat mendengarkan cerita emosional tanpa buru-buru menghakimi.",
"Saya menawarkan bantuan dengan mempertimbangkan kebutuhan orang yang bersangkutan.",
"Saya memberi ruang bagi orang lain untuk mengungkapkan perasaannya.",
"Saya menanyakan bentuk dukungan yang diinginkan sebelum memberi saran.",
"Saya menganggap masalah orang lain bukan sesuatu yang perlu didengarkan.",
"Saya dapat menunjukkan kepedulian meskipun tidak sepakat dengan pilihan seseorang.",
"Saya memahami bahwa membantu orang lain tidak berarti harus menyelesaikan semua masalahnya.",
"Saya dapat menjaga batas pribadi ketika mendengarkan masalah yang berat.",
"Saya mampu mengatakan tidak dengan tetap menghormati perasaan orang lain.",
"Saya membedakan empati dari kewajiban untuk selalu menyetujui orang lain.",
"Saya mengorbankan kebutuhan penting diri sendiri karena merasa harus selalu menolong."
]},
{id:"S17-PS-03",title:"Eksplorasi Kemampuan Pemecahan Masalah",shortName:"Problem Solving",note:"Skor lebih tinggi menunjukkan strategi pemecahan masalah adaptif yang lebih sering dilaporkan; bukan pengukuran kecerdasan atau performa objektif.",reverse:[4,9,14,19],dims:["Mendefinisikan masalah","Menghasilkan dan menilai alternatif","Melaksanakan keputusan","Meninjau hasil dan belajar"],items:[
"Saya menjelaskan masalah secara spesifik sebelum mencari jalan keluar.",
"Saya membedakan masalah utama dari hal-hal yang hanya menyertainya.",
"Saya mencari informasi yang relevan sebelum menentukan penyebab masalah.",
"Saya langsung bertindak tanpa memastikan apa sebenarnya masalahnya.",
"Saya mempertimbangkan faktor yang dapat dan tidak dapat saya kendalikan.",
"Saya menghasilkan lebih dari satu alternatif penyelesaian.",
"Saya membandingkan kelebihan dan risiko dari setiap pilihan.",
"Saya mempertimbangkan dampak keputusan terhadap pihak yang terlibat.",
"Saya merasa hanya ada satu jalan keluar ketika menghadapi kesulitan.",
"Saya meminta sudut pandang lain ketika informasi yang saya miliki belum cukup.",
"Saya menetapkan langkah pertama yang realistis setelah memilih solusi.",
"Saya membagi persoalan besar menjadi langkah-langkah yang lebih kecil.",
"Saya menentukan prioritas dan sumber daya yang diperlukan.",
"Saya menunda tindakan meskipun langkah awal yang aman sudah jelas.",
"Saya menyesuaikan rencana ketika muncul informasi baru.",
"Saya memeriksa apakah tindakan yang dipilih benar-benar mengurangi masalah.",
"Saya belajar dari hasil yang tidak sesuai harapan tanpa hanya menyalahkan diri.",
"Saya bersedia mengubah strategi jika pendekatan awal tidak berhasil.",
"Saya mencatat hal yang dapat diperbaiki untuk menghadapi masalah serupa.",
"Saya mengulangi cara yang sama meskipun berkali-kali tidak memberikan hasil."
]},
{id:"S17-AM-04",title:"Eksplorasi Pengelolaan Kemarahan (Anger Management)",shortName:"Pengelolaan Kemarahan",note:"Skor lebih tinggi menunjukkan strategi regulasi kemarahan yang lebih adaptif lebih sering dilaporkan; bukan penilaian risiko kekerasan atau diagnosis.",reverse:[4,9,14,19],dims:["Mengenali pemicu dan tanda kemarahan","Mengendalikan impuls","Mengekspresikan kemarahan secara aman","Pemulihan dan perbaikan konflik"],items:[
"Saya mengenali situasi yang biasanya memicu kemarahan saya.",
"Saya menyadari tanda awal kemarahan pada tubuh atau pikiran saya.",
"Saya dapat membedakan rasa marah dari rasa terluka, takut, atau kecewa.",
"Saya baru menyadari kemarahan setelah terlanjur bereaksi.",
"Saya memperhatikan keadaan yang membuat toleransi saya terhadap frustrasi menurun.",
"Saya mengambil jeda ketika merasakan dorongan untuk bereaksi keras.",
"Saya menggunakan cara aman untuk menurunkan ketegangan sebelum berbicara.",
"Saya dapat menunda pembicaraan konflik sampai diri lebih tenang.",
"Saya sulit menghentikan ucapan atau tindakan ketika sedang marah.",
"Saya mempertimbangkan akibat tindakan sebelum meluapkan kemarahan.",
"Saya menyampaikan keberatan dengan kata-kata yang jelas dan tidak mengancam.",
"Saya membahas perilaku yang menjadi masalah tanpa menyerang harga diri seseorang.",
"Saya dapat menetapkan batas ketika diperlakukan tidak adil tanpa melakukan intimidasi.",
"Saya menggunakan hinaan atau ancaman ketika merasa sangat marah.",
"Saya memilih menjauh sementara dari situasi yang berpotensi memanas dengan cara yang aman.",
"Saya bersedia mengakui dampak perilaku saya setelah konflik.",
"Saya mencoba memahami kebutuhan kedua pihak ketika ketegangan mulai mereda.",
"Saya meminta maaf dan memperbaiki dampak tindakan saya jika memang diperlukan.",
"Saya dapat membicarakan kembali masalah setelah semua pihak lebih tenang.",
"Saya menyimpan dendam dan mengulang konflik tanpa mencoba mencari penyelesaian."
]}
];
function build(s){
if(s.items.length!==20||s.dims.length!==4||s.reverse.length!==4) throw new Error("Struktur Sesi 17 tidak valid: "+s.id);
var dimensions=s.dims.map(function(name,i){return {name:name,itemNumbers:[i*5+1,i*5+2,i*5+3,i*5+4,i*5+5]};});
return {id:s.id,title:s.title,shortName:s.shortName,version:"0.1-exploratory",exploratory:true,assessmentType:"self-report",standardized:false,diagnosticUse:false,clientInstruction:instruction,scale:scale.map(function(x){return {value:x.value,label:x.label};}),items:s.items.slice(),dimensions:dimensions,reverseItems:s.reverse.slice(),score:function(answers){
var v=window.InstrumentScoring.validateAnswers(s.id,answers);
if(!v.ok)return {total:null,domains:[],display:"Belum dapat dihitung — "+v.message,level:"Belum dapat diinterpretasikan",severity:"incomplete",scoringStatus:"incomplete",validation:v};
var keyed=answers.map(function(x,i){return s.reverse.indexOf(i+1)>=0?6-x:x;});
var domains=dimensions.map(function(d){var values=d.itemNumbers.map(function(n){return keyed[n-1];}),sum=values.reduce(function(a,b){return a+b;},0);return {name:d.name,total:sum,range:"5–25",mean:Number((sum/5).toFixed(2)),itemCount:5};});
var total=keyed.reduce(function(a,b){return a+b;},0);
return {total:total,totalRange:"20–100",mean:Number((total/20).toFixed(2)),domains:domains,reverseScoredItems:s.reverse.slice(),display:"Total deskriptif "+total+"/100 · rerata "+(total/20).toFixed(2)+"/5 · "+domains.map(function(d){return d.name+": "+d.total+"/25";}).join(" | "),level:"Ringkasan eksploratif deskriptif; tanpa norma, cut-off, atau diagnosis.",severity:"descriptive",scoringStatus:"scored",interpretationNote:s.note+" Instrumen orisinal belum divalidasi secara psikometrik. Butir 4, 9, 14, dan 19 dibalik dengan rumus 6 − jawaban. Tidak digunakan untuk diagnosis atau satu-satunya dasar keputusan klinis; telaah bersama wawancara, konteks, dan observasi konselor.",validation:v};
}};
}
specs.forEach(function(s){if(Object.prototype.hasOwnProperty.call(INSTRUMENTS,s.id))throw new Error("ID duplikat: "+s.id);INSTRUMENTS[s.id]=build(s);});
window.PsychologySession17Catalog=Object.freeze({version:"0.1-exploratory",sessionKey:"sesi17",instrumentIds:specs.map(function(s){return s.id;}),itemCount:80,dimensionCount:16,assessmentType:"self-report",standardized:false,diagnosticUse:false});
})();