# Audit 1.36.0 — Informasi, Mabar ringkas, jalan tiap bangunan

- Menu awal: tombol Informasi membuka halaman lengkap semua fitur + cara main
  (kontrol, nikah/keluarga, warga/misi, kerja/bank, tani/ternak/mancing,
  lahan/rumah/kendaraan, usaha/asisten, desa/kota, mabar, simpan/pengaturan),
  dengan pencarian kata kunci dan kategori yang bisa diketuk.
- Panel Mabar disederhanakan: Bikin kode, Masuk kode, teks chat, Kirim chat,
  Tutup/Keluar. Semua teks teknis untuk pemain dihapus dari panel dan pesan.
- Jalan tiap bangunan: jalur masuk ditambah untuk cabang warung, tower, kos,
  pabrik, kolam, pemancingan + fasilitas, sumur bor, gardu, dan trotoar masuk
  tiap gedung kota termasuk gang baris utara. Masjid lama yang tertimpa Masjid
  Besar dihapus; Masjid Besar dan Homestay digeser agar tidak berdempetan;
  tabrakan Terminal/SD dirampingkan agar jalur depan Bank Desa bebas.
- Audit tabrakan headless (semua usaha dibangun, hari 40): 40 bangunan besar,
  depan bangunan terhalang 0, tumpang tindih antar bangunan 0. BFS kota dari
  titik bus: depan 18 gedung kota bisa dicapai. Uji landscape {"errors":[]}.
- Belum terkonfirmasi HP fisik Sulthan: instal-timpa 1.36.0 dan FPS.
