# Audit SKIL FANTAGAME — KAMPUNG LIFE 1.29.0 (panel simetris + optimasi FPS)

Tanggal: 1 Jan 2027. Pemicu: screenshot HP Sulthan — panel "Pilih warga" tidak
simetris, terlalu besar, FPS 20 sangat lag di Area Pemancingan.

## Profil penyebab lag (terukur, Chromium headless throttle CPU 4x, 844x390, Grafis Tinggi)

- Baseline 1.28.0: pemancingan siang 13 FPS, balai malam 15, desa pagi 16.
- Display list 1.558 objek, 462 berstatus visible; 63 Graphics, 25 Text.
- **Biang utama: Graphics tanah desa2 = 421.797 perintah** (4.000 elips butiran
  teh/pantai) diputar ulang Canvas tiap frame. CPU profile: lineTo+fill ~18%.
- Canvas Phaser menggambar semua objek `visible` walau di luar layar (tidak ada
  culling kamera bawaan untuk Image/Graphics).
- Lapisan langit/parallax horizon (12 ubin 1024px) + kota_ground/skyline tetap
  digambar walau kamera di selatan desa; overlay grade/malam/awan berupa
  persegi sebesar seluruh dunia (3800x4000).
- DPR 1,25 pada Grafis Tinggi memperbesar kanvas internal ~56% piksel.
- Eco-otomatis baru aktif setelah 240 frame (~12 detik di 20 FPS).

## Perbaikan 1.29.0

1. Tanah desa2 (teh/gunung, pantai, hajatan) dipanggang ke tekstur canvas
   sekali (`d2_tanah_utara/pantai/hajatan`), Graphics 421 ribu perintah hilang.
2. Culling universal: 1.134 objek dunia statis disembunyikan bila di luar
   kamera (margin 70px); hanya objek yang disembunyikan culling yang
   ditampilkan lagi, jadi logika game tidak ditimpa. Visible 462 -> ~190.
3. Horizon/parallax/langit/matahari/bintang/awan hanya digambar bila kamera
   dekat utara (view.y < 160).
4. Overlay grade/malam/awan dipersempit sebesar kamera, bukan seluruh dunia.
5. DPR: Tinggi 0,9 / Sedang 0,85 / Hemat 0,75.
6. Eco-otomatis: 90 frame rata-rata >26ms langsung mematikan water/d4/
   ambient/partikel daun.
7. Throttle: water 15Hz, d4 30Hz, tanda misi 5Hz, minimap 2,5Hz, cache
   antrean NPC per jam, lampu glow hanya dianimasikan saat gelap, partikel
   daun lebih jarang, bayangan awan 9->5 dan lebih kecil.
8. Panel Pilih warga: kelas khusus, lebar 330px, simetris persis tengah
   (kiri=kanan=257px terukur, delta tengah 0), tombol 2 kolom sama lebar.
   Panel tanpa potret tidak lagi bergeser kiri (padding potret dihapus).
9. Bug audit: `u2.tick()` + `mark()` mati tertelan komentar sejak lama —
   festival, laporan cabang, tanda misi !/.../? tidak pernah jalan. Diperbaiki.
10. Mesin gambar: Canvas tetap default (terbukti di HP Sulthan; WebGL software
    headless jauh lebih lambat dan berisiko memori tekstur di HP kentang),
    WebGL tetap bisa dipilih sendiri di Pengaturan.

Hasil uji (throttle CPU 4x, Canvas): pemancingan siang 51 FPS, balai malam
59, desa pagi 59; uji landscape 0 error. Angka headless bukan bukti HP fisik;
target 60an di HP Sulthan menunggu tes beliau.

## Audit 12 tahap + 12 lanjutan (status 1.29.0)

Diterapkan: skeleton animation 2D (rig sendi + two-bone IK di art.ts),
texture mapping (tekstur prosedural berlapis material), parallax (horizon
3 lapis + kanopi depan d4), camera projection 2D, alpha cutout, sprite
animation, light baking (AO/cahaya dipanggang ke tekstur), textures,
soft shadows (bayangan alas + d4), ambient occlusion (dipanggang),
particles (daun/hujan/kunang-kunang, dimatikan eco-otomatis saat lag),
environment map semu (pantulan air), volumetric light semu (berkas pagi),
color grade (overlay alfa, TANPA MULTIPLY), water shader semu (riak 2 lapis).

Fallback/jujur tidak dipakai: normal mapping asli, sky dome 3D, shadow
mapping PCF, planar reflection asli, depth of field, HDR sky, path tracing
(referensi/baking saja, tidak diklaim real-time) — semua karena game 2D
Canvas di HP; memaksakannya menurunkan FPS di bawah target 60an.
