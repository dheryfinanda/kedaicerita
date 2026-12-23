# Audit Repositori Asesmen Klinis — 18 Desember 2026

## Ringkasan eksekutif

Audit dilakukan pada repositori `dheryyifnanda/asesmen-klinis-app`. Snapshot sebelum perbaikan adalah commit `e3cf92f4ae7d48088be8c6bcdc36509e0208e80a`; perbaikan HTP digabungkan melalui PR #641 sebagai commit `e5ac78866fe8a7c5096189ac897a202db88735b8`.

Pemetaan recursive tree berhasil tanpa truncation dan menemukan 302 entri tree. Pemeriksaan difokuskan pada workflow CI/CD, Worker Cloudflare, konfigurasi runtime, jalur penyimpanan dan audit Sesi Menggambar/HTP, gerbang AI klinis, aset produksi, serta regression suite. Ini adalah audit berbasis inventaris penuh dan pengujian otomatis menyeluruh dengan pemeriksaan mendalam pada subsistem berisiko tinggi; bukan klaim membaca manual setiap baris dari setiap file.

**Status hasil:** perbaikan HTP sudah tergabung ke `main`; 774 tes repositori lulus; job synthetic provider lulus; deployment produksi Cloudflare berhasil; domain utama dan `www` melaporkan Worker API v1.44.

## Temuan utama dan perbaikan

### P1 — Penanda audit submit dan review HTP tercampur

Sebelum perbaikan, satu field `auditCommitPending` dipakai untuk dua jenis transaksi. Jalur pembacaan hasil dapat memperlakukan audit review yang tertunda sebagai audit pengiriman klien. Sebaliknya, endpoint review dapat memperlakukan audit submit yang tertunda sebagai audit review, mengembalikan status tertunda tanpa menjalankan tindakan review yang diminta. Jalur pembacaan juga menulis ulang seluruh record KV yang dibaca; penulisan dari snapshot lama berpotensi menimpa perubahan SOAP, status, atau approval dari review paralel.

Dampaknya meliputi inkonsistensi riwayat audit, review yang tertahan, dan risiko kehilangan perubahan klinis ketika operasi berdekatan terjadi.

**Perbaikan pada `drawing-session-worker.js`:**
- Penanda transaksi baru memiliki jenis eksplisit `submission` atau `review`.
- Record lama tetap didukung melalui identifikasi operation ID `htp-submit:` dan `htp-review:`.
- Jalur review merekonsiliasi audit submit yang tertunda terlebih dahulu, lalu melanjutkan tindakan review yang diminta; audit review tertunda direkonsiliasi sebagai review.
- Identitas reviewer asli disimpan bersama penanda review untuk menjaga atribusi audit pada retry.
- Jalur GET menyimpan tanda acknowledgement di key KV terpisah dan tidak lagi menulis ulang record klinis. Penghapusan penanda pada respons hanya memengaruhi proyeksi baca; record otoritatif dibersihkan oleh transaksi review yang memegang lease.
- Operation ID tetap idempotent. Jenis operasi yang tidak dikenali ditolak secara fail-closed.

### P1 — Pengujian gangguan audit tidak menguji kondisi yang dimaksud

Fixture sebelumnya mengaktifkan kegagalan audit sebelum klien mengirim sesi. Akibatnya, tes yang dimaksudkan untuk memverifikasi kegagalan audit review sebenarnya gagal di tahap submit dan menghasilkan identitas sesi yang tidak valid. Fixture commit-failure juga mengaktifkan gangguan pada fase submit, bukan pada commit review.

Fixture dibuat dapat mengaktifkan/mematikan kegagalan pada tahap transaksi yang tepat. Regression tests tambahan mencakup:
- audit review gagal sebelum perubahan disimpan;
- audit commit review gagal setelah perubahan persisten dan berhasil direkonsiliasi tanpa mutasi ganda;
- audit submit tertunda direkonsiliasi sebelum review baru dijalankan;
- pembacaan hasil tidak mengubah record KV dan tidak menggandakan event audit;
- marker review tidak pernah dikonsumsi sebagai marker submit.

## Validasi setelah perbaikan

Pada commit merge `e5ac78866fe8a7c5096189ac897a202db88735b8`:

