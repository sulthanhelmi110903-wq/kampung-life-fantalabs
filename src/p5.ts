import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,house,hero} from './art';
import {DPR} from './hd';
import {vehicle} from './props';
import {cry} from './audio';
import {Folk} from './npc';
import type {Rect} from './world';
import {hargaDinamis} from './usaha';
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const LOT:Rect={x:2140,y:2080,w:480,h:680};
// lahan diperlebar bertahap ke timur/selatan; land lama=1 adalah tingkat 1.
// Tingkat 5 melebar 200px lagi ke timur (tepi 2140+1180=3320): strip baru
// x3120-3320 kosong (hanya pohon, dibersihkan clearZones di world.ts) dan
// tidak menyentuh jalan timur x3580/pantai di selatan jalan utama. Toko Serba
// Ada (pusat 2860, solid 2625-3095) sudah berada di dalam petak tingkat 3-4,
// jadi pelebaran ini tidak menambah tumpang tindih baru dengannya; strip baru
// menjadi Taman Estate. Barat tidak dipakai (sungai), utara parkir
// pemancingan, selatan jalan utama y2880.
export const LAND=[{w:480,h:680,harga:500000},{w:640,h:680,harga:750000},{w:800,h:760,harga:1200000},{w:980,h:760,harga:2000000},{w:1180,h:760,harga:3200000}] as const;
export const lotRect=(land:number):Rect=>{const l=LAND[Math.max(0,Math.min(4,land-1))];return{x:LOT.x,y:LOT.y,w:l.w,h:l.h}};
// skala rumah: tumbuh penuh sampai tingkat 3, lalu melambat agar tingkat 4-5
// tidak menelan sayap dapur/kamar dan tepi barat lahan; visual & tabrakan sama
const houseScale=(house:number)=>.7+Math.min(house,3)*.12+Math.max(0,house-3)*.05;
// nama, harga, kecepatan, bensin per 1000px, posisi roda dari titik kendaraan
const V:Record<string,{n:string;price:number;speed:number;use:number;w:[number,number][];r:number}>={
 sepeda:{n:'Sepeda',price:150000,speed:210,use:0,r:18,w:[[-28,-24],[28,-24]]},
 motor:{n:'Motor bebek',price:600000,speed:300,use:3,r:14,w:[[-28,-19],[30,-19]]},
 matic:{n:'Motor matic',price:900000,speed:330,use:3.5,r:14,w:[[-28,-19],[30,-19]]},
 mobil:{n:'Mobil',price:4000000,speed:370,use:6,r:13,w:[[-40,-16],[48,-16]]}};
const HOUSE=[['Rumah kayu',1200000],['Rumah tembok',2500000],['Rumah gedong',5000000],['Rumah mewah',7500000],['Rumah megah',11000000]] as const;
const UPS:Record<string,[string,number]>={teras:['Teras',200000],dapur:['Dapur',300000],kamar:['Kamar tambahan',400000]};
const BUILD:Record<string,[string,number]>={ayam:['Kandang ayam (+4 hewan)',150000],sapi:['Kandang sapi (+4 hewan)',400000],kebun:['Petak tani (+8)',200000],pagar:['Pagar',50000],saung:['Saung',100000],sumur:['Sumur',150000],warung:['Warung sendiri',1200000]};
const ROOF=['#d0522a','#2f6a7a','#3f7a3a','#6a3f7a'],WALL=['#f2e2bd','#c99760','#c9d4d8','#e8b4a0'];
export const lotSolids=(s:Save):Rect[]=>[
 ...(s.p5.house?[{x:2290-150*houseScale(s.p5.house),y:2240-200*houseScale(s.p5.house),w:300*houseScale(s.p5.house),h:194*houseScale(s.p5.house)}]:[]),
 ...(s.p5.house>=4?[{x:2116,y:2236,w:16,h:16},{x:2448,y:2236,w:16,h:16}]:[]), // tiang lampu rumah mewah/megah
 ...(s.p5.land>=5?[{x:3192,y:2244,w:56,h:40},{x:3152,y:2172,w:16,h:16},{x:3272,y:2172,w:16,h:16}]:[]), // air mancur + tiang lampu Taman Estate
 ...(s.p5.up.includes('dapur')?[{x:2132,y:2132,w:84,h:120}]:[]),
 ...(s.p5.up.includes('kamar')?[{x:2364,y:2162,w:84,h:90}]:[]),
 ...(s.p5.b.includes('warung')?[{x:2389,y:2534,w:212,h:124}]:[]),
 ...(s.p5.b.includes('ayam')?[{x:2485,y:2292,w:120,h:52},{x:2485,y:2292,w:8,h:90},{x:2597,y:2292,w:8,h:90}]:[]),
 ...(s.p5.b.includes('sapi')?[{x:2485,y:2402,w:120,h:52},{x:2485,y:2402,w:8,h:90},{x:2597,y:2402,w:8,h:90}]:[]),
 ...(s.p5.b.includes('sumur')?[{x:2300,y:2600,w:60,h:44}]:[]),
 ...(s.usaha.rumahKar&&s.p5.land?[{x:2225-118,y:2405-168,w:236,h:162}]:[])]; // rumah karyawan di lahan
