# Evaluasi Multi-Provider AI — Asesmen Klinis

Tanggal pembaruan: 9 Desember 2026  
Status: keputusan arsitektur disetujui; perubahan routing Copilot umum diusulkan; **inferensi klinis tetap nonaktif dan fail-closed**.

## 1. Keputusan provider

### AI Copilot umum
- **Gemini** tetap menjadi provider pertama dan perilaku default Copilot umum.
- **OpenAI** menjadi alternatif berikutnya untuk fallback umum dan bahan evaluasi kualitas.
- **Cloudflare Workers AI** tetap menjadi fallback umum terakhir selama flag dan binding tersedia.
- Urutan otomatis ditetapkan melalui `AI_ASSISTANT_AUTO_ORDER="gemini,openai,cloudflare"`.
- Anthropic tidak diaktifkan untuk Copilot umum pada tahap ini.
- Mode Bandingkan merupakan pengujian terpisah yang dapat mengirim prompt yang sama ke beberapa provider dan menimbulkan biaya pada masing-masing provider.
- Copilot umum tidak boleh membaca database klien atau menerima identitas, hasil psikotes, catatan SOAP, rekam klinis, maupun data kesehatan.

### Jalur AI klinis
- **Anthropic**: kandidat evaluasi pertama karena adapter klinis sudah tersedia, tetapi belum mendapat persetujuan klinis dan validasi model.
- **OpenAI**: kandidat evaluasi kedua; adapter terisolasi untuk uji sintetis/mock telah tersedia, tetapi belum dihubungkan ke router klinis dan belum mendapat persetujuan provider/model.
- Kedua provider diuji dan dinilai secara terpisah. Belum ada provider klinis yang dipilih atau disetujui.
- **Gemini tidak digunakan pada jalur klinis.**
- Cloudflare Workers AI tetap nonaktif untuk inferensi klinis sampai ada penilaian dan persetujuan tersendiri.
- Tidak ada fallback klinis otomatis. Kegagalan atau tidak tersedianya provider harus menghentikan pemrosesan AI, bukan mengirim ulang data ke provider lain.

## 2. Status konfigurasi dan implementasi yang teramati

| Komponen | Status |
|---|---|
| Gemini Copilot umum | Diaktifkan; ditetapkan urutan pertama |
| OpenAI Copilot umum | Diaktifkan; alternatif setelah Gemini |
| Cloudflare Workers AI umum | Diaktifkan jika binding tersedia; urutan terakhir |
| Anthropic Copilot umum | Dinonaktifkan |
| Anthropic adapter klinis | Tersedia; approval dan validasi model tetap false |
| OpenAI adapter klinis | Adapter evaluasi sintetis/mock tersedia; belum diintegrasikan ke router dan tetap diblokir |
| Gemini klinis | Diblokir |
| External clinical providers | Dinonaktifkan |
| Clinical provider approval required | true |
| Clinical automatic fallback | Nonaktif |

Status konfigurasi atau keberadaan API key bukan bukti persetujuan pemrosesan data klinis.

## 3. Gerbang sebelum provider klinis dapat diuji

Setiap provider harus lolos penilaian terpisah dan terdokumentasi:

1. Ketentuan penggunaan provider secara eksplisit mengizinkan use case klinis yang dimaksud.
2. DPA/BAA bila relevan, retensi, lokasi pemrosesan, subprosesor, penghapusan, dan penggunaan data untuk pelatihan ditinjau.
3. Peninjauan hukum, privasi, keamanan, dan tata kelola organisasi diselesaikan sesuai hukum yang berlaku, termasuk ketentuan pelindungan data pribadi Indonesia.
4. Persetujuan klien yang eksplisit, spesifik, terinformasi, dapat dicabut, dan terikat pada provider, model, tujuan, serta sesi sudah tersedia. Persetujuan layanan umum tidak cukup.
5. Endpoint, autentikasi, TLS, egress allowlist, batas ukuran, timeout, dan kontrol akses diverifikasi.
6. Versi model, lisensi, batas konteks, evaluasi kualitas, bias, dan keselamatan diuji menggunakan data sintetis atau data yang telah dianonimkan secara memadai.
7. Audit hanya mencatat metadata operasional minimum; prompt, isi dokumen, jawaban, dan output klinis tidak boleh masuk log atau trace.

