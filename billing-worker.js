function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function money(value) { return Number.isSafeInteger(value) && value > 0 && value <= 1000000000; }
function clean(value, max = 180) { return String(value == null ? "" : value).trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, max); }
async function sha512(value) {
  const digest = await crypto.subtle.digest("SHA-512", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
async function ledger(env, path, method = "GET", body) {
  if (!env.CLIENT_ACCESS_LOCKS) throw new Error("CLIENT_ACCESS_LOCKS binding belum dikonfigurasi.");
  const url = new URL("https://billing-ledger.internal" + path);
  const operationTypes = {
    "GET /invoices": "billing_invoices_list",
    "POST /invoices": "billing_invoice_create",
    "GET /public": "billing_invoice_public",
    "POST /payments/manual": "billing_payment_manual",
    "POST /payments/verify": "billing_payment_verify",
    "POST /payments/online": "billing_payment_online",
    "POST /payments/redirect": "billing_payment_redirect",
    "POST /payments/failed": "billing_payment_failed",
    "POST /payments/webhook": "billing_payment_webhook"
  };
  const type = operationTypes[method + " " + url.pathname];
  if (!type) throw new Error("Operasi Billing tidak dikenal.");
  const payload = { type, ...(body || {}) };
  if (url.pathname === "/public") payload.hash = url.searchParams.get("hash") || "";
  const id = env.CLIENT_ACCESS_LOCKS.idFromName("ruangteduh-billing-ledger");
  const stub = env.CLIENT_ACCESS_LOCKS.get(id);
  return stub.fetch("https://client-access-lock/billing", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
  });
}
async function ledgerJson(env, path, method, body) {
  const response = await ledger(env, path, method, body);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(data.message || "Penyimpanan Billing gagal.");
  return data;
}

export function createBillingApi({ jsonResponse, readJson, authenticateCounselor, validClientId, sha256Hex }) {
  async function handle(request, url, env) {
    const path = url.pathname;
    const method = request.method;

    if (path === "/api/billing/invoices" && method === "GET") {
      const actor = await authenticateCounselor(request, env);
      if (!actor || actor.role !== "counselor") return jsonResponse({ ok: false, message: "Akses Billing hanya tersedia untuk Owner/Peer Counselor." }, 403);
      try { return jsonResponse(await ledgerJson(env, "/invoices")); }
      catch (error) { return jsonResponse({ ok: false, message: error.message }, 503); }
    }

    if (path === "/api/billing/invoices" && method === "POST") {
      const actor = await authenticateCounselor(request, env);
      if (!actor || actor.role !== "counselor") return jsonResponse({ ok: false, message: "Akses Billing hanya tersedia untuk Owner/Peer Counselor." }, 403);
      const parsed = await readJson(request, 8192);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const body = parsed.body || {};
      const clientId = clean(body.clientId, 40).toUpperCase();
      const clientNameInput = clean(body.clientName, 160);
      const description = clean(body.description, 180);
      const amount = Number(body.amount);
      const dueDate = clean(body.dueDate, 10);
      if (!validClientId(clientId)) return jsonResponse({ ok: false, message: "ID klien tidak valid." }, 400);
      if (!description) return jsonResponse({ ok: false, message: "Deskripsi layanan wajib diisi." }, 400);
      if (!money(amount)) return jsonResponse({ ok: false, message: "Nominal harus berupa Rupiah positif dan maksimal Rp1.000.000.000." }, 400);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate + "T00:00:00Z")) || new Date(dueDate + "T00:00:00Z").toISOString().slice(0, 10) !== dueDate) {
        return jsonResponse({ ok: false, message: "Tanggal jatuh tempo tidak valid." }, 400);
      }
      let client;
      try { client = JSON.parse(await env.ASESMEN_KV.get("client:" + clientId) || "null"); } catch (_) {}
      if (!client) return jsonResponse({ ok: false, message: "Klien tidak ditemukan pada database KedaiCerita." }, 404);
      const clientName = clean(client.clientName || clientNameInput, 160);
      if (!clientName) return jsonResponse({ ok: false, message: "Nama klien wajib diisi jika belum tersedia pada data klien." }, 400);
      const token = randomToken();
      const invoiceId = "INV-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + randomToken().slice(0, 8).toUpperCase();
      const invoice = {
        id: invoiceId, clientId, clientName,
        description, amount, currency: "IDR", dueDate,
        note: clean(body.note, 500), status: "pending",
        createdAt: new Date().toISOString(), createdBy: clean(actor.user || "konselor", 120),
        payments: []
      };
      try {
        await ledgerJson(env, "/invoices", "POST", { invoice, tokenHash: await sha256Hex(token) });
        const publicUrl = new URL("/billing.html?t=" + encodeURIComponent(token), request.url).toString();
        try { await env.ASESMEN_KV.put("audit:billing:" + invoiceId, JSON.stringify({ action: "create_invoice", actor: invoice.createdBy, at: invoice.createdAt, clientId })); } catch (_) {}
        return jsonResponse({ ok: true, invoice: { ...invoice, publicUrl }, publicUrl }, 201);
      } catch (error) { return jsonResponse({ ok: false, message: error.message }, 503); }
    }

    if (path === "/api/billing/config" && method === "GET") {
      const production = String(env.MIDTRANS_ENV || "sandbox").toLowerCase() === "production";
      const configured = Boolean(env.MIDTRANS_SERVER_KEY && env.MIDTRANS_SIGNATURE_KEY && env.MIDTRANS_CLIENT_KEY);
      return jsonResponse({
        ok: true,
        onlineEnabled: configured,
        manualEnabled: true,
        clientKey: configured ? env.MIDTRANS_CLIENT_KEY : null,
        snapJsUrl: production
          ? "https://app.midtrans.com/snap/snap.js"
          : "https://app.sandbox.midtrans.com/snap/snap.js"
      });
    }

    if (path === "/api/billing/public" && method === "GET") {
      const token = clean(url.searchParams.get("t"), 100);
      if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return jsonResponse({ ok: false, message: "Tautan invoice tidak valid." }, 400);
      try {
        const data = await ledgerJson(env, "/public?hash=" + encodeURIComponent(await sha256Hex(token)));
        return jsonResponse({ ok: true, invoice: data.invoice });
      } catch (error) { return jsonResponse({ ok: false, message: error.message || "Invoice tidak ditemukan." }, 404); }
    }

    if (path === "/api/billing/payments/manual" && method === "POST") {
      const actor = await authenticateCounselor(request, env);
      if (!actor || actor.role !== "counselor") return jsonResponse({ ok: false, message: "Akses Billing hanya tersedia untuk Owner/Peer Counselor." }, 403);
      const parsed = await readJson(request, 4096);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const body = parsed.body || {};
      const methodName = clean(body.method, 32);
      if (!["bank_transfer", "qris_manual", "cash"].includes(methodName)) return jsonResponse({ ok: false, message: "Metode pembayaran manual tidak valid." }, 400);
      try {
        const result = await ledgerJson(env, "/payments/manual", "POST", {
          paymentId: "PAY-" + randomToken().slice(0, 18), invoiceId: clean(body.invoiceId, 60), method: methodName,
          reference: clean(body.reference, 100), actor: clean(actor.user || "konselor", 120)
        });
        return jsonResponse(result, 201);
      } catch (error) { return jsonResponse({ ok: false, message: error.message }, 400); }
    }

    const verifyMatch = path.match(/^\/api\/billing\/payments\/([A-Za-z0-9_-]{8,80})\/verify$/);
    if (verifyMatch && method === "POST") {
      const actor = await authenticateCounselor(request, env);
      if (!actor || actor.role !== "counselor") return jsonResponse({ ok: false, message: "Akses Billing hanya tersedia untuk Owner/Peer Counselor." }, 403);
      try {
        const result = await ledgerJson(env, "/payments/verify", "POST", { paymentId: verifyMatch[1], actor: clean(actor.user || "konselor", 120) });
        try { await env.ASESMEN_KV.put("audit:billing:payment:" + verifyMatch[1], JSON.stringify({ action: "verify_manual_payment", actor: clean(actor.user || "konselor", 120), at: new Date().toISOString() })); } catch (_) {}
        return jsonResponse(result);
      } catch (error) { return jsonResponse({ ok: false, message: error.message }, 400); }
    }

    if (path === "/api/billing/public/checkout" && method === "POST") {
      const parsed = await readJson(request, 2048);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const token = clean((parsed.body || {}).token, 100);
      if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return jsonResponse({ ok: false, message: "Tautan invoice tidak valid." }, 400);
      if (!env.MIDTRANS_SERVER_KEY || !env.MIDTRANS_SIGNATURE_KEY || !env.MIDTRANS_CLIENT_KEY) return jsonResponse({ ok: false, message: "Pembayaran online belum diaktifkan. Pengelola perlu mengonfigurasi Server Key, Signature Secret Key, dan Client Key Midtrans." }, 503);
      let invoice;
      try { invoice = (await ledgerJson(env, "/public?hash=" + encodeURIComponent(await sha256Hex(token)))).invoice; }
      catch (_) { return jsonResponse({ ok: false, message: "Invoice tidak ditemukan atau sudah tidak tersedia." }, 404); }
      if (invoice.status === "paid" || invoice.status === "cancelled") return jsonResponse({ ok: false, message: "Invoice sudah lunas atau dibatalkan." }, 409);
      const orderId = "RT-" + invoice.id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 38) + "-" + randomToken().slice(0, 6);
      const paymentId = "PAY-" + randomToken().slice(0, 16);
      try {
        await ledgerJson(env, "/payments/online", "POST", { invoiceId: invoice.id, paymentId, orderId, amount: invoice.amount });
        const production = String(env.MIDTRANS_ENV || "sandbox").toLowerCase() === "production";
        const endpoint = production ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Accept": "application/json", "Content-Type": "application/json", "Authorization": "Basic " + btoa(env.MIDTRANS_SERVER_KEY + ":") },
          body: JSON.stringify({ transaction_details: { order_id: orderId, gross_amount: invoice.amount }, item_details: [{ id: invoice.id.slice(0, 50), price: invoice.amount, quantity: 1, name: invoice.description.slice(0, 50) }], customer_details: { first_name: invoice.clientName.slice(0, 50) } })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.redirect_url || !result.token) {
          await ledgerJson(env, "/payments/failed", "POST", { paymentId, reason: "midtrans_request_failed" }).catch(() => {});
          return jsonResponse({ ok: false, message: "Midtrans belum dapat membuat token pembayaran Snap. Periksa konfigurasi akun dan kredensial." }, 502);
        }
        await ledgerJson(env, "/payments/redirect", "POST", { paymentId, redirectUrl: result.redirect_url });
        return jsonResponse({ ok: true, token: result.token, redirectUrl: result.redirect_url });
      } catch (error) {
        // A network/ledger failure after creating the pending row must not lock
        // the invoice forever. Mark this attempt failed so a fresh checkout can
        // be created; the Midtrans webhook remains authoritative for settlement.
        await ledgerJson(env, "/payments/failed", "POST", {
          paymentId,
          reason: error && error.name === "AbortError" ? "midtrans_request_timeout" : "checkout_initialization_failed"
        }).catch(() => {});
        return jsonResponse({ ok: false, message: "Pembayaran belum dapat disiapkan. Percobaan ini dibatalkan; silakan muat ulang invoice dan coba kembali. " + (error && error.message ? error.message : "") }, 502);
      }
    }

    if (path === "/api/billing/webhook/midtrans" && method === "POST") {
      const parsed = await readJson(request, 16384);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const body = parsed.body || {};
      if (!env.MIDTRANS_SIGNATURE_KEY || !body.order_id || !body.status_code || !body.gross_amount || !body.signature_key) {
        return jsonResponse({ ok: false, message: "Notifikasi pembayaran tidak dapat diverifikasi." }, 401);
      }
      const expected = await sha512(String(body.order_id) + String(body.status_code) + String(body.gross_amount) + env.MIDTRANS_SIGNATURE_KEY);
      if (expected.toLowerCase() !== String(body.signature_key).toLowerCase()) return jsonResponse({ ok: false, message: "Signature notifikasi tidak valid." }, 401);
      const successful = String(body.status_code) === "200" &&
        (body.transaction_status === "settlement" || (body.transaction_status === "capture" && body.fraud_status === "accept"));
      try {
        await ledgerJson(env, "/payments/webhook", "POST", {
          orderId: clean(body.order_id, 80), successful,
          grossAmount: Number(String(body.gross_amount).split(".")[0]),
          transactionId: clean(body.transaction_id, 100),
          paymentType: clean(body.payment_type, 40),
          transactionStatus: clean(body.transaction_status, 40)
        });
        return jsonResponse({ ok: true });
      } catch (error) { return jsonResponse({ ok: false, message: error.message }, 400); }
    }

    return null;
  }

  return { handle };
}

