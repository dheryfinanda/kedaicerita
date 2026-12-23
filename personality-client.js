(function(){
"use strict";
const params=new URLSearchParams(location.search);
const clientId=(params.get("client")||"").trim();
const code=(params.get("q")||params.get("code")||"").trim();
const status=document.getElementById("link-status");
const form=document.getElementById("mbti-form");
const questionHost=document.getElementById("questions");
const progress=document.getElementById("progress");
const submitButton=document.getElementById("submit-button");
const submitStatus=document.getElementById("submit-status");
const instrument=window.INSTRUMENTS&&window.INSTRUMENTS["MBTI-40-ID"];
let verified=false;
const signatureCanvas=document.getElementById("signature-pad");
const signatureContext=signatureCanvas.getContext("2d");
let signatureDrawn=false;
signatureContext.strokeStyle="#53275F";
signatureContext.lineWidth=3;
signatureContext.lineCap="round";
signatureContext.lineJoin="round";
function canvasPoint(event){
 const rect=signatureCanvas.getBoundingClientRect();
 return {x:(event.clientX-rect.left)*signatureCanvas.width/rect.width,y:(event.clientY-rect.top)*signatureCanvas.height/rect.height};
}
signatureCanvas.addEventListener("pointerdown",function(event){
 event.preventDefault();signatureCanvas.setPointerCapture(event.pointerId);
 const point=canvasPoint(event);signatureContext.beginPath();signatureContext.moveTo(point.x,point.y);
 document.getElementById("signature-status").textContent="Gerakkan pena atau jari untuk membubuhkan tanda tangan.";
});
signatureCanvas.addEventListener("pointermove",function(event){
 if(!signatureCanvas.hasPointerCapture(event.pointerId))return;
 const point=canvasPoint(event);signatureContext.lineTo(point.x,point.y);signatureContext.stroke();signatureDrawn=true;document.getElementById("signature-status").textContent="Tanda tangan sudah dibubuhkan.";
});
signatureCanvas.addEventListener("pointerup",function(event){
 if(signatureCanvas.hasPointerCapture(event.pointerId))signatureCanvas.releasePointerCapture(event.pointerId);
});
signatureCanvas.addEventListener("pointercancel",function(){signatureContext.closePath();});
document.getElementById("clear-signature").addEventListener("click",function(){
 signatureContext.clearRect(0,0,signatureCanvas.width,signatureCanvas.height);signatureDrawn=false;
 document.getElementById("signature-status").textContent="Tanda tangan belum dibubuhkan.";
});
function setStatus(node,message,tone){node.textContent=message;node.className="status"+(tone?" "+tone:"");}
function renderQuestions(){
 if(!instrument||!Array.isArray(instrument.items)||instrument.items.length!==40)throw new Error("Bank butir MBTI 40 tidak tersedia atau tidak lengkap.");
 instrument.items.forEach(function(raw,index){
  const lines=String(raw).split("\n");
  const card=document.createElement("section");card.className="question";
  const heading=document.createElement("h3");heading.textContent=lines[0]||("Butir "+(index+1));card.append(heading);
  const choices=document.createElement("div");choices.className="choices";
  [{value:"1",text:(lines[1]||"A").replace(/^A\.\s*/,"")},{value:"2",text:(lines[2]||"B").replace(/^B\.\s*/,"")}].forEach(function(choice){
   const label=document.createElement("label");label.className="choice";
   const input=document.createElement("input");input.type="radio";input.name="q"+(index+1);input.value=choice.value;input.required=true;
   input.addEventListener("change",updateProgress);
   const span=document.createElement("span");span.textContent=(choice.value==="1"?"A. ":"B. ")+choice.text;
   label.append(input,span);choices.append(label);
  });
  card.append(choices);questionHost.append(card);
 });
}
function updateProgress(){
 const count=instrument.items.reduce(function(total,_,i){return total+(form.querySelector('input[name="q'+(i+1)+'"]:checked')?1:0);},0);
 progress.textContent=count+" dari 40 butir dijawab";
}
async function verify(){
 if(!clientId||!code)throw new Error("Tautan tidak lengkap. Minta tautan baru kepada konselor.");
 const response=await fetch("/api/questionnaire-link?code="+encodeURIComponent(code),{cache:"no-store",headers:{Accept:"application/json"}});
 const data=await response.json().catch(function(){return {};});
 if(!response.ok||!data.ok||data.clientId!==clientId||data.module!=="personality-mbti40"||data.type!=="personality-mbti40")throw new Error(data.message||"Tautan tidak sah atau bukan tautan Menu 6 MBTI.");
 verified=true;
}
function showResult(data){
 const result=data.result||{};
 document.getElementById("result-code").textContent=result.code?(result.requiresCounselorReview?"Kode sementara · ":"Kode · ")+result.code:"—";
 const profile=instrument.profiles&&instrument.profiles[result.code];
 document.getElementById("result-profile").textContent=(profile?profile.nickname+" — "+profile.strength+" Area pengembangan: "+profile.growth:"Profil preferensi berhasil dihitung.")+(result.requiresCounselorReview?" Kode 4 huruf masih sementara karena ada skor seri; tinjau butir ganjil terkait bersama konselor.":"");
 const host=document.getElementById("result-dimensions");host.replaceChildren();
 (result.dimensions||[]).forEach(function(d){
  const row=document.createElement("div");row.className="dimension";
  row.textContent=d.name+": "+d.leftLetter+" "+d.leftScore+"/10 · "+d.rightLetter+" "+d.rightScore+"/10 · preferensi "+d.dominant+" ("+d.dominantPercent+"%) — "+d.strength+(d.tied?" · "+d.tieRule:"");
  host.append(row);
 });
 form.classList.add("hidden");document.getElementById("result").style.display="block";
}
form.addEventListener("submit",async function(event){
 event.preventDefault();
 if(!verified){setStatus(submitStatus,"Tautan belum terverifikasi.","error");return;}
 if(!signatureDrawn){setStatus(submitStatus,"Bubuhkan tanda tangan elektronik terlebih dahulu.","error");return;}
 if(!form.reportValidity())return;
 const answers=instrument.items.map(function(_,i){const selected=form.querySelector('input[name="q'+(i+1)+'"]:checked');return selected?Number(selected.value):0;});
 if(answers.some(function(value){return value!==1&&value!==2;})){setStatus(submitStatus,"Lengkapi seluruh 40 butir sebelum mengirim.","error");return;}
 const participantName=document.getElementById("participant-name").value.trim();
 submitButton.disabled=true;setStatus(submitStatus,"Menyimpan jawaban…","");
 try{
  const response=await fetch("/api/personality-submission",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({clientId:clientId,code:code,instrumentId:"mbti40",participantName:participantName,consent:{accepted:true,version:"personality-reflection-consent-v1",participantName:participantName,signatureMethod:"touchscreen-or-pointer",signatureDataUrl:signatureCanvas.toDataURL("image/png")},answers:answers})});
  const data=await response.json().catch(function(){return {};});
  if(!response.ok||!data.ok)throw new Error(data.message||"Jawaban belum berhasil disimpan.");
  showResult(data);setStatus(status,"Jawaban berhasil disimpan dan hasil dapat ditinjau konselor.","success");
 }catch(error){setStatus(submitStatus,error.message||"Pengiriman gagal. Coba kembali.","error");submitButton.disabled=false;}
});
(async function(){
 try{await verify();renderQuestions();form.classList.remove("hidden");setStatus(status,"Tautan berhasil diverifikasi. Silakan isi seluruh 40 butir.","success");}
 catch(error){setStatus(status,error.message||"Tautan tidak dapat diverifikasi.","error");}
})();
})();