# Audit 1.33.0 — Asisten pribadi, stok/harga/langganan, perabot & tamu, bensin & servis, 50 ikan baru

## Fitur
- **1 asisten pribadi** untuk semua 10 usaha (warung & cabang, kos, kolam, pabrik,
  pemancingan, bengkel las, salon, laundry, homestay, bisnis kota). Rekrut sekali
  Rp100.000. Panel dari Usaha dan tiap panel usaha.
- **10 tugas** bisa dinyalakan/dimatikan: layani pelanggan, beli bahan & stok,
  bersih-bersih, memberi pakan, antar paket, rawat tanaman & hewan, jaga &
  keamanan, masak & produksi, promosi, kasir & pembukuan. Gaji = pokok
  Rp50.000 + tunjangan tugas aktif, diskon 10% bila rumah asisten dibangun
  (semua tugas + rumah = Rp81.000/hari). Gaji terpusat, pembukuan tiap usaha
  tetap terpisah.
- **Otomatis semua** (bawaan aktif): semua tugas aktif, asisten mengecek kebutuhan
  tiap jam game 06.00–21.00 (paket menunggu, stok warung menipis, ikan/ternak
  belum diberi pakan, tanaman kering) dan langsung mengerjakan + memberi tahu.
- **Typing bebas**: ketik perintah apa saja — "beli kedelai 10", "bersihkan semua",
  "beri pakan", "antar paket", "masak menu", "siram tanaman", "promosi",
  "jaga malam", "isi bensin", "servis kendaraan", "kerja semua", "laporan",
  "gaji", "otomatis". Beli barang spesifik memotong uang dan masuk Tas.
  Anti-spam per jenis tugas ±1 jam game.
- **Rumah asisten di lahan pemain** (sisi barat): 3 tingkat Rp800rb/1,5jt/2,5jt,
  tekstur berlapis + papan nama, tabrakan, Aksi di dekatnya membuka panel asisten.
  Figur asisten mengikuti pemain.
- Karyawan lama per usaha bermigrasi otomatis jadi 1 asisten, jumlah lama dinolkan.
- **Ide 2 — stok otomatis, harga dinamis, pelanggan langganan**: stok pokok warung
  diisi tiap pagi sampai target 10/20/30/50 per jenis (bisa dimatikan); harga
  dinamis stok menipis +20%, melimpah −10%, akhir pekan/festival +15%, musim hujan
  makanan/minuman +10% (warung utama + cabang); langganan bertambah seiring
  penjualan, datang tiap pagi diskon 10%, poin & reputasi naik, promo +3 langganan
  Rp50.000. Panel dari Warungku dan Usaha > Warung berkembang.
- **Ide 6 — perabot rumah berfungsi & tamu menginap**: 9 perabot (sofa, TV, kulkas,
  AC, rak buku, kompor, shower, meja kerja, kasur tamu) tampil di interior rumah,
  masing-masing berfungsi 1x/hari. Tamu menginap 1–3 malam bila ada kasur tamu,
  bayaran per malam naik sesuai jumlah perabot + tingkat rumah, bisa dilayani
  sarapan, bayar saat pulang pagi hari, figur tamu di lahan.
- **Ide 7 — bensin & servis berkala**: panel Garasi > kendaraan menampilkan bensin,
  aus, servis terakhir, jatuh tempo (aus 70% atau 14 hari). Isi bensin & servis
  berkala di dekat Bengkel atau lewat perintah asisten. Aus 70%+ melambat, 100%
  mogok. Pengingat harian bensin menipis / servis jatuh tempo.
- **50 ikan baru** (total 137 jenis): 15 biasa, 15 lumayan, 12 langka, 8 legenda
  (20 langka/legenda) — Channa Maru/Auranti/Barca, Golden/Blue Mahseer, Platinum
  Koi, Black Arowana, Arwana Emas Legenda, Arwana Platinum, Channa Emas Dewa,
  Mahseer Raja Sungai, Tapah/Belida Raksasa, Lele Raksasa Mekong, Arapaima Raksasa.

## Skil fantagame (12 tahap + 12 lanjutan) & layered realism
- Diterapkan: texture mapping berlapis rumah asisten & 9 perabot interior
  (material, faset, genteng, jendela menyala, jemuran, tanaman), bayangan kontak,
  label/papan nama, panel premium konsisten, figur asisten & tamu berlapis.
- Fallback jujur: skeleton animation/IK/blendshape tidak dipakai (figur 2D lerp
  mengikuti pemain), normal mapping/planar reflection/DoF/volumetric/path tracing
  tidak dipakai demi FPS HP (Canvas 2D), sky dome/parallax/light baking/shadow
  mapping mengikuti sistem lama yang sudah diaudit.
- Anti-lag 1.29/1.30 dipertahankan; tidak ada Graphics per-frame baru.

## Verifikasi (headless 844x390, seed semua usaha)
- Rekrut, 10 tugas, migrasi karyawan lama, rumah asisten, gaji Rp78.500 saat 1
  tugas mati, hari berikutnya gaji Rp81.000 + laporan kerja semua usaha.
- Stok warung terisi, menu dimasak ke stok, paket diantar, penghuni kos naik,
  ikan diberi pakan, stok pemancingan ditambah, kedelai dibeli lalu diproduksi
  tahu/tempe, pakan ternak, tanaman disiram.
- Typing: "beli kedelai 10" → Rp60.000 masuk Tas; "bersihkan semua usaha" →
  laporan per usaha; "isi bensin motor" → bensin 20% jadi 100%; perintah ngawur
  dibalas contoh perintah.
- Otomatis semua: paket baru diantar sendiri saat jam berganti.
- Ide 2: panel stok/langganan terbaca, langganan 5→6, poin 60 dari kunjungan pagi.
- Ide 6: panel perabot, sofa stamina naik, tamu lama checkout dibayar, tamu baru
  menginap dengan bayaran sesuai kenyamanan.
- Ide 7: garasi menampilkan SERVIS BERKALA JATUH TEMPO, servis aus 80%→0% +
  tanggal servis tercatat.
- Landscape test `{"errors":[]}`, build lulus, sky.ts tanpa MULTIPLY.
- Belum terkonfirmasi HP fisik: instal-timpa APK, ketik perintah di keyboard HP,
  asisten mengikuti, rumah asisten, perabot di interior, tamu, servis, FPS.
