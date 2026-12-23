(() => {
  "use strict";
  const rupiah = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(value)||0);
  const authHeaders = () => {
    const headers = { "Content-Type":"application/json", Accept:"application/json" };
    try { if (typeof state !== "undefined" && state.counselorToken) headers.Authorization = "Bearer " + state.counselorToken; } catch (_) {}
    return headers;
  };
  async function api(url, options = {}) {
    const response = await fetch(url,{ credentials:"same-origin", ...options, headers:{...authHeaders(),...(options.headers||{})} });
    const data = await response.json().catch(()=>({}));
    if (!response.ok || !data.ok) throw new Error(data.message || "Permintaan Billing gagal.");
    return data;
  }
  function el(tag, className, text) {
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function createDashboardPanel() {
    const root=el("section","rt-billing");
    root.innerHTML = `
      <header class="rt-billing-header"><div><p class="rt-billing-eyebrow">KEDAICERITA · KEUANGAN</p><h2>Billing Klien</h2><p>Kelola invoice, pembayaran manual, dan pembayaran online.</p></div><button type="button" class="rt-billing-refresh" data-refresh>Perbarui</button></header>
      <div class="rt-billing-stats" aria-label="Ringkasan Billing">
        <article><span>Total tagihan</span><strong data-total>Rp0</strong></article>
        <article><span>Sudah dibayar</span><strong data-paid>Rp0</strong></article>
        <article><span>Menunggu pembayaran</span><strong data-pending>Rp0</strong></article>
        <article><span>Jatuh tempo</span><strong data-overdue>0</strong></article>
      </div>
      <section class="rt-billing-card"><h3>Buat invoice baru</h3><form data-create>
        <label>Pilih Klien<select name="clientId" required><option value="">Memuat daftar klien…</option></select></label>
        <label>Nama Klien<input name="clientName" maxlength="160" placeholder="Nama klien akan terisi otomatis" readonly required></label>
        <p class="rt-billing-client-help">Klien baru dapat mendaftar melalui <a href="/client-registration.html" target="_blank" rel="noopener noreferrer">formulir pendaftaran klien</a>. Setelah terdaftar, perbarui daftar klien di sini.</p>
        <label>Deskripsi layanan<input name="description" required maxlength="180" placeholder="Contoh: Sesi konseling individual"></label>
        <div class="rt-billing-form-row"><label>Nominal (Rupiah)<input name="amount" type="number" min="1000" max="1000000000" step="1" required placeholder="150000"></label><label>Jatuh tempo<input name="dueDate" type="date" required></label></div>
        <label>Catatan (opsional)<textarea name="note" maxlength="500" rows="2" placeholder="Informasi tambahan untuk klien"></textarea></label>
        <button type="submit" class="rt-billing-primary">Terbitkan invoice &amp; buat tautan</button><p class="rt-billing-status" data-form-status role="status"></p>
      </form><div class="rt-billing-share" data-share hidden></div></section>
      <section class="rt-billing-card"><div class="rt-billing-list-head"><div><h3>Daftar tagihan</h3><p>Invoice terbaru tampil di bagian atas.</p></div></div><div data-list class="rt-billing-list"><p class="rt-billing-muted">Memuat data Billing…</p></div></section>
    `;
    const list=root.querySelector("[data-list]");
    const clientSelect=root.querySelector('[name="clientId"]');
    const clientNameInput=root.querySelector('[name="clientName"]');
    async function loadClients(){
      clientSelect.replaceChildren(new Option("Memuat daftar klien…",""));
      try{
        const data=await api("/api/clients");
        const clients=Array.isArray(data.clients)?data.clients:[];
        clientSelect.replaceChildren(new Option("Pilih klien",""));
        clients.sort((a,b)=>String(a.clientName||"").localeCompare(String(b.clientName||""),"id"));
        clients.forEach(client=>{
          if(!client.clientId)return;
          const option=new Option((client.clientName||"Klien")+" · "+client.clientId,client.clientId);
          option.dataset.name=client.clientName||"Klien";
          clientSelect.append(option);
        });
        if(!clients.length)clientSelect.replaceChildren(new Option("Belum ada klien terdaftar",""));
      }catch(error){clientSelect.replaceChildren(new Option("Gagal memuat klien — tekan Perbarui",""));clientSelect.title=error.message;}
    }
    clientSelect.addEventListener("change",()=>{
      const option=clientSelect.selectedOptions[0];
      clientNameInput.value=option&&option.value?option.dataset.name||"": "";
    });

    async function refresh(){
      const button=root.querySelector("[data-refresh]"); if(button){button.disabled=true;button.textContent="Memuat…";}
      try {
        const data=await api("/api/billing/invoices");
        const invoices=Array.isArray(data.invoices)?data.invoices:[];
        const now=new Date(); let total=0,paid=0,pending=0,overdue=0;
        invoices.forEach(inv=>{total+=Number(inv.amount)||0;if(inv.status==="paid")paid+=Number(inv.amount)||0;else if(inv.status!=="cancelled"){pending+=Number(inv.amount)||0;if(inv.dueDate && new Date(inv.dueDate+"T23:59:59")<now)overdue++;}});
        root.querySelector("[data-total]").textContent=rupiah(total);
        root.querySelector("[data-paid]").textContent=rupiah(paid);
        root.querySelector("[data-pending]").textContent=rupiah(pending);
        root.querySelector("[data-overdue]").textContent=String(overdue);
        list.replaceChildren();
        if(!invoices.length){list.append(el("p","rt-billing-muted","Belum ada invoice. Buat tagihan pertama melalui formulir di atas."));return;}
        invoices.forEach(inv=>{
          const card=el("article","rt-billing-invoice");
          const top=el("div","rt-billing-invoice-top");
          const title=el("strong","",inv.id); const badge=el("span","rt-billing-badge "+(inv.status==="paid"?"is-paid":inv.status==="pending_verification"?"is-review":"is-pending"),inv.status==="paid"?"Lunas":inv.status==="pending_verification"?"Perlu verifikasi":inv.status==="cancelled"?"Dibatalkan":"Menunggu");
          top.append(title,badge);
          const details=el("p","", (inv.clientName||"Klien")+" · "+inv.clientId);
          const desc=el("p","rt-billing-description",inv.description);
          const amount=el("strong","rt-billing-amount",rupiah(inv.amount));
          const due=el("span","rt-billing-muted","Jatuh tempo: "+inv.dueDate);
          card.append(top,details,desc,amount,due);
          (inv.payments||[]).forEach(payment=>{
            const paymentLine=el("div","rt-billing-payment");
            paymentLine.append(el("span","", (payment.method==="online"?"Online":payment.method==="cash"?"Tunai":payment.method==="qris_manual"?"QRIS manual":"Transfer bank")+" · "+(payment.status==="verified"?"Terverifikasi":payment.status==="pending_verification"?"Menunggu verifikasi":payment.status==="failed"?"Gagal":"Menunggu")));
            if(payment.status==="pending_verification"){
              const verify=el("button","rt-billing-verify","Verifikasi pembayaran");
              verify.addEventListener("click",async()=>{verify.disabled=true;try{await api("/api/billing/payments/"+encodeURIComponent(payment.id)+"/verify",{method:"POST"});await refresh();}catch(e){alert(e.message);verify.disabled=false;}});
              paymentLine.append(verify);
            }
            card.append(paymentLine);
          });
          if(inv.status!=="paid"&&inv.status!=="cancelled"){
            const manual=el("button","rt-billing-secondary","Catat pembayaran manual");
            manual.addEventListener("click",async()=>{
              const method=prompt("Metode: ketik transfer, qris, atau tunai","transfer");
              const map={transfer:"bank_transfer",qris:"qris_manual",tunai:"cash"};
              if(!method||!map[method.toLowerCase()])return;
              const reference=prompt("Nomor referensi / catatan (opsional)","")||"";
              manual.disabled=true;
              try{await api("/api/billing/payments/manual",{method:"POST",body:JSON.stringify({invoiceId:inv.id,method:map[method.toLowerCase()],reference})});await refresh();}
              catch(e){alert(e.message);manual.disabled=false;}
            });
            card.append(manual);
          }
          list.append(card);
        });
      } catch(error){list.replaceChildren(el("p","rt-billing-error",error.message));}
      finally{if(button){button.disabled=false;button.textContent="Perbarui";}}
    }
    root.querySelector("[data-refresh]").addEventListener("click",async()=>{await loadClients();await refresh();});
    root.querySelector("[data-create]").addEventListener("submit",async event=>{
      event.preventDefault();
      const form=event.currentTarget,button=form.querySelector("button[type=submit]"),status=root.querySelector("[data-form-status]"),share=root.querySelector("[data-share]");
      const values=Object.fromEntries(new FormData(form).entries());
      if(!values.clientId){status.textContent="Pilih klien terlebih dahulu.";return;}
      values.amount=Number(values.amount);
      button.disabled=true;button.textContent="Menerbitkan…";status.textContent="";share.hidden=true;share.replaceChildren();
      try{
        const data=await api("/api/billing/invoices",{method:"POST",body:JSON.stringify(values)});
        const label=el("strong","","Invoice berhasil diterbitkan.");
        const link=el("a","rt-billing-link",data.publicUrl);link.href=data.publicUrl;link.target="_blank";link.rel="noopener noreferrer";
        const copy=el("button","rt-billing-secondary","Salin tautan");
        copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(data.publicUrl);copy.textContent="Tersalin";}catch(_){copy.textContent="Salin manual dari tautan";}});
        share.append(label,link,copy);share.hidden=false;form.reset();status.textContent="Invoice "+data.invoice.id+" berhasil dibuat.";
        await refresh();
      }catch(error){status.textContent=error.message;}
      finally{button.disabled=false;button.textContent="Terbitkan invoice & buat tautan";}
    });
    loadClients();
    refresh();
    return root;
  }
  window.RuangTeduhBilling={createDashboardPanel};
})();
