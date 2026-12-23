// instruments.js - Bank instrumen Sesi 1-3 dan check-in eksploratif Sesi 4 (bukan instrumen tervalidasi)
const INSTRUMENTS = {
  "DERS-16": {
    id: "DERS-16",
    shortName: "DERS-16",
    title: "Kesulitan Regulasi Emosi (DERS-16)",
    clientInstruction: "Seberapa sering pernyataan-pernyataan berikut berlaku bagi Anda saat Anda merasa kesal, sedih, atau tertekan?",
    scale: [
      { value: 1, label: "Hampir tidak pernah (0-10%)" },
      { value: 2, label: "Kadang-kadang (11-35%)" },
      { value: 3, label: "Sekitar separuh waktu (36-65%)" },
      { value: 4, label: "Sebagian besar waktu (66-90%)" },
      { value: 5, label: "Hampir selalu (91-100%)" }
    ],
    items: [
      "Saya kesulitan memahami perasaan saya sendiri.",
      "Saya merasa bingung tentang apa yang sebenarnya saya rasakan.",
      "Ketika saya merasa kesal, saya kesulitan menyelesaikan pekerjaan.",
      "Ketika saya merasa kesal, saya menjadi tidak terkendali.",
      "Ketika saya merasa kesal, saya yakin akan tetap merasa seperti itu untuk waktu yang lama.",
      "Ketika saya merasa kesal, saya yakin pada akhirnya akan merasa sangat tertekan.",
      "Ketika saya merasa kesal, saya kesulitan berfokus pada hal lain.",
      "Ketika saya merasa kesal, saya merasa kehilangan kendali.",
      "Ketika saya merasa kesal, saya merasa malu pada diri sendiri karena merasakan hal tersebut.",
      "Ketika saya merasa kesal, saya merasa diri saya lemah.",
      "Ketika saya merasa kesal, saya kesulitan mengendalikan perilaku saya.",
      "Ketika saya merasa kesal, saya yakin tidak ada yang dapat saya lakukan untuk membuat diri merasa lebih baik.",
      "Ketika saya merasa kesal, saya menjadi kesal pada diri sendiri karena merasa seperti itu.",
      "Ketika saya merasa kesal, saya mulai merasa sangat buruk tentang diri sendiri.",
      "Ketika saya merasa kesal, saya kesulitan memikirkan hal lain.",
      "Ketika saya merasa kesal, emosi saya terasa sangat meluap dan menguasai diri saya."
    ],
    score: function (answers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var clarity = answers[0] + answers[1];
      var goals = answers[2] + answers[6] + answers[14];
      var impulse = answers[3] + answers[7] + answers[10];
      var strategies = answers[4] + answers[5] + answers[11] + answers[13] + answers[15];
      var nonacceptance = answers[8] + answers[9] + answers[12];
      var level = "Skor total dan subskala deskriptif; tidak ada cut-off diagnostik universal";
      var severity = "descriptive";
      return {
        total: total,
        clarity: clarity,
        goals: goals,
        impulse: impulse,
        strategies: strategies,
        nonacceptance: nonacceptance,
        display: total + " / 80 (Kejelasan:" + clarity + "/10; Tujuan:" + goals + "/15; Impuls:" + impulse + "/15; Strategi:" + strategies + "/25; Penerimaan:" + nonacceptance + "/15)",
        level: level,
        severity: severity
      };
    }
  },

  "LEC-5": {
    id: "LEC-5",
    shortName: "LEC-5",
    title: "Daftar Peristiwa Hidup Menekan (LEC-5)",
    clientInstruction: "Berikut adalah daftar peristiwa berat atau traumatis yang terkadang dialami orang. Pilih tingkat paparan yang paling sesuai dengan pengalaman hidup Anda.",
    scale: [
      { value: 0, label: "Tidak berlaku bagi saya" },
      { value: 1, label: "Tidak yakin" },
      { value: 2, label: "Tahu dari cerita orang lain" },
      { value: 3, label: "Bagian dari pekerjaan saya" },
      { value: 4, label: "Menyaksikannya langsung" },
      { value: 5, label: "Mengalaminya sendiri secara langsung" }
    ],
    items: [
      "Bencana alam (misalnya banjir, gempa bumi, badai)",
      "Kebakaran atau ledakan",
      "Kecelakaan transportasi serius (mobil, motor, kapal, pesawat)",
      "Kecelakaan serius di tempat kerja, rumah, atau saat aktivitas rekreasi",
      "Paparan zat beracun (bahan kimia berbahaya, radiasi)",
      "Serangan fisik (diserang, dipukul, ditampar, dihajar)",
      "Serangan dengan senjata (ditembak, ditusuk, diancam pisau/senjata)",
      "Kekerasan seksual (pemerkosaan, percobaan pemerkosaan, dipaksa melakukan tindakan seksual)",
      "Pengalaman seksual lain yang tidak diinginkan atau tidak nyaman",
      "Pertempuran atau berada di zona perang/konflik bersenjata",
      "Penawanan (diculik, disandera, ditahan secara paksa)",
      "Penyakit atau cedera yang mengancam nyawa",
      "Penderitaan manusia yang berat",
      "Kematian mendadak akibat kekerasan (pembunuhan, bunuh diri orang dekat)",
      "Kematian mendadak akibat kecelakaan pada orang terdekat",
      "Cedera serius, bahaya, atau kematian yang Anda sebabkan pada orang lain",
      "Peristiwa atau pengalaman lain yang sangat menekan/traumatis"
    ],
    score: function (answers) {
      var directCount = answers.filter(function (v) { return v === 5; }).length;
      var witnessCount = answers.filter(function (v) { return v === 4; }).length;
      var level = "Paparan peristiwa (jumlah pengalaman langsung dan disaksikan; deskriptif)";
      var severity = "descriptive";
      return {
        directCount: directCount,
        witnessCount: witnessCount,
        display: "Dialami langsung: " + directCount + " | Disaksikan: " + witnessCount,
        level: level,
        severity: severity
      };
    }
  },

  "PCL-5": {
    id: "PCL-5",
    shortName: "PCL-5",
    title: "Respons terhadap Pengalaman Menekan / Traumatis (PCL-5)",
    clientInstruction: "Mengingat peristiwa paling menekan atau traumatis yang pernah Anda alami, seberapa terganggu Anda oleh masalah-masalah berikut selama satu bulan terakhir?",
    scale: [
      { value: 0, label: "Tidak sama sekali" },
      { value: 1, label: "Sedikit" },
      { value: 2, label: "Cukup / Sedang" },
      { value: 3, label: "Cukup berat / Sering" },
      { value: 4, label: "Sangat berat / Ekstrem" }
    ],
    items: [
      "Ingatan yang berulang, mengganggu, dan tidak diinginkan tentang pengalaman menekan tersebut?",
      "Mimpi yang berulang dan mengganggu tentang pengalaman menekan tersebut?",
      "Tiba-tiba merasa atau bertindak seolah-olah pengalaman menekan tersebut benar-benar terjadi kembali (seolah-olah Anda mengalaminya lagi di saat ini)?",
      "Merasa sangat sedih atau tertekan ketika sesuatu mengingatkan Anda pada pengalaman menekan tersebut?",
      "Mengalami reaksi fisik yang kuat ketika sesuatu mengingatkan Anda pada pengalaman menekan tersebut (misalnya jantung berdebar kencang, sulit bernapas, atau berkeringat)?",
      "Menghindari ingatan, pikiran, atau perasaan yang berkaitan dengan pengalaman menekan tersebut?",
      "Menghindari pengingat eksternal dari pengalaman menekan tersebut (misalnya orang, tempat, percakapan, aktivitas, benda, atau situasi tertentu)?",
      "Kesulitan mengingat bagian-bagian penting dari pengalaman menekan tersebut?",
      "Memiliki keyakinan negatif yang kuat tentang diri sendiri, orang lain, atau dunia (misalnya berpikir: \"Saya buruk\", \"Ada yang salah dengan diri saya\", \"Tidak ada yang bisa dipercaya\", atau \"Dunia ini sepenuhnya berbahaya\")?",
      "Menyalahkan diri sendiri atau orang lain atas terjadinya pengalaman menekan tersebut atau apa yang terjadi setelahnya?",
      "Memiliki perasaan negatif yang kuat seperti ketakutan, kengerian, kemarahan, rasa bersalah, atau rasa malu?",
      "Kehilangan minat pada aktivitas yang dulunya Anda nikmati?",
      "Merasa jauh atau terputus (terasing) dari orang lain?",
      "Kesulitan merasakan perasaan positif (misalnya tidak mampu merasakan kebahagiaan atau kasih sayang kepada orang-orang terdekat Anda)?",
      "Perilaku mudah marah, ledakan amarah, atau bertindak agresif?",
      "Mengambil terlalu banyak risiko atau melakukan hal-hal yang dapat membahayakan diri sendiri?",
      "Menjadi \"sangat waspada\", berjaga-jaga, atau terus-menerus awas terhadap bahaya?",
      "Merasa gelisah atau sangat mudah terkejut/kaget?",
      "Mengalami kesulitan berkonsentrasi?",
      "Mengalami kesulitan untuk mulai tidur atau tetap tertidur?"
    ],
    score: function (answers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var bSlice = answers.slice(0, 5);
      var cSlice = answers.slice(5, 7);
      var dSlice = answers.slice(7, 14);
      var eSlice = answers.slice(14, 20);

      var clusterB = bSlice.reduce(function (a, b) { return a + b; }, 0);
      var clusterC = cSlice.reduce(function (a, b) { return a + b; }, 0);
      var clusterD = dSlice.reduce(function (a, b) { return a + b; }, 0);
      var clusterE = eSlice.reduce(function (a, b) { return a + b; }, 0);

      var bMetCount = bSlice.filter(function (v) { return v >= 2; }).length;
      var cMetCount = cSlice.filter(function (v) { return v >= 2; }).length;
      var dMetCount = dSlice.filter(function (v) { return v >= 2; }).length;
      var eMetCount = eSlice.filter(function (v) { return v >= 2; }).length;

      var level = "Di bawah cut-off skrining yang sering digunakan";
      var severity = "descriptive";
      if (total >= 31) {
        level = "Mencapai atau melampaui rentang cut-off skrining yang sering digunakan (31–33); perlu evaluasi klinis";
        severity = "screen-positive";
      }

      return {
        total: total,
        clusterB: clusterB,
        clusterC: clusterC,
        clusterD: clusterD,
        clusterE: clusterE,
        bMet: bMetCount >= 1,
        cMet: cMetCount >= 1,
        dMet: dMetCount >= 2,
        eMet: eMetCount >= 2,
        provisionalClusterRuleMet: bMetCount >= 1 && cMetCount >= 1 && dMetCount >= 2 && eMetCount >= 2,
        display: total + " / 80 (B:" + clusterB + " | C:" + clusterC + " | D:" + clusterD + " | E:" + clusterE + ") | Aturan gejala DSM: " + (bMetCount >= 1 && cMetCount >= 1 && dMetCount >= 2 && eMetCount >= 2 ? "terpenuhi (provisional)" : "belum terpenuhi"),
        level: level,
        severity: severity,
        interpretationNote: "Rentang 31–33 adalah cut-off skrining yang sering diteliti, bukan batas universal; pemilihan nilai bergantung populasi dan tujuan asesmen. Tidak ada rentang keparahan empiris universal untuk PCL-5. Aturan klaster bersifat provisional dan tidak menetapkan diagnosis. Verifikasi versi, peristiwa indeks, adaptasi bahasa, dan wawancara klinis."
      };
    }
  },

  "ACES": {
    id: "ACES",
    shortName: "ACEs",
    title: "Pengalaman Masa Kecil & Lingkungan Keluarga (ACES)",
    clientInstruction: "Pertanyaan berikut berkaitan dengan pengalaman Anda sebelum berusia 18 tahun. Pilih Ya atau Tidak sesuai pengalaman yang benar-benar terjadi.",
    scale: [
      { value: 0, label: "Tidak" },
      { value: 1, label: "Ya" }
    ],
    items: [
      "Apakah orang tua atau orang dewasa lain di rumah Anda sering atau sangat sering memaki, menghina, merendahkan, mempermalukan Anda, atau bersikap sedemikian rupa sehingga Anda takut akan disakiti secara fisik?",
      "Apakah orang tua atau orang dewasa lain di rumah Anda sering atau sangat sering mendorong, mencengkeram, menampar, melempari Anda sesuatu, atau memukul Anda begitu keras hingga meninggalkan bekas luka atau cedera?",
      "Apakah orang dewasa atau seseorang yang berusia minimal 5 tahun lebih tua dari Anda pernah menyentuh, meraba-raba Anda, menyuruh Anda menyentuh tubuhnya secara seksual, atau mencoba/melakukan hubungan seksual dalam bentuk apa pun dengan Anda?",
      "Apakah Anda sering atau sangat sering merasa bahwa tidak ada seorang pun di keluarga Anda yang mencintai Anda, menganggap Anda penting/istimewa, atau anggota keluarga Anda tidak saling peduli, tidak dekat satu sama lain, dan tidak saling mendukung?",
      "Apakah Anda sering atau sangat sering merasa bahwa Anda tidak memiliki cukup makanan, harus memakai pakaian kotor, tidak ada yang melindungi Anda, atau orang tua Anda terlalu mabuk/terpengaruh zat sehingga tidak mampu merawat atau membawa Anda ke dokter saat membutuhkannya?",
      "Apakah orang tua kandung Anda pernah berpisah atau bercerai?",
      "Apakah ibu atau ibu tiri Anda sering atau sangat sering didorong, dicengkeram, ditampar, dilempari benda, ditendang, digigit, dipukul dengan kepalan tangan/benda keras, dipukul berulang kali selama beberapa menit, atau diancam dengan senjata tajam/senjata api?",
      "Apakah Anda pernah tinggal serumah dengan seseorang yang merupakan peminum alkohol berat atau pengguna narkoba/zat terlarang?",
      "Apakah ada anggota rumah tangga Anda yang mengalami depresi, gangguan jiwa, atau pernah mencoba bunuh diri?",
      "Apakah ada anggota rumah tangga Anda yang pernah masuk penjara?"
    ],
    score: function (answers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var level = "Jumlah pengalaman adversitas masa kanak-kanak (deskriptif)";
      var severity = "descriptive";
      return { total: total, display: total + " / 10", level: level, severity: severity };
    }
  },

  "POLA-ASUH": {
    id: "POLA-ASUH",
    shortName: "Pola Asuh (Ibu & Ayah)",
    type: "dual-parent",
    title: "Persepsi Pola Asuh Orang Tua (Ibu & Ayah)",
    clientInstruction: "Isilah pernyataan berikut berdasarkan ingatan Anda mengenai sikap pengasuhan Ibu dan Ayah (atau figur pengganti) selama Anda tumbuh dewasa.",
    scale: [
      { value: 0, label: "Tidak Pernah" },
      { value: 1, label: "Jarang" },
      { value: 2, label: "Sering" },
      { value: 3, label: "Selalu" }
    ],
    items: [
      "Menunjukkan kasih sayang, kehangatan, dan perhatian secara terbuka kepada saya.",
      "Mau mendengarkan perasaan dan pendapat saya tanpa langsung menghakimi.",
      "Memberikan pujian atau penghargaan ketika saya berusaha melakukan sesuatu dengan baik.",
      "Membuat saya merasa aman dan diterima apa adanya saat saya membuat kesalahan.",
      "Sering mengkritik, membanding-bandingkan saya dengan orang lain, atau membuat saya merasa tidak pernah cukup baik.",
      "Bersikap dingin, cuek, atau menarik kasih sayang ketika saya tidak menuruti keinginannya.",
      "Sering memarahi, mempermalukan, atau melontarkan kata-kata menyakitkan di depan orang lain maupun di rumah.",
      "Mengatur hampir setiap keputusan kecil dalam hidup saya bahkan ketika usia saya sudah cukup mandiri.",
      "Menuntut kepatuhan mutlak dan tidak memberi ruang bagi saya untuk berbeda pendapat.",
      "Bersikap sangat cemas atau melarang saya mencoba hal-hal baru karena takut terjadi sesuatu yang buruk."
    ],
    score: function (answers) {
      var sumIbu = function (idxs) { return idxs.reduce(function (s, i) { return s + ((answers[i] && answers[i].ibu) || 0); }, 0); };
      var sumAyah = function (idxs) { return idxs.reduce(function (s, i) { return s + ((answers[i] && answers[i].ayah) || 0); }, 0); };

      var warmthIbu = sumIbu([0, 1, 2, 3]);
      var warmthAyah = sumAyah([0, 1, 2, 3]);
      var rejectIbu = sumIbu([4, 5, 6]);
      var rejectAyah = sumAyah([4, 5, 6]);
      var controlIbu = sumIbu([7, 8, 9]);
      var controlAyah = sumAyah([7, 8, 9]);

      var level = "Profil deskriptif persepsi pengasuhan; bukan skala normatif";
      var severity = "descriptive";

      return {
        warmthIbu: warmthIbu,
        warmthAyah: warmthAyah,
        rejectIbu: rejectIbu,
        rejectAyah: rejectAyah,
        controlIbu: controlIbu,
        controlAyah: controlAyah,
        display: "Hangat (I:" + warmthIbu + "/12, A:" + warmthAyah + "/12) | Tolak (I:" + rejectIbu + "/9, A:" + rejectAyah + "/9) | Kontrol (I:" + controlIbu + "/9, A:" + controlAyah + "/9)",
        level: level,
        severity: severity
      };
    }
  },

  "BULLYING": {
    id: "BULLYING",
    shortName: "Skrining Bullying",
    type: "bullying",
    title: "Skrining Riwayat Pengalaman Perundungan (Bullying)",
    clientInstruction: "Jawablah berdasarkan pengalaman Anda selama masa sekolah (SD, SMP, SMA), kuliah, maupun lingkungan kerja/sosial.",
    scale: [
      { value: 0, label: "Tidak Pernah" },
      { value: 1, label: "Sekali atau dua kali" },
      { value: 2, label: "Beberapa kali dalam sebulan" },
      { value: 3, label: "Hampir setiap minggu atau lebih" }
    ],
    items: [
      "Verbal: Saya diejek, dihina, diberi julukan buruk, atau ditertawakan dengan cara yang menyakitkan.",
      "Sosial/Relasional: Saya sengaja dikucilkan, diabaikan dari kelompok pertemanan, atau dijadikan bahan gosip/fitnah agar dijauhi orang lain.",
      "Fisik: Saya dipukul, didorong, ditendang, diludahi, atau dikunci di suatu ruangan dengan sengaja.",
      "Properti: Barang-barang pribadi atau uang saya sengaja diambil, disembunyikan, atau dirusak oleh orang lain.",
      "Siber (Cyberbullying): Saya menerima pesan ancaman, hinaan, penyebaran foto/aib, atau perundungan melalui media sosial dan grup pesan."
    ],
    contextualQuestions: [
      "1. Kapan dan di jenjang apa peristiwa tersebut paling intens terjadi? (SD / SMP / SMA / Kuliah / Tempat Kerja)",
      "2. Siapa pelaku utamanya? (Teman sebaya / Kakak kelas / Kelompok tertentu / Guru atau atasan)",
      "3. Apakah ada figur dewasa atau teman yang membela/membantu Anda saat itu? (Ya / Tidak, jelaskan singkat)",
      "4. Dampak apa yang masih terasa hingga sekarang akibat kejadian tersebut?"
    ],
    score: function (answers, contextAnswers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var level = "Frekuensi pengalaman perundungan (skrining eksploratif; tanpa cut-off tervalidasi)";
      var severity = "descriptive";

      return { total: total, contextAnswers: contextAnswers || [], display: total + " / 15", level: level, severity: severity };
    }
  },

  "PANAS-20": {
    id: "PANAS-20",
    shortName: "PANAS",
    title: "Positive and Negative Affect Schedule (PANAS) — 20 Item",
    clientInstruction: "Instruksi (terjemahan kerja Bahasa Indonesia, bukan terjemahan resmi): Berikut adalah kata-kata yang menggambarkan perasaan dan emosi. Untuk setiap kata, pilih sejauh mana Anda merasakannya saat ini. Skala: 1 = Sangat sedikit atau tidak sama sekali; 2 = Sedikit; 3 = Sedang; 4 = Cukup banyak; 5 = Sangat banyak. Pemberitahuan hak cipta: From \"Development and validation of brief measures of positive and negative affect: The PANAS scales,\" by D. Watson, L. A. Clark, and A. Tellegen, 1988, Journal of Personality and Social Psychology, 54, 1063-1070. Copyright (C) 1988 by the American Psychological Association. Reproduced with permission.",
    scale: [
      { value: 1, label: "Sangat sedikit atau tidak sama sekali" },
      { value: 2, label: "Sedikit" },
      { value: 3, label: "Sedang" },
      { value: 4, label: "Cukup banyak" },
      { value: 5, label: "Sangat banyak" }
    ],
    items: [
      "Tertarik", "Tertekan", "Bersemangat", "Kesal", "Kuat",
      "Bersalah", "Takut", "Bermusuhan", "Antusias", "Bangga",
      "Mudah tersinggung", "Waspada", "Malu", "Terinspirasi", "Gugup",
      "Bertekad", "Penuh perhatian", "Gelisah", "Aktif", "Ketakutan"
    ],
    score: function (answers) {
      var positiveIndexes = [0, 2, 4, 8, 9, 11, 13, 15, 16, 18];
      var negativeIndexes = [1, 3, 5, 6, 7, 10, 12, 14, 17, 19];
      var positiveAffect = positiveIndexes.reduce(function (sum, index) { return sum + answers[index]; }, 0);
      var negativeAffect = negativeIndexes.reduce(function (sum, index) { return sum + answers[index]; }, 0);
      return {
        positiveAffect: positiveAffect,
        negativeAffect: negativeAffect,
        positiveAffectRange: "10–50",
        negativeAffectRange: "10–50",
        display: "Afek Positif: " + positiveAffect + " / 50 | Afek Negatif: " + negativeAffect + " / 50",
        level: "Skor afek positif dan negatif dilaporkan terpisah; tidak ada cut-off diagnostik universal.",
        severity: "descriptive",
        interpretationNote: "Terjemahan kerja Bahasa Indonesia belum merupakan adaptasi psikometrik yang tervalidasi. Interpretasikan dua subskala secara terpisah. Skor bukan diagnosis dan tidak menggunakan cut-off klinis universal."
      };
    }
  },

  "WHO-5": {
    id: "WHO-5",
    shortName: "WHO-5",
    title: "Indeks Kesejahteraan Psikologis (WHO-5)",
    clientInstruction: "Selama 2 minggu terakhir, seberapa sering Anda merasakan hal-hal berikut?",
    scale: [
      { value: 0, label: "Tidak pernah" },
      { value: 1, label: "Sesekali" },
      { value: 2, label: "Kurang dari separuh waktu" },
      { value: 3, label: "Lebih dari separuh waktu" },
      { value: 4, label: "Sebagian besar waktu" },
      { value: 5, label: "Sepanjang waktu" }
    ],
    items: [
      "Saya merasa ceria dan bersemangat",
      "Saya merasa tenang dan rileks",
      "Saya merasa aktif dan bertenaga",
      "Saya bangun tidur dengan perasaan segar dan cukup istirahat",
      "Kehidupan sehari-hari saya dipenuhi hal-hal yang menarik minat saya"
    ],
    score: function (answers) {
      var raw = answers.reduce(function (a, b) { return a + b; }, 0);
      var pct = raw * 4;
      var level = "Kesejahteraan relatif baik";
      var severity = "descriptive";
      if (pct < 50) { level = "Kesejahteraan rendah (perlu penilaian lanjutan; bukan diagnosis)"; severity = "screen-positive"; }
      return { raw: raw, total: pct, display: pct + "% (" + raw + "/25)", level: level, severity: severity };
    }
  },

  "PHQ-9": {
    id: "PHQ-9",
    shortName: "PHQ-9",
    title: "Skrining Keparahan Depresi (PHQ-9)",
    clientInstruction: "Selama 2 minggu terakhir, seberapa sering Anda terganggu oleh masalah-masalah berikut?",
    scale: [
      { value: 0, label: "Tidak sama sekali" },
      { value: 1, label: "Beberapa hari" },
      { value: 2, label: "Lebih dari separuh waktu" },
      { value: 3, label: "Hampir setiap hari" }
    ],
    items: [
      "Kurang berminat atau bergairah dalam melakukan apapun",
      "Merasa murung, sedih, atau putus asa",
      "Sulit tidur atau mudah terbangun, atau terlalu banyak tidur",
      "Merasa lelah atau kurang bertenaga",
      "Kurang nafsu makan atau terlalu banyak makan",
      "Kurang percaya diri - atau merasa bahwa Anda adalah orang yang gagal atau telah mengecewakan diri sendiri atau keluarga",
      "Sulit berkonsentrasi pada sesuatu, misalnya membaca atau menonton",
      "Bergerak atau berbicara sangat lambat sehingga orang lain memperhatikannya, atau sebaliknya merasa sangat gelisah sehingga lebih sering bergerak dari biasanya",
      "Merasa lebih baik mati atau ingin melukai diri sendiri dengan cara apapun"
    ],
    score: function (answers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var item9 = answers[8] || 0;
      var level = "Minimal / Normal";
      var severity = "normal";
      if (total >= 20) { level = "Depresi Berat"; severity = "severe"; }
      else if (total >= 15) { level = "Depresi Sedang-Berat"; severity = "severe"; }
      else if (total >= 10) { level = "Depresi Sedang"; severity = "moderate"; }
      else if (total >= 5) { level = "Depresi Ringan"; severity = "mild"; }
      return { total: total, item9: item9, display: total + " / 27", level: level, severity: severity };
    }
  },

  "GAD-7": {
    id: "GAD-7",
    shortName: "GAD-7",
    title: "Skrining Kecemasan Umum (GAD-7)",
    clientInstruction: "Selama 2 minggu terakhir, seberapa sering Anda terganggu oleh masalah-masalah berikut?",
    scale: [
      { value: 0, label: "Tidak sama sekali" },
      { value: 1, label: "Beberapa hari" },
      { value: 2, label: "Lebih dari separuh waktu" },
      { value: 3, label: "Hampir setiap hari" }
    ],
    items: [
      "Merasa gugup, cemas, atau gelisah",
      "Tidak mampu menghentikan atau mengendalikan rasa khawatir",
      "Terlalu mengkhawatirkan berbagai hal",
      "Sulit merasa rileks / santai",
      "Sangat gelisah sehingga sulit untuk duduk diam",
      "Menjadi mudah tersinggung atau cepat marah",
      "Merasa takut seolah-olah sesuatu yang buruk akan terjadi"
    ],
    score: function (answers) {
      var total = answers.reduce(function (a, b) { return a + b; }, 0);
      var level = "Minimal";
      var severity = "normal";
      if (total >= 15) { level = "Kecemasan Berat"; severity = "severe"; }
      else if (total >= 10) { level = "Kecemasan Sedang (Cut-off Klinis)"; severity = "moderate"; }
      else if (total >= 5) { level = "Kecemasan Ringan"; severity = "mild"; }
      return { total: total, display: total + " / 21", level: level, severity: severity };
    }
  },

  "DASS-21": {
    id: "DASS-21",
    shortName: "DASS-21",
    title: "Kondisi Emosional Satu Minggu Terakhir (DASS-21)",
    clientInstruction: "Bacalah setiap pernyataan dan pilih jawaban yang paling menggambarkan kondisi Anda selama satu minggu terakhir.",
    scale: [
      { value: 0, label: "Tidak sesuai / Tidak pernah" },
      { value: 1, label: "Kadang-kadang" },
      { value: 2, label: "Lumayan sering" },
      { value: 3, label: "Sangat sering / Hampir selalu" }
    ],
    items: [
      "Saya merasa sulit untuk menenangkan diri.",
      "Saya menyadari mulut saya terasa kering.",
      "Saya sama sekali tidak dapat merasakan perasaan positif (seperti senang atau gembira).",
      "Saya mengalami kesulitan bernapas (misalnya napas terasa sangat cepat atau sesak tanpa melakukan aktivitas fisik berat).",
      "Saya merasa sulit untuk berinisiatif melakukan sesuatu.",
      "Saya cenderung bereaksi berlebihan terhadap suatu situasi.",
      "Saya merasa gemetar (misalnya pada tangan).",
      "Saya merasa telah menghabiskan banyak energi karena merasa cemas atau gelisah.",
      "Saya mengkhawatirkan situasi di mana saya mungkin menjadi panik dan mempermalukan diri sendiri.",
      "Saya merasa tidak memiliki hal yang dapat diharapkan di masa depan.",
      "Saya mendapati diri saya menjadi gelisah.",
      "Saya merasa sulit untuk bersantai atau rileks.",
      "Saya merasa sedih dan murung.",
      "Saya tidak dapat memaklumi hal apa pun yang menghalangi saya untuk menyelesaikan apa yang sedang saya lakukan.",
      "Saya merasa hampir panik.",
      "Saya tidak mampu merasa antusias terhadap hal apa pun.",
      "Saya merasa diri saya tidak berharga sebagai seorang manusia.",
      "Saya merasa bahwa saya agak mudah tersinggung.",
      "Saya menyadari kerja jantung saya meskipun tidak sedang beraktivitas fisik (misalnya detak jantung meningkat atau berdebar-debar).",
      "Saya merasa takut tanpa alasan yang jelas.",
      "Saya merasa hidup ini tidak berarti."
    ],
    score: function (answers) {
      var dIdx = [2, 4, 9, 12, 15, 16, 20];
      var aIdx = [1, 3, 6, 8, 14, 18, 19];
      var sIdx = [0, 5, 7, 10, 11, 13, 17];

      var rawDep = dIdx.reduce(function (sum, i) { return sum + (answers[i] || 0); }, 0);
      var rawAnx = aIdx.reduce(function (sum, i) { return sum + (answers[i] || 0); }, 0);
      var rawStr = sIdx.reduce(function (sum, i) { return sum + (answers[i] || 0); }, 0);

      var dep = rawDep * 2;
      var anx = rawAnx * 2;
      var str = rawStr * 2;

      var catDep = dep >= 28 ? "Sangat Berat" : dep >= 21 ? "Berat" : dep >= 14 ? "Sedang" : dep >= 10 ? "Ringan" : "Normal";
      var catAnx = anx >= 20 ? "Sangat Berat" : anx >= 15 ? "Berat" : anx >= 10 ? "Sedang" : anx >= 8 ? "Ringan" : "Normal";
      var catStr = str >= 34 ? "Sangat Berat" : str >= 26 ? "Berat" : str >= 19 ? "Sedang" : str >= 15 ? "Ringan" : "Normal";

      var severity = "normal";
      if (dep >= 21 || anx >= 15 || str >= 26) severity = "severe";
      else if (dep >= 14 || anx >= 10 || str >= 19) severity = "moderate";
      else if (dep >= 10 || anx >= 8 || str >= 15) severity = "mild";

      return {
        rawDep: rawDep,
        rawAnx: rawAnx,
        rawStr: rawStr,
        dep: dep,
        anx: anx,
        str: str,
        catDep: catDep,
        catAnx: catAnx,
        catStr: catStr,
        display: "Depresi: " + dep + " (" + catDep + ") | Cemas: " + anx + " (" + catAnx + ") | Stres: " + str + " (" + catStr + ")",
        level: "D:" + catDep + " | A:" + catAnx + " | S:" + catStr,
        severity: severity
      };
    }
  },
  "KONDISI-TERKINI-25": {
    id: "KONDISI-TERKINI-25", shortName: "Kondisi Terkini (25)",
    title: "Check-in Kondisi Psikologis Terkini",
    clientInstruction: "Pilih frekuensi selama 2 minggu terakhir. Ini check-in eksploratif buatan aplikasi, bukan instrumen tervalidasi atau alat diagnosis.",
    scale: [{value:0,label:"Tidak pernah"},{value:1,label:"Jarang"},{value:2,label:"Sering"},{value:3,label:"Hampir selalu"}],
    items: [
      "Saya merasa sedih atau suasana hati mudah berubah.","Saya merasa khawatir atau tegang.","Saya mudah tersinggung atau marah.","Saya sulit mengendalikan dorongan bertindak.","Saya merasa curiga atau sulit mempercayai orang.",
      "Saya kehilangan minat berinteraksi.","Saya menjauh dari orang meski membutuhkan dukungan.","Saya sulit menikmati kebersamaan.","Saya mudah berkonflik dengan orang lain.","Saya sulit mempertimbangkan akibat sebelum bertindak.",
      "Saya bertindak spontan lalu menyesal.","Saya sulit menahan diri saat frustrasi.","Saya sulit mengikuti rutinitas atau tanggung jawab.","Saya mengambil keputusan saat emosi kuat.","Saya sulit mengatur prioritas dan menyelesaikan tugas.",
      "Pikiran atau pengalaman tertentu mengganggu ketenangan.","Saya tidak nyaman menghadapi ketidakpastian.","Saya sulit membedakan kekhawatiran dan fakta.","Saya kewalahan menghadapi tuntutan sehari-hari.","Saya sulit menenangkan diri setelah tertekan.",
      "Saya sulit mempertahankan perhatian.","Perilaku saya berubah ketika tertekan.","Saya membutuhkan bantuan tetapi sulit menyampaikannya.","Dukungan sekitar belum mencukupi kebutuhan saya.","Kondisi psikologis mengganggu aktivitas atau hubungan."
    ],
    score: function (answers) {
      var sumDomain = function (idxs) { return idxs.reduce(function (s,i) { return s + (Number(answers[i]) || 0); },0); };
      var na=sumDomain([0,5,10,15,20]), de=sumDomain([1,6,11,16,21]), an=sumDomain([2,7,12,17,22]), di=sumDomain([3,8,13,18,23]), ps=sumDomain([4,9,14,19,24]);
      var avg=function(v){return Number((v/5).toFixed(2));}, highDomains=[], clusterNotes=[];
      if(na>=10)highDomains.push("Afek negatif (NA)");
      if(de>=10)highDomains.push("Menarik diri (DE)");
      if(an>=10)highDomains.push("Konflik interpersonal (AN)");
      if(di>=10)highDomains.push("Kesulitan pengendalian perilaku (DI)");
      if(ps>=10)highDomains.push("Pengalaman/pikiran tidak biasa (PS)");
      if(na>=10&&di>=10)clusterNotes.push("Afek negatif dan kesulitan pengendalian perilaku sama-sama menonjol; klarifikasi konteks dan dampaknya.");
      if(an>=10&&di>=10)clusterNotes.push("Konflik interpersonal dan tindakan impulsif sama-sama dilaporkan; eksplorasi perilaku konkret.");
      if(an>=10&&(na>=8||de>=8))clusterNotes.push("Kesulitan relasional muncul bersama afek negatif atau kecenderungan menarik diri; eksplorasi kebutuhan dukungan.");
      return {na:na,de:de,an:an,di:di,ps:ps,naAvg:avg(na),deAvg:avg(de),anAvg:avg(an),diAvg:avg(di),psAvg:avg(ps),highDomains:highDomains,clusterNotes:clusterNotes,
        display:"NA:"+na+"/15 ("+avg(na)+") | DE:"+de+"/15 ("+avg(de)+") | AN:"+an+"/15 ("+avg(an)+") | DI:"+di+"/15 ("+avg(di)+") | PS:"+ps+"/15 ("+avg(ps)+")",
        level:highDomains.length?"Area untuk klarifikasi: "+highDomains.join(", ")+(clusterNotes.length?" | "+clusterNotes.join("; "):""):"Tidak ada area melewati ambang eksploratif; tinjau jawaban per butir.",
        severity:"descriptive",interpretationNote:"Ambang 10/15 dan pengelompokan ini belum divalidasi secara psikometrik atau normatif. Tidak digunakan untuk diagnosis, tingkat keparahan, atau label gangguan."};
    }
  },
  "WHODAS-2-12": {
    id: "WHODAS-2-12",
    shortName: "WHODAS 2.0 (12-Item)",
    title: "Penilaian Disabilitas & Fungsi Sehari-Hari (WHODAS 2.0 - 12 Butir)",
    clientInstruction: "Dalam 30 hari terakhir, seberapa besar kesulitan yang Anda alami karena kondisi kesehatan/emosi Anda pada hal-hal berikut?",
    scale: [
      { value: 0, label: "Tidak ada kesulitan" },
      { value: 1, label: "Kesulitan ringan" },
      { value: 2, label: "Kesulitan sedang" },
      { value: 3, label: "Kesulitan berat" },
      { value: 4, label: "Kesulitan sangat berat / tidak dapat dilakukan" }
    ],
    items: [
      "Berdiri dalam waktu lama, misalnya 30 menit?",
      "Mengurus rumah tangga (membersihkan rumah, merapikan, atau perawatan rutin)?",
      "Mempelajari keterampilan baru, misalnya belajar cara mengerjakan tugas atau aktivitas baru?",
      "Seberapa besar masalah yang Anda hadapi karena hambatan atau tekanan di sekitar Anda?",
      "Berpindah/berjalan keluar dari rumah?",
      "Merasa terganggu secara emosional oleh masalah kesehatan atau kondisi psikologis Anda?",
      "Berkonsentrasi melakukan sesuatu selama 10 menit?",
      "Berjalan sejauh sekitar 1 kilometer (atau jarak yang setara)?",
      "Mencuci/membersihkan seluruh tubuh Anda?",
      "Berpakaian?",
      "Berinteraksi dengan orang yang belum Anda kenal?",
      "Menjaga pertemanan atau relasi sosial?"
    ],
    score: function (answers) {
      var valid = Array.isArray(answers) && answers.length === 12 &&
        answers.every(function (v) { return Number.isInteger(v) && v >= 0 && v <= 4; });
      if (!valid) {
        return {
          raw: null, total: null, display: "Skor belum tersedia: lengkapi 12 butir dengan nilai 0–4.",
          level: "Belum dapat diinterpretasikan", severity: "incomplete",
          interpretationNote: "Perlu 12 jawaban valid."
        };
      }
      var raw = answers.reduce(function (a, b) { return a + b; }, 0);
      var pct = Number(((raw / 48) * 100).toFixed(1));
      var level = "Hendaya Minimal / Tidak Signifikan";
      var severity = "normal";
      if (pct >= 50) {
        level = "Hendaya Fungsi Berat (Perlu Perhatian Intensif & Rujukan Pendukung)";
        severity = "severe";
      } else if (pct >= 25) {
        level = "Hendaya Fungsi Sedang (Memengaruhi Aktivitas/Peran Harian)";
        severity = "moderate";
      } else if (pct >= 10) {
        level = "Hendaya Fungsi Ringan";
        severity = "mild";
      }
      return {
        raw: raw,
        total: pct,
        display: "Skor " + raw + " / 48 (" + pct + "%)",
        level: level,
        severity: severity,
        interpretationNote: "Skala 0–4, persentase, dan ambang interpretasi ini merupakan adaptasi operasional aplikasi; bukan algoritme skoring atau cut-off resmi WHO WHODAS 2.0. Gunakan sebagai petunjuk deskriptif dan validasi melalui wawancara klinis, konteks budaya, serta evaluasi fungsi."
      };
    }
  }
}

