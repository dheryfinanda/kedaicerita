/* Original exploratory item banks for Menu 6. These are not official, normed, or validated editions of named commercial instruments. */
(function(){
  "use strict";
  const scale = [
    {value:1,label:"Sangat tidak sesuai"},
    {value:2,label:"Kurang sesuai"},
    {value:3,label:"Kadang-kadang / netral"},
    {value:4,label:"Sesuai"},
    {value:5,label:"Sangat sesuai"}
  ];
  const defs = {
    big5:{
      title:"Big Five — Eksplorasi Lima Dimensi",
      shortTitle:"Big Five / IPIP-compatible",
      description:"30 pernyataan orisinal untuk refleksi lima domain kepribadian. Bukan salinan atau edisi resmi IPIP.",
      dimensions:[
        {id:"extraversion",label:"Ekstraversi"},
        {id:"agreeableness",label:"Keramahan / Kooperatif"},
        {id:"conscientiousness",label:"Kehati-hatian / Ketekunan"},
        {id:"emotional-stability",label:"Stabilitas Emosi"},
        {id:"openness",label:"Keterbukaan terhadap Pengalaman"}
      ],
      items:[
        ["Saya merasa berenergi ketika berinteraksi dengan banyak orang.","extraversion"],
        ["Saya mudah memulai percakapan dengan orang yang baru dikenal.","extraversion"],
        ["Saya menikmati kegiatan kelompok yang melibatkan partisipasi aktif.","extraversion"],
        ["Saya biasanya menyampaikan pendapat dalam diskusi.","extraversion"],
        ["Saya lebih memilih mengamati daripada menjadi pusat perhatian.","extraversion",true],
        ["Saya membutuhkan waktu sendiri setelah banyak bersosialisasi.","extraversion",true],
        ["Saya berusaha memahami sudut pandang orang lain sebelum menilai.","agreeableness"],
        ["Saya bersedia membantu ketika orang lain membutuhkan dukungan yang wajar.","agreeableness"],
        ["Saya menjaga cara berbicara agar tidak merendahkan orang lain.","agreeableness"],
        ["Saya dapat bekerja sama meskipun memiliki pendapat berbeda.","agreeableness"],
        ["Saya mudah curiga terhadap niat baik orang lain.","agreeableness",true],
        ["Saya cenderung mempertahankan pendapat tanpa mempertimbangkan masukan.","agreeableness",true],
        ["Saya menyelesaikan tugas sesuai tenggat yang telah disepakati.","conscientiousness"],
        ["Saya membuat rencana sebelum memulai pekerjaan yang kompleks.","conscientiousness"],
        ["Saya memeriksa kembali pekerjaan untuk mengurangi kesalahan.","conscientiousness"],
        ["Saya menjaga keteraturan dalam tanggung jawab sehari-hari.","conscientiousness"],
        ["Saya sering menunda tugas meskipun mengetahui batas waktunya.","conscientiousness",true],
        ["Saya mudah meninggalkan pekerjaan yang belum selesai.","conscientiousness",true],
        ["Saya dapat menenangkan diri setelah mengalami kekecewaan.","emotional-stability"],
        ["Saya tetap dapat berpikir jernih ketika menghadapi tekanan.","emotional-stability"],
        ["Perubahan rencana tidak selalu membuat saya kehilangan kendali emosi.","emotional-stability"],
        ["Saya mampu pulih secara bertahap setelah hari yang berat.","emotional-stability"],
        ["Kekhawatiran sering mengganggu konsentrasi saya.","emotional-stability",true],
        ["Saya mudah merasa kewalahan ketika beberapa masalah muncul bersamaan.","emotional-stability",true],
        ["Saya tertarik mempelajari gagasan yang berbeda dari kebiasaan saya.","openness"],
        ["Saya menikmati kegiatan kreatif atau mencoba pendekatan baru.","openness"],
        ["Saya ingin memahami alasan dan konteks di balik suatu hal.","openness"],
        ["Saya tertarik pada seni, budaya, atau pengalaman yang beragam.","openness"],
        ["Saya lebih nyaman menggunakan cara lama meskipun ada alternatif baru.","openness",true],
        ["Saya jarang tertarik mengeksplorasi topik yang belum saya kenal.","openness",true]
      ]
    },
    hexaco:{
      title:"HEXACO — Eksplorasi Enam Domain",
      shortTitle:"HEXACO-inspired",
      description:"36 pernyataan orisinal untuk refleksi enam domain. Bukan HEXACO-PI-R resmi atau versi tervalidasi.",
      dimensions:[
        {id:"honesty-humility",label:"Kejujuran dan Kerendahan Hati"},
        {id:"emotionality",label:"Emosionalitas"},
        {id:"extraversion",label:"Ekstraversi"},
        {id:"agreeableness",label:"Kesepakatan / Kelembutan"},
        {id:"conscientiousness",label:"Kehati-hatian"},
        {id:"openness",label:"Keterbukaan"}
      ],
      items:[
        ["Saya menyampaikan informasi secara jujur meskipun hasilnya tidak menguntungkan saya.","honesty-humility"],
        ["Saya menghindari mengambil keuntungan dari orang yang kurang memahami situasi.","honesty-humility"],
        ["Saya tidak merasa lebih berhak daripada orang lain karena status saya.","honesty-humility"],
        ["Saya mengakui kontribusi orang lain ketika pekerjaan berhasil.","honesty-humility"],
        ["Saya tergoda melebih-lebihkan pencapaian agar terlihat lebih unggul.","honesty-humility",true],
        ["Saya menganggap aturan etis boleh diabaikan jika saya bisa memperoleh keuntungan.","honesty-humility",true],
        ["Saya mudah tersentuh ketika orang yang saya pedulikan mengalami kesulitan.","emotionality"],
        ["Saya mencari dukungan ketika menghadapi situasi yang sangat menekan.","emotionality"],
        ["Saya memikirkan keselamatan orang-orang yang penting bagi saya.","emotionality"],
        ["Saya dapat mengenali ketika perasaan saya membutuhkan perhatian.","emotionality"],
        ["Saya jarang merasa perlu berbagi kekhawatiran dengan siapa pun.","emotionality",true],
        ["Saya cenderung mengabaikan dampak emosional suatu peristiwa pada diri saya.","emotionality",true],
        ["Saya nyaman mengambil peran aktif dalam pertemuan sosial.","extraversion"],
        ["Saya mudah menunjukkan antusiasme ketika bertemu orang lain.","extraversion"],
        ["Saya menikmati kesempatan memperluas jaringan pertemanan.","extraversion"],
        ["Saya dapat berbicara dengan percaya diri dalam kelompok.","extraversion"],
        ["Saya menghindari interaksi sosial meskipun sebenarnya ingin terlibat.","extraversion",true],
        ["Saya jarang merasa nyaman memulai interaksi dengan orang lain.","extraversion",true],
        ["Saya berusaha tetap tenang ketika terjadi perbedaan pendapat.","agreeableness"],
        ["Saya bersedia memaafkan kesalahan yang telah diakui dan diperbaiki.","agreeableness"],
        ["Saya memilih menyelesaikan konflik tanpa mempermalukan pihak lain.","agreeableness"],
        ["Saya dapat menerima kritik tanpa langsung membalas dengan serangan pribadi.","agreeableness"],
        ["Saya mudah menyimpan kemarahan dalam waktu lama.","agreeableness",true],
        ["Saya sering membalas ketidaksetujuan dengan kata-kata tajam.","agreeableness",true],
        ["Saya menyiapkan langkah kerja sebelum memulai tugas penting.","conscientiousness"],
        ["Saya memperhatikan detail yang dapat memengaruhi kualitas hasil.","conscientiousness"],
        ["Saya menjaga komitmen meskipun motivasi sedang menurun.","conscientiousness"],
        ["Saya menggunakan waktu dan sumber daya secara terencana.","conscientiousness"],
        ["Saya sering bertindak tanpa memeriksa konsekuensinya.","conscientiousness",true],
        ["Saya mudah mengabaikan tanggung jawab yang terasa membosankan.","conscientiousness",true],
        ["Saya tertarik mengeksplorasi ide yang belum pernah saya pertimbangkan.","openness"],
        ["Saya menikmati mempelajari bidang pengetahuan yang beragam.","openness"],
        ["Saya menghargai karya kreatif dengan pendekatan yang tidak biasa.","openness"],
        ["Saya senang menghubungkan gagasan dari bidang yang berbeda.","openness"],
        ["Saya menolak gagasan baru sebelum memahami alasannya.","openness",true],
        ["Saya lebih suka menghindari pengalaman yang berbeda dari rutinitas.","openness",true]
      ]
    },
    via:{
      title:"Pemetaan 24 Kekuatan Karakter",
      shortTitle:"VIA framework-inspired",
      description:"24 refleksi singkat, masing-masing menilai satu kekuatan karakter. Bukan VIA Survey resmi; setiap kekuatan diukur dengan satu butir.",
      dimensions:[
        {id:"creativity",label:"Kreativitas"},
        {id:"curiosity",label:"Keingintahuan"},
        {id:"judgment",label:"Keterbukaan Berpikir"},
        {id:"love-learning",label:"Kecintaan Belajar"},
        {id:"perspective",label:"Perspektif"},
        {id:"bravery",label:"Keberanian"},
        {id:"perseverance",label:"Ketekunan"},
        {id:"honesty",label:"Kejujuran"},
        {id:"zest",label:"Semangat"},
        {id:"love",label:"Kasih Sayang"},
        {id:"kindness",label:"Kebaikan Hati"},
        {id:"social-intelligence",label:"Kecerdasan Sosial"},
        {id:"teamwork",label:"Kerja Sama"},
        {id:"fairness",label:"Keadilan"},
        {id:"leadership",label:"Kepemimpinan"},
        {id:"forgiveness",label:"Pemaafan"},
        {id:"humility",label:"Kerendahan Hati"},
        {id:"prudence",label:"Kebijaksanaan Praktis"},
        {id:"self-regulation",label:"Pengendalian Diri"},
        {id:"appreciation",label:"Apresiasi Keindahan"},
        {id:"gratitude",label:"Rasa Syukur"},
        {id:"hope",label:"Harapan"},
        {id:"humor",label:"Humor"},
        {id:"spirituality",label:"Makna dan Spiritualitas"}
      ],
      items:[
        ["Saya menemukan cara baru ketika menghadapi persoalan yang sama.", "creativity"],
        ["Saya mengajukan pertanyaan untuk memahami hal yang belum saya ketahui.", "curiosity"],
        ["Saya memeriksa bukti sebelum menerima suatu kesimpulan.", "judgment"],
        ["Saya meluangkan waktu untuk mempelajari hal yang bermanfaat bagi saya.", "love-learning"],
        ["Saya dapat melihat persoalan dari sudut pandang yang lebih luas.", "perspective"],
        ["Saya bersedia menyampaikan hal yang benar meskipun terasa tidak nyaman.", "bravery"],
        ["Saya tetap berusaha setelah mengalami hambatan.", "perseverance"],
        ["Saya berusaha menyampaikan keadaan secara apa adanya.", "honesty"],
        ["Saya menunjukkan antusiasme ketika melakukan kegiatan yang bermakna.", "zest"],
        ["Saya menjaga hubungan dekat dengan perhatian dan kepedulian.", "love"],
        ["Saya melakukan kebaikan tanpa selalu mengharapkan balasan.", "kindness"],
        ["Saya peka terhadap perasaan dan kebutuhan orang lain.", "social-intelligence"],
        ["Saya berkontribusi untuk mencapai tujuan bersama.", "teamwork"],
        ["Saya berusaha memperlakukan orang secara adil.", "fairness"],
        ["Saya membantu kelompok bergerak menuju tujuan yang jelas.", "leadership"],
        ["Saya bersedia memberi kesempatan memperbaiki kesalahan.", "forgiveness"],
        ["Saya dapat mengakui keterbatasan dan belajar dari orang lain.", "humility"],
        ["Saya mempertimbangkan akibat sebelum mengambil keputusan.", "prudence"],
        ["Saya dapat mengatur dorongan sesaat demi tujuan yang lebih penting.", "self-regulation"],
        ["Saya memperhatikan keindahan atau kualitas baik dalam lingkungan sekitar.", "appreciation"],
        ["Saya menyadari dan menghargai bantuan yang saya terima.", "gratitude"],
        ["Saya dapat membayangkan langkah yang mungkin memperbaiki keadaan.", "hope"],
        ["Saya menggunakan humor secara hangat tanpa merendahkan orang lain.", "humor"],
        ["Saya berusaha menemukan makna dalam pengalaman hidup saya.", "spirituality"]
      ]
    },
    attachment:{
      title:"Eksplorasi Pola Kelekatan dalam Relasi",
      shortTitle:"Attachment Style — eksploratif",
      description:"24 pernyataan orisinal tentang rasa aman, kecemasan relasional, jarak emosional, dan respons terhadap kedekatan. Bukan alat diagnosis.",
      dimensions:[
        {id:"secure",label:"Rasa Aman dalam Kedekatan"},
        {id:"anxious",label:"Kecemasan Relasional"},
        {id:"avoidant",label:"Kecenderungan Menjaga Jarak"},
        {id:"fearful",label:"Konflik antara Ingin Dekat dan Takut Terluka"}
      ],
      items:[
        ["Saya dapat menyampaikan kebutuhan kepada orang dekat tanpa merasa harus menyembunyikannya.","secure"],
        ["Saya dapat memberi dan menerima dukungan dalam hubungan.","secure"],
        ["Saya tetap merasa memiliki diri sendiri ketika menjalin kedekatan.","secure"],
        ["Saya dapat membicarakan perbedaan tanpa menganggap hubungan akan berakhir.","secure"],
        ["Saya nyaman membangun kepercayaan secara bertahap.","secure"],
        ["Saya dapat meminta ruang pribadi tanpa memutus hubungan.","secure"],
        ["Saya sering khawatir orang dekat akan meninggalkan saya.","anxious"],
        ["Saya membutuhkan kepastian berulang agar merasa dihargai.","anxious"],
        ["Perubahan kecil dalam komunikasi dapat membuat saya cemas tentang hubungan.","anxious"],
        ["Saya mudah membandingkan perhatian yang saya terima dengan perhatian kepada orang lain.","anxious"],
        ["Saya sering memikirkan apakah saya cukup penting bagi pasangan atau orang dekat.","anxious"],
        ["Saya merasa sulit tenang ketika pesan saya belum dibalas.","anxious"],
        ["Saya lebih suka menyelesaikan masalah sendiri daripada meminta dukungan emosional.","avoidant"],
        ["Saya merasa tidak nyaman ketika orang lain terlalu bergantung kepada saya.","avoidant"],
        ["Saya cenderung mengalihkan pembicaraan ketika percakapan menjadi sangat pribadi.","avoidant"],
        ["Saya menjaga jarak ketika hubungan mulai terasa terlalu dekat.","avoidant"],
        ["Saya sulit menunjukkan kebutuhan emosional meskipun mempercayai seseorang.","avoidant"],
        ["Saya merasa lebih aman jika tidak terlalu bergantung pada orang lain.","avoidant"],
        ["Saya menginginkan kedekatan tetapi sekaligus takut disakiti.","fearful"],
        ["Saya dapat menarik diri ketika mulai merasa sangat membutuhkan seseorang.","fearful"],
        ["Saya sulit mempercayai niat baik meskipun menginginkan hubungan yang dekat.","fearful"],
        ["Pengalaman relasi yang menyakitkan dapat membuat saya ragu menerima perhatian.","fearful"],
        ["Saya kadang menguji kepedulian orang lain karena takut ditolak.","fearful"],
        ["Saya merasa bimbang antara mendekat dan menjaga jarak ketika terjadi konflik.","fearful"]
      ]
    },
    "love-language":{
      title:"Eksplorasi Preferensi Ekspresi dan Penerimaan Afeksi",
      shortTitle:"Love Language — refleksi 5 preferensi",
      description:"25 pernyataan orisinal mengenai cara memberi dan menerima perhatian. Bukan kuesioner resmi atau alat ukur baku.",
      dimensions:[
        {id:"words",label:"Kata-kata Apresiasi"},
        {id:"time",label:"Waktu Berkualitas"},
        {id:"service",label:"Tindakan Membantu"},
        {id:"gifts",label:"Pemberian Bermakna"},
        {id:"touch",label:"Sentuhan yang Disepakati"}
      ],
      items:[
        ["Ucapan terima kasih yang tulus membuat saya merasa dihargai.","words"],
        ["Saya merasa dekat ketika seseorang menyampaikan dukungan secara verbal.","words"],
        ["Pujian yang spesifik lebih bermakna bagi saya daripada hadiah mahal.","words"],
        ["Saya senang mendengar secara langsung alasan seseorang menghargai saya.","words"],
        ["Pesan singkat yang hangat dapat membuat hari saya terasa lebih baik.","words"],
        ["Saya merasa diperhatikan ketika seseorang menyediakan waktu tanpa terdistraksi.","time"],
        ["Percakapan mendalam lebih berarti bagi saya daripada kegiatan yang mewah.","time"],
        ["Saya menikmati kegiatan sederhana yang dilakukan bersama.","time"],
        ["Saya menghargai kehadiran penuh ketika sedang berbagi cerita.","time"],
        ["Saya merasa dekat melalui pengalaman yang direncanakan bersama.","time"],
        ["Bantuan nyata ketika saya kewalahan membuat saya merasa didukung.","service"],
        ["Saya menghargai seseorang yang menepati janji melalui tindakan.","service"],
        ["Tindakan kecil yang meringankan tanggung jawab saya terasa bermakna.","service"],
        ["Saya merasa diperhatikan ketika orang lain menawarkan bantuan yang saya butuhkan.","service"],
        ["Konsistensi tindakan lebih meyakinkan saya daripada janji panjang.","service"],
        ["Benda sederhana yang dipilih dengan mempertimbangkan minat saya terasa istimewa.","gifts"],
        ["Saya menghargai kenang-kenangan yang mengingatkan pada pengalaman bersama.","gifts"],
        ["Saya merasa diperhatikan ketika seseorang mengingat hal kecil yang saya sukai.","gifts"],
        ["Makna di balik pemberian lebih penting daripada harganya.","gifts"],
        ["Kejutan kecil yang sesuai kebutuhan saya membuat saya merasa diingat.","gifts"],
        ["Sentuhan yang saya setujui dapat memberi rasa hangat dan kedekatan.","touch"],
        ["Saya merasa nyaman dengan pelukan ketika situasi dan batasan saya dihormati.","touch"],
        ["Gestur fisik yang lembut dapat membantu saya merasa terhubung.","touch"],
        ["Saya menghargai kedekatan fisik yang didahului komunikasi dan persetujuan.","touch"],
        ["Saya merasa dekat melalui bentuk sentuhan yang aman dan sesuai batas pribadi.","touch"]
      ]
    },
    disc:{
      title:"Eksplorasi Preferensi Perilaku D/I/S/C",
      shortTitle:"DISC-inspired — eksploratif",
      description:"24 pernyataan orisinal tentang kecenderungan perilaku dalam situasi kerja dan kolaborasi. Bukan profil DISC resmi.",
      dimensions:[
        {id:"dominance",label:"Dorongan Mengarahkan (D)"},
        {id:"influence",label:"Pengaruh dan Interaksi (I)"},
        {id:"steadiness",label:"Konsistensi dan Dukungan (S)"},
        {id:"conscientiousness",label:"Ketelitian dan Standar (C)"}
      ],
      items:[
        ["Saya segera menentukan langkah ketika situasi membutuhkan keputusan.","dominance"],
        ["Saya nyaman mengambil tanggung jawab saat menghadapi tantangan.","dominance"],
        ["Saya menyampaikan ketidaksetujuan secara langsung dan jelas.","dominance"],
        ["Saya terdorong mencapai target yang menantang.","dominance"],
        ["Saya dapat mengambil keputusan meskipun informasi belum sepenuhnya lengkap.","dominance"],
        ["Saya lebih memilih bergerak cepat daripada menunggu semua orang sepakat.","dominance"],
        ["Saya mudah membangun antusiasme dalam kelompok.","influence"],
        ["Saya menikmati memperkenalkan orang-orang yang dapat saling membantu.","influence"],
        ["Saya menyampaikan gagasan dengan cara yang menarik bagi pendengar.","influence"],
        ["Saya merasa berenergi ketika bekerja bersama orang lain.","influence"],
        ["Saya mudah mengajak kelompok mencoba pendekatan baru.","influence"],
        ["Saya senang memberi apresiasi secara terbuka kepada rekan.","influence"],
        ["Saya menjaga kestabilan ritme kerja ketika keadaan berubah.","steadiness"],
        ["Saya bersedia mendengarkan sebelum menawarkan solusi.","steadiness"],
        ["Saya menyukai kerja sama yang saling mendukung dan dapat diprediksi.","steadiness"],
        ["Saya berusaha menjaga hubungan baik ketika terjadi ketegangan.","steadiness"],
        ["Saya sabar mendampingi proses yang membutuhkan waktu.","steadiness"],
        ["Saya dapat diandalkan untuk menjalankan tugas secara konsisten.","steadiness"],
        ["Saya memeriksa fakta dan detail sebelum menyimpulkan sesuatu.","conscientiousness"],
        ["Saya mengikuti prosedur ketika prosedur membantu menjaga mutu.","conscientiousness"],
        ["Saya menyusun pekerjaan dengan standar yang jelas.","conscientiousness"],
        ["Saya memperhatikan risiko dan kemungkinan kesalahan sebelum bertindak.","conscientiousness"],
        ["Saya lebih nyaman dengan instruksi dan kriteria yang terdefinisi.","conscientiousness"],
        ["Saya memeriksa kembali hasil sebelum menyerahkannya.","conscientiousness"]
      ]
    }
  };
  Object.keys(defs).forEach(function(id){
    const d=defs[id];
    d.id=id;
    d.items=d.items.map(function(item,index){return {id:id+"-"+String(index+1).padStart(2,"0"),text:item[0],dimension:item[1],reverse:item[2]===true};});
    d.itemCount=d.items.length;
    d.scale=scale;
    d.interpretationNote="Bank butir orisinal untuk refleksi diri. Tidak memiliki norma populasi, cut-off, validasi psikometrik, atau status sebagai edisi resmi instrumen bernama. Gunakan sebagai bahan diskusi, bukan diagnosis atau keputusan tunggal.";
  });
  function score(id,answers){
    const d=defs[id];
    if(!d||!Array.isArray(answers)||answers.length!==d.items.length||answers.some(function(v){return !Number.isInteger(v)||v<1||v>5;}))throw new Error("Jawaban instrumen tidak lengkap atau tidak valid.");
    const scores=d.dimensions.map(function(dim){
      const values=[];
      d.items.forEach(function(item,index){if(item.dimension===dim.id)values.push(item.reverse?6-answers[index]:answers[index]);});
      const mean=values.reduce(function(a,b){return a+b;},0)/values.length;
      return {id:dim.id,label:dim.label,itemCount:values.length,mean:Number(mean.toFixed(2)),scorePercent:Math.round(((mean-1)/4)*100)};
    });
    const ranked=scores.slice().sort(function(a,b){return b.scorePercent-a.scorePercent;});
    return {instrumentId:id,title:d.title,totalAnswered:answers.length,scores:scores,ranked:ranked,topDimensions:ranked.slice(0,Math.min(5,ranked.length)),interpretationNote:d.interpretationNote,calculationMethod:"mean_of_dimension_items_with_reverse_keyed_items"};
  }
  window.PERSONALITY_ASSESSMENTS=defs;
  window.scorePersonalityAssessment=score;
})();