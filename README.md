# KedaiCerita — Asesmen Klinis & Dukungan Intervensi (25 Sesi Bertahap)\n\nVersi rilis aplikasi saat ini: **1.44** (web/PWA dan Android WebView).  
**Status katalog kode:** Sesi 1–25 tercantum dalam repositori; ketersediaan produksi mengikuti proses merge dan deployment; Sesi 16 memuat kelompok eksplorasi kognitif dan kepribadian. Sesi 1–4 mempertahankan formulir yang telah ada. Sesi 5–13 menggunakan formulir eksploratif asli aplikasi (15–16 butir per sesi), belum tervalidasi secara psikometrik, dan bukan instrumen diagnosis. K1 — ODHIV dan K2 — Masyarakat tetap tersedia melalui jalur HIV/Psikososial terpisah dengan pengaman masing-masing. Jurnaling Klien tetap tersedia. **Status runtime:** penerbitan/pemulihan tautan kuesioner umum Sesi 1–25 dan pengiriman formulir kepribadian sedang dijeda oleh gate server (HTTP 410); jangan bagikan tautan lama.

Repositori ini memuat katalog 25 sesi kuesioner, dashboard konselor, autentikasi berbasis **User dan Password**, penyimpanan Cloudflare Worker + KV, skoring deterministik, dan dokumentasi klinis. Katalog sesi tidak berarti intake umum sedang aktif: endpoint penerbitan/pemulihan tautan umum dan pengiriman formulir kepribadian saat ini ditolak server dengan HTTP 410. K1 dan K2 memakai alur HIV/Psikososial yang terpisah.

## Struktur File
- `index.html`: Antarmuka portal klien 25 sesi, lembar persetujuan (*informed consent*), layar pengisian butir soal, dashboard konselor ber-autentikasi (form login User/Password, kontrol izin sesi, serta *share link* klien), dan tata letak cetak PDF A4.
- `app.js`: Logika sinkronisasi server (`/api/login`, `/api/client-session`, `/api/allow-session`), autentikasi User/Password, katalog tautan sesi dan pengaman client-side (penerbitan tautan umum saat ini fail-closed karena gate intake HTTP 410), penguncian sesi otomatis, kalkulasi skor, deteksi *red flags*, generator draf catatan observasi klinis format APA, dan pengendali cetak PDF.
- `worker.js`: Backend Cloudflare Worker untuk autentikasi konselor berbasis token HMAC-SHA256 (`User` dan `Password`), penyimpanan status klien dan hasil submit di Cloudflare KV (`ASESMEN_KV`), serta penyajian aset statis *frontend*.
- `instruments.js`: Bank butir instrumen inti Sesi 1–13 dan Sesi 15.
- `cognitive-instruments.js`: Lima belas instrumen laporan diri Psikologi Kognitif untuk Sesi 16 (300 butir; eksploratif, bukan tes performa objektif).
- `session16-personality-instruments.js`: Empat instrumen tambahan Sesi 16 untuk preferensi, Big Five/IPIP, enam dimensi orisinal, dan kekuatan karakter (142 butir; eksploratif).
- `session16-counselor-guide.js`: Panduan interpretasi deskriptif, batas penggunaan, dan pertanyaan pendalaman wawancara untuk 19 instrumen Sesi 16.
- `communication-instruments.js`: Bank tujuh instrumen orisinal Psikologi Komunikasi untuk Sesi 14; eksploratif dan belum tervalidasi.

