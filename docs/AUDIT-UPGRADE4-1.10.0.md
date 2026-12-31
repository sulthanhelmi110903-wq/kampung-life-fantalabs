# Audit Upgrade 4 paket 1: Kampung Life 1.9.0 menjadi 1.10.0

## Batas uji, baca dulu
- Phaser dan Vite tidak terpasang di lingkungan ini (instalasi paket mati). Uji memakai **Phaser tiruan** yang menggambar ke canvas, di Chromium headless 844x390.
- `vite build` dan `tsc` dengan tipe Phaser asli **belum dijalankan**. `tsc` dengan tipe pengganti memberi 3 galat yang sama sebelum dan sesudah perubahan.
- **HP fisik belum diuji. FPS tidak diukur.**
- Screenshot menunjukkan tata letak dan logika, bukan kepastian tampilan Phaser asli.

## Bug yang diperbaiki
| No | Bug | Penyebab | Bukti |
|---|---|---|---|
|1|Penanda mancing diam, zona hijau hilang, ikan lepas|Bar anak flex tanpa lebar: 6 px, zona 0 px|01 (sebelum), 02a-02e; sesudah 692 px|
|2|Kerja Sentuh (Panen, Mancing) sama|Sama: 50 px menjadi 522 px|05a, 05b|
|3|Pak Darto menutupi 2 padi misinya, hanya bisa panen 3 dari 5|Bicara didahulukan dari panen|log: misi Darto|
|4|Sumur, dermaga, kandang tertutup warga yang berdiri di situ|Aksi selalu membuka obrolan|Obrolan kini punya tombol "Di sini: ..."|
|5|Tombol Tugas area saat Jeda mengganti menu jeda, game tetap berhenti|Tombol tidak memeriksa panel terbuka|uji sebelum/sesudah|
|6|Sel Relasi, Jurnal, Garasi tidak bisa diketuk|Tombol nonaktif|06, log|
|7|Warga setempat memberi misi yang sama|Misi per tempat kerja|34 misi unik, semua diselesaikan|
|8|Stok 0 tersisa di Tas, hadiah, save|Barang tidak dihapus|log|
|9|Pohon dan semak pindah tiap adegan dimuat ulang|Urutan acak tidak diulang|log|
|10|Hadiah tugas area, acara, reputasi tidak masuk statistik pendapatan|`earned` tidak ditambah|baca kode|
|11|Dengan 2 anak, tombol selalu membuka anak kedua|Dipilih yang terakhir, bukan terdekat|log: anak|

Tarik kini dihitung saat jari menyentuh, bukan saat diangkat.

## Status semua fitur
"Berfungsi" berarti lolos di harness, belum di HP.

| Fitur | Status |
|---|---|
|Bicara 34 warga, tombol Kembali, Beri hadiah|Berfungsi|
|Tanya Info (34 teks berbeda)|Berfungsi|
|Misi tiap warga: terima, antar/setor, selesai|Diperbaiki (unik); Darto diperbaiki|
|Bantu warga, ulang tahun, pacaran, lamar|Berfungsi|
|Belanja hanya pada 10 penjual|Berfungsi|
|Toko 7 jenis (beli), jual di pasar, servis alat|Berfungsi|
|Toko pakaian: baju, celana, rambut|Berfungsi (ganti baju diklik; dua tab lain dibuka)|
|Mancing|Diperbaiki|
|Kerja Sentuh: Panen, Mancing|Diperbaiki|
|Kerja Sentuh: Masak, Bengkel, Warung|Berfungsi|
|Papan Kerja 7 pekerjaan, batal, sekali sehari|Berfungsi|
|Tugas area|Berfungsi|
|Jurnal Quest: utama, harian, info|Diperbaiki (info); klaim berfungsi|
|Jurnal Cerita (klaim bab 1), Reputasi|Berfungsi|
|Relasi|Diperbaiki|
|Milik: Garasi|Diperbaiki|
|Properti, Bangun 7 jenis|Berfungsi|
|Bisnis, Keuangan, Cabang Usaha, laporan harian|Berfungsi|
|Tani: cangkul, tanam, siram, pupuk, panen|Berfungsi|
|Ternak: beli 4, pakan, ambil, jual|Berfungsi|
|Kendaraan: beli 4, naik, turun, klakson, bensin|Berfungsi|
|Tambang batu/besi/emas, pohon pisang/mangga|Berfungsi|
|Dapur: 4 resep, bakar ikan; Tas: makan, buang, koleksi, riwayat|Berfungsi|
|Koperasi, tidur|Berfungsi|
|Pintu 14 bangunan dan perabot|Berfungsi|
|Anak 2, peliharaan (adopsi, elus, makan), acara harian, festival hadiah|Berfungsi|
|Jeda: statistik, pengaturan, simpan/muat slot, menu utama, lanjutkan|Berfungsi|
|Foto mode dan bingkai|Berfungsi; **isi berkas unduhan belum diperiksa**|
|Analog bebas, layar putar, save lama|Berfungsi|
|Suara, offline PWA, WebGL, hujan, batas waktu tugas, relasi turun|**Belum diuji**|
|Lapisan warna hangat di `sky.ts`|**Belum**: alfa objek 0, menurut baca kode tidak pernah tampil di Phaser. Tidak diubah agar visual tetap.|

## FPS
Canvas sudah bawaan sejak 1.9.0; tidak diubah. Visual tidak dikurangi. Angka FPS baru **belum ada**.

| Pekerjaan per 60 frame (harness) | 1.9.0 | 1.10.0 |
|---|---|---|
|Perubahan DOM HUD|120|2|
|Gambar ulang teks tanda misi|480|0|

Tambahan: buluh sungai di luar layar tidak digambar; batas bayangan awan diperketat. Berapa FPS yang didapat di sawah (46) dan sungai (30) harus diukur di HP.

## Save
Kunci dan format tetap; save lama dimuat utuh di uji. Misi yang **sedang berjalan hari itu** berganti isi mengikuti daftar baru (hadiah bisa berbeda sedikit).

## SKIL FANTAGAME
Tidak ada tahap grafis yang ditambah atau dikurangi. Status 12+12 tetap seperti `AUDIT-FANTAGAME-1.9.0.md`.
