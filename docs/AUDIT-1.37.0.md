# Audit 1.37.0 — 10 Usaha Baru, Toko Serba Ada, KTP/KK, Tutorial, Pingsan

## Fitur
- 10 usaha baru di lahan perumahan 5–14: Toko Kelontong, Bengkel Motor, Warung Kopi,
  Toko Bangunan, Peternakan Telur, Kebun Buah, Jasa Antar, Sewa Alat, Toko Pakaian,
  Apotek & Jamu. Tiap usaha 4 layanan, level 1–2, stok bahan, pembukuan sendiri.
- Kepemilikan: pemain bangun sendiri, pemain undang warga membuka (milik warga),
  atau warga membuka sendiri bertahap mulai hari ke-7 (1 usaha / 2 hari).
  Usaha warga naik level 2 setelah 25 penjualan.
- TOKO SERBA ADA: ruko besar 2 lantai di depan lahan pemain samping warung,
  10 kategori bahan segala kebutuhan usaha, harga menyesuaikan (stok langka naik,
  stok melimpah turun, permintaan harian), level 1–3 kapasitas 40/80/140 per kategori.
- Pemain refill bahan grosir di kota (panel saat di kota, 70%/penuh + ongkos).
- Karyawan khusus toko 1 orang, gaji Rp90.000/hari: refill etalase, cek gudang,
  sambut pembeli, kasir/pembukuan, bersih-bersih, dan jalan ke terminal naik bus
  refill grosir kota saat stok rendah (atau disuruh manual). Semua jalan sungguhan.
- Aktivitas real jalan, bukan notif: pemilik/pengelola usaha jalan belanja bahan
  ke Toko Serba Ada (atau Toko Tani bila toko belum dibangun) dan stok baru bertambah
  setelah ia pulang; pelanggan jalan dari jalan ke usaha/toko, transaksi hanya saat
  tiba, lalu pulang. Warga lain: kerja, antre belanja, belanja bahan, ibadah,
  berobat puskesmas, bank, mancing, olahraga, pulang malam/hujan — semua berjalan.
- Setiap bangunan baru: paving depan + jalur jalan rapi bercabang ke jalan utama/grid,
  tepi batu, tidak berdempetan, collision sesuai visual, zona bebas pohon.
- KTP wajib semua warga dewasa: pengantar RT/RW → rekam foto/sidik jari → ambil KTP
  di Balai Desa, gratis, +1 jam/tahap. KK wajib bila berkeluarga (pasangan/anak),
  diperbarui tiap anak lahir; pengingat pagi hari. Data KK warga: 14 KK, maks
  3 orang/rumah, semua dewasa ber-KTP.
- NPC berkeluarga & anak: 14 anak warga jalan sekolah pagi, pulang siang, main sore,
  ngaji, pulang malam; pasangan warga menikah bertahap dan bayi dicatat ke KK keluarga.
- Pemain baru: pemberitahuan awal + wajib keliling tutorial tata letak 10 area
  (penanda T minimap + kartu quest), tiap titik dijelaskan, selesai bekal Rp25.000.
  Pemain lama tidak dipaksa mengulang.
- Lapar/haus habis: darah (HP) berkurang terus sampai 0 → pingsan, 2 warga
  menggotong pemain berjalan (pathfinding) ke Puskesmas, berobat Rp50.000
  (dibantu warga bila uang kurang), HP/lapar/haus/stamina pulih sebagian.
- Informasi halaman utama disesuaikan: 10 usaha baru, Toko Serba Ada, KTP wajib,
  KK wajib berkeluarga, keluarga warga NPC, aktivitas warga nyata, tutorial keliling,
  kelaparan/kehausan/pingsan digotong. (Aturan tetap: Informasi disesuaikan tiap update.)

## Audit skil fantagame 12 tahap + 12 lanjutan
- Diterapkan: skeleton animation 2D (rig hero sama semua NPC, hanya warna baju/gaya
  rambut beda), texture mapping prosedural berlapis (bata/papan/kaca + grain + AO +
  facet), parallax, camera projection 2D, alpha cutout, sprite animation jalan/kerja,
  light baking (bayangan lembut, lampu listrik), shadow mapping fallback bayangan
  prosedural, textures, soft shadows, ambient occlusion pangkal bangunan, particles
  (cuaca/efek lama), environment map fallback kilau kaca etalase, color grade tanpa
  MULTIPLY.
- Fallback jujur demi FPS HP: normal mapping (grain + facet), sky dome (langit 2D),
  planar reflections (kilau kaca), depth of field (tidak dipakai 2D), HDR sky,
  water shader (animasi 2D lama), volumetric light (glow lampu).
- Tidak dipakai: path tracing (referensi/baking saja, bukan real-time HP/web).

## Bukti uji (headless Chromium 844x390, 0 error)
- Build tsc+Vite lolos; landscape test {"errors":[]}; grep MULTIPLY bersih.
- Panel usaha/toko: ruko Lv2 stok 300, karyawan ada, harga dinamis tampil.
- 25 detik aktor jalan: pendapatan toko Rp846.000–1.049.500 dari pelanggan/pemilik
  yang tiba; toast "Bu Lastri belanja Pakan x12 di Toko Serba Ada +Rp138.000".
- KTP/KK: panel berkeluarga (Budi + Bu Sri + Sari), 3 tahap KTP + 3 tahap KK
  diklik nyata → ktp=3, kk=3, kkAnak=1.
- Tutorial pemain baru: dialog pemberitahuan wajib keliling + kartu quest
  "Tutorial Keliling Desa 0/10" tampil.
- Pingsan: HP 1 + lapar 0 → digotong warga ke Puskesmas, berobat Rp50.000
  (uang 200.000→150.000), posisi akhir di puskesmas, HP/lapar/haus pulih.
- Screenshot: uji-1.37.0-toko-serba/usaha-baru/aktor-jalan/ktp-kk/tutorial/pingsan/digotong.png

## Belum terkonfirmasi HP fisik Sulthan
Instal-timpa 1.37.0, FPS, aktor jalan di HP, tutorial keliling penuh, digotong
dari jauh, mabar dua perangkat.
