export const QUESTIONNAIRE_SCHEMA = {
  scale: {
    min: 0,
    max: 3,
    labels: {
      "0": "Tidak pernah / Sangat tidak sesuai",
      "1": "Jarang / Riwayat lama / Agak sesuai",
      "2": "Sering / Beberapa hari terakhir / Cukup sesuai",
      "3": "Sangat sering / Hampir setiap hari / Sangat sesuai"
    }
  },
  sessions: [
    {
      session_id: "sesi_1_masa_kecil_5_18",
      session_key: "sesi1",
      age_range: "5-18",
      session_title: "Sesi 1: Masa Kecil (Riwayat Usia 5–18 Tahun)",
      domains: [
        {
          domain_id: "pola_asuh_orangtua",
          label: "Pola Asuh Orangtua",
          items: [
            { id: "PA_01", text: "Saya merasa takut atau tegang ketika orangtua menunjukkan ketidaksetujuan atau kemarahan.", reverse: false },
            { id: "PA_02", text: "Orangtua saya bersikap hangat, mendengarkan cerita saya, dan menenangkan saya saat sedih.", reverse: true },
            { id: "PA_03", text: "Hukuman atau kritik di rumah sering membuat saya merasa bersalah atau tidak berharga.", reverse: false },
            { id: "PA_04", text: "Aturan dan batas di rumah dijelaskan secara wajar dan konsisten oleh orangtua.", reverse: true },
            { id: "PA_05", text: "Saya merasa harus memenuhi tuntutan atau ekspektasi orangtua agar dianggap berharga.", reverse: false },
            { id: "PA_06", text: "Saya merasa cukup aman dan didukung untuk mengungkapkan pendapat di hadapan orangtua.", reverse: true }
          ]
        },
        {
          domain_id: "pendidikan",
          label: "Pendidikan",
          items: [
            { id: "ED_01", text: "Lingkungan sekolah terasa aman dan mendukung saya untuk belajar.", reverse: true },
            { id: "ED_02", text: "Tuntutan nilai, ujian, atau tugas sekolah sering membuat saya cemas berlebihan atau tertekan.", reverse: false },
            { id: "ED_03", text: "Ada guru atau pembimbing di sekolah yang peduli dan membantu saat saya kesulitan.", reverse: true },
            { id: "ED_04", text: "Saya pernah merasa malu, direndahkan, atau takut salah di depan kelas/guru.", reverse: false },
            { id: "ED_05", text: "Kesulitan belajar atau masalah di sekolah membuat saya sering ingin membolos atau menarik diri.", reverse: false }
          ]
        },
        {
          domain_id: "bullying",
          label: "Bullying",
          items: [
            { id: "BL_01", text: "Saya sering diejek, diberi julukan buruk, atau dijadikan bahan tertawaan teman.", reverse: false },
            { id: "BL_02", text: "Saya pernah sengaja dikucilkan, diabaikan, atau dijauhi oleh kelompok pertemanan.", reverse: false },
            { id: "BL_03", text: "Saya mengalami dorongan, pukulan, perusakan barang, atau ancaman fisik dari orang lain.", reverse: false },
            { id: "BL_04", text: "Saya pernah menerima pesan, komentar, atau unggahan yang merendahkan/mengancam secara daring (cyberbullying).", reverse: false },
            { id: "BL_05", text: "Pengalaman diperlakukan kasar atau direndahkan teman masih meninggalkan rasa tidak aman saat mengingatnya.", reverse: false }
          ]
        }
      ]
    },
    {
      session_id: "sesi_2_dewasa_18_50",
      session_key: "sesi2",
      age_range: "18-50",
      session_title: "Sesi 2: Dewasa (Usia 18–50 Tahun)",
      domains: [
        {
          domain_id: "trauma",
          label: "Trauma",
          items: [
            { id: "TR_01", text: "Ingatan, mimpi, atau kilas balik tentang peristiwa berat/mengancam masih muncul dan mengganggu.", reverse: false },
            { id: "TR_02", text: "Saya berusaha menghindari tempat, orang, pembicaraan, atau pikiran yang mengingatkan pada peristiwa berat tersebut.", reverse: false },
            { id: "TR_03", text: "Saya merasa mudah terkejut, tegang, atau selalu waspada seolah bahaya bisa datang sewaktu-waktu.", reverse: false },
            { id: "TR_04", text: "Peristiwa masa lalu membuat saya sulit merasakan emosi positif atau merasa terputus dari orang lain.", reverse: false },
            { id: "TR_05", text: "Saya menyalahkan diri sendiri secara berlebihan atas kejadian sulit yang pernah terjadi.", reverse: false }
          ]
        },
        {
          domain_id: "stres",
          label: "Stres",
          items: [
            { id: "ST_01", text: "Saya merasa kewalahan menghadapi tanggung jawab dan tuntutan hidup sehari-hari.", reverse: false },
            { id: "ST_02", text: "Saya merasa sulit mengendalikan hal-hal yang tidak terduga atau berada di luar kendali saya.", reverse: false },
            { id: "ST_03", text: "Beban pikiran membuat saya mudah lelah secara mental maupun fisik.", reverse: false },
            { id: "ST_04", text: "Saya mampu menenangkan diri dan menyusun langkah saat tekanan hidup meningkat.", reverse: true },
            { id: "ST_05", text: "Saya merasa waktu dan energi saya habis untuk mengurus berbagai kewajiban tanpa jeda pemulihan.", reverse: false }
          ]
        },
        {
          domain_id: "kecemasan",
          label: "Kecemasan",
          items: [
            { id: "KC_01", text: "Saya sering merasa gelisah, gugup, atau tegang tanpa alasan yang jelas.", reverse: false },
            { id: "KC_02", text: "Pikiran saya sulit berhenti mengkhawatirkan berbagai kemungkinan buruk yang belum tentu terjadi.", reverse: false },
            { id: "KC_03", text: "Saya mengalami gejala fisik cemas seperti jantung berdebar, sesak napas ringan, keringat dingin, atau otot tegang.", reverse: false },
            { id: "KC_04", text: "Saya merasa sulit rileks atau tidur nyenyak karena pikiran terus berputar.", reverse: false },
            { id: "KC_05", text: "Rasa cemas membuat saya menunda keputusan atau menghindari situasi tertentu.", reverse: false }
          ]
        },
        {
          domain_id: "kepribadian",
          label: "Kepribadian",
          items: [
            { id: "KP_01", text: "Suasana hati saya mudah berubah tajam ketika menghadapi kritik, penolakan, atau kekecewaan kecil.", reverse: false },
            { id: "KP_02", text: "Saya cenderung teratur, dapat diandalkan, dan menyelesaikan tugas sesuai komitmen.", reverse: true },
            { id: "KP_03", text: "Saya sering merasa curiga, defensif, atau khawatir orang lain berniat merugikan saya.", reverse: false },
            { id: "KP_04", text: "Saya cukup terbuka untuk mencoba cara pandang atau pengalaman baru.", reverse: true },
            { id: "KP_05", text: "Saya cenderung bertindak impulsif atau emosional saat sedang tertekan tanpa memikirkan dampaknya.", reverse: false },
            { id: "KP_06", text: "Saya merasa canggung, tidak nyaman, atau sulit membuka diri dalam interaksi sosial.", reverse: false }
          ]
        },
        {
          domain_id: "hubungan_relasi",
          label: "Hubungan Relasi",
          items: [
            { id: "HR_01", text: "Saya kesulitan mengomunikasikan kebutuhan, perasaan, atau ketidaksetujuan secara jujur dan tenang.", reverse: false },
            { id: "HR_02", text: "Saya sering mengalami konflik berulang, jarak emosional, atau kesalahpahaman dalam relasi dekat/keluarga/pasangan.", reverse: false },
            { id: "HR_03", text: "Saya merasa sulit menetapkan batasan sehat sehingga sering mengorbankan diri demi menyenangkan orang lain.", reverse: false },
            { id: "HR_04", text: "Saya merasa takut ditinggalkan, diabaikan, atau sulit menaruh kepercayaan pada orang dekat.", reverse: false },
            { id: "HR_05", text: "Dalam relasi penting, saya merasa dihargai dan mendapat dukungan yang cukup timbal balik.", reverse: true }
          ]
        },
        {
          domain_id: "pekerjaan",
          label: "Pekerjaan",
          items: [
            { id: "PK_01", text: "Tekanan target, beban kerja, atau jam kerja membuat saya mengalami kelelahan emosional (burnout).", reverse: false },
            { id: "PK_02", text: "Konflik peran, ketidakjelasan tugas, atau ketegangan dengan atasan/rekan kerja mengganggu konsentrasi saya.", reverse: false },
            { id: "PK_03", text: "Masalah atau kelelahan akibat pekerjaan sering terbawa ke rumah dan memengaruhi kehidupan pribadi saya.", reverse: false },
            { id: "PK_04", text: "Saya merasa kurang dihargai, tidak cocok dengan pekerjaan, atau khawatir terhadap ketidakpastian karier/penghasilan.", reverse: false },
            { id: "PK_05", text: "Saya masih merasakan makna, kepuasan, atau kendali yang cukup dalam pekerjaan saya.", reverse: true }
          ]
        },
        {
          domain_id: "risiko_keamanan_diri",
          label: "Risiko Menyakiti Diri & Keinginan Bunuh Diri",
          items: [
            { id: "SH_01", text: "Saya pernah sengaja melukai atau menyakiti tubuh saya sendiri (misalnya menggores, membenturkan, atau mencelakai diri) untuk meredakan emosi atau rasa kebas.", reverse: false, critical: true },
            { id: "SI_01", text: "Saya merasa lelah hidup atau berharap tidak perlu bangun/berada di sini lagi.", reverse: false, critical: true },
            { id: "SI_02", text: "Saya memiliki pikiran untuk mengakhiri hidup saya sendiri.", reverse: false, critical: true },
            { id: "SI_03", text: "Saya sudah memikirkan cara, rencana, waktu, atau memiliki akses terhadap sarana untuk menyakiti/mengakhiri hidup saya.", reverse: false, critical: true }
          ]
        },
        {
          domain_id: "skrining_bipolar",
          label: "Skrining Bipolar",
          items: [
            { id: "BP_01", text: "Pernah ada periode tertentu (beberapa hari berturut-turut) ketika suasana hati saya terasa jauh lebih tinggi, bersemangat, atau mudah tersinggung dari biasanya.", reverse: false },
            { id: "BP_02", text: "Pada periode tersebut, saya tidur jauh lebih sedikit dari biasanya (misalnya hanya 2–4 jam) tetapi tetap merasa penuh energi atau tidak merasa butuh tidur.", reverse: false },
            { id: "BP_03", text: "Pada periode tersebut, pikiran saya berlomba sangat cepat atau saya berbicara lebih banyak/cepat, dan mengambil keputusan impulsif atau berisiko.", reverse: false },
            { id: "BP_04", text: "Saya juga mengalami periode terpisah ketika suasana hati turun drastis, kehilangan minat, atau kehabisan tenaga selama minimal sekitar dua minggu.", reverse: false }
          ]
        },
        {
          domain_id: "skrining_ptsd",
          label: "Skrining PTSD",
          items: [
            { id: "PTSD_01", text: "Ingatan yang tidak diinginkan, mimpi buruk, atau kilas balik (flashback) tentang peristiwa traumatik/mengancam muncul berulang kali.", reverse: false },
            { id: "PTSD_02", text: "Saya berusaha menghindari pikiran, perasaan, percakapan, tempat, atau orang yang mengingatkan pada peristiwa traumatik tersebut.", reverse: false },
            { id: "PTSD_03", text: "Setelah peristiwa tersebut, saya sulit mengingat bagian penting kejadian, menyalahkan diri/orang lain secara tidak proporsional, merasa terasing, atau sulit merasakan emosi positif.", reverse: false },
            { id: "PTSD_04", text: "Saya selalu waspada berlebihan (hypervigilant), mudah kaget, mudah marah/ledakan emosi, atau sulit berkonsentrasi/tidur.", reverse: false }
          ]
        },
        {
          domain_id: "skrining_psikosis",
          label: "Skrining Skizofrenia / Psikosis",
          items: [
            { id: "PSY_01", text: "Saya pernah mendengar suara, bisikan, atau bunyi yang tidak didengar orang lain di sekitar saya, atau melihat/merasakan hal yang tidak tampak oleh orang lain.", reverse: false },
            { id: "PSY_02", text: "Saya merasa ada pihak tertentu yang secara khusus mengawasi, membicarakan, menyandi-nyandikan pesan, atau berniat mencelakai saya tanpa bukti yang jelas.", reverse: false },
            { id: "PSY_03", text: "Saya merasa pikiran saya seolah dikendalikan, disisipkan, atau ditarik keluar oleh kekuatan/pihak dari luar diri saya.", reverse: false },
            { id: "PSY_04", text: "Orang lain sering mengatakan cara bicara atau alur pikiran saya melompat-lompat/sulit diikuti, atau pengalaman tidak lazim ini mengganggu fungsi harian saya.", reverse: false }
          ]
        },
        {
          domain_id: "skrining_antisosial",
          label: "Skrining Antisosial",
          items: [
            { id: "ASPD_01", text: "Saya sering melanggar aturan, kesepakatan, atau hak orang lain, atau berbohong/menipu demi keuntungan atau kesenangan pribadi.", reverse: false },
            { id: "ASPD_02", text: "Saya sering bertindak tiba-tiba tanpa memikirkan akibatnya bagi diri sendiri maupun orang lain.", reverse: false },
            { id: "ASPD_03", text: "Saya mudah tersulut emosi hingga terlibat pertengkaran fisik atau bersikap kasar/mengancam terhadap orang lain.", reverse: false },
            { id: "ASPD_04", text: "Saya sering mengabaikan keselamatan diri atau orang lain, dan jarang merasa bersalah atau menyesal ketika merugikan orang lain.", reverse: false }
          ]
        }
      ]
    }
  ]
};

export function getClinicalAssessmentSession(sessionKey) {
  return QUESTIONNAIRE_SCHEMA.sessions.find((session) => session.session_key === sessionKey) || null;
}

export function getClinicalAssessmentItemIds(session) {
  return (session?.domains || []).flatMap((domain) => (domain.items || []).map((item) => item.id));
}

export function getClinicalAssessmentSessionsForAge(clientAge, sessionKey = "both") {
  const age = Number(clientAge);
  if (!Number.isInteger(age) || age < 18 || age > 50) return [];
  if (!["both","sesi1","sesi2"].includes(sessionKey)) return [];
  return QUESTIONNAIRE_SCHEMA.sessions.filter((session) =>
    (session.session_key === "sesi1" || session.session_key === "sesi2") &&
    (sessionKey === "both" || session.session_key === sessionKey)
  );
}

export function getClinicalAssessmentRequiredItemIds(clientAge, sessionKey = "both") {
  return getClinicalAssessmentSessionsForAge(clientAge, sessionKey).flatMap(getClinicalAssessmentItemIds);
}
