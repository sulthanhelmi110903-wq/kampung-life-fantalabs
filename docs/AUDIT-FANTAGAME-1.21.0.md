# Audit SKIL FANTAGAME 1.21.0 — Kota Sebelah

Game 2D top-down Phaser Canvas, HP landscape. Bukti: screenshot uji-1.21.0-kota-terminal/mal/kantor/kota-malam.png, uji klik nyata 0 error.

## 12 tahap
1. Skeleton animation — DITERAPKAN (2D): rig prosedural hero (IK kaki/tangan, kedip) dipakai pemain + 8 NPC kota berjalan; pose ekstrem terlihat di screenshot malam.
2. Texture mapping — DITERAPKAN prosedural: fasad gedung, aspal+marka+zebra, trotoar, plaza, taman; bukan warna polos. UV checker tidak relevan (tekstur canvas utuh, bukan UV mesh) — fallback dinyatakan.
3. Normal mapping — FALLBACK: gradasi + highlight kaca miring pada fasad; normal map tangent-space tidak ada di pipeline 2D canvas, memaksakan = biaya tanpa bukti visual.
4. Sky dome — FALLBACK: skyline kota bergradasi horizon + tint malam biru tua alpha (tanpa MULTIPLY); kubah 3D tidak relevan top-down.
5. Parallax — DITERAPKAN berlapis: skyline jauh, gedung, jalan, pohon/lampu depan; kedalaman dari urutan depth. Bukan scrollFactor beda (kamera terkunci area) — fallback dinyatakan.
6. Camera projection — DITERAPKAN: bounds khusus kota, landscape penuh, zoom pengaturan, subjek tidak keluar frame (teruji gerak 5240→5408).
7. Alpha cutout — DITERAPKAN: pohon kota daun bergerigi transparan, tepi bersih di screenshot.
8. Sprite animation — DITERAPKAN: frame jalan 8 + kedip NPC kota, mobil lalu lintas bergerak dua lajur.
9. Light baking — FALLBACK: AO kontak dibakar di alas gedung/bus/mobil (soft shadow ellipse), gradasi fasad; lightmap 3D tidak ada.
10. Shadow mapping — FALLBACK: bayangan kontak lembut + glow lampu ADD malam; PCF shadow map tidak tersedia di Canvas 2D, WebGL tetap tanpa shadow pass demi FPS.
11. Planar reflections — TIDAK DIPAKAI di kota (tidak ada permukaan air/cermin besar; kolam taman kecil) — refleksi air desa tetap fallback lama. Alasan: biaya render target > manfaat.
12. Depth of field — TIDAK DIPAKAI gameplay (mengaburkan HUD/aksi); hanya vignette grade. Alasan: keterbacaan HP.

## 12 lanjutan
1. HDR sky — FALLBACK gradasi skyline + tint waktu; bukan HDR/ACES.
2. Water shader — TIDAK DIPAKAI di kota (kolam taman statis kecil); air desa fallback lama.
3. Planar reflection — sama tahap 11, tidak dipakai, alasan sama.
4. Textures — DITERAPKAN prosedural berlapis (aspal berbintik, trotoar bergaris, fasad berjendela).
5. Normal maps — FALLBACK highlight kaca; lihat tahap 3.
6. Soft shadows — DITERAPKAN fallback ellipse berlapis alpha.
7. Ambient occlusion — DITERAPKAN fallback AO alas gedung + gradasi bawah fasad.
8. Particles — daun desa + debu langkah tetap; kota memakai lalu lintas/lampu bergerak sebagai kehidupan (partikel kota khusus tidak ditambah demi FPS) — fallback dinyatakan.
9. Environment map — TIDAK DIPAKAI (material 2D bukan PBR); pantulan kaca digambar highlight.
10. Volumetric light — FALLBACK glow lampu jalan ADD berdenyut malam (screenshot malam).
11. Path tracing — TIDAK DIPAKAI real-time (aturan skill: referensi/baking saja, tidak diklaim).
12. Color grade — DITERAPKAN: overlay grade global + tint malam kota konsisten desa, HUD tidak terdistorsi.

## Bug ketemu saat audit & diperbaiki
- NPC terminal desa menghalangi panel bus → hotspot Terminal diprioritaskan.
- NPC kota menghalangi panel mal/kantor → hotspot gedung diprioritaskan, NPC tetap bisa diajak bicara di luar radius gedung.
- Spawn bus kota tertutup papan warteg → titik turun digeser.
- Save posisi kota: parseSave membatasi koordinat kota hanya bila usaha.kota=1, save desa lama tidak berubah.
- sky.ts bersih dari MULTIPLY (grep 0 hasil).

Belum teruji: HP fisik Sulthan (instal-timpa, FPS kota, sentuh analog di kota).
