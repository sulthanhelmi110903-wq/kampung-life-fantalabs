import Phaser from 'phaser';
import {tex,dab,brush,house,tree,rnd,reseed,bush} from './art';
import {paintGround} from './ground';
import {paintAreas,keep} from './areas';
import {decorate} from './details';
import {enrich} from './enrich';
import {npcHouses} from './places';
import {DPR} from './hd';
import {dress} from './dress';
import {masjid,palm,bamboo,lamp,bench,fence,vehicle,tent} from './props';
export const riverX=(y:number)=>1910+70*Math.sin(y/300);
// Desa 2x lebih besar (1.35.0): 3800x3750 -> 3800x7500 ke selatan, distrik
// perumahan + ruko tertata grid jalan + banyak lahan kosong. Koordinat lama
// tidak bergeser (save aman); interior pindah ke x8200, kota tetap x4200.
export const W=3800,H=7500;
export interface Rect{x:number;y:number;w:number;h:number}
export interface Spot{x:number;y:number;label:string;text:string;rest?:boolean}
export const zones:[string,Rect][]=[['Kebun Teh',{x:2020,y:120,w:580,h:700}],['Gunung & Camping',{x:2860,y:0,w:540,h:620}],['Tambang',{x:2620,y:560,w:620,h:360}],['Pantai Sukamaju',{x:2960,y:2920,w:840,h:380}],['Puskesmas',{x:440,y:2280,w:360,h:300}],['Homestay',{x:340,y:820,w:360,h:220}],['Jalan Utama',{x:0,y:2880,w:3800,h:140}],['Jalan Perumahan Baru',{x:0,y:4030,w:3800,h:140}],['Terminal',{x:720,y:2520,w:700,h:360}],['Sekolah',{x:0,y:2500,w:720,h:380}],['Area Pemancingan',{x:2600,y:1000,w:1200,h:900}],['Hutan & Bukit',{x:2600,y:0,w:1200,h:820}],['Perkebunan',{x:2020,y:0,w:580,h:2500}],['Sungai & Jembatan',{x:1780,y:0,w:240,h:7500}],['Pasar Tradisional',{x:1150,y:600,w:630,h:250}],['Warung & Toko',{x:1150,y:0,w:630,h:600}],['Permukiman',{x:0,y:0,w:1150,h:820}],['Sawah',{x:0,y:980,w:1800,h:880}],['Lapangan Bola',{x:0,y:1990,w:720,h:510}],['Balai Desa',{x:720,y:1800,w:400,h:720}],['Bengkel',{x:1120,y:1800,w:320,h:720}],['Peternakan',{x:1440,y:1800,w:340,h:720}],['Kampung Baru',{x:0,y:3300,w:3800,h:450}],
['Perumahan Sukamaju Baru',{x:0,y:3750,w:1780,h:3750}],['Ruko Sukamaju Baru',{x:2380,y:3750,w:1420,h:3750}],
['Taman Sungai & Sumur Bor',{x:1780,y:3750,w:600,h:3750}],['Lahan Kosong Perumahan',{x:0,y:5900,w:1780,h:1600}],
['Gardu Listrik Desa',{x:1980,y:5900,w:400,h:700}]];
export const glows:[number,number][]=[[240,300],[820,300],[280,680],[970,680],[1300,340],[1665,340],[900,2140],[1280,2140],[300,2700],[1060,2690],[1910,850],[470,790],[1100,790],[1500,790],[660,1850],[1150,1850],[800,2890],[2300,2890],[415,3660],[1405,3660],[2100,3660],[2775,3660],[3435,3660],[3580,1780],...[4100,4700,5300,5900,6500,7100].flatMap(y=>[415,1015,1615,2380,2980,3580].map(x=>[x-58,y-70] as [number,number]))];
/** Zona bebas pohon: lahan & usaha pemain tidak boleh kehalang pohon/kanopi (koordinat mengikuti p5/usaha/usaha2/usaha3). */
export const clearZones:Rect[]=[
  {x:2140,y:2080,w:1180,h:760}, // lahan pemain tingkat maksimum (5: strip timur x3120-3320 taman estate, bebas pohon sejak awal agar tidak muncul/hilang saat upgrade)
  {x:2620,y:1660,w:760,h:460}, // usaha pemancingan + tepi selatan danau
  {x:1320,y:540,w:340,h:240},{x:1210,y:2670,w:340,h:240},{x:400,y:1980,w:340,h:240}, // cabang pasar/terminal/lapangan
  {x:1710,y:2380,w:220,h:300}, // tower sinyal
  {x:1370,y:2490,w:380,h:280}, // kos
  {x:1510,y:1490,w:340,h:240}, // kolam budidaya
  {x:1310,y:900,w:380,h:270}, // pabrik tahu tempe
  {x:2050,y:180,w:560,h:520},{x:2680,y:120,w:700,h:760},{x:3000,y:2920,w:400,h:380},
  {x:380,y:850,w:320,h:180},{x:480,y:2320,w:320,h:220},{x:940,y:2300,w:300,h:220},
  {x:0,y:3320,w:3800,h:430}, // deret rumah Kampung Baru: kanopi pohon tidak menimpa rumah/papan nama
  {x:3400,y:1380,w:400,h:460}, // rumah tepi danau + jalan timur
  {x:2580,y:2320,w:620,h:520}, // Toko Serba Ada + paving depan lahan bebas pohon
  {x:560,y:2980,w:760,h:380},{x:2260,y:2980,w:380,h:380}, // bengkel las/salon/laundry + jalur jalannya
  {x:0,y:3750,w:3800,h:3750}, // distrik perumahan/ruko baru: pohon hanya yang ditanam tertata
  {x:1440,y:660,w:100,h:260},{x:1370,y:2860,w:100,h:110},{x:1770,y:2600,w:100,h:370},{x:1560,y:2640,w:100,h:330},
  {x:1450,y:880,w:100,h:220},{x:1450,y:1580,w:260,h:80},{x:2940,y:1840,w:120,h:1140},{x:2680,y:1860,w:640,h:130}, // jalur masuk usaha bebas pohon
];
export const spots:Spot[]=[
  {x:620,y:560,label:'Sumur',text:'Air sumur segar. Haus dan stamina pulih.',rest:true},
  {x:420,y:1380,label:'Saung',text:'Duduk istirahat di saung, neduh dari hujan. Tidur hanya di rumah.',rest:true},
  {x:3000,y:1400,label:'Dermaga',text:'Ikan berkecipak di bawah dermaga. Bawa pancing dan umpan.'}];
