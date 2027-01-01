# Audit 1.39.0 — Depot Air Isi Ulang di Ruko

Permintaan Sulthan: "aku buka usaha baru diruko nanti: Air Depot Isi Ulang" —
usaha baru full fitur, NPC jalan belanja kebutuhan asli, ekonomi seimbang,
Informasi disesuaikan.

## Yang dibangun

- **Depot Air Isi Ulang** sebagai usaha ke-11 sistem usaha baru, di lot ruko
  Blok I1 (lot 21, x2680 y6200) distrik perumahan/ruko. Lot itu dikeluarkan
  dari rendering lahan kosong desa3 agar tidak dobel; jalur jalan paving +
  cabang ke jalan grid dan tabrakan persis visual sama seperti usaha lain,
  tidak berdempetan (lot tetangga I2/J1/J2 tetap kosong).
- Bangun sendiri Rp1.400.000, level 2 Rp2.200.000 (harga jasa +15%,
  pelanggan lebih ramai), atau undang Mas Tirta membuka (milik warga);
  warga juga membuka bertahap sendiri bila lahan kosong, naik level 2
  setelah 25 penjualan. Pembukuan terpisah, masuk Pembukuan keuangan
  (label "11 usaha baru milikmu").
- 6 layanan: isi ulang galon 19L Rp7.000, isi ulang 2 galon Rp13.000,
  isi ulang + antar dekat Rp12.000, langganan antar mingguan Rp30.000,
  air kemasan dus 24 Rp40.000, galon baru + isi penuh Rp55.000.
  Layanan manual pemain dibatasi kuota harian yang sama; pakai jasa depot
  milik warga memulihkan haus +45.
- Visual khusus depot di atas tekstur bangunan berlapis: tandon besar,
  deretan galon penuh/kosong, banner "ISI ULANG 19L", keran isi.
  Papan nama pemilik + level, prompt Aksi di depan bangunan.

## NPC jalan belanja kebutuhan asli (bukan notif)

- Pelanggan NPC berjalan sungguhan bawa galon kosong ("jalan bawa galon
  kosong, isi ulang di Depot Air"), transaksi hanya saat sampai, pulang
  bawa galon penuh. Kuota permintaan depot 6 pelanggan/hari (kebutuhan air
  rumah tangga; galon keluarga habis tiap beberapa hari), tersebar slot
  07.00-19.30, jeda antar pelanggan, permintaan terlewat hangus.
  Total kuota 11 usaha ~48 pelanggan/hari, naik terbatas level/reputasi.
- Pengelola/pemilik depot berjalan belanja bahan hanya saat stok menyentuh
  titik pesan ulang (maks 1x/hari, jadwal bergiliran, maks 2 pemilik
  belanja bersamaan), jumlah mengisi target stok ~3 hari, stok baru
  bertambah setelah ia pulang ke depot.
- Kategori bahan baru **air** di Toko Serba Ada: 10 produk spesifik
  (galon kosong 19L, tutup galon, segel galon, filter karbon, membran RO,
  lampu UV, tandon air, selang food grade, air kemasan dus, dispenser
  galon) — katalog toko jadi 110 jenis dalam 11 kategori. Nama produk
  tampil di label aktor/log/toast. Keluarga Bu Endang ikut siklus belanja
  rumah tangga kategori air tiap 4 hari (maks 4 keluarga/hari tetap).

## Ekonomi seimbang jangka panjang

- Bahan air grosir kota Rp2.500/unit; harga Toko Serba Ada dibatasi margin
  22% + kelangkaan/permintaan terbatas, maks 1,4x grosir (teruji jual
  Rp3.000/unit).
- Bahan terpakai per layanan sebanding nilai jasa (isi ulang 1 unit,
  galon baru 8 unit), jadi laba tidak meledak dari 1 unit bahan.
- Simulasi kasar: 6 pelanggan/hari, rata-rata jasa terbobot ~Rp21 ribu,
  pendapatan ~Rp125 ribu/hari, bahan ~19 unit/hari (~Rp58 ribu di toko),
  laba kotor ~Rp67 ribu/hari; modal bangun Rp1,4 juta kembali ~3 minggu.
  Permintaan tidak tumbuh tanpa batas (kuota harian tetap).

## Informasi disesuaikan

- Item baru "Depot Air Isi Ulang" (cari "depot air"): lokasi ruko, harga
  bangun/level, 6 layanan + harga, kuota pelanggan, restock bahan ke
  Toko Serba Ada, pembukuan.
- Item "11 usaha baru", "Toko Serba Ada" (110 jenis, 11 kategori),
  "Semua usaha", dan teks tutorial perumahan diperbarui.

## Bukti uji headless Chromium 844x390, 0 error

- Build lulus (tsc + vite), grep MULTIPLY bersih, uji landscape
  `{"errors":[]}`.
- Uji klik nyata (kl139-test): Informasi cari "depot air" tampil; panel
  lahan kosong Ruko Blok I1; klik Bangun sendiri -> owner pemain, level 1,
  stok awal terisi, pelanggan NPC datang membeli "Isi ulang + antar dekat"
  +Rp12.000 (toast + stok berkurang 2 unit).
- Stok depot dikosongkan -> pengelola jalan belanja bahan air ke Toko
  Serba Ada (log "Bahan Depot Air Isi Ulang dari Toko Serba Ada Rp72.000",
  24 unit x Rp3.000), stok depot kembali 24 setelah ia pulang; karyawan
  toko refill kategori air ke kota saat stok kritis.
- Panel depot: pemilik, level, stok/target, pelanggan hari ini 0/7,
  titik pesan ulang, pembukuan, 6 tombol Layani + harga + bahan.
  Layani manual isi ulang: uang +Rp7.000 persis, stok -1.
- Screenshot: uji-1.39.0-depot/panel-depot/pelanggan/lahan-ruko/informasi.png
  di ~/workspace/kampung-life/.

## Skil fantagame

Diterapkan: texture mapping berlapis (material bata/kaca, facet, AO,
genteng scallop, etalase) + detail depot (tandon, galon, keran, banner)
dipanggang ke tekstur (nol biaya per frame), alpha cutout papan/patok,
sprite animation rig NPC yang sama untuk pengelola/pelanggan, parallax
tetap, color grade tanpa MULTIPLY. Fallback jujur demi FPS HP: normal
mapping, shadow mapping, planar reflection, depth of field, volumetric
light, path tracing tidak dipakai real-time (2D Canvas).

## Belum terkonfirmasi HP fisik Sulthan

Instal-timpa 1.39.0, bangun depot di ruko, pelanggan bawa galon dan
pengelola belanja bahan di HP, FPS di distrik ruko, mabar dua perangkat.