| Pemeriksaan | Hasil |
|---|---:|
| Repository validation / Node test suite | 774 lulus, 0 gagal |
| Sesi Menggambar — unit tests | 31 lulus, 0 gagal |
| Drawing provider synthetic — live-synthetic | Lulus |
| AI governance unit tests | Lulus |
| Deterministic clinical draft checks | Lulus |
| Syntax and fixtures | Lulus |
| Cloudflare Workers preview build untuk PR #641 | Lulus |

Tidak ada data klien riil yang digunakan pada regression/synthetic tests. Perubahan tidak menyentuh perhitungan skoring, norma, interpretasi klinis, isi kuesioner, consent klien, atau keputusan final profesional.

## Deployment dan konfigurasi produksi

- PR #641 tergabung ke `main` pada 18 Desember 2026.
- Job deploy pada workflow Repository validation berhasil memverifikasi Cloudflare account/token, mengunggah Worker dan aset, lalu menjalankan smoke test produksi.
- Smoke test menerima `/api/version` dengan `version: 1.44` pada domain `asesmenklinis.my.id` dan `www.asesmenklinis.my.id`.
- Smoke test juga memverifikasi shell aplikasi v1.44, menu dashboard, 25 sesi kuesioner, alur K1/K2, laporan HIV tujuh bagian, SOAP, navigasi responsif, dan aset inti.
- Setelah deploy, secret Worker `CLOUDFLARE_API_TOKEN` yang tidak direferensikan kode Worker dihapus. Token deployment tetap digunakan melalui GitHub Actions secret; pemeriksaan token dan deployment pada workflow berhasil. Penghapusan diverifikasi pada Worker aktif.
- Versi Worker aktif setelah pembersihan secret memakai 100% traffic dan tetap memiliki APP_VERSION `1.44`; binding KV `ASESMEN_KV`, R2 `DRAWING_PHOTOS`, Workers AI `AI`, dan Durable Object `CLIENT_ACCESS_LOCKS` tetap tersedia.

## Pengaman klinis dan privasi yang dipertahankan

Konfigurasi produksi tetap fail-closed: `DPA_APPROVED_PROVIDERS`, `CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS`, dan `CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS` kosong; persetujuan dan validasi model Cloudflare untuk pemrosesan klinis tetap `false`. Tidak ada provider klinis yang diaktifkan dengan melewati DPA, lisensi, validasi teknis/model, consent per klien, sanitasi, HMAC, checkpoint, atau review profesional.

Secret `CLOUDFLARE_API_TOKEN` tidak diperlukan oleh runtime aplikasi. Secret tersebut harus dikelola sebagai GitHub Actions secret untuk deployment, bukan sebagai Worker secret.

## Risiko tersisa dan batas audit

1. **Biaya Copilot umum:** konfigurasi produksi masih mengatur Cloudflare Workers AI sebagai provider utama dan OpenRouter sebagai fallback serta layanan pencarian web. OpenRouter memerlukan secret API dan dapat menimbulkan biaya provider. Perilaku ini sesuai konfigurasi dan dokumentasi saat audit, bukan kegagalan CI; pengubahan ke Cloudflare-only akan menonaktifkan fallback/pencarian web OpenRouter dan perlu diputuskan sebagai perubahan produk tersendiri.
2. **Pengujian perangkat:** smoke test HTTP dan validasi aset lulus, tetapi audit ini tidak melakukan pengujian manual pada perangkat Android/WebView fisik untuk kamera, unggah foto, push notification, dan perilaku cache PWA.
3. **End-to-end data klinis:** tidak dilakukan transaksi dengan data klien riil. Pengujian integrasi produksi terhadap siklus klien → submit → review → approval → laporan tetap harus menggunakan fixture sintetis terisolasi dan persetujuan operasional yang sesuai.
4. **Cakupan pembacaan:** seluruh tree dipetakan dan rangkaian test/validation CI dijalankan; pemeriksaan manual difokuskan pada Worker, audit HTP, konfigurasi AI/privacy, dan workflow deploy. Audit ini bukan sertifikasi keamanan, validasi psikometrik, atau validasi klinis instrumen.

Tidak ada nilai secret, API key, token, identitas, atau data asesmen klien yang dimasukkan ke laporan ini.

