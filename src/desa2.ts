import Phaser from 'phaser';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,dab,soft,hero,WALK,BLINK,facet,material,roofTiles,windowPane,grad,poly} from './art';
import type {Rect} from './world';
import {dialog,muatLalu} from './ui';
import {panelKaryawan} from './karyawan';
import {siapCd,mulaiCd,labelCd} from './cooldown';
import {PINDAH,LOTS,sudahPindah} from './perluasan';
import type {Nav,P} from './nav';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Bagian desa perluasan 5x (1.23.0): kebun teh, tambang, pantai, gunung camping,
// puskesmas, homestay, ojek, bank desa, bengkel modif, hajatan, ronda,
// masjid besar, balai baru, sekolah, danau besar, NPC+misi+festival baru.
const NPCD:[string,string,string,string,number,number,number][]=[
 ['Bu Sari (pemilik homestay)','#d84a7a','#5a3a2a','Homestayku menerima tamu wisata. Bantu promosi, dapat komisi.',960,380,700],
 ['Pak Dedi (ojek desa)','#4a9a3a','#2b2b33','Ojek desa antar ke mana saja, tarif tetap tidak capek.',2920,760,1250],
 ['Bidan Rina (puskesmas)','#e8f4ee','#3a7a8a','Puskesmas buka tiap hari. Jaga kesehatan, imunisasi gratis.',2520,180,520],
 ['Pak Haji Salim (takmir masjid)','#e8e0c8','#5a4a2a','Masjid besar baru selesai. Pengajian tiap malam Jumat.',880,560,840],
 ['Mbak Wulan (pemandu wisata)','#2a8ac0','#3a3f6a','Wisatawan suka pantai dan kebun teh. Homestay pasti ramai.',3050,2900,3300],
 ['Pak Karman (penambang)','#6a5a4a','#3a322a','Tambang baru lebih dalam. Permata langka harganya mahal.',720,2750,3150],
 ['Bu Tuti (petik teh)','#3a9a6a','#4a3a26','Daun teh segar dipetik pagi. Jual ke pasar, untung bagus.',540,2120,2520],
 ['Mas Rizki (pendaki)','#e86a2a','#2b2b33','Camping di gunung, api unggun dan bintang. Madu hutan juga ada.',430,2950,3300],
 ['Pak Lurah Muda (balai)','#2f5a8a','#2b2b33','Balai baru melayani KTP, misi desa, dan festival warga.',2520,640,980],
 ['Mbak Nia (guru sekolah)','#c6458a','#3a2c4a','Sekolah ada lomba dan kursus anak. Anakmu bisa ikut.',3340,1980,2320]];
/** 10 NPC perluasan desa ngekos di Kos Sukamaju dekat Terminal (pulang jalan tiap
 * malam) sebelum pindah ke rumah & usaha sendiri di perumahan baru. */
export const CALON_KOS:string[]=NPCD.map(n=>n[0].replace(/\s*\(.*\)/,''));
/** Registry bangunan desa2: jarak antar-bangunan >=70px, satu sumber gambar+tabrakan.
 * [key,x,baseY,w,h] — tabrakan menutup dinding+atap bawah, pintu selatan tetap terjangkau. */
export const DESA2_BLD:[string,number,number,number,number][]=[
 ['d2_puskesmas',340,2460,300,240],['d2_homestay',315,950,300,250],['d2_bank',1240,2460,280,240],
 ['d2_balai',800,2460,340,260],['d2_sekolah',2150,3280,320,240],['d2_modif',1740,2820,280,230],
 ['d2_masjid',630,800,340,330],['d2_tambang',2880,720,320,260],['d2_ronda',900,990,190,190],
 ['d2_hajatan',340,2080,360,240],['d2_pantai',3120,3120,300,220],['d2_camping',3200,420,300,230]];
