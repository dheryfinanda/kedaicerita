(function(){
"use strict";
const esc=value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,options){
 const response=await fetch(path,Object.assign({cache:"no-store",headers:{Accept:"application/json"}},options||{}));
 const data=await response.json().catch(()=>({}));
 if(!response.ok||!data.ok)throw new Error(data.message||"Permintaan tidak berhasil.");
 return data;
}
function createDashboardPanel(){
 const root=document.createElement("section");root.className="rt-telehealth";
 root.innerHTML=[
 '<header class="rt-telehealth-header"><div><p class="rt-telehealth-eyebrow">KEDAICERITA · LAYANAN KONSELING</p><h2>Telehealth Session</h2><p>Kelola jadwal dan tautan video uji coba untuk klien terdaftar.</p></div><span class="rt-telehealth-status"><i></i> Mode uji coba</span></header>',
 '<div class="rt-telehealth-notice rt-telehealth-warning" role="alert"><strong>UJI COBA SAJA.</strong> Gunakan hanya untuk simulasi dengan persetujuan peserta dan data dummy. meet.jit.si adalah layanan publik untuk menguji integrasi, bukan layanan produksi untuk konsultasi klinis rahasia.</div>',
 '<div class="rt-telehealth-grid"><article class="rt-telehealth-stat"><span>Sesi tersimpan</span><strong data-count>0</strong><small>Disimpan di Cloudflare KV</small></article><article class="rt-telehealth-stat"><span>Platform</span><strong>Jitsi Meet</strong><small>Video tertanam di browser</small></article><article class="rt-telehealth-stat"><span>Akses klien</span><strong>Perangkat-terikat</strong><small>Tautan hanya dapat diklaim satu perangkat</small></article></div>',
 '<section class="rt-telehealth-card"><div class="rt-telehealth-card-title"><div><h3>Buat jadwal video uji coba</h3><p>Pilih ID Klien yang sudah terdaftar.</p></div><span class="rt-telehealth-chip">Jitsi Meet</span></div>',
 '<form data-form class="rt-telehealth-form"><label>ID Klien<select name="clientId" data-client-select required><option value="">Memuat daftar ID Klien…</option></select><small class="rt-telehealth-client-help" data-client-help>Memuat daftar klien terdaftar dari server…</small></label><label>Tanggal sesi<input name="scheduledDate" type="date" required></label><label>Waktu sesi<input name="scheduledTime" type="time" required></label><label>Durasi<select name="durationMinutes"><option value="30">30 menit</option><option value="45" selected>45 menit</option><option value="60">60 menit</option><option value="90">90 menit</option></select></label><div class="rt-telehealth-actions rt-telehealth-wide"><button type="submit" data-submit>Buat sesi dan tautan klien</button><span data-status role="status" aria-live="polite"></span></div></form>',
 '<div class="rt-telehealth-invite" data-invite hidden><strong>Tautan undangan klien berhasil dibuat</strong><p data-invite-expiry></p><div class="rt-telehealth-invite-actions"><input data-invite-url readonly aria-label="Tautan undangan klien"><button type="button" data-copy>Salin tautan</button></div><small>Bagikan tautan ini hanya kepada peserta uji coba yang dimaksud. Tautan terikat pada perangkat pertama yang mengklaimnya.</small></div></section>',
 '<section class="rt-telehealth-card"><div class="rt-telehealth-card-title"><div><h3>Daftar sesi</h3><p>Jadwal disimpan di server. Tautan akses mentah tidak disimpan dan tidak dapat dipulihkan setelah panel ditutup.</p></div><button type="button" class="rt-telehealth-refresh" data-refresh aria-label="Muat ulang daftar sesi"><span aria-hidden="true">↻</span><span data-refresh-label>Muat ulang</span></button></div><div class="rt-telehealth-empty" data-empty><strong>Belum ada sesi video</strong><p>Buat sesi uji coba pertama.</p></div><div class="rt-telehealth-list" data-list></div></section><section class="rt-telehealth-card rt-telehealth-video-card" data-host-card hidden><div class="rt-telehealth-card-title"><div><h3>Ruang video konselor</h3><p data-host-status role="status" aria-live="polite">Menyiapkan koneksi…</p></div><button type="button" class="rt-telehealth-close" data-close-host>Tutup video</button></div><div class="rt-telehealth-video" data-host-video></div></section>'
 ].join("");
 const form=root.querySelector("[data-form]"),status=root.querySelector("[data-status]"),list=root.querySelector("[data-list]"),empty=root.querySelector("[data-empty]"),clientSelect=root.querySelector("[data-client-select]"),clientHelp=root.querySelector("[data-client-help]"),refreshButton=root.querySelector("[data-refresh]"),refreshLabel=root.querySelector("[data-refresh-label]");
 const hostCard=root.querySelector("[data-host-card]"),hostVideo=root.querySelector("[data-host-video]"),hostStatus=root.querySelector("[data-host-status]");let activeJitsi=null;let jitsiScriptPromise=null;
 const closeHost=()=>{if(activeJitsi){try{activeJitsi.dispose();}catch(_){}activeJitsi=null;}hostVideo.replaceChildren();hostCard.hidden=true;};
 const loadJitsi=()=>{if(window.JitsiMeetExternalAPI)return Promise.resolve(window.JitsiMeetExternalAPI);if(jitsiScriptPromise)return jitsiScriptPromise;jitsiScriptPromise=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://meet.jit.si/external_api.js";script.async=true;script.onload=()=>window.JitsiMeetExternalAPI?resolve(window.JitsiMeetExternalAPI):reject(new Error("API Jitsi tidak tersedia."));script.onerror=()=>{jitsiScriptPromise=null;reject(new Error("Layanan video Jitsi tidak dapat dimuat."));};document.head.appendChild(script);});return jitsiScriptPromise;};
 const joinHost=async sessionId=>{closeHost();hostCard.hidden=false;hostStatus.textContent="Memverifikasi akses konselor…";try{const access=await api("/api/telehealth/host",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId})});const ExternalAPI=await loadJitsi();activeJitsi=new ExternalAPI("meet.jit.si",{roomName:access.roomName,parentNode:hostVideo,width:"100%",height:"100%",userInfo:{displayName:"Konselor KedaiCerita — Uji Coba"},configOverwrite:{prejoinPageEnabled:true,disableDeepLinking:true,startWithAudioMuted:true,startWithVideoMuted:true,subject:"Ruang video uji coba KedaiCerita"},interfaceConfigOverwrite:{APP_NAME:"KedaiCerita — Uji Coba"}});activeJitsi.addEventListener("videoConferenceJoined",()=>hostStatus.textContent="Terhubung. Tunggu peserta uji coba bergabung.");activeJitsi.addEventListener("readyToClose",closeHost);hostStatus.textContent="Ruang video siap. Izinkan kamera dan mikrofon bila diminta.";}catch(error){hostStatus.textContent=error.message;}};
 const loadClients=async()=>{
  clientSelect.disabled=true;clientHelp.textContent="Memuat daftar klien terdaftar dari server…";
  try{
   const data=await api("/api/clients");
   const clients=Array.isArray(data.clients)?data.clients:[];
   clientSelect.replaceChildren(new Option("Pilih ID Klien",""));
   clients.sort((a,b)=>String(a.clientId||"").localeCompare(String(b.clientId||"")));
   clients.forEach(client=>{
    const id=String(client.clientId||"").trim();
    if(!/^[A-Za-z0-9_-]{1,100}$/.test(id))return;
    const name=String(client.clientName||"Klien").trim();
    clientSelect.add(new Option(id+" — "+name,id));
   });
   clientSelect.disabled=clientSelect.options.length<=1;
   clientHelp.textContent=clientSelect.disabled?"Belum ada ID Klien terdaftar. Daftarkan klien terlebih dahulu.":(clientSelect.options.length-1)+" ID Klien dimuat dari server.";
  }catch(error){
   clientSelect.replaceChildren(new Option("Daftar ID Klien tidak tersedia",""));
   clientSelect.disabled=true;clientHelp.textContent=error.message||"Gagal memuat daftar klien.";
  }
 };
 let refreshInProgress=false;
 const refresh=async()=>{
  if(refreshInProgress)return;
  refreshInProgress=true;refreshButton.disabled=true;refreshButton.classList.add("is-loading");refreshLabel.textContent="Memuat…";
  try{
   const data=await api("/api/telehealth/sessions");root.querySelector("[data-count]").textContent=String(data.sessions.length);empty.hidden=data.sessions.length>0;list.replaceChildren();
   data.sessions.forEach(item=>{
    const card=document.createElement("article");card.className="rt-telehealth-session";
    card.innerHTML='<div><strong>ID Klien: '+esc(item.clientId)+'</strong><span>'+esc(item.scheduledDate)+' · '+esc(item.scheduledTime)+'</span><small>'+esc(item.durationMinutes)+' menit · '+esc(item.status==="active"?"Aktif":"Dicabut")+'</small></div><div class="rt-telehealth-session-actions">'+(item.status==="active"?'<button type="button" data-join="'+esc(item.sessionId)+'">Masuk sebagai konselor</button><button type="button" data-revoke="'+esc(item.sessionId)+'">Cabut tautan</button>':'')+'</div>';
    list.appendChild(card);
   });
  }catch(error){status.textContent=error.message;}
  finally{refreshInProgress=false;refreshButton.disabled=false;refreshButton.classList.remove("is-loading");refreshLabel.textContent="Muat ulang";}
 };
 form.addEventListener("submit",async event=>{
  event.preventDefault();const submit=form.querySelector("[data-submit]");submit.disabled=true;status.textContent="Menyimpan sesi…";
  const body=Object.fromEntries(new FormData(form).entries());body.clientId=String(body.clientId||"").trim();body.durationMinutes=Number(body.durationMinutes);
  try{
   const data=await api("/api/telehealth/sessions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   root.querySelector("[data-invite-url]").value=data.inviteUrl;
   root.querySelector("[data-invite-expiry]").textContent="Berlaku sampai "+new Date(data.session.expiresAt).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"});
   root.querySelector("[data-invite]").hidden=false;status.textContent="Sesi tersimpan. Bagikan tautan kepada peserta uji coba.";form.reset();await refresh();
  }catch(error){status.textContent=error.message;}finally{submit.disabled=false;}
 });
 root.querySelector("[data-copy]").addEventListener("click",async()=>{
  const field=root.querySelector("[data-invite-url]");
  try{await navigator.clipboard.writeText(field.value);status.textContent="Tautan undangan disalin.";}
  catch(_){field.focus();field.select();status.textContent="Pilih dan salin tautan secara manual.";}
 });
 root.querySelector("[data-refresh]").addEventListener("click",()=>{loadClients();refresh();});
 list.addEventListener("click",async event=>{
  const join=event.target.closest("[data-join]");if(join){join.disabled=true;await joinHost(join.dataset.join);join.disabled=false;return;}
  const button=event.target.closest("[data-revoke]");if(!button)return;button.disabled=true;
  try{await api("/api/telehealth/revoke",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:button.dataset.revoke})});status.textContent="Tautan undangan dicabut. Peserta yang sudah berada di ruang video perlu keluar secara manual.";closeHost();await refresh();}
  catch(error){status.textContent=error.message;button.disabled=false;}
 });
 root.querySelector("[data-close-host]").addEventListener("click",closeHost);
 loadClients();refresh();window.addEventListener("counselor:dashboard-ready",()=>{loadClients();refresh();});return root;
}
window.RuangTeduhTelehealth={createDashboardPanel};
})();