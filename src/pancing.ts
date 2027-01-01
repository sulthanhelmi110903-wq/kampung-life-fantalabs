// Data pancing: ikan, umpan, joran, dan undian hasil tangkapan. Logika murni supaya bisa diuji.
export type Suka='tanaman'|'serangga'|'daging';
export interface Ikan{k:string;n:string;tier:0|1|2|3;air:'S'|'D'|'B';suka:Suka;sell:number}
const slug=(n:string)=>n.toLowerCase().replace(/[^a-z]+/g,'_');
const SUKA:Record<string,Suka>={t:'tanaman',s:'serangga',d:'daging'};
// format: Nama|habitat (S sungai, D dermaga, B keduanya)|makanan (t, s, d)
const grup=(tier:0|1|2|3,harga:number,daftar:string):Ikan[]=>daftar.split(',').map((x,i)=>{const[n,air,m]=x.trim().split('|');return{k:slug(n),n,tier,air:air as Ikan['air'],suka:SUKA[m],sell:harga+(i%5)*[500,1000,4000,10000][tier]}});
export const ikanBaru:Ikan[]=[
 ...grup(0,4200,'Rasbora|S|s,Serinding|S|s,Kapas-kapas|D|t,Lambak|S|t,Kemuring|S|s,Parang-parang|D|d,Selar Air Tawar|D|s,Tembang Rawa|D|t,Bilis Sungai|S|s,Lundu|S|d,Tagih|S|d,Kekek|S|d,Utik|S|s,Ridi|S|s,Pimping|D|t'),
 ...grup(1,12500,'Betta Alam|D|s,Channa Limbata|S|d,Channa Asiatica|D|d,Pacu|D|t,Tinfoil Barb|D|t,Shark Minnow|D|s,Black Ghost|D|d,Elephant Nose|D|s,Knife Fish|D|d,Peacock Bass|D|d,Redtail Catfish|D|d,Tiger Shovelnose|D|d,Arapaima Muda|D|d,Stingray Air Tawar|S|d,Paroon Shark|D|d'),
 ...grup(2,34000,'Channa Maru|S|d,Channa Auranti|S|d,Channa Barca|S|d,Datnioides|D|d,Golden Mahseer|S|t,Blue Mahseer|S|t,King Louhan|D|d,Platinum Koi|D|t,Black Arowana|S|s,Redtail Golden|S|s,Giant Gourami|D|t,Wallago Attu|S|d'),
 ...grup(3,110000,'Arwana Emas Legenda|S|s,Arwana Platinum|S|s,Channa Emas Dewa|S|d,Mahseer Raja Sungai|S|t,Tapah Raksasa|S|d,Belida Raksasa|S|d,Lele Raksasa Mekong|D|d,Arapaima Raksasa|D|d'),
 ...grup(0,4000,'Wader|S|s,Tawes|B|t,Nilem|B|t,Seluang|S|s,Benteur|S|s,Paray|S|s,Genggehek|S|t,Sepat Siam|D|t,Sepat Rawa|D|s,Betok|D|s,Tambakan|D|t,Keting|S|d,Senggiringan|S|d,Julung-julung|D|s,Bilih|D|t,Depik|D|t,Bloso|S|d,Guppy|D|s,Molly|D|t,Platy|D|t,Sumatra|S|s,Kepiat|S|t,Lukas|S|t,Melem|S|t,Brek|S|t,Uceng|S|s,Jeler|S|s,Sapu-sapu|B|t,Payangka|D|d,Kebogerang|S|d'),
 ...grup(1,11000,'Patin|B|d,Baung|S|d,Bawal Air Tawar|D|t,Ikan Mas|D|t,Koan|D|t,Mola|D|t,Hampala|S|d,Lampam|S|t,Salab|S|t,Palau|S|t,Puyau|S|t,Lais|S|d,Belut|B|d,Betutu|B|d,Sili|S|s,Tilan|S|s,Berod|S|s,Lele Dumbo|D|d,Gurami Coklat|D|t,Oskar|D|d,Red Devil|D|d,Koki|D|t,Komet|D|s,Cupang|D|s,Buntal Air Tawar|B|d,Sumpit|S|s,Bogo|S|d,Gerandang|S|d,Rengkik|S|d,Kihung|S|d'),
 ...grup(2,30000,'Jelawat|S|t,Toman|B|d,Belida|S|d,Jambal|S|d,Kelabau|S|t,Semah|S|t,Koi|D|t,Louhan|D|d,Botia|S|s,Pelangi Boeseman|D|s,Manggabai|D|d,Kakap Rawa|B|d,Bulan-bulan|D|d,Jendil|S|d'),
 ...grup(3,90000,'Tapah|S|d,Tambra|S|t,Kancra Dewa|D|t,Arwana Papua|S|s,Aligator|D|d,Siluk Super Merah|D|s')];
