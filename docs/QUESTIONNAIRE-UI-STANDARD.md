# Standar UI/UX Kuesioner — Modern Gradient Focus

Standar ini berlaku untuk seluruh halaman pengisian kuesioner klien yang sudah ada dan setiap kuesioner baru.

## Pola interaksi wajib

1. Satu pertanyaan utama per halaman/card. Jangan merender seluruh daftar pertanyaan dalam satu halaman panjang.
2. Tampilkan progres pengisian dengan progress bar dan nomor pertanyaan. Jangan pernah menampilkan skor/nilai jawaban kepada klien.
3. Gunakan pilihan jawaban berbentuk kartu radio yang dapat diketuk pada seluruh area kartu; hindari dropdown native untuk skala jawaban.
4. Sediakan hanya navigasi Berikutnya. Jangan tampilkan aksi Sebelumnya pada sesi mana pun; pertanyaan wajib harus dijawab sebelum dapat melanjutkan.
5. Tampilkan aksi Kirim jawaban hanya pada halaman terakhir. Pertahankan penyimpanan draf otomatis dan pemulihan jawaban; jangan tampilkan tombol Simpan sementara & keluar pada K1/K2.
6. Gunakan label, instruksi, dan teks jawaban yang mudah dibaca, ramah sentuhan, responsif, dan aksesibel.

## Arah visual

- Header gradasi biru–ungu.
- Card putih dengan sudut membulat dan bayangan lembut.
- Pilihan aktif menggunakan latar ungu/lavender lembut dan indikator radio yang jelas.
- Navigasi utama memakai gradasi biru–ungu.
- Animasi perpindahan ringan; hormati `prefers-reduced-motion`.

## Implementasi bersama

- Muat `questionnaire-ui.css` pada halaman kuesioner.
- Muat `questionnaire-ui.js` sebelum modul yang merender pertanyaan.
- Gunakan `window.QuestionnaireUI.renderChoices(container, config)` untuk pilihan jawaban radio.
- Gunakan `window.QuestionnaireUI.updateProgress({ current, total, label, bar })` untuk progres.
- Gunakan kelas `qf-flow-header`, `qf-question-card`, `qf-option-list`, `qf-option`, `qf-navigation`, dan `qf-button` agar konsisten.
- Pertahankan skoring di sisi server/panel pemeriksa; jangan menambahkan angka skor atau ringkasan skor pada antarmuka klien.

## Batas perubahan

Sistem ini hanya untuk alur kuesioner klien. Jangan mengubah Jurnaling Klien, penyimpanan jurnal, atau navigasi dashboard konselor saat mengimplementasikan standar ini.
