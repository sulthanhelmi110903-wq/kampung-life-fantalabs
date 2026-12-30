---
name: fantagame
description: "SKIL FANTAGAME — skill 12 tahap + 12 teknik lanjutan grafis dan animasi game Sulthan. Sebut saja 'skil fantagame' untuk memanggilnya, termasuk saat dimasukkan ke Claude: skeleton animation, texture mapping, normal mapping, sky dome, parallax, camera projection, alpha cutout, sprite animation, light baking, shadow mapping, planar reflections, dan depth of field, dilengkapi linear blend skinning, two-bone IK, facial blendshapes, UV checker, tangent space normals, GGX roughness, three-point lighting, PCF shadow mapping, dan wireframe overlay untuk verifikasi, ditambah 12 teknik lanjutan: HDR sky, water shader, planar reflection, textures, normal maps, soft shadows, ambient occlusion, particles, environment map, volumetric light, path tracing sebagai referensi/baking, dan color grade. Pakai bersama layered-cinematic-realism setiap membuat, meng-upgrade, atau memperbaiki game 2D/3D, animasi karakter, scene, dan aset visual; terapkan tahap yang relevan, jangan memaksakan efek berat yang merusak FPS di HP."
allowed-tools: Read, Write, Edit, Glob, Grep
---

# SKIL FANTAGAME — 12 Tahap + 12 Teknik Lanjutan

Skill pendamping `layered-cinematic-realism` dari Sulthan (31 Des 2026), diberi nama **skil fantagame** supaya gampang disebut saat dibutuhkan atau dimasukkan ke Claude. Nama ini merujuk skill ini, bukan produk game FANTAGAME Qiu Qiu/Gaple. Skill 12 layer mengatur *apa yang harus terasa hidup*; skill ini mengatur *teknik grafis/animasi konkret untuk mewujudkannya*. Keduanya dipakai bersama untuk game, animasi, scene 3D/2D, dan aset visual.

## Aturan inti

1. **12 tahap adalah checklist, bukan lomba efek.** Periksa semua tahap, terapkan yang relevan dengan scene, dan nyatakan tahap yang sengaja tidak dipakai beserta alasannya. Game 2D tidak dipaksa planar reflection; game 3D tidak dipaksa sprite animation untuk karakter utama bila skeleton tersedia.
2. **Satu tahap, satu bukti terlihat.** Tahap dianggap ada hanya bila efeknya bisa ditunjuk di screenshot/frame/video nyata atau dibuktikan lewat debug view. Nama teknik di kode/prompt bukan bukti.
3. **Performa HP adalah batas keras.** Setiap tahap punya anggaran: resolusi tekstur/shadow/reflection, jumlah bone/partikel/lampu, dan kualitas bertingkat Rendah/Sedang/Tinggi. Naikkan kualitas lewat tekstur, baking, dan trik shader ringan sebelum menambah render pass berat.
4. **Debug view wajib, tapi tidak ikut rilis.** Wireframe overlay dan UV checker dipakai saat memeriksa aset, lalu dimatikan/disembunyikan di build pemain kecuali ada mode debug yang memang disengaja.
5. **Tidak ada klaim kosong.** Dilarang bilang "animasi halus", "tekstur realistis", "cahaya sinematik", atau "refleksi nyata" tanpa menyebut tahap, parameter, dan bukti frame-nya.
6. **Fallback jujur.** Bila perangkat/browser tidak kuat atau teknik tidak tersedia, turunkan resolusi/jumlahnya atau ganti teknik yang lebih ringan, lalu laporkan bedanya. Jangan diam-diam menghapus tahap lalu tetap mengklaimnya.

## Checklist 12 tahap

