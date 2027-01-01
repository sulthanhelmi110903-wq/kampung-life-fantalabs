import Phaser from 'phaser';
import {tex,dab,rnd,grad,lit} from './art';
import {DPR} from './hd';
import {RoomId,doorOf} from './places';
import type {Rect} from './world';
type C=CanvasRenderingContext2D;
export const RX=8200,RY=4200,RW=640,RH=420; // interior di timur kota: desa selatan kini sampai y7500
export type Act='tidur'|'masak'|'warung'|'papan'|'koperasi'|'bengkel'|'tani'|'tulis'|'lemari';
type Kind='akuarium'|'kasur'|'meja'|'kursi'|'rak'|'dapur'|'papan'|'bengku'|'kasir'|'lemari'|'tikar'|'pot'|'ban'|'karung'|'bangku'|'rakalat'|'sofa'|'tv'|'kulkas'|'ac'|'rakbuku'|'kompor'|'shower'|'mejakerja'|'kasurtamu';
/** jenis, x tengah, y alas, aksi */
type Item=[Kind,number,number,[Act,string]?];
const size:Record<Kind,[number,number,number]>={akuarium:[96,80,30],kasur:[110,110,74],meja:[90,64,28],kursi:[34,48,14],rak:[100,104,30],dapur:[130,88,36],papan:[220,90,0],bengku:[150,86,36],kasir:[150,70,32],lemari:[80,110,28],tikar:[170,90,0],pot:[36,50,14],ban:[60,66,24],karung:[80,58,26],bangku:[90,64,28],rakalat:[100,104,30],sofa:[130,72,34],tv:[110,84,24],kulkas:[64,116,30],ac:[90,44,0],rakbuku:[90,110,28],kompor:[76,84,32],shower:[70,118,26],mejakerja:[110,80,30],kasurtamu:[104,104,70]};
const seats=(...x:[number,number][]):Item[]=>x.map(([a,b])=>['kursi',a,b]);
const home:Item[]=[['tikar',320,300],['kasur',90,210],['meja',330,240],...seats([265,240],[395,240]),['lemari',210,140],['pot',590,150]];
const rooms:Record<string,Item[]>={
  rumah:[...home.map((i):Item=>i[0]==='kasur'?['kasur',90,210,['tidur','Tidur']]:i[0]==='lemari'?['lemari',210,140,['lemari','Buka Tas']]:i),['dapur',480,160,['masak','Masak']]],
  warung:[['kasir',180,190,['warung','Belanja']],['rak',80,135],['rak',190,135],['dapur',500,150],['meja',190,310],['meja',450,310],...seats([130,310],[250,310],[390,310],[510,310])],
  balai:[['papan',320,100,['papan','Papan Kerja']],['meja',320,210],['meja',130,190,['koperasi','Koperasi']],['lemari',560,150],...seats([180,310],[260,310],[380,310],[460,310]),['pot',50,150],['pot',590,370]],
  sekolah:[['papan',320,100,['tulis','Baca papan tulis']],['meja',320,170],...[150,320,490].flatMap((x):Item[]=>[['bangku',x,270],['kursi',x,305],['bangku',x,355]]),['lemari',70,140],['rak',560,135]],
  bengkel:[['bengku',150,155,['bengkel','Alat bengkel']],['bengku',420,155],['ban',570,230],['ban',570,300],['rakalat',70,395],['meja',250,290],['ban',70,200]],
  toko:[['kasir',170,200,['tani','Belanja']],['rak',80,135],['rak',190,135],['rak',300,135],['rak',540,135],['karung',520,260],['karung',520,330],['karung',120,340],['pot',420,145]],
  warga:home};
/** Posisi berdiri NPC di dalam ruangan (bebas perabot). */
export const stand:[number,number][]=[[320,185],[110,255],[430,250],[540,200],[200,245],[380,360],[240,370],[120,390],[470,385],[560,385]];
const box=(c:C,x:number,y:number,w:number,h:number,col:string,r=4)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const wood=(c:C,x:number,y:number,w:number,h:number,base:string)=>{box(c,x,y,w,h,base);c.fillStyle=grad(c,y,y+h,'#ffffff30','#00000040');c.fillRect(x,y,w,h);
  c.strokeStyle='#3a200c40';c.lineWidth=1;for(let i=0;i<w*h/120;i++){const a=x+rnd()*(w-10),b=y+2+rnd()*(h-4);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+5,b-1.5,a+4+rnd()*8,b);c.stroke()}};
