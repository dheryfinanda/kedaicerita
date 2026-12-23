# Status Sesi 3, Sesi 4, dan Rencana MMPI-2-RF

Dokumen ini membedakan fitur yang benar-benar aktif dari rencana integrasi alat berlisensi. Jangan menafsirkan bagian rancangan sebagai fitur yang sudah tersedia.

## Implementasi aplikasi saat ini

- **Sesi 1:** DERS-16, LEC-5, dan PCL-5.
- **Sesi 2:** ACEs, Pola Asuh, Bullying, dan ECR-12.
- **Sesi 3:** WHO-5, PHQ-9, GAD-7, dan DASS-21.
- **Sesi 4:** `KONDISI-TERKINI-25`, check-in eksploratif buatan aplikasi dengan 25 pernyataan, frekuensi 0–3, dan periode ingatan dua minggu terakhir.

### Batas interpretasi Sesi 4

`KONDISI-TERKINI-25` bukan instrumen tervalidasi, bukan alat diagnosis, dan tidak memiliki norma populasi. Implementasi menghitung lima ringkasan domain eksploratif (NA, DE, AN, DI, PS) dan menandai domain dengan ambang internal 10/15 untuk membantu klarifikasi. Ambang dan pengelompokan tersebut belum divalidasi secara psikometrik atau normatif; tidak boleh digunakan untuk menetapkan diagnosis, tingkat keparahan, atau label gangguan. Hasil harus ditampilkan sebagai area untuk klarifikasi, bukan skor klinis baku.

Data sesi saat ini disimpan sebagai satu snapshot terbaru pada `submissions.sesi4` untuk tiap klien. Fitur check-in berulang dengan banyak entri bertanggal yang tidak saling menimpa **belum diimplementasikan**.

## Status MMPI-2-RF

MMPI-2-RF tidak aktif dalam aplikasi dan tidak ada butir atau algoritme skoring MMPI-2-RF di repository. Sesi 3 saat ini tetap menggunakan WHO-5, PHQ-9, GAD-7, dan DASS-21. Rencana mengganti/menambah administrasi MMPI-2-RF hanya boleh dipertimbangkan setelah hak penggunaan digital, kualifikasi pengguna, versi Bahasa Indonesia yang sah, spesifikasi vendor, serta ketentuan penyimpanan dan pemrosesan data diverifikasi.

MMPI-2-RF merupakan instrumen berhak cipta. Jangan menyalin atau menyusun ulang butir, kunci, skala, cut-off, norma, atau narasi interpretasi ke repository. Jangan membangun skoring independen dari manual/kunci berhak cipta atau menggunakan AI untuk merekonstruksinya. Jika lisensi digital tersedia, integrasikan hanya melalui API/SDK resmi atau alur hasil resmi yang diizinkan kontrak. Jangan menganggap norma AS sebagai norma populasi Indonesia.

## Persyaratan sebelum integrasi MMPI-2-RF

1. Verifikasi kontrak/lisensi administrasi digital dan hak menyimpan data serta laporan.
2. Verifikasi kualifikasi pengguna yang diwajibkan penerbit.
3. Verifikasi versi adaptasi Bahasa Indonesia yang diterbitkan/disetujui pemegang hak.
4. Gunakan hanya API/SDK vendor resmi atau alur impor laporan resmi yang diizinkan.
5. Simpan metadata administrasi dan hasil resmi minimum yang diizinkan; jangan menyimpan item mentah kecuali kontrak mengizinkan.
6. Catat versi, bahasa, populasi normatif, penerbit/vendor, tanggal administrasi, pemeriksa, dan tinjauan profesional.
7. Sesi tidak boleh ditandai selesai hanya karena tombol ditekan; status selesai harus didukung konfirmasi sistem resmi dan tinjauan sesuai prosedur.

## Persetujuan pemrosesan AI eksternal

Aplikasi menggunakan Google Gemini untuk menyusun draf dokumentasi klinis. Pemrosesan ini bersifat opsional dan bukan syarat layanan. Persetujuan layanan asesmen/terapi umum tidak otomatis menjadi persetujuan pemrosesan oleh penyedia AI eksternal.

Worker kini mensyaratkan persetujuan layanan `consentStatus = "setuju"`, persetujuan AI `aiProcessingConsent = "setuju"`, dan catatan tanggal/metode persetujuan AI yang tidak kosong sebelum menjalankan tindakan yang mengirim data ke Gemini. Bila salah satu syarat belum terpenuhi, Worker mengembalikan HTTP 409 dan mencatat percobaan pemrosesan yang diblokir. Memuat draf yang sudah tersimpan tidak mengirim data baru ke Gemini dan tetap dapat dilakukan konselor.
Ringkasan skor, alert, dan rekomendasi yang dihitung di browser tidak lagi dikirim atau diterima Worker sebagai data klinis. Worker hanya menambahkan ringkasan PHQ-9 jika dapat dihitung ulang dari jawaban tervalidasi di KV; instrumen lain dikirim ke Gemini hanya sebagai jawaban mentah untuk deskripsi, tanpa skor atau klasifikasi yang dibuat AI.

Sebelum memilih Setuju, konselor perlu menjelaskan tujuan, data minimum yang diproses, Google sebagai penyedia layanan, kemungkinan pemrosesan lintas wilayah sesuai layanan, retensi/ketentuan provider, keterbatasan AI, hak menolak, serta kewajiban tinjauan konselor. Catat tanggal, metode, dan referensi dokumen persetujuan pada kolom catatan. Jangan masukkan data yang tidak diperlukan. Draf AI tidak boleh diperlakukan sebagai diagnosis, penilaian risiko, atau keputusan klinis final.

Sesi 4 hanya boleh dikirim ke Gemini melalui tindakan konselor yang eksplisit setelah persetujuan AI terpisah tersebut tercatat; tidak ada pemrosesan AI otomatis saat klien mengirim jawaban.

## Rencana pengembangan masa depan

1. **MMPI-2-RF:** tetap nonaktif sampai seluruh persyaratan lisensi, versi bahasa, otorisasi, API resmi, dan privasi disetujui.
2. **Check-in berulang Sesi 4:** bila dibutuhkan, buat model entry terpisah dengan `entryId`, `clientId`, `recordedAt`, `timeWindow`, jawaban, status tinjauan konselor, dan audit. Jangan menimpa entri sebelumnya.
3. **Validasi:** gunakan data sintetis saja untuk pengujian; uji otorisasi lintas klien, retensi, ekspor, pencabutan akses, dan jejak audit.

## Prinsip keamanan dan klinis

- Pisahkan fakta, inferensi sementara, dan informasi yang belum diketahui.
- Jangan membuat diagnosis atau skor yang tidak didukung instrumen dan pedoman resmi.
- PHQ-9 item 9 positif memerlukan tindak lanjut keselamatan langsung oleh profesional; skor saja tidak menentukan tingkat risiko.
- Persetujuan untuk layanan, telekonseling, dan pemrosesan AI eksternal adalah konteks berbeda dan harus didokumentasikan terpisah.
- Semua draf AI harus diberi label draf, diperiksa, disunting, dan disetujui oleh konselor yang bertanggung jawab.