### Tahap 1 — Skeleton Animation
Karakter/hewan bergerak dari rig tulang, bukan potongan mesh kaku yang digeser.
- Sub-teknik wajib diperiksa: **linear blend skinning** (bobot vertex ke tulang, maksimal 4 influence per vertex untuk mobile, bobot dinormalisasi), **two-bone IK** (kaki menapak tanah/tangan meraih target, lengkap dengan pole target supaya lutut/siku tidak terbalik), dan **facial blendshapes** / morph targets (kedip, mulut, ekspresi; nama target konsisten, nilai 0–1, tidak merusak bentuk wajah dasar).
- Animasi minimal sesuai peran: idle bernapas, jalan/lari, aksi utama, reaksi kena, mati/menang bila relevan. Blending antar-animasi halus, kaki tidak meluncur (foot sliding) terhadap kecepatan gerak.
- Verifikasi: screenshot/video beberapa pose ekstrem; tidak ada mesh robek, sendi terlipat terbalik, kaki menembus tanah, atau wajah hancur saat blendshape penuh.

### Tahap 2 — Texture Mapping
Setiap permukaan punya UV dan tekstur yang memang dipetakan, bukan warna polos default.
- Periksa dengan **UV checker**: kotak checker rata ukurannya, tidak melar parah, seam tersembunyi di tempat yang tidak mencolok, texel density konsisten antar-objek sekelas.
- Tekstur punya peran jelas: albedo/base color, roughness, metalness, AO, emissive bila perlu. Ukuran tekstur sesuai jarak pandang (dekat lebih besar, jauh lebih kecil), kompresi/mipmap aktif, tidak ada tekstur berulang kentara tanpa variasi.
- Verifikasi: screenshot dekat dan jauh; tidak ada permukaan polos, melar, buram berlebihan, atau pola berulang yang langsung terbaca.

### Tahap 3 — Normal Mapping
Detail permukaan terasa timbul tanpa menambah poligon berat.
- Normal map memakai **tangent space normals** yang konsisten dengan UV dan tangent mesh; arah hijau (OpenGL/DirectX) tidak tertukar sampai cahaya terasa terbalik.
- Material PBR diperiksa sekalian: **GGX roughness** untuk highlight yang menyebar wajar sesuai kekasaran, bukan kilap plastik seragam. Logam, kayu kering, batu basah, kulit, dan kain harus beda respons cahayanya.
- Kekuatan normal map terkendali: retakan/serat terbaca, tapi tidak jadi permukaan berjerawat atau berisik dari jauh.
- Verifikasi: cahaya miring dari dua arah; detail timbul mengikuti cahaya dan tidak berkedip/berenang saat kamera bergerak.

### Tahap 4 — Sky Dome
Langit adalah kubah/latar 3D yang menyatu dengan cahaya scene, bukan latar datar satu warna.
- Gradasi horizon-ke-zenit, matahari/bulan dan halo-nya, awan/bintang/kabut horizon sesuai waktu dan cuaca; warna langit memengaruhi fog dan cahaya ambient supaya scene terasa satu dunia.
- Sky dome tidak ikut terpotong fog secara aneh, tidak berputar melawan kamera, dan transisi siang–senja–malam halus bila ada siklus waktu.
- Verifikasi: screenshot horizon dari beberapa arah; tidak ada tepi kubah, garis potong, atau langit yang bertabrakan warna dengan tanah/fog.

### Tahap 5 — Parallax
Kedalaman latar terasa berlapis saat kamera bergerak.
- 2D: beberapa layer latar bergerak dengan kecepatan berbeda (jauh lambat, dekat cepat), urutan layer dan siluetnya masuk akal.
- 3D: parallax dari geometri nyata/foreground-midground-background; parallax mapping/offset pada permukaan hanya bila murah dan tidak menimbulkan artefak di tepi.
- Verifikasi: gerakkan kamera menyamping; layer jauh dan dekat bergeser beda, tidak ada layer yang menempel kaku ke layar kecuali HUD.