- `session20-grief-adaptation-instruments.js`: Satu instrumen orisinal Sesi 20, DKA-24 (24 butir; 4 domain), eksploratif dan belum tervalidasi.\n- `session19-sleep-recovery-instruments.js`: Satu instrumen orisinal Sesi 19, IPTP-24 (24 butir; 4 domain), eksploratif dan belum tervalidasi.\n- `session18-self-protection-instruments.js`: Tujuh instrumen orisinal Sesi 18 untuk pola pertahanan psikologis, coping, resiliensi, asertivitas, batas pribadi, perlindungan interpersonal, dan respons konflik (180 butir; domain deskriptif, belum tervalidasi).
- `docs/SESI18-PERTAHANAN-DIRI.md`: Spesifikasi konstruk, skoring, batas interpretasi, dan persyaratan hak penggunaan instrumen pihak ketiga.
- `README.md`: Dokumentasi arsitektur, konfigurasi Cloudflare Worker & KV, serta panduan penggunaan.
- `theme-glass-light.css`: Tema Glass Light (ungu + cornflower, mode terang); tidak dimuat pada jurnal harian klien (`jurnal.html` dan `/jurnal/`).

## Katalog 25 Sesi Kuesioner (spesifikasi instrumen; akses mengikuti gate runtime)
1. **Sesi 1 — Trauma & Regulasi**
   - `DERS-16` (*Difficulties in Emotion Regulation Scale – 16*)
   - `LEC-5` (*Life Events Checklist for DSM-5*)
   - `PCL-5` (*PTSD Checklist for DSM-5* beserta pemetaan klaster B, C, D, dan E)
2. **Sesi 2 — Perkembangan & Relasi**
   - `ACEs` (*Adverse Childhood Experiences*)
   - `Persepsi Pola Asuh (Ibu & Ayah)` (Dimensi Kehangatan, Penolakan/Kritik, Kontrol Berlebih)
   - `Skrining Riwayat Perundungan (Bullying)` (5 dimensi + 4 pertanyaan kontekstual)
3. **Sesi 3 — Kondisi Terkini**
   - `PANAS` (*Positive and Negative Affect Schedule*, 20 item; dua subskala dilaporkan terpisah, terjemahan kerja Bahasa Indonesia belum tervalidasi)
   - `WHO-5` (*Well-Being Index*)
   - `PHQ-9` (*Patient Health Questionnaire-9*, termasuk pemantauan Item 9)
   - `GAD-7` (*Generalized Anxiety Disorder-7*)
   - `DASS-21` (*Depression Anxiety Stress Scales-21*)
   - `WHODAS 2.0–12 item` (skrining keterbatasan fungsi; bukan diagnosis)

4. **Sesi 4 — Check-in Kondisi Psikologis Terkini**
   - `KONDISI-TERKINI-25` (25 butir eksploratif buatan aplikasi; bukan instrumen tervalidasi, bukan alat diagnosis, dan tidak boleh ditafsirkan sebagai klasifikasi gangguan).

Sesi 1–25 tercantum sebagai katalog kode, tetapi penerbitan/pemulihan tautan umum dan pengiriman jawaban saat ini dinonaktifkan oleh gate server (HTTP 410). Sesi 5–13 adalah formulir eksploratif asli aplikasi, bukan adaptasi atau reproduksi instrumen pihak ketiga. Bila akses kelak dibuka, hasilnya dirancang sebagai ringkasan deskriptif per domain untuk memandu wawancara. Sesi 14 memuat tujuh instrumen Psikologi Komunikasi orisinal (140 butir; 28 dimensi; skala respons 1–5); instrumen belum divalidasi secara psikometrik, tidak memiliki norma atau cut-off, dan tidak digunakan untuk diagnosis.