export const DESA2_SOLIDS:Rect[]=DESA2_BLD.map(([,x,y,w,h])=>({x:x-w/2+6,y:y-h*.78,w:w-12,h:h*.78-6}));
export function makeDesa2(sc:Phaser.Scene,s:Save,say:(t:string)=>void,nav?:Nav){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const bayar=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;log(`${why} -${rp(n)}`);return true};
  const earn=(n:number,why:string,bisnis=false)=>{s.money+=n;s.earned+=n;if(bisnis)u.desaPendapatan+=n;log(`${why} +${rp(n)}`)};
  const advance=(min:number)=>{s.minutes+=min;while(s.minutes>=1440){s.minutes-=1440;s.day++}};
  const jam=()=>s.minutes/60;
  const sekali=(id:string)=>s.stock['d2'+id]===s.day;
  const tandai=(id:string)=>{s.stock['d2'+id]=s.day};
  const beri=(k:string,n=1)=>{s.inv[k]=has(k)+n};
  const ambil=(k:string,n=1)=>{s.inv[k]=has(k)-n;if(s.inv[k]<=0)delete s.inv[k]};
  // sembunyikan pohon/semak yang menimpa zona baru agar tidak kehalang
  const zona:[number,number,number,number][]=[[2050,180,560,520],[2680,120,700,760],[3000,2920,400,380],[380,850,320,180],[150,1800,1500,820],[1550,2540,420,360],[1950,3000,420,360]];
  for(const o of sc.children.list)if(o instanceof Phaser.GameObjects.Image&&o.x<3420&&/^(tree|bush|palm|bamboo|pisang)$/.test(o.texture.key)){
    const l=o.x-o.displayWidth*o.originX,t=o.y-o.displayHeight*o.originY;
    if(zona.some(([x,y,w,h])=>l<x+w&&l+o.displayWidth>x&&t<y+h&&t+o.displayHeight>y))o.setAlpha(0)}
  // ---- tanah & bentuk objek berlapis (texture mapping, AO alas, soft shadow) ----
  // 1.29 anti-lag: tanah area baru dipanggang ke tekstur canvas sekali.
  // Sebelumnya Graphics 421 ribu perintah diputar ulang tiap frame (biang FPS 20).
  const ell=(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,col:string,a=1)=>dab(c,x,y,w/2,h/2,col,a);
  // wilayah utara: kebun teh berundak + gunung (2000..3400, 0..900)
  tex(sc,'d2_tanah_utara',1400,900,c=>{c.translate(-2000,0);
    for(let i=0;i<7;i++){ell(c,2320,300+i*58,560-i*30,64,i%2?'#4f9a3a':'#3f8a30');
      ell(c,2320,318+i*58,560-i*30,26,'#2f6a26')}
    c.fillStyle='#c9a86a';c.fillRect(2288,240,64,470);
    poly(c,[2920,430,3120,90,3340,430],'#6a7a5a');
    poly(c,[3000,430,3120,90,3340,430],'#7d8f6a');
    poly(c,[3062,190,3120,90,3184,196],'#f4f7f2');
    c.fillStyle='#8a6a42';c.fillRect(3096,300,48,150);
    for(let i=0;i<2600;i++){const x=2000+Math.random()*1400,y=Math.random()*900;
      ell(c,x,y,3,2,i%3?'#ffffff':'#1d3008',.07)}
    // baris teh di atas undakan
    for(let i=0;i<7;i++){ell(c,2320,300+i*58,560-i*30,52,i%2?'#55a83e':'#478f32',.92);
      for(let x=2080;x<2560;x+=36)dab(c,x+((i*17)%20),292+i*58,7,7,'#9ccc4a',.8)}
  });
  sc.add.image(2000,0,'d2_tanah_utara').setOrigin(0).setDepth(-6);
  // wilayah pantai tenggara (2900..3420, 2900..3400)
  tex(sc,'d2_tanah_pantai',520,500,c=>{c.translate(-2900,-2900);
    c.fillStyle='#eed9a4';c.fillRect(2980,2960,420,340);
    c.fillStyle='#2f8ac0';c.fillRect(3260,2960,140,340);
    c.fillStyle='#6cc8f5';c.fillRect(3236,2960,30,340);
    for(let i=0;i<40;i++)ell(c,3010+(i*53)%360,2990+(i*71)%290,16,5,'#ffffff',.5);
    for(let i=0;i<1400;i++){const x=2900+Math.random()*520,y=2900+Math.random()*430;
      ell(c,x,y,3,2,i%3?'#ffffff':'#8a6a42',.1)}
  });
  sc.add.image(2900,2900,'d2_tanah_pantai').setOrigin(0).setDepth(-6);
  // lapangan hajatan
  tex(sc,'d2_tanah_hajatan',460,220,c=>{ell(c,230,110,430,190,'#d8c8a0')});
  sc.add.image(110,2020,'d2_tanah_hajatan').setOrigin(0).setDepth(-6);
  const bld=(key:string,w:number,h:number,wall:string,roof:string,sign:string,signCol:string,extra?:(c:CanvasRenderingContext2D)=>void)=>{
    tex(sc,key,w,h,c=>{
      soft(c,w/2,h-4,w*.54,13);
      const wy=h*.42,wh=h*.52;
      // dinding depan + sisi kanan faset (ketentuan bangunan Claude awal: tidak plat)
      c.fillStyle=wall;c.fillRect(14,wy,w-42,wh);
      material(c,14,wy,w-42,wh,sign.includes('BANK')||sign.includes('PUSKESMAS')?'beton':'bata');
      poly(c,[w-28,wy,w-8,wy+16,w-8,h-6,w-28,h-6],wall);
      poly(c,[w-28,wy,w-8,wy+16,w-8,h-6,w-28,h-6],'#1a0e2e45');
      c.strokeStyle='#2a160a44';c.lineWidth=1.2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w-28,wy+22+i*20);c.lineTo(w-8,wy+36+i*20);c.stroke()}
      windowPane(c,w-24,wy+34,13,22,'#2a7a8a99');
      // fondasi batu berlapis + teras papan + tiang
      for(let x=12;x<w-24;x+=19){c.fillStyle=x%38?'#8f8878':'#aaa391';c.beginPath();c.roundRect(x,h-17,18,11,4);c.fill();c.fillStyle='#fff4';c.fillRect(x+3,h-16,11,2.4)}
      c.fillStyle=grad(c,h-30,h-14,'#b98a55','#6f4a2a');c.fillRect(8,h-28,w-32,12);
      for(let x=8;x<w-24;x+=20){c.fillStyle='#0003';c.fillRect(x,h-28,1.6,12)}
      for(const x of[20,w-52]){c.fillStyle='#6a4526';c.fillRect(x,wy+8,7,wh-16);c.fillStyle='#fff3';c.fillRect(x,wy+8,2,wh-16)}
      // jendela berlapis + pintu panel + lampu teras + tanaman
      windowPane(c,w*.13,wy+wh*.2,w*.17,wh*.34,'#c6452e99',true);
      windowPane(c,w*.7,wy+wh*.2,w*.17,wh*.34,'#2a7a8a99',false);
      c.fillStyle='#4a2f17';c.fillRect(w/2-23,h*.58-3,46,h*.36+3);
      c.fillStyle='#6a4526';c.fillRect(w/2-20,h*.58,40,h*.36);
      c.fillStyle='#8b5d33';c.fillRect(w/2-16,h*.58+3,14,h*.36-6);c.fillRect(w/2+2,h*.58+3,14,h*.36-6);
      c.strokeStyle='#3a200c66';for(const x of[w/2-12,w/2-6,w/2+7,w/2+13]){c.beginPath();c.moveTo(x,h*.58+5);c.lineTo(x,h*.94-3);c.stroke()}
      dab(c,w/2+13,h*.76,2.6,2.6,'#e6c26a');dab(c,w/2+12.4,h*.76-1,.9,.9,'#fff2c0');
      c.fillStyle='#8f8878';c.beginPath();c.roundRect(w/2-26,h-14,52,8,3);c.fill();c.fillStyle='#cfc8b8';c.fillRect(w/2-22,h-14,44,2.6);
      dab(c,w/2+34,h*.62,10,10,'#ffd27a',.35);c.fillStyle='#3a2a18';c.fillRect(w/2+31,h*.58,6,5);dab(c,w/2+34,h*.63,3.6,4.6,'#ffdf8a');
      for(const x of[30,w-64]){dab(c,x,h-22,17,11,'#2f6a26');dab(c,x-4,h-30,12,9,'#4f8633');dab(c,x+6,h-34,3,3,'#e86a9a')}
      facet(c,14,wy,w-42,wh);
      // atap genteng sisik berlapis + papan nama kayu di bawah lisplang
      roofTiles(c,0,h*.13,w,h*.34,roof);
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(w/2-Math.min(142,w/2-8),h*.3,Math.min(284,w-16),36,8);c.fill();
      material(c,w/2-Math.min(142,w/2-8),h*.3,Math.min(284,w-16),36,'papan');
      c.fillStyle=signCol;c.beginPath();c.roundRect(w/2-Math.min(138,w/2-12),h*.3+4,Math.min(276,w-24),28,6);c.fill();
      c.fillStyle='#fff7e0';c.font='bold 17px Verdana';c.textAlign='center';c.fillText(sign,w/2,h*.3+24,Math.min(268,w-32));
      extra?.(c);
    });};
  bld('d2_puskesmas',300,240,'#eef4ee','#2f8a6a','PUSKESMAS SUKAMAJU','#2f8a6a',c=>{
    c.fillStyle='#c03a3a';c.fillRect(132,52,36,12);c.fillRect(144,40,12,36)});
  bld('d2_homestay',300,250,'#f0e2c0','#b4452f','HOMESTAY SUKAMAJU','#a05a2a',c=>{
    for(const x of[36,236]){dab(c,x,196,20,14,'#3f7a2e');dab(c,x,182,14,10,'#e86a9a')}});
  bld('d2_bank',280,240,'#d8e4ee','#1d5a8a','BANK DESA','#1d5a8a');
  bld('d2_balai',340,260,'#e9e1c8','#a4472f','BALAI DESA BARU','#7a3a22',c=>{
    c.fillStyle='#c6452e';c.fillRect(28,44,284,10);c.fillStyle='#fff7e0';c.font='bold 14px Verdana';c.fillText('MELAYANI WARGA · MISI · FESTIVAL',170,40,280)});
  bld('d2_sekolah',320,240,'#f2e2bd','#c4432c','SD SUKAMAJU BARU','#2f7a4a',c=>{
    c.fillStyle='#5a4230';c.fillRect(286,30,6,90);c.fillStyle='#c6452e';c.beginPath();c.moveTo(292,32);c.lineTo(326,42);c.lineTo(292,54);c.fill()});
  bld('d2_modif',280,230,'#d8d0c0','#5a5f6a','BENGKEL MODIF','#3a3f46',c=>{
    c.fillStyle='#2b2b33';c.beginPath();c.arc(52,204,17,0,7);c.arc(228,204,17,0,7);c.fill();
    c.fillStyle='#8d9298';c.beginPath();c.arc(52,204,7,0,7);c.arc(228,204,7,0,7);c.fill()});
  // masjid besar: kubah berlapis, menara, bulan sabit
  tex(sc,'d2_masjid',340,330,c=>{
    soft(c,170,318,150,14);
    c.fillStyle='#eef2e4';c.fillRect(50,190,240,120);
    for(let i=0;i<5;i++){c.fillStyle='#3a7a6a';c.beginPath();c.roundRect(66+i*46,226,30,58,14);c.fill();
      c.fillStyle='#a9dcea';c.beginPath();c.roundRect(70+i*46,230,22,50,11);c.fill()}
    c.fillStyle='#2f8a6a';c.beginPath();c.moveTo(40,196);c.lineTo(170,96);c.lineTo(300,196);c.closePath();c.fill();
    const g=c.createRadialGradient(150,120,10,170,170,120);g.addColorStop(0,'#5ac08a');g.addColorStop(1,'#1d6a4a');
    c.fillStyle=g;c.beginPath();c.ellipse(170,168,86,72,0,3.14,6.28);c.fill();
    c.strokeStyle='#ffffff55';c.lineWidth=3;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(170,168,Math.abs(i)*24+8,70,0,3.14,6.28);c.stroke()}
    c.fillStyle='#e8c53a';c.fillRect(166,58,8,42);
    c.beginPath();c.arc(170,48,15,.7,5.6);c.arc(178,44,12,5.4,.9,true);c.fill();
    for(const x of[22,296]){c.fillStyle='#eef2e4';c.fillRect(x,120,22,190);
      c.fillStyle='#2f8a6a';c.beginPath();c.moveTo(x-6,126);c.lineTo(x+11,72);c.lineTo(x+28,126);c.closePath();c.fill();
      c.fillStyle='#e8c53a';dab(c,x+11,66,5,5,'#e8c53a');
      c.fillStyle='#3a7a6a';c.fillRect(x+5,150,12,26);c.fillRect(x+5,210,12,26)}
    c.fillStyle='#1d6a4a';c.beginPath();c.roundRect(86,286,168,30,8);c.fill();
    c.fillStyle='#fff7e0';c.font='bold 17px Verdana';c.textAlign='center';c.fillText('MASJID BESAR',170,307);
  });
  // tambang: mulut gua, rel, gerobak, lampu
  tex(sc,'d2_tambang',320,260,c=>{
    soft(c,160,248,145,13);
    c.fillStyle='#6a625a';c.beginPath();c.moveTo(10,250);c.lineTo(60,80);c.lineTo(160,30);c.lineTo(270,80);c.lineTo(312,250);c.closePath();c.fill();
    c.fillStyle='#7d746a';c.beginPath();c.moveTo(60,80);c.lineTo(160,30);c.lineTo(200,250);c.lineTo(90,250);c.closePath();c.fill();
    for(let i=0;i<70;i++)dab(c,30+Math.random()*260,60+Math.random()*180,7,4,i%3?'#5a524a':'#8d847a',.7);
    c.fillStyle='#171310';c.beginPath();c.ellipse(160,196,62,58,0,3.14,6.28);c.fillRect(98,196,124,54);c.fill();
    c.strokeStyle='#5a4230';c.lineWidth=12;c.beginPath();c.ellipse(160,196,66,62,0,3.14,6.28);c.stroke();
    c.fillStyle='#5a4230';c.fillRect(88,120,144,14);
    c.fillStyle='#f6e3b0';c.font='bold 17px Verdana';c.textAlign='center';c.fillText('TAMBANG SUKAMAJU',160,112);
    c.strokeStyle='#3c4046';c.lineWidth=5;c.beginPath();c.moveTo(112,252);c.lineTo(146,206);c.moveTo(208,252);c.lineTo(174,206);c.stroke();
    c.fillStyle='#8a6a42';for(let i=0;i<5;i++)c.fillRect(112+i*4,244-i*9,96-i*8,6);
    c.fillStyle='#4a3a2a';c.beginPath();c.roundRect(126,196,68,34,6);c.fill();
    dab(c,146,194,17,10,'#b9bcc0');dab(c,176,192,15,9,'#f0c430');
    c.fillStyle='#1d1b19';for(const x of[140,182]){c.beginPath();c.arc(x,234,10,0,7);c.fill()}
    dab(c,92,150,9,9,'#ffd27a');dab(c,228,150,9,9,'#ffd27a');
  });
  // pos ronda + hajatan tenda + payung pantai + tenda camping (objek berbentuk, bukan plat)
  tex(sc,'d2_ronda',190,190,c=>{
    soft(c,95,180,80,11);
    c.fillStyle='#6a4526';for(const x of[30,148])c.fillRect(x,84,10,88);
    c.fillStyle='#a57440';c.fillRect(24,140,142,12);c.fillRect(24,104,142,8);
    for(let x=30;x<160;x+=16)c.fillRect(x,112,6,30);
    c.fillStyle='#7a4a2a';c.beginPath();c.moveTo(4,92);c.lineTo(95,26);c.lineTo(186,92);c.lineTo(172,100);c.lineTo(95,44);c.lineTo(18,100);c.closePath();c.fill();
    c.strokeStyle='#00000033';for(let i=0;i<6;i++){c.beginPath();c.moveTo(20+i*26,92);c.lineTo(80+i*7,36);c.stroke()}
    c.fillStyle='#4d2f17';c.beginPath();c.roundRect(42,58,106,28,6);c.fill();
    c.fillStyle='#ffedb8';c.font='bold 16px Verdana';c.textAlign='center';c.fillText('POS RONDA',95,77);
    dab(c,95,122,10,12,'#ffd27a');c.fillStyle='#5a4230';c.fillRect(88,104,14,8);
  });
  tex(sc,'d2_hajatan',360,240,c=>{
    soft(c,180,228,165,12);
    for(let i=0;i<8;i++){c.fillStyle=i%2?'#fbf6e4':'#c6452e';
      c.beginPath();c.moveTo(10+i*44,96);c.lineTo(54+i*44,96);c.lineTo(180,34);c.closePath();c.fill()}
    c.fillStyle='#6a4526';for(const x of[26,326])c.fillRect(x,96,10,120);
    c.fillStyle='#8a5a30';c.fillRect(60,176,240,40);
    for(let i=0;i<7;i++){dab(c,86+i*32,172,13,9,['#e8b63a','#c6452e','#3a9a6a'][i%3])}
    c.fillStyle='#7a2a1d';c.beginPath();c.roundRect(96,118,168,32,8);c.fill();
    c.fillStyle='#fff7e0';c.font='bold 17px Verdana';c.textAlign='center';c.fillText('HAJATAN WARGA',180,140);
    for(let i=0;i<9;i++){c.fillStyle=['#e8b63a','#3ac05a','#d84a7a'][i%3];c.beginPath();c.moveTo(30+i*38,100);c.lineTo(48+i*38,100);c.lineTo(39+i*38,122);c.fill()}
  });
  tex(sc,'d2_pantai',300,220,c=>{
    soft(c,150,208,130,11);
    c.fillStyle='#8a6a42';c.fillRect(146,86,8,112);
    for(let i=0;i<8;i++){c.fillStyle=i%2?'#fbf6e4':'#2a8ac0';
      c.beginPath();c.moveTo(150,80);c.lineTo(30+i*34,128);c.lineTo(64+i*34,128);c.closePath();c.fill()}
    c.fillStyle='#c6452e';c.beginPath();c.roundRect(84,176,132,20,10);c.fill();
    c.fillStyle='#fbf6e4';c.fillRect(84,184,132,5);
    c.fillStyle='#6a4526';c.beginPath();c.moveTo(226,196);c.lineTo(292,196);c.lineTo(276,216);c.lineTo(240,216);c.closePath();c.fill();
    c.fillStyle='#fbf6e4';c.beginPath();c.moveTo(258,196);c.lineTo(258,142);c.lineTo(288,190);c.closePath();c.fill();
    c.fillStyle='#1d6a8a';c.beginPath();c.roundRect(62,132,176,30,8);c.fill();
    c.fillStyle='#fff7e0';c.font='bold 17px Verdana';c.textAlign='center';c.fillText('PANTAI SUKAMAJU',150,153);
  });
  tex(sc,'d2_camping',300,230,c=>{
    soft(c,150,218,135,11);
    c.fillStyle='#e86a2a';c.beginPath();c.moveTo(40,210);c.lineTo(120,96);c.lineTo(200,210);c.closePath();c.fill();
    c.fillStyle='#c6531d';c.beginPath();c.moveTo(120,96);c.lineTo(200,210);c.lineTo(150,210);c.closePath();c.fill();
    c.fillStyle='#3a2410';c.beginPath();c.moveTo(96,210);c.lineTo(120,150);c.lineTo(144,210);c.closePath();c.fill();
    c.strokeStyle='#5a4230';c.lineWidth=4;c.beginPath();c.moveTo(120,96);c.lineTo(120,72);c.stroke();
    c.fillStyle='#c6452e';c.beginPath();c.moveTo(120,72);c.lineTo(152,80);c.lineTo(120,90);c.fill();
    for(const[x,y]of[[228,204],[252,210],[240,192]]){c.fillStyle='#6a4526';c.beginPath();c.roundRect(x-22,y,44,10,5);c.fill()}
    c.fillStyle='#4d6a2a';c.beginPath();c.roundRect(62,44,176,30,8);c.fill();
    c.fillStyle='#fff7e0';c.font='bold 16px Verdana';c.textAlign='center';c.fillText('CAMPING GUNUNG',150,65);
  });
  // gambar persis dari registry yang sama dengan tabrakan: tidak ada lagi geser
  for(const[k,x,y]of DESA2_BLD)sc.add.image(x,y,k).setOrigin(.5,1).setDepth(y);
  if(u.homestay)sc.add.text(315,968,`Homestay milikmu · Lv${u.homestay}/5`,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#8a2a1a',padding:{x:6,y:3}}).setOrigin(.5).setDepth(990);
  // keranjang teh + papan zona berbentuk
  const sign=(x:number,y:number,t:string)=>{const g=sc.add.graphics().setDepth(y);
    g.fillStyle(0x5b381c).fillRect(x-70,y-44,8,44).fillRect(x+62,y-44,8,44);
    g.fillStyle(0xa8743f).fillRoundedRect(x-92,y-78,184,38,8);
    sc.add.text(x,y-59,t,{fontFamily:'Verdana',fontSize:'16px',fontStyle:'bold',color:'#ffedb8'}).setOrigin(.5).setDepth(y+1)};
  sign(2320,760,'KEBUN TEH');sign(3120,540,'GUNUNG CAMPING');sign(3000,2960,'PANTAI');
  // animasi: ombak, api unggun, bendera, kabut teh, gerobak tambang
  const fx=sc.add.graphics().setDepth(3300);
  interface DN{img:Phaser.GameObjects.Image;x:number;y:number;dir:number;t:number;wait:number;tx:number;i:number;lo:number;hi:number;laneY:number;path:P[];mode:string}
  const dnpcs:DN[]=[];
  const dnKey=(i:number,d:number,f:number)=>{const k=`dn${i}${d}${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,d,f,NPCD[i][1],'#3a3f6a','',i%4));return k};
  NPCD.forEach(([name,shirt,pants,,laneY0,lo0,hi0],i)=>{
    dnKey(i,0,0); // 1.30: frame jalan malas
    // 1.35: yang sudah pindah tinggal & bekerja di depan rumah/usaha barunya
    const pindah=sudahPindah(s,i),lot=LOTS[PINDAH[i].lot];
    const laneY=pindah?lot.y+58:laneY0,lo=pindah?lot.x-150:lo0,hi=pindah?lot.x+150:hi0;
    const x=lo+((i*149)%Math.max(60,hi-lo));
    dnpcs.push({img:sc.add.image(x,laneY,`dn${i}00`).setOrigin(.5,.91).setDepth(laneY),x,y:laneY,dir:i%2?1:2,t:Math.random()*9,wait:0,tx:x,i,lo,hi,laneY,path:[],mode:''});
    void name;
  });
  // ---- panel fitur ----
  function tehPanel(){
    sheet('Kebun Teh Sukamaju',`Petik daun teh segar, jual di Pasar Desa. Daun teh di Tas: ${has('daunteh')}.`,[],[
      [`Petik teh 1 jam (stamina 10)${labelCd(s,'petikteh')}`,()=>{if(!siapCd(s,'petikteh',say,'Pucuk teh belum tumbuh lagi.'))return;if(s.stamina<10)return say('Stamina kurang.');
        mulaiCd(s,'petikteh',240);s.stamina-=10;advance(60);const n=3+(s.day%3);beri('daunteh',n);s.farmXp+=6;save();say(`Dapat ${n} daun teh segar.`);tehPanel()}],
      ['Seduh teh kebun Rp5.000',()=>{if(bayar(5000,'Teh kebun')){s.water=100;s.stamina=Math.min(100,s.stamina+15);save();say('Teh kebun hangat, segar.')}}],
      ['Bantu pemetik teh (gaji harian)',()=>{if(sekali('tehkerja'))return say('Sudah bantu hari ini.');
        if(s.stamina<20)return say('Stamina kurang.');tandai('tehkerja');s.stamina-=20;advance(180);
        earn(70000,'Gaji petik teh');s.farmXp+=10;save();say('Gaji petik teh +Rp70.000.')}]]);
  }
  function tambangPanel(){
    sheet('Tambang Sukamaju',`Gali batu, besi, emas, dan permata langka. Sekop membuat hasil lebih banyak.`,[],[
      [`Menggali 1 jam (stamina 15)${labelCd(s,'gali')}`,()=>{if(!siapCd(s,'gali',say,'Galian tambang perlu digali bergantian, belum aman.'))return;if(s.stamina<15)return say('Stamina kurang.');
        s.stamina-=15;advance(60);const r=(s.day*17+Math.floor(s.minutes/60)*7)%10;
        const k=r<4?'batu':r<7?'besi':r<9?'emas':'permata';const n=k==='permata'?1:has('sekop')?2:1;
        mulaiCd(s,'gali',k==='permata'?1440:180);
        beri(k,n);s.xp+=8;save();say(`Dapat ${n} ${items[k].n}!`);tambangPanel()}],
      ['Kerja tambang harian (gaji)',()=>{if(sekali('tambangkerja'))return say('Sudah kerja tambang hari ini.');
        if(s.stamina<30)return say('Stamina kurang.');tandai('tambangkerja');s.stamina-=30;advance(240);
        earn(120000,'Gaji tambang');beri('besi',2);save();say('Gaji tambang +Rp120.000 dan 2 bijih besi.')}],
      [`Sewa alat tambang Rp20.000 (galian dalam permata)${labelCd(s,'sewaalat')}`,()=>{if(!siapCd(s,'sewaalat',say,'Alat galian dalam sedang dipakai penambang lain.'))return;if(bayar(20000,'Sewa alat tambang')){mulaiCd(s,'sewaalat',1440);mulaiCd(s,'gali',1440);beri('permata',1);save();say('Alat bagus! Dapat 1 permata dari galian dalam. Galian dalam cooldown 1 hari.')}}]]);
  }
  function pantaiPanel(){
    sheet('Pantai Sukamaju','Berenang, cari kerang, mancing laut, naik perahu wisata.',[],[
      [`Berenang 1 jam: stamina+HP pulih${labelCd(s,'berenang')}`,()=>{if(!siapCd(s,'berenang',say,'Badan masih segar habis berenang.'))return;mulaiCd(s,'berenang',360);advance(60);s.stamina=100;s.hp=Math.min(100,s.hp+20);save();say('Segar habis berenang di pantai.')}],
      [`Cari kerang 45 menit${labelCd(s,'kerang')}`,()=>{if(!siapCd(s,'kerang',say,'Kerang di pantai belum terkumpul lagi.'))return;mulaiCd(s,'kerang',240);advance(45);const n=2+(s.day%3);beri('kerang',n);save();say(`Dapat ${n} kerang pantai.`);pantaiPanel()}],
      [`Mancing laut (umpan cacing)${labelCd(s,'mancinglaut')}`,()=>{if(!siapCd(s,'mancinglaut',say,'Ikan laut menjauh, tunggu gerombolan berikutnya.'))return;if(!has('cacing'))return say('Butuh umpan cacing.');
        mulaiCd(s,'mancinglaut',120);ambil('cacing');advance(45);beri('ikanlaut');s.fishXp+=10;save();say('Dapat ikan laut segar!')}],
      [`Perahu wisata Rp30.000${labelCd(s,'perahupantai')}`,()=>{if(!siapCd(s,'perahupantai',say,'Perahu wisata sedang berlayar.'))return;if(bayar(30000,'Perahu wisata')){mulaiCd(s,'perahupantai',360);advance(60);s.xp+=15;s.stamina=100;save();say('Keliling pantai naik perahu. XP +15.')}}],
      ['Jualan es kelapa Rp10.000 modal',()=>{if(sekali('eskelapa'))return say('Sudah jualan hari ini.');
        if(!bayar(10000,'Modal es kelapa'))return;tandai('eskelapa');advance(120);
        const hasil=45000+(s.day%4)*10000;earn(hasil,'Jualan es kelapa pantai',true);save();say(`Es kelapa laris! +${rp(hasil)}.`)}]]);
  }
  function gunungPanel(){
    sheet('Gunung & Camping','Mendaki, camping api unggun, cari madu hutan, lihat matahari terbit.',[],[
      [`Mendaki ke puncak (2 jam, stamina 25)${labelCd(s,'mendaki')}`,()=>{if(!siapCd(s,'mendaki',say,'Kaki masih pegal habis mendaki.'))return;if(s.stamina<25)return say('Stamina kurang untuk mendaki.');
        mulaiCd(s,'mendaki',720);s.stamina-=25;advance(120);s.xp+=30;save();say('Sampai puncak! Pemandangan desa luar biasa. XP +30.')}],
      ['Camping semalam Rp15.000 (tidur tenda)',()=>{if(!bayar(15000,'Camping gunung'))return;
        const min=(1440-s.minutes+360)%1440||1440;if(s.minutes+min>=1440)s.day++;s.minutes=360;
        s.hp=s.stamina=100;save();say('Bangun di tenda, matahari terbit di gunung.')}],
      [`Cari madu hutan 1 jam${labelCd(s,'madu')}`,()=>{if(!siapCd(s,'madu',say,'Sarang lebah hutan perlu pulih, madunya belum terkumpul lagi.'))return;mulaiCd(s,'madu',1440);advance(60);beri('madu');s.xp+=8;save();say('Dapat 1 madu hutan gunung. Sarang lebah cooldown 1 hari.');gunungPanel()}],
      ['Api unggun + bakar ikan',()=>{const ikan=['lele','nila','mujair','ikanlaut'].find(k=>has(k));
        if(!ikan)return say('Bawa ikan dulu untuk dibakar.');ambil(ikan);beri('ikanbakar');advance(30);save();say('Ikan bakar api unggun siap di Tas.')}]]);
  }
  function puskesmasPanel(){
    sheet('Puskesmas Sukamaju',`Kesehatan ${Math.round(s.hp)}/100 · stamina ${Math.round(s.stamina)}/100. Berobat murah untuk warga.`,[],[
      ['Berobat Rp20.000: pulih penuh',()=>{if(bayar(20000,'Berobat puskesmas')){advance(45);s.hp=100;s.stamina=100;save();say('Badan pulih. Jaga kesehatan ya.')}}],
      ['Imunisasi gratis (HP +15)',()=>{if(sekali('imun'))return say('Sudah imunisasi hari ini.');
        tandai('imun');advance(30);s.hp=Math.min(100,s.hp+15);save();say('Imunisasi selesai. HP +15.')}],
      ['Beli jamu sehat Rp8.000',()=>{if(bayar(8000,'Jamu puskesmas')){beri('jamu');save();say('Jamu sehat masuk Tas.')}}],
      ['Donor darah (hadiah warga)',()=>{if(sekali('donor'))return say('Sudah donor hari ini.');
        tandai('donor');advance(60);s.hp=Math.max(50,s.hp-10);earn(50000,'Hadiah donor darah');save();say('Terima kasih! Hadiah +Rp50.000.')}]]);
  }
  // 1.42 homestay sampai Lv5: biaya [bangun,ke Lv2..5] ~1,44x per upgrade,
  // pendapatan/hari MENURUN tambahannya (90/78/64/52/42 ribu) anti-inflasi.
  const HOMESTAY_HARGA=[1200000,2000000,3000000,4400000,6400000];
  const HOMESTAY_HARI=[0,90000,168000,232000,284000,326000];
  function homestayPanel(){
    const perHari=HOMESTAY_HARI[Math.min(5,u.homestay)],sudah=sekali('homestayklaim');
    sheet('Homestay Sukamaju',u.homestay?`Homestay tingkat ${u.homestay}/5 · pendapatan ${rp(perHari)}/hari${u.homestay<5?` · Lv${u.homestay+1} jadi ${rp(HOMESTAY_HARI[u.homestay+1])}/hari`:''}${sudah?' · sudah diklaim hari ini':''} · modal desa ${rp(u.desaModal)} · pendapatan desa ${rp(u.desaPendapatan)}`
      :'Bangun homestay untuk wisatawan pantai & kebun teh, bisa dinaikkan sampai level 5. Pendapatan harian bisa diklaim, tambahannya menurun tiap level agar ekonomi seimbang.',[],[
      ...(u.homestay<5?[[`Bangun/naik homestay tingkat ${u.homestay+1} ${rp(HOMESTAY_HARGA[u.homestay])} (pendapatan ${rp(HOMESTAY_HARI[u.homestay+1])}/hari)`,()=>{
        const n=HOMESTAY_HARGA[u.homestay];if(!bayar(n,'Homestay'))return;u.desaModal+=n;u.homestay++;save();
        say(u.homestay===1?'Homestaymu buka menerima wisatawan!':`Homestay naik tingkat ${u.homestay}! Kamar dan layanan tamu makin bagus.`);homestayPanel()}] as [string,()=>void]]:[]),
      ...(perHari>0&&!sudah?[[`Klaim pendapatan tamu ${rp(perHari)}`,()=>{tandai('homestayklaim');
        earn(perHari,'Pendapatan homestay',true);save();say(`Tamu homestay membayar +${rp(perHari)}.`);homestayPanel()}] as [string,()=>void]]:[]),
      ['Menginap Rp40.000 (tidur)',()=>{if(!bayar(40000,'Menginap homestay'))return;
        const min=(1440-s.minutes+360)%1440||1440;if(s.minutes+min>=1440)s.day++;s.minutes=360;
        s.hp=s.stamina=100;save();say('Tidur nyenyak di homestay.')}],
      ...(u.homestay>0?[['Asisten pribadi',()=>panelKaryawan(sc,s,say,'homestay',()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))},homestayPanel)] as [string,()=>void]]:[]),
      ['Promosi homestay Rp25.000 (tamu ramai)',()=>{if(sekali('promosi'))return say('Sudah promosi hari ini.');
        if(!bayar(25000,'Promosi homestay'))return;tandai('promosi');const hasil=80000+(s.day%3)*30000+[0,0,15000,25000,32000,38000][Math.min(5,u.homestay)]; // bonus level menurun, dibatasi
        earn(hasil,'Komisi promosi homestay',true);save();say(`Wisatawan berdatangan! Komisi +${rp(hasil)}.`)}]]);
  }
  function ojekPanel(){
    const tujuan:[string,number,number,number][]=[['Pasar Desa',1290,840,12000],['Kebun Teh',2320,800,20000],['Pantai Sukamaju',3120,3000,25000],['Gunung Camping',3120,540,25000],['Lahanmu',2400,2320,18000],['Terminal',1060,2900,10000]];
    sheet('Ojek Desa',`Antar ke mana saja tarif tetap. Atau jadi tukang ojek harian.${jam()<6||jam()>=21?' Ojek tutup malam.':''}`,[],[
      ...tujuan.map(([nama,x,y,tarif])=>[`Ojek ke ${nama} ${rp(tarif)}`,()=>{
        if(jam()<6||jam()>=21)return say('Ojek tutup, buka 06.00–21.00.');
        if(!bayar(tarif,'Ojek desa'))return;advance(15);s.x=x;s.y=y;save();say(`Sampai di ${nama}.`)}] as [string,()=>void]),
      ['Jadi tukang ojek harian (gaji)',()=>{if(sekali('ojekkerja'))return say('Sudah ngojek hari ini.');
        if(s.stamina<20)return say('Stamina kurang.');tandai('ojekkerja');s.stamina-=20;advance(180);
        earn(90000,'Gaji ojek desa');save();say('Ngojek selesai. Gaji +Rp90.000.')}]]);
  }
  function bankDesaPanel(){
    const bunga=Math.min(30000,Math.floor(s.bank*.008)),sudah=sekali('bungadesa');
    sheet('Bank Desa',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)} · Pinjaman ${rp(u.pinjam)}<br>Bunga tabungan 0,8%/hari maks Rp30.000.`,[],[
      ['Tabung Rp50.000',()=>{if(s.money<50000)return say('Uang kurang.');s.money-=50000;s.bank+=50000;log('Tabung bank desa -Rp50.000');save();bankDesaPanel()}],
      ['Tarik Rp50.000',()=>{if(s.bank<50000)return say('Tabungan kurang.');s.bank-=50000;s.money+=50000;save();bankDesaPanel()}],
      ...(bunga>0&&!sudah?[[`Klaim bunga ${rp(bunga)}`,()=>{tandai('bungadesa');s.bank+=bunga;log(`Bunga bank desa +${rp(bunga)}`);save();say(`Bunga masuk +${rp(bunga)}.`);bankDesaPanel()}] as [string,()=>void]]:[]),
      ['Pinjam modal usaha Rp500.000 (bunga 4%)',()=>{if(u.pinjam>0)return say(`Masih ada pinjaman ${rp(u.pinjam)}. Lunasi dulu sebelum pinjam lagi.`);u.pinjam+=520000;s.money+=500000;log('Pinjaman bank desa +Rp500.000');save();say('Modal cair Rp500.000.');bankDesaPanel()}],
      ...(u.pinjam>0?[[`Cicil pinjaman ${rp(Math.min(250000,u.pinjam))}`,()=>{const n=Math.min(250000,u.pinjam);
        if(!bayar(n,'Cicilan bank desa'))return;u.pinjam-=n;save();say(u.pinjam?`Sisa pinjaman ${rp(u.pinjam)}.`:'Pinjaman lunas!');bankDesaPanel()}] as [string,()=>void]]:[])]);
  }
  function modifPanel(){
    sheet('Bengkel Modif','Cat kendaraan, knalpot, stiker, servis alat sampai seperti baru.',[],[
      ['Servis semua alat+joran Rp10.000',()=>{if(bayar(10000,'Servis bengkel modif')){for(const k in s.dur)s.dur[k]=100;save();say('Semua alat seperti baru.')}}],
      ['Cat kendaraan Rp150.000',()=>{if(!s.p5.v.length)return say('Belum punya kendaraan.');
        if(bayar(150000,'Cat kendaraan')){const xp=s.stock['xpCat']?0:15;s.stock['xpCat']=1;s.xp+=xp;save();say('Kendaraan tampil baru.'+(xp?' XP +15.':''))}}],
      ['Knalpot racing Rp200.000',()=>{if(!s.p5.v.some(v=>v.k!=='sepeda'))return say('Butuh motor/mobil dulu.');
        if(bayar(200000,'Knalpot racing')){const xp=s.stock['xpKnalpot']?0:15;s.stock['xpKnalpot']=1;s.xp+=xp;save();say('Suara knalpot mantap.'+(xp?' XP +15.':''))}}],
      ['Stiker + lampu hias Rp75.000',()=>{if(!s.p5.v.length)return say('Belum punya kendaraan.');
        if(bayar(75000,'Stiker kendaraan')){const xp=s.stock['xpStiker']?0:10;s.stock['xpStiker']=1;s.xp+=xp;save();say('Kendaraan makin gaya.'+(xp?' XP +10.':''))}}],
      ['Kerja bengkel harian (gaji)',()=>{if(sekali('modifkerja'))return say('Sudah kerja bengkel hari ini.');
        if(s.stamina<20)return say('Stamina kurang.');tandai('modifkerja');s.stamina-=20;advance(180);
        earn(85000,'Gaji bengkel modif');save();say('Gaji bengkel +Rp85.000.')}]]);
  }
  function hajatanPanel(){
    const acara=['Kondangan pernikahan','Syukuran panen','Khitanan warga','Pengajian akbar'][s.day%4],sudah=sekali('hajatan');
    sheet('Hajatan Warga',`Hari ini: <b>${acara}</b> di lapangan.${sudah?'<br>Sudah ikut hari ini.':''}`,[],[
      ...(!sudah?[['Ikut hajatan: amplop Rp20.000, makan prasmanan',()=>{
        if(!bayar(20000,'Amplop hajatan'))return;tandai('hajatan');advance(90);
        s.food=100;s.water=100;s.stamina=Math.min(100,s.stamina+25);s.xp+=12;save();
        say(`${acara} meriah! Kenyang prasmanan, XP +12.`)}] as [string,()=>void]]:[]),
      ['Bantu masak hajatan (upah)',()=>{if(sekali('masakhajatan'))return say('Sudah bantu masak hari ini.');
        if(s.stamina<15)return say('Stamina kurang.');tandai('masakhajatan');s.stamina-=15;advance(150);
        earn(60000,'Upah bantu hajatan');s.food=100;save();say('Upah +Rp60.000 dan ikut makan.')}],
      ['Sewa tenda hajatanmu Rp100.000 modal',()=>{if(sekali('tendahajatan'))return say('Tenda sudah disewa hari ini.');
        if(!bayar(100000,'Modal tenda hajatan'))return;tandai('tendahajatan');advance(60);
        earn(220000,'Sewa tenda hajatan',true);save();say('Tenda hajatan laris disewa! +Rp220.000.')}]]);
  }
  function rondaPanel(){
    const malam=jam()>=19||jam()<5;
    sheet('Pos Ronda',malam?'Ronda malam menjaga desa. Tangkap maling ayam, dapat hadiah warga.':'Pos ronda sepi siang hari. Ronda mulai malam.',[],[
      ...(malam&&!sekali('ronda')?[['Ikut ronda malam (3 jam)',()=>{tandai('ronda');advance(180);
        if(s.stamina<15)return say('Terlalu capek untuk ronda.');s.stamina-=15;
        if((s.day*11)%3===0){earn(100000,'Hadiah tangkap maling ayam');say('Maling ayam tertangkap! Hadiah warga +Rp100.000.')}
        else{s.xp+=15;say('Desa aman malam ini. XP +15.')}save()}] as [string,()=>void]]:[]),
      ['Ngopi di pos ronda Rp5.000',()=>{if(bayar(5000,'Kopi pos ronda')){s.water=100;s.stamina=Math.min(100,s.stamina+20);save();say('Kopi ronda hangat.')}}],
      ['Lapor keamanan desa',()=>{if(sekali('laporronda'))return say('Sudah lapor hari ini.');tandai('laporronda');s.xp+=5;save();say('Laporan diterima Pak RT. XP +5.')}]]);
  }
  function masjidPanel(){
    sheet('Masjid Besar Sukamaju','Ibadah, pengajian, sedekah, dan buka puasa bersama saat festival.',[],[
      [`Ibadah & istirahat (stamina pulih)${labelCd(s,'ibadah')}`,()=>{if(!siapCd(s,'ibadah',say,'Baru saja istirahat di masjid.'))return;mulaiCd(s,'ibadah',240);advance(30);s.stamina=Math.min(100,s.stamina+30);s.hp=Math.min(100,s.hp+10);save();say('Hati tenang, badan segar.')}],
      ['Ikut pengajian (1 jam, XP+15)',()=>{if(sekali('pengajian'))return say('Sudah pengajian hari ini.');
        tandai('pengajian');advance(60);s.xp+=15;save();say('Pengajian selesai. XP +15.')}],
      ['Sedekah Rp10.000',()=>{if(sekali('sedekah'))return say('Sudah sedekah hari ini, terima kasih.');if(bayar(10000,'Sedekah masjid')){tandai('sedekah');s.xp+=10;save();say('Sedekah diterima. XP +10.')}}],
      ['Bantu bersih masjid (upah warga)',()=>{if(sekali('bersihmasjid'))return say('Sudah bantu hari ini.');
        tandai('bersihmasjid');advance(90);earn(40000,'Upah bersih masjid');save();say('Masjid bersih. Upah +Rp40.000.')}]]);
  }
  const MISI:[string,string,number,number][]=[
    ['daunteh','Antar 3 daun teh ke balai',3,60000],['kerang','Antar 3 kerang pantai ke balai',3,55000],
    ['besi','Antar 2 bijih besi ke balai',2,70000],['padi','Antar 5 padi ke balai',5,65000],
    ['ikanlaut','Antar 2 ikan laut ke balai',2,80000],['madu','Antar 1 madu hutan ke balai',1,75000]];
  function balaiPanel(){
    const m=MISI[s.day%MISI.length],sudah=sekali('misidesa');
    const fest=['Festival Panen Raya','Pasar Malam Desa','Lomba Dayung Sungai','Festival Layang-layang'][s.day%4],festSudah=sekali('festdesa');
    sheet('Balai Desa Baru',`Layanan warga, misi desa harian, dan festival.<br>Misi hari ini: <b>${m[1]}</b> hadiah ${rp(m[3])}${sudah?' · selesai':` · di Tas ${has(m[0])}/${m[2]}`}<br>Festival hari ini: <b>${fest}</b> 15.00–21.00${festSudah?' · sudah ikut':''}`,[],[
      ...(!sudah&&has(m[0])>=m[2]?[[`Serahkan misi: ${m[1]}`,()=>{ambil(m[0],m[2]);tandai('misidesa');
        earn(m[3],'Hadiah misi desa');s.xp+=20;save();say(`Misi desa selesai! +${rp(m[3])}`);balaiPanel()}] as [string,()=>void]]:[]),
      ...(!festSudah&&jam()>=15&&jam()<21?[[`Ikut ${fest} Rp15.000`,()=>{if(!bayar(15000,fest))return;
        tandai('festdesa');advance(120);s.xp+=25;s.stamina=Math.min(100,s.stamina+20);
        if(s.day%4===1){earn(90000,'Hasil pasar malam desa',true);say('Pasar malam ramai! Hasil jualan +Rp90.000, XP +25.')}
        else say(`${fest} seru sekali! XP +25.`);save()}] as [string,()=>void]]:[]),
      ['Urus KTP/surat Rp10.000',()=>{if(sekali('urussurat'))return say('Sudah urus surat hari ini.');if(bayar(10000,'Urus surat balai')){tandai('urussurat');advance(45);s.xp+=10;save();say('Surat selesai. XP +10.')}}],
      ['Gotong royong desa (upah)',()=>{if(sekali('gotong'))return say('Sudah gotong royong hari ini.');
        if(s.stamina<20)return say('Stamina kurang.');tandai('gotong');s.stamina-=20;advance(180);
        earn(75000,'Upah gotong royong');save();say('Desa makin bersih. Upah +Rp75.000.')}]]);
  }
  function sekolahPanel(){
    sheet('SD Sukamaju Baru','Kursus anak, lomba cerdas cermat, perpustakaan desa, antar jemput anak.',[],[
      ['Kursus keterampilan Rp25.000 (XP+25)',()=>{if(sekali('kursusdesa'))return say('Sudah kursus hari ini.');if(bayar(25000,'Kursus sekolah desa')){tandai('kursusdesa');advance(120);s.xp+=25;save();say('Keterampilan naik. XP +25.')}}],
      ['Lomba cerdas cermat Rp10.000',()=>{if(sekali('cerdas'))return say('Sudah lomba hari ini.');
        if(!bayar(10000,'Lomba cerdas cermat desa'))return;tandai('cerdas');advance(90);
        if((s.day*13+s.xp)%3!==0){earn(100000,'Hadiah cerdas cermat desa');say('Juara! Hadiah +Rp100.000.')}
        else say('Belum juara, coba lagi besok.');save()}],
      [`Baca perpustakaan desa (XP+12)${labelCd(s,'perpusdesa')}`,()=>{if(!siapCd(s,'perpusdesa',say,'Buku yang sama baru selesai dibaca.'))return;mulaiCd(s,'perpusdesa',720);advance(60);s.xp+=12;save();say('Wawasan bertambah. XP +12.')}],
      ['Antar jemput anak sekolah (upah)',()=>{if(sekali('antarjemput'))return say('Sudah antar jemput hari ini.');
        tandai('antarjemput');advance(90);earn(45000,'Upah antar jemput sekolah');save();say('Anak-anak sampai rumah. Upah +Rp45.000.')}]]);
  }
  function danauPanel(){
    sheet('Danau Besar Sukamaju','Perahu wisata, mancing dermaga, piknik tepi danau.',[],[
      [`Perahu keliling danau Rp25.000${labelCd(s,'perahudanau')}`,()=>{if(!siapCd(s,'perahudanau',say,'Perahu danau sedang dipakai.'))return;if(bayar(25000,'Perahu danau')){mulaiCd(s,'perahudanau',360);advance(60);s.xp+=12;s.stamina=100;save();say('Keliling danau besar. XP +12.')}}],
      [`Mancing dermaga (umpan cacing)${labelCd(s,'mancingdanau')}`,()=>{if(!siapCd(s,'mancingdanau',say,'Ikan danau menjauh dari dermaga.'))return;if(!has('cacing'))return say('Butuh umpan cacing.');
        mulaiCd(s,'mancingdanau',120);ambil('cacing');advance(45);const k=['nila','gurame','gabus'][(s.day*7+Math.floor(s.minutes/60))%3];
        beri(k);s.fishXp+=8;save();say(`Dapat ${items[k].n} dari danau besar!`)}],
      [`Piknik tepi danau (stamina pulih)${labelCd(s,'piknik')}`,()=>{if(!siapCd(s,'piknik',say,'Baru saja piknik di tepi danau.'))return;mulaiCd(s,'piknik',360);advance(45);s.stamina=100;s.food=Math.min(100,s.food+20);save();say('Piknik santai di tepi danau.')}]]);
  }
  function talkDesa(i:number){
    const[name,,,line]=NPCD[i];
    if(s.talked[name]!==s.day){s.talked[name]=s.day;s.rel[name]=Math.min(100,(s.rel[name]??0)+5)}
    dialog(name,`${line}<br><small>${sudahPindah(s,i)?`Aku sudah pindah ke perumahan baru dan membuka ${PINDAH[i].usaha}. Mampir ya!`:'Aku ngekos di Kos Sukamaju dekat Terminal, pulang jalan tiap malam. Nanti aku pindah ke perumahan baru dan buka usaha sendiri.'}</small><br><small>Relasi ${s.rel[name]??0}/100</small>`,[['Sampai jumpa',()=>{}]]);
  }
  const hotspots:[number,number,string,()=>void][]=[
    [2320,700,'Kebun Teh Sukamaju',tehPanel],[2880,780,'Tambang Sukamaju',tambangPanel],
    [3120,3060,'Pantai Sukamaju',pantaiPanel],[3200,480,'Gunung & Camping',gunungPanel],
    [340,2520,'Puskesmas Sukamaju',puskesmasPanel],[315,1000,'Homestay Sukamaju',homestayPanel],
    [860,2920,'Ojek Desa',ojekPanel],[1240,2520,'Bank Desa',bankDesaPanel],
    [1740,2880,'Bengkel Modif',modifPanel],[340,2140,'Hajatan Warga',hajatanPanel],
    [900,1030,'Pos Ronda',rondaPanel],[630,860,'Masjid Besar Sukamaju',masjidPanel],
    [800,2520,'Balai Desa Baru: misi & festival',balaiPanel],[2150,3340,'SD Sukamaju Baru',sekolahPanel],
    [3000,1820,'Danau Besar: perahu & piknik',danauPanel]];
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(u.kota)return;
    for(const[hx,hy,label,run]of hotspots)if(Math.hypot(x-hx,y-hy)<105)return{label,run};
    const near=dnpcs.filter(n=>Math.hypot(n.x-x,n.y-y)<70).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    if(near.length>1)return{label:`${near.length} warga dekat: pilih`,run:()=>dialog('Pilih warga','Mau bicara dengan siapa?',[...near.map(n=>[NPCD[n.i][0],()=>talkDesa(n.i)] as [string,()=>void]),['Batal',()=>{}]])};
    if(near.length)return{label:NPCD[near[0].i][0],run:()=>talkDesa(near[0].i)};
  }
  let fxT=0;
  function tick(dt:number){
    const t=sc.time.now;
    const v=sc.cameras.main.worldView,fxOn=!u.kota&&[[3246,2990],[3210,444],[2320,450],[380,2100],[2880,630]].some(([x,y])=>Math.abs(x-v.centerX)<v.width&&Math.abs(y-v.centerY)<v.height);
    if((fxT-=dt)<=0){fxT=1/15;fx.clear();if(fxOn){
    // ombak pantai bergerak
    for(let i=0;i<16;i++){const y=2990+i*20+Math.sin(t/500+i)*6;
      fx.fillStyle(0xffffff,.65).fillEllipse(3246+Math.sin(t/700+i*1.7)*10,y,44,7,10)}
    // api unggun camping berkedip + asap
    const fl=1+Math.sin(t/90)*.18;
    fx.fillStyle(0xe86a2a,.9).fillTriangle(3198,444,3210,444-34*fl,3222,444);
    fx.fillStyle(0xffc53a,.95).fillTriangle(3203,444,3210,444-22*fl,3217,444);
    fx.fillStyle(0xffffff,.35).fillCircle(3210+Math.sin(t/600)*8,394-((t/30)%40),7);
    // kabut kebun teh melayang
    for(let i=0;i<6;i++)fx.fillStyle(0xffffff,.16).fillEllipse(2120+((t/60+i*130)%420),300+i*62,150,26,10);
    // bendera hajatan + lampu tambang berkedip
    for(let i=0;i<7;i++){const x=220+i*46,w=Math.sin(t/180+i)*5;
      fx.fillStyle([0xe8b63a,0x3ac05a,0xd84a7a][i%3]).fillTriangle(x-20,2100,x+6,2100,x-7,2124+w)}
    if(Math.floor(t/600)%2===0){fx.fillStyle(0xffd27a,.9).fillCircle(2812,630,7).fillCircle(2948,630,7)}
    }}
    for(const n of dnpcs){
      const dp=Math.hypot(n.x-s.x,n.y-s.y);
      // 1.41: tiap NPC wajib rumah/ngekos — malam pulang jalan (pathfinding) ke
      // kos dekat Terminal, atau ke rumah barunya bila sudah pindah; pagi kembali kerja
      const malam=s.minutes>=1260||s.minutes<360;
      const lot=LOTS[PINDAH[n.i].lot];
      const rumah=sudahPindah(s,n.i)?{x:lot.x,y:lot.y+58}:{x:1460+((n.i*37)%120)-60,y:2765};
      const mode=malam?'pulang':'kerja';
      if(n.mode!==mode){n.mode=mode;n.wait=0;
        const tujuan=malam?rumah:{x:(n.lo+n.hi)/2,y:n.laneY};
        n.path=nav?nav.path([n.x,n.y],[tujuan.x,tujuan.y]):[[tujuan.x,tujuan.y]];
        if(!n.path.length)n.path=[[tujuan.x,tujuan.y]]}
      if(n.path.length){
        const[tx,ty]=n.path[0],dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy),sp=150*dt;
        if(d<sp){n.x=tx;n.y=ty;n.path.shift()}else{n.x+=dx/d*sp;n.y+=dy/d*sp;
          n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);n.t+=dt*8}
        if(dp<900)n.img.setTexture(dnKey(n.i,n.dir,1+Math.floor(n.t)%WALK)).setPosition(n.x,n.y).setDepth(n.y);
        else n.img.setPosition(n.x,n.y);
        continue;
      }
      if(malam){if(dp<760)n.img.setTexture(dnKey(n.i,0,Math.floor(t/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      if(!u.kota&&dp<52){n.dir=Math.abs(s.x-n.x)>Math.abs(s.y-n.y)?(s.x<n.x?1:2):(s.y<n.y?3:0);
        n.img.setTexture(dnKey(n.i,n.dir,Math.floor(t/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      if(n.wait>0){n.wait-=dt;if(dp<760)n.img.setTexture(dnKey(n.i,0,Math.floor(t/2600+n.i)%5===4?BLINK:0)).setPosition(n.x,n.y).setDepth(n.y);continue}
      const dx=n.tx-n.x;
      if(Math.abs(dx)<8){n.wait=1.5+Math.random()*3.5;n.tx=n.lo+Math.random()*(n.hi-n.lo)}
      else{n.dir=dx<0?1:2;n.x+=Math.sign(dx)*Math.min(60*dt,Math.abs(dx));n.t+=dt*8;
        if(dp<760)n.img.setTexture(dnKey(n.i,n.dir,1+Math.floor(n.t)%WALK)).setPosition(n.x,n.y).setDepth(n.y);else n.img.setPosition(n.x,n.y)}
    }
  }
  return{find,tick};
}