const lama:Ikan[]=([['lele',0,'B','d',7000],['nila',0,'B','t',8000],['mujair',0,'B','t',6000],['gabus',1,'S','d',12000],['sidat',2,'S','d',40000],['gurame',2,'D','t',45000],['arwana',3,'B','s',90000]] as const)
 .map(([k,tier,air,m,sell])=>({k,n:k,tier,air,suka:SUKA[m],sell}));
export const semuaIkan=[...lama,...ikanBaru];
export const ikanLangka=semuaIkan.filter(i=>i.tier>=2).map(i=>i.k);
export const TIER=['Biasa','Lumayan','Langka','Legenda'];

export interface Umpan{k:string;n?:string;buy:number;warna:string;suka?:Suka;rare:number}
export const umpanBaru:Umpan[]=[
 {k:'jangkrik',n:'Umpan jangkrik',buy:2500,warna:'#7a5a2a',suka:'serangga',rare:1.3},
 {k:'kroto',n:'Umpan kroto',buy:5000,warna:'#f4ecd0',suka:'serangga',rare:2.4},
 {k:'ulat',n:'Umpan ulat hongkong',buy:3000,warna:'#d8b060',suka:'serangga',rare:1.6},
 {k:'sutra',n:'Umpan cacing sutra',buy:3500,warna:'#e0604a',suka:'serangga',rare:2},
 {k:'roti',n:'Umpan roti',buy:1500,warna:'#e8c488',suka:'tanaman',rare:1},
 {k:'jagungmanis',n:'Umpan jagung manis',buy:2500,warna:'#f0cc3a',suka:'tanaman',rare:1.5},
 {k:'tape',n:'Umpan tape singkong',buy:4500,warna:'#d8d0a0',suka:'tanaman',rare:2.2},
 {k:'keong',n:'Umpan keong',buy:3000,warna:'#8a7a5a',suka:'daging',rare:1.6},
 {k:'ikankecil',n:'Umpan ikan kecil',buy:6000,warna:'#9ab8c8',suka:'daging',rare:3},
 {k:'katak',n:'Umpan katak tiruan',buy:8000,warna:'#5aa03a',suka:'daging',rare:3.6}];
// empat umpan lama tetap ada (harga dan ikon di items.ts)
export const semuaUmpan:Umpan[]=[
 {k:'cacing',buy:1000,warna:'',rare:1},{k:'pelet',buy:2000,warna:'',suka:'tanaman',rare:1},
 {k:'udang',buy:4000,warna:'',suka:'daging',rare:2.8},{k:'lumut',buy:6000,warna:'',suka:'tanaman',rare:4},...umpanBaru];

export interface Joran{k:string;n:string;buy:number;warna:string;zona:number;cepat:number;rare:number}
export const joranBaru:Joran[]=[
 {k:'joran_bambu',n:'Joran bambu',buy:60000,warna:'#c9a050',zona:4,cepat:.9,rare:1.1},
 {k:'joran_fiber',n:'Joran fiber',buy:180000,warna:'#4a8ad0',zona:8,cepat:.75,rare:1.3},
 {k:'joran_karbon',n:'Joran karbon',buy:450000,warna:'#8a5ad0',zona:13,cepat:.6,rare:1.6}];
export const semuaJoran:Joran[]=[{k:'pancing',n:'Pancing',buy:30000,warna:'',zona:0,cepat:1,rare:1},...joranBaru];
/** Joran pilihan bila masih layak, kalau tidak yang terbaik yang dimiliki. */
export const joranAktif=(inv:Record<string,number>,dur:Record<string,number>,pilih:string):Joran|undefined=>{
  const ada=semuaJoran.filter(j=>inv[j.k]>0&&dur[j.k]>0);return ada.find(j=>j.k===pilih)??ada[ada.length-1];
};
const BOBOT=[100,35,8,2];
export function undi(dock:boolean,umpan:string,joran:Joran,hoki:boolean,r=Math.random()):Ikan{
  const u=semuaUmpan.find(x=>x.k===umpan)!,air=dock?'D':'S';
  const daftar=semuaIkan.filter(i=>i.air==='B'||i.air===air);
  // bobot dibagi jumlah spesies per tingkat: peluang tingkat tidak tergantung banyaknya spesies
  const n=[0,1,2,3].map(t=>daftar.filter(i=>i.tier===t).length);
  const w=daftar.map(i=>BOBOT[i.tier]/n[i.tier]*(i.suka===u.suka?3:1)*(i.tier>=2?u.rare*joran.rare*(hoki?1.5:1):1));
  let x=r*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<w.length;i++)if((x-=w[i])<0)return daftar[i];
  return daftar[daftar.length-1];
}
