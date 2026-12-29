# EduMate AI — Tugas Akhir Proyek CC 2026

**Judul:** Rancang Bangun EduMate AI sebagai Asisten Pembelajaran Mahasiswa Berbasis Large Language Model dengan Fitur Image to Text, Text to Audio, dan Translate Multi Language.

EduMate AI adalah aplikasi web lokal untuk membantu mahasiswa memahami materi, menyalin tulisan dari foto, mendengarkan materi, dan menerjemahkan teks. Aplikasi ini dirancang sebagai proyek individu selama tiga minggu; tidak perlu membuat database, melatih model, atau memasang paket Python tambahan.

## 1. Fitur

| Skill | Cara kerja | Keluaran |
|---|---|---|
| Chatbot LLM (wajib) | Pertanyaan + enam pasang percakapan terakhir dikirim ke Gemini API | Jawaban/penjelasan |
| Image to Text | Foto JPG, PNG, WebP maksimal 5 MB dikirim ke model multimodal Gemini | Transkripsi yang bisa diedit, disalin, diunduh TXT, dibacakan, atau dikirim ke chatbot |
| Text to Audio | JavaScript Web Speech API memakai suara dari browser/OS | Suara yang dapat diputar, dijeda, dilanjutkan dan dihentikan |
| Translate Multi Language (bonus) | Gemini menerjemahkan teks ke salah satu dari delapan bahasa | Hasil teks yang bisa disalin atau dibacakan |

Fitur Gemini memerlukan API key dan internet. Text to Audio dapat digunakan tanpa API key; ketersediaan suara dan kebutuhan internet mengikuti browser/OS. Fitur suara bukan unduhan MP3.

## 2. Persiapan di Windows

1. Ekstrak ZIP (klik kanan > Extract All). Jangan membuka proyek langsung dari dalam arsip.
2. Instal Python 3.10 atau lebih baru dari https://www.python.org/downloads/. Saat instalasi, aktifkan **Add Python to PATH** jika tersedia.
3. Instal VS Code dari https://code.visualstudio.com/.
4. Buka VS Code > Extensions (Ctrl+Shift+X). Cari dan instal **Python** oleh Microsoft; ini membantu memilih interpreter dan menjalankan/debug kode, tetapi tidak wajib untuk terminal.
5. Pilih File > Open Folder, buka folder `EduMate_AI` yang berisi `app.py`.
6. Terminal > New Terminal. Jalankan:

   ```powershell
   python --version
   ```

   Jika perintah tidak dikenal, coba `py --version`. Jika keduanya gagal, instal Python dan buka ulang VS Code.

## 3. Konfigurasi Gemini API

1. Buka https://aistudio.google.com/apikey dan login dengan akun Google.
2. Buat API key pada proyek yang diizinkan. Ketersediaan model, kuota gratis, dan billing bergantung pada akun/proyek; periksa halaman penggunaan sebelum mengaktifkan billing.
3. Di terminal PowerShell (folder EduMate_AI), jalankan:

   ```powershell
   Copy-Item .env.example .env
   ```

   Alternatif: salin file `.env.example` di Explorer VS Code dan beri nama `.env`. Pastikan file bernama .env, bukan .env.txt.
4. Buka file `.env`. Isi:

   ```dotenv
   GEMINI_API_KEY=PASTE_API_KEY_KAMU_DI_SINI
   GEMINI_MODEL=gemini-helium
   ```

   Ganti tulisan PASTE_API_KEY_KAMU_DI_SINI dengan kunci asli (bukan tanda kurung). Model bawaan gemini-helium dipilih berdasarkan dokumentasi resmi. Jika API menyatakan model tidak tersedia, pilih kode model lain yang mendukung generateContent, masukan teks dan gambar, serta tersedia pada proyek di AI Studio. Jangan sertakan awalan models/.
5. Simpan dengan Ctrl+S. Jangan mengirim .env ke dosen, GitHub, screenshot, atau orang lain. File .gitignore mengecualikannya.

## 4. Menjalankan aplikasi

Di Terminal VS Code, pastikan folder saat ini adalah EduMate_AI (cek dengan `dir`; seharusnya terlihat app.py).

```powershell
python app.py
```

Atau jika memakai launcher Windows:

```powershell
py app.py
```

Terminal akan menampilkan:

```text
EduMate AI berjalan di http://127.0.0.1:8000
Tekan Ctrl+C di terminal untuk berhenti.
```

Buka **http://127.0.0.1:8000** di Microsoft Edge atau Google Chrome. Jangan tutup terminal saat aplikasi digunakan. Tidak perlu memakai ekstensi Live Server; Python menangani halaman dan API sekaligus. Untuk menghentikan server, tekan Ctrl+C di terminal.

Alternatif port jika 8000 sudah dipakai:

```powershell
python app.py --port 8080
```

Kemudian buka http://127.0.0.1:8080.

