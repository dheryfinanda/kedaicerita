/* Original, application-authored exploratory cognitive self-report bank.
 * Session 15 only. All 15 scales are self-report measures, not objective cognitive
 * performance tasks, standardized neuropsychological tests, or diagnostic tools.
 * No third-party test items are reproduced.
 */
(function registerPsychologyCognitiveInstruments() {
  "use strict";
  if (typeof INSTRUMENTS === "undefined") {
    throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 16.");
  }
  if (typeof window === "undefined" || !window.InstrumentScoring) {
    throw new Error("Mesin validasi skoring harus dimuat sebelum bank Sesi 16.");
  }

  var responseScale = [
    { value: 1, label: "Tidak Pernah" },
    { value: 2, label: "Jarang" },
    { value: 3, label: "Kadang-kadang" },
    { value: 4, label: "Sering" },
    { value: 5, label: "Hampir Selalu" }
  ];
  var instruction = "Pikirkan pengalaman Anda selama 30 hari terakhir. Pilih seberapa sering setiap pernyataan menggambarkan pengalaman Anda. Jawablah berdasarkan situasi sehari-hari, bukan berdasarkan kemampuan yang Anda harapkan. Tidak ada jawaban benar atau salah. Anda boleh melewati pembahasan butir yang terasa tidak nyaman bersama konselor. Instrumen ini merupakan laporan diri eksploratif yang disusun untuk aplikasi; bukan tes performa kognitif, bukan tes neuropsikologis terstandar, belum divalidasi secara psikometrik, tidak memiliki norma atau ambang klinis, dan tidak digunakan untuk menetapkan diagnosis.";

  var specifications = [
    {
      id: "KOG-MK-01",
      shortName: "Memori Kerja",
      title: "KOG-MK-01 — Eksplorasi Memori Kerja",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan memori kerja yang dirasakan dalam aktivitas sehari-hari.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "MK-D1 — Mempertahankan Informasi", items: [1, 2, 3, 4, 5] },
        { name: "MK-D2 — Mengolah Informasi Sambil Beraktivitas", items: [6, 7, 8, 9, 10] },
        { name: "MK-D3 — Mengingat Instruksi dan Urutan", items: [11, 12, 13, 14, 15] },
        { name: "MK-D4 — Mengelola Beban Informasi", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya lupa bagian awal instruksi ketika seseorang menjelaskan beberapa hal sekaligus.",
        "Saya kesulitan mengingat informasi singkat saat sedang mengerjakan tugas lain.",
        "Saya kehilangan urutan langkah ketika harus mengingat beberapa hal dalam waktu bersamaan.",
        "Saya dapat mempertahankan informasi penting dalam pikiran sampai tugas selesai.",
        "Saya perlu meminta orang lain mengulang informasi karena bagian sebelumnya terlupakan.",
        "Saya kesulitan mengikuti percakapan ketika harus sekaligus memikirkan jawaban.",
        "Saya kehilangan informasi yang baru dibaca ketika segera beralih ke bagian berikutnya.",
        "Saya sulit melakukan perhitungan sederhana dalam pikiran tanpa kehilangan langkah.",
        "Saya dapat membagi perhatian sambil tetap mengingat tujuan utama kegiatan.",
        "Saya merasa informasi mudah saling tertukar ketika beberapa tugas datang bersamaan.",
        "Saya lupa urutan kegiatan setelah menerima beberapa instruksi sekaligus.",
        "Saya kesulitan mengingat poin-poin yang harus disampaikan ketika berbicara.",
        "Saya sering kembali memeriksa catatan karena tidak yakin masih mengingat instruksi.",
        "Saya dapat mengingat urutan langkah meskipun kegiatan sempat terhenti.",
        "Saya melewatkan langkah karena informasi sebelumnya tidak lagi saya ingat.",
        "Saya kesulitan menyimpan informasi sementara ketika harus membuat keputusan cepat.",
        "Saya mudah kehilangan fokus pada tujuan ketika harus memproses banyak informasi.",
        "Saya membutuhkan pengulangan agar informasi tetap tersedia selama menyelesaikan tugas.",
        "Saya mampu mengingat kembali informasi yang baru diterima tanpa selalu melihat catatan.",
        "Saya merasa kewalahan ketika harus mengingat dan mengolah beberapa informasi sekaligus."
      ]
    },
    {
      id: "KOG-PS-02",
      shortName: "Perhatian Selektif",
      title: "KOG-PS-02 — Eksplorasi Perhatian Selektif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan mempertahankan dan mengarahkan perhatian secara selektif.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PS-D1 — Memusatkan Perhatian", items: [1, 2, 3, 4, 5] },
        { name: "PS-D2 — Menyaring Gangguan", items: [6, 7, 8, 9, 10] },
        { name: "PS-D3 — Mempertahankan Fokus", items: [11, 12, 13, 14, 15] },
        { name: "PS-D4 — Mengarahkan Kembali Perhatian", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya sulit memusatkan perhatian pada satu kegiatan ketika ada banyak hal di sekitar.",
        "Pikiran saya mudah beralih dari tugas yang sedang dikerjakan.",
        "Saya sering kehilangan bagian penting saat mendengarkan penjelasan.",
        "Saya dapat memusatkan perhatian pada informasi yang paling relevan dengan tujuan saya.",
        "Saya membutuhkan waktu lama untuk kembali fokus setelah terdistraksi.",
        "Suara, notifikasi, atau gerakan kecil mudah mengalihkan perhatian saya.",
        "Saya kesulitan mengabaikan informasi yang tidak berkaitan dengan tugas utama.",
        "Saya sering memeriksa hal lain meskipun sedang mengerjakan sesuatu yang penting.",
        "Saya mampu tetap bekerja meskipun terdapat gangguan ringan di sekitar.",
        "Saya sulit menentukan informasi mana yang perlu diperhatikan terlebih dahulu.",
        "Saya kehilangan fokus sebelum menyelesaikan kegiatan yang membutuhkan perhatian berkelanjutan.",
        "Saya membaca ulang bagian yang sama karena perhatian saya sempat berpindah.",
        "Saya kesulitan mengikuti pembicaraan panjang tanpa kehilangan inti pembahasan.",
        "Saya dapat mempertahankan perhatian sampai menyelesaikan kegiatan yang sedang dikerjakan.",
        "Saya mudah melewatkan detail karena perhatian tertuju pada hal lain.",
        "Saya kesulitan mengarahkan kembali perhatian setelah memikirkan masalah pribadi.",
        "Saya sering berpindah tugas sebelum menyelesaikan tugas sebelumnya.",
        "Saya membutuhkan pengingat berulang agar kembali pada pekerjaan utama.",
        "Saya dapat mengenali saat perhatian mulai menyimpang lalu mengarahkannya kembali.",
        "Saya merasa banyak rangsangan bersaing untuk mendapatkan perhatian saya."
      ]
    },
    {
      id: "KOG-KI-03",
      shortName: "Kontrol Inhibisi",
      title: "KOG-KI-03 — Eksplorasi Kontrol Inhibisi",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan menahan respons impulsif atau menghentikan respons yang tidak sesuai.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "KI-D1 — Menunda Respons", items: [1, 2, 3, 4, 5] },
        { name: "KI-D2 — Menghentikan Tindakan", items: [6, 7, 8, 9, 10] },
        { name: "KI-D3 — Mengelola Dorongan", items: [11, 12, 13, 14, 15] },
        { name: "KI-D4 — Mempertimbangkan Konsekuensi", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya langsung menanggapi sesuatu sebelum memahami situasinya secara utuh.",
        "Saya sulit menahan komentar ketika merasa tidak setuju.",
        "Saya bertindak cepat meskipun belum mempertimbangkan akibatnya.",
        "Saya mampu memberi jeda sebelum merespons ketika emosi meningkat.",
        "Saya sering menyela pembicaraan karena ingin segera menyampaikan pendapat.",
        "Saya kesulitan menghentikan tindakan ketika menyadari tindakan itu tidak membantu.",
        "Saya tetap melanjutkan aktivitas yang mengganggu tujuan meskipun sudah berniat berhenti.",
        "Saya sulit menunda kegiatan yang terasa menyenangkan demi menyelesaikan kewajiban.",
        "Saya dapat menghentikan respons yang kurang tepat setelah menyadarinya.",
        "Saya sulit mengalihkan diri dari dorongan sesaat ketika sedang tertekan.",
        "Saya melakukan pembelian atau tindakan spontan yang kemudian saya sesali.",
        "Saya kesulitan menahan diri untuk tidak segera membalas pesan yang memancing emosi.",
        "Saya sering mengikuti dorongan pertama tanpa memeriksa pilihan lain.",
        "Saya mampu menunda keinginan ketika ada tujuan yang lebih penting.",
        "Saya merasa sulit menahan kebiasaan yang ingin saya kurangi.",
        "Saya membuat keputusan sebelum memikirkan dampaknya bagi diri sendiri atau orang lain.",
        "Saya sulit menahan respons ketika merasa tersinggung.",
        "Saya terus melakukan sesuatu meskipun sudah melihat tanda bahwa saya perlu berhenti.",
        "Saya dapat mempertimbangkan konsekuensi sebelum memilih tindakan.",
        "Saya kesulitan menjaga kendali respons ketika menghadapi situasi yang mengejutkan."
      ]
    },
    {
      id: "KOG-FK-04",
      shortName: "Fleksibilitas Kognitif",
      title: "KOG-FK-04 — Eksplorasi Fleksibilitas Kognitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan menyesuaikan cara berpikir saat konteks atau tuntutan berubah.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "FK-D1 — Mengubah Perspektif", items: [1, 2, 3, 4, 5] },
        { name: "FK-D2 — Menyesuaikan Strategi", items: [6, 7, 8, 9, 10] },
        { name: "FK-D3 — Menghadapi Perubahan", items: [11, 12, 13, 14, 15] },
        { name: "FK-D4 — Mengintegrasikan Alternatif", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya sulit melihat suatu persoalan dari sudut pandang yang berbeda.",
        "Saya tetap menggunakan cara yang sama meskipun cara tersebut tidak berhasil.",
        "Saya merasa tidak nyaman ketika harus mengubah rencana yang sudah dibuat.",
        "Saya dapat mempertimbangkan kemungkinan bahwa pandangan saya belum lengkap.",
        "Saya kesulitan menerima bahwa dua sudut pandang dapat sama-sama memiliki alasan.",
        "Saya sulit mencoba strategi baru ketika menghadapi hambatan.",
        "Saya terus memikirkan satu solusi meskipun terdapat pilihan lain yang lebih sesuai.",
        "Saya membutuhkan waktu lama untuk menyesuaikan diri ketika aturan berubah.",
        "Saya dapat mengganti strategi setelah memperoleh informasi baru.",
        "Saya merasa perubahan kecil dapat mengacaukan seluruh cara saya menyelesaikan tugas.",
        "Saya sulit beralih dari satu kegiatan ke kegiatan lain ketika prioritas berubah.",
        "Saya tetap berpegang pada rencana awal meskipun keadaan sudah berbeda.",
        "Saya kesulitan menyesuaikan harapan ketika hasil tidak sesuai perkiraan.",
        "Saya dapat mengubah urutan pekerjaan ketika muncul kebutuhan yang lebih mendesak.",
        "Saya sulit menerima masukan yang menantang keyakinan awal saya.",
        "Saya cenderung melihat pilihan sebagai hanya dua kemungkinan yang saling bertentangan.",
        "Saya kesulitan menemukan jalan tengah ketika menghadapi perbedaan pendapat.",
        "Saya merasa perubahan sudut pandang berarti mengakui bahwa saya sepenuhnya salah.",
        "Saya mampu menggabungkan beberapa informasi untuk memperbarui kesimpulan.",
        "Saya sulit menyesuaikan cara berpikir ketika situasi tidak berjalan seperti biasanya."
      ]
    },
    {
      id: "KOG-PP-05",
      shortName: "Kecepatan Pemrosesan Informasi yang Dirasakan",
      title: "KOG-PP-05 — Eksplorasi Kecepatan Pemrosesan Informasi",
      highMeaning: "Skor lebih tinggi menunjukkan pengalaman subjektif lebih lambat atau lebih berat dalam memahami dan merespons informasi; ini bukan pengukuran waktu reaksi objektif.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PP-D1 — Memahami Informasi", items: [1, 2, 3, 4, 5] },
        { name: "PP-D2 — Mengikuti Alur Informasi", items: [6, 7, 8, 9, 10] },
        { name: "PP-D3 — Menentukan Respons", items: [11, 12, 13, 14, 15] },
        { name: "PP-D4 — Beban dan Kelancaran Pemrosesan", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya membutuhkan waktu lebih lama untuk memahami penjelasan yang baru saya dengar.",
        "Saya merasa tertinggal ketika informasi disampaikan dengan cepat.",
        "Saya kesulitan menangkap inti pembicaraan saat beberapa informasi diberikan berurutan.",
        "Saya biasanya dapat memahami informasi sehari-hari tanpa perlu banyak pengulangan.",
        "Saya membutuhkan jeda sebelum dapat merespons pertanyaan sederhana.",
        "Saya sulit mengikuti instruksi ketika langkah-langkah dijelaskan secara cepat.",
        "Saya merasa proses berpikir saya melambat ketika harus menangani banyak informasi.",
        "Saya membutuhkan waktu tambahan untuk menemukan kata yang tepat saat menjelaskan sesuatu.",
        "Saya dapat mengikuti alur penjelasan dengan kecepatan yang sesuai dengan situasi.",
        "Saya sering baru memahami maksud pembicaraan setelah percakapan selesai.",
        "Saya kesulitan memilih respons ketika harus memproses beberapa pilihan sekaligus.",
        "Saya membutuhkan waktu lama untuk menyusun informasi sebelum mengambil tindakan.",
        "Saya merasa lambat menyelesaikan tugas yang memerlukan pemahaman informasi baru.",
        "Saya dapat menanggapi informasi rutin tanpa merasa tertinggal.",
        "Saya mudah kehilangan alur ketika orang lain berpindah topik dengan cepat.",
        "Saya merasa pemrosesan informasi menjadi lebih berat saat sedang lelah atau tertekan.",
        "Saya perlu mengulang informasi dalam pikiran sebelum dapat menggunakannya.",
        "Saya kesulitan berpindah dari memahami informasi ke melakukan tindakan.",
        "Saya dapat menyesuaikan kecepatan respons dengan kompleksitas tugas.",
        "Saya merasa perlu waktu lebih panjang untuk mengolah informasi dibandingkan yang saya harapkan."
      ]
    },
    {
      id: "KOG-PPN-06",
      shortName: "Pengenalan Pola",
      title: "KOG-PPN-06 — Eksplorasi Pengenalan Pola",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan yang dirasakan dalam mengenali keteraturan, hubungan, dan perubahan pola.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PPN-D1 — Menemukan Keteraturan", items: [1, 2, 3, 4, 5] },
        { name: "PPN-D2 — Menghubungkan Informasi", items: [6, 7, 8, 9, 10] },
        { name: "PPN-D3 — Mendeteksi Perubahan", items: [11, 12, 13, 14, 15] },
        { name: "PPN-D4 — Menguji Dugaan Pola", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya sulit melihat keteraturan ketika menghadapi beberapa informasi yang tampak terpisah.",
        "Saya kesulitan mengenali hal yang berulang dalam kejadian sehari-hari.",
        "Saya sering tidak menyadari hubungan antara satu kejadian dan kejadian lain.",
        "Saya dapat menemukan kesamaan atau keteraturan dari beberapa informasi.",
        "Saya membutuhkan bantuan untuk mengelompokkan informasi berdasarkan ciri yang sama.",
        "Saya sulit menghubungkan petunjuk kecil untuk memahami situasi yang lebih luas.",
        "Saya sering melewatkan hubungan sebab dan akibat yang berulang.",
        "Saya kesulitan menemukan tema utama dari beberapa pengalaman.",
        "Saya mampu mengelompokkan informasi berdasarkan pola yang relevan.",
        "Saya sulit membedakan pola yang bermakna dari kebetulan.",
        "Saya terlambat menyadari ketika pola yang biasa terjadi mulai berubah.",
        "Saya kesulitan mengenali tanda awal bahwa suatu situasi mengikuti pola yang berbeda.",
        "Saya tetap menganggap suatu pola berlaku meskipun bukti baru tidak mendukungnya.",
        "Saya dapat memperbarui dugaan ketika menemukan pola yang berbeda.",
        "Saya sulit memperhatikan pengecualian terhadap pola yang sudah saya kenali.",
        "Saya terlalu cepat menyimpulkan adanya pola dari beberapa kejadian yang mirip.",
        "Saya kesulitan memeriksa apakah keteraturan yang saya lihat didukung informasi yang cukup.",
        "Saya sering mengabaikan informasi yang tidak sesuai dengan pola awal yang saya duga.",
        "Saya dapat membandingkan beberapa kemungkinan pola sebelum menentukan kesimpulan.",
        "Saya merasa sulit menyusun informasi yang tersebar menjadi gambaran yang koheren."
      ]
    },
    {
      id: "KOG-PL-07",
      shortName: "Penalaran Logis",
      title: "KOG-PL-07 — Eksplorasi Penalaran Logis",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan yang dirasakan dalam menilai alasan, konsistensi, dan dukungan bukti.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PL-D1 — Menilai Alasan", items: [1, 2, 3, 4, 5] },
        { name: "PL-D2 — Memeriksa Konsistensi", items: [6, 7, 8, 9, 10] },
        { name: "PL-D3 — Menilai Bukti", items: [11, 12, 13, 14, 15] },
        { name: "PL-D4 — Menarik Kesimpulan", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya menerima suatu kesimpulan tanpa memahami alasan yang mendukungnya.",
        "Saya kesulitan membedakan alasan yang kuat dari alasan yang hanya terdengar meyakinkan.",
        "Saya sering mengandalkan kesan pertama ketika menilai suatu argumen.",
        "Saya dapat menjelaskan hubungan antara alasan dan kesimpulan yang saya buat.",
        "Saya kesulitan melihat ketika suatu alasan tidak benar-benar mendukung kesimpulan.",
        "Saya tidak selalu menyadari ketika dua pernyataan saling bertentangan.",
        "Saya sulit memeriksa apakah penjelasan seseorang konsisten dari awal sampai akhir.",
        "Saya cenderung mengabaikan bagian argumen yang tidak sesuai dengan pendapat saya.",
        "Saya dapat mengenali ketidakkonsistenan dalam penjelasan yang saya dengar.",
        "Saya merasa sulit mengikuti penalaran yang memiliki beberapa tahapan.",
        "Saya memperlakukan pendapat pribadi seolah-olah merupakan bukti yang cukup.",
        "Saya kesulitan mempertimbangkan sumber dan kualitas informasi sebelum percaya.",
        "Saya sering menarik kesimpulan dari informasi yang belum lengkap.",
        "Saya dapat membedakan fakta yang diamati dengan tafsiran terhadap fakta tersebut.",
        "Saya sulit meninjau ulang kesimpulan ketika ada bukti yang berlawanan.",
        "Saya sering menganggap satu kejadian sebagai bukti bahwa sesuatu selalu terjadi.",
        "Saya kesulitan memikirkan kemungkinan penjelasan lain sebelum menyimpulkan.",
        "Saya mengambil kesimpulan yang lebih luas daripada yang didukung informasi.",
        "Saya dapat menunda kesimpulan ketika bukti yang tersedia belum memadai.",
        "Saya merasa sulit menjelaskan langkah-langkah yang membawa saya pada suatu kesimpulan."
      ]
    },
    {
      id: "KOG-PM-08",
      shortName: "Pemecahan Masalah",
      title: "KOG-PM-08 — Eksplorasi Pemecahan Masalah",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan yang dirasakan dalam mendefinisikan masalah, menyusun alternatif, dan mengevaluasi solusi.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PM-D1 — Mendefinisikan Masalah", items: [1, 2, 3, 4, 5] },
        { name: "PM-D2 — Menghasilkan Alternatif", items: [6, 7, 8, 9, 10] },
        { name: "PM-D3 — Melaksanakan Strategi", items: [11, 12, 13, 14, 15] },
        { name: "PM-D4 — Mengevaluasi Hasil", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya kesulitan menjelaskan apa inti masalah yang sedang saya hadapi.",
        "Saya langsung berusaha menyelesaikan masalah sebelum memahami penyebabnya.",
        "Saya merasa beberapa masalah bercampur sehingga sulit menentukan mana yang perlu ditangani.",
        "Saya dapat memisahkan masalah utama dari hal-hal yang hanya menyertainya.",
        "Saya kesulitan menentukan informasi apa yang masih saya perlukan untuk memahami masalah.",
        "Saya sulit menemukan lebih dari satu cara untuk menghadapi masalah.",
        "Saya cepat merasa tidak memiliki pilihan ketika solusi pertama tidak berhasil.",
        "Saya cenderung mengulang cara yang sama meskipun hasilnya tidak memuaskan.",
        "Saya dapat menghasilkan beberapa alternatif sebelum memilih tindakan.",
        "Saya sulit meminta atau mempertimbangkan bantuan ketika menemui hambatan.",
        "Saya kesulitan mengubah rencana menjadi langkah-langkah kecil yang dapat dilakukan.",
        "Saya menunda langkah awal karena masalah terasa terlalu besar.",
        "Saya kehilangan arah ketika rencana penyelesaian menghadapi kendala.",
        "Saya dapat menentukan langkah yang realistis untuk mulai menyelesaikan masalah.",
        "Saya sulit menentukan sumber daya atau dukungan yang dibutuhkan untuk bertindak.",
        "Saya jarang memeriksa apakah solusi yang dipilih benar-benar membantu.",
        "Saya kesulitan membedakan hasil sementara dengan penyelesaian masalah yang lebih menyeluruh.",
        "Saya menyalahkan diri sendiri ketika strategi yang saya pilih tidak berhasil.",
        "Saya dapat mengevaluasi hasil dan menyesuaikan strategi bila diperlukan.",
        "Saya merasa sulit belajar dari penyelesaian masalah yang pernah saya alami."
      ]
    },
    {
      id: "KOG-MT-09",
      shortName: "Kesadaran Metakognitif",
      title: "KOG-MT-09 — Eksplorasi Kesadaran Metakognitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan dalam menyadari, memantau, dan mengevaluasi proses berpikir sendiri.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "MT-D1 — Menyadari Proses Berpikir", items: [1, 2, 3, 4, 5] },
        { name: "MT-D2 — Memantau Pemahaman", items: [6, 7, 8, 9, 10] },
        { name: "MT-D3 — Mengevaluasi Strategi", items: [11, 12, 13, 14, 15] },
        { name: "MT-D4 — Mengatur Proses Belajar dan Berpikir", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya sulit menyadari alasan mengapa saya sampai pada suatu kesimpulan.",
        "Saya jarang memperhatikan perubahan cara berpikir saya ketika situasi berubah.",
        "Saya kesulitan membedakan apa yang benar-benar saya ketahui dan apa yang hanya saya duga.",
        "Saya dapat mengenali ketika pemahaman saya masih belum lengkap.",
        "Saya tidak menyadari ketika asumsi awal mulai memengaruhi penilaian saya.",
        "Saya sering merasa sudah memahami sesuatu padahal belum dapat menjelaskannya.",
        "Saya sulit mengetahui bagian mana dari suatu penjelasan yang belum saya pahami.",
        "Saya jarang memeriksa kembali apakah pemahaman saya sesuai dengan informasi yang diterima.",
        "Saya dapat memeriksa pemahaman dengan menjelaskan kembali menggunakan kata-kata sendiri.",
        "Saya kesulitan mengenali kapan saya perlu mencari informasi tambahan.",
        "Saya terus menggunakan strategi berpikir yang tidak efektif tanpa mengevaluasinya.",
        "Saya sulit menjelaskan mengapa suatu strategi membantu atau tidak membantu.",
        "Saya tidak terbiasa menilai kembali proses yang saya gunakan setelah menyelesaikan tugas.",
        "Saya dapat mengenali strategi yang perlu saya ubah ketika hasil tidak sesuai tujuan.",
        "Saya kesulitan mengambil pelajaran dari kesalahan penalaran yang pernah saya buat.",
        "Saya jarang merencanakan bagaimana akan memahami persoalan yang kompleks.",
        "Saya sulit menentukan kapan perlu berhenti, memeriksa, atau mengulang proses berpikir.",
        "Saya tidak memperhatikan apakah kondisi lelah atau emosi memengaruhi penilaian saya.",
        "Saya mampu menyesuaikan cara belajar atau berpikir berdasarkan hasil evaluasi diri.",
        "Saya kesulitan menjelaskan apa yang membantu saya memahami suatu persoalan."
      ]
    },
    {
      id: "KOG-BK-10",
      shortName: "Pengenalan Bias Kognitif",
      title: "KOG-BK-10 — Eksplorasi Pengenalan Bias Kognitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kecenderungan yang dilaporkan untuk menilai informasi secara bias atau sulit mengenali bias sendiri.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "BK-D1 — Bias Konfirmasi", items: [1, 2, 3, 4, 5] },
        { name: "BK-D2 — Bias Perhatian dan Ingatan", items: [6, 7, 8, 9, 10] },
        { name: "BK-D3 — Atribusi dan Penilaian", items: [11, 12, 13, 14, 15] },
        { name: "BK-D4 — Kesadaran dan Koreksi Bias", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya lebih memperhatikan informasi yang mendukung pendapat yang sudah saya miliki.",
        "Saya cenderung mencari alasan untuk membenarkan pilihan yang telah saya buat.",
        "Saya mudah menganggap informasi yang sesuai keyakinan saya sebagai lebih dapat dipercaya.",
        "Saya sengaja mencari informasi yang dapat menunjukkan bahwa pendapat saya mungkin keliru.",
        "Saya kurang tertarik membaca penjelasan yang berbeda dari pandangan saya.",
        "Saya lebih mudah mengingat kejadian yang mendukung dugaan awal daripada kejadian yang membantahnya.",
        "Satu pengalaman buruk dapat membuat saya menilai seluruh situasi sebagai buruk.",
        "Saya memberi bobot berlebihan pada informasi yang baru saja saya lihat atau dengar.",
        "Saya berusaha membandingkan informasi yang menonjol dengan bukti lain yang tersedia.",
        "Saya sulit memperkirakan kemungkinan tanpa terlalu dipengaruhi contoh yang mudah diingat.",
        "Saya cepat menyimpulkan sifat seseorang dari satu perilaku yang terlihat.",
        "Saya menilai tindakan orang lain tanpa cukup mempertimbangkan keadaan yang mereka hadapi.",
        "Saya menganggap keberhasilan terutama berasal dari kemampuan sendiri dan kegagalan terutama dari keadaan luar.",
        "Saya mempertimbangkan situasi dan faktor pribadi sebelum menilai perilaku seseorang.",
        "Saya sulit membedakan kebetulan dari hubungan yang benar-benar bermakna.",
        "Saya jarang memeriksa apakah harapan pribadi memengaruhi penilaian saya.",
        "Saya tetap mempertahankan penilaian meskipun ada informasi yang berlawanan.",
        "Saya kesulitan menyadari ketika emosi sedang memengaruhi cara saya menafsirkan fakta.",
        "Saya dapat mengakui bahwa penilaian awal saya dipengaruhi informasi yang tidak lengkap.",
        "Saya sering menganggap penilaian saya netral tanpa memeriksa kemungkinan adanya bias."
      ]
    },
    {
      id: "KOG-PA-11",
      shortName: "Identifikasi Pikiran Otomatis",
      title: "KOG-PA-11 — Eksplorasi Identifikasi Pikiran Otomatis",
      highMeaning: "Skor lebih tinggi menunjukkan pikiran spontan yang mengganggu atau bernada negatif lebih sering muncul dalam pengalaman yang dilaporkan; skor bukan ukuran diagnosis.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PA-D1 — Pikiran Spontan tentang Diri", items: [1, 2, 3, 4, 5] },
        { name: "PA-D2 — Tafsiran terhadap Situasi Sosial", items: [6, 7, 8, 9, 10] },
        { name: "PA-D3 — Antisipasi Ancaman dan Kegagalan", items: [11, 12, 13, 14, 15] },
        { name: "PA-D4 — Mengenali dan Mengambil Jarak", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Ketika melakukan kesalahan, pikiran pertama saya adalah bahwa saya tidak cukup baik.",
        "Saya spontan menganggap bahwa orang lain sedang menilai kekurangan saya.",
        "Saya langsung berpikir bahwa satu kegagalan akan merusak seluruh rencana.",
        "Saya dapat mengenali pikiran spontan tanpa langsung menganggapnya sebagai fakta.",
        "Saya sering berpikir bahwa saya seharusnya mampu melakukan semuanya dengan sempurna.",
        "Ketika seseorang tidak segera membalas, saya langsung berpikir bahwa saya telah melakukan kesalahan.",
        "Saya spontan menafsirkan kritik sebagai tanda bahwa diri saya tidak dihargai.",
        "Saya langsung menganggap perbedaan pendapat sebagai tanda hubungan akan memburuk.",
        "Saya dapat mempertimbangkan lebih dari satu penjelasan atas perilaku orang lain.",
        "Saya sering berasumsi bahwa orang lain mengetahui hal buruk yang saya pikirkan tentang diri sendiri.",
        "Sebelum menghadapi situasi sulit, saya langsung membayangkan hasil terburuk.",
        "Saya menganggap kemungkinan gagal sebagai sesuatu yang hampir pasti terjadi.",
        "Saya sering membayangkan bahwa saya tidak akan mampu menghadapi masalah yang muncul.",
        "Saya dapat mempersiapkan diri menghadapi risiko tanpa menganggap hasil buruk pasti terjadi.",
        "Pikiran tentang kemungkinan buruk membuat saya sulit memulai kegiatan.",
        "Saya sulit menyadari kalimat atau gambaran yang muncul spontan dalam pikiran.",
        "Saya mengulang pikiran negatif meskipun belum memeriksa kebenarannya.",
        "Saya kesulitan membedakan pikiran spontan dari fakta yang dapat diamati.",
        "Saya dapat menuliskan pikiran spontan agar lebih mudah meninjaunya.",
        "Pikiran spontan yang mengganggu sering memengaruhi tindakan sebelum saya sempat memeriksanya."
      ]
    },
    {
      id: "KOG-DK-12",
      shortName: "Distorsi Kognitif",
      title: "KOG-DK-12 — Eksplorasi Distorsi Kognitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih seringnya pola penafsiran kaku atau tidak seimbang yang dilaporkan; hasil tidak menetapkan gangguan psikologis.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "DK-D1 — Pemikiran Dikotomis dan Generalisasi", items: [1, 2, 3, 4, 5] },
        { name: "DK-D2 — Pembesaran dan Pengecilan", items: [6, 7, 8, 9, 10] },
        { name: "DK-D3 — Membaca Pikiran dan Memprediksi", items: [11, 12, 13, 14, 15] },
        { name: "DK-D4 — Menyalahkan dan Tuntutan Kaku", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya menilai hasil sebagai berhasil sepenuhnya atau gagal sepenuhnya.",
        "Saya menganggap satu kejadian buruk sebagai bukti bahwa hal buruk akan selalu terjadi.",
        "Saya sulit melihat sisi yang sudah berjalan baik ketika ada satu kekurangan.",
        "Saya dapat melihat hasil sebagai memiliki berbagai tingkat, bukan hanya berhasil atau gagal.",
        "Saya menganggap satu kesalahan menggambarkan keseluruhan kemampuan saya.",
        "Saya membayangkan dampak masalah jauh lebih buruk daripada informasi yang tersedia.",
        "Saya mengabaikan keberhasilan kecil karena merasa hal itu tidak berarti.",
        "Saya memperbesar kesalahan sendiri dan mengecilkan usaha yang sudah dilakukan.",
        "Saya dapat menilai tingkat kesulitan berdasarkan bukti dan dampak yang nyata.",
        "Saya menganggap pengalaman tidak menyenangkan sebagai sesuatu yang tidak tertahankan.",
        "Saya merasa tahu apa yang dipikirkan orang lain tanpa bertanya atau memeriksa.",
        "Saya menganggap hasil tertentu pasti terjadi meskipun belum ada cukup bukti.",
        "Saya menafsirkan ekspresi atau pesan singkat sebagai tanda penolakan tanpa memeriksa konteksnya.",
        "Saya dapat membedakan apa yang saya ketahui dari apa yang hanya saya perkirakan.",
        "Saya sering menganggap kekhawatiran saya sebagai bukti bahwa bahaya akan terjadi.",
        "Saya menyalahkan diri sendiri atas kejadian yang juga dipengaruhi banyak faktor lain.",
        "Saya merasa orang lain wajib selalu bertindak sesuai harapan saya.",
        "Saya menggunakan aturan kaku seperti harus atau tidak boleh ketika menilai diri sendiri.",
        "Saya dapat mempertimbangkan tanggung jawab secara proporsional terhadap keadaan.",
        "Saya sulit menerima bahwa situasi dapat memiliki penjelasan yang lebih berimbang."
      ]
    },
    {
      id: "KOG-RK-13",
      shortName: "Regulasi Kognitif",
      title: "KOG-RK-13 — Eksplorasi Regulasi Kognitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan yang dirasakan dalam mengarahkan, menata, dan menyesuaikan proses berpikir saat menghadapi tekanan.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "RK-D1 — Mengarahkan Fokus Berpikir", items: [1, 2, 3, 4, 5] },
        { name: "RK-D2 — Menilai Ulang Informasi", items: [6, 7, 8, 9, 10] },
        { name: "RK-D3 — Mengelola Beban Pikiran", items: [11, 12, 13, 14, 15] },
        { name: "RK-D4 — Memilih Strategi Kognitif", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya sulit mengarahkan pikiran kembali pada hal yang sedang perlu diselesaikan.",
        "Saya terus memikirkan hal yang sama meskipun tidak menghasilkan langkah baru.",
        "Saya kesulitan mengatur urutan persoalan yang perlu dipikirkan terlebih dahulu.",
        "Saya dapat memilih satu hal untuk dipikirkan dan menunda hal lain yang belum mendesak.",
        "Pikiran yang saling bertumpuk membuat saya sulit menentukan tindakan.",
        "Saya sulit meninjau ulang tafsiran awal ketika muncul informasi baru.",
        "Saya terus menggunakan penilaian negatif meskipun ada bukti yang lebih seimbang.",
        "Saya kesulitan menemukan cara pandang lain ketika sedang kecewa atau takut.",
        "Saya dapat mengubah penilaian ketika bukti atau konteks berubah.",
        "Saya merasa pikiran menjadi semakin tidak teratur ketika menghadapi tekanan.",
        "Saya sulit memberi jeda mental ketika pikiran terasa penuh.",
        "Saya kesulitan memilah masalah yang dapat ditangani sekarang dan yang perlu menunggu.",
        "Saya membiarkan kekhawatiran mengganggu kemampuan berpikir tentang kegiatan lain.",
        "Saya dapat menggunakan catatan, jeda, atau langkah kecil untuk menata pikiran.",
        "Saya sulit kembali berpikir jernih setelah mengalami perbedaan pendapat.",
        "Saya tidak tahu strategi apa yang dapat membantu ketika pikiran terasa buntu.",
        "Saya sulit mengganti strategi ketika cara berpikir yang digunakan tidak membantu.",
        "Saya terus memaksa diri berpikir meskipun sudah sangat lelah.",
        "Saya dapat memilih strategi berpikir yang sesuai dengan situasi dan kebutuhan.",
        "Saya merasa sulit menjaga arah berpikir ketika menghadapi beberapa tuntutan sekaligus."
      ]
    },
    {
      id: "KOG-PK-14",
      shortName: "Pengambilan Keputusan",
      title: "KOG-PK-14 — Eksplorasi Pengambilan Keputusan",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak kesulitan yang dirasakan dalam membandingkan pilihan dan mengambil keputusan secara terarah.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PK-D1 — Mengidentifikasi Pilihan", items: [1, 2, 3, 4, 5] },
        { name: "PK-D2 — Menimbang Konsekuensi", items: [6, 7, 8, 9, 10] },
        { name: "PK-D3 — Menghadapi Ketidakpastian", items: [11, 12, 13, 14, 15] },
        { name: "PK-D4 — Menetapkan dan Meninjau Keputusan", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya kesulitan menentukan pilihan mana saja yang sebenarnya tersedia.",
        "Saya sering menunggu orang lain menentukan pilihan untuk saya.",
        "Saya bingung menetapkan hal yang paling penting ketika beberapa kebutuhan bersaing.",
        "Saya dapat menentukan kriteria yang penting sebelum memilih.",
        "Saya terus menambah pilihan sampai semakin sulit mengambil keputusan.",
        "Saya sulit memperkirakan konsekuensi dari setiap pilihan.",
        "Saya terlalu berfokus pada risiko kecil dan mengabaikan manfaat yang mungkin diperoleh.",
        "Saya mengambil keputusan berdasarkan tekanan sesaat tanpa menimbang dampak jangka panjang.",
        "Saya dapat membandingkan manfaat, risiko, dan kebutuhan sebelum memilih.",
        "Saya kesulitan membedakan konsekuensi yang mungkin terjadi dan yang hanya saya takutkan.",
        "Saya menunda keputusan karena ingin memperoleh kepastian yang tidak mungkin sepenuhnya tersedia.",
        "Saya sulit memilih ketika setiap alternatif memiliki kelebihan dan kekurangan.",
        "Saya meminta pendapat berulang kali karena tidak yakin pada proses pertimbangan sendiri.",
        "Saya dapat mengambil keputusan yang cukup baik meskipun informasi belum sempurna.",
        "Saya merasa satu keputusan yang keliru akan menentukan seluruh masa depan saya.",
        "Saya sulit berkomitmen pada keputusan setelah pilihan dibuat.",
        "Saya terus meragukan keputusan meskipun alasan awalnya masih relevan.",
        "Saya sulit mengubah keputusan ketika bukti baru menunjukkan pilihan lain lebih sesuai.",
        "Saya dapat meninjau keputusan berdasarkan hasil tanpa langsung menyalahkan diri sendiri.",
        "Saya merasa proses pengambilan keputusan menghabiskan energi karena terlalu banyak pertimbangan."
      ]
    },
    {
      id: "KOG-PR-15",
      shortName: "Pola Berpikir Repetitif",
      title: "KOG-PR-15 — Eksplorasi Pola Berpikir Repetitif",
      highMeaning: "Skor lebih tinggi menunjukkan lebih seringnya pikiran berulang yang sulit dihentikan atau tidak menghasilkan penyelesaian yang dilaporkan; bukan diagnosis rumination atau kondisi lain.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PR-D1 — Pengulangan Pikiran tentang Masa Lalu", items: [1, 2, 3, 4, 5] },
        { name: "PR-D2 — Kekhawatiran tentang Masa Depan", items: [6, 7, 8, 9, 10] },
        { name: "PR-D3 — Kesulitan Melepaskan Pikiran", items: [11, 12, 13, 14, 15] },
        { name: "PR-D4 — Dampak terhadap Fungsi Sehari-hari", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya berulang kali memikirkan kesalahan lama meskipun tidak ada hal baru yang dapat dilakukan.",
        "Saya terus mengulang percakapan yang sudah berlalu dalam pikiran saya.",
        "Saya menyalahkan diri sendiri berulang kali atas kejadian yang telah lewat.",
        "Saya dapat mengambil pelajaran dari pengalaman lalu tanpa harus terus mengulangnya.",
        "Saya sulit berhenti memikirkan bagaimana seharusnya saya bertindak pada masa lalu.",
        "Saya berulang kali membayangkan berbagai kemungkinan buruk yang mungkin terjadi.",
        "Saya memikirkan masalah yang belum terjadi seolah-olah harus diselesaikan sekarang.",
        "Saya sulit berhenti membuat skenario tentang hal yang belum pasti.",
        "Saya dapat menetapkan waktu untuk memikirkan rencana tanpa terus mengkhawatirkannya.",
        "Kekhawatiran yang berulang membuat saya sulit menikmati kegiatan saat ini.",
        "Pikiran yang sama kembali muncul meskipun saya sudah mencoba mengalihkannya.",
        "Saya merasa harus menemukan jawaban sempurna sebelum dapat berhenti memikirkan persoalan.",
        "Saya sulit melepaskan pertanyaan yang belum memiliki jawaban pasti.",
        "Saya dapat menyadari pikiran berulang dan memilih untuk kembali pada aktivitas saat ini.",
        "Saya terus menganalisis alasan suatu kejadian tanpa memperoleh pemahaman baru.",
        "Pikiran berulang mengganggu konsentrasi saya dalam menyelesaikan tugas.",
        "Saya sulit beristirahat karena pikiran terus kembali pada persoalan yang sama.",
        "Saya menunda kegiatan karena masih terjebak memikirkan kemungkinan atau kejadian tertentu.",
        "Saya dapat mengalihkan perhatian setelah menentukan apakah suatu persoalan memerlukan tindakan.",
        "Pikiran berulang membuat saya merasa semakin lelah tanpa membantu menemukan penyelesaian."
      ]
    }
  ];

  function buildInstrument(spec) {
    var reverse = new Set(spec.reverseItems);
    var allDimensionItems = spec.dimensions.reduce(function (all, dimension) {
      return all.concat(dimension.items);
    }, []);
    if (spec.items.length !== 20 || allDimensionItems.length !== 20 ||
        new Set(allDimensionItems).size !== 20 ||
        allDimensionItems.some(function (number) { return number < 1 || number > 20; })) {
      throw new Error("Struktur 20 butir dan 4 dimensi tidak valid pada " + spec.id + ".");
    }
    if (spec.dimensions.length !== 4 || spec.dimensions.some(function (dimension) { return dimension.items.length !== 5; })) {
      throw new Error("Setiap instrumen Sesi 16 harus memiliki empat dimensi dengan lima butir pada " + spec.id + ".");
    }
    if (spec.reverseItems.length !== 4 || spec.reverseItems.some(function (number) { return number < 1 || number > 20; })) {
      throw new Error("Kunci pembalikan skor tidak valid pada " + spec.id + ".");
    }

    return {
      id: spec.id,
      shortName: spec.shortName,
      title: spec.title,
      version: "0.1-draft",
      exploratory: true,
      assessmentType: "self-report",
      standardized: false,
      diagnosticUse: false,
      clientInstruction: instruction,
      scale: responseScale.map(function (option) { return { value: option.value, label: option.label }; }),
      items: spec.items.slice(),
      dimensions: spec.dimensions.map(function (dimension) {
        return { name: dimension.name, itemNumbers: dimension.items.slice() };
      }),
      reverseItems: spec.reverseItems.slice(),
      score: function (answers) {
        var validation = window.InstrumentScoring.validateAnswers(spec.id, answers);
        if (!validation.ok) {
          return {
            total: null,
            domains: [],
            display: "Belum dapat dihitung — " + validation.message,
            level: "Belum dapat diinterpretasikan",
            severity: "incomplete",
            scoringStatus: "incomplete",
            validation: validation
          };
        }
        var scoredAnswers = answers.map(function (value, index) {
          return reverse.has(index + 1) ? 6 - value : value;
        });
        var total = scoredAnswers.reduce(function (sum, value) { return sum + value; }, 0);
        var domains = spec.dimensions.map(function (dimension) {
          var values = dimension.items.map(function (number) { return scoredAnswers[number - 1]; });
          var sum = values.reduce(function (current, value) { return current + value; }, 0);
          return {
            name: dimension.name,
            total: sum,
            range: "5–25",
            mean: Number((sum / values.length).toFixed(2)),
            itemCount: values.length
          };
        });
        return {
          total: total,
          totalRange: "20–100",
          mean: Number((total / 20).toFixed(2)),
          domains: domains,
          reverseScoredItems: spec.reverseItems.slice(),
          display: "Total " + total + "/100 · Rerata " + (total / 20).toFixed(2) +
            "/5 · " + domains.map(function (domain) {
              return domain.name + ": " + domain.total + "/25";
            }).join(" | "),
          level: "Skor deskriptif laporan diri untuk bahan diskusi konseling; tidak tersedia norma, ambang klinis, atau kategori diagnosis.",
          severity: "descriptive",
          scoringStatus: "scored",
          interpretationNote: "Instrumen orisinal eksploratif ini belum divalidasi secara psikometrik dan mengukur pengalaman yang dilaporkan sendiri, bukan performa kognitif objektif. " + spec.highMeaning + " Butir positif yang tercantum dalam kunci dibalik dihitung dengan rumus 6 − jawaban. Jangan gunakan skor untuk diagnosis, penetapan kemampuan intelektual/neurokognitif, atau satu-satunya dasar keputusan klinis. Tinjau jawaban per butir bersama wawancara, konteks, fungsi sehari-hari, dan perspektif klien.",
          validation: validation
        };
      }
    };
  }

  specifications.forEach(function (spec) {
    if (Object.prototype.hasOwnProperty.call(INSTRUMENTS, spec.id)) {
      throw new Error("ID instrumen Sesi 16 sudah digunakan: " + spec.id);
    }
    INSTRUMENTS[spec.id] = buildInstrument(spec);
  });

  if (specifications.length !== 15) {
    throw new Error("Sesi 16 harus memuat tepat 15 instrumen Psikologi Kognitif.");
  }
  window.PsychologyCognitiveCatalog = Object.freeze({
    version: "0.1-draft",
    sessionKey: "sesi16",
    instrumentIds: specifications.map(function (spec) { return spec.id; }),
    itemCount: specifications.reduce(function (sum, spec) { return sum + spec.items.length; }, 0),
    dimensionCount: specifications.reduce(function (sum, spec) { return sum + spec.dimensions.length; }, 0),
    assessmentType: "self-report",
    standardized: false,
    diagnosticUse: false
  });
})();
