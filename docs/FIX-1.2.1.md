# Perbaikan 1.2.1

## Akar error "Memuat desa..."
Impor melingkar buatan Upgrade 2: save.ts -> u2.ts -> npc.ts -> hd.ts -> save.ts.
hd.ts memanggil loadSettings() saat modul dimuat, padahal save.ts belum selesai dievaluasi (TDZ).
tsc dan build tidak mendeteksinya; saya tidak menguji di browser sebelum menyerahkan ZIP.
Perbaikan: data awal Upgrade 2 dipindah ke src/u2state.ts yang tidak mengimpor apa pun.

## Juga diperbaiki
- Tombol Desa melebar penuh dan menutupi tombol Lari.
- Analog mengambang: sentuh setengah layar kiri, muncul di titik sentuh; lepas, kembali samar.

## Belum diuji
HP fisik, FPS, dan main panjang. Uji hanya di Chromium headless (emulasi sentuh 844x390).
Service worker lama bisa menyimpan versi rusak: tutup semua tab lalu buka lagi setelah deploy. Jangan hapus data situs.
