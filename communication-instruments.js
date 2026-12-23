/* Original exploratory Psychology of Communication item bank.
 * Session 14 only. These items are not standardized or psychometrically validated.
 * Use as structured self-report material to guide a counselor-led discussion only.
 */
(function registerPsychologyCommunicationInstruments() {
  "use strict";
  if (typeof INSTRUMENTS === "undefined") {
    throw new Error("Bank instrumen utama harus dimuat sebelum Sesi 14.");
  }
  if (typeof window === "undefined" || !window.InstrumentScoring) {
    throw new Error("Mesin validasi skoring harus dimuat sebelum bank Sesi 14.");
  }

  var responseScale = [
    { value: 1, label: "Tidak Menggambarkan Saya Sama Sekali" },
    { value: 2, label: "Sedikit Menggambarkan Saya" },
    { value: 3, label: "Cukup Menggambarkan Saya" },
    { value: 4, label: "Sangat Menggambarkan Saya" },
    { value: 5, label: "Sepenuhnya Menggambarkan Saya" }
  ];
  var instruction = "Pikirkan pengalaman komunikasi Anda selama 30 hari terakhir, baik secara langsung maupun melalui media digital. Pilih jawaban yang paling menggambarkan pengalaman Anda. Tidak ada jawaban benar atau salah. Anda boleh membicarakan pertanyaan yang terasa tidak nyaman dengan konselor. Formulir ini merupakan bahan eksplorasi konseling yang disusun khusus untuk aplikasi, belum divalidasi secara psikometrik, bukan instrumen baku, dan tidak digunakan untuk menetapkan diagnosis atau kategori klinis.";

  var specifications = [
    {
      id: "PK-KKI-01",
      shortName: "Kompetensi Komunikasi Interpersonal",
      title: "PK-KKI-01 — Kompetensi Komunikasi Interpersonal",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak perilaku komunikasi interpersonal yang dirasakan membantu.",
      reverseItems: [4, 8, 14, 19],
      dimensions: [
        { name: "KKI-D1 — Kejelasan Penyampaian Pesan", items: [1, 2, 3, 4, 5] },
        { name: "KKI-D2 — Mendengarkan Aktif", items: [6, 7, 8, 9, 10] },
        { name: "KKI-D3 — Konfirmasi dan Umpan Balik", items: [11, 12, 13, 14, 15] },
        { name: "KKI-D4 — Adaptasi Komunikasi", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya dapat menjelaskan maksud saya dengan kalimat yang mudah dipahami.",
        "Saya menyampaikan informasi utama tanpa mencampuradukkan banyak hal yang tidak berkaitan.",
        "Saya memilih kata-kata yang sesuai dengan situasi dan orang yang sedang berbicara dengan saya.",
        "Saya sering kesulitan menyusun kata-kata ketika ingin menjelaskan sesuatu.",
        "Saya dapat menyampaikan kebutuhan saya secara spesifik, bukan hanya memberi isyarat.",
        "Saya memberi perhatian penuh ketika orang lain sedang berbicara kepada saya.",
        "Saya berusaha memahami maksud pembicaraan sebelum menyampaikan tanggapan.",
        "Saya mudah memotong pembicaraan karena ingin segera menyampaikan pendapat saya.",
        "Saya mengajukan pertanyaan ketika ada bagian pembicaraan yang belum saya pahami.",
        "Saya dapat mengingat pokok informasi yang disampaikan orang lain dalam percakapan.",
        "Saya memberi tanggapan yang berkaitan dengan hal yang sedang dibicarakan.",
        "Saya memastikan lawan bicara memahami maksud saya dengan meminta tanggapan atau klarifikasi.",
        "Saya dapat menyampaikan kembali inti pesan orang lain untuk memeriksa pemahaman saya.",
        "Saya jarang memeriksa apakah pemahaman saya terhadap pesan orang lain sudah tepat.",
        "Saya memberi umpan balik dengan menjelaskan bagian yang saya setujui atau belum pahami.",
        "Saya menyesuaikan cara menjelaskan ketika melihat lawan bicara belum memahami pesan saya.",
        "Saya dapat mengubah pilihan kata tanpa mengubah maksud utama yang ingin saya sampaikan.",
        "Saya mempertimbangkan situasi dan kebutuhan lawan bicara ketika memilih cara berkomunikasi.",
        "Saya tetap menggunakan cara bicara yang sama meskipun lawan bicara tampak tidak memahami saya.",
        "Saya dapat menjaga kejelasan komunikasi ketika terjadi perbedaan pendapat."
      ]
    },
    {
      id: "PK-KK-02",
      shortName: "Kecemasan Komunikasi",
      title: "PK-KK-02 — Kecemasan Komunikasi",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak pengalaman kecemasan dalam situasi komunikasi; skor bukan ukuran diagnosis.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "KK-D1 — Kecemasan Antisipatoris", items: [1, 2, 4, 5, 6] },
        { name: "KK-D2 — Kecemasan Interpersonal", items: [3, 7, 8, 9, 10] },
        { name: "KK-D3 — Kecemasan Kelompok dan Publik", items: [11, 12, 13, 14, 15] },
        { name: "KK-D4 — Respons dan Penghindaran Komunikasi", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Sebelum memulai percakapan penting, saya membayangkan kemungkinan melakukan kesalahan.",
        "Saya memikirkan terlalu lama apa yang sebaiknya saya katakan sebelum berbicara dengan seseorang.",
        "Saya merasa cemas ketika harus menjawab pertanyaan secara langsung dalam percakapan.",
        "Saya biasanya dapat mempersiapkan diri tanpa merasa terlalu khawatir sebelum percakapan.",
        "Saya merasa tegang ketika mengetahui bahwa saya perlu menyampaikan sesuatu yang penting.",
        "Saya khawatir orang lain akan menilai cara saya berbicara ketika percakapan berlangsung.",
        "Saya sulit berbicara dengan lancar ketika berhadapan dengan orang yang belum saya kenal.",
        "Saya merasa gugup ketika perhatian lawan bicara tertuju kepada saya.",
        "Saya dapat berbicara dengan cukup tenang ketika berinteraksi dengan orang lain.",
        "Saya khawatir tanggapan saya akan dianggap tidak tepat atau memalukan.",
        "Saya merasa cemas ketika harus berbicara di hadapan beberapa orang.",
        "Saya takut kehilangan kata-kata ketika mendapat giliran berbicara dalam kelompok.",
        "Saya merasa tertekan ketika diminta menyampaikan pendapat di forum atau pertemuan.",
        "Saya dapat menyampaikan pendapat dalam kelompok tanpa kekhawatiran yang berlebihan.",
        "Saya merasa sangat gugup ketika harus berbicara di depan orang yang memiliki kewenangan.",
        "Ketika gugup, tubuh saya menunjukkan reaksi seperti jantung berdebar, berkeringat, atau gemetar.",
        "Kecemasan membuat saya menunda atau menghindari percakapan yang sebenarnya perlu dilakukan.",
        "Saya terkadang memilih diam karena takut tanggapan orang lain terhadap ucapan saya.",
        "Saya dapat tetap terlibat dalam percakapan meskipun merasa sedikit gugup.",
        "Setelah percakapan yang membuat saya gugup, saya membutuhkan waktu lama untuk merasa tenang kembali."
      ]
    },
    {
      id: "PK-KD-03",
      shortName: "Keterbukaan Diri dalam Komunikasi",
      title: "PK-KD-03 — Keterbukaan Diri dalam Komunikasi",
      highMeaning: "Skor lebih tinggi menunjukkan kemampuan yang lebih adaptif untuk mengungkapkan pengalaman sekaligus mengelola batas privasi; lebih banyak membuka diri tidak otomatis lebih sehat.",
      reverseItems: [3, 5, 9, 14, 20],
      dimensions: [
        { name: "KD-D1 — Pengungkapan Emosi", items: [1, 2, 3, 4, 5] },
        { name: "KD-D2 — Pengungkapan Pengalaman", items: [6, 7, 8, 9, 10] },
        { name: "KD-D3 — Kepercayaan Interpersonal", items: [11, 12, 13, 14, 15] },
        { name: "KD-D4 — Pengelolaan Batas Pribadi", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya dapat menjelaskan perasaan saya kepada orang yang saya percaya.",
        "Saya dapat menyebutkan hal yang membuat saya merasa nyaman atau tidak nyaman dalam hubungan.",
        "Saya menyembunyikan perasaan penting karena menganggap orang lain pasti tidak akan memahaminya.",
        "Saya dapat meminta dukungan dengan menjelaskan apa yang sedang saya rasakan.",
        "Saya merasa harus tampak baik-baik saja meskipun sebenarnya ingin membicarakan kesulitan saya.",
        "Saya bersedia menceritakan pengalaman hidup yang bermakna ketika pengalaman itu membantu orang yang saya percaya memahami pandangan saya.",
        "Saya dapat memilih pengalaman pribadi yang relevan untuk dibagikan dalam suatu percakapan.",
        "Saya menjelaskan pengalaman pribadi dengan tingkat detail yang sesuai dengan kedekatan hubungan.",
        "Saya menceritakan hal pribadi meskipun belum merasa aman atau siap untuk membagikannya.",
        "Saya dapat menjelaskan bagaimana suatu pengalaman memengaruhi cara saya memandang diri sendiri atau orang lain.",
        "Saya mempertimbangkan apakah seseorang dapat menjaga informasi pribadi sebelum saya membagikannya.",
        "Saya lebih mudah terbuka ketika lawan bicara menunjukkan sikap menghargai dan tidak menghakimi.",
        "Saya dapat membangun keterbukaan secara bertahap seiring berkembangnya rasa percaya.",
        "Saya sulit mempercayai orang lain meskipun mereka telah menunjukkan sikap yang konsisten dan menghargai saya.",
        "Saya dapat menyampaikan bahwa saya membutuhkan dukungan tanpa harus menceritakan seluruh detail pribadi.",
        "Saya dapat menolak pertanyaan pribadi yang belum ingin saya jawab dengan cara yang tetap menghargai lawan bicara.",
        "Saya dapat membedakan informasi pribadi yang aman untuk dibagikan dan informasi yang ingin saya simpan.",
        "Saya dapat menyampaikan kepada orang lain ketika ada informasi pribadi yang belum siap saya bagikan.",
        "Saya mempertimbangkan tujuan dan keamanan sebelum menceritakan informasi sensitif tentang diri saya.",
        "Saya merasa bersalah atau terpaksa ketika memilih untuk menjaga sebagian informasi pribadi tetap menjadi privasi."
      ]
    },
    {
      id: "PK-AK-04",
      shortName: "Asertivitas dalam Komunikasi",
      title: "PK-AK-04 — Asertivitas dalam Komunikasi",
      highMeaning: "Skor lebih tinggi menunjukkan kecenderungan lebih besar menyampaikan kebutuhan dan batas secara jelas serta menghargai hak orang lain.",
      reverseItems: [3, 5, 8, 10, 14],
      dimensions: [
        { name: "AK-D1 — Ekspresi Pendapat dan Kebutuhan", items: [1, 2, 3, 4, 5] },
        { name: "AK-D2 — Penetapan Batas dan Penolakan", items: [6, 7, 8, 9, 10] },
        { name: "AK-D3 — Pengelolaan Ketidaksetujuan", items: [11, 12, 13, 14, 15] },
        { name: "AK-D4 — Negosiasi dan Penghargaan Hak", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya menyampaikan pendapat pribadi meskipun berbeda dari pendapat orang lain.",
        "Saya dapat menjelaskan kebutuhan saya tanpa merendahkan kebutuhan orang lain.",
        "Saya menyetujui sesuatu meskipun sebenarnya tidak menginginkannya karena takut mengecewakan orang lain.",
        "Saya dapat meminta penjelasan ketika suatu keputusan memengaruhi diri saya.",
        "Saya kesulitan mengungkapkan bahwa suatu perlakuan membuat saya tidak nyaman.",
        "Saya dapat menolak permintaan yang tidak sesuai dengan kemampuan atau batas pribadi saya.",
        "Saya menjelaskan alasan penolakan tanpa harus meminta maaf secara berlebihan.",
        "Saya membiarkan orang lain menentukan sesuatu untuk saya meskipun saya memiliki pilihan yang berbeda.",
        "Saya meminta waktu untuk mempertimbangkan sesuatu sebelum memberikan jawaban atas permintaan orang lain.",
        "Saya merasa tidak berhak menolak permintaan seseorang yang lebih berkuasa atau lebih senior.",
        "Saya menyampaikan ketidaksetujuan secara langsung dengan bahasa yang tetap menghargai orang lain.",
        "Saya membahas perbedaan pendapat dengan berfokus pada masalah, bukan menyerang pribadi.",
        "Saya dapat menyampaikan keberatan tanpa menggunakan ancaman atau penghinaan.",
        "Saya memilih diam ketika terjadi ketidaksetujuan karena khawatir suasana menjadi tidak nyaman.",
        "Saya dapat tetap menyampaikan pendirian meskipun lawan bicara menunjukkan ketidaksenangan.",
        "Saya mencari kesepakatan yang mempertimbangkan kebutuhan semua pihak yang terlibat.",
        "Saya dapat mengusulkan pilihan lain ketika permintaan awal tidak dapat saya penuhi.",
        "Saya menghargai hak orang lain untuk menolak atau memiliki pendapat yang berbeda.",
        "Saya dapat menjelaskan batas pribadi sekaligus mendengarkan batas yang disampaikan orang lain.",
        "Saya berusaha mencapai kesepakatan tanpa mengorbankan keselamatan atau martabat salah satu pihak."
      ]
    },
    {
      id: "PK-HKI-05",
      shortName: "Hambatan Komunikasi Interpersonal",
      title: "PK-HKI-05 — Hambatan Komunikasi Interpersonal",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak hambatan komunikasi yang dirasakan; skor domain perlu ditinjau bersama konteks situasi.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "HKI-D1 — Hambatan Emosional", items: [1, 2, 3, 4, 5] },
        { name: "HKI-D2 — Hambatan Kognitif dan Persepsi", items: [6, 8, 9, 10, 15] },
        { name: "HKI-D3 — Hambatan Bahasa dan Makna", items: [7, 11, 12, 13, 14] },
        { name: "HKI-D4 — Hambatan Situasional dan Lingkungan", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Perasaan marah atau kecewa membuat saya sulit mendengarkan pesan orang lain dengan utuh.",
        "Saya sulit menyampaikan sesuatu ketika merasa takut akan reaksi lawan bicara.",
        "Rasa malu membuat saya menghindari pembicaraan tentang hal yang sebenarnya penting.",
        "Saya dapat mengelola emosi agar tetap memahami pesan yang disampaikan orang lain.",
        "Ketegangan dalam hubungan membuat saya sulit mengutarakan maksud secara jelas.",
        "Saya sering menafsirkan pesan orang lain sebagai kritik meskipun maksudnya belum jelas.",
        "Saya kesulitan mengikuti pembicaraan ketika penyampaiannya tidak runtut.",
        "Saya mudah membuat kesimpulan sebelum memperoleh informasi yang cukup.",
        "Saya dapat memeriksa kembali asumsi saya dengan bertanya kepada lawan bicara.",
        "Perbedaan sudut pandang sering membuat saya sulit memahami alasan orang lain.",
        "Saya kesulitan memahami pesan ketika kalimat yang digunakan terlalu panjang atau berbelit-belit.",
        "Saya sering salah menangkap maksud karena suatu kata memiliki arti berbeda bagi saya dan lawan bicara.",
        "Saya kesulitan menemukan kata yang tepat untuk menjelaskan pengalaman atau kebutuhan saya.",
        "Saya dapat merangkum inti pembicaraan untuk memastikan tidak terjadi kesalahpahaman.",
        "Istilah atau bahasa yang tidak saya kenal menghambat pemahaman saya dalam percakapan.",
        "Kebisingan atau gangguan sekitar membuat saya sulit mengikuti percakapan.",
        "Keterbatasan waktu membuat saya tidak sempat menjelaskan atau memahami pesan dengan baik.",
        "Perbedaan kebiasaan atau latar budaya menimbulkan kesalahpahaman dalam komunikasi saya.",
        "Saya dapat mencari cara atau tempat yang lebih sesuai ketika lingkungan menghambat percakapan.",
        "Saya sulit berkomunikasi ketika merasa tidak aman atau khawatir pembicaraan diketahui pihak yang tidak berkepentingan."
      ]
    },
    {
      id: "PK-PIR-06",
      shortName: "Pola Interaksi dan Relasi Sosial",
      title: "PK-PIR-06 — Pola Interaksi dan Relasi Sosial",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak perilaku interaksi dan pemeliharaan relasi yang dirasakan adaptif.",
      reverseItems: [4, 9, 14, 19],
      dimensions: [
        { name: "PIR-D1 — Timbal Balik Komunikasi", items: [1, 2, 3, 4, 5] },
        { name: "PIR-D2 — Kepekaan Interpersonal", items: [6, 7, 8, 9, 10] },
        { name: "PIR-D3 — Pemeliharaan Hubungan", items: [11, 12, 13, 14, 15] },
        { name: "PIR-D4 — Perbaikan Konflik", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya memberi ruang bagi orang lain untuk menyampaikan pendapat dalam percakapan.",
        "Saya berusaha menjaga keseimbangan antara berbicara dan mendengarkan.",
        "Saya menanggapi pesan orang lain dengan memperhatikan isi dan konteksnya.",
        "Saya mendominasi percakapan sehingga orang lain sulit menyampaikan pandangannya.",
        "Saya dapat mengajak pihak lain berbicara ketika percakapan terasa tidak seimbang.",
        "Saya memperhatikan perubahan ekspresi atau nada bicara yang mungkin menunjukkan perasaan lawan bicara.",
        "Saya berusaha memahami alasan di balik reaksi emosional orang lain.",
        "Saya menanyakan kebutuhan orang lain sebelum memberikan saran atau penilaian.",
        "Saya mengabaikan perasaan orang lain ketika pendapatnya berbeda dengan pendapat saya.",
        "Saya dapat menunjukkan empati tanpa harus selalu menyetujui pandangan lawan bicara.",
        "Saya menjaga informasi pribadi yang dipercayakan kepada saya.",
        "Saya berusaha memenuhi kesepakatan komunikasi yang telah dibuat bersama.",
        "Saya menyampaikan penghargaan ketika orang lain telah membantu atau mendukung saya.",
        "Saya menganggap upaya menjaga hubungan tidak penting setelah terjadi perbedaan pendapat.",
        "Saya berusaha bersikap konsisten antara perkataan dan tindakan.",
        "Saya bersedia membicarakan kembali persoalan setelah suasana lebih tenang.",
        "Saya menjelaskan bagian dari tindakan atau ucapan saya yang mungkin telah menyakiti orang lain.",
        "Saya mendengarkan penjelasan pihak lain sebelum menentukan langkah penyelesaian konflik.",
        "Saya menghindari pembicaraan tentang masalah sampai hubungan semakin renggang.",
        "Saya dapat menyepakati langkah perbaikan yang realistis setelah terjadi kesalahpahaman."
      ]
    },
    {
      id: "PK-KKD-07",
      shortName: "Kompetensi Komunikasi Digital",
      title: "PK-KKD-07 — Kompetensi Komunikasi Digital",
      highMeaning: "Skor lebih tinggi menunjukkan lebih banyak perilaku komunikasi digital yang dirasakan jelas, etis, aman, dan seimbang.",
      reverseItems: [4, 7, 8, 10, 18],
      dimensions: [
        { name: "KKD-D1 — Kejelasan Komunikasi Digital", items: [1, 2, 3, 4, 5] },
        { name: "KKD-D2 — Pengelolaan Emosi Digital", items: [6, 7, 8, 9, 10] },
        { name: "KKD-D3 — Etika dan Keamanan Komunikasi Digital", items: [11, 12, 13, 14, 15] },
        { name: "KKD-D4 — Batasan dan Keseimbangan Digital", items: [16, 17, 18, 19, 20] }
      ],
      items: [
        "Saya menulis pesan digital dengan tujuan yang jelas agar tidak mudah disalahpahami.",
        "Saya memilih media komunikasi digital yang sesuai dengan isi dan urgensi pesan.",
        "Saya memberikan konteks yang cukup ketika mengirim pesan singkat tentang hal penting.",
        "Saya sering mengirim pesan yang terlalu singkat sehingga maksud saya sulit dipahami.",
        "Saya memeriksa kembali isi pesan sebelum mengirimkannya ketika topiknya penting.",
        "Saya memberi jeda sebelum membalas pesan digital ketika sedang marah atau sangat kecewa.",
        "Saya langsung mengirim tanggapan saat emosi meskipun belum mempertimbangkan dampaknya.",
        "Saya terus memeriksa pesan masuk karena khawatir melewatkan respons orang lain.",
        "Sebelum menanggapi pesan digital ketika saya sedang emosional, saya memberi jeda agar tidak bereaksi impulsif.",
        "Saya sulit menghentikan percakapan digital meskipun situasinya sudah membuat saya tertekan.",
        "Saya meminta persetujuan sebelum membagikan foto, tangkapan layar, atau informasi pribadi orang lain.",
        "Saya menghindari meneruskan informasi yang belum saya periksa kebenarannya.",
        "Saya mempertimbangkan dampak pesan sebelum menuliskan komentar yang dapat menyinggung orang lain.",
        "Saya menjaga kerahasiaan percakapan pribadi yang dikirimkan kepada saya.",
        "Saya menggunakan bahasa yang menghargai orang lain meskipun berkomunikasi secara anonim atau tidak langsung.",
        "Saya menetapkan waktu atau keadaan ketika saya tidak perlu merespons pesan digital.",
        "Saya dapat menyampaikan kepada orang lain batas waktu atau cara menghubungi saya yang dapat diterima.",
        "Saya merasa wajib selalu tersedia dan membalas pesan digital dengan segera.",
        "Saya memberi tahu pihak lain ketika belum dapat membalas pesan digital.",
        "Saya dapat menghentikan interaksi digital yang membuat saya tidak aman dan mencari dukungan yang sesuai."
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
    if (spec.dimensions.some(function (dimension) { return dimension.items.length !== 5; })) {
      throw new Error("Setiap dimensi harus memiliki tepat lima butir pada " + spec.id + ".");
    }
    if (spec.reverseItems.some(function (number) { return number < 1 || number > 20; })) {
      throw new Error("Kunci pembalikan skor tidak valid pada " + spec.id + ".");
    }

    return {
      id: spec.id,
      shortName: spec.shortName,
      title: spec.title,
      version: "0.1-draft",
      exploratory: true,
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
          level: "Skor deskriptif untuk bahan diskusi konseling; tidak tersedia norma, ambang klinis, atau kategori diagnosis.",
          severity: "descriptive",
          scoringStatus: "scored",
          interpretationNote: "Instrumen belum divalidasi secara psikometrik. " + spec.highMeaning + " Butir yang ditandai pada kunci dibalik dihitung dengan rumus 6 − jawaban. Hasil tidak boleh digunakan sebagai diagnosis, klasifikasi gangguan, atau satu-satunya dasar keputusan klinis. Tinjau jawaban per butir bersama wawancara, konteks, fungsi, dan perspektif klien.",
          validation: validation
        };
      }
    };
  }

  specifications.forEach(function (spec) {
    if (Object.prototype.hasOwnProperty.call(INSTRUMENTS, spec.id)) {
      throw new Error("ID instrumen Sesi 14 sudah digunakan: " + spec.id);
    }
    INSTRUMENTS[spec.id] = buildInstrument(spec);
  });

  if (specifications.length !== 7) {
    throw new Error("Sesi 14 harus memuat tepat tujuh instrumen.");
  }
  window.PsychologyCommunicationCatalog = Object.freeze({
    version: "0.1-draft",
    instrumentIds: specifications.map(function (spec) { return spec.id; }),
    itemCount: specifications.reduce(function (sum, spec) { return sum + spec.items.length; }, 0),
    dimensionCount: specifications.reduce(function (sum, spec) { return sum + spec.dimensions.length; }, 0)
  });
})();