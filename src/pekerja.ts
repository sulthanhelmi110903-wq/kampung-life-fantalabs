import Phaser from 'phaser';
import {tex,hero,WALK,WORK} from './art';
import {DPR} from './hd';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import type {Nav,P} from './nav';
import {USAHA5} from './usaha5';
import {LOTS} from './perluasan';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
const catat=(s:Save,t:string,n:number)=>{s.log=[`H${s.day} ${t} ${n<0?'-':'+'}${rp(Math.abs(n))}`,...s.log].slice(0,12)};
const kredit=(s:Save,why:string,n:number)=>{if(n<=0)return;s.money+=n;s.earned+=n;catat(s,why,n)};
// 1.41: pekerja tetap tiap usaha pemain, 1 panel. Asisten pribadi tetap terpisah (membantu semua).
// Tiap pekerja bisa semua tugas usahanya: melayani, refill bahan (jalan ke toko/pasar lalu kembali,
// stok baru masuk setelah sampai), bersih-bersih, produksi/pakan, antar, promosi, kasir/pembukuan, jaga.
// Malam pulang jalan ke kosnya; pagi berangkat lagi. Semua NPC punya rumah/ngekos (lihat panel bawah).
export interface BizP{id:string;n:string;x:number;y:number;gaji:number;built:(s:Save)=>boolean;kota?:boolean;layani:number}
const U=(s:Save)=>s.usaha;
export const BIZP:BizP[]=[
 {id:'warung',n:'Warung utama',x:2495,y:2745,gaji:45000,layani:16000,built:s=>s.p5.b.includes('warung')},
 {id:'cabang0',n:'Warung Cabang Pasar',x:1490,y:755,gaji:40000,layani:13000,built:s=>U(s).cabang>0},
 {id:'cabang1',n:'Warung Cabang Lapangan',x:570,y:2195,gaji:40000,layani:13000,built:s=>U(s).cabang>1},
 {id:'cabang2',n:'Warung Cabang Terminal',x:1420,y:2945,gaji:45000,layani:15000,built:s=>U(s).cabang>2},
 {id:'cabangKota',n:'Warung Cabang Kota',x:5050,y:1365,gaji:55000,layani:20000,kota:true,built:s=>!!U(s).cabangKota},
 {id:'tower',n:'Tower sinyal & jualan online',x:1820,y:2685,gaji:35000,layani:9000,built:s=>!!U(s).tower},
 {id:'kos',n:'Kos Sukamaju',x:1460,y:2745,gaji:45000,layani:14000,built:s=>!!U(s).kos},
 {id:'kolam',n:'Kolam budidaya ikan',x:1680,y:1745,gaji:40000,layani:12000,built:s=>!!U(s).kolam},
 {id:'pabrik',n:'Pabrik tahu tempe',x:1500,y:1205,gaji:50000,layani:18000,built:s=>!!U(s).pabrik},
 {id:'pmc',n:'Usaha pemancingan',x:3000,y:1995,gaji:50000,layani:18000,built:s=>!!U(s).pmc},
 {id:'las',n:'Bengkel Las',x:750,y:3385,gaji:45000,layani:15000,built:s=>!!U(s).las},
 {id:'salon',n:'Salon Kecantikan',x:1100,y:3385,gaji:45000,layani:15000,built:s=>!!U(s).salon},
 {id:'laundry',n:'Laundry Kiloan',x:2450,y:3385,gaji:45000,layani:15000,built:s=>!!U(s).laundry},
 {id:'homestay',n:'Homestay',x:350,y:1035,gaji:40000,layani:12000,built:s=>!!U(s).homestay},
 {id:'rukodesa',n:'Ruko Sukamaju (desa)',x:3280,y:5125,gaji:40000,layani:12000,built:s=>!!U(s).rukoDesa},
 {id:'sumur',n:'Sumur bor',x:2150,y:5725,gaji:35000,layani:10000,built:s=>!!U(s).sumurBor},
 {id:'listrik',n:'Gardu listrik desa',x:2150,y:6325,gaji:40000,layani:10000,built:s=>!!U(s).listrik},
 {id:'toko',n:'TOKO SERBA ADA',x:2860,y:2745,gaji:90000,layani:0,built:s=>!!U(s).toko},
 {id:'tokomal',n:'Toko mal kota',x:4780,y:1035,gaji:60000,layani:22000,kota:true,built:s=>!!U(s).tokoKota},
 {id:'rukokota',n:'Ruko bisnis kota',x:5120,y:1725,gaji:55000,layani:20000,kota:true,built:s=>!!U(s).ruko},
 ...USAHA5.map(d=>{const l=LOTS[d.lot];return{id:d.k,n:d.n,x:l.x,y:l.y+58,gaji:d.k==='depotair'?50000:45000,layani:14000,built:(s:Save)=>U(s).u5owner[d.k]===1}}),
];
const NAMA=['Mas Bagas','Mbak Sinta','Mas Dimas','Mbak Ayu','Mas Fajar','Mbak Rani','Mas Ilham','Mbak Diah','Mas Yoga','Mbak Tia','Mas Rangga','Mbak Lilis','Mas Bimo','Mbak Wati','Mas Galih','Mbak Intan','Mas Rizal','Mbak Sari','Mas Andi','Mbak Nita','Mas Eko','Mbak Fitri','Mas Hadi','Mbak Yuni','Mas Toni','Mbak Rina','Mas Joko','Mbak Dewi','Mas Agus','Mbak Sari','Mas Budi','Mbak Ani','Mas Rudi','Mbak Tari','Mas Dedi','Mbak Putri','Mas Wahyu','Mbak Lia','Mas Fikri','Mbak Maya'];
const SHIRT=['#c0392b','#2471a3','#229954','#b7950b','#7d3c98','#ca6f1e','#148f77','#a93226','#1a5276','#196f3d','#935116','#6c3483'];
export const REKRUT_PEKERJA=75000;
export const daftarUsaha=(s:Save)=>BIZP.filter(b=>b.built(s));
export const adaPekerja=(s:Save,id:string)=>id==='toko'?!!s.usaha.tokoKar:!!s.usaha.pekerja[id];
export const namaPekerja=(s:Save,id:string)=>s.usaha.pekerjaNama[id]||NAMA[Math.max(0,BIZP.findIndex(b=>b.id===id))%NAMA.length];
export const rumahPekerja=(b:BizP)=>b.kota?'Kos Kota Bu Endah':'Kos Sukamaju dekat Terminal';
// 1.42 level 5: hasil layanan pekerja naik diminishing mengikuti level usaha
// (x1 → x1,68), gaji ikut naik lebih kecil (maks +26%) agar tidak inflasi.
const bintang=(n:number)=>'★'.repeat(n);
const FAKTOR_LEVEL=[0,1,1.22,1.4,1.55,1.68];
const GAJI_F=[1,1,1.08,1.15,1.21,1.26];
const PMC_KAP=[0,200,450,650,850,1050],KOS_KAMAR=[0,4,8,12,18,24],PABRIK_BATCH=[0,5,10,14,18,22];
const PABRIK_EKSTRA=[0,0,.15,.25,.32,.38];
export const levelPekerja=(s:Save,b:BizP)=>b.id==='cabangKota'?U(s).cabangKota:b.id==='tower'?U(s).tower
  :b.id==='kos'?U(s).kos:b.id==='kolam'?U(s).kolam:b.id==='pabrik'?U(s).pabrik:b.id==='pmc'?U(s).pmc:1;
