# Audit Unslop 1.44.0 — treat UI (unslop-anything)

Arah: simulasi desa Indonesia di HP landscape, dua jempol; hangat, membumi, jelas.
Titik terang: aksi utama hijau daun. Tanda khas: papan kayu + daun sudut, dipertahankan.
Posisi kontrol tidak dipindah (referensi Sulthan).

## Temuan -> perbaikan
- Warna tombol bergantian urutan (nth-of-type hijau/oranye tanpa makna) -> dihapus.
  Sekarang warna = makna: utama daun, bahaya bata (timpa simpanan), tenang kayu pudar
  (Tutup/Kembali/Batal), pilihan biasa kayu. Menu: satu aksi utama (Lanjutkan bila ada
  simpanan, selain itu Permainan Baru).
- Pill fitur generik menu awal (Desa+Kota/Usaha lengkap/Mabar kode room) -> dihapus,
  diganti satu baris versi tenang.
- Semua teks bold 700-900 -> skala 600 isi, 700 tombol/label, 800 judul.
- Biru terang Mabar + badge Lv biru alien dari palet kayu -> Mabar biru laut dalam
  (penanda sosial dipertahankan), Lv hijau daun.
- Target sentuh kecil (panel 40, grid kanan 37-41, Aksi/Lari 39, nav 42, zoom minimap 25)
  -> panel 44, grid 42, Aksi/Lari 44, nav 44-48, zoom 30, chip Informasi 40, dialog 40-42.
- Label hilang: cari Informasi kini aria-label, font input 16px (tidak zoom iOS),
  foto keluarga alt, bar status role=meter + nilai.
- user-scalable=no dihapus; panel scroll sentuh pan-y. Canvas tetap touch-action none
  untuk analog (waiver di .unslop-anything/chart.md).
- Hover hanya di perangkat hover; reduced-motion mematikan animasi menu/banner/transisi.
- Copy: "Selamat datang di Kampung Life!" -> "Tutorial keliling desa"; tanda seru hype
  dibuang; "Ya, mulai baru" -> "Ya, timpa simpanan"; panah Kembali dibuang.
- Angka tabular di HUD/pill/tombol agar tidak goyang.

## Detector (mobile, src + index.html)
Sebelum 64 temuan (4 noticeable) -> sesudah 56 (1 noticeable: zoom-disabled di
touch-action canvas, waiver analog). Sisa minor mayoritas template-punctuation
pemisah "·" pada ringkasan panel padat dan token-sprawl CSS warisan 3 lapis;
tidak diubah massal karena risiko regresi panel, dicatat jujur.
Wiring record --check: 4/4 link, 1/1 field, 52/52 handler, 38/38 id utuh.

## Bukti
Build lolos, landscape {"errors":[]}, uji klik menu->Informasi cari "tombol"->tutorial
->gameplay 0 error, DOM probe tanpa overflow/target/kontras bermasalah.
Screenshot uji-1.44.0-menu/informasi/tutorial/gameplay.png.
Belum terkonfirmasi HP fisik: rasa sentuh target baru, FPS, instal-timpa.

Fresh look: menu masih terbaca generik tanpa teks; ditambah strip kawung di papan logo sebagai tanda khas. NPC template dan fasad datar di luar scope UI, dicatat.
