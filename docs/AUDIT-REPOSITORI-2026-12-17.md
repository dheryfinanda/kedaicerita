# Audit repositori Asesmen Klinis — 17 Desember 2026

## Ringkasan

Audit ini dilakukan terhadap repositori `dheryyifnanda/asesmen-klinis-app`, branch `main`, pada snapshot `6fd0db156f97e262d8ff9293d935670a8114c084` (16 Desember 2026). Pemetaan struktur menemukan 264 file terlacak. Pemeriksaan mendalam difokuskan pada workflow GitHub Actions, konfigurasi Cloudflare Worker, kebijakan AI, modul Sesi Menggambar, kontrol privasi, dan pengujian terkait. Ini bukan klaim bahwa setiap baris dari seluruh 264 file telah diuji secara manual.

## Temuan prioritas

### P0 — Deployment GitHub Actions gagal

Workflow `Repository validation` menjalankan seluruh pemeriksaan validasi dan job `validate` berhasil pada run 49845284820. Pemeriksaan yang berhasil mencakup sintaks JavaScript, regression tests, synthetic provider validation, 317 referensi DOM, 7 aset lokal, dan 28 rute API.

Job deploy pada run yang sama gagal di langkah verifikasi akses Cloudflare. Respons API menunjukkan kode 9109 (`Unauthorized to access requested resource`) saat token mencoba mengakses account yang dikonfigurasi. Deployment dan smoke test produksi sesudahnya dilewati.

Workflow deploy terpisah (run 49845284890) juga gagal dengan Wrangler error 10000 pada operasi Worker `asesmen-klinis-app`. Secret token ada, tetapi kredensial itu tidak memiliki akses/izin efektif yang dibutuhkan untuk deployment pada account tersebut.

**Perbaikan pada branch audit:**
- ID account Cloudflare yang telah diverifikasi ditetapkan langsung pada job deploy utama. Dengan demikian, GitHub Actions tidak lagi bergantung pada secret kedua `CLOUDFLARE_ACCOUNT_ID` yang dapat kosong atau tidak sinkron.
- Workflow deploy sekunder diubah menjadi manual-only; deployment otomatis setelah validasi hanya dimiliki job deploy pada `.github/workflows/main.yml`. Ini menghindari dua workflow yang bersaing pada setiap push.
- Wrangler pada workflow manual dipatok ke versi `4.171.0`, sama dengan versi yang dipakai job deploy utama.

**Masih memerlukan tindakan pemilik:** secret repository GitHub `CLOUDFLARE_API_TOKEN` harus diganti dengan token Cloudflare yang aktif, memiliki akses ke account produksi yang benar, dan izin Workers Scripts Write yang diperlukan untuk upload/deploy. Nilai secret tidak dapat dibaca atau diperbarui melalui koneksi GitHub yang tersedia di audit ini. Jangan menaruh token di source code, issue, atau chat. Sampai token valid, deployment belum dapat diselesaikan dan belum boleh dinyatakan berhasil.

### P1 — Dokumen proyek tidak sinkron dengan aplikasi

- README menyatakan rilis 1.43, sedangkan validasi repositori mengunci Worker, frontend, dan Android pada versi 1.44.
- README memiliki klaim yang saling bertentangan tentang boleh/tidaknya data kesehatan klien dikirim ke Copilot.
- README menyebut Gemini dapat digunakan untuk inferensi klinis dan menyebut konfigurasi provider klinis aktif, padahal kebijakan Worker mengecualikan Gemini dan konfigurasi produksi menonaktifkan provider eksternal.
- Bagian Sesi Menggambar README masih menggambarkan susunan lama tiga provider (Llama Vision/Anthropic/OpenAI), tidak sesuai dengan implementasi sekarang.

**Perbaikan pada branch audit:** README diselaraskan ke versi 1.44, kebijakan Copilot umum diperjelas (tidak mengirim data klien), dan alur gambar ditulis sesuai pemisahan Qwen visual-only serta OpenAI text-only. Klaim aktivasi klinis yang tidak didukung kode dihapus/diperbaiki.

### P1 — Nama flag persetujuan Cloudflare tidak konsisten

