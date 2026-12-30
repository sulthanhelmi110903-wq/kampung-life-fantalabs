# Kampung Life, Phase 1 (FANTA)
## Jalankan
Butuh Node.js 18+.

    npm install
    npm run dev      # buka alamat yang tampil (bisa dari HP satu Wi-Fi)
    npm run build    # hasil di dist/
Vercel: preset Vite, output `dist`.

## Kontrol
WASD/panah gerak, Shift lari, E/Spasi aksi. HP: joystick, Lari, Aksi.

## Ada di Phase 1
Menu (Baru/Lanjutkan/Pengaturan), nama dan warna pakaian, peta permukiman, jalan, sawah, sungai+jembatan, pasar/warung, kebun; jalan 4 arah dan lari; tabrakan; stamina; jam dan siang-malam sederhana; lampu, daun, riak; suara langkah dan burung; simpan otomatis.

## Revisi referensi visual
Logo kayu, masjid, balai desa, bengkel, Warung Bu Sri, lapangan, bus biru dan kendaraan parkir, sungai melengkung, 6 NPC, hewan, HUD HP/Stamina/Lapar/Haus, minimap, Tas, dialog, belanja, misi Panen Padi, cuaca.

## Selisih dari referensi
- Gambar referensi tidak diterima; hanya mengikuti deskripsi teks.
- Seni vektor dari kode: detail, tekstur, dan pencahayaan jauh di bawah lukisan HD.
- Kendaraan dan hewan hanya dekor bergerak sederhana (belum bisa dinaiki/dirawat).
- Tools (cangkul, pancing, dll.) belum ada. Sekolah, pemancingan, terminal, hutan/bukit belum ada.

## Catatan jujur
- Belum pernah `npm install`, build, atau dimainkan di lingkungan pembuatan (tanpa internet). Uji dulu.
- Belum ada lockfile.
- Seni prosedural; 60 FPS belum diukur, terutama di HP kelas bawah.

## Revisi visual + landscape
Tekstur lukis rumput/jalan/sawah/sungai, rumah genteng berteras, warung berawning, tenda pasar, pohon berlapis, karakter lebih besar berwajah, grading per waktu, kabut pagi, debu langkah, HUD gaya referensi, mode landscape wajib. Format save tidak berubah.

Selisih: tetap vektor/prosedural, bukan lukisan ilustrator; gambar referensi tidak diterima; animasi 4 frame; hewan tanpa animasi kaki; tidak ada culling khusus; performa Android belum diukur. iOS Safari tidak mendukung kunci orientasi (hanya layar "Putar HP").

## Tambahan detail
Gapura Desa Sukamaju, alat tani, keranjang dan karung (dekor), jemuran, pot bunga, pohon pisang, tumpukan kayu dan ban, bendera, pondasi batu rumah, riak air bergerak.
Berkas berubah dari ZIP visual sebelumnya: src/details.ts (baru), src/world.ts, src/art.ts, README.md. game.ts tidak diubah.
Gambar referensi dan source terbaru di GitHub tidak berhasil dibuka saat pembuatan.

## Revisi kepadatan dan kehangatan
Jalan melengkung dan lebih lebar, rumput hangat dengan bunga/semak/batu/daun lebar, rumah dan pohon lebih besar, warung beretalase dengan awning hijau-putih, detail NPC, ikon HUD dan tombol, bingkai minimap, logo berdaun.
Menggabungkan: salin art.ts, ground.ts, world.ts, ui.ts, style.css. Di game.ts hanya ubah angka kamera: height/440,.7,1.8 menjadi height/400,.75,1.9 (jangan timpa game.ts, ada perbaikan overlay tim).
Selisih: tetap vektor, bukan lukisan; jalur jalan hanya bergelombang, bukan tata ulang peta; sawah/sungai tidak terlihat dari titik awal; bukit hanya di tepi utara; tabrakan bangunan tetap seukuran lama sehingga tepi rumah bisa dilewati; belum dibuild/dilihat.

## Phase 2
Dunia 3400x3300: 14 area berpapan nama, 34 NPC berjadwal dengan ucapan khas dan keakraban, grading waktu, ikon matahari/bulan, jendela/lampu malam, kabut, suara hujan, NPC berteduh, hewan lebih besar, ground per tile dan culling, spawn aman untuk save lama.
game.ts berubah banyak; grading pindah ke src/sky.ts. Bandingkan dengan perbaikan overlay tim sebelum menimpa.

## Belum / keterbatasan
- NPC tidak bertabrakan; bisa menembus bangunan/pohon di ujung rute. Rute hanya mengikuti titik jalan.
- NPC di rumah menghilang (belum ada interior). Saat hujan sebagian besar pulang; Bu Sri tetap.
- Pak Darto pulang setelah 18.30.
- Kendaraan belum didetailkan ulang dan belum bisa dinaiki; memancing belum ada.
- Sekolah dan terminal memakai bentuk rumah besar.
- Belum dibuild/dimainkan; FPS dan memori (kanvas sementara 3400x3300 saat memuat) belum diukur.

