(function (global) {
  "use strict";

  const SCALE4 = [
    ["1", "Sangat Tidak Setuju (STS)"],
    ["2", "Tidak Setuju (TS)"],
    ["3", "Setuju (S)"],
    ["4", "Sangat Setuju (SS)"]
  ];
  const FREQ = [
    ["0", "Tidak pernah"],
    ["1", "Beberapa hari"],
    ["2", "Lebih dari separuh waktu"],
    ["3", "Hampir setiap hari"]
  ];
  const K1 = [
    {id:"q01",type:"single",section:"Profil Klinis",text:"1. Status HIV saat ini:",options:[["positif","Reaktif / Positif HIV"],["belum_tes","Belum pernah tes / Tidak mengetahui status"],["konfirmasi","Dalam proses konfirmasi hasil tes"]]},
    {id:"q02",type:"single",section:"Profil Klinis",text:"2. Kapan pertama kali Anda mengetahui status HIV Anda?",options:[["kurang_6_bulan","Kurang dari 6 bulan yang lalu"],["6_12_bulan","6 bulan - 1 tahun yang lalu"],["1_3_tahun","1 - 3 tahun yang lalu"],["lebih_3_tahun","Lebih dari 3 tahun yang lalu"]]},
    {id:"q03",type:"multi",section:"Profil Klinis",text:"3. Kluster populasi kunci / riwayat faktor risiko yang paling menggambarkan diri Anda (boleh lebih dari satu):",options:[["lsl","LSL (Lelaki Seks dengan Lelaki)"],["pekerja_seks","Pekerja Seks (WTS / WPS / Pria Pekerja Seks)"],["penasun","Penasun (Pengguna NAPZA Suntik)"],["irt","IRT (Ibu Rumah Tangga / Tertular pasangan tetap)"],["transgender","Waria / Transgender"],["pasangan_risti","Pelanggan Pekerja Seks / Pasangan Risti"]]},
    {id:"q04",type:"single",section:"Kepatuhan Terapi ARV",text:"4. Apakah Anda sedang menjalani terapi Antiretroviral (ARV) saat ini?",options:[["rutin","Ya, rutin setiap hari"],["tidak_teratur","Ya, namun sering terlewat / tidak teratur"],["putus_obat","Pernah menjalani, namun saat ini putus obat (LTFU)"],["belum_mulai","Belum memulai terapi ARV"]]},
    {id:"q05",type:"single",section:"Kepatuhan Terapi ARV",text:"5. Dalam 30 hari terakhir, berapa kali Anda melewatkan jadwal minum obat ARV?",options:[["0","Tidak pernah (0 kali)"],["1_2","1 - 2 kali"],["3_5","3 - 5 kali"],["lebih_5","Lebih dari 5 kali"]]},
    {id:"q06",type:"multi",section:"Kepatuhan Terapi ARV",text:"6. Hambatan utama dalam menjalani pengobatan ARV (boleh lebih dari satu):",options:[["lupa","Lupa jadwal minum obat"],["efek_samping","Efek samping obat (mual, pusing, mimpi buruk)"],["takut_diketahui","Takut diketahui keluarga, pasangan, atau rekan kerja"],["jenuh","Jenuh minum obat seumur hidup (treatment fatigue)"],["akses","Kendala akses / transportasi ke layanan kesehatan"],["tidak_ada","Tidak ada hambatan berarti"]]},
    {id:"q07",type:"single",section:"Kepatuhan Terapi ARV",text:"7. Kapan terakhir kali Anda melakukan pemeriksaan Viral Load (VL)?",options:[["tersupresi","Dalam 6 bulan terakhir (Hasil: Tersupresi / Tidak Terdeteksi)"],["terdeteksi","Dalam 6 bulan terakhir (Hasil: Masih Terdeteksi)"],["lebih_1_tahun","Lebih dari 1 tahun yang lalu"],["belum_pernah","Belum pernah sama sekali"]]},
    {id:"q08",type:"single",section:"Proteksi Kesehatan Seksual",text:"8. Status aktivitas seksual dalam 6 bulan terakhir:",options:[["aktif_satu","Aktif secara seksual dengan 1 pasangan tetap"],["aktif_multi","Aktif secara seksual dengan lebih dari 1 pasangan"],["tidak_aktif","Tidak aktif secara seksual"]]},
    {id:"q09",type:"single",section:"Proteksi Kesehatan Seksual",text:"9. Jika Anda aktif secara seksual dalam 6 bulan terakhir, seberapa sering menggunakan kondom?",options:[["selalu","Selalu (100% setiap kali berhubungan)"],["sering","Sering (lebih dari separuh waktu)"],["kadang","Kadang-kadang"],["tidak_pernah","Tidak pernah"],["tidak_berlaku","Tidak berlaku (tidak aktif secara seksual)"]]},
    {id:"q10",type:"single",section:"Proteksi Kesehatan Seksual",text:"10. Apakah pasangan seksual utama Anda mengetahui status HIV Anda?",options:[["sudah_diberitahu","Ya, sudah terbuka (disclosure)"],["belum_takut","Belum, karena takut ditolak / mendapat kekerasan"],["tidak_relevan","Tidak relevan / tidak memiliki pasangan"]]},
    {id:"q11",type:"single",section:"Proteksi Kesehatan Seksual",text:"11. Pernah mengalami gejala Infeksi Menular Seksual (IMS) lain dalam 6 bulan terakhir?",options:[["tidak","Tidak pernah"],["sudah_diobati","Ya, dan sudah diobati"],["belum_diperiksa","Ya, namun belum diperiksakan ke dokter"]]},
    {id:"q12",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"12. Saya merasa kotor, rusak, atau tidak berharga sejak mengetahui diri saya terinfeksi HIV.",options:SCALE4},
    {id:"q13",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"13. Saya sering menyalahkan diri sendiri dan merasa kondisi ini adalah hukuman atas masa lalu saya.",options:SCALE4},
    {id:"q14",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"14. Saya merasa malu dengan status HIV saya sehingga berusaha keras menyembunyikannya dari siapa pun.",options:SCALE4},
    {id:"q15",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"15. Saya merasa tidak lagi pantas untuk dicintai, menjalin hubungan romantis, atau membangun keluarga.",options:SCALE4},
    {id:"q16",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"16. Saya sengaja menarik diri dari pergaulan sosial karena takut ditolak jika orang lain tahu status saya.",options:SCALE4},
    {id:"q17",type:"likert",section:"Stigma Diri (Internalized Stigma)",text:"17. Meskipun hidup dengan HIV, saya tetap memandang diri saya berharga dan berhak menjalani hidup yang bermakna.",options:SCALE4,reverse:true},
    {id:"q18",type:"multi",section:"Respons Psikologis",text:"Apa reaksi emosional utama Anda pada 1–3 bulan pertama setelah mengetahui status HIV? (Dapat memilih lebih dari satu.)",options:[["syok","Syok, tidak percaya, atau menyangkal hasil tes"],["sedih","Kesedihan mendalam / menangis terus-menerus"],["takut","Ketakutan atau kecemasan berlebih akan kematian"],["marah","Kemarahan pada diri sendiri, pasangan, atau keadaan"],["mati_rasa","Merasa hampa / mati rasa secara emosional"],["menerima","Cukup tenang dan mampu menerima secara bertahap"]]},
    {id:"q19",type:"frequency-grid",section:"Distres Psikologis (2 Minggu Terakhir)",text:"19. (2 minggu terakhir) Seberapa sering Anda mengalami hal-hal berikut?",rows:[
      ["q19a","Merasa murung, putus asa, atau kehilangan minat beraktivitas."],
      ["q19b","Merasa cemas berlebihan, gelisah, atau sulit mengendalikan khawatir."],
      ["q19c","Mengalami gangguan tidur (sulit tidur, sering terbangun, mimpi buruk)."],
      ["q19d","Merasa lelah secara mental, sulit berkonsentrasi, atau mudah tersinggung."],
      ["q19e","Muncul pikiran lebih baik mengakhiri hidup atau menyakiti diri sendiri."]
    ],options:FREQ},
    {id:"q20",type:"single",section:"Penerimaan Diri",text:"20. Bagaimana penerimaan diri (self-acceptance) Anda saat ini dibandingkan saat awal diagnosis?",options:[["menerima","Sudah berdamai dan menerima sepenuhnya sebagai kondisi kronis"],["mulai_menerima","Mulai menerima, namun sesekali masih muncul rasa tertekan"],["sulit_menerima","Masih sangat sulit menerima dan sering merasa terbebani"],["menghindar","Menolak memikirkan status HIV (avoidance)"]]},
    {id:"q21",type:"multi",section:"Dukungan Psikososial",text:"21. Sumber dukungan psikososial utama Anda saat ini (boleh lebih dari satu):",options:[["pasangan","Pasangan"],["keluarga","Keluarga inti"],["teman","Sahabat / teman dekat"],["kds","Kelompok dukungan sebaya (KDS) / komunitas ODHIV"],["profesional","Tenaga kesehatan / konselor / psikolog"],["tidak_ada","Tidak ada satu pun (menghadapi sendirian)"]]}
  ];

  const K2_TEXT = [
    "HIV menyerang sistem kekebalan tubuh manusia secara bertahap dan berbeda dari AIDS yang merupakan tahap lanjut dari infeksi tersebut.",
    "HIV dapat menular melalui keringat, air liur saat berbicara, penggunaan toilet bersama, atau gigitan nyamuk.",
    "Penggunaan kondom secara konsisten dan benar saat berhubungan seksual efektif menurunkan risiko penularan HIV.",
    "Seseorang yang terlihat sehat secara fisik dan bugar dipastikan bebas dari infeksi virus HIV.",
    "Berbagi jarum suntik secara bergantian merupakan salah satu jalur utama penularan HIV melalui darah.",
    "Berpelukan, berjabat tangan, atau berbagi peralatan makan dengan Orang dengan HIV (ODHIV) berisiko tinggi menularkan virus.",
    "Terapi obat Antiretroviral (ARV) mampu menekan jumlah virus HIV di dalam tubuh sehingga ODHIV dapat hidup sehat dan produktif.",
    "Apabila kondisi tubuh sudah terasa sehat, ODHIV sebaiknya menghentikan konsumsi obat ARV agar tidak ketergantungan.",
    "ODHIV yang patuh minum ARV hingga jumlah virusnya tidak terdeteksi (Undetectable) tidak akan menularkan HIV secara seksual (U=U).",
    "Obat-obatan herbal atau pengobatan alternatif dapat menggantikan fungsi obat ARV untuk menyembuhkan infeksi HIV secara total.",
    "Ibu hamil dengan status HIV positif yang rutin mengonsumsi ARV memiliki peluang besar untuk melahirkan bayi yang negatif HIV.",
    "Mengonsumsi obat ARV justru mempercepat kerusakan organ tubuh sehingga tidak layak diberikan dalam jangka panjang.",
    "ODHIV berhak memperoleh pelayanan kesehatan, pendidikan, dan kesempatan kerja yang setara tanpa diskriminasi.",
    "Seseorang yang tertular HIV pada dasarnya sedang menerima hukuman atas perilaku moralnya yang menyimpang.",
    "Saya bersedia tetap berteman, berinteraksi, atau bekerja dalam satu tim dengan rekan kerja yang berstatus HIV positif.",
    "Keluarga yang memiliki anggota terinfeksi HIV sebaiknya membatasi interaksi sosialnya agar tidak mencoreng nama baik keluarga.",
    "Dukungan emosional dari keluarga dan lingkungan sekitar sangat membantu keberhasilan pengobatan ODHIV.",
    "Saya merasa tidak nyaman dan cenderung menghindari kontak sosial jika mengetahui tetangga sekitar saya mengidap HIV.",
    "Individu dari komunitas LGBTQ+ tetap berhak diperlakukan secara manusiawi, hormat, dan bebas dari kekerasan maupun perundungan.",
    "Komunitas LGBTQ+ adalah pihak utama yang harus disalahkan atas meningkatnya kasus penularan HIV di masyarakat.",
    "Layanan konseling dan edukasi kesehatan seksual seharusnya terbuka dan ramah bagi komunitas LGBTQ+ tanpa penghakiman.",
    "Saya merasa canggung, tidak nyaman, atau cenderung menjaga jarak ketika berada di dekat orang yang termasuk kelompok LGBTQ+.",
    "Orientasi seksual atau identitas gender seseorang tidak menghapus hak dasarnya untuk mendapatkan perlindungan hukum dan layanan publik.",
    "Penolakan dan pengucilan sosial terhadap komunitas LGBTQ+ merupakan tindakan yang wajar demi menjaga ketertiban masyarakat."
  ];
  const K2 = K2_TEXT.map((text,index)=>({
    id:"k2_"+String(index+1).padStart(2,"0"),
    no:index+1,
    type:"likert",
    section:index<6?"Pengetahuan Dasar HIV":index<12?"Literasi Pengobatan ARV":index<18?"Stigma Sosial terhadap ODHIV":"Sikap terhadap Komunitas LGBTQ+",
    text,
    options:SCALE4,
    reverse:(index+1)%2===0
  }));

  const DEFINITIONS = {
    K1:{code:"K1",title:"Asesmen Klinis & Psikososial ODHIV",shortTitle:"ODHIV • 21 item",description:"Profil klinis, kepatuhan ARV, proteksi seksual, stigma diri, distres psikologis, dan dukungan sosial.",questions:K1},
    K2:{code:"K2",title:"Pengetahuan HIV, Literasi ARV, Stigma Sosial, & Sikap terhadap Komunitas LGBTQ+",shortTitle:"Masyarakat • 24 butir",description:"Pengetahuan dasar HIV, literasi pengobatan ARV, stigma sosial terhadap ODHIV, dan sikap terhadap komunitas LGBTQ+.",questions:K2}
  };

  function hasValue(value) {
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && value !== "";
  }
  function answeredCount(instrument,answers) {
    return DEFINITIONS[instrument].questions.filter(q=>{
      if(q.type==="frequency-grid"&&Array.isArray(q.rows)){
        const groupAnswers=answers&&answers[q.id];
        return q.rows.every(row=>hasValue(groupAnswers&&groupAnswers[row[0]]));
      }
      return hasValue(answers&&answers[q.id]);
    }).length;
  }
  function category(value,levels) {
    if (value === null || value === undefined) return "Belum dapat dihitung";
    return levels.find(item=>value>=item.min).label;
  }
  function scoreK1(a) {
    const answered=answeredCount("K1",a);
    const dimensions=[];
    const arvMap={rutin:3,tidak_teratur:2,putus_obat:0,belum_mulai:1};
    const missedMap={"0":3,"1_2":2,"3_5":1,lebih_5:0};
    const vlMap={tersupresi:3,terdeteksi:1,lebih_1_tahun:1,belum_pernah:0};
    const arvReady=hasValue(a.q04)&&hasValue(a.q05)&&hasValue(a.q07);
    const arvScore=arvReady?arvMap[a.q04]+missedMap[a.q05]+vlMap[a.q07]:null;
    dimensions.push({id:"arv",label:"Kepatuhan Terapi ARV",score:arvScore,max:9,display:arvScore===null?"Belum lengkap":arvScore+" / 9",category:arvScore===null?"Belum lengkap":a.q04==="putus_obat"?"Putus obat (LTFU)":arvScore>=7?"Kepatuhan optimal":arvScore>=4?"Perlu penguatan kepatuhan":"Kepatuhan rendah"});
    const sexReady=hasValue(a.q08)&&(a.q08==="tidak_aktif"||hasValue(a.q09));
    const sexScore=sexReady?(a.q08==="tidak_aktif"?3:({selalu:3,sering:2,kadang:1,tidak_pernah:0}[a.q09]??null)):null;
    dimensions.push({id:"sexual",label:"Proteksi Kesehatan Seksual",score:sexScore,max:3,display:sexScore===null?"Belum lengkap":sexScore+" / 3",category:sexScore===null?"Belum lengkap":a.q08==="tidak_aktif"?"Tidak aktif secara seksual":({3:"Penggunaan kondom selalu",2:"Penggunaan kondom sering",1:"Penggunaan kondom kadang-kadang",0:"Penggunaan kondom tidak pernah"}[sexScore])});
    const stigmaValues=["q12","q13","q14","q15","q16","q17"].map(id=>a[id]);
    const stigmaReady=stigmaValues.every(v=>Number.isInteger(v)&&v>=1&&v<=4);
    const stigmaScore=stigmaReady?stigmaValues.slice(0,5).reduce((s,v)=>s+v,0)+(5-stigmaValues[5]):null;
    dimensions.push({id:"stigma",label:"Stigma Diri (Internalized)",score:stigmaScore,max:24,display:stigmaScore===null?"Belum lengkap":stigmaScore+" / 24",category:stigmaScore===null?"Belum lengkap":category(stigmaScore,[{min:18,label:"Stigma diri tinggi/serius"},{min:15,label:"Stigma diri cukup tinggi"},{min:10,label:"Stigma diri sedang"},{min:0,label:"Stigma diri rendah / penerimaan relatif baik"}])});
    const q19=a.q19&&typeof a.q19==="object"?a.q19:{};
    const distressValues=["q19a","q19b","q19c","q19d","q19e"].map(id=>q19[id]);
    const distressReady=distressValues.every(v=>Number.isInteger(v)&&v>=0&&v<=3);
    const distressScore=distressReady?distressValues.reduce((s,v)=>s+v,0):null;
    dimensions.push({id:"distress",label:"Distres Psikologis (2 Minggu)",score:distressScore,max:15,display:distressScore===null?"Belum lengkap":distressScore+" / 15",category:distressScore===null?"Belum lengkap":category(distressScore,[{min:11,label:"Distres berat"},{min:7,label:"Distres sedang"},{min:4,label:"Distres ringan"},{min:0,label:"Distres minimal/stabil"}])});
    const flags=[];
    const q19e=q19.q19e;
    if(Number.isInteger(q19e)&&q19e>=1) flags.push({id:"suicide_risk_protocol",severity:q19e>=2?"CRITICAL":"HIGH",title:"Respons terkait pikiran mengakhiri hidup / menyakiti diri",message:"Respons q19e positif. Lakukan asesmen keselamatan langsung, klarifikasi kondisi saat ini, dan susun tindak lanjut sesuai protokol."});
    if(a.q04==="putus_obat"||a.q04==="belum_mulai") flags.push({id:"arv_pdp_referral",severity:"HIGH",title:"Tindak lanjut terapi ARV",message:"Status putus obat atau belum memulai ARV perlu diklarifikasi dan dikoordinasikan dengan layanan PDP sesuai kebutuhan klien."});
    if(a.q11==="belum_diperiksa") flags.push({id:"sti_medical_consult",severity:"MODERATE",title:"Pemeriksaan gejala IMS",message:"Klien melaporkan gejala IMS yang belum diperiksa; anjurkan konsultasi medis."});
    const totalReady=stigmaScore!==null&&distressScore!==null;
    const totalScore=totalReady?Math.max(0,stigmaScore-6)+distressScore:null;
    return {instrument:"K1",title:DEFINITIONS.K1.title,answeredCount:answered,totalItems:21,complete:answered===21&&Number.isFinite(arvScore)&&Number.isFinite(sexScore)&&stigmaScore!==null&&distressScore!==null,dimensions,total:{score:totalScore,max:33,display:totalScore===null?"Belum lengkap":totalScore+" / 33",category:totalScore===null?"Belum lengkap":totalScore>=22?"Kerentanan tinggi":totalScore>=12?"Kerentanan sedang":"Kerentanan rendah"},flags,safetyStatus:!Number.isInteger(q19e)?"belum_dijawab":q19e>=1?"perlu_tinjauan_langsung":"tidak_ada_pemicu_dari_item_ini"};
  }
  function scoreK2(a) {
    const answered=answeredCount("K2",a);
    const groups=[
      {id:"knowledge",label:"Pengetahuan Dasar HIV",items:K2.slice(0,6)},
      {id:"arv",label:"Literasi Pengobatan ARV",items:K2.slice(6,12)},
      {id:"stigma",label:"Stigma Sosial terhadap ODHIV",items:K2.slice(12,18)},
      {id:"lgbtq",label:"Sikap terhadap Komunitas LGBTQ+",items:K2.slice(18,24)}
    ];
    const dimensions=groups.map(group=>{
      const values=group.items.map(item=>a[item.id]);
      const ready=values.every(v=>Number.isInteger(v)&&v>=1&&v<=4);
      const sum=ready?group.items.reduce((total,item)=>total+(item.reverse?5-a[item.id]:a[item.id]),0):null;
      return {id:group.id,label:group.label,score:sum,max:24,display:sum===null?"Belum lengkap":sum+" / 24",category:sum===null?"Belum lengkap":sum>=19?"Tinggi (Literasi & Penerimaan Baik)":sum>=13?"Sedang (Cukup / Ambivalen)":"Rendah (Miskonsepsi / Stigma Tinggi)"};
    });
    const totalReady=dimensions.every(d=>d.score!==null);
    const totalScore=totalReady?dimensions.reduce((s,d)=>s+d.score,0):null;
    return {instrument:"K2",title:DEFINITIONS.K2.title,answeredCount:answered,totalItems:24,complete:answered===24&&totalReady,dimensions,total:{score:totalScore,max:96,display:totalScore===null?"Belum lengkap":totalScore+" / 96",category:totalScore===null?"Belum lengkap":totalScore>=73?"Tinggi (Literasi Baik & Stigma Rendah)":totalScore>=49?"Sedang":"Rendah (Stigma Tinggi)"},flags:[],safetyStatus:"tidak_ada_item_keselamatan_khusus"};
  }
  function score(instrument,answers) {
    if(!DEFINITIONS[instrument])throw new Error("Instrumen HIV/psikososial tidak dikenal.");
    return instrument==="K1"?scoreK1(answers||{}):scoreK2(answers||{});
  }
  function buildSections(instrument,answers,clientId,scoring) {
    const s=scoring||score(instrument,answers||{}),a=answers||{},definitions=DEFINITIONS[instrument];
    const questionById=new Map(definitions.questions.map(q=>[q.id,q]));
    const answerLabel=(id,value)=>{
      const question=questionById.get(id);
      if(!question||!hasValue(value))return "Belum diisi";
      if(question.type==="multi")return Array.isArray(value)?value.map(item=>optionLabel(question,item)).join("; "):"Belum diisi";
      return optionLabel(question,value);
    };
    const dimension=id=>s.dimensions.find(item=>item.id===id)||{score:null,category:"Belum lengkap",display:"Belum lengkap",label:id};
    const dimensionSummary=s.dimensions.map(item=>item.label+": "+item.display+" — "+item.category).join("\n");
    const section={};
    section.hasilSkoring="ID Klien: "+clientId+"\nInstrumen: "+s.title+"\nJawaban terisi: "+s.answeredCount+"/"+s.totalItems+"\n\n"+dimensionSummary+"\n\nSkor total: "+s.total.display+" — "+s.total.category+".";
    section.interpretasiNorma=instrument==="K1"
      ? "Skor stigma diri dan distres adalah ringkasan deskriptif berdasarkan jawaban responden. Batas kategori merupakan batas operasional instrumen, bukan norma populasi atau dasar diagnosis. Stigma diri: 6–9 rendah, 10–14 sedang, 15–17 cukup tinggi, 18–24 tinggi/serius. Distres psikologis: 0–3 minimal, 4–6 ringan, 7–10 sedang, 11–15 berat. Skor kerentanan total dihitung dari (stigma diri − 6, minimum 0) + distres; 0–11 rendah, 12–21 sedang, 22–33 tinggi. Skor ARV dan proteksi seksual merupakan ringkasan respons, bukan ukuran klinis tervalidasi."
      : "Skor 4 dimensi berada pada rentang 6–24 dan total 24–96 setelah reverse scoring butir genap. Batas kategori adalah rubrik operasional internal: dimensi 19–24 tinggi, 13–18 sedang, 6–12 rendah; total 73–96 tinggi, 49–72 sedang, 24–48 rendah. Skor tinggi mencerminkan arah jawaban yang lebih mendukung literasi dan penerimaan pada rubrik ini. Batas tersebut bukan norma populasi atau alat diagnosis; evaluasi psikometrik pada sampel memadai tetap diperlukan.";
    section.validitasProtokol="Kelengkapan: "+s.answeredCount+"/"+s.totalItems+". "+(s.complete?"Seluruh butir terisi.":"Pengisian belum lengkap; skor dimensi yang belum lengkap tidak dihitung dan tidak boleh dianggap sebagai jawaban negatif.")+"\n\nInstrumen ini menggunakan skoring deterministik. Konsistensi respons, pemahaman item, kondisi pengisian, dan potensi bias perlu diklarifikasi melalui wawancara. Reliabilitas internal, validitas konstruk, dan validitas kriteria tidak dapat ditetapkan dari satu responden; diperlukan evaluasi psikometrik pada sampel memadai.";
    section.validitasSilang=instrument==="K1"
      ? "Bandingkan laporan kepatuhan ARV (q04–q06) dengan riwayat Viral Load (q07), hambatan akses layanan, dukungan sosial (q21), penerimaan diri (q20), stigma internal (q12–q17), serta distres dua minggu terakhir (q19a–q19e). Klarifikasi ketidaksesuaian melalui wawancara dan, dengan persetujuan klien, koordinasi dengan layanan PDP. Jangan menyimpulkan hubungan sebab-akibat dari skor."
      : "Tinjau kesesuaian antara pengetahuan dasar HIV, literasi ARV/U=U, stigma sosial terhadap ODHIV, dan sikap terhadap LGBTQ+. Dimensi yang tidak sejalan menjadi fokus klarifikasi dan psikoedukasi. Hindari menggeneralisasi skor menjadi karakter, identitas, atau perilaku tetap responden.";
    if(instrument==="K1"){
      const stigma=dimension("stigma"),distress=dimension("distress"),arv=dimension("arv");
      section.formulasiKasus="Draf formulasi psikososial non-diagnostik. Stigma diri: "+stigma.category+" ("+stigma.display+"); distres psikologis: "+distress.category+" ("+distress.display+"); kepatuhan ARV: "+arv.category+" ("+arv.display+").\n\nPenerimaan diri: "+answerLabel("q20",a.q20)+". Dukungan yang dilaporkan: "+answerLabel("q21",a.q21)+". Hambatan terapi: "+answerLabel("q06",a.q06)+".\n\nHipotesis kerja harus diuji melalui wawancara, observasi langsung, konteks sosial-budaya, riwayat layanan, faktor pelindung, dan preferensi klien. Kuesioner ini tidak menetapkan diagnosis, status klinis medis, atau tingkat risiko individual.";
      const recommendations=[];
      if(s.flags.some(f=>f.id==="suicide_risk_protocol"))recommendations.push("PRIORITAS KESELAMATAN: q19e menunjukkan respons positif. Lakukan asesmen keselamatan langsung pada hari yang sama sesuai protokol layanan; klarifikasi kondisi saat ini, ideasi, intensi, rencana, akses sarana, faktor protektif, dan kebutuhan perlindungan. Jangan menunda tindak lanjut hanya karena skor total.");
      else if(s.safetyStatus==="belum_dijawab")recommendations.push("Klarifikasi q19e secara langsung karena belum dijawab. Data kosong tidak boleh ditafsirkan sebagai tidak adanya pikiran menyakiti diri atau mengakhiri hidup.");
      if(s.flags.some(f=>f.id==="arv_pdp_referral"))recommendations.push("Koordinasikan tindak lanjut dengan layanan PDP/klinik HIV untuk meninjau status belum memulai atau putus ARV. Identifikasi hambatan tanpa menghakimi dan susun dukungan kepatuhan bersama klien; jangan mengubah regimen obat berdasarkan kuesioner.");
      if(s.flags.some(f=>f.id==="sti_medical_consult"))recommendations.push("Anjurkan konsultasi medis untuk gejala IMS yang dilaporkan dan belum diperiksa.");
      if(arv.score!==null&&arv.score<7&&!s.flags.some(f=>f.id==="arv_pdp_referral"))recommendations.push("Tinjau strategi pengingat, efek samping, kejenuhan, kerahasiaan, dan akses layanan terkait ARV. Koordinasi dengan tenaga kesehatan dilakukan berdasarkan persetujuan klien.");
      if(stigma.score!==null&&stigma.score>=15)recommendations.push("Prioritaskan konseling suportif afirmatif untuk mengolah stigma internal, rasa bersalah/malu, harga diri, dan kekhawatiran penolakan. Bangun tujuan perubahan bersama klien.");
      if(distress.score!==null&&distress.score>=7)recommendations.push("Dalami gejala distres, durasi, dampak fungsi, pola tidur, dan kebutuhan dukungan psikologis. Pertimbangkan rujukan ke psikolog/psikiater sesuai pemeriksaan langsung dan kompetensi layanan.");
      if(a.q10==="belum_takut")recommendations.push("Eksplorasi kekhawatiran disclosure dan keselamatan relasional. Jangan mendorong pengungkapan status HIV sebelum risiko penolakan, kekerasan, dan kesiapan klien dinilai.");
      if(Array.isArray(a.q21)&&a.q21.includes("tidak_ada"))recommendations.push("Bantu klien mengidentifikasi satu sumber dukungan yang aman dan dipilih sendiri, misalnya tenaga kesehatan, konselor, atau kelompok dukungan sebaya.");
      if(a.q20==="sulit_menerima"||a.q20==="menghindar")recommendations.push("Bahas penerimaan diri secara bertahap tanpa memaksakan tahap atau target tertentu; gunakan pendekatan berpusat pada klien.");
      if(!recommendations.length)recommendations.push("Pertahankan dukungan yang tersedia, lakukan pemantauan berkala, dan sepakati tujuan kesehatan serta psikososial bersama klien.");
      recommendations.push("Semua rekomendasi disesuaikan dengan wawancara, pemeriksaan langsung, persetujuan, kebutuhan, dan pilihan klien. Skor/flag adalah penanda untuk ditinjau, bukan keputusan klinis otomatis dan bukan diagnosis.");
      section.rencanaTindakLanjut=recommendations.map((item,index)=>(index+1)+". "+item).join("\n\n");
      const q19=a.q19&&typeof a.q19==="object"?a.q19:{};
      const frequencyText=["q19a","q19b","q19c","q19d","q19e"].map(id=>id.toUpperCase()+": "+(FREQ.find(item=>item[0]===String(q19[id]))||["","Belum dijawab"])[1]).join("; ");
      section.observasiSOAP=[
        "S — SUBJEKTIF (laporan responden)\nStatus HIV: "+answerLabel("q01",a.q01)+". Terapi ARV: "+answerLabel("q04",a.q04)+". Penerimaan diri: "+answerLabel("q20",a.q20)+". Dukungan sosial: "+answerLabel("q21",a.q21)+". Distres q19a–q19e: "+frequencyText+".",
        "O — OBJEKTIF (observasi langsung)\nBelum tersedia dari kuesioner mandiri. Pemeriksa mengisi hanya berdasarkan observasi langsung saat wawancara/sesi: penampilan, perilaku, afek, komunikasi, orientasi, dan fungsi yang benar-benar teramati. Jangan mengubah jawaban mandiri menjadi temuan objektif.",
        "A — ASESMEN / ANALISIS SEMENTARA\nStigma diri: "+stigma.category+". Distres psikologis: "+distress.category+". Kepatuhan ARV: "+arv.category+". Temuan adalah gambaran respons skrining dan perlu dikonfirmasi melalui wawancara serta data pendukung; bukan diagnosis atau penilaian risiko final.",
        "P — RENCANA\n"+recommendations.join(" ")+"\n\nCatatan pemeriksa: lengkapi tanggal tindak lanjut, pihak yang dikoordinasikan, persetujuan klien, dan respons setelah intervensi."
      ].join("\n\n");
    }else{
      const lowDimensions=s.dimensions.filter(item=>item.score!==null&&item.score<19);
      section.formulasiKasus="Ringkasan profil literasi dan sikap masyarakat (bukan formulasi klinis individual).\n"+dimensionSummary+"\n\nInterpretasikan pola jawaban dalam konteks pengetahuan dan sikap yang diukur. Skor tidak digunakan untuk memberi label moral, identitas, atau diagnosis pada responden.";
      const recommendations=[],guidance={
        knowledge:"Perkuat edukasi dasar tentang jalur penularan dan pencegahan HIV/IMS; koreksi miskonsepsi melalui contoh praktis.",
        arv:"Berikan psikoedukasi tentang terapi ARV, manfaat pengobatan berkelanjutan, dan prinsip U=U dengan sumber informasi kesehatan tepercaya.",
        stigma:"Gunakan edukasi anti-stigma berbasis hak dan contoh bahwa HIV tidak menular melalui interaksi sehari-hari.",
        lgbtq:"Perkuat edukasi tentang penghormatan, hak, layanan ramah, serta komunikasi tanpa diskriminasi terhadap komunitas LGBTQ+."
      };
      lowDimensions.forEach(item=>recommendations.push(item.label+": "+guidance[item.id]));
      if(!recommendations.length)recommendations.push("Pertahankan pemahaman dan sikap yang mendukung; bagikan informasi HIV akurat dan dorong lingkungan sosial inklusif.");
      recommendations.push("Evaluasi perubahan pemahaman setelah psikoedukasi. Rekomendasi bersifat edukatif untuk kelompok/masyarakat, bukan intervensi klinis atau diagnosis individual.");
      section.rencanaTindakLanjut=recommendations.map((item,index)=>(index+1)+". "+item).join("\n\n");
      section.observasiSOAP=[
        "S — SUBJEKTIF\nRespons pengetahuan dan sikap berdasarkan 24 butir kuesioner. Jawaban terisi "+s.answeredCount+"/24.",
        "O — OBJEKTIF\nKuesioner tidak merekam observasi perilaku atau wawancara. Tambahkan hanya data observasi langsung bila memang dilakukan; jika tidak, tulis “Belum ada observasi langsung”.",
        "A — ANALISIS DESKRIPTIF\n"+dimensionSummary+"\nSkor menunjukkan pola jawaban pada instrumen ini, bukan karakteristik tetap, diagnosis, atau ukuran identitas responden.",
        "P — RENCANA EDUKASI\n"+recommendations.join(" ")+"\n\nCatat materi edukasi, tanggal, dan evaluasi pemahaman berikutnya bila kegiatan dilakukan."
      ].join("\n\n");
    }
    return section;
  }
  function optionLabel(question,value) {
    const option=(question.options||[]).find(item=>item[0]===String(value));
    return option?option[1]:String(value==null?"—":value);
  }
  global.HivPsychosocial={
    DEFINITIONS,QUESTIONS:{K1,K2},SCALE4,FREQ,score,buildSections,answeredCount,hasValue,optionLabel
  };
})(window);
