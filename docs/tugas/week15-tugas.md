# Tugas Praktikum 15: End-to-End Testing, Analisis Log, Perbaikan, dan README

- Nama: Admaja Bahari
- NIM: 20230140052
- Kelompok: 1 (Kelas E)
- Project: TanyaPAI-Ai
- Repository: https://github.com/FauzanRizkiAfri29/TanyaPai-Ai
- Tanggal pengujian: 31 Desember 2026

## 1. Pengujian End-to-End

Aplikasi dijalankan lokal (`npm start`, MySQL lewat XAMPP) dan diuji manual lewat browser serta Telegram. Proses direkam dalam video (3 menit 52 detik).

Video: https://drive.google.com/file/d/1SvEyR7SmuDIo8tEbxq__rJQXIH07DpwD/view?usp=sharing

| No | Skenario | Waktu di video | Hasil |
|---|---|---|---|
| 1 | Membuka Beranda | 00:00 | Berhasil |
| 2 | Membuat materi "Rukun Islam", simpan, notifikasi Telegram | 00:05 | Berhasil |
| 3 | Topik bukan PAI ("Resep Nasi Goreng") | 00:43 | Ditolak sesuai harapan |
| 4 | Membuat 3 soal "Rukun Iman" dan menyimpannya | 01:05 | Berhasil |
| 5 | Menjadikan soal sebagai kuis | 01:36 | Berhasil, notifikasi masuk |
| 6 | Mengerjakan kuis, melihat skor dan pembahasan | 02:03 | Berhasil (skor 33) |
| 7 | Bertanya "Apa itu Wudu?" di chat | 02:49 | Berhasil |
| 8 | Command `/statistik`, `/materi`, `/soal` | 03:17 | Berhasil, tetapi balasan `/statistik` muncul dua kali |

## 2. Analisis Log

Log tersimpan di [week15-log.txt](week15-log.txt).

| Temuan di log | Arti |
|---|---|
| `Database terhubung, tabel siap` | Koneksi MySQL normal |
| `409 Conflict: terminated by other getUpdates request` berulang kali | Ada dua proses bot yang memakai token yang sama |
| Tidak ada satu pun baris request HTTP | Request pengujian dilayani proses lain, bukan proses yang dicatat |
| `berjalan di http://localhost:3000` tetap tercetak | Pesan sukses muncul walaupun server ini tidak menerima request |

Penyebab: server lama masih berjalan di port 3000. Pada Express 5, callback `app.listen` juga dipanggil ketika gagal (mis. `EADDRINUSE`). Kode lama tidak memeriksa error itu, sehingga proses kedua mencetak pesan sukses lalu menyalakan bot kedua. Perilaku ini direproduksi dengan menjalankan `app.js` pada port yang sudah dipakai.

## 3. Perbaikan

`app.js`: callback `app.listen` sekarang memeriksa error. Jika port sudah dipakai, aplikasi menampilkan `Server gagal dijalankan: listen EADDRINUSE ...` lalu berhenti, sehingga bot kedua tidak pernah menyala.

| Uji pada port yang sudah dipakai | Hasil |
|---|---|
| Sebelum perbaikan | Mencetak "berjalan di ..." lalu lanjut menyalakan bot |
| Sesudah perbaikan | Mencetak pesan gagal dan keluar (exit code 1) |

Seluruh test tetap lulus: 12 file, 123 test. Coverage statements 86,36%, lines 86,87%.

## 4. Performa

Dari rekaman, pembuatan materi memerlukan sekitar 10 detik dari tombol ditekan sampai draf tampil.

## 5. README

README berisi fitur, prasyarat, instalasi, konfigurasi `.env`, pembuatan database, daftar endpoint, dan struktur folder. Ditambahkan catatan bahwa hanya satu server boleh berjalan.

## 6. Keterbatasan

Belum ada login dan rate limiting.