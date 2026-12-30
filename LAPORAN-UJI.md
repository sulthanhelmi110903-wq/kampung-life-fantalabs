# Laporan uji Kampung Life 1.0.0

## Lolos
- tsc --noEmit dan vite build (kode game 89 kB, Phaser 1.482 kB; gzip total sekitar 381 kB).
- Chromium headless 667x375: permainan baru, gerak keyboard, Jurnal, Relasi, Tas, 4 panel Milik, Pengaturan, simpan dan muat slot, menu utama, Lanjutkan, turun kendaraan, save rusak pulih dari cadangan, overlay portrait. Tanpa error konsol.
- Save tidak lengkap dengan semua bangunan dan kendaraan: termuat tanpa error, tombol tidak bertumpuk.

## Diperbaiki
- Tiga tutorial saling menimpa; kini satu panel.
- Save rusak atau bernilai tidak valid bisa merusak permainan; kini divalidasi dan ada cadangan.
- Muat slot rusak ditolak.
- Upah misi Pak Darto tidak tercatat sebagai pemasukan.
- Tombol Klakson menimpa Tas di layar pendek.
- Audio tetap berjalan saat tab disembunyikan.

## Belum diuji
- HP fisik: joystick sentuh, multi-sentuh, fullscreen, kunci orientasi, suara, FPS, pemasangan PWA.
- Tani, pancing, belanja, pekerjaan, quest sampai tamat, ternak antarhari, jadwal 34 NPC, 14 area dan jembatan, cuaca: tidak dimainkan otomatis.

## Batas
- NPC masih bisa menembus bangunan (jalur lurus antar titik).
- Tidak ada service worker: tidak bisa dimainkan offline.
- Festival hanya umbul-umbul, spanduk, dan kembang api.
- Pose kerja hanya badan membungkuk dan alat berayun.
- Save hanya di satu browser; menghapus data situs menghapus save.
