# PWA, notifikasi, dan versi aplikasi

## Aplikasi konselor

Aplikasi utama dipublikasikan sebagai PWA melalui `/manifest.webmanifest` dengan mode `standalone`. Buka aplikasi melalui HTTPS. Pada Android, gunakan menu browser **Install app** atau **Tambahkan ke layar utama** bila tersedia. Aplikasi tidak menampilkan tombol/notifikasi instalasi yang mengganggu dashboard. Pada iPhone/iPad, buka tautan melalui Safari, pilih **Bagikan**, lalu **Tambahkan ke Layar Utama**.

Setelah konselor masuk, aktifkan **Notifikasi Konselor** dan izinkan notifikasi pada browser/perangkat. Worker mengirim Web Push untuk penyelesaian Sesi 1–4, LGBTQ+ dan HIV Awareness, Penelitian HIV/IMS/Sikap Sosial, entri jurnal harian, dan sinyal urgensi jurnal. Dashboard juga memeriksa aktivitas baru setiap 12 detik saat tab terlihat. Notifikasi foreground dapat menampilkan toast, bunyi singkat dan getar; PWA dapat menampilkan badge jika platform mendukungnya.

## PWA Jurnaling Klien

Jurnaling menggunakan manifest tersendiri di `/journal.webmanifest`, dengan halaman mulai `/jurnal.html`. Konselor tetap membuat link untuk ID Klien tertentu. Link yang dibuka pertama kali menyimpan ID Klien dan access token di penyimpanan lokal perangkat tersebut agar ikon Jurnaling dapat dibuka kembali tanpa mencari link di chat.

**Catatan privasi:** simpan PWA Jurnaling pada perangkat pribadi klien, bukan perangkat bersama. Token adalah kredensial akses. Bila klien berganti perangkat atau menghapus data browser, konselor perlu menerbitkan link baru.

## Suara, getar, lock screen, dan iOS

Web Push menggunakan pesan lock-screen yang generik agar nama klien dan jenis asesmen yang sensitif tidak muncul pada layar terkunci. Android/Chrome mendukung getar melalui opsi notifikasi pada perangkat yang kompatibel. Bunyi, getar, banner melayang, dan badge tetap bergantung pada izin browser, pengaturan notifikasi OS, mode senyap/Do Not Disturb, serta kemampuan perangkat. iOS/iPadOS mendukung Web Push untuk web app yang ditambahkan ke Home Screen pada versi yang mendukung; sistem operasi tetap mengendalikan bunyi dan getar.

## Versi aplikasi dan build deployment

Versi rilis aplikasi adalah nomor semantik yang dikelola secara eksplisit. Untuk setiap rilis yang mengubah aplikasi, naikkan nomor versi web pada `worker.js`, label awal di `index.html`, fallback offline di `app.js`, pemeriksaan PWA/CI, dan `versionName` Android. Naikkan juga `versionCode` Android secara monoton setiap kali APK baru diterbitkan.

Versi rilis saat ini adalah **1.24**. Endpoint `/api/version` mengembalikan nomor rilis tersebut bersama `buildId` dan `deployedAt` dari binding `CF_VERSION_METADATA`. Metadata build berubah pada setiap deployment, tetapi tidak menggantikan kenaikan nomor versi aplikasi. Service worker memakai versi API itu untuk memisahkan cache shell antar-rilis. CI memeriksa konsistensi versi sebelum deployment dan memverifikasi versi produksi setelah deployment.
## Batas mode offline

Service worker menyimpan shell PWA dan aset statis yang pernah dimuat. Data asesmen, sinkronisasi jurnal, autentikasi, serta notifikasi server tetap memerlukan koneksi internet. Mode offline bukan pengganti mekanisme penyimpanan server.
