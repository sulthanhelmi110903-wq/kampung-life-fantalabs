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