// Modul eksploratif opsional — terpisah dari INSTRUMENTS dan tidak dihitung sebagai tes psikometrik.
// Tidak memiliki norma, cut-off, atau klaim validitas psikometrik.
const OPTIONAL_CLINICAL_MODULES = {
  "LGBTQ-AFFIRMATIVE-HIV-STI": {
    id: "LGBTQ-AFFIRMATIVE-HIV-STI",
    title: "Konseling Afirmatif LGBTQ+ & Dukungan Psikososial HIV/IMS",
    type: "structured-clinical-interview",
    optional: true,
    requiresSeparateConsent: true,
    scoreType: "descriptive-item-sums-only",
    diagnosticUse: false,
    notes: "Eksplorasi perkembangan identitas/relasi dan stres minoritas secara terpisah. Bukan instrumen diagnosis atau skala tervalidasi."
  }
};
;


// Shared validation boundary for every generic assessment instrument.
// Scoring is unavailable unless every required response is present and belongs
// to the exact response option set defined by that instrument.
// Original exploratory app forms for Sesi 5–13. These are not standardized or diagnostic instruments.
const APP_EXPLORATORY_SESSION_SPECS = [{"id":"EKSPLORASI-AFEK-15","shortName":"Afek & Regulasi Emosi (15)","title":"Eksplorasi Afek, Minat, Energi & Regulasi Emosi","instruction":"Pikirkan pengalaman Anda selama dua minggu terakhir. Seberapa sering hal berikut terjadi?","domains":{"Perubahan afek":[0,1,2],"Kesadaran emosi":[3,4,5],"Minat dan energi":[6,7,8],"Dampak fungsi":[9,10,11],"Pemulihan dan strategi koping":[12,13,14]},"items":["Suasana hati saya berubah sehingga sulit diperkirakan.","Perasaan sedih, murung, atau hampa mengganggu aktivitas saya.","Perasaan saya menjadi sangat kuat dalam situasi yang sebenarnya dapat saya tangani.","Saya kesulitan mengenali emosi yang sedang saya alami.","Saya kesulitan menemukan cara yang membantu menenangkan diri.","Saya menyalahkan atau mengkritik diri sendiri karena memiliki emosi tertentu.","Saya sulit berkonsentrasi ketika sedang mengalami tekanan emosional.","Minat saya terhadap kegiatan sehari-hari berkurang.","Saya merasa energi saya tidak cukup untuk menjalankan rutinitas.","Saya menunda kewajiban karena kondisi emosi saya.","Saya menghindari kegiatan yang biasanya penting bagi saya.","Hubungan saya terganggu karena kesulitan mengelola perasaan.","Saya membutuhkan waktu lama untuk pulih setelah mengalami tekanan.","Saya kesulitan menyampaikan kebutuhan ketika sedang emosional.","Saya merasa belum memiliki strategi yang cocok untuk menghadapi perubahan suasana hati."]},{"id":"EKSPLORASI-MOOD-16","shortName":"Pola Mood & Energi (16)","title":"Eksplorasi Perubahan Mood, Energi & Pola Aktivitas","instruction":"Pikirkan tiga bulan terakhir dan bandingkan dengan pola Anda yang biasanya. Seberapa sering perubahan berikut terjadi?","domains":{"Perubahan suasana hati":[0,1,2,3],"Aktivasi dan energi":[4,5,6,7],"Tidur dan ritme":[8,9,10],"Perilaku dan konsekuensi":[11,12,13,14,15]},"items":["Suasana hati saya berubah cukup tajam dari pola biasanya.","Saya mengalami periode suasana hati sangat meningkat atau mudah tersulut.","Saya mengalami periode suasana hati sangat rendah atau kehilangan harapan.","Perubahan suasana hati berlangsung cukup lama hingga terasa berbeda dari hari biasa.","Energi saya meningkat jauh dibandingkan kebiasaan saya.","Saya mengambil lebih banyak kegiatan atau proyek daripada yang biasanya sanggup saya lakukan.","Saya berbicara atau bergerak lebih cepat dari biasanya.","Saya merasa pikiran berjalan sangat cepat dan sulit dihentikan.","Saya tidur jauh lebih sedikit daripada biasanya.","Perubahan tidur disertai perubahan energi atau suasana hati.","Saya mengalami kesulitan menjaga pola tidur yang teratur.","Saya mengambil keputusan secara tergesa-gesa ketika energi atau suasana hati meningkat.","Saya lebih mudah tersinggung ketika aktivitas atau energi meningkat.","Setelah periode sangat aktif, saya mengalami penurunan energi yang terasa jelas.","Perubahan mood atau energi mengganggu pekerjaan, belajar, atau relasi.","Orang terdekat pernah memperhatikan perubahan pola mood atau aktivitas saya."]},{"id":"EKSPLORASI-TEMPERAMEN-15","shortName":"Temperamen (15)","title":"Eksplorasi Temperamen & Respons Emosional","instruction":"Jawablah berdasarkan kecenderungan Anda secara umum dalam kehidupan sehari-hari.","domains":{"Kepekaan emosional":[0,1,2],"Pemulihan emosi":[3,4,5],"Ketekunan dan perencanaan":[6,7,8],"Energi dan stimulasi":[9,10,11],"Adaptasi sosial dan regulasi diri":[12,13,14]},"items":["Saya mudah terpengaruh oleh perubahan suasana di sekitar saya.","Saya bereaksi kuat ketika menghadapi hal yang tidak sesuai harapan.","Saya membutuhkan waktu cukup lama untuk kembali tenang setelah kecewa.","Saya cenderung memikirkan kembali pengalaman yang membuat saya tidak nyaman.","Saya membutuhkan waktu untuk menyesuaikan diri dengan perubahan rutinitas.","Saya kesulitan memulai tugas yang terasa baru atau tidak pasti.","Saya sering kehilangan ketekunan ketika hasil tugas belum terlihat.","Saya kesulitan memulai kembali tugas setelah menghadapi hambatan.","Saya kesulitan merencanakan tindakan sebelum mulai bertindak.","Saya mudah merasa lelah ketika menghadapi banyak rangsangan atau aktivitas.","Saya membutuhkan waktu sendiri setelah banyak berinteraksi.","Saya merasa canggung ketika harus memulai interaksi sosial.","Saya kesulitan menyesuaikan gaya komunikasi dengan situasi yang berbeda.","Saya mudah merasa kewalahan ketika beberapa tuntutan datang bersamaan.","Saya belum memiliki cara yang konsisten untuk menenangkan diri."]},{"id":"EKSPLORASI-KEPRIBADIAN-15","shortName":"Gaya Kepribadian (15)","title":"Eksplorasi Gaya Diri & Penyesuaian Pribadi","instruction":"Pikirkan kecenderungan Anda selama enam bulan terakhir. Seberapa sering hal berikut menggambarkan pengalaman Anda?","domains":{"Gambaran dan penerimaan diri":[0,1,2],"Keamanan interpersonal":[3,4,5],"Kedekatan dan batas relasi":[6,7,8],"Organisasi dan fleksibilitas":[9,10,11],"Refleksi dan konsekuensi":[12,13,14]},"items":["Saya kesulitan mempertahankan gambaran yang stabil tentang diri saya.","Penilaian saya terhadap diri sendiri berubah tajam bergantung situasi.","Saya sulit menentukan hal yang benar-benar penting bagi diri saya.","Saya merasa harus memenuhi harapan orang lain agar dapat diterima.","Saya mudah merasa terancam oleh kritik atau perbedaan pendapat.","Saya sulit mempercayai maksud orang lain tanpa kepastian berulang.","Saya menarik diri ketika hubungan menjadi dekat atau membutuhkan keterbukaan.","Saya kesulitan menyampaikan batas pribadi dengan jelas.","Saya cenderung menghindari tanggung jawab ketika merasa kewalahan.","Saya kesulitan merencanakan langkah dan mengatur prioritas.","Saya sulit menyelesaikan tugas yang sudah saya mulai.","Saya bereaksi spontan sebelum mempertimbangkan akibatnya.","Saya kesulitan menyesuaikan diri ketika rencana berubah.","Saya merasa pola respons saya menimbulkan masalah berulang.","Saya kesulitan mengenali kekuatan dan keterbatasan diri secara seimbang."]},{"id":"EKSPLORASI-RELASI-15","shortName":"Pola Emosi & Relasi (15)","title":"Eksplorasi Pola Emosi, Relasi & Identitas Diri","instruction":"Pikirkan pengalaman Anda selama tiga bulan terakhir. Seberapa sering hal berikut terjadi?","domains":{"Kepekaan terhadap penolakan":[0,1,2],"Regulasi emosi dalam relasi":[3,4,5],"Impuls dan respons konflik":[6,7,8],"Identitas dan batas diri":[9,10,11],"Dampak pola relasi":[12,13,14]},"items":["Saya sangat khawatir akan ditolak atau ditinggalkan orang yang penting bagi saya.","Perubahan kecil dalam komunikasi orang lain membuat saya merasa tidak aman.","Emosi saya berubah cepat ketika terjadi ketegangan dalam hubungan.","Saya kesulitan menenangkan diri setelah konflik interpersonal.","Saya merasa hubungan dekat dapat berubah dari sangat baik menjadi sangat buruk.","Saya sulit mempertahankan batas yang sehat dalam hubungan.","Saya melakukan sesuatu secara impulsif ketika takut kehilangan hubungan.","Saya merasa kosong atau tidak terhubung dengan diri sendiri.","Saya kesulitan menjelaskan kebutuhan dan nilai pribadi saya.","Saya mengubah cara bersikap agar tidak kehilangan penerimaan orang lain.","Saya menyesali tindakan yang dilakukan saat emosi memuncak.","Saya menghindari percakapan sulit meskipun masalah belum selesai.","Saya kesulitan memperbaiki hubungan setelah terjadi konflik.","Saya merasa pola hubungan tertentu berulang dan mengganggu.","Kesulitan emosi atau relasi memengaruhi fungsi harian saya."]},{"id":"EKSPLORASI-DUKUNGAN-16","shortName":"Dukungan & Adaptasi (16)","title":"Eksplorasi Dukungan Sosial, Stres & Adaptasi","instruction":"Jawablah berdasarkan pengalaman Anda selama 30 hari terakhir.","domains":{"Beban stres":[0,1,2],"Ketersediaan dukungan":[3,4,5,6],"Strategi adaptasi":[7,8,9],"Dampak fungsi":[10,11,12],"Kebutuhan akses bantuan":[13,14,15]},"items":["Tuntutan sehari-hari terasa lebih besar daripada kemampuan saya mengatasinya.","Beberapa masalah datang bersamaan sehingga sulit saya urutkan.","Saya merasa kesulitan mengendalikan hal-hal yang penting bagi kehidupan sehari-hari.","Saya kekurangan orang yang dapat dihubungi ketika membutuhkan bantuan.","Saya merasa dukungan dari orang sekitar belum sesuai dengan kebutuhan saya.","Saya kesulitan meminta bantuan meskipun sedang membutuhkannya.","Saya merasa sendirian ketika menghadapi masalah.","Saya belum memiliki strategi yang membantu ketika tekanan meningkat.","Saya kesulitan pulih setelah menghadapi hari yang berat.","Saya menunda penyelesaian masalah karena merasa kewalahan.","Saya mengalami gangguan tidur ketika menghadapi tekanan.","Masalah sehari-hari mengganggu pekerjaan, belajar, atau tanggung jawab rumah.","Saya kesulitan menjaga hubungan saat sedang menghadapi stres.","Saya tidak yakin harus mencari bantuan dari layanan atau pihak mana.","Saya mengalami hambatan biaya, jarak, waktu, atau akses ketika membutuhkan dukungan.","Saya membutuhkan bantuan tambahan untuk mengelola tuntutan saat ini."]},{"id":"EKSPLORASI-INTERPERSONAL-16","shortName":"Relasi Interpersonal (16)","title":"Eksplorasi Relasi Interpersonal & Perilaku Sosial","instruction":"Pikirkan pengalaman interaksi Anda selama tiga bulan terakhir.","domains":{"Komunikasi dan konflik":[0,1,2,3],"Pemahaman perspektif":[4,5,6],"Batas dan asertivitas":[7,8,9],"Kepercayaan dan partisipasi":[10,11,12],"Perbaikan relasi dan dampak":[13,14,15]},"items":["Saya kesulitan menjelaskan maksud saya tanpa menimbulkan salah paham.","Saya sulit mendengarkan sampai tuntas ketika tidak setuju dengan orang lain.","Saya menghindari percakapan yang berpotensi menimbulkan konflik.","Saya bereaksi keras ketika merasa tidak dihargai.","Saya kesulitan memahami sudut pandang orang lain ketika sedang tertekan.","Saya membuat asumsi tentang maksud orang lain tanpa mengklarifikasinya.","Saya kesulitan mengenali dampak tindakan saya terhadap perasaan orang lain.","Saya sulit menyampaikan penolakan atau batas pribadi.","Saya menyetujui sesuatu meskipun sebenarnya merasa tidak nyaman.","Saya mengalami konflik berulang karena perbedaan harapan.","Saya merasa sulit membangun kepercayaan dalam hubungan.","Saya menarik diri dari kegiatan sosial meskipun ingin terhubung.","Saya kesulitan mempertahankan hubungan pertemanan.","Saya bingung menentukan langkah setelah terjadi perselisihan.","Saya merasa perilaku saya berubah ketika berada dalam kelompok.","Kesulitan berinteraksi memengaruhi kegiatan atau tanggung jawab saya."]},{"id":"EKSPLORASI-KELUARGA-16","shortName":"Keluarga & Fungsi Sosial (16)","title":"Eksplorasi Keluarga, Keamanan & Fungsi Sosial","instruction":"Jawablah berdasarkan pengalaman Anda selama 30 hari terakhir. Anda boleh melewati pertanyaan yang terasa tidak aman untuk dijawab. Bila Anda sedang berada dalam bahaya saat ini, jangan menunggu hasil kuesioner; hubungi konselor atau layanan darurat setempat.","safetyFollowUpItemIndex":0,"domains":{"Keamanan dan privasi":[0,1,2,3],"Dinamika keluarga":[4,5,6,7],"Perawatan diri dan aktivitas":[8,9,10],"Dukungan sosial dan akses":[11,12,13,14,15]},"items":["Saya merasa tidak aman di rumah atau tempat tinggal saya.","Ketegangan dalam keluarga mengganggu ketenangan saya.","Saya kesulitan menyampaikan kebutuhan kepada anggota keluarga.","Saya merasa pendapat atau batas pribadi saya tidak dihargai di rumah.","Saya mengalami konflik keluarga yang belum terselesaikan.","Saya merasa tidak memiliki orang yang aman untuk dimintai bantuan.","Saya merasa terbebani oleh tanggung jawab keluarga.","Pembagian peran atau tanggung jawab di rumah terasa tidak seimbang.","Saya kesulitan menjalankan rutinitas perawatan diri.","Saya membutuhkan bantuan untuk mengurus kegiatan rumah tangga.","Masalah kesehatan atau kondisi psikologis mengganggu aktivitas saya.","Saya kesulitan mengakses dukungan sosial di luar rumah.","Saya menghindari tempat atau situasi tertentu karena merasa tidak aman.","Saya merasa privasi saya tidak terjaga.","Saya kesulitan menjaga hubungan sosial karena kondisi keluarga.","Saya membutuhkan dukungan tambahan agar dapat menjalankan fungsi sehari-hari."]},{"id":"EKSPLORASI-RENCANA-DUKUNGAN-16","shortName":"Kebutuhan & Rencana Dukungan (16)","title":"Eksplorasi Kebutuhan, Kekuatan & Rencana Dukungan","instruction":"Pernyataan berikut menggambarkan kekuatan, sumber daya, dan kesiapan dukungan. Pilih sejauh mana setiap pernyataan sesuai dengan keadaan Anda saat ini. Nilai yang lebih tinggi berarti Anda lebih mengenali atau memiliki sumber daya tersebut, bukan menunjukkan gejala yang lebih berat.","agreement":true,"domains":{"Kejelasan kebutuhan dan tujuan":[0,1,2,3],"Kekuatan dan dukungan":[4,5,6,7],"Strategi dan kesiapan":[8,9,10,11],"Akses dan kolaborasi":[12,13,14,15]},"items":["Saya dapat menyebutkan hal utama yang ingin saya ubah atau pahami.","Saya dapat menjelaskan situasi yang paling membutuhkan perhatian saat ini.","Saya memiliki tujuan kecil yang realistis untuk waktu dekat.","Saya dapat mengenali hal yang biasanya membantu saya bertahan.","Saya mengetahui kekuatan pribadi yang dapat saya gunakan.","Saya memiliki setidaknya satu orang yang dapat mendukung saya.","Saya mengetahui tempat atau layanan yang dapat saya hubungi bila membutuhkan bantuan.","Saya dapat mengenali situasi yang membuat kondisi saya memburuk.","Saya memiliki cara yang cukup aman untuk menenangkan diri.","Saya bersedia mendiskusikan pilihan bantuan yang sesuai dengan kebutuhan saya.","Saya dapat menyampaikan preferensi dan batasan selama proses pendampingan.","Saya memahami langkah berikutnya yang perlu dibicarakan bersama konselor.","Saya mengetahui hambatan yang mungkin membuat rencana sulit dijalankan.","Saya dapat meminta penyesuaian bila layanan tidak sesuai kebutuhan saya.","Saya merasa dilibatkan dalam keputusan mengenai dukungan yang saya terima.","Saya memiliki harapan atau alasan yang bermakna untuk melanjutkan proses pemulihan."]},
{"id":"EKSPLORASI-RELASI-SEKSUAL-28","shortName":"Relasi, Keintiman & Kesejahteraan Seksual (28)","title":"Eksplorasi Psikologi Positif Relasi, Keintiman & Kesejahteraan Seksual Laki-Laki Belum Menikah","instruction":"Ditujukan bagi laki-laki dewasa (18 tahun ke atas) yang belum menikah, termasuk yang sedang memiliki pasangan maupun belum memiliki pasangan. Instrumen ini inklusif untuk laki-laki heteroseksual, gay, dan biseksual tanpa mengharuskan pengungkapan orientasi seksual. Jawablah berdasarkan pengalaman relasi yang sedang dijalani atau kesiapan membangun relasi yang sehat. Tidak perlu menyebutkan orientasi seksual atau identitas pasangan. Untuk butir 21–24, pilih \"Belum relevan / belum memiliki pengalaman\" bila Anda belum pernah memiliki pengalaman keintiman seksual yang dimaksud. Formulir ini adalah bahan eksplorasi konseling orisinal aplikasi, bukan alat diagnosis atau skala psikometrik baku.","agreement":true,"allowNotApplicable":true,"notApplicableIndexes":[20,21,22,23],"domains":{"Kesiapan dan kesadaran relasional":[0,1,2,3],"Penghargaan dan responsivitas":[4,5,6,7],"Komunikasi dan keintiman emosional":[8,9,10,11],"Batas pribadi dan pengelolaan konflik":[12,13,14,15],"Penerimaan dan sikap positif terhadap seksualitas":[16,17,18,19],"Kualitas pengalaman keintiman seksual":[20,21,22,23],"Tanggung jawab dan kesejahteraan seksual":[24,25,26,27]},"items":["Saya memahami kebutuhan dan nilai pribadi yang penting bagi saya dalam hubungan romantis.","Saya dapat membedakan ketertarikan, kasih sayang, komitmen, dan tekanan dari orang lain.","Saya memiliki harapan yang realistis tentang hubungan yang saling menghargai.","Saya dapat tetap menjaga identitas, minat, dan tujuan pribadi saat membangun kedekatan.","Saya berusaha memahami sudut pandang pasangan atau orang yang sedang saya dekati.","Saya menghargai perasaan, kebutuhan, dan pengalaman pasangan meskipun berbeda dari saya.","Saya dapat menunjukkan dukungan tanpa mengambil alih keputusan pasangan.","Saya mengupayakan hubungan yang saling memberi dan menerima dukungan secara seimbang.","Saya dapat menyampaikan perasaan dan kebutuhan dengan jujur serta hormat.","Saya dapat mendengarkan pasangan tanpa langsung menyalahkan atau bersikap defensif.","Saya mampu membicarakan harapan hubungan, termasuk batas dan bentuk komitmen.","Saya dapat meminta dukungan ketika merasa rentan atau membutuhkan kedekatan.","Saya mengenali batas pribadi yang penting bagi kesejahteraan saya dalam hubungan.","Saya menghormati batas pribadi pasangan meskipun tidak sama dengan keinginan saya.","Saya dapat menolak sesuatu yang tidak nyaman tanpa merasa harus mengorbankan keselamatan atau harga diri.","Ketika terjadi konflik, saya berupaya menyelesaikannya tanpa ancaman, penghinaan, atau kekerasan.","Saya memandang seksualitas sebagai bagian dari pengalaman manusia yang perlu dihormati tanpa penghakiman.","Saya dapat menerima identitas, orientasi, dan preferensi seksual saya tanpa merendahkan diri.","Saya memahami bahwa persetujuan seksual harus sadar, sukarela, spesifik, dan dapat ditarik kapan saja.","Saya tidak menggunakan aktivitas seksual untuk membuktikan maskulinitas, mempertahankan pasangan, atau menghindari penolakan.","Dalam pengalaman intim yang pernah saya jalani, kenyamanan dan kebutuhan saya dihargai oleh pasangan.","Saya dapat menyampaikan hal yang nyaman atau tidak nyaman selama aktivitas seksual.","Setelah keintiman seksual, saya merasa aman untuk membicarakan perasaan atau kebutuhan saya.","Pengalaman keintiman seksual yang pernah saya jalani selaras dengan batas dan pilihan saya sendiri.","Saya mempertimbangkan perlindungan dan pencegahan infeksi menular seksual sesuai situasi saya.","Saya bersedia membicarakan pemeriksaan kesehatan seksual dan pencegahan IMS tanpa menghakimi.","Saya mengambil keputusan seksual tanpa paksaan, ancaman, atau tekanan dari kelompok maupun pasangan.","Saya mencari informasi kesehatan seksual dari sumber tepercaya ketika memiliki pertanyaan atau kekhawatiran."]}
];
function createAppExploratoryInstrument(spec) {
  const scale = spec.agreement
    ? [{value:0,label:"Tidak sesuai"},{value:1,label:"Sedikit sesuai"},{value:2,label:"Cukup sesuai"},{value:3,label:"Sangat sesuai"}]
    : [{value:0,label:"Tidak pernah"},{value:1,label:"Jarang"},{value:2,label:"Sering"},{value:3,label:"Hampir selalu"}];
  if (spec.allowNotApplicable) scale.push({value:4,label:"Belum relevan / belum memiliki pengalaman"});
  return {
    id:spec.id,shortName:spec.shortName,title:spec.title,
    clientInstruction:spec.instruction+" Formulir ini disusun khusus untuk eksplorasi dalam aplikasi, belum divalidasi secara psikometrik, bukan instrumen baku, dan tidak digunakan untuk menetapkan diagnosis atau tingkat keparahan.",
    scale,items:spec.items,exploratory:true,allowNotApplicable:Boolean(spec.allowNotApplicable),notApplicableIndexes:Array.isArray(spec.notApplicableIndexes)?spec.notApplicableIndexes.slice():[],
    score:function(answers) {
      const domains=Object.keys(spec.domains).map(function(name) {
        const rawValues=spec.domains[name].map(function(index){return Number(answers[index]);});
        const values=spec.allowNotApplicable ? rawValues.filter(function(value){return value>=0&&value<=3;}) : rawValues;
        const average=values.length ? values.reduce(function(total,value){return total+value;},0)/values.length : null;
        return spec.allowNotApplicable
          ? {name,average:average===null?null:Number(average.toFixed(2)),itemCount:values.length,totalItems:rawValues.length,notApplicableCount:rawValues.length-values.length}
          : {name,average:Number(average.toFixed(2)),itemCount:values.length};
      });
      const display=domains.map(function(domain){return domain.name+": "+(spec.allowNotApplicable?(domain.average===null?"belum dapat diringkas":domain.average+"/3")+" ("+domain.itemCount+"/"+domain.totalItems+" butir berlaku)":domain.average+"/3");}).join(" | ");
      return {domains,display,level:"Ringkasan deskriptif per area; tanpa norma, cut-off, atau klasifikasi klinis.",severity:"descriptive",
        safetyFollowUp:Number.isInteger(spec.safetyFollowUpItemIndex)?Number(answers[spec.safetyFollowUpItemIndex])>0:false,
        interpretationNote:spec.id==="EKSPLORASI-RELASI-SEKSUAL-28"?"Formulir eksploratif orisinal aplikasi yang belum tervalidasi secara psikometrik untuk laki-laki dewasa belum menikah, termasuk heteroseksual, gay, dan biseksual. Rerata domain hanya ringkasan deskriptif; jawaban belum relevan pada butir pengalaman seksual dikecualikan dari rerata dan jumlah butir berlaku ditampilkan. Skor tidak memiliki norma atau cut-off tervalidasi dan bukan diagnosis. Tinjau bersama wawancara, konteks, batas pribadi, persetujuan, fungsi, serta preferensi klien.":spec.agreement?"Formulir eksploratif buatan aplikasi. Nilai rerata lebih tinggi berarti pernyataan kekuatan dan kesiapan dukungan lebih sesuai, bukan gejala lebih berat. Tidak ada norma atau cut-off tervalidasi; tinjau jawaban bersama wawancara dan preferensi klien.":"Formulir eksploratif buatan aplikasi. Rerata hanya merangkum jawaban dalam domain untuk membantu wawancara; tidak memiliki norma atau cut-off tervalidasi dan tidak boleh digunakan untuk diagnosis. Tinjau jawaban bersama konteks, wawancara, fungsi, dan preferensi klien."};
    }
  };
}
APP_EXPLORATORY_SESSION_SPECS.forEach(function(spec){INSTRUMENTS[spec.id]=createAppExploratoryInstrument(spec);});

