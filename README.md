# QC Sasirangan — Quality Control Management System

Web app (Firebase) yang dibungkus jadi APK Android lewat GitHub Actions. Tanpa Android Studio, gratis (paket Spark).

## Isi
- Login 6 akun + role: **fg, rm, process (3 analis), spv** (SPV = hanya lihat, kecuali saklar divisi diaktifkan)
- Process Analys: **FFA (9 baris), AV (10), Kadar Lemak (10), Kadar Air (7, ada no. botol)**, hasil otomatis, tambah/hapus baris
- Shift 1/2/3, status Draft/Final, jejak perubahan (siapa, kapan, nilai lama→baru)
- Riwayat + filter, PDF rapi + tanda tangan, bagikan WA/email, ekspor CSV
- Real-time, mode offline otomatis, keamanan lewat Firestore Rules
- FG, RM, Process Field = "Segera hadir"

---
## LANGKAH 1 — Siapkan Firebase
1. https://console.firebase.google.com → **Add project** (nama bebas).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** → pilih lokasi `asia-southeast2 (Jakarta)` → mode **Production**.
4. **Project settings (ikon roda gigi) → Your apps → ikon `</>` (Web)** → daftarkan app → salin objek `firebaseConfig`.
5. Buka file `src/firebase-config.js`, ganti semua nilai `ISI_...` dengan milikmu.

## LANGKAH 2 — Buat 6 akun
**Authentication → Users → Add user.** Login di aplikasi cukup mengetik username (bagian sebelum `@`).

| Username | Email di Firebase | Role |
|---|---|---|
| fg | fg@qcsasirangan.com | fg |
| rm | rm@qcsasirangan.com | rm |
| process1 | process1@qcsasirangan.com | process |
| process2 | process2@qcsasirangan.com | process |
| process3 | process3@qcsasirangan.com | process |
| spv | spv@qcsasirangan.com | spv |

Buat password kuat untuk tiap akun. **Salin UID** setiap user (kolom "User UID").

## LANGKAH 3 — Daftarkan role di Firestore
**Firestore → Start collection** → ID koleksi: `users`. Untuk tiap akun, **Document ID = UID akun tersebut**, dengan 2 field (string):
- `role` = `fg` / `rm` / `process` / `spv`
- `name` = nama tampil (mis. `Analis Shift 1`, `Supervisor`)

> Tanpa dokumen ini, akun tidak bisa masuk. Ganti password/nonaktifkan akun: lewat Authentication di console.

## LANGKAH 4 — Pasang Security Rules
**Firestore → Rules** → hapus isi lama → tempel isi file `firestore.rules` → **Publish**.
Ini yang benar-benar mengunci akses: akun FG tidak bisa membaca data Process walau lewat jalur lain.

## LANGKAH 5 — Upload ke GitHub
1. https://github.com → **New repository** (Private disarankan), branch `main`.
2. Upload **semua isi** zip ini (termasuk folder `.github`; folder berawalan titik kadang tidak ikut saat drag-drop di HP/web, jadi cek bahwa `.github/workflows/build-apk.yml` ada). Alternatif lewat komputer:
```
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```
3. Tab **Actions** → workflow **Build APK** berjalan otomatis (atau klik **Run workflow**). Tunggu ±5–8 menit sampai hijau ✅.

## LANGKAH 6 — Unduh & pasang APK
1. Klik run yang berhasil → bagian **Artifacts** → unduh `QC-Sasirangan-APK` (zip, isinya `app-debug.apk`).
2. Kirim ke HP, buka, izinkan "Install dari sumber tidak dikenal", lalu pasang.
3. Setiap kali kamu mengubah kode lalu push, APK baru otomatis dibuat.

## LANGKAH 7 — Pengaturan awal (login sebagai spv)
Beranda → **Pengaturan**:
- Saklar izin edit SPV per divisi (default mati = hanya lihat)
- Angka di belakang koma, normalitas KOH default
- Batas spesifikasi Min/Maks tiap analisa (di luar batas → merah di layar & PDF)

## Cara pakai analis
Process → Process Analys → pilih analisa → pilih **tanggal & shift** → isi data (hasil muncul otomatis) → **Finalkan** bila sudah selesai (terkunci; **Buka kunci** tercatat di jejak). Tombol **PDF & Bagikan** membuka menu share HP (WhatsApp/email). Data tersimpan otomatis dan tampil real-time di HP lain; saat sinyal putus tetap bisa input, sinkron otomatis saat online.

## Catatan penting
- **Kuota gratis Spark** (±50rb baca & 20rb tulis per hari) sangat cukup untuk 10 orang.
- **Backup**: pakai Riwayat → Ekspor CSV secara berkala (paket gratis tanpa backup otomatis).
- API key Firebase di APK memang publik; yang melindungi data adalah **Rules** + login, jadi jangan lewati Langkah 4.
- Jika dua analis mengedit **sheet yang sama** (tanggal+shift+jenis sama) bersamaan, perubahan terakhir yang menang. Gunakan satu analis per lembar.
- Ganti motif/warna sasirangan di `src/style.css` (variabel `--kain`, `--gold`). Logo/ikon APK masih bawaan Capacitor.
- Mengubah nama pengguna dari `@qcsasirangan.com`: ubah `DOM` di `src/app.js`.

## Pemecahan masalah
| Masalah | Solusi |
|---|---|
| "Akun belum diatur role-nya" | Dokumen `users/<UID>` belum dibuat / UID salah |
| "Missing or insufficient permissions" | Rules belum dipublish, atau role salah ketik |
| Login gagal | Cek username, password, dan Email/Password sudah di-enable |
| Build gagal di Actions | Buka log merah; pastikan `package.json`, `build.js`, `src/` lengkap |
| SPV tidak bisa edit | Aktifkan saklar divisi di Pengaturan |
| Tes cepat di komputer | `npm install && npm run build`, lalu buka folder `www` dengan server lokal (`npx serve www`) |

