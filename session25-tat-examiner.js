(() => {
  "use strict";
  const CODES=["1","2","3BM / 3GF","4","5","6BM / 6GF","7BM / 7GF","8BM / 8GF","9BM / 9GF","10","11","12M / 12F / 12BG","13MF / 13B / 13G","14","15","16","17BM / 17GF","18BM / 18GF","19","20"];
  const context=()=>window.getClientJournalingContext?window.getClientJournalingContext():{};
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const field=(parent,label,kind,value,max,placeholder)=>{
    const wrap=el("label","block text-xs font-semibold text-slate-700");
    wrap.appendChild(el("span","mb-1 block",label));
    const input=el(kind==="textarea"?"textarea":"input","mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900");
    if(kind==="textarea"){input.rows=3;input.maxLength=max;}else{input.type=kind;input.maxLength=max||undefined;}
    input.value=value==null?"":String(value);if(placeholder)input.placeholder=placeholder;
    wrap.appendChild(input);parent.appendChild(wrap);return input;
  };
  const api=async(clientId,method="GET",body)=>{
    const ctx=context();const response=await fetch("/api/session25/tat?clientId="+encodeURIComponent(clientId),{
      method,cache:"no-store",headers:{Authorization:"Bearer "+String(ctx.counselorToken||""),"Content-Type":"application/json"},
      ...(body?{body:JSON.stringify(body)}:{})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok||data.ok!==true)throw new Error(data.message||"Permintaan arsip TAT gagal.");
    return data;
  };
  let activeClient="",revision=0,slotFields=[];
  function mount(){
    const host=document.querySelector("#clinical-assessment-results-content");
    if(!host)return;
    let panel=document.getElementById("session25-tat-examiner-panel");
    if(!panel){panel=el("section","mt-4 rounded-2xl border border-violet-200 bg-white p-4 sm:p-5 space-y-4");panel.id="session25-tat-examiner-panel";
      const header=el("div","space-y-1");header.appendChild(el("p","text-xs font-bold uppercase tracking-wider text-violet-700","SESI 25 · PEMERIKSA"));
      header.appendChild(el("h3","text-base font-bold text-slate-900","Administrasi & Pencatatan TAT"));
      header.appendChild(el("p","text-xs leading-relaxed text-slate-600","Formulir ini hanya tersedia pada ruang pemeriksa. Tampilkan stimulus resmi secara terpisah sesuai kewenangan dan protokol. Catat respons verbatim serta observasi; aplikasi tidak menafsirkan isi cerita, trauma, atau alam bawah sadar."));
      panel.appendChild(header);
      const warning=el("p","rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900","Catatan kerja pemeriksa, bukan lembar stimulus atau alat interpretasi otomatis. Pilih varian kartu sesuai protokol pemeriksaan. Jangan menampilkan deskripsi stimulus kepada klien.");
      panel.appendChild(warning);
      const meta=el("div","grid grid-cols-1 gap-3 sm:grid-cols-2");
      const name=field(meta,"Nama pemeriksa","text","","160","Nama lengkap pemeriksa");name.dataset.meta="examinerName";
      const date=field(meta,"Tanggal administrasi","date",new Date().toISOString().slice(0,10),10);date.dataset.meta="sessionDate";
      panel.appendChild(meta);
      const notes=field(panel,"Catatan umum sesi pemeriksaan","textarea","",12000,"Konteks administrasi, kondisi sesi, jeda, alasan pemilihan rangkaian kartu, dan catatan faktual lainnya.");notes.dataset.meta="examinerNotes";
      const slotHost=el("div","space-y-3");slotHost.id="session25-tat-slots";panel.appendChild(slotHost);
      slotFields=[];
      CODES.forEach((code,index)=>{
        const details=el("details","rounded-xl border border-slate-200 bg-slate-50 p-3");details.open=index===0;
        const summary=el("summary","cursor-pointer text-sm font-semibold text-slate-900","Slot "+(index+1)+" · Kode "+code);details.appendChild(summary);
        const grid=el("div","mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2");
        const status=el("select","w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm");
        [["not-administered","Belum diadministrasikan"],["completed","Selesai dicatat"],["skipped","Dilewati sesuai keputusan pemeriksa"]].forEach(([v,l])=>{const o=el("option","",l);o.value=v;status.appendChild(o);});
        const statusWrap=el("label","block text-xs font-semibold text-slate-700");statusWrap.appendChild(el("span","mb-1 block","Status slot"));statusWrap.appendChild(status);grid.appendChild(statusWrap);
        const variant=field(grid,"Varian kartu (jika relevan)","text","",24,"Mis. 3BM, 3GF, 12BG");
        const reaction=field(grid,"Waktu reaksi (detik)","number","",8,"0");reaction.min="0";reaction.max="3600";reaction.step="0.1";
        details.appendChild(grid);
        const narrative=field(details,"Transkrip cerita verbatim","textarea","",6000,"Catat kata-kata klien sedekat mungkin dengan ucapan asli. Jangan mengganti dengan interpretasi.");
        const observations=field(details,"Observasi nonverbal / intonasi","textarea","",3000,"Perilaku yang benar-benar diamati; hindari inferensi.");
        const inquiry=field(details,"Pertanyaan inquiry netral dan respons","textarea","",3000,"Pertanyaan klarifikasi yang diajukan dan jawaban klien.");
        const needs=field(details,"Catatan Needs–Press–Afek (catatan pemeriksa)","textarea","",3000,"Catatan deskriptif untuk telaah pemeriksa terlatih; bukan skor otomatis.");
        slotHost.appendChild(details);
        slotFields.push({status,variant,reaction,narrative,observations,inquiry,needs});
      });
      const actions=el("div","flex flex-wrap items-center gap-2");
      const save=el("button","rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white","Simpan catatan TAT");save.type="button";save.id="session25-tat-save";
      const reload=el("button","rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800","Muat ulang");reload.type="button";reload.id="session25-tat-reload";
      actions.append(save,reload);panel.appendChild(actions);
      const feedback=el("p","text-xs text-slate-600","Pilih klien untuk memuat arsip TAT.");feedback.id="session25-tat-feedback";feedback.setAttribute("role","status");panel.appendChild(feedback);
      save.addEventListener("click",saveRecord);reload.addEventListener("click",()=>loadRecord(true));
      host.prepend(panel);
    }
    loadRecord(true);
    mountSsct(host);
  }

  const SSCT_AREAS=[
    ["Sikap terhadap Ibu",[14,29,44,59]],["Sikap terhadap Ayah",[1,16,31,46]],
    ["Sikap terhadap Unit Keluarga",[12,27,42,57]],["Sikap terhadap Wanita",[10,25,40,55]],
    ["Sikap terhadap Hubungan Heteroseksual",[11,26,41,56]],["Sikap terhadap Teman dan Kenalan",[8,23,38,53]],
    ["Sikap terhadap Atasan / Figur Otoritas",[6,21,36,51]],["Sikap terhadap Bawahan",[4,19,34,48]],
    ["Sikap terhadap Teman Sejawat / Rekan Kerja",[13,28,43,58]],["Ketakutan-ketakutan",[7,22,37,52]],
    ["Perasaan Bersalah",[15,30,45,60]],["Sikap terhadap Kemampuan Diri",[2,17,32,47]],
    ["Sikap terhadap Masa Lalu",[9,24,39,54]],["Sikap terhadap Masa Depan",[5,20,35,50]],
    ["Tujuan Hidup dan Cita-cita",[3,18,33,49]]
  ];
  let ssctRevision=0,ssctClient="";
  const ssctFields=[];
  const ssctApi=async(clientId,method="GET",body)=>{
    const ctx=context();const response=await fetch("/api/session25/ssct-review?clientId="+encodeURIComponent(clientId),{
      method,cache:"no-store",headers:{Authorization:"Bearer "+String(ctx.counselorToken||""),"Content-Type":"application/json"},
      ...(body?{body:JSON.stringify(body)}:{})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok||data.ok!==true)throw new Error(data.message||"Permintaan penilaian SSCT gagal.");
    return data;
  };
  function mountSsct(host){
    if(document.getElementById("session25-ssct-examiner-panel"))return;
    const panel=el("section","mt-4 rounded-2xl border border-sky-200 bg-white p-4 sm:p-5 space-y-4");
    panel.id="session25-ssct-examiner-panel";
    panel.appendChild(el("p","text-xs font-bold uppercase tracking-wider text-sky-700","SESI 25 · PEMERIKSA"));
    panel.appendChild(el("h3","text-base font-bold text-slate-900","Penilaian Pemeriksa SSCT — 60 Respons / 15 Daerah Sikap"));
    panel.appendChild(el("p","text-xs leading-relaxed text-slate-600","Pilih rating secara manual untuk setiap respons setelah membaca jawaban klien dan melakukan inquiry. Rating yang tersedia: 2 (sangat terganggu), 1 (cukup/agak terganggu), 0 (tidak terganggu), X (tidak dapat diidentifikasi/bukti tidak cukup). Aplikasi tidak menjumlahkan skor atau menghasilkan interpretasi otomatis."));
    const meta=el("div","grid grid-cols-1 gap-3 sm:grid-cols-2");
    const name=field(meta,"Nama pemeriksa","text","","160","Nama lengkap pemeriksa");name.dataset.ssctMeta="examinerName";
    const note=field(panel,"Catatan umum penilaian SSCT","textarea","",12000,"Dasar pertimbangan profesional, batasan data, dan tindak lanjut; tuliskan hanya hal yang benar-benar ditelaah.");note.dataset.ssctMeta="examinerNotes";
    panel.appendChild(meta);
    const list=el("div","space-y-3");list.id="session25-ssct-area-list";panel.appendChild(list);
    ssctFields.length=0;
    SSCT_AREAS.forEach(([area,items],areaIndex)=>{
      const section=el("details","rounded-xl border border-slate-200 bg-slate-50 p-3");section.open=areaIndex===0;
      section.appendChild(el("summary","cursor-pointer text-sm font-semibold text-slate-900",(areaIndex+1)+". "+area+" · Butir "+items.join(", ")));
      const rows=el("div","mt-3 space-y-2");
      const fields=[];
      items.forEach(itemNo=>{
        const row=el("div","grid grid-cols-1 items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_180px]");
        const responseNode=el("p","text-xs leading-relaxed text-slate-600","Memuat respons klien…");
        const responseWrap=el("div","min-w-0 space-y-1");responseWrap.appendChild(el("span","block text-[11px] font-semibold text-slate-500","Butir "+itemNo));responseWrap.appendChild(responseNode);row.appendChild(responseWrap);
        const select=el("select","w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm");
        [["","Belum dinilai"],["2","2 · Sangat terganggu"],["1","1 · Cukup / agak terganggu"],["0","0 · Tidak terganggu"],["X","X · Tidak cukup bukti"]].forEach(([v,l])=>{const o=el("option","",l);o.value=v;select.appendChild(o);});
        row.appendChild(select);rows.appendChild(row);fields.push({itemNo,select,responseNode});
      });
      const areaNote=field(rows,"Inquiry / catatan daerah sikap","textarea","",3000,"Catat inquiry dan konteks yang relevan, bukan inferensi otomatis.");
      section.appendChild(rows);list.appendChild(section);ssctFields.push({items:fields,areaNote});
    });
    const actions=el("div","flex flex-wrap items-center gap-2");
    const save=el("button","rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white","Simpan penilaian SSCT");save.type="button";save.id="session25-ssct-save";
    const reload=el("button","rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800","Muat ulang");reload.type="button";
    actions.append(save,reload);panel.appendChild(actions);
    const feedback=el("p","text-xs text-slate-600","Pilih klien untuk memuat penilaian SSCT.");feedback.id="session25-ssct-feedback";feedback.setAttribute("role","status");panel.appendChild(feedback);
    save.addEventListener("click",saveSsct);reload.addEventListener("click",()=>loadSsct(true));
    host.appendChild(panel);loadSsct(true);
  }
  function ssctStatus(message,error=false){const node=document.getElementById("session25-ssct-feedback");if(node){node.textContent=message;node.className="text-xs "+(error?"text-rose-700":"text-slate-600");}}
  async function loadSsct(force){
    const ctx=context(),clientId=String(ctx.clientId||"").trim();if(!clientId){ssctClient="";ssctStatus("Pilih ID klien untuk memuat penilaian SSCT.");return;}
    if(!ctx.counselorToken){ssctStatus("Autentikasi pemeriksa diperlukan.",true);return;}
    if(!force&&ssctClient===clientId&&ssctRevision>0)return;
    ssctClient=clientId;ssctStatus("Memuat penilaian SSCT…");
    try{
      const data=await ssctApi(clientId),record=data.record||{};ssctRevision=Number.isInteger(record.revision)?record.revision:0;
      let clientAnswers=[];
      try{const response=await fetch("/api/clients/"+encodeURIComponent(clientId),{headers:{Authorization:"Bearer "+String(ctx.counselorToken||"")},cache:"no-store"});const clientData=await response.json().catch(()=>({}));if(response.ok&&clientData.ok===true){const submission=clientData.record?.questionnaires?.sesi25;clientAnswers=submission?.answers?.["SSCT-SACKS-60-ID"]||[];}}catch(_){}
      const panel=document.getElementById("session25-ssct-examiner-panel");
      panel.querySelector('[data-ssct-meta="examinerName"]').value=record.examinerName||ctx.counselorName||"";
      panel.querySelector('[data-ssct-meta="examinerNotes"]').value=record.examinerNotes||"";
      ssctFields.forEach((area,i)=>{const saved=record.ratings||[];area.items.forEach(item=>{const value=saved.find(x=>x.itemNo===item.itemNo);item.select.value=value?value.rating:"";item.responseNode.textContent=typeof clientAnswers[item.itemNo-1]==="string"&&clientAnswers[item.itemNo-1].trim()?clientAnswers[item.itemNo-1]:"Respons klien belum tersedia.";});area.areaNote.value=Array.isArray(record.areaNotes)?record.areaNotes[i]||"":"";});
      ssctStatus(record.updatedAt?"Penilaian dimuat · revisi "+ssctRevision+" · "+new Date(record.updatedAt).toLocaleString("id-ID"):"Belum ada rating pemeriksa tersimpan untuk klien ini.");
    }catch(error){ssctStatus(error.message,true);}
  }
  async function saveSsct(){
    const ctx=context(),clientId=String(ctx.clientId||"").trim();if(!clientId||clientId!==ssctClient){ssctStatus("Pilih ulang klien dan muat penilaian sebelum menyimpan.",true);return;}
    const panel=document.getElementById("session25-ssct-examiner-panel"),button=panel.querySelector("#session25-ssct-save");
    const ratings=ssctFields.flatMap(area=>area.items.map(item=>({itemNo:item.itemNo,rating:item.select.value})));
    const body={expectedRevision:ssctRevision,examinerName:panel.querySelector('[data-ssct-meta="examinerName"]').value,examinerNotes:panel.querySelector('[data-ssct-meta="examinerNotes"]').value,ratings,areaNotes:ssctFields.map(area=>area.areaNote.value)};
    button.disabled=true;button.textContent="Menyimpan…";ssctStatus("Menyimpan rating pemeriksa…");
    try{const data=await ssctApi(clientId,"POST",body);ssctRevision=data.record.revision;ssctStatus("Rating SSCT berhasil disimpan · revisi "+ssctRevision+". Tidak ada skor total atau interpretasi otomatis.");}
    catch(error){ssctStatus(error.message,true);}
    finally{button.disabled=false;button.textContent="Simpan penilaian SSCT";}
  }

  function setStatus(message,error=false){const node=document.getElementById("session25-tat-feedback");if(node){node.textContent=message;node.className="text-xs "+(error?"text-rose-700":"text-slate-600");}}
  async function loadRecord(force){
    const ctx=context(),clientId=String(ctx.clientId||"").trim();
    if(!clientId){activeClient="";setStatus("Pilih ID klien yang valid untuk memuat atau menyimpan catatan TAT.");return;}
    if(!ctx.counselorToken){setStatus("Autentikasi pemeriksa diperlukan.",true);return;}
    if(!force&&activeClient===clientId&&revision>0)return;
    activeClient=clientId;setStatus("Memuat arsip TAT untuk "+clientId+"…");
    try{
      const data=await api(clientId);const record=data.record||{};revision=Number.isInteger(record.revision)?record.revision:0;
      const panel=document.getElementById("session25-tat-examiner-panel");
      panel.querySelector('[data-meta="examinerName"]').value=record.examinerName||ctx.counselorName||"";
      panel.querySelector('[data-meta="sessionDate"]').value=record.sessionDate||new Date().toISOString().slice(0,10);
      panel.querySelector('[data-meta="examinerNotes"]').value=record.examinerNotes||"";
      const slots=Array.isArray(record.slots)?record.slots:[];
      slotFields.forEach((f,i)=>{const s=slots[i]||{};f.status.value=s.status||"not-administered";f.variant.value=s.variant||"";f.reaction.value=s.reactionTimeSeconds==null?"":String(s.reactionTimeSeconds);f.narrative.value=s.narrative||"";f.observations.value=s.observations||"";f.inquiry.value=s.inquiryNotes||"";f.needs.value=s.needsPressAffectNotes||"";});
      setStatus(record.updatedAt?"Arsip dimuat · revisi "+revision+" · terakhir disimpan "+new Date(record.updatedAt).toLocaleString("id-ID"):"Belum ada arsip TAT untuk klien ini. Formulir siap digunakan.");
    }catch(error){setStatus(error.message,true);}
  }
  async function saveRecord(){
    const ctx=context(),clientId=String(ctx.clientId||"").trim();if(!clientId||clientId!==activeClient){setStatus("Pilih ulang klien dan muat arsip sebelum menyimpan.",true);return;}
    const panel=document.getElementById("session25-tat-examiner-panel"),button=panel.querySelector("#session25-tat-save");
    const body={expectedRevision:revision,examinerName:panel.querySelector('[data-meta="examinerName"]').value,sessionDate:panel.querySelector('[data-meta="sessionDate"]').value,examinerNotes:panel.querySelector('[data-meta="examinerNotes"]').value,slots:slotFields.map((f,i)=>({cardCode:CODES[i],variant:f.variant.value,status:f.status.value,reactionTimeSeconds:f.reaction.value,narrative:f.narrative.value,observations:f.observations.value,inquiryNotes:f.inquiry.value,needsPressAffectNotes:f.needs.value}))};
    button.disabled=true;button.textContent="Menyimpan…";setStatus("Menyimpan catatan pemeriksa…");
    try{const data=await api(clientId,"POST",body);revision=data.record.revision;setStatus("Catatan TAT berhasil disimpan · revisi "+revision+". Tidak ada skor atau interpretasi otomatis.");}
    catch(error){setStatus(error.message,true);}
    finally{button.disabled=false;button.textContent="Simpan catatan TAT";}
  }
  document.addEventListener("clinical:client-selected",()=>{activeClient="";revision=0;ssctClient="";ssctRevision=0;window.setTimeout(()=>{loadRecord(true);loadSsct(true);},120);});
  window.addEventListener("clinical:client-changed",()=>{activeClient="";revision=0;ssctClient="";ssctRevision=0;window.setTimeout(()=>{loadRecord(true);loadSsct(true);},120);});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>window.setTimeout(mount,200),{once:true});else window.setTimeout(mount,200);
  document.addEventListener("click",event=>{if(event.target.closest('[data-results-tab="psychological"]'))window.setTimeout(mount,180);});
  window.addEventListener("clinical:assessment-results-rendered",()=>window.setTimeout(mount,0));
})();