function validateInstrumentAnswers(instrumentId, answers) {
  var instrument = INSTRUMENTS[instrumentId];
  if (!instrument || !Array.isArray(instrument.items) || !Array.isArray(instrument.scale)) {
    return { ok:false, instrumentId:instrumentId, answeredCount:0, totalItems:0,
      missingCount:0, invalidCount:1, missingItems:[], invalidItems:[],
      message:"Definisi instrumen atau skala tidak tersedia." };
  }
  if (!Array.isArray(answers)) {
    return { ok:false, instrumentId:instrumentId, answeredCount:0, totalItems:instrument.items.length,
      missingCount:instrument.items.length, invalidCount:0,
      missingItems:instrument.items.map(function(_, index){return index+1;}), invalidItems:[],
      message:"Jawaban belum tersedia dalam format daftar." };
  }
  var allowed = instrument.scale.map(function(option){ return option.value; });
  var missingItems = [], invalidItems = [], answeredCount = 0, issues = [];
  instrument.items.forEach(function(_, index) {
    var value = answers[index];
    var itemAllowed = Array.isArray(instrument.itemScales) && Array.isArray(instrument.itemScales[index]) ? instrument.itemScales[index].map(function(option){return option.value;}) : allowed;
    if (instrument.type === "age-chronology") {
      var sentinels = Array.isArray(instrument.ageResponseSentinels) ? instrument.ageResponseSentinels : [];
      if (value === null || value === undefined || (Array.isArray(value) && value.length===0)) { missingItems.push(index+1); issues.push({item:index+1,reason:"missing_age_response"}); }
      else if (!Array.isArray(value) || (value.some(function(age){return sentinels.indexOf(age)!==-1;}) && (value.length!==1 || sentinels.indexOf(value[0])===-1)) || value.some(function(age){return !Number.isInteger(age)||itemAllowed.indexOf(age)===-1;}) || new Set(value).size!==value.length) { invalidItems.push(index+1); issues.push({item:index+1,reason:"invalid_age_selection"}); }
      else { answeredCount++; }
      return;
    }
    if (instrument.type === "free-text") {
      if (value === null || value === undefined) { missingItems.push(index+1); issues.push({item:index+1,reason:"missing"}); }
      else if (typeof value !== "string" || value.length > (instrument.maxLength || 2000)) { invalidItems.push(index+1); issues.push({item:index+1,reason:"invalid_text"}); }
      else if (value.trim().length > 0) answeredCount++;
      else issues.push({item:index+1,reason:"voluntary_skip"});
      return;
    }
    if (instrument.type === "dual-parent") {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        if (value === null || value === undefined) {
          missingItems.push(index+1);
          issues.push({item:index+1, field:"ibu/ayah", reason:"missing"});
        } else {
          invalidItems.push(index+1);
          issues.push({item:index+1, field:"ibu/ayah", reason:"invalid"});
        }
        return;
      }
      var pairValid = true;
      ["ibu","ayah"].forEach(function(role) {
        var response = value[role];
        if (response === null || response === undefined || response === "") {
          pairValid = false;
          issues.push({item:index+1, field:role, reason:"missing"});
        } else if (!Number.isInteger(response) || allowed.indexOf(response) === -1) {
          pairValid = false;
          issues.push({item:index+1, field:role, reason:"invalid"});
        }
      });
      if (pairValid) answeredCount++;
      else {
        var hasInvalid = issues.some(function(issue){return issue.item===index+1 && issue.reason==="invalid";});
        (hasInvalid ? invalidItems : missingItems).push(index+1);
      }
      return;
    }
    if (value === null || value === undefined || value === "") {
      missingItems.push(index+1);
      issues.push({item:index+1, reason:"missing"});
    } else if (!Number.isInteger(value) || itemAllowed.indexOf(value) === -1 ||
        (value === 4 && Array.isArray(instrument.notApplicableIndexes) && instrument.notApplicableIndexes.indexOf(index) === -1)) {
      invalidItems.push(index+1);
      issues.push({item:index+1, reason:"invalid"});
    } else {
      answeredCount++;
    }
  });
  var extraCount = Math.max(0, answers.length - instrument.items.length);
  if (extraCount) issues.push({item:null, reason:"unexpected_extra_answers", count:extraCount});
  var invalidCount = invalidItems.length + (extraCount ? 1 : 0);
  var missingCount = missingItems.length;
  var ok = missingCount === 0 && invalidCount === 0 && answers.length === instrument.items.length;
  return {
    ok:ok, instrumentId:instrumentId, answeredCount:answeredCount, totalItems:instrument.items.length,
    missingCount:missingCount, invalidCount:invalidCount, extraCount:extraCount,
    missingItems:missingItems, invalidItems:invalidItems, issues:issues,
    skippedCount:instrument.type === "free-text" ? Math.max(0, instrument.items.length - answeredCount - missingCount - invalidCount) : 0,
    message:ok ? (instrument.type === "free-text" ? "Jawaban naratif valid; butir kosong merupakan pilihan sukarela untuk melewati." : "Seluruh butir memiliki jawaban valid.") :
      "Skor tidak dihitung: " + missingCount + " butir belum lengkap dan " + invalidCount + " butir tidak valid."
  };
}