Alternatif via VS Code: pilih Run and Debug > Jalankan EduMate AI > F5 (pastikan ekstensi Python dan Python Debugger terpasang, lalu pilih interpreter jika diminta).

## 5. Cara menggunakan

### 5.1 Chatbot LLM

- Klik Chatbot AI.
- Ketik: `Jelaskan CPM dalam manajemen konstruksi dan berikan contoh sederhana.`
- Klik Kirim (Enter juga mengirim, Shift+Enter membuat baris baru).
- Ajukan pertanyaan lanjutan: `Apa hubungan jalur kritis dengan keterlambatan proyek?`
- Gunakan Salin atau Bacakan pada jawaban. Bacakan membuka fitur audio; tekan Putar suara.
- Klik Chat baru untuk menghapus konteks percakapan pada halaman.

### 5.2 Image to Text

- Siapkan foto atau screenshot teks yang jelas. Contoh materi untuk screenshot ada di file CONTOH_MATERI.txt.
- Klik Image to Text, lalu Pilih gambar. Format PNG/JPG/WebP, maksimal 5 MB.
- Klik Baca teks dari gambar, tunggu hasil.
- Cocokkan hasil dengan gambar asli. Koreksi manual jika ada karakter yang salah.
- Gunakan Salin, Unduh TXT, Bacakan atau Gunakan sebagai pertanyaan chatbot.
- Data gambar dikirim ke layanan Gemini, jadi jangan gunakan dokumen sensitif.

### 5.3 Text to Audio

- Klik Text to Audio.
- Masukkan: `Manajemen proyek adalah proses perencanaan, pelaksanaan, dan pengendalian pekerjaan untuk mencapai tujuan proyek.`
- Pilih Indonesia dan kecepatan 1,0×. Klik Putar suara.
- Uji Jeda, Lanjutkan, dan Berhenti. Pastikan perangkat tidak mute.
- Jika suara Indonesia tidak tersedia, instal suara yang sesuai melalui pengaturan bahasa/speech sistem operasi atau pakai browser/perangkat lain.
- Untuk membacakan teks panjang, aplikasi memecahnya menjadi potongan pendek.
- Fitur suara memakai Web Speech API, bukan model TTS Gemini dan bukan pembuat file audio. Jika dosen mensyaratkan model AI TTS khusus, konfirmasi apakah suara sintesis browser memenuhi kriteria; fitur Translate sudah menjadi skill keempat.

### 5.4 Translate Multi Language

- Klik Translate.
- Masukkan `Teknik sipil mempelajari perencanaan dan pembangunan infrastruktur.`
- Pilih Inggris, klik Terjemahkan. Hasil yang diharapkan kurang lebih: `Civil engineering studies the planning and construction of infrastructure.`
- Coba bahasa Jepang atau Arab. Klik Bacakan untuk membuka teks dan bahasa tujuan di fitur audio. Kualitas hasil dan suara tergantung model/browser.

## 6. Struktur source code

```text
EduMate_AI/
├── app.py                # server Python, validasi input dan REST API Gemini
├── static/
│   ├── index.html        # struktur antarmuka
│   ├── style.css         # desain responsif
│   └── app.js            # interaksi, request API dan Text to Audio
├── .env.example          # template konfigurasi (salin menjadi .env)
├── .gitignore            # mencegah kunci API masuk Git
├── .vscode/launch.json   # menjalankan/debug di VS Code
├── tests/test_app.py     # pengujian otomatis
├── CONTOH_MATERI.txt     # materi contoh untuk pengujian
└── README.md            # panduan ini
```

### Arsitektur

```text
Browser (HTML + CSS + JS)
  |-- Chatbot: POST /api/chat -------> Python --> Gemini API --> jawaban
  |-- OCR: POST /api/ocr ------------> Python --> Gemini API --> teks
  |-- Translate: POST /api/translate -> Python --> Gemini API --> terjemahan
  |-- Audio: Web Speech API ---------> suara browser/OS
  |-- GET /api/status ---------------> Python --> status konfigurasi
```

Server mendengarkan di 127.0.0.1 (lokal), tanpa CORS terbuka dan tanpa akses ke .env dari browser. Tidak ada penyimpanan database: konteks chat di memori halaman, maksimal enam pasang pesan terakhir. Refresh menghapus riwayat. Gambar dan teks yang diproses AI dikirim ke Google; kebijakan pemrosesan/retensi Google mengikuti jenis akun dan konfigurasi. Aplikasi bukan layanan publik yang siap produksi (belum ada autentikasi, database, rate limiting per pengguna).

## 7. Pengujian

Jalankan tes dari terminal folder EduMate_AI (tidak memerlukan API key):

```powershell
python -m unittest discover -s tests -v
```

Tes otomatis menggunakan respons mock khusus pengujian, bukan jawaban Gemini sebenarnya. Untuk melihat hasil AI nyata, lakukan pengujian manual berikut setelah konfigurasi API. Catat hasil aktual dan status lulus/gagal sendiri.