### Tahap 6 — Camera Projection
Proyeksi kamera disengaja dan terkendali, bukan default asal.
- FOV, near/far plane, aspect ratio, dan orientasi (landscape/portrait) dipilih untuk genre dan HP; objek dekat tidak terpotong near plane, objek jauh tidak berkedip karena far plane berlebihan.
- Bila memakai camera projection mapping (tekstur/foto diproyeksikan dari satu sudut kamera untuk latar/set), sudut proyeksi, resolusi, dan batas gerak kamera dinyatakan; keluar dari sudut aman tidak boleh membuat gambar melar parah tanpa disadari.
- Kamera tidak menembus dinding/tanah, tidak membuat karakter keluar frame saat aksi penting, dan HUD tidak ikut terdistorsi.
- Verifikasi: screenshot di tepi area, saat dekat objek, dan saat aksi; tidak ada clipping, distorsi aneh, atau subjek hilang dari frame.

### Tahap 7 — Alpha Cutout
Bentuk bergerigi/berlubang (daun, pagar, rambut, jaring, rumput) dipotong dari tekstur transparan dengan tepi bersih.
- Pakai alpha test/cutout dengan threshold yang disetel, bukan transparansi lembut untuk semua daun, supaya urutan gambar (sorting) stabil dan tidak ada halo.
- Tekstur diberi padding dan warna tepi yang aman agar tidak muncul garis putih/hitam; mipmap tidak membuat daun hilang dari jauh (alpha-to-coverage atau penyesuaian mip bila perlu).
- Verifikasi: lihat dari dekat, jauh, dan melawan langit terang/gelap; tepi bersih, tidak ada kotak transparan, halo, atau daun yang lenyap.

### Tahap 8 — Sprite Animation
Animasi 2D/efek dari rangkaian frame sprite yang rapi.
- Atlas/sprite sheet dengan padding anti-bleeding, pivot/anchor konsisten per frame, urutan dan timing frame (FPS, loop, ping-pong, hold) disengaja, bukan asal cepat.
- Cocok untuk karakter 2D, efek ledakan/api/asap, ikon hidup, dan elemen latar. Skala sprite tidak berubah-ubah antar-frame kecuali memang efeknya.
- Verifikasi: putar animasinya; tidak ada lompat posisi, frame tetangga bocor, tepi berkedip, atau gerakan patah yang tidak disengaja.

### Tahap 9 — Light Baking
Cahaya statis dibakar ke tekstur/lightmap supaya scene kaya cahaya tapi ringan di HP.
- Objek statis menerima baked lighting/AO; objek bergerak memakai light probe/ambient yang menyatu, bukan gelap sendiri. Resolusi lightmap sesuai ukuran objek dan anggaran memori.
- Susun cahaya dengan **three-point lighting** sebagai patokan komposisi subjek: key light utama, fill light pengisi bayangan, rim/back light pemisah siluet — disesuaikan dengan sumber cahaya dunia (matahari, lampu, api), bukan tiga lampu studio yang terasa palsu di semua scene.
- Baking tidak mengunci scene yang harus berubah: siklus siang-malam/cuaca dinamis memakai campuran baked + cahaya dinamis terbatas, dan batasnya dinyatakan jujur.
- Verifikasi: sudut ruangan/celah punya gradasi AO, subjek terbaca dari latar, dan tidak ada objek bergerak yang cahayanya bertabrakan dengan lingkungannya.

### Tahap 10 — Shadow Mapping
Bayangan membuat objek menapak dan terbaca posisinya.
- Shadow map hanya dari cahaya utama yang perlu; resolusi, jarak/cascade, dan bias disetel untuk menghilangkan shadow acne dan peter-panning (bayangan lepas dari kaki).
- Tepi bayangan dilembutkan dengan **PCF shadow mapping** (persentase kedekatan filter) sesuai anggaran; radius PCF tidak membuat bayangan jadi kabut tanpa bentuk.
- Objek penting cast + receive shadow; objek kecil/jauh boleh dimatikan demi FPS dengan alasan jelas.
- Verifikasi: kaki/roda/pondasi menapak, bayangan mengikuti arah cahaya, tidak berkedip saat kamera bergerak, tidak ada garis acne di permukaan miring.