export const gajiPekerja=(s:Save,b:BizP)=>Math.round(b.gaji*GAJI_F[levelPekerja(s,b)]/500)*500;
export const layaniPekerja=(s:Save,b:BizP)=>Math.round(b.layani*FAKTOR_LEVEL[levelPekerja(s,b)]/500)*500;
const KOS_DESA={x:1460,y:2765},KOS_KOTA={x:5560,y:1705};
type Tugas='layani'|'refill'|'bersih'|'produksi'|'antar'|'promosi'|'catat';
const TUGAS_NAMA:Record<Tugas,string>={layani:'Melayani pelanggan',refill:'Refill bahan/stok',bersih:'Bersih-bersih',produksi:'Produksi / memberi pakan',antar:'Antar pesanan',promosi:'Promosi',catat:'Kasir, pembukuan & jaga'};
const URUTAN:Tugas[]=['layani','refill','bersih','produksi','antar','promosi','catat'];
let panelCtx:{s:Save;say:(t:string)=>void;refresh:()=>void}|null=null;
function rekrut(s:Save,b:BizP,say:(t:string)=>void){
  const biaya=b.id==='toko'?150000:REKRUT_PEKERJA;
  if(adaPekerja(s,b.id))return;
  if(s.money<biaya)return say(`Uang kurang. Rekrut pekerja ${b.n} butuh ${rp(biaya)}.`);
  s.money-=biaya;s.spent+=biaya;
  if(b.id==='toko')s.usaha.tokoKar=1;else s.usaha.pekerja[b.id]=1;
  s.usaha.pekerjaNama[b.id]=namaPekerja(s,b.id);
  catat(s,`Rekrut pekerja ${b.n} (${s.usaha.pekerjaNama[b.id]})`,-biaya);
  storeSave(s);panelCtx?.refresh();
  say(`${s.usaha.pekerjaNama[b.id]} mulai kerja di ${b.n}: melayani, refill, bersih-bersih, dan semua tugas usaha. Ia ngekos di ${rumahPekerja(b)}. Gaji ${rp(gajiPekerja(s,b))}/hari.`);
}
function lepas(s:Save,b:BizP,say:(t:string)=>void){
  if(b.id==='toko')s.usaha.tokoKar=0;else delete s.usaha.pekerja[b.id];
  storeSave(s);panelCtx?.refresh();say(`Pekerja ${b.n} dilepas. Usaha ini sekarang belum ada pekerjanya.`);
}
function detail(s:Save,b:BizP,say:(t:string)=>void){
  const ada=adaPekerja(s,b.id);
  const lvl=levelPekerja(s,b);
  sheet(b.n+(lvl>1?` ${bintang(lvl)} level ${lvl}/5`:''),ada?`Pekerja: <b>${namaPekerja(s,b.id)}</b> · gaji ${rp(gajiPekerja(s,b))}/hari${lvl>1?` (level usaha ${lvl}/5: hasil layanan x${FAKTOR_LEVEL[lvl].toFixed(2)}, gaji +${Math.round((GAJI_F[lvl]-1)*100)}%)`:''}<br>Tinggal: ${rumahPekerja(b)} (pulang jalan tiap malam, berangkat pagi)<br>Tugasnya semua: melayani pelanggan, refill bahan/stok (jalan ke toko/pasar lalu kembali), bersih-bersih, produksi/memberi pakan, antar pesanan, promosi, kasir & pembukuan, jaga. Hasil masuk setelah ia sampai dan selesai bekerja.`
    :`<b>BELUM ADA PEKERJA.</b> Rekrut ${rp(b.id==='toko'?150000:REKRUT_PEKERJA)}, gaji ${rp(gajiPekerja(s,b))}/hari${lvl>1?` (level usaha ${lvl}/5)`:''}. Pekerja bisa semua tugas: melayani, refill bahan/stok (jalan sungguhan), bersih-bersih, produksi/memberi pakan, antar pesanan, promosi, kasir & pembukuan, jaga. Ia ngekos di ${rumahPekerja(b)}.`,
    [],[...(ada?[['Lepas pekerja ini',()=>{lepas(s,b,say);panelPekerja(s,say)}] as [string,()=>void]]:[[`Rekrut pekerja ${rp(b.id==='toko'?150000:REKRUT_PEKERJA)}`,()=>{rekrut(s,b,say);panelPekerja(s,say)}] as [string,()=>void]]),
    ['Kembali ke Pekerja Semua Usaha',()=>panelPekerja(s,say)]]);
}
export function panelPekerja(s:Save,say:(t:string)=>void){
  const list=daftarUsaha(s),belum=list.filter(b=>!adaPekerja(s,b.id)),ada=list.length-belum.length;
  const gajiTotal=list.filter(b=>adaPekerja(s,b.id)).reduce((a,b)=>a+gajiPekerja(s,b),0);
  const biayaSemua=belum.reduce((a,b)=>a+(b.id==='toko'?150000:REKRUT_PEKERJA),0);
  sheet('Pekerja Semua Usaha',
   list.length?`<b>${ada} dari ${list.length} usaha ada pekerjanya.</b> Total gaji pekerja ${rp(gajiTotal)}/hari (dibayar tiap pagi).`+
    (belum.length?`<br><b>Belum ada pekerja (${belum.length}):</b> ${belum.map(b=>b.n).join(', ')}. Ketuk usaha untuk rekrut.`:'<br>Semua usaha sudah ada pekerjanya.')+
    `<br>Asisten pribadi${s.usaha.asisten?' (aktif, membantu semua usaha)':' belum direkrut'} terpisah dari pekerja tetap tiap usaha.`+
    (s.usaha.waralaba?`<br>Waralaba ${s.usaha.waralaba}/5 gerai dikelola mitra (pekerja mitra sendiri), tidak perlu pekerja darimu.`:'')+
    `<br><br><b>Tempat tinggal semua NPC:</b> 42 warga desa tinggal di 14 rumah keluarga (papan nama di tiap rumah, pulang malam/hujan). 10 warga perluasan ngekos di Kos Sukamaju dekat Terminal sebelum pindah ke rumah & usaha sendiri. 30 NPC kota tinggal di Apartemen Asri / Kos Kota Bu Endah, pulang jalan tiap malam. Pemilik usaha warga tinggal di rumah belakang usahanya, anak warga di rumah keluarganya. Pekerja usahamu ngekos di Kos Sukamaju (pekerja kota di Kos Kota), asisten pribadi di rumah asisten/kos. Tidak ada NPC tanpa rumah/kos.`
    :'Belum ada usaha yang dibangun. Bangun usaha dulu, lalu rekrut pekerjanya di panel ini.',
   list.map(b=>{const lvl=levelPekerja(s,b);return{label:`${adaPekerja(s,b.id)?'✓':'✗ BELUM ADA PEKERJA — '}${b.n}${lvl>1?` ${bintang(lvl)} level ${lvl}/5`:''}<br><small>${adaPekerja(s,b.id)?`${namaPekerja(s,b.id)} · gaji ${rp(gajiPekerja(s,b))}/hari · ngekos ${b.kota?'Kos Kota':'Kos Sukamaju'}`:`gaji ${rp(gajiPekerja(s,b))}/hari · rekrut ${rp(b.id==='toko'?150000:REKRUT_PEKERJA)}`}</small>`,fn:()=>detail(s,b,say)}}),
   [...(belum.length>1?[[`Rekrut semua yang belum (${belum.length} pekerja, ${rp(biayaSemua)})`,()=>{
      if(s.money<biayaSemua)return say(`Uang kurang untuk rekrut semua: butuh ${rp(biayaSemua)}, uangmu ${rp(s.money)}. Rekrut satu-satu dari daftar.`);
      for(const b of belum){const biaya=b.id==='toko'?150000:REKRUT_PEKERJA;s.money-=biaya;s.spent+=biaya;
        if(b.id==='toko')s.usaha.tokoKar=1;else s.usaha.pekerja[b.id]=1;s.usaha.pekerjaNama[b.id]=namaPekerja(s,b.id);
        catat(s,`Rekrut pekerja ${b.n} (${s.usaha.pekerjaNama[b.id]})`,-biaya)}
      storeSave(s);panelCtx?.refresh();say(`${belum.length} pekerja direkrut. Semua usaha sekarang ada pekerjanya.`);panelPekerja(s,say)}] as [string,()=>void]]:[])]);
}
interface Aktor{b:BizP;img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;x:number;y:number;dir:number;t:number;path:P[];tujuan?:{x:number;y:number;label:string;tugas?:Tugas|'';pulang?:boolean};kerjaT:number;idx:number;hair:number;shirt:string}
export function makePekerja(sc:Phaser.Scene,s:Save,say:(t:string)=>void,nav:Nav,getPlayer:()=>{x:number;y:number;room:boolean}){
  const u=s.usaha;
  if(u.tokoKar)u.pekerja.toko=1; // karyawan khusus toko lama = pekerja Toko Serba Ada
  let aktor:Aktor[]=[];
  const key=(a:Aktor,dir:number,f:number)=>{const k=`pk_${a.b.id}_${dir}_${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,f,a.shirt,'#3a3f4a','',a.hair),DPR);return k};
  function bangun(){
    for(const a of aktor){a.img.destroy();a.label.destroy()}
    aktor=[];
    const malam=s.minutes>=1260||s.minutes<360;
    daftarUsaha(s).forEach((b,i)=>{
      if(b.id==='toko'||!adaPekerja(s,b.id))return; // karyawan toko digambar sistem toko
      const kos=b.kota?KOS_KOTA:KOS_DESA;
      const x=malam?kos.x+((i*37)%120)-60:b.x+((i*29)%70)-35,y=malam?kos.y:b.y;
      const a:Aktor={b,img:undefined as unknown as Phaser.GameObjects.Image,label:undefined as unknown as Phaser.GameObjects.Text,
        x,y,dir:0,t:Math.random()*9,path:[],kerjaT:0,idx:0,hair:i%4,shirt:SHIRT[i%SHIRT.length]};
      a.img=sc.add.image(x,y,key(a,0,0)).setOrigin(.5,.91).setScale(1/DPR).setDepth(y);
      a.label=sc.add.text(x,y-104,`${namaPekerja(s,b.id)}\n${b.n}`,{fontFamily:'Verdana',fontSize:'13px',color:'#fff',backgroundColor:'#00000088',padding:{x:6,y:3},align:'center'}).setOrigin(.5,1).setDepth(y+5);
      aktor.push(a);
    });
  }
  panelCtx={s,say,refresh:bangun};
  bangun();
  const refillTempat=(b:BizP)=>b.kota?{x:7000,y:1035,n:'Minimarket kota'}
    :u.toko&&b.id!=='toko'?{x:2860,y:2765,n:'TOKO SERBA ADA'}
    :['kolam','pabrik'].includes(b.id)?{x:1665,y:545,n:'Toko Tani'}:{x:1290,y:855,n:'Pasar Desa'};
  function perluRefill(b:BizP):boolean{
    if(USAHA5.some(d=>d.k===b.id))return (u.u5stok[b.id]??0)<18;
    if(b.id==='warung'||b.id.startsWith('cabang'))return Object.values(s.p5.shop).reduce((a,v)=>a+v,0)<25;
    if(b.id==='pabrik')return (s.inv.kedelai??0)<10;
    if(b.id==='kolam')return (s.inv.pakan??0)<2;
    if(b.id==='pmc')return u.pmcStok<PMC_KAP[u.pmc]*.4;
    return true;
  }
  function hasil(a:Aktor,tugas:Tugas){
    const b=a.b,kunci=`${b.id}:${tugas}`;
    if(u.pekerjaTugas[kunci]===s.day)return; // tiap tugas sekali sehari: ekonomi seimbang
    u.pekerjaTugas[kunci]=s.day;
    if(tugas==='layani'&&b.layani)kredit(s,`Pekerja ${b.n} melayani pelanggan`,layaniPekerja(s,b));
    else if(tugas==='refill'){
      if(USAHA5.some(d=>d.k===b.id)){const tambah=Math.max(0,30-(u.u5stok[b.id]??0));if(tambah&&s.money>=tambah*900){s.money-=tambah*900;s.spent+=tambah*900;u.u5stok[b.id]=(u.u5stok[b.id]??0)+tambah;u.u5modal[b.id]=(u.u5modal[b.id]??0)+tambah*900;catat(s,`Pekerja ${b.n} refill bahan`,-tambah*900)}}
      else if(b.id==='warung'||b.id.startsWith('cabang')){if(s.money>=20000){s.money-=20000;s.spent+=20000;for(const k of['teh','kopi','nasi','gorengan'])s.p5.shop[k]=(s.p5.shop[k]??0)+6;catat(s,`Pekerja ${b.n} refill stok warung`,-20000)}}
      else if(b.id==='pabrik'){if(s.money>=12000){s.money-=12000;s.spent+=12000;s.inv.kedelai=(s.inv.kedelai??0)+8;catat(s,'Pekerja pabrik beli kedelai',-12000)}}
      else if(b.id==='kolam'){if(s.money>=8000){s.money-=8000;s.spent+=8000;s.inv.pakan=(s.inv.pakan??0)+3;catat(s,'Pekerja kolam beli pakan',-8000)}}
      else if(b.id==='pmc'){const maks=PMC_KAP[u.pmc],tambah=[0,40,50,58,64,68][u.pmc],biaya=[0,15000,18000,21000,23000,25000][u.pmc];if(s.money>=biaya&&u.pmcStok<maks){s.money-=biaya;s.spent+=biaya;u.pmcStok=Math.min(maks,u.pmcStok+tambah);catat(s,'Pekerja pemancingan refill stok ikan',-biaya)}}
      else if(s.money>=10000){s.money-=10000;s.spent+=10000;catat(s,`Pekerja ${b.n} refill bahan`,-10000);kredit(s,`Pekerja ${b.n} stok siap jual`,14000)}
    }
    else if(tugas==='bersih'){u.rating=Math.min(5,u.rating+.02)}
    else if(tugas==='produksi'){
      if(b.id==='pabrik'){if(u.produksiHari!==s.day){u.produksiHari=s.day;u.produksi=0}
        const batch=Math.min(PABRIK_BATCH[u.pabrik]-u.produksi,2);
        if(batch>0&&(s.inv.kedelai??0)>=batch){s.inv.kedelai-=batch;if(!s.inv.kedelai)delete s.inv.kedelai;u.produksi+=batch;
          const ekstra=Math.random()<PABRIK_EKSTRA[u.pabrik]?1:0;
          s.inv.tahu=(s.inv.tahu??0)+batch+(u.merek?1:0)+ekstra;s.inv.tempe=(s.inv.tempe??0)+batch+(u.merek?1:0)}
        else kredit(s,`Pekerja ${b.n} produksi/pakan`,6000)}
      else if(b.id==='kolam'&&(s.inv.pakan??0)>0&&u.ikanJumlah){s.inv.pakan--;if(!s.inv.pakan)delete s.inv.pakan;u.ikanTumbuh=Math.min(100,u.ikanTumbuh+[0,8,9,10,10,11][u.kolam])}
      else kredit(s,`Pekerja ${b.n} produksi/pakan`,6000);
    }
    else if(tugas==='antar')kredit(s,`Pekerja ${b.n} antar pesanan`,7000);
    else if(tugas==='promosi'){u.rating=Math.min(5,u.rating+.03);
      if(b.id==='kos'&&u.penghuni<KOS_KAMAR[u.kos])u.penghuni++}
    else if(tugas==='catat')kredit(s,`Pekerja ${b.n} kasir & pembukuan`,5000);
    storeSave(s);
  }
  function pergi(a:Aktor,x:number,y:number,label:string,tugas:Tugas|'',pulang=false){
    a.tujuan={x,y,label,tugas,pulang};a.kerjaT=0;
    a.path=a.b.kota?[[x,y]]:nav.path([a.x,a.y],[x,y]);
    if(!a.path.length)a.path=[[x,y]];
  }
  function tugasBerikut(a:Aktor){
    const b=a.b;
    for(let k=0;k<URUTAN.length;k++){
      const tugas=URUTAN[(a.idx+k)%URUTAN.length];
      if(u.pekerjaTugas[`${b.id}:${tugas}`]===s.day)continue;
      if(tugas==='refill'&&!perluRefill(b)){u.pekerjaTugas[`${b.id}:refill`]=s.day;continue}
      a.idx=(a.idx+k+1)%URUTAN.length;
      if(tugas==='refill'){const r=refillTempat(b);pergi(a,r.x,r.y,`Refill bahan ke ${r.n}`,tugas)}
      else if(tugas==='antar')pergi(a,b.x+(a.idx%2?150:-150),b.y+70,'Antar pesanan ke pelanggan',tugas);
      else if(tugas==='bersih')pergi(a,b.x+(a.idx%2?90:-90),b.y+30,'Bersih-bersih area usaha',tugas);
      else if(tugas==='promosi')pergi(a,b.x+(a.idx%2?170:-170),b.y+90,'Promosi ke warga lewat',tugas);
      else pergi(a,b.x+((a.idx*23)%60)-30,b.y+6,TUGAS_NAMA[tugas],tugas);
      return;
    }
    pergi(a,b.x+((s.day*31)%70)-35,b.y+8,'Jaga & siap melayani','');
  }
  function gajiHarian(){
    if(u.pekerjaHari===s.day)return;u.pekerjaHari=s.day;
    const list=daftarUsaha(s).filter(b=>b.id!=='toko'&&adaPekerja(s,b.id));
    if(!list.length)return;
    let total=0;const berhenti:string[]=[];
    for(const b of list){
      const gaji=gajiPekerja(s,b);
      if(s.money>=gaji){s.money-=gaji;s.spent+=gaji;total+=gaji;u.pekerjaGajiTotal+=gaji;catat(s,`Gaji pekerja ${b.n} (${namaPekerja(s,b.id)})`,-gaji)}
      else{delete u.pekerja[b.id];berhenti.push(b.n)}
    }
    storeSave(s);
    if(total)say(`Gaji ${list.length-berhenti.length} pekerja usaha dibayar ${rp(total)} pagi ini.`);
    if(berhenti.length){bangun();say(`Uang kurang: pekerja berhenti di ${berhenti.join(', ')}. Rekrut lagi di panel Pekerja Semua Usaha bila uang cukup.`)}
  }
  let cekT=0;
  return{
    panel:()=>panelPekerja(s,say),
    find(x:number,y:number){
      const a=aktor.find(v=>Math.hypot(v.x-x,v.y-y)<52);
      return a?{label:`Pekerja ${a.b.n}: ${namaPekerja(s,a.b.id)}`,run:()=>detail(s,a.b,say)}:undefined;
    },
    tick(dt:number){
      gajiHarian();
      const p=getPlayer(),malam=s.minutes>=1260||s.minutes<360;
      cekT-=dt;
      if(cekT<=0){cekT=2;
        // usaha baru dibangun / pekerja berubah dari panel lain: samakan aktor
        const harus=daftarUsaha(s).filter(b=>b.id!=='toko'&&adaPekerja(s,b.id)).map(b=>b.id).join(',');
        if(harus!==aktor.map(a=>a.b.id).join(','))bangun();
      }
      for(const a of aktor){
        const dekat=!p.room&&Math.hypot(a.x-p.x,a.y-p.y)<950;
        a.img.setVisible(dekat);a.label.setVisible(dekat);
        a.t+=dt;
        if(!a.tujuan){
          if(malam){const kos=a.b.kota?KOS_KOTA:KOS_DESA;
            if(Math.hypot(a.x-kos.x,a.y-kos.y)>70)pergi(a,kos.x+((a.b.x*7)%120)-60,kos.y,`Pulang ngekos (${rumahPekerja(a.b)})`,'',true);
            else{a.label.setText(`${namaPekerja(s,a.b.id)}\nIstirahat di kos`);continue}
          }else tugasBerikut(a);
        }
        const tj=a.tujuan;if(!tj)continue;
        if(a.path.length){
          const[tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),sp=215*dt;
          if(d<sp){a.x=tx;a.y=ty;a.path.shift()}
          else{a.x+=dx/d*sp;a.y+=dy/d*sp;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3)}
          if(dekat){a.img.setTexture(key(a,a.dir,1+Math.floor(a.t*7)%WALK));a.label.setText(`${namaPekerja(s,a.b.id)}\n${tj.label}`)}
        }else if(tj.pulang){
          a.tujuan=undefined;
          if(dekat){a.img.setTexture(key(a,0,0));a.label.setText(`${namaPekerja(s,a.b.id)}\nIstirahat di kos`)}
        }else{
          a.kerjaT+=dt;
          if(dekat){a.img.setTexture(key(a,0,WORK+1));a.label.setText(`${namaPekerja(s,a.b.id)}\n${tj.label}…`)}
          if(a.kerjaT>3){
            const tugas=tj.tugas;a.tujuan=undefined;
            if(tugas==='refill'){ // bahan dibeli di tempat refill, hasil/stok masuk setelah kembali ke usaha
              pergi(a,a.b.x,a.b.y+6,'Kembali bawa bahan/stok','refill'); // hasil/stok masuk saat sampai di usaha
            }else if(tugas)hasil(a,tugas);
          }
        }
        // tahap kembali refill: sampai di usaha -> stok masuk
        if(a.tujuan&&a.tujuan.tugas==='refill'&&a.tujuan.label.startsWith('Kembali')&&!a.path.length&&a.kerjaT>1.2){
          hasil(a,'refill');a.tujuan=undefined;
        }
        a.img.setPosition(a.x,a.y).setDepth(a.y);
        a.label.setPosition(a.x,a.y-104).setDepth(a.y+5);
      }
    },
  };
}