export function makeP5(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void,rest:()=>void,recipes:()=>void,sit:(x:number,y:number)=>void=()=>rest()){
  const q=s.p5;q.land=Math.max(0,Math.min(5,q.land|0));q.house=Math.max(0,Math.min(5,q.house|0));const save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const spend=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;log(`${why} -${rp(n)}`);return true};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const rep=()=>q.rep+s.p4.main*10+s.p4.done;
  // bangunan: bentuk digambar berlapis (tanah/dek di bawah, badan, pagar depan),
  // bukan kotak polos; posisi & kunci save lama tidak berubah.
  const text=(x:number,y:number,t:string)=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  type G=Phaser.GameObjects.Graphics;
  const col=(h:string)=>parseInt(h.slice(1),16);
  const poly=(g:G,pts:[number,number][],c:number,a=1)=>{g.fillStyle(c,a);g.fillPoints(pts.map(([x,y])=>({x,y})),true)};
  const seg=(g:G,x1:number,y1:number,x2:number,y2:number,c:number,w=3,a=1)=>{g.lineStyle(w,c,a);g.lineBetween(x1,y1,x2,y2)};
  const rect=(g:G,x:number,y:number,w:number,h:number,c:number,a=1)=>{g.fillStyle(c,a);g.fillRect(x,y,w,h)};
  // atap miring bergenteng: trapesium + garis baris genteng + lisplang bawah
  const roof=(g:G,cx:number,top:number,bot:number,halfTop:number,halfBot:number,c:number)=>{
    poly(g,[[cx-halfBot,bot],[cx-halfTop,top],[cx+halfTop,top],[cx+halfBot,bot]],c);
    for(let y=top+8;y<bot-2;y+=9){const t=(y-top)/(bot-top),hw=halfTop+(halfBot-halfTop)*t;
      seg(g,cx-hw+3,y,cx+hw-3,y,0x3a1208,2,.45);
      for(let x=cx-hw+10;x<cx+hw-6;x+=13)seg(g,x,y-5,x-2,y+2,0xffffff,1.5,.22)}
    rect(g,cx-halfBot,bot-3,halfBot*2,6,0x4d2f17);rect(g,cx-halfTop-3,top-4,halfTop*2+6,7,0x5a2716)};
  // sayap rumah: dapur (cerobong+asap, jendela hangat, kayu bakar) / kamar (tirai+bunga)
  const annex=(cx:number,kind:'dapur'|'kamar')=>{
    const g=sc.add.graphics().setDepth(2248),bot=2258,top=2198;
    g.fillStyle(0x000000,.22);g.fillEllipse(cx,bot+3,98,14,10);
    rect(g,cx-39,top,78,bot-top,col(WALL[q.wall]));
    if(q.house===1)for(let x=cx-30;x<cx+36;x+=11)seg(g,x,top+3,x,bot-4,0x4a2c14,1.5,.35);
    else for(let y=top+12;y<bot-6;y+=12)seg(g,cx-36,y,cx+36,y,0x8a6238,1.5,.3);
    for(const x of[cx-39,cx+33])rect(g,x,top,6,bot-top,0x6a4526);
    for(let x=cx-38;x<cx+30;x+=17){g.fillStyle(x%34?0x8f8878:0xaaa391,1);g.fillRoundedRect(x,bot-11,16,10,4)}
    if(kind==='dapur'){
      rect(g,cx-32,2138,15,34,0xa8543a);rect(g,cx-35,2132,21,8,0x7a3a28);
      for(const y of[2148,2158,2168])seg(g,cx-32,y,cx-17,y,0x5f2c1e,1.5,.6);
      g.fillStyle(0xf4f1e8,.55);g.fillEllipse(cx-22,2122,20,11,10);g.fillEllipse(cx-14,2108,26,13,10);g.fillEllipse(cx-4,2092,32,15,10);
      rect(g,cx-31,2210,27,28,0x5b3b22);rect(g,cx-28,2213,21,22,0xffc46b);
      seg(g,cx-17,2213,cx-17,2235,0x5b3b22,3);seg(g,cx-28,2224,cx-7,2224,0x5b3b22,3);
      rect(g,cx+9,2212,22,bot-2212,0x8b5d33);seg(g,cx+20,2214,cx+20,bot-3,0x5b3b22,2);
      g.fillStyle(0xe6c26a,1);g.fillCircle(cx+14,2236,2.5);
      for(let i=0;i<3;i++){rect(g,cx-46,2240+i*6,17,5,i%2?0x8a5a30:0xa57440);g.fillStyle(0xd8b078,1);g.fillCircle(cx-45,2242+i*6,2.4)}
    }else{
      rect(g,cx-25,2208,50,36,0x5b3b22);rect(g,cx-22,2211,44,30,0xbfe3ee);
      poly(g,[[cx-22,2211],[cx-9,2211],[cx-15,2241],[cx-22,2241]],0xc95a6a);
      poly(g,[[cx+22,2211],[cx+9,2211],[cx+15,2241],[cx+22,2241]],0xc95a6a);
      seg(g,cx,2211,cx,2241,0x5b3b22,3);seg(g,cx-22,2226,cx+22,2226,0x5b3b22,2);
      rect(g,cx-24,2244,48,8,0x7a4e28);
      for(let x=cx-19;x<=cx+19;x+=9){g.fillStyle(0x3f7a2e,1);g.fillCircle(x,2243,4.5);
        g.fillStyle([0xf26a6a,0xffd65c,0xffffff][(x-cx+19)/9%3],1);g.fillCircle(x+2,2240,2.6)}
    }
    roof(g,cx,2162,2204,29,48,col(ROOF[q.roof]));
  };
  // teras: dek papan + tangga di lapisan tanah, tiang/pagar/atap miring di depan rumah
  const teras=()=>{
    const d=sc.add.graphics().setDepth(2);
    poly(d,[[2188,2246],[2392,2246],[2410,2274],[2170,2274]],0xa57440);
    for(const y of[2255,2263,2271]){const t=(y-2246)/28;seg(d,2188-18*t,y,2392+18*t,y,0x6a4526,2,.55)}
    for(let x=2210;x<2380;x+=28)seg(d,x,2248,x-6,2272,0x6a4526,1.5,.4);
    rect(d,2256,2274,68,7,0x8a5f30);rect(d,2246,2281,88,7,0x9a8a72);
    const g=sc.add.graphics().setDepth(2266);
    for(const x of[2196,2376]){rect(g,x,2176,8,76,0x5d3d1e);rect(g,x-2,2172,12,8,0x7a4e28)}
    for(const[x1,x2]of[[2204,2252],[2328,2376]]){seg(g,x1,2232,x2,2232,0x7a4e28,5);
      for(let x=x1+7;x<x2;x+=12)seg(g,x,2234,x,2252,0x8a5a30,3)}
    rect(g,2210,2238,46,7,0x8a5f30);for(const x of[2214,2244])rect(g,x,2245,6,9,0x5d3d1e);
    poly(g,[[2346,2252],[2368,2252],[2364,2268],[2350,2268]],0xa8543a);
    for(const[dx,dy]of[[-6,-6],[0,-11],[7,-6],[-2,-3],[4,-2]]){g.fillStyle(0x3f7a2e,1);g.fillCircle(2357+dx,2252+dy,6)}
    roof(g,2290,2156,2182,112,126,col(ROOF[q.roof]));
    seg(g,2290,2182,2290,2194,0x3a2410,2);g.fillStyle(0xffd98a,1);g.fillCircle(2290,2200,6);
    g.lineStyle(2,0x5b3b22,1);g.strokeCircle(2290,2200,7);
  };
  // kandang di lahan: halaman tanah, pondok/gudang belakang, pagar depan terpisah
  const kandang=(cx:number,cy:number,kind:'ayam'|'sapi')=>{
    const y0=sc.add.graphics().setDepth(2);
    y0.fillStyle(kind==='ayam'?0xb08a52:0x9a7444,1);y0.fillRoundedRect(cx-60,cy-40,120,80,14);
    y0.lineStyle(3,0x6a4a26,1);y0.strokeRoundedRect(cx-60,cy-40,120,80,14);
    for(let i=0;i<26;i++){const x=cx-52+(i*37)%104,y=cy-30+(i*23)%62;
      y0.fillStyle(i%3?0x8a6a3a:0xd8b96a,.5);y0.fillEllipse(x,y,15,5,10)}
    // pagar belakang + samping (di belakang hewan/pemain di dalam)
    const post=(g:G,x:number,y:number,h=22)=>{rect(g,x-3,y-h,7,h,0x5d3d1e);rect(g,x-3,y-h,7,5,0x8a5a30)};
    for(const yy of[cy-34,cy-24])seg(y0,cx-58,yy,cx+58,yy,0x8a5a30,4);
    for(let x=cx-56;x<=cx+56;x+=28)post(y0,x,cy-18,24);
    for(const x of[cx-58,cx+58])for(const yy of[cy-16,cy+8])seg(y0,x,cy-34,x,cy+38,0x8a5a30,4);
    const g=sc.add.graphics().setDepth(kind==='ayam'?cy+14:cy+30);
    if(kind==='ayam'){
      for(const x of[cx-44,cx+32])rect(g,x,cy-4,7,18,0x5d3d1e);
      rect(g,cx-48,cy-34,88,34,0xc59a5c);
      for(let y=cy-26;y<cy-2;y+=8)seg(g,cx-46,y,cx+38,y,0x8a6238,2,.55);
      roof(g,cx-4,cy-50,cy-30,32,52,0x8a5a30);
      g.fillStyle(0x2a1a0c,1);g.fillCircle(cx-20,cy-16,10);
      g.lineStyle(3,0x5d3d1e,1);g.strokeCircle(cx-20,cy-16,11);
      rect(g,cx+6,cy-28,28,20,0xa57440);seg(g,cx+20,cy-28,cx+20,cy-8,0x5d3d1e,3);
      poly(g,[[cx-28,cy-5],[cx-12,cy-5],[cx+1,cy+24],[cx-14,cy+24]],0xb98a55);
      for(let i=0;i<4;i++)seg(g,cx-25+i*3,cy+2+i*6,cx-10+i*3,cy+2+i*6,0x6a4526,2.5);
      seg(g,cx-50,cy+22,cx-22,cy+22,0x7a4e28,4);
      for(const x of[cx-48,cx-24])seg(g,x,cy+22,x,cy+34,0x5d3d1e,4);
      poly(g,[[cx+18,cy+24],[cx+50,cy+24],[cx+46,cy+34],[cx+22,cy+34]],0x7a4e28);
      for(let x=cx+24;x<cx+46;x+=6){g.fillStyle(0xf2d06b,1);g.fillCircle(x,cy+25,2.4)}
    }else{
      rect(g,cx-50,cy-20,100,48,0x3a2817);
      for(let x=cx-48;x<cx+48;x+=12)seg(g,x,cy-18,x,cy+26,0x6a4a26,2,.5);
      g.fillStyle(0xd8b96a,1);g.fillEllipse(cx-8,cy+22,64,13,10);g.fillEllipse(cx+24,cy+18,36,10,10);
      for(const x of[cx-54,cx+47])rect(g,x,cy-18,8,48,0x5d3d1e);
      rect(g,cx-56,cy-23,112,7,0x6a4526);
      roof(g,cx,cy-46,cy-20,38,62,0x8a6f35);
      poly(g,[[cx-52,cy+26],[cx-14,cy+26],[cx-18,cy+37],[cx-48,cy+37]],0x6a4526);
      g.fillStyle(0x5fb4d0,1);g.fillEllipse(cx-33,cy+27,32,6,10);
      g.fillStyle(0xe0c26a,1);g.fillCircle(cx+38,cy+27,13);
      g.lineStyle(2,0xa8842e,1);g.strokeCircle(cx+38,cy+27,9);g.strokeCircle(cx+38,cy+27,5);
    }
    // pagar depan: pemain/hewan di dalam tertutup pagar, di selatan pagar terlihat di depan
    const f=sc.add.graphics().setDepth(cy+42);
    for(const yy of[cy+26,cy+36]){seg(f,cx-58,yy,cx+14,yy,0x8a5a30,4);seg(f,cx+44,yy,cx+58,yy,0x8a5a30,4)}
    seg(f,cx+14,cy+24,cx+44,cy+32,0xa57440,4);seg(f,cx+14,cy+38,cx+44,cy+42,0xa57440,4);
    seg(f,cx+16,cy+38,cx+42,cy+25,0x7a4e28,3);
    for(let x=cx-56;x<=cx+56;x+=28)post(f,x,cy+42,24);
    text(cx,cy+40,kind==='ayam'?'Kandang ayam':'Kandang sapi');
  };
  // Taman Estate (lahan tingkat 5, strip timur x3120-3320): paving, air
  // mancur, petak bunga, lampu taman, bangku duduk (interaksi di find()).
  const estate=()=>{
    const d=sc.add.graphics().setDepth(2);
    d.fillStyle(0xd8c9a3,1);d.fillEllipse(3220,2300,176,196,24);
    d.fillStyle(0xc9b586,1);d.fillEllipse(3220,2300,148,168,24);
    for(const[bx,bw]of[[3148,26],[3268,36]] as [number,number][]){ // petak bunga barat & timur
      d.fillStyle(0x6a4a26,1);d.fillRoundedRect(bx,2160,bw,220,10);
      for(let i=0;i<26;i++){const x=bx+5+(i*17)%(bw-8),y=2168+(i*31)%204;
        d.fillStyle(0x3f7a2e,1);d.fillCircle(x,y,4.5);
        d.fillStyle([0xf26a6a,0xffd65c,0xffffff,0xc95a9a][i%4],1);d.fillCircle(x+2,y-3,2.6)}}
    const g=sc.add.graphics().setDepth(2286);
    g.fillStyle(0x000000,.2);g.fillEllipse(3220,2288,92,16,12);
    g.fillStyle(0x8d8779,1);g.fillEllipse(3220,2272,88,34,20); // bak air mancur
    g.fillStyle(0x5fb4d0,1);g.fillEllipse(3220,2268,74,26,20);
    g.fillStyle(0xbfe3ee,.8);g.fillEllipse(3206,2264,30,8,12);
    rect(g,3214,2228,12,38,0x8d8779);g.fillStyle(0x8d8779,1);g.fillEllipse(3220,2230,40,14,16);
    g.fillStyle(0x5fb4d0,1);g.fillEllipse(3220,2228,32,10,16);
    for(const sgn of[-1,1])for(let i=0;i<6;i++){const tt=i/5; // semburan air melengkung
      g.fillStyle(0xbfe3ee,.9);g.fillCircle(3220+sgn*(4+26*tt),2218-16*tt+34*tt*tt,2.4)}
    g.fillStyle(0xe8f6ff,1);g.fillCircle(3220,2208,3.5);
    for(const lx of[3160,3280]){ // lampu taman (tabrakan di lotSolids)
      const lg=sc.add.graphics().setDepth(2188);
      lg.fillStyle(0xffd98a,.28);lg.fillCircle(lx,2138,26);
      rect(lg,lx-3,2144,6,40,0x3a3f4a);rect(lg,lx-7,2180,14,6,0x3a3f4a);
      lg.fillStyle(0xffd98a,1);lg.fillCircle(lx,2138,8);
      lg.lineStyle(2,0x3a3f4a,1);lg.strokeCircle(lx,2138,9)}
    const b=sc.add.graphics().setDepth(2392); // bangku duduk menghadap air mancur
    rect(b,3144,2368,56,8,0x8a5f30);rect(b,3144,2356,56,6,0xa57440);
    for(const x of[3148,3188])rect(b,x,2376,6,12,0x5d3d1e);
    text(3220,2432,'Taman Estate');
  };
  const who=s.name.replace(/[<&]/g,'');
  if(q.land){const r=lotRect(q.land),gg=()=>sc.add.graphics().setDepth(1);
    // 1.40 anti-lag: tanah/jalan/patok lahan dipecah per bagian agar culling
    // menyembunyikan bagian jauh (dulu satu Graphics diputar ulang tiap frame)
    const g=gg();
    g.fillStyle(0x8fae3e,.55).fillRoundedRect(r.x,r.y,r.w,r.h,18);
    const quad=[gg(),gg(),gg(),gg()];quad.forEach(q2=>q2.fillStyle(0xa8c452,.35));
    for(let i=0;i<96;i++){const ex=r.x+20+(i*173)%(r.w-40),ey=r.y+20+(i*211)%(r.h-40);
      quad[(ex<r.x+r.w/2?0:1)+(ey<r.y+r.h/2?0:2)].fillEllipse(ex,ey,30,10,8)}
    // jalan tanah di dalam lahan: gerbang selatan ke jalan utama, jalan mendatar, cabang ke rumah/kandang dan ke timur
    const road=(x:number,y:number,w:number,h:number)=>{const g=gg();g.fillStyle(0x8d7a36,1).fillRoundedRect(x-4,y-4,w+8,h+8,14);g.fillStyle(0xb9823f,1).fillRoundedRect(x,y,w,h,12);g.fillStyle(0xcf9a52,1).fillRoundedRect(x+7,y+7,Math.max(4,w-14),Math.max(4,h-14),9);
      g.fillStyle(0xe8bd75,.8);for(let d=14;d<(w>h?w:h)-8;d+=34)g.fillEllipse(w>h?x+d:x+w/2+((d*7)%17)-8,w>h?y+h/2+((d*11)%15)-7:y+d,7,4,10)};
    road(2356,2520,48,2950-2520); // gerbang selatan menyambung jalan utama
    road(r.x+16,2496,r.w-32,48); // jalan mendatar melintasi lahan
    road(2436,2080,48,2520-2080); // cabang utara ke rumah dan kandang
    if(q.land>=2)road(r.x+r.w-134,2496,48,r.y+r.h-2496); // cabang timur hasil pelebaran
    if(q.land>=5)road(3208,2340,40,2496-2340); // jalur Taman Estate ke jalan mendatar lahan
    // patok batas lahan; pagar kayu penuh bila sudah dibangun, celah di gerbang selatan
    const pagar=q.b.includes('pagar');
    const g2=gg();const post=(x:number,y:number)=>{g2.fillStyle(0x5b3b22,1).fillRect(x-4,y-16,8,20);g2.fillStyle(0x8a5a30,1).fillRect(x-4,y-16,8,6)}; // rect biasa: roundedRect mahal diputar ulang (1.40)
    for(let x=r.x;x<=r.x+r.w;x+=80){post(x,r.y+8);if(x<2330||x>2430)post(x,r.y+r.h-4)}
    for(let y=r.y+80;y<r.y+r.h;y+=80){post(r.x+4,y);post(r.x+r.w-4,y)}
    if(pagar){g2.lineStyle(5,0x8a5a30,1);
      g2.lineBetween(r.x,r.y,r.x+r.w,r.y);g2.lineBetween(r.x,r.y,r.x,r.y+r.h);g2.lineBetween(r.x+r.w,r.y,r.x+r.w,r.y+r.h);
      g2.lineBetween(r.x,r.y+r.h,2352,r.y+r.h);g2.lineBetween(2408,r.y+r.h,r.x+r.w,r.y+r.h)}}
  if(!q.land)text(2380,2110,'TANAH DIJUAL\n'+rp(500000));else text(2380,2095,`Tanah milik ${who} · tingkat ${q.land}${q.land>=5?' (estate)':''}`);
  if(q.land>=5)estate();
  if(q.house){tex(sc,'myhouse',330,276,c=>house(c,WALL[q.wall],ROOF[q.roof],'RUMAH '+who.toUpperCase()));sc.add.image(2290,2240,'myhouse').setOrigin(.5,.94).setScale(houseScale(q.house)).setDepth(2240);
    if(q.house>=4){const g=sc.add.graphics().setDepth(2260); // lampu depan + label tingkat; tingkat 5 tambah petak bunga & lis emas
      for(const lx of[2124,2456]){g.fillStyle(0xffd98a,.28);g.fillCircle(lx,2206,24);
        rect(g,lx-3,2212,6,34,0x3a3f4a);rect(g,lx-7,2242,14,6,0x3a3f4a);
        g.fillStyle(0xffd98a,1);g.fillCircle(lx,2206,7.5);
        g.lineStyle(2,0x3a3f4a,1);g.strokeCircle(lx,2206,8.5)}
      if(q.house>=5){rect(g,2148,2246,284,5,0xd8a83a);
        for(const bx of[2152,2372]){g.fillStyle(0x6a4a26,1);g.fillRoundedRect(bx,2254,56,16,6);
          for(let i=0;i<9;i++){const x=bx+7+(i*13)%44,y=2259+(i*7)%8;
            g.fillStyle(0x3f7a2e,1);g.fillCircle(x,y,4);
            g.fillStyle([0xf26a6a,0xffd65c,0xffffff][i%3],1);g.fillCircle(x+2,y-3,2.4)}}}
      text(2290,2284,`${HOUSE[q.house-1][0]} · tingkat ${q.house}`)}
    if(q.up.includes('dapur'))annex(2174,'dapur');
    if(q.up.includes('kamar'))annex(2406,'kamar');
    if(q.up.includes('teras'))teras()}
  if(q.b.includes('ayam'))kandang(2545,2340,'ayam');
  if(q.b.includes('sapi'))kandang(2545,2450,'sapi');
  if(q.b.includes('saung')){sc.add.image(2220,2662,'saung').setOrigin(.5,.94).setDepth(2662);text(2220,2686,'Saungku')}
  if(q.b.includes('sumur')){sc.add.circle(2330,2630,26,0x264a52).setStrokeStyle(10,0x8d8779).setDepth(2600);text(2330,2675,'Sumur')}
  if(q.b.includes('warung')){tex(sc,'mywarung',385,322,c=>house(c,WALL[q.wall],ROOF[q.roof],'WARUNG '+who.toUpperCase()));sc.add.image(2495,2665,'mywarung').setOrigin(.5,.94).setScale(.55).setDepth(2660)}
  // panel
  function property(){
    const cells:{label:string;off?:boolean;fn:()=>void}[]=[];
    if(!q.land)cells.push({label:`Tanah kosong tingkat 1 (${LAND[0].w}x${LAND[0].h})<br>${rp(LAND[0].harga)}`,fn:()=>{if(spend(LAND[0].harga,'Beli tanah')){q.land=1;q.rep+=5;redo()}}});
    else if(q.land<5){const nx=LAND[q.land];cells.push({label:`Perlebar lahan ke tingkat ${q.land+1} (${nx.w}x${nx.h})${q.land+1>=5?'<br>Taman Estate + tamu menginap +Rp15.000/malam':''}<br>${rp(nx.harga)}`,fn:()=>{if(spend(nx.harga,'Perlebar lahan tingkat '+(q.land+1))){q.land++;q.rep+=q.land>=5?6:3;s.xp+=q.land>=5?40:20;redo()}}})}
    else cells.push({label:`Lahan tingkat 5 estate (${LAND[4].w}x${LAND[4].h})<br>paling luas, ada Taman Estate`,off:true,fn:()=>{}});
    const h=HOUSE[q.house];if(h)cells.push({label:q.land?`${q.house?'Naik ke':'Beli'} ${h[0]} tingkat ${q.house+1}<br>bayaran tamu menginap +Rp20.000/malam<br>${rp(h[1])}`:`${h[0]}<br>beli tanah dulu`,off:!q.land,fn:()=>{if(spend(h[1],h[0])){q.house++;q.rep+=10;redo()}}});
    else cells.push({label:`${HOUSE[4][0]} tingkat 5<br>paling megah`,off:true,fn:()=>{}});
    if(q.house){for(const[k,[n,p]]of Object.entries(UPS))if(!q.up.includes(k))cells.push({label:`${n}<br>${rp(p)}`,fn:()=>{if(spend(p,n)){q.up.push(k);q.rep+=3;redo()}}});
      cells.push({label:`Cat atap<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat atap')){q.roof=(q.roof+1)%4;redo()}}},{label:`Cat dinding<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat dinding')){q.wall=(q.wall+1)%4;redo()}}})}
    sheet('Properti',`Uang ${rp(s.money)} · lahan ${q.land?`tingkat ${q.land} (${lotRect(q.land).w}x${lotRect(q.land).h})`:'belum punya'} · ${q.house?HOUSE[q.house-1][0]+' tingkat '+q.house:'belum punya rumah'}`,cells);
  }
  const build=()=>q.land?sheet('Bangun',`Uang ${rp(s.money)} · lahan tingkat ${q.land} (${lotRect(q.land).w}x${lotRect(q.land).h}), ada jalan tanah dan gerbang selatan`,Object.entries(BUILD).map(([k,[n,p]])=>({label:`${n}<br>${q.b.includes(k)?'sudah ada':rp(p)}`,off:q.b.includes(k),fn:()=>{if(spend(p,'Bangun '+n)){q.b.push(k);s.xp+=30;q.rep+=3;redo()}}}))):sheet('Bangun','Beli tanah dulu lewat panel Properti.',[],[['Buka Properti',property]]);
  const price=(k:string)=>Math.round((items[k].sell??items[k].buy!)*1.3*hargaDinamis(s,k));
  // titip/ambil stok sekaligus banyak: 1, 5, 10, atau semua
  function titipStok(k:string){
    const tas=has(k),stok=q.shop[k]??0;
    const pilihan=(n:number)=>[...new Set([1,5,10,n])].filter(m=>m>0&&m<=n);
    sheet(items[k].n,`Tas ${tas} · stok warung ${stok} · harga jual ${rp(price(k))}<br>Pilih jumlah titip atau ambil kembali.`,
      [...pilihan(tas).map(n=>({k,label:`Titip x${n}${n===tas&&n>1?' (semua)':''}`,fn:()=>{const m=Math.min(n,has(k));if(!m)return business();
        s.inv[k]-=m;if(s.inv[k]<=0)delete s.inv[k];q.shop[k]=(q.shop[k]??0)+m;save();say(`${items[k].n} x${m} dititip ke warung.`);business()}})),
       ...pilihan(stok).map(n=>({k,label:`Ambil x${n}${n===stok&&n>1?' (semua)':''}`,fn:()=>{const m=Math.min(n,q.shop[k]??0);if(!m)return business();
        q.shop[k]-=m;if(q.shop[k]<=0)delete q.shop[k];s.inv[k]=has(k)+m;save();say(`${items[k].n} x${m} diambil kembali ke Tas.`);business()}}))],
      [['Kembali',business]]);
  }
  const PERABOT:[string,string,number,string][]=[
    ['sofa','Sofa empuk',250000,'Istirahat: stamina +30'],
    ['tv','TV keluarga',800000,'Nonton: stamina +20, XP +10'],
    ['kulkas','Kulkas',1200000,'Ambil makanan & minuman: kenyang +40, haus +20'],
    ['ac','AC kamar',1500000,'Tidur sejuk: HP +20, stamina +30'],
    ['rakbuku','Rak buku',400000,'Baca buku: XP +25'],
    ['kompor','Kompor modern',600000,'Masak cepat: kenyang +50'],
    ['shower','Shower',700000,'Mandi segar: HP +15, stamina +15'],
    ['mejakerja','Meja kerja',900000,'Kerja dari rumah: +Rp75.000'],
    ['kasurtamu','Kasur tamu',500000,'Tamu bisa menginap di rumahmu'],
  ];
  const kenyamanan=()=>PERABOT.filter(([k])=>s.usaha.perabot[k]).length;
  function pakaiPerabot(k:string){
    if(s.stock['perabot_'+k]===s.day)return say('Perabot itu sudah dipakai hari ini.');
    s.stock['perabot_'+k]=s.day;
    if(k==='sofa'){s.stamina=Math.min(100,s.stamina+30);say('Rebahan di sofa empuk. Stamina +30.')}
    else if(k==='tv'){s.stamina=Math.min(100,s.stamina+20);s.xp+=10;say('Nonton TV keluarga. Stamina +20, XP +10.')}
    else if(k==='kulkas'){s.food=Math.min(100,s.food+40);s.water=Math.min(100,s.water+20);say('Ambil makanan & minuman dari kulkas. Kenyang +40, haus +20.')}
    else if(k==='ac'){s.hp=Math.min(100,s.hp+20);s.stamina=Math.min(100,s.stamina+30);say('Tidur sejuk ber-AC. HP +20, stamina +30.')}
    else if(k==='rakbuku'){s.xp+=25;say('Baca buku dari rak. XP +25.')}
    else if(k==='kompor'){s.food=Math.min(100,s.food+50);say('Masak cepat di kompor modern. Kenyang +50.')}
    else if(k==='shower'){s.hp=Math.min(100,s.hp+15);s.stamina=Math.min(100,s.stamina+15);say('Mandi shower segar. HP +15, stamina +15.')}
    else if(k==='mejakerja'){s.money+=75000;s.earned+=75000;log('Kerja dari rumah +Rp75.000');say('Kerja dari rumah selesai: +Rp75.000.')}
    save();perabotPanel();
  }
  function perabotPanel(){
    const u=s.usaha;
    sheet('Perabot rumah & tamu menginap',
      `Perabot berfungsi ${kenyamanan()}/${PERABOT.length} · kenyamanan rumah menentukan bayaran tamu menginap.<br>`+
      (u.tamuNama?`Tamu menginap: <b>${u.tamuNama}</b> sampai hari ${u.tamuSampai} · bayaran total ${rp(u.tamuBayar)} dibayar saat pulang pagi hari.`
        :s.usaha.perabot['kasurtamu']?'Belum ada tamu. Undang tamu menginap, bayaran per malam naik sesuai perabot & tingkat rumah.'
        :'Beli kasur tamu dulu agar tamu bisa menginap.')+(q.land>=5?'<br>Taman Estate (lahan tingkat 5): bayaran tamu +Rp15.000/malam.':''),
      PERABOT.map(([k,n,harga,fungsi])=>({label:`${n}<br>${u.perabot[k]?fungsi+' · ketuk pakai (1x/hari)':rp(harga)+' · '+fungsi}`,
        fn:()=>{if(u.perabot[k])return pakaiPerabot(k);
          if(!spend(harga,'Beli '+n))return;
          u.perabot[k]=1;if(!s.p9.deco.includes(k)){s.p9.deco.push(k);
            const i=s.p9.deco.length-1;s.p9.pos['d'+i]=[90+(i%4)*150,180+Math.floor(i/4)*110]}
          q.rep+=2;save();say(`${n} terpasang di rumahmu dan bisa dipakai.`);redo()}})),
      [...(!u.tamuNama&&u.perabot['kasurtamu']?[['Undang tamu menginap',()=>{
          const nama=['Bu Tini','Pak Rahman','Mbak Dewi','Mas Andi','Bu Ratna','Pak Joko','Mbak Wulan','Mas Galih'][Math.floor(Math.random()*8)];
          const malam=1+Math.floor(Math.random()*3);
          const perMalam=60000+kenyamanan()*15000+q.house*20000+(q.land>=5?15000:0); // bonus Taman Estate lahan tingkat 5
          u.tamuNama=nama;u.tamuSampai=s.day+malam;u.tamuBayar=perMalam*malam;
          save();say(`${nama} menginap ${malam} malam di rumahmu. Bayaran ${rp(u.tamuBayar)} saat pulang.`);redo()}] as [string,()=>void]]:[]),
       ...(u.tamuNama?[['Layani tamu (sarapan Rp20.000)',()=>{
          if(s.stock['layaniTamu']===s.day)return say('Tamu sudah dilayani hari ini.');
          if(!spend(20000,'Sarapan tamu'))return;
          s.stock['layaniTamu']=s.day;u.tamuBayar+=25000;q.rep+=2;save();
          say(`Tamu senang dilayani, bayaran naik jadi ${rp(u.tamuBayar)}.`);perabotPanel()}] as [string,()=>void]]:[]),
       ['Kembali',()=>sheet('Rumahku','Mau apa?',[],[['Perabot & tamu',perabotPanel],['Properti',property]])]]);
  }
  function business(){
    if(!q.b.includes('warung'))return sheet('Bisnis','Bangun warung sendiri dulu.',[],[['Buka Bangun',build],['Keuangan',money]]);
    const keys=new Set([...Object.keys(s.inv),...Object.keys(q.shop)].filter(k=>items[k]&&(items[k].sell||items[k].food||items[k].water)));
    sheet('Warungku',`${q.open?'BUKA':'TUTUP'} · terjual ${q.sold} · pemasukan ${rp(q.income)} · reputasi ${rep()}<br>Ketuk barang untuk titip/ambil sekaligus banyak (1/5/10/semua). Buka 07.00-20.00.`,[...keys].map(k=>({k,label:`${items[k].n}<br>Tas ${has(k)} · warung ${q.shop[k]??0}<br>${rp(price(k))}`,off:!has(k)&&!(q.shop[k]>0),fn:()=>titipStok(k)})),
      [[q.open?'Tutup warung':'Buka warung',()=>{q.open=q.open?0:1;q.last=now();save();business()}],['Stok otomatis & langganan',()=>{document.getElementById('dlg')?.remove();
        Array.from(document.querySelectorAll<HTMLElement>('#p4nav button')).find(b=>b.textContent==='Usaha')?.click();
        setTimeout(()=>Array.from(document.querySelectorAll<HTMLElement>('#dlg button')).find(b=>(b.textContent??'').includes('Warung berkembang'))?.click(),350);
        setTimeout(()=>Array.from(document.querySelectorAll<HTMLElement>('#dlg button')).find(b=>(b.textContent??'').includes('Stok otomatis & langganan'))?.click(),800)}],['Ambil semua stok',()=>{for(const[k,n]of Object.entries(q.shop))s.inv[k]=has(k)+n;q.shop={};save();business()}],['Keuangan',money]]);
  }
  const money=()=>sheet('Keuangan',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)}<br>Modal/pengeluaran ${rp(s.spent)} · Pemasukan ${rp(s.earned)} · Selisih ${rp(s.earned-s.spent)}<br>Level ${1+Math.floor(Math.sqrt(s.xp/50))} · XP ${s.xp} · Reputasi ${rep()}<br><small>${s.log.join('<br>')}</small>`,[]);
  const near=(x:number,y:number,a:number,b:number,r:number)=>Math.hypot(x-a,y-b)<r;
  const servisInfo=(v:{k:string})=>{
    const aus=Math.round(s.p9.wear[v.k]??0),terakhir=s.usaha.servisHari[v.k]??0;
    const jatuhTempo=aus>=70||(terakhir>0&&s.day-terakhir>=14&&aus>20);
    return{aus,terakhir,jatuhTempo,teks:v.k==='sepeda'?'tanpa bensin & servis mesin':
      `aus ${aus}% · servis terakhir ${terakhir?'hari '+terakhir:'belum pernah'} · ${jatuhTempo?'SERVIS BERKALA JATUH TEMPO':aus>=50?'servis berkala sebentar lagi':'kondisi baik'}`};
  };
  function kendaraanPanel(i:number){
    const v=q.v[i],m=V[v.k],info=servisInfo(v),at=near(v.x,v.y,1280,2265,280);
    const biayaBensin=Math.ceil(100-v.fuel)*200,biayaServis=10000+info.aus*500;
    sheet(m.n,
      `${m.use?`Bensin ${Math.ceil(v.fuel)}%${v.fuel<25?' — SEGERA ISI':''}`:'Tanpa bensin'} · ${info.teks}<br>`+
      `<small>Servis berkala jatuh tempo saat aus 70% atau 14 hari sejak servis terakhir. Aus 70%+ kendaraan melambat, 100% mogok. Isi bensin & servis di dekat Bengkel, atau perintahkan asisten pribadi: ketik "isi bensin" / "servis kendaraan".</small>`,[],
      [...(m.use&&v.fuel<99?[['Isi bensin penuh '+rp(biayaBensin)+(at?'':' (bawa ke Bengkel)'),()=>{
          if(!at)return say('Bawa kendaraan ke dekat Bengkel untuk isi bensin, atau perintah asisten "isi bensin".');
          if(spend(biayaBensin,'Bensin '+m.n)){v.fuel=100;save();say('Bensin '+m.n+' penuh.');kendaraanPanel(i)}}] as [string,()=>void]]:[]),
       ...(v.k!=='sepeda'&&info.aus>0?[['Servis berkala '+rp(biayaServis)+(at?'':' (bawa ke Bengkel)'),()=>{
          if(!at)return say('Bawa kendaraan ke dekat Bengkel untuk servis, atau perintah asisten "servis kendaraan".');
          if(spend(biayaServis,'Servis berkala '+m.n)){s.p9.wear[v.k]=0;s.usaha.servisHari[v.k]=s.day;save();say('Servis berkala '+m.n+' selesai, seperti baru.');kendaraanPanel(i)}}] as [string,()=>void]]:[]),
       ['Kembali',garage]]);
  }
  const garage=()=>sheet('Garasi',q.v.length?'Kendaraan terparkir. Dekati lalu tekan Aksi untuk naik.':'Belum punya kendaraan. Beli di Terminal.',q.v.map(v=>{const m=V[v.k],at=near(v.x,v.y,1280,2265,280);return{label:`${m.n}<br>${m.use?'bensin '+Math.ceil(v.fuel)+'%':'tanpa bensin'} · ${servisInfo(v).teks}<br>ketuk untuk isi bensin / servis berkala`,fn:()=>kendaraanPanel(q.v.indexOf(v))}}));
  const dealer=()=>sheet('Dealer Terminal',`Uang ${rp(s.money)}`,Object.entries(V).map(([k,m])=>{const own=q.v.some(v=>v.k===k);return{label:`${m.n}<br>${own?'dimiliki':rp(m.price)}`,off:own,fn:()=>{if(spend(m.price,'Beli '+m.n)){q.v.push({k,x:900+q.v.length*100,y:2945,fuel:100});redo();}}}}));
  // kendaraan
  tex(sc,'spoke',40,40,c=>{c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(4,20);c.lineTo(36,20);c.moveTo(20,4);c.lineTo(20,36);c.stroke()});
  const art=q.v.map(v=>{tex(sc,'v_'+v.k,200,104,c=>vehicle(c,v.k));return{img:sc.add.image(v.x,v.y,'v_'+v.k).setOrigin(.5,.94),w:V[v.k].w.map(()=>sc.add.image(0,0,'spoke').setScale(V[v.k].r/22)),flip:false,a:0}});
  const place=(i:number)=>{const v=q.v[i],o=art[i];o.img.setPosition(v.x,v.y).setDepth(v.y+1).setFlipX(o.flip);o.w.forEach((w,j)=>{const[dx,dy]=V[v.k].w[j];w.setPosition(v.x+(o.flip?-dx:dx),v.y+dy).setDepth(v.y+2).setRotation(o.a)})};
  art.forEach((_,i)=>place(i));
  if(s.usaha.tamuNama&&q.house){tex(sc,'tamu-rumah',96,126,c=>hero(c,0,0,'#7a4a9a','#3a3f6a','',3),DPR); // clone rig NPC Claude awal
    sc.add.image(2380,2320,'tamu-rumah').setOrigin(.5,.91).setScale(1/DPR).setDepth(2322);
    text(2380,2296,'Tamu: '+s.usaha.tamuNama)}
  const horn=document.createElement('button');horn.className='btn round';horn.id='horn';horn.textContent='Klakson';horn.style.cssText='right:24px;bottom:196px;display:none';horn.onclick=()=>cry(420);
  const nav=document.createElement('button');nav.className='btn';nav.textContent='Milik';
  nav.onclick=()=>{if(!document.getElementById('dlg'))sheet('Milikku','Pilih panel',[],[['Garasi',garage],['Properti',property],['Bangun',build],['Bisnis',business]])};
  document.getElementById('ui')!.append(horn);document.getElementById('p4nav')!.append(nav);
  function draw(dt:number,moving:boolean,ax:number,p:Phaser.GameObjects.Image,dust:Phaser.GameObjects.Particles.ParticleEmitter){
    const v=q.v[q.ride];horn.style.display=v?'':'none';p.setVisible(v?.k!=='mobil');if(!v)return;
    const o=art[q.ride],m=V[v.k];
    if(moving){const d=Math.hypot(s.x-v.x,s.y-v.y);v.fuel=Math.max(0,v.fuel-d*m.use/1000);if(Math.abs(ax)>.2)o.flip=ax<0;o.a+=(o.flip?-1:1)*d/m.r;if(Math.random()<dt*14)dust.emitParticleAt(s.x+(o.flip?40:-40),s.y-4)}
    v.x=s.x;v.y=s.y;place(q.ride);p.setPosition(s.x,s.y-26).setTexture(`p${o.flip?1:2}0`).setDepth(s.y).setAngle(0);
  }
  const speed=()=>{const v=q.v[q.ride];if(!v)return 0;const aus=s.p9.wear[v.k]??0;return V[v.k].use&&(v.fuel<=0||aus>=100)?70:aus>=70?Math.round(V[v.k].speed*.6):V[v.k].speed};
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(q.ride>=0)return{label:'Turun',run:()=>{q.ride=-1;horn.style.display='none';save()}};
    const i=q.v.findIndex(v=>near(x,y,v.x,v.y,60));
    if(i>=0)return{label:'Naik '+V[q.v[i].k].n,run:()=>{q.ride=i;s.x=q.v[i].x;s.y=q.v[i].y;save()}};
    if(near(x,y,1050,2830,90))return{label:'Dealer kendaraan',run:dealer};
    if(q.house&&near(x,y,2290,2270,75))return{label:'Rumahku',run:()=>sheet('Rumahku','Mau apa?',[],[['Istirahat',rest],...(q.up.includes('dapur')?[['Resep',recipes] as [string,()=>void]]:[]),...(q.up.includes('dapur')?[['Masak (sekali sehari)',()=>{if(q.cook===s.day)return say('Dapur sudah dipakai hari ini.');q.cook=s.day;s.food=Math.min(100,s.food+(q.up.includes('kamar')?70:50));save();say('Kenyang.')}] as [string,()=>void]]:[]),['Perabot & tamu',perabotPanel],['Properti',property]])};
    if(q.b.includes('saung')&&near(x,y,2220,2640,90))return{label:'Saungku',run:()=>sit(2220,2660)};
    if(q.b.includes('sumur')&&near(x,y,2330,2640,60))return{label:'Sumur',run:()=>{s.can=10;s.water=Math.min(100,s.water+40);save();say('Minum dan isi penyiram.')}};
    if(q.b.includes('warung')&&near(x,y,2495,2680,90))return{label:'Warungku',run:business};
    if(q.land>=5&&near(x,y,3172,2380,85))return{label:'Taman Estate',run:()=>sit(3172,2380)};
    if(near(x,y,2380,2130,70))return{label:q.land?'Kelola tanah':'Beli tanah',run:q.land?build:property};
  }
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    if((clock+=dt)<1)return;clock=0;
    if(s.stock['ingatKendaraan']!==s.day){s.stock['ingatKendaraan']=s.day;
      for(const v of q.v){if(v.k==='sepeda')continue;const info=servisInfo(v);
        if(v.fuel<25)say(`Bensin ${V[v.k].n} tinggal ${Math.ceil(v.fuel)}%. Isi di Bengkel atau perintah asisten "isi bensin".`);
        else if(info.jatuhTempo)say(`Servis berkala ${V[v.k].n} jatuh tempo (aus ${info.aus}%). Servis di Bengkel atau perintah asisten "servis kendaraan".`)}}
    if(s.usaha.tamuNama&&s.day>=s.usaha.tamuSampai){
      const bayar=s.usaha.tamuBayar,nama=s.usaha.tamuNama;
      s.usaha.tamuNama='';s.usaha.tamuSampai=0;s.usaha.tamuBayar=0;
      s.money+=bayar;s.earned+=bayar;q.rep+=3;log(`Tamu menginap ${nama} +${rp(bayar)}`);
      say(`${nama} pulang dari menginap dan membayar ${rp(bayar)}. Terima kasih!`);redo();return}
    if(!q.open){q.last=now();return}
    const gap=Math.max(12,30-rep()/5);
    for(let n=0;now()-q.last>=gap;n++){
      if(n>=30){q.last=now();break}
      q.last+=gap;const h=(q.last%1440)/60,keys=Object.keys(q.shop);
      if(h<7||h>=20||!keys.length||Math.random()>.7)continue;
      const k=keys[Math.floor(Math.random()*keys.length)],p=price(k);if(--q.shop[k]<=0)delete q.shop[k];
      s.money+=p;s.earned+=p;s.xp+=2;q.income+=p;if(++q.sold%5===0)q.rep++;log(`Warung: ${items[k].n} +${rp(p)}`);save();
      say(`${folk.list[Math.floor(Math.random()*folk.list.length)].name} membeli ${items[k].n}.`);
    }
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    m.fillStyle='#4fc3ff';for(const v of q.v)m.fillRect((v.x-ox)*k-3,(v.y-oy)*k-3,6,6);
    if(q.land){m.strokeStyle='#ff9d2e';m.lineWidth=2;const r=lotRect(q.land);m.strokeRect((r.x-ox)*k,(r.y-oy)*k,r.w*k,r.h*k);m.lineWidth=1}
  }
  return{find,draw,speed,tick,mini};
}
