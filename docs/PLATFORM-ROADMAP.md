# Roadmap Platform Clinical Assessment Management System

Tanggal baseline: 8 Desember 2026  
Repository: `dheryyifnanda/asesmen-klinis-app`  
Branch dasar: `main`  
Commit dasar yang diaudit: `88ea6b578f56ece31d7e26ae17f46bc77cbfd982`

## Keputusan produk

- Cakupan: seluruh enam tahap roadmap.
- Arah visual: premium, modern, profesional, elegan; tetap ringan dan nyaman pada layar ponsel.
- Metode: bertahap, setiap tahap melalui audit, implementasi terbatas, pengujian regresi, dan verifikasi sebelum lanjut.
- Strategi: mengembangkan repository dan alur yang sudah ada; bukan membangun ulang aplikasi.

## Baseline repository yang teramati

Aplikasi saat ini merupakan web app dan Android WebView dengan Cloudflare Worker, KV, Durable Object untuk access lock, serta frontend modular. Komponen utama yang terlihat di repository mencakup:

- Portal klien empat sesi dan dashboard konselor.
- Manajemen klien, hasil asesmen, instrumen, rekam klinis, serta ekspor PDF.
- AI Assistant umum dengan adapter provider dan floating assistant.
- Penyusunan draf klinis enam bagian secara deterministik di Worker.
- Response validity, clinical governance, backup draf, telekonseling, serta modul LGBTQ+/HIV awareness.
- Service worker, konfigurasi Cloudflare, wrapper Android, dan GitHub Actions.

## Bukti baseline dan pengujian

- Commit dasar: `88ea6b578f56ece31d7e26ae17f46bc77cbfd982`.
- GitHub Actions workflow `Repository validation` untuk commit dasar berstatus `completed / success`.
- Suite repository menjalankan pemeriksaan sintaks JavaScript, `node --test tests/*.test.js tests/*.test.mjs`, pemeriksaan referensi DOM, route API, aset lokal, dan sejumlah regression guard.
- Tes yang sudah ada mencakup fullscreen clinical workspace, floating AI automatic mode, deterministic clinical draft, draft backup, client deletion retention, provider routing, privacy static assets, dan beberapa modul lain.
- Status CI yang berhasil bukan bukti bahwa seluruh skenario UI nyata, perangkat Android, sinkronisasi jaringan, atau deployment produksi sudah diverifikasi.

## Batas keselamatan dan privasi yang wajib dipertahankan

1. Skoring dan safety flags tetap dihitung secara deterministik di server; AI generatif tidak boleh mengubahnya.
2. Keputusan klinis dan persetujuan laporan final tetap pada pemeriksa manusia.
3. AI Assistant umum tidak boleh membaca atau menerima identitas, jawaban, laporan, rekam klinis, atau catatan klien.
4. Pemrosesan AI klinis eksternal tetap fail-closed. Konfigurasi repository saat baseline menunjukkan `AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false` dan `AI_CLINICAL_PROVIDER_APPROVAL_REQUIRED=true`.
5. Gemini klinis tidak boleh diaktifkan tanpa dasar persetujuan dan kepatuhan provider yang sah. Secret API bukan bukti persetujuan.
6. Pengujian integrasi AI hanya menggunakan data sintetis sampai seluruh persetujuan, retensi, keamanan, dan validasi independen terpenuhi.
7. Perubahan harus mempertahankan autentikasi, token akses klien, consent, audit, cache privacy, dan aturan penghapusan data yang berlaku.

## Peta status awal fitur

Status berikut adalah klasifikasi awal berdasarkan file, dokumentasi, dan tes yang terlihat; bukan klaim bahwa semua alur sudah lulus uji end-to-end.

| Area | Status awal | Tindak lanjut audit |
|---|---|---|
| Manajemen klien dan asesmen | Sudah ada | Uji alur CRUD, hak akses, dan konsistensi lintas menu |
| Distribusi tautan/QR | Sudah ada | Uji token, penerbitan ulang, kedaluwarsa, dan tampilan QR saja |
| Skoring deterministik | Sudah ada | Perluas uji batas, missing data, dan versi instrumen |
| Draf klinis enam bagian | Sudah ada | Verifikasi sinkronisasi setiap edit dan status review |
| AI Assistant umum | Sudah ada | Audit anonimisasi, prompt injection, provider fallback, dan timeout |
| AI klinis eksternal | Nonaktif / gated | Tetap nonaktif sampai seluruh gerbang persetujuan lolos |
| Monitoring asesmen live | Perlu verifikasi | Pastikan status aktual, pembaruan, dan ketahanan jaringan |
| Multi-instrument analysis | Terbatas / belum dibuktikan otomatis | Bangun hanya dari data yang tervalidasi; tampilkan diskrepansi dan batasan |
| Longitudinal assessment | Belum dibuktikan lengkap | Rancang model sesi dan grafik tren tanpa menyamakan versi instrumen |
| Smart report / ekspor | Sebagian sudah ada | Audit template, PDF, Word, persetujuan, dan konsistensi sumber |
| Audit trail / role management | Perlu audit mendalam | Verifikasi otorisasi server dan jejak perubahan yang tidak mudah dimanipulasi |
| Backup & recovery | Sebagian sudah ada | Uji restore, konflik versi, dan pemulihan offline/online |
| UI/UX premium responsif | Tema dasar sudah ada | Audit layar penuh, ruang input, navigasi, aksesibilitas, dan Android |

