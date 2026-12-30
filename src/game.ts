import Phaser from 'phaser';
import {tex,hero,dab} from './art';
import {buildWorld,zones,spots,W,H,Rect} from './world';
import {Save,storeSave,loadSettings} from './save';
import {axis,input,touchControls} from './input';
import {step,chirp} from './audio';
import {animal} from './props';
import {dialog,isOpen,bar,faces} from './ui';
interface Actor{img:Phaser.GameObjects.Image;key:string;x:number;y:number;t:number;range:number;bx:number;name?:string}
export class Game extends Phaser.Scene{
  private s!:Save;private p!:Phaser.GameObjects.Image;private solids:Rect[]=[];
  private night!:Phaser.GameObjects.Rectangle;private lamps:Phaser.GameObjects.Image[]=[];
  private actors:Actor[]=[];private gold:Phaser.GameObjects.Image[]=[];private rain!:Phaser.GameObjects.Particles.ParticleEmitter;private cloud!:Phaser.GameObjects.Rectangle;private weather=0;private weatherT=45;private map!:CanvasRenderingContext2D;private dot=0;
  private mist:Phaser.GameObjects.Image[]=[];private dust!:Phaser.GameObjects.Particles.ParticleEmitter;
  private dir=0;private t=0;private saveT=0;private birdT=3;private tired=false;private foot=0;private toastT=0;
  private cfg=loadSettings();private hud!:HTMLElement;private toast!:HTMLElement;
  constructor(){super('game')}
  create(data:Save){
    this.s=data;this.dir=this.t=this.saveT=this.toastT=0;this.tired=false;this.lamps=[];this.cfg=loadSettings();
    this.solids=buildWorld(this);
    for(let d=0;d<4;d++)for(let f=0;f<5;f++)tex(this,`p${d}${f}`,96,126,c=>hero(c,d,f,this.s.shirt,this.s.pants));
    this.spawn();
    this.p=this.add.image(this.s.x,this.s.y,'p00').setOrigin(.5,.91);
    this.night=this.add.rectangle(0,0,W,H,0xffffff).setOrigin(0).setDepth(5000).setAlpha(0);
    tex(this,'glow',160,160,c=>{const g=c.createRadialGradient(80,80,4,80,80,80);g.addColorStop(0,'#ffd27acc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,160,160)});
    for(const[x,y]of[[240,310],[820,310],[280,690],[900,690],[1300,350],[1620,350],[1290,690],[1910,850]])
      this.lamps.push(this.add.image(x,y,'glow').setDepth(5001).setBlendMode(Phaser.BlendModes.ADD));
    tex(this,'leaf',8,6,c=>dab(c,4,3,4,2.5,'#c9b350'));
    if(this.cfg.particles){
      this.add.particles(0,0,'leaf',{x:{min:0,max:W},y:{min:0,max:H},lifespan:6000,speedX:{min:8,max:30},speedY:{min:10,max:25},rotate:{min:0,max:360},alpha:{start:1,end:0},frequency:60}).setDepth(4000);
      this.add.particles(0,0,'leaf',{x:{min:1810,max:2010},y:{min:0,max:H},lifespan:1800,speedY:25,scaleY:.3,alpha:{start:.7,end:0},frequency:90}).setDepth(-5);
    }
    tex(this,'puff',120,60,c=>{const g=c.createRadialGradient(60,30,2,60,30,58);g.addColorStop(0,'#ffffffaa');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,120,60)});
    this.mist=[];for(let i=0;i<26;i++)this.mist.push(this.add.image(Math.random()*W,Math.random()*H,'puff').setScale(3).setDepth(4980));
    this.dust=this.add.particles(0,0,'puff',{lifespan:450,scale:{start:.18,end:.4},alpha:{start:.6,end:0},speedY:-14,emitting:false}).setDepth(3);
    this.cloud=this.add.rectangle(0,0,W,H,0x6b7480).setOrigin(0).setDepth(4990).setAlpha(0);
    tex(this,'drop',2,14,c=>{c.fillStyle='#d5e8f5';c.fillRect(0,0,2,14)});
    this.rain=this.add.particles(0,0,'drop',{x:{min:-100,max:2600},y:{min:-60,max:1400},lifespan:500,speedY:600,speedX:-80,alpha:.6,quantity:6,emitting:false}).setDepth(4995);
    this.weather=0;this.weatherT=45;
    const cam=this.cameras.main;cam.setBounds(0,0,W,H).startFollow(this.p,false,.12,.12);
    const fit=()=>cam.setZoom(Phaser.Math.Clamp(this.scale.height/400,.75,1.9)*this.cfg.zoom);
    fit();this.scale.on('resize',fit);
    const ui=document.getElementById('ui')!;
    ui.innerHTML='<canvas class="face" width="60" height="60"></canvas><div class="hud"></div><div class="top"></div><div class="toast"></div><canvas class="mini" width="130" height="130"></canvas><button class="btn round" id="bag">Tas</button><button class="btn" id="menu">Menu</button>';
    this.hud=ui.querySelector('.hud')!;ui.querySelector<HTMLCanvasElement>('.face')!.getContext('2d')!.drawImage(this.textures.get('p00').getSourceImage() as HTMLCanvasElement,18,0,60,60,0,0,60,60);this.toast=ui.querySelector('.toast')!;
    touchControls(ui);input.act=false;
    this.map=ui.querySelector<HTMLCanvasElement>('.mini')!.getContext('2d')!;
    ui.querySelector<HTMLElement>('#bag')!.onclick=()=>this.bag();
    const persist=()=>storeSave(this.s);
    const hide=()=>persist();
    addEventListener('pagehide',hide);document.addEventListener('visibilitychange',hide);
    this.events.once('shutdown',()=>{removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',hide);this.scale.off('resize',fit)});
    ui.querySelector<HTMLElement>('#menu')!.onclick=()=>{persist();input.x=input.y=0;input.run=false;this.scene.start('menu')};
    persist();
  }
  private blocked(x:number,y:number){
    return x<16||x>W-16||y<30||y>H-8||this.solids.some(r=>x+13>r.x&&x-13<r.x+r.w&&y>r.y&&y-10<r.y+r.h);
  }
  update(_:number,ms:number){
    if(innerHeight>innerWidth){input.x=input.y=0;input.run=false;return}
    const dt=Math.min(ms,50)/1000,a=isOpen()?{x:0,y:0,run:false}:axis(),s=this.s,moving=Math.hypot(a.x,a.y)>.15;
    if(s.stamina<=0)this.tired=true;if(s.stamina>25)this.tired=false;
    const run=moving&&a.run&&!this.tired,v=run?250:140;
    if(moving){
      if(!this.blocked(s.x+a.x*v*dt,s.y))s.x+=a.x*v*dt;
      if(!this.blocked(s.x,s.y+a.y*v*dt))s.y+=a.y*v*dt;
      this.dir=Math.abs(a.x)>Math.abs(a.y)?(a.x<0?1:2):(a.y<0?3:0);
      this.t+=dt*(run?13:8);
    }else this.t=0;
    s.stamina=Phaser.Math.Clamp(s.stamina+(run?-14:moving?3:9)*dt,0,100);
    const f=moving?1+Math.floor(this.t)%4:0;
    if(f!==this.foot&&f%2){if(this.cfg.sound)step();if(this.cfg.particles)this.dust.emitParticleAt(s.x,s.y-2)}this.foot=f;
    this.p.setTexture(`p${this.dir}${f}`).setPosition(s.x,s.y).setDepth(s.y).setAngle(run?a.x*5:0)
      .setScale(1,moving?1:1+Math.sin(this.time.now/450)*.012);
    s.minutes=(s.minutes+dt)%1440;
    const h=s.minutes/60,dark=h<5||h>=19?1:h<7?(7-h)/2:h>=17?(h-17)/2:0;
    const mix=(a:number,b:number,t:number)=>[16,8,0].reduce((v,k)=>v|(Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t)<<k),0);
    const tone=h<5||h>=19?0x4c5c9c:h<7?mix(0x4c5c9c,0xffdcae,(h-5)/2):h<11?mix(0xffdcae,0xfffaf0,(h-7)/4):h<15?0xfffaf0:h<17.5?mix(0xfffaf0,0xffbd7e,(h-15)/2.5):mix(0xffbd7e,0x4c5c9c,(h-17.5)/1.5);
    this.night.setFillStyle(0x2c3a6e).setAlpha(dark*.42).setVisible(dark>.02);const fog=h>=5&&h<9?Math.min(1,(9-h)/2)*.45:0;
    this.mist.forEach((m,i)=>{m.setAlpha(fog);m.x=(m.x+dt*(4+i%5))%W});this.lamps.forEach(l=>l.setAlpha(dark*(.85+Math.sin(this.time.now/170+l.x)*.08)));
    if(this.cfg.sound&&(this.birdT-=dt)<0){if(dark<.5)chirp();this.birdT=4+Math.random()*6}
    this.life(dt);
    const who=this.actors.find(n=>n.name&&Math.hypot(n.x-s.x,n.y-s.y)<70);
    const crop=this.gold.find(g=>g.visible&&Math.hypot(g.x-s.x,g.y-s.y)<50);
    if(isOpen())input.act=false;
    if(input.act&&who){input.act=false;this.talk(who.name!)}
    if(input.act&&crop){input.act=false;crop.setVisible(false);s.padi++;this.say(`Padi dipanen (${s.padi}/5).`)}
    const near=spots.find(o=>Math.hypot(o.x-s.x,o.y-s.y)<90);
    if(input.act){input.act=false;
      if(near){if(near.rest){s.stamina=100;if(near.label==='Sumur')s.water=100}this.toast.textContent=near.text;this.toastT=3}}
    if((this.toastT-=dt)<0)this.toast.textContent=who?`${who.name}: tekan Aksi / E`:crop?'Aksi: panen padi':near?`${near.label}: tekan Aksi / E`:'';
    const zone=zones.find(([,r])=>s.x>=r.x&&s.x<r.x+r.w&&s.y>=r.y&&s.y<r.y+r.h)?.[0]??'';
    const esc=s.name.replace(/[<&]/g,'');
    const phase=h<5||h>=19?'Malam':h<11?'Pagi':h<15?'Siang':'Sore';
    const html=`<b>${esc}</b>`+bar('HP',s.hp,'#d9534f')+bar('Stamina',s.stamina,'#8fd16a')+bar('Lapar',s.food,'#e0a13c')+bar('Haus',s.water,'#4fa8d8');
    if(this.hud.innerHTML!==html)this.hud.innerHTML=html;
    const top=`<b>Rp${s.money.toLocaleString('id-ID')}</b> · ${String(Math.floor(h)).padStart(2,'0')}.${String(Math.floor(s.minutes%60)).padStart(2,'0')} ${phase}, ${['Cerah','Mendung','Hujan'][this.weather]}<br><small>${zone}${s.quest===1?` · Panen Padi ${s.padi}/5`:''}</small>`;
    const bar2=document.querySelector('.top');if(bar2&&bar2.innerHTML!==top)bar2.innerHTML=top;
    if((this.dot-=dt)<0){this.dot=.15;const m=this.map,k=130/700,ox=s.x-350,oy=s.y-350;m.fillStyle='#4f7c30';m.fillRect(0,0,130,130);
      m.drawImage(this.textures.get('ground').getSourceImage() as HTMLCanvasElement,-ox*k,-oy*k,W*k,H*k);
      m.fillStyle='#b4452f';for(const r of this.solids)if(r.w>110&&r.h>60&&r.w<230)m.fillRect((r.x-ox)*k,(r.y-oy-30)*k,r.w*k,(r.h+30)*k);
      m.fillStyle='#ffd34d';for(const n of this.actors)if(n.name)m.fillRect((n.x-ox)*k-2,(n.y-oy)*k-2,4,4);
      m.fillStyle='#fff';m.beginPath();m.arc(65,65,4,0,7);m.fill()}
    if((this.saveT+=dt)>4){this.saveT=0;storeSave(s)}
  }
  private say(t:string){this.toast.textContent=t;this.toastT=3}
  private spawn(){
    this.actors=[];this.gold=[];
    const add=(key:string,x:number,y:number,range:number,name?:string)=>this.actors.push({img:this.add.image(x,y,key+(name?'00':'')).setOrigin(.5,.9),key,x,y,bx:x,t:0,range,name});
    const people:[string,string,string,string,number,number,number][]=[['Bu Sri','#c4674a','#5a3b55','',1360,450,0],['Pak Darto (Petani)','#5d7a3f','#3b3428','caping',640,1060,30],['Bu Aminah','#7b4f9e','#44305a','hijab',1600,720,60],['Pak Polisi','#3d67a8','#25365c','polisi',900,900,200],['Dimas (Siswa)','#f4f1e8','#a32f2a','anak',380,620,90],['Kakek Wiryo','#8c8372','#3b2f26','kakek',800,2260,40]];
    people.forEach(([name,shirt,pants,hat,x,y,r],i)=>{const face=document.createElement('canvas');face.width=face.height=72;for(let d=0;d<3;d++)for(let f=0;f<5;f++)tex(this,`n${i}_${d}${f}`,96,126,c=>hero(c,d,f,shirt,pants,hat));add(`n${i}_`,x,y,r,name);face.getContext('2d')!.drawImage(this.textures.get(`n${i}_00`).getSourceImage() as HTMLCanvasElement,12,0,72,72,0,0,72,72);faces[name]=face.toDataURL();if(hat==='anak')this.actors[this.actors.length-1].img.setScale(.8)});
    const beasts:[string,number,number][]=[['ayam',330,640],['ayam',700,470],['bebek',1760,1120],['bebek',1730,1160],['sapi',1520,2180],['sapi',1660,2270],['kambing',1700,2180],['anjing',1000,620],['kucing',1240,480]];
    for(const[k,x,y]of beasts){if(!this.textures.exists(k))tex(this,k,96,80,c=>animal(c,k));add(k,x,y,40)}
    tex(this,'gold',60,44,c=>{for(let i=0;i<40;i++)dab(c,6+(i*13)%50,10+(i*7)%28,2,7,i%3?'#e8c33c':'#f7df7a')});
    for(let i=0;i<5;i++)this.gold.push(this.add.image(640+i*60,1130,'gold').setDepth(1100).setVisible(this.s.quest===1&&i>=this.s.padi));
  }
  private life(dt:number){
    const s=this.s;
    for(const n of this.actors){
      const stop=n.name&&Math.hypot(n.x-s.x,n.y-s.y)<80;
      if(!stop)n.t+=dt*.5;
      const right=Math.cos(n.t)>0;n.x=n.bx+Math.sin(n.t)*n.range;n.img.setPosition(n.x,n.y).setDepth(n.y);
      if(n.name)n.img.setTexture(n.key+(stop||!n.range?'00':`${right?2:1}${1+Math.floor(n.t*12)%4}`));
      else n.img.setFlipX(!right).setScale(1,1+Math.sin(n.t*9)*.03);
    }
    s.food=Math.max(0,s.food-dt*.12);s.water=Math.max(0,s.water-dt*.18);
    if(!s.food||!s.water)s.hp=Math.max(10,s.hp-dt);else s.hp=Math.min(100,s.hp+dt*.5);
    if((this.weatherT-=dt)<0){this.weatherT=60+Math.random()*60;this.weather=Math.floor(Math.random()*3)}
    this.cloud.setAlpha([0,.18,.28][this.weather]);
    const v=this.cameras.main.worldView;this.rain.setPosition(v.x,v.y);
    this.rain.emitting=this.weather===2&&this.cfg.particles;
  }
  private talk(name:string){
    const s=this.s;
    dialog(name,'Halo, selamat datang di Desa Sukamaju!',[
      ['Belanja',()=>{if(name!=='Bu Sri')return this.say('Belanja di Warung Bu Sri.');
        const buy=(k:'teh'|'nasi',p:number)=>{if(s.money<p)return this.say('Uang tidak cukup.');s.money-=p;s[k]++;this.say('Masuk tas.')};
        dialog('Warung Bu Sri','Mau beli apa?',[['Es teh Rp3.000',()=>buy('teh',3000)],['Nasi bungkus Rp8.000',()=>buy('nasi',8000)],['Batal',()=>{}]])}],
      ['Misi',()=>{if(!name.startsWith('Pak Darto'))return this.say('Coba tanya Pak Darto di sawah.');
        if(s.quest===0){s.quest=1;this.gold.forEach(g=>g.setVisible(true));this.say('Panen 5 padi kuning di dekat sini.')}
        else if(s.quest===1&&s.padi>=5){s.quest=2;s.padi=0;s.money+=25000;this.say('Misi selesai! +Rp25.000')}
        else this.say(s.quest===2?'Terima kasih, panen sudah beres.':'Padinya belum lima.')}],
      ['Tanya Info',()=>this.say('Sumur di permukiman, warung di timur, lapangan di selatan.')],
      ['Batal',()=>{}]]);
  }
  private bag(){
    const s=this.s;if(isOpen())return;
    const use=(k:'teh'|'nasi')=>{if(!s[k])return this.say('Barang habis.');s[k]--;if(k==='teh')s.water=Math.min(100,s.water+40);else s.food=Math.min(100,s.food+40)};
    dialog('Tas',`<div class="grid">${[['Es teh',s.teh],['Nasi',s.nasi],['Padi',s.padi]].map(([n,v])=>`<span>${n}<b>${v}</b></span>`).join('')}</div>Misi Panen Padi: ${['belum diambil','berjalan','selesai'][s.quest]}`,[['Minum es teh',()=>use('teh')],['Makan nasi',()=>use('nasi')],['Tutup',()=>{}]]);
  }
}
