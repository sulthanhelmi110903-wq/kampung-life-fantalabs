# Upgrade 2 (1.2.0): audit SKIL FANTAGAME dan catatan jujur

Game 2D Canvas. Upgrade ini berisi gameplay; grafis hampir tidak berubah.

## 12 tahap (tidak ada screenshot baru, jadi tidak ada klaim visual baru)
1 Skeleton: tidak dipakai, karakter sprite. 2 Texture: tekstur canvas lama. 3 Normal map: tidak dipakai (Canvas 2D).
4 Sky dome: langit 2D lama; pagi 06.00 dibuat terang. 5 Parallax: lama, TIDAK diperluas. 6 Kamera: lama.
7 Alpha cutout: sprite lama. 8 Sprite: lama. 9 Light baking: lama. 10 Shadow mapping: tidak dipakai.
11 Planar reflection: tidak dipakai, air lama. 12 Depth of field: tidak dipakai (berat di HP).

## 12 lanjutan
Dipakai dari versi lama: water (2D), textures, particles (hujan, daun), color grade (tanpa MULTIPLY).
Tidak dipakai: HDR sky, planar reflection, normal map, soft shadow, AO, environment map, volumetric, path tracing (Canvas 2D / beban HP).

## Fallback dan yang BELUM
- Anak NPC belum ada.
- Quest sampingan baru per area belum ada (quest sampingan lama tetap).
- Menu utama pemandangan desa hidup dan parallax lebih luas belum.
- Antrean tidak diverifikasi ulang.
- Dekorasi festival hanya umbul-umbul di lapangan; cara berkumpul NPC sederhana.
- Pasangan hanya pulang ke rumah saat jadwal pulang (malam/hujan).
- Pacaran hanya dengan Mas Eko, Bang Rudi, Mpok Lela.
- Keseimbangan ekonomi belum diuji main panjang. Laporan laba dibatasi 7 hari sekali hitung.
- FPS HP belum diuji; nyalakan Pengaturan > Penghitung FPS. Hanya build/typecheck, belum dimainkan di browser.
