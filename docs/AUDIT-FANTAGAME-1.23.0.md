# Audit SKIL FANTAGAME 1.23.0 — Bagian Desa

Diterapkan: skeleton/sprite rig 10 NPC desa baru (jalan, kedip, hadap pemain),
texture mapping prosedural (fasad, genteng berlapis, kubah masjid, mulut tambang,
tenda hajatan/camping, payung pantai), parallax kabut kebun teh + ombak pantai,
camera bounds desa tetap, alpha cutout pohon (zona usaha/lahan bebas pohon),
sprite animation (api unggun, bendera hajatan, lampu tambang, ombak, asap),
light baking fallback (AO alas + soft shadow semua bangunan baru),
soft shadows, particles fallback (kabut, asap, buih ombak), color grade malam
tanpa MULTIPLY (sky.ts bersih), objek plat diperbaiki (node tambang/buah
berbentuk faset + kanopi berlapis + highlight).
Fallback jujur: normal map (gradasi+highlight), sky dome (gradasi horizon),
shadow mapping (bayangan panggang PCF-tiruan), planar reflection (buih/kilau air),
volumetric light (glow lampu), HDR sky, water shader (ombak animasi grafis),
environment map (kilau jendela).
Tidak dipakai + alasan: depth of field gameplay (mengganggu keterbacaan HP),
path tracing real-time (referensi/baking saja, bukan klaim HP).
Bug ketemu & diperbaiki: hotspot masjid tertutup NPC (prioritas hotspot desa),
homestay menimpa masjid (digeser), teras kebun teh tertutup pohon (baris teh
digambar di atas + zona bebas pohon), save lama aman (field homestay/desaModal/
desaPendapatan berdefault + clamp parseSave).
Bukti: build lulus, uji klik 15 panel 0 error, landscape {"errors":[]},
screenshot uji-1.23.0-*.png. Belum teruji HP fisik.
