import Phaser from 'phaser';
import {tex,dab} from './art';
import {DPR} from './hd';
import {riverX,H,clearZones} from './world';
import {paddies,wet} from './water';

type C=CanvasRenderingContext2D;
type Img=Phaser.GameObjects.Image;
export interface Foot{x:number;y:number;w:number}

/** Angka acak tetap milik paket ini, agar urutan rnd() bersama (posisi pohon) tidak bergeser. */
const seeded=(s:number)=>()=>(s=(s*16807)%2147483647)/2147483647;

/** Paket D: parallax segala arah, bayangan lembut menurut jam, pantulan sungai/kolam/sawah, berkas pagi.
 *  Semua memakai gambar yang dibuat sekali; per frame hanya posisi dan alfa. Mode Hemat tidak memakainya. */
export function makeD4(sc:Phaser.Scene,statics:Img[],medium:boolean){
  const r=seeded(4111);
  tex(sc,'d4shadow',128,64,c=>{c.scale(1,.5);const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(14,22,44,.85)');g.addColorStop(.55,'rgba(14,22,44,.5)');g.addColorStop(1,'rgba(14,22,44,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
  const leaves=(c:C,cols:string[])=>{for(let i=0;i<110;i++){const a=r()*6.28,d=Math.sqrt(r()),x=130+Math.cos(a)*d*100,y=80+Math.sin(a)*d*52;c.save();c.translate(x,y);c.rotate(r()*6.28);dab(c,0,0,15+r()*9,5+r()*4,cols[i%cols.length],.92);c.restore()}};
  tex(sc,'d4leaf0',260,160,c=>leaves(c,['#1f4420','#2f5f27','#47802f']));
  tex(sc,'d4leaf1',260,160,c=>leaves(c,['#28501f','#3d7029','#6c9a34']));
  tex(sc,'d4bird',30,14,c=>{c.strokeStyle='#2a2430';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(2,4);c.quadraticCurveTo(9,0,15,9);c.quadraticCurveTo(21,0,28,4);c.stroke()});
  tex(sc,'d4reed',70,80,c=>{c.lineCap='round';for(let i=0;i<22;i++){const x=20+r()*30,t=x+(r()-.5)*36,y=10+r()*40;c.strokeStyle=['#3f6e26','#6f9c34','#9ab846'][i%3];c.lineWidth=2.5;c.beginPath();c.moveTo(x,76);c.quadraticCurveTo(x,48,t,y);c.stroke();if(i%5===0)dab(c,t,y,3,8,'#8a5a2c')}});
  tex(sc,'d4sheen',200,150,c=>{
    for(const[x,y,s]of[[50,38,1],[140,68,.75],[80,112,.6]])for(let i=0;i<14;i++)dab(c,x+(r()-.5)*56*s,y+(r()-.5)*14*s,(10+r()*14)*s,(5+r()*6)*s,'#ffffff',.3);
    c.fillStyle='rgba(40,82,96,.34)';c.beginPath();c.moveTo(0,0);for(let x=0;x<=200;x+=20)c.lineTo(x,18+Math.abs(Math.sin(x*.045))*26+r()*5);c.lineTo(200,0);c.fill();
    c.globalCompositeOperation='destination-out';for(let y=4;y<150;y+=9){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,y,200,2)}c.globalCompositeOperation='source-over'});
  tex(sc,'d4glint',20,20,c=>{c.strokeStyle='#ffffff';c.lineWidth=1.6;c.beginPath();c.moveTo(10,1);c.lineTo(10,19);c.moveTo(1,10);c.lineTo(19,10);c.stroke();dab(c,10,10,3,3,'#ffffff')});
  tex(sc,'d4ray',300,512,c=>{for(let i=0;i<9;i++){const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(255,236,170,.13)');g.addColorStop(.6,'rgba(255,236,170,.065)');g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;c.beginPath();c.moveTo(40+i*3,0);c.lineTo(110-i*3,0);c.lineTo(280-i*6,512);c.lineTo(150+i*6,512);c.fill()}});

  // rumpun buluh di tepi sungai (tanpa tabrakan) berikut pantulannya
  const reeds:Img[]=[];
  for(let y=70;y<H;y+=118){if((y>790&&y<1010)||(y>2840&&y<3060))continue;for(const d of[-97,97]){if(r()<.35)continue;const yy=y+r()*50;reeds.push(sc.add.image(riverX(yy)+d,yy,'d4reed').setOrigin(.5,.95).setDepth(yy).setScale((.75+r()*.4)/DPR))}}
  // pantulan benda diam yang tepat di utara air
  const mirrors:Img[]=[];
  for(const o of [...statics,...reeds]){
    if(o.texture.key==='d4reed'){const side=o.x<riverX(o.y)?1:-1;
      mirrors.push(sc.add.image(o.x+side*14,o.y+1,'d4reed').setOrigin(.5,.95).setScale(o.scaleX,-o.scaleY*.9).setAlpha(.38).setDepth(-5));continue}
    if(o.alpha<=0||!/^(tree|palm|bamboo|lamp)$/.test(o.texture.key)||!wet(o.x,o.y+45)||!wet(o.x,o.y+85))continue;
    mirrors.push(sc.add.image(o.x,o.y+4,o.texture.key).setOrigin(.5,o.originY).setScale(o.scaleX,-o.scaleY*.75).setAlpha(.3).setDepth(-5));
  }
  const sheens=paddies.map(([x,y])=>({x:x+120,y:y+96,o:sc.add.image(x+120,y+96,'d4sheen').setDepth(-8)}));
  // titik kilau di air
  const water:[number,number][]=[];
  for(let y=40;y<H;y+=37){const x=riverX(y)+(r()-.5)*150;if(wet(x,y))water.push([x,y])}
  for(let i=0;i<260;i++){const x=2700+r()*600,y=1125+r()*590;if(wet(x,y))water.push([x,y])}
  for(const[x,y]of paddies)for(let i=0;i<5;i++)water.push([x+20+r()*200,y+20+r()*150]);
  const glints=Array.from({length:22},()=>sc.add.image(0,0,'d4glint').setDepth(-4).setVisible(false));
  // bayangan lembut: satu kolam gambar dipakai ulang
  const pool=Array.from({length:70},()=>sc.add.image(0,0,'d4shadow').setDepth(-3).setVisible(false));
  const tall=statics.filter(o=>o.alpha>0&&/^(tree|palm|bamboo|lamp|bench|bush|w\d+|h\d+|b\d+)$/.test(o.texture.key))
    .map(o=>({x:o.x,y:o.y,w:Math.min(230,o.displayWidth*.72)}));
  // depan: rimbun daun menggantung; bergeser lebih cepat daripada tanah ke segala arah
  const canopy:{x:number;y:number;o:Img}[]=[];
  for(let gy=200,row=0;gy<H;gy+=430,row++)for(let gx=row%2*300;gx<3400;gx+=600){
    const x=gx+(r()-.5)*220,y=gy+(r()-.5)*160;
    canopy.push({x,y,o:sc.add.image(x,y,'d4leaf'+(canopy.length&1)).setDepth(4968).setScale((1.1+r()*.5)/DPR).setFlipX(r()<.5).setVisible(false)});
  }
  const birds=Array.from({length:5},(_,i)=>({x:r()*3400,y:r()*H,o:sc.add.image(0,0,'d4bird').setDepth(4969).setScale((.9+i%3*.2)/DPR)}));
  // WebGL lebih mahal untuk lapisan tembus pandang besar: berkas lebih sedikit dan ramping
  const gl=sc.game.renderer.type===Phaser.WEBGL,rw=gl?.5:.62;
  const rays=Array.from({length:gl?2:medium?3:5},()=>sc.add.image(0,0,'d4ray').setOrigin(.5,0).setDepth(4972).setVisible(false));
  let t=0,slow=0,lite=false;

  return(dt:number,h:number,dark:number,weather:number,indoors:boolean,p:{x:number;y:number},movers:Foot[])=>{
    t+=dt;
    const cam=sc.cameras.main,v=cam.worldView,cx=v.centerX,cy=v.centerY,out=!indoors;
    // pelindung FPS: bila lambat terus, lapisan depan dan berkas dimatikan sampai adegan dimuat ulang
    if(!lite){slow=sc.game.loop.actualFps<27?slow+dt:0;if(slow>5&&t>12)lite=true}
    const near=(x:number,y:number,m:number)=>x>v.x-m&&x<v.right+m&&y>v.y-m&&y<v.bottom+m;

    // bayangan: pagi jatuh ke kanan (matahari di kiri), siang pendek, sore ke kiri
    const lean=Phaser.Math.Clamp((12-h)/6,-1,1),len=.25+Math.abs(lean)*.75,
      a=Math.max(0,1-dark*1.6)*(weather===2?.25:weather===1?.55:1);
    let n=0;
    const cast=(f:Foot,tallness:number,alpha:number)=>{
      if(n>=pool.length)return;
      const dx=lean*f.w*tallness,o=pool[n++];
      o.setVisible(true).setPosition(f.x+dx*.5,f.y-3).setDisplaySize(f.w*(1+len*tallness*1.4),f.w*.34).setRotation(-lean*.1).setAlpha(alpha*a);
    };
    if(out&&a>.03){
      for(const m of movers)if(near(m.x,m.y,80))cast(m,.9,.75);
      for(const s of tall)if(near(s.x,s.y,s.w))cast(s,.55,.58);
    }
    for(;n<pool.length;n++)pool[n].setVisible(false);

    for(const o of reeds)o.setVisible(out&&near(o.x,o.y,90));
    for(const m of mirrors)m.setVisible(out&&near(m.x,m.y,140));
    const sky=h<5||h>=19?0x7288c8:h<8?0xffd9ae:h<16?0xffffff:0xffb478;
    for(const s of sheens){
      const on=out&&near(s.x,s.y,130);s.o.setVisible(on);if(!on)continue;
      // pantulan bergeser berlawanan sedikit dengan kamera, tetap di dalam petak
      s.o.setPosition(s.x+Phaser.Math.Clamp((cx-s.x)*.05,-16,16)+Math.sin(t*.4+s.y)*3,s.y+Phaser.Math.Clamp((cy-s.y)*.07,-16,16))
        .setTint(sky).setAlpha(dark>.6?.35:.75);
    }
    let g=0;
    if(out&&dark<.5&&!weather)for(let i=0;i<water.length&&g<glints.length;i++){
      const[x,y]=water[i];if(!near(x,y,0))continue;
      const k=Math.sin(t*2.2+i*2.7);if(k<.55)continue;
      glints[g++].setVisible(true).setPosition(x,y).setScale((k-.4)*1.3/DPR).setTint(sky).setAlpha(.95);
    }
    for(;g<glints.length;g++)glints[g].setVisible(false);

    for(const c of canopy){
      const x=c.x+(c.x-cx)*.3+Math.sin(t*.8+c.y)*4,y=c.y+(c.y-cy)*.3,on=out&&!lite&&near(x,y,160);
      c.o.setVisible(on);if(!on)continue;
      // memudar di dekat pemain dan tombol agar tidak menghalangi
      const edge=Math.max(Math.abs(x-cx)/(v.width/2),Math.abs(y-cy)/(v.height/2)),d=Math.hypot(x-p.x,y-(p.y-40));
      // kanopi depan tidak menutup lahan/usaha pemain
      const usaha=clearZones.some(r=>x>r.x-190&&x<r.x+r.w+190&&y>r.y-120&&y<r.y+r.h+120);
      c.o.setPosition(x,y).setAlpha(usaha||d<120?.05:Phaser.Math.Clamp((edge-.4)*1.8,.06,.92));
    }
    for(const b of birds){
      b.x=(b.x+dt*46)%3600;
      const x=b.x+(b.x-cx)*.45,y=b.y+(b.y-cy)*.45,on=out&&!lite&&dark<.4&&weather!==2&&near(x,y,40);
      b.o.setVisible(on);if(on)b.o.setPosition(x,y+Math.sin(t*2+b.x*.01)*8).setScale(1/DPR,(.55+Math.abs(Math.sin(t*7+b.x))*.6)/DPR);
    }
    const morning=h>=5.3&&h<9.8?Math.min(1,(h-5.3)*1.6,(9.8-h)/1.8):0;
    rays.forEach((o,i)=>{
      const on=out&&!lite&&!weather&&morning>0;o.setVisible(on);if(!on)return;
      const gap=v.width/rays.length*1.15,span=gap*rays.length,
        x=v.x-gap*.5+Phaser.Math.Wrap(i*gap-cam.scrollX*.35+Math.sin(t*.15+i)*12,0,span),
        y=v.y-30-Phaser.Math.Clamp((cam.scrollY-1500)*.02,-30,30);
      // berkas menipis saat melintasi pemain agar karakter tetap jelas
      const mid=x+v.height*rw*((75+140*Phaser.Math.Clamp((p.y-y)/(v.height*1.1),0,1))/300-.5),
        clear=Phaser.Math.Clamp(Math.abs(mid-p.x)/110,.25,1);
      o.setPosition(x,y).setDisplaySize(v.height*rw,v.height*(gl?1:1.12)).setAlpha(clear*morning*(.48+Math.sin(t*.6+i*2)*.12));
    });
  };
}
