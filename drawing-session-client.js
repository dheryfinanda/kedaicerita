(function(){
"use strict";
const token=new URLSearchParams(location.search).get("token")||"";
const $=id=>document.getElementById(id);
const form=$("drawing-form"),submit=$("submit"),status=$("status");
let session=null;
const PHOTO_KINDS=["htp"];
function setStatus(message,error){status.textContent=message||"";status.className=error?"error":"";}
function showEmergency(number,name){
  $("emergency").style.display="block";
  $("emergency-copy").textContent=name?"Konselor: "+name:"Silakan hubungi konselor Anda.";
  if(number){$("emergency-link").href="https://wa.me/"+number+"?text="+encodeURIComponent("Saya membutuhkan bantuan dan ingin berbicara dengan konselor KedaiCerita.");}
  else{$("emergency-link").hidden=true;$("emergency-copy").textContent="Kontak WhatsApp konselor belum tersedia. Hubungi layanan darurat setempat jika Anda berada dalam bahaya."; }
}
function readImage(file){
 return new Promise((resolve,reject)=>{
  if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)){reject(new Error("Gunakan foto JPG, PNG, atau WebP."));return;}
  if(file.size>20*1024*1024){reject(new Error("Foto asli maksimal 20 MB."));return;}
  const url=URL.createObjectURL(file);
  const image=new Image();
  image.onload=()=>{URL.revokeObjectURL(url);resolve(image);};
  image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Foto tidak dapat dibuka."));};
  image.src=url;
 });
}
async function compressPhoto(file){
 const image=await readImage(file);
 let scale=Math.min(1,2048/Math.max(image.naturalWidth,image.naturalHeight));
 let width=Math.max(1,Math.round(image.naturalWidth*scale)),height=Math.max(1,Math.round(image.naturalHeight*scale));
 for(let pass=0;pass<4;pass++){
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const context=canvas.getContext("2d",{alpha:false});
  if(!context)throw new Error("Peramban tidak mendukung kompresi foto.");
  context.fillStyle="#fff";context.fillRect(0,0,width,height);
  context.drawImage(image,0,0,width,height);
  for(const quality of [0.88,0.82,0.76,0.70]){
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
   if(blob&&blob.type==="image/jpeg"&&blob.size<=5*1024*1024)return new File([blob],file.name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
  }
  width=Math.max(1,Math.round(width*0.82));height=Math.max(1,Math.round(height*0.82));
 }
 const fallback=document.createElement("canvas");fallback.width=width;fallback.height=height;
 const ctx=fallback.getContext("2d",{alpha:false});ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);ctx.drawImage(image,0,0,width,height);
 const jpeg=await new Promise(resolve=>fallback.toBlob(resolve,"image/jpeg",0.78));
 if(!jpeg||jpeg.size>5*1024*1024)throw new Error("Foto masih lebih besar dari 5 MB setelah dikompres. Coba foto dengan ukuran lebih kecil.");
 return new File([jpeg],file.name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
}
async function init(){
 if(!token){setStatus("Tautan tidak memiliki token akses. Minta tautan baru kepada konselor.",true);return;}
 try{
  const response=await fetch("/api/drawing/session?token="+encodeURIComponent(token),{cache:"no-store",headers:{Accept:"application/json"}});
  const data=await response.json();
  if(!response.ok||!data.ok)throw new Error(data.message||"Tautan tidak valid atau kedaluwarsa.");
  session=data;
  $("client-greeting").textContent=(data.clientName&&data.clientName!==data.clientId?"Halo "+data.clientName+" · ":"Halo · ")+"ID Klien "+data.clientId+". Tautan berlaku hingga "+new Date(data.expiresAt).toLocaleString("id-ID")+".";
  const aiConsent=$("ai-consent"),aiConsentStatus=$("ai-consent-status");
  if(aiConsent)aiConsent.disabled=data.aiProcessingAvailable!==true;
  if(aiConsentStatus)aiConsentStatus.textContent=data.aiProcessingAvailable
    ?"Qwen (Cloudflare) menerima foto komposit HTP dan tujuh jawaban PDI untuk membuat draf sementara. Gambar dianalisa dengan kerangka HTP dan tulisan tangan dengan grafologi sebagai dugaan sementara tentang kepribadian, emosi, dan relasi sosial; bukan diagnosis. xAI Grok menerima draf teks dan jawaban PDI (tanpa foto) untuk memeriksa silang. Pemrosesan otomatis bersifat opsional dan hasil wajib ditinjau profesional."
    :"Pemrosesan otomatis belum tersedia. Pilihan ini dinonaktifkan dan foto/jawaban tidak akan dikirim ke penyedia eksternal.";
  if(data.counselorWhatsApp)showEmergency(data.counselorWhatsApp,data.counselorName);
  if(data.alreadySubmitted){
    form.querySelectorAll("input,textarea,button").forEach(node=>node.disabled=true);
    submit.textContent="Sudah Dikirim";
    setStatus("Sesi Menggambar dengan tautan ini sudah berhasil dikirim. Hubungi konselor jika memerlukan tautan baru.");
    return;
  }
  submit.disabled=false;
 }catch(error){setStatus(error.message||"Tautan gagal diverifikasi.",true);}
}
PHOTO_KINDS.forEach(kind=>{
 $("photo-"+kind).addEventListener("change",async event=>{
  const file=event.target.files&&event.target.files[0];delete event.target.__compressedFile;if(!file)return;
  const sizeNode=$("size-"+kind);sizeNode.textContent="Mengoptimalkan foto…";
  try{const compressed=await compressPhoto(file);if(event.target.files&&event.target.files[0]!==file)return;Object.defineProperty(event.target,"__compressedFile",{value:compressed,writable:true,configurable:true});sizeNode.textContent="Siap diunggah: "+(file.size/1024/1024).toFixed(2)+" MB → "+(compressed.size/1024/1024).toFixed(2)+" MB ("+compressed.type+").";}
  catch(error){event.target.value="";sizeNode.textContent=error.message;setStatus(error.message,true);}
 });
});
form.addEventListener("submit",async event=>{
 event.preventDefault();if(!session||!token)return;
 if(!$("consent").checked){setStatus("Persetujuan wajib dicentang.",true);return;}
 for(const kind of PHOTO_KINDS){const input=$("photo-"+kind);if(!input.files||!input.files[0]||!input.__compressedFile){setStatus("Pilih dan tunggu kompresi foto paket HTP terlebih dahulu.",true);return;}}
 const answers={story:$("story").value,household:$("household").value,treeDescription:$("treeDescription").value,personDescription:$("personDescription").value,firstDrawn:$("firstDrawn").value,feeling:$("feeling").value,anythingElse:$("anythingElse").value};
 if(["story","household","treeDescription","personDescription","firstDrawn","feeling","anythingElse"].some(key=>!answers[key].trim())){setStatus("Lengkapi seluruh pertanyaan wajib.",true);return;}
 const body=new FormData();body.append("answers",JSON.stringify(answers));body.append("consent","true");body.append("consentVersion","drawing-consent-2026-12-v3");
 if($("ai-consent")&&$("ai-consent").checked){body.append("aiConsent","true");body.append("aiConsentVersion","drawing-ai-consent-2026-12-v9");}
 for(const kind of PHOTO_KINDS)body.append("photo_"+kind,$("photo-"+kind).__compressedFile);
 submit.disabled=true;submit.textContent="Mengirim dan menyimpan…";setStatus("Mengunggah foto dan jawaban secara aman. Jangan tutup halaman ini.");
 try{
  const response=await fetch("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":token},body});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||!data.ok)throw new Error(data.message||"Pengiriman belum berhasil. Coba kembali.");
  setStatus("Terima kasih. Sesi Menggambar berhasil dikirim dan menunggu peninjauan konselor. Jawaban Anda tidak dipantau secara real-time.");
  if(data.dangerFlag)showEmergency(session.counselorWhatsApp,session.counselorName);
  form.querySelectorAll("input,textarea,button").forEach(node=>node.disabled=true);
  submit.textContent="Berhasil Dikirim";
 }catch(error){setStatus(error.message||"Pengiriman gagal.",true);submit.disabled=false;submit.textContent="Coba Kirim Kembali";}
});
init();
})();