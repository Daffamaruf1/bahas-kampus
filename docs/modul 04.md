# Audit Modul 4 - Flexbox, Grid, dan Responsive Design

Memperbaiki Spasi dan Jarak pada Menu Navigasi (File CSS)

Apa yang diubah: Menambahkan variabel spasi dasar (--space-1 hingga --space-5) di dalam blok :root dan menerapkan properti gap: var(--space-3) pada bagian .site-header nav.

Tujuannya: Agar tautan menu utama (Beranda, Peralatan, Ajukan Peminjaman) yang tadinya menempel rapat dan berdempetan kini memiliki jarak (spacing) yang rapi, proporsional, serta enak dilihat.

Memperbaiki Posisi dan Ukuran Checkbox Persetujuan (File CSS & HTML)

Masalah awal: Checkbox ikut terkena aturan global input { width: 100% }, sehingga ukurannya melebar memenuhi layar dan teks persetujuannya terdorong ke bawah.

Apa yang diubah:

Di file CSS, menambahkan pengecualian berupa input[type="checkbox"] { width: auto; } agar ukurannya kembali normal (kecil).

Di file HTML, membungkus elemen checkbox dan teks labelnya menggunakan kontainer fleksibel (style="display: flex; align-items: center; gap: 0.5rem;").

Tujuannya: Agar kotak checkbox kembali ke ukuran aslinya yang pas dan posisinya otomatis terletak rapi sejajar di sebelah kiri tulisan "Saya menyetujui aturan peminjaman laboratorium."

✔ Repository yang digunakan masih repository SIPERALAB yang sama sejak Modul 1.

✔ styles.css berisi Flexbox untuk header/nav/hero/form-actions dan Grid untuk katalog/form.

✔ Media query ditulis mobile-first dan punya alasan yang jelas.

✔ Uji 360 px, 768 px, 1280 px, keyboard, dan zoom 200% sudah dilakukan.

✔ Tidak ada error utama di Console atau terminal yang dibiarkan tanpa penjelasan.

✔ docs/modul-04-audit.md sudah diisi.

✔ Perubahan sudah di-commit dan di-push.

refleksi:
Pada ukuran viewport berapa layout mulai berubah? Apa yang membuat breakpoint tersebut masuk akal?
Layout mulai berubah secara signifikan pada ukuran viewport 48rem (768px). Breakpoint ini masuk akal karena ukuran tersebut merepresentasikan standar transisi dari perangkat seluler (mobile) ke tablet atau layar yang lebih besar, di mana ruang horizontal mulai mencukupi untuk mengubah susunan elemen (seperti hero section atau form) dari satu kolom vertikal menjadi multi-kolom yang lebih rapi dan seimbang.

Masalah overflow apa yang ditemukan, dan bukti apa di DevTools yang membantu menemukan penyebabnya?
Masalah overflow yang sempat ditemukan adalah elemen input formulir tertentu (seperti checkbox) yang merentang melebihi lebar kontainer akibat aturan global width: 100%, serta menu navigasi atas yang saling berdempetan karena kurangnya spasi. Bukti di panel DevTools (Elemen & Computed) menunjukkan bahwa ketiadaan properti gap dan tidak adanya pengecualian ukuran pada elemen kontrol form membuat elemen tersebut mendominasi lebar viewport secara tidak proporsional.

Kalau layout ini dibuat ulang tanpa melihat modul, bagian mana yang masih perlu dipelajari lagi?
Bagian yang mungkin masih perlu diperdalam adalah pengaturan struktur Grid dan Flexbox tingkat lanjut untuk menangani penyesuaian elemen formulir kecil (seperti checkbox dan radio button) agar tidak selalu terpengaruh oleh reset gaya global secara tidak sengaja.

https://github.com/Daffamaruf1/siperalab.git