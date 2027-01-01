# Audit 1.38.0 — Pembeli Toko Serba Ada Sesuai Kebutuhan Asli, Ekonomi Seimbang

## Masalah lama
- Pelanggan generik muncul tiap 5-10 detik asli tanpa batas permintaan:
  tujuan acak termasuk Toko Serba Ada, membeli 1-3 kategori grosir acak.
  Dalam 1 hari game (1 jam asli) ratusan transaksi bisa terjadi.
- Pemilik usaha belanja paket tetap 12 unit tiap stok < 8, berulang tanpa
  batas harian. Harga toko bisa sampai ~2,2x grosir kota.
- Layanan besar (mis. sewa traktor Rp400.000) hanya memakai 1 unit bahan.

## Perbaikan
- **Kuota permintaan harian per usaha** sesuai kebutuhan warga:
  kelontong 7, bengkel motor 3, warkop 8, toko bangunan 2, peternakan
  telur 5, kebun buah 4, jasa antar 4, sewa alat 2, toko pakaian 3,
  apotek 4 = 42 pelanggan/hari bila 10 usaha buka. Naik terbatas oleh
  level 2 (x1,3) dan reputasi (maks +20%), variasi harian 0,85-1,15,
  lalu berhenti. Kuota tersimpan di save (reload tidak mengulang kuota).
- Pelanggan datang pada **slot jam tersebar 07.00-19.30**, jeda minimum
  12 menit game antar pelanggan, maks 8 pelanggan berjalan bersamaan.
  Permintaan yang terlewat >2 jam (tidur/lompat waktu) hangus, tidak
  menumpuk jadi ledakan pembeli.
- **Pembeli rumah tangga** ke Toko Serba Ada: 14 keluarga bergiliran
  tiap 4-7 hari sesuai kebutuhan asli (dapur, motor, obat, pakaian,
  perbaikan rumah, dll), maks 4 keluarga/hari, belanja 1-2 produk
  spesifik, hanya bila stok kategori di atas cadangan kebutuhan usaha.
- **100 jenis produk** (10 kategori x 10): beras, minyak, gas, oli, busi,
  kopi, semen, pakan ayam, bibit buah, kardus, suku cadang alat, kain,
  obat/jamu, dll. NPC membeli produk spesifik sesuai usahanya/keluarganya;
  nama produk tampil di label aktor, log, dan toast. Tiap usaha kini
  punya 6 layanan (dari 4).
- **Restock usaha sesuai stok asli**: pemilik/pengelola jalan belanja
  hanya saat stok <= titik pesan ulang (~1,6x pelanggan harian), maks
  1x/hari (darurat stok 0 boleh coba lagi setelah 3 jam game), jumlah
  belanja = target stok ~3 hari dikurangi stok saat ini.
- **Konsumsi bahan sebanding nilai layanan**: unit bahan =
  harga layanan / (grosir bahan x 2,6), dibatasi 1-8 unit. Layanan
  manual pemain juga memakai bahan sama dan dibatasi kuota harian.
- **Harga toko dibatasi anti-inflasi**: margin dasar 22% di atas grosir
  kota, kelangkaan maks +12%, permintaan harian -2%..+4%, total maks
  1,4x grosir. Tidak ada kenaikan harga jangka panjang tanpa batas.
- **Refill karyawan toko** hanya saat stok kritis terhadap kebutuhan
  usaha yang buka, paling sering 2 hari sekali, target per kategori =
  kebutuhan usaha ~4 hari (bukan menimbun semua kategori).

## Simulasi ekonomi (10 usaha buka level 1, reputasi sedang)
- 42 pelanggan/hari, pendapatan usaha total ~Rp1,69 juta/hari.
- Bahan terpakai ~73 unit/hari, belanja bahan ke Toko Serba Ada
  ~Rp837 ribu/hari, laba kotor usaha total ~Rp855 ribu/hari (tersebar
  ke 10 pemilik, sebelum gaji/biaya lain).
- Toko Serba Ada: laba kotor ~Rp151 ribu/hari, setelah gaji karyawan
  Rp90 ribu tersisa ~Rp61 ribu/hari, ditambah pembeli rumah tangga
  maks ~Rp52 ribu penjualan/hari. Modal ruko Rp2,5 juta kembali dalam
  hitungan minggu, bukan jam. Permintaan tidak tumbuh tanpa batas
  (level & reputasi dibatasi), jadi tidak inflasi jangka panjang.

## Informasi
Halaman Informasi disesuaikan: 100 jenis produk, ritme pembeli sesuai
kebutuhan, kuota pelanggan harian, harga terbatas. (Aturan tetap:
Informasi disesuaikan tiap update.)

## Bukti uji (headless Chromium 844x390, 0 error)
- Build tsc+Vite lolos; landscape test {"errors":[]}; grep MULTIPLY bersih.
- Suntik save hari 20 jam 09.00: 10 usaha buka (5 pemain, 5 warga),
  Toko Serba Ada Lv2 + karyawan, 4 usaha stok menipis, 6 usaha stok penuh.
  Dalam 30 detik asli (12 menit game): hanya 2 pelanggan usaha muncul
  (kuota+slot+jeda bekerja), 2 transaksi restock terjadwal di toko
  (kelontong Rp276.000, warkop Rp204.000 — pengisian awal stok menipis
  ke target, bukan pembeli beruntun), usaha stok penuh tidak belanja.
  Jadwal berangkat belanja bergiliran 06.30-11.00, maks 2 bersamaan.
- Panel Toko Serba Ada menampilkan 100 jenis produk per kategori dan
  ritme pembeli; panel Toko Kelontong menampilkan pelanggan hari ini
  1/7 dan titik pesan ulang stok. Informasi pencarian "100 jenis"
  menampilkan penjelasan baru.
- Screenshot: uji-1.38.0-toko-serba/panel-toko/panel-usaha/informasi.png
  di ~/workspace/kampung-life/.

## Belum terkonfirmasi HP fisik Sulthan
Instal-timpa 1.38.0, ritme pembeli dan FPS di HP, mabar dua perangkat.
