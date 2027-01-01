import {dab,brush,rnd,grad} from './art';
import {LOTS,JALAN_Y} from './perluasan';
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
  // distrik baru: jembatan tiap jalan grid, trotoar, paving lot, taman sungai
  for(const by of JALAN_Y){const bx=riverX(by);c.fillStyle='#00000033';c.fillRect(bx-138,by-62,286,124);
    plank(bx-145,by-60,290,120);
    for(const y of[by-68,by+56]){c.fillStyle='#6d4526';c.fillRect(bx-150,y,300,12);c.fillStyle='#e0ad6c';c.fillRect(bx-150,y,300,4);
      for(let x=bx-145;x<bx+150;x+=58){c.fillStyle='#4b2f19';c.fillRect(x,y-14,9,28)}}}
  for(const l of LOTS){
    // paving lot + tepi batu + halaman rumput rapi + jalur pintu
    brush(c,l.x-205,l.y-255,410,330,l.jenis==='ruko'?'#b8a888':'#8fae4a',['#cbbd9a','#7a9a3c','#a8c46a'],90);
    c.strokeStyle='#8d8779';c.lineWidth=7;c.strokeRect(l.x-205,l.y-255,410,330);
    c.strokeStyle='#f4e9c8';c.lineWidth=2;c.strokeRect(l.x-196,l.y-246,392,312);
    brush(c,l.x-34,l.y+70,68,230,'#c9b896',['#dbcaa8','#a8906a'],36);
    for(let x=l.x-190;x<l.x+200;x+=38){dab(c,x,l.y+82,7,4,'#9a8a72');dab(c,x,l.y-262,7,4,'#9a8a72')}
    for(let i=0;i<10;i++)dab(c,l.x-180+(i*41)%360,l.y-230+(i*67)%280,4,3,['#fff6d8','#ffd84a','#f6a0b4'][i%3],.9);
  }
  // taman sungai tengah: jalur jogging + bangku + bunga (sumur bor & gardu di desa3)
  brush(c,2020,3820,360,3560,'#6fae4a',['#8cc24b','#56892f','#a9c146'],700);
  c.strokeStyle='#d8c8a0';c.lineWidth=34;c.beginPath();c.moveTo(2200,3850);c.lineTo(2200,7320);c.stroke();
  c.strokeStyle='#b09a72';c.lineWidth=3;c.setLineDash([18,14]);c.beginPath();c.moveTo(2200,3850);c.lineTo(2200,7320);c.stroke();c.setLineDash([]);
  for(let y=4000;y<7300;y+=420)for(const x of[2080,2320]){dab(c,x,y,34,18,'#2f6a26');dab(c,x-8,y-12,22,13,'#4f8633');dab(c,x+10,y-16,4,4,'#ffd23f')}
}
