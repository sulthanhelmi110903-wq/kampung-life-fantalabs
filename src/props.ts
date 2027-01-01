import {dab,brush,rnd,ik,lit,soft,poly} from './art';
type C=CanvasRenderingContext2D;
const box=(c:C,x:number,y:number,w:number,h:number,col:string,r=4)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const line=(c:C,p:number[],col:string,w:number)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
export function masjid(c:C){
  dab(c,110,190,105,16,'#000',.25);brush(c,30,100,160,88,'#e9e1c8',['#fff','#b9ab86'],70);
  poly(c,[166,100,190,112,190,188,166,188],'#1a0e2e33');c.fillStyle='#fff3d633';c.fillRect(30,100,3,88);
  c.fillStyle='#140c0640';c.fillRect(30,168,160,20);
  brush(c,12,50,28,138,'#e9e1c8',['#fff','#b9ab86'],20);dab(c,26,48,18,20,'#2f7a55');
  c.fillStyle='#2f7a55';c.beginPath();c.ellipse(115,102,62,66,0,Math.PI,0);c.fill();dab(c,95,65,14,25,'#9fd4a8',.5);
  line(c,[115,38,115,18],'#d9b445',4);c.strokeStyle='#f2cd55';c.lineWidth=4;c.beginPath();c.arc(115,11,8,.6,5.2);c.stroke();dab(c,95,70,10,30,'#d8f2d8',.35);
  for(const x of[50,95,140])box(c,x,130,28,x===95?58:36,'#3d5c48',14);
}
export function palm(c:C){
  dab(c,70,186,30,8,'#000',.25);line(c,[70,184,62,120,70,62],'#7b5a33',13);
  for(let i=0;i<8;i++){const a=i*.8,x=70+Math.cos(a)*62,y=62+Math.sin(a)*40;line(c,[70,60,(70+x)/2,y-20,x,y+8],i%2?'#3f7a2e':'#5c9a3a',11)}
  for(const x of[62,78])dab(c,x,68,8,9,'#8a6a2e');
}
export function bamboo(c:C){
  dab(c,50,152,40,8,'#000',.25);
  for(let i=0;i<9;i++){const x=20+i*7,t=10+rnd()*40;line(c,[x,150,x+(rnd()-.5)*20,t],i%2?'#8fa53e':'#6d8a2f',5);
    for(let j=0;j<7;j++)dab(c,x+(rnd()-.5)*30,t+rnd()*50,11,3,'#5f9136')}
}
export function lamp(c:C){dab(c,20,15,17,15,'#ffd27a',.3);line(c,[20,96,20,18],'#3d3226',6);box(c,10,6,20,18,'#f4cf72');box(c,13,9,6,12,'#fff2c0');box(c,7,2,26,6,'#3d3226')}
export function bench(c:C){dab(c,40,36,36,6,'#000',.25);line(c,[10,36,10,22],'#5b3b22',5);line(c,[70,36,70,22],'#5b3b22',5);box(c,4,18,72,9,'#a8743f');box(c,4,4,72,7,'#8f6035')}
export function fence(c:C){for(let x=6;x<200;x+=24)box(c,x,4,7,34,'#8a6137',3);for(const y of[12,26])box(c,0,y,200,5,'#a8743f',2)}
export function vehicle(c:C,kind:string){
  const wheel=(x:number,y:number,r:number)=>{dab(c,x,y,r,r,'#1c1917');dab(c,x,y,r*.6,r*.6,'#cfcabd');dab(c,x,y,r*.25,r*.25,'#55504a')};
  const gloss=(x:number,y:number,w:number,h:number)=>{box(c,x,y,w,h*.35,'#ffffff45');box(c,x,y+h*.75,w,h*.25,'#00000030')};
  const glass=(x:number,y:number,w:number,h:number)=>{box(c,x,y,w,h,'#2d3b45');box(c,x+2,y+2,w-4,h-4,'#a9d6e6');line(c,[x+5,y+h-4,x+w*.45,y+4],'#fff8',3)};
  const four=kind==='pickup'||kind==='mobil';
  dab(c,100,93,kind==='bus'?98:four?76:40,8,'#000',.25);
  if(kind==='bus'){box(c,8,12,184,68,'#2b66ad',13);gloss(8,12,184,68);for(let x=18;x<150;x+=27)glass(x,22,23,26);glass(160,20,28,58);box(c,8,56,152,7,'#f4ead2',0);box(c,184,66,9,8,'#ffd966');wheel(45,82,14);wheel(150,82,14)}
  else if(four){const col=kind==='mobil'?'#eceae3':'#2f6db5';box(c,32,54,142,28,col,10);gloss(32,54,142,28);box(c,kind==='mobil'?58:94,28,kind==='mobil'?90:52,32,col,13);glass(100,34,40,21);if(kind==='mobil')glass(64,34,32,21);else{box(c,36,48,56,9,'#21497a');box(c,42,40,20,14,'#a8743f')}box(c,168,60,8,8,'#ffd966');box(c,30,62,6,10,'#c0392b');wheel(60,82,13);wheel(148,82,13)}
  else if(kind==='sepeda'){wheel(72,74,18);dab(c,72,74,13,13,'#6d9a3e');wheel(128,74,18);dab(c,128,74,13,13,'#6d9a3e');line(c,[72,74,95,52,128,74,98,74,95,52,120,50,128,74],'#2f7a55',4);line(c,[95,52,93,44],'#333',3);box(c,86,40,16,5,'#222');line(c,[120,50,117,40,126,38],'#333',4)}
  else{const col=kind==='matic'?'#2f8a9a':'#c0392b';wheel(72,79,14);wheel(130,79,14);line(c,[130,79,119,42],'#9a9a9a',6);box(c,66,56,48,19,col,10);gloss(66,56,48,19);line(c,[112,72,119,44],col,kind==='matic'?15:8);box(c,68,49,36,9,'#1d1d1d',5);box(c,112,36,13,13,col);box(c,122,40,6,6,'#ffe58a');line(c,[110,36,122,33],'#222',4)}
  lit(c,.9);
}
export function tent(c:C,col:string){
  dab(c,75,120,68,9,'#000',.25);for(const x of[18,128])box(c,x,45,5,76,'#6b4a2a');
  box(c,16,84,118,32,'#8a5c32');for(let i=0;i<30;i++)dab(c,26+(i%10)*11,82-Math.floor(i/10)*7,6,5,['#e2553d','#f0b732','#6fae3e','#9c5fb5'][i%4]);
  for(let i=0;i<7;i++){const x=6+i*20,k=i%2?'#f7ecd2':col;c.fillStyle=k;c.beginPath();c.moveTo(34+i*12,8);c.lineTo(46+i*12,8);c.lineTo(x+20,48);c.lineTo(x,48);c.fill();dab(c,x+10,48,10,6,k)}
}
/** f: 0-3 jalan, 4 makan/mematuk. */
export function animal(c:C,k:string,f=0){
  const big=k==='sapi',bird=k==='ayam'||k==='bebek',eat=f===4;
  const col=({ayam:'#b8652f',bebek:'#f1ead6',sapi:'#c9b79a',kambing:'#d8d2c4',anjing:'#9a6b3f',kucing:'#e08a3c'} as Record<string,string>)[k];
  c.lineJoin='round';const s=big?1.6:bird?.8:1.05,X=(v:number)=>48+v*s,Y=(v:number)=>70+v*s;
  soft(c,48,71,22*s,5);
  (bird?[-4,6]:[-14,8,-7,15]).forEach((x,i)=>{
    const ph=eat?0:f/4*Math.PI*2+(bird?i*Math.PI:[0,Math.PI,Math.PI,0][i]),lift=eat?0:Math.max(0,Math.cos(ph))*3;
    const hip:[number,number]=[X(x),Y(-13)],foot:[number,number]=[X(x+(eat?0:Math.sin(ph)*4)),Y(-lift)];
    const[knee,end]=ik(hip,foot,7*s,7*s,bird||i%2===0?1:-1);
    line(c,[...hip,...knee,...end],bird?'#d98b23':!bird&&i<2?'#4a3526':'#6a4c36',3*s);dab(c,end[0]+s,end[1],2.2*s,1.4*s,'#2a1c10');
  });
  const hx=eat?22:18,hy=eat?(big?-9:-8):bird?-30:-25;
  dab(c,X(0),Y(-17),19.6*s,12.6*s,'#3a2414');dab(c,X(0),Y(-17),19*s,12*s,col);dab(c,X(-3),Y(-22),12*s,5*s,'#fff',.3);dab(c,X(2),Y(-11),13*s,4*s,'#000',.2);
  if(eat)line(c,[X(10),Y(-20),X(hx),Y(hy)],col,9*s);
  dab(c,X(hx),Y(hy),9.5*s,9.5*s,'#3a2414');dab(c,X(hx),Y(hy),9*s,9*s,col);dab(c,X(hx+3),Y(hy-2),1.7,1.7,'#111');dab(c,X(hx+2.6),Y(hy-2.5),.6,.6,'#fff');
  if(bird){dab(c,X(hx+10),Y(hy+2),6*s,3*s,'#e8a317');if(k==='ayam'){dab(c,X(hx-1),Y(hy-10),5,4,'#c0392b');for(const d of[0,5,10])line(c,[X(-15),Y(-20),X(-22-d*.3),Y(-30+d)],'#6a3418',3)}for(let i=0;i<3;i++)line(c,[X(-9+i*5),Y(-19),X(-2+i*5),Y(-13)],'#0003',1.5)}
  else{for(const x of[-5,5])line(c,[X(hx+x),Y(hy-6),X(hx+x*1.8),Y(hy-14)],k==='sapi'||k==='kambing'?'#6b5a44':col,4);line(c,[X(-17),Y(-20),X(-26),Y(k==='kucing'?-38:-12)+(f%2?3:0)],col,4)}
  if(k==='sapi'){dab(c,X(-6),Y(-20),8,7,'#6b4a32');dab(c,X(9),Y(-14),6,5,'#6b4a32');dab(c,X(hx+7),Y(hy+3),8,6,'#e3b7a0')}
  lit(c,.9);
}
