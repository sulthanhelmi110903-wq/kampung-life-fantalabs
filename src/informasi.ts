// Halaman Informasi di menu awal: semua fitur + cara mainnya, bisa dicari dan dilompat per kategori.
type Item=[string,string];
type Bagian={id:string;judul:string;ikon:string;items:Item[]};

const BAGIAN:Bagian[]=[
{id:'mulai',judul:'Mulai & Kontrol',ikon:'▶',items:[
['Mulai / lanjutkan','Permainan Baru membuat warga baru (nama, warna baju, celana). Lanjutkan membuka simpanan terakhir. Permainan Baru menimpa simpanan lama setelah konfirmasi.'],
['Gerak & aksi','HP: sentuh dan geser sisi kiri layar untuk analog bebas, tahan Lari untuk berlari, tekan Aksi di depan warga/bangunan/benda. Keyboard: WASD/panah untuk gerak, Shift lari, E atau Spasi aksi.'],
['Tombol layar','Hidup = keluarga, peliharaan, pesanan kota. Menu = jeda, foto, statistik, ganti nama, pengaturan. Harian = acara dan tugas harian. Desa = jurnal cerita, kerja sentuh, reputasi. Mabar = main bareng kode room. Kucing/Adopsi = peliharaan. Tugas Area = tugas di area tempatmu berdiri. Tas = barang, makanan, minuman, koleksi ikan, riwayat uang.'],
['Navigasi bawah','Jurnal = quest dan cerita. Relasi = hubungan dengan warga. Milik = garasi, properti, bangun, bisnis. Jelajah = peta dan tujuan. Usaha = semua usaha, asisten pribadi, internet desa, pembukuan.'],
['Minimap & penanda','Ketuk + / − untuk zoom minimap. Tanda ! = pemberi misi, > = antar ke tujuan, … = misi berjalan, ? = kembali ke pemberi, Z = arah tidur/istirahat, bintang = teman mabar. Target di luar jangkauan menempel di tepi minimap dengan panah.'],
['Tutorial keliling wajib','Pemain baru wajib keliling tutorial tata letak area desa: Warung & Toko, Pasar, Sawah, Masjid, Balai Desa (KTP & KK), Puskesmas, Sekolah, Terminal, Lahan & Warungmu, Perumahan & Usaha Baru. Ikuti penanda T di minimap dan kartu quest; tiap titik dijelaskan, selesai dapat bekal Rp25.000.'],
['Kelaparan, kehausan & pingsan','Lapar atau haus sampai habis membuat darah (HP) berkurang terus. Bila HP habis kamu pingsan: warga menggotongmu berjalan ke Puskesmas untuk berobat (biaya Rp50.000, dibantu warga bila uang kurang), lalu HP/lapar/haus/stamina pulih sebagian. Makan dan minum dari Tas sebelum habis.'],
['Waktu & kebutuhan','1 hari game = 1 jam asli, ada siang, malam, musim kemarau/hujan, cuaca, dan banjir. Jaga HP, stamina, lapar, dan haus: makan/minum dari Tas, istirahat, lalu tidur. Jam 22.00 muncul pengingat tidur di rumah, hotel/apartemen di kota, atau istirahat di saung bila belum punya rumah.'],
['Hujan & payung','Beli payung di Toko Tani, pakai/simpan lewat Tas. Hujan tanpa payung menguras stamina. Saung bisa untuk duduk, neduh, dan istirahat (bukan tidur); tekan Bangun untuk berdiri lagi.'],
]},
{id:'keluarga',judul:'Keluarga, Nikah & Peliharaan',ikon:'♥',items:[
['Cara pacaran','Dekati warga, tekan Aksi, lalu ngobrol, beri hadiah, dan selesaikan misinya sampai relasi 80. Tombol Ajak pacaran akan muncul di dialog warga itu. Relasi bisa turun bila lebih dari 3 hari tidak disapa.'],
['Cara menikah','Setelah pacaran, naikkan relasi sampai 100. Siapkan rumah sendiri (beli lahan lalu bangun rumah lewat Milik → Properti/Bangun) dan uang Rp500.000. Dekati pasangan, tekan Aksi, lalu pilih Lamar (Rp500.000). Pasangan tinggal di rumahmu.'],
['Anak','Anak pertama lahir 5 hari game setelah menikah, anak kedua 20 hari kemudian. Anak tumbuh dari bayi, balita, sampai anak sekolah; dekati anak untuk Bermain, beri makan, dan Bantu PR saat sudah besar. Status keluarga ada di tombol Hidup.'],
['Keluarga di kendaraan','Pasangan dan anak berumur 7 hari ke atas bisa diajak boncengan lewat panel kendaraan di Milik → Garasi.'],
['Peliharaan','Adopsi kucing/anjing lewat tombol Adopsi di area Peternakan. Beri makan dan elus agar sayang, latih tiap hari lewat Hidup → Peliharaan; latihan penuh membuat peliharaan ikut membantu mancing di dekat sungai.'],
['KTP wajib','Semua warga dewasa wajib punya KTP. Urus di Balai Desa (atau Usaha → KTP, KK & keluarga warga): surat pengantar RT/RW → rekam foto & sidik jari → ambil KTP jadi. Gratis, tiap tahap +1 jam game.'],
['KK wajib bila berkeluarga','Setelah menikah atau punya anak, KK wajib dibuat: pengantar KK → verifikasi data pasangan & anak → KK jadi. Tiap anak lahir, perbarui KK agar anak resmi tercatat. Ada pengingat pagi bila KK belum dibuat/belum diperbarui.'],
['Keluarga warga NPC','Warga berkeluarga sungguhan: 14 KK terdaftar (maks 3 orang/rumah), semua dewasa punya KTP. Anak-anak warga berjalan nyata: pagi sekolah di SD, siang pulang makan, sore main di lapangan, lalu ngaji di masjid, malam pulang. Pasangan warga menikah dan bayi lahir bertahap, tercatat di KK mereka. Lihat Usaha → KTP, KK & keluarga warga → Data KK warga desa.'],
['Perabot & tamu','Di rumahmu, Rumahku → Perabot & tamu: sofa, TV, kulkas, AC, rak buku, kompor, shower, meja kerja, dan kasur tamu berfungsi tiap hari. Tamu bisa menginap 1–3 malam dan membayar saat pulang; makin lengkap perabot, makin mahal bayarannya.'],
]},
{id:'warga',judul:'Warga, Misi & Reputasi',ikon:'☺',items:[
['Ngobrol dengan warga','Dekati warga lalu Aksi. Bila beberapa warga berdekatan, muncul popup Pilih warga. Dialog berisi Misi, Belanja (hanya penjual), Tanya Info, Beri hadiah, Bantu, dan info tempatnya. Tiap warga punya jadwal, rumah, dan pekerjaan sendiri.'],
['Misi harian','Tidak semua warga memberi misi tiap hari: 6 pemberi bergilir tiap hari, ditandai ! di atas kepala dan minimap. Ambil misi, ikuti arahan minimap, selesaikan, lalu kembali ke pemberi bertanda ?. Warga tanpa misi hari ini akan menyebut siapa pemberi hari ini.'],
['Cerita & quest','Quest Utama tampil di kartu kiri layar. Jurnal berisi cerita utama 10 bab, quest sampingan, tugas area, dan pencapaian. Desa → Jurnal Cerita untuk bab cerita; Tugas Area untuk tugas sekali di tiap area.'],
['Reputasi desa','Selesaikan tugas area, misi, dan acara untuk menaikkan reputasi dari Warga Baru sampai tokoh desa. Detailnya di Desa → Reputasi; tingkat reputasi memberi hadiah uang.'],
['Rumah warga','Rumah warga maksimal 3 orang dan berpapan nama penghuni. Warga pulang malam hari dan saat hujan. Sepuluh warga perluasan pindah bertahap ke perumahan baru dan membuka usaha sendiri (guest house, klinik, kedai teh, bimbel, dan lain-lain) yang bisa kamu pakai jasanya. Usaha warga di perumahan baru (11 usaha termasuk Depot Air) naik level sendiri sampai level 5 pada 25/70/150/280 penjualan, satu level sekali jalan.'],
['Aktivitas warga nyata','Warga hidup seperti pemain, semua berjalan sungguhan bukan notif: kerja sesuai profesi, antre belanja di warung/pasar, belanja bahan ke Toko Serba Ada, ibadah di masjid, berobat ke puskesmas, ke bank desa, mancing, olahraga di lapangan, membuka usaha sendiri, menikah, punya anak, dan pulang malam/hujan. Pemilik usaha dan pelanggan juga berjalan datang; transaksi hanya terjadi saat mereka sampai.'],
['Acara & festival','Festival panen, 17 Agustus, pasar malam, hajatan, lomba, dan acara harian bergilir. Lihat tombol Harian dan papan di Balai Desa; datang saat jam acara untuk ikut dan dapat hadiah.'],
]},
{id:'kerja',judul:'Kerja, Uang & Bank',ikon:'Rp',items:[
['Papan Kerja desa','Ambil pekerjaan di papan kerja: tiap pekerjaan 3 tahap di titik berbeda, ikuti tanda merah di minimap, tekan Aksi di tiap titik. Sekali sehari per pekerjaan, bayaran setelah tahap terakhir.'],
['Kerja sentuh & harian','Desa → Kerja Sentuh untuk mini-game kerja. Kerja harian lain: bantu petik teh, kerja tambang, jadi ojek desa, kerja bengkel, antar pesanan kota lewat Hidup. Semua memakai stamina dan ada cooldown harian.'],
['Kerja kota','Naik bus dari Terminal desa ke Kota Sebelah. Kantor PT Maju: shift 4 jam 3 tugas, naik jabatan Magang sampai Manajer. Papan Kerja Kota: kasir, kurir, satpam, barista, ojek online. Kuliah malam di Kampus 8 semester menaikkan gaji kantor sampai +80%.'],
['Jual beli','Pasar Desa membeli hasil tani, ternak, ikan, tambang, masakan, dan barang kota. Toko Tani menjual benih, pupuk, pakan, alat, payung. Toko Ikan membeli ikan lebih mahal dan menjual joran/umpan. Harga pasar berubah tiap hari.'],
['Bank & pinjaman','Bank Desa dan Bank Kota: simpan/tarik uang, bunga tabungan harian, pinjam modal usaha dengan cicilan. Pinjaman baru hanya bisa bila tidak ada pinjaman berjalan.'],
['Pembukuan','Usaha → Pembukuan keuangan memisahkan penghasilan kerja & lainnya dari hasil warung/bisnis, lengkap dengan modal, gaji, laba bersih, dan riwayat transaksi tiap usaha.'],
]},
{id:'alam',judul:'Tani, Ternak, Mancing & Alam',ikon:'♣',items:[
['Bertani','Beli cangkul, benih, penyiram di Toko Tani. Di petak sawah/kebun tekan Aksi: cangkul → tanam → siram (isi penyiram di sumur/sungai) → panen saat matang. Hasil masuk Tas, jual di Pasar Desa atau masak jadi hidangan.'],
['Beternak','Beli ayam, bebek, kambing, sapi di Peternakan. Beri pakan tiap hari, ambil telur/susu saat siap, jual hewan bila perlu. Olahan ternak di Usaha: keju dari susu dan telur asin dari telur.'],
['Memancing','Di tepi sungai/dermaga/danau tekan Aksi → Memancing, pilih umpan. Manual: tarik saat penanda di zona hijau. Auto: jalan terus; Auto semua umpan ganti jenis otomatis saat satu habis. Ada 137 jenis ikan (termasuk langka dan legenda), 14 umpan, 4 joran. Koleksi ikan ada di Tas.'],
['Lomba mancing','Daftar lomba mingguan di dermaga atau usaha pemancinganmu. Di hari lomba, tiap ikan memberi poin (ikan langka poin besar); ambil hadiah dan trofi setelah jam 18.00.'],
['Kolam budidaya','Usaha → Kolam budidaya: bangun kolam, tebar benih lele/nila/mujair/gurame dan ikan hias koi/cupang/louhan, beri pakan, pasang aerator, panen atau panen raya borongan.'],
['Tambang, madu & alam','Gali batu/besi/emas/permata di tambang, cari madu hutan, petik teh, cari kerang di pantai, berenang, naik perahu, mendaki dan camping di gunung. Fitur hasil besar punya cooldown (mis. madu dan permata 1 hari) agar tidak bisa di-spam.'],
['Masak','Masak resep di dapur rumah/warung dari bahan di Tas: nasi goreng, pepes, kolak, rujak, dan menu sendiri warung. Masakan mengembalikan stamina dan bisa dijual.'],
]},
{id:'rumah',judul:'Lahan, Rumah & Kendaraan',ikon:'⌂',items:[
['Beli lahan & rumah','Milik → Properti: beli lahan, perlebar sampai level 5 (ada jalan di dalam lahan), bangun rumah sampai level 5, cat dinding/atap, teras, dapur, kamar. Rumah syarat untuk menikah dan tidur gratis. Semua lahan, rumah, dan bangunan bisa dinaikkan sampai level 5; tambahan manfaat tiap level menurun dan biaya upgrade naik bertahap agar harga tetap seimbang.'],
['Bangun di lahan','Milik → Bangun: kandang ayam/sapi, petak tanam, pagar, saung, sumur, warung sendiri, dan dekorasi. Semua yang dibangun bisa dibongkar lagi. Lahan dan usahamu bebas pohon penghalang.'],
['Kendaraan','Beli sepeda, motor, skuter, mobil di Terminal desa atau dealer kota. Dekati kendaraan lalu Aksi untuk naik; isi bensin dan servis berkala di Bengkel atau lewat perintah asisten. Aus tinggi membuat kendaraan lambat, aus penuh mogok. Garasi ada di Milik → Garasi.'],
['Transportasi umum','Bus Terminal desa ↔ Terminal Kota, kereta Stasiun Kota, ojek desa dan ojek kota antar titik tarif tetap. Kendaraanmu tertinggal di desa saat naik bus.'],
]},
{id:'usaha',judul:'Usaha, Pekerja & Asisten',ikon:'▦',items:[
['Semua usaha','Buka panel Usaha untuk: warung & cabang, kos, kolam budidaya, pabrik tahu tempe, usaha pemancingan, bengkel las, salon, laundry kiloan, homestay, ruko desa, sumur bor, listrik, bisnis kota (toko mal & ruko kota), internet desa, 11 usaha baru termasuk Depot Air Isi Ulang di ruko, dan Toko Serba Ada. Tiap usaha punya modal, pendapatan, gaji, dan laba terpisah di pembukuan.'],
['Semua sampai level 5','Semua lahan, rumah, dan usaha bisa dinaikkan sampai level 5: warung & cabang/waralaba, kos, kolam, pabrik, pemancingan, bengkel las, salon, laundry, 11 usaha baru termasuk Depot Air, Toko Serba Ada, homestay, ruko desa + fasilitasnya, sumur bor, listrik desa, toko mal, dan ruko kota. Panel tiap usaha menampilkan level sekarang /5, biaya naik level berikutnya, dan manfaatnya. Usaha milik warga (NPC) juga naik sampai level 5 sendiri bertahap (lihat Usaha milik warga naik level).'],
['Ekonomi seimbang anti-inflasi','Naik level selalu untung, tetapi tambahannya MENURUN (diminishing), bukan kelipatan lurus: pelanggan usaha jasa bertambah dengan faktor level 1 x1, level 2 x1,22, level 3 x1,4, level 4 x1,55, level 5 x1,68; harga jasa naik kumulatif +0%, +10%, +18%, +24%, +29%. Kapasitas stok, kuota layanan manual, pendapatan homestay/sumur/bisnis kota, dan sewa ruko juga memakai tabel menurun yang dibatasi, sedangkan biaya upgrade naik sekitar 1,44x dari upgrade sebelumnya. Jadi level 5 terasa lebih ramai dan mahal jasanya, tetapi uang tidak meledak tanpa batas dan harga-harga tetap masuk akal jangka panjang.'],
['Usaha milik warga naik level','11 usaha baru yang dibuka warga (NPC) naik level sendiri bertahap sampai level 5 berdasarkan penjualan kumulatif: level 2 pada 25 penjualan, level 3 pada 70, level 4 pada 150, level 5 pada 280. Naiknya satu level sekali jalan, maksimal satu level per hari per usaha, tidak melompat. Kamu tidak membayar upgrade usaha warga; usaha milikmu sendiri kamu beli levelnya di panel usaha itu. Panel usaha warga menampilkan penjualan sekarang dan ambang level berikutnya.'],
['Warung berkembang','Bangun warung di lahan sampai level 5, isi stok, buka cabang Pasar/Lapangan/Terminal dan cabang kota, waralaba sampai 5 gerai (royalti harian), menu sendiri + menu musiman, stok otomatis, harga dinamis, pelanggan langganan, dan jualan online lewat tower sinyal. Tambahan pelanggan dan royalti tiap level/gerai menurun agar seimbang.'],
['Kos, ruko, sumur, listrik','Kos sampai level 5 dengan AC, WiFi, laundry, kantin; penghuni membayar sewa tiap pagi. Ruko desa sampai level 5: unit 2, 4, 6, 8, lalu 10 unit, disewakan per unit (sewa dasar per unit Rp58.000, Rp69.000, Rp78.000, Rp85.000, Rp90.000/hari menurut level, dikurangi rawat 8%). Fasilitas ruko 5 tahap: parkir paving, papan menyala, toilet umum, gudang bersama, keamanan & CCTV, masing-masing menaikkan sewa per unit dengan tambahan yang menurun. Sumur bor level 1-5 untuk minum, irigasi, dan jual air Rp35.000, Rp62.000, Rp84.000, Rp101.000, Rp114.000/hari. Listrik desa level 1-5 menyalakan lampu jalan dan menaikkan sewa ruko per unit (bonus kumulatif Rp6.000 sampai Rp13.500), dengan tagihan dasar harian Rp25.000 sampai Rp76.000 ditambah Rp5.000 per penyewa ruko.'],
['Homestay & bisnis kota','Homestay Sukamaju sampai level 5: pendapatan tamu Rp90.000, Rp168.000, Rp232.000, Rp284.000, Rp326.000/hari, diklaim di panel homestay. Bisnis kota juga level 5: toko mal Rp180.000 sampai Rp505.000/hari dan ruko kota Rp250.000 sampai Rp720.000/hari menurut levelnya, diklaim sekali sehari di Ruko Bisnis Kota. Tambahan tiap level menurun, bukan kelipatan lurus.'],
['Las, salon & laundry','Bengkel las, salon kecantikan, dan laundry kiloan di tepi jalan utama bisa naik sampai level 5. Pelanggan otomatis bertambah faktor x1 sampai x1,68, harga jasa naik kumulatif sampai +29%, dan kuota melayani manual naik 4, 6, 7, 8, 9 kali/hari (+2 bila ada asisten pribadi). Biaya naik level tampil di panel tiap usaha.'],
['Pekerja semua usaha (1 panel)','Usaha \u2192 Pekerja semua usaha: satu panel berisi semua usaha milikmu yang sudah dibangun, lengkap dengan tanda \u2713 ada pekerja atau \u2717 BELUM ADA PEKERJA beserta daftar nama usaha yang belum ada pekerjanya. Ketuk usaha untuk rekrut (Rp75.000, Toko Serba Ada Rp150.000) atau lepas pekerja; ada tombol Rekrut semua yang belum. Gaji tiap pekerja tampil di panel dan dibayar tiap pagi; bila uang kurang pekerja berhenti dan ada pemberitahuan.'],
['Pekerja bisa semua tugas','Pekerja tetap tiap usaha bisa segala tugas usahanya: melayani pelanggan, refill bahan/stok, bersih-bersih, produksi/memberi pakan, antar pesanan, promosi, kasir & pembukuan, dan jaga. Ia berjalan sungguhan seperti NPC: refill berarti jalan ke TOKO SERBA ADA/Toko Tani/Pasar, beli bahan, lalu kembali \u2014 stok baru masuk setelah ia sampai di usaha. Hasil tiap tugas sekali sehari agar ekonomi seimbang jangka panjang. Malam ia pulang jalan ke kosnya, pagi berangkat lagi. Usaha baru (11 usaha + Depot Air) tanpa pekerja tidak ada yang melayani/refill otomatis, jadi rekrut pekerjanya. Waralaba dikelola mitra dengan pekerja mitra sendiri.'],
['Semua NPC punya rumah/kos','Tidak ada NPC tanpa tempat tinggal: 42 warga desa di 14 rumah keluarga (maks 3 orang/rumah, papan nama pemilik, pulang malam/hujan), anak warga di rumah keluarganya, 10 warga perluasan ngekos di Kos Sukamaju dekat Terminal sebelum pindah ke rumah & usaha sendiri, 30 NPC kota di Apartemen Asri/Kos Kota Bu Endah, pemilik usaha warga di rumah belakang usahanya, pekerja usahamu ngekos di Kos Sukamaju (pekerja kota di Kos Kota), asisten pribadi di rumah asisten/kos. Semua pulang berjalan tiap malam.'],
['Asisten pribadi','Usaha → Asisten pribadi: rekrut 1 asisten Rp100.000 yang mengurus semua usahamu. Ia berjalan sendiri seperti NPC: belanja ke pasar/toko, antar stok ke usaha, bersih-bersih, memberi pakan, antar paket, masak/produksi, promosi, jaga, kasir. Hasil masuk setelah ia sampai dan selesai bekerja, bukan tiba-tiba.'],
['Gaji & rumah asisten','Gaji pokok Rp50.000/hari + tunjangan tugas aktif, dibayar tiap pagi. Bangun rumah asisten di lahanmu agar ia tinggal di sana dan gaji lebih ringan. Ketuk tugas untuk aktif/mati; gaji menyesuaikan.'],
['Ketik perintah bebas','Asisten pribadi → Ketik perintah bebas, lalu ketik apa saja, contoh: beli kedelai 10 · bersihkan semua · beri pakan ternak · antar paket · masak menu · siram tanaman · promosi · jaga malam · isi bensin · servis kendaraan · kerja semua · laporan · gaji. Mode Otomatis semua membuat asisten mengecek kebutuhan dan bekerja sendiri tiap jam.'],
['11 usaha baru','Usaha → Usaha baru & Toko Serba Ada: toko kelontong, bengkel motor, warung kopi, toko bangunan, peternakan telur, kebun buah, jasa antar, sewa alat, toko pakaian, apotek & jamu di perumahan baru, plus Depot Air Isi Ulang di ruko Blok I1, masing-masing 6 layanan dan semuanya bisa level 5. Kamu bisa bangun sendiri lalu membeli level 2-5 di panelnya, atau undang warga membukanya dan mereka naik level sendiri pada 25/70/150/280 penjualan; warga juga membuka sendiri bertahap bila lahan kosong. Pelanggan NPC berjalan datang sungguhan sesuai kebutuhan harian tiap usaha (kuota pelanggan per hari tersebar 07.00-19.30 dan dikali faktor level x1 sampai x1,68, tampil di panel usaha), transaksi saat mereka sampai. Harga jasa naik kumulatif +10%/+18%/+24%/+29% di level 2/3/4/5, target stok bahan dibatasi. Layanan besar memakai bahan lebih banyak.'],
['Depot Air Isi Ulang','Usaha baru di ruko Blok I1 (perumahan/ruko baru, jalur jalan rapi ke jalan grid). Bangun sendiri Rp1.400.000 atau undang Mas Tirta membukanya; warga juga bisa membukanya bertahap. 6 layanan: isi ulang galon 19L Rp7.000, isi ulang 2 galon, isi ulang + antar dekat, langganan antar mingguan, air kemasan dus 24, galon baru + isi penuh. Naik level sampai 5: level 2 Rp2.200.000, level 3 Rp3.200.000, level 4 Rp4.600.000, level 5 Rp6.700.000; harga jasa naik kumulatif +10%/+18%/+24%/+29% dan pelanggan bertambah faktor x1,22/x1,4/x1,55/x1,68 (tambahan menurun, anti-inflasi). Bila milik Mas Tirta, ia naik level sendiri pada 25/70/150/280 penjualan. Pelanggan NPC berjalan sungguhan bawa galon kosong sesuai kebutuhan air rumah tangga (kuota sekitar 6 pelanggan/hari tersebar 07.00-19.30, transaksi saat sampai, pulang bawa galon penuh) — tidak terus-menerus, ekonomi seimbang jangka panjang. Bahan (galon kosong, tutup, segel, filter karbon, membran RO, lampu UV, dan lain-lain) dibeli pengelola/pemilik dengan berjalan ke Toko Serba Ada punyamu hanya saat stok menyentuh titik pesan ulang; bila tokomu belum buka, belanja ke Toko Tani. Pakai jasa depot milik warga juga memulihkan hausmu. Pembukuan depot terpisah dan masuk Pembukuan keuangan.'],
['Toko Serba Ada','Ruko besar 2 lantai di depan lahanmu, samping warung, bisa naik sampai level 5: kapasitas stok per kategori 40, 80, 140, 190, lalu 240 unit (biaya naik level Rp3.500.000, Rp5.000.000, Rp7.200.000, Rp10.400.000). Isinya 110 jenis produk dalam 11 kategori kebutuhan usaha & rumah tangga (beras, gas, oli, busi, kopi, semen, pakan ayam, bibit buah, kardus, suku cadang alat, kain, obat/jamu, galon/filter/segel air, dan lain-lain; daftar lengkap di panel toko). Pembeli datang sesuai kebutuhan asli, tidak terus-menerus: pemilik usaha berjalan belanja produk bahan hanya saat stok usahanya menipis (jumlah mengisi target sekitar 3 hari), keluarga warga belanja kebutuhan rumah tangga bergiliran tiap 4-7 hari, maks 4 keluarga/hari. Harga menyesuaikan terbatas, maks 1,4x grosir kota, agar ekonomi seimbang jangka panjang. Refill: beli grosir murah di kota (panel Toko Serba Ada saat di kota), atau rekrut 1 karyawan khusus toko bergaji Rp90.000/hari yang melayani pembeli, refill rak, dan pergi refill ke kota naik bus dari Terminal saat stok benar-benar menipis.'],
['Cooldown usaha','Produksi, layanan manual, dan hasil besar dibatasi per hari agar seimbang. Tombol menampilkan sisa cooldown; tunggu sampai siap lagi.'],
]},
{id:'desa',judul:'Desa & Kota',ikon:'✦',items:[
['Desa Sukamaju','Desa besar dengan permukiman, pasar, sawah, kebun teh, sungai, hutan, tambang, pantai, gunung, danau, balai desa, masjid besar, puskesmas, SD, terminal, bank desa, bengkel, homestay, hajatan, pos ronda, perumahan dan ruko baru dengan lahan kosong. Tiap bangunan ada jalur jalannya.'],
['Kota Sebelah','Mal 2 lantai, kantor, bank, RS, sekolah, kampus, hotel, apartemen, kos kota, pasar modern, minimarket 24 jam, bengkel kota, dealer, stasiun, taman danau, plaza acara. Barang langka kota bisa dijual lagi di desa untuk untung.'],
['Tidur di kota','Hotel Asri, kos kota, atau apartemen sendiri. Pengingat jam 22.00 di kota mengarahkan ke tempat tidur terdekat.'],
['Cuaca & musim','Musim kemarau/hujan berganti tiap 10 hari. Hujan menyiram tanaman, sungai bisa banjir (jauhi tepi sungai saat banner peringatan), sumur terbatas saat kemarau.'],
]},
{id:'mabar',judul:'Mabar Online',ikon:'◎',items:[
['Bikin / masuk kode','Tekan tombol Mabar, lalu Bikin kode untuk dapat kode 6 karakter, bagikan ke teman. Teman menekan Mabar, memasukkan kode yang sama, lalu Masuk kode.'],
['Main bareng','Karakter teman terlihat realtime dengan nama di atas kepala. Chat dan emote cepat ada di panel Mabar. Rumah teman tampil berjajar di lahan mabar, NPC sama untuk semua pemain (diatur host room). Uang, barang, dan simpanan tetap lokal di HP masing-masing.'],
['Chat','Tulis teks chat di panel Mabar lalu Kirim chat. Tekan Keluar untuk meninggalkan room.'],
]},
{id:'simpan',judul:'Simpan, Pengaturan & Bantuan',ikon:'⚙',items:[
['Simpanan','Game tersimpan otomatis di perangkat ini. Jangan hapus data situs/aplikasi agar simpanan tidak hilang. Update versi baru instal timpa, data tetap utuh.'],
['Ekspor / impor data','Pengaturan → Ekspor Data menyimpan berkas JSON cadangan; Impor Data memulihkannya (menimpa simpanan sekarang setelah konfirmasi). Gunakan sebelum ganti HP.'],
['Pengaturan','Suara, musik, suasana, efek, grafis Hemat/Sedang/Tinggi, mesin gambar Canvas/WebGL, penghitung FPS. Canvas disarankan untuk HP kentang. Mode hemat otomatis menyala sendiri bila FPS turun. Bila masih lag, turunkan grafis ke Hemat.'],
['Offline','Setelah sekali dibuka, game bisa dimainkan offline. Mabar online tetap butuh internet.'],
['Tampilan tombol','Tombol hijau adalah aksi utama, cokelat pilihan biasa, merah bata tindakan yang menimpa/menghapus, dan cokelat pudar untuk Tutup/Kembali/Batal. Warna tidak lagi bergantian tanpa makna.'],
['Ikon baru','Semua ikon tombol HUD, nav bawah, pill atas, bar status, dan menu awal memakai Tabler Icons: Hidup tempat tidur, Harian kalender, Desa rumah, Mabar warga, Kucing tapak, Tas tas belanja, Aksi tangan, Lari orang berlari, Jurnal buku catatan, Relasi jabat hati, Milik kunci, Jelajah kompas, Usaha toko.'],
['Map dan tombol kanan','Map desa selalu tampil penuh (ada tanah cadangan di bawah ubin tanah), jadi tidak ada lagi area gelap kosong sebagian. Tombol kanan Hidup, Harian, Tas, dan lainnya sejajar dalam grid dua kolom dengan ukuran sama; Aksi dan Lari lebar penuh di bawahnya.'],
['Bila ada masalah','Tutup tab lama lalu buka lagi untuk versi web terbaru. Bila panel menutupi layar, tekan Tutup/Kembali. Bila tombol tidak bereaksi, dekati lagi objeknya lalu tekan Aksi.'],
]},
];

