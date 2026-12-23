(function () {
  "use strict";
  const CORE=()=>window.HivPsychosocial;
  const $=(root,selector)=>root.querySelector(selector);
  const context=()=>window.getClientJournalingContext?window.getClientJournalingContext():{};
  const api=async(path,options)=>{
    const response=await fetch(path,Object.assign({cache:"no-store"},options||{}));
    const data=await response.json().catch(()=>({}));
    if(!response.ok||data.ok!==true)throw new Error(data.message||("Permintaan gagal (HTTP "+response.status+")."));
    return data;
  };
  const authHeaders=(json)=>{
    const ctx=context(),headers={Authorization:"Bearer "+String(ctx.counselorToken||""),Accept:"application/json"};
    if(json)headers["Content-Type"]="application/json";
    return headers;
  };
  const el=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined&&text!==null)node.textContent=String(text);
    return node;
  };
  const cardClass="rounded-2xl border border-indigo-100 bg-white/90 p-4 sm:p-5";
  const smallButton="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700";
  const primaryButton="rounded-xl bg-gradient-to-r from-[#6495ED] via-[#8B5CF6] to-[#8f14b8] px-4 py-2.5 text-xs font-bold text-white";
  let activeInstrument="K1";
  let resultsRoot=null;

  function closeK2QrModal() {
    const modal=document.getElementById("hiv-k2-qr-modal");
    if(modal)modal.remove();
    document.removeEventListener("keydown",onK2QrEscape);
  }
  function onK2QrEscape(event) { if(event.key==="Escape")closeK2QrModal(); }
  async function copyText(value) {
    if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(value);return;}
    const field=document.createElement("textarea");field.value=value;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";
    document.body.appendChild(field);field.select();
    const copied=document.execCommand("copy");field.remove();
    if(!copied)throw new Error("Tautan tidak dapat disalin otomatis. Silakan salin dari kolom tautan.");
  }
  function showK2QrModal(clientId,url) {
    closeK2QrModal();
    const backdrop=el("div","fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/55 p-4");
    backdrop.id="hiv-k2-qr-modal";backdrop.setAttribute("role","presentation");
    const dialog=el("section","relative w-full max-w-sm rounded-3xl border border-violet-100 bg-white p-5 shadow-2xl");
    dialog.id="hiv-k2-qr-dialog";dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-labelledby","hiv-k2-qr-title");
    const header=el("div","mb-4 flex items-center justify-between gap-3");
    const modalTitle=el("h3","text-lg font-extrabold text-violet-950","QR Code Klien");modalTitle.id="hiv-k2-qr-title";header.append(modalTitle);
    const close=el("button","rounded-xl p-2 text-xl font-bold text-slate-500 hover:bg-violet-50","×");
    close.type="button";close.setAttribute("aria-label","Tutup QR Code");close.addEventListener("click",closeK2QrModal);
    header.appendChild(close);dialog.appendChild(header);
    const qrPanel=el("div","mx-auto flex min-h-[220px] w-full max-w-[260px] items-center justify-center rounded-2xl border border-violet-100 bg-white p-3");
    qrPanel.id="hiv-k2-qr-image";dialog.appendChild(qrPanel);
    if(window.QRCode){
      try{new window.QRCode(qrPanel,{text:url,width:220,height:220,correctLevel:window.QRCode.CorrectLevel?window.QRCode.CorrectLevel.M:1});}
      catch(_){qrPanel.append(el("p","text-center text-xs text-rose-700","QR Code gagal dirender. Tautan tetap tersedia untuk disalin."));}
    }else{
      qrPanel.append(el("p","text-center text-xs text-rose-700","Generator QR Code belum dimuat. Tautan aman tetap tersedia di bawah."));
    }
    const idPanel=el("div","mt-4 rounded-xl bg-violet-50 px-3 py-3 text-center");
    idPanel.append(el("p","text-[11px] font-semibold text-slate-600","ID Klien"));
    idPanel.append(el("p","mt-1 break-all text-sm font-extrabold text-violet-900",clientId));
    dialog.appendChild(idPanel);
    dialog.append(el("p","mt-3 text-center text-xs leading-relaxed text-slate-600","QR Code ini hanya berlaku untuk ID Klien di atas. Minta klien memindainya menggunakan kamera ponsel."));
    const actions=el("div","mt-4 grid grid-cols-2 gap-2");
    const copy=el("button",smallButton,"Salin tautan");copy.type="button";
    copy.addEventListener("click",async()=>{try{await copyText(url);copy.textContent="Tersalin";}catch(error){copy.textContent=error.message;}});
    const share=el("button",primaryButton,"Bagikan");share.type="button";
    share.addEventListener("click",async()=>{
      if(navigator.share){try{await navigator.share({title:"Kuesioner K2-Masyarakat",text:"Tautan kuesioner khusus ID Klien "+clientId,url});}catch(error){if(error&&error.name!=="AbortError")share.textContent="Gagal membagikan";}}
      else{try{await copyText(url);share.textContent="Tautan disalin";}catch(_){share.textContent="Bagikan tidak tersedia";}}
    });
    actions.append(copy,share);dialog.appendChild(actions);
    const done=el("button","mt-3 w-full rounded-xl bg-gradient-to-r from-[#6495ED] via-[#8B5CF6] to-[#8f14b8] px-4 py-3 text-sm font-bold text-white","Selesai");
    done.type="button";done.addEventListener("click",closeK2QrModal);dialog.appendChild(done);
    backdrop.addEventListener("click",event=>{if(event.target===backdrop)closeK2QrModal();});
    backdrop.appendChild(dialog);document.body.appendChild(backdrop);
    document.addEventListener("keydown",onK2QrEscape);
    close.focus();
  }

  function mountTools(root) {
    if(!root||root.querySelector("#hiv-psychosocial-link-tools"))return;
    const shell=el("section",cardClass+" space-y-4");
    shell.id="hiv-psychosocial-link-tools";
    shell.append(el("p","text-[11px] font-extrabold uppercase tracking-wider text-emerald-700","SESI AKTIF"));
    shell.append(el("p","text-[11px] font-extrabold uppercase tracking-wider text-violet-700","KUESIONER HIV & PSIKOSOSIAL"));
    shell.append(el("h3","text-sm font-bold text-slate-900","K1 — ODHIV (21 item) dan K2 — Masyarakat (24 butir)"));
    shell.append(el("p","text-xs leading-relaxed text-slate-600","K1 dan K2 merupakan kuesioner internal orisinal. Jawaban terhubung ke ID Klien, bersifat rahasia/pseudonim, bukan anonim, dan belum tervalidasi sebagai instrumen diagnosis atau norma populasi. Semua tautan terikat pada perangkat pertama."));
    const safetyBox=el("div","rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2");
    safetyBox.append(el("p","text-xs font-extrabold text-amber-950","Pengawasan manusia wajib untuk K1"));
    safetyBox.append(el("p","text-[11px] leading-relaxed text-amber-900","K1 memuat butir q19e tentang pikiran menyakiti diri/mengakhiri hidup. Tautan K1 hanya boleh diterbitkan ketika petugas yang ditunjuk dan terlatih tersedia untuk dihubungi segera selama pengisian, mampu melakukan klarifikasi langsung, dan memiliki prosedur rujukan/eskalasi yang siap. Notifikasi aplikasi hanya pelengkap, bukan pengganti tindak lanjut manusia."));
    const coverageLabel=el("label","flex items-start gap-2 text-xs font-semibold text-amber-950");
    const coverage=document.createElement("input");
    coverage.type="checkbox";coverage.id="hiv-k1-human-coverage";coverage.className="mt-0.5";
    const coverageText=el("span","","Saya mengonfirmasi petugas terlatih dan prosedur tindak lanjut langsung K1 tersedia untuk tautan ini.");
    coverageLabel.append(coverage,coverageText);safetyBox.append(coverageLabel);
    shell.append(safetyBox);
    const actions=el("div","flex flex-wrap gap-2");
    const createK1=el("button",primaryButton,"Buat tautan K1");
    const createK2=el("button",smallButton,"Buat tautan K2");
    const copy=el("button",smallButton,"Salin tautan");
    [createK1,createK2,copy].forEach(button=>button.type="button");
    createK1.id="hiv-psych-issue-k1";createK1.disabled=true;
    createK2.id="hiv-psych-issue-k2";
    copy.disabled=true;
    actions.append(createK1,createK2,copy);
    const input=el("input","w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700");
    input.type="url";input.readOnly=true;input.placeholder="Tautan K1 atau K2 akan tampil di sini";input.setAttribute("aria-label","Tautan aman K1 atau K2");
    const status=el("p","text-xs text-slate-500","Pilih ID Klien aktif. K1 berlaku 24 jam; K2 berlaku 7 hari.");
    status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    shell.append(actions,input,status);
    coverage.addEventListener("change",()=>{createK1.disabled=!coverage.checked;});
    async function issue(instrument) {
      const create=instrument==="K1"?createK1:createK2;
      const ctx=context(),clientId=String(ctx.clientId||"").trim();
      if(!ctx.counselorToken){status.textContent="Sesi konselor tidak aktif. Silakan login kembali.";status.className="text-xs text-rose-700";return;}
      if(!/^[A-Za-z0-9_-]{1,100}$/.test(clientId)){status.textContent="Pilih atau buat ID Klien terlebih dahulu.";status.className="text-xs text-rose-700";return;}
      if(instrument==="K1"&&!coverage.checked){status.textContent="Konfirmasi ketersediaan petugas dan prosedur tindak lanjut sebelum menerbitkan K1.";status.className="text-xs text-rose-700";return;}
      create.disabled=true;create.textContent="Menerbitkan tautan…";status.textContent="Menerbitkan tautan aman "+instrument+"…";status.className="text-xs text-slate-500";
      try{
        const payload={clientId,instrument};
        if(instrument==="K1"){payload.safetyProtocolAccepted=true;payload.safetyProtocolVersion="k1-human-follow-up-2026-12-v1";}
        const data=await api("/api/hiv-psychosocial/link",{method:"POST",headers:authHeaders(true),body:JSON.stringify(payload)});
        if(data.clientId!==clientId||data.instrument!==instrument||!data.code||!data.accessToken)throw new Error("Respons tautan tidak cocok dengan ID Klien dan instrumen yang dipilih.");
        const link=new URL("hiv-assessment.html",window.location.href);
        link.searchParams.set("client",data.clientId);link.searchParams.set("instrument",instrument);link.searchParams.set("code",data.code);
        link.hash=new URLSearchParams({access:data.accessToken}).toString();
        input.value=link.toString();copy.disabled=false;
        if(instrument==="K2")showK2QrModal(clientId,link.toString());
        const expiry=instrument==="K1"?"24 jam":"7 hari";
        status.textContent="Tautan "+instrument+" berhasil diterbitkan. Berlaku "+expiry+", sampai "+new Date(data.expiresAt).toLocaleString("id-ID")+".";
        status.className="text-xs text-emerald-700";
        try{await navigator.clipboard.writeText(input.value);status.textContent+=" Tautan sudah disalin.";}
        catch(_){input.focus();input.select();status.textContent+=" Salin tautan dari kolom di atas.";}
      }catch(error){status.textContent=error.message||("Tautan "+instrument+" belum berhasil diterbitkan.");status.className="text-xs text-rose-700";}
      finally{
        create.textContent=instrument==="K1"?"Buat tautan K1":"Buat tautan K2";
        if(instrument==="K1"){coverage.checked=false;createK1.disabled=true;}else create.disabled=false;
      }
    }
    createK1.addEventListener("click",()=>issue("K1"));
    let k2TapTimer=null,k2TapCount=0;
    createK2.setAttribute("aria-label","Ketuk dua kali untuk membuat tautan dan menampilkan QR Code K2-Masyarakat");
    createK2.addEventListener("click",()=>{
      k2TapCount+=1;
      if(k2TapCount===1){
        status.textContent="Ketuk sekali lagi dalam 550 ms untuk membuat tautan K2 dan menampilkan QR Code.";
        status.className="text-xs text-violet-700";
        k2TapTimer=window.setTimeout(()=>{k2TapCount=0;},550);
        return;
      }
      window.clearTimeout(k2TapTimer);k2TapCount=0;issue("K2");
    });
    copy.addEventListener("click",async()=>{
      if(!input.value)return;
      try{await navigator.clipboard.writeText(input.value);status.textContent="Tautan berhasil disalin.";status.className="text-xs text-emerald-700";}
      catch(_){input.focus();input.select();status.textContent="Salin tautan dari kolom di atas.";}
    });
    root.appendChild(shell);
  }

  function createResultsShell(root) {
    if(!root||root.querySelector("#hiv-psychosocial-results-ui"))return;
    const shell=el("section",cardClass+" space-y-4");
    shell.id="hiv-psychosocial-results-ui";
    const header=el("div","flex flex-wrap items-start justify-between gap-3");
    const title=el("div");
    title.append(el("p","text-[11px] font-extrabold uppercase tracking-wider text-violet-700","HASIL ASESMEN HIV & PSIKOSOSIAL"));
    title.append(el("h3","mt-1 text-base font-extrabold text-slate-900","Laporan Kuesioner Independen"));
    title.append(el("p","mt-1 text-xs text-slate-600","K1 dan K2 ditampilkan terpisah. Skor merupakan hasil skoring deterministik dan harus ditinjau pemeriksa; bukan diagnosis otomatis."));
    const refresh=el("button",smallButton,"Muat ulang hasil");
    refresh.type="button";refresh.id="hiv-psych-refresh";
    header.append(title,refresh);shell.appendChild(header);

    const controls=el("div","grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]");
    const clientLabel=el("label","block text-xs font-bold text-slate-700","ID Klien");
    const clientInput=el("input","mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm");
    clientInput.id="hiv-psych-results-client-id";clientInput.type="text";clientInput.autocomplete="off";clientInput.placeholder="Pilih klien atau masukkan ID Klien";
    clientLabel.appendChild(clientInput);
    const tabs=el("div","flex flex-wrap gap-2 items-end");
    ["K1","K2"].forEach(instrument=>{
      const b=el("button",instrument==="K1"?primaryButton:smallButton,instrument==="K1"?"Kuesioner 1 • ODHIV":"Kuesioner 2 • Masyarakat");
      b.type="button";b.dataset.instrument=instrument;b.setAttribute("aria-pressed",instrument==="K1"?"true":"false");
      b.addEventListener("click",()=>{activeInstrument=instrument;tabs.querySelectorAll("button").forEach(btn=>{const selected=btn.dataset.instrument===instrument;btn.className=selected?primaryButton:smallButton;btn.setAttribute("aria-pressed",String(selected));});loadResults();});
      tabs.appendChild(b);
    });
    controls.append(clientLabel,tabs);shell.appendChild(controls);
    const status=el("p","text-xs text-slate-500","Pilih klien untuk memuat hasil.");
    status.id="hiv-psych-results-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    const content=el("div","space-y-3");content.id="hiv-psych-results-content";
    shell.append(status,content);root.appendChild(shell);
    refresh.addEventListener("click",loadResults);
    clientInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();loadResults();}});
    const ctx=context();if(ctx.clientId)clientInput.value=String(ctx.clientId);
    resultsRoot=shell;
  }

  function renderAnswers(record) {
    const core=CORE(),questions=core.QUESTIONS[record.instrument]||[];
    const details=el("details","rounded-xl border border-slate-200 bg-slate-50 p-3");
    const summary=el("summary","cursor-pointer text-xs font-bold text-slate-700","Lihat jawaban responden");
    const list=el("dl","mt-3 space-y-3");
    questions.forEach(q=>{
      const raw=record.answers&&record.answers[q.id];
      if(!core.hasValue(raw))return;
      const row=el("div","border-b border-slate-200 pb-2 last:border-0");
      row.append(el("dt","text-xs font-bold text-slate-800",q.id.toUpperCase()+". "+q.text));
      let display="";
      if(q.type==="multi"){
        display=Array.isArray(raw)?raw.map(value=>core.optionLabel(q,value)).join("; "):"";
      }else if(q.type==="frequency-grid"){
        display=(q.rows||[]).map(([key,label])=>key.toUpperCase()+": "+(raw[key]===undefined?"Tidak dijawab":core.optionLabel({options:q.options},raw[key]))).join(" • ");
      }else display=core.optionLabel(q,raw);
      row.append(el("dd","mt-1 text-xs leading-relaxed text-slate-600",display));
      list.appendChild(row);
    });
    if(!list.children.length)list.append(el("p","text-xs text-slate-500","Belum ada jawaban yang tersimpan."));
    details.append(summary,list);return details;
  }

  function createScoreSummary(record) {
    const score=record.scoringResult||{};
    const section=el("div","space-y-3");
    const stats=el("div","grid grid-cols-2 gap-2");
    const total=score.total||{};
    const totalCard=el("div","col-span-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3");
    totalCard.append(el("p","text-[11px] font-bold uppercase tracking-wide text-indigo-700","Skor Total"));
    totalCard.append(el("p","mt-1 text-xl font-extrabold text-indigo-950",total.display||"Belum dapat dihitung"));
    totalCard.append(el("p","text-xs text-indigo-800",total.category||"Kategori belum tersedia"));
    stats.appendChild(totalCard);
    (score.dimensions||[]).forEach(d=>{
      const cell=el("div","rounded-xl border border-slate-200 bg-white p-3");
      cell.append(el("p","text-[11px] font-bold text-slate-500",d.label));
      cell.append(el("p","mt-1 text-base font-extrabold text-slate-900",d.display||"Belum lengkap"));
      cell.append(el("p","mt-1 text-[11px] leading-relaxed text-slate-600",d.category||"Belum lengkap"));
      stats.appendChild(cell);
    });
    section.appendChild(stats);
    section.append(el("p","text-[11px] text-slate-500","Jawaban terisi: "+String(score.answeredCount??0)+" dari "+String(score.totalItems??(record.instrument==="K1"?21:24))+". Skor parsial tidak disetarakan dengan hasil lengkap."));
    if(record.instrument==="K1"){
      const flags=Array.isArray(score.flags)?score.flags:[];
      if(flags.length){
        const alerts=el("div","rounded-xl border border-rose-200 border-l-4 border-l-rose-600 bg-rose-50 p-3");
        alerts.append(el("p","text-xs font-extrabold text-rose-900","Sinyal untuk ditinjau pemeriksa"));
        flags.forEach(flag=>{
          const item=el("div","mt-2");
          item.append(el("p","text-xs font-bold text-rose-900",flag.severity+" • "+flag.title));
          item.append(el("p","mt-1 text-xs leading-relaxed text-rose-800",flag.message));
          alerts.appendChild(item);
        });
        section.appendChild(alerts);
      }else if(score.safetyStatus==="belum_dijawab"){
        const note=el("div","rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900","q19e belum dijawab. Status keselamatan tidak dapat ditentukan dari item yang kosong; jangan menafsirkan sebagai jawaban negatif.");
        section.appendChild(note);
      }else{
        const note=el("div","rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600","Tidak ada pemicu otomatis dari q19e pada data yang terisi. Hal ini bukan bukti ketiadaan risiko; asesmen langsung tetap mengikuti konteks.");
        section.appendChild(note);
      }
    }
    return section;
  }

  function getHivReportWorkflowStatus(record) {
    const raw=String(record&&record.reportStatus||"draft");
    if(raw==="final")return record&&record.finalizedAt&&String(record.review&&record.review.examinerName||"").trim()?"approved":"legacy_unverified";
    if(raw==="draft"&&record&&record.status==="completed")return "submitted";
    return ["draft","submitted","pending_review","in_review","approved","archived","legacy_unverified"].includes(raw)?raw:"draft";
  }

  function reportWorkflowLabel(status) {
    return ({
      draft:"DRAF",
      submitted:"DIKIRIM",
      pending_review:"MENUNGGU PEMERIKSAAN",
      in_review:"SEDANG DITINJAU",
      approved:"DISETUJUI",
      archived:"DIARSIPKAN",
      legacy_unverified:"STATUS LAMA BELUM TERVERIFIKASI"
    })[status]||"STATUS TIDAK DIKENAL";
  }

  function escapeReportHtml(value) {
    return String(value==null?"":value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  }

  function printAssessmentReport(record,clientId,clientName,sections) {
    const win=window.open("","_blank");
    if(!win)return false;
    const score=record.scoringResult||{},labels=[
      ["hasilSkoring","Ringkasan Skor & Hasil Instrumen"],
      ["interpretasiNorma","Interpretasi Skor & Batasan"],
      ["validitasProtokol","Validitas Protokol & Kualitas Respons"],
      ["validitasSilang","Validitas Silang & Triangulasi"],
      ["formulasiKasus","Formulasi Profil Asesmen"],
      ["rencanaTindakLanjut",record.instrument==="K1"?"Rekomendasi Arah Intervensi Klinis":"Rekomendasi Arah Edukasi"],
      ["observasiSOAP","Observasi Lanjutan sesuai SOAP"]
    ];
    const dimensions=(score.dimensions||[]).map(item=>"<tr><th>"+escapeReportHtml(item.label)+"</th><td>"+escapeReportHtml(item.display)+"</td><td>"+escapeReportHtml(item.category)+"</td></tr>").join("");
    const report=labels.map(([key,label])=>"<section><h2>"+escapeReportHtml(label)+"</h2><pre>"+escapeReportHtml(sections[key]||"Belum tersedia.")+"</pre></section>").join("");
    const flags=(score.flags||[]).map(flag=>"<li><strong>"+escapeReportHtml(flag.severity)+" — "+escapeReportHtml(flag.title)+"</strong><br>"+escapeReportHtml(flag.message)+"</li>").join("");
    const html="<!doctype html><html lang=\"id\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Laporan HIV & Psikososial — "+escapeReportHtml(clientId)+"</title><style>"+
      "body{font:12px/1.55 Arial,sans-serif;color:#172033;margin:28px}h1{font-size:22px;margin:0}h2{font-size:15px;border-bottom:1px solid #dbe2ee;padding-bottom:6px;margin:0 0 8px;color:#312e81}p{margin:5px 0}.meta{color:#526079;margin:8px 0 18px}.total{background:#f1f5ff;border:1px solid #d8e2ff;padding:12px;border-radius:10px;margin:12px 0}table{border-collapse:collapse;width:100%;margin:8px 0 16px}td,th{border:1px solid #dbe2ee;padding:7px;text-align:left}th{background:#f7f8fc}section{margin:18px 0;break-inside:avoid}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.6 Arial,sans-serif;margin:0}.flags{background:#fff4f3;border:1px solid #f2c7c3;padding:10px;border-radius:8px}footer{margin-top:24px;border-top:1px solid #dbe2ee;padding-top:10px;color:#59657a;font-size:10px}@media print{body{margin:16mm}button{display:none}}</style></head><body>"+
      "<h1>Hasil Asesmen HIV & Psikososial</h1><p class=\"meta\">"+escapeReportHtml(score.title||record.instrument)+" • "+escapeReportHtml(record.instrument)+"<br>ID Klien: "+escapeReportHtml(clientId)+(clientName?" • "+escapeReportHtml(clientName):"")+"<br>Tanggal pengiriman: "+escapeReportHtml(record.submittedAt?new Date(record.submittedAt).toLocaleString("id-ID"):"Tidak tercatat")+"<br>Status laporan: "+escapeReportHtml((["approved","archived"].includes(getHivReportWorkflowStatus(record))?"DISETUJUI / DIARSIPKAN":getHivReportWorkflowStatus(record)==="legacy_unverified"?"STATUS LAMA BELUM TERVERIFIKASI":reportWorkflowLabel(getHivReportWorkflowStatus(record))))+"</p>"+
      "<div class=\"total\"><strong>Skor total: "+escapeReportHtml(score.total&&score.total.display||"Belum dapat dihitung")+"</strong><br>"+escapeReportHtml(score.total&&score.total.category||"Belum tersedia")+"<br>Jawaban terisi: "+escapeReportHtml(score.answeredCount||0)+"/"+escapeReportHtml(score.totalItems||0)+"</div>"+
      "<h2>Ringkasan per dimensi</h2><table><thead><tr><th>Dimensi</th><th>Skor</th><th>Kategori</th></tr></thead><tbody>"+dimensions+"</tbody></table>"+
      (flags?"<div class=\"flags\"><strong>Sinyal untuk ditinjau pemeriksa</strong><ul>"+flags+"</ul></div>":"")+
      report+"<footer>Dokumen ini merupakan ringkasan hasil kuesioner. Bukan diagnosis otomatis dan tidak menggantikan wawancara, observasi langsung, pemeriksaan medis, atau penilaian profesional. Kategori skor merupakan batas operasional instrumen, bukan norma populasi.</footer></body></html>";
    win.document.open();win.document.write(html);win.document.close();
    win.focus();
    window.setTimeout(()=>{if(!win.closed)win.print();},300);
    return true;
  }

  function renderReportEditor(record,clientId,clientName) {
    const wrapper=el("section","rounded-xl border border-indigo-100 bg-white p-3 sm:p-4 space-y-3");
    const reportStatus=getHivReportWorkflowStatus(record);
    const reportFinal=["approved","archived","legacy_unverified"].includes(reportStatus);
    const review=record.review||{},core=CORE();
    const generated=core.buildSections(record.instrument,record.answers||{},clientId,record.scoringResult||undefined);
    const savedSections=record.sections||{};
    const hasExaminerEdits=Boolean(review.updatedAt)||reportFinal;
    const sectionValues=Object.assign({},generated,hasExaminerEdits?savedSections:{});
    const title=el("div","flex flex-wrap justify-between items-center gap-2");
    const titleText=el("div");
    titleText.append(el("h4","text-sm font-extrabold text-slate-900","Laporan Asesmen • Tinjauan Pemeriksa"));
    titleText.append(el("p","mt-1 text-[11px] text-slate-500",record.instrument==="K1"?"Asesmen klinis dan psikososial ODHIV.":"Profil literasi HIV, stigma sosial, dan sikap masyarakat."));
    const badge=el("span","rounded-full px-3 py-1 text-[10px] font-extrabold "+(["approved","archived"].includes(reportStatus)?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-800"),reportWorkflowLabel(reportStatus));
    title.append(titleText,badge);wrapper.appendChild(title);
    const meta=el("div","rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600");
    meta.textContent="ID Klien: "+clientId+(clientName?" • "+clientName:"")+"\nTanggal pengiriman: "+(record.submittedAt?new Date(record.submittedAt).toLocaleString("id-ID"):"Belum dikirim")+"\nSumber data: jawaban kuesioner independen "+record.instrument+".";
    meta.style.whiteSpace="pre-line";wrapper.appendChild(meta);
    const print=el("button",smallButton,"Cetak / Simpan PDF");
    print.type="button";print.addEventListener("click",()=>{
      if(!printAssessmentReport(record,clientId,clientName,Object.fromEntries(Object.entries(editors).map(([key,input])=>[key,input.value])))){
        feedback.textContent="Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini, lalu coba kembali.";
        feedback.className="w-full text-xs text-rose-700";
      }
    });
    const editors={};
    const labels=[
      ["hasilSkoring","1. Ringkasan Skor & Hasil Instrumen","Skor total dan profil setiap dimensi berdasarkan jawaban yang tersedia."],
      ["interpretasiNorma","2. Interpretasi Skor & Batasan","Kategori operasional, makna ringkas, serta batas penggunaan hasil."],
      ["validitasProtokol","3. Validitas Protokol & Kualitas Respons","Kelengkapan, kondisi interpretasi, dan keterbatasan data."],
      ["validitasSilang","4. Validitas Silang & Triangulasi","Hal yang perlu dikonfirmasi melalui wawancara atau sumber data lain."],
      ["formulasiKasus","5. Formulasi Profil Asesmen","Hipotesis kerja/deskripsi pola respons, bukan diagnosis otomatis."],
      ["rencanaTindakLanjut",record.instrument==="K1"?"6. Rekomendasi Arah Intervensi Klinis":"6. Rekomendasi Arah Edukasi","Rekomendasi disesuaikan dengan sinyal hasil dan konteks responden."],
      ["observasiSOAP","7. Observasi Lanjutan sesuai SOAP","Pisahkan data subjektif, temuan objektif, analisis sementara, dan rencana."]
    ];
    wrapper.appendChild(print);
    labels.forEach(([key,label,description])=>{
      const field=el("label","block text-xs font-bold text-slate-700",label);
      const help=el("p","mt-1 text-[10px] leading-relaxed font-normal text-slate-500",description);
      const input=el("textarea","mt-1 w-full min-h-28 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-slate-800");
      input.maxLength=12000;input.value=sectionValues[key]||"";input.disabled=reportFinal;input.dataset.section=key;
      field.append(help,input);wrapper.appendChild(field);editors[key]=input;
    });
    const examinerLabel=el("label","block text-xs font-bold text-slate-700","Nama pemeriksa");
    const examiner=el("input","mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm");
    examiner.type="text";examiner.maxLength=160;examiner.value=review.examinerName||context().counselorName||"";examiner.disabled=reportFinal;
    examinerLabel.appendChild(examiner);wrapper.appendChild(examinerLabel);
    const notesLabel=el("label","block text-xs font-bold text-slate-700","Catatan tinjauan pemeriksa (minimal 10 karakter untuk finalisasi)");
    const notes=el("textarea","mt-1 w-full min-h-24 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed");
    notes.maxLength=12000;notes.value=review.reviewNotes||"";notes.disabled=reportFinal;notesLabel.appendChild(notes);wrapper.appendChild(notesLabel);
    const checklist=el("div","rounded-xl border border-rose-100 bg-rose-50/50 p-3");
    checklist.append(el("p","text-xs font-extrabold text-slate-800","Checklist tindakan keselamatan (centang hanya tindakan yang benar-benar dilakukan)"));
    const currentChecks=new Set(review.checkedSafetyIds||[]);
    const descriptions={
      suicide_risk_protocol:"Asesmen keselamatan lanjutan dan rencana keselamatan telah dilakukan bersama klien.",
      arv_pdp_referral:"Koordinasi/rujukan layanan PDP atau dukungan sebaya terkait ARV telah dilakukan.",
      sti_medical_consult:"Klien telah memperoleh arahan konsultasi medis terkait gejala IMS."
    };
    const checks={};
    Object.keys(descriptions).forEach(id=>{
      const row=el("label","mt-2 flex items-start gap-2 text-xs leading-relaxed text-slate-700");
      const input=document.createElement("input");input.type="checkbox";input.value=id;input.checked=currentChecks.has(id);input.className="mt-0.5";
      input.disabled=reportFinal;input.dataset.safetyId=id;checks[id]=input;
      row.append(input,el("span","",descriptions[id]));checklist.appendChild(row);
    });
    wrapper.appendChild(checklist);
    const actions=el("div","flex flex-wrap gap-2");
    const feedback=el("p","w-full text-xs text-slate-500","Periksa isi laporan, sesuaikan dengan wawancara dan observasi, lalu simpan draf atau finalisasi.");
    const save=el("button",smallButton,"Simpan Perubahan");save.type="button";save.disabled=reportFinal;
    const finalize=el("button",primaryButton,
      reportStatus==="submitted"?"Kirim ke Antrean Pemeriksaan":
      reportStatus==="pending_review"?"Mulai Pemeriksaan":
      reportStatus==="in_review"?"Setujui Laporan":"Tahap Pemeriksaan Selesai");
    finalize.type="button";finalize.disabled=!["submitted","pending_review","in_review"].includes(reportStatus);
    const archive=el("button",smallButton,"Arsipkan Laporan");archive.type="button";archive.hidden=reportStatus!=="approved";archive.disabled=reportStatus!=="approved";
    const reopen=el("button",smallButton,"Buka Kembali untuk Ditinjau");reopen.type="button";reopen.hidden=!["approved","legacy_unverified"].includes(reportStatus);
    reopen.disabled=!["approved","legacy_unverified"].includes(reportStatus);
    actions.append(save,finalize,archive,reopen);wrapper.append(actions,feedback);
    async function persist(action,reason) {
      const ctx=context();
      if(!ctx.counselorToken){feedback.textContent="Sesi pemeriksa berakhir. Login kembali.";feedback.className="w-full text-xs text-rose-700";return;}
      if(examiner.value.trim().length<2){feedback.textContent="Nama pemeriksa wajib diisi minimal 2 karakter.";feedback.className="w-full text-xs text-rose-700";return;}
      if(action==="approve"&&notes.value.trim().length<10){feedback.textContent="Catatan pemeriksa minimal 10 karakter untuk persetujuan.";feedback.className="w-full text-xs text-rose-700";return;}
      const sections={};Object.entries(editors).forEach(([key,input])=>sections[key]=input.value);
      if(action==="approve"&&Object.values(sections).some(value=>!value.trim())){feedback.textContent="Semua tujuh bagian laporan harus terisi sebelum persetujuan.";feedback.className="w-full text-xs text-rose-700";return;}
      const checkedSafetyIds=Object.values(checks).filter(input=>input.checked).map(input=>input.dataset.safetyId);
      save.disabled=true;finalize.disabled=true;archive.disabled=true;reopen.disabled=true;feedback.textContent="Menyimpan laporan…";
      try{
        const result=await api("/api/hiv-psychosocial/review",{
          method:"POST",headers:authHeaders(true),
          body:JSON.stringify({clientId,instrument:record.instrument,assessmentId:record.assessmentId,examinerName:examiner.value.trim(),reviewNotes:notes.value,sections,checkedSafetyIds,action,reason:reason||""})
        });
        feedback.textContent="Status laporan: "+reportWorkflowLabel(result.reportStatus)+".";
        feedback.className="w-full text-xs text-emerald-700";
        await loadResults();
      }catch(error){
        feedback.textContent=error.message||"Laporan belum berhasil disimpan.";
        feedback.className="w-full text-xs text-rose-700";
      }finally{
        save.disabled=reportFinal;
        finalize.disabled=!["submitted","pending_review","in_review"].includes(reportStatus);
        archive.disabled=reportStatus!=="approved";
        reopen.disabled=!["approved","legacy_unverified"].includes(reportStatus);
      }
    }
    save.addEventListener("click",()=>persist("save",""));
    finalize.addEventListener("click",()=>{
      if(reportStatus==="submitted"){persist("queue_review","");return;}
      if(reportStatus==="pending_review"){persist("start_review","");return;}
      const required=(record.scoringResult&&record.scoringResult.flags||[]).map(flag=>flag.id);
      const checked=Object.values(checks).filter(input=>input.checked).map(input=>input.dataset.safetyId);
      const missing=required.filter(id=>!checked.includes(id));
      if(missing.length){feedback.textContent="Checklist tindakan yang relevan harus diselesaikan sebelum persetujuan.";feedback.className="w-full text-xs text-rose-700";return;}
      if(!window.confirm("Setujui laporan setelah seluruh isi, hasil, dan tindakan keselamatan diperiksa?"))return;
      persist("approve","");
    });
    archive.addEventListener("click",()=>{
      if(!window.confirm("Arsipkan laporan yang telah disetujui? Laporan akan terkunci."))return;
      persist("archive","");
    });
    reopen.addEventListener("click",()=>{
      const reason=window.prompt("Tuliskan alasan membuka kembali laporan untuk ditinjau:");
      if(!reason||!reason.trim())return;
      if(!window.confirm("Buka kembali laporan menjadi Sedang Ditinjau? Persetujuan harus dilakukan ulang."))return;
      persist("reopen",reason.trim());
    });
    if(reportFinal){
      const lock=el("p","rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800",
        reportStatus==="archived"?"Laporan telah diarsipkan dan dikunci.":
        reportStatus==="legacy_unverified"?"Status final historis belum terverifikasi. Buka kembali untuk pemeriksaan dan persetujuan ulang.":
        "Laporan telah disetujui pemeriksa pada "+(record.finalizedAt?new Date(record.finalizedAt).toLocaleString("id-ID"):"waktu tersimpan")+".");
      wrapper.insertBefore(lock,actions);
    }
    if(record.status!=="completed"){
      wrapper.querySelectorAll("textarea,input,button").forEach(node=>{node.disabled=true;});
      feedback.textContent="Kuesioner belum dikirim responden. Draf laporan belum dapat difinalisasi.";
    }
    return wrapper;
  }

  function renderRecord(record,clientId,clientName) {
    const article=el("article","rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3");
    const title=el("div","flex flex-wrap items-start justify-between gap-2");
    const left=el("div");
    left.append(el("h4","text-sm font-extrabold text-slate-900",record.instrument==="K1"?"Kuesioner 1 • Asesmen Klinis & Psikososial ODHIV":"Kuesioner 2 • Masyarakat"));
    left.append(el("p","mt-1 text-[11px] text-slate-500","ID Klien: "+clientId+(clientName?" • "+clientName:"")));
    left.append(el("p","text-[11px] text-slate-500","Dikirim: "+(record.submittedAt?new Date(record.submittedAt).toLocaleString("id-ID"):"Belum dikirim")));
    const status=el("span","rounded-full px-3 py-1 text-[10px] font-extrabold "+(record.status==="completed"?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-800"),record.status==="completed"?"RESPONDEN SUDAH MENGIRIM":"DRAF RESPONDEN");
    title.append(left,status);article.appendChild(title);
    article.appendChild(createScoreSummary(record));
    article.appendChild(renderAnswers(record));
    if(record.status==="completed")article.appendChild(renderReportEditor(record,clientId,clientName));
    else article.append(el("p","rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900","Jawaban masih berupa draf. Responden belum menekan tombol kirim; laporan belum dapat difinalisasi."));
    return article;
  }

  async function loadResults() {
    if(!resultsRoot)return;
    const input=$(resultsRoot,"#hiv-psych-results-client-id");
    const status=$(resultsRoot,"#hiv-psych-results-status");
    const content=$(resultsRoot,"#hiv-psych-results-content");
    const clientId=String(input.value||context().clientId||"").trim();
    content.replaceChildren();
    if(!clientId||!/^[A-Za-z0-9_-]{1,100}$/.test(clientId)){status.textContent="Pilih klien atau masukkan ID Klien yang valid.";return;}
    if(!context().counselorToken){status.textContent="Login pemeriksa diperlukan untuk membaca hasil.";return;}
    status.textContent="Memuat hasil "+activeInstrument+"…";
    try{
      const data=await api("/api/hiv-psychosocial/results?clientId="+encodeURIComponent(clientId)+"&instrument="+activeInstrument,{headers:authHeaders(false)});
      status.textContent="ID Klien: "+clientId+" • "+data.count+" rekaman "+activeInstrument+".";
      if(!data.assessments.length){content.appendChild(el("p","rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600","Belum ada hasil "+activeInstrument+" untuk ID klien ini."));return;}
      data.assessments.forEach(record=>content.appendChild(renderRecord(record,clientId,data.clientName||"")));
    }catch(error){status.textContent=error.message||"Hasil belum dapat dimuat.";}
  }

  function mount() {
    const toolsRoot=document.querySelector("#psych-tools-hiv-tools");
    const resultsHost=document.querySelector("#hiv-psychosocial-results");
    if(toolsRoot)mountTools(toolsRoot);
    if(resultsHost){
      const resultsPanel=document.querySelector("#assessment-results-research");
      if(resultsPanel&&resultsHost.parentElement!==resultsPanel)resultsPanel.appendChild(resultsHost);
      createResultsShell(resultsHost);
      if(resultsPanel&&!resultsPanel.dataset.hivPsychosocialBound){
        resultsPanel.dataset.hivPsychosocialBound="true";
        const refresh=()=>loadResults();
        resultsPanel.addEventListener("click",event=>{if(event.target.closest("button[data-results-tab]"))window.setTimeout(refresh,80);});
      }
    }
    if(toolsRoot&&resultsHost)return true;
    return false;
  }
  function start() {
    if(mount())return;
    const observer=new MutationObserver(()=>{
      if(mount())observer.disconnect();
    });
    observer.observe(document.body,{childList:true,subtree:true});
    window.setTimeout(()=>{mount();observer.disconnect();},5000);
  }
  window.refreshHivPsychosocialResults=loadResults;
  window.addEventListener("psych-tools:mounted",()=>{
    const toolsRoot=document.querySelector("#psych-tools-hiv-tools");
    if(toolsRoot)mountTools(toolsRoot);
  });
  window.addEventListener("clinical:client-selected",event=>{
    if(resultsRoot){
      const id=event.detail&&event.detail.clientId;
      const input=$(resultsRoot,"#hiv-psych-results-client-id");
      if(id&&input)input.value=String(id);
      loadResults();
    }
  });
  window.addEventListener("clinical:client-changed",()=>{
    if(resultsRoot){const input=$(resultsRoot,"#hiv-psych-results-client-id");if(context().clientId&&input)input.value=String(context().clientId);loadResults();}
  });
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();