const goods=['#e8b63a','#4f9a4a','#d4503c','#5aa7c9','#9c5fb5'];
const paint:Record<Kind,(c:C,w:number,h:number)=>void>={
  akuarium:(c,w,h)=>{wood(c,0,52,w,h-52,'#6a4022');box(c,4,4,w-8,50,'#5fb4d0',4);box(c,6,46,w-12,6,'#c9a45c',1);for(const x of[14,78])dab(c,x,38,4,10,'#3f7a2e');box(c,4,4,w-8,5,'#2f3a44',1)},
  kasur:(c,w,h)=>{wood(c,0,6,w,h-6,'#8a5a30');box(c,6,14,w-12,h-24,'#f4efe2',8);box(c,16,18,w-32,24,'#fffaf0',9);box(c,6,48,w-12,h-58,'#b8433a',8);for(let y=56;y<h-14;y+=12)box(c,10,y,w-20,3,'#f0c25a88',1);box(c,6,48,w-12,9,'#f4efe2',3)},
  meja:(c,w,h)=>{for(const x of[8,w-16])wood(c,x,26,8,h-26,'#6a4022');wood(c,0,14,w,24,'#b0783f');dab(c,w/2-16,22,11,5,'#f4f1e8');dab(c,w/2-16,20,6,3,'#d98a3a');box(c,w/2+14,8,10,16,'#7fc4d8',3)},
  kursi:(c,w,h)=>{wood(c,5,2,w-10,22,'#9a6432');for(const x of[6,w-12])wood(c,x,24,6,h-24,'#5b381c');wood(c,2,26,w-4,10,'#b0783f')},
  rak:(c,w,h)=>{wood(c,0,0,w,h,'#7a4e28');for(let y=8;y<h-16;y+=30){box(c,6,y,w-12,26,'#3a2410');for(let x=10;x<w-18;x+=14){const col=goods[(x+y)%5];box(c,x,y+6+(x%3)*2,10,20-(x%3)*2,col,3);box(c,x+2,y+9,2,12,'#ffffff70',1)}wood(c,3,y+25,w-6,5,'#b0783f')}},
  dapur:(c,w,h)=>{box(c,0,24,w,h-24,'#c9b79a');for(let y=28;y<h;y+=14)for(let x=((y/14)%2)*10;x<w;x+=24)box(c,x+1,y,22,12,'#b4553a',2);box(c,0,20,w,10,'#8d8779');dab(c,34,20,22,8,'#2b2b2b');dab(c,34,14,18,9,'#55504a');dab(c,34,9,12,4,'#8d8779');for(const x of[82,100])dab(c,x,22,8,4,'#1d1d1d');dab(c,91,16,13,9,'#c0c6ca');box(c,86,4,10,6,'#8d9298');for(let i=0;i<5;i++)dab(c,26+i*4,44,4,9-i%3*2,i%2?'#ff9a2e':'#ffd23f')},
  papan:(c,w,h)=>{wood(c,0,0,w,h,'#8a5a30');box(c,8,8,w-16,h-20,'#2f5a44');c.fillStyle='#eef6ea';c.font='bold 16px Verdana';c.textAlign='center';c.fillText('SUKAMAJU',w/2,30);c.strokeStyle='#eef6eacc';c.lineWidth=2;for(let y=42;y<68;y+=11){c.beginPath();for(let x=24;x<w-30-y%20;x+=8)c.lineTo(x,y+rnd()*3);c.stroke()}box(c,10,h-12,w-20,6,'#c99a62');box(c,40,h-15,16,4,'#fff')},
  bengku:(c,w,h)=>{for(const x of[8,w-18])wood(c,x,44,10,h-44,'#4a3520');wood(c,0,38,w,16,'#9a6a3a');box(c,8,0,w-16,34,'#5d646a');for(let x=20;x<w-20;x+=22){c.strokeStyle='#dfe4e8';c.lineWidth=4;c.beginPath();c.moveTo(x,8);c.lineTo(x,28);c.stroke();dab(c,x,8,6,4,x%3?'#c8ccd0':'#d23b30')}box(c,18,26,30,14,'#c0392b');box(c,w-46,28,26,12,'#3f86a8');dab(c,w/2,38,9,6,'#2b2b2b')},
  kasir:(c,w,h)=>{wood(c,0,22,w,h-22,'#8a5c32');for(let x=14;x<w-10;x+=34)box(c,x,38,24,h-46,'#6a4526');wood(c,0,14,w,16,'#c08a4e');for(let i=0;i<5;i++){box(c,12+i*20,0,15,18,'#e8f4f855',5);dab(c,19+i*20,12,5,4,goods[i])}box(c,w-38,4,28,14,'#2f3a44');box(c,w-34,7,20,4,'#9fe0a0')},
  lemari:(c,w,h)=>{wood(c,0,0,w,h,'#8a5a30');for(const x of[6,w/2+2]){wood(c,x,10,w/2-8,h-20,'#a8743f');dab(c,x+(x<20?w/2-14:6),h/2,2.5,2.5,'#f0c64a')}},
  tikar:(c,w,h)=>{box(c,0,0,w,h,'#a8472f',10);for(let y=8;y<h-6;y+=12)box(c,8,y,w-16,5,y%24<12?'#e8c46a':'#2f7a6a',2);c.strokeStyle='#f4e4b8';c.lineWidth=3;c.strokeRect(5,5,w-10,h-10)},
  bangku:(c,w,h)=>{for(const x of[8,w-16])wood(c,x,26,8,h-26,'#6a4022');wood(c,0,14,w,24,'#b0783f');box(c,18,16,26,16,'#f4f1e8',2);box(c,30,16,1.5,16,'#8d8779',0);box(c,52,18,20,13,'#3d67a8',2);box(c,56,9,3,16,'#f0c64a',1)},
  rakalat:(c,w,h)=>{wood(c,0,0,w,h,'#5d646a');for(let y=8;y<h-16;y+=30){box(c,6,y,w-12,26,'#2a2e33');for(let x=10,i=0;x<w-22;x+=22,i++){const k=(i+y)%3;if(k===0){box(c,x,y+8,16,17,'#c0392b',3);box(c,x+4,y+4,7,5,'#2b2b2b',1)}else if(k===1){dab(c,x+9,y+17,9,8,'#1d1b19');dab(c,x+9,y+17,3.5,3,'#8d9298')}else{box(c,x+6,y+4,4,21,'#c8ccd0',1);dab(c,x+8,y+6,7,5,'#c8ccd0')}}wood(c,3,y+25,w-6,5,'#8d9298')}},
  pot:(c,w,h)=>{box(c,8,h-18,w-16,18,'#a8543a',5);for(let i=0;i<20;i++)dab(c,5+rnd()*(w-10),6+rnd()*(h-28),6,4,i%3?'#3f7a2e':'#8cc24b')},
  ban:(c,w,h)=>{for(const y of[h-16,h-30,h-44]){dab(c,w/2,y,24,11,'#1d1b19');dab(c,w/2,y-4,21,8,'#3a3632');dab(c,w/2,y-4,9,3,'#111')}},
  sofa:(c,w,h)=>{box(c,4,22,w-8,h-22,'#2f7a6a',10);box(c,0,34,20,h-34,'#25685a',8);box(c,w-20,34,20,h-34,'#25685a',8);box(c,24,38,w/2-26,20,'#3a9a86',6);box(c,w/2+2,38,w/2-26,20,'#3a9a86',6);box(c,30,26,24,16,'#e8c46a',5);box(c,w-54,26,24,16,'#d4503c',5)},
  tv:(c,w,h)=>{box(c,8,6,w-16,52,'#1d242c',4);box(c,13,11,w-26,42,'#3a7ac0',2);dab(c,w/2,32,20,12,'#7fc4e8');box(c,20,62,w-40,14,'#6a4022');dab(c,w/2,69,4,3,'#f0c64a')},
  kulkas:(c,w,h)=>{box(c,4,2,w-8,h-4,'#dfe8ec',6);box(c,4,34,w-8,3,'#9ab0b8',0);box(c,w-14,12,4,16,'#7a8a92',2);box(c,w-14,44,4,24,'#7a8a92',2);box(c,12,12,16,12,'#f6e3b0',2);dab(c,20,18,3,3,'#d4503c')},
  ac:(c,w,h)=>{box(c,2,6,w-4,26,'#eef4f6',6);for(let x=10;x<w-10;x+=10)box(c,x,24,6,3,'#9ab0b8',1);dab(c,w-12,14,3,3,'#3a9a5a');for(let i=0;i<4;i++)dab(c,16+i*20,40,7,3,'#bfe0ea')},
  rakbuku:(c,w,h)=>{wood(c,0,0,w,h,'#6a4022');for(let y=8;y<h-14;y+=32){box(c,6,y,w-12,26,'#3a2410');for(let x=10;x<w-16;x+=11)box(c,x,y+3,8,20,goods[(x+y)%5],1);wood(c,3,y+25,w-6,5,'#b0783f')}},
  kompor:(c,w,h)=>{box(c,4,30,w-8,h-30,'#c8ccd0',4);box(c,4,22,w-8,12,'#3a3f44',3);for(const x of[20,w-20]){dab(c,x,28,11,5,'#1d1d1d');dab(c,x,25,7,4,'#55504a')}box(c,14,48,w-28,24,'#2a2e33',3);box(c,18,52,w-36,10,'#7fc4d855',2);for(let i=0;i<4;i++)dab(c,16+i*14,40,3,3,'#d4503c')},
  shower:(c,w,h)=>{box(c,6,4,w-12,h-8,'#bfe0ea88',6);c.strokeStyle='#8aa8b4';c.lineWidth=3;c.strokeRect(6,4,w-12,h-8);box(c,w/2-3,8,6,22,'#8a94a0');dab(c,w/2,34,13,5,'#aab8c0');for(let i=0;i<14;i++)dab(c,14+(i*13)%(w-28),44+(i*17)%(h-56),2,4,'#5aa7d0')},
  mejakerja:(c,w,h)=>{wood(c,4,34,w-8,12,'#8a5c32');for(const x of[8,w-14])wood(c,x,46,6,h-46,'#5b381c');box(c,w/2-22,8,44,28,'#1d242c',3);box(c,w/2-19,11,38,22,'#7fc4e8',2);box(c,w/2-16,38,32,6,'#3a3f44',2);dab(c,18,40,7,5,'#f4f1e8')},
  kasurtamu:(c,w,h)=>{wood(c,0,6,w,h-6,'#7a4e28');box(c,6,14,w-12,h-24,'#eef4ea',8);box(c,16,18,w-32,24,'#fffaf0',9);box(c,6,48,w-12,h-58,'#2a7a8a',8);for(let y=56;y<h-14;y+=12)box(c,10,y,w-20,3,'#f0c25a88',1);box(c,6,48,w-12,9,'#eef4ea',3)},
  karung:(c,w,h)=>{for(const x of[22,54]){dab(c,x,h-22,21,22,'#d8c49a');box(c,x-8,2,16,14,'#c2ab7e',5);box(c,x-9,13,18,3,'#7a5a30');dab(c,x-8,h-28,6,11,'#ffffff40')}}};
