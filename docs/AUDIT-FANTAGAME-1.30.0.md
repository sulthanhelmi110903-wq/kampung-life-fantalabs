# Audit SKIL FANTAGAME — KAMPUNG LIFE 1.30.0 (lag + stuck bangun/Lanjutkan)

Tanggal: 1 Jan 2027. Pemicu: HP Sulthan masih lag; stuck sejenak saat mau
bangun sesuatu (beli lahan dll) dan saat klik Lanjutkan di tampilan awal.

## Profil penyebab (terukur, Chromium headless 844x390, Grafis Tinggi, Canvas)

- FPS throttle CPU 6x sebelum: pemancingan 27, desa 34, balai malam 34.
  Graphics visible 58 di semua lokasi, total perintah Graphics ~19.147/frame.
  Sebab: `getBounds()` Graphics Phaser selalu 0, jadi culling 1.29 melewatkan
  SEMUA Graphics; Canvas memutar ulang perintahnya tiap frame walau di luar layar.
- Stuck throttle CPU 4x sebelum: masuk game pertama longtask 37,9 detik;
  restart scene saat bangun (redo) longtask 32,5 detik. Sebab: beli lahan/
  bangun me-restart scene dan melukis ulang ratusan tekstur + tanah
  3800x3750 + 390 frame NPC kota + 130 frame NPC desa2 + 48 frame pemain.
- Profil create: drawImage 34%, fill 30% (lukis tanah/tekstur), stroke 5%.

## Perbaikan 1.30.0

1. Culling Graphics asli: bounds dihitung dari commandBuffer Phaser
   (arc/rect/line/triangle), Graphics statis di luar kamera disembunyikan.
   Graphics visible 58 -> 3, perintah/frame 19.147 -> 7 (di luar debug).
   Objek bergerak bounds-nya diperbarui dari posisi kini (cache bila diam);
   objek alfa 0 tidak digambar; objek visibilitas-logika ditandai nocull.
2. Tekstur statis dipakai ulang antar-restart scene; yang dinamis (rumah/
   warung pemain, kos, pabrik, pose duduk, rumah mabar) tetap dilukis ulang.
   Tanah desa hanya dilukis sekali, restart memakai ubin yang ada.
3. Frame NPC kota/desa2 dan pemain dibuat malas saat terlihat, bukan
   390+130+48 frame di awal. Visual kota dibangun malas saat pertama naik
   bus (atau save memang di kota), lalu didaftarkan ke culling.
4. Tick jauh dimatikan/dijarang: kota saat pemain di desa (0,5 detik sekali,
   tanpa gambar), fx desa2 hanya dekat zonanya, animasi usaha hanya dekat
   kamera, garis tamu pemancingan hanya dekat kolam, banjir 15Hz, payung
   hanya saat hujan, lampu hanya saat gelap berubah, setTexture/setDepth
   hanya bila berubah.
5. Eco-otomatis lebih cepat (45 frame, rata-rata >24ms) dan ikut mematikan
   lapisan grade DOM layar penuh. Simpan berkala 4 -> 8 detik.
6. Overlay "Memuat desa…/Membangun…" langsung tampil dan memberi browser
   satu frame sebelum kerja berat, jadi klik Lanjutkan/bangun terasa responsif.
7. Rim cahaya tekstur kecil dilewati; butiran material memakai rect murah.

## Hasil uji

- FPS throttle 6x (tanpa Graphics debug): pemancingan 31-35, desa 46,
  balai malam 50. Visible pemancingan 225 -> 134 objek.
- Stuck throttle 4x: restart bangun longtask 32,5 detik -> 0,35 detik;
  Lanjutkan sesi sama 0,34 detik; masuk pertama 37,9 -> 17,6 detik
  (sekali per buka aplikasi, overlay memuat tampil).
- Angka headless bukan bukti HP fisik; FPS/stuck di HP Sulthan menunggu
  tes beliau. Visual penting tidak diturunkan.

## Audit 12 tahap + 12 lanjutan

Diterapkan: skeleton animation 2D (rig IK), texture mapping berlapis,
parallax horizon/kanopi, camera projection 2D, alpha cutout, sprite
animation, light baking (AO/cahaya terpanggang), textures, soft shadows,
ambient occlusion terpanggang, particles (eco-otomatis mematikannya saat
lag), environment map semu (pantulan air), volumetric light semu (berkas
pagi), color grade alfa TANPA MULTIPLY, water shader semu (riak 2 lapis).

Fallback/jujur tidak dipakai: normal mapping asli, sky dome 3D, shadow
mapping PCF, planar reflection asli, depth of field, HDR sky, path tracing
(referensi/baking saja, bukan real-time HP) — semua demi FPS HP Canvas 2D.
