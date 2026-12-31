import Phaser from 'phaser';
import {tex,dab,rnd} from './art';
/** Lapisan hidup di sekitar kamera: kupu-kupu, debu cahaya, kunang-kunang, berkas matahari pagi/sore, bayangan awan. Hanya grafis Penuh. */
export function ambient(sc:Phaser.Scene,W:number,H:number,trees:[number,number][]){
  tex(sc,'fly',14,10,c=>{dab(c,4,4,4,3.5,'#ffd45a');dab(c,10,4,4,3.5,'#ff9a6a');dab(c,7,5,1.2,4,'#4a3020')});
  const glow=(key:string,a:string,b:string)=>tex(sc,key,16,16,c=>{const g=c.createRadialGradient(8,8,1,8,8,8);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,16,16)});
  glow('kunang','#fbffb0','#d8ff6000');glow('mote','#fff6d0','#ffd86000');
  tex(sc,'shaft',220,340,c=>{for(const[x,w,a]of[[30,34,.5],[88,20,.35],[128,46,.45]]){const g=c.createLinearGradient(0,0,0,340);g.addColorStop(0,`rgba(255,238,180,0)`);g.addColorStop(.3,`rgba(255,238,180,${a})`);g.addColorStop(1,'rgba(255,238,180,0)');c.fillStyle=g;
    for(let i=0;i<5;i++){c.globalAlpha=.22;c.beginPath();c.moveTo(x+i*2,0);c.lineTo(x+w-i*2,0);c.lineTo(x+w+66-i*4,340);c.lineTo(x+66+i*4,340);c.fill()}c.globalAlpha=1}});
  tex(sc,'cshadow',520,300,c=>{for(let i=0;i<22;i++){const x=130+rnd()*260,y=90+rnd()*120,r=50+rnd()*70,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(20,30,60,.16)');g.addColorStop(1,'rgba(20,30,60,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}});
  const make=(key:string,n:number)=>Array.from({length:n},(_,i)=>({o:sc.add.image(-99,-99,key).setDepth(5003),x:-99,y:-99,a:i*1.7}));
  const flies=make('fly',7),bugs=make('kunang',18),motes=make('mote',22);
  const shafts=trees.map(([x,y])=>sc.add.image(x-40,y-190,'shaft').setDepth(4970).setVisible(false));
  const shade=Array.from({length:9},()=>sc.add.image(rnd()*W,rnd()*H,'cshadow').setScale(1.8).setDepth(4960));
  let t=0;
  return(dt:number,h:number,dark:number,rain:boolean,indoors:boolean)=>{
    t+=dt;const v=sc.cameras.main.worldView,out=!indoors;
    const sunny=out&&!rain&&dark<.3,low=h>=5.5&&h<9.5?Math.min(1,(9.5-h)/2,(h-5.5)*2):h>=15.5&&h<18?Math.min(1,h-15.5,(18-h)*2):0;
    shafts.forEach((o,i)=>{const on=out&&!rain&&low>0&&Math.abs(o.x-v.centerX)<v.width&&Math.abs(o.y-(v.y+v.height/2))<v.height;o.setVisible(on);if(on)o.setAlpha(low*(.55+Math.sin(t*.5+i)*.12))});
    shade.forEach((o,i)=>{o.x=(o.x+dt*(9+i%3*3))%(W+400);o.setVisible(sunny&&Math.abs(o.x-v.centerX)<v.width/2+470&&Math.abs(o.y-v.y-v.height/2)<v.height/2+270)});
    for(const[list,on,speed]of[[flies,sunny,26],[bugs,out&&dark>.6&&!rain,10],[motes,out&&low>0&&!rain,7]] as const)for(const p of list){
      p.o.setVisible(on);if(!on)continue;
      if(p.x<v.x-40||p.x>v.x+v.width+40||p.y<v.y-40||p.y>v.y+v.height+40){p.x=v.x+Math.random()*v.width;p.y=v.y+Math.random()*v.height}
      p.x+=Math.cos(t*.7+p.a)*speed*dt;p.y+=Math.sin(t*1.1+p.a*2)*speed*dt;p.o.setPosition(p.x,p.y);
      if(list===flies)p.o.setScale(.3+Math.abs(Math.sin(t*12+p.a))*.7,1);else p.o.setAlpha(.3+Math.abs(Math.sin(t*2+p.a))*.65);
    }
  };
}