---
## Versi 1.1
- Tampilan baru lebih elegan (ikon garis, tombol & kartu baru)
- FFA/AV/Kadar Lemak memakai **Line 1, 2, …** (baris kosong dilewati di PDF; Line 4 kosong → laporan langsung Line 3 lalu Line 5)
- **FFA multi-uji per shift**: FFA 1, 2, 3 (otomatis Senin 3 uji, hari lain 2 uji; bisa ditambah/dikurangi)
- **Kadar Air**: kode flavour, 2 bagian (Adonan Mie & Mie Blender), laporan PDF landscape
- Pengaturan (SPV): daftar flavour + nama lengkap + standar KA adonan/mie
- Semua jenis awal 9 baris; menu **Alkali** disiapkan (menunggu rumus)
- Update cukup mengganti `src/app.js` dan `src/style.css` (jangan timpa `firebase-config.js`). Aturan Firestore tidak berubah.

## Versi 1.2 — Alkali
- Menu **Alkali** aktif: beberapa uji per shift (default 2, bisa 1–8), kolom OPR/JA, tiap kolom (tangki): Kd. Lot, formula, volume (L), viskositas, pH, SG. Awal 9 kolom, bisa ditambah.
- Nilai di luar standar formula berwarna merah (layar & PDF). Standar awal dari tabel NDBJM-PDQC-30; bisa diubah di **Pengaturan → Standar Formula Alkali**.
- PDF Alkali berbentuk tabel mendatar seperti catatan kertas.
- Perbaikan: perubahan Normalitas KOH / OPR/JA kini ikut tersimpan walau tidak ada baris yang diubah.
- Update: ganti `src/app.js` dan `src/style.css` saja.

## Versi 1.3 — MAMAH
- Nama aplikasi: **MAMAH** = Master Manajemen Analisis Hasil (tampil di login, Beranda, dan PDF).
- Logo baru (huruf M bermotif sasirangan) di aplikasi dan ikon APK. Ikon dibuat otomatis oleh `make-icons.py` saat build.
- Update: ganti `src/app.js`, `src/index.html`, `capacitor.config.json`, `.github/workflows/build-apk.yml`, dan tambahkan `make-icons.py` (di folder paling luar).

## Versi 1.4.0
- Logo baru (dari gambar MAMAH) di aplikasi dan ikon APK; warna status bar & navigasi HP disamakan dengan tema.
- PDF hitam-putih tanpa nama lain, hasil dicetak tebal, tanpa rata-rata/n. Kadar Air: kiri Adonan, kanan Block Mie.
- Laporan Shift (gabungan semua analisa, kolom Sesuai / Tidak Sesuai bertanda centang), nama analis bisa diganti.
- Pengaturan Proses (menu Process): standar FFA/AV/FC, flavour, standar Alkali (33 formula, bisa dicari & direset).
- Ruang Arsip: lembar FINAL bisa diarsipkan dan dikembalikan.
- Perlu Publish ulang `firestore.rules` agar akun process bisa menyimpan Pengaturan Proses.

## Versi 1.5.0
- Angka di belakang koma per parameter (FFA, AV, Lemak, Kadar Air) di Pengaturan Proses.
- Nama analis: 3 pilihan kode (FAJ, SUG, IMB), bisa diubah di Pengaturan Proses; dipilih saat membuka lembar.
- PDF Alkali mengikuti format lembar kertas (SH I/II/III, OPR/JA, Kd. Lot, VISC/PH/SG). Laporan Shift punya tombol PDF Alkali gabungan.
- PDF Kadar Air lengkap, dua kolom utama: Adonan Mie (kiri) dan Block Mie (kanan). Nama baris "Sampel" diganti "Line".
- Update: ganti `src/app.js` saja. Aturan Firestore tidak berubah.

## Versi 1.6.0 — PAMAN QC
- Nama aplikasi: **PAMAN QC** = Program Aplikasi Manajemen Analisis Quality Control (logo baru huruf P).
- Menu Rapid Test (batas maksimal per flavour/umum, penanda dan kolom Resampling per line).
- AV, Kadar Lemak, Kadar Air: kode flavour per sampel, satu line bisa banyak sampel, standar per flavour di Pengaturan.
- Kadar Air: BLOCK MIE diganti FINISH GOOD.
- Laporan: satu PDF memuat semua uji pada shift (FFA 1, FFA 2, Alkali 1, Alkali 2), simbol ✓/✗, kolom hasil diarsir, isian lengkap.
- Pengaturan (menu Process): warna latar menu Process, angka di belakang koma per parameter, nama analis, standar, flavour, Alkali.
- Update: ganti `src/app.js`, `src/index.html`, `capacitor.config.json`, dan tambahkan/ganti `src/logo.png`. Aturan Firestore tidak berubah.

## Versi 1.7.0
- Process: Rapid Test dengan Resampling 1–3x, daftar nama analis bisa ditambah/diubah, laporan memakai warna hijau/merah di kolom hasil (tanpa simbol), standar per flavour untuk AV, Lemak, Kadar Air, Rapid Test.
- Menu Urgent di Process dan RM (uji di luar shift, bertanda URGENT).
- Divisi RM (tampilan terang): Tepung (Gluten, Iron Spot, Kadar Abu), Minyak Goreng (FFA & POV), Seasoning (Kadar Air per lot), Laporan RM, Pengaturan RM. Cangkang & Ingredient: segera hadir.
- Koleksi baru rm_data memakai aturan Firestore baru (publish ulang firestore.rules).
- Update: ganti src/app.js dan src/style.css, lalu Publish ulang Rules di Firebase.