5. **Sesi 5 — Afek, Minat, Energi & Regulasi Emosi** (`EKSPLORASI-AFEK-15` · 15 butir)
6. **Sesi 6 — Perubahan Mood, Energi & Pola Aktivitas** (`EKSPLORASI-MOOD-16` · 16 butir; bukan skrining bipolar)
7. **Sesi 7 — Temperamen & Respons Emosional** (`EKSPLORASI-TEMPERAMEN-15` · 15 butir)
8. **Sesi 8 — Gaya Kepribadian & Penyesuaian Diri** (`EKSPLORASI-KEPRIBADIAN-15` · 15 butir; bukan alat diagnosis kepribadian)
9. **Sesi 9 — Pola Emosi, Relasi & Identitas Diri** (`EKSPLORASI-RELASI-15` · 15 butir; bukan skrining borderline)
10. **Sesi 10 — Dukungan Sosial, Stres & Adaptasi** (`EKSPLORASI-DUKUNGAN-16` · 16 butir)
11. **Sesi 11 — Relasi Interpersonal & Perilaku Sosial** (`EKSPLORASI-INTERPERSONAL-16` · 16 butir)
12. **Sesi 12 — Keluarga, Keamanan & Fungsi Sosial** (`EKSPLORASI-KELUARGA-16` · 16 butir; respons rasa tidak aman memerlukan tindak lanjut konselor)
13. **Sesi 13 — Kebutuhan, Kekuatan & Rencana Dukungan** (`EKSPLORASI-RENCANA-DUKUNGAN-16` · 16 butir)
14. **Sesi 14 — Psikologi Komunikasi Interpersonal & Digital** (tujuh instrumen orisinal; masing-masing 20 butir dan empat dimensi): PK-KKI-01 Kompetensi Komunikasi Interpersonal; PK-KK-02 Kecemasan Komunikasi; PK-KD-03 Keterbukaan Diri dalam Komunikasi; PK-AK-04 Asertivitas dalam Komunikasi; PK-HKI-05 Hambatan Komunikasi Interpersonal; PK-PIR-06 Pola Interaksi dan Relasi Sosial; PK-KKD-07 Kompetensi Komunikasi Digital. Skala 1–5, periode 30 hari; skor deskriptif saja tanpa norma, cut-off, atau diagnosis.
15. **Sesi 15 — Psikologi Positif Relasi, Keintiman & Kesejahteraan Seksual Laki-Laki Belum Menikah** (`EKSPLORASI-RELASI-SEKSUAL-28` · 28 butir; tujuh dimensi). Ditujukan bagi laki-laki dewasa 18+ belum menikah, dengan atau tanpa pasangan, inklusif heteroseksual, gay, dan biseksual. Butir orisinal aplikasi; bukan reproduksi skala pihak ketiga, belum tervalidasi secara psikometrik, tanpa norma/cut-off, dan bukan alat diagnosis. Pilihan “Belum relevan/belum memiliki pengalaman” hanya tersedia untuk butir pengalaman keintiman seksual 21–24 dan dikecualikan dari rerata.
16. **Sesi 16 — Psikologi Kognitif, Preferensi Kepribadian & Kekuatan Karakter** (19 instrumen; 442 butir total, laporan diri eksploratif). Kelompok kognitif berisi 15 instrumen orisinal (300 butir) tentang memori kerja, perhatian, kontrol inhibisi, fleksibilitas kognitif, pemrosesan informasi, pengenalan pola, penalaran, pemecahan masalah, metakognisi, bias kognitif, pikiran otomatis, distorsi kognitif, regulasi kognitif, pengambilan keputusan, dan ruminasi. Kelompok kepribadian berisi: (a) Eksplorasi Preferensi Kepribadian 32 butir — empat preferensi kontinu, bukan MBTI; (b) IPIP Big-Five Factor Markers 50 butir — terjemahan kerja Bahasa Indonesia dari bank butir domain publik, belum melalui adaptasi bahasa/budaya atau validasi lokal; (c) Eksplorasi Enam Dimensi Kepribadian 36 butir — kerangka independen, bukan HEXACO/HEXACO-PI-R; dan (d) Eksplorasi Kekuatan Karakter 24 butir — taksonomi independen, bukan VIA Survey. Semua skor bersifat deskriptif, tanpa norma/cut-off dan bukan diagnosis.

