(() => {
  "use strict";
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const fmtDate = value => { if (!value) return "Tidak tercatat"; const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"}); };
  const fmtScore = value => Number.isFinite(Number(value)) ? Number(value).toLocaleString("id-ID",{maximumFractionDigits:2}) : "—";
  const token = () => {
    try { const stored=sessionStorage.getItem("asesmen_counselor_token") || ""; if(stored)return stored; } catch (_) {}
    try { return typeof state!=="undefined" ? String(state.counselorToken||"") : ""; } catch (_) { return ""; }
  };
  async function api(path) {
    const response = await fetch(path,{headers:{Authorization:"Bearer "+token()},cache:"no-store"});
    const data = await response.json().catch(()=>({}));
    if (!response.ok || data.ok !== true) throw new Error(data.message || "Data laporan tidak dapat dimuat.");
    return data;
  }
  function panel(title, body, cls="") {
    return '<section class="panel '+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
  }
  function para(value, empty="Belum ada data yang tercatat.") {
    const text = String(value || "").trim();
    return '<p class="pre">'+(text ? esc(text) : '<span class="muted">'+esc(empty)+'</span>')+'</p>';
  }
  function table(headers, rows, className="") {
    if (!rows.length) return '<p class="muted">Belum ada hasil yang dapat ditampilkan.</p>';
    const tableClass = className ? ' class="'+esc(className)+'"' : "";
    return '<table'+tableClass+'><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
  }
  function legacyInstrumentRows(record) {
    const rows=[];
    Object.entries(record.questionnaires||{}).forEach(([sessionKey,submission])=>{
      if(!submission || submission.completed!==true) return;
      const ids=(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey])?SESSION_CONFIG[sessionKey].instruments:[];
      ids.forEach(id=>{
        const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null, values=(submission.answers||{})[id];
        if(!inst || inst.administrationMode==="examiner-only" || typeof inst.score!=="function" || !Array.isArray(values)) return;
        const complete=inst.type==="age-chronology"
          ? values.length===inst.items.length&&values.every(x=>Array.isArray(x)&&((x.length===1&&(x[0]===-1||x[0]===0))||(x.length>0&&x.every(age=>Number.isInteger(age)&&age>=1&&age<=18))))
          : inst.type==="dual-parent"
          ? values.length===inst.items.length&&values.every(x=>x&&typeof x.ibu==="number"&&typeof x.ayah==="number")
          : inst.type==="free-text"
            ? values.length===inst.items.length&&values.every(x=>typeof x==="string"&&x.length<=(inst.maxLength||2000))
            : values.length===inst.items.length&&values.every(x=>typeof x==="number"&&Number.isFinite(x));
        if(!complete)return;
        try{
          const score=inst.type==="bullying"?inst.score(values,submission.bullyingContextAnswers||[]):inst.score(values);
          rows.push([esc(inst.shortName||id),esc(sessionKey.toUpperCase()),esc(score.display||"Skor tersedia"),esc(score.level||"Deskriptif"),esc(fmtDate(submission.savedAt))]);
        }catch(_){}
      });
    });
    return rows;
  }
  function session25NarrativeSections(record) {
    const submission = record && record.questionnaires && record.questionnaires.sesi25;
    if (!submission || submission.completed !== true) return "";
    const ids = ["SSCT-SACKS-60-ID", "SCT-EKSPLORASI-08", "NARASI-TEMATIK-04"];
    const sections = [];
    ids.forEach(id => {
      const instrument = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
      const answers = submission.answers && submission.answers[id];
      if (!instrument || instrument.type !== "free-text" || !Array.isArray(instrument.items) ||
          !Array.isArray(answers) || answers.length !== instrument.items.length) return;
      const rows = instrument.items.map((item, index) => {
        const prompt = item && typeof item === "object"
          ? (item.prompt || item.text || item.label || ("Butir " + (index + 1)))
          : (item || ("Butir " + (index + 1)));
        const answer = typeof answers[index] === "string" ? answers[index].trim() : "";
        return '<article class="recommend"><h3>' + esc("Butir " + (index + 1) + " · " + prompt) + '</h3>' +
          para(answer, "Dilewati / tidak ada jawaban.") + '</article>';
      }).join("");
      const score = typeof instrument.score === "function" ? instrument.score(answers) : null;
      const status = score && score.display ? '<p class="muted">' + esc(score.display) + '</p>' : "";
      sections.push('<section><h3>' + esc(instrument.title || instrument.shortName || id) + '</h3>' +
        status + rows + '</section>');
    });
    if (!sections.length) return "";
    return panel("Jawaban Naratif Sesi 25", sections.join("") +
      '<p class="muted">Jawaban ditampilkan sebagaimana diisi klien. TAT memerlukan kartu stimulus resmi yang ditampilkan pemeriksa. SSCT menampilkan 60 respons dan pemetaan 15 daerah sikap; rating 0/1/2/X wajib ditetapkan pemeriksa, tidak dihitung otomatis. SCT yang tersedia tetap formulir eksploratif terpisah. Narasi bukan bukti kejadian atau trauma dan tidak menghasilkan diagnosis. Interpretasi memerlukan inquiry serta konfirmasi kontekstual.</p>');
  }
  function session25TatExaminerSection(tat) {
    const record=tat && tat.record;
    if(!record || record.instrumentId!=="TAT-ADMIN-20" || record.administrationMode!=="examiner-administered" || !Array.isArray(record.slots)) return "";
    const rows=record.slots.map(slot=>{
      const status=slot.status==="completed"?"Selesai dicatat":slot.status==="skipped"?"Dilewati":"Belum diadministrasikan";
      return '<article class="recommend"><h3>Slot '+esc(slot.index)+' · Kode '+esc(slot.cardCode||"Tidak tercatat")+' · '+esc(status)+'</h3>'+
        '<p><b>Varian:</b> '+esc(slot.variant||"Tidak tercatat")+' · <b>Waktu reaksi:</b> '+esc(slot.reactionTimeSeconds==null?"Tidak tercatat":fmtScore(slot.reactionTimeSeconds)+" detik")+'</p>'+
        '<h4>Transkrip verbatim</h4>'+para(slot.narrative)+
        '<h4>Observasi nonverbal / intonasi</h4>'+para(slot.observations)+
        '<h4>Inquiry dan respons</h4>'+para(slot.inquiryNotes)+
        '<h4>Catatan Needs–Press–Afek</h4>'+para(slot.needsPressAffectNotes)+'</article>';
    }).join("");
    return panel("Catatan Administrasi TAT oleh Pemeriksa",'<p><b>Pemeriksa:</b> '+esc(record.examinerName||"Tidak tercatat")+' · <b>Tanggal:</b> '+esc(fmtDate(record.sessionDate))+'</p>'+
      '<p><b>Revisi arsip:</b> '+esc(record.revision)+' · <b>Terakhir diperbarui:</b> '+esc(fmtDate(record.updatedAt))+'</p>'+rows+
      para(record.examinerNotes,"Tidak ada catatan umum sesi.")+
      '<p class="muted">Bagian ini merupakan dokumentasi administratif dan narasi verbatim/observasi. Tidak ada skor, inferensi proyektif, kesimpulan tentang trauma/alam bawah sadar, atau diagnosis otomatis. Interpretasi, bila dilakukan, harus ditetapkan pemeriksa berwenang berdasarkan protokol dan sumber data lain.</p>');
  }
  const SSCT_REPORT_AREAS=[
    ["Sikap terhadap Ibu",[14,29,44,59]],["Sikap terhadap Ayah",[1,16,31,46]],
    ["Sikap terhadap Unit Keluarga",[12,27,42,57]],["Sikap terhadap Wanita",[10,25,40,55]],
    ["Sikap terhadap Hubungan Heteroseksual",[11,26,41,56]],["Sikap terhadap Teman dan Kenalan",[8,23,38,53]],
    ["Sikap terhadap Atasan / Figur Otoritas",[6,21,36,51]],["Sikap terhadap Bawahan",[4,19,34,48]],
    ["Sikap terhadap Teman Sejawat / Rekan Kerja",[13,28,43,58]],["Ketakutan-ketakutan",[7,22,37,52]],
    ["Perasaan Bersalah",[15,30,45,60]],["Sikap terhadap Kemampuan Diri",[2,17,32,47]],
    ["Sikap terhadap Masa Lalu",[9,24,39,54]],["Sikap terhadap Masa Depan",[5,20,35,50]],
    ["Tujuan Hidup dan Cita-cita",[3,18,33,49]]
  ];
  function session25SsctExaminerSection(ssct,clientRecord) {
    const review=ssct&&ssct.record;
    if(!review||review.instrumentId!=="SSCT-SACKS-60-ID"||!Array.isArray(review.ratings)||review.ratings.length!==60) return "";
    const answers=clientRecord&&clientRecord.questionnaires&&clientRecord.questionnaires.sesi25&&clientRecord.questionnaires.sesi25.answers&&clientRecord.questionnaires.sesi25.answers["SSCT-SACKS-60-ID"];
    const labels={"2":"2 · Sangat terganggu","1":"1 · Cukup / agak terganggu","0":"0 · Tidak terganggu","X":"X · Tidak dapat diidentifikasi / bukti tidak cukup","":"Belum dinilai"};
    const sections=SSCT_REPORT_AREAS.map(([name,items],i)=>{
      const rows=items.map(itemNo=>{
        const rating=review.ratings.find(x=>x.itemNo===itemNo);
        const response=Array.isArray(answers)&&typeof answers[itemNo-1]==="string"?answers[itemNo-1]:"";
        return "<tr><td>"+esc(itemNo)+"</td><td>"+para(response,"Tidak ada respons klien tersimpan.")+"</td><td>"+esc(labels[rating?rating.rating:""]||"Rating tidak valid")+"</td></tr>";
      }).join("");
      return "<section><h3>"+esc((i+1)+". "+name)+"</h3><table><thead><tr><th>Butir</th><th>Respons klien</th><th>Rating pemeriksa</th></tr></thead><tbody>"+rows+"</tbody></table>"+para(Array.isArray(review.areaNotes)?review.areaNotes[i]:"","Tidak ada catatan inquiry untuk daerah sikap ini.")+"</section>";
    }).join("");
    return panel("Rating Pemeriksa SSCT — 15 Daerah Sikap",'<p><b>Pemeriksa:</b> '+esc(review.examinerName||"Tidak tercatat")+' · <b>Revisi:</b> '+esc(review.revision)+' · <b>Terakhir diperbarui:</b> '+esc(fmtDate(review.updatedAt))+'</p>'+sections+para(review.examinerNotes,"Tidak ada catatan umum pemeriksa.")+
      '<p class="muted">Rating per respons dimasukkan secara manual oleh pemeriksa. Dokumen tidak menjumlahkan rating, membuat kategori total, atau menghasilkan interpretasi/diagnosis otomatis. Telaah profesional harus mempertimbangkan inquiry, konteks, observasi, dan keterbatasan instrumen.</p>');
  }
  function session25TraumaDetailSections(record) {
    const submission = record && record.questionnaires && record.questionnaires.sesi25;
    if (!submission || submission.completed !== true) return "";
    const answers = submission.answers || {};
    const ids = ["ACE-IQ-ID-29", "CECAQ-ID-WORKING", "MACE-52-WORKING-ID"];
    const sections = [];
    ids.forEach(id => {
      const instrument = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
      const values = answers[id];
      if (!instrument || !Array.isArray(instrument.items) || !Array.isArray(values) ||
          values.length !== instrument.items.length) return;
      const rows = instrument.items.map((prompt, index) => {
        let response = "Tidak ada respons tersimpan.";
        if (id === "ACE-IQ-ID-29" || id === "CECAQ-ID-WORKING") {
          const value = values[index];
          const scale = Array.isArray(instrument.itemScales && instrument.itemScales[index])
            ? instrument.itemScales[index] : instrument.scale;
          const option = Array.isArray(scale) ? scale.find(item => item.value === value) : null;
          response = option ? option.label : "Respons tidak tersedia / perlu verifikasi.";
        } else {
          const ages = values[index];
          if (Array.isArray(ages) && ages.length === 1 && ages[0] === -1) {
            response = "Tidak ingin menjawab";
          } else if (Array.isArray(ages) && ages.length === 1 && ages[0] === 0) {
            response = "Tidak pernah / tidak ada usia yang sesuai (pilihan aplikasi)";
          } else if (Array.isArray(ages) && ages.every(age => Number.isInteger(age) && age >= 1 && age <= 18)) {
            response = ages.length ? "Usia " + ages.join(", ") : "Tidak ada respons; butir belum lengkap.";
          }
        }
        return "<tr><td>" + esc(String(index + 1)) + "</td><td>" + esc(prompt) + "</td><td>" + esc(response) + "</td></tr>";
      }).join("");
      const title = instrument.title || instrument.shortName || id;
      const note = id === "MACE-52-WORKING-ID"
        ? '<p class="muted">Kronologi ini adalah laporan retrospektif. “Tidak pernah / tidak ada usia yang sesuai” dan “Tidak ingin menjawab” merupakan tambahan aplikasi, bukan kategori respons asli MACE-52. Usia kosong tidak diterima pada pengiriman akhir.</p>'
        : '<p class="muted">Jawaban ditampilkan sesuai pilihan klien. Opsi “Tidak ingin menjawab” merupakan tambahan aplikasi. Ringkasan tidak membuktikan kejadian dan bukan diagnosis.</p>';
      sections.push("<section><h3>" + esc(title) + '</h3><table><thead><tr><th>No.</th><th>Butir</th><th>Respons</th></tr></thead><tbody>' + rows + "</tbody></table>" + note + "</section>");
    });
    return sections.length ? panel("Rincian Jawaban ACE-IQ, CECA.Q, dan MACE-52", sections.join("")) : "";
  }
  function newAssessmentRows(records) {
    const rows=[];
    (records||[]).forEach((record,index)=>{
      const score=record.scoringResult||{};
      const title=record.title||record.sessionLabel||record.sessionKey||("Asesmen "+(index+1));
      const sessions=Array.isArray(score.sessions)?score.sessions:[];
      if(sessions.length){
        sessions.forEach(session=>(session.domains||[]).forEach(domain=>{
          rows.push([esc(domain.label||domain.domainId||title),esc(session.sessionKey||"Arsip"),esc(domain.scoreEligible?String(domain.rawSum)+" / "+String(domain.maxScore):"Belum lengkap"),esc(domain.level||"Perlu ditinjau")+(domain.percentage===null||domain.percentage===undefined?"":" · "+domain.percentage+"%"),esc(fmtDate(record.submittedAt))]);
        }));
      } else {
        const detail=Array.isArray(score.instruments)?score.instruments:Array.isArray(score.results)?score.results:Array.isArray(score.dimensions)?score.dimensions:[];
        if(detail.length){
          detail.forEach(item=>rows.push([esc(item.title||item.instrument||item.label||title),esc(record.sessionKey||record.session||"Arsip"),esc(item.display||item.scoreDisplay||item.score||"Tersedia"),esc(item.category||item.level||item.interpretation||"Perlu ditinjau"),esc(fmtDate(record.submittedAt))]));
        } else if(score && Object.keys(score).length) {
          rows.push([esc(title),esc(record.sessionKey||"Arsip"),esc(score.display||score.total?.display||"Skor tersimpan"),esc(score.category||score.total?.category||"Interpretasi sesuai instrumen"),esc(fmtDate(record.submittedAt))]);
        }
      }
    });
    return rows;
  }
  function average(entries,key) {
    const vals=entries.map(e=>Number(key(e))).filter(n=>Number.isFinite(n)&&n>=1&&n<=10);
    return vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length) : null;
  }
  function buildJournal(journal) {
    const entries=Object.values(journal.entries||{}).sort((a,b)=>Number(a.day_number)-Number(b.day_number));
    const names={happiness:"Bahagia / Senang",sadness:"Sedih",anger:"Marah",fear:"Takut",disgust:"Jijik",anxiety:"Cemas"};
    const emotions=Object.keys(names).map(key=>{
      const avg=average(entries,e=>e.observation_metrics?.emotion_intensity_scores?.[key]);
      return '<div class="metric"><span>'+esc(names[key])+'</span><b>'+(avg===null?"—":fmtScore(avg)+" / 10")+'</b><div class="track"><i style="width:'+(avg===null?0:avg*10)+'%"></i></div></div>';
    }).join("");
    const sleep=average(entries,e=>e.observation_metrics?.sleep_quality_scale);
    const reflections=entries.filter(e=>String(e.counseling_reflection?.reflection_text||"").trim()).slice(-5).map(e=>'<li><b>Hari '+esc(e.day_number||"—")+' · '+esc(fmtDate(e.date))+'</b><br>'+esc(e.counseling_reflection.reflection_text)+'</li>').join("");
    const trigger=entries.filter(e=>String(e.observation_metrics?.main_event_or_trigger||"").trim()).slice(-5).map(e=>'<li><b>Hari '+esc(e.day_number||"—")+'</b> · '+esc(e.observation_metrics.main_event_or_trigger)+'</li>').join("");
    return {count:entries.length,period:entries.length?fmtDate(entries[0].date)+" – "+fmtDate(entries[entries.length-1].date):"Belum ada periode",body:
      '<div class="two"><div><h3>Intensitas Emosi (rata-rata)</h3>'+emotions+'</div><div><h3>Kualitas Tidur Semalam</h3><div class="sleep-score">'+(sleep===null?"—":fmtScore(sleep)+" / 10")+'</div><p class="muted">Rata-rata dari '+entries.filter(e=>Number.isFinite(Number(e.observation_metrics?.sleep_quality_scale))).length+' entri dengan skor tidur.</p></div></div>'+
      (trigger?'<h3>Pemicu yang dicatat</h3><ul>'+trigger+'</ul>':"")+
      (reflections?'<h3>Refleksi klien (maks. 5 entri terbaru)</h3><ul>'+reflections+'</ul>':"")+
      '<p class="muted">Ringkasan jurnal berdasarkan '+entries.length+' entri. Rata-rata deskriptif, bukan skor diagnostik.</p>'};
  }
  function buildSoap(record,clinical) {
    const sessions=(record.sessions||[]).slice().sort((a,b)=>Number(a.sessionNumber)-Number(b.sessionNumber));
    const archived=(clinical.assessments||[]).filter(x=>x.review?.clinicalSummary?.soap).map(x=>({label:x.sessionKey||"Asesmen terintegrasi",date:x.review.updatedAt,soap:x.review.clinicalSummary.soap}));
    if(!sessions.length&&!archived.length)return '<p class="muted">Belum ada catatan SOAP tersimpan.</p>';
    return sessions.map(s=>{
      const soap=s.clinicalDraft?.soap||{};
      return '<article class="soap"><h3>'+esc(s.label||("Sesi "+s.sessionNumber))+' · '+esc(fmtDate(s.date))+'</h3><div class="soapgrid">'+["S","O","A","P"].map((k,i)=>'<div class="soapitem"><b>'+["S — Subjective","O — Objective","A — Assessment","P — Plan"][i]+'</b>'+para(soap[k])+'</div>').join("")+'</div></article>';
    }).join("")+archived.map(s=>'<article class="soap"><h3>'+esc(s.label)+' · '+esc(fmtDate(s.date))+'</h3><div class="soapgrid">'+["S","O","A","P"].map((k,i)=>'<div class="soapitem"><b>'+["S — Subjective","O — Objective","A — Assessment","P — Plan"][i]+'</b>'+para(s.soap[k])+'</div>').join("")+'</div></article>').join("");
  }
  function buildRecommendations(record,clinical) {
    const out=[];
    (clinical.assessments||[]).forEach(item=>{
      const summary=item.review?.clinicalSummary;
      if(summary?.interventionRecommendations)out.push('<article class="recommend"><h3>'+esc(item.sessionKey||"Asesmen")+' · Rekomendasi pemeriksa</h3>'+para(summary.interventionRecommendations)+'</article>');
      (item.scoringResult?.alerts||[]).forEach(alert=>out.push('<article class="recommend"><h3>Petunjuk tindak lanjut skrining · '+esc(alert.title||"Perlu ditelaah")+'</h3>'+para(alert.action)+'<p class="muted">Sinyal skrining, bukan diagnosis. Wajib diverifikasi melalui wawancara dan penilaian pemeriksa.</p></article>'));
    });
    Object.entries(record.aiAssessments||{}).forEach(([sessionKey,draft])=>{
      const value=draft?.sections?.clinicalIssuesAndFollowUp;
      if(value)out.push('<article class="recommend"><h3>'+esc(sessionKey.toUpperCase())+' · Draf analisis klinis</h3>'+para(value)+'</article>');
    });
    (record.sessions||[]).forEach(s=>{
      if(s.interventionHistory)out.push('<article class="recommend"><h3>'+esc(s.label||("Sesi "+s.sessionNumber))+' · Riwayat intervensi</h3>'+para(s.interventionHistory)+'</article>');
      const p=s.clinicalDraft?.soap?.P;
      if(p)out.push('<article class="recommend"><h3>'+esc(s.label||("Sesi "+s.sessionNumber))+' · Rencana (SOAP-P)</h3>'+para(p)+'</article>');
    });
    return out.length?out.join(""):'<p class="muted">Belum ada rekomendasi tersimpan. Bagian ini perlu dilengkapi dan disahkan pemeriksa; sistem tidak membuat rekomendasi klinis otomatis dari skor saja.</p>';
  }
  function buildHiv(hiv) {
    const completed=(hiv.assessments||[]).filter(x=>x.status==="completed"&&x.scoringResult&&x.consent?.accepted===true);
    if(!completed.length)return "";
    return panel("Asesmen HIV dan Psikososial · Opsional",'<p class="muted">Bagian ini disertakan atas pilihan pemeriksa. Hanya arsip asesmen yang berstatus selesai ditampilkan.</p>'+completed.map(item=>{
      const s=item.scoringResult||{},report=item.reportSections||item.sections||{};
      const rows=[];
      if(s.total)rows.push(["Ringkasan skor",esc(s.total.display||s.total.score||"Tersedia"),esc(s.total.category||"Perlu ditinjau")]);
      (s.dimensions||[]).forEach(d=>rows.push([esc(d.label||d.id),esc(d.display||d.score||"—"),esc(d.category||"Deskriptif")]));
      const reports=Object.entries(report).filter(([,v])=>String(v||"").trim()).map(([k,v])=>'<h3>'+esc(k)+'</h3>'+para(v)).join("");
      return '<article class="recommend"><h3>'+esc(item.instrument||"Instrumen HIV/psikososial")+' · '+esc(fmtDate(item.submittedAt||item.updatedAt))+'</h3>'+table(["Komponen","Skor","Kategori"],rows)+reports+'<p class="muted">Status laporan: '+esc(item.reportStatus||"Belum ditinjau")+'</p></article>';
    }).join(""));
  }
  function buildPersonality(items) {
    if(!Array.isArray(items)||!items.length)return "";
    return panel("Kepribadian, Preferensi & Pola Relasi",items.map(item=>{
      const result=item.result||{};
      const rows=Array.isArray(result.scores)?result.scores.map(d=>[esc(d.label),esc(d.scorePercent+"%")]):(result.dimensions||[]).map(d=>[esc(d.name),esc(d.dominant+" · "+d.dominantPercent+"%")]);
      return '<article class="recommend"><h3>'+esc(result.title||item.instrumentId)+(result.code?" · "+esc(result.code):"")+'</h3>'+table(["Dimensi","Hasil"],rows)+'<p class="muted">Profil refleksi deskriptif; bukan diagnosis.</p></article>';
    }).join(""));
  }
  function buildDrawingSoap(drawing) {
    if (drawing && drawing.accessDenied === true) {
      return '<article class="soap"><h3>Sesi Menggambar</h3><p class="muted">Bagian ini tidak disertakan karena akses hasil lengkap hanya tersedia bagi Psikolog Klinis atau Psikiater. Tidak ada data gambar atau hasil terlindungi yang dimuat ke dokumen ini.</p></article>';
    }
    const approved = drawing && Array.isArray(drawing.assessments) ? drawing.assessments : [];
    if (!approved.length) return '<article class="soap"><h3>Sesi Menggambar</h3><p class="muted">Belum ada hasil Sesi Menggambar yang telah disahkan untuk dimasukkan ke laporan terintegrasi.</p></article>';
    return approved.map(item => '<article class="soap"><h3>Sesi Menggambar · ' + esc(fmtDate(item.approvedAt || item.createdAt)) + '</h3><p class="muted">Hasil disahkan ' + esc(item.review && item.review.reviewerRole === "counselor" ? "Konselor (Peer Counselor), bukan diagnosis" : "Psikolog Klinis/Psikiater") + ' · ID Klien: ' + esc(item.clientId) + '</p><div class="soapgrid">' +
      [["subjective","S — Subjective"],["objective","O — Objective"],["assessment","A — Assessment"],["plan","P — Plan"]].map(([key,label]) => '<div class="soapitem"><b>' + esc(label) + '</b>' + para(item.soap && item.soap[key]) + '</div>').join("") +
      '</div></article>').join("");
  }
  function buildSessionReportWorkflow(snapshots) {
    const labels={draft:"Draf",submitted:"Dikirim untuk ditinjau",pending_review:"Menunggu tinjauan",in_review:"Sedang ditinjau",approved:"Disetujui / final",archived:"Diarsipkan",legacy_unverified:"Final lama — perlu verifikasi"};
    const sectionLabels={scoringResult:"Ringkasan Skor & Hasil Instrumen",recommendationDirection:"Rekomendasi Arah Intervensi Klinis",normAndCutoffInterpretation:"Interpretasi Skor terhadap Norma & Batasan Klinis",protocolValidityEvaluation:"Evaluasi Validitas Protokol & Kualitas Respons",crossValidationTriangulation:"Validitas Silang (Triangulasi Data)",caseConceptualization:"Formulasi Kasus",clinicalIssuesAndFollowUp:"Rumusan Masalah Klinis & Rencana Tindak Lanjut"};
    if(!Array.isArray(snapshots)||!snapshots.length)return panel("Laporan Klinis per Sesi",'<p class="muted">Belum ada sesi yang memiliki laporan tersimpan.</p>');
    const body=snapshots.map(snapshot=>{
      const session=esc(snapshot.sessionKey||"Sesi tidak diketahui");
      if(snapshot.error)return '<article class="recommend"><h3>'+session+' · Status tidak tersedia</h3><p>'+esc(snapshot.error)+'</p></article>';
      const data=snapshot.data&&snapshot.data.record||snapshot.data||{};
      const state=data.state||snapshot.data&&snapshot.data.state||{};
      const status=String(state.status||data.status||"draft");
      const sections=data.sections||data.draft&&data.draft.sections||{};
      const examiner=state.finalizedBy?'<p class="muted">Pemeriksa: '+esc(state.finalizedBy)+(state.finalizedAt?' · Disahkan: '+esc(fmtDate(state.finalizedAt)):"")+'</p>':"";
      const content=Object.entries(sectionLabels).filter(([key])=>String(sections[key]||"").trim()).map(([key,label])=>'<h3>'+esc(label)+'</h3>'+para(sections[key])).join("");
      return '<article class="recommend"><h3>'+session+' · '+esc(labels[status]||("Status: "+status))+'</h3>'+examiner+(content||'<p class="muted">Isi laporan belum tersedia.</p>')+'</article>';
    }).join("");
    return panel("Laporan Klinis per Sesi",'<p class="muted">Status dan isi tujuh bagian diambil dari penyimpanan laporan server. Dokumen terintegrasi ini tetap memerlukan pengesahan tersendiri.</p>'+body);
  }
  function renderDocument(record,journal,clinical,hiv,tat,ssct,drawing,reportSnapshots,personality) {
    const identity=record.identity||{},clientName=identity.fullName||journal.client_name||"Nama tidak tercatat";
    const clientId=record.clientId||"",legacyRows=legacyInstrumentRows(record),newRows=newAssessmentRows(clinical.assessments||[]);
    const journalReport=buildJournal(journal);
    const aiSummary=Object.values(record.aiAssessments||{}).map(x=>x?.sections?.caseConceptualization||"").filter(Boolean).concat((clinical.assessments||[]).map(x=>x?.scoringResult?.draftFormulation?.summaryNarrative||"").filter(Boolean)).join("\n\n");
    const assessmentNarrative=Object.values(record.aiAssessments||{}).map(x=>x?.sections?.normAndCutoffInterpretation||"").filter(Boolean).concat((clinical.assessments||[]).map(x=>x?.scoringResult?.draftFormulation?.summaryNarrative||"").filter(Boolean)).join("\n\n");
    const logo='<img src="/assets/logo-asesmen-klinis.png" alt="" />';
    const hivSection=hiv?buildHiv(hiv):"";
    const pages=[
      '<header class="brand"><div>'+logo+'<span><b>KedaiCerita</b><small>Peduli · Pahami · Dukung</small></span></div><div class="doc-title"><b>LAPORAN HASIL ASESMEN TERINTEGRASI</b><small>Profil Psikologis, Jurnal Harian, dan Perkembangan Klien</small></div><div class="date">Tanggal laporan<br><b>'+esc(fmtDate(new Date().toISOString()))+'</b><small>Client ID: '+esc(clientId)+'</small></div></header>'+
      '<div class="identity"><div><h2>1. Identitas Klien</h2><b>'+esc(clientName)+'</b><p>Client ID: '+esc(clientId)+'</p><p>Usia: '+esc(identity.age||"Tidak tercatat")+' · Jenis kelamin: '+esc(identity.gender||"Tidak tercatat")+'</p><p>Keluhan utama: '+esc(identity.chiefComplaint||"Tidak tercatat")+'</p></div><aside><h2>2. Ringkasan Eksekutif</h2>'+para(aiSummary||assessmentNarrative,"Belum ada ringkasan analisis yang disimpan. Pemeriksa perlu melengkapi bagian ini.")+'</aside></div>'+
      panel("3. Ringkasan Skor & Hasil Instrumen",table(["Instrumen/Komponen","Sesi","Skor","Hasil / Interpretasi","Tanggal"],legacyRows.concat(newRows),"assessment-summary-table")+
        (legacyRows.length||newRows.length?"":'<p class="muted">Belum ada hasil instrumen lengkap yang dapat dimasukkan.</p>'))+
      session25NarrativeSections(record)+
      session25TraumaDetailSections(record)+
      session25TatExaminerSection(tat)+
      session25SsctExaminerSection(ssct,record)+
      panel("4. Hasil Asesmen Psikologis",para(assessmentNarrative,"Interpretasi belum tersedia. Skor tidak ditafsirkan otomatis pada dokumen ini."))+
      (hivSection||"")+
      buildPersonality(personality)+
      panel("5. Ringkasan Jurnal Klien",'<p><b>Periode:</b> '+esc(journalReport.period)+' · <b>Total entri:</b> '+journalReport.count+'</p>'+journalReport.body)+
      '<footer>Dokumen ini bersifat rahasia dan hanya untuk tujuan layanan yang sah. Ringkasan skor dan jurnal bersifat deskriptif; bukan diagnosis tunggal.</footer>',
      '<header class="brand"><div>'+logo+'<span><b>KedaiCerita</b><small>Peduli · Pahami · Dukung</small></span></div><div class="doc-title"><b>LAPORAN HASIL ASESMEN TERINTEGRASI</b><small>Rekomendasi, formulasi SOAP, dan pengesahan</small></div><div class="date">Client ID<br><b>'+esc(clientId)+'</b></div></header>'+
      panel("6. Makna Hasil & Formulasi",para(aiSummary,"Belum ada formulasi kasus tersimpan. Bagian ini memerlukan tinjauan pemeriksa."))+
      buildSessionReportWorkflow(reportSnapshots)+
      panel("7. Rekomendasi Arah Intervensi Klinis",buildRecommendations(record,clinical))+
      panel("8. HASIL SESUAI SOAP",buildSoap(record,clinical)+buildDrawingSoap(drawing))+
      panel("9. Catatan Pemeriksa dan Pengesahan",'<p><b>Status laporan:</b> DRAF — belum disahkan</p><p><b>Pemeriksa:</b> '+esc(record.examinerName||"Belum tercatat")+'</p><p><b>Tanggal:</b> '+esc(fmtDate(new Date().toISOString()))+'</p><p class="muted">Tanda tangan dan pengesahan dilakukan oleh pemeriksa yang berwenang setelah memeriksa sumber data, interpretasi, rekomendasi, dan catatan SOAP.</p><div class="sign"><div>Nama / tanda tangan pemeriksa</div><div>Tanggal pengesahan</div></div>')+
      '<footer>Data bersifat rahasia. Dokumen ini merupakan draf cetak sampai diperiksa dan disahkan oleh pemeriksa yang berwenang.</footer>'
    ];
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laporan Asesmen Terintegrasi · '+esc(clientId)+'</title><style>'+
      '@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{font:10pt/1.45 Arial,sans-serif;color:#172b43;margin:0;background:#fff}.page{page-break-after:always;break-after:page}.page:last-child{page-break-after:auto;break-after:auto}.brand{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1685c7;padding:0 0 10px;margin-bottom:14px}.brand>div:first-child{display:flex;align-items:center;gap:8px;min-width:150px}.brand img{width:42px;height:42px;object-fit:contain}.brand small{display:block;color:#52657c;font-size:8pt}.doc-title{flex:1;border-left:2px solid #1c4f91;padding-left:12px}.doc-title b{font-size:14pt;color:#123b75}.date{background:#e7f2ff;border-radius:10px;padding:8px;font-size:8pt;min-width:110px}.identity{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}.identity>div,.identity>aside{border:1px solid #c9dced;border-radius:12px;padding:12px;background:#f7fbff}.identity h2,.panel h2{background:linear-gradient(90deg,#123e83,#4b9bd5);color:white;border-radius:7px;padding:7px 10px;margin:-2px 0 9px;font-size:11pt}.identity p{margin:3px 0}.panel{border:1px solid #c9dced;border-radius:12px;padding:10px 12px;margin:0 0 12px;break-inside:avoid}.panel h2{margin:-10px -12px 10px}.panel h3{font-size:9.5pt;color:#16467e;margin:9px 0 5px}p{margin:4px 0}.pre{white-space:pre-wrap;overflow-wrap:anywhere}.muted{color:#68798b;font-size:8.5pt}table{width:100%;border-collapse:collapse;font-size:8.5pt}th{background:#e6f0fc;color:#183d70;text-align:left}th,td{border:1px solid #cbd5e1;padding:6px;vertical-align:top}.assessment-summary-table{table-layout:auto}.assessment-summary-table th:nth-child(2),.assessment-summary-table td:nth-child(2){white-space:nowrap;word-break:keep-all;overflow-wrap:normal;min-width:76px;width:1%;text-align:center;vertical-align:middle}.assessment-summary-table th:nth-child(1){min-width:128px}.assessment-summary-table td:nth-child(1){overflow-wrap:anywhere}ul{padding-left:18px;margin:5px 0}li{margin:4px 0}.two{display:grid;grid-template-columns:1.3fr .7fr;gap:16px}.metric{display:grid;grid-template-columns:1fr auto;gap:3px 8px;margin:6px 0;font-size:8.5pt}.track{grid-column:1/3;background:#e5e7eb;height:7px;border-radius:9px;overflow:hidden}.track i{display:block;height:100%;background:#1685c7}.sleep-score{font-size:24pt;font-weight:800;color:#1767aa}.soap{border:1px solid #cbdced;border-radius:10px;padding:9px;margin:8px 0;break-inside:avoid}.soapgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.soapitem{background:#f5f9ff;border:1px solid #dbe7f4;border-radius:8px;padding:8px}.soapitem b{color:#17477d}.recommend{border-left:3px solid #2995b9;background:#f5faff;padding:8px 10px;margin:8px 0;break-inside:avoid}.sign{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin:30px 0 10px}.sign div{border-top:1px solid #8295aa;padding-top:6px;font-size:8pt}footer{border-top:2px solid #0c9da5;padding:8px 0;color:#53677d;font-size:8pt;margin-top:12px}.toolbar{position:sticky;top:0;background:#123e83;color:white;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;z-index:2}.toolbar button{padding:8px 14px;border:0;border-radius:8px;background:#fff;color:#123e83;font-weight:bold}@media print{.toolbar{display:none}.page{padding:0}}'+
      '</style></head><body><div class="toolbar"><span>Pratinjau Laporan A4 · '+esc(clientName)+'</span><button onclick="window.print()">Cetak / Simpan PDF</button></div><main class="page">'+pages[0]+'</main><main class="page">'+pages[1]+'</main><script>window.addEventListener("load",()=>{if(new URLSearchParams(location.search).has("autoprint"))setTimeout(()=>window.print(),500)});<\/script></body></html>';
  }
  async function createReport(clientId,button) {
    if(!token()){window.alert("Sesi login pemeriksa tidak aktif. Silakan login kembali.");return;}
    const popup=window.open("about:blank","_blank");
    if(!popup){window.alert("Izinkan pop-up untuk membuka pratinjau PDF.");return;}
    popup.document.write("<p style='font:16px Arial;padding:24px'>Menyiapkan laporan terintegrasi…</p>");
    const originalLabel=button.textContent;
    button.disabled=true;button.textContent="Menyiapkan laporan…";
    let reportOpened=false;
    try {
      const [client,journal,clinical,tat,ssct]=await Promise.all([
        api("/api/clients/"+encodeURIComponent(clientId)),
        api("/api/journal/30days?clientId="+encodeURIComponent(clientId)),
        api("/api/clinical-assessment/results?clientId="+encodeURIComponent(clientId)),
        api("/api/session25/tat?clientId="+encodeURIComponent(clientId)),
        api("/api/session25/ssct-review?clientId="+encodeURIComponent(clientId))
      ]);
      if(!client.record||String(client.record.clientId||"")!==String(clientId))throw new Error("Data identitas klien tidak cocok dengan klien yang dipilih.");
      if(!journal||String(journal.client_id||"")!==String(clientId))throw new Error("Data jurnaling tidak cocok dengan Client ID yang dipilih. PDF tidak dibuat agar sumber tidak tertukar.");
      if(!clinical||String(clinical.clientId||"")!==String(clientId)||!Array.isArray(clinical.assessments))throw new Error("Arsip hasil asesmen tidak cocok dengan Client ID atau formatnya tidak valid. PDF tidak dibuat agar hasil tidak terlewat.");
      const record=client.record;
      const canonicalSession=value=>{
        const match=String(value||"").trim().toLowerCase().match(/^sesi[_ -]?([1-9]|1[0-9]|2[0-5])$/);
        return match?"sesi"+match[1]:"";
      };
      const reportKeys=[...new Set([
        ...Object.entries(record.questionnaires||{}).filter(([,submission])=>submission&&submission.completed===true).map(([key])=>canonicalSession(key)),
        ...(Array.isArray(record.sessions)?record.sessions.map(item=>{const n=Number(item&&item.sessionNumber);return Number.isInteger(n)&&n>=1&&n<=25?"sesi"+n:"";}):[]),
        ...(Array.isArray(clinical.assessments)?clinical.assessments.map(item=>canonicalSession(item&& (item.sessionKey||item.session||item.sessionLabel))):[])
      ].filter(Boolean))];
      const reportSnapshots=await Promise.all(reportKeys.map(async sessionKey=>{
        try{return {sessionKey,data:await api("/api/report?clientId="+encodeURIComponent(clientId)+"&sessionKey="+encodeURIComponent(sessionKey))};}
        catch(error){return {sessionKey,error:error.message||"Status laporan tidak dapat dimuat."};}
      }));
      let drawing={assessments:[]};
      try { drawing=await api("/api/drawing/integrated?clientId="+encodeURIComponent(clientId)); }
      catch (drawingError) {
        if (/Psikolog Klinis|akses|403/i.test(String(drawingError.message||""))) drawing={assessments:[],accessDenied:true};
        else throw drawingError;
      }
      let personality=[];
      try { personality=(await api("/api/personality-submission?clientId="+encodeURIComponent(clientId)+"&instrumentId=all")).submissions||[]; }
      catch (_) {}
      const includeHiv=window.confirm("Apakah Anda ingin menyertakan arsip asesmen HIV/psikososial pada PDF ini?\n\nPilih OK hanya bila data tersebut relevan, tersedia, dan persetujuan serta kewenangan aksesnya telah diverifikasi. Pilih Batal untuk tidak menyertakannya.");
      let hiv=null;
      if(includeHiv){
        hiv=await api("/api/hiv-psychosocial/results?clientId="+encodeURIComponent(clientId));
        if(!hiv||String(hiv.clientId||"")!==String(clientId)||!Array.isArray(hiv.assessments))throw new Error("Arsip HIV/psikososial tidak cocok dengan Client ID atau formatnya tidak valid.");
      }
      const html=renderDocument(record,journal,clinical,hiv,tat,ssct,drawing,reportSnapshots,personality);
      popup.document.open();popup.document.write(html);popup.document.close();
      reportOpened=true;
      button.textContent="Cetak Laporan A4";
    } catch(error) {
      try{popup.close();}catch(_){}
      window.alert("Laporan belum dapat dibuat: "+error.message);
    } finally {
      button.disabled=false;
      if(!reportOpened)button.textContent=originalLabel;
    }
  }
  function addButton(detail,clientId) {
    if(!detail||detail.querySelector("#cw-integrated-report"))return;
    const head=detail.querySelector(".cw-integrated-head");
    if(!head||!clientId)return;
    const button=document.createElement("button");
    button.id="cw-integrated-report";button.type="button";button.className="cw-primary";
    button.textContent="Cetak Laporan Terintegrasi (PDF A4)";
    button.style.cssText="margin-left:auto;background:linear-gradient(135deg,#0d659f,#168b9e);color:white";
    button.addEventListener("click",()=>createReport(clientId,button));
    head.appendChild(button);
  }
  document.addEventListener("clinical:client-selected",event=>{
    const detail=document.getElementById("cw-detail");
    if(event.detail?.clientId)addButton(detail,event.detail.clientId);
  });
})();