## Tahap implementasi dan gerbang selesai

### Tahap 1 — Fondasi, audit, dan pengalaman pengguna
- Petakan modul, event, penyimpanan, API, dependensi, dan sumber kebenaran setiap data.
- Tetapkan matriks regression test dan inventaris alur kritis.
- Audit UI pada ponsel, tablet, dan desktop; prioritaskan ruang kerja penuh dan area tulis yang memadai.
- Perbaiki hanya temuan yang terukur; jangan mengganti ID DOM, kontrak API, atau skema data tanpa migrasi dan tes.
- Gerbang: seluruh tes lama lulus, tes baru untuk regresi UI lulus, dan tidak ada perubahan data klinis yang tidak disengaja.

### Tahap 2 — Manajemen klien dan asesmen
- Satu pusat klien, riwayat asesmen, status pengisian, dan monitoring.
- Tautan/QR dengan token, masa berlaku, pembatasan pengisian ulang, dan status distribusi.
- Gerbang: uji akses klien/konselor, token lama/baru, pengisian parsial, submit ulang, dan sinkronisasi.

### Tahap 3 — AI Clinical Intelligence
- AI Command Center dan asisten umum dengan izin tindakan yang eksplisit.
- Multi-instrument analysis sebagai draf berbasis data tervalidasi.
- Smart report generator yang selalu dapat diedit.
- Clinical safety monitor deterministik.
- Gerbang: uji sintetis, audit data keluar, prompt injection, provenance, dan persetujuan manusia. AI klinis eksternal tetap terkunci sampai persetujuan provider dan privasi tervalidasi.

### Tahap 4 — Analisis dan visualisasi
- Grafik skor, profil dimensi, dan perbandingan sesi.
- Longitudinal assessment dengan penanda perubahan instrumen/norma.
- Gerbang: angka grafik harus sama dengan hasil skoring server; tidak ada interpretasi tren bila data tidak sebanding.

### Tahap 5 — Pelaporan profesional
- Template laporan, PDF, DOCX, Document Vault, dan digital approval.
- Gerbang: preview/ekspor identik, status draft/final konsisten, dan laporan final terkunci terhadap perubahan tanpa proses revisi tercatat.

### Tahap 6 — Keamanan dan operasi
- Role management, audit trail, backup/restore, retensi, dan disaster recovery.
- Gerbang: uji akses negatif, pemulihan data sintetis, dan verifikasi tidak ada secret di frontend atau artefak publik.

## Protokol perubahan

- Implementasi dilakukan pada branch fitur, bukan langsung pada `main`.
- Setiap perubahan harus menyertakan tes regresi yang relevan.
- Jalankan tes otomatis sebelum PR; tinjau diff dan status CI sebelum merge.
- Deployment produksi hanya setelah CI dan gerbang persetujuan terkait lolos.
- Jangan mengklaim fitur/deployment selesai hanya karena file telah dibuat atau commit telah dipush.
- Jangan menjalankan tes live berbiaya atau mengaktifkan provider tanpa persetujuan eksplisit terpisah.

## Langkah berikutnya

Mulai Tahap 1 dengan audit terarah terhadap sinkronisasi hasil asesmen dan draf laporan, status simpan otomatis/pemulihan, ruang kerja penuh pada perangkat kecil, serta kontrol akses dan audit trail. Setelah baseline temuan terukur, implementasikan perbaikan terkecil dengan tes regresi sebelum melanjutkan ke Tahap 2.


## Status operasional terbaru — 10 Desember 2026

Seluruh pengisian kuesioner klien dijeda sampai persetujuan eksplisit, hak penggunaan, versi Bahasa Indonesia, validasi, dan keselamatan klinis dinyatakan lengkap. Ini juga mencakup asesmen klinis dua sesi dan kuesioner HIV/psikososial K1/K2 yang sebelumnya masih memiliki jalur penerbitan tautan terpisah. API penerbitan tautan, claim, pembacaan formulir, dan penyimpanan jawaban kini fail-closed (HTTP 410). Arsip hasil lama dan tinjauan pemeriksa tetap tersedia; Jurnaling Klien dan Rekam Klinis tetap dipertahankan. Tidak ada fitur asesmen yang akan diaktifkan kembali hanya karena kode atau skemanya sudah tersedia.