Panduan konselor untuk membaca skor dan melakukan pendalaman wawancara tersedia di [Panduan Interpretasi Konselor Sesi 16](docs/SESI16-PANDUAN-INTERPRETASI-KONSELOR.md).\n\n## Konfigurasi Cloudflare Worker & KV
1. Buat KV Namespace bernama `ASESMEN_KV` di dashboard Cloudflare (**Compute & AI -> Workers & Pages -> KV**).
2. Pada pengaturan Worker, tambahkan binding KV dengan nama variabel `ASESMEN_KV` yang mengarah ke namespace tersebut.
3. Pada **Settings -> Variables and Secrets**, wajib mengatur *Secret* `COUNSELOR_USERNAME`, `COUNSELOR_PASSWORD`, dan `TOKEN_SECRET`. Tidak ada kredensial bawaan di source code; login dinonaktifkan sampai seluruh Secret tersedia.

## Panduan Penggunaan
1. **Portal Klien:** K1 — ODHIV dan K2 — Masyarakat dapat diisi melalui tautan baru dari dashboard konselor. Tautan lama tidak otomatis berlaku.
2. **Dashboard Konselor:** K1 hanya dapat diterbitkan setelah konselor mencentang konfirmasi ketersediaan petugas terlatih dan prosedur tindak lanjut langsung; tautan berlaku 24 jam. K2 berlaku 7 hari. Keduanya terikat ke perangkat pertama.
3. **Pemulihan kuesioner:** allowlist server mengizinkan K1/K2 dan tetap menolak asesmen klinis dua sesi, sesi legacy, serta instrumen pihak ketiga yang belum disetujui. Pengiriman jawaban, skoring deterministik, dan tinjauan pemeriksa tersedia; q19e positif mengirim notifikasi prioritas generik sebagai pelengkap tindak lanjut manusia. Endpoint arsip hasil historis tetap dipertahankan.


## Status Keamanan Akses Klien
- Tautan/token dari alur legacy tidak otomatis berlaku untuk pengisian baru. Jangan gunakan ulang tautan lama; terbitkan tautan K1/K2 baru dari dashboard konselor.
- Endpoint legacy untuk izin sesi/kuesioner dan asesmen klinis dua sesi tetap ditolak oleh Worker. Jalur baru K1/K2 berjalan terpisah melalui endpoint HIV/psikososial dan hanya menerima instrumen K1 atau K2.
- K1 wajib melalui konfirmasi eksplisit konselor bahwa petugas terlatih dan prosedur tindak lanjut langsung tersedia. Tanpa konfirmasi ini server menolak penerbitan tautan. Respons q19e positif memicu flag keselamatan dan notifikasi generik sebagai pelengkap, bukan pengganti tindak lanjut manusia.
- K2 memerlukan persetujuan responden dan tautan khusus yang berlaku tujuh hari. K1 berlaku 24 jam. Keduanya terkunci pada perangkat pertama, memvalidasi jawaban dan menghitung skor di server, lalu menempatkan hasil pada panel tinjauan pemeriksa.
- Tautan umum Sesi 1–25 saat ini tidak diterbitkan; endpoint GET/POST `/api/questionnaire-link`, pengiriman kepribadian, dan jalur intake legacy ditolak server dengan HTTP 410. Jangan menggunakan atau membagikan tautan lama. Akses arsip hasil historis tetap dipisahkan dari intake baru. Data KV lama tidak otomatis dihapus atau di-reset; retensi dan penghapusan data mengikuti prosedur privasi tersendiri.


## Validasi Otomatis
GitHub Actions menjalankan pemeriksaan sintaks JavaScript, referensi DOM, aset lokal, rute API, dan validasi sisi server untuk penyelesaian sesi pada setiap push ke `main` dan setiap pull request. Deployment Production berjalan pada push ke `main` setelah validasi berhasil dan secret deployment GitHub tersedia.


AI Assistant umum hanya digunakan untuk pertanyaan umum/non-klinis. Jangan memasukkan identitas, jawaban asesmen, laporan, rekam klinis, catatan konseling, foto, atau informasi kesehatan klien. Gemini pada aplikasi ini adalah provider untuk Copilot umum, bukan provider inferensi klinis. Persetujuan penggunaan Copilot tidak menggantikan persetujuan khusus pemrosesan data klinis.

## Aplikasi Android WebView