## Phase 4
Papan kerja (Balai Desa, 7 pekerjaan, sekali per hari), tanda tujuan merah di minimap, batas waktu jam game.
Jurnal: 4 quest utama, 5 side quest, quest harian, 4 achievement. Relasi: Kenal, Akrab (30), Sahabat (70).
Ternak: maksimal 8; beri pakan hari ini, produk bisa diambil esok. Save lama otomatis dilengkapi.

## Belum / terbatas (jujur)
- Belum diuji main di browser atau HP; hanya lolos tsc dan vite build. FPS belum diukur, tanpa optimasi baru.
- Pekerjaan berupa datangi titik dan tekan Aksi, belum ada minigame atau animasi kerja.
- Side quest hanya 5 NPC, quest harian hanya setor barang.
- Hewan bergerak sederhana (goyang di tempat), suara sintetis, tanpa penyakit/berkembang biak.
- UI memakai gaya kayu Phase 3, belum dirombak. Posisi kandang dan tombol baru perlu dicek di layar HP.

## Phase 5
Kendaraan (Dealer di Terminal, naik/turun dengan Aksi, klakson, bensin diisi lewat Milik > Garasi saat diparkir dekat Bengkel).
Properti, bangunan, dan warung sendiri lewat tombol Milik. Tanah ada di selatan Perkebunan, timur sungai. Save lama dilengkapi otomatis.

## Belum / terbatas (jujur)
- Belum diuji main di browser atau HP; hanya lolos tsc dan vite build. FPS belum diukur (hanya minimap diperjarang).
- Kendaraan hanya tampak samping (tidak ada tampak depan/belakang), pemain tidak berpose duduk, kendaraan parkir tidak padat.
- Teras, dapur, kamar, kandang, saung berupa bentuk sederhana. Teras hanya visual.
- Kandang bangunan hanya menambah kapasitas; hewan tetap tampil di Peternakan.
- Posisi bangunan tetap (tidak bisa diatur bebas). Pagar hanya visual.
- Pembeli warung tidak berjalan ke warung; penjualan otomatis dengan notifikasi.
- Membeli atau membangun memuat ulang adegan (cuaca kembali cerah).
- Harga belum diseimbangkan lewat uji main.

## Phase 6
Audio prosedural (musik pelog, angin, sungai, burung, hujan, efek) dengan 4 volume dan bisu. Tombol Menu kini membuka Jeda: pengaturan, simpan/muat satu slot, menu utama.
Animasi alat, cipratan, riak sungai, pohon bergoyang, bendera, jemuran, transisi hari, naik level, umbul-umbul setelah quest utama tamat. Mode grafis Hemat.
Harga: rumah 1,2jt / 2,5jt / 5jt, warung 1,2jt, mobil 4jt; sepeda tetap 150rb. Stamina pulih lebih lambat.

## Cara uji FPS
1. `npm install && npm run dev`, buka alamat jaringan dari HP (satu Wi-Fi).
2. Menu > Pengaturan > Penghitung FPS: Nyala. Angka tampil di tengah atas, dibatasi 60.
3. Catat 30 detik di Permukiman, Sungai, Hutan, dan saat hujan. Target rata-rata 50 ke atas.
4. Ulangi dengan Grafis: Hemat dan Partikel: Mati. Bandingkan.
5. Lima kali Menu utama lalu Lanjutkan; FPS tidak boleh terus turun (indikasi bocor).
Laptop: Chrome DevTools > Performance, CPU 4x slowdown.

## Belum / terbatas (jujur)
- Belum diuji main di browser atau HP; hanya lolos tsc dan vite build. FPS belum diukur.
- Belum didengar: keseimbangan volume perlu dicek telinga.
- Efek alat dipicu teks notifikasi; pose tubuh pemain tidak berubah. Animasi hewan makan dan naik kendaraan belum ada.
- Tidak ada suara ayam/sapi ambien otomatis (hanya saat di panel ternak) dan tidak ada tekstur atlas.
- Festival hanya hiasan umbul-umbul.
- Ekonomi belum diseimbangkan lewat uji main panjang.

## Versi 1.0.0 (FANTA)
Cara main: joystick atau WASD bergerak, Lari atau Shift berlari, Aksi atau E berinteraksi. HP wajib landscape.
Alur: tani dan kerja di Balai Desa untuk modal, beli sepeda di Terminal, beli tanah lalu rumah dan warung lewat tombol Milik.
Fitur: 14 area, 34 warga berjadwal, tani, pancing, toko, koperasi, pekerjaan, quest, achievement, relasi, ternak, kendaraan, properti, bangunan, warung, siang-malam, cuaca, audio prosedural, jeda dan slot simpan, PWA.
Mode Hemat aktif otomatis pada perangkat dengan memori 3 GB ke bawah atau 4 inti ke bawah.
Hasil uji dan batas: lihat LAPORAN-UJI.md (lebih baru daripada catatan per phase di atas).
