# Zyntax Productivity — User Research

Paket ini berisi halaman kuesioner dan backend Google Apps Script. Kuesioner mengharuskan responden memilih tepat satu profil (Maba atau Mahasiswa Akhir) dan bagian validasi Kedua Target. Pertanyaan pada bagian yang tidak dipilih akan terkunci.

## Struktur spreadsheet

Sheet `Responses` memakai tepat tiga kolom:

1. `Maba`
2. `Mahasiswa Akhir`
3. `Kedua Mahasiswa`

Setiap pengiriman membuat satu baris. Dua kolom berisi JSON jawaban (profil yang dipilih dan pertanyaan umum), satu kolom profil yang tidak dipilih dikosongkan. Waktu kirim ikut disimpan dalam JSON agar sheet tetap memakai tiga kolom jawaban.

## Aktifkan Google Sheets

1. Buka [script.google.com](https://script.google.com) dan buat project Apps Script baru.
2. Salin isi `Code.gs` ke editor, simpan, lalu jalankan `setupSurveySpreadsheet()` satu kali. Setujui akses spreadsheet. URL spreadsheet akan terlihat di **Execution log**.
3. Pilih **Deploy → New deployment → Web app**. Pilih **Execute as: Me**. Untuk formulir publik, set **Who has access** ke **Anyone**, lalu deploy. Simpan URL deployment yang berakhiran `/exec`.
4. Buka `index.html`, cari `const SHEETS_WEB_APP_URL = "";`, lalu tempel URL `/exec` di antara tanda kutip.
5. Hosting `index.html` pada domain situs. Jangan publikasikan `Code.gs` sebagai file yang bisa diedit oleh pengunjung.
6. Kirim satu respons percobaan dan pastikan satu baris baru muncul di `Responses`. Browser menggunakan mode no-cors sehingga halaman tidak dapat membaca balasan server; cek sheet untuk memastikan penyimpanan berhasil.

Sebelum deployment, kuesioner tetap dapat dibuka dan diisi, tetapi tombol pengiriman akan memberi tahu bahwa Google Sheets belum terhubung. Jangan memasukkan data sensitif dalam jawaban terbuka.

## Tampilan dan branding

Logo Teknologi Zyntax yang diberikan sudah disematkan satu kali di HTML dan dipakai pada header, welcome screen, dan footer. Tombol Light/Dark mengikuti preferensi perangkat saat pertama dibuka dan menyimpan pilihan tema di browser. Layout menyesuaikan desktop, tablet, dan ponsel.

Untuk membuka pratinjau tema tertentu, tambahkan `?theme=light` atau `?theme=dark` pada URL halaman. Tanpa parameter, tema mengikuti pilihan tersimpan atau pengaturan perangkat.