### Tahap 11 — Planar Reflections
Permukaan datar memantulkan dunia: air danau/kolam, lantai basah, cermin, genangan.
- Refleksi planar memakai render target dengan resolusi terbatas dan hanya untuk permukaan yang memang datar; distorsi riak/normal air ditambah supaya tidak seperti cermin sempurna bila itu air.
- Refleksi dibatasi jarak/objek penting demi FPS; kualitas Rendah boleh memakai refleksi semu (env map/gradasi + highlight) asal dinyatakan sebagai fallback, bukan diklaim planar.
- Verifikasi: pantulan bergerak benar saat kamera bergerak, sejajar dengan permukaan, dan tidak menampilkan objek yang seharusnya tersembunyi.

### Tahap 12 — Depth of Field
Fokus kamera sinematik: subjek tajam, latar/depan lembut sesuai jarak.
- Depth of field dipakai selektif (cutscene, menu, bidik/foto, momen cerita), bukan mengaburkan gameplay dan HUD terus-menerus. Titik fokus, rentang tajam, dan kekuatan blur disetel; transisi fokus halus.
- Di HP, DOF adalah efek mahal: resolusi blur diturunkan, dimatikan di kualitas Rendah, dan tidak boleh membuat FPS jatuh atau tepi subjek berhalo.
- Verifikasi: subjek utama tetap tajam dan terbaca, latar melembut wajar, HUD/teks tidak ikut blur, tidak ada halo di tepi rambut/objek.

## 12 teknik lanjutan

Paket kedua dari Sulthan (31 Des 2026), diaudit setelah 12 tahap utama. Beberapa memperkuat tahap yang sudah ada (planar reflection, textures, normal maps, soft shadows) — jangan dihitung dobel sebagai efek baru, naikkan standar kualitasnya. Sisanya adalah lapisan finishing yang membuat scene terasa mahal, dengan anggaran HP yang sama ketatnya.

### Lanjutan 1 — HDR Sky
Langit HDR (equirectangular/HDR texture atau sky shader berentang dinamis tinggi) menjadi sumber cahaya dan pantulan, bukan sekadar gambar latar.
- Exposure dan tone mapping (ACES) disetel supaya matahari terang tidak membakar seluruh layar dan bayangan tidak jadi hitam pekat.
- Arah matahari/bulan di HDR sky wajib sama dengan directional light dan bayangannya; warna langit menyatu dengan fog dan environment map.
- Verifikasi: screenshot menghadap dan membelakangi matahari; langit, tanah, dan karakter terasa disinari dunia yang sama.

### Lanjutan 2 — Water Shader
Air digerakkan shader, bukan bidang biru transparan diam.
- Normal air bergeser dua arah dengan kecepatan/skala beda, fresnel membuat pantulan kuat di sudut miring dan tembus pandang saat dilihat tegak, depth fade melembutkan tepi air menyentuh tanah/batu, buih (foam) di tepi dan sekitar objek yang menembus air.
- Caustics prosedural dan riak kecil ditambah sesuai anggaran; refleksi planar (Tahap 11) atau environment map dipilih berdasarkan biaya, bukan dua-duanya tanpa alasan.
- Verifikasi: air bergerak hidup, tepi tidak memotong keras, pantulan mengikuti kamera, dan objek di dalam air masih terbaca kedalamannya.

### Lanjutan 3 — Planar Reflection
Penguatan Tahap 11: pantulan permukaan datar adalah cermin dunia yang benar secara geometri.
- Resolusi render target, jarak pantulan, dan daftar objek yang dipantulkan dibatasi; permukaan air diberi distorsi normal, lantai basah diberi roughness blur, cermin tetap tajam.
- Verifikasi: pantulan sejajar, bergerak benar, dan tidak menampilkan dunia dari bawah permukaan.

