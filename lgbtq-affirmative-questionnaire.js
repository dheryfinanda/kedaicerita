// lgbtq-affirmative-questionnaire.js
// Modul konseling afirmatif; bukan instrumen psikometrik tervalidasi atau alat diagnosis.
// Skor Likert hanya ringkasan deskriptif item yang dijawab; tidak ada cut-off klinis.
(function (global) {
  "use strict";
  var IDENTITY_ITEMS = [
    "Mengalami penolakan, komentar merendahkan, atau perlakuan tidak adil dari keluarga/kerabat terkait orientasi seksual atau identitas gender.",
    "Mengalami diskriminasi, perundungan, atau pengucilan di pendidikan, tempat kerja, ruang publik, atau media sosial.",
    "Merasa perlu menyembunyikan identitas atau sangat waspada untuk menghindari bahaya/penghakiman.",
    "Merasa tidak nyaman, bersalah, atau tertekan terhadap diri sendiri akibat pesan negatif lingkungan (stigma terinternalisasi)."
  ];
  var HEALTH_ITEMS = [
    "Cemas dihakimi atau khawatir privasi kesehatan terbongkar saat mengakses layanan atau mengambil obat.",
    "Mengalami stigma, penolakan, atau perlakuan berbeda terkait HIV/IMS dari pasangan, keluarga, atau lingkungan.",
    "Merasa terbebani secara emosional atau lelah menjaga rutinitas terapi/pengobatan atau kontrol medis."
  ];
  var LIKERT = [{value:0,label:"Tidak Pernah"},{value:1,label:"Jarang"},{value:2,label:"Sering"},{value:3,label:"Sangat Sering"}];
  var DEFAULT = {
    enabled:false, consentConfirmed:false, identityConsent:false, healthConsent:false, consentVersion:"lgbtq-affirmative-layered-2026-12-v2", clientConsent:null,
    attractionOnset:"", firstIntimacyContext:"", comfortFactors:"",
    identityStigmaScores:[null,null,null,null], identityStigmaExperiences:"",
    identityCopingStrategies:"", hivStiExposureStatus:"belum_diisi",
    hivStiEmotionalResponse:"", treatmentAdherenceStatus:"tidak_relevan",
    treatmentBarriersAndSupport:"", healthStigmaScores:[null,null,null],
    healthStigmaExperiences:"", healthCopingStrategies:"",
    identityStigmaDiscussLater:[], healthStigmaDiscussLater:[],
    discussLater:[], clinicianAffirmativeNotes:"", updatedAt:null
  };
  var clientConsentRecord = null;
  var TEXT_FIELDS = [
    ["attractionOnset","1. Awal menyadari ketertarikan","Pada usia/fase kehidupan kapan Anda mulai menyadari ketertarikan emosional, romantis, atau seksual? Bagaimana perasaan Anda?"],
    ["firstIntimacyContext","2. Pengalaman hubungan intim pertama","Konteks relasi, kesepakatan bersama, dan kenyamanan Anda."],
    ["comfortFactors","3. Kenyamanan dan penerimaan diri","Lingkungan, relasi, dukungan, atau nilai pribadi yang membuat Anda merasa aman dan nyaman."],
    ["identityStigmaExperiences","4. Pengalaman stigma identitas","Penolakan atau diskriminasi eksternal/internal yang paling berdampak, bila ingin diceritakan."],
    ["identityCopingStrategies","5. Strategi koping identitas","Apa yang membantu Anda menghadapi stigma? Apa yang terasa melelahkan?"],
    ["hivStiEmotionalResponse","10. Perasaan dan dampak psikologis HIV/IMS","Perasaan terkait pemeriksaan, paparan, hasil, atau kondisi kesehatan seksual."],
    ["treatmentBarriersAndSupport","12. Kendala dan dukungan terapi","Hambatan praktis/psikologis dan dukungan yang membantu keberlanjutan terapi/pengobatan."],
    ["healthStigmaExperiences","15. Pengalaman stigma kesehatan","Stigma atau perlakuan berbeda terkait HIV/IMS, bila ingin diceritakan."],
    ["healthCopingStrategies","16. Koping stigma kesehatan","Cara menghadapi stigma, menjaga privasi, dan mengakses dukungan/layanan."]
  ];
  function el(id){return document.getElementById(id);}
  function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function defaults(data){var d=Object.assign({},DEFAULT,data||{});if(data&&data.consentConfirmed===true&&data.identityConsent===undefined)d.identityConsent=true;if(data&&data.consentConfirmed===true&&data.healthConsent===undefined)d.healthConsent=true;d.identityStigmaScores=Array.isArray(d.identityStigmaScores)?d.identityStigmaScores.slice(0,4):DEFAULT.identityStigmaScores.slice();d.healthStigmaScores=Array.isArray(d.healthStigmaScores)?d.healthStigmaScores.slice(0,3):DEFAULT.healthStigmaScores.slice();["identityStigmaDiscussLater","healthStigmaDiscussLater","discussLater"].forEach(function(k){d[k]=Array.isArray(d[k])?d[k]:[];});return d;}
  function fieldHtml(f){return '<div class="space-y-1.5"><label for="lgbtq-'+f[0]+'" class="block text-xs font-semibold text-slate-700">'+esc(f[1])+' <strong class="text-red-600">*</strong></label><p class="text-[11px] text-slate-600">'+esc(f[2])+'</p><textarea id="lgbtq-'+f[0]+'" rows="2" maxlength="3000" class="glass-input w-full p-3 rounded-xl text-sm" required></textarea></div>';}
  function likertHtml(prefix,items){
    return items.map(function(q,i){var choices=LIKERT.map(function(o){return '<label class="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm shadow-sm hover:border-indigo-200"><input type="radio" name="'+prefix+'-'+i+'" value="'+o.value+'" required class="accent-indigo-600"> '+o.label+'</label>';}).join("");
      return '<fieldset class="glass-card rounded-xl p-4 space-y-3"><legend class="px-1 text-xs font-bold text-slate-800">'+(i+1)+'. '+esc(q)+' <strong class="text-red-600">*</strong></legend><div class="flex flex-col gap-2">'+choices+'</div></fieldset>';
    }).join("");
  }
  function renderClientAffirmativePanelHtml(){
    return '<section id="lgbtq-affirmative-section" class="glass-panel rounded-2xl p-5 space-y-4 border border-indigo-100"><div><h3 class="text-base font-bold text-slate-900">LGBTQ+ dan HIV Awareness</h3><p class="mt-1 text-xs text-slate-600">Orientasi seksual dan identitas gender bukan gangguan jiwa. Setiap pertanyaan bertanda * wajib dijawab.</p></div><div id="lgbtq-module-body" class="space-y-4"><div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian A — Perkembangan ketertarikan, keintiman & penerimaan diri</h4>'+TEXT_FIELDS.slice(0,3).map(fieldHtml).join("")+'</div><div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian B — Stres minoritas, stigma & diskriminasi identitas</h4><p class="text-[11px] text-slate-600">Dalam 6 bulan terakhir atau sepanjang pengalaman hidup yang masih membekas, seberapa sering hal berikut terjadi? Pilih satu jawaban untuk setiap pernyataan. Seluruh butir wajib dijawab.</p>'+likertHtml("lgbtq-id-stigma",IDENTITY_ITEMS)+TEXT_FIELDS.slice(3,5).map(fieldHtml).join("")+'</div><div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian C — Riwayat pemeriksaan HIV/IMS, emosi & terapi</h4><div><label for="lgbtq-hivStiExposureStatus" class="block text-xs font-semibold mb-1">Status/riwayat pemeriksaan atau paparan HIV/IMS <strong class="text-red-600">*</strong></label><select id="lgbtq-hivStiExposureStatus" required class="glass-input w-full p-2.5 rounded-xl text-xs"><option value="">Pilih jawaban</option><option value="negatif">Hasil tes terakhir non-reaktif/negatif</option><option value="reaktif_hiv">HIV terdiagnosis (laporan diri)</option><option value="riwayat_ims">Pernah/sedang mengalami IMS</option><option value="reaktif_hiv_dan_ims">HIV terdiagnosis dan riwayat/kondisi IMS</option><option value="proses_tes">Merencanakan/menunggu pemeriksaan</option></select></div><div><label for="lgbtq-treatmentAdherenceStatus" class="block text-xs font-semibold mb-1">Status terapi/pengobatan <strong class="text-red-600">*</strong></label><select id="lgbtq-treatmentAdherenceStatus" required class="glass-input w-full p-2.5 rounded-xl text-xs"><option value="">Pilih jawaban</option><option value="tidak_relevan">Tidak sedang menjalani terapi khusus</option><option value="patuh_rutin">Menjalani terapi rutin sesuai anjuran medis</option><option value="kadang_terlewat">Kadang terlewat/terkendala</option><option value="berhenti_sementara">Pernah berhenti sementara</option><option value="belum_mulai">Belum memulai terapi</option></select></div>'+TEXT_FIELDS.slice(5,7).map(fieldHtml).join("")+'</div><div class="glass-card rounded-xl p-4 space-y-3"><h4 class="text-xs font-bold uppercase">Bagian D — Beban terapi & stigma HIV/IMS</h4><p class="text-[11px] text-slate-600">Jika relevan, seberapa sering hal berikut terjadi? Pilih satu jawaban untuk setiap pernyataan. Seluruh butir wajib dijawab.</p>'+likertHtml("lgbtq-health-stigma",HEALTH_ITEMS)+TEXT_FIELDS.slice(7).map(fieldHtml).join("")+'</div><div class="flex flex-wrap items-center justify-between gap-2"><button id="btn-save-lgbtq-module" type="button" class="rounded-xl px-4 py-2 text-xs font-semibold text-white bg-indigo-600">Simpan jawaban</button><span id="lgbtq-save-status" class="text-xs" role="status" aria-live="polite"></span></div></div></section>';
  }
  function readScores(prefix,count){var a=[];for(var i=0;i<count;i++){var n=document.querySelector('input[name="'+prefix+'-'+i+'"]:checked');a.push(n?Number(n.value):null);}return a;}
  function readLgbtqDataFromUI(){
    var d=defaults();d.clientConsent=clientConsentRecord||d.clientConsent;d.enabled=true;d.consentConfirmed=!!(d.clientConsent&&d.clientConsent.accepted===true);d.identityConsent=true;d.healthConsent=true;
    TEXT_FIELDS.forEach(function(f){var n=el("lgbtq-"+f[0]);if(n)d[f[0]]=n.value.trim();});
    d.identityStigmaScores=readScores("lgbtq-id-stigma",IDENTITY_ITEMS.length);d.healthStigmaScores=readScores("lgbtq-health-stigma",HEALTH_ITEMS.length);
    ["hivStiExposureStatus","treatmentAdherenceStatus"].forEach(function(k){var n=el("lgbtq-"+k);if(n)d[k]=n.value;});
    d.identityStigmaDiscussLater=[];d.healthStigmaDiscussLater=[];d.discussLater=[];
    if(!d.identityConsent){["attractionOnset","firstIntimacyContext","comfortFactors","identityStigmaExperiences","identityCopingStrategies"].forEach(function(k){d[k]="";});d.identityStigmaScores=[null,null,null,null];d.identityStigmaDiscussLater=[];}
    if(!d.healthConsent){["hivStiEmotionalResponse","treatmentBarriersAndSupport","healthStigmaExperiences","healthCopingStrategies"].forEach(function(k){d[k]="";});d.hivStiExposureStatus="belum_diisi";d.treatmentAdherenceStatus="tidak_relevan";d.healthStigmaScores=[null,null,null];d.healthStigmaDiscussLater=[];}
    d.clinicianAffirmativeNotes=el("clinician-lgbtq-notes")?el("clinician-lgbtq-notes").value.trim():"";d.updatedAt=new Date().toISOString();return d;
  }
  function applyScores(prefix,values){(values||[]).forEach(function(v,i){if(v===null||v===undefined)return;var n=document.querySelector('input[name="'+prefix+'-'+i+'"][value="'+v+'"]');if(n)n.checked=true;});}
  function applyLgbtqDataToUI(raw){
    var d=defaults(raw);d.enabled=true;
    TEXT_FIELDS.forEach(function(f){var n=el("lgbtq-"+f[0]);if(n)n.value=d[f[0]]||"";});["hivStiExposureStatus","treatmentAdherenceStatus"].forEach(function(k){var n=el("lgbtq-"+k);if(n)n.value=d[k]||DEFAULT[k];});
    applyScores("lgbtq-id-stigma",d.identityStigmaScores);applyScores("lgbtq-health-stigma",d.healthStigmaScores);

    if(el("clinician-lgbtq-notes"))el("clinician-lgbtq-notes").value=d.clinicianAffirmativeNotes||"";return d;
  }
  function scoreAffirmativeQuestionnaire(raw){
    var d=defaults(raw);function score(a,skip){var valid=a.filter(function(v,i){return Number.isInteger(v)&&v>=0&&v<=3&&(skip||[]).indexOf(i)===-1;});return {score:valid.reduce(function(x,y){return x+y;},0),answered:valid.length,max:a.length*3,possibleMax:a.length*3};}
    return {method:"descriptive_unvalidated",identityStigma:score(d.identityStigmaScores,[]),healthStigma:score(d.healthStigmaScores,[]),adherenceNeedsDiscussion:["kadang_terlewat","berhenti_sementara","belum_mulai"].indexOf(d.treatmentAdherenceStatus)!==-1};
  }
  function statusLabel(v){var m={belum_diisi:"Tidak diisi/dilewati",negatif:"Hasil tes terakhir non-reaktif/negatif (laporan diri)",reaktif_hiv:"HIV terdiagnosis (laporan diri)",riwayat_ims:"Riwayat/kondisi IMS (laporan diri)",reaktif_hiv_dan_ims:"HIV terdiagnosis dan riwayat/kondisi IMS (laporan diri)",proses_tes:"Merencanakan/menunggu pemeriksaan",bahas_di_sesi:"Dibahas langsung saat sesi",tidak_relevan:"Tidak sedang menjalani terapi khusus",patuh_rutin:"Menjalani terapi rutin sesuai anjuran medis (laporan diri)",kadang_terlewat:"Kadang terlewat/terkendala (laporan diri)",berhenti_sementara:"Pernah berhenti sementara (laporan diri)",belum_mulai:"Belum memulai terapi (laporan diri)"};return m[v]||"Tidak diisi/dilewati";}
  function renderClinicianLgbtqSummaryHtml(raw){
    var d=defaults(raw);if(!d.enabled)return '<div class="rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-500">Ruang konseling afirmatif tidak diaktifkan atau tidak ada data yang disetujui klien.</div>';
    var sc=scoreAffirmativeQuestionnaire(d);
    var consent=d.clientConsent&&typeof d.clientConsent==="object"?d.clientConsent:null;
    var consentAccepted=!!(consent&&consent.accepted===true);
    var signatureAvailable=!!(consentAccepted&&consent.signatureMethod==="touchscreen-or-pointer"&&typeof consent.signatureDataUrl==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(consent.signatureDataUrl));
    var consentHtml=signatureAvailable?'<div class="rounded-lg border border-emerald-200 bg-emerald-50 p-3"><p class="font-bold text-emerald-900">Persetujuan dan bukti tanda tangan klien tercatat</p><p class="mt-1">Nama: '+esc(consent.clientName||"Klien")+'</p><p>Waktu: '+esc(consent.acceptedAt||"-")+'</p><img alt="Bukti tanda tangan elektronik klien" class="mt-2 max-h-24 rounded border border-emerald-200 bg-white p-2" src="'+esc(consent.signatureDataUrl)+'"></div>':consentAccepted?'<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 font-semibold text-amber-900">Persetujuan klien tercatat, tetapi bukti tanda tangan elektronik tidak tersedia pada ringkasan ini. Verifikasi catatan sumber sebelum menyatakan bukti persetujuan lengkap.</div>':'<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 font-semibold text-amber-900">Catatan persetujuan khusus LGBTQ+ dan HIV Awareness belum ditemukan pada data yang dimuat. Status persetujuan belum dapat dipastikan dari ringkasan ini; periksa riwayat persetujuan sebelum melanjutkan interpretasi.</div>';
    function rows(title,items,scores,skip){return '<p class="font-semibold mt-2">'+title+'</p>'+items.map(function(q,i){var v=(skip||[]).indexOf(i)!==-1?"Dibahas saat sesi/dilewati":scores[i]===null||scores[i]===undefined?"Tidak diisi":scores[i]+" — "+LIKERT[scores[i]].label;return '<p>'+(i+1)+'. '+esc(q)+' <strong>'+esc(v)+'</strong></p>';}).join("");}
    var narrative=TEXT_FIELDS.map(function(f){var v=(d.discussLater||[]).indexOf(f[0])!==-1?"Dibahas langsung saat sesi":d[f[0]]||"Tidak diisi/dilewati";return '<p><strong>'+esc(f[1])+':</strong> '+esc(v)+'</p>';}).join("");
    return '<div class="glass-card rounded-xl p-4 space-y-2 text-xs text-slate-700"><p class="font-bold text-slate-900">Ringkasan konseling afirmatif — data laporan diri</p>'+consentHtml+'<p><strong>Stres minoritas/stigma identitas:</strong> '+sc.identityStigma.score+' dari '+sc.identityStigma.max+' (butir terjawab '+sc.identityStigma.answered+'/'+IDENTITY_ITEMS.length+')</p><p><strong>Beban stigma/terapi HIV-IMS:</strong> '+sc.healthStigma.score+' dari '+sc.healthStigma.max+' (butir terjawab '+sc.healthStigma.answered+'/'+HEALTH_ITEMS.length+')</p><p class="text-[11px] text-slate-500">Skor adalah jumlah deskriptif item terjawab; bukan skala tervalidasi, tidak memiliki cut-off klinis, dan tidak mengukur orientasi/identitas atau diagnosis.</p>'+rows("Stigma identitas",IDENTITY_ITEMS,d.identityStigmaScores,d.identityStigmaDiscussLater)+narrative+'<p><strong>Status/riwayat HIV &amp; IMS:</strong> '+esc(statusLabel(d.hivStiExposureStatus))+'</p><p><strong>Status terapi:</strong> '+esc(statusLabel(d.treatmentAdherenceStatus))+'</p>'+rows("Stigma/beban kesehatan",HEALTH_ITEMS,d.healthStigmaScores,d.healthStigmaDiscussLater)+'<p><strong>Catatan klinis:</strong> '+esc(d.clinicianAffirmativeNotes||"Belum ada catatan konselor.")+'</p><label for="clinician-lgbtq-notes" class="block font-semibold pt-2">Catatan konselor afirmatif</label><textarea id="clinician-lgbtq-notes" rows="2" maxlength="3000" class="glass-input w-full p-2.5 rounded-xl text-xs">'+esc(d.clinicianAffirmativeNotes)+'</textarea><button id="btn-save-clinician-lgbtq-notes" type="button" class="rounded-lg bg-slate-800 text-white px-3 py-2 text-xs">Simpan catatan konselor</button><span id="clinician-lgbtq-save-status" class="ml-2 text-xs" role="status"></span></div>';
  }
  function buildLgbtqApaSummaryText(raw){
    var d=defaults(raw);if(!d.enabled||!d.consentConfirmed)return "";var sc=scoreAffirmativeQuestionnaire(d);
    var lines=["RINGKASAN KONSELING AFIRMATIF LGBTQ+ & DUKUNGAN HIV/IMS (DATA LAPORAN DIRI)","Catatan etis: orientasi seksual dan identitas gender bukan gangguan jiwa. Perkembangan identitas/relasi dibedakan dari dampak stres minoritas akibat stigma/diskriminasi. Skor Likert bersifat deskriptif, bukan instrumen tervalidasi atau cut-off klinis. APA/PDKJI tidak menyediakan skoring universal untuk butir eksploratif modul ini."];
    TEXT_FIELDS.forEach(function(f){var v=(d.discussLater||[]).indexOf(f[0])!==-1?"Dibahas langsung saat sesi":d[f[0]]||"Tidak diisi/dilewati";lines.push("- "+f[1]+": "+v);});
    lines.push("- Skor deskriptif stigma identitas: "+sc.identityStigma.score+"/"+sc.identityStigma.max+"; terjawab "+sc.identityStigma.answered+"/"+IDENTITY_ITEMS.length+".");
    lines.push("- Skor deskriptif beban stigma/terapi HIV-IMS: "+sc.healthStigma.score+"/"+sc.healthStigma.max+"; terjawab "+sc.healthStigma.answered+"/"+HEALTH_ITEMS.length+".");
    d.identityStigmaScores.forEach(function(v,i){lines.push("- Identitas "+(i+1)+": "+(d.identityStigmaDiscussLater.indexOf(i)!==-1?"dibahas saat sesi/dilewati":v===null?"tidak diisi":v));});
    d.healthStigmaScores.forEach(function(v,i){lines.push("- Kesehatan "+(i+1)+": "+(d.healthStigmaDiscussLater.indexOf(i)!==-1?"dibahas saat sesi/dilewati":v===null?"tidak diisi":v));});
    lines.push("- Status/riwayat HIV & IMS: "+statusLabel(d.hivStiExposureStatus));lines.push("- Status terapi: "+statusLabel(d.treatmentAdherenceStatus));
    if(d.clinicianAffirmativeNotes)lines.push("- Catatan konselor: "+d.clinicianAffirmativeNotes);
    lines.push("Catatan: bukan diagnosis atau penilaian risiko. Status medis/terapi merupakan laporan diri dan perlu verifikasi dengan layanan medis hanya bila relevan serta disetujui klien.");return lines.join("\n");
  }
  function bindLgbtqModuleEvents(options){
    var o=options||{},s=el("btn-save-lgbtq-module");
    if(s&&!s.dataset.bound){s.dataset.bound="1";s.addEventListener("click",async function(){var d=readLgbtqDataFromUI(),status=el("lgbtq-save-status");var missingText=TEXT_FIELDS.find(function(f){return !String(d[f[0]]||"").trim();});var missingIdentity=d.identityStigmaScores.some(function(v){return v===null;});var missingHealth=d.healthStigmaScores.some(function(v){return v===null;});if(missingText||missingIdentity||missingHealth||!d.hivStiExposureStatus||!d.treatmentAdherenceStatus){if(status)status.textContent="Semua pertanyaan bertanda * wajib dijawab sebelum kuisioner dapat dikirim.";var target=missingText?el("lgbtq-"+missingText[0]):null;if(target)target.focus();return;}if(!d.consentConfirmed){if(status)status.textContent="Persetujuan pada halaman informasi dan persetujuan belum tercatat.";return;}try{if(typeof o.onSave==="function")await o.onSave(d);if(status)status.textContent="Seluruh jawaban berhasil disimpan."; }catch(e){if(status)status.textContent="Belum tersimpan. Periksa koneksi dan coba kembali.";}});}
  }
  var api={DEFAULT_LGBTQ_DATA:DEFAULT,setClientConsentRecord:function(record){clientConsentRecord=record||null;},getDefaultResponse:function(){return defaults();},scoreAffirmativeQuestionnaire:scoreAffirmativeQuestionnaire,renderQuestionnaireFormHtml:renderClientAffirmativePanelHtml,renderClientAffirmativePanelHtml:renderClientAffirmativePanelHtml,readFromUI:readLgbtqDataFromUI,readLgbtqDataFromUI:readLgbtqDataFromUI,applyToUI:applyLgbtqDataToUI,applyLgbtqDataToUI:applyLgbtqDataToUI,renderClinicianSummaryHtml:renderClinicianLgbtqSummaryHtml,renderClinicianLgbtqSummaryHtml:renderClinicianLgbtqSummaryHtml,buildApaReportBlock:buildLgbtqApaSummaryText,buildLgbtqApaSummaryText:buildLgbtqApaSummaryText,bindEvents:bindLgbtqModuleEvents,bindLgbtqModuleEvents:bindLgbtqModuleEvents};
  global.LgbtqAffirmativeQuestionnaire=api;global.LgbtqAffirmativeModule=api;
})(window);