Direktori `android/` berisi wrapper Android native yang membuka aplikasi resmi melalui WebView di domain HTTPS yang diizinkan.

Perlindungan yang aktif:
- WebView hanya membuka HTTPS pada `asesmenklinis.my.id` dan `www.asesmenklinis.my.id`. Tautan HTTPS eksternal dibuka di browser sistem; HTTP dan skema lain ditolak.
- TLS certificate errors dibatalkan; mixed content, akses file lokal, jendela pop-up, dan cookie pihak ketiga dinonaktifkan.
- `FLAG_SECURE` diaktifkan oleh UI web saat alur kuesioner klien memerlukan perlindungan layar, dan dinonaktifkan pada alur konselor. Ini bukan jaminan terhadap perangkat yang di-root atau kamera eksternal.
- Pemilih konten sistem hanya digunakan untuk unggah foto profil; unduhan berkas klinis dinonaktifkan.

### Build APK
GitHub Actions membangun APK debug pada perubahan di `android/` dan menyimpan artifact selama 14 hari. Jalankan melalui **Actions → Build Secure Android WebView APK → Run workflow**.

Build lokal:
```bash
cd android
gradle --no-daemon assembleDebug
```

APK debug berada di `android/app/build/outputs/apk/debug/app-debug.apk`. Build APK yang sukses hanya membuktikan kompilasi.

## AI Assistant umum dan pemrosesan AI klinis

AI Copilot umum pada dashboard konselor terpisah dari router pemrosesan klinis. Copilot dapat membantu mencari dan merangkum rujukan psikologi, psikiatri, kesehatan mental, kondisi fisik yang berkaitan dengan kesehatan mental, psikofarmakologi dari sudut pandang psikiatri, serta pendekatan terapi kesehatan mental. Copilot umum hanya menerima pertanyaan non-identifiable; jangan memasukkan identitas, jawaban asesmen, jurnal, foto, atau rekam klien. Provider Copilot mengikuti flag konfigurasi dan ketersediaan kredensial; produksi menggunakan Cloudflare Workers AI dengan OpenRouter sebagai opsi provider dan pencarian web referensi melalui server tool `openrouter:web_search`. Pencarian web dan pemanggilan model dapat menimbulkan biaya provider. Mode Bandingkan dapat memanggil beberapa provider dan menimbulkan biaya pada masing-masing provider.

Kunci API provider disimpan sebagai Cloudflare Worker Secrets; status `GET /api/assistant/status` hanya mengembalikan status konfigurasi, bukan nilai secret. Pemeriksaan pola data sensitif bukan perlindungan sempurna.

**Larangan data klien:** jangan mengirim identitas, jawaban kuesioner, foto, laporan, rekam klinis, catatan konseling, atau informasi kesehatan klien ke AI Assistant umum, mode Bandingkan, atau Cari Web. Gunakan hanya pertanyaan umum tanpa data yang dapat mengidentifikasi atau mengungkap keadaan klien. Persetujuan composer Copilot tidak mengizinkan pengiriman data klinis.

### Status jalur pemrosesan klinis

- Registry router klinis mencakup Gemini, Grok, Qwen (Cloudflare Workers AI), OpenRouter, dan xAI. Registry aktif tidak berarti provider otomatis menerima data klien: setiap provider tetap memerlukan flag validasi teknis/model yang sesuai serta consent klien yang secara eksplisit menyebut provider tujuan.
- Gerbang runtime memeriksa `ACTIVE_AI_PROVIDERS`, `DPA_APPROVED_PROVIDERS`, dan `CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS` per provider. Untuk media sensitif, `CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS` dan `CLINICAL_AI_ALLOW_SENSITIVE_MEDIA=true` juga wajib. Daftar kosong berarti tidak ada izin; nilai konfigurasi tidak menggantikan consent spesifik klien, validasi teknis/model, autentikasi klinisi, sanitasi PII backend, HMAC audit, checkpoint sesi, atau isolasi preview.
- Tidak ada fallback lintas provider untuk data klien. Jika provider terpilih belum tervalidasi atau consent spesifik tidak tersedia, permintaan ditolak tanpa mengirim payload ke provider lain.
- Jurnaling 30 hari dan semua sesi kuesioner menggunakan alur governance yang sama. Ringkasan jurnal/asesmen yang dihasilkan AI berstatus draf sementara; psikolog/psikiater meninjau, menyempurnakan, dan menetapkan diagnosis.

