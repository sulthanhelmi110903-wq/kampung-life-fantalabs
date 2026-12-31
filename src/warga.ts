// Belanja dan Tanya Info khas tiap warga. Logika murni supaya bisa diuji.
import type {Save} from './save';
import {festival,season} from './kalender';
export const penjual:Record<string,string>={'Bu Sri':'warung','Bu Dewi':'warung','Bu Aminah':'pasar','Bu Endang':'bumbu','Mpok Lela':'gorengan','Koh Ahong':'tani','Mas Eko':'bengkel','Pak Slamet':'bengkel','Pak Anwar (Nelayan)':'ikan','Bang Rudi':'ikan'};
const khas:Record<string,string>={
'Bu Sri':'Warung saya jual es teh, kopi, nasi bungkus, dan gorengan. Ikan bakar buatanmu juga saya beli.',
'Pak Darto (Petani)':'Padi butuh air rutin. Cangkul dulu, tanam, siram, baru panen.',
'Bu Aminah':'Hasil kebunmu bisa dijual di lapak pasar. Harga berubah tiap hari, lihat dulu sebelum jual.',
'Pak Polisi':'Saya patroli bergantian di dua titik jalan desa. Dekat terminal, pelan-pelan.',
'Dimas (Siswa)':'Aku sering lupa bawa bekal. Gorengan di warung paling murah.',
'Kakek Wiryo':'Zaman dulu orang memancing di sungai cukup pakai cacing.',
'Bu Ratna (Guru)':'Saya mengajar di SD Sukamaju. Anak-anak bisa kamu temui di sekolah.',
'Siti':'Aku menggambar Desa Sukamaju. Paling susah menggambar masjidnya.',
'Budiman':'Lapangan di selatan ramai kalau sore. Ikut main, ya.',
'Ayu':'Aku baru baca buku tentang ikan. Katanya arwana sangat jarang muncul.',
'Pak Joko':'Saya urus petak irigasi. Isi penyiram bisa di sungai atau sumur.',
'Bu Wati':'Jangan bekerja dengan perut kosong. Bawa nasi bungkus ke sawah.',
'Mas Eko':'Cangkul atau pancing aus? Servis di bengkel Rp5.000.',
'Pak Slamet':'Saya tukang ban. Kalau bawa kendaraan, perhatikan sisa bensin.',
'Pak Herman':'Saya jaga terminal. Jalur bus ada di selatan desa.',
'Mbak Rini':'Kiriman dari kota biasanya saya tunggu di terminal.',
'Pak Udin':'Saya tukang ojek, paling hafal jalan. Lihat peta kecil di pojok layar.',
'Bu Endang':'Saya jual cabai dan tomat. Panen cabaimu juga saya tampung.',
'Koh Ahong':'Benih, pupuk, pakan, dan alat tani ada di toko saya.',
'Mpok Lela':'Gorengan murah mengganjal lapar, es teh menghilangkan haus.',
'Pak Surya (Kades)':'Papan kerja desa ada di balai. Warga rajin, desa maju.',
'Bu Lina':'Koperasi di balai desa melayani tabungan.',
'Pak Made':'Ternak harus diberi pakan tiap hari. Pakan dibeli di toko tani.',
'Mbak Tini':'Bebek dan ayam senang kalau kandangnya diperhatikan. Telurnya laku di pasar.',
'Pak Karjo':'Pohon pisang di kebun bisa dipetik lagi sehari setelah dipanen.',
'Bu Yanti':'Mangga di kebun enak dibuat rujak. Perlu cabai satu.',
'Pak Anwar (Nelayan)':'Umpan udang atau lumut lebih sering memancing ikan langka.',
'Bang Rudi':'Tarik tepat saat penanda di zona hijau. Terlalu cepat, ikan kabur.',
'Mbah Karto':'Di dekat hutan ada batu, besi, dan emas. Emas lama munculnya.',
'Nenek Ijah':'Minum di sumur kalau haus, gratis. Penyiram juga bisa diisi.',
'Agus':'Aku cari kiper. Latihan di lapangan menjelang sore.',
'Fajar':'Tendanganku paling keras sekampung. Stamina habis? Berhenti lari dulu.',
'Bayu':'Aku biasa di lapangan. Sehabis main, enaknya es teh.',
'Bu Dewi':'Saya bantu di warung Bu Sri. Belanja lewat saya juga bisa.',
'Pak Bambang':'Sudah pensiun, tiap hari jalan keliling desa biar sehat.',
'Bu Lastri':'Saya tidak kerja, cuma jalan-jalan dan belanja keperluan rumah.',
'Mbak Wulan':'Saya suka keliling desa cari pemandangan bagus untuk difoto.',
'Mas Dedi':'Hari ini santai, sore nanti nongkrong di saung.',
'Nenek Painem':'Jalan pagi pelan-pelan, mampir sumur, lalu pulang.',
'Pak Tarman':'Saya keliling lihat sawah dan kebun warga, ikut senang.',
'Bu Juminten':'Habis dari pasar, duduk-duduk dulu sebelum pulang.',
'Mas Galih':'Lagi libur, keliling kampung lihat-lihat saja.'};
// per tempat kerja: [kemarau, hujan, kegiatan saat festival]
const tempat:Record<string,[string,string,string]>={
warung:['Kemarau begini es teh cepat habis.','Hujan begini orang cari kopi.','warung menyiapkan jajanan'],
sawah:['Kemarau, petak jangan sampai kering.','Musim hujan, tanaman jarang kehausan.','petani membawa hasil panen'],
pasar:['Kemarau, pembeli datang sejak pagi.','Hujan, dagangan harus ditutup terpal.','pedagang membuka lapak tambahan'],
pos:['Debu jalan tebal, hati-hati.','Jalan licin, jangan berlari sembarangan.','saya mengatur keramaian'],
sekolah:['Panas, halaman sekolah berdebu.','Kalau hujan kami belajar di dalam.','murid SD ikut tampil'],
masjid:['Serambi masjid sejuk saat terik.','Air hujan ini rezeki untuk kebun.','warga berdoa bersama dulu'],
bengkel:['Jalan kering, banyak motor keluar.','Sehabis hujan banyak motor mogok.','bengkel pasang lampu panggung'],
terminal:['Cuaca kering, angkutan lancar.','Hujan, kendaraan sering terlambat.','tamu dari kota berdatangan'],
toko:['Kemarau, penyiram banyak dicari.','Hujan, benih padi paling laku.','toko ikut mendukung acara'],
balai:['Saluran air sedang kami pantau karena kemarau.','Musim hujan, parit desa harus bersih.','balai desa menjadi panitia'],
ternak:['Ternak perlu banyak minum saat kemarau.','Kandang harus tetap kering saat hujan.','peternak memamerkan ternak'],
kebun:['Kebun perlu disiram pagi.','Hujan membuat buah cepat besar.','kebun menyumbang buah'],
kolam:['Ikan malas naik saat terik.','Selepas hujan air keruh, sabar saja.','ada bakar ikan bersama'],
hutan:['Ranting kering gampang dicari.','Jalan hutan licin kalau hujan.','saya menyiapkan kayu obor'],
sumur:['Untung sumur tidak pernah kering.','Air sumur naik kalau sering hujan.','saya memasak untuk panitia'],
lapangan:['Lapangan keras, awas lecet.','Lapangan becek, main ditunda.','lapangan jadi pusat acara'],
bebas:['Jalan-jalan keliling desa enak pagi begini.','Hujan begini enaknya neduh di saung.','ikut meramaikan acara desa']};
const jadwal=(name:string,job:string,h:number,hujan:boolean)=>job==='bebas'?(hujan?'Kalau hujan saya neduh atau pulang.':h<6||h>=18.5?'Sudah waktunya istirahat di rumah.':'Saya berkeliling desa, pindah tempat tiap beberapa jam.'):name==='Bu Sri'?'Siang malam saya urus warung.':hujan?'Kalau hujan saya pulang ke rumah.':h<6||h>=18.5?'Sudah waktunya istirahat di rumah.':name==='Pak Polisi'?'Sampai petang saya masih patroli.':h<16.5?'Sampai pukul 16.30 saya ada di tempat kerja.':'Sore begini saya ke lapangan.';
export function info(s:Save,name:string,job:string,h:number,hujan:boolean){
  const [kering,basah,acara]=tempat[job]??tempat.pasar,f=festival(s.day);
  const konteks=f&&h<22?`Hari ini ${f} di lapangan pukul 16.00-22.00, ${acara}.`:season(s.day)==='Hujan'?basah:kering;
  return `${khas[name]??'Saya warga Desa Sukamaju.'}<br><br>${konteks}<br>${jadwal(name,job,h,hujan)}`;
}
