/* MBTI-style 40-item self-reflection instrument based on the user's supplied PDF.
 * Educational/exploratory only; not an official licensed MBTI instrument and not normed.
 */
(function () {
  "use strict";
  if (typeof INSTRUMENTS === "undefined") throw new Error("Load instruments.js first.");

  const dimensions = [
    { name:"Sumber Energi", left:"E", right:"I", start:0 },
    { name:"Pengolahan Informasi", left:"S", right:"N", start:10 },
    { name:"Pengambilan Keputusan", left:"T", right:"F", start:20 },
    { name:"Gaya Hidup & Struktur", left:"J", right:"P", start:30 }
  ];
  const profiles = {
    ISTJ:{nickname:"The Inspector (Pemeriksa)",strength:"Teliti, sistematis, bertanggung jawab, praktis, serta menjunjung tinggi fakta dan keandalan kerja.",growth:"Melatih fleksibilitas saat terjadi perubahan mendadak di luar rencana."},
    ISFJ:{nickname:"The Protector (Pelindung)",strength:"Hangat, setia, peka pada kebutuhan praktis orang lain, dan tekun menjaga stabilitas lingkungan.",growth:"Belajar menetapkan batasan pribadi agar tidak kelelahan membantu orang lain."},
    INFJ:{nickname:"The Advocate (Penasihat)",strength:"Visioner, empatik, berorientasi makna mendalam, dan mampu membaca motivasi tersembunyi orang lain.",growth:"Menjaga keseimbangan energi batin serta tidak memendam tekanan terlalu lama."},
    INTJ:{nickname:"The Architect (Arsitek)",strength:"Strategis, analitis, mandiri, dan terampil merancang sistem jangka panjang yang efisien.",growth:"Mengomunikasikan pertimbangan empatik agar tidak terkesan terlalu dingin."},
    ISTP:{nickname:"The Craftsman (Teknisi)",strength:"Tenang, observatif, logis, dan sigap memecahkan masalah teknis secara praktis di lapangan.",growth:"Membangun komitmen pada perencanaan jangka panjang dan komunikasi terbuka."},
    ISFP:{nickname:"The Artist (Seniman)",strength:"Lembut, estetik, autentik, dan hidup selaras dengan nilai personal serta pengalaman masa kini.",growth:"Berani menyuarakan pendapat secara tegas saat menghadapi perbedaan prinsip."},
    INFP:{nickname:"The Mediator (Penengah)",strength:"Idealis, imajinatif, tulus, dan terdorong kuat oleh nilai kemanusiaan serta ekspresi kreatif.",growth:"Menerjemahkan gagasan besar menjadi langkah eksekusi rutin yang terukur."},
    INTP:{nickname:"The Logician (Pemikir Logis)",strength:"Konseptual, kritis, rasa ingin tahu tinggi, dan gemar mengurai struktur logika di balik fenomena.",growth:"Menyelesaikan tahap eksekusi praktis tanpa terjebak analisis berlebihan."},
    ESTP:{nickname:"The Dynamo (Penggerak)",strength:"Energik, pragmatis, berani bertindak cepat, dan adaptif dalam situasi dinamis maupun negosiasi.",growth:"Mempertimbangkan dampak jangka panjang sebelum mengambil keputusan spontan."},
    ESFP:{nickname:"The Performer (Penghibur)",strength:"Ceria, ekspresif, ramah, dan mampu membangun suasana hangat serta kerja sama langsung.",growth:"Menjaga konsistensi pada tugas administratif dan perencanaan jangka panjang."},
    ENFP:{nickname:"The Campaigner (Inspirator)",strength:"Antusias, kreatif, mudah melihat potensi baru pada ide maupun orang, serta komunikatif.",growth:"Menjaga fokus pada prioritas utama hingga tuntas sebelum memulai proyek baru."},
    ENTP:{nickname:"The Debater (Inovator)",strength:"Cerdas, cepat menangkap pola, gemar berdiskusi intelektual, dan lihai menciptakan solusi baru.",growth:"Memperhatikan detail penyelesaian akhir dan kepekaan terhadap perasaan lawan bicara."},
    ESTJ:{nickname:"The Executive (Pengelola)",strength:"Tegas, terorganisasi, berorientasi hasil, dan efektif mengatur prosedur serta sumber daya tim.",growth:"Memberi ruang bagi pendekatan kreatif dan perspektif emosional anggota tim."},
    ESFJ:{nickname:"The Consul (Pengayom)",strength:"Kooperatif, suportif, peduli keharmonisan sosial, dan aktif merawat relasi dalam kelompok.",growth:"Menerima kritik objektif tanpa langsung mengaitkannya dengan penerimaan pribadi."},
    ENFJ:{nickname:"The Protagonist (Pembimbing)",strength:"Karismatik, empatik, persuasif, dan bersemangat mendorong pertumbuhan potensi orang lain.",growth:"Memprioritaskan kebutuhan pribadi dan tidak mengambil alih semua beban orang lain."},
    ENTJ:{nickname:"The Commander (Pemimpin)",strength:"Visioner, tegas, terstruktur, dan terampil mengarahkan strategi besar menuju target yang jelas.",growth:"Melatih kesabaran dalam mendengarkan masukan sebelum mengunci keputusan."}
  };
  const items = [
    ["Setelah seharian beraktivitas padat, Anda paling cepat pulih dengan:","Bertemu teman, mengobrol, atau ikut berkumpul.","Menyendiri, beristirahat tenang, atau menekuni hobi sendiri."],
    ["Dalam rapat atau diskusi kelompok, Anda biasanya:","Berbicara untuk menata pikiran dan langsung membagikan ide.","Menyimak dan memikirkan matang-matang sebelum berpendapat."],
    ["Pola pertemanan Anda umumnya:","Banyak kenalan lintas komunitas atau lingkungan.","Lingkaran kecil yang akrab dan mendalam."],
    ["Saat menghadiri acara yang belum banyak dikenal orangnya, Anda cenderung:","Menyapa duluan, membuka obrolan, dan cepat beradaptasi.","Mengamati sekitar dulu dan menunggu situasi yang terasa nyaman."],
    ["Suasana kerja yang paling membuat Anda bersemangat adalah:","Kolaboratif, ramai interaksi, dan penuh diskusi langsung.","Tenang, minim gangguan, dan memberi ruang fokus mandiri."],
    ["Ketika sedang memikirkan sebuah masalah, Anda lebih sering:","Mengajaknya berdiskusi agar pikiran menjadi lebih jernih.","Merenungkannya sendiri terlebih dahulu sebelum membagikannya."],
    ["Di akhir pekan, pilihan yang lebih sering menarik hati Anda adalah:","Keluar rumah untuk jalan-jalan atau mengikuti kegiatan sosial.","Berada di rumah untuk bersantai, membaca, atau menata waktu sendiri."],
    ["Saat menerima kabar baik atau pencapaian baru, reaksi pertama Anda adalah:","Ingin segera menceritakannya kepada orang lain.","Merasakannya secara internal terlebih dahulu sebelum bercerita."],
    ["Dalam menyampaikan gagasan, gaya Anda umumnya:","Spontan, ekspresif, dan berkembang sambil dijelaskan.","Terukur, ringkas, dan sudah dipertimbangkan sebelumnya."],
    ["Hal yang paling mudah menguras energi Anda dalam jangka panjang adalah:","Terlalu lama sendirian tanpa interaksi sosial.","Terlalu lama berada dalam keramaian atau tuntutan sosial terus-menerus."],
    ["Saat mempelajari keterampilan atau topik baru, Anda lebih dulu mencari:","Langkah praktis, contoh nyata, dan cara penerapan langsung.","Konsep dasar, pola besar, dan makna yang melatarbelakanginya."],
    ["Ketika menceritakan pengalaman kepada orang lain, Anda lebih fokus pada:","Rincian kejadian, waktu, tempat, dan fakta apa adanya.","Kesan menyeluruh, tema utama, dan kemungkinan maknanya."],
    ["Dalam menilai suatu situasi, Anda lebih bertumpu pada:","Data konkret, pengalaman langsung, dan bukti yang terlihat jelas.","Firasat, keterkaitan antar-ide, dan potensi ke depan."],
    ["Saat merencanakan sebuah acara atau proyek, Anda lebih cepat memperhatikan:","Jadwal, anggaran, logistik, dan urutan teknis pelaksanaan.","Visi akhir, konsep unik, dan peluang pengembangan baru."],
    ["Anda lebih tertarik pada pembicaraan mengenai:","Kejadian aktual, urusan praktis sehari-hari, dan fakta terkini.","Teori, gagasan abstrak, kemungkinan masa depan, dan simbolisme."],
    ["Ketika membaca instruksi atau panduan, kecenderungan Anda adalah:","Memperhatikan detail dan urutan langkah agar tidak meleset.","Menangkap maksud utamanya dulu lalu menyesuaikan caranya."],
    ["Pernyataan yang lebih terasa dekat dengan cara pandang Anda:","Fakta yang jelas lebih dapat diandalkan daripada spekulasi.","Di balik hal yang tampak biasa, selalu ada kemungkinan lain."],
    ["Dalam bekerja, Anda biasanya lebih cepat menangkap:","Kekurangan teknis atau detail kecil yang perlu segera dibenahi.","Pola berulang, implikasi jangka panjang, atau celah inovasi."],
    ["Saat menghadapi masalah baru, langkah awal Anda cenderung:","Mengecek kondisi nyata di lapangan dan apa yang sudah pernah berhasil.","Menggali berbagai kemungkinan penyebab dan pendekatan alternatif."],
    ["Dalam mendeskripsikan seseorang, Anda lebih sering menonjolkan:","Kebiasaan nyata, tindakan sehari-hari, dan sifat yang tampak jelas.","Karakter mendalam, dorongan batin, dan arah perkembangan dirinya."],
    ["Saat mengambil keputusan penting, pertimbangan utama Anda adalah:","Analisis logis, objektivitas, dan konsistensi prinsip.","Dampak emosional bagi orang-orang terlibat dan nilai personal Anda."],
    ["Ketika seorang teman curhat tentang kesulitannya, Anda cenderung:","Membantu menguraikan akar masalah dan menawarkan solusi praktis.","Mendengarkan dengan empati dan menguatkan perasaannya lebih dulu."],
    ["Dalam mengevaluasi suatu rencana atau kebijakan, Anda lebih mengutamakan:","Efektivitas, keadilan berbasis aturan, dan ketepatan logika.","Kemanusiaan, keharmonisan, dan dampaknya pada individu."],
    ["Saat terjadi perbedaan pendapat yang tajam, Anda lebih mudah:","Memisahkan isu atau argumen dari urusan perasaan pribadi.","Merasakan ketegangan emosi dan berupaya menjaga hubungan tetap rukun."],
    ["Kritik yang paling mudah Anda terima adalah kritik yang:","Jelas, lugas, dan berbasis argumen atau data yang tepat.","Disampaikan dengan nada hormat, suportif, dan membangun."],
    ["Dalam memimpin atau bekerja sama dalam tim, Anda lebih menekankan:","Standar kerja yang jelas, ketegasan, dan pencapaian target.","Rasa saling percaya, keterlibatan emosional, dan kekompakan."],
    ["Ketika harus mengatakan “tidak” atau menolak sesuatu, Anda merasa:","Cukup lugas selama alasannya masuk akal dan konsisten.","Sering memikirkan bagaimana penolakan itu akan dirasakan pihak lain."],
    ["Anda lebih menghargai pengakuan atas:","Ketajaman analisis, kompetensi, atau ketepatan solusi Anda.","Kepedulian, ketulusan, atau dukungan Anda kepada sesama."],
    ["Saat menimbang dua pilihan yang sama-sama menarik, Anda bertanya:","Mana yang paling rasional, efisien, dan tepat secara sistem?","Mana yang paling selaras dengan nilai saya dan baik bagi sekitar?"],
    ["Dalam situasi konflik, kelemahan yang perlu Anda waspadai adalah:","Terdengar terlalu dingin, keras, atau kurang peka pada perasaan.","Terlalu mengalah demi damai hingga mengabaikan kebutuhan sendiri."],
    ["Dalam menjalani hari-hari, Anda merasa paling tenang saat:","Punya rencana, jadwal, dan daftar hal yang jelas untuk diselesaikan.","Jadwal longgar dan memberi ruang untuk menyesuaikan diri dengan keadaan."],
    ["Menjelang tenggat waktu (deadline), pola kerja Anda umumnya:","Menyelesaikan lebih awal agar pekerjaan tuntas dan tidak terburu-buru.","Menjaga opsi tetap terbuka sambil memacu energi mendekati batas akhir."],
    ["Terkait rencana yang sudah disusun, Anda cenderung:","Mengikutinya dengan konsisten sampai selesai.","Mengubah atau menyesuaikannya jika muncul informasi atau peluang baru."],
    ["Kondisi meja kerja, berkas, atau ruang pribadi Anda biasanya:","Tertata rapi dan terkelompok sesuai fungsinya.","Fleksibel; sering berubah mengikuti aktivitas yang sedang berjalan."],
    ["Anda merasa lebih lega ketika:","Keputusan sudah diambil dan urusan ditutup tuntas.","Berbagai alternatif masih terbuka dan belum dikunci terlalu cepat."],
    ["Saat bepergian atau berlibur, Anda lebih nyaman bila:","Rencana utama, akomodasi, dan agenda sudah tersusun sebelumnya.","Banyak bagian diputuskan spontan sesuai situasi di tempat tujuan."],
    ["Dalam menghadapi tugas yang panjang, Anda lebih terbantu dengan:","Pembagian tahapan kerja dan target waktu yang pasti.","Kebebasan bereksplorasi tanpa tekanan aturan yang terlalu ketat."],
    ["Pandangan Anda terhadap aturan dan prosedur adalah:","Penting untuk menjaga keteraturan, kejelasan, dan kepastian.","Berguna sebagai acuan, tetapi sebaiknya tidak membatasi adaptasi."],
    ["Ketika sebuah proyek sudah berjalan, Anda lebih suka:","Mengarahkannya menuju penyelesaian yang rapi dan terukur.","Tetap mengamati kemungkinan perbaikan atau arah baru di tengah jalan."],
    ["Pernyataan yang lebih menggambarkan ritme kerja Anda:","Selesaikan dulu bagiannya, baru melangkah ke hal berikutnya.","Biarkan proses mengalir dan terbuka pada kejutan yang muncul."]
  ];
  const scale = [
    {value:1,label:"A — Pilihan A"},
    {value:2,label:"B — Pilihan B"}
  ];
  const profileList = Object.keys(profiles).map(function(code){return {code:code, ...profiles[code]};});
  INSTRUMENTS["MBTI-40-ID"] = {
    id:"MBTI-40-ID",
    shortName:"MBTI (40 butir)",
    title:"Tes Preferensi Kepribadian Berbasis Dikotomi MBTI (40 Butir)",
    clientInstruction:"Bacalah setiap situasi dan pilih A atau B yang paling menggambarkan kecenderungan alami Anda dalam keseharian. Pilih satu jawaban untuk setiap butir. Tidak ada jawaban benar atau salah. Instrumen ini untuk refleksi diri dan edukasi, bukan diagnosis.",
    scale:scale,
    items:items.map(function(item,index){return (index+1)+". "+item[0]+"\nA. "+item[1]+"\nB. "+item[2];}),
    session16:false,
    standaloneModule:true,
    responseFormat:"forced-choice-A-or-B",
    dimensions:dimensions,
    profiles:profiles,
    score:function(answers){
      if(!Array.isArray(answers)||answers.length!==40||answers.some(function(v){return v!==1&&v!==2;}))return null;
      const resultDimensions=dimensions.map(function(d){
        const segment=answers.slice(d.start,d.start+10);
        const left=segment.filter(function(v){return v===1;}).length;
        const right=10-left;
        const tied=left===right;
        const dominant=tied?(segment[0]===1?d.left:d.right):(left>right?d.left:d.right);
        const dominantCount=dominant===d.left?left:right;
        const diff=Math.abs(left-right);
        const strength=diff>=8?"Sangat dominan":diff>=4?"Jelas / kuat":diff===2?"Moderat / cukup":"Seimbang / situasional";
        return {name:d.name,leftLetter:d.left,rightLetter:d.right,leftScore:left,rightScore:right,dominant:dominant,dominantCount:dominantCount,dominantPercent:dominantCount*10,oppositePercent:(10-dominantCount)*10,tied:tied,tieItemNumber:tied?d.start+1:null,provisional:tied,strength:strength,tieRule:tied?"Skor seri 5–5: tinjau kembali butir nomor "+(d.start+1)+" bersama peserta, lalu pilih huruf yang paling konsisten dengan perilaku alami di luar tekanan pekerjaan. Huruf pada kode ini bersifat sementara.":""};
      });
      const code=resultDimensions.map(function(d){return d.dominant;}).join("");
      const requiresCounselorReview=resultDimensions.some(function(d){return d.tied;});
      const profile=profiles[code];
      return {
        totalAnswered:40,
        code:code,
        provisional:requiresCounselorReview,
        requiresCounselorReview:requiresCounselorReview,
        dimensions:resultDimensions,
        profile:profile,
        display:code+" — "+profile.nickname+" | "+resultDimensions.map(function(d){return d.name+": "+d.dominant+" ("+d.dominantPercent+"%; "+d.strength+")";}).join("; ")+" | Kekuatan: "+profile.strength+" | Area pengembangan: "+profile.growth,
        level:"Profil preferensi deskriptif; bukan diagnosis atau klasifikasi klinis",
        severity:"descriptive",
        interpretationNote:"Hasil merupakan kecenderungan pilihan pada 40 butir ini. Tidak memiliki norma populasi, cut-off klinis, atau validasi psikometrik lokal. Hasil ini bersifat eksploratif dan bukan diagnosis. Pada skor 5–5, tinjau butir ganjil pertama tiap dimensi (1, 11, 21, atau 31) bersama peserta; kode 4 huruf masih sementara sampai klarifikasi, bukan label tetap atau diagnosis, dan tidak boleh menjadi dasar tunggal keputusan klinis."
      };
    },
    interpretationNote:"Sumber: PDF pengguna, Tes Kepribadian MBTI Lengkap (40 Butir), halaman 1–8. Adaptasi teknis untuk alur kuesioner aplikasi; bukan instrumen resmi berlisensi atau tes MBTI terstandar."
  };
  window.MBTI40Profiles = profiles;
})();