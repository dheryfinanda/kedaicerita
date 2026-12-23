# Audit repositori dan tindak lanjut — 21 Desember 2026

## Cakupan dan batas pemeriksaan

Koneksi GitHub yang tersedia menampilkan satu repositori yang dapat diaudit: `dheryyifnanda/asesmen-klinis-app`, branch `main`, snapshot `268676e7c5a747f3adf228443a0d9e307c6e04b1` (aplikasi v1.44). Tidak ada repositori lain yang terlihat melalui koneksi ini; laporan ini tidak mengklaim mencakup repositori yang tidak dibagikan ke koneksi tersebut.

Pemeriksaan mencakup metadata repo dan PR, workflow GitHub Actions beserta log job gagal terbaru yang tersedia, file konfigurasi deployment, status Worker/Cloudflare Builds, README, gerbang intake, UI konselor, dan tes regresi. Ini bukan klaim bahwa setiap baris seluruh source telah diuji manual, bukan penetration test, dan bukan validasi psikometrik instrumen.

## Ringkasan status

- CI GitHub pada `main` untuk commit snapshot berstatus **success**: Repository validation run `50613535920` dan AI governance run `50613535897`.
- Deployment Worker Cloudflare terbaru yang terlihat berasal dari Wrangler pada 20 Desember 2026 pukul 17:30:35 WIB; versi produksi 1.44 terpasang pada 100% traffic.
- Tidak ada pull request terbuka ketika audit dilakukan.
- Tidak ada deployment produksi yang dijalankan atau secret/config produksi yang diubah dalam pekerjaan audit ini.

## Bug dan perbaikan yang masuk dalam PR tindak lanjut

### P1 — UI konselor menawarkan penerbitan tautan yang ditolak backend

API Worker sudah fail-closed: penerbitan/pemulihan `/api/questionnaire-link`, pengiriman formulir kepribadian, dan intake umum terkait ditolak dengan HTTP 410; jalur K1/K2 memakai endpoint HIV/Psikososial terpisah. Tes `tests/questionnaire-entry-pause-gate.test.mjs` mengunci perilaku tersebut.

Namun, katalog UI masih mengembalikan `enabled: true`, label “Siap dibagikan”, dan tombol “Buat & Salin Tautan” untuk Sesi 1–25. Copy UI dan README juga menyatakan sesi dapat dibagikan. Ini membuat konselor mencoba tindakan yang pasti gagal dan memberi status operasional yang keliru.

Perbaikan pada PR ini:
- UI menampilkan status “Pengisian dijeda” dan menyembunyikan kontrol terbitkan tautan untuk Sesi 1–25.
- Fungsi penerbitan tautan umum dihentikan lebih awal di sisi klien; gate server tetap menjadi otoritas.
- Teks dashboard/README dan pesan smoke test diselaraskan dengan HTTP 410.
- Cache-buster aset dan cache shell PWA diperbarui agar perangkat tidak terus memakai copy UI lama.
- Tes regresi baru mengunci konsistensi source, bundle yang disajikan, dashboard, README, dan cache PWA.

Perubahan ini tidak membuka kembali intake, tidak mengubah rute K1/K2, dan tidak menyentuh kode Jurnaling Klien.

## GitHub Actions dan pull request

Kegagalan historis terbaru yang ditemukan adalah run `50613388253` pada branch keamanan akun profesional. Satu dari 993 tes gagal karena regular expression tidak valid di `tests/professional-accounts.test.mjs` (`Unmatched ')'`). Revisi tes pada PR #760 memperbaikinya; run revisi `50613459922` berhasil, PR #760 sudah digabung, dan run `main` terbaru berhasil. Tidak ada job aktif yang saat ini terdeteksi gagal; kegagalan tersebut tidak perlu di-re-run sebagai perbaikan baru.

PR #712 “Resolve phone registration deletion conflict safely” ditutup tanpa merge. Jalur yang dipilih di `main` adalah PR #711 dan #714: hapus indeks telepon KV yang cocok, tetapi pertahankan tombstone Durable Object `deleted:true` sebagai perlindungan anti-pemulihan klien yang telah dihapus. Membuka kembali #712 berisiko menghilangkan perlindungan itu. Tidak ada PR konflik terbuka yang perlu di-resolve pada saat audit.

## Cloudflare

Worker `asesmen-klinis-app` aktif; deployment produksi terbaru yang terlihat memakai Wrangler. Cloudflare Workers Builds memiliki riwayat build lama berstatus gagal (terakhir terlihat 16 Desember 2026), tetapi konfigurasi Git repository branch untuk Workers Builds adalah `__disabled__`; jalur deployment produksi sengaja dimiliki GitHub Actions/Wrangler. Karena itu, riwayat Workers Builds tersebut bukan kegagalan deploy produksi yang sedang berlangsung. Jangan mengaktifkan kembali trigger build Cloudflare tanpa desain dual-deploy yang diuji.

## Temuan yang belum ditutup

1. **Perlindungan branch `main`:** rulesets API mengembalikan daftar kosong; issue #757 melacak penerapan branch protection dan required checks. Endpoint branch protection mengembalikan 403 pada koneksi audit, sehingga detail aturan branch tidak dapat diverifikasi langsung. Pemilik repo perlu memastikan PR wajib dan checks CI wajib sebelum merge.
2. **Akun profesional:** PR #760 sengaja menahan login/sesi kolaborator sampai client-scoped RBAC tersedia dan diuji. Ini pengaman fail-closed, bukan bug yang boleh “diperbaiki” dengan membuka akses tanpa pembatasan klien.
3. **AI klinis:** gate provider masih fail-closed karena DPA, persetujuan cakupan, validasi model/lisensi, dan persetujuan spesifik belum lengkap. Jangan mengaktifkan provider atau mengirim data klien untuk membuat CI hijau.
4. **Retensi R2 dan pemulihan:** lifecycle yang terlihat hanya membersihkan multipart upload yang belum selesai; masa retensi objek selesai serta prosedur backup/restore KV/R2 belum terverifikasi. Tetapkan kebijakan retensi dan uji pemulihan dengan data sintetis sebelum perubahan penghapusan otomatis.
5. **Hardening CI/CD:** action GitHub masih menggunakan tag versi, belum seluruhnya dipatok ke commit SHA. Pertimbangkan pinning SHA dan Dependabot setelah perubahan terisolasi.
6. **Sesi dan logging:** temuan audit sebelumnya mencatat sesi Owner yang panjang serta identifier klien/sesi pada beberapa jalur log pembersihan. Redaksi log dan masa berlaku sesi perlu ditinjau; log produksi yang tidak persisten mengurangi retensi log, tetapi bukan alasan untuk mencatat identifier.
7. **Verifikasi end-to-end:** audit ini tidak menjalankan pengujian perangkat Android/WebView nyata, uji pemulihan backup, penetration test independen, atau validasi psikometrik instrumen.

## Keputusan keselamatan

Tidak ada perubahan pada rahasia, konfigurasi production Worker, akses data klien, jalur K1/K2, gate intake server, gerbang AI klinis, RBAC, data KV/R2, atau deployment produksi. Perbaikan UI dan dokumentasi diajukan melalui PR agar CI dapat memverifikasinya sebelum pemilik melakukan merge.
