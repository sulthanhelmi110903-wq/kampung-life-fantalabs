import {dialog} from './ui';
import {Save,storeSave} from './save';
// Tutorial keliling wajib pemain baru 1.37.0: pemberitahuan awal, lalu pemain
// berjalan sendiri mengelilingi tata letak area desa titik demi titik
// (penanda T di minimap + kartu quest), tiap titik dijelaskan. Selesai dapat
// bekal. Pemain lama tidak dipaksa mengulang.
export const TUR:[string,number,number,string][]=[
 ['Warung & Toko',1360,520,'Warung Bu Sri dan Toko Tani: beli makanan, benih, pupuk, pakan, payung, dan alat. Jaga lapar & hausmu — kalau sampai habis, darah berkurang dan kamu bisa pingsan digotong warga ke puskesmas.'],
 ['Pasar Desa',1290,855,'Pasar Desa: jual hasil tani, ternak, ikan, dan barang kota. Warga antre belanja di sini pagi dan siang.'],
 ['Sawah',700,1120,'Sawah: cangkul, tanam, siram, panen. Petani bekerja di sini; misi harian ditandai ! di minimap.'],
 ['Masjid',690,880,'Masjid: warga ibadah pagi dan sore, anak-anak ngaji sore hari.'],
 ['Balai Desa — KTP & KK',900,2320,'Balai Desa: papan kerja, surat, dan pengurusan KTP wajib. Bila berkeluarga (pasangan/anak), KK wajib dibuat dan diperbarui tiap anak lahir.'],
 ['Puskesmas',800,2460,'Puskesmas: berobat dan imunisasi. Kalau kamu pingsan kelaparan/kehausan, warga menggotongmu ke sini untuk diobati.'],
 ['Sekolah',330,2920,'SD Sukamaju: anak-anak warga sekolah pagi, pulang siang, main sore, ngaji, lalu pulang.'],
 ['Terminal',1050,2895,'Terminal: bus ke Kota Sebelah, ojek desa, dan titik antar paket. Di kota ada mal, bank, kampus, RS, dan grosir bahan usaha.'],
 ['Lahan & Warungmu',2495,2760,'Depan lahan pemain: beli lahan, bangun rumah dan warung di sini. Di samping warung bisa dibangun Toko Serba Ada, ruko besar segala kebutuhan usaha.'],
 ['Perumahan & Usaha Baru',715,5750,'Perumahan baru: 11 usaha (kelontong, bengkel motor, warung kopi, toko bangunan, peternakan telur, kebun buah, jasa antar, sewa alat, toko pakaian, apotek & jamu, dan Depot Air Isi Ulang di ruko Blok I1). Kamu bisa bangun sendiri atau warga membuka usahanya; pelanggan dan pemilik berjalan sungguhan.'],
];
export function makeTutorial(s:Save,say:(t:string)=>void){
  const u=s.usaha,save=()=>storeSave(s);
  const aktif=()=>u.turMulai===1&&u.tur<TUR.length;
  function mulai(){
    if(u.turMulai)return;
    u.turMulai=1;u.tur=0;save();
    dialog('Selamat datang di Kampung Life!',
      `Halo ${s.name.replace(/[<&]/g,'')}! Sebelum bebas bermain, <b>wajib keliling tutorial tata letak area desa</b> (${TUR.length} titik).<br>`+
      `Ikuti penanda <b>T</b> di minimap dan kartu quest di kiri layar, berjalanlah ke tiap titik. Tiap area akan dijelaskan.<br>`+
      `<small>Gerak: analog sisi kiri layar / WASD. Lari: tahan tombol Lari / Shift. Aksi: tombol Aksi / E. Jaga HP, stamina, lapar, dan haus.</small>`,
      [[`Mulai keliling: ${TUR[0][0]}`,()=>say(`Tutorial: jalan ke ${TUR[0][0]}. Ikuti penanda T di minimap.`)]]);
  }
  let cek=0;
  function tick(dt:number){
    if(!aktif())return;
    if((cek+=dt)<.3)return;cek=0;
    const[nama,x,y,info]=TUR[u.tur];
    if(Math.hypot(s.x-x,s.y-y)>95)return;
    u.tur++;save();
    if(u.tur>=TUR.length){
      s.money+=25000;s.earned+=25000;s.food=Math.min(100,s.food+30);s.water=Math.min(100,s.water+30);save();
      dialog('Tutorial selesai!',
        `${info}<br><br><b>Kamu sudah mengelilingi tata letak Desa Sukamaju.</b> Bekal awal Rp25.000 + makan/minum sudah diberikan. Selamat hidup di desa: kerja, bertani, buka usaha, berkeluarga, dan jangan lupa urus KTP di Balai Desa!`,
        [['Mulai hidup di desa',()=>say('Tutorial selesai. Selamat bermain di Kampung Life!')]]);
    }else{
      const berikut=TUR[u.tur];
      dialog(`Tutorial ${u.tur}/${TUR.length}: ${nama}`,
        `${info}<br><br>Titik berikutnya: <b>${berikut[0]}</b> — ikuti penanda T di minimap.`,
        [[`Lanjut ke ${berikut[0]}`,()=>say(`Tutorial: jalan ke ${berikut[0]}.`)]]);
    }
  }
  const target=()=>aktif()?{x:TUR[u.tur][1],y:TUR[u.tur][2]}:undefined;
  const info=()=>aktif()?{judul:'Tutorial Keliling Desa',tujuan:`Ke ${TUR[u.tur][0]}`,n:u.tur,total:TUR.length}:undefined;
  return{mulai,tick,target,info,aktif};
}
