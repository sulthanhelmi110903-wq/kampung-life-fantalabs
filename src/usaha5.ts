import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import {tex,soft,material,facet,roofTiles,dab,windowPane,hero,BLINK,WORK} from './art';
import {DPR} from './hd';
import type {Rect} from './world';
import type {Nav,P} from './nav';
import {LOTS} from './perluasan';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Usaha baru 1.37.0: 10 usaha (kelontong, bengkel motor, warung kopi, toko
// bangunan, peternakan telur, kebun buah, jasa antar, sewa alat, toko
// pakaian, apotek/jamu) di lot kosong perumahan baru, ditambah 1.39.0 Depot
// Air Isi Ulang di lot ruko Blok I1 (lot 21) sesuai permintaan pemain. Pemain bisa bangun
// sendiri ATAU warga NPC membuka usaha itu (diundang, atau bertahap sendiri
// bila pemain belum membangunnya). NPC pelanggan & pemilik/pengelola berjalan
// sungguhan (pathfinding Nav): pelanggan jalan datang, transaksi hanya saat
// sampai; pemilik jalan beli bahan ke TOKO SERBA ADA pemain (ruko besar di
// depan lahan, samping warung) atau Toko Tani bila toko pemain belum buka,
// lalu jalan pulang mengantar bahan. Toko Serba Ada menjual segala kebutuhan
// usaha, harga menyesuaikan stok & permintaan harian; pemain refill bahan
// dengan beli grosir di kota, dan 1 karyawan khusus toko (gaji lumayan)
// berjalan melayani pembeli, refill rak, dan pergi refill ke kota via
// terminal. Tiap bangunan ada jalur jalan rapi ke jalan grid, tidak dempet.
export interface Bahan{n:string;grosir:number}
export const BAHAN:Record<string,Bahan>={
 sembako:{n:'Sembako, gas & galon',grosir:9000},
 sparepart:{n:'Sparepart & oli motor',grosir:14000},
 kopi:{n:'Kopi, gula & gorengan',grosir:7000},
 material:{n:'Semen, cat & kayu',grosir:16000},
 pakan:{n:'Pakan & vitamin ayam',grosir:8000},
 buah:{n:'Bibit & pupuk buah',grosir:7500},
 paket:{n:'Kardus, lakban & bensin antar',grosir:6000},
 alat:{n:'Suku cadang alat sewa',grosir:12000},
 kain:{n:'Kain & seragam',grosir:11000},
 obat:{n:'Obat & bahan jamu',grosir:10000},
 air:{n:'Galon, filter & segel air',grosir:2500},
};
// 1.42: semua usaha (11 usaha5 + Toko Serba Ada) sampai level 5.
// harga=[bangun,ke Lv2,ke Lv3,ke Lv4,ke Lv5], tiap upgrade ~1,43-1,47x
// upgrade sebelumnya. Manfaat MENURUN: faktor permintaan pelanggan dan
// premium harga jasa kumulatif per level di bawah (indeks=level), target
// stok dibatasi, jadi level 5 tetap untung tanpa inflasi jangka panjang.
export const FAKTOR_DEMAND=[1,1,1.22,1.4,1.55,1.68];
export const PREMIUM_JASA5=[0,0,.10,.18,.24,.29];
export const AMBANG_NPC=[25,70,150,280]; // penjualan kumulatif untuk naik ke Lv2/3/4/5
export interface Def5{k:string;n:string;lot:number;harga:[number,number,number,number,number];warna:string;atap:string;bahan:string[];jasa:[string,number][];desc:string;pemilik:string;baju:string}
export const USAHA5:Def5[]=[
 {k:'kelontong',n:'Toko Kelontong',lot:5,harga:[1100000,1800000,2600000,3800000,5500000],warna:'#f4e4c0',atap:'#2f8a6a',bahan:['sembako'],pemilik:'Bu Tini',baju:'#c0567a',desc:'Sembako, gas LPG, galon air, dan kebutuhan harian warga perumahan.',jasa:[['Paket sembako',45000],['Gas LPG 3kg',22000],['Galon air isi ulang',8000],['Belanja dapur lengkap',75000],['Beras 5kg',65000],['Minyak + gula',42000]]},
 {k:'bengkelmotor',n:'Bengkel Motor',lot:6,harga:[1500000,2400000,3500000,5100000,7400000],warna:'#d8e4ee',atap:'#3a4a6a',bahan:['sparepart'],pemilik:'Mas Rudi',baju:'#3a4a55',desc:'Servis motor, tambal ban, ganti oli, dan sparepart warga.',jasa:[['Servis ringan',60000],['Tambal ban',15000],['Ganti oli',55000],['Servis besar + sparepart',180000],['Ganti busi',35000],['Setel rantai & rem',30000]]},
 {k:'warkop',n:'Warung Kopi',lot:7,harga:[900000,1500000,2200000,3200000,4600000],warna:'#f0dcc0',atap:'#8a5a2a',bahan:['kopi','sembako'],pemilik:'Bang Ucup',baju:'#6a4020',desc:'Kopi tubruk, gorengan hangat, mie rebus, dan wifi nongkrong.',jasa:[['Kopi + gorengan',12000],['Mie rebus telur',18000],['Es kopi susu',15000],['Paket nongkrong wifi',25000],['Teh + pisang goreng',10000],['Nasi kucing',8000]]},
 {k:'bangunan',n:'Toko Bangunan',lot:8,harga:[1800000,2800000,4100000,5900000,8600000],warna:'#e8dcc8',atap:'#8a3a2a',bahan:['material'],pemilik:'Pak Haji Darma',baju:'#5a6a3a',desc:'Semen, cat, kayu, besi, dan bahan renovasi rumah warga.',jasa:[['Semen 1 sak',68000],['Cat tembok 5kg',95000],['Kayu balok',45000],['Paket renovasi kecil',350000],['Pasir 1 gerobak',120000],['Pipa + keran',75000]]},
 {k:'telur',n:'Peternakan Telur',lot:9,harga:[1300000,2100000,3000000,4400000,6400000],warna:'#f4ecd0',atap:'#c98a2a',bahan:['pakan'],pemilik:'Bu Lastri',baju:'#c98a3a',desc:'Ayam petelur, telur segar tiap pagi, distribusi ke warung desa.',jasa:[['Telur 1kg',28000],['Telur 1 krat',52000],['Ayam kampung hidup',65000],['Paket distribusi warung',150000],['Telur 10 butir',18000],['Pakan ayam 5kg',45000]]},
 {k:'kebunbuah',n:'Kebun Buah',lot:10,harga:[1200000,2000000,2900000,4200000,6100000],warna:'#e4f0d8',atap:'#3a9a5a',bahan:['buah'],pemilik:'Pak Karjo',baju:'#4f7d46',desc:'Mangga, durian, alpukat, dan wisata petik buah sendiri.',jasa:[['Mangga 2kg',40000],['Alpukat 1kg',35000],['Durian 1 buah',85000],['Wisata petik buah',50000],['Pisang 1 sisir',25000],['Pepaya 2kg',30000]]},
 {k:'jasaantar',n:'Jasa Antar',lot:11,harga:[1000000,1700000,2500000,3600000,5200000],warna:'#d8ecf4',atap:'#2a7ac0',bahan:['paket'],pemilik:'Mas Dedi',baju:'#2f6f8f',desc:'Kurir desa-kota: antar paket, belanja titipan, dan dokumen.',jasa:[['Antar paket dalam desa',15000],['Antar paket ke kota',45000],['Belanja titipan kota',60000],['Antar dokumen kilat',35000],['Antar belanja pasar',20000],['Antar galon & gas',12000]]},
 {k:'sewaalat',n:'Sewa Alat',lot:12,harga:[1600000,2600000,3800000,5500000,8000000],warna:'#e4e0d8',atap:'#5a5f6a',bahan:['alat','material'],pemilik:'Pak Bambang',baju:'#55606a',desc:'Sewa traktor, tenda hajatan, sound system, dan alat tukang.',jasa:[['Sewa alat tukang/hari',50000],['Sewa tenda hajatan',250000],['Sewa sound system',300000],['Sewa traktor/hari',400000],['Sewa gerobak',35000],['Sewa kursi 50',100000]]},
 {k:'pakaian',n:'Toko Pakaian',lot:13,harga:[1100000,1900000,2800000,4000000,5800000],warna:'#f4d8e4',atap:'#c6458a',bahan:['kain'],pemilik:'Mbak Dewi',baju:'#a03a6a',desc:'Baju harian, seragam sekolah, dan pakaian hajatan warga.',jasa:[['Kaos harian',45000],['Seragam sekolah',95000],['Kemeja/blouse',85000],['Setelan hajatan',180000],['Jilbab',55000],['Celana panjang',110000]]},
 {k:'apotek',n:'Apotek & Jamu',lot:14,harga:[1400000,2300000,3300000,4800000,7000000],warna:'#eef4ee',atap:'#2f8a6a',bahan:['obat'],pemilik:'Mbak Rina',baju:'#2f7a6a',desc:'Obat bebas, vitamin, dan jamu racik tradisional.',jasa:[['Obat flu + vitamin',35000],['Jamu racik segar',20000],['Paket P3K rumah',75000],['Konsultasi + obat',60000],['Vitamin keluarga',45000],['Minyak kayu putih + perban',30000]]},
 {k:'depotair',n:'Depot Air Isi Ulang',lot:21,harga:[1400000,2200000,3200000,4600000,6700000],warna:'#e2f2f8',atap:'#1d7ac0',bahan:['air'],pemilik:'Mas Tirta',baju:'#1d7ac0',desc:'Depot air minum isi ulang di ruko: galon 19L, antar galon ke rumah warga, air kemasan dus, dan langganan antar mingguan. Mesin filter RO + lampu UV, tandon besar, galon dicuci dan disegel tiap isi.',jasa:[['Isi ulang galon 19L',7000],['Isi ulang 2 galon',13000],['Isi ulang + antar dekat',12000],['Langganan antar mingguan',30000],['Air kemasan dus 24',40000],['Galon baru + isi penuh',55000]]},
];

// Katalog produk spesifik Toko Serba Ada: 11 kategori x 10 = 110 jenis produk.
// NPC membeli produk yang sesuai kebutuhan usahanya / rumah tangganya, bukan
// kategori acak. Stok tetap dihitung per kategori (paket bahan), produk yang
// dibeli tercatat di label aktor, log, dan toast.
export const PRODUK:Record<string,string[]>={
 sembako:['Beras','Minyak goreng','Gula pasir','Tepung terigu','Telur ayam','Mie instan','Gas LPG 3kg','Galon air','Susu UHT','Bumbu dapur'],
 sparepart:['Oli motor','Busi','Kampas rem','Ban dalam','Rantai motor','Aki motor','Lampu motor','Filter udara','Shockbreaker','Kabel gas'],
 kopi:['Biji kopi','Kopi bubuk','Gula aren','Susu kental manis','Tepung gorengan','Minyak goreng','Pisang raja','Singkong','Mie rebus','Telur ayam'],
 material:['Semen','Pasir','Batu bata','Cat tembok','Kayu balok','Besi beton','Paku','Seng atap','Keramik','Pipa PVC'],
 pakan:['Pakan ayam petelur','Jagung giling','Dedak halus','Vitamin ayam','Vaksin ayam','Grit kalsium','Sekam alas','Tempat minum ayam','Obat ayam','Bibit ayam'],
 buah:['Bibit mangga','Bibit alpukat','Bibit durian','Pupuk organik','Pupuk NPK','Pestisida nabati','Polybag','Keranjang buah','Tali rafia','Bibit pepaya'],
 paket:['Kardus paket','Lakban','Bubble wrap','Plastik paket','Label pengiriman','Bensin antar','Ban kurir','Oli kurir','Tas kurir','Meterai'],
 alat:['Mata bor','Batu gerinda','Kabel sound','Lampu tenda','Terpal','Tali tambang','Oli traktor','Ban traktor','Kunci pas','Suku cadang genset'],
 kain:['Kain katun','Kain batik','Seragam SD','Celana panjang','Kemeja','Jilbab','Benang jahit','Kancing','Resleting','Hanger'],
 obat:['Obat flu','Vitamin C','Minyak kayu putih','Jamu kunyit asam','Jahe merah','Madu','Perban','Antiseptik','Masker','Termometer'],
 air:['Galon kosong 19L','Tutup galon','Segel galon','Filter karbon','Membran RO','Lampu UV','Tandon air','Selang food grade','Air kemasan dus','Dispenser galon'],
};
export const TOTAL_PRODUK=Object.values(PRODUK).reduce((a,v)=>a+v.length,0);
// Permintaan pelanggan per hari per usaha (kebutuhan asli warga desa, bukan
// spawn tanpa batas): total ~48 pelanggan/hari bila 11 usaha buka, tersebar
// 07.00-19.30. Kuota naik terbatas oleh level (faktor menurun x1..x1,68) dan reputasi (maks +20%)
// lalu berhenti — tidak tumbuh tanpa batas, ekonomi jangka panjang seimbang.
export const DEMAND_HARI:Record<string,number>={kelontong:7,bengkelmotor:3,warkop:8,bangunan:2,telur:5,kebunbuah:4,jasaantar:4,sewaalat:2,pakaian:3,apotek:4,depotair:6};
export const TOKO={x:2860,y:2665}; // depan lahan pemain, samping warung (2495,2665)
export const TOKO_HARGA=[2500000,3500000,5000000,7200000,10400000]; // bangun + ke Lv2..5, ~1,44x per upgrade
export const TOKO_KAP=[0,40,80,140,190,240]; // kapasitas/kategori per level, tambahan menurun
export const GAJI_TOKO=90000; // karyawan khusus toko: gaji lumayan
export const USAHA5_SOLIDS=(u:Save['usaha']):Rect[]=>[
 ...USAHA5.filter(d=>(u.u5owner[d.k]??0)>0).map(d=>{const l=LOTS[d.lot];return{x:l.x-150,y:l.y-205,w:300,h:198}}),
 ...(u.toko?[{x:TOKO.x-235,y:TOKO.y-305,w:470,h:298}]:[]),
];
const pos5=(d:Def5)=>LOTS[d.lot];
const depan5=(d:Def5)=>({x:pos5(d).x,y:pos5(d).y+58});
const depanToko=()=>({x:TOKO.x,y:TOKO.y+62});
export function makeUsaha5(sc:Phaser.Scene,s:Save,say:(t:string)=>void,nav?:Nav){
  const u=s.usaha,save=()=>storeSave(s);
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const advance=(min:number)=>{s.minutes+=min;while(s.minutes>=1440){s.minutes-=1440;s.day++}};
  if(!u.u5hari){u.u5hari=s.day;save()}
  const owner=(d:Def5)=>u.u5owner[d.k]??0; // 0 kosong, 1 pemain, 2 NPC
  const lvl=(d:Def5)=>u.u5lvl[d.k]??0;
  const stok=(d:Def5)=>u.u5stok[d.k]??0;
  const papan=(x:number,y:number,t:string,bg='#5b381c')=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:bg,padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  // harga Toko Serba Ada menyesuaikan: stok menipis naik, melimpah turun,
  // permintaan harian per kategori berubah tiap hari
  const hash01=(seed:string)=>{let h=2166136261;for(const ch of seed){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return((h>>>0)%10000)/10000};
  // Harga toko dibatasi agar tidak inflasi jangka panjang: margin dasar 22%
  // di atas grosir kota, kelangkaan maks +12%, permintaan harian -2%..+4%,
  // total tidak pernah lebih dari 1,4x harga grosir.
  const hargaToko=(cat:string)=>{
    const st=u.tokoStok[cat]??0,kap=TOKO_KAP[u.toko]||40;
    const langka=st<=5?1.12:st<kap*.3?1.06:st>kap*.85?.96:1;
    const minta=.98+hash01(cat+'-'+s.day)*.06;
    const harga=BAHAN[cat].grosir*Math.min(1.4,1.22*langka*minta);
    return Math.max(500,Math.round(harga/500)*500);
  };
  const totalStokToko=()=>Object.keys(BAHAN).reduce((a,c)=>a+(u.tokoStok[c]??0),0);
  // ---- ekonomi permintaan nyata (anti-inflasi) ----
  const demandKuota=(d:Def5)=>{
    const dasar=DEMAND_HARI[d.k]??4;
    const level=FAKTOR_DEMAND[Math.min(5,lvl(d))];
    const reputasi=1+Math.min(100,Math.max(0,s.p5.rep))/500; // maks +20%
    const variasi=.85+hash01(d.k+'-demand-'+s.day)*.3; // 0,85..1,15 per hari
    return Math.max(1,Math.round(dasar*level*reputasi*variasi));
  };
  const demandReset=()=>{if(u.u5demandDay!==s.day){u.u5demandDay=s.day;u.u5demand={};save()}};
  const demandPakai=(d:Def5)=>{demandReset();return u.u5demand[d.k]??0};
  // bahan terpakai per layanan sebanding nilai pekerjaan: layanan besar
  // memakai bahan lebih banyak, jadi laba tidak meledak dari 1 unit bahan.
  const unitJasa=(d:Def5,harga:number)=>Math.max(1,Math.min(8,Math.round(harga/(BAHAN[d.bahan[0]].grosir*2.6))));
  const pilihJasa=(d:Def5)=>{
    const cocok=d.jasa.filter(([,harga])=>stok(d)>=unitJasa(d,harga));
    if(!cocok.length)return undefined;
    const bobot=(harga:number)=>harga<=15000?34:harga<=30000?26:harga<=60000?20:harga<=100000?12:harga<=200000?6:2;
    let r=Math.random()*cocok.reduce((a,[,harga])=>a+bobot(harga),0);
    for(const j of cocok){r-=bobot(j[1]);if(r<=0)return j}
    return cocok[0];
  };
  // target stok usaha = kebutuhan ~3 hari, titik pesan ulang = kebutuhan ~1 hari
  const stokTargetUsaha=(d:Def5)=>Math.min(56,Math.max(16,Math.round(demandKuota(d)*4)+[0,0,4,7,9,11][Math.min(5,lvl(d))])); // target stok dibatasi, tambahan per level menurun
  const titikPesanUlang=(d:Def5)=>Math.max(6,Math.ceil(demandKuota(d)*1.6));
  // produk spesifik yang dibeli usaha: 2-4 jenis sesuai kategorinya, bergilir harian
  const produkUsaha=(d:Def5,cat:string,qty:number)=>{
    const daftar=PRODUK[cat]??[BAHAN[cat].n];
    const mulai=Math.floor(hash01(d.k+'-'+cat+'-'+s.day)*daftar.length);
    const jenis=Math.min(daftar.length,Math.max(2,Math.min(4,Math.ceil(qty/4))));
    return Array.from({length:jenis},(_,i)=>daftar[(mulai+i)%daftar.length]);
  };
  // kebutuhan bahan per kategori per hari dari semua usaha yang buka (untuk refill toko)
  const kebutuhanKategori=(cat:string)=>USAHA5.filter(d=>owner(d)&&d.bahan[0]===cat)
    .reduce((a,d)=>a+demandKuota(d)*2.2,0);
  // ---- visual bangunan 11 usaha: berlapis, etalase, papan nama, jalur jalan
  // 1.40 anti-lag: jalur jalan per lot (bukan satu Graphics se-desa) agar
  // culling menyembunyikan jalur lot jauh; dulu 11 lot + toko diputar ulang
  // perintah gambarnya tiap frame di mana pun pemain berada.
  for(const d of USAHA5){
    const l=pos5(d),jalan=sc.add.graphics().setDepth(2);
    // jalur jalan rapi: paving depan + cabang ke jalan grid selatan lot
    jalan.fillStyle(0xb08a54).fillRect(l.x-170,l.y+18,340,44);
    jalan.fillStyle(0xc49a58).fillRect(l.x-34,l.y+62,68,238);
    jalan.fillStyle(0xdcb878).fillRect(l.x-20,l.y+62,40,238);
    jalan.fillStyle(0x8d8779);
    for(let y=l.y+76;y<l.y+296;y+=36){jalan.fillCircle(l.x-42,y,6);jalan.fillCircle(l.x+42,y+18,6)}
    for(let x=l.x-150;x<l.x+160;x+=38)jalan.fillEllipse(x,l.y+40,26,12,10);
    tex(sc,'u5-'+d.k,340,260,c=>{
      soft(c,170,246,152,13);
      c.fillStyle=d.warna;c.fillRect(34,104,272,132);material(c,34,104,272,132,'bata');facet(c,34,104,272,132);
      c.fillStyle='#c9b088';c.fillRect(26,230,288,12);
      roofTiles(c,14,46,312,66,d.atap);
      windowPane(c,52,140,52,58,d.atap+'99',true);windowPane(c,236,140,52,58,d.atap+'99',true);
      c.fillStyle='#6a4526';c.fillRect(146,166,48,70);material(c,146,166,48,70,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(186,204,4,0,7);c.fill();
      // etalase kaca berisi barang warna-warni
      c.fillStyle='#2f5a44';c.fillRect(52,202,64,34);material(c,52,202,64,34,'kaca');
      for(let k=0;k<8;k++)dab(c,62+(k%4)*15,212+Math.floor(k/4)*15,6,5,['#e8b63a','#d4503c','#5aa7c9','#7ac05a'][k%4]);
      c.fillStyle='#7a4e28';c.fillRect(228,208,58,28);for(let k=0;k<4;k++)dab(c,238+k*13,206,7,6,'#8cc24b');
      if(d.k==='depotair'){
        // tandon air besar di samping + deretan galon penuh/kosong + keran isi
        c.fillStyle='#1d7ac0';c.beginPath();c.roundRect(282,118,44,104,10);c.fill();material(c,282,118,44,104,'kaca');
        c.fillStyle='#7ac0e8';c.fillRect(288,132,10,82);c.fillStyle='#0f4a73';c.font='bold 11px Verdana';c.textAlign='center';c.fillText('TANDON',304,112);
        const galon=(gx:number,gy:number,penuh:boolean)=>{c.fillStyle=penuh?'#7ac0e8':'#d8ecf4';c.beginPath();c.roundRect(gx,gy,20,30,6);c.fill();c.fillStyle='#1d7ac0';c.fillRect(gx+6,gy-6,8,7);c.fillStyle='#ffffff88';c.fillRect(gx+3,gy+4,5,20)};
        for(let k=0;k<4;k++)galon(46+k*26,206,true);
        for(let k=0;k<3;k++)galon(206+k*26,206,k<2);
        c.fillStyle='#0f4a73';c.fillRect(120,150,100,24);c.fillStyle='#fff';c.font='bold 13px Verdana';c.fillText('ISI ULANG 19L',170,166);
        for(let k=0;k<3;k++){c.fillStyle='#8d99a6';c.fillRect(132+k*34,178,6,18);c.beginPath();c.arc(135+k*34,200,5,0,7);c.fill()}
      }
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(44,74,252,36,6);c.fill();c.fillStyle='#f6e3b0';c.fillRect(49,79,242,26);
      c.fillStyle='#3d220d';c.font='bold 16px Verdana';c.textAlign='center';c.fillText(d.n.toUpperCase(),170,98,234);
      if(lvl(d)>=2){c.fillStyle='#f0c430';c.font='bold 13px Verdana';c.fillText('★'.repeat(lvl(d)-1)+' LEVEL '+lvl(d)+' '+'★'.repeat(lvl(d)-1),170,64)}
      if(u.listrik){c.fillStyle='#ffd34d';c.beginPath();c.arc(170,128,7,0,7);c.fill();dab(c,170,128,20,12,'#ffd34d',.28)}
    },DPR);
    if(owner(d))sc.add.image(l.x,l.y,'u5-'+d.k).setOrigin(.5,.97).setDepth(l.y).setScale(1/DPR);
    else{const g0=sc.add.graphics().setDepth(l.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(l.x+8,l.y+4,150,16,10);
      g0.fillStyle(0x9a7a44).fillEllipse(l.x,l.y-8,240,70,10);g0.fillStyle(0x6a4526);
      for(const dx of[-110,110])g0.fillRect(l.x+dx-3,l.y-62,6,62);
      g0.fillStyle(0xc6452e).fillTriangle(l.x-107,l.y-62,l.x-74,l.y-51,l.x-107,l.y-40)}
    papan(l.x,l.y+88,owner(d)?`${d.n} · ${owner(d)===1?s.name.replace(/[<&]/g,''):d.pemilik} · Lv${lvl(d)}`:`LAHAN ${d.n.toUpperCase()} · kamu / warga bisa buka`);
  }
  // ---- TOKO SERBA ADA: ruko besar 2 lantai di depan lahan, samping warung
  {
    // paving depan + jalur ke jalan utama dipecah per segmen 320px (culling)
    const paving=sc.add.graphics().setDepth(2);
    paving.fillStyle(0xb08a54).fillRect(TOKO.x-250,TOKO.y+22,500,48);
    paving.fillStyle(0x8d8779);
    for(let x=TOKO.x-230;x<TOKO.x+240;x+=42)paving.fillEllipse(x,TOKO.y+46,28,13,10);
    for(let y0=TOKO.y+70;y0<2950;y0+=320){const jalan=sc.add.graphics().setDepth(2),y1=Math.min(2950,y0+320);
      jalan.fillStyle(0xc49a58).fillRect(TOKO.x-38,y0,76,y1-y0);
      jalan.fillStyle(0xdcb878).fillRect(TOKO.x-22,y0,44,y1-y0);
      jalan.fillStyle(0x8d8779);
      for(let y=y0+16;y<y1-10;y+=36){jalan.fillCircle(TOKO.x-46,y,6);jalan.fillCircle(TOKO.x+46,y+18,6)}}
    tex(sc,'toko-serba-'+u.toko,560,400,c=>{
      soft(c,280,386,258,16);
      // badan ruko 2 lantai
      c.fillStyle='#f2e2bd';c.fillRect(40,120,480,252);material(c,40,120,480,252,'bata');facet(c,40,120,480,252);
      c.fillStyle='#c9b088';c.fillRect(30,366,500,14);
      roofTiles(c,16,58,528,74,'#2a6a8a');
      // lantai 2: jendela berjajar + balkon
      for(let i=0;i<5;i++)windowPane(c,66+i*92,142,58,62,'#2a6a8a99',true);
      c.fillStyle='#7a4e28';c.fillRect(48,212,464,10);
      for(let x=56;x<512;x+=18)c.fillRect(x,196,5,18);
      // papan nama besar
      c.fillStyle='#123a52';c.beginPath();c.roundRect(70,84,420,48,8);c.fill();
      c.fillStyle='#ffd34d';c.font='bold 30px Verdana';c.textAlign='center';c.fillText('TOKO SERBA ADA',280,118,400);
      c.fillStyle='#fff3d0';c.font='bold 14px Verdana';c.fillText('segala kebutuhan usaha · harga menyesuaikan',280,146,400);
      // etalase kaca lebar lantai 1 + rak barang
      c.fillStyle='#274b3a';c.fillRect(56,238,448,104);material(c,56,238,448,104,'kaca');
      const warna=['#e8b63a','#d4503c','#5aa7c9','#7ac05a','#c98ac0','#e87a3a'];
      for(let r=0;r<3;r++){c.fillStyle='#5b381c';c.fillRect(64,268+r*26,432,5);
        for(let k=0;k<16;k++){c.fillStyle=warna[(k+r*3)%6];c.fillRect(72+k*27,246+r*26,18,20)}}
      c.fillStyle='#ffffff55';c.beginPath();c.moveTo(90,342);c.lineTo(190,238);c.lineTo(240,238);c.lineTo(140,342);c.closePath();c.fill();
      // pintu tengah + kanopi
      c.fillStyle='#6a4526';c.fillRect(252,286,56,86);material(c,252,286,56,86,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(298,332,4,0,7);c.fill();
      c.fillStyle='#c6452e';for(let i=0;i<8;i++){c.fillStyle=i%2?'#f6e3b0':'#c6452e';c.fillRect(48+i*58,226,58,16)}
      // gudang samping + tumpukan kardus/galion
      c.fillStyle='#8a6238';c.fillRect(452,300,58,72);material(c,452,300,58,72,'papan');
      c.fillStyle='#3d220d';c.font='bold 12px Verdana';c.fillText('GUDANG',481,292);
      for(let k=0;k<4;k++){c.fillStyle='#b08a54';c.fillRect(60+k*30,344,26,26);c.strokeStyle='#7a5a30';c.strokeRect(60+k*30,344,26,26)}
      for(let k=0;k<3;k++){c.fillStyle='#7ac0e8';c.beginPath();c.roundRect(420+k*24,338,18,32,6);c.fill()}
      if(u.toko>=2){c.fillStyle='#ffd34d';c.font='bold 15px Verdana';c.fillText(`★ RUKO LEVEL ${u.toko} ★`,280,52)}
    },DPR);
    if(u.toko)sc.add.image(TOKO.x,TOKO.y,'toko-serba-'+u.toko).setOrigin(.5,.97).setDepth(TOKO.y).setScale(1/DPR);
    else{const g0=sc.add.graphics().setDepth(TOKO.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(TOKO.x+8,TOKO.y+4,220,20,10);
      g0.fillStyle(0x9a7a44).fillEllipse(TOKO.x,TOKO.y-8,420,90,10);g0.fillStyle(0x6a4526);
      for(const dx of[-200,200])g0.fillRect(TOKO.x+dx-3,TOKO.y-70,6,70);
      g0.fillStyle(0xc6452e).fillTriangle(TOKO.x-197,TOKO.y-70,TOKO.x-158,TOKO.y-58,TOKO.x-197,TOKO.y-46)}
    papan(TOKO.x,TOKO.y+96,u.toko?`TOKO SERBA ADA ${s.name.replace(/[<&]/g,'')} · ruko Lv${u.toko} · stok ${totalStokToko()}`:'LAHAN TOKO SERBA ADA · depan lahan, samping warung');
  }
  // ================= aktor berjalan sungguhan =================
  interface Tahap{x:number;y:number;label:string;kerja:number;aksi?:()=>void;sembunyi?:boolean}
  interface Aktor{img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;x:number;y:number;baju:string;hair:number;nama:string;
    tahap:Tahap[];path:P[];fase:'jalan'|'kerja'|'diam';kerjaT:number;diamT:number;speed:number;patroli?:()=>Tahap[];mati?:boolean;labelKini?:string;sembunyi?:boolean}
  const aktor:Aktor[]=[];
  const keyA=(a:Aktor,dir:number,f:number)=>{const k=`u5a_${a.baju}_${a.hair}_${dir}${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,f,a.baju,'#3a3f6a','',a.hair),DPR);return k};
  function buatAktor(nama:string,x:number,y:number,baju:string,hair:number,speed=190):Aktor{
    const a:Aktor={img:undefined as never,label:undefined as never,x,y,baju,hair,nama,tahap:[],path:[],fase:'diam',kerjaT:0,diamT:1,speed};
    a.img=sc.add.image(x,y,keyA(a,0,0)).setOrigin(.5,.91).setScale(1/DPR).setDepth(y);
    a.label=sc.add.text(x,y-118,nama,{fontFamily:'Verdana',fontSize:'11px',color:'#ffedb8',backgroundColor:'#2f4a3a',padding:{x:5,y:2}}).setOrigin(.5).setDepth(y+40);a.labelKini=nama;
    aktor.push(a);return a;
  }
  function antre(a:Aktor,tahap:Tahap[]){a.tahap.push(...tahap);if(a.fase==='diam')mulaiTahap(a)}
  function mulaiTahap(a:Aktor){
    const th=a.tahap[0];if(!th){a.fase='diam';a.diamT=2+Math.random()*3;a.labelKini=a.nama;return}
    a.fase='jalan';a.path=nav?nav.path([a.x,a.y],[th.x,th.y]):[[th.x,th.y]];
    a.labelKini=`${a.nama} · ${th.label}`;
  }
  function tickAktor(a:Aktor,dt:number){
    if(!a.img.scene||!a.label.scene)return; // objek scene lama setelah restart (1.40)
    let dir=0,f=0;
    if(a.fase==='jalan'){
      const th=a.tahap[0];
      while(a.path.length&&Math.hypot(a.path[0][0]-a.x,a.path[0][1]-a.y)<=5)a.path.shift();
      if(!a.path.length){a.fase='kerja';a.kerjaT=th.kerja;a.sembunyi=!!th.sembunyi;
        a.labelKini=`${a.nama} · ${th.label}`}
      else{const[tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),step=Math.min(dist,a.speed*dt);
        a.x+=dx/dist*step;a.y+=dy/dist*step;
        dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);f=1+2*(Math.floor(sc.time.now/170)%4)}
    }else if(a.fase==='kerja'){
      f=Math.floor(sc.time.now/900)%3===2?BLINK:WORK+(Math.floor(sc.time.now/450)%2);
      if((a.kerjaT-=dt)<=0){const th=a.tahap.shift()!;th.aksi?.();save();
        a.sembunyi=false;mulaiTahap(a)}
    }else{ // diam: patroli titik kecil / tugas berikutnya
      f=Math.floor(sc.time.now/2600+a.x)%5===4?BLINK:0;
      if((a.diamT-=dt)<=0){const t=a.patroli?.();if(t?.length)antre(a,t);else a.diamT=3}
    }
    // 1.40 anti-lag: aktor jauh dari pemain tidak digambar/diupdate teksturnya
    const seen=!a.sembunyi&&Math.abs(a.x-s.x)<760&&Math.abs(a.y-s.y)<560;
    a.img.setVisible(seen);a.label.setVisible(seen);
    if(!seen)return;
    if(a.labelKini&&a.label.text!==a.labelKini)a.label.setText(a.labelKini);
    const key=keyA(a,dir,f);
    if(a.img.texture.key!==key)a.img.setTexture(key);
    a.img.setPosition(a.x,a.y).setDepth(a.y);
    a.label.setPosition(a.x,a.y-118).setDepth(a.y+40);
  }
  // ---- transaksi ----
  const earn5=(d:Def5,n:number,why:string)=>{
    u.u5pend[d.k]=(u.u5pend[d.k]??0)+n;u.u5jual[d.k]=(u.u5jual[d.k]??0)+1;
    if(owner(d)===1){s.money+=n;s.earned+=n;log(`${why} +${rp(n)}`)}
  };
  const hargaJasa5=(d:Def5,harga:number)=>Math.round(harga*(1+PREMIUM_JASA5[Math.min(5,lvl(d))])/500)*500;
  const jualKePelanggan=(d:Def5)=>{
    const jasa=pilihJasa(d);if(!jasa)return; // stok tidak cukup untuk layanan apa pun: tidak ada transaksi
    const[jn,harga]=jasa;
    u.u5stok[d.k]=stok(d)-unitJasa(d,harga);
    const bayar=hargaJasa5(d,harga);
    earn5(d,bayar,`${d.n}: ${jn}`);
    if(owner(d)===1&&Math.hypot(s.x-pos5(d).x,s.y-pos5(d).y)<700)say(`Pelanggan ${d.n.toLowerCase()} (${jn}): +${rp(bayar)}.`);
  };
  // pemilik/pengelola tiap usaha: patroli depan usaha, jalan beli bahan saat stok menipis
  const pemilik=new Map<string,Aktor>();
  const gagalRestock=new Map<string,number>(); // menit game terakhir gagal belanja (stok toko/uang kosong)
  for(const d of USAHA5){
    if(owner(d)!==2)continue; // usaha pemain diurus pekerja tetapnya (panel Pekerja Semua Usaha)
    const dp=depan5(d);
    const a=buatAktor(owner(d)===1?`Pengelola ${d.n}`:d.pemilik,dp.x,dp.y,d.baju,USAHA5.indexOf(d)%4,235);
    pemilik.set(d.k,a);
    a.patroli=()=>{
      const jam=s.minutes/60;
      if(jam<6||jam>=21)return[{x:dp.x+175,y:dp.y+10,label:'pulang ke rumah di belakang usaha',kerja:6}];
      const sudahHariIni=(u.u5restock[d.k]??0)===s.day;
      const darurat=stok(d)<=0&&(s.day*1440+s.minutes-(gagalRestock.get(d.k)??-9999))>=180;
      // jadwal berangkat belanja bergiliran 06.30-11.00 per usaha dan maks
      // 2 pemilik belanja bersamaan, agar pembeli tidak menumpuk di toko
      const slotBelanja=390+hash01(d.k+'-belanja-'+s.day)*270;
      const sedangBelanja=aktor.filter(x=>x!==a&&x.fase!=='diam'&&x.label.text.includes('jalan beli')).length;
      if(stok(d)<=titikPesanUlang(d)&&(!sudahHariIni||darurat)&&(darurat||s.minutes>=slotBelanja)&&sedangBelanja<2){
        u.u5restock[d.k]=s.day;save();return tripBahan(d,a);
      }
      const titik=[[0,0],[-90,26],[90,26],[-50,52],[50,52],[0,80]];
      const[ox,oy]=titik[Math.floor(Math.random()*titik.length)];
      return[{x:dp.x+ox,y:dp.y+oy,label:`melayani & merawat ${d.n.toLowerCase()}`,kerja:3+Math.random()*3}];
    };
  }
  function tripBahan(d:Def5,a:Aktor):Tahap[]{
    const cat=d.bahan[0];
    // jumlah belanja sesuai kebutuhan asli: isi sampai target stok ~3 hari,
    // bukan paket tetap berulang-ulang
    const pack=Math.max(1,Math.min(24+[0,0,2,4,6,8][Math.min(5,lvl(d))],stokTargetUsaha(d)-stok(d)));
    const produk=produkUsaha(d,cat,pack);
    const keToko=u.toko>0;
    const tujuan=keToko?depanToko():{x:1665,y:545};
    const namaTujuan=keToko?'Toko Serba Ada':'Toko Tani';
    let terbeli=0;
    return[
      {x:tujuan.x,y:tujuan.y,label:`jalan beli ${produk.join(', ')} ke ${namaTujuan}`,kerja:3.5,aksi:()=>{
        if(keToko){
          const ada=u.tokoStok[cat]??0;terbeli=Math.min(pack,ada);
          if(terbeli>0){const bayar=terbeli*hargaToko(cat);
            u.tokoStok[cat]=ada-terbeli;u.tokoPend+=bayar;u.tokoJual++;
            if(owner(d)===1){ // usaha pemain beli di toko pemain: uang berputar, modal bahan tercatat
              if(s.money<bayar){terbeli=0;u.tokoStok[cat]=ada;u.tokoPend-=bayar;return}
              s.money-=bayar;s.spent+=bayar;u.u5modal[d.k]=(u.u5modal[d.k]??0)+bayar;
              s.money+=bayar;s.earned+=bayar;log(`Bahan ${d.n} dari Toko Serba Ada ${rp(bayar)} (masuk toko)`);
            }else{ // NPC bayar ke toko pemain: pemasukan nyata
              s.money+=bayar;s.earned+=bayar;u.u5modal[d.k]=(u.u5modal[d.k]??0)+bayar;
              log(`${d.pemilik} belanja ${produk.join(', ')} di Toko Serba Ada +${rp(bayar)}`);
              if(Math.hypot(s.x-TOKO.x,s.y-TOKO.y)<800)say(`${d.pemilik} belanja ${produk.join(', ')} x${terbeli} di Toko Serba Ada: +${rp(bayar)}.`);
            }
          }
        }else{
          terbeli=pack;const bayar=Math.round(pack*BAHAN[cat].grosir*1.3);
          if(owner(d)===1){if(s.money<bayar){terbeli=0;return}
            s.money-=bayar;s.spent+=bayar;log(`Bahan ${d.n} dari Toko Tani -${rp(bayar)}`)}
          u.u5modal[d.k]=(u.u5modal[d.k]??0)+bayar;
        }
      }},
      {x:depan5(d).x,y:depan5(d).y,label:`antar ${produk[0]} dll pulang ke ${d.n}`,kerja:2.5,aksi:()=>{
        if(terbeli>0)u.u5stok[d.k]=Math.min(64,stok(d)+terbeli);
        else gagalRestock.set(d.k,s.day*1440+s.minutes);
      }},
    ];
  }
  // karyawan khusus Toko Serba Ada: layani pembeli, refill rak, refill kota via terminal
  let karToko:Aktor|undefined;
  if(u.toko&&u.tokoKar){
    karToko=buatAktor('Karyawan Toko Serba Ada',depanToko().x-70,depanToko().y,'#2a6a8a',1,225);
    karToko.patroli=()=>{
      const jam=s.minutes/60;
      if(jam<6||jam>=21)return[{x:TOKO.x-70,y:TOKO.y+62,label:'istirahat di toko',kerja:6}];
      // refill kota hanya bila stok benar-benar menipis terhadap kebutuhan
      // usaha yang buka, dan paling sering 2 hari sekali (ongkos bus nyata)
      const kritis=Object.keys(BAHAN).some(c=>kebutuhanKategori(c)>0&&(u.tokoStok[c]??0)<=Math.max(3,kebutuhanKategori(c)*.7));
      const totalKapasitas=Object.keys(BAHAN).length*(TOKO_KAP[u.toko]||40);
      const menipis=kritis||totalStokToko()<totalKapasitas*.3;
      if(menipis&&s.day-(u.tokoRefillDay||0)>=2){u.tokoRefillDay=s.day;save();return tripRefillKota()}
      const titik:[number,number,string][]=[
        [TOKO.x-150,TOKO.y+62,'refill rak etalase'],[TOKO.x+150,TOKO.y+62,'cek gudang & stok'],
        [TOKO.x,TOKO.y+96,'menyapa pembeli di parkir'],[TOKO.x-70,TOKO.y+62,'kasir & pembukuan toko'],
        [TOKO.x+70,TOKO.y+62,'bersih-bersih toko']];
      const[x,y,label]=titik[Math.floor(Math.random()*titik.length)];
      return[{x,y,label,kerja:3+Math.random()*3}];
    };
  }
  function tripRefillKota():Tahap[]{
    const kap=TOKO_KAP[u.toko]||40;
    let biaya=0;const isi:Record<string,number>={};
    // target refill per kategori = kebutuhan usaha ~4 hari (min 12, maks kapasitas),
    // kategori tanpa usaha yang memakai tidak ditimbun berlebihan
    for(const c of Object.keys(BAHAN)){
      const target=Math.min(kap,Math.max(12,Math.ceil(kebutuhanKategori(c)*4)));
      const perlu=Math.max(0,target-(u.tokoStok[c]??0));
      if(perlu>0){isi[c]=perlu;biaya+=perlu*BAHAN[c].grosir}}
    biaya+=50000; // ongkos bus + angkut
    return[
      {x:1050,y:2895,label:'jalan ke Terminal, naik bus refill bahan ke kota',kerja:9,sembunyi:true,aksi:()=>{
        if(s.money<biaya){say('Karyawan toko: uang kurang untuk refill grosir di kota.');return}
        s.money-=biaya;s.spent+=biaya;u.tokoModal+=biaya;
        log(`Karyawan toko refill grosir di kota -${rp(biaya)}`);
        for(const c in isi)u.tokoStok[c]=Math.min(kap,(u.tokoStok[c]??0)+isi[c]);
      }},
      {x:depanToko().x,y:depanToko().y,label:'pulang bawa bahan dari kota, susun ke rak',kerja:3,aksi:()=>{
        say('Karyawan Toko Serba Ada pulang dari kota, rak terisi lagi.');
      }},
    ];
  }
  // Pelanggan NPC berjalan sungguhan, tetapi hanya sesuai kebutuhan asli:
  // 1) pelanggan usaha dibatasi kuota permintaan harian tiap usaha dan datang
  //    pada slot jam yang tersebar 07.00-19.30 (permintaan yang terlewat
  //    karena pemain tidur/lompat waktu hangus, tidak menumpuk jadi ledakan);
  // 2) pembeli rumah tangga ke Toko Serba Ada hanya 14 KK bergiliran tiap
  //    4-7 hari sesuai kebutuhan dapur/kesehatan/pakaian/kendaraan mereka,
  //    maks 4 keluarga/hari, belanja 1-2 produk spesifik, dan hanya bila stok
  //    kategori di atas cadangan kebutuhan usaha.
  const KELUARGA:{nama:string;cat:string;kebutuhan:string;siklus:number}[]=[
    {nama:'Bu Aminah',cat:'sembako',kebutuhan:'kebutuhan dapur',siklus:4},
    {nama:'Pak Joko',cat:'sparepart',kebutuhan:'perawatan motor',siklus:7},
    {nama:'Mbak Sari',cat:'obat',kebutuhan:'obat & vitamin keluarga',siklus:6},
    {nama:'Mas Andi',cat:'paket',kebutuhan:'kirim paket',siklus:5},
    {nama:'Bu Ratna',cat:'sembako',kebutuhan:'kebutuhan dapur',siklus:5},
    {nama:'Pak Tarman',cat:'material',kebutuhan:'perbaikan rumah',siklus:7},
    {nama:'Mbak Lilis',cat:'kain',kebutuhan:'pakaian keluarga',siklus:6},
    {nama:'Mas Rudi',cat:'kopi',kebutuhan:'kopi & gorengan rumah',siklus:4},
    {nama:'Bu Juminten',cat:'sembako',kebutuhan:'kebutuhan dapur',siklus:4},
    {nama:'Pak Bambang',cat:'alat',kebutuhan:'alat kerja',siklus:7},
    {nama:'Mbak Wulan',cat:'obat',kebutuhan:'jamu & kesehatan',siklus:5},
    {nama:'Mas Galih',cat:'buah',kebutuhan:'bibit & pupuk kebun',siklus:6},
    {nama:'Bu Lastri',cat:'pakan',kebutuhan:'pakan ayam rumah',siklus:5},
    {nama:'Pak Karjo',cat:'sembako',kebutuhan:'kebutuhan dapur',siklus:6},
    {nama:'Bu Endang',cat:'air',kebutuhan:'isi ulang galon & segel',siklus:4},
  ];
  const BAJU=['#c4674a','#5d7a3f','#7b4f9e','#3d67a8','#d9a13b','#2f7a6a','#b5574a','#4a6fa5'];
  let spawnI=0,spawnTerakhir=-9999;
  function jadwalPelanggan(){
    demandReset();
    const menit=s.minutes;if(menit<420||menit>=1200)return;
    if(s.day*1440+menit-spawnTerakhir<12)return; // jeda min 12 menit game antar pelanggan
    if(aktor.filter(a=>a.nama.startsWith('Pelanggan')).length>=8)return;
    // pelanggan usaha sesuai kuota & slot jamnya
    for(const d of USAHA5){
      if(!owner(d)||stok(d)<=0)continue;
      const kuota=demandKuota(d),pakai=demandPakai(d);
      if(pakai>=kuota)continue;
      const slot=420+(pakai+hash01(d.k+'-slot-'+s.day+'-'+pakai))*(750/kuota);
      if(menit<slot||menit-slot>120)continue; // belum waktunya / permintaan hangus
      u.u5demand[d.k]=pakai+1;save();
      spawnTerakhir=s.day*1440+menit;spawnI++;
      const l=pos5(d),asal={x:l.x+(hash01(d.k+s.day+pakai)<.5?-420:420),y:l.y+300};
      const nama=KELUARGA[(spawnI+pakai)%KELUARGA.length].nama;
      const a=buatAktor('Pelanggan '+nama,asal.x,asal.y,BAJU[spawnI%BAJU.length],spawnI%4,185);
      antre(a,[
        {x:l.x+(Math.random()*120-60),y:l.y+72,label:d.k==='depotair'?'jalan bawa galon kosong, isi ulang di Depot Air':'jalan belanja di '+d.n,kerja:3,aksi:()=>jualKePelanggan(d)},
        {x:asal.x,y:asal.y,label:d.k==='depotair'?'jalan pulang bawa galon penuh':'jalan pulang',kerja:.1,aksi:()=>{a.mati=true}},
      ]);
      return;
    }
    // pembeli rumah tangga ke Toko Serba Ada sesuai siklus kebutuhan keluarga
    if(!u.toko)return;
    const rumahHariIni=u.u5demand['_rumah']??0;
    if(rumahHariIni>=4)return;
    for(let i=0;i<KELUARGA.length;i++){
      const k=KELUARGA[i];
      if(s.day-(u.tokoRumah[k.nama]??-99)<k.siklus)continue;
      const slot=480+((i*53)%540);
      if(menit<slot||menit-slot>180)continue;
      const cadangan=Math.max(8,Math.ceil(kebutuhanKategori(k.cat)*1.5));
      if((u.tokoStok[k.cat]??0)<=cadangan)continue; // dahulukan stok untuk usaha
      const daftar=PRODUK[k.cat];
      const produk=daftar[Math.floor(hash01(k.nama+'-'+s.day)*daftar.length)];
      const qty=k.cat==='sembako'&&hash01(k.nama+'qty'+s.day)<.4?2:1;
      u.tokoRumah[k.nama]=s.day;u.u5demand['_rumah']=rumahHariIni+1;save();
      spawnTerakhir=s.day*1440+menit;spawnI++;
      const asal={x:TOKO.x-520,y:2950};
      const a=buatAktor('Pelanggan '+k.nama,asal.x,asal.y,BAJU[spawnI%BAJU.length],spawnI%4,185);
      antre(a,[
        {x:TOKO.x+(Math.random()*200-100),y:TOKO.y+92,label:`jalan belanja ${k.kebutuhan}: ${produk} di Toko Serba Ada`,kerja:3,aksi:()=>{
          const ambil=Math.min(qty,u.tokoStok[k.cat]??0);if(ambil<=0)return;
          u.tokoStok[k.cat]-=ambil;
          const bayar=ambil*hargaToko(k.cat);u.tokoPend+=bayar;u.tokoJual++;
          s.money+=bayar;s.earned+=bayar;
          log(`Pembeli Toko Serba Ada (${k.nama}: ${produk} x${ambil}) +${rp(bayar)}`);
          if(Math.hypot(s.x-TOKO.x,s.y-TOKO.y)<800)say(`${k.nama} belanja ${produk} x${ambil} di Toko Serba Ada: +${rp(bayar)}.`);
        }},
        {x:asal.x,y:asal.y,label:'jalan pulang bawa belanjaan',kerja:.1,aksi:()=>{a.mati=true}},
      ]);
      return;
    }
  }
  // ---- panel ----
  function panelToko(){
    if(!u.toko)return sheet('Toko Serba Ada',
      `Ruko besar 2 lantai di <b>depan lahanmu, samping warung</b>. Isinya segala kebutuhan usaha: ${Object.values(BAHAN).map(b=>b.n.toLowerCase()).join(', ')}. Semua usaha (punyamu & warga) akan jalan belanja bahan ke sini; harga menyesuaikan stok & permintaan harian. Kamu refill bahan dengan beli grosir di kota, dibantu 1 karyawan khusus toko.<br>Syarat: punya lahan. Modal awal termasuk stok ${20} per kategori.`,
      [{label:`Bangun Toko Serba Ada (ruko besar)<br>${rp(TOKO_HARGA[0])}`,off:!s.p5.land||s.money<TOKO_HARGA[0],fn:()=>{
        if(!s.p5.land)return say('Beli lahan dulu lewat Milik → Properti.');
        if(s.money<TOKO_HARGA[0])return say('Uang kurang.');
        s.money-=TOKO_HARGA[0];s.spent+=TOKO_HARGA[0];u.toko=1;u.tokoModal+=TOKO_HARGA[0];
        for(const c of Object.keys(BAHAN))u.tokoStok[c]=20;
        log(`Bangun Toko Serba Ada -${rp(TOKO_HARGA[0])}`);s.p5.rep+=8;say('Toko Serba Ada berdiri! Usaha-usaha akan belanja bahan ke sini.');redo()}}],
      [['Kembali',panel]]);
    const kap=TOKO_KAP[u.toko];
    const daftar=Object.entries(BAHAN).map(([c,b])=>`${b.n}: stok <b>${u.tokoStok[c]??0}/${kap}</b> · jual ${rp(hargaToko(c))}/unit · grosir kota ${rp(b.grosir)}<br><small>${PRODUK[c].join(' · ')}</small>`).join('<br>');
    const laba=u.tokoPend-u.tokoModal-u.tokoGaji;
    const refillBiaya=(target:number)=>Object.keys(BAHAN).reduce((a,c)=>a+Math.max(0,target-(u.tokoStok[c]??0))*BAHAN[c].grosir,0)+50000;
    sheet('Toko Serba Ada',
      `Ruko Lv${u.toko}/5 · kapasitas ${kap}/kategori · karyawan khusus toko: ${u.tokoKar?`ada (gaji ${rp(GAJI_TOKO)}/hari, melayani pembeli + refill rak + refill kota)`:'belum direkrut'}<br>`+
      `<b>Pembukuan toko</b> — pendapatan ${rp(u.tokoPend)} · modal ${rp(u.tokoModal)} · gaji total ${rp(u.tokoGaji)} · <b>laba ${rp(laba)}</b> · transaksi ${u.tokoJual}<br>${daftar}<br>`+
      `<b>${TOTAL_PRODUK} jenis produk</b> dalam 11 kategori kebutuhan usaha & rumah tangga.<br>`+
      `<small>Pembeli datang sesuai kebutuhan asli, bukan terus-menerus: pemilik usaha belanja bahan hanya saat stok usahanya menyentuh titik pesan ulang (jumlah mengisi target ~3 hari), keluarga warga belanja bergiliran tiap 4-7 hari maks 4 keluarga/hari. Harga jual menyesuaikan terbatas (maks 1,4x grosir kota) agar ekonomi seimbang jangka panjang. Refill grosir murah dibeli di kota.</small>`,
      [],
      [...(!u.tokoKar?[[`Rekrut karyawan khusus toko ${rp(150000)} (gaji ${rp(GAJI_TOKO)}/hari)`,()=>{
          if(s.money<150000)return say('Uang kurang.');
          s.money-=150000;s.spent+=150000;u.tokoModal+=150000;u.tokoKar=1;
          log('Rekrut karyawan Toko Serba Ada -Rp150.000');
          say('Karyawan toko mulai bekerja: melayani pembeli, refill rak, dan refill ke kota.');redo()}] as [string,()=>void]]:[]),
       ...(u.toko<5?[[`Naikkan ruko level ${u.toko+1} (kapasitas stok ${TOKO_KAP[u.toko+1]}/kategori) ${rp(TOKO_HARGA[u.toko])}`,()=>{
          if(s.money<TOKO_HARGA[u.toko])return say('Uang kurang.');
          s.money-=TOKO_HARGA[u.toko];s.spent+=TOKO_HARGA[u.toko];u.tokoModal+=TOKO_HARGA[u.toko];u.toko++;
          log(`Upgrade Toko Serba Ada Lv${u.toko}`);redo()}] as [string,()=>void]]:[]),
       ...(s.usaha.kota?[
         [`Refill grosir di kota sampai 70% (${rp(refillBiaya(Math.floor(kap*.7)))})`,()=>refillKota(Math.floor(kap*.7))],
         [`Refill grosir di kota sampai penuh (${rp(refillBiaya(kap))})`,()=>refillKota(kap)],
        ] as [string,()=>void][]:[
         ['Refill bahan: beli grosir di kota (naik bus dari Terminal, lalu buka panel ini di kota)',()=>say('Pergi ke kota dulu: bus dari Terminal desa, lalu Usaha → Usaha baru & Toko Serba Ada → Toko Serba Ada untuk beli grosir refill.')],
        ] as [string,()=>void][]),
       ...(u.tokoKar?[[`Suruh karyawan refill ke kota sekarang`,()=>{
          if(karToko&&karToko.fase==='diam'){u.tokoRefillDay=s.day;antre(karToko,tripRefillKota());say('Karyawan toko jalan ke Terminal, naik bus refill bahan ke kota.')}
          else say('Karyawan toko sedang bekerja; ia refill sendiri saat stok menipis.');panelToko()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
    function refillKota(target:number){
      const biaya=refillBiaya(target);
      if(s.money<biaya)return say('Uang kurang untuk refill grosir.');
      s.money-=biaya;s.spent+=biaya;u.tokoModal+=biaya;
      for(const c of Object.keys(BAHAN))u.tokoStok[c]=Math.max(u.tokoStok[c]??0,target);
      log(`Refill grosir Toko Serba Ada di kota -${rp(biaya)}`);save();
      say('Bahan grosir dibeli di kota, stok Toko Serba Ada terisi.');panelToko();
    }
  }
  function panelUsaha(d:Def5){
    const l=pos5(d),own=owner(d);
    if(!own)return sheet(d.n,
      `${d.desc}<br>Lahan di ${l.blok}, jalur jalan rapi ke jalan grid, tidak berdempetan. Kamu bisa bangun sendiri, atau undang ${d.pemilik} membuka usaha ini. Bahan (${d.bahan.map(c=>BAHAN[c].n).join(' + ')}) dibeli berjalan ke ${u.toko?'Toko Serba Ada punyamu':'Toko Tani (bangun Toko Serba Ada agar belanjanya ke tokomu)'}. Pelanggan NPC jalan datang sendiri.`,
      [{label:`Bangun sendiri ${d.n}<br>${rp(d.harga[0])}`,off:s.money<d.harga[0],fn:()=>{
          if(s.money<d.harga[0])return say('Uang kurang.');
          s.money-=d.harga[0];s.spent+=d.harga[0];u.u5owner[d.k]=1;u.u5lvl[d.k]=1;u.u5stok[d.k]=12;
          u.u5modal[d.k]=(u.u5modal[d.k]??0)+d.harga[0];s.p5.rep+=5;
          log(`Bangun ${d.n} -${rp(d.harga[0])}`);say(`${d.n} milikmu berdiri! Rekrut pekerjanya di Usaha → Pekerja Semua Usaha agar ada yang melayani dan refill bahan; pelanggan datang sendiri.`);redo()}}],
      [[`Undang ${d.pemilik} buka usaha ini (gratis, usaha milik warga)`,()=>{
          u.u5owner[d.k]=2;u.u5lvl[d.k]=1;u.u5stok[d.k]=12;s.p5.rep+=3;
          log(`${d.pemilik} membuka ${d.n}`);say(`${d.pemilik} membuka ${d.n}! Ia akan jalan belanja bahan${u.toko?' ke Toko Serba Ada punyamu':''}.`);redo()}],
       ['Kembali',panel]]);
    const pend=u.u5pend[d.k]??0,modal=u.u5modal[d.k]??0;
    sheet(d.n,
      `Pemilik: <b>${own===1?'kamu':d.pemilik+' (warga)'}</b> · level ${lvl(d)}/5 · pelanggan x${FAKTOR_DEMAND[Math.min(5,lvl(d))].toLocaleString('id-ID')} · harga jasa +${Math.round(PREMIUM_JASA5[Math.min(5,lvl(d))]*100)}%${own===2&&lvl(d)<5?` · naik Lv${lvl(d)+1} otomatis pada ${AMBANG_NPC[lvl(d)-1]} penjualan (sekarang ${u.u5jual[d.k]??0})`:''} · stok bahan <b>${stok(d)}/${stokTargetUsaha(d)}</b> (${d.bahan.map(c=>BAHAN[c].n).join(' + ')}) · terjual ${u.u5jual[d.k]??0}x<br>`+
      `Pelanggan hari ini: <b>${demandPakai(d)}/${demandKuota(d)}</b> (sesuai kebutuhan warga, tersebar 07.00-19.30) · belanja bahan lagi saat stok ≤ ${titikPesanUlang(d)}<br>`+
      `<b>Pembukuan</b> — pendapatan ${rp(pend)} · modal+bahan ${rp(modal)} · <b>laba ${rp(pend-modal)}</b><br>`+
      `<small>${own===1?(u.pekerja[d.k]?'Pekerja tetapmu melayani, refill bahan (jalan ke '+(u.toko?'TOKO SERBA ADA':'Toko Tani/Pasar')+'), bersih-bersih, antar, promosi, kasir; malam pulang ngekos.':'BELUM ADA PEKERJA: rekrut di Usaha \u2192 Pekerja Semua Usaha. Tanpa pekerja tidak ada yang melayani/refill bahan otomatis.')+' Pelanggan NPC jalan datang, transaksi saat mereka sampai. Kamu juga bisa melayani manual (stamina -10, +1 jam, bahan -1).'
        :d.pemilik+' berjalan sendiri beli bahan ke '+(u.toko?'Toko Serba Ada punyamu — kamu dapat pemasukan tiap ia belanja':'Toko Tani')+', melayani pelanggan yang jalan datang. Kamu bisa memakai jasanya di sini.'}</small>`,
      d.jasa.map(([jn,hargaDasar])=>{const harga=hargaJasa5(d,hargaDasar);return{label:own===1?`Layani: ${jn}<br>${rp(harga)} · bahan ${unitJasa(d,hargaDasar)}`:`Pakai jasa: ${jn}<br>${rp(harga)} · bahan ${unitJasa(d,hargaDasar)}`,
        off:stok(d)<unitJasa(d,hargaDasar)||(own===2&&s.money<harga),fn:()=>{
          if(stok(d)<unitJasa(d,hargaDasar))return say('Stok bahan tidak cukup. Pekerja/pemilik perlu refill bahan dulu (jalan ke toko).');
          if(own===1){
            if(demandPakai(d)>=demandKuota(d))return say('Pelanggan hari ini sudah habis sesuai kebutuhan warga; besok datang lagi.');
            if(s.stamina<10)return say('Stamina kurang untuk melayani.');
            s.stamina-=10;advance(60);u.u5stok[d.k]=stok(d)-unitJasa(d,hargaDasar);
            u.u5demand[d.k]=demandPakai(d)+1;
            earn5(d,harga,`${d.n}: ${jn}`);s.xp+=8;save();say(`${jn} selesai: +${rp(harga)}.`);panelUsaha(d);
          }else{
            if(s.money<harga)return say('Uang kurang.');
            s.money-=harga;s.spent+=harga;u.u5stok[d.k]=stok(d)-unitJasa(d,hargaDasar);advance(30);
            u.u5pend[d.k]=(u.u5pend[d.k]??0)+harga;u.u5jual[d.k]=(u.u5jual[d.k]??0)+1;
            if(d.k==='depotair')s.water=Math.min(100,s.water+45);else s.food=Math.min(100,s.food+12);s.xp+=10;log(`${jn} di ${d.n} -${rp(harga)}`);save();
            say(`${jn} di ${d.n} ${d.pemilik} selesai. Terima kasih!`);panelUsaha(d);
          }}}}),
      [...(own===1&&lvl(d)<5?[[`Naikkan level ${lvl(d)+1} ${rp(d.harga[lvl(d)])} (pelanggan x${FAKTOR_DEMAND[lvl(d)+1].toLocaleString('id-ID')}, harga jasa +${Math.round(PREMIUM_JASA5[lvl(d)+1]*100)}%)`,()=>{
          if(s.money<d.harga[lvl(d)])return say('Uang kurang.');
          s.money-=d.harga[lvl(d)];s.spent+=d.harga[lvl(d)];u.u5modal[d.k]=(u.u5modal[d.k]??0)+d.harga[lvl(d)];u.u5lvl[d.k]=lvl(d)+1;
          log(`Upgrade ${d.n} Lv${lvl(d)}`);redo()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function panel(){
    sheet('Usaha baru & Toko Serba Ada',
      `<b>Toko Serba Ada</b>: ${u.toko?`ruko Lv${u.toko}/5 depan lahan samping warung · stok ${totalStokToko()} · karyawan khusus ${u.tokoKar?'ada':'belum'} · laba ${rp(u.tokoPend-u.tokoModal-u.tokoGaji)}`:'belum dibangun — ruko besar segala kebutuhan usaha di depan lahanmu'}<br>`+
      USAHA5.map(d=>`${d.n}: ${owner(d)?`${owner(d)===1?'milikmu':d.pemilik} Lv${lvl(d)} · stok bahan ${stok(d)} · laba ${rp((u.u5pend[d.k]??0)-(u.u5modal[d.k]??0))}`:'lahan kosong — bangun sendiri / undang warga'}`).join('<br>')+
      `<br><small>Pelanggan & pemilik berjalan sungguhan sesuai kebutuhan asli: pelanggan dibatasi permintaan harian tiap usaha, pemilik belanja bahan hanya saat stok menipis. Bukan notif tiba-tiba, bukan pembeli tanpa henti.</small>`,[],
      [['Toko Serba Ada',panelToko],...USAHA5.map(d=>[d.n,()=>panelUsaha(d)] as [string,()=>void])]);
  }
  // ---- tick: aktor, pelanggan, gaji toko, NPC buka usaha bertahap ----
  let clock=0;
  function tick(dt:number){
    for(const a of aktor)tickAktor(a,dt);
    for(let i=aktor.length-1;i>=0;i--)if(aktor[i].mati){aktor[i].img.destroy();aktor[i].label.destroy();aktor.splice(i,1)}
    jadwalPelanggan();
    if((clock+=dt)<1)return;clock=0;
    // gaji karyawan khusus toko tiap pagi
    if(u.tokoKar){
      if(!u.tokoHari){u.tokoHari=s.day}
      if(s.day-u.tokoHari>60)u.tokoHari=s.day-60;
      while(u.tokoHari<s.day){u.tokoHari++;
        if(s.money>=GAJI_TOKO){s.money-=GAJI_TOKO;s.spent+=GAJI_TOKO;u.tokoGaji+=GAJI_TOKO;
          log(`Gaji karyawan Toko Serba Ada -${rp(GAJI_TOKO)}`);say(`Gaji karyawan Toko Serba Ada: -${rp(GAJI_TOKO)}.`)}
        else say('Uang kurang untuk gaji karyawan toko hari ini; ia tetap bekerja, segera isi kas.');
        save()}
    }
    // warga membuka usaha sendiri bertahap bila pemain belum membangunnya:
    // mulai 7 hari setelah fitur pertama dilihat, 1 usaha tiap 2 hari
    const klaim=USAHA5.filter(d=>owner(d)===2).length;
    if(s.day>=u.u5hari+7+klaim*2){
      const kosong=USAHA5.find(d=>!owner(d));
      if(kosong){u.u5owner[kosong.k]=2;u.u5lvl[kosong.k]=1;u.u5stok[kosong.k]=12;s.p5.rep+=2;
        log(`${kosong.pemilik} membuka ${kosong.n}`);save();
        say(`${kosong.pemilik} membuka ${kosong.n} di perumahan baru! Bangunannya muncul penuh saat masuk ulang.`)}
    }
    // usaha NPC naik level sendiri bertahap sampai Lv5 pada ambang penjualan
    // kumulatif 25/70/150/280, satu level sekali jalan dan maks 1 level per
    // hari per usaha (tanda di u5demand yang reset harian), tidak melompat.
    demandReset();
    for(const d of USAHA5)if(owner(d)===2&&lvl(d)>=1&&lvl(d)<5&&(u.u5jual[d.k]??0)>=AMBANG_NPC[lvl(d)-1]&&!u.u5demand['_up'+d.k]){
      u.u5demand['_up'+d.k]=1;u.u5lvl[d.k]=lvl(d)+1;save();
      say(`${d.n} ${d.pemilik} naik level ${lvl(d)} karena ramai! (tampil saat masuk ulang)`)}
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(Math.abs(x-TOKO.x)<270&&y>TOKO.y-330&&y<TOKO.y+110)
      return{label:u.toko?'Toko Serba Ada':'Lahan Toko Serba Ada',run:panelToko};
    for(const d of USAHA5){const l=pos5(d);
      if(Math.abs(x-l.x)<210&&y>l.y-260&&y<l.y+130)
        return{label:owner(d)?d.n:'Lahan '+d.n,run:()=>panelUsaha(d)}}
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    for(const d of USAHA5){const l=pos5(d);m.fillStyle=owner(d)?d.atap:'#9aa4ae';m.fillRect((l.x-ox)*k-3,(l.y-oy)*k-3,6,6)}
    m.fillStyle=u.toko?'#2a6a8a':'#9aa4ae';m.fillRect((TOKO.x-ox)*k-4,(TOKO.y-oy)*k-4,8,8);
  }
  return{find,tick,mini,panel};
}
