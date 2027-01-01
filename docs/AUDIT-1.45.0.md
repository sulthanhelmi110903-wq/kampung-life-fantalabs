# Audit 1.45.0 — bug map gelap kosong + tombol Tas/Hidup/Harian

## Laporan Sulthan (2 Jan 2027)
- Screenshot HP: awal normal, kadang map gelap kosong sebagian (strip kiri
  tampil, sisanya gelap polos; pemain/kucing/kunang-kunang tetap terlihat).
- Tombol Tas, Hidup, Harian tidak sejajar dan tidak sama ukuran.

## Penyebab & perbaikan map
- Tanah desa digambar 120 ubin kanvas 512px yang disembunyikan/ditampilkan
  culling anti-lag berdasarkan `camera.worldView`. worldView baru diperbarui
  saat render, jadi bisa tertinggal dari kamera asli (teleport, resize, putar
  layar); selain itu kanvas ubin besar bisa dibuang browser HP saat memori
  ketat. Keduanya membuat ubin di layar hilang dan latar gelap tampil.
- Perbaikan berlapis:
  1. Tanah cadangan: tekstur `ground` (950x1875, sudah ada untuk minimap)
     digambar skala 4x menutupi seluruh desa di depth -11, `nocull`, selalu
     tampil di bawah ubin. Bila ubin hilang, map tetap tampil (sedikit buram),
     tidak pernah gelap kosong.
  2. Culling menghitung area dari scroll+zoom kamera kini digabung worldView,
     margin diperbesar 320px, dan berhenti bila ukuran area tidak valid.
  3. Overlay langit (grade/night/cloud) dan langit horizon diberi `nocull`
     karena mengikuti kamera/diatur tick sendiri.
- Simulasi uji: semua 120 ubin tanah disembunyikan paksa, tanah cadangan
  tetap menutupi layar penuh (screenshot uji-1.45.0-tanah-cadangan.png versi
  debug; gameplay bersih uji-1.45.0-gameplay.png).

## Perbaikan tombol
- Penyebab: CSS lama `#rgrid #hidup,#rgrid #evb{transform:translateX(-16px)}`
  menggeser Hidup/Harian ke kiri, Tas tidak, jadi tidak sejajar.
- Geseran dihapus; semua tombol grid kanan `box-sizing:border-box`,
  lebar 100% kolom, `transform:none`; Aksi/Lari/Klakson lebar penuh grid.
- Terukur headless 844x390: Hidup x707 y90 62x42, Harian x707 y137 62x42,
  Tas x707 y231 62x42 — sejajar kiri, ukuran sama persis. Menu/Desa/Tugas
  Area kolom kanan x774 62x42; Aksi/Lari 129x44.

## Verifikasi
- `npm run build` lolos (tsc + vite), tanpa MULTIPLY di sky.ts.
- Uji landscape standar `{"errors":[]}`; uji khusus tombol+tanah cadangan
  `{"errors":[]}`.
- Informasi halaman utama ditambah entri "Map dan tombol kanan".

Belum terkonfirmasi HP fisik Sulthan: instal-timpa 1.45.0, map tidak gelap
lagi saat main lama, tombol di HP, FPS.