function shell(c:C,id:string){
  const tile=id==='balai'||id==='sekolah',concrete=id==='bengkel';
  c.fillStyle=concrete?'#8d877c':tile?'#d9cbb0':'#a8743f';c.fillRect(0,100,RW,RH-100);
  if(tile)for(let y=100;y<RH;y+=40)for(let x=0;x<RW;x+=40){box(c,x+1,y+1,38,38,(x+y)/40%2?'#e8dcc0':'#cdbd9c',2);dab(c,x+12+rnd()*16,y+10+rnd()*18,9,4,'#ffffff',.18)}
  else if(concrete)for(let i=0;i<900;i++)dab(c,rnd()*RW,100+rnd()*(RH-100),1+rnd()*7,1+rnd()*3,i%9?'#7a746a':'#4a443a',.35);
  else for(let y=100;y<RH;y+=22)for(let x=-((y/22)%3)*40;x<RW;x+=130)wood(c,x+1,y+1,128,20,['#b07a44','#a2703c','#ba8650'][(x+y*3)%3&3]??'#a8743f');
  c.fillStyle=id==='warung'?'#d8e4c0':concrete?'#9a938a':'#ecdcb4';c.fillRect(0,0,RW,100);
  for(let i=0;i<500;i++)dab(c,rnd()*RW,rnd()*96,2+rnd()*9,1+rnd()*4,i%2?'#ffffff':'#8a6a40',.1);
  wood(c,0,0,RW,10,'#6a4022');wood(c,0,92,RW,10,'#6a4022');
  if(id!=='balai'&&id!=='sekolah')for(const x of[250,420]){wood(c,x-4,20,68,56,'#5b3b22');box(c,x,24,60,48,'#a9dcea',2);c.fillStyle='#fff8';c.beginPath();c.moveTo(x+6,72);c.lineTo(x+28,24);c.lineTo(x+40,24);c.lineTo(x+18,72);c.fill();box(c,x+28,24,4,48,'#5b3b22',0);box(c,x,46,60,4,'#5b3b22',0)}
  c.fillStyle=grad(c,100,150,'#2a160a66','#2a160a00');c.fillRect(0,100,RW,50);
  for(const[x0,x1]of[[0,70],[RW,RW-70]]){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'#1a0c0466');g.addColorStop(1,'#1a0c0400');c.fillStyle=g;c.fillRect(Math.min(x0,x1),0,70,RH)}
  if(id!=='balai'&&id!=='sekolah')for(const x of[280,450]){c.fillStyle=grad(c,100,300,'#fff2c040','#fff2c000');c.beginPath();c.moveTo(x-28,100);c.lineTo(x+28,100);c.lineTo(x+90,300);c.lineTo(x+8,300);c.fill()}
  for(const x of[0,RW-10])wood(c,x,0,10,RH,'#5b381c');
  wood(c,0,RH-10,RW/2-45,10,'#5b381c');wood(c,RW/2+45,RH-10,RW/2-45,10,'#5b381c');
  box(c,RW/2-36,RH-30,72,24,'#7a5a30',6);for(let x=RW/2-30;x<RW/2+30;x+=8)box(c,x,RH-27,3,18,'#c9a45c',1);
}
export interface Hot{x:number;y:number;act:Act;label:string}
export function makeRooms(sc:Phaser.Scene){
  let objs:Phaser.GameObjects.GameObject[]=[];
  const clear=()=>{objs.forEach(o=>o.destroy());objs=[]};
  function build(id:RoomId,own?:{pos:Record<string,[number,number]>;deco:string[]}){
    clear();const kind=id.startsWith('warga')?'warga':id;
    const solids:Rect[]=[],hots:Hot[]=[];
    objs.push(sc.add.rectangle(RX-1200,RY-800,3000,2200,0x1c130c).setOrigin(0).setDepth(-30));
    tex(sc,'room',RW,RH,c=>shell(c,kind),DPR);
    objs.push(sc.add.image(RX,RY,'room').setOrigin(0).setScale(1/DPR).setDepth(-20));
    const list:Item[]=id==='rumah'&&own?[...rooms.rumah,...own.deco.map((k):Item=>[k as Kind,320,330])].map((it,i):Item=>{const p=own.pos[i<rooms.rumah.length?String(i):'d'+(i-rooms.rumah.length)];return p?[it[0],p[0],p[1],it[3]]:it}):rooms[kind];
    for(const[k,x,y,act]of list){
      const[w,h,d]=size[k];if(!sc.textures.exists('f_'+k))tex(sc,'f_'+k,w,h,c=>{paint[k](c,w,h);lit(c,k==='tikar'?.4:.8)},DPR);
      const flat=!d;if(!flat)objs.push(sc.add.ellipse(RX+x,RY+y-3,w*.95,14,0x000000,.22).setDepth(RY+y-1));
      objs.push(sc.add.image(RX+x,RY+y,'f_'+k).setOrigin(.5,1).setScale(1/DPR).setDepth(flat?-19:RY+y));
      if(d)solids.push({x:RX+x-w/2,y:RY+y-d,w,h:d});
      if(act)hots.push({x:RX+x,y:RY+Math.max(y+16,116),act:act[0],label:act[1]});
    }
    const d=doorOf(id);
    return{id,name:d.name,solids,hots,x:RX+RW/2,y:RY+RH-36,exit:{x:RX+RW/2,y:RY+RH-18}};
  }
  return{build,clear};
}
export type Room=ReturnType<ReturnType<typeof makeRooms>['build']>;
