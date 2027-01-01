# Audit 1.34.0 — NPC clone Claude awal (beda warna baju + gaya rambut) + asisten berjalan kerja

Permintaan Sulthan: semua NPC clone hasil Claude awal biar bagus; asisten pribadi
tidak ikut pemain terus, kerja sesuai kerjaannya.

## NPC clone rig Claude awal (hero/heroSit di src/art.ts)
Sudah clone sebelumnya: 42 warga desa (npc.ts), 10 NPC desa perluasan (desa2.ts),
30 NPC kota (kota.ts), tamu interior, anak/pasangan, pemain mabar — semua hero()
96x126 dengan IK kaki/tangan, kedip, frame jalan/kerja, bayangan lembut, lit().
Masih figur kotak 64x96/72x84 dan sekarang diganti clone yang sama:
- karyawan warung (usaha.ts) -> hero baju hijau
- pengunjung pemancingan duduk (usaha3.ts) -> heroSit warna-warni
- penjaga pemancingan (usaha3.ts) -> hero topi polisi
- staf bengkel las/salon/laundry (usaha4.ts) -> hero warna atap usaha
- tamu menginap rumah (p5.ts) -> hero ungu
- asisten pribadi (karyawan.ts) -> hero frame jalan/kerja/kedip penuh
Skala 1/DPR + origin .5,.91 sama seperti warga. Grep ukuran figur kasar
(64,96 / 72,84) di src: bersih.

## Semua NPC sama, beda warna baju + gaya rambut saja
Rig hero yang sama untuk 42 warga, 10 NPC desa perluasan, 30 NPC kota, tamu
interior, anak/keluarga, karyawan, pengunjung/penjaga pemancingan, staf usaha,
tamu rumah, asisten. Celana seragam #3a3f6a, ukuran sama, tanpa topi/hijab/
caping/celemek khusus. Yang beda hanya warna baju dan gaya rambut (style 0-3).

## Asisten layaknya NPC: berjalan, tidak tiba-tiba selesai
- Antrean job dengan tahap tujuan; berjalan memakai pathfinding Nav yang sama
  dengan NPC warga (mengutamakan jalan desa, tidak menembus bangunan).
- Belanja: jalan ke Toko Tani/Pasar Desa, belanja di sana (animasi kerja),
  jalan antar stok ke usaha, baru stok/hasil diterapkan saat selesai di usaha.
- Beli barang ketik bebas: jalan ke Toko Tani, beli, antar pulang, baru masuk Tas.
- Antar paket: ambil di warung, jalan antar ke Terminal, bayaran setelah sampai.
- Promosi: jalan ke Pasar Desa lalu ke usaha. Bensin/servis: jalan ke Bengkel
  lalu ke kendaraan. Pakan/rawat: jalan ke kolam/pemancingan/peternakan/lahan.
- Kerja harian & otomatis: antre berkeliling tiap usaha yang dibangun; hasil
  per usaha masuk setelah asisten sampai dan selesai bekerja di sana.
- Rutin tanpa job: berjalan bergilir antar usaha, patroli + animasi kerja;
  malam pulang jalan ke rumah asisten. Tidak mengikuti pemain.
- Label: "Asisten · jalan ke <tempat> — <tugas>" lalu "<tugas> di <tempat>".
- Dekati asisten + Aksi membuka panel asisten.

## Skil fantagame + layered realism (jujur)
Diterapkan: skeleton/IK 2-bone + sprite animation (rig hero), alpha cutout,
texture/material + AO + soft shadow + color grade dipanggang (lit/tex),
parallax & partikel dunia yang sudah ada tidak diubah.
Fallback/tidak dipakai: normal mapping asli, sky dome, shadow mapping,
planar reflection, depth of field, HDR sky, water shader, volumetric light,
path tracing (referensi saja) — 2D Canvas HP, demi FPS; sama seperti audit lalu.
sky.ts tanpa MULTIPLY (dicek grep).

## Bukti
Build, uji landscape, screenshot asisten di lokasi kerja: lihat laporan rilis.
Belum terkonfirmasi HP fisik Sulthan.