Persetujuan pemilik aplikasi untuk mengembangkan fitur bukan pengganti persetujuan klien, persetujuan organisasi, atau peninjauan provider.

## 4. Batas keselamatan yang tidak berubah

- Skoring instrumen tetap dihitung secara deterministik di server.
- Penanda keselamatan kritis tidak boleh dibuat, dihapus, atau ditimpa model generatif.
- AI hanya dapat membantu menyusun draf yang dapat diedit.
- Setiap draf harus menunjukkan provider/model dan versi, waktu, serta provenance input.
- Pemeriksa manusia tetap memegang keputusan klinis dan persetujuan laporan final.
- Jika semua provider yang disetujui gagal atau tidak tersedia, aplikasi harus tetap dapat menyelesaikan alur deterministik dan menyatakan bahwa AI tidak tersedia.
- File klinis tidak boleh masuk ke AI Copilot umum.

## 5. Observability dan penyimpanan

Konfigurasi observability kini menonaktifkan invocation logs dan persistent logs/traces. Sampling observability non-persisten tetap dapat digunakan untuk diagnosis operasional, tetapi bukan bukti bahwa seluruh jalur bebas konten sensitif. Sebelum pemrosesan klinis apa pun diaktifkan, tetap perlu pembuktian bahwa request body, prompt, jawaban, dokumen, token, dan output tidak direkam oleh Worker, middleware, exception handler, maupun provider. Audit keamanan yang tidak mengandung konten klinis tetap dapat dipertahankan.

File dokumen untuk fitur analisis mendatang harus diproses sementara di memori, tidak disimpan ke KV/R2 atau arsip permanen, dan dibersihkan setelah pemrosesan. Hasil hanya disimpan jika konselor secara eksplisit memilih menyimpannya.

## 6. Tahapan kerja

### Tahap A — routing Copilot umum
- Pertahankan Gemini sebagai urutan pertama.
- Tempatkan OpenAI sebagai alternatif berikutnya.
- Pertahankan Cloudflare Workers AI sebagai fallback umum terakhir.
- Tambahkan regression guard agar urutan dan pemisahan jalur tidak berubah tanpa disengaja.
- Samakan urutan provider pada status adapter dengan urutan eksekusi Copilot.
- Nonaktifkan invocation logs dan retensi persisten logs/traces untuk mengurangi jejak operasional yang tersimpan.

### Tahap B — evaluasi klinis terisolasi
- Audit adapter Anthropic dan lengkapi test menggunakan fixture sintetis.
- Rancang dan implementasikan adapter OpenAI klinis secara terpisah, tetap dinonaktifkan.
- Bandingkan kualitas, keselamatan, latensi, biaya, retensi, dan persyaratan pemrosesan secara terpisah.
- Jangan mengirim data klien nyata selama tahap evaluasi teknis.

### Tahap C — consent dan pengamanan dokumen
- Buat persetujuan pemrosesan AI per provider, tujuan, model, dan sesi.
- Terapkan validasi consent di server, bukan hanya UI.
- Implementasikan parser/OCR dengan batas ukuran, validasi MIME, sanitasi, dan cleanup.
- Pastikan observability tidak merekam konten klinis.
- Tambahkan uji negatif untuk membuktikan bahwa jalur klinis menolak request tanpa seluruh gate.

### Tahap D — validasi dan aktivasi terkontrol
- Lakukan tinjauan hukum/privasi/keamanan dan validasi klinis.
- Aktivasi hanya setelah seluruh bukti persetujuan dan pengujian tersedia.
- Perubahan flag approval harus menjadi perubahan terpisah yang dapat diaudit; tidak boleh diaktifkan sebagai efek samping deployment fitur umum.

## 7. Definition of Done tahap routing aman

- Gemini berada di urutan pertama Copilot umum dan OpenAI di urutan kedua.
- Regression checks memverifikasi urutan provider umum dan flag klinis fail-closed.
- Tidak ada secret/API key yang ditambahkan atau diubah.
- Tidak ada permintaan inferensi klinis yang dilakukan.
- Tidak ada flag persetujuan klinis yang diaktifkan.
- Tidak ada deployment produksi dari branch perubahan ini.
