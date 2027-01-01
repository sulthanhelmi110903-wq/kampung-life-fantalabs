import Phaser from 'phaser';
import {tex,dab,poly,grad,soft,rnd,lit} from './art';
import {DPR} from './hd';
type C=CanvasRenderingContext2D;
const rect=(c:C,x:number,y:number,w:number,h:number,col:string,r=3)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const line=(c:C,a:number,b:number,x:number,y:number,col:string,w:number)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
const art:Record<string,[number,number,(c:C)=>void]>={
  gapura:[220,190,c=>{soft(c,35,180,30,8);soft(c,185,180,30,8);for(const x of[18,168]){rect(c,x,58,34,120,'#b4553a');for(let y=64;y<176;y+=11){line(c,x,y,x+34,y,'#6e2c1c',1.5);line(c,x+(y%2?11:23),y,x+(y%2?11:23),y+11,'#6e2c1c',1.5)}rect(c,x-4,48,42,13,'#d8c8a4')}
    rect(c,30,24,160,34,'#5b381c',8);rect(c,35,29,150,24,'#9c6a39',5);c.fillStyle='#ffe7a8';c.font='bold 15px Verdana';c.textAlign='center';c.fillText('DESA SUKAMAJU',110,46,140)}],
  alat:[110,90,c=>{soft(c,55,80,48,7);line(c,18,78,30,14,'#8a6137',5);poly(c,[22,14,44,10,46,24,34,22],'#8d9298');line(c,42,80,56,18,'#8a6137',5);poly(c,[35,68,51,70,46,88,36,85],'#a7adb3');
    rect(c,62,54,24,24,'#3f86a8',6);line(c,84,62,100,50,'#3f86a8',5);c.strokeStyle='#2b5f78';c.lineWidth=3;c.beginPath();c.arc(74,54,10,3.14,6.28);c.stroke();line(c,92,78,106,6,'#6b4a2a',2);line(c,106,6,108,50,'#ddd',1)}],
  panen:[100,70,c=>{soft(c,50,60,42,7);poly(c,[8,30,48,30,42,60,14,60],grad(c,30,60,'#c99a55','#8a6030'));for(let y=36;y<60;y+=6)line(c,10,y,46,y,'#6e4a22',1.5);for(let i=0;i<10;i++)dab(c,14+(i%5)*7,28-(i>4?6:0),5,5,i%2?'#e2553d':'#7ab33e');
    dab(c,72,46,20,17,'#d8c49a');rect(c,64,22,16,12,'#c2ab7e',5);line(c,63,32,81,32,'#7a5a30',2.5);dab(c,66,40,6,9,'#fff5')}],
  pot:[60,60,c=>{soft(c,30,52,24,5);poly(c,[16,34,44,34,39,54,21,54],grad(c,34,54,'#c8704a','#8a3f28'));for(let i=0;i<22;i++)dab(c,14+rnd()*32,14+rnd()*22,8,5,i%3?'#3f7a2e':'#7ab33e');for(let i=0;i<6;i++)dab(c,16+rnd()*28,12+rnd()*20,3,3,'#ff7f8f')}],
  jemuran:[150,100,c=>{soft(c,75,92,70,6);for(const x of[8,142])line(c,x,92,x,18,'#7b5a33',5);line(c,8,22,142,26,'#ddd',1.5);['#c6402f','#f4f1e8','#2f7a9a','#d99a2b'].forEach((k,i)=>{const x=20+i*30;rect(c,x,24,22,34+(i%2)*10,k);rect(c,x+3,24,4,34,'#fff4');rect(c,x+15,24,5,34,'#0002')})}],
  pisang:[130,150,c=>{soft(c,65,142,34,7);line(c,65,142,65,66,'#7d9a48',13);for(let i=0;i<7;i++){const a=-3+i*.48,x=65+Math.cos(a)*52,y=66+Math.sin(a)*48;c.save();c.translate((65+x)/2,(66+y)/2);c.rotate(Math.atan2(y-66,x-65));dab(c,0,0,32,11,i%2?'#4d8a32':'#6fae3e');line(c,-30,0,30,0,'#b6d66a',1.5);c.restore()}for(let i=0;i<6;i++)dab(c,72+(i%3)*5,80+Math.floor(i/3)*8,3,6,'#e8c53a')}],
  kayu:[90,60,c=>{soft(c,45,52,40,6);for(const[x,y]of[[16,44],[36,44],[56,44],[76,44],[26,30],[46,30],[66,30],[36,17],[56,17]]){dab(c,x,y,10,9,'#6a4526');dab(c,x,y,7,6,'#c99a62');dab(c,x,y,3,2.5,'#9a6c3c')}}],
  ban:[60,70,c=>{soft(c,30,62,24,6);for(const y of[52,38,24]){dab(c,30,y,22,10,'#1d1b19');dab(c,30,y-3,20,8,'#3a3632');dab(c,30,y-3,8,3,'#111')}}],
  bendera:[60,170,c=>{soft(c,14,162,12,4);line(c,12,162,12,8,'#cfd2d4',4);rect(c,14,10,38,13,'#d23b30',0);rect(c,14,23,38,13,'#f7f5ee',0);dab(c,12,7,4,4,'#e6c24a')}]
};
export function decorate(sc:Phaser.Scene){
  const put:[string,number,number][]=[['gapura',150,850],['alat',760,1050],['panen',850,1060],['panen',1500,740],['bendera',790,2185],['ban',1400,2190],['ban',1160,2180],['kayu',390,340],['kayu',1100,720],['jemuran',420,300],['jemuran',130,730],['alat',440,1370],
    ['pot',190,362],['pot',300,362],['pot',770,362],['pot',870,362],['pot',230,742],['pot',330,742],['pot',920,742],['pot',1020,742],['pot',1230,402],['pot',1380,402],['panen',1230,780],['panen',1560,760],['kayu',1745,3580],['pot',190,3615],['pot',310,3615],['pot',520,3615],['pot',850,3615],['pot',1180,3615],['pot',1510,3615],['pot',2220,3615],['pot',2550,3615],['pot',2880,3615],['pot',3210,3615],['pot',3540,3615],['pot',3520,1615],['jemuran',415,3580],['pisang',745,3590],['pisang',3435,3590],['pisang',90,420],['pisang',1050,420],['pisang',2090,500],['pisang',2080,1500],['pisang',150,1020]];
  for(const[k,[w,h,paint]]of Object.entries(art))tex(sc,k,w,h,c=>{paint(c);lit(c,.7)},DPR);
  for(const[k,x,y]of put)sc.add.image(x,y,k).setOrigin(.5,.94).setDepth(y).setScale(1/DPR);
  tex(sc,'riak',40,16,c=>{c.strokeStyle='#d8fbf6';c.lineWidth=2;c.beginPath();c.ellipse(20,8,17,6,0,0,7);c.stroke()});
  for(let y=60;y<2450;y+=150){const x=1910+70*Math.sin(y/300)+(rnd()-.5)*110;
    sc.tweens.add({targets:sc.add.image(x,y,'riak').setDepth(-5).setScale(.3),scale:1.2,alpha:0,duration:2200,delay:rnd()*2000,repeat:-1})}
}
