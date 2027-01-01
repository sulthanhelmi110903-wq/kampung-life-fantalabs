# Audit 1.41.0 — Pekerja Semua Usaha + Rumah/Kos NPC

Perintah Sulthan 1 Jan 2027 22.06 WIB: pekerja usaha pemain 1 panel (tahu usaha
belum ada pekerja), pekerja tiap usaha bisa segala tugas (melayani, refill,
bersih-bersih, dll) jalan real, tiap NPC wajib rumah/ngekos. Informasi disesuaikan.

## Yang dibangun
- `src/pekerja.ts` baru: registry 31 tempat usaha pemain (warung utama, 3 cabang,
  cabang kota, tower, kos, kolam, pabrik, pemancingan, las, salon, laundry,
  homestay, ruko desa, sumur bor, gardu listrik, TOKO SERBA ADA, toko mal,
  ruko kota, 11 usaha baru termasuk Depot Air).
- Panel **Usaha → Pekerja semua usaha**: ringkasan X/Y ada pekerja, daftar nama
  usaha BELUM ADA PEKERJA, total gaji/hari, ketuk usaha = detail rekrut/lepas,
  tombol Rekrut semua yang belum. Waralaba = mitra (pekerja mitra sendiri).
- Pekerja aktor hero-rig sama seperti NPC Claude (beda warna baju/rambut),
  label nama + tugas. Tugas bergilir: melayani, refill (jalan ke TOKO SERBA
  ADA/Toko Tani/Pasar/Minimarket kota, beli, kembali — stok masuk setelah
  sampai), bersih-bersih, produksi/pakan, antar, promosi, kasir/pembukuan/jaga.
  Hasil tiap tugas maks sekali sehari (anti-inflasi). Gaji dibayar pagi;
  uang kurang = pekerja berhenti + pemberitahuan.
- Karyawan khusus Toko Serba Ada lama = pekerja toko (tidak dobel aktor/gaji).
  Pengelola otomatis usaha baru pemain diganti pekerja tetap: tanpa pekerja
  tidak ada layani/refill otomatis. Asisten pribadi tetap terpisah membantu semua.
- Rumah/kos semua NPC: 42 warga = 14 rumah keluarga; 10 perluasan ngekos Kos
  Sukamaju dekat Terminal (pulang jalan pathfinding tiap malam) sebelum pindah;
  30 NPC kota Apartemen Asri/Kos Kota Bu Endah (pulang jalan malam); pemilik
  usaha warga rumah belakang usaha; pekerja ngekos Kos Sukamaju/Kos Kota;
  asisten rumah asisten/kos; anak warga rumah keluarga.
- Informasi kategori "Usaha, Pekerja & Asisten" ditambah 3 entri; teks kos dan
  panel usaha baru diselaraskan; save lama aman (field pekerja baru default).

## Skil fantagame (12 tahap + 12 lanjutan)
Diterapkan relevan: skeleton/sprite animation (rig hero jalan+kerja), texture
mapping + material berlapis (aktor/panel gaya sama), parallax/sky dome/soft
shadow/AO/color grade existing tidak diubah, camera projection landscape,
alpha cutout label, particles existing. Fallback: normal mapping, light baking,
shadow mapping PCF, planar reflections, depth of field, HDR sky, water shader,
environment map, volumetric light, path tracing (referensi saja) — Canvas 2D
HP, jaga FPS; aktor jauh tidak digambar (culling <950px), pathfinding di-cache.
Tidak ada MULTIPLY di sky.ts.

## Batas jujur
Uji headless + screenshot emulasi HP; FPS/gameplay HP fisik Sulthan belum
terkonfirmasi untuk 1.41.0.
