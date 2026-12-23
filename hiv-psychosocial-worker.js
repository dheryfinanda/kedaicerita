export function createHivPsychosocialApi(deps) {
  const {
    jsonResponse, readJson, validClientId, sha256Hex, authenticateCounselor,
    clinicalAssessmentOpaqueToken, callClientAccessLock, appendClinicalAudit,
    defaultClientRecord, notifyCounselorOfEvent
  } = deps;

  const K1_SAFETY_PROTOCOL_VERSION = "k1-human-follow-up-2026-12-v1";
  const K1_CONSENT_VERSION = "hiv-psychosocial-consent-2026-12-k1-v3";
  const K2_CONSENT_VERSION = "hiv-psychosocial-consent-2026-12-v2";

  const K1_SINGLE = {
    q01:["positif","belum_tes","konfirmasi"],
    q02:["kurang_6_bulan","6_12_bulan","1_3_tahun","lebih_3_tahun"],
    q04:["rutin","tidak_teratur","putus_obat","belum_mulai"],
    q05:["0","1_2","3_5","lebih_5"],
    q07:["tersupresi","terdeteksi","lebih_1_tahun","belum_pernah"],
    q08:["aktif_satu","aktif_multi","tidak_aktif"],
    q09:["selalu","sering","kadang","tidak_pernah","tidak_berlaku"],
    q10:["sudah_diberitahu","belum_takut","tidak_relevan"],
    q11:["tidak","sudah_diobati","belum_diperiksa"],
    q20:["menerima","mulai_menerima","sulit_menerima","menghindar"]
  };
  const K1_MULTI = {
    q03:["lsl","pekerja_seks","penasun","irt","transgender","pasangan_risti"],
    q06:["lupa","efek_samping","takut_diketahui","jenuh","akses","tidak_ada"],
    q18:["syok","sedih","takut","marah","mati_rasa","menerima"],
    q21:["pasangan","keluarga","teman","kds","profesional","tidak_ada"]
  };
  const K1_LIKERT = ["q12","q13","q14","q15","q16","q17"];
  const REPORT_KEYS = ["hasilSkoring","interpretasiNorma","validitasProtokol","validitasSilang","formulasiKasus","rencanaTindakLanjut","observasiSOAP"];
  const SAFETY_IDS = ["suicide_risk_protocol","arv_pdp_referral","sti_medical_consult"];

  function linkKey(hash) { return "hiv-psychosocial-link:" + hash; }
  function recordKey(inv) { return "hiv-psychosocial:" + inv.clientId + ":" + inv.instrument + ":" + inv.assessmentId; }
  function lockName(inv) { return "hiv-psychosocial:" + inv.clientId + ":" + inv.instrument + ":" + inv.assessmentId; }
  async function readInvitation(code,clientId,instrument,env) {
    if (!/^[A-Za-z0-9_-]{40,80}$/.test(code||"") || !validClientId(clientId) || !["K1","K2"].includes(instrument)) return null;
    const raw=await env.ASESMEN_KV.get(linkKey(await sha256Hex(code)));
    if(!raw)return null;
    let inv;try{inv=JSON.parse(raw);}catch(_){return null;}
    if(inv.clientId!==clientId||inv.instrument!==instrument||!/^[A-Za-z0-9_-]{8,80}$/.test(String(inv.assessmentId||""))||
       !Number.isFinite(inv.expiresAt)||Date.now()>inv.expiresAt)return null;
    if(instrument==="K1"&&(
      inv.safetyProtocolVersion!==K1_SAFETY_PROTOCOL_VERSION||
      !Number.isFinite(Date.parse(String(inv.safetyCoverageConfirmedAt||"")))||
      !String(inv.safetyCoverageConfirmedBy||"").trim()
    ))return null;
    return inv;
  }
  async function authorize(request,inv,env) {
    const token=request.headers.get("X-HIV-Assessment-Token")||"";
    const deviceId=request.headers.get("X-Client-Device-ID")||"";
    // A signed respondent context must take precedence over an owner/counsellor
    // cookie in the same browser. Never downgrade a malformed or mismatched
    // client context to counsellor access.
    if(token||deviceId){
      if(!/^[A-Za-z0-9_-]{40,80}$/.test(token)||!/^[A-Fa-f0-9]{64}$/.test(deviceId))return null;
      const tokenHash=await sha256Hex(token);
      if(tokenHash!==inv.accessTokenHash)return null;
      try{
        const lock=await callClientAccessLock(lockName(inv),env,{type:"authorize",tokenHash,deviceHash:await sha256Hex(deviceId),now:Date.now()});
        return lock&&lock.ok?"client":null;
      }catch(_){return null;}
    }
    return await authenticateCounselor(request,env)?"counselor":null;
  }

  function validateAnswers(instrument,raw) {
    if(!raw||typeof raw!=="object"||Array.isArray(raw))return {ok:false,message:"Format jawaban tidak valid."};
    const clean={},own=key=>Object.prototype.hasOwnProperty.call(raw,key);
    if(instrument==="K1"){
      const allowed=new Set([...Object.keys(K1_SINGLE),...Object.keys(K1_MULTI),...K1_LIKERT,"q19"]);
      if(Object.keys(raw).some(key=>!allowed.has(key)))return {ok:false,message:"Ada butir yang tidak termasuk Kuesioner 1."};
      for(const [key,options]of Object.entries(K1_SINGLE))if(own(key)){
        if(typeof raw[key]!=="string"||!options.includes(raw[key]))return {ok:false,message:"Pilihan jawaban "+key+" tidak valid."};
        clean[key]=raw[key];
      }
      for(const [key,options]of Object.entries(K1_MULTI))if(own(key)){
        const value=raw[key];
        if(!Array.isArray(value)||value.length===0||value.length>options.length||value.some(v=>typeof v!=="string"||!options.includes(v))||new Set(value).size!==value.length)
          return {ok:false,message:"Pilihan jawaban "+key+" tidak valid."};
        if((key==="q06"||key==="q21")&&value.includes("tidak_ada")&&value.length>1)
          return {ok:false,message:"Pilihan tidak ada hambatan/dukungan tidak dapat digabung dengan pilihan lain."};
        clean[key]=value;
      }
      for(const key of K1_LIKERT)if(own(key)){
        if(!Number.isInteger(raw[key])||raw[key]<1||raw[key]>4)return {ok:false,message:"Nilai "+key+" harus 1 sampai 4."};
        clean[key]=raw[key];
      }
      if(own("q19")){
        const value=raw.q19;
        if(!value||typeof value!=="object"||Array.isArray(value)||Object.keys(value).length===0||Object.keys(value).some(k=>!["q19a","q19b","q19c","q19d","q19e"].includes(k)))
          return {ok:false,message:"Kelompok jawaban q19 tidak valid."};
        const q19={};
        for(const sub of ["q19a","q19b","q19c","q19d","q19e"])if(Object.prototype.hasOwnProperty.call(value,sub)){
          if(!Number.isInteger(value[sub])||value[sub]<0||value[sub]>3)return {ok:false,message:"Nilai "+sub+" harus 0 sampai 3."};
          q19[sub]=value[sub];
        }
        clean.q19=q19;
      }
      // Enforce the q08/q09 dependency at the trust boundary, not only in the browser.
      if(own("q09")&&raw.q09==="tidak_berlaku"&&raw.q08!=="tidak_aktif")
        return {ok:false,message:"Jawaban q09 'tidak berlaku' hanya sah jika q08 menyatakan tidak aktif secara seksual."};
      if(own("q08")&&raw.q08==="tidak_aktif"&&own("q09")&&raw.q09!=="tidak_berlaku")
        return {ok:false,message:"Jika q08 menyatakan tidak aktif secara seksual, q09 harus bernilai tidak berlaku."};
    }else if(instrument==="K2"){
      if(Object.keys(raw).some(key=>!/^k2_(0[1-9]|1[0-9]|2[0-4])$/.test(key)))return {ok:false,message:"Ada butir yang tidak termasuk Kuesioner 2."};
      for(const [key,value]of Object.entries(raw)){
        if(!Number.isInteger(value)||value<1||value>4)return {ok:false,message:"Nilai "+key+" harus 1 sampai 4."};
        clean[key]=value;
      }
    }else return {ok:false,message:"Jenis instrumen tidak dikenal."};
    return {ok:true,answers:clean};
  }

  function getMissingAnswerFields(instrument,answers) {
    const source=answers&&typeof answers==="object"&&!Array.isArray(answers)?answers:{};
    const own=key=>Object.prototype.hasOwnProperty.call(source,key);
    if(instrument==="K1"){
      const missing=[...Object.keys(K1_SINGLE),...Object.keys(K1_MULTI),...K1_LIKERT].filter(key=>!own(key));
      const group=source.q19&&typeof source.q19==="object"&&!Array.isArray(source.q19)?source.q19:{};
      for(const key of ["q19a","q19b","q19c","q19d","q19e"])if(!Object.prototype.hasOwnProperty.call(group,key))missing.push(key);
      return missing;
    }
    if(instrument==="K2"){
      const missing=[];
      for(let n=1;n<=24;n++){
        const key="k2_"+String(n).padStart(2,"0");
        if(!own(key))missing.push(key);
      }
      return missing;
    }
    return ["instrumen"];
  }

  function score(instrument,a) {
    const has=key=>a[key]!==undefined&&a[key]!==null&&a[key]!=="";
    if(instrument==="K2"){
      const labels=["Pengetahuan Dasar HIV","Literasi Pengobatan ARV","Stigma Sosial terhadap ODHIV","Sikap terhadap Komunitas LGBTQ+"];
      const dimensions=labels.map((label,g)=>{
        let sum=0,complete=true;
        for(let i=g*6;i<g*6+6;i++){
          const n=i+1,value=a["k2_"+String(n).padStart(2,"0")];
          if(!Number.isInteger(value)||value<1||value>4){complete=false;break;}
          sum+=n%2===0?5-value:value;
        }
        return {id:["knowledge","arv","stigma","lgbtq"][g],label,score:complete?sum:null,max:24,display:complete?sum+" / 24":"Belum lengkap",category:!complete?"Belum lengkap":sum>=19?"Tinggi (Literasi & Penerimaan Baik)":sum>=13?"Sedang (Cukup / Ambivalen)":"Rendah (Miskonsepsi / Stigma Tinggi)"};
      });
      const answeredCount=Object.keys(a).length,totalReady=dimensions.every(d=>d.score!==null);
      const total=totalReady?dimensions.reduce((sum,d)=>sum+d.score,0):null;
      return {instrument:"K2",title:"Pengetahuan HIV, Literasi ARV, Stigma Sosial, & Sikap terhadap Komunitas LGBTQ+",answeredCount,totalItems:24,complete:answeredCount===24&&totalReady,dimensions,total:{score:total,max:96,display:total===null?"Belum lengkap":total+" / 96",category:total===null?"Belum lengkap":total>=73?"Tinggi (Literasi Baik & Stigma Rendah)":total>=49?"Sedang":"Rendah (Stigma Tinggi)"},flags:[]};
    }
    const arvMap={rutin:3,tidak_teratur:2,putus_obat:0,belum_mulai:1},missedMap={"0":3,"1_2":2,"3_5":1,lebih_5:0},vlMap={tersupresi:3,terdeteksi:1,lebih_1_tahun:1,belum_pernah:0};
    const arvReady=has("q04")&&has("q05")&&has("q07"),arv=arvReady?arvMap[a.q04]+missedMap[a.q05]+vlMap[a.q07]:null;
    const sexReady=has("q08")&&(a.q08==="tidak_aktif"||has("q09")),sexual=sexReady?(a.q08==="tidak_aktif"?3:({selalu:3,sering:2,kadang:1,tidak_pernah:0}[a.q09]??null)):null;
    const stigmaReady=K1_LIKERT.every(key=>Number.isInteger(a[key])&&a[key]>=1&&a[key]<=4);
    const stigma=stigmaReady?K1_LIKERT.slice(0,5).reduce((sum,key)=>sum+a[key],0)+(5-a.q17):null;
    const q19=a.q19&&typeof a.q19==="object"?a.q19:{},distressKeys=["q19a","q19b","q19c","q19d","q19e"];
    const distressReady=distressKeys.every(key=>Number.isInteger(q19[key])&&q19[key]>=0&&q19[key]<=3);
    const distress=distressReady?distressKeys.reduce((sum,key)=>sum+q19[key],0):null;
    const requiredK1Keys=[...Object.keys(K1_SINGLE),...Object.keys(K1_MULTI),...K1_LIKERT];
    const answeredCount=requiredK1Keys.filter(key=>Object.prototype.hasOwnProperty.call(a,key)).length+(distressReady?1:0);
    const cat=(value,levels)=>value===null?"Belum lengkap":levels.find(x=>value>=x.min).label;
    const dimensions=[
      {id:"arv",label:"Kepatuhan Terapi ARV",score:arv,max:9,display:arv===null?"Belum lengkap":arv+" / 9",category:arv===null?"Belum lengkap":a.q04==="putus_obat"?"Putus obat (LTFU)":arv>=7?"Kepatuhan optimal":arv>=4?"Perlu penguatan kepatuhan":"Kepatuhan rendah"},
      {id:"sexual",label:"Proteksi Kesehatan Seksual",score:sexual,max:3,display:sexual===null?"Belum lengkap":sexual+" / 3",category:sexual===null?"Belum lengkap":a.q08==="tidak_aktif"?"Tidak aktif secara seksual":({3:"Penggunaan kondom selalu",2:"Penggunaan kondom sering",1:"Penggunaan kondom kadang-kadang",0:"Penggunaan kondom tidak pernah"}[sexual])},
      {id:"stigma",label:"Stigma Diri (Internalized)",score:stigma,max:24,display:stigma===null?"Belum lengkap":stigma+" / 24",category:cat(stigma,[{min:18,label:"Stigma diri tinggi/serius"},{min:15,label:"Stigma diri cukup tinggi"},{min:10,label:"Stigma diri sedang"},{min:0,label:"Stigma diri rendah / penerimaan relatif baik"}])},
      {id:"distress",label:"Distres Psikologis (2 Minggu)",score:distress,max:15,display:distress===null?"Belum lengkap":distress+" / 15",category:cat(distress,[{min:11,label:"Distres berat"},{min:7,label:"Distres sedang"},{min:4,label:"Distres ringan"},{min:0,label:"Distres minimal/stabil"}])}
    ];
    const flags=[],q19e=q19.q19e;
    if(Number.isInteger(q19e)&&q19e>=1)flags.push({id:"suicide_risk_protocol",severity:q19e>=2?"CRITICAL":"HIGH",title:"Respons terkait pikiran mengakhiri hidup / menyakiti diri",message:"Respons q19e positif; lakukan asesmen keselamatan langsung."});
    if(a.q04==="putus_obat"||a.q04==="belum_mulai")flags.push({id:"arv_pdp_referral",severity:"HIGH",title:"Tindak lanjut terapi ARV",message:"Status putus obat atau belum memulai ARV perlu diklarifikasi dan dikoordinasikan dengan layanan PDP."});
    if(a.q11==="belum_diperiksa")flags.push({id:"sti_medical_consult",severity:"MODERATE",title:"Pemeriksaan gejala IMS",message:"Gejala IMS yang belum diperiksa memerlukan konsultasi medis."});
    const totalReady=stigma!==null&&distress!==null,total=totalReady?Math.max(0,stigma-6)+distress:null;
    return {instrument:"K1",title:"Asesmen Klinis & Psikososial ODHIV",answeredCount,totalItems:21,complete:answeredCount===21&&distressReady,dimensions,total:{score:total,max:33,display:total===null?"Belum lengkap":total+" / 33",category:total===null?"Belum lengkap":total>=22?"Kerentanan tinggi":total>=12?"Kerentanan sedang":"Kerentanan rendah"},flags,safetyStatus:!Number.isInteger(q19e)?"belum_dijawab":q19e>=1?"perlu_tinjauan_langsung":"tidak_ada_pemicu_dari_item_ini"};
  }
  function buildSections(instrument,answers,clientId,result) {
    const s=result||score(instrument,answers),a=answers||{},dim=id=>s.dimensions.find(item=>item.id===id)||{score:null,category:"Belum lengkap",display:"Belum lengkap",label:id};
    const summary=s.dimensions.map(item=>item.label+": "+item.display+" — "+item.category).join("\n");
    const out={};
    out.hasilSkoring="ID Klien: "+clientId+"\nInstrumen: "+s.title+"\nJawaban terisi: "+s.answeredCount+"/"+s.totalItems+"\n\n"+summary+"\n\nSkor total: "+s.total.display+" — "+s.total.category+".";
    out.interpretasiNorma=instrument==="K1"
      ?"Skor stigma diri dan distres merupakan ringkasan deskriptif. Batas kategori adalah batas operasional instrumen, bukan norma populasi atau dasar diagnosis. Stigma diri: 6–9 rendah, 10–14 sedang, 15–17 cukup tinggi, 18–24 tinggi/serius. Distres: 0–3 minimal, 4–6 ringan, 7–10 sedang, 11–15 berat. Total kerentanan: (stigma diri − 6, minimum 0) + distres; 0–11 rendah, 12–21 sedang, 22–33 tinggi. Skor ARV dan proteksi seksual bukan ukuran klinis tervalidasi."
      :"Empat dimensi 6–24 dan total 24–96 setelah reverse scoring butir genap. Batas operasional: dimensi 19–24 tinggi, 13–18 sedang, 6–12 rendah; total 73–96 tinggi, 49–72 sedang, 24–48 rendah. Skor tinggi menunjukkan arah jawaban yang lebih mendukung literasi dan penerimaan pada rubrik ini. Bukan norma populasi atau alat diagnosis; validitas dan reliabilitas perlu diuji pada sampel memadai.";
    out.validitasProtokol="Kelengkapan: "+s.answeredCount+"/"+s.totalItems+". "+(s.complete?"Seluruh butir terisi.":"Pengisian belum lengkap; skor yang belum lengkap tidak dihitung dan tidak boleh dianggap sebagai jawaban negatif.")+"\n\nKonsistensi respons, pemahaman item, kondisi pengisian, dan potensi bias perlu diklarifikasi melalui wawancara. Reliabilitas internal, validitas konstruk, dan validitas kriteria tidak dapat ditetapkan dari satu responden.";
    out.validitasSilang=instrument==="K1"
      ?"Triangulasikan kepatuhan ARV (q04–q06), Viral Load (q07), dukungan sosial (q21), penerimaan diri (q20), stigma internal (q12–q17), dan distres (q19a–q19e). Klarifikasi ketidaksesuaian melalui wawancara dan, dengan persetujuan, koordinasi dengan layanan PDP. Jangan menyimpulkan sebab-akibat dari skor."
      :"Tinjau kesesuaian pengetahuan dasar HIV, literasi ARV/U=U, stigma sosial terhadap ODHIV, dan sikap terhadap LGBTQ+. Perbedaan dimensi menjadi fokus klarifikasi/edukasi, bukan bukti karakter atau identitas tetap.";
    if(instrument==="K1"){
      const stigma=dim("stigma"),distress=dim("distress"),arv=dim("arv"),recommendations=[];
      const label=(value,map)=>map[value]||"Belum diisi";
      out.formulasiKasus="Draf formulasi psikososial non-diagnostik. Stigma diri: "+stigma.category+" ("+stigma.display+"); distres: "+distress.category+" ("+distress.display+"); kepatuhan ARV: "+arv.category+" ("+arv.display+"). Penerimaan diri: "+label(a.q20,{menerima:"Menerima",mulai_menerima:"Mulai menerima",sulit_menerima:"Sulit menerima",menghindar:"Menghindari pembahasan"})+". Dukungan yang dilaporkan: "+(Array.isArray(a.q21)?a.q21.join(", "):"Belum diisi")+". Hambatan ARV: "+(Array.isArray(a.q06)?a.q06.join(", "):"Belum diisi")+".\n\nHipotesis kerja harus diuji melalui wawancara, observasi langsung, konteks sosial-budaya, riwayat layanan, faktor pelindung, dan preferensi klien. Kuesioner tidak menetapkan diagnosis atau tingkat risiko individual.";
      if(s.flags.some(f=>f.id==="suicide_risk_protocol"))recommendations.push("PRIORITAS KESELAMATAN: q19e positif. Lakukan asesmen keselamatan langsung pada hari yang sama sesuai protokol layanan; klarifikasi kondisi saat ini, ideasi, intensi, rencana, akses sarana, faktor protektif, dan kebutuhan perlindungan.");
      else if(s.safetyStatus==="belum_dijawab")recommendations.push("Klarifikasi q19e secara langsung. Data kosong tidak boleh ditafsirkan sebagai tidak adanya pikiran menyakiti diri atau mengakhiri hidup.");
      if(s.flags.some(f=>f.id==="arv_pdp_referral"))recommendations.push("Koordinasikan tindak lanjut dengan layanan PDP/klinik HIV untuk meninjau status belum memulai atau putus ARV. Identifikasi hambatan tanpa menghakimi; jangan mengubah regimen obat berdasarkan kuesioner.");
      if(s.flags.some(f=>f.id==="sti_medical_consult"))recommendations.push("Anjurkan konsultasi medis untuk gejala IMS yang dilaporkan dan belum diperiksa.");
      if(arv.score!==null&&arv.score<7&&!s.flags.some(f=>f.id==="arv_pdp_referral"))recommendations.push("Tinjau strategi pengingat, efek samping, kejenuhan, kerahasiaan, dan akses layanan terkait ARV berdasarkan persetujuan klien.");
      if(stigma.score!==null&&stigma.score>=15)recommendations.push("Prioritaskan konseling suportif afirmatif terkait stigma internal, rasa bersalah/malu, harga diri, dan kekhawatiran penolakan.");
      if(distress.score!==null&&distress.score>=7)recommendations.push("Dalami gejala distres, durasi, dampak fungsi, pola tidur, dan kebutuhan dukungan psikologis; pertimbangkan rujukan sesuai pemeriksaan langsung.");
      if(a.q10==="belum_takut")recommendations.push("Eksplorasi kekhawatiran disclosure dan keselamatan relasional; jangan mendorong pengungkapan status HIV sebelum risiko dan kesiapan dinilai.");
      if(Array.isArray(a.q21)&&a.q21.includes("tidak_ada"))recommendations.push("Bantu klien mengidentifikasi sumber dukungan aman yang dipilih sendiri, misalnya tenaga kesehatan atau kelompok dukungan sebaya.");
      if(a.q20==="sulit_menerima"||a.q20==="menghindar")recommendations.push("Bahas penerimaan diri secara bertahap, tanpa memaksakan tahap atau target tertentu.");
      if(!recommendations.length)recommendations.push("Pertahankan dukungan yang tersedia, lakukan pemantauan berkala, dan sepakati tujuan kesehatan serta psikososial bersama klien.");
      recommendations.push("Sesuaikan seluruh rekomendasi dengan wawancara, pemeriksaan langsung, persetujuan, kebutuhan, dan pilihan klien. Skor/flag bukan keputusan klinis otomatis dan bukan diagnosis.");
      out.rencanaTindakLanjut=recommendations.map((item,index)=>(index+1)+". "+item).join("\n\n");
      const q19=a.q19||{},freq=["Tidak pernah","Beberapa hari","Lebih dari separuh waktu","Hampir setiap hari"];
      const q19Text=["q19a","q19b","q19c","q19d","q19e"].map(key=>key.toUpperCase()+": "+(Number.isInteger(q19[key])?freq[q19[key]]:"Belum dijawab")).join("; ");
      out.observasiSOAP=[
        "S — SUBJEKTIF (laporan responden)\nStatus HIV: "+label(a.q01,{positif:"Reaktif/positif HIV",belum_tes:"Belum tes/tidak mengetahui status",konfirmasi:"Dalam proses konfirmasi"})+". Terapi ARV: "+label(a.q04,{rutin:"Rutin setiap hari",tidak_teratur:"Tidak teratur",putus_obat:"Pernah terapi, saat ini putus obat",belum_mulai:"Belum mulai"})+". Penerimaan diri: "+label(a.q20,{menerima:"Menerima",mulai_menerima:"Mulai menerima",sulit_menerima:"Sulit menerima",menghindar:"Menghindari pembahasan"})+". Distres: "+q19Text+".",
        "O — OBJEKTIF (observasi langsung)\nBelum tersedia dari kuesioner mandiri. Pemeriksa mengisi hanya berdasarkan observasi langsung: penampilan, perilaku, afek, komunikasi, orientasi, dan fungsi yang benar-benar teramati. Jangan mengubah jawaban mandiri menjadi temuan objektif.",
        "A — ASESMEN / ANALISIS SEMENTARA\nStigma diri: "+stigma.category+". Distres: "+distress.category+". Kepatuhan ARV: "+arv.category+". Temuan adalah gambaran respons skrining yang perlu dikonfirmasi; bukan diagnosis atau penilaian risiko final.",
        "P — RENCANA\n"+recommendations.join(" ")+"\n\nCatat tanggal tindak lanjut, pihak yang dikoordinasikan, persetujuan klien, dan respons setelah intervensi."
      ].join("\n\n");
    }else{
      const guidance={knowledge:"Perkuat edukasi jalur penularan dan pencegahan HIV/IMS serta koreksi miskonsepsi.",arv:"Berikan edukasi terapi ARV, pengobatan berkelanjutan, dan prinsip U=U.",stigma:"Gunakan edukasi anti-stigma berbasis hak dan jelaskan bahwa HIV tidak menular melalui interaksi sehari-hari.",lgbtq:"Perkuat edukasi penghormatan hak, layanan ramah, dan komunikasi tanpa diskriminasi."};
      const low=s.dimensions.filter(item=>item.score!==null&&item.score<19),recommendations=low.map(item=>item.label+": "+guidance[item.id]);
      if(!recommendations.length)recommendations.push("Pertahankan pemahaman dan sikap yang mendukung serta dorong lingkungan sosial inklusif.");
      recommendations.push("Rekomendasi bersifat edukatif untuk kelompok/masyarakat, bukan intervensi klinis atau diagnosis individual.");
      out.formulasiKasus="Ringkasan profil literasi dan sikap masyarakat, bukan formulasi klinis individual.\n"+summary+"\n\nSkor tidak digunakan untuk memberi label moral, identitas, atau diagnosis pada responden.";
      out.rencanaTindakLanjut=recommendations.map((item,index)=>(index+1)+". "+item).join("\n\n");
      out.observasiSOAP=["S — SUBJEKTIF\nRespons pengetahuan dan sikap berdasarkan 24 butir. Jawaban terisi "+s.answeredCount+"/24.","O — OBJEKTIF\nKuesioner tidak merekam observasi perilaku atau wawancara. Tambahkan hanya data observasi langsung bila memang dilakukan.","A — ANALISIS DESKRIPTIF\n"+summary+"\nSkor menunjukkan pola jawaban pada instrumen ini, bukan karakteristik tetap, diagnosis, atau ukuran identitas responden.","P — RENCANA EDUKASI\n"+recommendations.join(" ")+" Catat materi, tanggal edukasi, dan evaluasi pemahaman berikutnya."].join("\n\n");
    }
    return out;
  }

  async function createLink(request,env) {
    const actor=await authenticateCounselor(request,env);
    if(!actor)return jsonResponse({ok:false,message:"Sesi konselor tidak valid atau kedaluwarsa."},401);
    const parsed=await readJson(request,8192);
    if(parsed.error)return jsonResponse({ok:false,message:parsed.error},400);
    const clientId=String(parsed.body?.clientId||"").trim(),instrument=String(parsed.body?.instrument||"").trim();
    if(!validClientId(clientId)||!["K1","K2"].includes(instrument))return jsonResponse({ok:false,message:"ID klien atau jenis kuesioner tidak valid."},400);
    if(instrument==="K1"&&(
      parsed.body?.safetyProtocolAccepted!==true||
      parsed.body?.safetyProtocolVersion!=="k1-human-follow-up-2026-12-v1"
    ))return jsonResponse({ok:false,code:"K1_SAFETY_PROTOCOL_REQUIRED",message:"Tautan K1 hanya dapat diterbitkan setelah konselor mengonfirmasi ketersediaan petugas terlatih untuk tindak lanjut langsung dan prosedur asesmen/rujukan."},422);
    if(!env.CLIENT_ACCESS_LOCKS)return jsonResponse({ok:false,message:"Pengunci perangkat asesmen belum dikonfigurasi."},503);
    const assessmentId=clinicalAssessmentOpaqueToken().slice(0,32),code=clinicalAssessmentOpaqueToken(),accessToken=clinicalAssessmentOpaqueToken();
    const accessTokenHash=await sha256Hex(accessToken),codeHash=await sha256Hex(code),now=Date.now();
    const expiresInHours=instrument==="K1"?24:null;
    const ttlSeconds=instrument==="K1"?24*60*60:7*24*60*60;
    const expiresAt=now+ttlSeconds*1000;
    const issuedBy=String(actor.user||"konselor").slice(0,120);
    const invitation={
      clientId,instrument,assessmentId,accessTokenHash,issuedBy,
      createdAt:new Date(now).toISOString(),expiresAt,
      ...(instrument==="K1"?{
        safetyProtocolVersion:K1_SAFETY_PROTOCOL_VERSION,
        safetyCoverageConfirmedAt:new Date(now).toISOString(),
        safetyCoverageConfirmedBy:issuedBy
      }:{})
    };
    try{
      const lock=await callClientAccessLock(lockName(invitation),env,{type:"issue",tokenHash:accessTokenHash,expiresAt});
      if(!lock||!lock.ok)throw new Error("LOCK");
      await env.ASESMEN_KV.put(linkKey(codeHash),JSON.stringify(invitation),{expirationTtl:ttlSeconds});
      const clientMutation=await callClientAccessLock(clientId,env,{
        type:"client_record_hiv_assessment_link_add",clientId,assessmentId,instrument,now
      });
      if(!clientMutation||clientMutation.ok!==true)throw new Error("CLIENT_METADATA_LOCK");
      await appendClinicalAudit(env,clientId,actor,"issue_hiv_psychosocial_questionnaire_link",[
        instrument,instrument==="K1"?"24_hours":"7_days",
        ...(instrument==="K1"?[K1_SAFETY_PROTOCOL_VERSION,"human_coverage_confirmed"]:[])
      ]);
    }catch(_){
      try{await callClientAccessLock(lockName(invitation),env,{type:"revoke"});}catch(ignored){}
      await env.ASESMEN_KV.delete(linkKey(codeHash)).catch(()=>{});
      return jsonResponse({ok:false,message:"Tautan kuesioner belum berhasil diterbitkan. Coba kembali."},503);
    }
    return jsonResponse({
      ok:true,clientId,instrument,assessmentId,code,accessToken,
      expiresAt:new Date(expiresAt).toISOString(),
      ...(instrument==="K1"?{expiresInHours}: {expiresInDays:7})
    });
  }
  async function claim(request,env) {
    const parsed=await readJson(request,8192);
    if(parsed.error)return jsonResponse({ok:false,message:parsed.error},400);
    const body=parsed.body||{},clientId=String(body.clientId||"").trim(),instrument=String(body.instrument||"").trim(),code=String(body.code||"").trim(),deviceId=String(body.deviceId||"");
    const token=request.headers.get("X-HIV-Assessment-Token")||"";
    if(!/^[A-Fa-f0-9]{64}$/.test(deviceId)||!/^[A-Za-z0-9_-]{40,80}$/.test(token))return jsonResponse({ok:false,message:"Identitas perangkat atau token tautan tidak valid."},401);
    const inv=await readInvitation(code,clientId,instrument,env);
    if(!inv||await sha256Hex(token)!==inv.accessTokenHash)return jsonResponse({ok:false,message:"Tautan kuesioner tidak valid atau kedaluwarsa."},401);
    try{
      const result=await callClientAccessLock(lockName(inv),env,{type:"claim",tokenHash:inv.accessTokenHash,deviceHash:await sha256Hex(deviceId),now:Date.now()});
      if(!result||!result.ok)return jsonResponse({ok:false,message:result&&result.reason==="claimed"?"Tautan sudah terikat ke perangkat lain. Hubungi konselor.":"Akses tautan tidak dapat diverifikasi."},result&&result.reason==="claimed"?409:401);
      return jsonResponse({ok:true,claimed:true,resumed:result.resumed===true,expiresAt:new Date(inv.expiresAt).toISOString()});
    }catch(_){return jsonResponse({ok:false,message:"Verifikasi perangkat belum tersedia."},503);}
  }
  async function get(request,url,env) {
    const clientId=String(url.searchParams.get("clientId")||"").trim(),code=String(url.searchParams.get("code")||"").trim(),instrument=String(url.searchParams.get("instrument")||"").trim();
    if(!validClientId(clientId))return jsonResponse({ok:false,message:"ID klien tidak valid."},400);
    const inv=await readInvitation(code,clientId,instrument,env);
    if(!inv)return jsonResponse({ok:false,message:"Tautan kuesioner tidak ditemukan atau kedaluwarsa."},404);
    const role=await authorize(request,inv,env);
    if(!role)return jsonResponse({ok:false,message:"Perangkat belum diverifikasi untuk tautan ini."},401);
    let record=null;
    try{record=JSON.parse(await env.ASESMEN_KV.get(recordKey(inv))||"null");}catch(_){return jsonResponse({ok:false,message:"Data kuesioner tidak dapat dibaca."},500);}
    if(role==="client"){
      if(record&&record.status==="completed")return jsonResponse({ok:true,status:"completed",submittedAt:record.submittedAt,instrument,safetyPriority:Boolean(record.scoringResult&&record.scoringResult.flags&&record.scoringResult.flags.some(flag=>flag.id==="suicide_risk_protocol"))});
      return jsonResponse({ok:true,status:record?"draft":"not_started",instrument,draft:record?{answers:record.answers||{},consent:record.consent||null,updatedAt:record.updatedAt,currentQuestionIndex:Number.isInteger(record.currentQuestionIndex)?record.currentQuestionIndex:0,currentStep:Number.isInteger(record.currentQuestionIndex)?record.currentQuestionIndex:0}:null});
    }
    return jsonResponse({ok:true,status:record?record.status:"not_started",instrument,record});
  }
  async function save(request,env) {
    const parsed=await readJson(request,196608);
    if(parsed.error)return jsonResponse({ok:false,message:parsed.error},400);
    const body=parsed.body||{},clientId=String(body.clientId||"").trim(),code=String(body.code||"").trim(),instrument=String(body.instrument||"").trim();
    const inv=await readInvitation(code,clientId,instrument,env);
    if(!inv)return jsonResponse({ok:false,message:"Tautan kuesioner tidak valid atau kedaluwarsa."},404);
    if(await authorize(request,inv,env)!=="client")return jsonResponse({ok:false,message:"Akses pengisian klien tidak terverifikasi."},401);
    const consent=body.consent;
    const expectedConsentVersion=instrument==="K1"?K1_CONSENT_VERSION:K2_CONSENT_VERSION;
    if(!consent||consent.accepted!==true||consent.version!==expectedConsentVersion)return jsonResponse({ok:false,message:"Persetujuan partisipasi untuk instrumen ini wajib tercatat."},422);
    if(typeof body.completed!=="boolean")return jsonResponse({ok:false,message:"Status pengiriman tidak valid."},400);
    const validation=validateAnswers(instrument,body.answers);
    if(!validation.ok)return jsonResponse({ok:false,message:validation.message},400);
    const key=recordKey(inv);
    let existing=null;
    try{existing=JSON.parse(await env.ASESMEN_KV.get(key)||"null");}catch(_){return jsonResponse({ok:false,message:"Draf sebelumnya tidak dapat dibaca."},500);}
    if(existing&&existing.status==="completed")return jsonResponse({ok:false,locked:true,message:"Jawaban telah dikirim dan dikunci. Hubungi konselor untuk koreksi."},409);
    const questionTotal=instrument==="K1"?21:instrument==="K2"?24:0;
    const requestedQuestionIndex=body.currentQuestionIndex===undefined?body.currentStep:body.currentQuestionIndex;
    const currentQuestionIndex=requestedQuestionIndex===undefined
      ?(Number.isInteger(existing&&existing.currentQuestionIndex)?existing.currentQuestionIndex:0)
      :requestedQuestionIndex;
    if(!Number.isInteger(currentQuestionIndex)||currentQuestionIndex<0||currentQuestionIndex>=questionTotal)
      return jsonResponse({ok:false,message:"Posisi pertanyaan tidak valid."},400);
    const scoringResult=score(instrument,validation.answers);
    if(body.completed&&!scoringResult.complete){
      const missing=getMissingAnswerFields(instrument,validation.answers);
      return jsonResponse({ok:false,code:"ASSESSMENT_INCOMPLETE",message:"Pengisian belum lengkap. Lengkapi seluruh butir wajib sebelum mengirim hasil.",missingCount:missing.length},422);
    }
    const now=new Date().toISOString();
    const record={
      schemaVersion:"1.0.0",clientId,instrument,assessmentId:inv.assessmentId,
      status:body.completed?"completed":"draft",answers:validation.answers,scoringResult,
      currentQuestionIndex:body.completed?questionTotal-1:currentQuestionIndex,
      sections:buildSections(instrument,validation.answers,clientId,scoringResult),
      consent:{accepted:true,version:expectedConsentVersion,acceptedAt:existing?.consent?.acceptedAt||consent.acceptedAt||now},
      safetyProtocolVersion:instrument==="K1"?inv.safetyProtocolVersion:null,
      safetyCoverageConfirmedAt:instrument==="K1"?inv.safetyCoverageConfirmedAt:null,
      safetyAlertedAt:existing?.safetyAlertedAt||null,
      reportStatus:body.completed
        ?(existing?.reportStatus&&existing.reportStatus!=="draft"?existing.reportStatus:"submitted")
        :(existing?.reportStatus||"draft"),
      review:existing?.review||{examinerName:"",reviewNotes:"",checkedSafetyIds:[],status:"draft_for_examiner_review"},
      createdAt:existing?.createdAt||now,updatedAt:now,submittedAt:body.completed?(existing?.submittedAt||now):null
    };
    try{
      const persisted=await callClientAccessLock(clientId,env,{
        type:"client_record_hiv_assessment_record_save",clientId,instrument,assessmentId:inv.assessmentId,
        key,record,expectedUpdatedAt:existing&&existing.updatedAt?existing.updatedAt:null
      });
      if(!persisted||persisted.ok!==true){
        const reason=persisted&&persisted.reason;
        if(reason==="client_deleted")return jsonResponse({ok:false,code:"CLIENT_DELETED",message:"Akses asesmen sudah ditutup karena data klien sedang dihapus."},410);
        if(reason==="record_conflict"||reason==="already_completed")return jsonResponse({ok:false,code:"ASSESSMENT_WRITE_CONFLICT",message:"Data asesmen berubah atau sudah dikirim pada perangkat lain. Muat ulang sebelum melanjutkan."},409);
        if(reason==="client_not_found")return jsonResponse({ok:false,message:"Data klien tidak ditemukan. Jawaban tidak disimpan."},404);
        throw new Error("HIV_ASSESSMENT_RECORD_SAVE_FAILED");
      }
      await appendClinicalAudit(env,clientId,{user:"client"},"submit_hiv_psychosocial_"+instrument,[inv.assessmentId,body.completed?"completed":"draft"]);
    }catch(_){return jsonResponse({ok:false,message:"Jawaban belum berhasil disimpan. Periksa koneksi lalu coba kembali."},503);}
    const safetyPriority=scoringResult.flags.some(f=>f.id==="suicide_risk_protocol");
    if(instrument==="K1"&&safetyPriority&&!record.safetyAlertedAt&&typeof notifyCounselorOfEvent==="function"){
      try{
        await notifyCounselorOfEvent(env,{
          clientId,clientName:"Klien",sessionKey:"K1:"+inv.assessmentId,
          eventType:"hiv_k1_safety_review_required",severity:"urgent",
          title:"Perlu peninjauan keselamatan",
          body:"Ada respons K1 yang memerlukan tindak lanjut langsung. Buka dashboard konselor melalui sesi aman."
        });
        const currentForAlert=await env.ASESMEN_KV.get(key);
        const alertRecord=JSON.parse(currentForAlert||"null");
        if(alertRecord && alertRecord.clientId===clientId && alertRecord.assessmentId===inv.assessmentId){
          alertRecord.safetyAlertedAt=now;
          const alertPersisted=await callClientAccessLock(clientId,env,{
            type:"client_record_hiv_assessment_record_save",clientId,instrument,assessmentId:inv.assessmentId,
            key,record:alertRecord,expectedUpdatedAt:alertRecord.updatedAt||null
          });
          if(!alertPersisted||alertPersisted.ok!==true)throw new Error("HIV_SAFETY_ALERT_STATE_SAVE_FAILED");
          record.safetyAlertedAt=now;
        }
      }catch(_){}
    }
    return jsonResponse({ok:true,status:record.status,submittedAt:record.submittedAt,answeredCount:scoringResult.answeredCount,totalItems:scoringResult.totalItems,safetyPriority});
  }
  async function results(request,url,env) {
    if(!await authenticateCounselor(request,env))return jsonResponse({ok:false,message:"Login pemeriksa diperlukan."},401);
    const clientId=String(url.searchParams.get("clientId")||"").trim(),instrument=String(url.searchParams.get("instrument")||"").trim();
    if(!validClientId(clientId)||(instrument&&!["K1","K2"].includes(instrument)))return jsonResponse({ok:false,message:"ID klien atau filter instrumen tidak valid."},400);
    const prefix="hiv-psychosocial:"+clientId+":";
    let cursor,assessments=[];
    const seenCursors=new Set();
    try{
      do{
        const page=await env.ASESMEN_KV.list({prefix,limit:1000,cursor});
        if(!page||!Array.isArray(page.keys))throw new Error("HIV_RESULTS_PAGE_INVALID");
        for(const item of page.keys){
          if(!item||typeof item.name!=="string"||!item.name.startsWith(prefix))throw new Error("HIV_RESULTS_KEY_INVALID");
          const raw=await env.ASESMEN_KV.get(item.name);
          if(raw===null||raw===undefined)throw new Error("HIV_RESULTS_RECORD_MISSING");
          let record;
          try{record=JSON.parse(raw);}catch(_){throw new Error("HIV_RESULTS_RECORD_UNREADABLE");}
          if(!record||typeof record!=="object"||Array.isArray(record)||record.clientId!==clientId)throw new Error("HIV_RESULTS_RECORD_INVALID");
          if(!instrument||record.instrument===instrument)assessments.push(record);
        }
        if(page.list_complete===true)cursor=undefined;
        else{
          const nextCursor=page.cursor;
          if(typeof nextCursor!=="string"||!nextCursor||seenCursors.has(nextCursor))throw new Error("HIV_RESULTS_CURSOR_INVALID");
          seenCursors.add(nextCursor);
          cursor=nextCursor;
        }
      }while(cursor);
    }catch(_){return jsonResponse({ok:false,message:"Daftar hasil HIV/psikososial belum dapat dimuat lengkap dari penyimpanan."},503);}
    assessments.sort((a,b)=>String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")));
    let clientName="";try{clientName=String(JSON.parse(await env.ASESMEN_KV.get("client:"+clientId)||"{}").clientName||"");}catch(_){}
    return jsonResponse({ok:true,clientId,clientName,count:assessments.length,assessments});
  }
  async function review(request,env) {
    const actor=await authenticateCounselor(request,env);
    if(!actor)return jsonResponse({ok:false,message:"Sesi konselor tidak valid atau kedaluwarsa."},401);
    const parsed=await readJson(request,65536);
    if(parsed.error)return jsonResponse({ok:false,message:parsed.error},400);
    const body=parsed.body||{},clientId=String(body.clientId||"").trim(),instrument=String(body.instrument||"").trim(),assessmentId=String(body.assessmentId||"").trim();
    const examinerName=String(body.examinerName||"").trim(),reviewNotes=String(body.reviewNotes||"").trim();
    if(!validClientId(clientId)||!["K1","K2"].includes(instrument)||!/^[A-Za-z0-9_-]{8,80}$/.test(assessmentId))return jsonResponse({ok:false,message:"Identitas asesmen tidak valid."},400);
    if(examinerName.length<2||examinerName.length>160||reviewNotes.length>12000)return jsonResponse({ok:false,message:"Nama pemeriksa wajib 2–160 karakter; catatan maksimal 12.000 karakter."},400);
    if(!body.sections||typeof body.sections!=="object"||Array.isArray(body.sections)||Object.keys(body.sections).some(key=>!REPORT_KEYS.includes(key)))return jsonResponse({ok:false,message:"Struktur tujuh bagian laporan tidak valid."},400);
    const sections={};
    for(const key of REPORT_KEYS){if(typeof body.sections[key]!=="string"||body.sections[key].length>12000)return jsonResponse({ok:false,message:"Setiap bagian laporan harus berupa teks maksimal 12.000 karakter."},400);sections[key]=body.sections[key];}
    if(!Array.isArray(body.checkedSafetyIds)||body.checkedSafetyIds.length>3||body.checkedSafetyIds.some(id=>!SAFETY_IDS.includes(id)))return jsonResponse({ok:false,message:"Checklist keselamatan tidak valid."},400);
    const key="hiv-psychosocial:"+clientId+":"+instrument+":"+assessmentId;
    let record;try{record=JSON.parse(await env.ASESMEN_KV.get(key)||"null");}catch(_){return jsonResponse({ok:false,message:"Hasil asesmen tidak dapat dibaca."},500);}
    if(!record||record.status!=="completed"||!record.scoringResult)return jsonResponse({ok:false,message:"Jawaban lengkap belum dikirim atau hasil tidak ditemukan."},404);
    const rawStatus=String(record.reportStatus||"draft");
    let currentStatus=rawStatus;
    if(rawStatus==="draft"&&record.status==="completed")currentStatus="submitted";
    if(rawStatus==="final")currentStatus=record.finalizedAt&&String(record.review?.examinerName||"").trim()?"approved":"legacy_unverified";
    const action=String(body.action|| (body.reopen===true?"reopen":body.markFinal===true?"approve":"save"));
    const checked=[...new Set(body.checkedSafetyIds)],required=record.scoringResult.flags.map(flag=>flag.id).filter(id=>SAFETY_IDS.includes(id));
    const nextByAction={
      queue_review:{from:"submitted",to:"pending_review"},
      start_review:{from:"pending_review",to:"in_review"},
      approve:{from:"in_review",to:"approved"},
      archive:{from:"approved",to:"archived"},
      reopen:{from:"approved",to:"in_review"},
      reopen_legacy:{from:"legacy_unverified",to:"in_review"}
    };
    const transition=nextByAction[action];
    if(action==="save"){
      if(["approved","archived","legacy_unverified"].includes(currentStatus))return jsonResponse({ok:false,locked:true,message:"Laporan yang disetujui/diarsipkan terkunci. Buka kembali untuk ditinjau sebelum mengubahnya."},409);
    }else{
      const actualAction=action==="reopen"&&currentStatus==="legacy_unverified"?"reopen_legacy":action;
      const actualTransition=nextByAction[actualAction];
      if(!actualTransition||currentStatus!==actualTransition.from)return jsonResponse({ok:false,code:"REPORT_TRANSITION_INVALID",message:"Transisi status laporan tidak diizinkan dari tahap saat ini.",currentStatus},409);
      if(action==="reopen"&&(!String(body.reason||"").trim()||String(body.reason).length>1000))return jsonResponse({ok:false,code:"REOPEN_REASON_REQUIRED",message:"Alasan pembukaan kembali wajib dicatat."},400);
    }
    const markApproved=action==="approve"||body.markFinal===true;
    if(markApproved&&reviewNotes.length<10)return jsonResponse({ok:false,message:"Persetujuan memerlukan catatan pemeriksa minimal 10 karakter."},422);
    if(markApproved&&required.some(id=>!checked.includes(id)))return jsonResponse({ok:false,message:"Tinjau dan centang seluruh tindakan keselamatan yang relevan sebelum persetujuan."},422);
    if(markApproved&&REPORT_KEYS.some(key=>!sections[key].trim()))return jsonResponse({ok:false,code:"REPORT_INCOMPLETE",message:"Tujuh bagian laporan wajib terisi sebelum persetujuan.",emptySections:REPORT_KEYS.filter(key=>!sections[key].trim())},422);
    const expectedRecordUpdatedAt=record.updatedAt||null;
    const now=new Date().toISOString();
    record.sections=sections;
    record.review={
      examinerName,reviewNotes,checkedSafetyIds:checked,
      status:markApproved?"reviewed_by_examiner":"draft_for_examiner_review",
      reviewedAt:markApproved?now:(record.review&&record.review.reviewedAt||null),
      updatedAt:now,updatedBy:String(actor.user||"konselor").slice(0,120),
      reopenReason:action==="reopen"?String(body.reason||"").trim():record.review&&record.review.reopenReason||""
    };
    if(action==="save")record.reportStatus=currentStatus;
    else if(action==="reopen")record.reportStatus="in_review";
    else if(action==="reopen_legacy")record.reportStatus="in_review";
    else record.reportStatus=transition.to;
    if(markApproved){record.finalizedAt=now;record.finalizedBy=examinerName;}
    if(action==="reopen"||action==="reopen_legacy"){record.finalizedAt=null;record.finalizedBy="";record.archivedAt=null;}
    if(action==="archive")record.archivedAt=now;
    record.updatedAt=now;
    try{
      const persisted=await callClientAccessLock(clientId,env,{
        type:"client_record_hiv_assessment_record_save",clientId,instrument,assessmentId,key,record,
        expectedUpdatedAt:expectedRecordUpdatedAt
      });
      if(!persisted||persisted.ok!==true){
        const reason=persisted&&persisted.reason;
        if(reason==="client_deleted")return jsonResponse({ok:false,code:"CLIENT_DELETED",message:"Laporan tidak dapat diubah karena data klien sedang dihapus."},410);
        if(reason==="record_conflict")return jsonResponse({ok:false,code:"REPORT_WRITE_CONFLICT",message:"Hasil asesmen berubah selama proses peninjauan. Muat ulang sebelum menyimpan."},409);
        if(reason==="client_not_found")return jsonResponse({ok:false,message:"Data klien tidak ditemukan."},404);
        throw new Error("HIV_REPORT_SAVE_FAILED");
      }
      await appendClinicalAudit(env,clientId,actor,"transition_hiv_psychosocial_report",[instrument,assessmentId,action,record.reportStatus]);
    }catch(_){return jsonResponse({ok:false,message:"Laporan pemeriksa belum berhasil disimpan."},503);}
    return jsonResponse({ok:true,reportStatus:record.reportStatus,review:record.review,updatedAt:now,finalizedAt:record.finalizedAt||null,archivedAt:record.archivedAt||null});
  }
  async function deleteClientRecords(clientId,env) {
    if(!validClientId(clientId))throw new Error("HIV_CLIENT_ID_INVALID");
    let cursor;
    const seenLinkCursors=new Set();
    do{
      const page=await env.ASESMEN_KV.list({prefix:"hiv-psychosocial-link:",limit:1000,cursor});
      if(!page||!Array.isArray(page.keys))throw new Error("HIV_LINK_LIST_INVALID");
      for(const item of page.keys){
        if(!item||typeof item.name!=="string"||!item.name.startsWith("hiv-psychosocial-link:"))throw new Error("HIV_LINK_KEY_INVALID");
        const raw=await env.ASESMEN_KV.get(item.name);
        if(raw===null||raw===undefined)continue;
        let inv;
        try{inv=JSON.parse(raw);}catch(_){throw new Error("HIV_LINK_RECORD_UNREADABLE");}
        if(!inv||typeof inv!=="object"||Array.isArray(inv)||!validClientId(inv.clientId))throw new Error("HIV_LINK_RECORD_INVALID");
        if(inv.clientId!==clientId)continue;
        if(!["K1","K2"].includes(inv.instrument)||!/^[A-Za-z0-9_-]{8,80}$/.test(String(inv.assessmentId||"")))throw new Error("HIV_LINK_ACCESS_METADATA_INVALID");
        const revoked=await callClientAccessLock(lockName(inv),env,{type:"revoke"});
        if(!revoked||revoked.ok!==true||revoked.revoked!==true)throw new Error("HIV_LINK_ACCESS_REVOKE_FAILED");
        await env.ASESMEN_KV.delete(item.name);
      }
      if(page.list_complete===true)cursor=undefined;
      else{
        const nextCursor=page.cursor;
        if(typeof nextCursor!=="string"||!nextCursor||seenLinkCursors.has(nextCursor))throw new Error("HIV_LINK_LIST_CURSOR_INVALID");
        seenLinkCursors.add(nextCursor);
        cursor=nextCursor;
      }
    }while(cursor);

    cursor=undefined;
    const seenRecordCursors=new Set();
    const recordPrefix="hiv-psychosocial:"+clientId+":";
    do{
      const page=await env.ASESMEN_KV.list({prefix:recordPrefix,limit:1000,cursor});
      if(!page||!Array.isArray(page.keys))throw new Error("HIV_RECORD_LIST_INVALID");
      for(const item of page.keys){
        if(!item||typeof item.name!=="string"||!item.name.startsWith(recordPrefix))throw new Error("HIV_RECORD_KEY_INVALID");
        await env.ASESMEN_KV.delete(item.name);
      }
      if(page.list_complete===true)cursor=undefined;
      else{
        const nextCursor=page.cursor;
        if(typeof nextCursor!=="string"||!nextCursor||seenRecordCursors.has(nextCursor))throw new Error("HIV_RECORD_LIST_CURSOR_INVALID");
        seenRecordCursors.add(nextCursor);
        cursor=nextCursor;
      }
    }while(cursor);
    return true;
  }

  return {createLink,claim,get,save,results,review,deleteClientRecords};
}