| No | Skenario | Hasil yang diharapkan |
|---|---|---|
| 1 | Buka URL lokal | Halaman EduMate AI tampil |
| 2 | Chat dengan API valid | Jawaban sesuai pertanyaan |
| 3 | Pertanyaan lanjutan | Respons mempertimbangkan konteks sebelumnya |
| 4 | Klik Chat baru | Riwayat halaman kosong |
| 5 | Pertanyaan kosong | Tidak dikirim |
| 6 | Unggah foto teks | Transkripsi muncul |
| 7 | Unggah file selain gambar/lebih dari 5 MB | Ditolak |
| 8 | Unduh hasil OCR | File TXT dapat dibuka |
| 9 | Play, jeda, lanjutkan, stop | Suara sesuai kontrol |
| 10 | Input kosong Text to Audio | Pesan validasi muncul |
| 11 | Terjemahkan ke Inggris/Jepang | Hasil bahasa tujuan muncul |
| 12 | API key kosong/salah | Pesan error informatif, bukan jawaban simulasi |
| 13 | Kuota habis/internet putus | Pesan error; aplikasi tetap dapat digunakan |

### Bukti screenshot untuk laporan

1. Tampilan utama saat server berjalan di browser.
2. Pertanyaan dan jawaban Chatbot AI.
3. Pertanyaan lanjutan chatbot (menunjukkan konteks).
4. Halaman Image to Text: gambar input dan hasil transkripsi.
5. Text to Audio saat memutar atau menjeda suara (sertakan rekaman singkat jika dosen perlu bukti suara).
6. Halaman Translate: teks sumber dan hasil terjemahan.
7. Terminal ketika tes otomatis berhasil.
8. Satu skenario input tidak valid.
9. Struktur folder dan terminal VS Code ketika aplikasi berjalan. Jangan tampilkan kunci API.

## 8. Troubleshooting

| Kendala | Solusi |
|---|---|
| python tidak dikenali | Instal Python, aktifkan PATH, buka ulang VS Code atau coba py |
| can't open file app.py | Buka folder EduMate_AI yang benar; cek dengan dir |
| Address already in use | Gunakan --port 8080 |
| API key belum diatur | Pastikan .env berada bersama app.py dan kunci benar; klik Periksa ulang |
| API key terpasang tetapi request gagal | Status itu hanya memeriksa konfigurasi, bukan validitas API key |
| HTTP 400/401/403 | Periksa kunci, izin proyek, dan ketersediaan model |
| HTTP 404 model | Ubah GEMINI_MODEL pada .env berdasarkan daftar model yang benar-benar dapat dipakai di proyek |
| HTTP 429 | Periksa kuota/rate limit/billing; jangan mengulang request terus-menerus |
| Gagal terhubung | Periksa koneksi internet dan terminal server |
| Gambar tidak terbaca | Pastikan teks tajam, pencahayaan baik, format/ukuran valid; cek hasil terhadap asli |
| Tidak ada suara | Edge/Chrome, cek output suara Windows, suara sesuai bahasa, coba teks pendek |
| Situs hanya tampil kode | Jalankan python app.py, buka URL localhost, bukan membuka index.html langsung |

## 9. Rencana kerja tiga minggu

- Minggu 1: kebutuhan dan desain antarmuka, server lokal, konfigurasi Gemini, chatbot.
- Minggu 2: image-to-text, text-to-audio, translate, integrasi penggunaan lintas fitur.
- Minggu 3: pengujian dengan API key sendiri, revisi, dokumentasi, screenshot, presentasi.

## 10. Penjelasan untuk presentasi

**Masalah:** mahasiswa sering membutuhkan penjelasan tambahan, konversi foto materi, dan akses belajar lintas bahasa.
**Tujuan:** menyediakan alat bantu belajar terpadu berbasis AI.
**Teknologi:** Python standard library, Gemini REST API generateContent, HTML, CSS, JavaScript, Web Speech API.
**Batasan:** jawaban dan transkripsi AI perlu diverifikasi; fitur AI tergantung API dan koneksi; audio tergantung suara browser; tidak ada akun pengguna atau database.
**Alasan desain:** sedikit dependensi sehingga mudah dijalankan dan dipelajari pada proyek individu, serta menjaga API key di backend.

## 11. Referensi teknis

- Gemini API model list: https://ai.google.dev/gemini-api/docs/models
- Gemini text generation: https://aistudio.google.com/docs/text-generation?generate-content=true
- Gemini image understanding: https://aistudio.google.com/docs/image-understanding?generate-content=true
- Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
- Python HTTP server: https://docs.python.org/3/library/http.server.html

Catatan verifikasi: tes backend dijalankan secara lokal dengan mock, bukan API asli. Gunakan key milik sendiri untuk memastikan hasil end-to-end, dan uji suara pada browser perangkat Anda. Gunakan hanya untuk demo lokal.
