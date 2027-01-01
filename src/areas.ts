import {dab,brush,rnd,grad} from './art';
type C=CanvasRenderingContext2D;
export const keep:[number,number,number,number][]=[[0,2540,720,340],[730,2610,680,260],[2660,1060,680,700]];
export function paintAreas(c:C,riverX:(y:number)=>number){
  brush(c,60,2560,600,300,'#c59a5c',['#dbb476','#9d7340'],300);
  brush(c,730,2610,680,260,'#5d5a55',['#6f6b64','#47443f'],300);c.strokeStyle='#f1e6b8';c.lineWidth=4;for(let x=780;x<1400;x+=150)c.strokeRect(x,2760,110,95);
  for(let i=0;i<2600;i++){const x=2620+rnd()*760,y=130+rnd()*690;dab(c,x,y,10+rnd()*22,6+rnd()*12,['#2f5a25','#44752c','#6b9438','#5a4a26'][i%4],.45)}
  for(let i=0;i<6;i++){const x=2680+i*140;c.fillStyle=grad(c,100,330,'#7fa06a','#4d762c00');c.beginPath();c.ellipse(x,330,150,190+rnd()*60,0,3.14,6.28);c.fill()}
  c.fillStyle='#b9a067';c.beginPath();c.roundRect(2660,1090,680,660,150);c.fill();
  c.fillStyle=grad(c,1110,1730,'#6fcac6','#1d6f8c');c.beginPath();c.roundRect(2680,1110,640,620,140);c.fill();
  for(let i=0;i<220;i++){c.strokeStyle='#e8ffff88';c.lineWidth=2;c.beginPath();c.arc(2720+rnd()*560,1150+rnd()*540,5+rnd()*14,.5,2.6);c.stroke()}
  for(let i=0;i<30;i++){const x=2710+rnd()*580,y=1150+rnd()*540;dab(c,x,y,13,8,'#4f9a42');dab(c,x+3,y-2,3,3,i%3?'#8fce62':'#f7a8c4')}
  const plank=(x:number,y:number,w:number,h:number)=>{brush(c,x,y,w,h,'#a57440',['#cf9c5c','#6a4524'],80);c.fillStyle='#4b2f19';for(let i=y;i<y+h;i+=18)c.fillRect(x,i,w,2.5)};
  plank(2960,1060,80,300);plank(2900,1360,200,70);
  const bx=riverX(2950);plank(bx-145,2880,290,140);for(const y of[2872,3016]){c.fillStyle='#6d4526';c.fillRect(bx-150,y,300,12)}
  // jembatan papan Kampung Baru di atas sungai (jalan y3660): papan, rel, tiang, bayangan air
  const cx=riverX(3660);c.fillStyle='#00000033';c.fillRect(cx-138,3618,286,112);plank(cx-145,3600,290,120);
  for(const y of[3592,3716]){c.fillStyle='#6d4526';c.fillRect(cx-150,y,300,12);c.fillStyle='#e0ad6c';c.fillRect(cx-150,y,300,4);
    for(let x=cx-145;x<cx+150;x+=58){c.fillStyle='#4b2f19';c.fillRect(x,y-14,9,28)}}
}
