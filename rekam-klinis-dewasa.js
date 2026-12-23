(function () {
  "use strict";
  const sections = [
    {title:"Identitas & Persetujuan",fields:[
      ["recordNo","No. Rekam Klinis"],["examDate","Tanggal Pemeriksaan"],["psychologist","Nama Psikolog"],["license","No. SIPP / STR"],
      ["clientName","Nama Lengkap / Inisial"],["gender","Jenis Kelamin (Laki-laki / Perempuan)"],["birth","Tempat, Tanggal Lahir"],["age","Usia (tahun)"],
      ["education","Pendidikan Terakhir"],["marital","Status Pernikahan"],["occupation","Pekerjaan & Jabatan"],["ethnicity","Suku / Agama"],
      ["address","Alamat Domisili"],["phone","No. Telepon / HP"],["emergency","Kontak Darurat & Relasi"],["referralSource","Sumber Rujukan"],
      ["consent","Persetujuan klien: tujuan/prosedur, kerahasiaan, hak klien, dan penyimpanan rekam klinis"],
      ["clientSignature","Nama Lengkap & Tanda Tangan Klien"],["psychologistSignature","Nama Lengkap, Gelar & Tanda Tangan Psikolog"]
    ]},
    {title:"Keluhan Utama & Riwayat Penyakit Sekarang",fields:[
      ["chiefComplaint","A. Keluhan Utama (Kutipan Klien & Gejala yang Dirasakan)","long"],
      ["onset","B. Onset, Frekuensi, Durasi, dan Faktor Pencetus","long"],
      ["impact","C. Dampak terhadap Fungsi Sehari-hari & Upaya Penanganan Sebelumnya","long"]
    ]},
    {title:"Riwayat Hidup & Anamnesa Klinis",fields:[
      ["family","Riwayat Keluarga & Pola Asuh","long"],["educationWorkHistory","Riwayat Pendidikan & Pekerjaan","long"],
      ["relationships","Relasi Sosial & Romantis","long"],["medicalHistory","Riwayat Medis & Psikiatris (Termasuk Keluarga)","long"],
      ["substances","Riwayat Penggunaan Zat & Obat-obatan (Tidak ada / Rokok / Alkohol / Obat resep / Zat lain)"],
      ["suicideRisk","Skrining risiko: ide/percobaan bunuh diri (Tidak / Pasif / Aktif)"],
      ["harmRisk","Risiko menyakiti diri/orang lain (Tidak / Ya)"]
    ]},
    {title:"Pemeriksaan Status Mental (MSE)",fields:[
      ["appearance","Penampilan & Perilaku — kerapian, kontak mata, postur, aktivitas psikomotor","long"],
      ["mood","Mood & Afek — mood subjektif dan ekspresi afek","long"],
      ["speechThought","Pembicaraan & Proses Pikir — kecepatan, volume, koherensi, arus dan isi pikir","long"],
      ["perception","Persepsi — halusinasi / ilusi / depersonalisasi / derealisasi","long"],
      ["cognition","Fungsi Kognitif — orientasi, atensi, konsentrasi, memori jangka pendek & panjang","long"],
      ["insight","Tilikan (Insight) & Judgment — derajat tilikan (1–6) dan pengambilan keputusan","long"]
    ]},
    {title:"Administrasi Alat Tes & Hasil Asesmen Psikologis",fields:[
      ["test1","Alat tes 1 — Nama / Tanggal / Skor-Kategori / Interpretasi"],["test2","Alat tes 2 — Nama / Tanggal / Skor-Kategori / Interpretasi"],
      ["test3","Alat tes 3 — Nama / Tanggal / Skor-Kategori / Interpretasi"],["test4","Alat tes 4 — Nama / Tanggal / Skor-Kategori / Interpretasi"]
    ]},
    {title:"Formulasi Kasus (Model 4P) & Kesan Diagnosis",fields:[
      ["predisposing","Faktor Predisposisi — kerentanan biologis, pola asuh, trauma","long"],
      ["precipitating","Faktor Presipitasi — stresor akut pemicu masalah","long"],
      ["perpetuating","Faktor Perpetuasi — pola pikir/perilaku pemelihara gejala","long"],
      ["protective","Faktor Protektif — kekuatan klien & dukungan lingkungan","long"],
      ["diagnosis","Kesan Diagnosis Klinis (PPDGJ-III / ICD-11 / DSM-5-TR)","long"]
    ]},
    {title:"Rencana Intervensi & Tindak Lanjut",fields:[
      ["shortTerm","Target Terapi Jangka Pendek","long"],["longTerm","Target Terapi Jangka Panjang","long"],
      ["affirmativeSupport","Konteks & Kebutuhan Dukungan Afirmatif LGBTQ+ / HIV-IMS (berdasarkan persetujuan klien)","long"],
      ["therapy","Pendekatan / Teknik Terapi (CBT / ACT / Psikoedukasi / Mindfulness-Relaksasi / Lainnya)"],
      ["referralPrognosis","Rekomendasi / Rujukan & Prognosis (Baik / Cukup / Dubia)","long"]
    ]},
    {title:"Catatan Perkembangan Sesi (SOAP Note)",fields:[
      ["soapDate","Tanggal & Sesi Ke-"],["subjective","S (Subjective)","long"],["objective","O (Objective)","long"],
      ["assessment","A (Assessment)","long"],["plan","P (Plan)","long"]
    ]}
  ];
  const $ = id => document.getElementById(id);
  const esc = value => String(value == null ? "" : value).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fields = sections.flatMap(s => s.fields);
  let counselorReviewed = false;
  const fieldMap = Object.fromEntries(fields.map(f => [f[0],f[1]]));
  function status(message,error) {
    const n=$("record-status"); if(!n)return;
    n.textContent=message; n.classList.toggle("text-red-600",!!error); n.classList.toggle("text-slate-500",!error);
  }
  function readForm() {
    const data={};
    fields.forEach(f=>{const n=$("record-"+f[0]); if(n)data[f[0]]=n.value;});
    return data;
  }
  function fillForm(data) {
    fields.forEach(f=>{const n=$("record-"+f[0]); if(n)n.value=data&&data[f[0]]!=null?data[f[0]]:"";});
  }
  function renderForm() {
    const host=$("adult-record-fields"); if(!host)return;
    host.innerHTML=sections.map((s,i)=>'<section class="rounded-xl border border-slate-200 bg-white p-4 space-y-3"><h4 class="font-bold text-sm text-[#203D60]">'+(i+1)+'. '+esc(s.title)+'</h4><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">'+s.fields.map(f=>{
      const multi=f[2]==="long" || ["consent","address","diagnosis","referralPrognosis"].includes(f[0]);
      return '<label class="block text-xs font-semibold text-slate-700">'+esc(f[1])+(multi?'<textarea id="record-'+f[0]+'" rows="'+(f[2]==="long"?3:2)+'" maxlength="6000" class="mt-1 glass-input w-full rounded-lg p-2.5 text-sm font-normal"></textarea>':'<input id="record-'+f[0]+'" maxlength="1200" class="mt-1 glass-input w-full rounded-lg p-2.5 text-sm font-normal"/>')+'</label>';
    }).join("")+'</div></section>').join("");
  }
  function collectAllSessionScores() {
    const record = state.serverRecord || {};
    const submissions = record.submissions || {};
    const completed = Array.isArray(record.completedSessions) ? record.completedSessions : [];
    if (!["sesi1","sesi2","sesi3"].every(key => completed.includes(key) && submissions[key] && submissions[key].answers)) return null;
    const scores = {};
    ["sesi1","sesi2","sesi3"].forEach(sessionKey => {
      const submission = submissions[sessionKey];
      const answers = submission.answers || {};
      const ids = (SESSION_CONFIG[sessionKey] && SESSION_CONFIG[sessionKey].instruments) || [];
      ids.forEach(id => {
        const inst = INSTRUMENTS && INSTRUMENTS[id];
        const values = answers[id];
        if (!inst || typeof inst.score !== "function" || !Array.isArray(values)) return;
        const complete = inst.type === "dual-parent"
          ? values.length === inst.items.length && values.every(pair => pair && typeof pair.ibu === "number" && typeof pair.ayah === "number")
          : values.length === inst.items.length && values.every(value => typeof value === "number" && Number.isFinite(value));
        if (!complete) return;
        if (inst.type === "dual-parent") scores[id] = inst.score(values);
        else if (inst.type === "bullying") scores[id] = inst.score(values.map(value => value == null ? 0 : value), submission.bullyingContextAnswers || []);
        else scores[id] = inst.score(values.map(value => value == null ? 0 : value));
      });
    });
    return Object.keys(scores).length ? scores : null;
  }
  function buildSessionInstrumentContext(sessionKey, submission) {
    const answers=submission && submission.answers || {};
    const ids=(SESSION_CONFIG[sessionKey] && SESSION_CONFIG[sessionKey].instruments) || [];
    return ids.map(id=>{
      const inst=INSTRUMENTS && INSTRUMENTS[id], values=answers[id];
      if(!inst || !Array.isArray(values)) return null;
      const complete=values.length===inst.items.length && values.every(v=>typeof v==="number" || (v && typeof v==="object"));
      if(!complete) return {id,title:inst.title||id,completion:"Belum lengkap"};
      const items=inst.items.map((item,index)=>{
        const q=typeof item==="string"?item:(item.text||item.question||JSON.stringify(item));
        const value=values[index];
        if(value && typeof value==="object") return {question:q,response:value};
        const option=(inst.scale||[]).find(x=>x.value===value);
        return {question:q,response:option?option.label:value};
      });
      let score=null;
      try {
        if(inst.type==="bullying") score=inst.score(values.map(v=>v==null?0:v),submission.bullyingContextAnswers||[]);
        else if(inst.type==="dual-parent") score=inst.score(values);
        else if(values.every(v=>typeof v==="number")) score=inst.score(values);
      } catch (_) {}
      return {id,title:inst.title||id,items,score:score?{display:score.display||"",level:score.level||""}:null};
    }).filter(Boolean);
  }

  async function load() {
    if(!state.counselorToken || !state.clientId){status("Login konselor dan pilih ID klien terlebih dahulu.",true);return;}
    status("Memuat rekam klinis "+state.clientId+"...");
    try{
      const sessionKey=state.meta.activeSessionKey||"sesi1";
      const r=await fetch("/api/adult-clinical-record?clientId="+encodeURIComponent(state.clientId)+"&sessionKey="+encodeURIComponent(sessionKey),{headers:{Authorization:"Bearer "+state.counselorToken}});
      const d=await r.json(); if(!r.ok||!d.ok)throw Error(d.message||"Gagal memuat data.");
      const savedData=d.record&&d.record.data||{};
      fillForm(savedData);
      const affirmative=state.serverRecord&&state.serverRecord.lgbtqAffirmative;
      const affirmativeField=$("record-affirmativeSupport");
      if(affirmativeField&&!String(savedData.affirmativeSupport||"").trim()&&window.LgbtqAffirmativeModule&&affirmative&&affirmative.enabled===true&&affirmative.consentConfirmed===true){
        affirmativeField.value=window.LgbtqAffirmativeModule.buildLgbtqApaSummaryText(affirmative)+"\n\nTINDAK LANJUT: Tinjau bersama klien, verifikasi kebutuhan saat sesi, dan rumuskan intervensi sesuai preferensi serta persetujuan klien. Jangan menyimpulkan diagnosis atau risiko dari ringkasan ini.";
      }
      // Rekam Klien is a professional-authored workspace. Legacy AI draft metadata
      // is intentionally ignored; only an explicit professional review marker unlocks printing.
      counselorReviewed = Boolean(d.record && d.record.reviewStatus === "reviewed" && d.record.reviewedAt && d.record.reviewedBy);
      status(counselorReviewed
        ? "Rekam klinis tersimpan dan telah ditinjau profesional."
        : (d.record && d.record.updatedAt
          ? "Rekam klinis tersimpan. Tinjau ulang lalu simpan untuk mencatat pemeriksaan profesional sebelum mencetak."
          : "Formulir rekam klinis siap diisi. Hasil asesmen sementara tersedia terpisah pada menu Hasil Asesmen."));
    }catch(e){status(e.message,true);}
  }
  async function save() {
    if(!state.counselorToken||!state.clientId){status("Login konselor diperlukan.",true);return;}
    const b=$("btn-save-adult-record"); b.disabled=true; b.textContent="Menyimpan...";
    try{
      const r=await fetch("/api/adult-clinical-record",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+state.counselorToken},body:JSON.stringify({clientId:state.clientId,sessionKey:state.meta.activeSessionKey||"sesi1",data:readForm()})});
      const d=await r.json(); if(!r.ok||!d.ok)throw Error(d.message||"Gagal menyimpan.");
      counselorReviewed = true;
      status("Rekam klinis tersimpan dan ditandai telah ditinjau konselor "+new Date(d.record.updatedAt).toLocaleString("id-ID")+" • "+state.clientId+".");
    }catch(e){status(e.message,true);}
    finally{b.disabled=false;b.textContent="Simpan Rekam Klinis";}
  }
  function printable() {
    if (!counselorReviewed) { status("Simpan terlebih dahulu setelah memeriksa dan menyempurnakan seluruh kolom. Pencetakan dikunci sampai peninjauan konselor tercatat.",true); return; }
    const data=readForm(), client=state.clientId||"—";
    const pages=[
      {title:"LEMBAR PERSETUJUAN TINDAKAN PSIKOLOGIS (INFORMED CONSENT)",sub:"Formulir Standar Praktik Psikologi Klinis — Klien Dewasa (Mengacu pada Kode Etik Psikologi Indonesia)",body:
      '<div class="meta"><div><b>No. Rekam Klinis</b>'+esc(data.recordNo)+'</div><div><b>Tanggal Pemeriksaan</b>'+esc(data.examDate)+'</div><div><b>Nama Psikolog</b>'+esc(data.psychologist)+'</div><div><b>No. SIPP / STR</b>'+esc(data.license)+'</div></div><div class="consent"><b>PERNYATAAN PERSETUJUAN KLIEN</b><p>Saya yang bertanda tangan di bawah ini menyatakan bahwa saya telah menerima penjelasan yang jelas dan memahami sepenuhnya hal-hal berikut terkait layanan asesmen dan/atau intervensi psikologi klinis:</p><ul><li><b>Tujuan & Prosedur:</b> Layanan ini meliputi wawancara klinis, observasi, administrasi tes psikologis, dan/atau konseling/psikoterapi sesuai kebutuhan klinis saya.</li><li><b>Kerahasiaan Data:</b> Seluruh informasi, rekaman, dan hasil pemeriksaan bersifat rahasia dan dilindungi oleh Kode Etik Psikologi Indonesia. Data tidak akan dibuka kepada pihak lain tanpa persetujuan tertulis dari saya, kecuali dalam kondisi darurat yang mengancam keselamatan jiwa saya atau orang lain, dugaan kekerasan/penelantaran yang diatur undang-undang, atau perintah pengadilan.</li><li><b>Hak Klien:</b> Saya berhak mengajukan pertanyaan mengenai prosedur, menolak alat tes atau intervensi tertentu, serta menghentikan partisipasi saya kapan saja dengan mendiskusikan konsekuensi klinisnya bersama psikolog.</li><li><b>Penyimpanan Rekam Klinis:</b> Dokumen rekam psikologis ini disimpan secara aman oleh psikolog/instansi layanan sesuai ketentuan masa simpan rekam medis/psikologis yang berlaku.</li></ul><p>Dengan menandatangani formulir ini, saya secara sadar dan tanpa paksaan menyetujui untuk mengikuti proses asesmen dan/atau intervensi psikologis.</p><div class="sign"><div>Klien yang Memberikan Persetujuan<br><br><br>( '+esc(data.clientSignature)+' )<br><i>Nama Lengkap & Tanda Tangan</i></div><div>Psikolog Pemeriksa<br><br><br>( '+esc(data.psychologistSignature)+' )<br><i>Nama Lengkap, Gelar & Tanda Tangan</i></div></div></div><h2>1. IDENTITAS DEMOGRAFIS KLIEN</h2><table><tr><th>Nama Lengkap / Inisial</th><td>'+esc(data.clientName)+'</td><th>Jenis Kelamin</th><td>'+esc(data.gender)+'</td></tr><tr><th>Tempat, Tanggal Lahir</th><td>'+esc(data.birth)+'</td><th>Usia</th><td>'+esc(data.age)+' Tahun</td></tr><tr><th>Pendidikan Terakhir</th><td>'+esc(data.education)+'</td><th>Status Pernikahan</th><td>'+esc(data.marital)+'</td></tr><tr><th>Pekerjaan & Jabatan</th><td>'+esc(data.occupation)+'</td><th>Suku / Agama</th><td>'+esc(data.ethnicity)+'</td></tr><tr><th>Alamat Domisili</th><td colspan="3">'+esc(data.address)+'</td></tr><tr><th>No. Telepon / HP</th><td>'+esc(data.phone)+'</td><th>Kontak Darurat & Relasi</th><td>'+esc(data.emergency)+'</td></tr><tr><th>Sumber Rujukan</th><td colspan="3">'+esc(data.referralSource)+'</td></tr></table>'},
      {title:"LEMBAR ASESMEN PSIKOLOGIS KLINIS (KLIEN DEWASA)",sub:"Bagian II: Anamnesa Klinis, Status Mental, dan Hasil Pemeriksaan Psikologis",body:
      '<h2>2. KELUHAN UTAMA & RIWAYAT PENYAKIT SEKARANG</h2>'+box("A. Keluhan Utama (Kutipan Klien & Gejala yang Dirasakan",data.chiefComplaint)+box("B. Onset, Frekuensi, Durasi, dan Faktor Pencetus (Precipitating Factors)",data.onset)+box("C. Dampak terhadap Fungsi Sehari-hari (Pekerjaan, Sosial, Perawatan Diri) & Upaya Penanganan Sebelumnya",data.impact)+'<h2>3. RIWAYAT HIDUP & ANAMNESA KLINIS</h2>'+rows([["Riwayat Keluarga & Pola Asuh",data.family],["Riwayat Pendidikan & Pekerjaan",data.educationWorkHistory],["Relasi Sosial & Romantis",data.relationships],["Riwayat Medis & Psikiatris (Termasuk Keluarga)",data.medicalHistory],["Riwayat Penggunaan Zat & Obat-obatan",data.substances],["Skrining Risiko Klinis",(data.suicideRisk||"")+" | Risiko menyakiti diri/orang lain: "+(data.harmRisk||"")]])+'<h2>4. PEMERIKSAAN STATUS MENTAL (MENTAL STATUS EXAMINATION)</h2>'+rows([["Penampilan & Perilaku",data.appearance],["Mood & Afek",data.mood],["Pembicaraan & Proses Pikir",data.speechThought]])},
      {title:"LEMBAR ASESMEN PSIKOLOGIS KLINIS (KLIEN DEWASA)",sub:"Pemeriksaan Status Mental — Lanjutan",body:rows([["Persepsi",data.perception],["Fungsi Kognitif",data.cognition],["Tilikan (Insight) & Judgment",data.insight]])},
      {title:"LEMBAR ASESMEN PSIKOLOGIS KLINIS (KLIEN DEWASA)",sub:"Hasil Pemeriksaan, Formulasi Kasus, dan Rencana Intervensi",body:
      '<h2>5. ADMINISTRASI ALAT TES & HASIL ASESMEN PSIKOLOGIS</h2><table><tr><th>Nama Alat Tes</th><th>Tanggal</th><th>Skor / Kategori</th><th>Interpretasi Klinis Singkat</th></tr>'+[data.test1,data.test2,data.test3,data.test4].map(v=>'<tr><td colspan="4">'+esc(v)+'</td></tr>').join("")+'</table><h2>6. FORMULASI KASUS (MODEL 4P) & KESAN DIAGNOSIS</h2>'+rows([["Faktor Predisposisi",data.predisposing],["Faktor Presipitasi",data.precipitating],["Faktor Perpetuasi",data.perpetuating],["Faktor Protektif",data.protective],["Kesan Diagnosis Klinis",data.diagnosis]])+'<h2>7. RENCANA INTERVENSI & TINDAK LANJUT</h2>'+rows([["Target Terapi Jangka Pendek",data.shortTerm],["Target Terapi Jangka Panjang",data.longTerm],["Pendekatan / Teknik Terapi",data.therapy],["Rekomendasi / Rujukan & Prognosis",data.referralPrognosis]])+'<h2>8. CATATAN PERKEMBANGAN SESI (SOAP NOTE)</h2>'+rows([["Tanggal & Sesi Ke-",data.soapDate],["S (Subjective)",data.subjective],["O (Objective)",data.objective]])},
      {title:"LEMBAR ASESMEN PSIKOLOGIS KLINIS (KLIEN DEWASA)",sub:"Catatan Perkembangan Sesi — SOAP Note (Lanjutan)",body:rows([["A (Assessment)",data.assessment],["P (Plan)",data.plan]])}
    ];
    function box(label,value){return '<div class="writebox"><b>'+label+'</b><p>'+esc(value).replace(/\n/g,"<br>")+'</p></div>';}
    function rows(items){return '<table class="rows">'+items.map(x=>'<tr><th>'+esc(x[0])+'</th><td>'+esc(x[1]).replace(/\n/g,"<br>")+'</td></tr>').join("")+'</table>';}
    const doc='<!doctype html><html><head><meta charset="utf-8"><title>Rekam Psikologis Klinis - '+esc(client)+'</title><style>@page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;font:9pt Arial,sans-serif;color:#253247}.page{width:210mm;height:297mm;padding:9mm 8mm 10mm;position:relative;overflow:hidden;page-break-after:always;background:white}.page:last-child{page-break-after:auto}.head{color:#203f83;font-size:15pt;font-weight:800;line-height:1.2;border-bottom:2px solid #31538d;padding-bottom:5mm;margin-bottom:2mm}.sub{font-size:9pt;color:#5b6472;margin-bottom:5mm}h2{font-size:10pt;background:#234487;color:#fff;padding:2.2mm 3mm;margin:4mm 0 2mm;border-radius:1mm}table{width:100%;border-collapse:collapse;font-size:8.2pt;margin:2mm 0 4mm}th,td{border:1px solid #c7d0da;padding:2.1mm;vertical-align:top}th{background:#f0f3f7;color:#354255;text-align:left;font-weight:700}.meta{display:grid;grid-template-columns:1fr 1fr;border:1px solid #c7d0da;margin-bottom:4mm}.meta div{padding:2mm;border:1px solid #d1d9e2;min-height:9mm}.meta b{display:inline-block;width:44%}.consent{border:1.5px solid #536273;padding:4mm;margin:3mm 0}.consent p,.consent li{line-height:1.35;margin:2mm 0}.consent ul{padding-left:5mm}.sign{display:grid;grid-template-columns:1fr 1fr;text-align:center;margin-top:5mm;line-height:1.4}.sign i{font-style:italic}.writebox{border:1px solid #ccd4dd;margin:2mm 0;padding:3mm;min-height:24mm}.writebox b{color:#28477e}.writebox p{white-space:normal;min-height:9mm;line-height:1.35}.rows th{width:30%}.rows td{height:13mm;white-space:pre-wrap;line-height:1.3}.foot{position:absolute;bottom:4mm;left:8mm;right:8mm;color:#7a7f87;font-size:7pt;display:flex;justify-content:space-between}.page3 .rows td{height:18mm}.page4 .rows td{height:13mm}@media screen{body{background:#e5e7eb}.page{margin:10px auto;box-shadow:0 2px 12px #0002}}@media print{.page{margin:0;box-shadow:none}}</style></head><body>'+pages.map((p,i)=>'<section class="page page'+(i+1)+'"><div class="head">'+p.title+'</div><div class="sub">'+p.sub+'</div>'+p.body+'<div class="foot"><span>RAHASIA — REKAM PSIKOLOGIS KLINIS</span><span>Halaman '+(i+1)+' dari 5</span></div></section>').join("")+'<script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>';
    const win=window.open("","_blank"); if(!win){status("Izinkan pop-up untuk membuat PDF.",true);return;} win.document.open();win.document.write(doc);win.document.close();
  }
  function init(){
    renderForm();
    window.openAdultClinicalRecord = load;
    fields.forEach(f=>{ const node=$("record-"+f[0]); node?.addEventListener("input",()=>{ counselorReviewed=false; }); });
    $("btn-close-adult-record")?.addEventListener("click",()=>{$("adult-record-panel").classList.add("hidden");});
    $("btn-save-adult-record")?.addEventListener("click",save);
    $("btn-generate-adult-record")?.addEventListener("click",printable);
    document.addEventListener("click",e=>{if(e.target&&e.target.id==="btn-new-client-id")setTimeout(()=>{if(!$("adult-record-panel").classList.contains("hidden"))load();},300);});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();