(() => {
  const token = new URLSearchParams(location.search).get("t") || "";
  const status = document.querySelector("[data-status]");
  const details = document.querySelector("[data-details]");
  const pay = document.querySelector("[data-pay]");
  const paymentStatus = document.querySelector("[data-payment-status]");
  const money = value => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
  let snapReady = false;
  let invoiceReady = false;
  let busy = false;

  const showError = message => {
    status.textContent = message;
    paymentStatus.textContent = "Pembayaran belum dimulai. Silakan coba kembali.";
  };
  const loadSnap = config => new Promise((resolve, reject) => {
    if (window.snap && typeof window.snap.pay === "function") { resolve(); return; }
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error("Waktu tunggu layanan Midtrans habis. Periksa koneksi internet lalu muat ulang halaman."));
    }, 20000);
    script.src = config.snapJsUrl + "?client-key=" + encodeURIComponent(config.clientKey);
    script.async = true;
    script.onload = () => {
      clearTimeout(timer);
      window.snap && typeof window.snap.pay === "function"
        ? resolve()
        : reject(new Error("Midtrans termuat, tetapi komponen Snap tidak tersedia."));
    };
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error("Gagal memuat layanan pembayaran Midtrans. Periksa koneksi internet atau pemblokir konten."));
    };
    document.head.appendChild(script);
  });

  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) {
    document.querySelector("h1").textContent = "Invoice tidak tersedia";
    status.textContent = "Tautan invoice tidak valid.";
    return;
  }

  const handleCheckout = async () => {
    if (busy) return;
    if (!invoiceReady || !snapReady || !window.snap || typeof window.snap.pay !== "function") {
      showError("Komponen pembayaran belum siap. Muat ulang halaman dan coba kembali.");
      return;
    }
    busy = true;
    pay.disabled = true;
    pay.textContent = "Menghubungi Midtrans…";
    status.textContent = "Menghubungi layanan pembayaran Sandbox. Mohon tunggu.";
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      let response;
      try {
        response = await fetch("/api/billing/public/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
          signal: controller.signal,
          cache: "no-store"
        });
      } finally {
        clearTimeout(timer);
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        throw new Error(data.message || ("Permintaan pembayaran ditolak oleh server (HTTP " + response.status + ")."));
      }
      if (!data.token) throw new Error("Server belum memberikan token pembayaran Midtrans.");
      pay.textContent = "Membuka pembayaran…";
      status.textContent = "Token pembayaran berhasil dibuat. Membuka jendela Midtrans…";
      try {
        window.snap.pay(data.token, {
        onSuccess: () => {
          paymentStatus.textContent = "Pembayaran berhasil diterima. Status lunas menunggu verifikasi notifikasi Midtrans.";
          status.textContent = "Terima kasih. Anda dapat menutup halaman ini.";
          pay.hidden = true;
        },
        onPending: () => {
          paymentStatus.textContent = "Pembayaran sedang diproses. Status akan diperbarui setelah notifikasi Midtrans diterima.";
          status.textContent = "Transaksi menunggu penyelesaian.";
          pay.disabled = false;
          pay.textContent = "Lanjutkan pembayaran";
          busy = false;
        },
        onError: () => {
          showError("Midtrans melaporkan kendala saat memproses pembayaran. Silakan coba kembali.");
          pay.disabled = false;
          pay.textContent = "Coba bayar online";
          busy = false;
        },
        onClose: () => {
          status.textContent = "Jendela pembayaran ditutup. Anda dapat melanjutkan pembayaran kapan saja.";
          pay.disabled = false;
          pay.textContent = "Coba bayar online";
          busy = false;
        }
        });
      } catch (snapError) {
        if (data.redirectUrl && /^https:\/\/app\.(sandbox\.)?midtrans\.com\//.test(data.redirectUrl)) {
          status.textContent = "Jendela pembayaran tidak dapat dibuka. Mengalihkan ke halaman pembayaran Midtrans…";
          location.assign(data.redirectUrl);
          return;
        }
        throw snapError;
      }
    } catch (error) {
      const message = error && error.name === "AbortError"
        ? "Permintaan ke server melewati batas waktu 25 detik. Periksa koneksi lalu coba lagi."
        : (error && error.message) || "Terjadi kesalahan saat menyiapkan pembayaran.";
      showError(message);
      pay.disabled = false;
      pay.textContent = "Coba bayar online";
      busy = false;
    }
  };

  // Delegated capture listener is resilient to late-rendered invoice controls.
  // It also provides an explicit status if the control is activated more than once.
  document.addEventListener("click", event => {
    const target = event.target;
    const button = target && typeof target.closest === "function" ? target.closest("[data-pay]") : null;
    if (!button || button !== pay) return;
    event.preventDefault();
    event.stopPropagation();
    handleCheckout();
  }, true);

  (async () => {
    try {
      const response = await fetch("/api/billing/public?t=" + encodeURIComponent(token), { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.message || ("Invoice tidak ditemukan (HTTP " + response.status + ")."));
      const invoice = data.invoice;
      document.querySelector("h1").textContent = "Invoice " + invoice.id;
      status.textContent = "Informasi tagihan KedaiCerita.";
      document.querySelector("[data-id]").textContent = invoice.id;
      document.querySelector("[data-client]").textContent = invoice.clientName || "Klien";
      document.querySelector("[data-description]").textContent = invoice.description || "-";
      document.querySelector("[data-due]").textContent = invoice.dueDate || "-";
      document.querySelector("[data-amount]").textContent = money(invoice.amount);

      const paid = invoice.status === "paid";
      const cancelled = invoice.status === "cancelled";
      const activePayment = (invoice.payments || []).some(item => item.status === "pending" || item.status === "pending_verification");
      paymentStatus.textContent = paid ? "Pembayaran telah lunas." : cancelled ? "Invoice telah dibatalkan." : "Status: menunggu pembayaran.";

      const configResponse = await fetch("/api/billing/config", { cache: "no-store" });
      const config = await configResponse.json().catch(() => ({}));
      const onlineEnabled = configResponse.ok && config.ok === true && config.onlineEnabled === true &&
        typeof config.clientKey === "string" && config.clientKey.length > 0 &&
        typeof config.snapJsUrl === "string" && config.snapJsUrl.startsWith("https://app.");
      if (onlineEnabled && !paid && !cancelled && !activePayment) {
        try {
          await loadSnap(config);
          snapReady = true;
        } catch (error) {
          status.textContent = error.message;
        }
      }

      details.hidden = false;
      invoiceReady = true;
      pay.hidden = paid || cancelled || activePayment || !snapReady;
      if (activePayment) {
        paymentStatus.textContent = "Ada transaksi yang masih menunggu konfirmasi. Jangan membuat transaksi baru; periksa status pembayaran terlebih dahulu.";
      } else if (!onlineEnabled && !paid && !cancelled) {
        paymentStatus.textContent = "Pembayaran online belum siap. Periksa konfigurasi Midtrans Sandbox pada Worker.";
      } else if (!snapReady && !paid && !cancelled) {
        paymentStatus.textContent = "Komponen pembayaran belum berhasil dimuat. Muat ulang halaman atau gunakan pembayaran manual.";
      }
    } catch (error) {
      document.querySelector("h1").textContent = "Invoice tidak tersedia";
      status.textContent = (error && error.message) || "Gagal memuat invoice.";
    }
  })();
})();