### Lanjutan 4 — Textures
Penguatan Tahap 2: kualitas tekstur adalah standar, bukan pelengkap.
- Set tekstur lengkap sesuai material (albedo, roughness, metalness, AO, emissive), resolusi sesuai jarak pandang, kompresi dan mipmap aktif, variasi/tiling dipecah supaya pola berulang tidak terbaca.
- Verifikasi: UV checker rata, screenshot dekat tajam wajar, screenshot jauh tidak berisik/berkedip.

### Lanjutan 5 — Normal Maps
Penguatan Tahap 3: detail timbul dari normal map tangent space yang benar arahnya.
- Kekuatan normal, arah hijau, dan tangent mesh konsisten; detail besar memakai geometri, detail kecil memakai normal map.
- Verifikasi: cahaya miring dua arah membuat detail timbul wajar, bukan terbalik atau berenang.

### Lanjutan 6 — Soft Shadows
Penguatan Tahap 10: tepi bayangan lembut sesuai jarak dan sumber cahaya.
- PCF shadow mapping dengan radius terkendali; bayangan dekat objek lebih tegas, bayangan jauh/lembut lebih menyebar, tanpa mengorbankan ketajaman kontak di kaki/pondasi.
- Verifikasi: tidak ada tepi tangga (aliasing) yang mengganggu, tidak ada acne, bayangan tetap menapak.

### Lanjutan 7 — Ambient Occlusion
Celah, sudut, dan kontak antar-objek menggelap wajar supaya bentuk terbaca.
- Urutan pilihan untuk HP: AO dibakar di tekstur/lightmap dan contact shadow murah lebih dulu; SSAO layar penuh hanya di kualitas Tinggi bila FPS terbukti aman.
- Kekuatan AO terkendali: sudut ruangan dan bawah objek gelap, tapi wajah/karakter tidak jadi kotor dan detail tidak tenggelam.
- Verifikasi: objek terasa duduk di lingkungannya, bukan melayang atau ditempel.

### Lanjutan 8 — Particles
Partikel hidup yang bercerita: debu kena cahaya, hujan, abu, daun, kunang-kunang, percikan, asap, cipratan.
- Partikel memakai instancing/pooling, jumlah dan ukuran dibatasi, transparansi besar dihindari supaya overdraw tidak menjatuhkan FPS; gerak punya variasi acak, angin, dan gravitasi sesuai jenisnya.
- Partikel bereaksi terhadap keadaan bila relevan (langkah di air memercik, api mengeluarkan bara, hujan membasahi suasana), bukan taburan titik diam.
- Verifikasi: partikel terlihat bergerak alami di frame berurutan dan FPS tetap aman saat efek paling ramai.

### Lanjutan 9 — Environment Map
Peta lingkungan memberi pantulan dan cahaya ambient berbasis gambar (IBL) ke material PBR.
- Environment map berasal dari HDR sky/scene yang sama, diproses dengan mip roughness (PMREM atau setara) supaya permukaan kasar memantulkan buram dan permukaan halus memantulkan tajam.
- Intensitas environment tidak mencuci warna material; logam, air, dan permukaan basah terbaca beda dari kayu/kain kering.
- Verifikasi: memutar kamera mengubah pantulan secara wajar dan material tidak terlihat seperti plastik seragam.

### Lanjutan 10 — Volumetric Light
Cahaya bervolume: berkas matahari menembus kabut/jendela/pohon, lampu di asap, senter di debu.
- Urutan pilihan untuk HP: kerucut/berkas transparan palsu dan fog berlapis lebih dulu; god rays post-process atau volumetric sejati hanya bila anggaran FPS terbukti cukup.
- Berkas mengikuti arah sumber cahaya dan terhalang bentuk yang masuk akal; intensitas tidak menutupi gameplay atau membuat layar berkabut putih.
- Verifikasi: berkas terlihat dari sudut yang benar, melemah saat kamera berpindah, dan subjek tetap terbaca.