Worker tetap melakukan validasi struktur jawaban dan skoring deterministik di sisi server. Semua keluaran AI berupa draf sementara untuk ditinjau psikolog/psikiater; AI tidak menetapkan diagnosis atau menggantikan keputusan profesional. Lembar Kerja Ringkasan dan Rekam Klien diblokir dari generasi AI; penyimpanannya disinkronkan sebagai sumber data ke Hasil Asesmen.


### Sesi Menggambar: Qwen visual-only dan OpenAI text-only

- Qwen pada Cloudflare Workers AI menerima foto rumah, pohon, dan orang untuk mendeskripsikan hal yang tampak serta menyalin tulisan. Qwen tidak diminta menafsirkan makna psikologis.
- OpenAI hanya menerima deskripsi tekstual hasil Qwen dan jawaban klien yang telah disanitasi; foto asli maupun data gambar/base64 tidak diteruskan ke OpenAI.
- Kedua tahap bergantung pada persetujuan klien, persetujuan dan validasi model masing-masing, lisensi Qwen, binding AI, serta secret OpenAI. Pada konfigurasi produksi yang sekarang, gerbang belum lengkap sehingga pemrosesan otomatis tetap diblokir.
- Pengiriman manual dan penyimpanan foto privat dapat digunakan terpisah dari analisis AI. Hasil menunggu peninjauan psikolog; hanya hasil yang disetujui psikolog yang dapat masuk ke laporan asesmen terintegrasi.
- Kemungkinan makna gambar, bila kelak tersedia, hanya hipotesis eksploratif untuk memandu wawancara. Bukan diagnosis, bukan alat ukur tervalidasi, dan bukan dasar keputusan klinis tunggal.

## Status Analisis Klinis Dengan AI (16 Desember 2026)

- Setelah sesi kuesioner tersimpan dan ditandai selesai, Worker dapat menyusun draf enam bagian secara deterministik dari jawaban yang tersimpan di KV.
- Worker memvalidasi ulang struktur/rentang jawaban dan menghitung ulang hasil yang didukung oleh `calculateServerClinicalScores`; browser hanya mengirim ID klien dan sesi, dan isi analisis atau skor.
- Draf mencakup hasil skoring, batasan interpretasi, evaluasi kualitas respons yang tersedia, keterbatasan triangulasi, formulasi dari catatan konselor tersimpan, dan tindak lanjut untuk ditinjau konselor.
- Data waktu respons belum disimpan terpisah per sesi, sehingga tidak digunakan untuk menyimpulkan validitas. Triangulasi otomatis lintas instrumen juga belum diklaim tersedia.
- Peringatan PHQ-9 butir 9 positif dibawa ke draf sesi berikutnya selama sesi PHQ-9 sebelumnya sudah selesai dan tervalidasi.
- Lima adapter klinis tersedia di kode, tetapi konfigurasi produksi saat ini masih menutup flag persetujuan/validasi provider. Karena itu, tidak boleh diklaim bahwa inferensi klinis produksi sudah berjalan sebelum uji integrasi dan verifikasi konfigurasi berhasil.
- Secret API provider tidak diubah dan tidak digunakan oleh fitur deterministik. Jangan menyalin nilai secret ke source code, frontend, issue, atau percakapan.
## Fondasi Multi-AI Privat

Dokumen arsitektur multi-provider menjelaskan adapter dan gerbang governance. Status registry/secret bukan bukti inferensi klinis aktif; aktivasi tetap bergantung pada validasi teknis, persetujuan provider-spesifik dari klien, HMAC, checkpoint, dan sanitasi backend.