export function informasiHtml():string{
  const chips=BAGIAN.map(b=>`<button class="info-chip" data-ke="${b.id}">${b.ikon} ${b.judul}</button>`).join('');
  const isi=BAGIAN.map(b=>`<section class="info-bagian" id="info-${b.id}" data-cari="${(b.judul+' '+b.items.map(i=>i.join(' ')).join(' ')).toLowerCase()}"><h3>${b.ikon} ${b.judul}</h3>${b.items.map(([t,d])=>`<div class="info-item"><b>${t}</b><p>${d}</p></div>`).join('')}</section>`).join('');
  return `<div class="info-kepala"><button class="btn tenang info-kembali" id="info-back">Kembali</button><div><h2>Informasi Kampung Life</h2><p>Semua fitur dan cara mainnya. Ketik kata kunci atau ketuk kategori.</p></div></div>
  <input id="info-cari" type="search" aria-label="Cari informasi" placeholder="Cari: nikah, asisten, mancing, mabar…" autocomplete="off">
  <div class="info-chips">${chips}</div>
  <div class="info-isi" id="info-isi">${isi}<p class="info-kosong" id="info-kosong" hidden>Tidak ditemukan. Coba kata lain, mis. nikah, usaha, ikan, rumah.</p></div>`;
}

export function pasangInformasi(root:HTMLElement,kembali:()=>void){
  root.querySelector<HTMLButtonElement>('#info-back')!.onclick=kembali;
  const isi=root.querySelector<HTMLElement>('#info-isi')!;
  root.querySelectorAll<HTMLButtonElement>('.info-chip').forEach(c=>c.onclick=()=>{
    root.querySelectorAll('.info-chip').forEach(x=>x.classList.toggle('aktif',x===c));
    root.querySelector<HTMLElement>('#info-'+c.dataset.ke)?.scrollIntoView({behavior:'smooth',block:'start'});
  });
  const cari=root.querySelector<HTMLInputElement>('#info-cari')!;
  cari.oninput=()=>{
    const kata=cari.value.trim().toLowerCase();let ada=false;
    root.querySelectorAll<HTMLElement>('.info-bagian').forEach(sec=>{
      let cocokBagian=false;
      sec.querySelectorAll<HTMLElement>('.info-item').forEach(it=>{
        const cocok=!kata||it.textContent!.toLowerCase().includes(kata);
        it.hidden=!cocok;if(cocok)cocokBagian=true;
      });
      sec.hidden=!cocokBagian;if(cocokBagian)ada=true;
    });
    root.querySelector<HTMLElement>('#info-kosong')!.hidden=ada;
    isi.scrollTop=0;
  };
}
