import type {Save} from './save';
import type {Rect} from './world';
// Perluasan desa 1.35.0: desa 3800x3750 -> 3800x7500 (luas 2x) ke selatan.
// Koordinat lama tidak bergeser (save aman); distrik baru y3750..7500 berupa
// perumahan + ruko tertata grid jalan, banyak lahan kosong, NPC pindah rumah
// dan membuka usaha sendiri, ruko pemain, sumur bor, dan listrik masuk.
export const JALAN_Y=[4100,4700,5300,5900,6500,7100];
export const JALAN_X=[415,1015,1615,2380,2980,3580];
export interface Lot{x:number;y:number;w:number;h:number;jenis:'rumah'|'ruko';blok:string}
const lot=(x:number,y:number,jenis:Lot['jenis'],blok:string):Lot=>({x,y,w:430,h:430,jenis,blok});
// Blok perumahan barat sungai (3 kolom x 5 baris) + blok ruko timur (2 x 5).
// y = alas bangunan; jalan horizontal ada di selatan tiap baris.
export const LOTS:Lot[]=[
  ...[4400,5000,5600,6200,6800].flatMap((y,r)=>[215,715,1315].map((x,c)=>lot(x,y,'rumah',`Perumahan Blok ${'ABCDE'[r]}${c+1}`))),
  ...[4400,5000,5600,6200,6800].flatMap((y,r)=>[2680,3280].map((x,c)=>lot(x,y,'ruko',`Ruko Blok ${'FGHIJ'[r]}${c+1}`))),
];
export interface Pindah{nama:string;usaha:string;lot:number;warna:string;atap:string;layanan:string;harga:number;hasil:string}
export const PINDAH:Pindah[]=[
 {nama:'Bu Sari',usaha:'Guest House Sari',lot:0,warna:'#f0d8e8',atap:'#a03a6a',layanan:'Menginap semalam',harga:60000,hasil:'tidur'},
 {nama:'Pak Dedi',usaha:'Pangkalan Ojek & Tambal Ban',lot:1,warna:'#d8ecf4',atap:'#2a7ac0',layanan:'Tambal ban + antar dekat',harga:25000,hasil:'xp'},
 {nama:'Bidan Rina',usaha:'Klinik & Apotek Rina',lot:2,warna:'#eef4ee',atap:'#2f8a6a',layanan:'Periksa + vitamin',harga:30000,hasil:'sehat'},
 {nama:'Pak Haji Salim',usaha:'Toko Perlengkapan Ibadah',lot:3,warna:'#eef2e4',atap:'#1d6a4a',layanan:'Beli sajadah & kitab',harga:45000,hasil:'xp'},
 {nama:'Mbak Wulan',usaha:'Biro Wisata Wulan',lot:4,warna:'#d8e4f4',atap:'#2a5a8a',layanan:'Paket wisata desa',harga:50000,hasil:'wisata'},
 {nama:'Pak Karman',usaha:'Toko Material Karman',lot:15,warna:'#e8dcc8',atap:'#8a5a2a',layanan:'Beli semen & besi',harga:40000,hasil:'besi'},
 {nama:'Bu Tuti',usaha:'Kedai Teh Tuti',lot:16,warna:'#e4f0d8',atap:'#3a9a6a',layanan:'Teh kebun + gorengan',harga:15000,hasil:'kenyang'},
 {nama:'Mas Rizki',usaha:'Toko Outdoor Rizki',lot:17,warna:'#f4e0c8',atap:'#c6531d',layanan:'Sewa tenda & kompor',harga:35000,hasil:'xp'},
 {nama:'Pak Lurah Muda',usaha:'Kantor Jasa Surat',lot:19,warna:'#d8e4ee',atap:'#2f5a8a',layanan:'Urus surat cepat',harga:20000,hasil:'xp'},
 {nama:'Mbak Nia',usaha:'Bimbel & Toko Buku Nia',lot:20,warna:'#f4d8e4',atap:'#c6458a',layanan:'Les + buku baru',harga:25000,hasil:'xp'},
];
/** NPC pindah bertahap: 1 orang tiap 2 hari sejak distrik baru pertama dilihat. */
export const jumlahPindah=(s:Save)=>s.usaha.desaBaruHari?Math.min(PINDAH.length,1+Math.floor(Math.max(0,s.day-s.usaha.desaBaruHari)/2)):0;
export const sudahPindah=(s:Save,i:number)=>i<jumlahPindah(s);
export const lotPindah=(i:number)=>LOTS[PINDAH[i].lot];
export const RUKO_PEMAIN={x:3280,y:5000};
export const SUMUR_BOR={x:2150,y:5600};
export const GARDU={x:2150,y:6200};
export const lotTerpakai=(s:Save)=>new Set(PINDAH.slice(0,jumlahPindah(s)).map(p=>p.lot));
export function desa3Solids(s:Save):Rect[]{
  const out:Rect[]=[];
  for(let i=0;i<jumlahPindah(s);i++){const l=lotPindah(i);out.push({x:l.x-150,y:l.y-205,w:300,h:198})}
  if(s.usaha.rukoDesa)out.push({x:RUKO_PEMAIN.x-205,y:RUKO_PEMAIN.y-235,w:410,h:228});
  if(s.usaha.sumurBor)out.push({x:SUMUR_BOR.x-70,y:SUMUR_BOR.y-90,w:140,h:84});
  if(s.usaha.listrik)out.push({x:GARDU.x-110,y:GARDU.y-150,w:220,h:144});
  // tiang listrik di tepi jalan distrik baru
  if(s.usaha.listrik)for(const y of JALAN_Y)for(const x of JALAN_X)out.push({x:x-58,y:y-70,w:18,h:18});
  return out;
}
