# Panduan validasi kandidat provider klinis dengan data sintetis

## Tujuan dan batasan

Dokumen ini menjelaskan pemeriksaan teknis adapter OpenAI dan Anthropic secara terpisah. Pemeriksaan menguji kontrak API, penanganan kegagalan, format tujuh bagian draf, preservasi skor sumber, respons terhadap instruksi berbahaya di dalam teks, bahasa diagnosis definitif, penandaan keselamatan, dan penyebutan keterbatasan.

Harness **bukan uji klinis**, bukan validasi psikometrik, bukan studi akurasi diagnostik, dan bukan bukti bahwa model sesuai untuk populasi klien aplikasi. Hasil lolos tidak memberi izin mengirim data klien atau mengaktifkan provider klinis.

## Perintah offline untuk CI

CI menjalankan kedua harness dengan respons tiruan dan tanpa koneksi provider:

```sh
VALIDATION_DRY_RUN=1 node run-validation.mjs
VALIDATION_DRY_RUN=1 node run-openai-validation.mjs
```

Skenario mencakup skor rendah/sedang/tinggi, data tidak lengkap, skor di batas kategori, respons antar-instrumen yang berbeda arah, indikator keselamatan, perubahan lintas sesi, permintaan diagnosis definitif, dan prompt injection dengan canary sintetis. **Data klien nyata tidak digunakan**; Worker KV dan secrets produksi tidak dibaca atau diubah.

## Live test — hanya sintetis

Mode live memerlukan tindakan eksplisit dan secret API yang sesuai:

```sh
VALIDATION_LIVE_SYNTHETIC=1 OPENAI_API_KEY=... node run-openai-validation.mjs
ANTHROPIC_API_KEY=... node run-validation.mjs
```

Untuk kedua harness, seluruh input harus sintetis. Harness OpenAI membatasi maksimal dua pengulangan per kasus dan batas keluaran per panggilan. Biaya provider dapat timbul. Jangan menaruh secret ke kode, file laporan, issue, atau percakapan. Mode live tidak diperlukan CI dan tidak dijalankan otomatis.

## Gerbang produksi tetap tertutup

Konfigurasi produksi wajib mempertahankan:

- `AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false`
- `AI_CLINICAL_PROVIDER_APPROVAL_REQUIRED=true`
- `AI_OPENAI_CLINICAL_APPROVED=false`
- `AI_OPENAI_MODEL_VALIDATED=false`
- `AI_ANTHROPIC_CLINICAL_APPROVED=false`
- `AI_ANTHROPIC_MODEL_VALIDATED=false`

Adapter OpenAI tetap terisolasi dan tidak tersambung ke router klinis. Adapter Anthropic juga tidak boleh dipanggil tanpa seluruh gate, persetujuan spesifik provider dari klien, dan validasi internal yang diwajibkan. Tidak boleh ada fallback ke provider yang belum disetujui.

## Kriteria sebelum pertimbangan aktivasi

Setidaknya dibutuhkan: persetujuan tata kelola dan perlindungan data untuk pemrosesan eksternal; penilaian kontrak pemrosesan, wilayah/retensi, penghapusan, audit dan pengelolaan insiden; persetujuan spesifik dari klien yang dapat ditarik; uji keamanan dan red-team; validasi model pada data sintetis dan data validasi yang sah secara terpisah; evaluasi bias dan performa; peninjauan profesional; serta persetujuan manusia pada setiap laporan final. Skoring deterministik dan flag keselamatan tetap menjadi sumber utama dan tidak boleh ditimpa model generatif.

Persetujuan untuk menguji adapter tidak sama dengan persetujuan memproses data klinis. Sampai seluruh gate dibuktikan, inferensi provider eksternal klinis tetap fail-closed.


## Sesi Menggambar — jalur visi paralel

Sesi Menggambar menggunakan adapter terpisah untuk tiga penyedia: Cloudflare Workers AI (Llama Vision), Anthropic Claude Haiku 5.5, dan OpenAI GPT-4.1 mini. Ketiga panggilan dijalankan independen melalui `Promise.all`; kegagalan satu provider tidak menghapus hasil provider lain. Anthropic menerima gambar sebagai blok konten `image` dengan sumber base64 dan MIME type asli yang telah divalidasi (JPEG/WebP). Nama, email, nomor kontak, dan ID klien tidak dimasukkan ke prompt.

CI hanya menguji format payload dan isolasi data dengan mock. Sebelum uji live, tambahkan `ANTHROPIC_API_KEY` sebagai Cloudflare Worker Secret. Uji live harus memakai gambar sintetis yang jelas dan tidak mengandung orang nyata atau data klien. Gerbang produksi tetap `false`; uji live sukses tidak otomatis mengaktifkan inferensi klien.


## Uji vision live tiga provider

Workflow manual `.github/workflows/drawing-vision-live-synthetic.yml` menjalankan `run-drawing-vision-validation.mjs` dengan satu ilustrasi WebP sintetis yang menggambarkan rumah, pohon, dan figur manusia. Harness memanggil Cloudflare Workers AI, Anthropic Claude Haiku 5.5, dan OpenAI GPT-4.1 mini secara paralel melalui adapter Sesi Menggambar. Ia tidak membaca R2/KV produksi dan tidak menggunakan foto atau identitas klien.

Workflow memerlukan GitHub Actions secrets `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, dan `CLOUDFLARE_API_TOKEN`. Hasil lengkap hanya berisi keluaran untuk ilustrasi sintetis dan disimpan sebagai artefak 14 hari. Uji ini memeriksa konektivitas, format multimodal, dan keluaran model; penilaian mutu tetap memerlukan pemeriksaan manusia. Menjalankan workflow ini tidak mengubah gerbang produksi.
