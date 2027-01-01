import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,house} from './art';
import {vehicle} from './props';
import {cry} from './audio';
import {Folk} from './npc';
import type {Rect} from './world';
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const LOT:Rect={x:2140,y:2080,w:480,h:680};
// lahan diperlebar bertahap ke timur/selatan; land lama=1 adalah tingkat 1
export const LAND=[{w:480,h:680,harga:500000},{w:640,h:680,harga:750000},{w:800,h:760,harga:1200000},{w:980,h:760,harga:2000000}] as const;
export const lotRect=(land:number):Rect=>{const l=LAND[Math.max(0,Math.min(3,land-1))];return{x:LOT.x,y:LOT.y,w:l.w,h:l.h}};
// nama, harga, kecepatan, bensin per 1000px, posisi roda dari titik kendaraan
const V:Record<string,{n:string;price:number;speed:number;use:number;w:[number,number][];r:number}>={
 sepeda:{n:'Sepeda',price:150000,speed:210,use:0,r:18,w:[[-28,-24],[28,-24]]},
 motor:{n:'Motor bebek',price:600000,speed:300,use:3,r:14,w:[[-28,-19],[30,-19]]},
 matic:{n:'Motor matic',price:900000,speed:330,use:3.5,r:14,w:[[-28,-19],[30,-19]]},
 mobil:{n:'Mobil',price:4000000,speed:370,use:6,r:13,w:[[-40,-16],[48,-16]]}};
const HOUSE=[['Rumah kayu',1200000],['Rumah tembok',2500000],['Rumah gedong',5000000]] as const;
const UPS:Record<string,[string,number]>={teras:['Teras',200000],dapur:['Dapur',300000],kamar:['Kamar tambahan',400000]};
const BUILD:Record<string,[string,number]>={ayam:['Kandang ayam (+4 hewan)',150000],sapi:['Kandang sapi (+4 hewan)',400000],kebun:['Petak tani (+8)',200000],pagar:['Pagar',50000],saung:['Saung',100000],sumur:['Sumur',150000],warung:['Warung sendiri',1200000]};
const ROOF=['#d0522a','#2f6a7a','#3f7a3a','#6a3f7a'],WALL=['#f2e2bd','#c99760','#c9d4d8','#e8b4a0'];
export const lotSolids=(s:Save):Rect[]=>[
 ...(s.p5.house?[{x:2290-150*(.7+s.p5.house*.12),y:2240-200*(.7+s.p5.house*.12),w:300*(.7+s.p5.house*.12),h:194*(.7+s.p5.house*.12)}]:[]),
 ...(s.p5.up.includes('dapur')?[{x:2132,y:2132,w:84,h:120}]:[]),
 ...(s.p5.up.includes('kamar')?[{x:2364,y:2162,w:84,h:90}]:[]),
 ...(s.p5.b.includes('warung')?[{x:2389,y:2534,w:212,h:124}]:[]),
 ...(s.p5.b.includes('ayam')?[{x:2485,y:2292,w:120,h:52},{x:2485,y:2292,w:8,h:90},{x:2597,y:2292,w:8,h:90}]:[]),
 ...(s.p5.b.includes('sapi')?[{x:2485,y:2402,w:120,h:52},{x:2485,y:2402,w:8,h:90},{x:2597,y:2402,w:8,h:90}]:[]),
 ...(s.p5.b.includes('sumur')?[{x:2300,y:2600,w:60,h:44}]:[])];
