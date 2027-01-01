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
// pakaian, apotek/jamu) di lot kosong perumahan baru. Pemain bisa bangun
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
};
export interface Def5{k:string;n:string;lot:number;harga:[number,number];warna:string;atap:string;bahan:string[];jasa:[string,number][];desc:string;pemilik:string;baju:string}
export const USAHA5:Def5[]=[
 {k:'kelontong',n:'Toko Kelontong',lot:5,harga:[1100000,1800000],warna:'#f4e4c0',atap:'#2f8a6a',bahan:['sembako'],pemilik:'Bu Tini',baju:'#c0567a',desc:'Sembako, gas LPG, galon air, dan kebutuhan harian warga perumahan.',jasa:[['Paket sembako',45000],['Gas LPG 3kg',22000],['Galon air isi ulang',8000],['Belanja dapur lengkap',75000]]},
 {k:'bengkelmotor',n:'Bengkel Motor',lot:6,harga:[1500000,2400000],warna:'#d8e4ee',atap:'#3a4a6a',bahan:['sparepart'],pemilik:'Mas Rudi',baju:'#3a4a55',desc:'Servis motor, tambal ban, ganti oli, dan sparepart warga.',jasa:[['Servis ringan',60000],['Tambal ban',15000],['Ganti oli',55000],['Servis besar + sparepart',180000]]},
 {k:'warkop',n:'Warung Kopi',lot:7,harga:[900000,1500000],warna:'#f0dcc0',atap:'#8a5a2a',bahan:['kopi','sembako'],pemilik:'Bang Ucup',baju:'#6a4020',desc:'Kopi tubruk, gorengan hangat, mie rebus, dan wifi nongkrong.',jasa:[['Kopi + gorengan',12000],['Mie rebus telur',18000],['Es kopi susu',15000],['Paket nongkrong wifi',25000]]},
 {k:'bangunan',n:'Toko Bangunan',lot:8,harga:[1800000,2800000],warna:'#e8dcc8',atap:'#8a3a2a',bahan:['material'],pemilik:'Pak Haji Darma',baju:'#5a6a3a',desc:'Semen, cat, kayu, besi, dan bahan renovasi rumah warga.',jasa:[['Semen 1 sak',68000],['Cat tembok 5kg',95000],['Kayu balok',45000],['Paket renovasi kecil',350000]]},
 {k:'telur',n:'Peternakan Telur',lot:9,harga:[1300000,2100000],warna:'#f4ecd0',atap:'#c98a2a',bahan:['pakan'],pemilik:'Bu Lastri',baju:'#c98a3a',desc:'Ayam petelur, telur segar tiap pagi, distribusi ke warung desa.',jasa:[['Telur 1kg',28000],['Telur 1 krat',52000],['Ayam kampung hidup',65000],['Paket distribusi warung',150000]]},
 {k:'kebunbuah',n:'Kebun Buah',lot:10,harga:[1200000,2000000],warna:'#e4f0d8',atap:'#3a9a5a',bahan:['buah'],pemilik:'Pak Karjo',baju:'#4f7d46',desc:'Mangga, durian, alpukat, dan wisata petik buah sendiri.',jasa:[['Mangga 2kg',40000],['Alpukat 1kg',35000],['Durian 1 buah',85000],['Wisata petik buah',50000]]},
 {k:'jasaantar',n:'Jasa Antar',lot:11,harga:[1000000,1700000],warna:'#d8ecf4',atap:'#2a7ac0',bahan:['paket'],pemilik:'Mas Dedi',baju:'#2f6f8f',desc:'Kurir desa-kota: antar paket, belanja titipan, dan dokumen.',jasa:[['Antar paket dalam desa',15000],['Antar paket ke kota',45000],['Belanja titipan kota',60000],['Antar dokumen kilat',35000]]},
 {k:'sewaalat',n:'Sewa Alat',lot:12,harga:[1600000,2600000],warna:'#e4e0d8',atap:'#5a5f6a',bahan:['alat','material'],pemilik:'Pak Bambang',baju:'#55606a',desc:'Sewa traktor, tenda hajatan, sound system, dan alat tukang.',jasa:[['Sewa alat tukang/hari',50000],['Sewa tenda hajatan',250000],['Sewa sound system',300000],['Sewa traktor/hari',400000]]},
 {k:'pakaian',n:'Toko Pakaian',lot:13,harga:[1100000,1900000],warna:'#f4d8e4',atap:'#c6458a',bahan:['kain'],pemilik:'Mbak Dewi',baju:'#a03a6a',desc:'Baju harian, seragam sekolah, dan pakaian hajatan warga.',jasa:[['Kaos harian',45000],['Seragam sekolah',95000],['Kemeja/blouse',85000],['Setelan hajatan',180000]]},
 {k:'apotek',n:'Apotek & Jamu',lot:14,harga:[1400000,2300000],warna:'#eef4ee',atap:'#2f8a6a',bahan:['obat'],pemilik:'Mbak Rina',baju:'#2f7a6a',desc:'Obat bebas, vitamin, dan jamu racik tradisional.',jasa:[['Obat flu + vitamin',35000],['Jamu racik segar',20000],['Paket P3K rumah',75000],['Konsultasi + obat',60000]]},
];
export const TOKO={x:2860,y:2665}; // depan lahan pemain, samping warung (2495,2665)
export const TOKO_HARGA=[2500000,3500000,5000000];
export const TOKO_KAP=[0,40,80,140];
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
  const hargaToko=(cat:string)=>{
    const st=u.tokoStok[cat]??0,kap=TOKO_KAP[u.toko]||40;
    const langka=st<=5?1.3:st<kap*.3?1.15:st>kap*.85?.92:1;
    let h=0;for(const ch of cat)h=(h*31+ch.charCodeAt(0))%997;
    const minta=.95+((s.day*37+h)%21)/100; // 0.95..1.15
    return Math.max(500,Math.round(BAHAN[cat].grosir*1.45*langka*minta/500)*500);
  };
  const totalStokToko=()=>Object.keys(BAHAN).reduce((a,c)=>a+(u.tokoStok[c]??0),0);
  // ---- visual bangunan 10 usaha: berlapis, etalase, papan nama, jalur jalan
  const jalan=sc.add.graphics().setDepth(2);
  for(const d of USAHA5){
    const l=pos5(d);
    // jalur jalan rapi: paving depan + cabang ke jalan grid selatan lot
    jalan.fillStyle(0xb08a54).fillRect(l.x-170,l.y+18,340,44);
    jalan.fillStyle(0xc49a58).fillRect(l.x-34,l.y+62,68,238);
    jalan.fillStyle(0xdcb878).fillRect(l.x-20,l.y+62,40,238);
    jalan.fillStyle(0x8d8779);
    for(let y=l.y+76;y<l.y+296;y+=36){jalan.fillCircle(l.x-42,y,6);jalan.fillCircle(l.x+42,y+18,6)}
    for(let x=l.x-150;x<l.x+160;x+=38)jalan.fillEllipse(x,l.y+40,26,12);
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
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(44,74,252,36,6);c.fill();c.fillStyle='#f6e3b0';c.fillRect(49,79,242,26);
      c.fillStyle='#3d220d';c.font='bold 16px Verdana';c.textAlign='center';c.fillText(d.n.toUpperCase(),170,98,234);
      if(lvl(d)>=2){c.fillStyle='#f0c430';c.font='bold 13px Verdana';c.fillText('★ LEVEL 2 ★',170,64)}
      if(u.listrik){c.fillStyle='#ffd34d';c.beginPath();c.arc(170,128,7,0,7);c.fill();dab(c,170,128,20,12,'#ffd34d',.28)}
    },DPR);
    if(owner(d))sc.add.image(l.x,l.y,'u5-'+d.k).setOrigin(.5,.97).setDepth(l.y).setScale(1/DPR);
    else{const g0=sc.add.graphics().setDepth(l.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(l.x+8,l.y+4,150,16);
      g0.fillStyle(0x9a7a44).fillEllipse(l.x,l.y-8,240,70);g0.fillStyle(0x6a4526);
      for(const dx of[-110,110])g0.fillRect(l.x+dx-3,l.y-62,6,62);
      g0.fillStyle(0xc6452e).fillTriangle(l.x-107,l.y-62,l.x-74,l.y-51,l.x-107,l.y-40)}
    papan(l.x,l.y+88,owner(d)?`${d.n} · ${owner(d)===1?s.name.replace(/[<&]/g,''):d.pemilik} · Lv${lvl(d)}`:`LAHAN ${d.n.toUpperCase()} · kamu / warga bisa buka`);
  }
  // ---- TOKO SERBA ADA: ruko besar 2 lantai di depan lahan, samping warung
  {
    jalan.fillStyle(0xb08a54).fillRect(TOKO.x-250,TOKO.y+22,500,48); // paving parkir depan
    jalan.fillStyle(0xc49a58).fillRect(TOKO.x-38,TOKO.y+70,76,2950-(TOKO.y+70));
    jalan.fillStyle(0xdcb878).fillRect(TOKO.x-22,TOKO.y+70,44,2950-(TOKO.y+70));
    jalan.fillStyle(0x8d8779);
    for(let y=TOKO.y+86;y<2940;y+=36){jalan.fillCircle(TOKO.x-46,y,6);jalan.fillCircle(TOKO.x+46,y+18,6)}
    for(let x=TOKO.x-230;x<TOKO.x+240;x+=42)jalan.fillEllipse(x,TOKO.y+46,28,13);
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
    else{const g0=sc.add.graphics().setDepth(TOKO.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(TOKO.x+8,TOKO.y+4,220,20);
      g0.fillStyle(0x9a7a44).fillEllipse(TOKO.x,TOKO.y-8,420,90);g0.fillStyle(0x6a4526);
      for(const dx of[-200,200])g0.fillRect(TOKO.x+dx-3,TOKO.y-70,6,70);
      g0.fillStyle(0xc6452e).fillTriangle(TOKO.x-197,TOKO.y-70,TOKO.x-158,TOKO.y-58,TOKO.x-197,TOKO.y-46)}
    papan(TOKO.x,TOKO.y+96,u.toko?`TOKO SERBA ADA ${s.name.replace(/[<&]/g,'')} · ruko Lv${u.toko} · stok ${totalStokToko()}`:'LAHAN TOKO SERBA ADA · depan lahan, samping warung');
  }
  // ================= aktor berjalan sungguhan =================
  interface Tahap{x:number;y:number;label:string;kerja:number;aksi?:()=>void;sembunyi?:boolean}
  interface Aktor{img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;x:number;y:number;baju:string;hair:number;nama:string;
    tahap:Tahap[];path:P[];fase:'jalan'|'kerja'|'diam';kerjaT:number;diamT:number;speed:number;patroli?:()=>Tahap[];mati?:boolean}
  const aktor:Aktor[]=[];
  const keyA=(a:Aktor,dir:number,f:number)=>{const k=`u5a_${a.baju}_${a.hair}_${dir}${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,f,a.baju,'#3a3f6a','',a.hair),DPR);return k};
  function buatAktor(nama:string,x:number,y:number,baju:string,hair:number,speed=190):Aktor{
    const a:Aktor={img:undefined as never,label:undefined as never,x,y,baju,hair,nama,tahap:[],path:[],fase:'diam',kerjaT:0,diamT:1,speed};
    a.img=sc.add.image(x,y,keyA(a,0,0)).setOrigin(.5,.91).setScale(1/DPR).setDepth(y).setData('nocull',1);
    a.label=sc.add.text(x,y-118,nama,{fontFamily:'Verdana',fontSize:'11px',color:'#ffedb8',backgroundColor:'#2f4a3a',padding:{x:5,y:2}}).setOrigin(.5).setDepth(y+40).setData('nocull',1);
    aktor.push(a);return a;
  }
  function antre(a:Aktor,tahap:Tahap[]){a.tahap.push(...tahap);if(a.fase==='diam')mulaiTahap(a)}
  function mulaiTahap(a:Aktor){
    const th=a.tahap[0];if(!th){a.fase='diam';a.diamT=2+Math.random()*3;a.label.setText(a.nama);return}
    a.fase='jalan';a.path=nav?nav.path([a.x,a.y],[th.x,th.y]):[[th.x,th.y]];
    a.label.setText(`${a.nama} · ${th.label}`);
  }
  function tickAktor(a:Aktor,dt:number){
    let dir=0,f=0;
    if(a.fase==='jalan'){
      const th=a.tahap[0];
      while(a.path.length&&Math.hypot(a.path[0][0]-a.x,a.path[0][1]-a.y)<=5)a.path.shift();
      if(!a.path.length){a.fase='kerja';a.kerjaT=th.kerja;
        a.img.setVisible(!th.sembunyi);a.label.setVisible(!th.sembunyi);
        a.label.setText(`${a.nama} · ${th.label}`)}
      else{const[tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy),step=Math.min(dist,a.speed*dt);
        a.x+=dx/dist*step;a.y+=dy/dist*step;
        dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);f=1+2*(Math.floor(sc.time.now/170)%4)}
    }else if(a.fase==='kerja'){
      f=Math.floor(sc.time.now/900)%3===2?BLINK:WORK+(Math.floor(sc.time.now/450)%2);
      if((a.kerjaT-=dt)<=0){const th=a.tahap.shift()!;th.aksi?.();save();
        a.img.setVisible(true);a.label.setVisible(true);mulaiTahap(a)}
    }else{ // diam: patroli titik kecil / tugas berikutnya
      f=Math.floor(sc.time.now/2600+a.x)%5===4?BLINK:0;
      if((a.diamT-=dt)<=0){const t=a.patroli?.();if(t?.length)antre(a,t);else a.diamT=3}
    }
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
  const jualKePelanggan=(d:Def5)=>{
    if(stok(d)<=0)return;
    const[jn,harga]=d.jasa[Math.floor(Math.random()*d.jasa.length)];
    u.u5stok[d.k]=stok(d)-1;
    earn5(d,Math.round(harga*(lvl(d)>=2?1.15:1)),`${d.n}: ${jn}`);
    if(owner(d)===1&&Math.hypot(s.x-pos5(d).x,s.y-pos5(d).y)<700)say(`Pelanggan ${d.n.toLowerCase()} (${jn}): +${rp(Math.round(harga*(lvl(d)>=2?1.15:1)))}.`);
  };
  // pemilik/pengelola tiap usaha: patroli depan usaha, jalan beli bahan saat stok menipis
  const pemilik=new Map<string,Aktor>();
  for(const d of USAHA5){
    if(!owner(d))continue;
    const dp=depan5(d);
    const a=buatAktor(owner(d)===1?`Pengelola ${d.n}`:d.pemilik,dp.x,dp.y,d.baju,USAHA5.indexOf(d)%4,235);
    pemilik.set(d.k,a);
    let cek=0;
    a.patroli=()=>{
      const jam=s.minutes/60;
      if(jam<6||jam>=21)return[{x:dp.x,y:dp.y,label:'istirahat di usaha',kerja:6}];
      if(stok(d)<8&&(cek++%2===0))return tripBahan(d,a);
      const titik=[[0,0],[-90,26],[90,26],[-50,52],[50,52],[0,80]];
      const[ox,oy]=titik[Math.floor(Math.random()*titik.length)];
      return[{x:dp.x+ox,y:dp.y+oy,label:`melayani & merawat ${d.n.toLowerCase()}`,kerja:3+Math.random()*3}];
    };
  }
  function tripBahan(d:Def5,a:Aktor):Tahap[]{
    const pack=12,cat=d.bahan[0];
    const keToko=u.toko>0;
    const tujuan=keToko?depanToko():{x:1665,y:545};
    const namaTujuan=keToko?'Toko Serba Ada':'Toko Tani';
    let terbeli=0;
    return[
      {x:tujuan.x,y:tujuan.y,label:`jalan beli bahan ${BAHAN[cat].n.toLowerCase()} ke ${namaTujuan}`,kerja:3.5,aksi:()=>{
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
              log(`${d.pemilik} belanja bahan di Toko Serba Ada +${rp(bayar)}`);
              if(Math.hypot(s.x-TOKO.x,s.y-TOKO.y)<800)say(`${d.pemilik} belanja ${BAHAN[cat].n} x${terbeli} di Toko Serba Ada: +${rp(bayar)}.`);
            }
          }
        }else{
          terbeli=pack;const bayar=Math.round(pack*BAHAN[cat].grosir*1.3);
          if(owner(d)===1){if(s.money<bayar){terbeli=0;return}
            s.money-=bayar;s.spent+=bayar;log(`Bahan ${d.n} dari Toko Tani -${rp(bayar)}`)}
          u.u5modal[d.k]=(u.u5modal[d.k]??0)+bayar;
        }
      }},
      {x:depan5(d).x,y:depan5(d).y,label:`antar bahan pulang ke ${d.n}`,kerja:2.5,aksi:()=>{
        if(terbeli>0)u.u5stok[d.k]=Math.min(60,stok(d)+terbeli);
      }},
    ];
  }
  // karyawan khusus Toko Serba Ada: layani pembeli, refill rak, refill kota via terminal
  let karToko:Aktor|undefined;
  if(u.toko&&u.tokoKar){
    karToko=buatAktor('Karyawan Toko Serba Ada',depanToko().x-70,depanToko().y,'#2a6a8a',1,225);
    let putaran=0;
    karToko.patroli=()=>{
      const jam=s.minutes/60;
      if(jam<6||jam>=21)return[{x:TOKO.x-70,y:TOKO.y+62,label:'istirahat di toko',kerja:6}];
      const kurang=Object.keys(BAHAN).filter(c=>(u.tokoStok[c]??0)<10);
      if(kurang.length>=3&&putaran++%2===0)return tripRefillKota();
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
    for(const c of Object.keys(BAHAN)){const perlu=Math.max(0,Math.floor(kap*.7)-(u.tokoStok[c]??0));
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
  // pelanggan NPC berjalan sungguhan datang belanja / memakai jasa
  const NAMA_PELANGGAN=['Bu Aminah','Pak Joko','Mbak Sari','Mas Andi','Bu Ratna','Pak Tarman','Mbak Lilis','Mas Rudi','Bu Juminten','Pak Bambang','Mbak Wulan','Mas Galih'];
  const BAJU=['#c4674a','#5d7a3f','#7b4f9e','#3d67a8','#d9a13b','#2f7a6a','#b5574a','#4a6fa5'];
  let spawnT=2,spawnI=0;
  function spawnPelanggan(){
    const jam=s.minutes/60;if(jam<7||jam>=20)return;
    const pelanggan=aktor.filter(a=>a.nama.startsWith('Pelanggan')).length;
    if(pelanggan>=12)return;
    // tujuan: usaha yang buka & ada stok, atau Toko Serba Ada
    const tujuan:{x:number;y:number;label:string;aksi:()=>void;asal:{x:number;y:number}}[]=[];
    for(const d of USAHA5)if(owner(d)&&stok(d)>0){
      const l=pos5(d);
      tujuan.push({x:l.x+(Math.random()*120-60),y:l.y+72,label:`belanja di ${d.n}`,aksi:()=>jualKePelanggan(d),
        asal:{x:l.x+(Math.random()<.5?-420:420),y:l.y+300}});
    }
    if(u.toko&&totalStokToko()>0){
      tujuan.push({x:TOKO.x+(Math.random()*200-100),y:TOKO.y+92,label:'belanja di Toko Serba Ada',aksi:()=>{
        const cats=Object.keys(BAHAN).filter(c=>(u.tokoStok[c]??0)>0);
        if(!cats.length)return;
        const cat=cats[Math.floor(Math.random()*cats.length)],n=1+Math.floor(Math.random()*3);
        const ambil=Math.min(n,u.tokoStok[cat]);u.tokoStok[cat]-=ambil;
        const bayar=ambil*hargaToko(cat);u.tokoPend+=bayar;u.tokoJual++;
        s.money+=bayar;s.earned+=bayar;log(`Pembeli Toko Serba Ada (${BAHAN[cat].n} x${ambil}) +${rp(bayar)}`);
        if(Math.hypot(s.x-TOKO.x,s.y-TOKO.y)<800)say(`Pembeli di Toko Serba Ada: ${BAHAN[cat].n} x${ambil} +${rp(bayar)}.`);
      },asal:{x:TOKO.x-520,y:2950}});
    }
    if(!tujuan.length)return;
    const t=tujuan[Math.floor(Math.random()*tujuan.length)];
    const nama=NAMA_PELANGGAN[spawnI%NAMA_PELANGGAN.length];spawnI++;
    const a=buatAktor('Pelanggan '+nama,t.asal.x,t.asal.y,BAJU[spawnI%BAJU.length],spawnI%4,185);
    antre(a,[
      {x:t.x,y:t.y,label:`jalan ${t.label}`,kerja:3,aksi:t.aksi},
      {x:t.asal.x,y:t.asal.y,label:'jalan pulang',kerja:.1,aksi:()=>{a.mati=true}},
    ]);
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
    const daftar=Object.entries(BAHAN).map(([c,b])=>`${b.n}: stok <b>${u.tokoStok[c]??0}/${kap}</b> · jual ${rp(hargaToko(c))}/unit · grosir kota ${rp(b.grosir)}`).join('<br>');
    const laba=u.tokoPend-u.tokoModal-u.tokoGaji;
    const refillBiaya=(target:number)=>Object.keys(BAHAN).reduce((a,c)=>a+Math.max(0,target-(u.tokoStok[c]??0))*BAHAN[c].grosir,0)+50000;
    sheet('Toko Serba Ada',
      `Ruko Lv${u.toko} · karyawan khusus toko: ${u.tokoKar?`ada (gaji ${rp(GAJI_TOKO)}/hari, melayani pembeli + refill rak + refill kota)`:'belum direkrut'}<br>`+
      `<b>Pembukuan toko</b> — pendapatan ${rp(u.tokoPend)} · modal ${rp(u.tokoModal)} · gaji total ${rp(u.tokoGaji)} · <b>laba ${rp(laba)}</b> · transaksi ${u.tokoJual}<br>${daftar}<br>`+
      `<small>Harga jual menyesuaikan: stok menipis harga naik, melimpah turun, permintaan harian berubah. Refill grosir murah dibeli di kota.</small>`,
      [],
      [...(!u.tokoKar?[[`Rekrut karyawan khusus toko ${rp(150000)} (gaji ${rp(GAJI_TOKO)}/hari)`,()=>{
          if(s.money<150000)return say('Uang kurang.');
          s.money-=150000;s.spent+=150000;u.tokoModal+=150000;u.tokoKar=1;
          log('Rekrut karyawan Toko Serba Ada -Rp150.000');
          say('Karyawan toko mulai bekerja: melayani pembeli, refill rak, dan refill ke kota.');redo()}] as [string,()=>void]]:[]),
       ...(u.toko<3?[[`Naikkan ruko level ${u.toko+1} (kapasitas stok ${TOKO_KAP[u.toko+1]}/kategori) ${rp(TOKO_HARGA[u.toko])}`,()=>{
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
          if(karToko&&karToko.fase==='diam'){antre(karToko,tripRefillKota());say('Karyawan toko jalan ke Terminal, naik bus refill bahan ke kota.')}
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
          log(`Bangun ${d.n} -${rp(d.harga[0])}`);say(`${d.n} milikmu berdiri! Pengelola akan jalan beli bahan dan pelanggan datang sendiri.`);redo()}}],
      [[`Undang ${d.pemilik} buka usaha ini (gratis, usaha milik warga)`,()=>{
          u.u5owner[d.k]=2;u.u5lvl[d.k]=1;u.u5stok[d.k]=12;s.p5.rep+=3;
          log(`${d.pemilik} membuka ${d.n}`);say(`${d.pemilik} membuka ${d.n}! Ia akan jalan belanja bahan${u.toko?' ke Toko Serba Ada punyamu':''}.`);redo()}],
       ['Kembali',panel]]);
    const pend=u.u5pend[d.k]??0,modal=u.u5modal[d.k]??0;
    sheet(d.n,
      `Pemilik: <b>${own===1?'kamu':d.pemilik+' (warga)'}</b> · level ${lvl(d)}/2 · stok bahan <b>${stok(d)}</b> (${d.bahan.map(c=>BAHAN[c].n).join(' + ')}) · terjual ${u.u5jual[d.k]??0}x<br>`+
      `<b>Pembukuan</b> — pendapatan ${rp(pend)} · modal+bahan ${rp(modal)} · <b>laba ${rp(pend-modal)}</b><br>`+
      `<small>${own===1?'Pengelola usaha jalan beli bahan ke '+(u.toko?'Toko Serba Ada':'Toko Tani')+' saat stok menipis; pelanggan NPC jalan datang, transaksi saat mereka sampai. Kamu juga bisa melayani manual (stamina -10, +1 jam, bahan -1).'
        :d.pemilik+' berjalan sendiri beli bahan ke '+(u.toko?'Toko Serba Ada punyamu — kamu dapat pemasukan tiap ia belanja':'Toko Tani')+', melayani pelanggan yang jalan datang. Kamu bisa memakai jasanya di sini.'}</small>`,
      d.jasa.map(([jn,harga])=>({label:own===1?`Layani: ${jn}<br>${rp(harga)}`:`Pakai jasa: ${jn}<br>${rp(harga)}`,
        off:stok(d)<=0||(own===2&&s.money<harga),fn:()=>{
          if(stok(d)<=0)return say('Stok bahan habis, tunggu pengelola/pemilik pulang belanja bahan.');
          if(own===1){
            if(s.stamina<10)return say('Stamina kurang untuk melayani.');
            s.stamina-=10;advance(60);u.u5stok[d.k]=stok(d)-1;
            earn5(d,harga,`${d.n}: ${jn}`);s.xp+=8;save();say(`${jn} selesai: +${rp(harga)}.`);panelUsaha(d);
          }else{
            if(s.money<harga)return say('Uang kurang.');
            s.money-=harga;s.spent+=harga;u.u5stok[d.k]=stok(d)-1;
            u.u5pend[d.k]=(u.u5pend[d.k]??0)+harga;u.u5jual[d.k]=(u.u5jual[d.k]??0)+1;
            s.food=Math.min(100,s.food+12);s.xp+=10;log(`${jn} di ${d.n} -${rp(harga)}`);save();
            say(`${jn} di ${d.n} ${d.pemilik} selesai. Terima kasih!`);panelUsaha(d);
          }}})),
      [...(own===1&&lvl(d)<2?[[`Naikkan level 2 ${rp(d.harga[1])} (harga jasa +15%, pelanggan lebih ramai)`,()=>{
          if(s.money<d.harga[1])return say('Uang kurang.');
          s.money-=d.harga[1];s.spent+=d.harga[1];u.u5modal[d.k]=(u.u5modal[d.k]??0)+d.harga[1];u.u5lvl[d.k]=2;
          log(`Upgrade ${d.n} Lv2`);redo()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function panel(){
    sheet('Usaha baru & Toko Serba Ada',
      `<b>Toko Serba Ada</b>: ${u.toko?`ruko Lv${u.toko} depan lahan samping warung · stok ${totalStokToko()} · karyawan khusus ${u.tokoKar?'ada':'belum'} · laba ${rp(u.tokoPend-u.tokoModal-u.tokoGaji)}`:'belum dibangun — ruko besar segala kebutuhan usaha di depan lahanmu'}<br>`+
      USAHA5.map(d=>`${d.n}: ${owner(d)?`${owner(d)===1?'milikmu':d.pemilik} Lv${lvl(d)} · stok bahan ${stok(d)} · laba ${rp((u.u5pend[d.k]??0)-(u.u5modal[d.k]??0))}`:'lahan kosong — bangun sendiri / undang warga'}`).join('<br>')+
      `<br><small>Pelanggan & pemilik berjalan sungguhan: datang belanja, beli bahan ke Toko Serba Ada, antar pulang. Bukan notif tiba-tiba.</small>`,[],
      [['Toko Serba Ada',panelToko],...USAHA5.map(d=>[d.n,()=>panelUsaha(d)] as [string,()=>void])]);
  }
  // ---- tick: aktor, pelanggan, gaji toko, NPC buka usaha bertahap ----
  let clock=0;
  function tick(dt:number){
    for(const a of aktor)tickAktor(a,dt);
    for(let i=aktor.length-1;i>=0;i--)if(aktor[i].mati){aktor[i].img.destroy();aktor[i].label.destroy();aktor.splice(i,1)}
    if((spawnT-=dt)<=0){spawnT=5+Math.random()*5;spawnPelanggan()}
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
    // usaha NPC naik level sendiri setelah ramai
    for(const d of USAHA5)if(owner(d)===2&&lvl(d)<2&&(u.u5jual[d.k]??0)>=25){
      u.u5lvl[d.k]=2;save();say(`${d.n} ${d.pemilik} naik level 2 karena ramai! (tampil saat masuk ulang)`)}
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
