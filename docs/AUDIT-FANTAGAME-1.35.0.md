# Audit Skil Fantagame 1.35.0 — Desa 2x Lebih Besar

Perubahan: map desa 3800x3750 → 3800x7500 (luas 2x ke selatan, koordinat lama
tidak bergeser, save aman; interior pindah ke x8200). Distrik baru: grid jalan
perumahan + ruko tertata (6 jalan horizontal, 6 vertikal, jembatan sungai tiap
jalan), 25 lot (15 perumahan + 10 ruko), 14 lahan kosong berpatok/papan,
10 NPC perluasan pindah bertahap (1 orang/2 hari) ke rumah sendiri dan membuka
usaha sendiri dengan layanan berbayar, usaha ruko pemain (Lv1-3, 2/4/6 unit,
penyewa, fasilitas, sewa harian, pembukuan terpisah, asisten pribadi melayani),
sumur bor Lv1-3 (minum, irigasi, jual galon), listrik masuk desa Lv1-3 (gardu,
36 tiang + kabel, lampu jalan, tagihan harian, bonus sewa ruko).

## 12 tahap
1. Skeleton animation — dipakai: rig hero NPC yang sama (jalan 4 arah), NPC pindah berjalan di depan rumah/usahanya.
2. Texture mapping — dipakai: material bata/papan/beton/kaca dipanggang ke tekstur bangunan, paving lot, trotoar.
3. Normal mapping — semu: facet + highlight tepi + AO alas pada semua bangunan baru (fallback 2D Canvas).
4. Sky dome — tidak berubah (overlay langit lama, tanpa MULTIPLY).
5. Parallax — tidak dipakai di distrik baru (top-down datar); horizon lama tetap.
6. Camera projection — dipakai: kamera follow + culling objek statis di luar layar.
7. Alpha cutout — dipakai: pohon taman, tiang listrik, patok lahan (tekstur transparan).
8. Sprite animation — dipakai: frame jalan NPC/player rig hero.
9. Light baking — dipakai: bayangan alas, glow lampu, paving lot dipanggang ke tanah/tekstur.
10. Shadow mapping — semu PCF: soft shadow berlapis di alas bangunan (fallback 2D).
11. Planar reflections — dipakai lama di sungai/kolam; sungai memanjang ke selatan dengan riak.
12. Depth of field — tidak dipakai (gameplay 2D top-down harus tajam); fallback vignette lama.

## 12 teknik lanjutan
HDR sky: tidak (Canvas 2D). Water shader: riak sungai 2 lapis mengikuti langit.
Planar reflection: pantulan karakter di sungai. Textures: berlapis semua objek baru.
Normal maps: semu via facet/material. Soft shadows: berlapis. Ambient occlusion:
alas bangunan + tepi lot. Particles: sistem lama (daun/kunang) tetap.
Environment map: tidak (2D). Volumetric light: glow lampu jalan/gardu semu.
Path tracing: referensi saja, tidak diklaim real-time. Color grade: overlay
siang/malam lama tanpa MULTIPLY.

## Performa
Tanah 3800x7500 dilukis dua paruh (kanvas puncak separuh), ubin 512 dipakai
ulang antar-restart, culling statis, kabel listrik satu Graphics. Uji headless
844x390: 0 error. FPS HP fisik belum terkonfirmasi.