Endpoint status klinis membaca `AI_CLOUDFLARE_CLINICAL_APPROVED`, sedangkan konfigurasi Worker dan pemeriksaan runtime menggunakan `AI_CLINICAL_CLOUDFLARE_APPROVED`. Akibatnya, endpoint status dapat melaporkan provider tertahan walaupun flag kanonis sudah disetujui. Perbedaan nama ini diperbaiki pada `worker.js` di branch audit dan ditambahkan regression test agar tidak kembali.

### P1 — Jalur AI klinis belum terpasang/diaktifkan sepenuhnya

- Konfigurasi produksi mempertahankan `AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false`.
- Persetujuan/lisensi Qwen, validasi model dan persetujuan Cloudflare, serta persetujuan dan validasi OpenAI pada Sesi Menggambar masih false. API karena itu melaporkan pemrosesan otomatis tidak tersedia dan menolak AI consent yang meminta pemrosesan otomatis.
- Implementasi Sesi Menggambar sudah memisahkan tugas: Qwen menerima gambar untuk deskripsi visual dan transkripsi tulisan; OpenAI menerima teks deskripsi Qwen serta jawaban yang disanitasi, tanpa gambar asli.
- Adapter OpenAI klinis terpisah tersedia sebagai kandidat, tetapi belum terhubung ke router Worker produksi; status router menyatakan `integrationImplemented:false`.

Status tersebut bukan alasan untuk membuka flag secara paksa. Sebelum pengaktifan, pemilik perlu memverifikasi DPA/ketentuan pemrosesan, lokasi data, retensi, subprosesor, lisensi model, pemberitahuan, serta persetujuan spesifik klien. Gemini tetap dikecualikan dari inferensi klinis sesuai kebijakan proyek saat ini.

### P2 — Kontrol yang tampak telah tersedia

- Konfigurasi Worker menunjukkan aset statis, penyimpanan KV, R2 foto, Durable Object untuk lock, binding Workers AI dan jadwal Cron telah terpasang pada deployment aktif.
- Modul gambar membatasi penerbitan tautan ke konselor, review foto/hasil ke psikolog, dan penggunaan tautan satu kali; hasil baru dapat masuk laporan terintegrasi setelah persetujuan psikolog.
- Validasi unggahan memeriksa tipe dan isi berkas, termasuk penolakan foto terpotong/spoofed.
- `.assetsignore` mengecualikan file server, tes, konfigurasi, dan dokumentasi internal dari static assets publik.

Temuan di atas membuktikan konfigurasi dan pengujian kode yang diperiksa, bukan pengujian klinis atau validasi semua skenario UI pada perangkat nyata.

## Status produksi yang diverifikasi

Worker `asesmen-klinis-app` masih terdaftar pada Cloudflare dan deployment aktif terakhir yang terlihat dibuat 16 Desember 2026 pukul 20:13 WIB. Domain produksi terhubung. Deployment ini lebih lama daripada commit GitHub terbaru yang diperiksa, sehingga kode terbaru belum boleh dianggap sudah terpasang di produksi. Percobaan membuka endpoint versi produksi melalui pemeriksa web tidak berhasil; verifikasi versi produksi akan diulang oleh smoke test setelah kredensial deploy valid.

## Berkas yang diubah pada branch audit

1. `README.md` — menyelaraskan versi dan pernyataan AI/privasi.
2. `.github/workflows/main.yml` — menghapus dependensi terhadap secret account ID kedua yang tidak diperlukan dan memperjelas pesan ketika token tidak memiliki akses ke account.
3. `.github/workflows/deploy-cloudflare.yml` — menjadikannya workflow manual-only dan mematok versi Wrangler.
4. `worker.js` — menyamakan pembacaan flag persetujuan Cloudflare dengan nama kanonis.
5. `tests/clinical-ai-routing.test.js` — menambahkan regression test untuk mencegah perbedaan nama flag.
6. `docs/AUDIT-REPOSITORI-2026-12-17.md` — laporan temuan dan tindak lanjut.

## Verifikasi lanjutan yang belum selesai

- Menjalankan GitHub Actions pada branch/PR setelah perubahan.
- Memperbarui secret `CLOUDFLARE_API_TOKEN` di GitHub dengan token berizin benar; menjalankan ulang deployment dan smoke test domain/API/aset.
- Menguji alur end-to-end klien → unggah tiga foto → penyimpanan R2/KV → daftar hasil psikolog → review dan approval → laporan terintegrasi.
- Melakukan uji perangkat Android/WebView/PWA setelah deployment.
- Mengintegrasikan OpenAI klinis ke router hanya setelah gerbang persetujuan dan tata kelola diselesaikan.

