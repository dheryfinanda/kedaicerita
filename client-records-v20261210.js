(function () {
  "use strict";
  const css = `
  #clinical-workspace{margin-top:1.25rem;color:#172b43;width:100%;max-width:none;min-width:0}  #clinician-main-content{width:100%;max-width:none;min-width:0}  #clinical-workspace .cw-grid{grid-template-columns:minmax(230px,.34fr) minmax(0,1fr);align-items:start}  #clinical-workspace .cw-grid.cw-focus-detail{grid-template-columns:minmax(0,1fr)}  #clinical-workspace .cw-grid.cw-focus-detail #cw-list-card{display:none}  #clinical-workspace #cw-detail{min-width:0;width:100%}  #clinical-workspace .cw-back-list{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:8px 12px;background:#eef4ff;color:#315ca7;border:1px solid rgba(100,149,237,.35)}
  #clinical-workspace .cw-card{box-sizing:border-box;min-width:0;background:rgba(255,255,255,.72);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);border:1px solid rgba(100,149,237,.25);border-radius:20px;padding:16px;box-shadow:0 12px 28px rgba(100,149,237,.10)}
  #clinical-workspace .cw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
  #clinical-workspace input,#clinical-workspace textarea,#clinical-workspace select{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:9px;background:rgba(255,255,255,.85);font:inherit;font-size:13px}
  #clinical-workspace textarea{min-height:clamp(130px,20dvh,260px);resize:vertical}
  #clinical-workspace button{border-radius:10px;padding:9px 12px;font-size:12px;font-weight:700}
  #clinical-workspace .cw-primary{background:linear-gradient(135deg,#8B5CF6,#8f14b8);color:white}
  #clinical-workspace .cw-soft{background:rgba(100,149,237,.13);color:#315ca7;border:1px solid rgba(100,149,237,.3)}
  #clinical-workspace .cw-client-row{display:flex;align-items:stretch;gap:7px;margin-top:8px}  #clinical-workspace .cw-client-row .cw-client{margin-top:0;flex:1;min-width:0}  #clinical-workspace .cw-delete-client{flex:0 0 auto;align-self:stretch;padding:8px 10px;color:#b91c1c;border:1px solid #fecaca;background:#fff;white-space:nowrap}
  #clinical-workspace .cw-client{display:flex;justify-content:space-between;gap:8px;align-items:center;text-align:left;width:100%;background:rgba(255,255,255,.65);border:1px solid #e2e8f0;margin-top:8px}
  #clinical-workspace .cw-tabs{display:flex;gap:6px;overflow:auto;margin:12px 0}
  #clinical-workspace .cw-tab[aria-selected=true]{background:#8B5CF6;color:white}
  #clinical-workspace .cw-panel[hidden],#clinical-workspace [hidden]{display:none!important}
  #clinical-workspace .cw-row{display:grid;gap:5px;margin:9px 0}
  #clinical-workspace .cw-muted{font-size:11px;color:#64748b}
  #clinical-workspace .cw-lock{filter:blur(5px);user-select:none}
  #clinical-workspace .cw-avatar{width:100%;height:100%;object-fit:cover;border-radius:18px;background:#e2e8f0}
  #clinical-workspace .cw-photo-frame{position:relative;display:grid;place-items:center;width:116px;height:116px;overflow:hidden;border:1.5px dashed #8ba9d8;border-radius:20px;background:#eff5ff;cursor:pointer}
  #clinical-workspace .cw-photo-frame:focus-within{outline:3px solid rgba(100,149,237,.35)}
  #clinical-workspace .cw-photo-hint{position:absolute;inset:auto 4px 5px;background:rgba(15,35,65,.78);color:#fff;border-radius:8px;padding:4px;font-size:10px;text-align:center}
  #clinical-workspace .cw-action-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px;padding-top:14px;border-top:1px solid #dbe4f1}
  #clinical-workspace .cw-danger{border:1px solid #fecaca;background:#fff;color:#b91c1c}
  #clinical-workspace .cw-assessment{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.6;color:#334155}
  #clinical-workspace .cw-ai-editor{width:100%;min-height:clamp(230px,34dvh,460px);resize:vertical;white-space:pre-wrap;overflow:hidden;line-height:1.65;background:rgba(255,255,255,.94);border:1px solid rgba(139,92,246,.22);border-radius:13px;padding:12px;font-size:13px;color:#243247}
  #clinical-workspace .cw-ai-editor:focus{outline:2px solid rgba(139,92,246,.32);border-color:#8B5CF6}
  #clinical-workspace .cw-integrated-report{display:grid;gap:14px;min-width:0}
  #clinical-workspace .cw-integrated-head{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  #clinical-workspace .cw-integrated-title{flex:1;min-width:220px}
  #clinical-workspace .cw-integrated-title h2{font-size:22px;font-weight:850;color:#123b75;margin:3px 0}
  #clinical-workspace .cw-report-card{background:#fff;border:1px solid #cbdced;border-radius:15px;padding:14px;box-shadow:0 5px 16px rgba(25,65,110,.05);min-width:0}
  #clinical-workspace .cw-report-card>h3{font-weight:850;color:#123b75;font-size:15px;margin:0 0 9px}
  #clinical-workspace .cw-report-grid{display:grid;gap:10px}
  #clinical-workspace .cw-report-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}
  #clinical-workspace .cw-report-grid-3{grid-template-columns:repeat(3,minmax(0,1fr))}
  #clinical-workspace .cw-report-field{display:grid;gap:3px;background:#f5f9ff;border-radius:9px;padding:9px;min-width:0;overflow-wrap:anywhere}
  #clinical-workspace .cw-report-field strong{font-size:13px;color:#172b43}
  #clinical-workspace .cw-report-note{border:1px solid #e1eaf4;background:#f8fbff;border-radius:10px;padding:10px;margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere}
  #clinical-workspace .cw-report-note p{margin:6px 0 0;font-size:12px;line-height:1.6}
  #clinical-workspace .cw-report-muted-box{padding:12px;border:1px dashed #e6a4bd;background:#fff5f8;color:#754258;border-radius:10px;font-size:12px;line-height:1.5}
  #clinical-workspace .cw-report-table-wrap{overflow:auto}
  #clinical-workspace .cw-report-table{width:100%;border-collapse:collapse;font-size:12px}
  #clinical-workspace .cw-report-table th,#clinical-workspace .cw-report-table td{border:1px solid #d7e1ed;padding:8px;text-align:left;vertical-align:top}
  #clinical-workspace .cw-report-table th{background:#eaf3ff;color:#17477d}
  #clinical-workspace .cw-report-metric{display:grid;grid-template-columns:1fr auto;gap:4px 10px;margin-top:8px;font-size:12px}
  #clinical-workspace .cw-report-track{grid-column:1/3;background:#e5e7eb;border-radius:9px;height:7px;overflow:hidden}
  #clinical-workspace .cw-report-track i{display:block;height:100%;background:#1685c7}
  #clinical-workspace .cw-report-sleep{font-size:26px;font-weight:850;color:#1767aa;margin:12px 0}
  #clinical-workspace .cw-report-soap{background:#f5f9ff;border:1px solid #dbe7f4;border-radius:8px;padding:8px}
  #clinical-workspace .cw-report-soap p{font-size:12px;line-height:1.5;margin:5px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
  #clinical-workspace .cw-report-footer{border:1px solid #cbdced;background:#f2f7ff;border-radius:12px;padding:13px}
  @media(max-width:760px){#clinical-workspace .cw-report-grid-2,#clinical-workspace .cw-report-grid-3{grid-template-columns:minmax(0,1fr)}}
  #clinical-workspace .cw-ai-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0}
  #clinical-workspace .cw-ai-section{margin:9px 0;border-color:rgba(143,20,184,.18)}
  #clinical-workspace .cw-ai-save{background:#6495ED;color:white}
  #clinical-workspace .cw-ai-status{font-size:11px;color:#64748b;min-height:16px}
  #clinical-workspace input[readonly]{background:#f1f5f9;color:#334155}
  /* Hasil Asesmen: satu menu bertab */
  #clinical-workspace .cw-hero{background:linear-gradient(120deg,#1e1b4b,#4c1d95 55%,#0f766e);color:#fff;border-radius:18px;padding:18px}
  #clinical-workspace .cw-hero .cw-integrated-title h2{color:#fff}#clinical-workspace .cw-hero .cw-muted{color:#ddd6fe}
  #clinical-workspace .cw-hero .cw-back-list{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.28)}
  #clinical-workspace .cw-result-tabs{position:sticky;top:0;z-index:4;display:flex;gap:6px;overflow-x:auto;padding:8px;background:rgba(255,255,255,.94);border:1px solid #e5e7f5;border-radius:14px;box-shadow:0 6px 18px rgba(49,46,129,.08)}
  #clinical-workspace .cw-result-tabs button{flex:0 0 auto;min-height:40px;background:transparent;color:#475569;border:1px solid transparent}
  #clinical-workspace .cw-result-tabs button[aria-selected=true]{background:linear-gradient(135deg,#6d28d9,#4f46e5);color:#fff;box-shadow:0 4px 12px rgba(79,70,229,.28)}
  #clinical-workspace .cw-result-panel{display:grid;gap:14px;min-width:0}
  #clinical-workspace .cw-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
  #clinical-workspace .cw-tile{display:grid;gap:4px;text-align:left;background:#fff;border:1px solid #e2e8f0;border-left:5px solid #7c3aed;border-radius:14px;padding:13px;cursor:pointer}
  #clinical-workspace .cw-tile b{font-size:22px;color:#312e81}#clinical-workspace .cw-tile span{font-size:12px;color:#475569}
  #clinical-workspace .cw-result-panel:not(.cw-show-empty) .cw-empty{display:none}
  #clinical-workspace .cw-toggle{display:flex;gap:8px;align-items:center;font-size:12px;color:#475569}#clinical-workspace .cw-toggle input{width:auto}
  #clinical-workspace .cw-bar{height:8px;border-radius:9px;background:#ede9fe;overflow:hidden}#clinical-workspace .cw-bar i{display:block;height:100%;background:linear-gradient(90deg,#7c3aed,#0ea5e9)}
  #clinical-workspace .cw-report-table tbody tr:nth-child(even){background:#fafaff}
  #clinical-workspace .cw-report-table-wrap{max-height:70vh}
  #clinical-workspace .cw-report-table th{position:sticky;top:0}
  @media(max-width:640px){#clinical-workspace .cw-hero{padding:14px}#clinical-workspace .cw-report-card{padding:11px}#clinical-workspace .cw-report-table{min-width:520px}}
  @media(max-width:760px){#clinical-workspace .cw-grid{grid-template-columns:minmax(0,1fr)}#clinical-workspace .cw-grid.cw-focus-detail{grid-template-columns:minmax(0,1fr)}#clinical-workspace .cw-ai-editor{min-height:clamp(220px,38dvh,420px)}#clinical-workspace .cw-action-row{grid-template-columns:1fr}}
  `;
  function getCounselorToken(){
    try { const stored=sessionStorage.getItem("asesmen_counselor_token")||""; if(stored)return stored; } catch(_) {}
    // The app keeps the authenticated token in its in-memory state as well.
    // Use it when WebView/browser storage is blocked or temporarily unavailable.
    try { return typeof state!=="undefined" ? String(state.counselorToken||"") : ""; } catch(_) { return ""; }
  }
  function el(tag, attrs, content) {
    const node=document.createElement(tag);
    Object.entries(attrs||{}).forEach(([k,v])=>{if(k==="class")node.className=v;else if(k==="text")node.textContent=v;else node.setAttribute(k,v);});
    if(content!==undefined)node.textContent=content;
    return node;
  }
  function start() {
    const host=document.getElementById("integrated-results-host")||document.getElementById("dashboard-section-adult-record")||document.getElementById("adult-record-panel")||document.getElementById("clinician-main-content");
    if(!host)return false;
    const existing=document.getElementById("clinical-workspace");
    if(existing){if(existing.parentElement!==host)host.appendChild(existing);document.getElementById("integrated-results-mount-status")?.remove();return true;}
    const style=el("style",{});style.textContent=css;document.head.appendChild(style);
    const root=el("section",{id:"clinical-workspace","aria-label":"Daftar dan rekam klinis klien"});
    root.innerHTML=`
      <div class="cw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div><div class="cw-muted" style="color:#6495ED;font-weight:800;letter-spacing:.08em">RUANG KERJA KLINIS</div><h2 style="font-size:18px;font-weight:800;margin:3px 0">Hasil Asesmen Terintegrasi</h2><p class="cw-muted">Satu laporan untuk seluruh hasil asesmen dan jurnal klien.</p></div>
          <button id="cw-lock" class="cw-soft" type="button">🔒 Kunci Cepat</button>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><input id="cw-search" type="search" placeholder="Cari ID / nama klien" style="flex:1;min-width:180px"><button id="cw-refresh" class="cw-soft" type="button">Muat ulang</button><button id="cw-unlock" class="cw-primary" type="button">Buka Ruang Kerja</button></div>
        <p id="cw-status" class="cw-muted" role="status" style="margin-top:9px">Akses rekam klinis terkunci.</p>
      </div>
      <div class="cw-grid" style="margin-top:12px">
        <div class="cw-card" id="cw-list-card"><h3 style="font-weight:800">Daftar Klien</h3><div id="cw-list" aria-live="polite"></div></div>
        <div class="cw-card" id="cw-detail"><p class="cw-muted">Pilih nama klien untuk membuka laporan asesmen terintegrasi.</p></div>
      </div>
`;
    host.appendChild(root);
    document.getElementById("integrated-results-mount-status")?.remove();
    const $=id=>root.querySelector("#"+id);
    let clients=[], selected=null, workspaceOpen=true, filter="", activeClientRequest=0, activeListRequest=0;
    const inFlightRequests=new Map();
    const counselorToken=getCounselorToken;
    const headers=()=>({"Authorization":"Bearer "+counselorToken()});
    const unlocked=()=>Boolean(workspaceOpen&&counselorToken());
    function expireCounselorSession(){
      try{sessionStorage.removeItem("asesmen_counselor_token");}catch(_){}
      lock();
      window.dispatchEvent(new CustomEvent("asesmen:counselor-session-expired"));
    }
    const status=(s)=>$("cw-status").textContent=s;
    function lock(){activeClientRequest++;activeListRequest++;workspaceOpen=false;selected=null;clients=[];$("cw-detail").textContent="Akses terkunci. Buka ruang kerja setelah login untuk melihat data.";renderList();status("Akses rekam klinis terkunci.");}
    async function openWorkspace(){if(!counselorToken()){status("Login konselor diperlukan. Silakan masuk kembali.");return;}workspaceOpen=true;await loadList();}
    async function request(url,opts={}){const r=await fetch(url,{...opts,headers:{...headers(),...(opts.headers||{})},cache:"no-store"});const d=await r.json().catch(()=>({}));if(r.status===401){expireCounselorSession();throw Error("Sesi login konselor berakhir atau tidak lagi valid. Silakan login kembali.");}if(r.status===423||d.locked){lock();throw Error(d.message||"Akses terkunci.");}if(!r.ok||!d.ok)throw Error(d.message||"Permintaan gagal.");return d;}
    async function loadList(){
      const requestId=++activeListRequest;
      if(!unlocked()){clients=[];renderList();status("Daftar klien terkunci. Buka ruang kerja setelah login untuk memuat identitas klien.");return;}
      status("Memuat daftar klien…");
      try{
        const d=await request("/api/clients");
        if(requestId!==activeListRequest||!unlocked())return;
        clients=Array.isArray(d.clients)?d.clients:[];
        renderList();status("Menampilkan "+clients.length+" klien.");
      }catch(e){
        if(requestId!==activeListRequest||!unlocked())return;
        clients=[];renderList();status(e.message||"Daftar klien gagal dimuat.");
      }
    }
    async function deleteClientFromList(clientId){
      if(!clientId||!unlocked())return;
      if(!window.confirm("Hapus permanen seluruh data klien "+clientId+", termasuk jawaban, hasil asesmen, dan rekam klinis? Tindakan ini tidak dapat dibatalkan."))return;
      try{
        status("Menghapus data klien dan seluruh data terkait…");
        const deletion=await request("/api/client?clientId="+encodeURIComponent(clientId),{method:"DELETE"});
        if(!deletion.deleted)throw Error("Server belum mengonfirmasi penghapusan. Data klien tetap dipertahankan.");
        // The server's deleted acknowledgement is authoritative. A later list refresh
        // failure must not be misreported as a failed deletion or prompt a risky retry.
        window.dispatchEvent(new CustomEvent("clinical:client-deleted",{detail:{clientId:clientId}}));
        if(selected&&selected.clientId===clientId){activeClientRequest++;selected=null;$("cw-detail").replaceChildren(el("p",{class:"cw-muted",text:"Data klien berhasil dihapus."}));}
        status("Klien "+clientId+" berhasil dihapus. Memperbarui daftar…");
        await loadList();
        status("Klien "+clientId+" berhasil dihapus. Daftar klien telah diperbarui.");
      }catch(error){
        status(error.message||"Penghapusan klien gagal. Data tetap dipertahankan.");
        window.alert(error.message||"Penghapusan klien gagal.");
      }
    }
    function renderList(){
      const grid=root.querySelector(".cw-grid");if(grid)grid.classList.toggle("cw-focus-detail",Boolean(selected));
      const list=$("cw-list");list.replaceChildren();const q=$("cw-search").value.trim().toLowerCase();
      const rows=clients.filter(c=>(c.clientId+" "+(c.clientName||"")+" "+(c.sessions||[]).join(" ")).toLowerCase().includes(q));
      if(!rows.length){const message=!unlocked()?"Daftar klien terkunci. Tekan “Buka Ruang Kerja” setelah login untuk menampilkan data.":clients.length?(q?"Tidak ada klien yang cocok dengan pencarian.":"Belum ada klien dalam daftar."):"Belum ada data klien tersimpan pada akun ini.";list.append(el("p",{class:"cw-muted",text:message}));return;}
      rows.forEach(c=>{
        const row=el("div",{class:"cw-client-row"});
        const b=el("button",{type:"button",class:"cw-client"});
        const left=el("span",{});
        left.append(el("strong",{text:unlocked()?(c.clientName||"Klien"):"Klien • "+String(c.clientId).slice(-6)}),el("span",{class:"cw-muted",text:c.clientId+" • "+(c.age||"Usia belum tercatat")+" • "+(c.gender||"Jenis kelamin belum tercatat")+(c.journalEntries?" • Jurnal "+c.journalEntries+"/30":"")}));
        b.append(left,el("span",{class:"cw-muted",text:(c.sessionCount||0)+" sesi"}));
        b.addEventListener("click",()=>{if(!unlocked()){openWorkspace();return;}openClient(c.clientId);});
        const remove=el("button",{type:"button",class:"cw-danger cw-delete-client",text:"Hapus","aria-label":"Hapus klien "+c.clientId});
        remove.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();deleteClientFromList(c.clientId);});
        row.append(b,remove);list.append(row);
      });
    }
    const field=(label,id,value="",multiline=false)=>{const wrap=el("label",{class:"cw-row"});wrap.append(el("span",{class:"cw-muted",text:label}));const input=el(multiline?"textarea":"input",{id});input.value=value||"";wrap.append(input);return wrap;};
    function switchTab(name){root.querySelectorAll(".cw-tab").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===name)));root.querySelectorAll(".cw-panel").forEach(p=>p.hidden=p.id!=="cw-panel-"+name);}
    async function openClient(id){
      const requestId=++activeClientRequest;
      selected=null;
      renderList();
      $("cw-detail").replaceChildren(el("p",{class:"cw-muted",role:"status",text:"Memuat data klien…"}));
      status("Memuat rekam klien "+String(id)+"…");
      try {
        const d=await request("/api/clients/"+encodeURIComponent(id));
        if(requestId!==activeClientRequest)return;
        if(!d.record||String(d.record.clientId||"")!==String(id))throw Error("Respons server tidak cocok dengan Client ID yang dipilih.");
        selected=d.record;
        selected.aiAssessments=selected.aiAssessments||{};
        selected.aiAssessmentErrors={};
        for(const [sessionKey,submission] of Object.entries(selected.questionnaires||{})){
          if(requestId!==activeClientRequest)return;
          if(!submission||submission.completed!==true)continue;
          const requestKey=selected.clientId+":"+sessionKey;
          try{
            let pending=inFlightRequests.get(requestKey);
            if(!pending){
              pending=request("/api/ai-clinical-assistant",{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({action:"ensure",clientId:selected.clientId,sessionKey,instrumentContext:assessmentContext(sessionKey)})
              });
              inFlightRequests.set(requestKey,pending);
              const cleanup=()=>{if(inFlightRequests.get(requestKey)===pending)inFlightRequests.delete(requestKey);};
              pending.then(cleanup,cleanup);
            }
            const result=await pending;
            if(requestId!==activeClientRequest)return;
            if(result.draft && selected && selected.clientId===d.record.clientId)selected.aiAssessments[sessionKey]=result.draft;
          }catch(error){
            if(requestId!==activeClientRequest)return;
            if(selected && selected.clientId===d.record.clientId)selected.aiAssessmentErrors[sessionKey]=error.message||"Analisis AI belum dapat dibuat.";
          }
        }
        if(requestId!==activeClientRequest)return;
        renderDetail();
        window.dispatchEvent(new CustomEvent("clinical:client-selected",{detail:{clientId:selected.clientId}}));
        const aiErrors=Object.keys(selected.aiAssessmentErrors||{}).length;
        status(aiErrors
          ? "Profil klien dimuat, tetapi "+aiErrors+" draf analisis belum berhasil disiapkan. Rincian tersedia pada bagian Hasil Asesmen Psikologis."
          : "Profil klien dimuat. Draf analisis untuk sesi yang selesai diperbarui bila pemrosesan tersedia.");
      }catch(e){
        if(requestId!==activeClientRequest)return;
        selected=null;
        const detail=$("cw-detail");
        detail.replaceChildren(el("p",{class:"cw-report-muted-box",text:"Detail klien belum dapat dimuat: "+(e.message||"Terjadi kesalahan saat membaca data.")}));
        status(e.message||"Detail klien gagal dimuat.");
      }
    }
    function assessmentContext(sessionKey){
      const ids=(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey])?SESSION_CONFIG[sessionKey].instruments:[];
      return ids.map(id=>{
        const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null;
        if(!inst)return null;
        return{id,title:inst.title||id,items:(inst.items||[]).map((item,index)=>({question:typeof item==="string"?item:(item.text||item.question||("Butir "+(index+1)))}))};
      }).filter(Boolean);
    }
    const AI_ASSESSMENT_SECTIONS=[
      {title:"Hasil Skoring",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:1[.)]\s*)?(?:\*\*)?HASIL\s+SKORING(?:\*\*)?\s*[:：—-]?\s*/i},
      {title:"Interpretasi Skor terhadap Norma & Batasan Klinis",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:2[.)]\s*)?(?:\*\*)?INTERPRETASI\s+SKOR\s+TERHADAP\s+NORMA\s*(?:&|DAN)\s*BATASAN\s+KLINIS(?:\*\*)?\s*[:：—-]?\s*/i},
      {title:"Evaluasi Validitas Protokol & Kualitas Respons",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:3[.)]\s*)?(?:\*\*)?EVALUASI\s+VALIDITAS\s+PROTOKOL\s*(?:&|DAN)\s*KUALITAS\s+RESPONS(?:\*\*)?\s*[:：—-]?\s*/i},
      {title:"Validitas Silang (Triangulasi Data)",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:4[.)]\s*)?(?:\*\*)?VALIDITAS\s+SILANG\s*\(TRIANGULASI\s+DATA\)(?:\*\*)?\s*[:：—-]?\s*/i},
      {title:"Formulasi Kasus (Case Conceptualization)",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:5[.)]\s*)?(?:\*\*)?FORMULASI\s+KASUS\s*\(CASE\s+CONCEPTUALIZATION\)(?:\*\*)?\s*[:：—-]?\s*/i},
      {title:"Rumusan Masalah Klinis & Rencana Tindak Lanjut",pattern:/(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*\*)?\s*(?:6[.)]\s*)?(?:\*\*)?RUMUSAN\s+MASALAH\s+KLINIS\s*(?:&|DAN)\s*RENCANA\s+TINDAK\s+LANJUT(?:\*\*)?\s*[:：—-]?\s*/i}
    ];
    function splitAiAssessment(content){
      const text=String(content||"").replace(/\r/g,"");
      const hits=[];
      AI_ASSESSMENT_SECTIONS.forEach((section,index)=>{
        const match=section.pattern.exec(text);
        if(match)hits.push({index,start:match.index,end:match.index+match[0].length});
      });
      hits.sort((a,b)=>a.start-b.start);
      const result=AI_ASSESSMENT_SECTIONS.map(()=> "");
      if(!hits.length){result[0]=text.trim();return result;}
      hits.forEach((hit,i)=>{
        const next=hits[i+1];
        result[hit.index]=text.slice(hit.end,next?next.start:text.length).trim();
      });
      return result;
    }
    function orderedSessionKeys(){
      const configured=typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG?Object.keys(SESSION_CONFIG):[];
      const candidates=configured.length?configured:Array.from({length:25},(_,index)=>"sesi"+(index+1));
      return candidates.filter(key=>/^sesi(?:[1-9]|1\d|2[0-5])$/i.test(String(key))).sort((a,b)=>Number(String(a).replace(/^sesi/i,""))-Number(String(b).replace(/^sesi/i,"")));
    }
    function canonicalSessionKey(value){
      const text=String(value||"").trim().toLowerCase();
      const match=text.match(/sesi\s*(\d+)/i);
      if(match)return "sesi"+Number(match[1]);
      const compact=text.match(/^sesi(\d+)$/i);
      return compact?"sesi"+Number(compact[1]):"";
    }
    function sessionLabel(sessionKey){
      return (typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey]&&SESSION_CONFIG[sessionKey].label)||("Sesi "+String(sessionKey).replace(/^sesi/i,""));
    }
    function sessionKeyFromAssessment(item){
      return canonicalSessionKey(item&& (item.sessionKey||item.session||item.sessionLabel||item.title));
    }
    function sessionKeyFromRecordSession(item){
      const number=Number(item&&item.sessionNumber);
      return Number.isInteger(number)&&number>=1&&number<=25?"sesi"+number:canonicalSessionKey(item&&item.label);
    }
    function providerName(id){return {qwen:"Qwen (Cloudflare)",gemini:"Google Gemini",grok:"xAI Grok",xai:"xAI",openrouter:"OpenRouter"}[id]||id;}
    const SECTION_LABELS={scoringResult:"Ringkasan skor",recommendationDirection:"Arah intervensi",normAndCutoffInterpretation:"Interpretasi skor",protocolValidityEvaluation:"Kualitas respons",crossValidationTriangulation:"Triangulasi",caseConceptualization:"Formulasi kasus",clinicalIssuesAndFollowUp:"Masalah & tindak lanjut"};
    function buildMultiAiCard(r){
      const card=el("section",{class:"cw-report-card"});
      card.append(el("h3",{text:"Analisa sementara oleh semua AI"}),el("p",{class:"cw-muted",text:"Setiap AI yang aktif dan disetujui klien menganalisa sesi yang sama secara terpisah. AI yang kehabisan kuota dilewati. Bukan diagnosis; wajib ditinjau pemeriksa."}));
      const done=Object.entries(r.questionnaires||{}).filter(([,v])=>v&&v.completed===true).map(([k])=>k);
      if(!done.length){card.append(el("p",{class:"cw-muted",text:"Belum ada sesi yang selesai diisi."}));return card;}
      const row=el("div",{class:"cw-action-row"}),select=el("select",{"aria-label":"Pilih sesi untuk dianalisa"}),button=el("button",{type:"button",class:"cw-primary",text:"Analisa dengan semua AI"});
      done.forEach(key=>select.append(el("option",{value:key,text:sessionLabel(key)})));
      const note=el("p",{class:"cw-muted",role:"status","aria-live":"polite"}),out=el("div",{class:"cw-report-grid"});
      row.append(select,button);card.append(row,note,out);
      const show=analysis=>{
        out.replaceChildren();
        (analysis&&analysis.results||[]).forEach(item=>{
          const box=el("article",{class:"cw-report-note"});
          box.append(el("strong",{text:providerName(item.provider)+(item.ok?" · Analisa sementara":" · Tidak tersedia")}));
          if(item.ok)Object.entries(SECTION_LABELS).forEach(([key,label])=>{if(item.sections&&item.sections[key])box.append(el("p",{class:"cw-muted",text:label}),el("p",{text:String(item.sections[key])}));});
          else box.append(el("p",{class:"cw-muted",text:String(item.code||"Gagal")}));
          out.append(box);
        });
      };
      const call=action=>{const key=select.value||done[0];return request("/api/ai-clinical-assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,clientId:r.clientId,sessionKey:key,instrumentContext:assessmentContext(key)})});};
      const load=async()=>{out.replaceChildren();note.textContent="";try{const data=await call("load-all");if(data.analysis)show(data.analysis);}catch(_){}};
      select.addEventListener("change",load);
      button.addEventListener("click",async()=>{
        button.disabled=true;note.textContent="Semua AI sedang menganalisa…";
        try{show((await call("analyze-all")).analysis);note.textContent="Selesai. Tinjau sebagai analisa sementara.";}
        catch(error){note.textContent=error.message||"Analisa belum dapat dibuat.";}
        finally{button.disabled=false;}
      });
      load();
      return card;
    }
    function buildPersonalityCard(r,result){
      const card=el("section",{class:"cw-report-card"});
      card.append(el("h3",{text:"Kepribadian, Preferensi & Pola Relasi"}),el("p",{class:"cw-muted",text:"Profil refleksi deskriptif; bukan diagnosis."}));
      if(result.error){card.append(el("p",{class:"cw-report-muted-box",role:"status",text:result.error}));return card;}
      if(!result.items.length){card.append(el("p",{class:"cw-muted",text:"Belum ada hasil instrumen yang dikirim klien."}));return card;}
      result.items.forEach(item=>{
        const data=item.result||{},box=el("article",{class:"cw-report-note"});
        box.append(el("strong",{text:(data.title||item.instrumentId||"Instrumen")+(data.code?" · "+data.code:"")}));
        box.append(el("p",{class:"cw-muted",text:"Dikirim: "+(item.completedAt?new Date(item.completedAt).toLocaleDateString("id-ID"):"tanggal tidak tercatat")}));
        const bars=Array.isArray(data.scores)?data.scores.map(d=>[d.label,d.scorePercent]):(data.dimensions||[]).map(d=>[d.name+" ("+d.dominant+")",d.dominantPercent]);
        bars.forEach(([label,percent])=>{
          const metric=el("div",{class:"cw-report-metric"});metric.append(el("span",{text:String(label)}),el("strong",{text:String(percent)+"%"}));
          const bar=el("div",{class:"cw-bar"}),fill=el("i",{});fill.setAttribute("style","width:"+Math.max(0,Math.min(100,Number(percent)||0))+"%");bar.append(fill);box.append(metric,bar);
        });
        if(data.interpretationNote)box.append(el("p",{class:"cw-muted",text:data.interpretationNote}));
        card.append(box);
      });
      return card;
    }
    function buildDrawingCard(result){
      const card=el("section",{class:"cw-report-card"});
      card.append(el("h3",{text:"Sesi Menggambar · HTP & Grafologi"}),el("p",{class:"cw-muted",text:"Analisa proyektif eksploratif, bukan diagnosis. Grafologi memiliki dukungan ilmiah yang lemah."}));
      const guide=el("div",{class:"cw-report-grid cw-report-grid-3"});
      [["Rumah","Relasi keluarga, rasa aman, keterbukaan terhadap lingkungan."],["Pohon","Gambaran diri yang lebih dalam, vitalitas, pertumbuhan dan pengalaman hidup."],["Orang","Konsep diri, citra tubuh, dan cara berelasi sosial."]].forEach(([title,text])=>{const box=el("div",{class:"cw-report-field"});box.append(el("strong",{text:title}),el("span",{class:"cw-muted",text}));guide.append(box);});
      card.append(guide);
      if(result.error){card.append(el("p",{class:"cw-report-muted-box",role:"status",text:result.error}));return card;}
      if(!result.items.length){card.append(el("p",{class:"cw-muted",text:"Belum ada pengiriman Sesi Menggambar."}));return card;}
      result.items.forEach(item=>{
        const box=el("article",{class:"cw-report-note"});
        box.append(el("strong",{text:"Pengiriman "+(item.createdAt?new Date(item.createdAt).toLocaleDateString("id-ID"):"")+" · "+(item.status==="approved"?"Disahkan":"Menunggu tinjauan")}));
        if(item.dangerFlag&&!item.dangerFlagReviewed)box.append(el("p",{class:"cw-report-muted-box",role:"alert",text:"PERLU DITINJAU SEGERA: ada penanda keselamatan pada pengiriman ini."}));
        const soap=item.soapDraft||item.soap||{};
        [["subjective","S — Subjective"],["objective","O — Objective"],["assessment","A — Assessment"],["plan","P — Plan"]].forEach(([key,label])=>{if(soap[key])box.append(el("p",{class:"cw-muted",text:label}),el("p",{text:String(soap[key])}));});
        Object.entries(item.analysis&&item.analysis.providers||{}).forEach(([name,provider])=>{
          if(!provider||!provider.result)return;
          const details=el("details",{});details.append(el("summary",{text:"Draf sementara "+providerName(name==="cloudflare"?"qwen":name)}),el("p",{class:"cw-assessment",text:String(provider.result)}));box.append(details);
        });
        card.append(box);
      });
      return card;
    }
    function renderResultTabs(shell,r,cards,counts){
      const tabs=el("div",{class:"cw-result-tabs",role:"tablist","aria-label":"Bagian hasil asesmen"});
      const groups=[["ringkasan","Ringkasan",[]],["sesi","Sesi Konseling 1–24",[cards.scores,cards.multi,cards.psych,cards.reportWorkflow,cards.rec]],["jurnal","Jurnaling",[cards.journalCard]],["hiv","HIV & Psikososial",[cards.hiv]],["kepribadian","Kepribadian & Relasi",[cards.personality]],["gambar","Menggambar (HTP)",[cards.drawing]],["soap","SOAP & Status",[cards.soapCard,cards.footer]]];
      const panels={},buttons={};
      const open=id=>{groups.forEach(([key])=>{panels[key].hidden=key!==id;buttons[key].setAttribute("aria-selected",String(key===id));});};
      groups.forEach(([id,label,content])=>{
        const button=el("button",{type:"button",role:"tab",text:label}),panel=el("div",{class:"cw-result-panel",role:"tabpanel","aria-label":label});
        button.addEventListener("click",()=>open(id));tabs.append(button);
        buttons[id]=button;panels[id]=panel;content.forEach(node=>panel.append(node));
      });
      const toggle=el("label",{class:"cw-toggle"}),check=el("input",{type:"checkbox"});
      check.addEventListener("change",()=>panels.sesi.classList.toggle("cw-show-empty",check.checked));
      toggle.append(check,el("span",{text:"Tampilkan juga sesi yang belum ada hasilnya"}));
      panels.sesi.insertBefore(toggle,panels.sesi.firstChild);
      const tiles=el("div",{class:"cw-tiles"});
      [["sesi",counts.sessions,"sesi konseling selesai diisi"],["jurnal",counts.journal,"entri jurnal"],["hiv","Opsional","arsip HIV & psikososial"],["kepribadian",counts.personality,"hasil kepribadian & relasi"],["gambar",counts.drawing,"pengiriman sesi menggambar"],["soap",counts.reports,"laporan klinis per sesi"]].forEach(([id,value,label])=>{
        const tile=el("button",{type:"button",class:"cw-tile"});tile.append(el("b",{text:String(value)}),el("span",{text:label}));tile.addEventListener("click",()=>open(id));tiles.append(tile);
      });
      panels.ringkasan.append(tiles);
      shell.append(tabs);groups.forEach(([id])=>shell.append(panels[id]));
      open("ringkasan");
    }
    function renderDetail(){
      const r=selected;if(!r)return;
      const grid=root.querySelector(".cw-grid");if(grid)grid.classList.add("cw-focus-detail");
      const box=$("cw-detail");box.replaceChildren();
      const shell=el("section",{class:"cw-integrated-report"});
      const head=el("div",{class:"cw-integrated-head cw-hero"});
      const back=el("button",{type:"button",class:"cw-back-list",text:"← Daftar Klien"});
      back.addEventListener("click",()=>{activeClientRequest++;selected=null;renderList();box.replaceChildren(el("p",{class:"cw-muted",text:"Pilih nama klien untuk membuka laporan terintegrasi."}));});
      const heading=el("div",{class:"cw-integrated-title"});
      heading.append(el("span",{class:"cw-muted",text:"HASIL ASESMEN TERINTEGRASI"}),el("h2",{text:r.identity.fullName||"Klien"}),el("p",{class:"cw-muted",text:"Client ID: "+r.clientId+" • Seluruh sumber data ditampilkan dalam satu laporan."}));
      head.append(back,heading);shell.append(head);
      const identity=el("section",{class:"cw-report-card cw-report-identity"});
      identity.append(el("h3",{text:"1. Identitas Klien"}));
      // Foto identitas adalah fitur internal konselor. Sumber foto hanya dibaca
      // dari respons API yang telah melewati autentikasi konselor.
      const photoPanel=el("div",{class:"cw-report-note", "aria-label":"Foto klien khusus konselor"});
      const photoRow=el("div",{class:"cw-integrated-head"});
      const photoFrame=el("label",{class:"cw-photo-frame", "aria-label":"Pilih foto klien"});
      const photoInput=el("input",{id:"cw-client-photo-input",type:"file",accept:"image/jpeg,image/png,image/webp",hidden:""});
      photoInput.addEventListener("change",uploadPhoto);
      const photoUrl=String(r.examinerPhoto&&r.examinerPhoto.dataUrl||"");
      if(/^data:image\/(?:jpeg|png|webp);base64,/.test(photoUrl)){
        const photoImage=el("img",{class:"cw-avatar",alt:"Foto klien "+String(r.identity.fullName||r.clientId)});
        photoImage.src=photoUrl;
        photoFrame.append(photoImage);
      }else{
        photoFrame.append(el("span",{class:"text-3xl",text:"👤"}));
      }
      photoFrame.append(photoInput);
      const photoInfo=el("div",{class:"cw-integrated-title"});
      photoInfo.append(el("strong",{text:"Foto Klien"}));
      photoInfo.append(el("p",{class:"cw-muted",text:"Hanya terlihat di ruang kerja konselor. Tidak ditampilkan pada tautan kuesioner atau jurnal klien."}));
      const photoStatus=el("p",{id:"cw-client-photo-status",class:"cw-muted","aria-live":"polite",text:photoUrl?"Foto tersimpan secara privat.":"Belum ada foto yang diunggah."});
      const photoAction=el("button",{type:"button",class:"cw-soft",text:photoUrl?"Ganti Foto":"Upload Foto Klien"});
      photoAction.addEventListener("click",()=>photoInput.click());
      photoInfo.append(photoAction,photoStatus);
      photoRow.append(photoFrame,photoInfo);
      photoPanel.append(photoRow);
      identity.append(photoPanel);
      const identityGrid=el("div",{class:"cw-report-grid cw-report-grid-3"});
      [["Nama Lengkap",r.identity.fullName||"Tidak tercatat"],["Client ID",r.clientId],["Usia",r.identity.age||"Tidak tercatat"],["Jenis Kelamin",r.identity.gender||"Tidak tercatat"],["Domisili",r.identity.address||"Tidak tercatat"],["Keluhan Utama",r.identity.chiefComplaint||"Tidak tercatat"]].forEach(([label,value])=>{const item=el("div",{class:"cw-report-field"});item.append(el("span",{class:"cw-muted",text:label}),el("strong",{text:String(value)}));identityGrid.append(item);});
      identity.append(identityGrid);shell.append(identity);
      const loading=el("p",{class:"cw-muted",text:"Menggabungkan hasil asesmen dan jurnal berdasarkan Client ID…"});shell.append(loading);box.append(shell);
      (async()=>{
       try{
        let journal={entries:{}},clinical={assessments:[]},journalError="",clinicalError="";
        const [jr,cr]=await Promise.allSettled([
          request("/api/journal/30days?clientId="+encodeURIComponent(r.clientId)),
          request("/api/clinical-assessment/results?clientId="+encodeURIComponent(r.clientId))
        ]);
        if(jr.status==="fulfilled"){
          journal=jr.value;
          if(String(journal.client_id||"")!==String(r.clientId)){journal={entries:{}};journalError="Respons jurnal tidak sesuai dengan Client ID yang dipilih.";}
        }else journalError=jr.reason?.message||"Jurnal tidak dapat dimuat.";
        if(cr.status==="fulfilled"){
          clinical=cr.value;
          if(String(clinical.clientId||"")!==String(r.clientId)||!Array.isArray(clinical.assessments)){
            clinical={assessments:[]};clinicalError="Respons hasil asesmen tidak sesuai dengan Client ID atau formatnya tidak valid.";
          }
        }else clinicalError=cr.reason?.message||"Arsip asesmen tidak dapat dimuat.";
        const reportKeys=[...new Set([
          ...Object.entries(r.questionnaires||{}).filter(([,submission])=>submission&&submission.completed===true).map(([key])=>canonicalSessionKey(key)),
          ...(Array.isArray(r.sessions)?r.sessions.map(sessionKeyFromRecordSession):[]),
          ...(Array.isArray(clinical.assessments)?clinical.assessments.map(sessionKeyFromAssessment):[])
        ].filter(key=>/^sesi(?:[1-9]|1[0-9]|2[0-5])$/.test(String(key||""))))];
        const reportResults=await Promise.allSettled(reportKeys.map(sessionKey=>
          request("/api/report?clientId="+encodeURIComponent(r.clientId)+"&sessionKey="+encodeURIComponent(sessionKey))
        ));
        const reportSnapshots=reportResults.map((result,index)=>result.status==="fulfilled"
          ?{sessionKey:reportKeys[index],data:result.value}
          :{sessionKey:reportKeys[index],error:result.reason?.message||"Status laporan tidak dapat dimuat."});
        if(!selected||selected.clientId!==r.clientId||!shell.isConnected)return;
        loading.remove();
        const journalEntries=journal&&journal.entries&&typeof journal.entries==="object"?journal.entries:{};
        const clinicalAssessments=clinical&&Array.isArray(clinical.assessments)?clinical.assessments:[];
        const entries=Object.values(journalEntries).sort((a,b)=>Number(a.day_number)-Number(b.day_number));
        const names={happiness:"Bahagia / Senang",sadness:"Sedih",anger:"Marah",fear:"Takut",disgust:"Jijik",anxiety:"Cemas"};
        const avg=values=>{const nums=values.map(Number).filter(n=>Number.isFinite(n)&&n>=1&&n<=10);return nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:null;};
        const fmt=n=>n===null?"—":n.toLocaleString("id-ID",{maximumFractionDigits:1})+" / 10";
        const makeCard=(title,subtitle)=>{const card=el("section",{class:"cw-report-card"});card.append(el("h3",{text:title}));if(subtitle)card.append(el("p",{class:"cw-muted",text:subtitle}));return card;};
        if(journalError||clinicalError){
          const sourceStatus=makeCard("Status Kelengkapan Sumber Data","Sebagian sumber data belum berhasil dibaca. Bagian laporan yang terkait mungkin belum lengkap; muat ulang setelah koneksi atau sesi pulih.");
          if(clinicalError)sourceStatus.append(el("p",{class:"cw-report-muted-box",role:"status",text:"Hasil asesmen klinis: "+clinicalError}));
          if(journalError)sourceStatus.append(el("p",{class:"cw-report-muted-box",role:"status",text:"Jurnaling klien: "+journalError}));
          shell.append(sourceStatus);
        }
        const scores=makeCard("2. Ringkasan Skor & Hasil Instrumen","Skor ditampilkan sesuai instrumen dan data yang benar-benar tersimpan; hasil yang belum lengkap tidak dihitung. Urutan sesi selalu Sesi 1–25.");
        const sessionKeys=orderedSessionKeys();
        const scoreRowsBySession=new Map(sessionKeys.map(key=>[key,[]]));
        Object.entries(r.questionnaires||{}).forEach(([rawSessionKey,submission])=>{
          const sessionKey=canonicalSessionKey(rawSessionKey);
          if(!scoreRowsBySession.has(sessionKey))return;
          const config=typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey]?SESSION_CONFIG[sessionKey]:{instruments:[]};
          (config.instruments||[]).forEach(id=>{
            const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null;
            if(!inst)return;
            const values=submission&&submission.answers?submission.answers[id]:null;
            const complete=Boolean(submission&&submission.completed===true&&Array.isArray(values)&&(inst.type==="free-text"
              ?values.length===inst.items.length&&values.every(x=>typeof x==="string"&&(inst.maxLength===undefined||x.length<=inst.maxLength))
              :inst.type==="dual-parent"
                ?values.length===inst.items.length&&values.every(x=>x&&typeof x.ibu==="number"&&typeof x.ayah==="number")
                :values.length===inst.items.length&&values.every(x=>typeof x==="number"&&Number.isFinite(x))));
            if(complete){
              try{
                const score=inst.type==="bullying"?inst.score(values,submission.bullyingContextAnswers||[]):inst.score(values);
                scoreRowsBySession.get(sessionKey).push([inst.shortName||id,sessionLabel(sessionKey),score.display||"Skor tersedia",score.level||"Deskriptif"]);
              }catch(_){
                scoreRowsBySession.get(sessionKey).push([inst.shortName||id,sessionLabel(sessionKey),"Belum dapat dihitung","Perlu ditinjau"]);
              }
            }else{
              scoreRowsBySession.get(sessionKey).push([inst.shortName||id,sessionLabel(sessionKey),submission?"Belum lengkap":"Belum diisi",submission?"Respons belum lengkap; skor tidak dihitung":"Belum ada respons tersimpan"]);
            }
          });
        });
        clinicalAssessments.forEach((assessment,index)=>{
          const scoring=assessment.scoringResult||{};
          const fallbackKey=sessionKeyFromAssessment(assessment);
          const title=assessment.title||assessment.sessionLabel||assessment.sessionKey||("Asesmen "+(index+1));
          const addRow=(sessionKey,row)=>{
            const key=scoreRowsBySession.has(sessionKey)?sessionKey:(scoreRowsBySession.has(fallbackKey)?fallbackKey:"");
            if(key)scoreRowsBySession.get(key).push(row);
          };
          if(Array.isArray(scoring.sessions)&&scoring.sessions.length){
            scoring.sessions.forEach(session=>(session.domains||[]).forEach(domain=>{
              const key=canonicalSessionKey(session.sessionKey||session.session||fallbackKey);
              addRow(key,[domain.label||domain.domainId||title,sessionLabel(key)||"Sesi belum teridentifikasi",domain.scoreEligible?String(domain.rawSum)+" / "+String(domain.maxScore):"Belum lengkap",domain.level||"Perlu ditinjau"]);
            }));
          }else{
            (Array.isArray(scoring.instruments)?scoring.instruments:Array.isArray(scoring.results)?scoring.results:Array.isArray(scoring.dimensions)?scoring.dimensions:[]).forEach(item=>{
              const key=canonicalSessionKey(item.sessionKey||fallbackKey);
              addRow(key,[item.title||item.instrument||item.label||title,sessionLabel(key)||"Sesi belum teridentifikasi",item.display||item.scoreDisplay||item.score||"Tersedia",item.category||item.level||item.interpretation||"Perlu ditinjau"]);
            });
          }
        });
        const scoreRows=[];
        sessionKeys.forEach(sessionKey=>{
          const rows=scoreRowsBySession.get(sessionKey)||[];
          if(rows.length)scoreRows.push(...rows);
          else{
            const config=typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey]?SESSION_CONFIG[sessionKey]:{instruments:[]};
            const instruments=config.instruments||[];
            if(instruments.length)instruments.forEach(id=>{
              const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null;
              scoreRows.push([inst?(inst.shortName||id):id,sessionLabel(sessionKey),"Belum tersedia","Belum ada hasil tersimpan"]);
            });
            else scoreRows.push([sessionLabel(sessionKey),sessionLabel(sessionKey),"Belum tersedia","Belum ada hasil tersimpan"]);
          }
        });
        if(scoreRows.length){
          const table=el("div",{class:"cw-report-table-wrap"});
          const t=el("table",{class:"cw-report-table"});
          const thead=el("thead",{}),tr=el("tr",{});
          ["Instrumen / Komponen","Sesi","Skor","Kategori / Interpretasi"].forEach(x=>tr.append(el("th",{text:x})));
          thead.append(tr);t.append(thead);
          const tbody=el("tbody",{});
          scoreRows.forEach(row=>{const rr=el("tr",row[2]==="Belum tersedia"||row[2]==="Belum diisi"?{class:"cw-empty"}:{});row.forEach(v=>rr.append(el("td",{text:String(v)})));tbody.append(rr);});
          t.append(tbody);table.append(t);scores.append(table);
        }else scores.append(el("p",{class:"cw-muted",text:clinicalError||"Belum ada hasil instrumen lengkap yang dapat ditampilkan."}));
        shell.append(scores);
        const psych=makeCard("3. Hasil Asesmen Psikologis","Draf analisis dan interpretasi yang tersimpan. Bukan diagnosis otomatis; tetap perlu ditinjau pemeriksa. Urutan sesi selalu Sesi 1–25.");
        const aiDrafts=r.aiAssessments||{};
        const aiErrors=r.aiAssessmentErrors||{};
        const clinicalBySession=new Map(sessionKeys.map(key=>[key,[]]));
        clinicalAssessments.forEach(item=>{
          const key=sessionKeyFromAssessment(item);
          if(key&&clinicalBySession.has(key))clinicalBySession.get(key).push(item);
        });
        sessionKeys.forEach(sessionKey=>{
          const draft=aiDrafts[sessionKey]||aiDrafts[sessionKey.toUpperCase()]||null;
          const sections=draft&&draft.sections||{};
          const parts=[
            ["Interpretasi skor",sections.normAndCutoffInterpretation],
            ["Formulasi kasus",sections.caseConceptualization],
            ["Rumusan masalah & tindak lanjut",sections.clinicalIssuesAndFollowUp]
          ].filter(([,value])=>String(value||"").trim());
          (clinicalBySession.get(sessionKey)||[]).forEach(item=>{
            const narrative=item.scoringResult&&item.scoringResult.draftFormulation&&item.scoringResult.draftFormulation.summaryNarrative;
            if(String(narrative||"").trim())parts.push(["Ringkasan hasil tersimpan",narrative]);
          });
          const article=el("article",{class:parts.length||aiErrors[sessionKey]?"cw-report-note":"cw-report-note cw-empty"});
          const draftError=aiErrors[sessionKey];
          article.append(el("strong",{text:sessionLabel(sessionKey)+(draftError?" · Draf analisis belum tersedia":" · Draf analisis")}));
          if(parts.length)parts.forEach(([label,value])=>{article.append(el("p",{class:"cw-muted",text:label}),el("p",{text:String(value)}));});
          else article.append(el("p",{class:"cw-muted",text:"Belum tersedia. Draf analisis untuk sesi ini belum tersimpan atau belum selesai diproses."}));
          if(draftError)article.append(el("p",{class:"cw-report-muted-box",role:"status",text:"Draf belum tersedia: "+String(draftError)}));
          psych.append(article);
        });
        shell.append(psych);
        const reportWorkflow=makeCard("4. Status Laporan Klinis per Sesi","Status dan isi laporan diambil dari penyimpanan laporan server. Status dokumen terintegrasi tetap terpisah dan memerlukan pengesahan tersendiri.");
        const reportStatusLabels={draft:"Draf",submitted:"Dikirim untuk ditinjau",pending_review:"Menunggu tinjauan",in_review:"Sedang ditinjau",approved:"Disetujui / final",archived:"Diarsipkan",legacy_unverified:"Final lama — perlu verifikasi"};
        if(!reportSnapshots.length)reportWorkflow.append(el("p",{class:"cw-muted",text:"Belum ada sesi dengan laporan yang dapat ditampilkan."}));
        reportSnapshots.forEach(snapshot=>{
          const article=el("article",{class:"cw-report-note"});
          if(snapshot.error){
            article.append(el("strong",{text:sessionLabel(snapshot.sessionKey)+" · Status tidak tersedia"}),el("p",{class:"cw-report-muted-box",role:"status",text:snapshot.error}));
            reportWorkflow.append(article);return;
          }
          const data=snapshot.data&&snapshot.data.record||snapshot.data||{};
          const state=data.state||snapshot.data&&snapshot.data.state||{};
          const status=String(state.status||data.status||"draft");
          article.append(el("strong",{text:sessionLabel(snapshot.sessionKey)+" · "+(reportStatusLabels[status]||"Status: "+status)}));
          if(state.finalizedBy)article.append(el("p",{class:"cw-muted",text:"Pemeriksa: "+String(state.finalizedBy)+(state.finalizedAt?" · Disahkan: "+new Date(state.finalizedAt).toLocaleString("id-ID"):"")}));
          const sections=data.sections||data.draft&&data.draft.sections||{};
          const sectionLabels={scoringResult:"Ringkasan skor & hasil instrumen",recommendationDirection:"Rekomendasi arah intervensi klinis",normAndCutoffInterpretation:"Interpretasi skor terhadap norma & batasan klinis",protocolValidityEvaluation:"Evaluasi validitas protokol & kualitas respons",crossValidationTriangulation:"Validitas silang (triangulasi data)",caseConceptualization:"Formulasi kasus",clinicalIssuesAndFollowUp:"Rumusan masalah klinis & rencana tindak lanjut"};
          Object.entries(sectionLabels).forEach(([key,label])=>{
            if(!String(sections[key]||"").trim())return;
            article.append(el("p",{class:"cw-muted",text:label}),el("p",{text:String(sections[key])}));
          });
          if(!Object.keys(sections).some(key=>String(sections[key]||"").trim()))article.append(el("p",{class:"cw-muted",text:"Isi laporan belum tersedia."}));
          reportWorkflow.append(article);
        });
        shell.append(reportWorkflow);
        const hiv=makeCard("5. Asesmen HIV & Psikososial (Opsional)","Tidak wajib bagi semua klien. Arsip hanya dimuat setelah pemeriksa memilihnya; pengisian baru tetap dijeda.");
        const hivLoad=el("button",{type:"button",class:"cw-soft",text:"Muat arsip HIV/psikososial (opsional)"});
        const hivStatus=el("p",{class:"cw-muted",role:"status","aria-live":"polite",text:"Belum dimuat. Data tidak akan diminta sebelum tombol ini dipilih."});
        const hivList=el("div",{class:"cw-report-grid"});
        hiv.append(hivLoad,hivStatus,hivList);shell.append(hiv);
        hivLoad.addEventListener("click",async()=>{
          if(hivLoad.disabled)return;
          hivLoad.disabled=true;hivStatus.textContent="Memuat arsip yang diizinkan…";hivList.replaceChildren();
          try{
            const data=await request("/api/hiv-psychosocial/results?clientId="+encodeURIComponent(r.clientId));
            if(!selected||selected.clientId!==r.clientId||!shell.isConnected)return;
            if(String(data.clientId||"")!==String(r.clientId)||!Array.isArray(data.assessments))throw new Error("Respons arsip tidak sesuai dengan Client ID yang dipilih.");
            const completed=data.assessments.filter(item=>item&&item.status==="completed"&&item.scoringResult&&item.consent&&item.consent.accepted===true);
            if(!completed.length){
              hivStatus.textContent="Tidak ada arsip HIV/psikososial yang berstatus selesai dengan persetujuan peserta tercatat. Tidak ada data yang ditambahkan.";
              hivLoad.textContent="Periksa kembali arsip";
              return;
            }
            hivStatus.textContent=completed.length+" arsip selesai dengan persetujuan peserta tercatat. Data ditampilkan hanya untuk tinjauan konselor.";
            completed.forEach((item,index)=>{
              const recordCard=el("article",{class:"cw-report-note"});
              recordCard.append(el("strong",{text:(item.instrument||"Instrumen HIV/psikososial")+" · "+(item.submittedAt?new Date(item.submittedAt).toLocaleDateString("id-ID"):"Tanggal tidak tercatat")}));
              const scoring=item.scoringResult||{};
              if(scoring.total){
                const total=typeof scoring.total==="object"?(scoring.total.display||scoring.total.score||"Tersedia"):String(scoring.total);
                recordCard.append(el("p",{class:"cw-muted",text:"Ringkasan skor: "+String(total)+" · "+String(scoring.total.category||"Perlu ditinjau")}));
              }
              (Array.isArray(scoring.dimensions)?scoring.dimensions:[]).forEach(dimension=>{
                recordCard.append(el("p",{class:"cw-muted",text:String(dimension.label||dimension.id||"Komponen")+" — "+String(dimension.display||dimension.score||"Belum tersedia")+" · "+String(dimension.category||"Deskriptif")}));
              });
              recordCard.append(el("p",{class:"cw-muted",text:"Status laporan: "+String(item.reportStatus||"Belum ditinjau")+" · Persetujuan tercatat: "+String(item.consent.acceptedAt||"Tanggal tidak tersedia")}));
              hivList.append(recordCard);
            });
            hivLoad.textContent="Muat ulang arsip";
          }catch(error){
            if(selected&&selected.clientId===r.clientId&&shell.isConnected)hivStatus.textContent="Arsip HIV/psikososial tidak dapat dimuat: "+(error.message||"Terjadi kesalahan.");
          }finally{
            hivLoad.disabled=false;
          }
        });
        const journalCard=makeCard("6. Ringkasan Jurnal Klien",journalError?"Jurnal tidak dapat dimuat: "+journalError:entries.length+" entri jurnal tersimpan.");
        if(!journalError){
          const metrics=el("div",{class:"cw-report-grid cw-report-grid-2"});
          const emotionBox=el("div",{class:"cw-report-note"});emotionBox.append(el("strong",{text:"Mood & Intensitas Emosi (rata-rata)"}));
          Object.entries(names).forEach(([key,label])=>{const value=avg(entries.map(e=>e.observation_metrics?.emotion_intensity_scores?.[key]));const row=el("div",{class:"cw-report-metric"});row.append(el("span",{text:label}),el("strong",{text:fmt(value)}));const track=el("div",{class:"cw-report-track"});const fill=el("i",{});fill.style.width=(value===null?0:value*10)+"%";track.append(fill);row.append(track);emotionBox.append(row);});
          const sleepBox=el("div",{class:"cw-report-note"});sleepBox.append(el("strong",{text:"Kualitas Tidur Semalam"}));const sleep=avg(entries.map(e=>e.observation_metrics?.sleep_quality_scale));sleepBox.append(el("div",{class:"cw-report-sleep",text:fmt(sleep)}),el("p",{class:"cw-muted",text:"Rata-rata dari entri dengan skor tidur tercatat. Nilai bersifat deskriptif."}));
          metrics.append(emotionBox,sleepBox);journalCard.append(metrics);
          const reflections=entries.filter(e=>String(e.counseling_reflection?.reflection_text||"").trim()).slice(-3);
          if(reflections.length){const list=el("div",{class:"cw-report-note"});list.append(el("strong",{text:"Refleksi terbaru"}));reflections.forEach(e=>list.append(el("p",{text:"Hari "+(e.day_number||"—")+": "+e.counseling_reflection.reflection_text})));journalCard.append(list);}
        }
        const aiJournalBox=el("div",{class:"cw-report-note"});
        aiJournalBox.append(el("strong",{text:"Ringkasan AI Jurnaling · Draf sementara"}));
        const aiJournalButton=el("button",{type:"button",class:"cw-soft",text:"Buat ringkasan AI sementara"});
        const aiJournalStatus=el("p",{class:"cw-muted",role:"status","aria-live":"polite",text:"Hasil hanya ditampilkan pada Hasil Asesmen setelah persetujuan klien dan kesiapan provider diverifikasi."});
        const aiJournalResult=el("div",{class:"cw-report-grid"});
        const renderAiJournalSummary=summary=>{
          aiJournalResult.replaceChildren();
          const labels={
            summary:"Ringkasan jurnal",
            recurringThemes:"Tema berulang",
            emotionalPatterns:"Pola emosi",
            sleepAndDailyFunctioning:"Tidur & fungsi harian",
            copingAndStrengths:"Strategi koping & kekuatan",
            pointsForProfessionalReview:"Hal yang perlu ditinjau profesional",
            limitations:"Keterbatasan data"
          };
          Object.entries(labels).forEach(([key,label])=>{
            const value=summary&&summary.sections&&summary.sections[key];
            if(!String(value||"").trim())return;
            const item=el("article",{class:"cw-report-note"});
            item.append(el("strong",{text:label}),el("p",{text:String(value)}));
            aiJournalResult.append(item);
          });
          aiJournalResult.append(el("p",{class:"cw-muted",text:summary&&summary.disclaimer||"Draf sementara; bukan diagnosis dan wajib ditinjau profesional."}));
        };
        aiJournalButton.addEventListener("click",async()=>{
          if(aiJournalButton.disabled||!selected||selected.clientId!==r.clientId)return;
          aiJournalButton.disabled=true;aiJournalStatus.textContent="Memeriksa persetujuan dan menyiapkan ringkasan jurnal…";
          try{
            const generated=await request("/api/ai-journal-summary",{
              method:"POST",headers:{"Content-Type":"application/json"},
              body:JSON.stringify({clientId:r.clientId,sourceAreaContext:{area:"ASSESSMENT_RESULTS",activeMenu:"Hasil Asesmen"}})
            });
            if(!selected||selected.clientId!==r.clientId||!shell.isConnected)return;
            renderAiJournalSummary(generated.summary);
            aiJournalStatus.textContent="Ringkasan AI berhasil dibuat sebagai draf sementara. Tidak ada perubahan pada Lembar Kerja Ringkasan atau Rekam Klien.";
          }catch(error){aiJournalStatus.textContent=error.message||"Ringkasan AI Jurnaling belum dapat dibuat.";}
          finally{aiJournalButton.disabled=false;}
        });
        aiJournalBox.append(aiJournalButton,aiJournalStatus,aiJournalResult);
        journalCard.append(aiJournalBox);
        shell.append(journalCard);
        request("/api/ai-journal-summary?clientId="+encodeURIComponent(r.clientId)+"&area=ASSESSMENT_RESULTS")
          .then(data=>{
            if(!selected||selected.clientId!==r.clientId||!shell.isConnected||!data.summary)return;
            renderAiJournalSummary(data.summary);
            aiJournalStatus.textContent="Draf ringkasan AI tersimpan. Tinjau sebagai hasil sementara sebelum digunakan profesional.";
          })
          .catch(()=>{});
        const rec=makeCard("7. Rekomendasi Arah Intervensi Klinis","Rekomendasi ditampilkan per sesi berdasarkan draf dan catatan pemeriksa yang tersimpan. Seluruh arah intervensi tetap memerlukan tinjauan dan persetujuan konselor. Urutan sesi selalu Sesi 1–25.");
        const recordSessionsByKey=new Map(sessionKeys.map(key=>[key,[]]));
        (r.sessions||[]).forEach(item=>{const key=sessionKeyFromRecordSession(item);if(key&&recordSessionsByKey.has(key))recordSessionsByKey.get(key).push(item);});
        sessionKeys.forEach(sessionKey=>{
          const article=el("article",{class:"cw-report-note"});
          article.append(el("strong",{text:sessionLabel(sessionKey)+" · Rekomendasi arah intervensi"}));
          let recommendationCount=0;
          const draft=aiDrafts[sessionKey]||aiDrafts[sessionKey.toUpperCase()]||null;
          const draftSections=draft&&draft.sections||{};
          const recommendation=draftSections.recommendationDirection;
          const followUp=draftSections.clinicalIssuesAndFollowUp;
          if(String(recommendation||"").trim()){
            article.append(el("p",{class:"cw-muted",text:"Draf rekomendasi"}),el("p",{text:String(recommendation)}));recommendationCount++;
          }
          if(String(followUp||"").trim()){
            article.append(el("p",{class:"cw-muted",text:"Rumusan masalah & rencana tindak lanjut"}),el("p",{text:String(followUp)}));recommendationCount++;
          }
          (clinicalBySession.get(sessionKey)||[]).forEach(item=>{
            const value=item.review&&item.review.clinicalSummary&&item.review.clinicalSummary.interventionRecommendations;
            if(String(value||"").trim()){
              article.append(el("p",{class:"cw-muted",text:"Rekomendasi pemeriksa"}),el("p",{text:String(value)}));recommendationCount++;
            }
          });
          (recordSessionsByKey.get(sessionKey)||[]).forEach(item=>{
            if(String(item.interventionHistory||"").trim()){
              article.append(el("p",{class:"cw-muted",text:"Riwayat intervensi"}),el("p",{text:String(item.interventionHistory)}));recommendationCount++;
            }
            const soapPlan=item.clinicalDraft&&item.clinicalDraft.soap&&item.clinicalDraft.soap.P;
            if(String(soapPlan||"").trim()){
              article.append(el("p",{class:"cw-muted",text:"Rencana SOAP (P)"}),el("p",{text:String(soapPlan)}));recommendationCount++;
            }
          });
          if(!recommendationCount)article.classList?.add("cw-empty");
          if(!recommendationCount)article.append(el("p",{class:"cw-muted",text:"Belum tersedia. Rekomendasi untuk sesi ini belum dicatat; konselor perlu melengkapi setelah meninjau data."}));
          rec.append(article);
        });
        shell.append(rec);
        const soapCard=makeCard("8. HASIL SESUAI SOAP","Catatan ditampilkan sesuai dokumentasi pemeriksa; bagian yang kosong tidak diisi dengan asumsi.");
        let soapCount=0;
        (r.sessions||[]).forEach(s=>{const soap=s.clinicalDraft?.soap||{};if(!["S","O","A","P"].some(k=>String(soap[k]||"").trim()))return;const note=el("article",{class:"cw-report-note"});note.append(el("strong",{text:(s.label||"Sesi "+s.sessionNumber)+" · "+(s.date||"")}));const grid=el("div",{class:"cw-report-grid cw-report-grid-2"});["S","O","A","P"].forEach(k=>{const cell=el("div",{class:"cw-report-soap"});cell.append(el("b",{text:({S:"S — Subjective",O:"O — Objective",A:"A — Assessment",P:"P — Plan"})[k]}),el("p",{text:soap[k]||"Belum dicatat."}));grid.append(cell);});note.append(grid);soapCard.append(note);soapCount++;});
        clinicalAssessments.forEach(item=>{const soap=item.review?.clinicalSummary?.soap;if(!soap||!["S","O","A","P"].some(k=>String(soap[k]||"").trim()))return;const note=el("article",{class:"cw-report-note"});note.append(el("strong",{text:(item.sessionKey||"Asesmen")+" · SOAP pemeriksa"}));const grid=el("div",{class:"cw-report-grid cw-report-grid-2"});["S","O","A","P"].forEach(k=>{const cell=el("div",{class:"cw-report-soap"});cell.append(el("b",{text:({S:"S — Subjective",O:"O — Objective",A:"A — Assessment",P:"P — Plan"})[k]}),el("p",{text:soap[k]||"Belum dicatat."}));grid.append(cell);});note.append(grid);soapCard.append(note);soapCount++;});
        if(!soapCount)soapCard.append(el("p",{class:"cw-muted",text:"Belum ada catatan SOAP tersimpan."}));shell.append(soapCard);
        const footer=el("div",{class:"cw-report-footer"});footer.append(el("strong",{text:"Status Dokumen Terintegrasi: DRAF — Belum Disahkan"}),el("p",{class:"cw-muted",text:"Status laporan klinis tiap sesi ditampilkan terpisah berdasarkan data server. Dokumen terintegrasi ini tetap memerlukan tinjauan dan pengesahan tersendiri oleh pemeriksa yang berwenang."}));shell.append(footer);
        const settled=await Promise.allSettled([
          request("/api/personality-submission?clientId="+encodeURIComponent(r.clientId)+"&instrumentId=all"),
          request("/api/drawing/results?clientId="+encodeURIComponent(r.clientId))
        ]);
        if(!selected||selected.clientId!==r.clientId||!shell.isConnected)return;
        const toResult=(entry,key)=>entry.status==="fulfilled"
          ?{items:Array.isArray(entry.value&&entry.value[key])?entry.value[key]:[]}
          :{items:[],error:entry.reason?.message||"Data belum dapat dimuat."};
        const personalityResult=toResult(settled[0],"submissions"),drawingResult=toResult(settled[1],"submissions");
        renderResultTabs(shell,r,{scores,multi:buildMultiAiCard(r),psych,reportWorkflow,rec,journalCard,hiv,
          personality:buildPersonalityCard(r,personalityResult),drawing:buildDrawingCard(drawingResult),soapCard,footer},
          {sessions:Object.values(r.questionnaires||{}).filter(v=>v&&v.completed===true).length,journal:journalError?"—":entries.length,
           personality:personalityResult.error?"—":personalityResult.items.length,drawing:drawingResult.error?"—":drawingResult.items.length,reports:reportSnapshots.length});
       }catch(error){
         if(!selected||selected.clientId!==r.clientId||!shell.isConnected)return;
         const failure=el("p",{class:"cw-report-muted-box",role:"alert",text:"Laporan belum dapat dirender lengkap: "+(error.message||"Terjadi kesalahan saat menyiapkan laporan.")});
         shell.replaceChildren(head,identity,failure);
       }
      })();
    }
    async function saveSession(e){e.preventDefault();if(!selected)return;const n=Number($("cw-session").value);const payload={label:$("cw-label").value,date:$("cw-date").value,interviewHistory:$("cw-interview").value,interventionHistory:$("cw-intervention").value,clinicalDraft:{status:"DRAF_TINJAUAN_KONSELOR",soap:{S:$("cw-soap-S").value,O:$("cw-soap-O").value,A:$("cw-soap-A").value,P:$("cw-soap-P").value}}};try{await request("/api/clients/"+encodeURIComponent(selected.clientId)+"/sessions/"+n,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});await openClient(selected.clientId);status("Catatan sesi tersimpan sebagai draf tinjauan konselor.");}catch(err){status(err.message);}}
    async function uploadPhoto(e){const file=e.target.files?.[0];if(!file||!selected)return;const input=e.target;const photoStatus=$("cw-client-photo-status");if(!["image/jpeg","image/png","image/webp"].includes(file.type)){status("Format foto tidak didukung. Gunakan JPEG, PNG, atau WebP.");if(photoStatus)photoStatus.textContent="Format foto tidak didukung.";input.value="";return;}if(file.size>8*1024*1024){status("Ukuran foto maksimal 8 MB sebelum kompresi.");if(photoStatus)photoStatus.textContent="Ukuran file melebihi 8 MB.";input.value="";return;}try{if(photoStatus)photoStatus.textContent="Mengompres dan mengunggah foto…";const data=await new Promise((resolve,reject)=>{const img=new Image(),reader=new FileReader();reader.onerror=()=>reject(new Error("File foto tidak dapat dibaca."));reader.onload=()=>{img.onload=()=>{const scale=Math.min(1,320/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const context=c.getContext("2d");if(!context){reject(new Error("Kompresi foto tidak tersedia pada perangkat ini."));return;}context.fillStyle="#ffffff";context.fillRect(0,0,c.width,c.height);context.drawImage(img,0,0,c.width,c.height);const result=c.toDataURL("image/jpeg",.76);if(result.length>350000){reject(new Error("Foto masih terlalu besar setelah kompresi. Pilih foto lain."));return;}resolve(result);};img.onerror=()=>reject(new Error("Berkas foto bukan gambar yang dapat dibaca."));img.src=reader.result;};reader.readAsDataURL(file);});const clientId=selected.clientId;await request("/api/clients/"+encodeURIComponent(clientId)+"/photo",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({photoDataUrl:data})});await openClient(clientId);status("Foto klien berhasil disimpan secara privat.");}catch(err){if(photoStatus)photoStatus.textContent=err.message||"Foto belum berhasil diunggah.";status(err.message||"Foto belum berhasil diunggah.");}finally{input.value="";}}
    // The integrated results list is refreshed when its dashboard tab is opened.
    // The existing privacy lock remains authoritative after the page is hidden.
    window.refreshIntegratedClientResults=loadList;
    $("cw-unlock").addEventListener("click",openWorkspace);$("cw-lock").addEventListener("click",lock);$("cw-search").addEventListener("input",renderList);$("cw-refresh").addEventListener("click",loadList);window.addEventListener("clinical:open-client",event=>{const id=event.detail&&event.detail.clientId;if(id&&unlocked())openClient(id);});
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&unlocked())lock();});window.addEventListener("pagehide",lock);loadList();
    return true;
  }
  window.mountIntegratedClientResults=start;
  function boot(){
    const authenticated=()=>{
      try{
        const token=getCounselorToken();
        const reportPanel=document.getElementById("clinician-report-panel");
        return Boolean(token&&reportPanel&&!reportPanel.classList.contains("hidden"));
      }catch(_){return false;}
    };
    const ensureWorkspace=()=>{
      const workspace=document.getElementById("clinical-workspace");
      if(authenticated()){
        try {
          const mounted=start();
          const notice=document.getElementById("integrated-results-mount-status");
          if(!mounted && notice) notice.textContent="Ruang kerja Hasil Asesmen belum dapat dipasang. Periksa kembali koneksi aplikasi dan muat ulang menu ini.";
        } catch(error) {
          const notice=document.getElementById("integrated-results-mount-status");
          if(notice) notice.textContent="Ruang kerja Hasil Asesmen gagal dimuat: "+String(error&&error.message||"kesalahan tidak diketahui");
          console.error("Integrated results workspace mount failed:",error);
        }
      }else if(workspace){
        workspace.remove();
      }
    };
    // Observe the document root, not only the report panel's descendants:
    // authentication toggles the panel element itself, and dashboard recovery
    // can replace/move its children after login.
    const observer=new MutationObserver(ensureWorkspace);
    observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["class","style"]});
    window.addEventListener("dashboard:recovered",ensureWorkspace);
    window.addEventListener("dashboard:section-changed",event=>{
      if(event.detail&&event.detail.section==="documentation"&&authenticated()){
        ensureWorkspace();
        if(typeof window.refreshIntegratedClientResults==="function")window.refreshIntegratedClientResults();
      }
    });
    window.addEventListener("clinical:dashboard-authenticated",ensureWorkspace);
    ensureWorkspace();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();