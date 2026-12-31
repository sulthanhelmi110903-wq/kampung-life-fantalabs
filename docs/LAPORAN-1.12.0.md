# 1.12.0 - Upgrade 5 Bagian 2

Tombol "Jelajah": Kendaraan, Acara desa, Sumur tua, Atur rumah (hanya di dalam rumahmu).

- Ide 6: boncengan pasangan/anak (7 hari+). Motor/mobil aus saat jalan; aus 100% atau bensin 0 = mogok (jalan 70). Servis dekat Bengkel.
- Ide 7: hari 17 balap karung & makan kerupuk; hari 25 bianglala & lempar gelang; hari 10 lomba panen. Hadiah sekali sehari.
- Ide 8: 4 sobekan peta (warung, kolam, sawah, balai), lalu gali di sumur tua (timur). Harta sekali.
- Ide 9: pindah kasur/meja/lemari, tanaman hias (maks 6), akuarium untuk arwana/sidat/gurame (maks 4).

## Suara
Kenney Interface Sounds 1.0, CC0. https://github.com/Calinou/kenney-interface-sounds (lihat public/sfx-LICENSE.txt).

## Diuji (Chromium desktop 844x390, ?debug=1 sehingga kotak tabrakan terlihat di screenshot)
tsc + vite build lolos. Save tanpa data baru termuat. Ambil 1 sobekan, menang balap karung, beli akuarium, isi arwana. Tanpa error konsol.

## Belum diuji
HP asli, FPS, boncengan, mogok, servis, bianglala, lempar gelang, kerupuk, lomba panen, gali harta, pindah perabot lama, mode pesawat.

## Keterbatasan
- Suara hanya efek antarmuka; bukan suara mesin, keramaian, atau air asli.
- Penumpang memakai sprite diam, tidak duduk. Mobil tidak menampilkan penumpang.
- Lempar gelang dan kerupuk memakai mekanik waktu yang sama. Bianglala hanya animasi panel.
- Kursi, tikar, dapur tidak bisa dipindah. Barang bisa ditumpuk. Barang baru tidak bisa dihapus.
- Karakter berdiri menutupi sebagian barang yang baru ditaruh.
