import Phaser from 'phaser';
import {tex,rnd} from './art';
import {riverX,W,H} from './world';
/** Persegi petak sawah basah, sama dengan lukisan tanah. */
export const paddies:[number,number][]=[];
for(let px=70;px<1700;px+=270)for(let py=1080;py<1700;py+=220)if(!(px<700&&px+240>420))paddies.push([px,py]);
export const wet=(x:number,y:number)=>x>2690&&x<3310&&y>1114&&y<1725&&!(x>2955&&x<3045&&y<1365)&&!(x>2895&&x<3105&&y>1355&&y<1435)
  ||paddies.some(([a,b])=>x>a&&x<a+240&&y>b&&y<b+192)
  ||Math.abs(x-riverX(y))<100&&y>0&&y<H&&!(y>826&&y<975)&&!(y>2865&&y<3025)&&!(y>3560&&y<3740)&&![4100,4700,5300,5900,6500,7100].some(b=>y>b-80&&y<b+80);
const tints=['#7f9be0','#ffe2c0','#ffffff','#ffc58a'];
const phase=(h:number)=>h<5||h>=19?0:h<8?1:h<16?2:3;
interface Mirror{key:string;x:number;y:number;sx:number;sy:number;flip:boolean}
/** Riak dua lapis berlawanan arah, warna mengikuti langit, dan pantulan cermin karakter di air. */
export function makeWater(sc:Phaser.Scene){
  tints.forEach((col,i)=>tex(sc,'wave'+i,150,60,c=>{c.strokeStyle=col;c.lineCap='round';for(let j=0;j<16;j++){const x=8+rnd()*110,y=6+rnd()*48,l=8+rnd()*22;c.globalAlpha=.25+rnd()*.5;c.lineWidth=1+rnd();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-4,x+l,y);c.stroke()}c.globalAlpha=1}));
  const spots:[number,number][]=[];
  for(let y=30;y<H;y+=58)if(!(y>800&&y<1000)&&!(y>2840&&y<3050)&&!(y>3520&&y<3740)&&![4100,4700,5300,5900,6500,7100].some(b=>y>b-80&&y<b+80))for(const d of[-24,24])spots.push([riverX(y)+d*(y%116?1:.6),y]);
  for(let y=1160;y<1700;y+=75)for(let x=2770;x<3260;x+=130)if(!(x>2880&&x<3120&&y<1450))spots.push([x,y]);
  const waves=spots.flatMap(([x,y],i)=>[0,1].map(k=>({x,y:y+k*13,p:i*.9+k*3.1,s:k?-1:1,o:sc.add.image(x,y,'wave2').setDepth(-6)})));
  const mirrors=Array.from({length:10},()=>sc.add.image(-99,-99,'wave2').setOrigin(.5,.9).setDepth(-5).setVisible(false));
  return(dt:number,h:number,who:Mirror[])=>{
    const v=sc.cameras.main.worldView,now=sc.time.now/1000,key='wave'+phase(h);
    for(const w of waves){
      const on=w.x>v.x-90&&w.x<v.x+v.width+90&&w.y>v.y-40&&w.y<v.y+v.height+40;w.o.setVisible(on);if(!on)continue;
      w.o.setTexture(key).setPosition(w.x+Math.sin(now*.7*w.s+w.p)*16,w.y+Math.sin(now*1.1+w.p*2)*3).setAlpha(.45+Math.sin(now*1.6+w.p)*.3);
    }
    let n=0;
    for(const m of who){
      if(n>=mirrors.length||!wet(m.x,m.y+26))continue;
      mirrors[n++].setTexture(m.key).setVisible(true).setPosition(m.x+Math.sin(now*3+m.y)*1.5,m.y+6).setScale(m.sx,-m.sy*.85).setFlipX(m.flip).setAlpha(.34);
    }
    for(;n<mirrors.length;n++)mirrors[n].setVisible(false);
  };
}
