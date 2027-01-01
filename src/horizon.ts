import Phaser from 'phaser';
import {tex,dab,grad,poly,lit,rnd} from './art';
import {DPR} from './hd';
type C=CanvasRenderingContext2D;
/** Tinggi langit di utara peta (di luar area main). */
export const SKY=250;
/** Langit: [atas, horizon] per waktu. */
const skies:[string,string][]=[['#0c1638','#33457a'],['#6f8fd6','#ffd2a0'],['#4f9be0','#cfeefc'],['#5b6fc0','#ffab62']];
const phase=(h:number)=>h<5||h>=19?0:h<8?1:h<16?2:3;
function range(c:C,w:number,h:number,base:number,amp:number,top:string,bottom:string,seed:number){
  const p=[0,h];for(let x=0;x<=w;x+=32)p.push(x,base-amp*(.55+.45*Math.sin(x/w*Math.PI*2*3+seed))*(.7+.3*Math.sin(x/w*Math.PI*2*7+seed*2)));
  p.push(w,h);poly(c,p,grad(c,base-amp,h,top,bottom));
}
export function makeHorizon(sc:Phaser.Scene,W:number,eco:boolean){
  for(let i=0;i<4;i++)tex(sc,'sky'+i,4,SKY,c=>{c.fillStyle=grad(c,0,SKY-60,...skies[i]);c.fillRect(0,0,4,SKY)});
  const layers:{o:Phaser.GameObjects.Image;x:number;y:number;kx:number;ky:number}[]=[];
  const sky=sc.add.image(0,-SKY,'sky2').setOrigin(0).setScale(W/4,1).setDepth(-20).setData('nocull',1);
  tex(sc,'sun',90,90,c=>{const g=c.createRadialGradient(45,45,8,45,45,45);g.addColorStop(0,'#fffbe0');g.addColorStop(.3,'#ffe27a');g.addColorStop(1,'#ffc04000');c.fillStyle=g;c.fillRect(0,0,90,90)});
  tex(sc,'moon',50,50,c=>{dab(c,25,25,24,24,'#cfe0ff',.18);dab(c,25,25,13,13,'#eef3ff');dab(c,20,22,3,3,'#c3cde6');dab(c,29,30,2,2,'#c3cde6')});
  tex(sc,'star',5,5,c=>{dab(c,2.5,2.5,1.8,1.8,'#fff')});
  tex(sc,'cloud',190,80,c=>{for(let i=0;i<26;i++)dab(c,40+rnd()*110,34+rnd()*22,16+rnd()*24,11+rnd()*12,'#ffffff',.5);for(let i=0;i<10;i++)dab(c,45+rnd()*100,56+rnd()*8,20,6,'#9fb0cc',.25)},DPR);
  // parallax: jauh (buram dan pucat = kedalaman), tengah, dekat
  const layer=(key:string,h:number,sf:number,depth:number,bottom:number,blur:number,drop:number,paint:(c:C)=>void)=>{
    // dilukis tiga kali bergeser agar tepi ubin yang diburamkan tetap menyambung
    tex(sc,key,1024,h,c=>{if(blur&&'filter'in c)c.filter=`blur(${blur}px)`;for(const dx of[-1024,1024,0]){c.save();c.translate(dx,0);paint(c);c.restore()}});
    for(let x=-200;x<W+200;x+=1022)layers.push({o:sc.add.image(x,bottom,key).setOrigin(0,1).setScrollFactor(sf,1).setDepth(depth),x,y:bottom,kx:sf,ky:drop});
  };
  layer('far',170,.3,-9.4,6,2,.09,c=>{range(c,1024,170,120,95,'#8fa6c8','#b9cdd2',1);range(c,1024,170,150,60,'#7594a8','#a8c0b4',4)});
  layer('mid',120,.6,-9.2,30,1,.05,c=>{range(c,1024,120,86,58,'#5d8a62','#86a866',2);for(let i=0;i<260;i++){const x=rnd()*1024,y=62+rnd()*44;dab(c,x,y,7+rnd()*9,6+rnd()*6,['#4c7a4a','#6a965a','#3f6c46'][i%3],.7)}});
  layer('near',100,.85,-9,62,0,0,c=>{for(let i=0;i<90;i++){const x=i*11.5+rnd()*8,y=64+rnd()*16,r=12+rnd()*16;c.fillStyle='#4a3018';c.fillRect(x-2,y,4,36);dab(c,x,y,r,r*.85,'#2f5a28');dab(c,x-r*.2,y-r*.25,r*.65,r*.5,'#4f8234');dab(c,x-r*.3,y-r*.4,r*.3,r*.22,'#8ab44a')}
    c.fillStyle=grad(c,78,100,'#3f6a24','#3f6a2400');c.fillRect(0,78,1024,22);lit(c,.6)});
  const sun=sc.add.image(700,-170,'sun').setScrollFactor(.08,1).setDepth(-19);
  const stars=Array.from({length:70},()=>sc.add.image(rnd()*W,-SKY+10+rnd()*130,'star').setScrollFactor(.08,1).setDepth(-19.5));
  const clouds=Array.from({length:eco?8:16},(_,i)=>sc.add.image(i*(W/(eco?8:16))+rnd()*120,-205+rnd()*80,'cloud').setScrollFactor(.2,1).setDepth(-18).setScale((.6+rnd()*.7)/DPR));
  let last=-1;
  return(dt:number,h:number,weather:number)=>{
    const p=weather?0:phase(h),key=weather?4:p;
    if(key!==last){last=key;sky.setTexture('sky'+phase(h)).setAlpha(1)}
    // parallax tegak: saat kamera turun, lapisan jauh ikut turun sedikit (maks. 18 px)
    const v=sc.cameras.main.worldView,down=Math.max(0,v.y+SKY);
    // 1.29 anti-lag: langit/parallax hanya digambar bila kamera dekat utara
    const show=v.y<160;sky.setVisible(show);
    for(const l of layers){l.o.y=l.y+Math.min(18,down*l.ky);l.o.setVisible(show)}
    const night=phase(h)===0,t=night?((h+5)%24)/10:(h-5)/14;
    sun.setTexture(night?'moon':'sun').setPosition(260+t*760,-70-Math.sin(Math.PI*Math.max(0,Math.min(1,t)))*140+Math.min(40,down*.16)).setVisible(show&&!weather);
    for(const s of stars)s.setVisible(show&&night&&!weather);
    for(const c of clouds){if(!eco){c.x+=dt*5;if(c.x>W+150)c.x=-150}c.setAlpha(night?.25:weather?1:.85).setVisible(show)}
  };
}
