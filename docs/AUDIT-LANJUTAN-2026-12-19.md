# Audit Lanjutan Repositori — 19 Desember 2026

## Cakupan
Pemeriksaan lanjutan setelah audit HTP dan hardening navigasi notifikasi push. Fokus: Service Worker/PWA, isolasi aplikasi konselor dan Jurnaling Harianku, penyimpanan sesi klinis, kontrol akses, serta pipeline Android.

## Ringkasan temuan

### P1 — Risiko lost update pada penyimpanan riwayat sesi klinis
**Lokasi:** `worker.js`, `handleClinicalSessionSave()` (sekitar baris 2492–2537).

Handler membaca seluruh `clinical-sessions:<clientId>` dari KV, membentuk revisi, lalu menulis kembali seluruh array. Dua permintaan simpan bersamaan dapat membaca snapshot yang sama dan masing-masing menulis hasilnya; penulisan terakhir dapat menimpa sesi/revisi yang disimpan permintaan lain. KV tidak menyediakan compare-and-swap atomik untuk pola ini.

**Dampak potensial:** perubahan sesi yang terjadi bersamaan dapat hilang, meskipun setiap request individual sukses. Ini bukan bukti bahwa data sudah hilang; ini adalah risiko konkurensi pada implementasi.

**Status:** teridentifikasi; belum diubah. Perbaikan aman membutuhkan strategi serialisasi/optimistic concurrency yang atomik pada Durable Object dan rekonsiliasi durable state dengan KV. Menambahkan lock lease sederhana tanpa fencing/commit atomik berisiko menimbulkan race baru. Karena itu tidak dilakukan patch spekulatif pada jalur data klinis.

**Tes yang ada:** `tests/clinical-session-save-integrity.test.mjs` menguji JSON rusak dan bentuk data tidak valid agar gagal tertutup, tetapi belum menguji dua penyimpanan bersamaan atau konflik revisi.

### PWA dan isolasi cache
- PWA konselor menggunakan `/sw-v11.js`; PWA Jurnaling Harianku menggunakan `/jurnal/sw.js`.
- Service Worker konselor mengecualikan `/api/` dan `/jurnal/` dari fetch handler cache.
- Service Worker jurnal hanya menangani aset di bawah `/jurnal/`, `/client-journaling.js`, dan logo; endpoint API dikecualikan.
- Kedua aplikasi memiliki manifest, scope, serta namespace cache yang berbeda.
- Permintaan GET untuk shell/aset memakai network-first dan cache hanya sebagai fallback offline.
- Klik notifikasi konselor kini memvalidasi origin target melalui `safeNotificationTarget()` (PR #642).

**Status:** tinjauan kode dan assertion test lulus pada pipeline PR #642. Belum dilakukan uji browser fisik pada beragam perangkat Android atau pengujian offline end-to-end.

### Android WebView dan build
- Manifest dan kode WebView menerapkan pembatasan origin navigasi, Safe Browsing, larangan mixed content, dan izin kamera/mikrofon yang dibatasi ke origin Jitsi setelah persetujuan runtime.
- Workflow `.github/workflows/android-apk.yml` menyediakan build debug dan unsigned release serta unggah artifact.
- Workflow Android telah dijalankan pada PR #643. Clean build Gradle, assembleDebug, dan assembleRelease berhasil; kedua APK tidak kosong dan checksum SHA-256 dicetak. Run push #50484730422 dan PR #50484738443 berhasil. Artifact debug dan unsigned release tersedia selama 14 hari. Uji perangkat fisik Android 16 tetap belum dilakukan.

**Status:** build APK terverifikasi di CI; instalasi, runtime WebView, dan kamera/mikrofon pada perangkat nyata belum diverifikasi.

### Autentikasi dan operasi penghapusan
- Endpoint ruang kerja klinis mengharuskan sesi konselor yang ditandatangani.
- Cookie sesi memakai HttpOnly, Secure, dan SameSite=Lax.
- Operasi penghapusan mencabut akses Durable Object dan menghapus metadata laporan sebelum membersihkan KV; record utama klien dihapus terakhir sehingga kegagalan pembersihan tetap terlihat dan dapat dicoba ulang.
- Login rate limiting memakai Durable Object.

**Status:** tinjauan kode terarah; bukan penetration test menyeluruh dan bukan audit formal independen.

## Batasan yang masih harus ditutup
1. Desain dan implementasi serialisasi atomik untuk `handleClinicalSessionSave()`, termasuk uji dua request paralel, fencing, retry, serta pemulihan saat Worker terhenti.
2. Jalankan workflow Android secara eksplisit, simpan artifact APK, verifikasi instalasi dan kamera/mikrofon di perangkat fisik Android 16.
3. Uji PWA end-to-end di Android: update Service Worker, cache lama, offline shell, notifikasi foreground/background, serta isolasi scope dua PWA.
4. Lakukan penetration test terotorisasi untuk CSRF/XSS, session expiry, akses lintas-klien, dan pembatasan API.
5. Security alerts Dependabot/CodeQL/secret scanning belum dapat diverifikasi melalui konektor yang tersedia pada audit sebelumnya.

## Perlindungan data dan batas klinis
Tidak ada perubahan pada data klien, skoring, norma, interpretasi klinis, atau status persetujuan AI dalam tahap audit ini. Persetujuan provider AI klinis tetap fail-closed; tidak ada provider yang diaktifkan melalui bypass.

## Kesimpulan
PWA dan kontrol notifikasi telah mendapat hardening teruji pada PR #642 dan deployment Cloudflare produksi. Namun audit belum dapat dinyatakan selesai sepenuhnya karena risiko konkurensi penyimpanan sesi klinis masih memerlukan desain perubahan yang atomik, serta APK dan pengujian perangkat nyata belum diverifikasi.
