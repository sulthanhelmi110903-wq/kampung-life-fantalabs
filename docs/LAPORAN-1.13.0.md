# Kampung Life 1.12.1 → 1.13.0 (Bagian A, ide 1)

## Ditambah
- Payung (Rp15.000, Toko Tani). Dipakai/disimpan lewat Tas. Saat hujan tanpa payung stamina turun sampai batas 20.
- 80 ikan baru (total 87): 30 biasa, 30 lumayan, 14 langka, 6 legenda. Koleksi ikan menampilkan semuanya.
- 10 umpan baru (total 14), tiap umpan punya kesukaan ikan dan bonus langka.
- 3 joran baru: bambu, fiber, karbon (total 4 dengan Pancing lama).
- Auto-mancing: berhenti bila bergerak, tombol Stop, umpan habis, stamina kurang, atau joran rusak.

## Berubah untuk pemain lama
- Payung pemain tidak lagi gratis; beli dulu. NPC tetap berpayung.
- Peluang ikan diganti undian per tingkat (tabel di src/pancing.ts).

## Uji
tsc + vite build lolos. Chromium 844x390 dengan save lama: beli joran/umpan/payung, auto-mancing sampai umpan habis, berhenti saat bergerak dan lewat tombol, manual sampai terlambat ditarik, koleksi 87, stamina saat hujan, muat ulang. Tanpa error konsol.

## Belum diuji
Tarik manual yang berhasil di browser, joran rusak, stamina habis saat auto, HP fisik, APK (tidak dibangun; hanya versi Android dinaikkan), keseimbangan harga dalam permainan panjang. Belum di-deploy.