## Pengujian kandidat provider klinis (sintetis)

CI menjalankan harness OpenAI dan Anthropic hanya menggunakan respons asli dalam mode offline. Harness tidak membaca data klien, tidak mengakses Worker KV, dan tidak mengubah secrets atau konfigurasi produksi. Hasil lolos hanya membuktikan perilaku teknis adapter pada data sintetis; bukan validasi klinis dan bukan izin aktivasi provider.
\n\n20. **Sesi 20 — Psikologi Duka, Kehilangan, dan Adaptasi** (`DKA-24` · 24 butir; empat domain). Instrumen laporan diri orisinal aplikasi untuk mengeksplorasi pengalaman emosional terkait kehilangan, dampak fungsi harian, kesulitan menyesuaikan diri terhadap perubahan, serta hambatan dukungan/kebutuhan pendampingan. Skala frekuensi 0–4 dengan periode acuan 30 hari; skor total 0–96 dan domain 0–24 hanya deskriptif. Belum tervalidasi psikometrik, tanpa norma/cut-off, bukan diagnosis, dan tidak membedakan duka normatif dari gangguan klinis.\n

22. **Sesi 22 — Psikologi Makna Hidup, Nilai, dan Tujuan Pribadi** (`PMNT-24` · 24 butir · 4 domain). Formulir laporan diri orisinal untuk mengeksplorasi kejelasan nilai pribadi, makna dan sumber motivasi, keselarasan nilai dengan tindakan, serta arah kehidupan dan tujuan. Skala frekuensi 0–4 dengan periode 30 hari; skor total dan domain hanya ringkasan deskriptif frekuensi kesulitan/ketidakjelasan, tanpa norma, cut-off, kategori keparahan, atau diagnosis. Belum tervalidasi secara psikometrik; bukan ukuran objektif kebermaknaan atau dasar keputusan berisiko tinggi.
\n\n## Sesi 24 — Kesejahteraan Sosial Masyarakat\n- `session24-social-welfare-instruments.js`: KSM-24, formulir eksploratif orisinal 24 butir dalam enam domain untuk pemetaan kebutuhan kesejahteraan sosial masyarakat. Belum tervalidasi, tanpa norma/cut-off, bukan instrumen resmi pemerintah, dan bukan dasar tunggal keputusan bantuan sosial.\n- `docs/SESI24-KSM24.md`: spesifikasi, administrasi, dan batas interpretasi KSM-24.\n

## Sesi 25 — Eksplorasi Trauma, Pengalaman Masa Lalu & Narasi Emosional

- Sasaran: klien dewasa usia 18 tahun ke atas.
- `SCT-EKSPLORASI-08`: delapan kalimat tidak lengkap orisinal aplikasi untuk refleksi pengalaman dan kebutuhan emosional.
- `NARASI-TEMATIK-04`: empat stimulus skenario teks orisinal untuk eksplorasi naratif. Ini bukan kartu atau administrasi TAT resmi.
- Kedua formulir menggunakan jawaban bebas, dapat dilewati, memiliki batas karakter, dan tidak menghasilkan skor numerik.
- Keduanya bukan instrumen SCT/TAT terstandar, belum tervalidasi psikometrik, tanpa norma/cut-off, dan bukan alat diagnosis. Tidak boleh digunakan untuk menyimpulkan trauma tersembunyi atau konflik bawah sadar.
- Interpretasi tema dilakukan oleh pemeriksa kompeten melalui klarifikasi bersama klien, konteks, dan wawancara. Penggunaan TAT formal memerlukan materi berlisensi dan prosedur administrasi yang sesuai.


## Billing Klien KedaiCerita (1.32)

Modul Billing menggunakan instance terisolasi bernama `ruangteduh-billing-ledger` di dalam binding Durable Object `CLIENT_ACCESS_LOCKS` yang sudah ada. Penyimpanan invoice dan pembayaran tetap transaksional tanpa membuat namespace Durable Object baru. Tautan invoice publik menggunakan token acak berentropi tinggi; yang disimpan pada ledger hanya hash token. API pengelolaan invoice dan verifikasi pembayaran manual memerlukan autentikasi konselor.

