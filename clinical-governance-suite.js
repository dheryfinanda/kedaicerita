// clinical-governance-suite.js
// Tata kelola persetujuan/TTL, tren longitudinal, SOAP dan surat rujukan.
// Ambang perubahan skor bersifat operasional; bukan Reliable Change Index (RCI).
(function(global){"use strict";
var CONSENT_VERSION="IC-APA-PDSKJI-v2.0";
function esc(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function buildConsentRecord(name,accepted){return{accepted:accepted===true,version:CONSENT_VERSION,clientNameAtConsent:String(name||"").slice(0,160),acceptedAt:new Date().toISOString()};}
function computeLinkExpiry(days){var d=Math.max(1,Math.min(30,Number(days)||7));return{daysValid:d,expiresAt:new Date(Date.now()+d*86400000).toISOString()};}
function isLinkExpired(value){var n=Date.parse(value||"");return Number.isFinite(n)&&Date.now()>n;}
var tracked=[{id:"PHQ-9",label:"PHQ-9 (Depresi)",lower:true,t:5},{id:"GAD-7",label:"GAD-7 (Kecemasan)",lower:true,t:4},{id:"DASS-21",label:"DASS-21 (Total)",lower:true,t:10},{id:"DERS-16",label:"DERS-16 (Regulasi Emosi)",lower:true,t:8},{id:"PCL-5",label:"PCL-5 (Gejala Trauma)",lower:true,t:10},{id:"WHODAS-2-12",label:"WHODAS 2.0 (Hendaya %)",lower:true,t:10},{id:"WHO-5",label:"WHO-5 (Kesejahteraan)",lower:false,t:10}];
function valueOf(scores,id){var x=scores&&scores[id];if(!x)return null;var n=Number(x.total);return Number.isFinite(n)?n:null;}
function compareLongitudinalScores(base,latest){return tracked.map(function(x){var b=valueOf(base,x.id),l=valueOf(latest,x.id);if(b===null||l===null)return null;var d=Number((l-b).toFixed(1)),good=x.lower?d<=-x.t:d>=x.t,bad=x.lower?d>=x.t:d<=-x.t;return{id:x.id,label:x.label,baseline:b,latest:l,diff:(d>0?"+":"")+d,status:good?"Mengarah membaik (ambang operasional)":bad?"Mengarah memburuk (ambang operasional)":"Di bawah ambang operasional"};}).filter(Boolean);}
function renderLongitudinalHtml(rows){if(!rows||!rows.length)return'<p class="text-xs text-slate-500">Belum tersedia dua titik pengukuran sebanding untuk perbandingan tren.</p>';var body=rows.map(function(r){return"<tr><td style='border:1px solid #CBD5E1;padding:6px'>"+esc(r.label)+"</td><td style='border:1px solid #CBD5E1;padding:6px;text-align:center'>"+esc(r.baseline)+"</td><td style='border:1px solid #CBD5E1;padding:6px;text-align:center'>"+esc(r.latest)+"</td><td style='border:1px solid #CBD5E1;padding:6px;text-align:center'>"+esc(r.diff)+"</td><td style='border:1px solid #CBD5E1;padding:6px'>"+esc(r.status)+"</td></tr>";}).join("");return'<div class="overflow-x-auto"><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#F1F5F9"><th style="border:1px solid #CBD5E1;padding:6px">Instrumen</th><th style="border:1px solid #CBD5E1;padding:6px">Awal</th><th style="border:1px solid #CBD5E1;padding:6px">Terkini</th><th style="border:1px solid #CBD5E1;padding:6px">Selisih</th><th style="border:1px solid #CBD5E1;padding:6px">Status</th></tr></thead><tbody>'+body+'</tbody></table></div><p class="mt-2 text-[11px] text-slate-500">Ambang ini hanya penanda operasional untuk meninjau arah perubahan skor. Status ini bukan bukti perubahan klinis bermakna, bukan signifikansi statistik, dan bukan Reliable Change Index (RCI). Tafsirkan bersama interval pengukuran, versi instrumen, kondisi klien, serta wawancara.</p>';}
function generateSoapDraft(p){
  p=p||{};
  var scores=p.scores||{},v=p.validity||{},r=p.clinicalReview||{},e=p.existingSoap||{};
  var lines=Object.keys(scores).map(function(id){var s=scores[id]||{};return id+": "+(s.display||s.total||"Skor tersedia")+" ("+(s.level||"perlu ditinjau")+")";});
  var risk=p.riskStatus||(r.intentPlan?"Perlu asesmen keselamatan segera":r.suicidalIdeation?"Ideasi ditandai; perlu pendalaman":"Belum ditentukan dari catatan tersedia");
  var autoLine="Ringkasan hasil asesmen (otomatis): "+(lines.join("; ")||"Belum ada skor")+"; validitas respons: "+(v.status||"Belum dievaluasi")+".";
  var objective=String(e.objective||"").trim();
  var objectiveLines=objective?objective.split(/\r?\n/):[];
  var autoPrefix="Ringkasan hasil asesmen (otomatis):";
  var autoIndex=objectiveLines.findIndex(function(line){return line.trim().indexOf(autoPrefix)===0;});
  if(autoIndex>=0){
    objectiveLines[autoIndex]=autoLine;
    objectiveLines=objectiveLines.filter(function(line,index){return index===autoIndex||line.trim().indexOf(autoPrefix)!==0;});
    objective=objectiveLines.join("\n").trim();
  }else{
    var legacyAutoIndex=objectiveLines.findIndex(function(line){return /^Skor skrining\s*:/.test(line.trim());});
    if(legacyAutoIndex>=0){
      objectiveLines=objectiveLines.filter(function(line,index){
        var trimmed=line.trim();
        return index!==legacyAutoIndex && !(index===legacyAutoIndex+1 && /^Validitas respons\s*:/.test(trimmed));
      });
      objective=objectiveLines.join("\n").trim();
    }
    objective=objective?objective+"\n\n"+autoLine:autoLine;
  }
  return{
    subjective:e.subjective||"[Keluhan utama, perubahan sejak sesi sebelumnya, pengalaman dan tujuan klien]",
    objective:objective,
    assessment:e.assessment||"Sintesis wawancara, observasi, fungsi, konteks dan hasil skrining; jangan menyimpulkan diagnosis dari skor saja.",
    plan:e.plan||"Status keselamatan: "+risk+". Rencana tindak lanjut/intervensi/rujukan: [lengkapi konselor]."
  };
}
function buildSpkjReferralLetterHtml(p){p=p||{};var m=p.meta||{},s=p.scores||{},r=p.clinicalReview||{},v=p.validity||{};var rows=Object.keys(s).map(function(id){var x=s[id]||{};return"<li><strong>"+esc(id)+"</strong>: "+esc(x.display||x.total||"-")+" — "+esc(x.level||"perlu interpretasi")+"</li>";}).join("");var indications=[];if(r.refSomatic)indications.push("Gejala somatik/vegetatif atau gangguan tidur/nafsu makan yang perlu dievaluasi");if(r.refPsychoticDissoc)indications.push("Temuan gejala psikotik/disosiatif atau hendaya fungsi yang perlu dievaluasi");if(r.refPharmacotherapy)indications.push("Evaluasi psikiatris dan pertimbangan farmakoterapi");if(r.suicidalIdeation||r.intentPlan)indications.push("Temuan keselamatan yang memerlukan asesmen langsung dan tindak lanjut");return'<article style="font:10.5pt/1.45 Arial,sans-serif;color:#0F172A;max-width:720px;margin:auto;padding:18px"><h2 style="font-size:14pt;border-bottom:2px solid #365F85;padding-bottom:8px">SURAT RINGKASAN KONSULTASI / RUJUKAN DOKTER Sp.KJ</h2><p>Tanggal: '+esc(new Date().toLocaleDateString("id-ID"))+' | ID Klien: '+esc(m.clientId||"-")+'</p><p>Nama/Inisial: '+esc(m.clientName||"Inisial klien")+' | Demografi: '+esc(m.ageGender||"-")+'</p><p>Dengan persetujuan klien, disampaikan ringkasan skrining sebagai informasi pendukung evaluasi medis/psikiatris. Pemeriksaan dan kesimpulan klinis dilakukan secara independen oleh dokter.</p><h3>Indikasi / pertanyaan rujukan</h3><ul>'+(indications.length?indications.map(function(x){return"<li>"+esc(x)+"</li>";}).join(""):"<li>Mohon evaluasi sesuai keluhan dan temuan klinis.</li>")+'</ul><h3>Ringkasan skor skrining</h3><ul>'+(rows||"<li>Belum ada skor tersedia.</li>")+'</ul><p><strong>Validitas respons:</strong> '+esc(v.status||"Belum dievaluasi")+'</p><p><strong>Catatan konselor:</strong> '+esc(r.spkjNotes||"-")+'</p><p><strong>Rencana keselamatan:</strong> '+esc(r.safetyPlan||"-")+'</p><p style="font-size:8.5pt;color:#475569;margin-top:14px"><em>Ringkasan skrining dan catatan konselor, bukan diagnosis atau pengganti asesmen medis. Verifikasi sumber data, konteks, dan status keselamatan sebelum dikirim.</em></p></article>';}
global.ClinicalGovernanceSuite={CONSENT_VERSION:CONSENT_VERSION,buildConsentRecord:buildConsentRecord,computeLinkExpiry:computeLinkExpiry,isLinkExpired:isLinkExpired,compareLongitudinalScores:compareLongitudinalScores,renderLongitudinalHtml:renderLongitudinalHtml,generateSoapDraft:generateSoapDraft,buildSpkjReferralLetterHtml:buildSpkjReferralLetterHtml};
})(window);
