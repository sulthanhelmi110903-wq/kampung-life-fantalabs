# Audit Kampung Life 1.12.0 → 1.12.1

Uji: tsc + vite build (Phaser 3.90 asli), Chromium headless 844x390. Belum di-deploy. HP fisik belum diuji.

## Perbaikan
| Masalah | Perbaikan | Bukti uji |
|---|---|---|
| Dua sistem anak (Hidup dan Desa) | Satu sumber data (anak dari sistem yang punya menu interaksi); save lama digabung | Save lama: Budi tetap, anak kedua Bagus, tanpa error |
| Dua sistem peliharaan | Satu peliharaan; adopsi hanya lewat tombol Adopsi; latihan tetap di Hidup | Kucing dan skill 3 tetap |
| Riak air digambar ganda | Lapisan riak elips dibuang | Build lolos |
| Banjir kurang terlihat | Air cokelat pekat, buih tepi, arus, batang hanyut, label peringatan | 1-banjir-canvas.png (hujan dipaksa di build uji) |
| Jalur beku: menu Jeda tertimpa dialog, game tetap pause | Scene dilanjutkan otomatis; tombol sumur dicegah saat panel terbuka | Klik tombol sumur saat Jeda: menu tetap ada |
| Efek pasar malam lewat jalur audio terpisah | Disatukan ke WebAudio (ikut volume) | Tanpa error |
| Suara koin, misi selesai, klik tombol sintetis | Diganti sampel Kenney CC0 | Tanpa error; belum didengar |
| Dua tombol bernama "Acara" | "Harian" dan "Festival" | Screenshot |
| Menu depan "versi 1.10.0" (ditulis manual di menu.ts) | Menu dan Pengaturan membaca package.json | 5-versi-menu.png, 6-versi-pengaturan.png |

## Pasar malam
Freeze TIDAK berhasil direproduksi: hari 25 pukul 18.00, Canvas 60 FPS, WebGL 46 FPS (hari biasa 43-46). Bianglala dan lempar gelang dibuka tanpa error. Satu screenshot WebGL gelap saat beberapa game jalan bersamaan dan FPS turun ke 7,5; ulangan satu game normal. Jika di HP masih beku, catat: Canvas/WebGL, langkah terakhir, apakah tombol masih merespons.
Pasar malam hanya berisi bendera, kembang api (setelah quest utama 4), dan mini-game; belum ada lapak.

## Suara
Sampel file: Kenney Interface Sounds, CC0 (public/sfx-LICENSE.txt).
SISA: musik gamelan, sungai, angin, hujan, hewan, langkah, cangkul, air, panen, percikan masih dibuat oleh kode (bukan rekaman pihak ketiga, tetapi belum berlisensi CC0 tertulis). Syarat "semua CC0" terpenuhi hanya bila Anda menyatakannya CC0 atau minta diganti sampel.

## SKIL FANTAGAME 12 + 12
Penilaian dari kode dan screenshot; wireframe dan UV checker tidak diperiksa.
| Tahap | Status |
|---|---|
| 1 Skeleton | Sebagian: rig IK dan frame; tanpa blendshape |
| 2 Texture | Sebagian: tekstur canvas prosedural |
| 3 Normal map | Tidak ada |
| 4 Sky dome | Sebagian: gradasi, matahari, bintang, awan |
| 5 Parallax | Ada |
| 6 Kamera | Ada: ikut pemain, zoom, menengadah di utara |
| 7 Alpha cutout | Ada |
| 8 Sprite | Ada |
| 9 Light baking | Sebagian: dilukis di tekstur |
| 10 Shadow mapping | Tidak; bayangan kontak lunak |
| 11 Planar reflection | Semu: sprite cermin |
| 12 Depth of field | Tidak ada |
| L1 HDR sky | Tidak ada |
| L2 Water shader | Tidak; sprite riak |
| L3 Planar reflection | Semu (sama dengan 11) |
| L4 Textures | Sama dengan 2 |
| L5 Normal maps | Tidak ada |
| L6 Soft shadows | Sebagian |
| L7 Ambient occlusion | Sebagian, dilukis |
| L8 Particles | Ada |
| L9 Environment map | Tidak ada |
| L10 Volumetric light | Semu: berkas transparan |
| L11 Path tracing | Tidak dipakai (game web 2D) |
| L12 Color grade | Sebagian: warna per waktu |

## Yang dijaga
Kunci dan format save tidak diubah. Sky tanpa MULTIPLY (grep: 0). Kode landscape dan analog tidak diubah.

## Cakupan audit dan sisa
- Smoke test: 45 klik tombol menu dan pilihan tingkat pertama, hari 3, tanpa error. Itu bukan bukti tiap fitur bekerja benar.
- Belum diuji: boncengan, mogok, servis, kerupuk, balap, lomba panen, gali harta, atur rumah, sentuh/analog di HP, mode pesawat, suara terdengar.
- Pemain lama yang membeli dua peliharaan kini hanya melihat satu (yang dari tombol Adopsi); uang tidak dikembalikan.
- "Festival Desa" (hadiah quest utama) masih terpisah dari festival kalender.
- Lapisan warna hangat di sky.ts tidak pernah tampil (catatan 1.10.0), dibiarkan.
- docs/ berisi salinan ganda "browser-download-*.md", tidak dihapus.