Tidak ada API key, token, identitas klien, atau data asesmen yang dicatat dalam laporan ini.


---

## Addendum verifikasi dan hardening — 17 Desember 2026

Pemeriksaan lanjutan dilakukan terhadap branch `main` pada commit `5fd6c297d5580ea7345606b46615c129b90e6f09`, riwayat GitHub Actions terbaru, konfigurasi live Cloudflare, dan bundle Worker yang aktif.

### Temuan dan tindakan yang sudah diverifikasi

1. **CI valid, deploy produksi terblokir oleh otorisasi token.** Pada run `49969300794`, job `validate` selesai berhasil. Pemeriksaan sintaks, rangkaian regression test, synthetic-only validation, serta pemeriksaan 317 referensi DOM, 7 aset, dan 28 rute API lolos. Job deploy berhenti pada verifikasi account Cloudflare dengan error API 9109. Token berstatus aktif pada endpoint verifikasi, tetapi tidak mempunyai akses efektif ke account produksi yang dikonfigurasi. Deploy dan smoke test produksi tidak dijalankan.

2. **Kode produksi tertinggal dari `main`.** Bundle Worker yang saat pemeriksaan diambil langsung dari Cloudflare berukuran sekitar 579 KB dan masih memuat nama flag lama `AI_CLOUDFLARE_CLINICAL_APPROVED`. Kode `worker.js` pada `main` sudah menggunakan nama kanonis `AI_CLINICAL_CLOUDFLARE_APPROVED`; regression test `tests/clinical-ai-routing.test.js` mengunci kesesuaian tersebut. Karena deploy GitHub gagal, perbaikan sumber itu belum dibuktikan aktif di produksi. Flag klinis produksi tetap tertutup (`AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false`, persetujuan Cloudflare/OpenAI dan validasi model belum lengkap); gerbang ini tidak diubah.

3. **Binding kredensial deployment yang tidak terpakai dihapus.** Konfigurasi Worker produksi sebelumnya memiliki secret binding `CLOUDFLARE_API_TOKEN`, meski bundle aktif dan kode Worker di `main` tidak merujuknya. Binding secret tersebut sudah dihapus melalui Cloudflare API pada 17 Desember 2026. Pemeriksaan ulang `/settings` memastikan `CLOUDFLARE_API_TOKEN` tidak lagi terdaftar. Tindakan ini tidak mengubah secret GitHub Actions dan tidak mengungkap nilai token. Versi/deployment API sesudah tindakan itu hanya mencatat perubahan secret binding, bukan deploy kode aplikasi terbaru.

4. **Resource binding cocok dengan `wrangler.toml`.** Namespace KV `ASESMEN_KV`, bucket R2 `ruangteduh-sesi-menggambar`, dan Durable Object class `ClientAccessLock` tersedia pada account yang benar dan ID binding produksinya sesuai konfigurasi. Bucket preview juga tersedia. Zone `asesmenklinis.my.id` berstatus aktif. Ini memverifikasi resource dan konfigurasi, bukan pengujian transaksi end-to-end data klien.

5. **Pemeriksaan workflow.** Delapan workflow GitHub yang diperiksa menggunakan major action yang diperbarui; test `github-workflow-action-versions.test.js` sudah memeriksa agar action lama tidak kembali. PR #539 masih terbuka, tetapi perubahan pada tiga area diff-nya (pengecualian modul server dari static assets, fixture PII sintetis untuk uji sanitasi HTP, dan urutan provider) sudah terlihat pada `main`; PR tersebut tidak digabungkan ulang secara paksa.

### Hardening workflow yang sudah digabungkan

PR #541 sudah digabungkan setelah seluruh pemeriksaan CI PR lulus. Implementasinya menyatukan pemeriksaan token Cloudflare untuk workflow deploy otomatis dan manual melalui `.github/scripts/verify-cloudflare-token.sh`, memperjelas pesan ketika token aktif tidak memiliki cakupan account/Workers Editor, dan memeriksa sintaks skrip. Job deploy otomatis memiliki deteksi perubahan: perubahan yang hanya menyentuh Markdown, dokumentasi, tes, Android, atau file workflow tidak menjalankan deploy produksi. Validasi tetap berjalan untuk seluruh perubahan.