### Pembayaran online Midtrans
Atur Worker Secrets `MIDTRANS_SERVER_KEY` dan `MIDTRANS_SIGNATURE_KEY`, serta Worker Variable `MIDTRANS_CLIENT_KEY` dari tab Payment di dashboard Midtrans. Atur variable `MIDTRANS_ENV` ke `sandbox` untuk pengujian atau `production` setelah akun siap. Server Key hanya digunakan Worker untuk membuat transaksi Snap; Signature Secret Key digunakan untuk memverifikasi webhook pada `/api/billing/webhook/midtrans`; Client Key dikirim ke halaman invoice publik untuk memuat Snap.js dan membuka popup pembayaran. Client Key memang bersifat publik, tetapi Server Key dan Signature Secret Key harus tetap rahasia dan tidak boleh ditempatkan di frontend atau repositori. Online checkout baru ditampilkan jika ketiga key tersedia. Konfigurasikan URL notifikasi Midtrans ke endpoint tersebut.

Pembayaran manual dicatat oleh konselor dan baru menjadi lunas setelah konselor menekan verifikasi. Pembayaran online baru menjadi lunas setelah webhook Midtrans lolos pemeriksaan signature, status transaksi, dan nominal. Invoice tahap awal mendukung pelunasan penuh per transaksi; pembayaran sebagian belum diaktifkan.

## Telehealth Session — release 1.36

- Jadwal dan metadata sesi disimpan melalui Cloudflare Worker dan KV.
- Tautan undangan klien menggunakan token acak; yang disimpan di KV hanya hash token.
- Klaim tautan dibatasi ke satu perangkat melalui Durable Object.
- Integrasi video saat ini memakai `meet.jit.si` hanya untuk simulasi dengan data dummy. Jangan gunakan untuk konseling klinis rahasia atau data identitas.
- Untuk penggunaan produksi, migrasikan ke Jitsi as a Service dengan JWT atau server Jitsi yang dikelola sendiri setelah peninjauan keamanan dan privasi.

Deployment validation: Worker API v1.36 and Telehealth static assets are checked by GitHub Actions.

Android WebView media access is requested at runtime and scoped to the exact Jitsi test origin.

The production smoke check validates Worker API release 1.36 and all Telehealth client/dashboard assets.


## Sesi Menggambar — Qwen visual-only dan OpenAI text-only

Alur kode saat ini menggunakan Cloudflare Workers AI dengan model Qwen untuk membaca foto secara visual saja: mendeskripsikan objek/unsur yang benar-benar terlihat dan menyalin tulisan. OpenAI menerima teks deskripsi Qwen serta jawaban klien yang telah disanitasi; foto asli tidak dikirim ke OpenAI. Gemini dan Anthropic bukan provider pada alur Sesi Menggambar ini.

Gerbang Sesi Menggambar tetap fail-closed sampai validasi teknis/model, lisensi Qwen, dan persetujuan klien untuk setiap provider tujuan lengkap. Foto dan jawaban tetap tersimpan privat untuk peninjauan manual; tidak ada fallback lintas provider tanpa consent eksplisit.


## Tata kelola AI klinis v1.44

Adapter klinis menyediakan lima provider, tetapi konfigurasi produksi masih fail-closed karena flag persetujuan/validasi model belum aktif. Qwen menjadi provider utama setelah gate lengkap. Provider eksternal lain memerlukan consent digital bertanda tangan per sesi yang secara eksplisit mencakup provider tujuan. Semua hasil adalah draf sementara; AI tidak menetapkan diagnosis. AI diblokir dari Lembar Kerja Ringkasan dan Rekam Klien. Detail konfigurasi dan pemeriksaan ada di `AI_GOVERNANCE_SETUP.md`.
