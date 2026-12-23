(function(){
"use strict";
let journalInstallPrompt = null;
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();journalInstallPrompt=event;});
function el(id){return document.getElementById(id)}
function panel(){
 const p=document.createElement("section");p.id="client-journaling-panel";p.className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3";
 p.innerHTML='<style>.j30f{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:650}.j30f input,.j30f textarea,.j30f select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:inherit;font-weight:400}.name-field{display:flex;flex-direction:column;gap:9px;margin:0 0 22px;padding:17px 18px;border:1px solid #dbe5f1;border-radius:18px;background:linear-gradient(145deg,#f8fbff,#f7f5ff);font-size:13px;font-weight:800;color:#24324f;box-shadow:0 5px 18px rgba(37,65,112,.05)}.name-field .name-hint{font-size:11px;font-weight:500;color:#64748b;line-height:1.45}.name-field input{width:100%;min-height:50px;box-sizing:border-box;border:1px solid #cbd8e8;border-radius:12px;padding:13px 15px;font:500 15px/1.4 Inter,system-ui,sans-serif;color:#1e293b;background:#fff;transition:border-color .18s,box-shadow .18s}.name-field input:focus{outline:none;border-color:#718ee8;box-shadow:0 0 0 4px rgba(113,142,232,.14)}.name-field input[readonly]{background:#f1f5f9;color:#475569;cursor:not-allowed}.j30f textarea{min-height:90px}.j30b{border-radius:10px;padding:10px 14px;background:#142b4a;color:white;font-size:13px;font-weight:700}.j30muted{font-size:12px;color:#64748b}.j30grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media(max-width:640px){.j30grid{grid-template-columns:1fr}}</style>'+
 '<header><p class="text-xs font-bold uppercase tracking-wider text-teal-700">Pendampingan harian</p><h2 class="text-xl font-bold">JURNALING KLIEN</h2><p class="j30muted">Program refleksi dan pemantauan 30 hari. Respons asinkron, bukan layanan darurat 24 jam.</p></header>'+
 '<div id="j30-link-tools" class="rounded-xl bg-slate-50 p-3 space-y-2"><b class="text-sm">Tautan khusus klien</b><p class="j30muted">Gunakan bagian Tautan khusus klien pada menu Jurnaling Klien. Pilih klien untuk menerbitkan tautan pribadi.</p><button id="j30-link-create" class="j30b" type="button">Buat Tautan Jurnaling</button><input id="j30-link" class="w-full rounded-lg border p-2 text-xs" readonly hidden><button id="j30-link-copy" class="j30b" type="button" hidden>Salin Tautan</button><p id="j30-link-status" class="j30muted" role="status" aria-live="polite"></p></div>'+
 '<div class="flex justify-between items-center gap-2"><b>Panel Tinjauan Pemeriksa</b><button id="j30-refresh" class="j30b" type="button">Muat Ulang Jurnal</button></div><div class="rounded-xl border border-slate-200 bg-white p-3 space-y-2"><label for="j30-client-select" class="block text-xs font-bold text-slate-700">Pilih klien yang mengisi jurnal</label><select id="j30-client-select" class="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm font-semibold text-slate-800"><option value="">Memuat daftar klien…</option></select><p id="j30-stats" class="j30muted">Pilih nama klien untuk melihat entri dan membalas.</p></div><div id="j30-queue" class="flex flex-wrap gap-2"></div><section class="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2" aria-label="Tinjauan sinyal kewalahan"><div class="flex items-center justify-between gap-2"><b class="text-sm">Tinjauan Sinyal Kewalahan</b><span id="j30-signal-count" class="j30muted">0 sinyal</span><p id="j30-signal-alert" class="j30muted" role="status"></p></div><div class="flex flex-wrap gap-2"><button type="button" class="j30b" data-signal-filter="all">Semua</button><button type="button" class="j30b" data-signal-filter="pending_review">Menunggu</button><button type="button" class="j30b" data-signal-filter="reviewed">Ditinjau</button></div><div id="j30-signal-list" class="space-y-2"></div><div id="j30-signal-detail" class="rounded-lg bg-white p-3 text-sm">Pilih sinyal untuk melihat detail.</div><label class="j30f">ID Pemeriksa<input id="j30-signal-reviewer" maxlength="100" placeholder="ID pemeriksa"></label><label class="j30f">Catatan tindak lanjut<textarea id="j30-signal-note" maxlength="2000" placeholder="Catat langkah tindak lanjut..."></textarea></label><button id="j30-signal-review" class="j30b" type="button" disabled>Simpan Tinjauan</button><p id="j30-signal-status" class="j30muted" role="status"></p></section>'+
 '<div class="j30grid"><label class="j30f">Hari<select id="j30-ex-day">'+Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'">Hari '+(i+1)+'</option>').join("")+'</select></label><label class="j30f">Tanda kewalahan<div id="j30-overwhelm" class="p-2 bg-slate-50 rounded-lg">-</div></label><label class="j30f">Tanggal<div id="j30-date" class="p-2 bg-slate-50 rounded-lg">-</div></label></div><div id="j30-preview" class="rounded-xl border p-3 text-sm whitespace-pre-wrap">Pilih hari.</div>'+
 '<label class="j30f">Balasan reflektif untuk klien<textarea id="j30-reply" maxlength="1500"></textarea></label><div class="j30grid"><label class="j30f">Observasi klinis privat<textarea id="j30-private" maxlength="1500"></textarea></label><label class="j30f">Tag observasi<input id="j30-tag" maxlength="80"></label><div class="flex items-end"><button id="j30-save" class="j30b w-full" type="button">Simpan Balasan & Observasi</button></div></div><div class="flex flex-wrap gap-2"><button id="j30-print" class="j30b" type="button">Cetak PDF A4 + Grafik</button><button id="j30-summary" class="j30b" type="button">Rekap ke Ringkasan Klien</button></div><p id="j30-status" class="j30muted" role="status"></p>';
 return p;
}
async function api(path,opt){let r;try{r=await fetch(path,opt||{});}catch(error){throw new Error("Koneksi ke server gagal. Periksa jaringan lalu coba kembali.");}const raw=await r.text();let d=null;try{d=raw?JSON.parse(raw):null;}catch(_){}if(!r.ok||!d||d.ok===false){if(r.status===401&&opt&&opt.headers&&opt.headers.Authorization)window.dispatchEvent(new CustomEvent("asesmen:counselor-session-expired"));const fallback=!d?"Server memberi respons yang tidak dapat dibaca (HTTP "+r.status+").":("Permintaan ditolak server (HTTP "+r.status+").");const error=new Error(d&&(d.message||d.error)||fallback);error.status=r.status;error.code=d&&d.code||"JOURNAL_REQUEST_FAILED";throw error;}return d}
function mount(p){
 let data={entries:{}};
 let selectedClientId=String(window.getClientJournalingContext&&window.getClientJournalingContext().clientId||"").trim();const id=()=>String(selectedClientId||"").trim(),token=()=>String(window.getClientJournalingContext&&window.getClientJournalingContext().counselorToken||"");
 let signalFilter="all",selectedSignalId="",activeClientListRequest=0,activeJournalRequest=0;
 window.addEventListener("asesmen:counselor-session-expired",()=>{
  activeClientListRequest++;activeJournalRequest++;
  selectedClientId="";selectedSignalId="";data={entries:{},overwhelm_signals:[]};
  p.hidden=true;
  ["j30-stats","j30-preview","j30-date","j30-overwhelm","j30-status","j30-signal-status","j30-link-status"].forEach(key=>{const node=el(key);if(node)node.textContent="Akses terkunci. Login kembali untuk membuka data jurnal.";});
  ["j30-reply","j30-private","j30-tag","j30-signal-reviewer","j30-signal-note"].forEach(key=>{const node=el(key);if(node)node.value="";});
  ["j30-queue","j30-signal-list"].forEach(key=>{const node=el(key);if(node)node.replaceChildren();});
  renderSafeSignals();
 });
 function renderSafeSignals(){
  const signals=Array.isArray(data.overwhelm_signals)?data.overwhelm_signals:[];
  const filtered=signals.filter(x=>signalFilter==="all"||(x.examinerReview&&x.examinerReview.reviewStatus||"pending_review")===signalFilter);
  const pendingCount=signals.filter(x=>(x.examinerReview&&x.examinerReview.reviewStatus||"pending_review")==="pending_review").length;el("j30-signal-count").textContent=signals.length+" sinyal";el("j30-signal-alert").textContent=pendingCount?"[Perhatian] "+pendingCount+" sinyal kewalahan berat menunggu tindak lanjut pemeriksa.":"";
  const list=el("j30-signal-list");list.replaceChildren();
  if(!filtered.length){const empty=document.createElement("p");empty.className="j30muted";empty.textContent="Tidak ada sinyal pada filter ini.";list.append(empty);}
  filtered.forEach(signal=>{const b=document.createElement("button");b.type="button";b.className="w-full rounded-lg border border-amber-200 bg-white p-3 text-left text-sm";const status=signal.examinerReview&&signal.examinerReview.reviewStatus||"pending_review";b.textContent=new Date(signal.recordedAt).toLocaleString("id-ID")+" • "+(status==="reviewed"?"Sudah ditinjau":"Menunggu tinjauan")+" • "+({jeda_90_detik:"Jeda 90 detik",minta_dukungan:"Minta dukungan",keluar_simpan_aman:"Keluar dan simpan aman"}[signal.clientSignal&&signal.clientSignal.selectedQuickAction]||"Langkah aman");b.setAttribute("aria-pressed",String(signal.signalId===selectedSignalId));b.onclick=()=>{selectedSignalId=signal.signalId;renderSafeSignals()};list.append(b)});
  const selected=signals.find(x=>x.signalId===selectedSignalId);
  const detail=el("j30-signal-detail"),save=el("j30-signal-review");
  if(!selected){detail.textContent=signals.length?"Pilih sinyal untuk melihat detail.":"Belum ada sinyal kewalahan untuk klien ini.";save.disabled=true;el("j30-signal-reviewer").value="";el("j30-signal-note").value="";return;}
  const draft=selected.partialJournalDraft||{},sig=selected.clientSignal||{},review=selected.examinerReview||{};
  detail.textContent="Waktu: "+new Date(selected.recordedAt).toLocaleString("id-ID")+"\nAksi: "+({jeda_90_detik:"Ambil jeda 90 detik sekarang",minta_dukungan:"Tandai butuh perhatian pendamping",keluar_simpan_aman:"Keluar dulu, simpan aman"}[sig.selectedQuickAction]||"-")+"\nStatus: "+(review.reviewStatus||"pending_review")+"\nCatatan klien: "+(sig.optionalBriefNote||"-")+"\n\nProgres parsial Hari "+(draft.dayNumber||"-")+"\nPemicu: "+(draft.mainEventOrTrigger||"-")+"\nRefleksi: "+(draft.reflectionText||"-")+"\nLangkah: "+(draft.helpfulStrategyOrExercise||"-");
  el("j30-signal-reviewer").value=review.reviewedByExaminerId||el("j30-signal-reviewer").value||"";
  el("j30-signal-note").value=review.examinerFollowUpNote||"";
  save.disabled=review.reviewStatus==="reviewed";
 }
 function show(){const n=Number(el("j30-ex-day").value),e=data.entries[String(n)],o=e&&e.observation_metrics||{},r=e&&e.counseling_reflection||{},f=e&&e.practitioner_feedback||{},v=e&&e.private_examiner_observation||{};el("j30-overwhelm").textContent=o.overwhelm_flag?"Ya — prioritas":"Tidak";el("j30-date").textContent=e&&e.date||"Belum ada";el("j30-preview").textContent=e?"Tekanan: "+o.distress_or_mood_scale+"/10 • Tidur: "+o.sleep_quality_scale+"/10 • Regulasi: "+o.emotion_regulation_ease_scale+"/10\nEmosi (1–10): "+Object.entries(o.emotion_intensity_scores||{}).map(([key,value])=>({happiness:"Bahagia",sadness:"Sedih",anger:"Marah",fear:"Takut",disgust:"Jijik",anxiety:"Cemas"}[key]+": "+(value==null?"-":value))).join(" • ")+"\nPemicu: "+(o.main_event_or_trigger||"-")+"\nRefleksi: "+(r.reflection_text||"-")+"\nLatihan: "+(r.helpful_strategy_or_exercise||"-"):"Belum ada entri.";el("j30-reply").value=f.client_reply_note||"";el("j30-private").value=v.behavioral_note||"";el("j30-tag").value=v.clinical_tag||"";}
 async function refreshClients(){
  const requestId=++activeClientListRequest;
  const requestToken=token();
  if(!requestToken)throw Error("Sesi konselor tidak aktif. Silakan login kembali.");
  const select=el("j30-client-select");
  const payload=await api("/api/clients",{headers:{Authorization:"Bearer "+requestToken},cache:"no-store"});
  if(requestId!==activeClientListRequest||token()!==requestToken)return false;
  const clients=(payload.clients||[]).filter(c=>Number(c.journalEntries||0)>0||c.hasJournal||c.hasOverwhelmSignal);
  const context=window.getClientJournalingContext&&window.getClientJournalingContext()||{};
  const activeId=String(context.clientId||"").trim();
  // Keep the active client selectable before their first journal entry.
  if(activeId&&/^[A-Za-z0-9_-]{1,100}$/.test(activeId)&&!clients.some(c=>String(c.clientId||"")===activeId)){
    clients.unshift({clientId:activeId,clientName:String(context.clientName||""),journalEntries:0,hasJournal:false,activeContext:true});
  }
  select.replaceChildren();
  if(!clients.length){
    activeJournalRequest++;
    const option=document.createElement("option");option.value="";option.textContent="Pilih klien aktif pada dashboard terlebih dahulu";select.append(option);
    el("j30-stats").textContent="Pilih klien di dashboard untuk menerbitkan tautan jurnal pertama.";
    el("j30-queue").replaceChildren();data={entries:{},overwhelm_signals:[]};selectedSignalId="";show();renderSafeSignals();return true;
  }
  clients.sort((a,b)=>{
    if(a.activeContext)return -1;if(b.activeContext)return 1;
    return String(a.clientName||"").localeCompare(String(b.clientName||""),"id");
  });
  clients.forEach(c=>{
    const option=document.createElement("option");option.value=c.clientId;
    option.textContent=(c.clientName||"Klien tanpa nama")+" • "+(c.clientId||"")+(Number(c.journalEntries||0)>0?"":" • Belum mulai jurnal");
    select.append(option);
  });
  if(!clients.some(c=>c.clientId===selectedClientId))selectedClientId=activeId&&clients.some(c=>c.clientId===activeId)?activeId:clients[0].clientId;
  select.value=selectedClientId;
  return await refresh();
 }
 async function refresh(){
  const requestId=++activeJournalRequest;
  const requestClientId=id(),requestToken=token();
  if(!requestClientId||!requestToken)throw Error("Pilih klien dan pastikan sesi pemeriksa aktif.");
  const payload=await api("/api/journal/30days?clientId="+encodeURIComponent(requestClientId),{headers:{Authorization:"Bearer "+requestToken},cache:"no-store"});
  if(requestId!==activeJournalRequest||id()!==requestClientId||token()!==requestToken)return false;
  if(payload.client_id&&String(payload.client_id)!==requestClientId)throw Error("Respons jurnal tidak cocok dengan Client ID yang dipilih.");
  data=payload;
  const a=Object.values(data.entries||{}).sort((x,y)=>Number(x.day_number)-Number(y.day_number));
  const pending=a.filter(x=>!String(x.practitioner_feedback&&x.practitioner_feedback.client_reply_note||"").trim()).length;
  el("j30-stats").textContent=(data.client_name||"Klien")+" • "+a.length+"/30 entri • "+pending+" balasan belum dikirim • "+(data.overwhelm_signals||[]).length+" sinyal kewalahan";
  const q=el("j30-queue");q.replaceChildren();
  a.forEach(x=>{
    const b=document.createElement("button");b.className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300";
    b.textContent="Hari "+x.day_number+(x.practitioner_feedback&&x.practitioner_feedback.client_reply_note?" • Sudah dibalas":" • Belum dibalas");
    b.onclick=()=>{el("j30-ex-day").value=x.day_number;show()};q.append(b);
  });
  if(a.length){const selected=Number(el("j30-ex-day").value);if(!data.entries[String(selected)])el("j30-ex-day").value=a[0].day_number;}
  show();
  const currentSignals=Array.isArray(data.overwhelm_signals)?data.overwhelm_signals:[];
  if(!currentSignals.some(signal=>signal.signalId===selectedSignalId))selectedSignalId=currentSignals.length?currentSignals[0].signalId:"";
  renderSafeSignals();
  return true;
 }
 window.ClientJournaling.selectExaminerClient = async function (clientId) {
  const nextId=String(clientId||"").trim();
  if(!/^[A-Za-z0-9_-]{1,100}$/.test(nextId))throw Error("ID Klien untuk panel jurnal tidak valid.");
  selectedClientId=nextId;
  activeJournalRequest++;
  await refreshClients();
  if(selectedClientId!==nextId)return false;
  const clientSelect=el("j30-client-select");
  if(clientSelect)clientSelect.value=nextId;
  return true;
 };
 el("j30-link-create").onclick=async()=>{try{
   const clientId=id();
   if(!/^[A-Za-z0-9_-]{1,100}$/.test(clientId))throw Error("Pilih klien aktif yang memiliki ID valid terlebih dahulu.");
   el("j30-link-create").disabled=true;el("j30-link-status").textContent="Menerbitkan tautan aman...";
   const s=await api("/api/client-share",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token()},body:JSON.stringify({clientId:clientId,daysValid:30})});
   if(!s.token)throw Error("Server tidak mengembalikan token akses. Tautan belum diterbitkan.");
   const u=new URL("/jurnal/",location.origin);u.searchParams.set("client",clientId);u.hash=new URLSearchParams({access:s.token}).toString();
   el("j30-link").value=u.toString();el("j30-link").hidden=false;el("j30-link-copy").hidden=false;el("j30-link-status").textContent="Tautan aman berhasil diterbitkan untuk ID "+clientId+". Tautan lain yang sudah dikirim ke klien ini tetap berlaku. Bila klien ganti HP, gunakan tombol Reset akses pada Manajemen Klien. Berlaku 30 hari.";
  }catch(e){el("j30-link-status").textContent=e.message||"Tautan jurnaling gagal diterbitkan."}finally{el("j30-link-create").disabled=false}};
 el("j30-link-copy").onclick=()=>{const value=String(el("j30-link").value||"").trim();if(!value){el("j30-link-status").textContent="Buat tautan terlebih dahulu sebelum menyalin.";return;}navigator.clipboard.writeText(value).then(()=>el("j30-link-status").textContent="Tautan disalin.").catch(()=>el("j30-link-status").textContent="Salin tautan dari kolom secara manual.");};
 el("j30-client-select").onchange=()=>{selectedClientId=el("j30-client-select").value;activeJournalRequest++;selectedSignalId="";el("j30-signal-status").textContent="";el("j30-ex-day").value="1";refresh().then(()=>el("j30-status").textContent="Jurnal klien dimuat.").catch(e=>el("j30-status").textContent=e.message)};el("j30-refresh").onclick=()=>refreshClients().then(()=>el("j30-status").textContent="Daftar klien dan jurnal dimuat.").catch(e=>el("j30-status").textContent=e.message);
 el("j30-ex-day").onchange=show;
 p.querySelectorAll("[data-signal-filter]").forEach(b=>b.onclick=()=>{signalFilter=b.dataset.signalFilter||"all";renderSafeSignals()});
 el("j30-signal-review").onclick=async()=>{const button=el("j30-signal-review"),signalId=selectedSignalId,clientId=id();if(!signalId||!clientId||!token()){el("j30-signal-status").textContent="Pilih klien dan sinyal yang akan ditinjau, lalu pastikan sesi pemeriksa aktif.";return;}button.disabled=true;el("j30-signal-status").textContent="Menyimpan tindak lanjut...";try{const result=await api("/api/journal/30days/signal?clientId="+encodeURIComponent(clientId),{method:"PUT",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token()},body:JSON.stringify({signalId,reviewedByExaminerId:el("j30-signal-reviewer").value,examinerFollowUpNote:el("j30-signal-note").value})});if(!result.signal||result.signal.signalId!==signalId||!result.signal.examinerReview||result.signal.examinerReview.reviewStatus!=="reviewed")throw Error("Server belum mengonfirmasi penyimpanan tinjauan. Periksa ulang sebelum mencoba lagi.");data.overwhelm_signals=(Array.isArray(data.overwhelm_signals)?data.overwhelm_signals:[]).map(signal=>signal.signalId===signalId?result.signal:signal);renderSafeSignals();el("j30-signal-status").textContent="Tinjauan berhasil disimpan dan dikonfirmasi server.";try{await refresh();el("j30-signal-status").textContent="Tinjauan tersimpan. Data terbaru berhasil dimuat.";}catch(refreshError){el("j30-signal-status").textContent="Tinjauan sudah tersimpan di server, tetapi daftar terbaru gagal dimuat. Gunakan Muat Ulang Jurnal.";}}catch(error){el("j30-signal-status").textContent=error.message||"Tinjauan belum berhasil disimpan.";button.disabled=false;}};

 el("j30-save").onclick=async()=>{
  const button=el("j30-save"),statusNode=el("j30-status"),clientId=id(),dayNumber=Number(el("j30-ex-day").value);
  if(!clientId||!token()){statusNode.textContent="Pilih klien dan pastikan sesi pemeriksa masih aktif.";return;}
  if(!Number.isInteger(dayNumber)||dayNumber<1||dayNumber>30||!data.entries||!data.entries[String(dayNumber)]){
    statusNode.textContent="Pilih hari yang sudah memiliki entri jurnal dari klien.";return;
  }
  button.disabled=true;button.textContent="Menyimpan…";statusNode.textContent="Mengirim balasan dan observasi ke server…";
  try{
    const result=await api("/api/journal/30days/feedback?clientId="+encodeURIComponent(clientId),{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token()},
      body:JSON.stringify({clientId:clientId,dayNumber:dayNumber,clientReplyNote:el("j30-reply").value,behavioralNote:el("j30-private").value,clinicalTag:el("j30-tag").value})
    });
    if(!result.entry||result.client_id!==clientId||Number(result.day_number)!==dayNumber)throw Error("Server belum mengonfirmasi penyimpanan balasan untuk klien dan hari yang dipilih. Muat ulang jurnal sebelum mencoba kembali.");
    data.entries=data.entries||{};data.entries[String(dayNumber)]=result.entry;show();
    statusNode.textContent="Balasan dan observasi berhasil disimpan di server.";
    try{await refresh();}catch(refreshError){statusNode.textContent="Balasan sudah tersimpan di server, tetapi daftar jurnal gagal dimuat ulang. Jangan kirim ulang; tekan Muat Ulang Jurnal. "+(refreshError.message||"");return;}
    statusNode.textContent="Balasan klien dan observasi privat berhasil disimpan dan dikonfirmasi server.";
  }catch(error){statusNode.textContent=(error.message||"Balasan jurnaling gagal disimpan.")+(error.status?" (HTTP "+error.status+")":"");}
  finally{button.disabled=false;button.textContent="Simpan Balasan & Observasi";}
 };
 el("j30-summary").onclick=async()=>{try{if(!window.importJournal30Summary)throw Error("Integrasi Ringkasan Klien belum tersedia. Muat ulang aplikasi.");el("j30-status").textContent="Menyiapkan rekap deskriptif ke draf Ringkasan Klien…";const result=await window.importJournal30Summary(data);const tab=document.querySelector('[data-section="documentation"]');if(tab)tab.click();el("j30-status").textContent="Rekap "+result.entries+"/30 entri dimasukkan ke draf Ringkasan Klien. Tinjau dan simpan secara manual."; }catch(e){el("j30-status").textContent=e.message||"Rekap belum berhasil dimasukkan."}};
 el("j30-print").onclick=()=>{const rows=Object.values(data.entries||{}).sort((a,b)=>a.day_number-b.day_number),w=window.open("","_blank");if(!w){el("j30-status").textContent="Izinkan pop-up untuk mencetak.";return;}const safe=x=>String(x||"-").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));const points=k=>rows.map(e=>(24+(e.day_number-1)*20)+","+(170-(Number(e.observation_metrics[k]||5)-1)*15)).join(" ");const chart='<h2>Grafik tren harian (skala 1–10)</h2><svg viewBox="0 0 640 190" width="100%" xmlns="http://www.w3.org/2000/svg"><path d="M24 20V170H620" fill="none" stroke="#94a3b8"/><polyline fill="none" stroke="#8f14b8" stroke-width="2.5" points="'+points("distress_or_mood_scale")+'"/><polyline fill="none" stroke="#6495ed" stroke-width="2.5" points="'+points("sleep_quality_scale")+'"/><polyline fill="none" stroke="#10b981" stroke-width="2.5" points="'+points("emotion_regulation_ease_scale")+'"/></svg><p>Ungu: tekanan/emosi • biru: kualitas tidur • hijau: kemudahan regulasi emosi. Grafik bersifat deskriptif, bukan diagnosis.</p>';w.document.write('<html><head><title>Laporan Jurnaling 30 Hari</title><style>@page{size:A4;margin:12mm}body{font:10pt Arial;color:#142b4a}table{width:100%;border-collapse:collapse;font-size:8pt}td,th{border:1px solid #bbb;padding:5px;vertical-align:top}th{background:#eef4ff}</style></head><body><h1>Laporan Jurnaling Klien — 30 Hari</h1><p>ID '+safe(data.client_id)+' • '+rows.length+'/30 entri</p><table><tr><th>Hari</th><th>Tekanan/Tidur/Regulasi</th><th>Pemicu</th><th>Refleksi & latihan</th><th>Balasan</th></tr>'+rows.map(e=>'<tr><td>'+e.day_number+'<br>'+safe(e.date)+'</td><td>'+[e.observation_metrics.distress_or_mood_scale,e.observation_metrics.sleep_quality_scale,e.observation_metrics.emotion_regulation_ease_scale].join("/")+'</td><td>'+safe(e.observation_metrics.main_event_or_trigger)+'</td><td>'+safe(e.counseling_reflection.reflection_text)+'<br>'+safe(e.counseling_reflection.helpful_strategy_or_exercise)+'</td><td>'+safe(e.practitioner_feedback.client_reply_note)+'</td></tr>').join("")+'</table><script>onload=()=>print()<\/script></body></html>');w.document.close();};
 // The dashboard shell is mounted before the counselor finishes logging in.
 // Retry the examiner workspace load after authentication instead of leaving
 // the journal menu in its initial, empty state.
 async function refreshExaminerWorkspace(){
  if(!token())return;
  p.hidden=false;
  const status=el("j30-status");
  if(status)status.textContent="Memuat daftar klien dan jurnal...";
  try{
   await refreshClients();
   if(status)status.textContent="Daftar klien dan jurnal siap ditinjau.";
  }catch(error){
   if(status)status.textContent=error&&error.message?error.message:"Jurnaling Klien belum dapat dimuat. Coba Muat Ulang Jurnal.";
  }
 }
 window.addEventListener("counselor:dashboard-ready",refreshExaminerWorkspace);
 window.addEventListener("clinical:client-selected",()=>{
  p.hidden=false;
  refreshClients().catch(e=>el("j30-status").textContent=e.message);
 });
 if(token())refreshExaminerWorkspace();
}
async function clientPage(){
 const root=el("client-journal-root");if(!root)return;
 const q=new URLSearchParams(location.search),hashParams=new URLSearchParams(location.hash.slice(1));
 const idPattern=/^[A-Za-z0-9_-]{1,100}$/,tokenPattern=/^[A-Za-z0-9_-]{40,80}$/,devicePattern=/^[a-fA-F0-9]{64}$/;
 const standaloneMode=Boolean(navigator.standalone===true||(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches));
 const recoveryMode=q.get("recover")==="1";
 function readJournalCookie(){
   try{
     const item=document.cookie.split(";").map(value=>value.trim()).find(value=>value.indexOf("j30_access=")===0);
     if(!item)return null;
     const parts=decodeURIComponent(item.slice("j30_access=".length)).split(".");
     if(parts.length!==3||!idPattern.test(parts[0])||!tokenPattern.test(parts[1])||!devicePattern.test(parts[2]))return null;
     return {clientId:parts[0],share:parts[1],device:parts[2]};
   }catch(_){return null;}
 }
 function saveJournalCookie(){
   try{document.cookie="j30_access="+encodeURIComponent(clientId+"."+share+"."+device)+"; Max-Age=2592000; Path=/jurnal/; SameSite=Lax; Secure";}catch(_){}
 }
 let clientId=(q.get("client")||"").trim(),share=hashParams.get("access")||"",cookieAccess=readJournalCookie();
 const inviteFromUrl=idPattern.test(clientId)&&tokenPattern.test(share);
 if(!inviteFromUrl&&!recoveryMode){
   if(cookieAccess){clientId=cookieAccess.clientId;share=cookieAccess.share;}
   else{
     try{
       const saved=JSON.parse(localStorage.getItem("asesmen_journal_last_link")||"null");
       if(saved&&idPattern.test(saved.clientId||"")&&tokenPattern.test(saved.share||"")){clientId=saved.clientId;share=saved.share;}
     }catch(_){}
   }
 }
 if((!idPattern.test(clientId)||!tokenPattern.test(share))&&cookieAccess){clientId=cookieAccess.clientId;share=cookieAccess.share;}
 if(!idPattern.test(clientId)||!tokenPattern.test(share)){
   if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("/jurnal/sw.js",{scope:"/jurnal/",updateViaCache:"none"}).catch(()=>{});
   root.innerHTML='<main style="max-width:520px;margin:12vh auto;padding:24px;background:#fff;border:1px solid #dbe3f0;border-radius:20px;font:14px/1.6 system-ui;color:#172554"><h1 style="font-size:24px;font-weight:800">Hubungkan Jurnaling Harianku</h1><p>Tempel tautan pribadi dari konselor untuk menghubungkan perangkat ini.</p><p style="padding:12px;border-radius:12px;background:#eff6ff;color:#1e3a8a;font-size:12px"><b>Jika seluruh data situs/browser terhapus:</b> minta konselor menekan <b>Reset akses</b> lalu menerbitkan tautan pribadi baru. Tautan lama mungkin sudah terikat pada perangkat sebelumnya. Catatan jurnal yang sudah dikirim tetap tersimpan aman di server dan tidak ikut terhapus.</p><label for="j30-invite-url" style="display:block;font-weight:700;margin:14px 0 6px">Tautan pribadi</label><textarea id="j30-invite-url" rows="4" style="width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:12px" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button id="j30-import-invite" type="button" style="margin-top:12px;padding:12px 16px;border:0;border-radius:12px;background:#142b4a;color:white;font-weight:800">Hubungkan perangkat</button><p id="j30-invite-status" role="status" style="color:#b45309"></p></main>';
   const importButton=el("j30-import-invite");
   if(importButton)importButton.addEventListener("click",()=>{
     try{
       const invite=new URL(String(el("j30-invite-url").value||"").trim(),location.origin);
       const inviteClient=(invite.searchParams.get("client")||"").trim();
       const inviteToken=new URLSearchParams(invite.hash.slice(1)).get("access")||"";
       if(!idPattern.test(inviteClient)||!tokenPattern.test(inviteToken))throw new Error("Tautan belum lengkap atau formatnya tidak valid. Salin ulang tautan dari konselor.");
       location.replace("/jurnal/?client="+encodeURIComponent(inviteClient)+"#access="+encodeURIComponent(inviteToken));
     }catch(error){el("j30-invite-status").textContent=error.message||"Tautan tidak dapat dibaca.";}
   });
   return;
 }
 const key="asesmen_device_"+clientId;let device="";
 try{device=localStorage.getItem(key)||""}catch(_){}
 if(!devicePattern.test(device)&&cookieAccess&&cookieAccess.clientId===clientId&&cookieAccess.share===share)device=cookieAccess.device;
 if(!devicePattern.test(device)){const b=new Uint8Array(32);crypto.getRandomValues(b);device=Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");}
 try{localStorage.setItem(key,device);localStorage.setItem("asesmen_journal_last_link",JSON.stringify({clientId,share,savedAt:new Date().toISOString()}));}catch(_){}
 saveJournalCookie();
 let journalServiceWorkerRegistration=null;
 const journalRegistrationPromise=("serviceWorker" in navigator&&window.isSecureContext)
   ?navigator.serviceWorker.register("/jurnal/sw.js",{scope:"/jurnal/",updateViaCache:"none"}).then(registration=>{journalServiceWorkerRegistration=registration;return registration;}).catch(error=>{console.warn("Jurnaling service worker registration failed:",error);return null;})
   :Promise.resolve(null);
 const headers={"X-Client-Share-Token":share,"X-Client-Device-ID":device};
 const emotionDefinitions=[["happiness","Bahagia/Senang","😄"],["sadness","Sedih","😢"],["anger","Marah","😠"],["fear","Takut","😨"],["disgust","Jijik","🤢"],["anxiety","Cemas","😰"]];
 const emotionRows=emotionDefinitions.map(([key,label,emoji])=>'<label class="emotion-row" for="j30-emotion-'+key+'"><span class="emotion-face" aria-hidden="true">'+emoji+'</span><span class="emotion-name">'+label+'</span><input id="j30-emotion-'+key+'" type="range" min="1" max="10" step="1" value="5" data-emotion="'+key+'" aria-label="'+label+' skala 1 sampai 10"><output id="j30-emotion-value-'+key+'" for="j30-emotion-'+key+'">5</output></label>').join("");
 const sleepEmojis=["😫","😟","😕","😐","🙂","😊","😄","😴","😌","🌙"];
 const sleepButtons=Array.from({length:10},(_,i)=>'<button type="button" class="score" data-sleep="'+(i+1)+'" aria-label="Kualitas tidur '+(i+1)+' dari 10">'+sleepEmojis[i]+'<small>'+(i+1)+'</small></button>').join("");
 const css='#client-journal-root{min-height:100vh;background:linear-gradient(135deg,#f4f7ff,#faf5ff,#f3f8ff);font-family:Inter,system-ui,sans-serif;color:#111c4b}#client-journal-root *{box-sizing:border-box}#client-journal-root .shell{max-width:1440px;margin:auto;padding:0 22px 40px}#client-journal-root .top{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;margin:0 -22px 18px;padding:10px 24px;border-bottom:1px solid #e7eaf5}#client-journal-root .brand{display:flex;align-items:center;gap:12px;font-weight:800}#client-journal-root .brand small{display:block;color:#64739b;font-size:11px;font-weight:500}#client-journal-root .name-field{display:flex;flex-direction:column;align-items:stretch;gap:8px;width:100%;margin:0 0 22px;padding:17px 18px;border:1px solid #dbe5f1;border-radius:16px;background:linear-gradient(145deg,#f8fbff,#f7f5ff);box-shadow:0 5px 18px rgba(37,65,112,.05)}#client-journal-root .name-field label{display:block;margin:0;color:#24324f;font-size:15px;line-height:1.4;font-weight:800}#client-journal-root .name-field .name-hint{display:block;margin:0;color:#64748b;font-size:12px;line-height:1.5;font-weight:500}#client-journal-root .name-field input{display:block;width:100%;min-width:0;min-height:50px;margin:3px 0 0;padding:13px 14px;border:1px solid #cbd8e8;border-radius:11px;background:#fff;color:#1e293b;font:500 15px/1.4 Inter,system-ui,sans-serif;box-shadow:none}#client-journal-root .name-field input:focus{outline:none;border-color:#718ee8;box-shadow:0 0 0 4px rgba(113,142,232,.14)}#client-journal-root .name-field input[readonly]{background:#f1f5f9;color:#475569;cursor:not-allowed}#client-journal-root #j30-safe-modal:not([hidden]){display:flex!important}#client-journal-root .reply{border:1px solid #cfe2fb;border-left:4px solid #4a91eb}#client-journal-root .reply strong{display:block;margin-bottom:7px;font-size:14px;font-weight:850;color:#1e3a6d}#client-journal-root .reply p{margin:0;min-height:20px;line-height:1.6;overflow-wrap:anywhere}#client-journal-root .reply small{display:block;margin-top:8px;color:#64748b;font-size:11px}#client-journal-root .logo{width:44px;height:44px;border-radius:13px;background:#fff;display:grid;place-items:center;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 3px 10px rgba(20,43,74,.08)}#client-journal-root .logo img{display:block;width:100%;height:100%;object-fit:contain;padding:3px}#client-journal-root .pill{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:nowrap;white-space:nowrap;border:1px solid #e2e6ff;border-radius:99px;padding:10px 16px;background:#f4f3ff;color:#243b9b;font-size:12px;font-weight:750}#client-journal-root .pill button{margin:0!important}#client-journal-root .pill small{margin:0!important;font-size:11px!important}@media(max-width:640px){#client-journal-root .top{height:auto;min-height:68px;padding:9px 12px;margin-left:-12px;margin-right:-12px;gap:8px}#client-journal-root .brand{font-size:13px;gap:8px}#client-journal-root .logo{width:38px;height:38px}#client-journal-root .pill{gap:7px;padding:9px 11px;border-radius:16px;font-size:11px}}#client-journal-root .layout{display:block;max-width:1120px;margin:0 auto}#client-journal-root .content{min-width:0}#client-journal-root .hero{min-height:130px;border-radius:18px;background:linear-gradient(110deg,#a9d3ff,#d8d5ff 62%,#f1e4ff);display:flex;align-items:center;justify-content:space-between;padding:20px 28px}#client-journal-root .hero-left{display:flex;align-items:center;gap:20px}#client-journal-root .hero-art{font-size:64px}#client-journal-root h1{font-size:clamp(22px,2.5vw,32px);font-weight:850;margin:0 0 7px;color:#101747}#client-journal-root .hero p{margin:0;font-size:15px}#client-journal-root .hero-note{font-size:26px;font-family:cursive;font-style:italic;color:#315bdb}#client-journal-root .info{margin:14px 0;background:#eaf2ff;border:1px solid #dceaff;border-radius:14px;padding:13px 17px;display:block;color:#1e347c;font-size:13px}#client-journal-root .workspace{display:grid;grid-template-columns:minmax(0,1fr) 178px;gap:14px;align-items:start}#client-journal-root .card{background:#ffffffed;border:1px solid #e7eaf2;border-radius:22px;padding:20px;box-shadow:0 8px 26px #2a376e0e;min-width:0}#client-journal-root .dayrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}#client-journal-root .dayrow h2{font-size:20px;font-weight:850;margin:0}#client-journal-root .daypick{display:flex;align-items:center;gap:8px;font-size:14px}#client-journal-root .daypick select{border:0;background:#f1f1f3;border-radius:12px;padding:11px 14px;font:inherit}#client-journal-root .section{margin-top:18px;min-width:0}#client-journal-root .qtitle{display:flex;align-items:flex-start;gap:10px;font-size:15px;font-weight:800;color:#121b49;margin-bottom:7px}#client-journal-root .num{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;flex:none;color:white;background:linear-gradient(145deg,#8e55f5,#594ce8);font-size:13px}#client-journal-root .hint{font-size:12px;color:#5d6996;margin:0 0 10px 36px}#client-journal-root .moods{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}#client-journal-root .mood{min-width:0;border:1px solid;border-radius:14px;padding:10px 4px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px}#client-journal-root .mood.selected{outline:2px solid #6558ed;outline-offset:2px}#client-journal-root .mood span{font-size:29px}#client-journal-root .mood b{font-size:11px}#client-journal-root .mood small{font-size:10px}#client-journal-root .mood div{display:flex;gap:4px}#client-journal-root .mood button{border:1px solid #ffffffaa;border-radius:7px;background:#ffffffa8;padding:3px 7px;font-size:11px;font-weight:800}#client-journal-root .mood button.active{background:#263d92;color:white}#client-journal-root .great{background:#effaf1;border-color:#c9ebce}#client-journal-root .good{background:#eff7ff;border-color:#c9e2ff}#client-journal-root .neutral{background:#f6f2ff;border-color:#ded2ff}#client-journal-root .sad{background:#fff5ef;border-color:#ffdfcc}#client-journal-root .low{background:#fff0f3;border-color:#ffcbd7}#client-journal-root .emotions{display:grid;gap:9px}#client-journal-root .emotion-row{display:grid;grid-template-columns:42px minmax(105px,145px) minmax(0,1fr) 42px;align-items:center;gap:10px;padding:9px 11px;border:1px solid #e4e9f5;border-radius:13px;background:#fff}#client-journal-root .emotion-face{font-size:27px;text-align:center}#client-journal-root .emotion-name{font-size:13px;font-weight:750;color:#202b50}#client-journal-root .emotion-row input{width:100%;accent-color:#6558ed;cursor:pointer}#client-journal-root .emotion-row output{display:grid;place-items:center;min-width:38px;height:38px;border-radius:11px;background:#e9f8ed;color:#166534;font-size:18px;font-weight:850}#client-journal-root .sleep{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}#client-journal-root .score{height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:1px solid #e1e3fa;border-radius:12px;background:linear-gradient(145deg,#fff,#f0efff);font-size:17px;font-weight:800}#client-journal-root .score small{font-size:10px}#client-journal-root .score.selected{background:linear-gradient(135deg,#7b5cf0,#438df4);color:white}#client-journal-root textarea{display:block;width:100%;min-height:66px;resize:none;overflow:hidden;border:1px solid #dfe4f1;border-radius:13px;padding:13px 15px;font:14px/1.55 Inter,system-ui,sans-serif;color:#26324e;background:#fff;outline:none}#client-journal-root textarea:focus{border-color:#8c8af0;box-shadow:0 0 0 3px #8c8af022}#client-journal-root .safety{display:flex;gap:10px;align-items:flex-start;margin-top:18px;padding:13px;border:1px solid #f4e3b6;background:#fffaf0;border-radius:13px;font-size:13px;font-weight:700}#client-journal-root .safe-note{margin-top:8px;border-radius:12px;background:#fff5db;border:1px solid #f3d68e;padding:12px;font-size:12px}#client-journal-root .submitrow{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:17px}#client-journal-root .status{font-size:12px;color:#68728f}#client-journal-root .submit{border:0;border-radius:13px;padding:13px 20px;background:linear-gradient(100deg,#8259ee,#3997f6);color:white;font-size:14px;font-weight:850;min-width:205px}#client-journal-root .reply{margin-top:18px;border-left:4px solid #4a91eb;border-radius:15px;background:#eef6ff;padding:15px 17px;color:#34405a}#client-journal-root .reply p{white-space:pre-wrap}#client-journal-root .aside{display:grid;gap:14px;padding-top:14px}#client-journal-root .aside-card{border:1px solid #e8e8f6;border-radius:18px;background:linear-gradient(155deg,#fff,#f5f1ff);padding:15px;text-align:center}#client-journal-root .aside-art{font-size:64px}#client-journal-root .aside-card h3{font-size:14px;font-weight:850}#client-journal-root .aside-card p{font-size:12px;line-height:1.6;color:#364477}#client-journal-root .consent{margin:14px 0;background:#eff6ff;border:1px solid #d6e5fb;border-radius:16px;padding:16px 18px;color:#24324f;font-size:13px}#client-journal-root .consent h2{margin:0 0 9px;font-size:15px;font-weight:850;color:#172554}#client-journal-root .consent ul{margin:0;padding-left:20px;line-height:1.65}#client-journal-root .consent li+li{margin-top:5px}#client-journal-root .consent label{display:flex;align-items:flex-start;gap:10px;margin-top:13px;padding-top:12px;border-top:1px solid #d8e4f5;font-weight:750;line-height:1.5}#client-journal-root .consent input{width:19px;height:19px;flex:none;margin-top:1px;accent-color:#5046e5}#client-journal-root .footer{text-align:center;color:#68749b;font-size:11px;margin:12px 0 0}@media(max-width:640px){#client-journal-root .shell{padding:0 12px 28px}#client-journal-root .top{height:66px;margin:0 -12px 13px;padding:0 14px}#client-journal-root .hero{min-height:112px;padding:16px 14px}#client-journal-root .hero-art{font-size:46px}#client-journal-root h1{font-size:22px}#client-journal-root .hero p{font-size:12px}#client-journal-root .hero-note{display:none}#client-journal-root .workspace{grid-template-columns:1fr}#client-journal-root .aside{display:none}#client-journal-root .card{padding:15px 13px}#client-journal-root .dayrow h2{font-size:18px}#client-journal-root .qtitle{font-size:13px}#client-journal-root .num{width:24px;height:24px}#client-journal-root .moods{gap:4px}#client-journal-root .mood{padding:8px 2px;gap:4px}#client-journal-root .mood span{font-size:22px}#client-journal-root .mood b{font-size:9px}#client-journal-root .mood small{font-size:8px}#client-journal-root .mood button{padding:3px 4px;font-size:9px}#client-journal-root .emotions{gap:7px}#client-journal-root .emotion-row{grid-template-columns:34px 92px minmax(0,1fr) 34px;gap:6px;padding:8px 6px}#client-journal-root .emotion-face{font-size:23px}#client-journal-root .emotion-name{font-size:11px}#client-journal-root .emotion-row output{min-width:32px;height:34px;font-size:15px}#client-journal-root .sleep{gap:4px}#client-journal-root .score{height:42px;font-size:15px}#client-journal-root textarea{font-size:13px;padding:11px 12px}#client-journal-root .submitrow{align-items:stretch;flex-direction:column}#client-journal-root .submit{width:100%;min-height:48px}}';
 const cssPolish='#client-journal-root{container-type:inline-size}@container (max-width:700px){#client-journal-root .workspace{grid-template-columns:minmax(0,1fr)!important}#client-journal-root .emotion-row{grid-template-columns:34px 100px minmax(0,1fr) 34px!important;gap:6px!important}#client-journal-root .submitrow{flex-wrap:wrap!important}#client-journal-root .submitrow button{max-width:100%;flex:1 1 100%}#client-journal-root .hero-note{display:none!important}}#client-journal-root .pill{flex-wrap:wrap!important;max-width:100%;min-width:0;white-space:normal!important}#client-journal-root .top{flex-wrap:wrap}#client-journal-root #j30-ai-summary-consent-save{border:0;border-radius:12px;padding:10px 16px;margin-top:10px;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;font-weight:700;cursor:pointer}#client-journal-root{background:radial-gradient(900px 420px at 0% 0%,#e0e7ff 0,transparent 60%),radial-gradient(700px 420px at 100% 10%,#fce7f3 0,transparent 55%),linear-gradient(180deg,#f8f7ff,#f2fbfa)}#client-journal-root .top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 6px 20px rgba(49,46,129,.07)}#client-journal-root .hero{background:linear-gradient(125deg,#4338ca,#7c3aed 55%,#db2777);color:#fff;border-radius:26px;box-shadow:0 16px 34px rgba(109,40,217,.28)}#client-journal-root .hero h1{color:#fff}#client-journal-root .hero p{color:#ede9fe}#client-journal-root .hero-note{color:#fde68a}#client-journal-root .card{border:1px solid rgba(255,255,255,.9);border-radius:26px;box-shadow:0 14px 40px rgba(49,46,129,.09)}#client-journal-root .section{margin-top:16px;padding:16px;border:1px solid #ecebff;border-radius:20px;background:linear-gradient(180deg,#fff,#fcfbff)}#client-journal-root .section:focus-within{border-color:#c4b5fd;box-shadow:0 0 0 4px rgba(124,58,237,.08)}#client-journal-root .num{width:30px;height:30px;box-shadow:0 5px 12px rgba(109,40,217,.3)}#client-journal-root .mood{border-radius:18px;cursor:pointer;transition:transform .16s ease,box-shadow .16s ease}#client-journal-root .mood:hover{transform:translateY(-3px);box-shadow:0 8px 18px rgba(49,46,129,.12)}#client-journal-root .mood.selected{outline:3px solid #7c3aed;transform:translateY(-3px);box-shadow:0 10px 22px rgba(124,58,237,.22)}#client-journal-root .emotion-row{border-radius:16px;background:#fafaff}#client-journal-root .score{border-radius:15px;transition:transform .14s ease}#client-journal-root .score.selected{transform:scale(1.06);box-shadow:0 7px 16px rgba(91,92,240,.32)}#client-journal-root textarea{border-radius:16px;background:#fdfdff;min-height:88px}#client-journal-root .submit{border-radius:999px;background:linear-gradient(100deg,#6d28d9,#db2777);box-shadow:0 10px 24px rgba(147,51,234,.3);cursor:pointer}#client-journal-root .submit:disabled{opacity:.55;box-shadow:none;cursor:default}#client-journal-root button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}@media(max-width:640px){#client-journal-root .section{padding:12px 10px}#client-journal-root .hero{border-radius:20px}#client-journal-root .hint{margin-left:0}#client-journal-root .mood:hover{transform:none}}@media(prefers-reduced-motion:reduce){#client-journal-root *{transition:none!important}}';
 root.innerHTML='<style>'+css+cssPolish+'</style><div class="shell"><header class="top"><div class="brand"><div class="logo"><img src="/assets/logo-asesmen-klinis.png" alt="Logo aplikasi" /></div><div>Jurnaling Harianku</div></div><div class="pill"><span>⌂ &nbsp; Ruang Jurnal Klien</span><button id="j30-install-pwa" type="button" style="border:1px solid #cbd5e1;border-radius:999px;padding:6px 10px;background:#fff;color:#243b64;font-size:11px;font-weight:800">Pasang Jurnaling</button><small id="j30-version" style="display:inline-block;color:#64748b;font-size:10px;font-weight:800">Versi memuat…</small></div></header><div class="layout"><main class="content"><section class="hero"><div class="hero-left"><div class="hero-art">📔</div><div><h1>Catatan Harian</h1><p>Yuk, ceritakan perasaan dan pengalamanmu hari ini 💙</p></div></div><div class="hero-note">Kamu hebat!</div></section><div class="info"><span>Refleksi harian ini membantu kamu memahami diri dan menemukan cara terbaik untuk menjaga kesehatan mental.</span></div><section class="consent" id="j30-consent-panel" aria-labelledby="j30-consent-title"><h2 id="j30-consent-title">Panduan, Privasi &amp; Batas Layanan</h2><ul><li>Isi sesuai kenyamanan; bila lelah, cukup isi skala dan tanda kewalahan.</li><li>Catatan privat pemeriksa tidak ditampilkan kepada klien.</li><li>Respons pemeriksa dilakukan berkala setiap 1–2 hari kerja atau menjelang sesi. Ini bukan layanan darurat 24 jam.</li><li>Jika tidak aman atau ada dorongan menyakiti diri, hubungi orang tepercaya dan IGD/layanan darurat setempat tanpa menunggu balasan aplikasi.</li></ul><label for="j30-consent"><input type="checkbox" id="j30-consent" required aria-required="true"><span>Saya telah membaca, memahami, dan menyetujui Panduan, Privasi &amp; Batas Layanan.</span></label></section><section class="consent" id="j30-ai-summary-consent-panel" aria-labelledby="j30-ai-summary-consent-title"><h2 id="j30-ai-summary-consent-title">Persetujuan Opsional Ringkasan AI Jurnaling</h2><p>Jika disetujui, isi jurnal yang diperlukan dapat diproses oleh Cloudflare Workers AI dan Groq untuk membuat ringkasan sementara yang hanya ditampilkan kepada profesional pada menu Hasil Asesmen. Ringkasan bukan diagnosis dan tidak mengubah Lembar Kerja Ringkasan atau Rekam Klien.</p><p>Persetujuan ini terpisah dari persetujuan privasi jurnal, tidak wajib untuk menggunakan Jurnaling Harianku, dan dapat ditarik kapan saja melalui pilihan di bawah. Ringkasan AI disimpan maksimal 90 hari dan dihapus saat jurnal berubah atau persetujuan ditarik.</p><label for="j30-ai-summary-consent"><input type="checkbox" id="j30-ai-summary-consent"><span>Saya menyetujui pemrosesan isi jurnal untuk membuat ringkasan AI sementara oleh Cloudflare Workers AI dan Groq.</span></label><div class="flex flex-wrap items-center gap-2 mt-2"><button id="j30-ai-summary-consent-save" class="j30b" type="button">Simpan pilihan persetujuan AI</button><p id="j30-ai-summary-consent-status" class="j30muted" role="status" aria-live="polite">Belum ada persetujuan AI yang diberikan.</p></div></section><div class="workspace"><section class="card"><section class="name-field"><label for="j30-client-name">Nama lengkap <span aria-hidden="true" style="color:#dc2626">*</span></label><span class="name-hint">Nama ini digunakan untuk menghubungkan jurnalmu dengan catatan layanan yang tepat.</span><input id="j30-client-name" type="text" maxlength="160" autocomplete="name" required placeholder="Contoh: Nama lengkap sesuai identitas"></section><div class="dayrow"><h2>Catatan Harian</h2><label class="daypick">Hari<select id="j30-day">'+Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'">Hari '+(i+1)+'</option>').join("")+'</select></label></div><section class="section"><div class="qtitle"><span class="num">1</span><span>Mood Kamu Hari Ini</span></div><p class="hint">Pilih tingkat setiap emosi yang kamu rasakan hari ini (1–10).</p><div class="emotions" id="j30-emotions">'+emotionRows+'</div></section><section class="section"><div class="qtitle"><span class="num">2</span><span>🛏️ Kualitas Tidur Semalam *</span></div><p class="hint">Pilih angka yang paling menggambarkan kualitas tidurmu semalam (1–10).</p><div class="sleep" id="j30-sleep">'+sleepButtons+'</div></section><section class="section"><label class="qtitle" for="j30-t"><span class="num">3</span><span>Apa yang paling mempengaruhi perasaanku hari ini?</span></label><textarea id="j30-t" rows="2" placeholder="Ceritakan apa yang paling mempengaruhi perasaanmu hari ini..."></textarea></section><section class="section"><label class="qtitle" for="j30-f"><span class="num">4</span><span>Apa yang aku sadari tentang diriku?</span></label><textarea id="j30-f" rows="2" placeholder="Tuliskan hal-hal yang kamu sadari tentang dirimu hari ini..."></textarea></section><section class="section"><label class="qtitle" for="j30-x"><span class="num">5</span><span>Cara yang kupakai untuk menenangkan diri:</span></label><textarea id="j30-x" rows="2" placeholder="Ceritakan cara yang kamu gunakan untuk menenangkan diri..."></textarea></section><label class="safety"><input id="j30-o" type="checkbox"><span>Saya merasa kewalahan berat dan membutuhkan perhatian/langkah aman.</span></label><button id="j30-safe-open" class="submit" type="button" style="width:100%;min-width:0;margin-top:10px;background:linear-gradient(100deg,#b7791f,#d69e2e)">Aku lagi kewalahan — butuh langkah aman</button><div id="j30-safe-modal" hidden role="dialog" aria-modal="true" aria-labelledby="j30-safe-title" style="position:fixed;inset:0;z-index:10000;background:#101827aa;padding:18px;align-items:center;justify-content:center"><section style="width:min(100%,480px);max-height:90vh;overflow:auto;background:#fff;border-radius:20px;padding:22px;box-shadow:0 20px 60px #0004"><h2 id="j30-safe-title" style="font-size:21px;font-weight:850;margin:0 0 10px;color:#172554">Ruang Jeda & Aman</h2><p style="font-size:14px;line-height:1.65;color:#475569">Kamu tidak harus menyelesaikan semuanya sekarang. Tarik napas pelan lewat hidung, lalu hembuskan lebih panjang dari mulut. Coba perhatikan 3 benda di sekitarmu dan rasakan telapak kakimu menyentuh lantai.</p><p id="j30-safe-timer" style="font-size:28px;font-weight:850;text-align:center;color:#5b4bd8;margin:14px 0">90 detik</p><div class="space-y-2"><button type="button" id="j30-safe-pause" class="submit" style="width:100%">Ambil jeda 90 detik sekarang</button><button type="button" id="j30-safe-support" class="submit" style="width:100%;background:linear-gradient(100deg,#8259ee,#3997f6)">Tandai butuh perhatian pendamping</button><button type="button" id="j30-safe-exit" class="submit" style="width:100%;background:#334155">Keluar dulu, simpan aman</button></div><p id="j30-safe-status" role="status" style="font-size:12px;color:#64748b;margin-top:12px"></p><button type="button" id="j30-safe-close" style="margin-top:10px;color:#475569;text-decoration:underline">Tutup ruang jeda</button></section></div><div id="j30-safe" class="safe-note" hidden>Utamakan keselamatan. Jika kamu merasa tidak aman atau terdorong menyakiti diri, hubungi orang tepercaya dan IGD/layanan darurat setempat tanpa menunggu balasan aplikasi.</div><div class="submitrow"><span id="j30-status" class="status" role="status">Memeriksa akses...</span><button id="j30-send" class="submit" type="button">➤ &nbsp; Simpan Catatan Harian</button></div><section class="reply" aria-live="polite" aria-atomic="true"><strong>Balasan dari Konselor</strong><p id="j30-reply">Belum ada balasan dari konselor.</p><small id="j30-reply-meta">Pesan akan muncul di sini setelah konselor mengirim balasan.</small></section><div class="footer">🔒 Data kamu aman dan hanya dapat diakses oleh kamu dan konselor.</div></section><aside class="aside"><div class="aside-card"><div class="aside-art">🧘🏻‍♀️</div><h3>Ingat selalu:</h3><p><em>“Menulis perasaan adalah langkah kecil untuk hidup yang lebih baik.”</em></p><p>💙</p></div><div class="aside-card"><h3>💡 Tips Hari Ini</h3><p>Luangkan waktu sejenak untuk bernapas dalam-dalam. Kamu berhak merasa tenang.</p></div></aside></div></main></div></div>';
 const installButton=el("j30-install-pwa");
 if(standaloneMode&&installButton)installButton.hidden=true;
 const sendButton=el("j30-send");if(sendButton)sendButton.disabled=true;
 const accessGate=document.createElement("section");
 accessGate.id="j30-access-gate";
 accessGate.style.cssText="position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(15,23,42,.74)";
 accessGate.innerHTML='<div style="width:min(100%,480px);padding:24px;border-radius:22px;background:#fff;color:#172554;box-shadow:0 24px 70px #0005;font:14px/1.6 system-ui"><div style="font-size:28px">📔</div><h2 style="margin:5px 0;font-size:22px;font-weight:850">Jurnaling Harianku</h2><p style="margin:8px 0 16px">Pasang aplikasi agar jurnal mudah dibuka dari layar utama. Setelah terpasang, buka ikon Jurnaling Harianku untuk melanjutkan akses pribadi.</p><button id="j30-gate-install" type="button" style="width:100%;padding:12px;border:0;border-radius:12px;background:#142b4a;color:#fff;font-weight:800">Pasang aplikasi</button><button id="j30-gate-browser" type="button" style="width:100%;margin-top:9px;padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#142b4a;font-weight:800">Lanjutkan melalui browser</button><button id="j30-gate-recover" type="button" style="width:100%;margin-top:9px;padding:10px;border:1px solid #c7d2fe;border-radius:12px;background:#eef2ff;color:#3730a3;font-weight:800">Pulihkan akses dengan tautan baru</button><p id="j30-gate-status" role="status" style="margin-top:10px;color:#64748b;font-size:12px"></p><p style="margin-top:6px;color:#64748b;font-size:11px">Di iPhone/iPad: buka menu Bagikan di Safari, pilih Tambahkan ke Layar Utama. Akses jurnal tetap dapat digunakan melalui browser.</p></div>';
 if(!standaloneMode)root.append(accessGate);else accessGate.hidden=true;
 if(installButton)installButton.addEventListener("click",async()=>{
   if(journalInstallPrompt){journalInstallPrompt.prompt();try{await journalInstallPrompt.userChoice;}catch(_){}journalInstallPrompt=null;return;}
   const ua=navigator.userAgent||"",ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
   if(ios&&!navigator.standalone)alert("Untuk memasang Jurnaling di iPhone/iPad: buka tautan ini melalui Safari, ketuk Bagikan, lalu pilih Tambahkan ke Layar Utama.");
   else if(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)alert("Jurnaling sudah terpasang pada perangkat ini.");
   else alert("Gunakan menu browser lalu pilih Install app / Tambahkan ke layar utama.");
 });
 const gateInstall=el("j30-gate-install");
 if(gateInstall)gateInstall.addEventListener("click",()=>{if(installButton)installButton.click();});
 const gateBrowser=el("j30-gate-browser");
 if(gateBrowser)gateBrowser.addEventListener("click",()=>activateClientAccess());
 const gateRecover=el("j30-gate-recover");
 if(gateRecover)gateRecover.addEventListener("click",()=>location.replace("/jurnal/?recover=1"));
 const versionLabel=el("j30-version");
 if(versionLabel)fetch("/api/version",{cache:"no-store",headers:{Accept:"application/json"}}).then(response=>{if(!response.ok)throw new Error("version unavailable");return response.json();}).then(data=>{if(data.version)versionLabel.textContent="Versi "+data.version;}).catch(()=>{if(versionLabel)versionLabel.textContent="Versi offline";});
 let store={entries:{}},selectedMood=null,selectedSleep=null,emotionScores={happiness:5,sadness:5,anger:5,fear:5,disgust:5,anxiety:5};
 let journalAccessActivated=false,journalAccessActivating=false,journalReplyRefreshTimer=null,journalNotificationPanel=null,journalReminderEnabled=false;
 let journalMessages=[],journalPreviewEnabled=false,journalReplyPushEnabled=false,journalMessagePanel=null,journalMessageRefreshTimer=null,journalPushNeedsRepair=false;
 if(standaloneMode&&("Notification" in window)&&("PushManager" in window)){
   journalNotificationPanel=document.createElement("section");
   journalNotificationPanel.id="j30-notification-panel";
   journalNotificationPanel.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px;padding:12px 15px;border:1px solid #dbeafe;border-radius:14px;background:#eff6ff;color:#1e3a8a;font:13px/1.5 system-ui";
   journalNotificationPanel.innerHTML='<div><strong style="display:block">Pengingat Jurnaling Harian</strong><span id="j30-notification-status">Aktifkan pengingat pukul 21.00 sesuai waktu setempat. Jika belum mengisi, pengingat diulang setiap jam sampai 00.00.</span></div><button id="j30-notification-enable" type="button" aria-pressed="false" style="flex:none;padding:10px 12px;border:0;border-radius:10px;background:#1e3a8a;color:#fff;font-weight:800">Aktifkan</button>';
   const hero=root.querySelector(".hero");if(hero&&hero.parentNode)hero.parentNode.insertBefore(journalNotificationPanel,hero.nextSibling);
   if(Notification.permission==="granted"){const status=el("j30-notification-status"),button=el("j30-notification-enable");if(status)status.textContent="Izin notifikasi tersedia. Aktifkan pengingat harian pukul 21.00.";if(button)button.textContent="Aktifkan";}
   if(Notification.permission==="denied"){const status=el("j30-notification-status"),button=el("j30-notification-enable");if(status)status.textContent="Notifikasi belum diizinkan. Jurnal tetap dapat digunakan.";if(button)button.hidden=true;}
 }
 async function api(path,opt){const r=await fetch(path,opt||{}),d=await r.json().catch(()=>({}));if(!r.ok||d.ok===false){const error=new Error(d.message||d.error||"Gagal");error.status=r.status;error.code=d.code||"JOURNAL_REQUEST_FAILED";throw error;}return d}
 function decodeJournalPushKey(value){const normalized=String(value||"").replace(/-/g,"+").replace(/_/g,"/");const binary=atob(normalized+"=".repeat((4-normalized.length%4)%4));return Uint8Array.from(binary,ch=>ch.charCodeAt(0));}
 async function getLocalJournalPushSubscription(){
   if(!("serviceWorker" in navigator)||!("PushManager" in window))return null;
   try{const registration=journalServiceWorkerRegistration||await journalRegistrationPromise||await navigator.serviceWorker.getRegistration("/jurnal/");return registration&&registration.pushManager?await registration.pushManager.getSubscription():null;}catch(_){return null;}
 }
 async function enableJournalPush(){
   const status=el("j30-notification-status"),button=el("j30-notification-enable");
   if(!standaloneMode){if(status)status.textContent="Pasang Jurnaling ke Layar Utama terlebih dahulu untuk mengaktifkan notifikasi.";return;}
   if(!("Notification" in window)||!("PushManager" in window)||!("serviceWorker" in navigator)){if(status)status.textContent="Browser ini belum mendukung notifikasi aplikasi. Jurnal tetap dapat digunakan.";return;}
   if(Notification.permission==="denied"){if(status)status.textContent="Izin notifikasi ditolak. Ubah izin melalui pengaturan browser/perangkat bila ingin mengaktifkannya.";return;}
   if(button)button.disabled=true;
   try{
     const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
     if(permission!=="granted"){if(status)status.textContent="Izin notifikasi tidak diberikan. Kamu tetap dapat menggunakan jurnal.";if(button){button.disabled=false;if(permission==="denied")button.hidden=true;}return;}
     const publicKey=await api("/api/journal/push-public-key",{cache:"no-store"});
     const registration=journalServiceWorkerRegistration||await journalRegistrationPromise||await navigator.serviceWorker.ready;
     if(!registration||!registration.pushManager)throw new Error("Service Worker Jurnaling belum siap. Muat ulang aplikasi lalu coba kembali.");
     let subscription=await registration.pushManager.getSubscription();
     if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeJournalPushKey(publicKey.publicKey)});
     await api("/api/journal/push-subscription",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientId:clientId,subscription:subscription.toJSON()})});
     const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
     await api("/api/journal/reminder-settings",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientId:clientId,enabled:true,timeZone})});
     journalReminderEnabled=true;
     journalPushNeedsRepair=false;
     if(journalNotificationPanel)journalNotificationPanel.hidden=true;
     if(status)status.textContent="Pengingat aktif setiap hari pukul 21.00 waktu setempat. Jika belum mengisi, pengingat diulang pukul 22.00, 23.00, dan 00.00. Pengingat otomatis berhenti setelah jurnal hari ini tersimpan.";
     if(button){button.textContent="Nonaktifkan";button.setAttribute("aria-pressed","true");button.disabled=false;}
     await loadJournalNotificationPreferences();
   }catch(error){if(status)status.textContent=error.message||"Notifikasi belum dapat diaktifkan. Jurnal tetap bisa digunakan.";if(button)button.disabled=false;}
 }
 async function loadJournalReminderSettings(){
   if(!journalAccessActivated||!standaloneMode)return;
   try{
     const saved=await api("/api/journal/reminder-settings?clientId="+encodeURIComponent(clientId),{headers,cache:"no-store"});
     const localSubscription=await getLocalJournalPushSubscription();
     journalPushNeedsRepair=journalPushNeedsRepair||!!saved.enabled&&!localSubscription;
     journalReminderEnabled=!!saved.enabled&&!!localSubscription;
     const status=el("j30-notification-status"),button=el("j30-notification-enable");
     if(button){button.textContent=journalPushNeedsRepair?"Pulihkan":journalReminderEnabled?"Nonaktifkan":"Aktifkan";button.setAttribute("aria-pressed",String(journalReminderEnabled));button.disabled=false;}
     if(status)status.textContent=journalPushNeedsRepair?"Pengingat tersimpan, tetapi izin notifikasi perangkat perlu dipulihkan. Tekan Pulihkan; catatan jurnal tetap aman.":journalReminderEnabled?"Pengingat aktif setiap hari pukul 21.00 waktu setempat, diulang setiap jam sampai 00.00 jika jurnal belum tersimpan.":"Aktifkan pengingat pukul 21.00 sesuai waktu setempat. Jika belum mengisi, pengingat diulang setiap jam sampai 00.00.";
     if(journalNotificationPanel)journalNotificationPanel.hidden=journalReminderEnabled&&!journalPushNeedsRepair;
   }catch(_){}
 }
 async function toggleJournalReminder(){
   if(journalReminderEnabled){
     const button=el("j30-notification-enable"),status=el("j30-notification-status");
     if(button)button.disabled=true;
     try{
       await api("/api/journal/reminder-settings",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientId:clientId,enabled:false})});
       journalReminderEnabled=false;
       if(journalNotificationPanel)journalNotificationPanel.hidden=false;
       if(status)status.textContent="Pengingat harian dinonaktifkan. Notifikasi balasan konselor tetap dapat diterima.";
       if(button){button.textContent="Aktifkan";button.setAttribute("aria-pressed","false");}
     }catch(error){if(status)status.textContent=error.message||"Pengingat belum dapat dinonaktifkan.";}
     finally{if(button)button.disabled=false;}
     return;
   }
   await enableJournalPush();
 }
 function ensureJournalMessagePanel(){
   if(journalMessagePanel)return journalMessagePanel;
   const replySection=root.querySelector(".reply");
   if(!replySection)return null;
   const card=document.createElement("section");
   card.id="j30-counselor-messages";
   card.style.cssText="margin:22px 0 18px;padding:16px;border:1px solid #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#faf8ff,#f1f5ff);color:#1e1b4b;box-shadow:0 5px 18px rgba(49,46,129,.06)";
   const heading=document.createElement("div");
   heading.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px";
   const title=document.createElement("strong");title.textContent="💬 Pesan dari Konselor";title.style.fontSize="15px";
   const badge=document.createElement("span");badge.id="j30-message-unread";badge.style.cssText="display:none;min-width:24px;padding:3px 8px;border-radius:99px;background:#dc2626;color:white;font-size:11px;font-weight:800;text-align:center";
   heading.append(title,badge);
   const intro=document.createElement("p");intro.id="j30-message-summary";intro.textContent="Balasan konselor akan muncul di sini.";intro.style.cssText="margin:0 0 10px;color:#475569;font-size:13px;line-height:1.5";
   const list=document.createElement("div");list.id="j30-message-list";list.style.cssText="display:grid;gap:9px";
   const privacy=document.createElement("label");privacy.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:13px;padding-top:11px;border-top:1px solid #e2e8f0;font-size:12px;color:#475569";
   const privacyText=document.createElement("span");privacyText.textContent="Privasi notifikasi lock screen";
   const select=document.createElement("select");select.id="j30-message-privacy";select.style.cssText="max-width:150px;padding:8px;border:1px solid #c4b5fd;border-radius:10px;background:white;color:#312e81;font-weight:700";
   select.add(new Option("Mode privat","private"));select.add(new Option("Pratinjau pesan","preview"));
   privacy.append(privacyText,select);
   const pushRow=document.createElement("div");pushRow.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:11px";
   const pushLabel=document.createElement("span");pushLabel.textContent="Notifikasi balasan konselor";pushLabel.style.cssText="font-size:12px;color:#475569;font-weight:700";
   const pushButton=document.createElement("button");pushButton.id="j30-reply-push-toggle";pushButton.type="button";pushButton.textContent="Aktifkan";pushButton.style.cssText="padding:9px 12px;border:0;border-radius:10px;background:#6951d8;color:white;font-size:12px;font-weight:800";
   pushButton.addEventListener("click",toggleJournalReplyPush);
   pushRow.append(pushLabel,pushButton);
   const note=document.createElement("small");note.id="j30-message-privacy-note";note.textContent="Mode privat menyembunyikan isi pesan pada notifikasi layar terkunci.";note.style.cssText="display:block;margin-top:6px;color:#64748b;font-size:11px";
   card.append(heading,intro,list,privacy,pushRow,note);
   replySection.parentNode.insertBefore(card,replySection);
   select.addEventListener("change",async()=>{
     const previewEnabled=select.value==="preview";
     select.disabled=true;
     try{
       const saved=await api("/api/journal/notification-settings?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({previewEnabled})});
       journalPreviewEnabled=!!saved.previewEnabled;
       note.textContent=journalPreviewEnabled?"Pratinjau singkat isi pesan dapat terlihat pada lock screen.":"Mode privat aktif. Isi pesan tidak ditampilkan pada lock screen.";
       card.hidden=journalPreviewEnabled;
     }catch(error){select.value=journalPreviewEnabled?"preview":"private";note.textContent=error.message||"Pengaturan privasi belum tersimpan.";}
     finally{select.disabled=false;}
   });
   journalMessagePanel=card;
   card.hidden=journalPreviewEnabled;
   return card;
 }
 function renderJournalMessages(){
   const card=ensureJournalMessagePanel();if(!card)return;
   const unread=journalMessages.filter(item=>!item.readAt).length;
   const badge=el("j30-message-unread"),summary=el("j30-message-summary"),list=el("j30-message-list"),select=el("j30-message-privacy"),note=el("j30-message-privacy-note");
   if(badge){badge.textContent=String(unread);badge.style.display=unread?"inline-block":"none";}
   const latest=journalMessages[0];
   if(summary)summary.textContent=latest?(unread?unread+" pesan belum dibaca. Balasan terbaru: ":"Balasan terbaru: ")+new Date(latest.createdAt).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"}):"Belum ada balasan baru dari konselor.";
   if(select)select.value=journalPreviewEnabled?"preview":"private";
   if(note)note.textContent=journalPreviewEnabled?"Pratinjau singkat isi pesan dapat terlihat pada lock screen.":"Mode privat aktif. Isi pesan tidak ditampilkan pada lock screen.";
   card.hidden=journalPreviewEnabled;
   if(list){
     list.replaceChildren();
     journalMessages.slice(0,8).forEach(item=>{
       const row=document.createElement("article");
       row.style.cssText="padding:11px 12px;border:1px solid #e2e8f0;border-radius:13px;background:white";
       const top=document.createElement("div");top.style.cssText="display:flex;justify-content:space-between;gap:8px;align-items:center";
       const label=document.createElement("strong");label.textContent=item.readAt?"Balasan konselor":"Pesan baru dari Konselor";label.style.fontSize="12px";
       const state=document.createElement("span");state.textContent=item.readAt?"Sudah dibaca":"Belum dibaca";state.style.cssText="font-size:10px;color:"+(item.readAt?"#64748b":"#6d28d9")+";font-weight:800";
       top.append(label,state);
       const excerpt=document.createElement("p");excerpt.textContent=String(item.message||"");excerpt.style.cssText="margin:7px 0;color:#334155;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere";
       const meta=document.createElement("small");meta.textContent=(item.dayNumber?"Jurnaling Hari ke-"+item.dayNumber+" · ":"")+new Date(item.createdAt).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"});meta.style.cssText="color:#64748b;font-size:10px";
       const button=document.createElement("button");button.type="button";button.textContent=item.readAt?"Lihat Pesan":"Lihat Pesan";button.style.cssText="display:block;margin-top:8px;padding:8px 12px;border:0;border-radius:10px;background:#6951d8;color:white;font-size:12px;font-weight:800";
       button.addEventListener("click",()=>openJournalMessage(item.id));
       row.append(top,excerpt,meta,button);list.append(row);
     });
   }
 }
 async function refreshJournalMessages(){
   if(!journalAccessActivated)return;
   try{
     const result=await api("/api/journal/messages?clientId="+encodeURIComponent(clientId),{headers,cache:"no-store"});
     journalMessages=Array.isArray(result.messages)?result.messages:[];
     renderJournalMessages();
   }catch(_){}
 }
 async function loadJournalNotificationPreferences(){
   if(!journalAccessActivated)return;
   try{
     const saved=await api("/api/journal/notification-settings?clientId="+encodeURIComponent(clientId),{headers,cache:"no-store"});
     journalPreviewEnabled=saved.previewEnabled===true;
     const localSubscription=await getLocalJournalPushSubscription();
     journalPushNeedsRepair=journalPushNeedsRepair||(saved.pushEnabled===true&&!localSubscription);
     journalReplyPushEnabled=saved.pushEnabled===true&&!!localSubscription;
     renderJournalMessages();
     const pushButton=el("j30-reply-push-toggle");
     if(pushButton){pushButton.textContent=journalPushNeedsRepair?"Pulihkan":journalReplyPushEnabled?"Nonaktifkan":"Aktifkan";pushButton.style.background=journalReplyPushEnabled?"#0f766e":"#6951d8";}
     const note=el("j30-message-privacy-note");
     if(note&&journalPushNeedsRepair)note.textContent="Data pesan tetap aman. Izin notifikasi perangkat perlu dipulihkan; tekan Pulihkan untuk mendaftarkan perangkat ini kembali.";
   }catch(_){}
 }
 async function toggleJournalReplyPush(){
   const button=el("j30-reply-push-toggle");if(!button)return;button.disabled=true;
   try{
     if(journalReplyPushEnabled){
       await api("/api/journal/notification-settings?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({previewEnabled:journalPreviewEnabled,pushEnabled:false})});
       journalReplyPushEnabled=false;
     }else{
       if(!standaloneMode)throw new Error("Pasang Jurnaling Harianku ke Layar Utama terlebih dahulu.");
       if(!("Notification" in window)||!("PushManager" in window)||!("serviceWorker" in navigator))throw new Error("Perangkat ini belum mendukung notifikasi aplikasi.");
       if(Notification.permission==="denied")throw new Error("Izin notifikasi ditolak. Ubah izin melalui pengaturan perangkat.");
       const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
       if(permission!=="granted")throw new Error("Izin notifikasi belum diberikan.");
       const publicKey=await api("/api/journal/push-public-key",{cache:"no-store"});
       const registration=journalServiceWorkerRegistration||await journalRegistrationPromise||await navigator.serviceWorker.ready;
       if(!registration||!registration.pushManager)throw new Error("Service Worker Jurnaling belum siap. Muat ulang aplikasi.");
       let subscription=await registration.pushManager.getSubscription();
       if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeJournalPushKey(publicKey.publicKey)});
       await api("/api/journal/push-subscription",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientId:clientId,subscription:subscription.toJSON()})});
       await api("/api/journal/notification-settings?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({previewEnabled:journalPreviewEnabled,pushEnabled:true})});
       journalReplyPushEnabled=true;
       journalPushNeedsRepair=false;
     }
     button.textContent=journalReplyPushEnabled?"Nonaktifkan":"Aktifkan";
     button.style.background=journalReplyPushEnabled?"#0f766e":"#6951d8";
     const note=el("j30-message-privacy-note");
     if(note)note.textContent=journalReplyPushEnabled?"Notifikasi balasan konselor aktif pada perangkat ini.":"Notifikasi balasan konselor nonaktif. Pesan tetap tersimpan di aplikasi.";
     if(journalReplyPushEnabled)await loadJournalReminderSettings();
   }catch(error){
     const note=el("j30-message-privacy-note");if(note)note.textContent=error.message||"Pengaturan notifikasi belum berhasil disimpan.";
   }finally{button.disabled=false;}
 }
 async function openJournalMessage(id){
   const item=journalMessages.find(message=>message.id===id);
   if(!item)return;
   const target=el("j30-counselor-messages");
   if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
   if(!item.readAt){
     try{
       await api("/api/journal/messages?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({ids:[id]})});
       await refreshJournalMessages();
     }catch(_){}
   }
   const url=new URL(window.location.href);url.searchParams.delete("message");history.replaceState(history.state,"",url.pathname+url.search+url.hash);
 }
 function grow(node){node.style.height="auto";node.style.height=Math.max(node.scrollHeight,64)+"px"}function resizeAll(){["j30-t","j30-f","j30-x"].forEach(id=>grow(el(id)))}
 function selectEmotion(key,value){const score=Math.max(1,Math.min(10,Number(value)||5));emotionScores[key]=score;const output=el("j30-emotion-value-"+key);if(output)output.value=String(score);}
 function legacyMoodScore(){const values=[11-emotionScores.happiness,emotionScores.sadness,emotionScores.anger,emotionScores.fear,emotionScores.disgust,emotionScores.anxiety];return Math.max(1,Math.min(10,Math.round(values.reduce((sum,value)=>sum+value,0)/values.length)));}
 function selectSleep(value){selectedSleep=value;document.querySelectorAll("#j30-sleep [data-sleep]").forEach(b=>{const active=Number(b.dataset.sleep)===value;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))})}
 el("j30-emotions").addEventListener("input",e=>{const input=e.target.closest("[data-emotion]");if(input)selectEmotion(input.dataset.emotion,input.value)});el("j30-sleep").addEventListener("click",e=>{const b=e.target.closest("[data-sleep]");if(b)selectSleep(Number(b.dataset.sleep))});
 ["j30-t","j30-f","j30-x"].forEach(id=>el(id).addEventListener("input",e=>grow(e.target)));el("j30-day").onchange=()=>{fill();refreshClientReply()};el("j30-o").onchange=()=>el("j30-safe").hidden=!el("j30-o").checked;el("j30-ai-summary-consent-save").addEventListener("click",saveAiSummaryConsent);
 let safeTimer=null,safeRemaining=90;
 const safeModal=el("j30-safe-modal"),safeStatus=el("j30-safe-status"),safeTimerEl=el("j30-safe-timer");
 function stopSafeTimer(){if(safeTimer){clearInterval(safeTimer);safeTimer=null}}
 function closeSafeModal(){stopSafeTimer();safeModal.hidden=true}
 function hasPersistedJournalConsent(){const consent=store&&store.privacy_consent;return standaloneMode&&!!(consent&&consent.accepted===true&&consent.version==="journal30-privacy-2026-12-v1"&&Number.isFinite(Date.parse(consent.acknowledgedAt||"")));}
 function journalPrivacyConsentPayload(){const consent=store&&store.privacy_consent;if(hasPersistedJournalConsent())return{accepted:true,version:consent.version,acknowledgedAt:consent.acknowledgedAt};return{accepted:true,version:"journal30-privacy-2026-12-v1",acknowledgedAt:new Date().toISOString()};}
 async function saveAiSummaryConsent(){
   const button=el("j30-ai-summary-consent-save"),status=el("j30-ai-summary-consent-status");
   const accepted=Boolean(el("j30-ai-summary-consent").checked);
   const clientName=String(el("j30-client-name").value||"").trim().replace(/\s+/g," ");
   if(clientName.length<3){status.textContent="Lengkapi nama lengkap dan pastikan identitas klien sudah tersimpan sebelum memilih persetujuan.";return;}
   button.disabled=true;status.textContent="Menyimpan pilihan persetujuan…";
   try{
     const response=await api("/api/journal/ai-summary-consent?clientId="+encodeURIComponent(clientId),{
       method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),
       body:JSON.stringify({accepted,version:"journal30-ai-summary-consent-2026-12-v1",acknowledgedAt:accepted?new Date().toISOString():null,clientName})
     });
     store.ai_summary_consent=response.ai_summary_consent||{accepted};
     status.textContent=accepted
       ?"Persetujuan ringkasan AI tersimpan. Jurnal tetap hanya diringkas sebagai draf sementara untuk Hasil Asesmen."
       :"Persetujuan ringkasan AI telah ditarik. Jurnal tetap dapat digunakan tanpa pemrosesan AI.";
   }catch(error){status.textContent=error.message||"Pilihan persetujuan belum berhasil disimpan.";}
   finally{button.disabled=false;}
 }
 async function sendSafeSignal(action){if(!el("j30-consent").checked&&!hasPersistedJournalConsent()){el("j30-status").textContent="Setujui panduan privasi terlebih dahulu agar sinyal dapat dikirim dengan aman.";el("j30-consent-panel").scrollIntoView({behavior:"smooth",block:"center"});el("j30-consent").focus();safeStatus.textContent="Persetujuan privasi diperlukan sebelum mengirim sinyal.";throw new Error("Persetujuan privasi diperlukan.")}const fullName=el("j30-client-name").value.trim().replace(/\s+/g," ");if(fullName.length<3){el("j30-status").textContent="Lengkapi nama terlebih dahulu agar sinyal terhubung ke catatan yang tepat.";el("j30-client-name").focus();throw new Error("Nama lengkap wajib diisi.")}const draft={moodScore:legacyMoodScore(),sleepScore:selectedSleep||null,emotionIntensityScores:Object.assign({},emotionScores),mainEventOrTrigger:el("j30-t").value,reflectionText:el("j30-f").value,helpfulStrategyOrExercise:el("j30-x").value};safeStatus.textContent="Menyimpan sinyal dan progres yang sudah ditulis...";try{await api("/api/journal/30days/signal?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientName:fullName,dayNumber:Number(el("j30-day").value),selectedQuickAction:action,partialDraft:draft,optionalBriefNote:"Klien meminta langkah aman melalui ruang jeda.",privacyConsent:journalPrivacyConsentPayload()})});safeStatus.textContent="Tersimpan aman. Sinyal telah dikirim kepada konselor untuk ditinjau.";el("j30-status").textContent="Progres tersimpan aman tanpa memaksa jurnal diselesaikan.";if(action==="keluar_simpan_aman")safeStatus.textContent+=" Kamu dapat menutup halaman ini kapan pun kamu siap.";}catch(error){safeStatus.textContent="Belum berhasil dikirim: "+error.message+" Coba lagi saat koneksi tersedia.";throw error}}
 el("j30-safe-open").onclick=()=>{safeModal.hidden=false;safeStatus.textContent="Pilih satu langkah kecil yang terasa paling membantu.";};
 el("j30-safe-close").onclick=closeSafeModal;
 el("j30-safe-pause").onclick=async()=>{stopSafeTimer();safeRemaining=90;safeTimerEl.textContent="90 detik";try{await sendSafeSignal("jeda_90_detik");}catch(_){return}safeTimer=setInterval(()=>{safeRemaining--;safeTimerEl.textContent=safeRemaining+" detik";if(safeRemaining<=0){stopSafeTimer();safeTimerEl.textContent="Selesai";safeStatus.textContent="Jeda selesai. Tidak perlu terburu-buru melanjutkan."}},1000)};
 el("j30-safe-support").onclick=()=>sendSafeSignal("minta_dukungan").catch(()=>{});
 el("j30-safe-exit").onclick=()=>sendSafeSignal("keluar_simpan_aman").catch(()=>{});

 function renderClientReply(entry){const feedback=entry&&entry.practitioner_feedback||{},message=String(feedback.client_reply_note||"").trim();const target=el("j30-reply"),meta=el("j30-reply-meta");if(!target||!meta)return;target.textContent=message||"Belum ada balasan dari konselor.";meta.textContent=message?(feedback.responded_at?"Dikirim pada "+new Date(feedback.responded_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"}):"Balasan konselor"):"Pesan akan muncul di sini setelah konselor mengirim balasan.";} function fill(){const e=store.entries[String(el("j30-day").value)]||{},o=e.observation_metrics||{},r=e.counseling_reflection||{};const savedEmotions=o.emotion_intensity_scores||{};emotionDefinitions.forEach(([key])=>selectEmotion(key,Number.isInteger(Number(savedEmotions[key]))&&Number(savedEmotions[key])>=1&&Number(savedEmotions[key])<=10?Number(savedEmotions[key]):5));selectedMood=11-legacyMoodScore();const s=Number(o.sleep_quality_scale);selectedSleep=Number.isInteger(s)&&s>=1&&s<=10?s:null;selectSleep(selectedSleep);el("j30-t").value=o.main_event_or_trigger||"";el("j30-f").value=r.reflection_text||"";el("j30-x").value=r.helpful_strategy_or_exercise||"";el("j30-o").checked=!!o.overwhelm_flag;el("j30-safe").hidden=!el("j30-o").checked;renderClientReply(e);resizeAll()}
 el("j30-send").onclick=async()=>{if(!el("j30-consent").checked&&!hasPersistedJournalConsent()){el("j30-status").textContent="Setujui panduan privasi terlebih dahulu.";el("j30-consent-panel").scrollIntoView({behavior:"smooth",block:"center"});el("j30-consent").focus();return}const fullName=el("j30-client-name").value.trim().replace(/\s+/g," ");if(fullName.length<3||fullName.length>160){el("j30-status").textContent="Nama lengkap wajib diisi (3–160 karakter).";el("j30-client-name").focus();return}if(!selectedSleep){el("j30-status").textContent="Pilih kualitas tidur terlebih dahulu.";return}const existing=store.entries[String(el("j30-day").value)]||{},oldMetrics=existing.observation_metrics||{};el("j30-send").disabled=true;el("j30-status").textContent="Menyimpan catatanmu dengan aman...";try{await api("/api/journal/30days?clientId="+encodeURIComponent(clientId),{method:"POST",headers:Object.assign({"Content-Type":"application/json"},headers),body:JSON.stringify({clientId:clientId,clientName:fullName,privacyConsent:journalPrivacyConsentPayload(),dayNumber:Number(el("j30-day").value),observationMetrics:{distressOrMoodScale:legacyMoodScore(),sleepQualityScale:selectedSleep,emotionRegulationEaseScale:Number(oldMetrics.emotion_regulation_ease_scale)||5,emotionIntensityScores:Object.assign({},emotionScores),mainEventOrTrigger:el("j30-t").value,overwhelmFlag:el("j30-o").checked},counselingReflection:{reflectionText:el("j30-f").value,helpfulStrategyOrExercise:el("j30-x").value}})});await load(Number(el("j30-day").value));window.dispatchEvent(new Event("jurnaling:entry-saved"));el("j30-status").textContent="Catatan berhasil disimpan dan disinkronkan. Terima kasih sudah berbagi 💙"}catch(e){el("j30-status").textContent=e.message||"Catatan belum berhasil disimpan."}finally{el("j30-send").disabled=false}};
 async function load(preferredDay){const response=await api("/api/journal/30days?clientId="+encodeURIComponent(clientId),{headers,cache:"no-store"});const entries=response.entries&&typeof response.entries==="object"&&!Array.isArray(response.entries)?response.entries:{};store=Object.assign({},response,{entries});el("j30-client-name").value=store.client_name||"";el("j30-client-name").readOnly=!!store.client_name;const aiConsent=store.ai_summary_consent||{};el("j30-ai-summary-consent").checked=aiConsent.accepted===true;el("j30-ai-summary-consent-status").textContent=aiConsent.accepted===true?"Persetujuan ringkasan AI aktif.":"Persetujuan ringkasan AI belum diberikan.";const consentPanel=el("j30-consent-panel");if(consentPanel)consentPanel.hidden=hasPersistedJournalConsent();const savedDays=Object.keys(entries).map(Number).filter(day=>Number.isInteger(day)&&day>=1&&day<=30&&entries[String(day)]&&typeof entries[String(day)]==="object").sort((a,b)=>a-b);const requested=Number(preferredDay);const selected=Number.isInteger(requested)&&entries[String(requested)]?requested:(savedDays.length?savedDays[savedDays.length-1]:1);el("j30-day").value=String(selected);Array.from(el("j30-day").options).forEach(option=>{const day=Number(option.value);option.textContent="Hari "+day+(entries[String(day)]?" • Tersimpan":"")});fill()} async function refreshClientReply(){if(document.visibilityState==="hidden")return;try{const latest=await api("/api/journal/30days?clientId="+encodeURIComponent(clientId)+"&_="+Date.now(),{headers,cache:"no-store"});store=latest;renderClientReply(store.entries[String(el("j30-day").value)]||{});}catch(error){const meta=el("j30-reply-meta");if(meta)meta.textContent="Belum dapat memeriksa balasan. Periksa koneksi internet lalu coba muat ulang halaman.";}}
 async function activateClientAccess(){
   if(journalAccessActivated||journalAccessActivating)return;
   journalAccessActivating=true;
   const status=el("j30-status"),gateStatus=el("j30-gate-status"),continueButton=el("j30-gate-browser"),notificationEnable=el("j30-notification-enable");
   if(continueButton)continueButton.disabled=true;
   if(gateStatus)gateStatus.textContent="Memverifikasi tautan pribadi pada perangkat ini…";
   if(status)status.textContent="Memverifikasi akses jurnal…";
   try{
     await api("/api/client-access/claim",{method:"POST",headers:{"Content-Type":"application/json","X-Client-Share-Token":share},body:JSON.stringify({clientId:clientId,deviceId:device})});
     await load();
     journalAccessActivated=true;
     if(accessGate)accessGate.hidden=true;
     if(notificationEnable&&("Notification" in window)&&Notification.permission!=="denied")notificationEnable.disabled=false;
     if(sendButton)sendButton.disabled=false;
     if(status)status.textContent="Akses terverifikasi. Catatan tersimpan aman di server.";
     await refreshClientReply();
     journalPushNeedsRepair=false;
     await Promise.all([refreshJournalMessages(),loadJournalNotificationPreferences(),loadJournalReminderSettings()]);
     const openedMessageId=new URLSearchParams(window.location.search).get("message");
     if(openedMessageId){await refreshJournalMessages();await openJournalMessage(openedMessageId);}
     if(journalReplyRefreshTimer)window.clearInterval(journalReplyRefreshTimer);
     if(journalMessageRefreshTimer)window.clearInterval(journalMessageRefreshTimer);
     journalReplyRefreshTimer=window.setInterval(refreshClientReply,10000);
     journalMessageRefreshTimer=window.setInterval(refreshJournalMessages,10000);
     document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshClientReply()});
     window.addEventListener("focus",refreshClientReply);
   }catch(error){
     if(status)status.textContent=error.message||"Akses jurnal belum dapat diverifikasi.";
     if(gateStatus)gateStatus.textContent=(error.status===401||error.status===409)?"Tautan tidak lagi dapat digunakan pada perangkat ini. Minta konselor menerbitkan tautan pemulihan baru; catatan jurnal tetap tersimpan.":(error.message||"Akses jurnal belum dapat diverifikasi.");
     if(error.status===401||error.status===409){
       const recover=el("j30-gate-recover");if(recover)recover.hidden=false;
       if(standaloneMode&&status&&status.parentNode){
         let action=el("j30-access-recover-action");
         if(!action){action=document.createElement("button");action.id="j30-access-recover-action";action.type="button";action.textContent="Pulihkan akses dengan tautan baru";action.style.cssText="display:block;margin:10px auto;padding:11px 14px;border:1px solid #c7d2fe;border-radius:12px;background:#eef2ff;color:#3730a3;font-weight:800";action.addEventListener("click",()=>location.replace("/jurnal/?recover=1"));status.parentNode.append(action);}
       }
     }
     if(sendButton)sendButton.disabled=true;
     if(continueButton)continueButton.disabled=false;
   }finally{journalAccessActivating=false;}
 }
 const notificationEnable=el("j30-notification-enable");
 if(notificationEnable){notificationEnable.disabled=true;notificationEnable.addEventListener("click",toggleJournalReminder);}
 if(standaloneMode)activateClientAccess();

}
async function createAndCopyShareLink() {
 const context=window.getClientJournalingContext&&window.getClientJournalingContext()||{};
 const clientId=String(context.clientId||"").trim();
 const counselorToken=String(context.counselorToken||"").trim();
 if(!/^[A-Za-z0-9_-]{1,100}$/.test(clientId))throw new Error("Pilih atau buat ID Klien terlebih dahulu.");
 if(!counselorToken)throw new Error("Login konselor diperlukan untuk menerbitkan tautan jurnal.");
 const status=el("j30-link-status"),input=el("j30-link");
 if(status)status.textContent="Menerbitkan tautan jurnal aman untuk "+clientId+"...";
 const issued=await api("/api/client-share",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+counselorToken},body:JSON.stringify({clientId:clientId,daysValid:30})});
 if(!issued.token)throw new Error("Server belum mengembalikan token akses. Tautan belum diterbitkan.");
 const url=new URL("/jurnal/",location.origin);
 url.searchParams.set("client",clientId);
 url.hash=new URLSearchParams({access:issued.token}).toString();
 const value=url.toString();
 if(input)input.value=value;
 let copied=false;
 try {
  if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(value);copied=true;}
 } catch (_) {}
 if(!copied){
  try {
   const fallback=document.createElement("textarea");
   fallback.value=value;fallback.setAttribute("readonly","");fallback.style.position="fixed";fallback.style.opacity="0";
   document.body.appendChild(fallback);fallback.select();copied=Boolean(document.execCommand&&document.execCommand("copy"));fallback.remove();
  } catch (_) {copied=false;}
 }
 if(input)input.hidden=copied;
 if(!copied&&input){try{input.focus();input.select();}catch(_){}}
 if(status)status.textContent=copied
  ?"Tautan akses/pemulihan baru berhasil diterbitkan untuk ID "+clientId+" dan otomatis disalin. Tautan aktif sebelumnya tidak lagi berlaku. Berlaku 30 hari."
  :"Tautan untuk "+clientId+" sudah dibuat, tetapi clipboard tidak tersedia. Pilih tautan pada kolom untuk menyalinnya secara manual.";
 return {url:value,clientId:clientId,copied:copied,expiresAt:issued.expiresAt||null};
}
window.ClientJournaling={createExaminerPanel:panel,mountExaminer:mount,createAndCopyShareLink:createAndCopyShareLink};
window.addEventListener("clinical:client-selected",function(event){
 const clientId=event&&event.detail&&event.detail.clientId;
 if(!clientId||!window.ClientJournaling||typeof window.ClientJournaling.selectExaminerClient!=="function")return;
 window.ClientJournaling.selectExaminerClient(clientId).catch(function(error){
  const status=el("j30-status");
  if(status)status.textContent=error.message||"Panel jurnal belum berhasil berpindah ke klien aktif.";
 });
});
document.addEventListener("DOMContentLoaded",clientPage);
})();