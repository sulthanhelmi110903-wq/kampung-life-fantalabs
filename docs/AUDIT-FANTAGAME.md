# Audit SKIL FANTAGAME: Kampung Life 1.1.0

Bukti di `docs/bukti/`. **Semua gambar berasal dari harness uji dengan tiruan Phaser di Chromium, bukan Phaser asli dan bukan HP.** Gambar diam tidak membuktikan kelancaran gerak.

Status: Diterapkan / Fallback (teknik lebih ringan, bukan yang disebut skill) / Tidak dipakai.

## 12 tahap
| No | Tahap | Status | Yang dikerjakan atau alasan | Bukti |
|---|---|---|---|---|
| 1 | Skeleton animation | Diterapkan (2D) | Two-bone IK kaki dan tangan, arah tekuk tetap; kedip dan mulut kerja sebagai frame (pengganti blendshape). Linear blend skinning tidak dipakai: tidak ada mesh. Frame dipanggang, bukan rig runtime. IK kaki tidak mengikuti medan; foot sliding belum dinilai | 13, 14 |
| 2 | Texture mapping | Fallback | Tekstur prosedural berlapis. UV checker tidak dipakai: tidak ada UV | 01, 07 |
| 3 | Normal mapping | Fallback | Highlight kiri atas, bayang kanan bawah, dan rim dipanggang. Tidak ada normal map atau GGX; arah cahaya tetap | 13 |
| 4 | Sky dome | Fallback | Gradasi 4 waktu, matahari/bulan, bintang, awan. Latar 2D, hanya terlihat dekat tepi utara | 02, 03 |
| 5 | Parallax | Diterapkan | 3 lapis bukit/pohon dengan kecepatan gulir 0,3 / 0,6 / 0,85 | 02 (gerak perlu dicek langsung) |
| 6 | Camera projection | Diterapkan (2D) | Zoom menyesuaikan tinggi layar, depth sorting per sumbu y, kamera menengadah di utara, batas kamera per ruangan. FOV tidak berlaku | 02, 07 |
| 7 | Alpha cutout | Diterapkan | Bentuk daun, pagar, semak digambar beralpha pada kanvas | 01, 13 |
| 8 | Sprite animation | Diterapkan | Pemain 8 frame jalan, 2 kerja, 1 kedip; NPC 4 jalan; hewan 4 jalan + 1 makan; riak. Tanpa atlas | 13 |
| 9 | Light baking | Diterapkan | Bayangan dan AO dipanggang ke tanah; cahaya kunci/isi/rim ke sprite. Arah bayangan tidak berubah menurut jam | 01, 05 |
| 10 | Shadow mapping | Fallback | Poligon dan elips berlapis (tiruan tepi PCF), bukan shadow map. Objek bergerak hanya bayangan kontak | 01, 13 |
| 11 | Planar reflections | Fallback | Sprite cermin untuk karakter di dekat air; pantulan buluh dipanggang di kolam. Bangunan dan pohon lain tidak dipantulkan. Mati di Hemat | 04, 05 |
| 12 | Depth of field | Fallback | Bukit jauh diburamkan sekali saat muat. Gameplay dan HUD tidak diburamkan. Browser tanpa `ctx.filter` (sebagian iOS) menampilkan tajam | 02 |

## 12 teknik lanjutan
| No | Teknik | Status | Yang dikerjakan atau alasan | Bukti |
|---|---|---|---|---|
| L1 | HDR sky | Tidak dipakai | Renderer Canvas 2D tidak punya HDR/tone mapping; hanya gradasi | 02 |
| L2 | Water shader | Fallback | Dua lapis riak berlawanan arah. Tanpa shader, fresnel, atau depth fade | 05 |
| L3 | Planar reflection | Fallback | Sama dengan tahap 11, tidak dihitung dobel | 04, 05 |
| L4 | Textures | Diterapkan (standar tahap 2) | Kerapatan 1,5x di mode Penuh, detail rumput/jalan/air ditambah | 01 |
| L5 | Normal maps | Tidak dipakai | Butuh shader per piksel; lihat tahap 3 | - |
| L6 | Soft shadows | Fallback | Bayangan berlapis alpha rendah | 01 |
| L7 | Ambient occlusion | Diterapkan (panggang) | Kontak gelap di dasar bangunan/pohon dan sudut ruangan. Tanpa SSAO | 07, 09 |
| L8 | Particles | Diterapkan | Daun, debu langkah, debu cahaya, kupu-kupu, kunang-kunang, hujan | 01, 03 |
| L9 | Environment map | Fallback | Warna riak mengikuti waktu. Tidak ada pantulan lingkungan di kaca | 04, 05 |
| L10 | Volumetric light | Fallback | Berkas transparan dekat pohon pagi/sore dan dari jendela ruangan; tidak terhalang objek | 02, 07 |
| L11 | Path tracing | Tidak dipakai | Tidak ada di game, tidak ada render referensi yang dibuat | - |
| L12 | Color grade | Diterapkan | Lapisan warna beralpha per waktu + vignette. Tanpa MULTIPLY. HUD tidak ikut diwarnai | 01, 02, 03 |
