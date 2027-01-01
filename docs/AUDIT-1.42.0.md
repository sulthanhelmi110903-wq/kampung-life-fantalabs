# Audit 1.42.0 — Semua level 5, ekonomi jangka panjang

## Cakupan
- Lahan Lv5 (Taman Estate), rumah Lv5, warung utama Lv5, cabang kota Lv5, waralaba 5 gerai, tower Lv5.
- Kos/kolam/pabrik/pemancingan Lv5; las/salon/laundry Lv5; 11 usaha baru termasuk Depot Air Lv5; Toko Serba Ada Lv5.
- Homestay, ruko desa + fasilitas, sumur bor, listrik, toko mal, ruko kota, rumah asisten Lv5.
- Usaha NPC: 11 usaha warga auto-upgrade penjualan 25/70/150/280 (maks 1 level/hari); usaha NPC perumahan naik dari umur usaha + pelanggan, ambang skor sama.

## Anti-inflasi
- Faktor pelanggan Lv1-5: x1 / x1,22 / x1,4 / x1,55 / x1,68. Premium jasa kumulatif maks +29% (usaha baru), warung/NPC perumahan maks +23%, cabang kota maks +28%.
- Pendapatan homestay/kota/ruko/sumur memakai tabel tambahan menurun; royalti waralaba marginal menurun + biaya kemitraan; kos/pemancingan ada perawatan harian.
- Kapasitas dibatasi: kos 24, kolam 160, pabrik 22 batch, pemancingan stok 1050, ruko desa 10 unit, Toko Serba Ada 240/kategori.
- Biaya upgrade moderat geometris sekitar 1,35-1,55x tahap sebelumnya pada usaha baru; payback target mingguan, bukan harian dan bukan mustahil.

## Skil fantagame
Diterapkan: texture/material berlapis bangunan level, alpha cutout papan/bintang, sprite NPC rig yang sama, parallax/grade lama dipertahankan, culling/perf lama tidak ditambah beban per frame. Fallback jujur demi FPS HP: normal mapping, shadow mapping real-time, planar reflection, depth of field, HDR sky, volumetric light, path tracing (referensi saja, bukan real-time HP).
