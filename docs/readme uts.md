
Tabel Hasil Pengujian Aplikasi CAMPUSGEAR
| No. | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :-- | :메이션 | :-- | :-- | :-- |
| 1 | Pencarian nama barang yang tersedia | Barang ditemukan | Ketik "Multimeter" pada kolom pencarian, card Multimeter Digital langsung tampil dinamis di katalog. | Lulus |
| 2 | Pencarian barang yang tidak ada | Pesan tidak ditemukan | Ketik "Laptop" pada pencarian, katalog kosong dan muncul teks pemberitahuan bahwa barang tidak ditemukan. | Lulus |
| 3 | Pencarian dan filter kategori bersamaan | Hasil sesuai kedua kondisi | Memilih kategori "Dokumentasi" dan mengetik "Tripod", sistem menampilkan item yang sesuai dengan kedua filter secara bersamaan. | Lulus |
| 4 | Filter barang dengan stok lebih dari 0 | Hanya barang tersedia tampil | Mencentang kotak "Hanya yang ada stok (> 0)", item dengan stok habis otomatis disembunyikan dari daftar. | Lulus |
| 5 | Input NIM kurang dari 8 digit | Ditolak | Mengisi NIM dengan 5 digit (misal: "12345") lalu submit, muncul pesan error validasi bahwa NIM harus 8-12 digit. | Lulus |
| 6 | Input jumlah melebihi stok | Ditolak | Mencoba meminjam proyektor dengan jumlah 15 unit (stok tersedia 9 unit), sistem menolak dan menampilkan pesan peringatan. | Lulus |
| 7 | Peminjaman dengan data valid | Transaksi tersimpan dan stok berkurang | Mengisi formulir dengan data yang benar, transaksi masuk ke riwayat, tersimpan di localStorage, dan stok barang otomatis berkurang. | Lulus |
| 8 | Pembatalan peminjaman | Stok dikembalikan | Klik tombol batal pada riwayat transaksi, status berubah menjadi dibatalkan dan jumlah stok barang kembali seperti semula. | Lulus |
| 9 | Pembatalan transaksi yang sama dua kali | Tidak terjadi pengembalian stok ganda | Tombol batal terkunci/hilang setelah diklik pertama kali, mencegah fungsi pembatalan dipanggil dua kali yang bisa menduplikasi stok. | Lulus |
| 10 | Refresh setelah peminjaman dan pembatalan | Data transaksi dan stok tetap konsisten | Melakukan refresh browser (F5) setelah transaksi dan pembatalan, data riwayat serta angka stok tetap akurat berkat localStorage. | Lulus |

link: https://github.com/Daffamaruf1/siperalab