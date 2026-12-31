# Audit Skil Fantagame 1.22.0 — Kota Besar Bagian 1

Peta kota 1600x1000 -> 3600x1700. Bangunan baru: mal 2 lantai, bank, RS, sekolah,
kampus, apartemen, pasar modern, minimarket 24 jam, bengkel kota, dealer,
stasiun, ruko bisnis, kos kota, plaza event, taman danau. 30 NPC kota.

## 12 tahap
1. Skeleton animation: diterapkan 2D — rig sprite warga (jalan 8 frame, kedip) untuk 30 NPC kota.
2. Texture mapping: diterapkan prosedural — aspal/trotoar/zebra/fasad/jendela kaca/AC/tenda papan nama.
3. Normal mapping: fallback — gradasi fasad + highlight kaca miring, tanpa normal map nyata.
4. Sky dome: fallback — gradasi langit + skyline berlapis di utara kota.
5. Parallax: diterapkan — skyline jauh, gedung, pohon/lampu, kanopi depan desa tetap.
6. Camera projection: diterapkan 2D — bounds kamera kota 3600x1700, landscape.
7. Alpha cutout: diterapkan — pohon kota, bendera event, air mancur.
8. Sprite animation: diterapkan — NPC jalan, mobil 2 jalan raya, kereta, bendera berkibar,
   lampu lalu lintas 3 fase, air mancur danau, hujan kota.
9. Light baking: fallback — AO kontak alas gedung + gradasi fasad dibakar ke tekstur.
10. Shadow mapping: fallback soft shadow di alas gedung/kendaraan/pohon.
11. Planar reflections: fallback — genangan hujan memantulkan cahaya, kilau danau.
12. Depth of field: tidak dipakai gameplay (keterbacaan HP), alasan dicatat.

## 12 teknik lanjutan
HDR sky: tidak dipakai (gradasi LDR). Water shader: fallback gradasi danau + kilau.
Planar reflection: fallback genangan. Textures: diterapkan prosedural.
Normal maps: fallback highlight. Soft shadows: diterapkan alas objek.
Ambient occlusion: diterapkan alas gedung. Particles: air mancur + hujan kota.
Environment map: tidak dipakai. Volumetric light: fallback glow lampu malam ADD.
Path tracing: referensi saja, tidak real-time. Color grade: tint malam biru tua
tanpa MULTIPLY (grep sky.ts bersih), lampu kota menyala malam.

## Bug ketemu & diperbaiki
Save yang berhenti di kota crash saat dimuat (unstick sebelum kota dibuat,
`blocked` undefined) — guard + unstick ulang setelah kota dibuat. Teruji reload
save kota lalu Lanjutkan masuk kota tanpa error.

Bukti: uji klik Chromium 844x390 0 error (mal L2 beli sneakers, bank pinjam
Rp1.050.000, kuliah semester 1, sewa ruko + klaim Rp250.000, mancing danau,
kurir +Rp110.000, beli apartemen, dealer sepeda, ojek stasiun ke mal).
Screenshot uji-1.22.0-*.png. Belum teruji HP fisik.
