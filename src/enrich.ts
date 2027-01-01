import {dab,rnd} from './art';
import {roads} from './ground';
type C=CanvasRenderingContext2D;
/** Lapisan detail halus di atas tanah. Dilukis sekali saat memuat, tanpa biaya per frame. */
export function enrich(c:C,W:number,H:number,riverX:(y:number)=>number){
  const onRoad=(x:number,y:number)=>roads.some(([x1,y1,x2,y2,w])=>x>Math.min(x1,x2)-w*.7&&x<Math.max(x1,x2)+w*.7&&y>Math.min(y1,y2)-w*.7&&y<Math.max(y1,y2)+w*.7);
  const paddy=(x:number,y:number)=>x<1700&&y>1060&&y<1720&&!(x>420&&x<700);
  const skip=(x:number,y:number)=>Math.abs(x-riverX(y))<140||onRoad(x,y)||paddy(x,y);
  c.lineCap='round';
  const tones=['#3f6a22','#5f8f2e','#8ab43c','#c4d766','#e6dd7a'];
  for(let t=0;t<tones.length;t++){c.strokeStyle=tones[t];c.globalAlpha=.55;c.lineWidth=1.1;c.beginPath();
    for(let i=0;i<7900;i++){const x=rnd()*W,y=rnd()*H;if(skip(x,y))continue;const h=3+rnd()*5,l=(rnd()-.5)*4;c.moveTo(x,y);c.quadraticCurveTo(x+l*.3,y-h*.7,x+l,y-h)}
    c.stroke()}
  c.globalAlpha=1;
  for(let i=0;i<1950;i++){const x=rnd()*W,y=rnd()*H;if(skip(x,y))continue;
    for(let j=0;j<4;j++){const a=x+rnd()*14,b=y+rnd()*9;dab(c,a,b,2.6,1.9,'#4f8a30',.9);dab(c,a-.6,b-.6,1.2,.9,'#a8d25a',.9)}
    if(i%3===0){dab(c,x+7,y+2,1.8,1.8,['#fff6d8','#ffd84a','#f6a0b4'][i%9/3|0]);dab(c,x+7,y+2,.7,.7,'#a8661a')}}
  // jalan: bekas roda, kerikil, tepi rumput
  for(const[x1,y1,x2,y2,w]of roads){const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;
    for(let d=0;d<L;d+=5){const o=Math.sin(d/150)*17+Math.sin(d/57)*5,x=x1+ux*d-uy*o,y=y1+uy*d+ux*o;
      for(const s of[-1,1]){dab(c,x-uy*s*w*.18,y+ux*s*w*.18,4,3,'#8a5a2c',.16);if(rnd()<.35){const e=s*(w*.5+rnd()*7);dab(c,x-uy*e,y+ux*e,3+rnd()*3,2,['#6f9a32','#a9c146','#8d7a36'][rnd()*3|0],.8)}}
      const k=(rnd()-.5)*w*.85;dab(c,x-uy*k+.6,y+ux*k+.8,1.6,1.2,'#7a5028',.5);dab(c,x-uy*k,y+ux*k,1.5,1.1,'#f3dcae',.8)}}
  // air: kilau berlapis, buih tepi, teratai
  for(let y=0;y<H;y+=3){const x=riverX(y);if((y>830&&y<970)||(y>2865&&y<3025)||(y>3560&&y<3740))continue;
    c.strokeStyle=rnd()>.5?'#ffffff':'#bff4ee';c.globalAlpha=.15+rnd()*.35;c.lineWidth=1;const a=x+(rnd()-.5)*170,l=4+rnd()*16;c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+l/2,y-2.5,a+l,y);c.stroke();c.globalAlpha=1;
    if(rnd()<.3)dab(c,x+(rnd()<.5?-1:1)*(98+rnd()*5),y,3,1.6,'#f4fffb',.6);
    if(rnd()<.025){const px=x+(rnd()<.5?-1:1)*(62+rnd()*24);dab(c,px,y,9,5.5,'#3f8a3a');dab(c,px-2,y-1.5,5,3,'#8cc85a');if(rnd()<.4)dab(c,px+2,y-2,2.5,2.5,'#f7b0cc')}}
  // sawah: baris padi dan pantulan langit
  for(let px=70;px<1700;px+=270)for(let py=1080;py<1700;py+=220){if(px<700&&px+240>420)continue;
    for(let i=0;i<90;i++){const x=px+10+rnd()*220,y=py+12+rnd()*170;c.strokeStyle=rnd()>.5?'#e4f27a':'#6da828';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x-2+rnd()*4,y-7-rnd()*5);c.stroke();if(i%6===0)dab(c,x,y-10,1.6,2.4,'#f2d766')}
    for(let i=0;i<8;i++)dab(c,px+20+rnd()*200,py+15+rnd()*165,16+rnd()*16,1.4,'#ffffff',.35)}
}
