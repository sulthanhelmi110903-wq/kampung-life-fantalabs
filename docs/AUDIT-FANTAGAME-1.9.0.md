# Audit SKIL FANTAGAME 12+12: Kampung Life 1.9.0 (Paket D, Upgrade 3)

Bukti: `docs/bukti-1.9.0/`. Build Vite + Phaser 3.90 asli, Chromium headless 844x390. **Bukan HP fisik.**
Status: **Ada** = teknik sesuai skill. **Fallback** = tiruan lebih ringan. **Tidak** = tidak dipakai.

## Paket D
| Butir | Yang dikerjakan | Bukti |
|---|---|---|
| Parallax segala arah | Rimbun daun depan (rasio gerak 1,27-1,30 terhadap tanah di 4 arah), burung, berkas pagi, bukit ikut bergeser tegak maks. 18 px | p_*_0/1, h_0/1 |
| Shadow lembut | Elips gradasi untuk pemain, warga, hewan, pohon, rumah; arah dan panjang ikut jam; pudar saat mendung/hujan/malam | 01, 02, 12 |
| Refleksi sungai/sawah | Buluh tepi sungai + cerminnya; cermin pohon/bambu dekat air; awan-bukit semu di petak sawah; kilau air | 02, 03, 05 |
| Volumetric pagi | Berkas 05.20-09.50, cuaca cerah; menipis di atas pemain | 01, 05 |
| Dekorasi padat | Bunga, batu, daun gugur, jamur, semanggi dipanggang ke tanah (tanpa biaya per frame) | 01, 02 |

## 12 tahap
| No | Tahap | Status | Keterangan | Bukti |
|---|---|---|---|---|
|1|Skeleton animation|Fallback|IK dua tulang 2D dipanggang ke frame; tanpa skinning/blendshape; foot sliding belum dinilai|12, 10_debug|
|2|Texture mapping|Fallback|Tekstur prosedural; tanpa UV, UV checker tidak berlaku|01|
|3|Normal mapping|Tidak|Hanya highlight/bayang panggang|12|
|4|Sky dome|Fallback|Gradasi 2D per waktu, hanya di tepi utara|h_0, 04|
|5|Parallax|Ada (2D)|Lihat Paket D|p_*, h_*|
|6|Camera projection|Ada (2D)|Zoom ikut tinggi layar, depth per y. FOV tidak berlaku|08|
|7|Alpha cutout|Ada|Daun, buluh, semak beralpha|03|
|8|Sprite animation|Ada|Frame jalan/kerja/kedip; gerak dinilai tidak lewat gambar diam|12|
|9|Light baking|Ada|Bayangan/AO dipanggang ke tanah|01|
|10|Shadow mapping|Fallback|Sprite bayangan lembut, bukan shadow map; tidak mengikuti bentuk|01, 12|
|11|Planar reflections|Fallback|Sprite cermin, bukan render target; tidak dipotong tepat di tepi air|03, 05|
|12|Depth of field|Fallback|Bukit jauh diburamkan sekali saat muat|h_0|

## 12 teknik lanjutan
| No | Teknik | Status | Keterangan | Bukti |
|---|---|---|---|---|
|L1|HDR sky|Tidak|Tanpa HDR/tone mapping|-|
|L2|Water shader|Fallback|Riak dua lapis + kilau; tanpa fresnel/depth fade|05|
|L3|Planar reflection|Fallback|Sama dengan tahap 11|05|
|L4|Textures|Ada (prosedural)|Dekorasi tanah lebih padat|02|
|L5|Normal maps|Tidak|Butuh shader per piksel|-|
|L6|Soft shadows|Fallback|Gradasi radial, bukan PCF|12|
|L7|Ambient occlusion|Ada (panggang)|Kontak di dasar bangunan/pohon|08|
|L8|Particles|Ada|Daun, debu, kunang, kupu, hujan|06, 09|
|L9|Environment map|Fallback|Tint pantulan ikut waktu|02, 03|
|L10|Volumetric light|Fallback|Tekstur berkas, tidak terhalang objek|01, 05|
|L11|Path tracing|Tidak|Tidak ada render referensi|-|
|L12|Color grade|Ada|Lapisan warna + vignette, tanpa MULTIPLY|01, 03, 06|

Rekap 24: Ada 9, Fallback 11, Tidak 4. (L3 menguatkan tahap 11, bukan efek terpisah.)

## Uji fungsi
| Uji | Hasil |
|---|---|
|tsc + vite build|Lolos|
|Analog, sentuh di 2 titik kiri|Pemain bergerak diagonal sesuai arah|
|Save lama tanpa sebagian field|uang, tas, relasi utuh; `teh` pindah ke tas (migrasi lama)|
|Layar portrait|Overlay putar muncul|
|Masuk/keluar rumah, hujan, WebGL, offline muat ulang|Tanpa error konsol|
|MULTIPLY|Tidak ada di src|

## FPS (rata 8 sampel, Chromium tanpa GPU)
| Adegan | 1.8.1 | 1.9.0 |
|---|---|---|
|Canvas (bawaan) permukiman pagi|43,8|41,8|
|Canvas sawah siang|41,9|41,6|
|Canvas sungai sore|42,0|42,1|
|Canvas kolam pagi|42,5|42,9|
|WebGL sawah siang|41,9|50,6 (sebabnya belum diselidiki)|
|WebGL kolam pagi|35,4|**26,9 (turun 24%)**|

## Catatan jujur
- HP fisik, suara, dan kelancaran gerak belum diuji. Angka FPS hanya perbandingan.
- WebGL kolam pagi turun, terutama dari lapisan tembus pandang besar (berkas, daun). Mesin bawaan Canvas hampir sama.
- Pelindung FPS (di bawah 27 selama 5 detik: daun, burung, berkas mati) belum diuji.
- Daun depan melayang tanpa batang; di atas sawah kadang tampak seperti pantulan gelap.
- Awan di petak sawah dilukis, bukan pantulan dunia; dari dekat bisa tampak seperti bercak.
- Grafis Hemat: tanpa parallax depan, bayangan dinamis, pantulan baru, berkas. Dekorasi tetap ada.
- Skill layered-cinematic-realism tidak tersedia di repo/sesi ini; tidak diaudit.
- Tani, pancing, quest, ternak, kendaraan tidak dimainkan ulang (kodenya tidak diubah).
- `?debug=1` kini juga membuka `window.kl` untuk uji.
