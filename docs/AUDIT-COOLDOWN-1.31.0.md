# Audit cooldown 1.31.0

Keluhan Sulthan (1 Jan 2027): beberapa fitur tidak ada cooldown, ambil madu
bisa terus-menerus tanpa henti; nambang permata juga harus cooldown.

Sistem: `src/cooldown.ts` — waktu siap lagi (menit absolut) disimpan di
`s.node['cd_<id>']`, record yang sama dengan node sumber daya, jadi save lama
terbaca tanpa migrasi. Tombol menampilkan sisa cooldown, klik saat cooldown
menjelaskan sisa waktu dan tidak memberi hasil.

## Yang diberi cooldown/regenerasi

| Aksi | Cooldown | Alasan |
|---|---|---|
| Cari madu hutan | 1 hari | sarang lebah pulih |
| Sewa alat tambang (permata pasti, Rp20rb -> jual Rp150rb) | 1 hari, sekalian mengunci menggali | biang spam uang |
| Menggali tambang | 3 jam; bila dapat permata 1 hari, permata tidak dobel sekop | galian bergantian |
| Petik teh | 4 jam | pucuk tumbuh lagi |
| Cari kerang | 4 jam | kerang terkumpul lagi |
| Mancing laut/dermaga danau/danau kota (hasil pasti) | 2 jam | gerombolan ikan |
| Berenang, piknik, perahu wisata/danau/kota, bioskop, arcade | 6 jam | pemulihan/XP berbayar tidak spam |
| Mendaki, baca perpustakaan desa/kota, cek kesehatan | 12 jam | XP/pulih |
| Jogging, ibadah istirahat | 4 jam | stamina |
| Istirahat taman kota | 3 jam | stamina instan |
| Kursus desa/kota, sedekah, urus surat, lapor ronda, ngobrol tetangga | 1x/hari | XP |
| Cat/knalpot/stiker/modif sepeda | XP hanya pertama kali | XP berbayar berulang |
| Pinjaman bank desa/kota | hanya bila tidak ada pinjaman berjalan | utang/uang tanpa batas |

## Sudah ada cooldown sebelumnya (diaudit, tidak diubah)

Node batu/besi/emas/pisang/mangga (3 jam–1 hari), pekerjaan papan kerja dan
kerja kota/kantor (1x/hari), gaji harian desa2, misi/festival harian, lomba
festival (1x/hari), produksi pabrik (batch/hari), kolam (pakan 1x/hari, tumbuh
%), ternak (hasil per hari), toko/mal (stok harian), bunga bank dan klaim
pendapatan bisnis/homestay (1x/hari), hadiah/sapa NPC (1x/hari), pesanan kota
dan latihan peliharaan (1x/hari), mancing biasa (umpan + stamina + waktu
nyata), bertani (tumbuh), memasak (bahan), jual beli (stok/uang).

## Bukti uji (Chromium 844x390, klik nyata)

- Madu diklik 2x: dapat 1, tombol menampilkan "(cooldown 23 jam)".
- Sewa alat diklik 2x: permata 1. Menggali saat cooldown: barang tidak nambah.
- Pinjam bank desa diklik 2x: utang tetap Rp520.000 (sekali).
- Uji landscape `{"errors":[]}`.