### Batasan yang masih menghalangi penyelesaian produksi

- Pemilik perlu memperbarui GitHub Actions secret `CLOUDFLARE_API_TOKEN` dengan API token Cloudflare yang mempunyai cakupan account produksi dan hak **Workers Editor** untuk Worker `asesmen-klinis-app` (atau template **Edit Cloudflare Workers**). Token harus disimpan hanya sebagai GitHub Actions secret, bukan Worker secret atau source code.
- Setelah secret diperbaiki, jalankan ulang job deploy yang gagal atau workflow manual, lalu pastikan smoke test versi API, aset statis, rute privat, KV/R2, dan PWA berhasil.
- Pemeriksaan URL produksi langsung dari lingkungan audit ini tidak dapat mengambil `/api/version`; smoke test workflow juga dilewati saat deploy gagal.
- Belum dilakukan uji perangkat Android/WebView/PWA dan transaksi end-to-end dengan data sintetis di produksi.
- Audit ini luas dan berbasis pemetaan seluruh tree, workflow, test suite, kode Worker utama dan subsistem berisiko tinggi. Ini bukan klaim inspeksi manual setiap baris dari seluruh file atau validasi klinis psikometrik.

Tidak ada data klien, nilai secret, token, maupun API key yang dibaca atau dimasukkan ke laporan.


### Hasil post-merge

PR #541 digabungkan ke `main` sebagai commit `27fb560dba9eaeff41f814f7c8d989a0e10a0499`. Seluruh empat workflow PR (`Repository validation`, `AI governance unit tests`, `Deterministic Clinical Draft Checks`, dan `Anthropic adapter safety tests`) berakhir `success`. Run push main `49980125650` juga menyelesaikan job validasi dengan `success`; job deploy mendapat status `skipped` karena hanya file non-runtime yang berubah, sesuai filter yang baru digabungkan.

### Temuan biaya pada AI Copilot umum

Konfigurasi runtime umum masih menunjukkan `AI_ASSISTANT_GEMINI_ENABLED=true`, `AI_ASSISTANT_OPENAI_ENABLED=true`, dan `AI_ASSISTANT_CLOUDFLARE_ENABLED=true`, dengan urutan `gemini,openai,cloudflare`. Jalur AI klinis tetap terpisah dan tertutup, tetapi permintaan Copilot umum dapat memakai provider eksternal Gemini/OpenAI dan berpotensi menimbulkan biaya atau pemrosesan di luar Cloudflare. Perubahan ke Cloudflare-only belum diterapkan pada audit ini karena akan mengubah perilaku fallback Copilot; hal tersebut harus menjadi perubahan konfigurasi yang diuji dan dideploy secara eksplisit.


### Inventaris repositori dan catatan biaya

Pemetaan recursive tree pada `main` setelah hardening tidak terpotong dan menemukan 266 file terlacak pada 20 direktori: 162 file `.js`, 21 `.mjs`, 12 HTML, 19 CSS, 8 workflow YAML, serta aset, konfigurasi, dokumen, dan Android. Validasi pada PR #541 meliputi test suite yang tercakup oleh `node --test tests/*.test.js tests/*.test.mjs`; jumlah file inventaris bukan klaim bahwa seluruh 266 file telah ditelaah manual baris demi baris.

Konfigurasi Copilot umum pada Worker aktif masih mengizinkan Gemini, OpenAI, dan Cloudflare Workers AI, dengan urutan `gemini,openai,cloudflare`. Penggunaan provider eksternal harus dipantau terhadap privasi dan biaya akun. Cloudflare menyebut Workers AI memiliki alokasi 10.000 Neurons/hari tanpa biaya; pada Workers Paid, penggunaan di atas alokasi ditagih US$0,011 per 1.000 Neurons. Detail: https://developers.cloudflare.com/workers-ai/platform/pricing/. Status plan Workers pada akun belum diverifikasi pada audit ini; karena itu penggunaan Cloudflare AI tidak boleh diasumsikan selalu tanpa biaya. Belum ada perubahan provider yang dilakukan.

PR #539 ditutup tanpa merge setelah verifikasi bahwa seluruh tiga perubahan uniknya sudah hadir pada `main`. PR #541 sudah digabung, seluruh checks berhasil, dan pengaman deploy-only-on-runtime-change terverifikasi pada run main pascamerge.
