# Kampung Life 1.2.1 (FANTA): Upgrade 1

Simulasi kehidupan Desa Sukamaju. Phaser 3 + TypeScript + Vite, landscape.

## WAJIB sebelum deploy
ZIP ini **belum pernah di-build dengan Vite dan belum pernah dijalankan dengan Phaser asli** (tidak bisa dipasang di lingkungan pembuatan).

    npm install
    npm run build      # tsc + vite build, harus lolos
    npm run preview    # uji di HP, termasuk mode pesawat setelah sekali buka

Jangan deploy sebelum keduanya lolos dan sudah dimainkan.

## Kontrol
WASD/panah gerak, Shift lari, E/Spasi aksi. HP: joystick, Lari, Aksi. Aksi di depan pintu untuk masuk, di keset bawah ruangan untuk keluar.

## Baru di Upgrade 1
- Interior: rumahmu, Warung Bu Sri, balai desa, SD, bengkel, toko tani, dan rumah warga. Tidur, masak, belanja, papan kerja, koperasi, dan Tas terhubung.
- NPC mencari jalan (A* pada grid tabrakan), mengutamakan jalan desa, masuk rumah atau tempat kerja, antre di warung dan pasar.
- Rumah warga dipindah menjadi 8 rumah; 5 di antaranya di deret selatan.
- Offline: service worker dibuat otomatis saat build. Versi baru menunggu sampai tombol "Versi baru siap" ditekan.
- Visual: rig karakter dan hewan dengan IK, 8 frame jalan pemain, kedip, bayangan dan cahaya terpanggang, langit dan bukit berlapis di tepi utara, riak dan pantulan air, warna per waktu, layar lebih tajam di mode Penuh.
- Perbaikan: wajah warga berhijab dulu tertutup penuh; teks dermaga yang usang.

## Save
Format dan kunci penyimpanan tidak berubah. Save 1.0.0 dimuat; pemain atau kendaraan yang kini tertimpa bangunan baru dipindah ke titik bebas terdekat.

## Mode Hemat
Tanpa resolusi tinggi, pantulan, riak lapisan, partikel hidup, berkas cahaya, dan bayangan awan. Perubahan Hemat/Penuh berlaku penuh setelah game dimuat ulang (resolusi layar dihitung saat muat).

## Debug
Tambahkan `?debug=1` pada alamat: kotak tabrakan, jalur NPC, dan tulang rig. Tidak aktif tanpa parameter itu.

Dokumen: `docs/AUDIT-FANTAGAME.md`, `LAPORAN-UJI.md`, `docs/CATATAN-PHASE-LAMA.md`.

## Upgrade 2
Tombol "Desa": Jurnal Cerita (10 bab), Kerja Sentuh, Cabang Usaha. Musim 10 hari; festival hari ke-10/17/25 tiap 30 hari. Lihat docs/UPGRADE2.md.
Jalankan: npm ci && npm run build. Jangan hapus data situs agar save tetap ada.

## 1.3.0
Grafis Hemat/Sedang/Tinggi (batas DPR 1 / 1,25 / 1,5, berlaku setelah muat ulang), resolusi adaptif, FPS di Pengaturan.
Jalankan: npm ci && npm run build && npm run preview. Belum di-deploy.

## 1.9.0 (Upgrade 3, Paket D)
Parallax segala arah, bayangan lembut menurut jam, pantulan sungai/sawah, berkas pagi, dekorasi padat. Save tidak berubah. Audit: docs/AUDIT-FANTAGAME-1.9.0.md. Belum di-deploy.

## 1.10.0 (Upgrade 4 paket 1)
Perbaikan mancing dan Kerja Sentuh, audit semua tombol, misi unik per warga. Lihat docs/AUDIT-UPGRADE4-1.10.0.md.
Wajib sebelum deploy: npm ci && npm run build && npm run preview, lalu uji di HP (mancing dan FPS).

## 1.13.0
Payung, 80 ikan baru, 10 umpan, 3 joran, auto-mancing. Lihat docs/LAPORAN-1.13.0.md.
