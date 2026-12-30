import {dab,brush,rnd,poly,grad} from './art';
type C=CanvasRenderingContext2D;
export function paintGround(c:C,W:number,H:number,riverX:(y:number)=>number){
  brush(c,0,0,W,H,'#6d9a3e',['#8fbc4c','#4f7c30','#a8bf52','#5f8f3a'],14000);
  const blade=(x:number,y:number,col:string)=>{c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();for(const d of[-4,0,4]){c.moveTo(x,y);c.quadraticCurveTo(x+d*.4,y-5,x+d,y-8-rnd()*4)}c.stroke()};
  for(let i=0;i<5200;i++)blade(rnd()*W,rnd()*H,['#3f6a26','#a6cc5a','#558a30'][i%3]);
  for(let i=0;i<900;i++){const x=rnd()*W,y=rnd()*H,col=['#fff6d8','#ffd34d','#f08a8a','#c9a6ef'][i%4];for(let k=0;k<4;k++)dab(c,x+rnd()*10,y+rnd()*8,2,2,col)}
  const road=(x:number,y:number,w:number,h:number)=>{const hz=w>h,L=hz?w:h,T=hz?h:w;
    const P=(a:number,b:number):[number,number]=>hz?[x+a,y+b]:[x+b,y+a];
    for(let a=0;a<L;a+=9)for(const b of[0,T]){const[px,py]=P(a,b);dab(c,px,py,8+rnd()*8,7+rnd()*6,'#9c7a4a')}
    brush(c,x,y,w,h,'#ad8556',['#cfab76','#8a653e','#bd9663'],w*h/260);
    for(const b of[T*.3,T*.7])for(let a=0;a<L;a+=7){const[px,py]=P(a,b+Math.sin(a/60)*3);dab(c,px,py,hz?7:4,hz?4:7,'#6e4d2c',.3)}
    for(let i=0;i<w*h/700;i++){const px=x+rnd()*w,py=y+rnd()*h,r=1.5+rnd()*3;dab(c,px+1,py+1.5,r,r*.7,'#5a4028');dab(c,px,py,r,r*.7,'#d8c29a')}
    for(let a=0;a<L;a+=16)for(const b of[-2,T+5]){const[px,py]=P(a+rnd()*8,b);blade(px,py,'#4d7c2c')}};
  road(0,850,W,100);road(520,200,80,1450);road(1430,300,80,560);road(250,520,900,60);road(520,1600,80,420);road(0,1900,1780,90);
  for(let px=70;px<1700;px+=270)for(let py=1080;py<1700;py+=220){
    if(px<680&&px+240>470)continue;
    c.fillStyle='#6b4c2c';c.beginPath();c.roundRect(px-8,py-8,256,208,14);c.fill();
    c.fillStyle=grad(c,py,py+190,'#8fc3c9','#5d7f55');c.fillRect(px,py,240,190);
    for(let i=0;i<14;i++)dab(c,px+20+rnd()*200,py+10+rnd()*170,14+rnd()*20,3,'#eaf8ff',.35);
    for(let y=py+18;y<py+188;y+=19){for(let x=px+10;x<px+234;x+=13)blade(x,y,rnd()>.5?'#b9d65a':'#6f9a30')}
    c.fillStyle='#ffffff20';c.fillRect(px-8,py-8,256,5)}
  for(let gy=200;gy<760;gy+=190){brush(c,2150,gy,370,130,'#7b5432',['#94693f','#573a20'],160);
    for(let y=gy+14;y<gy+130;y+=26){c.fillStyle='#4a2f1899';c.fillRect(2150,y+6,370,5);for(let x=2165;x<2510;x+=26){dab(c,x,y,7,5,'#4f8a2f');dab(c,x-2,y-3,4,3,'#93c24a')}}}
  brush(c,110,2070,540,340,'#5f9a3c',['#77b34a','#4d8431'],500);c.strokeStyle='#f4f0e0';c.lineWidth=5;c.strokeRect(130,2090,500,300);c.strokeRect(378,2090,4,300);c.beginPath();c.arc(380,2240,55,0,7);c.stroke();for(const x of[112,630])c.strokeRect(x,2200,18,80);
  c.lineJoin=c.lineCap='round';
  const river=(w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let y=-20;y<=H+20;y+=20)c.lineTo(riverX(y),y);c.stroke()};
  river(268,'#7b8a46');river(236,'#b49a6c');river(208,'#5fa7a4');river(160,'#3a8791');river(80,'#2a6c80');
  for(let y=0;y<H;y+=4){const x=riverX(y)+(rnd()-.5)*180;c.strokeStyle=rnd()>.5?'#c9efea88':'#1d4f6366';c.lineWidth=2;c.beginPath();c.arc(x,y,6+rnd()*12,.5,2.6);c.stroke()}
  for(let y=0;y<H;y+=23)for(const s of[-1,1]){const x=riverX(y)+s*(108+rnd()*14),r=5+rnd()*9;dab(c,x+2,y+3,r,r*.7,'#3c3a2e',.5);dab(c,x,y,r,r*.7,'#9a9584');dab(c,x-2,y-2,r*.5,r*.3,'#d3cebd')}
  poly(c,[1765,955,2060,955,2040,985,1785,985],'#00000040');
  brush(c,1765,850,295,100,'#94633a',['#b9854e','#5d3c20'],120);for(let x=1765;x<2060;x+=19){c.fillStyle='#4b2f19aa';c.fillRect(x,850,2.5,100)}
  for(const y of[840,946]){c.fillStyle='#6d4526';c.fillRect(1760,y,305,12);c.fillStyle='#c4945c';c.fillRect(1760,y,305,4);for(let x=1765;x<2065;x+=58){c.fillStyle='#4b2f19';c.fillRect(x,y-14,9,28)}}
}
