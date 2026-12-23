(function(){
 "use strict";
 const byId=id=>document.getElementById(id);
 function sync(){
  const view=byId("view-clinician"), auth=byId("clinician-auth-box"), panel=byId("clinician-report-panel"), nav=byId("counselor-bottom-nav");
  const active=!!(view&&auth&&panel&&!view.classList.contains("hidden")&&auth.classList.contains("hidden")&&!panel.classList.contains("hidden"));
  document.body.classList.toggle("counselor-dashboard-active",active);
  if(!active||!nav)return;

  nav.setAttribute("aria-label","Navigasi utama konselor");
  const brand=nav.querySelector(".counselor-sidebar-brand");
  if(brand && !brand.querySelector(".counselor-sidebar-brand-logo")) {
   brand.innerHTML='<img class="counselor-sidebar-brand-logo" src="/assets/logo-asesmen-klinis.png" alt="" /><div><strong>KedaiCerita</strong><span>Profesional • Komprehensif • Berbasis Bukti</span></div>';
  }

  const actions=byId("counselor-top-actions");
  if(actions){
   const topbarContent=actions.parentElement;
   let topBrand=byId("counselor-workspace-top-brand");
   if(!topBrand){
    topBrand=document.createElement("div");
    topBrand.id="counselor-workspace-top-brand";
    topBrand.className="counselor-workspace-top-brand";
    topBrand.innerHTML='<img src="/assets/logo-asesmen-klinis.png" alt="" /><div><strong>KedaiCerita</strong><span>Profesional • Komprehensif • Berbasis Bukti</span></div>';
    topbarContent.insertBefore(topBrand,actions);
   }

   const avatar=byId("counselor-profile-avatar");
   const profile=avatar&&avatar.parentElement;
   if(profile){
    profile.classList.remove("counselor-sidebar-profile");
    profile.classList.add("counselor-topbar-profile");
    if(profile.parentElement!==topbarContent) topbarContent.insertBefore(profile,actions);
   }
  }

 }

 function start(){
  sync();
  const observer=new MutationObserver(sync);
  [byId("view-clinician"),byId("clinician-auth-box"),byId("clinician-report-panel")].filter(Boolean).forEach(el=>observer.observe(el,{attributes:true,attributeFilter:["class"]}));
  const navObserver=new MutationObserver(sync);
  const panel=byId("clinician-report-panel"); if(panel)navObserver.observe(panel,{childList:true,subtree:true});
  window.addEventListener("resize",sync,{passive:true});
  window.addEventListener("pageshow",sync);
  window.CounselorWorkspaceRedesign={sync};
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();