## Addendum — audit lanjutan 19 Desember 2026

### Perbaikan penghapusan data klien — PR #645

Audit jalur penghapusan klien menemukan namespace yang belum tercakup pada daftar penghapusan sebelumnya. Perbaikan digabung melalui PR #645 (merge commit `5ddd21698090823cbea97788ed78c313adcd1ec2`):

- Menghapus record asesmen dua sesi di namespace `clinical-assessment:<clientId>:`, termasuk draft dan hasil selesai.
- Memindai key undangan asesmen yang di-hash dan hanya menghapus undangan yang record-nya menunjuk ke `clientId` yang sedang dihapus.
- Menghapus arsip TAT dan SSCT Sesi 25.
- Menolak melaporkan sukses jika record undangan tidak dapat dibaca, agar penghapusan tidak diam-diam meninggalkan akses yang tidak dapat diatribusikan.
- Menambahkan dua regression tests sintetis: cakupan penghapusan semua jenis record di atas serta perlindungan agar undangan milik klien lain tidak ikut terhapus; record undangan rusak harus menggagalkan proses dengan status error dan mempertahankan registry klien untuk retry.

Validasi pada commit merge berhasil. Workflow Repository validation menjalankan suite `node --test tests/*.test.js tests/*.test.mjs` dan job berakhir sukses. AI governance tests juga sukses. Job deployment Cloudflare Workers sukses, termasuk langkah verifikasi domain produksi. Cloudflare mencatat Worker version **1147** sebagai deployment terbaru dengan **100% traffic**. Perubahan ini tidak mengubah perhitungan skoring, norma, interpretasi, atau isi instrumen.

### P1 tersisa — concurrent write pada riwayat sesi klinis konselor

Pemeriksaan lanjutan terhadap `handleClinicalSessionSave` menemukan pola read-modify-write pada satu key KV `clinical-sessions:<clientId>`:

1. Request membaca seluruh array sesi dari KV.
2. Request membangun revisi dari snapshot tersebut melalui `buildClinicalSessionRevision`.
3. Request menulis kembali seluruh array ke key yang sama.

Jalur ini belum memakai transaksi Durable Object atau mekanisme compare-and-swap yang mengikat pembacaan dan penulisan. Dua request konselor yang berdekatan untuk klien yang sama dapat membaca snapshot identik; penulisan request terakhir berpotensi menimpa revisi yang dibuat request pertama. Ini adalah **risiko kehilangan update yang teridentifikasi dari struktur kode**, bukan insiden kehilangan data yang sudah dibuktikan pada produksi.

**Keputusan audit:** belum mengubah jalur simpan ini dengan mutex ber-lease sederhana. Lease yang kedaluwarsa tidak cukup sebagai fencing terhadap worker lama yang terlambat melanjutkan penulisan KV, sehingga dapat memberi rasa aman palsu. Perbaikan harus dirancang dengan serialisasi otoritatif dan strategi pemulihan yang konsisten (misalnya transaksi Durable Object yang menyimpan state/revision otoritatif, atau model append-only dengan pointer/revision yang dapat diverifikasi), disertai migrasi kompatibel, pengujian dua penulis simultan, retry, crash di antara commit dan proyeksi KV, serta pembacaan riwayat.

Sampai mekanisme tersebut selesai dan lolos uji, simpan sesi konselor tidak boleh dianggap terbukti aman terhadap dua penyimpanan simultan. Pengguna disarankan menghindari membuka dan menyimpan sesi klinis yang sama dari dua tab/perangkat pada waktu bersamaan. Ini bukan alasan untuk menghapus atau mengubah riwayat sesi yang sudah ada.

### Batas validasi lanjutan

- Deployment Worker version 1147 telah terkonfirmasi melalui daftar deployment Cloudflare, dengan 100% traffic pada versi tersebut.
- Pemeriksaan HTTP eksternal langsung dari eksekutor Cloudflare tidak dapat dilakukan karena eksekutor tersebut hanya mengizinkan akses ke Cloudflare API. Status smoke test domain diambil dari job GitHub Actions deployment, yang berakhir sukses.
- Pengujian perangkat Android fisik, kamera, push notification, dan pemulihan cache PWA tetap belum diverifikasi.
