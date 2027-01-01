# Audit 1.32.0 — Warung kota/waralaba/menu musiman, kos lantai 3, usaha baru

## Fitur
- Warung: cabang kota level 1-2 dekat mal (lapak + papan nama, tabrakan di kota,
  harga jual +20%, saluran penjualan tambahan, kapasitas karyawan +2/level);
  waralaba maks 3 gerai (syarat 1 cabang desa, modal Rp1jt/gerai, royalti
  Rp90rb/gerai/hari tiap pagi, pembukuan terpisah); menu musiman mengikuti
  musim kemarau (rujak/teh) dan hujan (kolak/kopi), dipilih di Menu sendiri,
  laris dan harga +40% selama musimnya, stok dari stok warung bersama.
- Kos: lantai 3 (level 4, 18 kamar, visual 3 lantai jendela menyala sesuai
  penghuni), laundry kos dan kantin kos (sewa +Rp5rb/penghuni/hari,
  penghuni lebih betah), papan nama + tanda LAUNDRY/KANTIN di bangunan.
- Usaha baru deret selatan jalan utama, tiap bangunan ada jalur jalan tanah
  bertepi batu ke jalan utama, tidak berdempetan, tabrakan persis visual:
  Bengkel Las (750,3260), Salon Kecantikan (1100,3260), Laundry Kiloan
  (2450,3260). Level 1-2, karyawan maks 3 gaji Rp35rb/hari, pelanggan
  otomatis 07.00-20.00, layani manual 4 jasa per usaha (stamina -10,
  +1 jam, kuota harian), pembukuan terpisah per usaha
  (pendapatan/modal/gaji/laba) dan masuk Pembukuan keuangan gabungan.

## Skil fantagame 12 tahap + 12 lanjutan (ringkas)
- Diterapkan: texture mapping + material berlapis (bata/papan/genteng scallop,
  facet sisi gelap + AO alas, fondasi, jendela berkusen/kilau/gorden) pada
  bangunan baru dan kos 3 lantai; alpha cutout papan nama; sprite animation
  karyawan bergoyang + percikan las hidup; parallax/layered existing;
  light baking/AO dipanggang tekstur; particles ringan percikan las;
  color grade existing tanpa MULTIPLY (sky.ts bersih).
- Fallback: normal mapping, sky dome, shadow mapping, planar reflection,
  depth of field, water shader, volumetric light, environment map — 2D canvas
  HP, ditiru gradasi/bayangan lembut dipanggang agar FPS aman.
- Tidak dipakai: HDR sky, path tracing (referensi/baking saja, bukan
  real-time HP), skeleton 3D (rig 2D existing).
- Anti-lag: tekstur statis sekali lukis, percikan/karyawan hanya dianimasikan
  dekat kamera, tick pelanggan 1x/detik, tidak ada Graphics per-frame baru
  selain jalur jalan statis dan percikan kecil.
