/* Session 16 original exploratory instruments. Not diagnostic or normed. */
(function(){
"use strict";
if(typeof INSTRUMENTS==="undefined")throw new Error("Load instruments.js first.");
var scale=[{value:1,label:"Sangat Tidak Sesuai"},{value:2,label:"Tidak Sesuai"},{value:3,label:"Netral / Ragu-ragu"},{value:4,label:"Sesuai"},{value:5,label:"Sangat Sesuai"}];
var instruction="Pikirkan kebiasaan Anda dalam beberapa bulan terakhir. Seberapa sesuai setiap pernyataan menggambarkan kecenderungan Anda pada umumnya? Tidak ada jawaban benar atau salah. Hasil bersifat eksploratif, bukan diagnosis atau label kepribadian tetap.";
function reg(id,title,items,domains,reverse,note){
 INSTRUMENTS[id]={id:id,shortName:id,title:title,clientInstruction:instruction,scale:scale,items:items,session16:true,reverseItems:reverse,domains:domains,
 score:function(a){if(!Array.isArray(a)||a.length!==items.length||a.some(v=>!Number.isInteger(v)||v<1||v>5))return null;
 var k=a.map((v,i)=>reverse.indexOf(i)>=0?6-v:v),d=domains.map(x=>{var s=x.items.reduce((n,i)=>n+k[i],0);return{name:x.name,total:s,mean:Number((s/x.items.length).toFixed(2)),items:x.items.length};});
 var total=k.reduce((n,v)=>n+v,0);return{total:total,domains:d,display:d.map(x=>x.name+": "+x.total+"/"+(x.items*5)+" (rerata "+x.mean+"/5)").join(" | "),level:"Ringkasan eksploratif deskriptif; bukan diagnosis",severity:"descriptive",interpretationNote:note+" Skor domain dilaporkan terpisah tanpa norma atau cut-off."};}};
}
reg("PREF-KEPRIBADIAN-32","Eksplorasi Preferensi Kepribadian (32 butir)",[
"Setelah kegiatan bersama banyak orang, saya biasanya merasa lebih bersemangat.","Saya cenderung mengolah gagasan sendiri sebelum membicarakannya dengan orang lain.","Saya menikmati memulai percakapan dengan orang yang baru saya temui.","Saya lebih nyaman menyampaikan pendapat setelah mendapat waktu untuk memikirkannya sendiri.","Bertukar pikiran secara langsung membantu saya menemukan gagasan baru.","Saya memilih kelompok kecil ketika ingin membahas sesuatu secara mendalam.","Saya sering mencari kesempatan untuk terlibat dalam kegiatan bersama.","Saya membutuhkan waktu tenang setelah interaksi sosial yang panjang.",
"Saat mempelajari sesuatu, saya tertarik membayangkan kemungkinan penerapannya di masa depan.","Saya lebih mudah memahami penjelasan yang disertai contoh nyata dan spesifik.","Saya sering menghubungkan gagasan dari bidang yang berbeda.","Saya memperhatikan rincian praktis sebelum menyimpulkan suatu situasi.","Saya menikmati memikirkan beberapa kemungkinan solusi, termasuk yang belum pernah dicoba.","Saya lebih percaya pada informasi yang dapat diamati atau diperiksa secara langsung.","Saya tertarik mencari pola umum di balik beberapa kejadian.","Saya lebih suka petunjuk yang jelas tentang apa yang sedang terjadi saat ini.",
"Saya membandingkan pilihan berdasarkan kriteria yang sama sebelum memutuskan.","Saya mempertimbangkan terlebih dahulu bagaimana keputusan akan dirasakan oleh orang yang terdampak.","Saya berusaha memisahkan fakta dari kesan pribadi ketika menilai suatu persoalan.","Saya memberi bobot besar pada kebutuhan dan keadaan khusus setiap orang.","Saya merasa keputusan lebih mudah dipertanggungjawabkan jika alasan logisnya jelas.","Saya mempertimbangkan apakah keputusan dapat menjaga hubungan dan rasa saling menghargai.","Saya menguji apakah kesimpulan tetap konsisten ketika diterapkan pada kasus serupa.","Saya memperhatikan nilai pribadi yang mungkin terpengaruh oleh suatu keputusan.",
"Saya biasanya menyusun urutan langkah sebelum memulai pekerjaan yang kompleks.","Saya lebih suka membiarkan beberapa pilihan tetap terbuka sampai informasi tambahan tersedia.","Saya merasa terbantu ketika memiliki jadwal atau tenggat yang jelas.","Saya mudah menyesuaikan rencana ketika muncul kesempatan atau informasi baru.","Saya berusaha menyelesaikan satu tugas sebelum beralih ke tugas lain.","Saya sering menemukan cara yang lebih baik dengan mencoba beberapa pendekatan selama bekerja.","Saya merasa lebih tenang ketika prioritas kegiatan sudah ditentukan.","Saya tidak keberatan mengubah susunan kegiatan ketika keadaan berubah."
],[{name:"Orientasi keterlibatan sosial",items:[0,1,2,3,4,5,6,7]},{name:"Pendekatan terhadap informasi",items:[8,9,10,11,12,13,14,15]},{name:"Pertimbangan keputusan",items:[16,17,18,19,20,21,22,23]},{name:"Pengorganisasian aktivitas",items:[24,25,26,27,28,29,30,31]}],
[1,3,5,7,9,11,13,15,17,19,21,23,25,27,29,31],"Empat domain preferensi orisinal; bukan MBTI, tidak menghasilkan kode empat huruf atau 16 tipe.");
reg("IPIP-BIG5-50-ID","IPIP Big-Five Factor Markers — Terjemahan Kerja Bahasa Indonesia (50 butir)",[
"Saya menjadi pusat perhatian dalam suatu pesta atau pertemuan.",
"Saya kurang menunjukkan kepedulian terhadap orang lain.",
"Saya selalu siap menghadapi berbagai keperluan.",
"Saya mudah mengalami stres.",
"Saya memiliki kosakata yang kaya.",
"Saya tidak banyak berbicara.",
"Saya tertarik pada orang lain.",
"Saya sering membiarkan barang-barang milik saya berserakan.",
"Saya biasanya merasa santai.",
"Saya kesulitan memahami gagasan abstrak.",
"Saya merasa nyaman berada di sekitar orang lain.",
"Saya menghina atau merendahkan orang lain.",
"Saya memperhatikan hal-hal terperinci.",
"Saya mengkhawatirkan berbagai hal.",
"Saya memiliki imajinasi yang hidup.",
"Saya cenderung berada di latar belakang.",
"Saya dapat memahami dan merasakan perasaan orang lain.",
"Saya sering membuat keadaan menjadi berantakan.",
"Saya jarang merasa sedih berkepanjangan.",
"Saya tidak tertarik pada gagasan abstrak.",
"Saya memulai percakapan dengan orang lain.",
"Saya tidak tertarik pada masalah yang dialami orang lain.",
"Saya segera menyelesaikan pekerjaan atau tugas yang perlu dilakukan.",
"Saya mudah merasa terganggu.",
"Saya memiliki gagasan-gagasan yang sangat baik.",
"Saya tidak banyak memiliki hal untuk dikatakan.",
"Saya berhati lembut terhadap orang lain.",
"Saya sering lupa mengembalikan barang ke tempat semestinya.",
"Saya mudah merasa kesal.",
"Saya tidak memiliki imajinasi yang baik.",
"Saya berbicara dengan banyak orang yang berbeda dalam suatu acara.",
"Saya sebenarnya tidak terlalu tertarik pada orang lain.",
"Saya menyukai keteraturan.",
"Suasana hati saya sering berubah.",
"Saya cepat memahami sesuatu.",
"Saya tidak suka menarik perhatian kepada diri sendiri.",
"Saya meluangkan waktu untuk membantu orang lain.",
"Saya mengabaikan kewajiban saya.",
"Suasana hati saya sering naik turun.",
"Saya menggunakan kata-kata yang tidak sederhana.",
"Saya tidak keberatan menjadi pusat perhatian.",
"Saya dapat merasakan emosi yang dialami orang lain.",
"Saya mengikuti jadwal.",
"Saya mudah tersinggung.",
"Saya meluangkan waktu untuk merenungkan berbagai hal.",
"Saya pendiam ketika berada di sekitar orang yang belum dikenal.",
"Saya membuat orang lain merasa nyaman.",
"Saya teliti dan menuntut ketepatan dalam pekerjaan.",
"Saya sering merasa sedih.",
"Saya dipenuhi banyak gagasan."
],[{name:"Ekstraversi",items:[0,5,10,15,20,25,30,35,40,45]},{name:"Keramahan",items:[1,6,11,16,21,26,31,36,41,46]},{name:"Ketelitian",items:[2,7,12,17,22,27,32,37,42,47]},{name:"Stabilitas emosional",items:[3,8,13,18,23,28,33,38,43,48]},{name:"Intelek / Imajinasi",items:[4,9,14,19,24,29,34,39,44,49]}],
[1,3,5,7,9,11,13,15,17,19,21,23,25,27,28,29,31,33,35,37,38,43,45,48],
"Terjemahan kerja dari 50-item IPIP Big-Five Factor Markers. Butir mengikuti urutan sample resmi IPIP dan skor mengikuti kunci +/− resminya; terjemahan Indonesia ini belum melalui adaptasi bahasa/budaya atau validasi lokal. Skor faktor IV mengikuti arah stabilitas emosional.");
reg("EKSPLORASI-ENAM-DIMENSI-36","Eksplorasi Enam Dimensi Kepribadian (36 butir; kerangka orisinal)",[
"Saya berusaha menyampaikan keadaan sebenarnya meskipun hal itu tidak menguntungkan saya.","Saya menghindari mengambil keuntungan dari kekeliruan orang lain.","Saya merasa penting memperlakukan orang secara adil meskipun tidak ada yang mengawasi.","Saya bersedia mengakui kesalahan yang saya lakukan.","Saya berusaha konsisten antara perkataan dan tindakan.","Saya mempertimbangkan dampak keputusan terhadap hak orang lain.",
"Saya dapat mengenali perubahan emosi yang sedang saya alami.","Saya dapat menjelaskan hal yang membuat saya merasa rentan.","Saya biasanya menyadari ketika tekanan mulai memengaruhi respons saya.","Saya memberi waktu pada diri sendiri untuk memahami perasaan sebelum bereaksi.","Saya dapat meminta dukungan ketika menghadapi beban emosional.","Saya mampu menenangkan diri setelah mengalami kekecewaan.",
"Saya nyaman mengambil inisiatif ketika situasi membutuhkan tindakan.","Saya dapat menyampaikan gagasan di hadapan orang yang belum saya kenal.","Saya bersedia mencoba peran baru ketika diperlukan.","Saya dapat mempertahankan keterlibatan dalam kegiatan kelompok.","Saya mengambil langkah untuk memperkenalkan diri dalam lingkungan baru.","Saya berani menyampaikan pendapat dengan tetap menghargai orang lain.",
"Saya berusaha memahami alasan di balik pandangan yang berbeda.","Saya memberi kesempatan orang lain menjelaskan sudut pandangnya.","Saya mencari jalan tengah ketika terjadi perbedaan kepentingan.","Saya dapat menahan diri untuk tidak membalas perkataan yang menyakitkan.","Saya mempertimbangkan kebutuhan bersama ketika bekerja dalam kelompok.","Saya tetap menghormati orang lain ketika tidak menyetujui pendapatnya.",
"Saya menyusun prioritas sebelum mengerjakan beberapa tugas.","Saya berusaha memenuhi komitmen yang telah saya buat.","Saya memeriksa kembali pekerjaan sebelum menyelesaikannya.","Saya menjaga keteraturan pada hal-hal yang menjadi tanggung jawab saya.","Saya membagi pekerjaan besar menjadi langkah yang lebih kecil.","Saya melanjutkan tugas meskipun hasil awal belum memuaskan.",
"Saya tertarik mempelajari gagasan yang belum pernah saya temui.","Saya menikmati mencari penjelasan dari sudut pandang yang berbeda.","Saya menghubungkan informasi baru dengan pengetahuan sebelumnya.","Saya terbuka mempertimbangkan bukti yang bertentangan dengan dugaan saya.","Saya tertarik mencoba cara baru untuk menyelesaikan persoalan.","Saya meluangkan waktu untuk memikirkan pertanyaan yang kompleks."
],[{name:"Integritas dan keadilan",items:[0,1,2,3,4,5]},{name:"Kesadaran dan pengelolaan emosi",items:[6,7,8,9,10,11]},{name:"Inisiatif sosial",items:[12,13,14,15,16,17]},{name:"Kesabaran dan kerja sama",items:[18,19,20,21,22,23]},{name:"Disiplin dan tanggung jawab",items:[24,25,26,27,28,29]},{name:"Rasa ingin tahu dan keterbukaan gagasan",items:[30,31,32,33,34,35]}],[],
"Kerangka enam dimensi ini independen dan orisinal; bukan HEXACO atau HEXACO-PI-R dan tidak mengklaim kesetaraan dengannya.");
reg("EKSPLORASI-KEKUATAN-KARAKTER-24","Eksplorasi Kekuatan Karakter (24 butir; taksonomi orisinal)",[
"Saya berusaha memahami alasan dan bukti sebelum menerima suatu informasi.","Saya menikmati mempelajari keterampilan atau pengetahuan baru.","Saya dapat melihat persoalan dari beberapa sudut pandang.","Saya menggunakan pengalaman sebelumnya untuk mengambil pelajaran.",
"Saya bersedia mencoba langkah yang penting meskipun ada rasa takut.","Saya menyampaikan hal yang saya yakini dengan cara yang bertanggung jawab.","Saya tetap berusaha ketika menghadapi hambatan yang dapat diatasi.","Saya mengambil inisiatif ketika melihat sesuatu perlu diperbaiki.",
"Saya memperhatikan kebutuhan emosional orang di sekitar saya.","Saya berusaha hadir ketika orang yang saya pedulikan membutuhkan dukungan.","Saya menunjukkan penghargaan melalui tindakan sehari-hari.","Saya dapat membangun hubungan yang saling memberi dan menerima.",
"Saya mempertimbangkan keadilan ketika membagi tugas atau kesempatan.","Saya berusaha memenuhi tanggung jawab yang telah disepakati.","Saya mengakui kontribusi orang lain dalam keberhasilan bersama.","Saya bersedia memperbaiki dampak tindakan saya terhadap orang lain.",
"Saya dapat menunda respons spontan demi tujuan yang lebih penting.","Saya menjaga kebiasaan yang mendukung tujuan jangka panjang.","Saya dapat mengatur perhatian ketika menghadapi banyak gangguan.","Saya mengevaluasi pilihan sebelum bertindak dalam situasi yang menekan.",
"Saya dapat menemukan hal yang masih mungkin diperjuangkan dalam keadaan sulit.","Saya menetapkan tujuan yang memberi arah pada kegiatan saya.","Saya berusaha mempertahankan harapan yang realistis ketika menghadapi perubahan.","Saya menghubungkan kegiatan sehari-hari dengan nilai yang bermakna bagi saya."
],[{name:"Pembelajaran dan perspektif",items:[0,1,2,3]},{name:"Keberanian dan inisiatif",items:[4,5,6,7]},{name:"Kepedulian dan hubungan",items:[8,9,10,11]},{name:"Keadilan dan tanggung jawab",items:[12,13,14,15]},{name:"Pengaturan diri",items:[16,17,18,19]},{name:"Harapan dan makna",items:[20,21,22,23]}],[],
"Taksonomi kekuatan ini orisinal; bukan VIA Survey, tidak mereproduksi kategori resmi VIA dan tidak mengklaim ekuivalensi.");
})();