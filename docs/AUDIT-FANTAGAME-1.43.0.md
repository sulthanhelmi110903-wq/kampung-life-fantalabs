# Audit Skil Fantagame 1.43.0 — 12+12+15

Game Phaser Canvas 2D landscape HP. Diterapkan relevan, fallback jujur demi FPS, path tracing referensi saja bukan real-time.

## 12 tahap
1 Skeleton: rig prosedural IK dua tulang kaki/tangan + kedip blendshape 2D. 2 Texture: tekstur prosedural berlapis dibakar, UV checker tidak relevan Canvas. 3 Normal: fallback facet/gradasi/rim, bukan normal map PBR. 4 Sky: gradasi siang-senja-malam+bintang/bulan. 5 Parallax: layer gunung/pohon kecepatan beda. 6 Camera: landscape, follow, culling. 7 Alpha cutout: siluet daun/pagar prosedural tepi bersih. 8 Sprite: 8 frame jalan, kedip, 2 frame kerja, pivot sama. 9 Light baking: tanah/tekstur statis dibakar + AO kontak. 10 Shadow: bayangan kontak lembut fallback PCF. 11 Planar reflection: fallback pantulan air gradasi/riak, bukan render target. 12 DOF: tidak dipakai gameplay demi keterbacaan/FPS.

## 12 lanjutan
HDR sky fallback gradasi+grade; water shader fallback riak Canvas; planar fallback; textures berlapis; normal fallback facet; soft shadow kontak; AO baked; particles hujan/daun/debu/kunang dibatasi+eco; environment fallback palet ambient; volumetric fallback berkas lampu/kabut; path tracing tidak real-time; color grade siang/malam.

## 15 gerakan
Diterapkan: gait urutan swing/stance, foot locking stance linear di tanah, counter rotation bahu vs pinggul, overlapping tas/kepala lag, additive lean arah jalan/kerja, stride warping kecepatan frame pemain lari/NPC hujan, anticipation frame kerja tarik, kinetic chain kerja pinggul-badan-tangan, hand IK target kerja, inertialization bob dua kali per siklus + transisi frame penuh NPC.
Tidak/fallback: hang time & landing recovery tidak ada lompat; motion warping target duduk/pintu memakai posisi tetap; surface normal jalan datar; active ragdoll fallback digotong warga saat pingsan, bukan fisika penuh.
NPC kini 8 frame penuh (sebelumnya 4), tekstur dibagi per warna+gaya rambut agar memori/FPS aman.
