# Audit SKIL FANTAGAME + Layered Cinematic Realism — KAMPUNG LIFE 1.27.0

Keluhan Sulthan (screenshot 1 Jan 2027): bangunan berdempetan, karakter tembus
bangunan, tekstur flat tidak seperti hasil Claude awal; lalu: semua map/objek
tekstur berlapis, panel dialog NPC terlalu besar, tombol Harian + di atasnya
geser kiri, tampilan awal jelek, semua tombol harus benar-benar berfungsi.

## Perbaikan bangunan & tabrakan
- Klaster Puskesmas/Balai/Bank Desa/Bengkel Modif dijajarkan satu baris dengan
  celah 70–120px; Hajatan pindah ke lapangan; SD baru pindah jauh dari SD lama;
  tower sinyal dan cabang Terminal digeser menjauh; kota: Bank/RS/Sekolah/
  Kampus/Apartemen/Pasar/Minimarket/Bengkel dijarakkan, Dealer pindah baris
  selatan agar tidak berdempetan.
- Tabrakan semua bangunan: desa2 (Puskesmas, Balai, Bank, Modif, Masjid Besar,
  Homestay, Sekolah, Tambang, Ronda, Hajatan, Pantai, Camping) kini punya
  solid dari registri yang sama dengan gambarnya; rumah warga/warung/SD/
  Terminal/masjid lama/tenda pasar diperlebar selebar visual; usaha (cabang,
  tower, kos, pabrik, loket+saung+kopi+toilet pemancingan), lahan pemain
  (rumah bertingkat, dapur, kamar, warung, kandang ayam/sapi dengan gerbang
  tetap bisa masuk, sumur), kota (solid mengikuti ukuran tekstur tiap gedung,
  bus, panggung event).
- Probe tabrakan headless: pusat Puskesmas/Balai/Bank/Modif/Terminal/SD/rumah
  warga/Masjid Besar = terhalang; pintu Balai dan jalan = bebas. Kota: Mal/
  Kantor/Bank/Apartemen/Bengkel/Dealer = terhalang; jalan dan pintu Mal bebas.

## Tekstur berlapis semua map & objek
- Helper material baru: papan (serat+sambungan), bata (mortar), beton (panel+
  noda), kaca (kilau diagonal+kisi), tanah, aspal (butiran+retak), kain
  (garis), semua + AO dasar + cahaya atas + tepi terang kiri/gelap kanan.
- Genteng berlapis: baris scallop, sisi kiri terang/kanan gelap, bubungan,
  papan lisplang + bayangan AO. Jendela berlapis: kusen, kaca gradasi, kilau,
  gorden, kisi, ambang + kotak bunga.
- Gedung desa & kota digambar ulang: dinding material, dinding samping faset
  gelap + jendela samping, fondasi batu, teras papan, tiang sudut, pintu panel
  serat kayu, lampu teras menyala, tanaman dasar, papan nama berbingkai,
  kanopi garis (kota), atap slab aspal + AC + tandon (kota), trotoar sambungan.
- Lapisan global di tex(): hampir semua tekstur objek/map mendapat butiran
  material + cahaya kunci kiri-atas + AO kanan-bawah (source-atop, dibakar
  saat tekstur dibuat, nol biaya per frame). Tanah desa: 9.000 butiran +
  petak kering/rumput + bayangan awan; area baru 4.000 butiran; kota: 16.000
  butiran aspal/trotoar/rumput + 130 retakan + genangan + AO tepi jalan.
- Tampilan awal diganti total: adegan SVG 3 lapis parallax — langit gradasi,
  matahari berpendar, awan/burung bergerak, gunung berapi berfaset + kabut,
  bukit, sawah terasering berair, masjid kubah hijau berusuk + menara +
  bulan sabit, Warung Bu Sri (papan nama, kanopi garis, barang, peti, lampu),
  rumah bergenteng berjendela bunga, jalan tanah perspektif bertekstur batu,
  sungai melengkung beranimasi, papan arah Pasar/Sawah, bendera berkibar,
  lampu jalan, ayam, sepeda, pagar, palem/pohon berlapis bergoyang, rumput
  berbunga. Tokoh + kucing digambar ulang detail: wajah bermata/alis/senyum/
  pipi, rambut berhelai, kemeja berkancing+saku+lipatan, tali ransel, sabuk,
  sepatu; kucing belang, telinga dalam merah muda, kumis, mata hijau, ekor
  berujung putih. Logo papan kayu.
- Panel dialog NPC dikecilkan (maks 470px/52dvh, potret 66px, tombol 3 kolom,
  di atas nav bawah) agar tidak menutup layar; tombol Hidup + Harian digeser
  16px ke kiri sesuai permintaan.

## Audit 12 tahap + 12 teknik lanjutan
Diterapkan: skeleton/sprite animation (rig warga+tokoh menu), texture mapping
(material prosedural semua permukaan), parallax (menu 3 lapis, daun depan
dalam game), camera projection 2D, alpha cutout (pohon/palem/bendera),
light baking (AO+faset dibakar di tekstur), shadow mapping fallback bayangan
lembut+AO dasar, textures, soft shadows, ambient occlusion, particles
(air sungai, lampu, ambient dalam game), color grade (tanpa MULTIPLY).
Fallback jujur: normal mapping (faset+butiran+highlight dibakar), sky dome
(gradasi+awan berlapis), planar reflections (kilau kaca/air digambar),
water shader (gradasi+garis air beranimasi), volumetric light (pendar
matahari/lampu), environment map (kilau kaca diagonal), HDR sky (gradasi
hangat).
Tidak dipakai: depth of field gameplay (mengganggu keterbacaan HP),
path tracing real-time (hanya referensi/baking, bukan klaim HP).

## Uji tombol
Skrip klik tiap tombol (menu tanpa+dengan simpanan, HUD kanan, minimap, nav
bawah, dialog NPC) dijalankan headless 844x390; hasil dicatat di laporan
rilis. Tombol konteks tersembunyi (mis. peliharaan/klakson tanpa kendaraan)
dicatat sebagai tersembunyi, bukan diklaim terklik.