/** Bayangan dan AO dipanggang ke tanah: cahaya dari kiri atas, tepi lembut berlapis (tiruan PCF). */
function cast(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number){
  const len=Math.min(90,h*.55+18);
  for(let i=0;i<5;i++){const g=i*4;c.fillStyle='rgba(20,26,40,.06)';c.beginPath();c.moveTo(x-w/2-g,y+g*.4);c.lineTo(x+w/2+g,y+g*.4);c.lineTo(x+w/2+len+g,y-len*.45);c.lineTo(x+w/2+len*.5,y-h*.8-g);c.lineTo(x-w/2+len*.3,y-h*.6-g);c.closePath();c.fill()}
  for(const k of[1.25,1,.75,.5])dab(c,x+w*.04,y-4,w*.55*k,(10+h*.06)*k,'#140c06',.13);
}
/** Tepi utara kolam diberi rumpun buluh, pantulannya dipanggang ke air. */
function bakePond(g:CanvasRenderingContext2D,sc:Phaser.Scene){
  const src=sc.textures.get('bamboo').getSourceImage() as HTMLCanvasElement;
  for(const x of[2745,2820,2890,3130,3205,3265]){
    cast(g,x,1110,30,14);sc.add.image(x,1108,'bamboo').setOrigin(.5,.94).setDepth(1108).setScale(.8/DPR);
    g.save();g.beginPath();g.roundRect(2680,1110,640,620,140);g.clip();g.translate(x,1104);g.scale(1,-.8);g.globalAlpha=.36;g.drawImage(src,-40,-150,80,160);g.restore();
  }
}
export function buildWorld(sc:Phaser.Scene){
  reseed();
  const solids:Rect[]=[];
  for(let y=0;y<H;y+=40)if((y+40<=840||y>=960)&&(y+40<=2890||y>=3010)&&(y+40<=3560||y>=3740)&&![4100,4700,5300,5900,6500,7100].some(b=>y+40>b-80&&y<b+80))solids.push({x:riverX(y+20)-100,y,w:200,h:40});
  // 1.30: tanah hanya dilukis sekali; restart memakai ubin yang sudah ada.
  // 1.35: desa 3800x7500 dilukis dua paruh agar kanvas puncak separuh di HP.
  const cached=sc.textures.exists('g0_0');
  const halves=[0,1].map(()=>{const cv=document.createElement('canvas');cv.width=cached?1:W;cv.height=cached?1:3750;return cv});
  const g=halves[0].getContext('2d')!;
  if(!cached)for(const off of[0,3750]){const c=halves[off/3750].getContext('2d')!;c.save();c.translate(0,-off);
    paintGround(c,W,H,riverX,keep);enrich(c,W,H,riverX);paintAreas(c,riverX);c.restore()}
  solids.push({x:2680,y:1110,w:270,h:620},{x:3050,y:1110,w:270,h:620},{x:2950,y:1440,w:100,h:290});
  const put=(key:string,x:number,y:number,sw:number,sh:number)=>{
    cast(g,x,y,sw,sh);
    sc.add.image(x,y,key).setOrigin(.5,.94).setDepth(y).setScale(1/DPR);solids.push({x:x-sw/2,y:y-sh,w:sw,h:sh})};
  const homes:[number,number,string,string,string?][]=[[240,340,'#c99760','#d0522a'],[1300,380,'#e8cf93','#b4452f','WARUNG BU SRI'],[900,2180,'#e9e1c8','#a4472f','BALAI DESA'],[1280,2180,'#b9b2a4','#7d5030','BENGKEL'],[1665,380,'#e8cf9c','#c85a2a','TOKO']];
  homes.forEach(([x,y,wall,roof,sign],i)=>{const w=sign?.startsWith('WARUNG');tex(sc,'h'+i,w?385:330,w?322:276,c=>house(c,wall,roof,sign),DPR);put('h'+i,x,y,w?360:306,w?238:204)});
  npcHouses.forEach(([x,y,wall,roof],i)=>{const k=y>3000?.85:1;tex(sc,'w'+i,330*k,276*k,c=>{c.scale(k,k);house(c,wall,roof)},DPR);put('w'+i,x,y,306*k,204*k)});
  tex(sc,'tree',286,333,tree,DPR);
  const trees:[number,number][]=[[80,160],[500,150],[1080,240],[1090,700],[80,560],[1740,200],[1720,1030],[80,1040],[760,1010],[1220,1020]];
  for(let x=2100;x<2580;x+=150)for(let y=180;y<1760;y+=190)if(y<780||y>1450)trees.push([x+rnd()*40,y]);
  trees.forEach(([x,y])=>put('tree',x,y,28,20));
  tex(sc,'well',80,80,c=>{dab(c,40,64,34,10,'#000',.25);dab(c,40,52,30,18,'#8d8779');dab(c,40,46,22,11,'#264a52');c.fillStyle='#6a4526';c.fillRect(12,8,6,44);c.fillRect(62,8,6,44);c.fillRect(8,6,64,10)});
  put('well',620,530,56,28);
  tex(sc,'saung',190,170,c=>{ // saung jelas: 4 tiang, atap jerami berlapis, lantai bambu panggung, bangku
    dab(c,95,158,80,12,'#000',.28);
    c.fillStyle='#5d3d1e';for(const x of[34,148])c.fillRect(x,58,9,92);
    c.fillStyle='#76502c';for(const x of[52,130])c.fillRect(x,66,8,84);
    c.fillStyle='#a57440';c.fillRect(28,132,134,12);c.fillStyle='#8a5f30';for(let x=32;x<158;x+=12)c.fillRect(x,132,3,12);
    c.fillStyle='#c99a55';c.fillRect(44,116,102,9);c.fillStyle='#a57440';c.fillRect(50,125,7,10);c.fillRect(133,125,7,10);
    c.fillStyle='#8a5f30';c.fillRect(84,144,22,6);c.fillRect(80,152,30,6);
    for(const[yy,w,col]of[[64,196,'#8a6f35'],[50,176,'#a58a4c'],[36,150,'#bfa05e'],[22,118,'#d3b672']] as [number,number,string][]){
      c.fillStyle=col;c.beginPath();c.moveTo(95-w/2,yy);c.lineTo(95,yy-26);c.lineTo(95+w/2,yy);c.lineTo(95+w/2-8,yy+9);c.lineTo(95,yy-14);c.lineTo(95-w/2+8,yy+9);c.closePath();c.fill();
      c.strokeStyle='#6a5527';c.lineWidth=1.4;for(let x=-w/2+14;x<w/2-8;x+=13){c.beginPath();c.moveTo(95+x,yy+6);c.lineTo(95+x*.55,yy-16);c.stroke()}}
    c.fillStyle='#6a4526';c.fillRect(88,2,14,10)});
  cast(g,420,1360,150,60);sc.add.image(420,1362,'saung').setOrigin(.5,.94).setDepth(1362);
  const art=(k:string,w:number,h:number,p:(c:CanvasRenderingContext2D)=>void,pos:[number,number][],sw=0,sh=0)=>{
    tex(sc,k,w,h,p,DPR);for(const[x,y]of pos){if(sw)put(k,x,y,sw,sh);else sc.add.image(x,y,k).setOrigin(.5,.94).setDepth(y).setScale(1/DPR)}};
  // masjid lama dihapus: tertimpa Masjid Besar (d2_masjid) di titik yang sama
  art('palm',140,200,palm,[[160,500],[1100,500],[1740,600],[2140,900],[740,2080],[60,2040]],18,16);
  art('bamboo',100,160,bamboo,[[1730,120],[2140,120],[2450,1060],[80,760],[1750,1780]],60,20);
  art('lamp',40,100,lamp,[[470,830],[1100,830],[1500,830],[660,1890],[1150,1890],[415,3640],[1405,3640],[2100,3640],[2775,3640],[3435,3640],[3580,1780]]);
  art('bench',80,44,bench,[[1420,560],[700,600],[760,2240]]);
  art('fence',200,42,fence,[[1550,2090],[1550,2340],[220,800],[960,800]],196,10);
  const v:[string,number,number][]=[['bus',1150,1000],['sepeda',330,760],['motor',1380,480],['matic',1450,480],['pickup',1430,2200],['mobil',1060,2200]];
  for(const[k,x,y]of v)art(k,200,104,c=>vehicle(c,k),[[x,y]],k==='bus'?180:k==='pickup'||k==='mobil'?130:60,24);
  art('tent0',150,130,c=>tent(c,'#c6402f'),[[1210,720]],140,86);art('tent1',150,130,c=>tent(c,'#2f7a9a'),[[1350,740]],140,86);art('tent2',150,130,c=>tent(c,'#d99a2b'),[[1650,720]],140,86);
  tex(sc,'bush',80,60,bush,DPR);
  for(let i=0;i<150;i++){const x=40+rnd()*2500,y=40+rnd()*2400;
    const road=(y>820&&y<1000)||(x>480&&x<640)||(y>1870&&y<2020)||(x>1390&&x<1550&&y<870)||(y>490&&y<610&&x<1180);
    if(!road&&!(x>2120&&y>2060)&&Math.abs(x-riverX(y))>150&&!(y>1050&&y<1750&&x<1700)&&!(y>2050&&x<680))sc.add.image(x,y,'bush').setOrigin(.5,.85).setDepth(y).setScale((.7+rnd()*.5)/DPR)}
  decorate(sc);
  const big:[string,number,number,string,string][]=[['SD SUKAMAJU',300,2770,'#f2e2bd','#c4432c'],['TERMINAL',1060,2720,'#c9d4d8','#2f6a7a']];
  big.forEach(([sign,x,y,wall,roof],i)=>{tex(sc,'b'+i,385,322,c=>{c.scale(1.17,1.17);house(c,wall,roof,sign)},DPR);put('b'+i,x,y,330,238)}); // tabrakan lebih ramping dari visual: jalur depan Bank Desa (x1240) tidak tertutup sudut Terminal
  art('bus2',200,104,c=>vehicle(c,'bus'),[[860,2850],[1240,2850]],180,30);
  for(let i=0;i<130;i++){const x=2640+rnd()*740,y=200+rnd()*600,k=i%5?'tree':i%2?'bamboo':'palm';if(y>780||Math.abs(x-3000)<60)continue;cast(g,x,y,34,16);sc.add.image(x,y,k).setOrigin(.5,.94).setDepth(y).setScale(1/DPR);solids.push({x:x-12,y:y-16,w:24,h:16})}
  for(let x=1850;x<3400;x+=170)for(let y=2050;y<2800;y+=210)if(Math.abs(x-riverX(y))>200&&!(x>2040&&x<2660&&y>2050&&y<2820))put('tree',x+rnd()*60,y+rnd()*40,28,20);
  // jalur timur baru: hutan tepi danau/pantai, bebas jalan x3580 dan rumah tepi danau
  for(let i=0;i<34;i++){const x=3440+rnd()*320,y=140+rnd()*3160;
    if(Math.abs(x-3580)<95||(y>820&&y<990)||(y>1360&&y<1860))continue;put('tree',x,y,28,20)}
  zones.forEach(([name,r],i)=>{if(name==='Jalan Utama')return;const pos:Record<string,[number,number]>={'Perumahan Sukamaju Baru':[715,3980],'Ruko Sukamaju Baru':[2980,3980],'Taman Sungai & Sumur Bor':[2200,3980],'Lahan Kosong Perumahan':[715,5780],'Gardu Listrik Desa':[2200,5780],'Jalan Perumahan Baru':[415,3980]};
    const x=pos[name]?.[0]??(name==='Kampung Baru'?415:Math.min(r.x+r.w-90,r.x+110)),y=pos[name]?.[1]??(name==='Kampung Baru'?3740:name==='Sekolah'?2870:r.y<900&&r.y+r.h>700?820:r.y+90);
    tex(sc,'z'+i,170,70,c=>{c.fillStyle='#5b381c';c.fillRect(20,30,8,40);c.fillRect(142,30,8,40);c.fillStyle='#a8743f';c.beginPath();c.roundRect(2,4,166,32,7);c.fill();c.fillStyle='#ffedb8';c.font='bold 14px Verdana';c.textAlign='center';c.fillText(name,85,25,156)});
    sc.add.image(x,y,'z'+i).setOrigin(.5,1).setDepth(y)});
  const edge:[string,number,number][]=[['bamboo',40,210],['bamboo',980,130],['bamboo',1560,140],['palm',700,190],['palm',1850,330],['palm',40,900]];
  for(let x=60;x<2600;x+=190)if(Math.abs(x-riverX(130))>190)edge.push(['tree',x,120+rnd()*40]);
  for(const[k,x,y]of edge){cast(g,x,y,y<200?20:34,y<200?8:16);sc.add.image(x,y,k).setOrigin(.5,.94).setDepth(y).setScale((y<200?.5:1)/DPR);solids.push({x:x-12,y:y-16,w:24,h:16})}
  if(!cached)for(const off of[0,3750]){const c=halves[off/3750].getContext('2d')!;c.save();c.translate(0,-off);dress(c,W,H,riverX,keep);c.restore()}
  bakePond(g,sc);
  tex(sc,'ground',W/4,H/4,c=>{c.drawImage(halves[0],0,0,W/4,3750/4);c.drawImage(halves[1],0,3750/4,W/4,3750/4)});
  // 1.45 anti map gelap kosong: tanah cadangan dari tekstur 'ground' (skala 4x)
  // selalu tampil di bawah ubin; bila ubin tanah disembunyikan culling sesaat
  // atau kanvasnya dibuang browser HP karena memori, map tidak jadi gelap kosong.
  sc.add.image(0,0,'ground').setOrigin(0).setScale(4).setDepth(-11).setData('nocull',1);
  for(let y=0;y<H;y+=512)for(let x=0;x<W;x+=512){tex(sc,`g${x}_${y}`,Math.min(512,W-x),Math.min(512,H-y),c=>{
      c.drawImage(halves[0],-x,-y);c.drawImage(halves[1],-x,3750-y)});sc.add.image(x,y,`g${x}_${y}`).setOrigin(0).setDepth(-10)}
  halves.forEach(cv=>cv.width=0);
  return solids;
}
