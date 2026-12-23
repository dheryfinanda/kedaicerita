// lgbtq-affirmative-module.js
// Modul konseling afirmatif opsional. Bukan alat diagnosis atau penilaian risiko.
(function (global) {
  "use strict";
  var DEFAULT = {
    enabled:false, consentConfirmed:false, attractionOnset:"", firstIntimacyContext:"",
    comfortFactors:"", identityStigmaExperiences:"", identityCopingStrategies:"",
    hivStiExposureStatus:"belum_diisi", hivStiEmotionalResponse:"",
    treatmentAdherenceStatus:"tidak_relevan", treatmentBarriersAndSupport:"",
    healthStigmaExperiences:"", healthCopingStrategies:"",
    discussLater:[], clinicianAffirmativeNotes:"", updatedAt:null
  };
  var FIELDS = [
    ["attractionOnset","1. Perkembangan ketertarikan emosional/romantis/seksual","Kapan mulai disadari? Anda boleh melewati."],
    ["firstIntimacyContext","2. Pengalaman keintiman pertama (opsional)","Konteks relasi, kesepakatan, dan perasaan setelahnya; tidak perlu detail yang tidak nyaman."],
    ["comfortFactors","3. Faktor kenyamanan dan penerimaan diri","Lingkungan aman, dukungan, komunitas, atau hal yang membantu."],
    ["identityStigmaExperiences","4. Stigma/diskriminasi terkait identitas","Pengalaman penolakan atau diskriminasi, bila ingin diceritakan."],
    ["identityCopingStrategies","5. Strategi menghadapi stigma identitas","Strategi yang membantu atau terasa membebani."],
    ["hivStiEmotionalResponse","8. Perasaan terkait pemeriksaan/paparan HIV atau IMS","Perasaan atau dampak emosional yang ingin dibahas."],
    ["treatmentBarriersAndSupport","9. Kendala dan dukungan terapi/pengobatan","Efek samping, akses layanan, jadwal, privasi, atau dukungan."],
    ["healthStigmaExperiences","10. Stigma/diskriminasi terkait HIV/IMS","Pengalaman dari lingkungan, pasangan, keluarga, atau layanan."],
    ["healthCopingStrategies","11. Strategi menghadapi stigma kesehatan","Cara mengelola emosi, dukungan, dan perlindungan privasi."]
  ];
  function el(id){return document.getElementById(id);}
  function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function fieldHtml(f){
    return '<div class="space-y-1.5"><label for="lgbtq-'+f[0]+'" class="block text-xs font-semibold text-slate-700">'+esc(f[1])+'</label>'+
      '<textarea id="lgbtq-'+f[0]+'" rows="2" maxlength="3000" class="glass-input w-full p-2.5 rounded-xl text-xs" placeholder="'+esc(f[2])+'"></textarea>'+
      '<label class="inline-flex items-center gap-2 text-[11px] text-slate-600"><input type="checkbox" data-lgbtq-discuss="'+f[0]+'" class="w-3.5 h-3.5"> Lebih nyaman dibahas langsung saat sesi</label></div>';
  }
  function renderClientAffirmativePanelHtml(){
    return '<section id="lgbtq-affirmative-section" class="glass-panel rounded-2xl p-5 space-y-4 border border-indigo-100">'+
      '<div class="flex items-start justify-between gap-3"><div><span class="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">Ruang khusus • Opsional • Rahasia</span>'+
      '<h3 class="text-base font-bold text-slate-900">Konseling Afirmatif LGBTQ+ &amp; Dukungan Kesehatan Seksual</h3>'+
      '<p class="mt-1 text-xs text-slate-600">Anda bebas mengisi sebagian, melewati pertanyaan, atau memilih membahasnya langsung. Tidak ada jawaban yang diwajibkan. Untuk menarik persetujuan dan menghapus isian tersimpan, nonaktifkan ruang ini lalu simpan.</p></div>'+
      '<label class="inline-flex shrink-0 items-center gap-2 text-xs font-semibold"><input id="lgbtq-module-toggle" type="checkbox" class="w-4 h-4"> Aktifkan</label></div>'+
      '<div id="lgbtq-module-body" class="hidden space-y-4"><div class="rounded-xl bg-indigo-50 p-3 text-xs text-slate-700">'+
      '<label class="flex items-start gap-2"><input id="lgbtq-consent-check" type="checkbox" class="mt-0.5 w-4 h-4"><span>Saya menyetujui secara terpisah bahwa informasi opsional ini digunakan untuk mendukung konseling dan dapat ditinjau konselor yang berwenang. Saya dapat tidak mengisi atau meminta pembahasan langsung.</span></label></div>'+
      '<div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian A — Identitas, relasi, kenyamanan &amp; stigma</h4>'+FIELDS.slice(0,5).map(fieldHtml).join("")+'</div>'+
      '<div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian B — HIV/IMS, emosi, terapi &amp; stigma kesehatan</h4>'+
      '<div><label for="lgbtq-hivStiExposureStatus" class="block text-xs font-semibold mb-1">6. Status/riwayat pemeriksaan HIV &amp; IMS (opsional)</label><select id="lgbtq-hivStiExposureStatus" class="glass-input w-full p-2.5 rounded-xl text-xs"><option value="belum_diisi">Lewati / belum diisi</option><option value="negatif">Hasil tes terakhir non-reaktif/negatif</option><option value="reaktif_hiv">HIV terdiagnosis</option><option value="riwayat_ims">Pernah/sedang mengalami IMS</option><option value="reaktif_hiv_dan_ims">HIV terdiagnosis dan riwayat/kondisi IMS</option><option value="proses_tes">Merencanakan/menunggu tes</option><option value="bahas_di_sesi">Lebih nyaman dibahas langsung saat sesi</option></select></div>'+
      '<div><label for="lgbtq-treatmentAdherenceStatus" class="block text-xs font-semibold mb-1">7. Status terapi/pengobatan (opsional)</label><select id="lgbtq-treatmentAdherenceStatus" class="glass-input w-full p-2.5 rounded-xl text-xs"><option value="tidak_relevan">Tidak sedang menjalani terapi khusus</option><option value="patuh_rutin">Menjalani terapi rutin</option><option value="kadang_terlewat">Kadang terlewat/terkendala</option><option value="berhenti_sementara">Pernah berhenti sementara</option><option value="belum_mulai">Belum memulai terapi</option><option value="bahas_di_sesi">Lebih nyaman dibahas langsung saat sesi</option></select></div>'+
      FIELDS.slice(5).map(fieldHtml).join("")+'</div>'+
      '<div class="flex flex-wrap items-center justify-between gap-2"><button id="btn-save-lgbtq-module" type="button" class="rounded-xl px-4 py-2 text-xs font-semibold text-white bg-indigo-600">Simpan pilihan saya</button><span id="lgbtq-save-status" class="text-xs" role="status" aria-live="polite"></span></div></div></section>';
  }
  function readLgbtqDataFromUI(){
    var d=Object.assign({},DEFAULT);
    d.enabled=!!(el("lgbtq-module-toggle")&&el("lgbtq-module-toggle").checked);
    d.consentConfirmed=!!(el("lgbtq-consent-check")&&el("lgbtq-consent-check").checked);
    FIELDS.forEach(function(f){var n=el("lgbtq-"+f[0]);d[f[0]]=n?n.value.trim():"";});
    ["hivStiExposureStatus","treatmentAdherenceStatus"].forEach(function(k){var n=el("lgbtq-"+k);if(n)d[k]=n.value;});
    d.discussLater=Array.from(document.querySelectorAll("[data-lgbtq-discuss]:checked")).map(function(n){return n.getAttribute("data-lgbtq-discuss");});
    d.clinicianAffirmativeNotes=el("clinician-lgbtq-notes")?el("clinician-lgbtq-notes").value.trim():"";
    d.updatedAt=new Date().toISOString(); return d;
  }
  function applyLgbtqDataToUI(data){
    var d=Object.assign({},DEFAULT,data||{});
    if(el("lgbtq-module-toggle"))el("lgbtq-module-toggle").checked=!!d.enabled;
    if(el("lgbtq-module-body"))el("lgbtq-module-body").classList.toggle("hidden",!d.enabled);
    if(el("lgbtq-consent-check"))el("lgbtq-consent-check").checked=!!d.consentConfirmed;
    FIELDS.forEach(function(f){var n=el("lgbtq-"+f[0]);if(n)n.value=d[f[0]]||"";});
    ["hivStiExposureStatus","treatmentAdherenceStatus"].forEach(function(k){var n=el("lgbtq-"+k);if(n)n.value=d[k]||DEFAULT[k];});
    document.querySelectorAll("[data-lgbtq-discuss]").forEach(function(n){n.checked=(d.discussLater||[]).indexOf(n.getAttribute("data-lgbtq-discuss"))!==-1;});
    if(el("clinician-lgbtq-notes"))el("clinician-lgbtq-notes").value=d.clinicianAffirmativeNotes||"";
    return d;
  }
  function statusLabel(v){var m={belum_diisi:"Belum diisi/dilewati",negatif:"Hasil tes terakhir non-reaktif/negatif",reaktif_hiv:"HIV terdiagnosis",riwayat_ims:"Riwayat/kondisi IMS",reaktif_hiv_dan_ims:"HIV terdiagnosis dan riwayat/kondisi IMS",proses_tes:"Merencanakan/menunggu tes",bahas_di_sesi:"Dibahas langsung saat sesi",tidak_relevan:"Tidak sedang menjalani terapi khusus",patuh_rutin:"Menjalani terapi rutin",kadang_terlewat:"Kadang terlewat/terkendala",berhenti_sementara:"Pernah berhenti sementara",belum_mulai:"Belum memulai terapi"};return m[v]||"Tidak diisi";}
  function renderClinicianLgbtqSummaryHtml(data){
    var d=Object.assign({},DEFAULT,data||{});
    if(!d.enabled)return '<div class="rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-500">Ruang konseling afirmatif tidak diaktifkan atau tidak ada data yang disetujui klien.</div>';
    var rows=FIELDS.map(function(f){var v=(d.discussLater||[]).indexOf(f[0])!==-1?"Lebih nyaman dibahas saat sesi":(d[f[0]]||"Tidak diisi/dilewati");return '<p><strong>'+esc(f[1])+':</strong> '+esc(v)+'</p>';}).join("");
    return '<div class="glass-card rounded-xl p-4 space-y-2 text-xs text-slate-700"><p class="font-bold text-slate-900">Ringkasan konseling afirmatif (data laporan diri)</p>'+
      '<p><strong>6. Status/riwayat HIV &amp; IMS:</strong> '+esc(statusLabel(d.hivStiExposureStatus))+'</p>'+
      '<p><strong>7. Status terapi:</strong> '+esc(statusLabel(d.treatmentAdherenceStatus))+'</p>'+rows+
      '<p class="border-t pt-2 text-[11px] text-slate-500">Informasi ini bukan diagnosis atau penilaian risiko. Verifikasi melalui wawancara dan layanan medis bila relevan serta disetujui klien.</p>'+
      '<label for="clinician-lgbtq-notes" class="block font-semibold pt-2">Catatan konselor afirmatif</label><textarea id="clinician-lgbtq-notes" rows="2" maxlength="3000" class="glass-input w-full p-2.5 rounded-xl text-xs">'+esc(d.clinicianAffirmativeNotes)+'</textarea>'+
      '<button id="btn-save-clinician-lgbtq-notes" type="button" class="rounded-lg bg-slate-800 text-white px-3 py-2 text-xs">Simpan catatan konselor</button><span id="clinician-lgbtq-save-status" class="ml-2 text-xs" role="status"></span></div>';
  }
  function buildLgbtqApaSummaryText(data){
    var d=Object.assign({},DEFAULT,data||{});if(!d.enabled||!d.consentConfirmed)return "";
    var lines=["RINGKASAN KONSELING AFIRMATIF LGBTQ+ & DUKUNGAN HIV/IMS (INFORMASI LAPORAN DIRI)"];
    FIELDS.forEach(function(f){var v=(d.discussLater||[]).indexOf(f[0])!==-1?"Dibahas langsung saat sesi":(d[f[0]]||"Tidak diisi/dilewati");lines.push("- "+f[1]+": "+v);});
    lines.push("- Status/riwayat HIV & IMS: "+statusLabel(d.hivStiExposureStatus));
    lines.push("- Status terapi/pengobatan: "+statusLabel(d.treatmentAdherenceStatus));
    if(d.clinicianAffirmativeNotes)lines.push("- Catatan konselor: "+d.clinicianAffirmativeNotes);
    lines.push("Catatan: informasi bersifat opsional, bukan diagnosis; jangan menyimpulkan orientasi, status medis, atau risiko tanpa verifikasi.");
    return lines.join("\n");
  }
  function bindLgbtqModuleEvents(options){
    var o=options||{},t=el("lgbtq-module-toggle"),b=el("lgbtq-module-body"),s=el("btn-save-lgbtq-module");
    if(t&&b&&!t.dataset.bound){t.dataset.bound="1";t.addEventListener("change",function(){b.classList.toggle("hidden",!t.checked);});}
    if(s&&!s.dataset.bound){s.dataset.bound="1";s.addEventListener("click",async function(){
      var d=readLgbtqDataFromUI(),status=el("lgbtq-save-status");
      if(d.enabled&&!d.consentConfirmed){if(status)status.textContent="Persetujuan terpisah diperlukan sebelum menyimpan.";return;}
      try{if(typeof o.onSave==="function")await o.onSave(d);if(status)status.textContent=d.enabled?"Pilihan tersimpan. Anda dapat memperbarui atau menonaktifkannya.":"Ruang khusus dinonaktifkan.";}
      catch(e){if(status)status.textContent="Belum tersimpan. Periksa koneksi dan coba kembali.";}
    });}
  }
  global.LgbtqAffirmativeModule={DEFAULT_LGBTQ_DATA:DEFAULT,renderClientAffirmativePanelHtml:renderClientAffirmativePanelHtml,readLgbtqDataFromUI:readLgbtqDataFromUI,applyLgbtqDataToUI:applyLgbtqDataToUI,renderClinicianLgbtqSummaryHtml:renderClinicianLgbtqSummaryHtml,buildLgbtqApaSummaryText:buildLgbtqApaSummaryText,bindLgbtqModuleEvents:bindLgbtqModuleEvents};
})(window);
