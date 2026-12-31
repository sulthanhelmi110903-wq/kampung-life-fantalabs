# Audit 1.24.0 GUI Premium + Mabar

## Skil fantagame 12 tahap
1. Skeleton animation: fallback rig sprite 2D hero/NPC, frame jalan, kedip, duduk. Bukti screenshot dunia mabar.
2. Texture mapping: tekstur prosedural kayu, atap, fasad, tanah. Bukti screenshot GUI dan dunia.
3. Normal mapping: fallback highlight/shadow prosedural, bukan normal map 3D, demi Canvas HP.
4. Sky dome: fallback gradasi langit/horizon dan siklus siang malam.
5. Parallax: layer horizon, kanopi depan, skyline kota.
6. Camera projection: kamera landscape, bounds desa/kota/ruangan, zoom pengaturan.
7. Alpha cutout: pohon, daun, pagar, karakter transparan dengan tepi canvas.
8. Sprite animation: jalan 8 frame, kerja, duduk, kendaraan, air, api.
9. Light baking: AO dan bayangan kontak dipanggang ke tanah/fasad.
10. Shadow mapping: fallback soft shadow berlapis, bukan shadow map 3D.
11. Planar reflections: fallback pantulan air prosedural.
12. Depth of field: tidak dipakai di gameplay agar HUD dan subjek tetap tajam.

## 12 teknik lanjutan
1. HDR sky: fallback gradasi + glow matahari.
2. Water shader: fallback riak/pantulan canvas.
3. Planar reflection: fallback prosedural.
4. Textures: prosedural berlapis, variasi material kayu/genteng/aspal/tanah.
5. Normal maps: fallback, alasan sama tahap 3.
6. Soft shadows: diterapkan sebagai bayangan lembut berlapis.
7. Ambient occlusion: AO alas bangunan dan kontak objek.
8. Particles: daun, debu langkah, hujan, air mancur, api.
9. Environment map: tidak dipakai, material 2D tidak PBR.
10. Volumetric light: fallback berkas pagi dan glow lampu.
11. Path tracing: referensi saja, tidak diklaim real-time.
12. Color grade: gradasi hangat tanpa MULTIPLY, UI tetap kontras.

## Mabar
- Firebase Realtime Database REST + SSE, kode room 6 karakter.
- Posisi, nama, tampilan, chat, emote, rumah ringkas berjajar, aktivitas, snapshot NPC host.
- Tanpa config Firebase: demo lokal BroadcastChannel antar-tab + pemain demo berlabel, UI menyebut bukan online.
- Save, uang, barang tetap lokal.

## Anti-slop DURING
- Arah: kayu ukir, daun, kunyit, krem kertas. ENERGY 2, RHYTHM 2, MOTION 2.
- Alasan warna: identitas desa dan keterbacaan di luar ruangan.
- Alasan ikon: tangan untuk Aksi, lari untuk Lari, tas untuk Tas, hati/petir/makanan/botol untuk status.
- Alasan panel: papan kayu desa, bukan glass generik.
- Gate: tombol punya fungsi, fokus terlihat, target sentuh besar, state kosong/loading/error mabar tampil, tidak ada statistik/testimoni palsu, tidak ada klaim online saat demo.
