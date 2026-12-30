import Phaser from 'phaser';
type C=CanvasRenderingContext2D;
export const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
export function tex(sc:Phaser.Scene,key:string,w:number,h:number,paint:(c:C)=>void){
  if(sc.textures.exists(key))sc.textures.remove(key);
  const t=sc.textures.createCanvas(key,w,h)!;paint(t.context);t.refresh();
}
export function dab(c:C,x:number,y:number,rx:number,ry:number,color:string,a=1){
  c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;
}
export function brush(c:C,x:number,y:number,w:number,h:number,base:string,tones:string[],n:number){
  c.fillStyle=base;c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let i=0;i<n;i++)dab(c,x+rnd()*w,y+rnd()*h,3+rnd()*16,2+rnd()*7,tones[i%tones.length],.3);
  c.restore();
}
export function grad(c:C,y0:number,y1:number,a:string,b:string){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
export function poly(c:C,p:number[],fill:string|CanvasGradient){c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
export const soft=(c:C,x:number,y:number,rx:number,ry:number)=>{for(const k of[1.3,1,.7])dab(c,x,y,rx*k,ry*k,'#12200a',.13)};
export function house(c:C,wall:string,roof:string,sign=''){
  const warung=sign.startsWith('WARUNG'),k=warung?1.75:1.5;
  c.save();c.scale(k,k);
  soft(c,118,172,104,15);
  const plank=!sign&&roof!=='#8d4a2e';
  brush(c,28,80,164,86,wall,['#fff3d6','#8a6238'],110);
  if(plank)for(let x=28;x<192;x+=11){c.fillStyle='#4a2c1455';c.fillRect(x,80,1.5,86);c.fillStyle='#fff3';c.fillRect(x+2,80,1,86)}
  for(let x=28;x<190;x+=18){c.fillStyle=x%36?'#8f8878':'#aaa391';c.beginPath();c.roundRect(x,155,17,10,4);c.fill();c.fillStyle='#fff3';c.fillRect(x+3,156,10,2)}
  c.fillStyle=grad(c,88,130,'#2a160a99','#2a160a00');c.fillRect(28,88,164,42);
  c.fillStyle='#6a4526';c.fillRect(90,108,40,58);c.fillStyle='#8b5d33';c.fillRect(94,112,15,52);c.fillRect(111,112,15,52);dab(c,108,140,2,2,'#e6c26a');
  for(const x of[40,146]){c.fillStyle='#5b3b22';c.fillRect(x-3,105,40,36);c.fillStyle=grad(c,108,138,'#bfe3ee','#3f6f86');c.fillRect(x,108,34,30);
    poly(c,[x+4,138,x+16,108,x+23,108,x+11,138],'#fff5');c.fillStyle='#5b3b22';c.fillRect(x+16,108,3,30);c.fillRect(x,122,34,3);c.fillRect(x-5,141,44,4)}
  c.fillStyle=grad(c,162,176,'#b98a55','#6f4a2a');c.fillRect(18,163,184,11);for(let x=18;x<202;x+=20){c.fillStyle='#0003';c.fillRect(x,163,1.5,11)}
  for(const x of[24,190]){c.fillStyle='#6a4526';c.fillRect(x,90,6,74)}
  c.save();c.beginPath();c.moveTo(1,94);c.lineTo(52,16);c.lineTo(168,16);c.lineTo(219,94);c.closePath();c.clip();
  c.fillStyle=roof;c.fillRect(0,0,220,100);
  for(let r=0,y=16;y<98;y+=9,r++)for(let x=-6+(r%2)*6;x<226;x+=12){dab(c,x,y+3,6,8,'#3a1208',.55);dab(c,x,y,5.6,8,roof);dab(c,x-1.5,y-1,1.8,5,'#ffc79a',.45)}
  c.fillStyle=grad(c,16,94,'#fff2d022','#2a0a0455');c.fillRect(0,0,220,100);c.restore();
  c.fillStyle='#8f3a24';c.beginPath();c.roundRect(48,11,124,10,5);c.fill();c.fillStyle='#5a2716';c.fillRect(1,93,218,5);
  if(sign.startsWith('WARUNG')){for(let i=0;i<12;i++){const x=20+i*15;poly(c,[x+4,99,x+15,99,x+15,116,x-1,116],i%2?'#fbf6e4':'#2f8a4a');dab(c,x+7,116,8,4,i%2?'#fbf6e4':'#2f8a4a')}
    c.fillStyle='#7a4e28';c.fillRect(30,142,58,24);for(let i=0;i<21;i++){c.fillStyle=['#e8b63a','#4f9a4a','#d4503c','#5aa7c9'][i%4];c.fillRect(34+(i%7)*7.5,123+Math.floor(i/7)*8,6,7);c.fillStyle='#fff7';c.fillRect(35+(i%7)*7.5,123+Math.floor(i/7)*8,1.5,6)}
    c.fillStyle='#5b3b22';for(const y of[130,138])c.fillRect(32,y,54,1.5);c.fillStyle='#b07a42';c.fillRect(134,148,56,7);for(const x of[138,183])c.fillRect(x,155,4,16);for(let i=0;i<6;i++){dab(c,140+i*9,144,4,5,['#e2553d','#f2c037','#7ab33e'][i%3]);dab(c,139+i*9,142,1.3,1.5,'#fff')}}
  if(sign){c.fillStyle='#4d2f17';c.beginPath();c.roundRect(45,60,130,28,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(49,64,122,20);c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText(sign,110,79,116)}
  c.restore();
}
const leaves=(c:C,cx:number,cy:number,r:number)=>{const tones=['#23481f','#35662a','#4f8633','#77a83f','#a9c955'];
  tones.forEach((col,k)=>{for(let i=0;i<34-k*5;i++){const a=rnd()*6.3,d=Math.sqrt(rnd())*r*(1-k*.13);dab(c,cx+Math.cos(a)*d-k*3,cy+Math.sin(a)*d*.75-k*5,9-k,6-k*.6,col)}})};
export function tree(c:C){
  c.save();c.scale(1.3,1.3);
  soft(c,110,240,70,15);
  poly(c,[96,242,104,200,100,140,122,140,120,200,132,242],grad(c,140,242,'#4c2f18','#7d5530'));
  c.strokeStyle='#3b2210';c.lineWidth=2;for(const x of[104,111,117]){c.beginPath();c.moveTo(x,232);c.quadraticCurveTo(x-4,190,x,150);c.stroke()}
  for(const[x,y,r]of[[62,130,45],[160,128,45],[110,140,50],[80,80,50],[145,78,48],[112,50,46]])leaves(c,x,y,r);
  for(let i=0;i<70;i++)dab(c,45+rnd()*100,20+rnd()*80,3,2,'#f6f27a',.7);
  for(let i=0;i<14;i++){const x=50+rnd()*115,y=45+rnd()*95;dab(c,x,y,3.5,4,'#e8862a');dab(c,x-1,y-1.5,1.2,1.2,'#ffe2a0')}
  c.lineWidth=5;c.strokeStyle='#5a371b';for(const x of[96,132]){c.beginPath();c.moveTo(110,225);c.quadraticCurveTo(x,236,x+(x<110?-14:14),243);c.stroke()}
  c.restore();
}
export function bush(c:C){soft(c,40,50,32,7);leaves(c,40,36,24);for(let i=0;i<9;i++)dab(c,16+rnd()*48,18+rnd()*28,3,3,['#f26a6a','#ffd65c','#fff'][i%3])}
/** dir: 0 bawah, 1 kiri, 2 kanan, 3 atas; f: 0 diam, 1-4 melangkah. Kanvas 96x126. */
export function hero(c:C,dir:number,f:number,shirt:string,pants:string,hat=''){
  const step=[0,1,0,-1,0][f],bob=f&&f%2?-2:0,side=dir===1||dir===2,m=dir===1?-1:1,skin='#c98a5e';
  c.save();c.scale(1.5,1.5);soft(c,32,77,16,4);
  c.shadowColor='#2a160c';c.shadowBlur=2;
  const limb=(x:number,y:number,x2:number,y2:number,col:string,w:number)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
  for(const s of[-1,1]){const x=32+s*(side?2:5),ex=x+(side?s*step*10:0),ey=72-(side?0:Math.max(0,s*step)*5);limb(x,55+bob,ex,ey,pants,8);dab(c,ex+(side?m*2:0),ey+3,6,3.5,'#3a2a20')}
  for(const s of[-1,1]){const x=32+s*(side?1:12),ex=x+(side?-s*step*9:s*2),ey=53+bob-(side?0:s*step*3);limb(x,39+bob,ex,ey,skin,5.5);limb(x,39+bob,(x+ex)/2,(39+bob+ey)/2,shirt,8);dab(c,ex,ey,3,3,skin)}
  if(hat==='caping'&&dir!==0){c.fillStyle='#9c6f34';c.beginPath();c.roundRect(32-(side?m*14:8)-7,36+bob,16,20,6);c.fill();limb(27-(side?m*12:5),42+bob,39-(side?m*12:5),42+bob,'#e0b56a',1.5)}
  if(hat==='anak'&&dir!==0){c.fillStyle='#b8332c';c.beginPath();c.roundRect(32-(side?m*11:9),36+bob,side?11:18,18,5);c.fill()}
  const w=side?17:23;c.fillStyle=shirt;c.beginPath();c.roundRect(32-w/2,33+bob,w,24,8);c.fill();
  c.shadowBlur=0;c.fillStyle=grad(c,33+bob,57+bob,'#ffffff30','#00000045');c.fill();c.shadowBlur=2;
  c.shadowBlur=0;for(const d of[-5,4])limb(32+d,44+bob,32+d*.6,54+bob,'#00000025',1.2);limb(32-w/2+3,55+bob,32+w/2-3,55+bob,'#3a2a20',2.5);
  if(shirt==='#c4674a'&&dir!==3){c.fillStyle='#f6efdc';c.beginPath();c.roundRect(25,42+bob,14,21,3);c.fill();limb(27,42+bob,29,35+bob,'#f6efdc',2);limb(37,42+bob,35,35+bob,'#f6efdc',2)}
  if(hat==='hijab'){limb(22,38+bob,43,52+bob,'#5b3b22',2);dab(c,44,55+bob,6,7,'#8a5a30')}
  if(hat==='anak'&&dir!==3){limb(30,35+bob,32,46+bob,'#b8332c',3)}
  c.shadowBlur=2;dab(c,32,32+bob,4,4,skin);dab(c,32,20+bob,13,14,skin);
  if(dir===3)dab(c,32,19+bob,14,14,'#23150f');
  else{dab(c,32-(side?m*4:0),12+bob,14,9,'#23150f');if(!side)for(const s of[-1,1])dab(c,32+s*11,17+bob,3,7,'#23150f');
    c.shadowBlur=0;for(const x of side?[32+m*7]:[27,37]){dab(c,x,21+bob,2.6,3,'#fff');dab(c,x+(side?m*.6:0),21.5+bob,1.7,2.4,'#24130a')}
    for(const x of side?[32+m*4]:[24,40])dab(c,x,26+bob,3,2,'#e0705a',.45);c.strokeStyle='#7a3b28';c.lineWidth=1.2;c.beginPath();c.arc(32+(side?m*7:0),26+bob,3,.4,2.7);c.stroke();c.shadowBlur=2}
  if(dir!==3&&hat!=='hijab'){for(const d of[-7,-2,3,8])limb(32+d-(side?m*4:0),7+bob,32+d*1.3-(side?m*6:0),15+bob,'#4a3426',1.3)}
  if(dir!==3){c.shadowBlur=0;for(const x of side?[32+m*7]:[27,37])limb(x-2.5,17+bob,x+2.5,16.5+bob,'#2a170c',1.3);c.shadowBlur=2}
  if(hat==='caping'){poly(c,[9,17+bob,32,-1,55,17+bob],grad(c,0,17,'#f0d58c','#a8823f'));for(const x of[16,24,32,40,48])limb(32,1,x,16+bob,'#8a6a3077',1);limb(10,17+bob,54,17+bob,'#8a6a30',2)}
  if(hat==='hijab'){c.fillStyle='#7b4f9e';c.beginPath();c.arc(32,18+bob,15,Math.PI*.85,Math.PI*2.15);c.lineTo(46,42+bob);c.quadraticCurveTo(32,34+bob,18,42+bob);c.closePath();if(dir===3)dab(c,32,27+bob,15,17,'#7b4f9e');c.fill()}
  if(hat==='polisi'||hat==='anak'){dab(c,32,9+bob,14,7,hat==='anak'?'#b8332c':'#27406b');dab(c,32,13+bob,15,2.5,'#1b2030');if(hat==='polisi')dab(c,32,9+bob,2.5,2.5,'#f0c64a')}
  if(hat==='kakek'){dab(c,32,9+bob,12,7,'#e8e4da');limb(52,44+bob,54,74,'#6b4a2a',3);if(dir!==3)dab(c,32,31+bob,7,5,'#e8e4da')}
  c.restore();
}
