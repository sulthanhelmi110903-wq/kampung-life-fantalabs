import Phaser from 'phaser';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,dab,soft,hero,WALK,BLINK,facet,material,windowPane,grad,poly} from './art';
import {dialog,muatLalu} from './ui';
import {panelKaryawan} from './karyawan';
import {rainy} from './kalender';
import {siapCd,mulaiCd,labelCd} from './cooldown';
import type {Rect} from './world';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Kota besar (Bagian 1 perluasan 5x): distrik 3600x1700 di timur peta desa.
// Save lama aman: posisi kota hanya valid bila usaha.kota=1, lihat parseSave.
export const KOTA={x:4200,y:400,w:3600,h:1700};
export const BUS_DESA={x:1050,y:2830},BUS_KOTA={x:4290,y:1120};
const TIKET=25000;
// 1.42 bisnis kota sampai Lv5: harga=[sewa awal,ke Lv2..5] ~1,44x per
// upgrade, pendapatan/hari tabel MENURUN tambahannya (anti-inflasi), bukan
// kelipatan linear level seperti sebelumnya.
const TOKOKOTA_HARGA=[1500000,2500000,3700000,5400000,7800000];
const RUKOKOTA_HARGA=[2000000,3500000,5100000,7400000,10700000];
const TOKOKOTA_HARI=[0,180000,300000,390000,455000,505000];
const RUKOKOTA_HARI=[0,250000,420000,550000,645000,720000];
const LANGKA=['cokelat','parfum','jamtangan','sepatukota','kopikota','mainankota'];
const LANTAI2=['hp_kota','laptop','jaket_kota','tas_kota','sneakers','kamera'];
const JABATAN:[string,number,number][]=[['Magang',60000,0],['Staf',100000,3],['Staf Senior',150000,8],['Supervisor',210000,15],['Manajer',300000,25]];
// 30 NPC kota: nama, baju, celana, dialog, jalur jalan [y, xMin, xMax]
const NPCK:[string,string,string,string,number,number,number][]=[
 ['Bu Ratna (kasir mal)','#c6452e','#3a3f6a','Mal dua lantai buka sampai 21.00. Lantai 2 ada elektronik dan sneakers.',955,4450,5750],
 ['Pak Dimas (kantoran)','#2f5a8a','#2b2b33','Kantor menerima pekerja harian. Kuliah malam menaikkan gaji.',955,4450,5750],
 ['Mbak Salsa (barista)','#7a4ac0','#3a2c4a','Kopi kota premium laris dijual lagi di desa.',1135,4300,5750],
 ['Pak Haji Umar (sopir bus)','#2f8a4a','#4a3a26','Bus desa terakhir jam 20.00. Kereta di stasiun selatan lebih cepat.',1135,4300,5750],
 ['Mbak Tiara (mahasiswa)','#d84a7a','#5a3a6a','Kampus buka kelas malam. Ijazah bikin gaji kantor naik.',640,5900,7700],
 ['Pak Bimo (satpam hotel)','#3d67a8','#25365c','Hotel aman, apartemen lebih hemat kalau sering ke kota.',955,4450,5750],
 ['Bu Wati (warteg)','#e08a2a','#6a3a22','Warteg murah meriah, kenyang sampai malam.',1330,4300,4900],
 ['Mas Fajar (ojek kota)','#4a9a3a','#2b2b33','Ojek online bisa antar ke mana saja di kota, tarif tetap.',1135,4300,7700],
 ['Dokter Sari (RS kota)','#e8e4da','#3a7a8a','Jaga kesehatan. Berobat di RS memulihkan badan penuh.',640,5900,7700],
 ['Pak Anton (bankir)','#2b2b33','#2b2b33','Tabungan di bank kota berbunga. Pinjaman usaha juga ada.',640,5900,7700],
 ['Bu Guru Maya (sekolah)','#3a9a6a','#5a3a2a','Anak kota lomba cerdas cermat tiap minggu di sekolah.',640,5900,7700],
 ['Mas Rian (kurir paket)','#e86a2a','#2b2b33','Kurir kota gajinya lumayan, asal stamina cukup.',955,5900,7700],
 ['Mbak Dewi (kasir minimarket)','#2a7ac0','#2b2b33','Minimarket buka 24 jam, snack dan soda selalu ada.',955,5900,7700],
 ['Pak Slamet (mekanik)','#5a5f6a','#2b2b33','Bengkel kota bisa servis alat dan joran sampai seperti baru.',955,5900,7700],
 ['Mbak Intan (sales dealer)','#c02a5a','#2b2b33','Dealer jual sepeda sampai mobil, diantar ke terminal desa.',955,5900,7700],
 ['Pak Joko (petugas stasiun)','#2f5a8a','#2b2b33','Kereta ke desa 30 menit saja, tiket lebih mahal dari bus.',1660,4300,5800],
 ['Bu Laras (pengelola ruko)','#8a5ac0','#3a2c4a','Sewa ruko atau toko mal, pendapatan harian bisa diklaim.',1660,4300,5800],
 ['Mas Yoga (pelatih jogging)','#3ac05a','#2b2b33','Jogging keliling danau kota, stamina cepat naik.',1660,5900,7700],
 ['Mbak Rina (pemancing kota)','#2a8ac0','#3a3f6a','Danau kota ikannya besar-besar, coba mancing di dermaga.',1660,5900,7700],
 ['Pak Haji Mahmud (taman)','#e8e0c8','#5a4a2a','Taman kota sejuk, air mancur menyala sampai malam.',1330,5000,5750],
 ['Mbak Putri (barista mal)','#a03a6a','#2b2b33','Food court lantai 1, bioskop dan arcade di lantai 2.',955,4450,5750],
 ['Mas Andi (satpam bank)','#3a4a5a','#25365c','Jam sibuk jalanan macet, kendaraan melambat.',640,5900,7700],
 ['Bu Tini (pasar modern)','#d84a3a','#5a3a22','Pasar modern membeli hasil desa dengan harga bagus.',955,5900,7700],
 ['Mas Budi (tukang parkir)','#e8b63a','#2b2b33','Parkir mal penuh tiap akhir pekan.',1135,4300,7700],
 ['Mbak Ayu (perawat)','#f0d8e8','#7a5a8a','Vitamin RS bikin badan kuat seharian.',640,5900,7700],
 ['Pak Rudi (sopir taksi)','#e8c53a','#2b2b33','Taksi antar titik kota, tidak capek jalan.',1135,4300,7700],
 ['Mbak Lilis (penyanyi event)','#c6458a','#3a2c4a','Konser dan pasar malam kota bergilir di plaza event.',1660,4300,6500],
 ['Mas Galang (mahasiswa)','#2a6ac0','#2b2b33','Kuliah 8 semester, ijazah sarjana menaikkan gaji 80%.',640,5900,7700],
 ['Bu Endah (ibu kos kota)','#9a6a3a','#4a3a26','Kos kota lebih murah dari hotel untuk menginap.',1660,4300,5800],
 ['Pak Wiryo (pensiunan)','#8a8a7a','#4a4238','Kota makin besar, tapi desa Sukamaju tetap di hati.',1330,4300,5750]];
export function makeKota(sc:Phaser.Scene,s:Save,say:(t:string)=>void,travel:(keKota:boolean)=>void){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const bayar=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u.kotaBiaya+=n;log(`${why} -${rp(n)}`);return true};
  const modal=(n:number,why:string)=>{if(!bayar(n,why))return false;u.kotaModal+=n;return true};
  const earn=(n:number,why:string,bisnis=false)=>{s.money+=n;s.earned+=n;if(bisnis){u.kotaBisnis+=n;u.kotaPendapatan+=n}else u.kotaGaji+=n;log(`${why} +${rp(n)}`)};
  const advance=(min:number)=>{s.minutes+=min;while(s.minutes>=1440){s.minutes-=1440;s.day++}};
  const jam=()=>s.minutes/60;
  const macet=()=>{const h=jam();return(h>=7&&h<9)||(h>=16&&h<19)};
  const hujanKota=()=>rainy(s.day)&&jam()>=13&&jam()<18;
  const {x:CX,y:CY,w:CW,h:CH}=KOTA;
  // 1.30 anti-stuck: visual kota dibangun MALAS saat pertama ke kota (atau bila
  // save memang di kota), bukan saat Lanjutkan di desa.
  interface KN{img:Phaser.GameObjects.Image;x:number;y:number;dir:number;t:number;wait:number;tx:number;i:number;lo:number;hi:number;laneY:number;mode:string}
  let built=false,flags:Phaser.GameObjects.Graphics[]=[],lamps:Phaser.GameObjects.Image[]=[],cars:Phaser.GameObjects.Image[]=[],knpcs:KN[]=[];
  let kereta!:Phaser.GameObjects.Image,tl!:Phaser.GameObjects.Graphics,fountain!:Phaser.GameObjects.Graphics;
  let night!:Phaser.GameObjects.Rectangle,rainG!:Phaser.GameObjects.Graphics,solids:Rect[]=[];
  let blocked=(x:number,y:number)=>x<CX+16||x>CX+CW-16||y<CY+120||y>CY+CH-8;
  const B:[string,number,number][]=[
    ['kota_terminal',4380,920],['kota_mal',4780,920],['kota_kantor',5280,920],['kota_hotel',5660,920],['kota_warteg',4480,1300],
    ['kota_bank',6250,600],['kota_rs',6620,600],['kota_sekolah',7000,600],['kota_kampus',7500,600],
    ['kota_apart',6250,920],['kota_pasarmodern',6650,920],['kota_minimarket',7000,920],['kota_bengkel',7420,920],['kota_dealer',6600,1620],
    ['kota_stasiun',4520,1620],['kota_ruko',5120,1620],['kota_koskota',5560,1620]];