function scoreInstrument(instrumentId, answers, contextAnswers) {
  var instrument = INSTRUMENTS[instrumentId];
  var validation = validateInstrumentAnswers(instrumentId, answers);
  if (!instrument || !validation.ok) return {ok:false, score:null, validation:validation};
  try {
    return {ok:true, score:instrument.score(answers, contextAnswers), validation:validation};
  } catch (error) {
    return {ok:false, score:null, validation:Object.assign({}, validation, {
      ok:false, scoringError:true, message:"Skor tidak dapat dihitung karena terjadi kesalahan pada fungsi skoring."
    })};
  }
}

// Keep direct calls safe too: an incomplete or invalid answer set can never be
// silently converted to zeros by an individual instrument's legacy scorer.
Object.keys(INSTRUMENTS).forEach(function(instrumentId) {
  var instrument = INSTRUMENTS[instrumentId];
  var calculate = instrument.score;
  if (typeof calculate !== "function") return;
  instrument.score = function(answers, contextAnswers) {
    var validation = validateInstrumentAnswers(instrumentId, answers);
    if (!validation.ok) {
      return {
        total:null, display:"Belum dapat dihitung — " + validation.message,
        level:"Belum dapat diinterpretasikan", severity:"incomplete",
        scoringStatus:"incomplete", validation:validation
      };
    }
    return Object.assign({}, calculate(answers, contextAnswers), {
      scoringStatus:"scored", validation:validation
    });
  };
});

if (typeof window !== "undefined") {
  window.InstrumentScoring = {
    validateAnswers:validateInstrumentAnswers,
    scoreInstrument:scoreInstrument
  };
}
