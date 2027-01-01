import Phaser from 'phaser';
import {tex} from './art';
import {rain as rainSound} from './audio';
import {SKY} from './horizon';
const mix=(a:number,b:number,t:number)=>[16,8,0].reduce((v,k)=>v|(Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t)<<k),0);
export function makeSky(sc:Phaser.Scene,W:number,H:number,particles:boolean,sound:boolean){
  // grading hangat per waktu: lapisan warna biasa beralfa, tanpa blend mode
  const grade=sc.add.rectangle(0,-SKY,W,H+SKY,0xffd59a).setOrigin(0).setDepth(4985).setAlpha(0).setData('nocull',1);
  const night=sc.add.rectangle(0,-SKY,W,H+SKY,0x2c3a6e).setOrigin(0).setDepth(5000).setAlpha(0).setData('nocull',1);
  const cloud=sc.add.rectangle(0,-SKY,W,H+SKY,0x6b7480).setOrigin(0).setDepth(4990).setAlpha(0).setData('nocull',1);
  tex(sc,'drop',2,14,c=>{c.fillStyle='#d5e8f5';c.fillRect(0,0,2,14)});
  tex(sc,'puff',120,60,c=>{const g=c.createRadialGradient(60,30,2,60,30,58);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,120,60)});
  const rain=sc.add.particles(0,0,'drop',{x:{min:-100,max:1800},y:{min:-60,max:900},lifespan:450,speedY:620,speedX:-90,alpha:.6,quantity:5,emitting:false}).setDepth(4995);
  const mist=Array.from({length:30},()=>sc.add.image(Math.random()*W,Math.random()*H,'puff').setScale(3).setDepth(4980));
  sc.events.once('shutdown',()=>rainSound(false));
  return(dt:number,h:number,weather:number)=>{
    const tone=h<5||h>=19?0x4c5c9c:h<7?mix(0x4c5c9c,0xffd59a,(h-5)/2):h<11?mix(0xffd59a,0xfffaf0,(h-7)/4):h<15?0xfffaf0:h<17.5?mix(0xfffaf0,0xffae66,(h-15)/2.5):mix(0xffae66,0x4c5c9c,(h-17.5)/1.5);
    const dark=h<4.5||h>=19?1:h<6?(6-h)/1.5:h>=17?(h-17)/2:0;
    const warm=h>=6&&h<7?.04:h<5||h>=19?0:h<10?.11:h<15?.025:h<18.5?.15:.08;grade.setFillStyle(tone,weather?warm*.3:warm).setVisible(warm>0);night.setAlpha(dark*.42).setVisible(dark>.02);
    const vv=sc.cameras.main.worldView;for(const r of[grade,night,cloud])if(r.visible)r.setPosition(vv.x-8,vv.y-8).setSize(vv.width+16,vv.height+16);
    const fog=h>=5&&h<8.5?Math.min(1,(8.5-h)/2)*.3:0,v=sc.cameras.main.worldView;
    mist.forEach((m,i)=>{m.x=(m.x+dt*(4+i%5))%W;m.setAlpha(fog).setVisible(fog>0&&Math.abs(m.x-v.centerX)<v.width)});
    cloud.setAlpha([0,.18,.28][weather]).setVisible(weather>0);
    rain.setPosition(v.x,v.y);rain.emitting=weather===2&&particles;rainSound(weather===2&&sound);
    return dark;
  };
}
