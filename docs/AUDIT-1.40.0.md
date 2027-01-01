# Audit 1.40.0 — Perbaikan Lag FPS

Laporan Sulthan 1 Jan 2027 20.34 WIB: "lag fps, perbaikan seperti biasanya".
Profil headless 844x390, CPU throttle 6x, save kaya (hari 40, semua usaha
dibangun, Toko Serba Ada Lv2 + karyawan, 11 usaha ruko Lv2, asisten),
grafis Tinggi, eco awal mati.

## Penyebab terukur (1.39.0)

- Objek visible 212–228 di semua lokasi; perintah Graphics yang diputar
  ulang tiap frame 45.973 angka commandBuffer di mana pun pemain berada.
- Culling melewatkan semua objek depth >= 4000, padahal depth dunia = y
  (sampai 7500 di perumahan/ruko selatan) dan lampu glow depth 5001:
  60 glow ADD + 24 tiang listrik + bangunan/label selatan selalu digambar.
- Satu Graphics jalur jalan untuk 11 lot usaha + Toko Serba Ada, satu untuk
  las/salon/laundry, satu kabel listrik se-grid: bounds raksasa, tidak
  pernah ter-cull.
- fillEllipse Graphics = poligon 32 titik; ratusan elips tanah/jalan
  diputar ulang tiap frame (lineTo+fill ~13% sampel CPU).
- Aktor usaha/asisten/anak NPC `nocull` + label selalu visible dan
  setTexture/setText walau jauh dari pemain.
- String HUD dibangun tiap frame; minimap menskala seluruh tekstur tanah
  950x1875 tiap 0,4 detik; goyang tanaman dihitung tiap frame.
- Error frame berulang setelah restart scene: tick aktor/asisten menyentuh
  objek scene lama yang sudah hancur (setText/setTexture).

## Perbaikan

- Culling mencakup depth dunia berapa pun (parallax scrollFactor != 1 dan
  overlay langit yang mengikuti kamera tetap aman); tipe Arc ikut di-cull;
  bounds objek bergerak dihitung murah dari ukuran tampil, termasuk Text.
- Jalur jalan dipecah per lot/bangunan/segmen 320px; kabel listrik per
  segmen 600px; tanah lahan per kuadran + jalan per ruas + patok sendiri.
- Semua fillEllipse/strokeEllipse Graphics smoothness 10 (8 untuk tekstur
  tanah lahan, jumlah 160 -> 96 lebih besar); patok pagar rect biasa.
- Aktor usaha, asisten, anak NPC, tamu pemancingan, tanaman sawah, bendera
  festival, banjir/busa: tidak lagi nocull; aktor/asisten jauh tidak
  digambar, tidak setTexture, label diterapkan saat terlihat.
- HUD hanya dibangun ulang bila nilai berubah; minimap memotong sumber
  tanah sesuai area pandang; goyang tanaman 15 Hz.
- Mode hemat otomatis lebih cepat: 30 frame rata-rata > 22 ms (dari
  45 frame > 24 ms).
- Guard objek scene lama di tick aktor usaha, asisten, anak NPC.
- Informasi diperbarui (mode hemat otomatis). Save kompatibel, tidak ada
  perubahan gameplay/ekonomi/bangunan/jalan. Sky overlay tetap tanpa
  MULTIPLY (grep bersih).

## Hasil profil sesudah (kondisi sama)

| Lokasi | FPS sebelum | FPS sesudah | Visible sebelum -> sesudah | gfxCmd sebelum -> sesudah |
|---|---|---|---|---|
| Toko Serba Ada | 27 | 40 | 228 -> 83 | 45.973 -> 5.453 |
| Ruko Depot Air | 55 | 60 | 220 -> 43 | 45.973 -> 820 |
| Pemancingan | 56 | 53 | 220 -> 91 | 46.381 -> 607 |
| Desa | 54 | 58 | 220 -> 69 | 45.973 -> 199 |
| Balai malam | 54 | 52 | 212 -> 75 | 45.973 -> 199 |
| Desa hujan | 47 | 45 | 221 -> 65 | 45.973 -> 192 |

Angka FPS headless berfluktuasi antar-run (pemancingan/balai/hujan dalam
rentang noise); beban gambar per frame turun 8–200x dan frame panjang
>50 ms di Toko Serba Ada 11 -> 2 per 5 detik. Error frame: 5 berulang ->
0. CPU profile: fill 6,5% -> 0,5%, lineTo 6,3% -> 0,3%, drawImage
7,7% -> 5,7%, sortByDepth 5,5% -> 5,7% (sisa terbesar setelah program/idle).

## Skil fantagame + layered realism

Diterapkan: texture mapping/tekstur berlapis tetap (tidak dikurangi),
shadow/AO panggang tetap, culling per objek (fallback LOD), partikel/
atmosfer tetap dengan eco-auto lebih cepat, color grade langit tetap tanpa
MULTIPLY. Tidak dipakai/fallback: path tracing (referensi saja), normal
map/planar reflection/DOF real-time (tidak ada di Canvas 2D; fallback
tekstur panggang + cermin air yang sudah ada), HDR sky (fallback gradien
langit). Elips Graphics 10 titik adalah satu-satunya penurunan detail
mikro; bentuk jalan/tanah tetap sama di screenshot.

## Verifikasi

- `npm run build` lolos; grep MULTIPLY bersih.
- Uji landscape 844x390 + portrait: `{"errors":[]}`.
- Screenshot emulasi HP: uji-1.40.0-toko/ruko/desa.png (papan Depot Air,
  pengelola, tiang+kabel, NPC, bus tampil; titik skeleton hanya mode debug
  harness).
- Belum terkonfirmasi HP fisik Sulthan: FPS nyata, instal-timpa, save lama
  utuh. Web: tutup tab lama lalu buka lagi, jangan hapus data situs.
