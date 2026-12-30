# Laporan uji Kampung Life 1.1.0

## Cara uji
Phaser dan Vite tidak terpasang (jaringan paket mati). Kode game dibundel esbuild dengan **tiruan Phaser buatan sendiri** lalu dijalankan di Chromium headless 844x390. Tiruan itu tidak ikut dalam ZIP. Hasil di bawah membuktikan logika game, **bukan** kecocokan dengan Phaser asli.

## Lolos (di harness)
- Save 1.0.0 buatan (pemain dan sepeda di lokasi rumah baru): uang, hari, tas utuh; keduanya dipindah ke titik bebas.
- NPC: dua hari penuh (cerah dan hujan), 19.213 sampel posisi, 0 di dalam kotak tabrakan, 0 tujuan tak tercapai.
- Masuk, pakai perabot, keluar: rumah, warung, balai, sekolah, bengkel, toko.
- Service worker: muat ulang saat offline, tombol versi baru muncul, save utuh setelah update.
- Plugin `vite.config.ts` dipanggil dengan bundel palsu: daftar cache dan versi terbentuk.
- Tanpa error konsol; tanpa emoji dan tautan luar.

## Belum diuji
- `npm install`, `tsc` dengan tipe Phaser asli, `vite build`, Phaser asli. (tsc dengan tipe pengganti menyisakan 3 error yang berasal dari tipe `any` pengganti.)
- HP fisik, sentuh, suara, FPS. **FPS tidak diukur.**
- Antrean warung/pasar: ada di kode, tidak diverifikasi otomatis.
- Tani, pancing, pekerjaan, quest, ternak, kendaraan, properti: tidak dimainkan ulang penuh.

## Angka
- Tekstur saat muat: sekitar 61 MB (Hemat) dan 76 MB (Penuh), belum termasuk frame NPC yang dibuat bertahap (perkiraan maksimum 40 MB Hemat, 89 MB Penuh).
- Pencarian jalur terburuk 10-13 ms di server uji; di HP bisa beberapa kali lebih lama (sesekali tersendat, belum diukur).

## Batas
- Tabrakan bangunan lebih kecil dari gambarnya: NPC dan pemain bisa lewat di belakang atap dan menyentuh tepi teras.
- NPC tidak saling menabrak; bisa bertumpuk.
- Bila pemain menghalangi, NPC berhenti menunggu.
- Rumah dan properti milik pemain di tanah selatan belum punya interior; "rumahmu" adalah rumah awal di permukiman.
- NPC di ruangan berdiri diam di titik tetap (tidak duduk, tidak berjalan di dalam).
- Seni tetap vektor prosedural, belum setara lukisan referensi.
- Game butuh sekali buka online penuh sebelum bisa offline.