export function makeP5(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void,rest:()=>void,recipes:()=>void,sit:(x:number,y:number)=>void=()=>rest()){
  const q=s.p5;q.land=Math.max(0,Math.min(4,q.land|0));const save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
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
    g.fillStyle(0x000000,.22);g.fillEllipse(cx,bot+3,98,14);
    rect(g,cx-39,top,78,bot-top,col(WALL[q.wall]));
    if(q.house===1)for(let x=cx-30;x<cx+36;x+=11)seg(g,x,top+3,x,bot-4,0x4a2c14,1.5,.35);
    else for(let y=top+12;y<bot-6;y+=12)seg(g,cx-36,y,cx+36,y,0x8a6238,1.5,.3);
    for(const x of[cx-39,cx+33])rect(g,x,top,6,bot-top,0x6a4526);
    for(let x=cx-38;x<cx+30;x+=17){g.fillStyle(x%34?0x8f8878:0xaaa391,1);g.fillRoundedRect(x,bot-11,16,10,4)}
    if(kind==='dapur'){
      rect(g,cx-32,2138,15,34,0xa8543a);rect(g,cx-35,2132,21,8,0x7a3a28);
      for(const y of[2148,2158,2168])seg(g,cx-32,y,cx-17,y,0x5f2c1e,1.5,.6);
      g.fillStyle(0xf4f1e8,.55);g.fillEllipse(cx-22,2122,20,11);g.fillEllipse(cx-14,2108,26,13);g.fillEllipse(cx-4,2092,32,15);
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
      y0.fillStyle(i%3?0x8a6a3a:0xd8b96a,.5);y0.fillEllipse(x,y,15,5)}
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
      g.fillStyle(0xd8b96a,1);g.fillEllipse(cx-8,cy+22,64,13);g.fillEllipse(cx+24,cy+18,36,10);
      for(const x of[cx-54,cx+47])rect(g,x,cy-18,8,48,0x5d3d1e);
      rect(g,cx-56,cy-23,112,7,0x6a4526);
      roof(g,cx,cy-46,cy-20,38,62,0x8a6f35);
      poly(g,[[cx-52,cy+26],[cx-14,cy+26],[cx-18,cy+37],[cx-48,cy+37]],0x6a4526);
      g.fillStyle(0x5fb4d0,1);g.fillEllipse(cx-33,cy+27,32,6);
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
  const who=s.name.replace(/[<&]/g,'');
  if(q.land){const r=lotRect(q.land),g=sc.add.graphics().setDepth(1);
    // tanah yang sudah dibersihkan, lebih terang dari rumput liar di luar lahan
    g.fillStyle(0x8fae3e,.55).fillRoundedRect(r.x,r.y,r.w,r.h,18);
    g.fillStyle(0xa8c452,.35);for(let i=0;i<160;i++)g.fillEllipse(r.x+20+(i*173)%(r.w-40),r.y+20+(i*211)%(r.h-40),26,9);
    // jalan tanah di dalam lahan: gerbang selatan ke jalan utama, jalan mendatar, cabang ke rumah/kandang dan ke timur
    const road=(x:number,y:number,w:number,h:number)=>{g.fillStyle(0x8d7a36,1).fillRoundedRect(x-4,y-4,w+8,h+8,14);g.fillStyle(0xb9823f,1).fillRoundedRect(x,y,w,h,12);g.fillStyle(0xcf9a52,1).fillRoundedRect(x+7,y+7,Math.max(4,w-14),Math.max(4,h-14),9);
      g.fillStyle(0xe8bd75,.8);for(let d=14;d<(w>h?w:h)-8;d+=34)g.fillEllipse(w>h?x+d:x+w/2+((d*7)%17)-8,w>h?y+h/2+((d*11)%15)-7:y+d,7,4)};
    road(2356,2520,48,2950-2520); // gerbang selatan menyambung jalan utama
    road(r.x+16,2496,r.w-32,48); // jalan mendatar melintasi lahan
    road(2436,2080,48,2520-2080); // cabang utara ke rumah dan kandang
    if(q.land>=2)road(r.x+r.w-134,2496,48,r.y+r.h-2496); // cabang timur hasil pelebaran
    // patok batas lahan; pagar kayu penuh bila sudah dibangun, celah di gerbang selatan
    const pagar=q.b.includes('pagar');
    const post=(x:number,y:number)=>{g.fillStyle(0x5b3b22,1).fillRoundedRect(x-4,y-16,8,20,3);g.fillStyle(0x8a5a30,1).fillRoundedRect(x-4,y-16,8,6,3)};
    for(let x=r.x;x<=r.x+r.w;x+=80){post(x,r.y+8);if(x<2330||x>2430)post(x,r.y+r.h-4)}
    for(let y=r.y+80;y<r.y+r.h;y+=80){post(r.x+4,y);post(r.x+r.w-4,y)}
    if(pagar){g.lineStyle(5,0x8a5a30,1);
      g.lineBetween(r.x,r.y,r.x+r.w,r.y);g.lineBetween(r.x,r.y,r.x,r.y+r.h);g.lineBetween(r.x+r.w,r.y,r.x+r.w,r.y+r.h);
      g.lineBetween(r.x,r.y+r.h,2352,r.y+r.h);g.lineBetween(2408,r.y+r.h,r.x+r.w,r.y+r.h)}}
  if(!q.land)text(2380,2110,'TANAH DIJUAL\n'+rp(500000));else text(2380,2095,`Tanah milik ${who} · tingkat ${q.land}`);
  if(q.house){tex(sc,'myhouse',330,276,c=>house(c,WALL[q.wall],ROOF[q.roof],'RUMAH '+who.toUpperCase()));sc.add.image(2290,2240,'myhouse').setOrigin(.5,.94).setScale(.7+q.house*.12).setDepth(2240);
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
    else if(q.land<4){const nx=LAND[q.land];cells.push({label:`Perlebar lahan ke tingkat ${q.land+1} (${nx.w}x${nx.h})<br>${rp(nx.harga)}`,fn:()=>{if(spend(nx.harga,'Perlebar lahan tingkat '+(q.land+1))){q.land++;q.rep+=3;s.xp+=20;redo()}}})}
    else cells.push({label:`Lahan tingkat 4 (${LAND[3].w}x${LAND[3].h})<br>paling luas`,off:true,fn:()=>{}});
    const h=HOUSE[q.house];if(h)cells.push({label:q.land?`${q.house?'Naik ke':'Beli'} ${h[0]}<br>${rp(h[1])}`:`${h[0]}<br>beli tanah dulu`,off:!q.land,fn:()=>{if(spend(h[1],h[0])){q.house++;q.rep+=10;redo()}}});
    if(q.house){for(const[k,[n,p]]of Object.entries(UPS))if(!q.up.includes(k))cells.push({label:`${n}<br>${rp(p)}`,fn:()=>{if(spend(p,n)){q.up.push(k);q.rep+=3;redo()}}});
      cells.push({label:`Cat atap<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat atap')){q.roof=(q.roof+1)%4;redo()}}},{label:`Cat dinding<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat dinding')){q.wall=(q.wall+1)%4;redo()}}})}
    sheet('Properti',`Uang ${rp(s.money)} · lahan ${q.land?`tingkat ${q.land} (${lotRect(q.land).w}x${lotRect(q.land).h})`:'belum punya'} · ${q.house?HOUSE[q.house-1][0]:'belum punya rumah'}`,cells);
  }
  const build=()=>q.land?sheet('Bangun',`Uang ${rp(s.money)} · lahan tingkat ${q.land} (${lotRect(q.land).w}x${lotRect(q.land).h}), ada jalan tanah dan gerbang selatan`,Object.entries(BUILD).map(([k,[n,p]])=>({label:`${n}<br>${q.b.includes(k)?'sudah ada':rp(p)}`,off:q.b.includes(k),fn:()=>{if(spend(p,'Bangun '+n)){q.b.push(k);s.xp+=30;q.rep+=3;redo()}}}))):sheet('Bangun','Beli tanah dulu lewat panel Properti.',[],[['Buka Properti',property]]);
  const price=(k:string)=>Math.round((items[k].sell??items[k].buy!)*1.3);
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
  function business(){
    if(!q.b.includes('warung'))return sheet('Bisnis','Bangun warung sendiri dulu.',[],[['Buka Bangun',build],['Keuangan',money]]);
    const keys=new Set([...Object.keys(s.inv),...Object.keys(q.shop)].filter(k=>items[k]&&(items[k].sell||items[k].food||items[k].water)));
    sheet('Warungku',`${q.open?'BUKA':'TUTUP'} · terjual ${q.sold} · pemasukan ${rp(q.income)} · reputasi ${rep()}<br>Ketuk barang untuk titip/ambil sekaligus banyak (1/5/10/semua). Buka 07.00-20.00.`,[...keys].map(k=>({k,label:`${items[k].n}<br>Tas ${has(k)} · warung ${q.shop[k]??0}<br>${rp(price(k))}`,off:!has(k)&&!(q.shop[k]>0),fn:()=>titipStok(k)})),
      [[q.open?'Tutup warung':'Buka warung',()=>{q.open=q.open?0:1;q.last=now();save();business()}],['Ambil semua stok',()=>{for(const[k,n]of Object.entries(q.shop))s.inv[k]=has(k)+n;q.shop={};save();business()}],['Keuangan',money]]);
  }
  const money=()=>sheet('Keuangan',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)}<br>Modal/pengeluaran ${rp(s.spent)} · Pemasukan ${rp(s.earned)} · Selisih ${rp(s.earned-s.spent)}<br>Level ${1+Math.floor(Math.sqrt(s.xp/50))} · XP ${s.xp} · Reputasi ${rep()}<br><small>${s.log.join('<br>')}</small>`,[]);
  const near=(x:number,y:number,a:number,b:number,r:number)=>Math.hypot(x-a,y-b)<r;
  const garage=()=>sheet('Garasi',q.v.length?'Kendaraan terparkir. Dekati lalu tekan Aksi untuk naik.':'Belum punya kendaraan. Beli di Terminal.',q.v.map(v=>{const m=V[v.k],at=near(v.x,v.y,1280,2265,280);return{label:`${m.n}<br>${m.use?'bensin '+Math.ceil(v.fuel)+'%':'tanpa bensin'}<br>${at&&m.use?'isi penuh':near(v.x,v.y,s.x,s.y,200)?'di dekatmu':'lihat titik biru di minimap'}`,fn:()=>{if(!(at&&m.use&&v.fuel<99))return say(!m.use?'Sepeda tidak perlu bensin.':v.fuel>=99?'Bensin masih penuh.':'Bawa ke dekat Bengkel untuk isi bensin.');const c=Math.ceil(100-v.fuel)*200;if(spend(c,'Bensin')){v.fuel=100;save();garage()}}}}));
  const dealer=()=>sheet('Dealer Terminal',`Uang ${rp(s.money)}`,Object.entries(V).map(([k,m])=>{const own=q.v.some(v=>v.k===k);return{label:`${m.n}<br>${own?'dimiliki':rp(m.price)}`,off:own,fn:()=>{if(spend(m.price,'Beli '+m.n)){q.v.push({k,x:900+q.v.length*100,y:2945,fuel:100});redo();}}}}));
  // kendaraan
  tex(sc,'spoke',40,40,c=>{c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(4,20);c.lineTo(36,20);c.moveTo(20,4);c.lineTo(20,36);c.stroke()});
  const art=q.v.map(v=>{tex(sc,'v_'+v.k,200,104,c=>vehicle(c,v.k));return{img:sc.add.image(v.x,v.y,'v_'+v.k).setOrigin(.5,.94),w:V[v.k].w.map(()=>sc.add.image(0,0,'spoke').setScale(V[v.k].r/22)),flip:false,a:0}});
  const place=(i:number)=>{const v=q.v[i],o=art[i];o.img.setPosition(v.x,v.y).setDepth(v.y+1).setFlipX(o.flip);o.w.forEach((w,j)=>{const[dx,dy]=V[v.k].w[j];w.setPosition(v.x+(o.flip?-dx:dx),v.y+dy).setDepth(v.y+2).setRotation(o.a)})};
  art.forEach((_,i)=>place(i));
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
  const speed=()=>{const v=q.v[q.ride];return !v?0:V[v.k].use&&(v.fuel<=0||(s.p9.wear[v.k]??0)>=100)?70:V[v.k].speed};
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(q.ride>=0)return{label:'Turun',run:()=>{q.ride=-1;horn.style.display='none';save()}};
    const i=q.v.findIndex(v=>near(x,y,v.x,v.y,60));
    if(i>=0)return{label:'Naik '+V[q.v[i].k].n,run:()=>{q.ride=i;s.x=q.v[i].x;s.y=q.v[i].y;save()}};
    if(near(x,y,1050,2830,90))return{label:'Dealer kendaraan',run:dealer};
    if(q.house&&near(x,y,2290,2270,75))return{label:'Rumahku',run:()=>sheet('Rumahku','Mau apa?',[],[['Istirahat',rest],...(q.up.includes('dapur')?[['Resep',recipes] as [string,()=>void]]:[]),...(q.up.includes('dapur')?[['Masak (sekali sehari)',()=>{if(q.cook===s.day)return say('Dapur sudah dipakai hari ini.');q.cook=s.day;s.food=Math.min(100,s.food+(q.up.includes('kamar')?70:50));save();say('Kenyang.')}] as [string,()=>void]]:[]),['Properti',property]])};
    if(q.b.includes('saung')&&near(x,y,2220,2640,90))return{label:'Saungku',run:()=>sit(2220,2660)};
    if(q.b.includes('sumur')&&near(x,y,2330,2640,60))return{label:'Sumur',run:()=>{s.can=10;s.water=Math.min(100,s.water+40);save();say('Minum dan isi penyiram.')}};
    if(q.b.includes('warung')&&near(x,y,2495,2680,90))return{label:'Warungku',run:business};
    if(near(x,y,2380,2130,70))return{label:q.land?'Kelola tanah':'Beli tanah',run:q.land?build:property};
  }
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    if((clock+=dt)<1)return;clock=0;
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