const knKey=(i:number,d:number,f:number)=>{const k=`kn${i}${d}${f}`;
      if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,d,f,NPCK[i][1],'#3a3f6a','',i%4));return k};
  const buildVisual=()=>{if(built)return;built=true;
    // ---- tanah kota besar: aspal, trotoar, zebra, plaza, taman danau (texture mapping) ----
    tex(sc,'kota_ground',CW,CH,c=>{
      c.fillStyle='#7d8a72';c.fillRect(0,0,CW,CH);
      for(let i=0;i<7000;i++)dab(c,Math.random()*CW,Math.random()*CH,3+Math.random()*9,2+Math.random()*4,i%3?'#6d7d62':'#8d9a7e',.5);
      const road=(x:number,y:number,w:number,h:number)=>{
        c.fillStyle='#9aa0a4';c.fillRect(x-34,y-34,w+68,h+68);
        c.strokeStyle='#7d8388';c.lineWidth=2;
        for(let i=0;i<w;i+=46)c.strokeRect(x+i,y-34,46,34),c.strokeRect(x+i,y+h,46,34);
        c.fillStyle='#3c4046';c.fillRect(x,y,w,h);
        for(let i=0;i<w*h/900;i++)dab(c,x+Math.random()*w,y+Math.random()*h,2+Math.random()*5,1+Math.random()*2,i%4?'#34383e':'#4a4f56',.6);
        c.fillStyle='#f4e9c8';
        if(w>h)for(let i=10;i<w;i+=90)c.fillRect(x+i,y+h/2-3,48,6);else for(let i=10;i<h;i+=90)c.fillRect(x+w/2-3,y+i,6,48);
      };
      road(0,590,CW,110);road(0,1095,CW,100);road(1760,0,100,CH);road(2960,0,100,CH);
      // jalur masuk tiap gedung ke jalan terdekat (trotoar terang + tepi)
      const masuk=(x1:number,y1:number,x2:number,y2:number)=>{c.strokeStyle='#7d8388';c.lineWidth=52;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
        c.strokeStyle='#c9c2b2';c.lineWidth=42;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
        c.strokeStyle='#e3dcc8';c.lineWidth=26;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
      for(const x of[180,580,1080,1460,2050,2450,2800,3220])masuk(x,520,x,590); // baris mal/kantor/hotel + apartemen dkk ke jalan tengah
      masuk(280,900,280,1095);masuk(850,900,850,1095); // warteg + cabang warung kota
      for(const x of[320,920,1360,2400])masuk(x,1220,x,1095); // stasiun/ruko/kos kota/dealer ke jalan selatan
      masuk(1900,240,3500,240); // trotoar depan baris utara (bank/RS/sekolah/kampus)
      for(const x of[2230,2655,3450])masuk(x,240,x,590); // gang antar-gedung baris utara ke jalan tengah
      for(let i=0;i<6;i++)c.fillRect(430+i*26,596,16,98);
      for(let i=0;i<6;i++)c.fillRect(2430+i*26,596,16,98);
      c.fillStyle='#c9b896';c.fillRect(60,800,300,150); // plaza terminal
      c.fillStyle='#5f8a4a';c.beginPath();c.ellipse(1330,880,190,95,0,0,7);c.fill(); // taman lama
      c.fillStyle='#6cc8f5';c.beginPath();c.ellipse(1330,880,70,34,0,0,7);c.fill();
      c.strokeStyle='#e8dcc0';c.lineWidth=14;c.beginPath();c.ellipse(1330,880,150,72,0,0,7);c.stroke();
      // taman danau besar tenggara + jalur jogging + dermaga
      c.fillStyle='#5f8a4a';c.beginPath();c.ellipse(2750,1330,560,300,0,0,7);c.fill();
      c.strokeStyle='#d8c8a0';c.lineWidth=26;c.beginPath();c.ellipse(2750,1330,470,235,0,0,7);c.stroke();
      const wg=c.createRadialGradient(2750,1300,60,2750,1330,420);wg.addColorStop(0,'#8ad4f5');wg.addColorStop(1,'#2f7ab0');
      c.fillStyle=wg;c.beginPath();c.ellipse(2750,1330,400,195,0,0,7);c.fill();
      for(let i=0;i<130;i++)dab(c,2400+Math.random()*700,1180+Math.random()*300,14,3,'#ffffff',.35);
      c.fillStyle='#8a6a42';c.fillRect(2330,1310,190,34);
      for(let i=0;i<8;i++)c.fillRect(2340+i*24,1310,5,34);
      // plaza event + rel kereta selatan
      c.fillStyle='#c9b896';c.fillRect(1650,1230,520,300);
      c.strokeStyle='#b09a72';c.lineWidth=3;for(let x=1650;x<2170;x+=65){c.beginPath();c.moveTo(x,1230);c.lineTo(x,1530);c.stroke()}
      c.fillStyle='#6a6f76';c.fillRect(0,1560,CW,54);
      c.strokeStyle='#3c4046';c.lineWidth=6;c.beginPath();c.moveTo(0,1578);c.lineTo(CW,1578);c.moveTo(0,1596);c.lineTo(CW,1596);c.stroke();
      c.fillStyle='#8a6a42';for(let x=8;x<CW;x+=44)c.fillRect(x,1566,26,42);
      // material berlapis seluruh map kota: butiran aspal/trotoar/rumput, retak, genangan, AO tepi jalan
      for(let i=0;i<16000;i++)dab(c,Math.random()*CW,Math.random()*CH,1+Math.random()*3,.7+Math.random()*1.8,i%3?'#ffffff':'#14181c',.07);
      c.strokeStyle='#2a2e3333';c.lineWidth=1.6;
      for(let i=0;i<130;i++){const x=Math.random()*CW,y=Math.random()*CH;c.beginPath();c.moveTo(x,y);
        c.lineTo(x+18-Math.random()*36,y+8-Math.random()*16);c.lineTo(x+34-Math.random()*68,y+16-Math.random()*32);c.stroke()}
      for(let i=0;i<90;i++)dab(c,Math.random()*CW,Math.random()*CH,16+Math.random()*36,5+Math.random()*9,i%4?'#6cc8f5':'#203a10',.1);
      for(const ry of[556,1061,1195]){const g2=c.createLinearGradient(0,ry,0,ry+34);g2.addColorStop(0,'#140c0640');g2.addColorStop(1,'#140c0600');c.fillStyle=g2;c.fillRect(0,ry,CW,34)}
    });
    sc.add.image(CX,CY,'kota_ground').setOrigin(0).setDepth(-18);
    // skyline jauh berlapis (parallax + sky dome fallback gradasi)
    tex(sc,'kota_skyline',CW,300,c=>{
      const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#b8d8ee');g.addColorStop(.7,'#d8e8dd');g.addColorStop(1,'#0000');
      c.fillStyle=g;c.fillRect(0,0,CW,300);
      let x=0,seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      while(x<CW){const w=70+rnd()*110,h=90+rnd()*170;c.fillStyle=['#8aa4b4','#7d97a8','#9ab0bc'][Math.floor(rnd()*3)];c.fillRect(x,300-h,w,h);
        c.fillStyle='#ffffff55';for(let wy=300-h+12;wy<286;wy+=20)for(let wx=x+8;wx<x+w-10;wx+=18)if(rnd()>.4)c.fillRect(wx,wy,9,12);
        x+=w+8}
    });
    sc.add.image(CX,CY+40,'kota_skyline').setOrigin(0).setDepth(-16).setAlpha(.9);
    // gedung bertekstur: fasad, jendela kaca, papan nama, AC, tenda, AO alas (light baking fallback)
    const gedung=(key:string,w:number,h:number,wall:string,sign:string,signCol:string,glass=false,extra?:(c:CanvasRenderingContext2D)=>void)=>{
      tex(sc,key,w,h,c=>{
        soft(c,w/2,h-4,w*.54,13);
        // badan depan beton/kaca berlapis + sisi kanan faset gelap (tidak plat)
        c.fillStyle=wall;c.fillRect(8,40,w-44,h-46);
        material(c,8,40,w-44,h-46,glass?'kaca':'beton');
        poly(c,[w-36,40,w-10,58,w-10,h-6,w-36,h-6],wall);
        poly(c,[w-36,40,w-10,58,w-10,h-6,w-36,h-6],'#14102e4d');
        c.strokeStyle='#2f3a4455';c.lineWidth=1.4;
        for(let y=76;y<h-60;y+=44){c.beginPath();c.moveTo(w-36,y);c.lineTo(w-10,y+16);c.stroke()}
        windowPane(c,w-30,86,15,26,'#2a7a8a99');
        // atap dak berlapis: parapet, lis, unit AC/atap, tangki
        c.fillStyle='#3a3f46';c.fillRect(0,30,w-16,16);
        material(c,0,30,w-16,16,'aspal');
        c.fillStyle='#565d66';c.fillRect(0,26,w-16,6);c.fillStyle='#ffffff44';c.fillRect(0,26,w-16,2);
        for(const ax of[w*.16,w*.62]){c.fillStyle='#c8ccd0';c.fillRect(ax,8,44,20);material(c,ax,8,44,20,'beton');
          c.strokeStyle='#8d9298';for(let i=0;i<4;i++){c.beginPath();c.moveTo(ax+5,12+i*4);c.lineTo(ax+39,12+i*4);c.stroke()}}
        c.fillStyle='#7a8894';c.beginPath();c.roundRect(w*.42,2,34,26,5);c.fill();c.fillStyle='#ffffff55';c.fillRect(w*.42+4,4,8,22);
        // jendela berlapis per lantai + balkon/AC + garis lantai
        for(let y=62;y<h-78;y+=44){
          c.fillStyle='#2f3a4433';c.fillRect(8,y+38,w-44,4);
          for(let x=20;x<w-84;x+=42){
            windowPane(c,x,y,30,32,(x+y)%3?'#2a7a8a66':'#c6452e66');
            if((x+y)%3===0){c.fillStyle='#c8ccd0';c.fillRect(x+4,y+36,22,9);material(c,x+4,y+36,22,9,'beton')}}
        }
        facet(c,8,40,w-44,h-46);
        // fondasi batu + trotoar depan + tanaman + lampu
        for(let x=8;x<w-44;x+=20){c.fillStyle=x%40?'#8f8878':'#aaa391';c.beginPath();c.roundRect(x,h-16,19,11,4);c.fill();c.fillStyle='#fff4';c.fillRect(x+3,h-15,12,2.4)}
        c.fillStyle=grad(c,h-26,h-12,'#b9b2a4','#7d7668');c.fillRect(2,h-24,w-30,10);
        for(let x=2;x<w-28;x+=34){c.fillStyle='#0003';c.fillRect(x,h-24,1.6,10)}
        for(const x of[26,w-72]){dab(c,x,h-24,17,11,'#2f6a26');dab(c,x-4,h-32,12,9,'#4f8633');dab(c,x+6,h-36,3,3,'#ffd23f')}
        // papan nama berbingkai kayu + kanopi kain + pintu kaca berlapis
        c.fillStyle='#4d2f17';c.beginPath();c.roundRect(w/2-Math.min(154,w/2-8)-8,34,Math.min(308,w-16)+4,40,9);c.fill();
        c.fillStyle=signCol;c.beginPath();c.roundRect(w/2-Math.min(150,w/2-12),38,Math.min(300,w-24),32,8);c.fill();
        material(c,w/2-Math.min(150,w/2-12),38,Math.min(300,w-24),32,'kain');
        c.fillStyle='#fff7e0';c.font='bold 18px Verdana';c.textAlign='center';c.fillText(sign,w/2,60,Math.min(290,w-32));
        for(let i=0;i<10;i++){const x=w/2-70+i*14;poly(c,[x,h-66,x+14,h-66,x+10,h-48,x-4,h-48],i%2?'#fbf6e4':signCol);
          dab(c,x+5,h-48,7,3.6,i%2?'#fbf6e4':signCol)}
        c.fillStyle='#2f3a44';c.fillRect(w/2-38,h-58,76,52);
        c.fillStyle=grad(c,h-58,h-6,'#cfeaf5','#2f6a86');c.fillRect(w/2-32,h-52,28,46);c.fillRect(w/2+4,h-52,28,46);
        poly(c,[w/2-30,h-6,w/2-14,h-52,w/2-6,h-52,w/2-20,h-6],'#ffffff55');
        c.fillStyle='#e6c26a';c.fillRect(w/2-6,h-34,3,14);c.fillRect(w/2+3,h-34,3,14);
        dab(c,w/2+52,h-52,10,10,'#ffd27a',.35);dab(c,w/2+52,h-52,3.6,4.6,'#ffdf8a');
        extra?.(c);
      });
    };
    gedung('kota_mal',440,360,'#e8dcc8','MAL SUKAMAJU CITY 2 LANTAI','#c6452e',true,c=>{
      c.fillStyle='#c6452e';c.fillRect(14,196,412,8);
      c.fillStyle='#fff7e0';c.font='bold 15px Verdana';c.fillText('LANTAI 2: ELEKTRONIK · SNEAKERS · ARCADE',220,190,400)});
    gedung('kota_kantor',320,380,'#b8c8d4','KANTOR PT MAJU','#2f5a8a',true);
    gedung('kota_hotel',280,300,'#e8c8a8','HOTEL ASRI','#7a4a8a');
    gedung('kota_warteg',240,190,'#f0e0b8','WARTEG BU WATI','#2f8a4a');
    gedung('kota_terminal',300,210,'#c8d4c0','TERMINAL KOTA','#3a6a4a');
    gedung('kota_bank',300,330,'#d8e4ee','BANK KOTA','#1d5a8a',true);
    gedung('kota_rs',340,320,'#eef2ee','RS KOTA SEHAT','#c03a3a',false,c=>{
      c.fillStyle='#c03a3a';c.fillRect(150,44,40,14);c.fillRect(163,31,14,40)});
    gedung('kota_sekolah',340,260,'#f0e2c0','SEKOLAH KOTA','#2f7a4a');
    gedung('kota_kampus',400,340,'#dcc8e8','KAMPUS SUKAMAJU','#5a3a8a',true);
    gedung('kota_apart',300,420,'#e8d0b8','APARTEMEN ASRI','#8a5a2a',true);
    gedung('kota_pasarmodern',380,270,'#cfe0c8','PASAR MODERN','#2f8a4a',true);
    gedung('kota_minimarket',260,210,'#d8ecf4','MINIMARKET 24 JAM','#2a7ac0',true);
    gedung('kota_bengkel',320,240,'#d8d0c0','BENGKEL KOTA','#5a5f6a');
    gedung('kota_dealer',360,270,'#e8e0d0','DEALER MOTOR MOBIL','#c06a1d',true,c=>{
      c.fillStyle='#3c4046';c.beginPath();c.roundRect(36,190,120,40,12);c.fill();
      c.fillStyle='#c6452e';c.beginPath();c.roundRect(200,190,120,40,12);c.fill()});
    gedung('kota_stasiun',420,250,'#d0dce8','STASIUN KOTA','#2f5a8a',true);
    gedung('kota_ruko',340,290,'#f0dcc0','RUKO BISNIS KOTA','#a05a2a',true);
    gedung('kota_koskota',280,320,'#e4d8c8','KOS KOTA BU ENDAH','#7a6a3a');
    for(const[k,x,y]of B)sc.add.image(x,y,k).setOrigin(.5,1).setDepth(y);
    // panggung event plaza + bendera berkibar (sprite animation)
    flags=[];
    {const g=sc.add.graphics().setDepth(1780);
     g.fillStyle(0x8a6a42).fillRect(5900,1700,360,26);g.fillStyle(0xc6452e).fillRect(5900,1620,360,14);
     g.fillStyle(0x5a4230).fillRect(5910,1634,12,66);g.fillRect(6238,1634,12,66);
     g.fillStyle(0xfff7e0);const t=sc.add.text(6080,1652,'PLAZA EVENT KOTA',{fontFamily:'Verdana',fontSize:'20px',fontStyle:'bold',color:'#7a2a1d'}).setOrigin(.5).setDepth(1781);void t;
     for(const fx of[5860,6300]){const fg=sc.add.graphics().setDepth(1782);fg.setData('x',fx);flags.push(fg)}}
    // bus + kereta bergerak
    tex(sc,'kota_bus',230,110,c=>{
      soft(c,115,102,105,9);c.fillStyle='#2f8a6a';c.beginPath();c.roundRect(6,18,218,72,16);c.fill();
      c.fillStyle='#f4e9c8';c.fillRect(6,58,218,12);
      for(let x=18;x<200;x+=34){c.fillStyle='#a9dcea';c.fillRect(x,28,27,24);c.fillStyle='#ffffff77';c.fillRect(x+3,28,7,24)}
      c.fillStyle='#1d1b19';for(const x of[48,182]){c.beginPath();c.arc(x,92,17,0,7);c.fill();c.fillStyle='#8d9298';c.beginPath();c.arc(x,92,7,0,7);c.fill();c.fillStyle='#1d1b19'}
      c.fillStyle='#fff7e0';c.font='bold 15px Verdana';c.textAlign='center';c.fillText('BUS DESA - KOTA',115,52);
    });
    sc.add.image(4380,1010,'kota_bus').setOrigin(.5,1).setDepth(1010);
    tex(sc,'kota_kereta',520,96,c=>{
      soft(c,260,88,250,8);c.fillStyle='#2f5a8a';c.beginPath();c.roundRect(4,14,512,58,14);c.fill();
      c.fillStyle='#e8b63a';c.fillRect(4,52,512,10);
      for(let x=20;x<490;x+=42){c.fillStyle='#cfeaf5';c.fillRect(x,24,32,22)}
      c.fillStyle='#1d1b19';for(let x=50;x<500;x+=70){c.beginPath();c.arc(x,80,13,0,7);c.fill()}
      c.fillStyle='#fff7e0';c.font='bold 16px Verdana';c.textAlign='center';c.fillText('KERETA SUKAMAJU',260,46);
    });
    kereta=sc.add.image(CX+600,CY+1592,'kota_kereta').setOrigin(.5,1).setDepth(1992);
    // pohon kota (alpha cutout), lampu glow malam, lampu lalu lintas, air mancur danau
    tex(sc,'kota_pohon',90,130,c=>{
      soft(c,45,122,34,7);c.fillStyle='#6a4a2c';c.fillRect(41,78,8,44);
      for(let i=0;i<46;i++){const a=Math.random()*6.3,r=Math.random()*36;dab(c,45+Math.cos(a)*r,48+Math.sin(a)*r*.8,11,8,['#3f7a2e','#4f9a3a','#2f6a26'][i%3],.95)}
    });
    lamps=[];
    tex(sc,'kota_glow',150,150,c=>{const g=c.createRadialGradient(75,75,4,75,75,75);g.addColorStop(0,'#ffd27acc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,150,150)});
    for(let x=CX+120;x<CX+CW-60;x+=320)for(const ly of[CY+540,CY+1055,CY+1210]){
      sc.add.image(x,ly,'kota_pohon').setOrigin(.5,1).setDepth(ly);
      const g=sc.add.graphics().setDepth(ly+160);g.lineStyle(5,0x3a3f46);g.lineBetween(x+90,ly+160,x+90,ly+56);g.lineBetween(x+90,ly+56,x+118,ly+56);
      g.fillStyle(0xffe9a8).fillCircle(x+120,ly+60,7);
      lamps.push(sc.add.image(x+120,ly+62,'kota_glow').setDepth(5001).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0));
    }
    tl=sc.add.graphics().setDepth(1200);
    fountain=sc.add.graphics().setDepth(1900);
    // lalu lintas dua jalan raya; macet jam sibuk melambatkan
    cars=[];
    const carCols=['#c6452e','#2f5a8a','#e8b63a','#7a4ac0','#3a9a6a','#e8e4da','#2b2b33','#d84a7a'];
    carCols.forEach((col,i)=>{
      tex(sc,'kota_car'+i,120,56,c=>{
        soft(c,60,50,54,6);c.fillStyle=col;c.beginPath();c.roundRect(6,20,108,26,10);c.fill();
        c.beginPath();c.roundRect(28,4,58,24,9);c.fill();c.fillStyle='#a9dcea';c.fillRect(34,9,20,15);c.fillRect(58,9,20,15);
        c.fillStyle='#fff2b0';c.fillRect(108,30,7,7);c.fillStyle='#ff5a4d';c.fillRect(5,30,6,7);
        c.fillStyle='#1d1b19';for(const x of[30,90]){c.beginPath();c.arc(x,46,11,0,7);c.fill();c.fillStyle='#8d9298';c.beginPath();c.arc(x,46,4.5,0,7);c.fill();c.fillStyle='#1d1b19'}
      });
      const roadY=i<5?CY:CY+505,lane=i%2;
      const im=sc.add.image(CX+((i*449)%CW),roadY+(lane?662:612),'kota_car'+i).setOrigin(.5,1).setDepth(roadY+(lane?672:622)).setFlipX(!lane);
      im.setData('v',(lane?1:-1)*(120+i*18));cars.push(im);
    });
    // 30 NPC kota berjalan di jalur masing-masing (skeleton/sprite rig warga)
    knpcs=[];
    NPCK.forEach(([name,shirt,pants,,laneY,lo,hi],i)=>{
      knKey(i,0,0); // 1.30: frame jalan dibuat malas saat NPC terlihat, bukan 390 frame di awal
      const x=lo+((i*173)%Math.max(60,hi-lo));
      knpcs.push({img:sc.add.image(x,laneY,`kn${i}00`).setOrigin(.5,.91).setDepth(laneY),x,y:laneY,dir:i%2?1:2,t:Math.random()*9,wait:0,tx:x,i,lo,hi,laneY,mode:''});
      void name;
    });
    night=sc.add.rectangle(CX,CY,CW,CH,0x2c3a6e,0).setOrigin(0).setDepth(4950);
    rainG=sc.add.graphics().setDepth(4960);
    solids=[...B.map(([k,x,y])=>{const im=sc.textures.get(k).getSourceImage() as HTMLCanvasElement;
      return{x:x-im.width/2+6,y:y-im.height*.8,w:im.width-12,h:im.height*.8-6}}),
      {x:4380-110,y:1010-72,w:220,h:66},{x:5900,y:1630,w:360,h:96},...(u.cabangKota?[{x:5050-104,y:1300-128,w:208,h:122}]:[])]; // tabrakan penuh semua gedung kota + cabang warung kota
    blocked=(x:number,y:number)=>x<CX+16||x>CX+CW-16||y<CY+120||y>CY+CH-8||solids.some(r=>x+13>r.x&&x-13<r.x+r.w&&y>r.y&&y-10<r.y+r.h);
  };
  if(u.kota)buildVisual();
  // ---- panel kota ----
  function busPanel(keKota:boolean){
    const h=jam(),buka=h>=6&&h<20;
    sheet(keKota?'Bus ke Kota Sebelah':'Bus pulang ke Desa',
      `Tiket ${rp(TIKET)} · perjalanan 1 jam${macet()?' (macet jam sibuk, tetap 1 jam)':''} · 06.00–20.00.<br>${buka?'Bus siap berangkat.':'Bus terakhir sudah lewat, kembali besok pagi.'}<br>Uangmu ${rp(s.money)}.`,[],
      buka?[[`Naik bus ${rp(TIKET)}`,()=>{if(s.p5.ride>=0)return say('Turun dari kendaraan dulu.');if(!bayar(TIKET,keKota?'Tiket bus ke kota':'Tiket bus pulang'))return;
        advance(60);travel(keKota)}]]:[]);
  }
  const stokMal=(keys:string[])=>{if(u.kotaHari!==s.day){u.kotaHari=s.day;for(const k of[...LANGKA,...LANTAI2])s.stock['mal'+k]=2+((s.day*7+k.length)%3)}
    return keys.map(k=>{const left=s.stock['mal'+k]??0,price=items[k].buy!;
      return{k,label:`${items[k].n}<br>Beli ${rp(price)} · jual di desa ${rp(items[k].sell!)}<br>Stok ${left} · di Tas ${has(k)}`,off:!left||s.money<price,
        fn:()=>{if(!bayar(price,'Beli '+items[k].n))return;s.inv[k]=has(k)+1;s.stock['mal'+k]=left-1;save();malPanel()}}})};
  function malPanel(){
    if(jam()>=21||jam()<9)return sheet('Mal Sukamaju City','Mal buka pukul 09.00–21.00.',[],[]);
    sheet('Mal Sukamaju City — Lantai 1',`Barang langka kota, stok berganti tiap hari. Jual lagi di Pasar Desa untuk untung.<br>Uang ${rp(s.money)}`,stokMal(LANGKA),
      [['Naik ke Lantai 2: elektronik, sneakers, arcade',mal2Panel],
       ['Food court: makan kenyang Rp35.000',()=>{if(bayar(35000,'Food court mal')){s.food=100;s.water=100;s.stamina=Math.min(100,s.stamina+30);save();say('Kenyang dan segar.')}}],
       [`Bioskop Rp40.000${labelCd(s,'bioskop')}`,()=>{if(!siapCd(s,'bioskop',say,'Film berikutnya belum mulai.'))return;if(bayar(40000,'Bioskop')){mulaiCd(s,'bioskop',360);advance(120);s.stamina=100;s.hp=Math.min(100,s.hp+10);save();say('Film selesai, badan rileks.')}}],
       ...(u.tokoKota<5?[[`Sewa toko mal tingkat ${u.tokoKota+1}/5 ${rp(TOKOKOTA_HARGA[u.tokoKota])} (pendapatan ${rp(TOKOKOTA_HARI[u.tokoKota+1])}/hari)`,()=>{if(modal(TOKOKOTA_HARGA[u.tokoKota],'Sewa toko mal')){u.tokoKota++;save();say('Toko malmu buka! Klaim pendapatan harian di Ruko Bisnis.')}}] as [string,()=>void]]:[])]);
  }
  function mal2Panel(){
    sheet('Mal — Lantai 2',`Elektronik, jaket, tas, sneakers, kamera. Harga kota, jual mahal di desa.<br>Uang ${rp(s.money)}`,stokMal(LANTAI2),
      [[`Arcade Rp20.000: main 1 jam${labelCd(s,'arcade')}`,()=>{if(!siapCd(s,'arcade',say,'Mesin arcade sedang dipakai.'))return;if(bayar(20000,'Arcade mal')){mulaiCd(s,'arcade',360);advance(60);s.xp+=15;s.stamina=Math.min(100,s.stamina+10);save();say('Seru! XP +15.')}}],
       ['Turun ke Lantai 1',malPanel]]);
  }
  const jabatan=()=>{let j=JABATAN[0];for(const x of JABATAN)if(u.kantorShift>=x[2])j=x;return j};
  const gajiKantor=()=>Math.round(jabatan()[1]*(1+u.kuliah*.1));
  function kantorPanel(){
    const[nama]=jabatan(),berikut=JABATAN.find(x=>u.kantorShift<x[2]);
    const sudah=u.kantorHari===s.day,buka=jam()>=7&&jam()<18;
    sheet('Kantor PT Maju',`Jabatanmu: <b>${nama}</b> · gaji per shift ${rp(gajiKantor())}${u.kuliah?` (termasuk bonus kuliah ${u.kuliah*10}%)`:''} · total shift ${u.kantorShift}${berikut?`<br>Naik ke ${berikut[0]} setelah ${berikut[2]} shift.`:' · jabatan tertinggi.'}<br>Shift 4 jam, 3 tugas, sekali sehari, 07.00–18.00.${sudah?'<br>Sudah shift hari ini.':''}`,[],
      buka&&!sudah?[['Mulai shift kerja',()=>tugas(0)]]:[]);
  }
  function tugas(i:number){
    const nama=['Mengetik laporan','Rapat tim','Mengarsip berkas'];
    if(i>=3){const[namaJ]=jabatan(),gaji=gajiKantor();u.kantorShift++;u.kantorHari=s.day;
      earn(gaji,`Gaji kantor ${namaJ}`);s.xp+=20;save();
      const naik=JABATAN.find(x=>u.kantorShift===x[2]);
      return say(`Shift selesai. Gaji ${namaJ} +${rp(gaji)}.${naik?` Selamat, naik jabatan jadi ${naik[0]}!`:''}`)}
    sheet('Shift kantor',`Tugas ${i+1}/3: ${nama[i]}. Stamina 12, waktu 1 jam 20 menit.`,[],
      [[nama[i],()=>{if(s.stamina<12)return say('Stamina kurang. Makan dulu.');
        s.stamina-=12;advance(80);save();tugas(i+1)}]]);
  }
  // kerja kota lain: kasir, kurir, satpam, barista, ojek — sekali sehari per pekerjaan
  const KERJA:[string,string,number,number,string][]=[
    ['kasir','Kasir minimarket',80000,2,'Melayani pembeli dan menata rak.'],
    ['kurir','Kurir paket kota',110000,3,'Mengantar paket keliling kota.'],
    ['satpam','Satpam bank',95000,2,'Berjaga dan mengatur antrean.'],
    ['barista','Barista mal',85000,2,'Meracik kopi untuk pengunjung mal.'],
    ['ojek','Ojek online kota',100000,3,'Mengantar penumpang antar titik kota.']];
  function kerjaPanel(){
    const cells=KERJA.map(([id,nama,gaji,jamKerja,desc])=>{
      const sudah=s.stock['jk'+id]===s.day;
      return{label:`<b>${nama}</b><br>${desc}<br>Gaji ${rp(gaji)} · ${jamKerja} jam${sudah?'<br>Sudah hari ini':''}`,off:sudah||jam()<7||jam()>=20,
        fn:()=>{if(s.stamina<jamKerja*8)return say('Stamina kurang untuk kerja ini.');
          s.stamina-=jamKerja*8;advance(jamKerja*60);s.stock['jk'+id]=s.day;earn(gaji,'Gaji '+nama);s.xp+=12;save();say(`${nama} selesai. Gaji +${rp(gaji)}.`);kerjaPanel()}}});
    sheet('Kerja Kota',`Pekerjaan harian kota, sekali sehari per pekerjaan, 07.00–20.00.<br>Uang ${rp(s.money)}`,cells,[]);
  }
  function bankPanel(){
    const bunga=Math.min(50000,Math.floor(s.bank*.01)),sudahBunga=s.stock['bungaHari']===s.day;
    sheet('Bank Kota',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)} · Pinjaman ${rp(u.pinjam)}<br>Tabungan berbunga 1%/hari (maks Rp50.000), klaim tiap hari.`,[],
      [['Tabung Rp100.000',()=>{if(s.money<100000)return say('Uang kurang.');s.money-=100000;s.bank+=100000;log('Tabung bank kota -Rp100.000');save();bankPanel()}],
       ['Tarik Rp100.000',()=>{if(s.bank<100000)return say('Tabungan kurang.');s.bank-=100000;s.money+=100000;save();bankPanel()}],
       ...(bunga>0&&!sudahBunga?[[`Klaim bunga ${rp(bunga)}`,()=>{s.stock['bungaHari']=s.day;s.bank+=bunga;log(`Bunga bank +${rp(bunga)}`);save();say(`Bunga masuk tabungan +${rp(bunga)}.`);bankPanel()}] as [string,()=>void]]:[]),
       ['Pinjam usaha Rp1.000.000 (bunga 5%)',()=>{if(u.pinjam>0)return say(`Masih ada pinjaman ${rp(u.pinjam)}. Lunasi dulu sebelum pinjam lagi.`);u.pinjam+=1050000;s.money+=1000000;log('Pinjaman bank kota +Rp1.000.000');save();say('Pinjaman cair Rp1.000.000, total utang bertambah Rp1.050.000.');bankPanel()}],
       ['Pinjam usaha Rp5.000.000 (bunga 5%)',()=>{if(u.pinjam>0)return say(`Masih ada pinjaman ${rp(u.pinjam)}. Lunasi dulu sebelum pinjam lagi.`);u.pinjam+=5250000;s.money+=5000000;log('Pinjaman bank kota +Rp5.000.000');save();say('Pinjaman cair Rp5.000.000.');bankPanel()}],
       ...(u.pinjam>0?[[`Cicil pinjaman ${rp(Math.min(500000,u.pinjam))}`,()=>{const n=Math.min(500000,u.pinjam);if(!bayar(n,'Cicilan bank'))return;u.pinjam-=n;save();say(u.pinjam?`Sisa pinjaman ${rp(u.pinjam)}.`:'Pinjaman lunas!');bankPanel()}] as [string,()=>void]]:[])]);
  }
  function rsPanel(){
    sheet('RS Kota Sehat',`Kesehatan ${Math.round(s.hp)}/100 · stamina ${Math.round(s.stamina)}/100. Berobat memulihkan penuh.`,[],
      [['Berobat Rp60.000: pulih penuh',()=>{if(bayar(60000,'Berobat RS')){advance(60);s.hp=100;s.stamina=100;save();say('Badan pulih penuh.')}}],
       [`Cek kesehatan Rp25.000${labelCd(s,'cekkesehatan')}`,()=>{if(!siapCd(s,'cekkesehatan',say,'Baru saja cek kesehatan.'))return;if(bayar(25000,'Cek kesehatan')){mulaiCd(s,'cekkesehatan',720);s.hp=Math.min(100,s.hp+25);s.xp+=5;save();say('Hasil cek bagus. Kesehatan +25.')}}],
       ['Beli vitamin Rp35.000',()=>{if(bayar(35000,'Vitamin RS')){s.inv['vitamin']=has('vitamin')+1;save();say('Vitamin masuk Tas.')}}]]);
  }
  function sekolahPanel(){
    const sudah=s.stock['sekolahHari']===s.day;
    sheet('Sekolah Kota','Kursus keterampilan, lomba cerdas cermat, dan perpustakaan kota.',[],
      [['Kursus keterampilan Rp40.000 (2 jam, XP+30)',()=>{if(s.stock['kursuskota']===s.day)return say('Sudah kursus hari ini.');if(bayar(40000,'Kursus sekolah')){s.stock['kursuskota']=s.day;advance(120);s.xp+=30;save();say('Keterampilan naik. XP +30.')}}],
       ...(!sudah?[[`Lomba cerdas cermat Rp20.000`,()=>{if(!bayar(20000,'Lomba cerdas cermat'))return;s.stock['sekolahHari']=s.day;advance(90);
         const menang=(s.day*13+s.xp)%3!==0;if(menang){earn(150000,'Hadiah cerdas cermat');say('Juara! Hadiah +Rp150.000.')}else say('Belum juara, coba lagi besok.');save()}] as [string,()=>void]]:[]),
       [`Baca di perpustakaan (1 jam, XP+12)${labelCd(s,'perpuskota')}`,()=>{if(!siapCd(s,'perpuskota',say,'Buku yang sama baru selesai dibaca.'))return;mulaiCd(s,'perpuskota',720);advance(60);s.xp+=12;save();say('Wawasan bertambah. XP +12.')}]]);
  }
  function kampusPanel(){
    const biaya=300000+u.kuliah*150000;
    sheet('Kampus Sukamaju',`Semester kuliahmu: <b>${u.kuliah}/8</b>${u.kuliah>=8?' · Sarjana! Gaji kantor +80%.':` · tiap semester gaji kantor +10%.<br>Kelas malam 18.00–21.00, biaya semester ${rp(biaya)}.`}`,[],
      u.kuliah<8?[[`Daftar semester ${u.kuliah+1} ${rp(biaya)}`,()=>{
        if(jam()<17||jam()>=21)return say('Kelas malam mulai pukul 17.00–21.00. Datang lagi nanti.');
        if(!bayar(biaya,'Kuliah semester '+(u.kuliah+1)))return;advance(180);u.kuliah++;s.xp+=50;save();
        say(u.kuliah>=8?'Lulus sarjana! Gaji kantor sekarang +80%.':`Semester ${u.kuliah} selesai. Gaji kantor +${u.kuliah*10}%.`)}]]:[]);
  }
  function hotelPanel(){
    sheet('Hotel Asri','Kamar bersih Rp75.000/malam, tidur sampai 06.00, badan pulih penuh.',[],
      [['Tidur di hotel Rp75.000',tidurKota(75000,'Hotel Asri')],
       ...(u.apart?[]:[['Lihat apartemen di timur kota',()=>say('Apartemen Asri ada di distrik timur, beli sekali tidur gratis selamanya.')] as [string,()=>void]])]);
  }
  const tidurKota=(biaya:number,nama:string)=>()=>{if(biaya&&!bayar(biaya,nama))return;
    const min=(1440-s.minutes+360)%1440||1440;if(s.minutes+min>=1440)s.day++;s.minutes=360;
    s.hp=s.stamina=100;s.food=Math.max(10,s.food-15);s.water=Math.max(10,s.water-20);save();say(`Bangun pagi di ${nama}. Badan segar.`)};
  function apartPanel(){
    sheet('Apartemen Asri',u.apart?'Apartemenmu: tidur gratis, pulih penuh, tetangga ramah.':'Beli apartemen Rp6.000.000: tidur gratis selamanya di kota, perabot lengkap.',[],
      u.apart?[['Tidur di apartemen (gratis)',tidurKota(0,'apartemenmu')],
               ['Ngobrol tetangga',()=>{if(s.stock['tetangga']===s.day)return say('Sudah ngobrol dengan tetangga hari ini.');s.stock['tetangga']=s.day;s.xp+=5;save();say('Tetangga apartemen ramah-ramah. XP +5.')}]]
             :[['Beli apartemen Rp6.000.000',()=>{if(modal(6000000,'Beli apartemen kota')){u.apart=1;save();say('Apartemen milikmu! Tidur gratis di kota.');apartPanel()}}]]);
  }
  function kosKotaPanel(){
    sheet('Kos Kota Bu Endah',u.kosKota?'Kamar kosmu: tidur Rp20.000/malam.':'Sewa kamar kos: deposit Rp500.000, lalu tidur Rp20.000/malam (lebih murah dari hotel).',[],
      u.kosKota?[['Tidur di kos Rp20.000',tidurKota(20000,'kos kota')]]
               :[['Deposit kos Rp500.000',()=>{if(modal(500000,'Deposit kos kota')){u.kosKota=1;save();say('Kamar kos jadi milikmu.');kosKotaPanel()}}]]);
  }
  function pasarModernPanel(){
    const jual=['padi','cabai','tomat','jagung','singkong','telur','susu','tahu','tempe','keripiktahu','susukedelai','keju','telurasin','pisang','mangga'];
    const cells=jual.filter(k=>has(k)>0).map(k=>{const price=Math.round((items[k].sell??0)*1.25);
      return{k,label:`${items[k].n} x${has(k)}<br>Jual ${rp(price)} (harga kota +25%)`,fn:()=>{s.inv[k]=has(k)-1;if(!s.inv[k])delete s.inv[k];earn(price,'Jual pasar modern '+items[k].n);save();pasarModernPanel()}}});
    sheet('Pasar Modern',`Membeli hasil desa +25% dari harga dasar. Belanja grosir juga ada.<br>Uang ${rp(s.money)}`,cells,
      [['Belanja grosir: 5 nasi + 5 es teh Rp45.000',()=>{if(bayar(45000,'Belanja grosir')){s.inv['nasi']=has('nasi')+5;s.inv['teh']=has('teh')+5;save();say('Belanjaan masuk Tas.')}}]]);
  }
  function minimarketPanel(){
    const cells=['snack','soda','gorengan','teh','kopi','nasi'].map(k=>({k,label:`${items[k].n}<br>Beli ${rp(items[k].buy!)} · di Tas ${has(k)}`,off:s.money<items[k].buy!,
      fn:()=>{if(bayar(items[k].buy!,'Beli '+items[k].n)){s.inv[k]=has(k)+1;save();minimarketPanel()}}}));
    sheet('Minimarket 24 Jam',`Buka selalu, termasuk tengah malam.<br>Uang ${rp(s.money)}`,cells,[]);
  }
  function bengkelKotaPanel(){
    sheet('Bengkel Kota','Servis alat dan joran sampai awet 100%, modif sepeda, ganti oli kendaraan desa.',[],
      [['Servis semua alat+joran Rp15.000',()=>{if(bayar(15000,'Servis bengkel kota')){for(const k in s.dur)s.dur[k]=100;save();say('Semua alat seperti baru.')}}],
       ['Modif sepeda Rp100.000 (gaya kota)',()=>{if(!s.p5.v.some(v=>v.k==='sepeda'))return say('Kamu belum punya sepeda. Beli di dealer.');
         if(bayar(100000,'Modif sepeda')){const xp=s.stock['xpModifSepeda']?0:10;s.stock['xpModifSepeda']=1;s.xp+=xp;save();say('Sepeda tampil beda.'+(xp?' XP +10.':''))}}]]);
  }
  function dealerPanel(){
    const stok:[string,string,number][]=[['sepeda','Sepeda',150000],['motor','Motor bebek',600000],['matic','Motor matic',900000],['mobil','Mobil',4000000]];
    const cells=stok.map(([k,nama,price])=>({label:`<b>${nama}</b><br>${rp(price)}${s.p5.v.some(v=>v.k===k)?'<br>Sudah punya':''}`,off:s.money<price||s.p5.v.some(v=>v.k===k),
      fn:()=>{if(!modal(price,'Beli '+nama+' dealer kota'))return;s.p5.v.push({k,x:BUS_DESA.x+80,y:BUS_DESA.y+90,fuel:100});save();
        say(`${nama} dibeli, diantar dan diparkir di Terminal Desa.`);dealerPanel()}}));
    sheet('Dealer Motor Mobil',`Kendaraan diantar ke Terminal Desa.<br>Uang ${rp(s.money)}`,cells,[]);
  }
  function stasiunPanel(){
    const tujuan:[string,number,number,number][]=[['Mal Sukamaju City',4780,1000,15000],['Bank Kota',6250,680,20000],['Kampus Sukamaju',7500,680,25000],['Taman Danau Kota',6800,1700,20000],['Terminal Kota',4380,1000,15000]];
    sheet('Stasiun Kota',`Kereta ke Desa 30 menit tiket Rp40.000 (06.00–21.00). Ojek/taksi antar titik kota tarif tetap.${macet()?' Sedang macet jam sibuk.':''}`,[],
      [...(jam()>=6&&jam()<21?[[`Kereta pulang ke Desa Rp40.000`,()=>{if(s.p5.ride>=0)return say('Turun dari kendaraan dulu.');
        if(!bayar(40000,'Tiket kereta'))return;advance(30);travel(false)}] as [string,()=>void]]:[]),
       ...tujuan.map(([nama,x,y,tarif])=>[`Ojek ke ${nama} ${rp(tarif)}`,()=>{if(!bayar(tarif,'Ojek kota'))return;
         advance(macet()?25:12);s.x=x;s.y=y;save();say(`Sampai di ${nama}.`)}] as [string,()=>void])]);
  }
  function bisnisPanel(){
    const perHari=TOKOKOTA_HARI[Math.min(5,u.tokoKota)]+RUKOKOTA_HARI[Math.min(5,u.ruko)],sudah=s.stock['bisnisKotaHari']===s.day;
    sheet('Ruko Bisnis Kota',`Toko mal tingkat ${u.tokoKota}/5 (${rp(TOKOKOTA_HARI[Math.min(5,u.tokoKota)])}/hari) · Ruko tingkat ${u.ruko}/5 (${rp(RUKOKOTA_HARI[Math.min(5,u.ruko)])}/hari)<br>Pendapatan bisnis kota ${rp(perHari)}/hari${sudah?' · sudah diklaim hari ini':''} · total bisnis ${rp(u.kotaBisnis)} · modal kota ${rp(u.kotaModal)}<br><small>Tambahan pendapatan tiap level menurun agar ekonomi seimbang jangka panjang.</small>`,[],
      [...(perHari>0&&!sudah?[[`Klaim pendapatan hari ini ${rp(perHari)}`,()=>{s.stock['bisnisKotaHari']=s.day;earn(perHari,'Pendapatan bisnis kota',true);save();say(`Pendapatan bisnis kota +${rp(perHari)}.`);bisnisPanel()}] as [string,()=>void]]:[]),
       ...(perHari>0?[['Asisten pribadi',()=>panelKaryawan(sc,s,say,'kota',()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))},bisnisPanel)] as [string,()=>void]]:[]),
       ...(u.ruko<5?[[`Sewa ruko tingkat ${u.ruko+1}/5 ${rp(RUKOKOTA_HARGA[u.ruko])} (pendapatan ${rp(RUKOKOTA_HARI[u.ruko+1])}/hari)`,()=>{if(modal(RUKOKOTA_HARGA[u.ruko],'Sewa ruko kota')){u.ruko++;save();say('Rukomu buka!');bisnisPanel()}}] as [string,()=>void]]:[]),
       ...(u.tokoKota<5?[[`Sewa toko mal tingkat ${u.tokoKota+1}/5 ${rp(TOKOKOTA_HARGA[u.tokoKota])} (pendapatan ${rp(TOKOKOTA_HARI[u.tokoKota+1])}/hari)`,()=>{if(modal(TOKOKOTA_HARGA[u.tokoKota],'Sewa toko mal')){u.tokoKota++;save();say('Toko malmu buka!');bisnisPanel()}}] as [string,()=>void]]:[])]);
  }
  function eventPanel(){
    const acara=['Konser musik kota','Pameran UMKM kota','Pasar malam kota'][s.day%3],sudah=u.eventHari===s.day;
    sheet('Plaza Event Kota',`Hari ini: <b>${acara}</b> pukul 15.00–22.00.${sudah?'<br>Sudah ikut hari ini.':''}`,[],
      !sudah&&jam()>=15&&jam()<22?[[`Ikut ${acara} Rp30.000`,()=>{if(!bayar(30000,acara))return;u.eventHari=s.day;advance(120);
        s.xp+=25;s.stamina=Math.min(100,s.stamina+20);
        if(s.day%3===1){earn(120000,'Hasil pameran UMKM',true);say('Pameran ramai! Hasil jualan +Rp120.000, XP +25.')}
        else say(`${acara} seru sekali! XP +25.`);save()}]]:[]);
  }
  function danauPanel(){
    sheet('Taman Danau Kota','Jogging keliling danau, mancing di dermaga, sewa perahu, air mancur menyala malam hari.',[],
      [[`Jogging 1 jam: stamina +40${labelCd(s,'jogging')}`,()=>{if(!siapCd(s,'jogging',say,'Kaki masih pegal habis jogging.'))return;mulaiCd(s,'jogging',240);advance(60);s.stamina=Math.min(100,s.stamina+40);s.hp=Math.min(100,s.hp+5);save();say('Badan segar habis jogging.')}],
       [`Mancing danau kota (umpan cacing)${labelCd(s,'mancingkota')}`,()=>{if(!siapCd(s,'mancingkota',say,'Ikan danau kota menjauh dari dermaga.'))return;if(!has('cacing'))return say('Butuh umpan cacing, beli di minimarket/toko ikan desa.');mulaiCd(s,'mancingkota',120);
         s.inv['cacing']=has('cacing')-1;if(!s.inv['cacing'])delete s.inv['cacing'];advance(45);
         const ikan=['nila','gurame','gabus','sidat'][(s.day*7+Math.floor(s.minutes/60))%4];
         s.inv[ikan]=has(ikan)+1;s.fishXp+=8;save();say(`Dapat ${items[ikan].n} dari danau kota!`)}],
       [`Sewa perahu Rp25.000 (1 jam)${labelCd(s,'perahukota')}`,()=>{if(!siapCd(s,'perahukota',say,'Perahu danau kota sedang dipakai.'))return;if(bayar(25000,'Sewa perahu danau')){mulaiCd(s,'perahukota',360);advance(60);s.xp+=12;s.stamina=100;save();say('Keliling danau naik perahu. XP +12.')}}]]);
  }
  function wartegPanel(){
    sheet('Warteg Bu Wati','Makan kenyang Rp15.000, es teh Rp5.000.',[],
      [['Makan kenyang Rp15.000',()=>{if(bayar(15000,'Warteg')){s.food=100;s.stamina=Math.min(100,s.stamina+20);save();say('Kenyang!')}}],
       ['Es teh Rp5.000',()=>{if(bayar(5000,'Es teh warteg')){s.water=100;save();say('Segar.')}}]]);
  }
  function talkKota(i:number){
    const[name,,,line]=NPCK[i];
    if(s.talked[name]!==s.day){s.talked[name]=s.day;s.rel[name]=Math.min(100,(s.rel[name]??0)+5)}
    dialog(name,`${line}<br><small>Tinggal di ${i%2?'Kos Kota Bu Endah':'Apartemen Asri'}, pulang jalan tiap malam.</small><br><small>Relasi ${s.rel[name]??0}/100</small>`,[['Sampai jumpa',()=>{}]]);
  }
  const hotspots:[number,number,string,()=>void][]=[
    [4380,960,'Terminal Kota: bus pulang',()=>busPanel(false)],
    [4780,960,'Mal Sukamaju City 2 lantai',malPanel],
    [5240,960,'Kantor PT Maju',kantorPanel],
    [5580,960,'Hotel Asri',hotelPanel],
    [4480,1330,'Warteg Bu Wati',wartegPanel],
    [5530,1280,'Taman Kota: istirahat',()=>{if(!siapCd(s,'tamankota',say,'Baru saja istirahat di taman kota.'))return;mulaiCd(s,'tamankota',180);s.stamina=Math.min(100,s.stamina+40);save();say('Duduk di taman kota, stamina pulih.')}],
    [6250,640,'Bank Kota',bankPanel],
    [6620,640,'RS Kota Sehat',rsPanel],
    [7000,640,'Sekolah Kota',sekolahPanel],
    [7500,640,'Kampus Sukamaju',kampusPanel],
    [6250,960,'Apartemen Asri',apartPanel],
    [6650,960,'Pasar Modern',pasarModernPanel],
    [7000,960,'Minimarket 24 Jam',minimarketPanel],
    [7420,960,'Bengkel Kota',bengkelKotaPanel],
    [6600,1660,'Dealer Motor Mobil',dealerPanel],
    [4520,1660,'Stasiun Kota: kereta & ojek',stasiunPanel],
    [5120,1660,'Ruko Bisnis Kota',bisnisPanel],
    [5560,1660,'Kos Kota Bu Endah',kosKotaPanel],
    [6080,1760,'Plaza Event Kota',eventPanel],
    [6800,1730,'Taman Danau Kota',danauPanel],
    [5000,1135,'Papan Kerja Kota',kerjaPanel],
  ];
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(!u.kota){if(Math.hypot(x-BUS_DESA.x,y-BUS_DESA.y)<95)return{label:'Terminal: bus ke Kota Sebelah',run:()=>busPanel(true)};return}
    for(const[hx,hy,label,run]of hotspots)if(Math.hypot(x-hx,y-hy)<100)return{label,run};
    const near=knpcs.filter(n=>Math.hypot(n.x-x,n.y-y)<70).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    if(near.length>1)return{label:`${near.length} warga kota dekat: pilih`,run:()=>dialog('Pilih warga kota','Mau bicara dengan siapa?',[...near.map(n=>[NPCK[n.i][0],()=>talkKota(n.i)] as [string,()=>void]),['Batal',()=>{}]])};
    if(near.length)return{label:NPCK[near[0].i][0],run:()=>talkKota(near[0].i)};
  }
  let fxT=0,farT=0;
  function tick(dt:number,dark:number){
    if(!built)return;
    if(!u.kota){ // 1.30: kota tidak digambar/diupdate tiap frame saat pemain di desa
      if((farT+=dt)<.5)return;dt=farT;farT=0;
      for(const car of cars){car.x+=car.getData('v')*dt;if(car.x>CX+CW+90)car.x=CX-90;if(car.x<CX-90)car.x=CX+CW+90}
      kereta.x+=260*dt;if(kereta.x>CX+CW+320)kereta.x=CX-320;
      for(const n of knpcs){if(n.wait>0)n.wait-=dt;else{const dx=n.tx-n.x;
        if(Math.abs(dx)<8){n.wait=1.5+Math.random()*3.5;n.tx=n.lo+Math.random()*(n.hi-n.lo)}
        else{n.x+=Math.sign(dx)*Math.min(64*dt,Math.abs(dx));n.img.setPosition(n.x,n.y)}}}
      return}
    night.setAlpha(dark*.42);
    const fx=(fxT-=dt)<=0;if(fx)fxT=1/15;
    if(fx)lamps.forEach((l,i)=>l.setAlpha(dark*(.8+Math.sin(sc.time.now/180+i)*.12)));
    const vFaktor=macet()?.38:1; // macet jam sibuk
    for(const car of cars){car.x+=car.getData('v')*vFaktor*dt;if(car.x>CX+CW+90)car.x=CX-90;if(car.x<CX-90)car.x=CX+CW+90}
    kereta.x+=260*dt;if(kereta.x>CX+CW+320)kereta.x=CX-320;
    if(fx){
    // lampu lalu lintas berganti tiap 6 detik
    const fase=Math.floor(sc.time.now/2000)%3;
    tl.clear();tl.fillStyle(0x2b2b33).fillRoundedRect(CX+452,CY+548,26,74,6);
    [0xff5a4d,0xffc53a,0x3ac05a].forEach((col,i)=>{tl.fillStyle(i===fase?col:0x44484e).fillCircle(CX+465,CY+564+i*22,8)});
    // bendera event berkibar + air mancur danau (particles fallback)
    for(const fg of flags){const fx=fg.getData('x') as number,w=Math.sin(sc.time.now/160+fx)*7;
      fg.clear();fg.lineStyle(4,0x5a4230).lineBetween(fx,1780,fx,1650);
      fg.fillStyle(0xc6452e).fillTriangle(fx,1650,fx+52,1662+w,fx,1678)}
    fountain.clear();
    for(let i=0;i<26;i++){const a=i/26*6.28,r=18+((sc.time.now/14+i*37)%70);
      fountain.fillStyle(0xbfe8f5,.75).fillCircle(6950+Math.cos(a)*r,1730+Math.sin(a)*r*.45-((sc.time.now/9+i*53)%46),2.6)}
    fountain.fillStyle(0x8a9aa4).fillEllipse(6950,1736,120,30,10);
    // hujan kota sore musim hujan: garis hujan + genangan memantulkan lampu (planar fallback)
    rainG.clear();
    if(u.kota&&hujanKota()){
      rainG.lineStyle(2,0x9fd4ee,.55);
      const ox=s.x,oy=s.y;
      for(let i=0;i<90;i++){const rx=ox-460+((i*97+sc.time.now/3)%920),ry=oy-280+((i*61+sc.time.now/1.4)%560);
        rainG.lineBetween(rx,ry,rx-5,ry+16)}
      rainG.fillStyle(0x6cc8f5,.16);
      for(let i=0;i<14;i++)rainG.fillEllipse(ox-420+(i*173)%840,oy-200+(i*131)%420,70,13,10);
    }
    }
    for(const n of knpcs){
      const dp=Math.hypot(n.x-s.x,n.y-s.y);
      // 1.41: NPC kota wajib rumah/ngekos — malam pulang jalan ke Apartemen
      // Asri / Kos Kota Bu Endah, pagi kembali ke jalur aktivitasnya
      const malam=s.minutes>=1260||s.minutes<360;
      const rumah=n.i%2?{x:5560+((n.i*41)%140)-70,y:1705}:{x:6250+((n.i*41)%160)-80,y:1035};
      const tujuan=malam?rumah:{x:(n.lo+n.hi)/2,y:n.laneY};
      if(Math.hypot(n.x-tujuan.x,n.y-tujuan.y)>24&&(malam||n.mode==='pulang')){
        const dx=tujuan.x-n.x,dy=tujuan.y-n.y,d=Math.hypot(dx,dy),sp=140*dt;
        n.x+=dx/d*Math.min(sp,d);n.y+=dy/d*Math.min(sp,d);
        n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);n.t+=dt*8;
        if(dp<900)n.img.setTexture(knKey(n.i,n.dir,1+Math.floor(n.t)%WALK)).setPosition(n.x,n.y).setDepth(n.y);
        else n.img.setPosition(n.x,n.y);
        if(!malam&&Math.hypot(n.x-tujuan.x,n.y-tujuan.y)<=24)n.mode='';
        else if(malam)n.mode='pulang';
        continue;
      }
      if(malam){n.mode='pulang';if(dp<760)n.img.setTexture(knKey(n.i,0,Math.floor(sc.time.now/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      n.mode='';
      if(u.kota&&dp<52){n.dir=Math.abs(s.x-n.x)>Math.abs(s.y-n.y)?(s.x<n.x?1:2):(s.y<n.y?3:0);
        n.img.setTexture(knKey(n.i,n.dir,Math.floor(sc.time.now/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      if(n.wait>0){n.wait-=dt;if(dp<760)n.img.setTexture(knKey(n.i,0,Math.floor(sc.time.now/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      const dx=n.tx-n.x;
      if(Math.abs(dx)<8){n.wait=1.5+Math.random()*3.5;n.tx=n.lo+Math.random()*(n.hi-n.lo)}
      else{n.dir=dx<0?1:2;n.x+=Math.sign(dx)*Math.min(64*dt,Math.abs(dx));n.t+=dt*8;
        if(dp<760)n.img.setTexture(knKey(n.i,n.dir,1+Math.floor(n.t)%WALK)).setPosition(n.x,n.y).setDepth(n.y);else n.img.setPosition(n.x,n.y)}
    }
  }
  function mini(m:CanvasRenderingContext2D){
    const k=130/CW,ky=130/CH;m.fillStyle='#7d8a72';m.fillRect(0,0,130,130);
    m.fillStyle='#3c4046';m.fillRect(0,590*ky,130,110*ky);m.fillRect(0,1095*ky,130,100*ky);
    m.fillRect(1760*k,0,100*k,130);m.fillRect(2960*k,0,100*k,130);
    m.fillStyle='#6cc8f5';m.beginPath();m.ellipse(2750*k,1330*ky,400*k,195*ky,0,0,7);m.fill();
    m.fillStyle='#e8dcc8';for(const[,x,y]of B)m.fillRect((x-CX-90)*k,(y-CY-120)*ky,180*k,120*ky);
    m.fillStyle='#ffd34d';for(const n of knpcs)m.fillRect((n.x-CX)*k-1.5,(n.y-CY)*ky-1.5,3,3);
    m.fillStyle='#fff';m.beginPath();m.arc((s.x-CX)*k,(s.y-CY)*ky,4,0,7);m.fill();m.strokeStyle='#2a190b';m.stroke();
    m.fillStyle='#2a190b';m.font='bold 10px sans-serif';m.textAlign='center';m.fillText('KOTA BESAR',65,12);
  }
  return{find,tick,mini,blocked:(x:number,y:number)=>blocked(x,y),busPanel,hotelPanel,build:buildVisual,built:()=>built};
}