### Lanjutan 11 — Path Tracing
Path tracing adalah standar referensi kualitas cahaya, bukan janji render real-time di HP/web.
- Pakai untuk render referensi, poster, preview aset, dan baking cahaya/AO/refleksi di komputer Muse/Blender; hasil baking itulah yang dibawa ke game.
- Di game real-time, padanannya adalah raster + light baking + environment map + shadow mapping + AO yang disetel mendekati referensi path tracing. Dilarang mengklaim game web/HP memakai path tracing real-time bila sebenarnya tidak.
- Verifikasi: bandingkan frame game dengan render referensi; sebutkan selisih yang masih ada dengan jujur.

### Lanjutan 12 — Color Grade
Warna akhir disatukan lewat grading: tone mapping, exposure, kontras, saturasi, palet, vignette/grain halus bila cocok.
- Grade konsisten antar-scene dan waktu (siang/senja/malam/horor), kulit dan warna penting tidak rusak, hitam tidak pekat mati dan putih tidak terbakar.
- HUD, teks, dan tombol tidak ikut terdistorsi grade sampai sulit dibaca; grade diterapkan ke dunia game, UI tetap jelas.
- Verifikasi: screenshot beberapa scene/waktu berdampingan terasa satu game, bukan potongan dari game berbeda.

## Verifikasi lintas tahap — Wireframe Overlay

- **Wireframe overlay** dipakai saat memeriksa topologi, kepadatan poligon, deformasi skinning, dan objek yang menembus satu sama lain. Kepadatan mesh masuk akal: detail di tempat yang terlihat/bergerak, hemat di tempat datar/tersembunyi.
- Pasangan debug wajib sebelum klaim selesai: wireframe overlay untuk mesh/rig, UV checker untuk tekstur, dan screenshot normal untuk hasil akhir pemain.
- Debug overlay dimatikan di build rilis; bila pemain bisa menyalakannya, itu harus fitur debug yang disengaja dan diberi label jelas.

## Cara memakai

- **Sebelum build:** tulis 12 tahap sebagai daftar bernomor untuk scene/game itu: teknik yang dipakai, parameter kasar, anggaran performa, dan bukti verifikasinya. Tahap yang tidak relevan ditandai tidak dipakai + alasan.
- **Prompt ke AI lain (Claude/generator):** kirim tahap yang relevan sebagai instruksi spesifik, bukan "buat grafis maksimal". Sertakan larangan: tanpa permukaan polos, tanpa kaki meluncur/melayang, tanpa bayangan lepas, tanpa halo alpha, tanpa efek berat yang menjatuhkan FPS.
- **Build sendiri:** kerjakan berurutan dari fondasi ke efek: skeleton/tekstur/normal → sky/parallax/kamera → alpha/sprite → baking/shadow → reflection/DOF. Efek akhir tidak menutupi fondasi yang rusak.
- **Upgrade game lama:** audit 12 tahap di screenshot nyata dulu, urutkan perbaikan dari yang paling terlihat pemain, jaga save/fitur lama, dan jangan mengganti seluruh pipeline hanya demi satu efek.

## Gate sebelum bilang selesai

- Screenshot/frame nyata hasil akhir ditampilkan; debug wireframe/UV checker ditampilkan bila tahap terkait diklaim.
- Sebutkan tahap yang terbukti, tahap yang fallback/diturunkan, dan tahap yang tidak dipakai beserta alasannya.
- FPS/kelancaran di emulasi HP dan, bila belum, tes HP fisik Sulthan dinyatakan belum terkonfirmasi.
- Tidak ada klaim tahap yang hanya ada di nama file, prompt, atau kode tanpa terlihat hasilnya.
